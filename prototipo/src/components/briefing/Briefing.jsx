import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Box, Button, Flex, Grid, Input, Menu, Portal, Text, Textarea, Tooltip } from '@chakra-ui/react'
import { ComparadorVariantes } from '../ComparadorVariantes.jsx'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { menuContent, menuItem } from '../project/menuStyles.js'
import validacaoApi from '../../data/ficticio/briefing-validacao.json'
import varreduraApi from '../../data/ficticio/briefing-varredura.json'
import atualApi from '../../data/ficticio/briefing-atual.json'
import versoesApi from '../../data/ficticio/briefing-versoes.json'

// Aba Briefing & Estudo — página corrida, como no homolog (Thiago, 09/12/2026).
// Inventário do homolog e o fluxo explicado pelo PO: docs/briefing-inventario.md
//   Validação com o cliente → Varredura do site (links + produtos, botão Varrer) → Revisão da varredura
//   (editar/descartar, Aplicar no briefing = salva versão e envia ao MPI Plus) → Versões do briefing.
// "Revisão da varredura" é o "Resultado a aplicar" do homolog (nome trocado pelo Thiago, 09/12/2026).
// Sugestões de bonificação e Histórico de Evolução saíram desta aba (vão para outros lugares).
// Dados: GET /projects/:id/briefing/validation · /briefing/drafts · /briefing/current · /briefing/snapshots
// (cópia fictícia gerada por `npm run ficticio`).
// Plurais por extenso ("3 campos encontrados") no lugar do "campo(s)" do homolog.
// ⚠️ TEXTO NOVO: textos marcados assim não existem no homolog.

// ── Textos do homolog ────────────────────────────────────────────────────────
const AJUDA = {
  validacao: 'A conversa com o cliente acontece no MPI Plus: o CS envia, o cliente responde e o analista aprova ou reprova por lá. Aqui só se acompanha o andamento.',
  varredura: 'Lê as páginas indicadas e propõe os campos do briefing. O resultado aparece abaixo para revisão — nada vai para o MPI Plus até você clicar em Aplicar no briefing.',
  revisao: 'Confira antes de aplicar: dá para corrigir, remover item e incluir categoria. Nada aqui grava no MPI Plus até você clicar em Aplicar no briefing.',
  versoes: 'A versão marcada como Atual é o conteúdo que está valendo no MPI Plus agora. Usar outra volta os campos do perfil e desfaz as categorias criadas depois — preservando as que já tenham palavras-chave vinculadas ou descrição. Nenhuma versão é apagada, e trocar para o conteúdo que já está valendo não cria versão nova.',
}
const AO_APLICAR = 'A varredura substitui o conteúdo dos campos que encontrou, e a lista de categorias passa a ser a que está aqui — as que sobraram saem, exceto as que já tenham palavra-chave ou conteúdo. O estado anterior é salvo como versão antes da gravação, e é por ele que se volta atrás.'
// Só "draft" foi visto no homolog (projeto 30). Os outros estados ainda não foram lidos.
const STATUS_MPI = { draft: { rotulo: 'Rascunho', tone: 'neutral' } }

// Os 3 campos da Varredura do site (a ajuda do homolog fica visível, embaixo do título)
const ENTRADAS = [
  {
    id: 'contato',
    titulo: 'Dados de contato',
    ajuda: 'Páginas com telefone, e-mail e endereço — normalmente /contato.',
    exemplo: 'https://www.modularcontainers.com.br/contato',
    tipo: 'links',
  },
  {
    id: 'empresa',
    titulo: 'Dados da empresa',
    ajuda: 'Páginas institucionais — normalmente /empresa ou /sobre.',
    exemplo: 'https://www.modularcontainers.com.br/empresa\nhttps://www.modularcontainers.com.br/sobre',
    tipo: 'links',
  },
  {
    id: 'produtos',
    titulo: 'Produtos e serviços',
    ajuda: 'Palavras contratadas, uma por linha. Vira categoria no briefing.',
    exemplo: 'Container escritório\nContainer almoxarifado\nAluguel de container',
    tipo: 'palavras',
  },
]

// Campos do briefing na ordem da tela do homolog, por grupo da varredura
const GRUPOS = [
  {
    id: 'contato',
    titulo: 'Dados de contato',
    campos: [
      ['phones', 'Telefones'],
      ['emails', 'E-mails'],
      ['addresses', 'Endereços'],
      ['social_links', 'Redes sociais'],
    ],
  },
  {
    id: 'empresa',
    titulo: 'Dados da empresa',
    campos: [
      ['current_website', 'Site'],
      ['company_overview', 'Descrição da empresa'],
      ['company_history', 'História'],
      ['years_in_business', 'Tempo de mercado'],
      ['target_audience', 'Público-alvo'],
      ['business_segments', 'Segmentos de atuação'],
      ['company_types', 'Tipo de empresa'],
      ['certifications', 'Certificações'],
      ['partner_brands', 'Marcas parceiras'],
      ['additional_info', 'Informações adicionais'],
    ],
  },
]
const CAMPOS = GRUPOS.flatMap((g) => g.campos)
const ROTULO_CAMPO = Object.fromEntries(CAMPOS)
const CHIPS = new Set(['business_segments', 'company_types'])
const VARIOS = new Set(['phones', 'emails', 'addresses', 'social_links', 'business_segments', 'company_types'])


// ── Ajudantes ────────────────────────────────────────────────────────────────
const plural = (n, um, varios) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`
const vazio = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0)
const dataCurta = (d) => new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })
const linhasDoTexto = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean)

// Valor da API → linhas de texto (formato do homolog: "tipo · valor")
function linhas(chave, v) {
  if (vazio(v)) return []
  if (chave === 'phones') return v.map((p) => `${p.tipo} · ${p.numero}`)
  if (chave === 'emails') return v.map((e) => `${e.tipo} · ${e.email}`)
  if (chave === 'addresses') return v.map((a) => [a.cep, a.logradouro, a.numero, a.complemento, a.bairro, a.cidade, a.uf].filter(Boolean).join(' · '))
  if (chave === 'social_links') return v.flatMap((s) => Object.values(s ?? {}).filter(Boolean))
  if (Array.isArray(v)) return v.map(String)
  return [String(v)]
}
const valoresDe = (obj) => Object.fromEntries(CAMPOS.map(([k]) => [k, linhas(k, obj?.[k])]))

// O que a varredura devolve para os campos preenchidos na etapa 1 (no protótipo: os drafts da API)
function resultadoDaVarredura(entradas) {
  const d = varreduraApi.data
  const valores = {}
  for (const g of GRUPOS) {
    const varrido = linhasDoTexto(entradas[g.id]).length > 0
    for (const [k] of g.campos) valores[k] = varrido ? linhas(k, d[g.id]?.output?.[k]) : []
  }
  const categorias = linhasDoTexto(entradas.produtos).length > 0 ? [...(d.produtos?.output?.short_tail_keywords ?? [])] : []
  return { valores, categorias }
}

const BRIEFING_ATUAL = {
  valores: valoresDe(atualApi.data.company_profile),
  categorias: (atualApi.data.keyword_categories ?? []).map((c) => c.name),
}

// ── Peças pequenas ───────────────────────────────────────────────────────────
function Dica({ texto, rotulo }) {
  return (
    <Tooltip.Root openDelay={150} closeDelay={50} positioning={{ placement: 'top' }}>
      <Tooltip.Trigger asChild>
        <Box as="span" display="inline-flex" color="fg.muted" cursor="help" tabIndex={0} aria-label={rotulo ?? texto} _hover={{ color: 'fg.heading' }}>
          <Icon name="info" size={14} />
        </Box>
      </Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Content maxW="300px" textStyle="caption">
            {texto}
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  )
}

function Titulo({ children, ajuda, rotuloAjuda, as = 'h2', textStyle = 'sectionTitle' }) {
  return (
    <Flex align="center" gap="1.5" minW={0}>
      <Text as={as} textStyle={textStyle} color="fg.heading">
        {children}
      </Text>
      {ajuda && <Dica texto={ajuda} rotulo={rotuloAjuda} />}
    </Flex>
  )
}

function Vazio({ titulo, descricao }) {
  return (
    <Flex direction="column" align="center" justify="center" gap="1" flex="1" minH="96px" borderWidth="1px" borderStyle="dashed" borderColor="border" borderRadius="l2" px="4" py="5" textAlign="center">
      <Text textStyle="bodySm" fontWeight="600" color="fg.heading">
        {titulo}
      </Text>
      <Text textStyle="caption" color="fg.muted">
        {descricao}
      </Text>
    </Flex>
  )
}


// Cabeçalho de painel: título com ⓘ e ações à direita (mesmo padrão das Dimensões: mb 4, sem faixa)
function CabecalhoPainel({ titulo, ajuda, rotuloAjuda, children }) {
  return (
    <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" mb="4">
      <Titulo ajuda={ajuda} rotuloAjuda={rotuloAjuda}>
        {titulo}
      </Titulo>
      {children && (
        <Flex gap="2" align="center">
          {children}
        </Flex>
      )}
    </Flex>
  )
}

// ── Validação com o cliente (faixa do topo, igual ao homolog) ───────────────
function Validacao({ v }) {
  const st = STATUS_MPI[v.mpi_plus_status] ?? { rotulo: v.mpi_plus_status, tone: 'neutral' }
  const prazo = v.dias_restantes != null ? plural(v.dias_restantes, 'dia restante', 'dias restantes') : 'sem prazo correndo'
  // "envio N de 2" saiu (Thiago, 09/12/2026: confirmado que não é necessário)
  return (
    <Box layerStyle="panel" p={{ base: '4', md: '6' }}>
      <Flex align="center" gap="3" flexWrap="wrap">
        <Titulo ajuda={AJUDA.validacao} rotuloAjuda="Onde a validação acontece" textStyle="cardTitle">
          Validação com o cliente
        </Titulo>
        <Tag tone={st.tone} label={st.rotulo} size="sm" />
        <Text textStyle="caption" color="fg.muted">
          {prazo}
        </Text>
      </Flex>
      {v.motivo_bloqueio === 'aguardando_validacao' && (
        <Flex mt="3" gap="2" align="flex-start" px="3" py="2.5" bg="intent.warning.surface" borderWidth="1px" borderColor="intent.warning.border" borderRadius="l2">
          <Icon name="clock" size={16} color="intent.warning.fg" mt="2px" flexShrink={0} />
          <Text textStyle="bodySm" color="fg.heading">
            <Box as="strong" fontWeight="700">
              A análise aguarda a validação do cliente.
            </Box>{' '}
            O briefing voltou para rascunho. Envie ao cliente pelo MPI Plus para iniciar a validação.
          </Text>
        </Flex>
      )}
    </Box>
  )
}

// ── Varredura do site ────────────────────────────────────────────────────────
// Um campo da varredura com o próprio botão "Varrer" (Thiago, 09/12/2026): habilita quando há texto novo;
// o clique salva o que foi colado e já varre só este grupo.
function CampoEntrada({ e, valor, varrido, varrendo, onChange, onVarrer }) {
  const temTexto = linhasDoTexto(valor).length > 0
  const mudou = valor.trim() !== (varrido ?? '').trim()
  return (
    <Flex direction="column" gap="1.5" flex="1">
      <Text as="label" htmlFor={`varrer-${e.id}`} textStyle="cardTitle" fontWeight="600" color="fg.heading">
        {e.titulo}
      </Text>
      <Text textStyle="caption" color="fg.muted">
        {e.ajuda}
      </Text>
      {/* Colunas sempre da mesma altura (Thiago, 09/12/2026): a caixa cresce para preencher a coluna.
          flex "1 1 auto" (e não "1"): a altura que o usuário puxa no canto vira a base, e o resto preenche.
          Com flex "1" (base 0) o navegador ignorava o redimensionar. */}
      <Textarea
        id={`varrer-${e.id}`}
        rows={e.tipo === 'links' ? 3 : 10}
        flex="1 1 auto"
        minH="72px"
        size="sm"
        resize="vertical"
        css={{ resize: 'vertical' }}
        fontFamily={e.tipo === 'links' ? 'mono' : undefined}
        placeholder={e.exemplo}
        value={valor}
        disabled={varrendo}
        onChange={(ev) => onChange(ev.target.value)}
      />
      <Flex justify="flex-end">
        <Button size="sm" variant="outline" onClick={onVarrer} disabled={!temTexto || !mudou} loading={varrendo} loadingText="Varrendo…">
          Varrer
        </Button>
      </Flex>
    </Flex>
  )
}

function PainelVarredura({ entradas, setEntradas, varridos, onVarrer }) {
  const [varrendo, setVarrendo] = useState({})
  const timers = useRef({})
  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), [])
  const varrer = (id) => {
    setVarrendo((s) => ({ ...s, [id]: true }))
    // Protótipo: simula o tempo do crawler
    timers.current[id] = setTimeout(() => {
      setVarrendo((s) => ({ ...s, [id]: false }))
      onVarrer(id)
    }, 1500)
  }
  const campo = (e) => (
    <CampoEntrada
      e={e}
      valor={entradas[e.id]}
      varrido={varridos[e.id]}
      varrendo={!!varrendo[e.id]}
      onChange={(v) => setEntradas((s) => ({ ...s, [e.id]: v }))}
      onVarrer={() => varrer(e.id)}
    />
  )
  return (
    <Box as="section" layerStyle="panel" aria-label="Varredura do site" p={{ base: '4', md: '6' }}>
      <CabecalhoPainel titulo="Varredura do site" ajuda={AJUDA.varredura} rotuloAjuda="Sobre a varredura do site" />
      <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap="6" alignItems="stretch">
        {/* Entre Contato e Empresa: 16px (Thiago, 09/12/2026: 24px parecia grande, com o botão de um lado e o título do outro) */}
        <Flex direction="column" gap="4">
          {campo(ENTRADAS[0])}
          {campo(ENTRADAS[1])}
        </Flex>
        {campo(ENTRADAS[2])}
      </Grid>
    </Box>
  )
}

// ── Revisão da varredura: peças ──────────────────────────────────────────────

// Descartar fica vermelho ao passar o mouse (Thiago, 09/12/2026)
const HOVER_PERIGO = { color: 'intent.danger.fg', bg: 'intent.danger.surface' }

function MenuDescartar({ onEscolher }) {
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }} onSelect={(d) => onEscolher(d.value)}>
      <Menu.Trigger asChild>
        <Button size="xs" variant="ghost" color="fg.muted" _hover={HOVER_PERIGO} _expanded={HOVER_PERIGO}>
          Descartar
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} maxW="320px">
            <Menu.Item value="nao_aplicar" {...menuItem} flexDirection="column" alignItems="flex-start" gap="0.5">
              <Text textStyle="bodySm" fontWeight="600" color="fg.heading">
                Não aplicar
              </Text>
              <Text textStyle="caption" color="fg.muted">
                O briefing fica como está — nada é gravado neste campo.
              </Text>
            </Menu.Item>
            <Menu.Item value="apagar" {...menuItem} flexDirection="column" alignItems="flex-start" gap="0.5">
              <Text textStyle="bodySm" fontWeight="600" color="intent.danger.fg">
                Apagar no briefing
              </Text>
              <Text textStyle="caption" color="fg.muted">
                Esvazia o campo no painel do cliente.
                {/* Sem o "Hoje está: …" do homolog (Thiago, 09/12/2026): só o que a opção faz */}
              </Text>
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

function ValorCampo({ chave, ls, riscado }) {
  if (!ls.length) return <Tag tone="neutral" label="Não será aplicado" size="sm" />
  if (CHIPS.has(chave))
    return (
      <Flex gap="1.5" flexWrap="wrap">
        {ls.map((x) => (
          <Tag key={x} tone="neutral" label={x} size="sm" />
        ))}
      </Flex>
    )
  return (
    <Flex direction="column" gap="0.5">
      {ls.map((l, i) => (
        <Text key={`${i}-${l}`} textStyle="bodySm" color="fg" textDecoration={riscado ? 'line-through' : undefined}>
          {l}
        </Text>
      ))}
    </Flex>
  )
}

// Uma linha por campo: nome · valor · Editar / Descartar
function LinhaCampo({ chave, ls, editado, descarte, onSalvar, onDescartar }) {
  const [editando, setEditando] = useState(false)
  const [texto, setTexto] = useState('')
  const abrir = () => {
    setTexto(ls.join('\n'))
    setEditando(true)
  }
  const salvar = () => {
    onSalvar(VARIOS.has(chave) ? linhasDoTexto(texto) : texto.trim() ? [texto.trim()] : [])
    setEditando(false)
  }
  return (
    <Grid templateColumns={{ base: '1fr auto', md: '180px 1fr auto' }} columnGap="4" rowGap="1" py="2.5" borderTopWidth="1px" borderColor="border.subtle" alignItems="start">
      <Flex align="center" gap="1.5" pt="0.5" flexWrap="wrap">
        {/* Campo que não entra no briefing — descartado (Não aplicar / Apagar no briefing) ou vazio
            ("Não será aplicado"): nome em cinza (Thiago, 09/12/2026) */}
        <Text textStyle="bodySm" fontWeight="600" color={descarte || !ls.length ? 'fg.muted' : 'fg.heading'}>
          {ROTULO_CAMPO[chave]}
        </Text>
        {editado && !editando && <Tag tone="info" label="Editado" size="sm" /> /* ⚠️ TEXTO NOVO */}
      </Flex>
      <Box gridColumn={{ base: '1 / -1', md: 'auto' }} gridRow={{ base: '2', md: 'auto' }} minW={0}>
        {editando ? (
          <Flex direction="column" gap="2">
            <Textarea size="sm" autoFocus rows={Math.min(8, Math.max(2, ls.length + 1))} value={texto} onChange={(e) => setTexto(e.target.value)} />
            <Flex align="center" gap="2">
              <Button size="xs" onClick={salvar}>
                Salvar
              </Button>
              <Button size="xs" variant="ghost" onClick={() => setEditando(false)}>
                Cancelar
              </Button>
            </Flex>
          </Flex>
        ) : (
          <Box opacity={descarte ? 0.55 : 1}>
            <ValorCampo chave={chave} ls={ls} riscado={descarte === 'apagar'} />
          </Box>
        )}
        {descarte && !editando && (
          <Flex mt="1.5" align="center" gap="2">
            <Tag tone={descarte === 'apagar' ? 'danger' : 'neutral'} label={descarte === 'apagar' ? 'Apagar no briefing' : 'Não será aplicado'} size="sm" />
            <Box as="button" type="button" onClick={() => onDescartar(null)} textStyle="caption" fontWeight="600" color="fg.link" _hover={{ textDecoration: 'underline' }}>
              Desfazer
            </Box>
          </Flex>
        )}
      </Box>
      <Flex gap="1" justify="flex-end" gridColumn={{ base: '2', md: 'auto' }} gridRow={{ base: '1', md: 'auto' }} visibility={editando ? 'hidden' : 'visible'}>
        {!descarte && (
          <Button size="xs" variant="ghost" color="fg.muted" onClick={abrir} aria-label={`Editar ${ROTULO_CAMPO[chave]}`}>
            Editar
          </Button>
        )}
        {!descarte && ls.length > 0 && <MenuDescartar onEscolher={onDescartar} />}
      </Flex>
    </Grid>
  )
}

// A 1ª linha de cada grupo não tem a linha cinza de cima: a linha azul do subtítulo já separa
const SEM_LINHA_NA_PRIMEIRA = { '& > *:first-of-type': { borderTopWidth: '0' } }

// Subtítulo de cada grupo dentro do painel (padrão "Resultado do ciclo" da Visão geral: cardTitle, sem faixa)
// VARIAÇÕES do resumo "3 campos encontrados em 1 URL" (Thiago, 09/12/2026): o sublinhado vai só até o fim do
// título, e o resumo sai de baixo dele. Botão flutuante "Resumo:" alterna entre elas.
//   A · À direita: na mesma linha, encostado na direita do painel
//   B · Embaixo: legenda logo abaixo do sublinhado
//   C · Etiqueta: etiqueta cinza ao lado do título
const VARIACOES_RESUMO = [
  { valor: 'A', rotulo: 'A · À direita', descricao: 'Resumo na mesma linha, encostado na direita do painel' },
  { valor: 'B', rotulo: 'B · Embaixo', descricao: 'Resumo como legenda, logo abaixo do sublinhado' },
  { valor: 'C', rotulo: 'C · Etiqueta', descricao: 'Resumo numa etiqueta cinza ao lado do título' },
]
const VariacaoResumo = createContext('A')

function CabecalhoGrupo({ titulo, resumo, primeiro }) {
  const variacao = useContext(VariacaoResumo)
  // Espaços (Thiago, 09/12/2026): título → linha 8px (testados 4px, colado, e 12px); entre grupos 40px (era 24px).
  // Sublinhado na cor do título (fg.heading), 2px, só até o fim do título.
  // Testados antes: linha na largura toda, em accent.border e accent.300 (fracos), 1px (fino), e sublinhado pegando o resumo.
  const tituloSublinhado = (
    <Text as="h3" textStyle="cardTitle" color="fg.heading" w="fit-content" pb="2" borderBottomWidth="2px" borderColor="fg.heading">
      {titulo}
    </Text>
  )
  const mt = primeiro ? '0' : '10'
  if (variacao === 'B')
    return (
      <Box mt={mt} mb="1">
        {tituloSublinhado}
        <Text textStyle="caption" color="fg.muted" mt="1.5">
          {resumo}
        </Text>
      </Box>
    )
  if (variacao === 'C')
    return (
      <Flex align="center" gap="2" flexWrap="wrap" mt={mt}>
        {tituloSublinhado}
        <Tag tone="neutral" label={resumo} size="sm" mb="2" />
      </Flex>
    )
  return (
    <Flex align="baseline" justify="space-between" gap="3" flexWrap="wrap" mt={mt}>
      {tituloSublinhado}
      <Text textStyle="caption" color="fg.muted">
        {resumo}
      </Text>
    </Flex>
  )
}

function Categorias({ categorias, setCategorias }) {
  const [incluindo, setIncluindo] = useState(false)
  const [nova, setNova] = useState('')
  const incluir = () => {
    const c = nova.trim()
    if (c && !categorias.includes(c)) setCategorias([...categorias, c])
    setNova('')
  }
  return (
    <Box py="3" borderTopWidth="1px" borderColor="border.subtle">
      <Flex align="center" justify="space-between" gap="3" mb="2">
        <Text textStyle="bodySm" fontWeight="600" color="fg.heading">
          Categorias ({categorias.length})
        </Text>
        <Button size="xs" variant="ghost" color="fg.muted" onClick={() => setIncluindo(true)}>
          <Icon name="plus" size={14} />
          Incluir
        </Button>
      </Flex>
      {incluindo && (
        <Flex gap="2" mb="2.5" maxW="420px">
          <Input
            size="sm"
            autoFocus
            placeholder="Nova categoria" // ⚠️ TEXTO NOVO
            value={nova}
            onChange={(e) => setNova(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') incluir()
              if (e.key === 'Escape') setIncluindo(false)
            }}
          />
          <Button size="sm" variant="outline" onClick={incluir} disabled={!nova.trim()}>
            Incluir
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setIncluindo(false)}>
            Fechar
          </Button>
        </Flex>
      )}
      <Flex gap="1.5" flexWrap="wrap">
        {categorias.map((c) => (
          <Flex key={c} as="span" align="center" gap="1" h="24px" pl="2" pr="1" borderRadius="l1" bg="bg.subtle" borderWidth="1px" borderColor="border.subtle" textStyle="caption" color="fg">
            {c}
            <Box as="button" type="button" onClick={() => setCategorias(categorias.filter((x) => x !== c))} aria-label={`Remover ${c}`} display="inline-flex" color="fg.muted" borderRadius="l1" _hover={{ color: 'fg.heading', bg: 'bg.muted' }}>
              <Icon name="x" size={12} />
            </Box>
          </Flex>
        ))}
      </Flex>
    </Box>
  )
}


// ── Revisão da varredura ─────────────────────────────────────────────────────
function PainelRevisao({ resultado, varridos, setResultado, onDescartarTudo, onAplicar }) {
  const [aoAplicarAberto, setAoAplicarAberto] = useState(false)
  const set = (parte) => setResultado((r) => ({ ...r, ...parte(r) }))
  const n = (id) => linhasDoTexto(varridos[id] ?? '').length
  const grupos = GRUPOS.filter((g) => n(g.id) > 0)
  const temProdutos = n('produtos') > 0
  if (!grupos.length && !temProdutos) {
    return (
      <Box as="section" layerStyle="panel" aria-label="Revisão da varredura" p={{ base: '4', md: '6' }}>
        <CabecalhoPainel titulo="Revisão da varredura" ajuda={AJUDA.revisao} rotuloAjuda="Sobre a revisão da varredura" />
        {/* ⚠️ TEXTO NOVO */}
        <Vazio titulo="Nenhuma varredura ainda" descricao="O que o crawler encontrar aparece aqui para revisão." />
      </Box>
    )
  }
  const { valores, editados, descartes, categorias } = resultado
  return (
    <Box as="section" layerStyle="panel" aria-label="Revisão da varredura" p={{ base: '4', md: '6' }}>
      <CabecalhoPainel titulo="Revisão da varredura" ajuda={AJUDA.revisao} rotuloAjuda="Sobre a revisão da varredura">
        <Button size="sm" variant="ghost" color="fg.muted" _hover={HOVER_PERIGO} onClick={onDescartarTudo}>
          Descartar
        </Button>
      </CabecalhoPainel>

      {grupos.map((g, i) => {
        const encontrados = g.campos.filter(([k]) => (valores[k] ?? []).length > 0).length
        return (
          <Box key={g.id}>
            <CabecalhoGrupo primeiro={i === 0} titulo={g.titulo} resumo={`${plural(encontrados, 'campo encontrado', 'campos encontrados')} em ${plural(n(g.id), 'URL', 'URLs')}`} />
            <Box css={SEM_LINHA_NA_PRIMEIRA}>
            {g.campos.map(([k]) => (
              <LinhaCampo
                key={k}
                chave={k}
                ls={valores[k] ?? []}
                editado={editados[k]}
                descarte={descartes[k]}
                onSalvar={(ls) => set((r) => ({ valores: { ...r.valores, [k]: ls }, editados: { ...r.editados, [k]: true } }))}
                onDescartar={(op) => set((r) => ({ descartes: { ...r.descartes, [k]: op } }))}
              />
            ))}
            </Box>
          </Box>
        )
      })}

      {temProdutos && (
        <>
          <CabecalhoGrupo
            primeiro={grupos.length === 0}
            titulo="Produtos e serviços"
            resumo={`${plural(varreduraApi.data.produtos?.output?.short_tail_keywords?.length ?? 0, 'categoria sugerida', 'categorias sugeridas')} em ${plural(n('produtos'), 'palavra', 'palavras')}`}
          />
          <Box css={SEM_LINHA_NA_PRIMEIRA}>
            <Categorias categorias={categorias} setCategorias={(c) => set(() => ({ categorias: c }))} />
          </Box>
        </>
      )}

      {/* Fim do painel: igual ao detalhe da Fila de Ações (botões no fim do conteúdo, sem faixa de fundo) */}
      <Box mt="5" pt="4" borderTopWidth="1px" borderColor="border.subtle">
        <Flex align="center" justify="space-between" gap="3" flexWrap="wrap">
          <Box as="button" type="button" onClick={() => setAoAplicarAberto((v) => !v)} aria-expanded={aoAplicarAberto} display="inline-flex" alignItems="center" gap="1" textStyle="caption" fontWeight="600" color="fg.link">
            <Icon name="chevron-right" size={14} transform={aoAplicarAberto ? 'rotate(90deg)' : undefined} transition="transform 0.15s" />
            O que acontece ao aplicar
          </Box>
          <Button size="sm" onClick={onAplicar}>
            Aplicar no briefing
          </Button>
        </Flex>
        {aoAplicarAberto && (
          <Text mt="2" textStyle="caption" color="fg.support" maxW="720px">
            {AO_APLICAR}
          </Text>
        )}
      </Box>
    </Box>
  )
}


// ── Versões do briefing ──────────────────────────────────────────────────────
function Versoes({ versoes }) {
  const [aberta, setAberta] = useState(null)
  return (
    <Box as="section" layerStyle="panel" aria-label="Versões do briefing" p={{ base: '4', md: '6' }}>
      <CabecalhoPainel titulo="Versões do briefing" ajuda={AJUDA.versoes} rotuloAjuda="Como funcionam as versões">
        <Button size="sm" variant="ghost" color="fg.muted">
          Limpar tudo
        </Button>
      </CabecalhoPainel>
      {versoes.map((v) => {
        const abre = aberta === v.id
        const c = v.contents ?? {}
        return (
          <Box key={v.id} borderTopWidth="1px" borderColor="border.subtle">
            <Grid
              as="button"
              type="button"
              onClick={() => setAberta(abre ? null : v.id)}
              aria-expanded={abre}
              w="calc(100% + 1.5rem)"
              mx="-3"
              templateColumns={{ base: 'auto 1fr auto', md: '40px 1fr 220px 130px 16px' }}
              columnGap="4"
              alignItems="center"
              px="3"
              py="2.5"
              textAlign="left"
              borderRadius="l2"
              _hover={{ bg: 'bg.subtle' }}
            >
              <Text textStyle="bodySm" fontWeight="700" color="fg.heading" fontVariantNumeric="tabular-nums">
                v{v.version}
              </Text>
              <Flex align="center" gap="2" minW={0}>
                <Text textStyle="bodySm" color="fg.heading" truncate>
                  {v.label}
                </Text>
                {v.is_current && <Tag tone="success" label="Atual" size="sm" />}
              </Flex>
              <Text display={{ base: 'none', md: 'block' }} textStyle="caption" color="fg.muted" fontVariantNumeric="tabular-nums">
                {plural(c.field_count ?? 0, 'campo', 'campos')}, {plural(c.category_count ?? 0, 'categoria', 'categorias')}
              </Text>
              <Text textStyle="caption" color="fg.muted" fontVariantNumeric="tabular-nums" textAlign={{ base: 'right', md: 'left' }}>
                {dataCurta(v.created_at)}
              </Text>
              <Icon display={{ base: 'none', md: 'block' }} name="chevron-down" size={16} color="fg.muted" transform={abre ? 'rotate(180deg)' : undefined} transition="transform 0.15s" />
            </Grid>
            {abre && (
              // Versão aberta: todos os campos com os valores, como no homolog (Thiago, 09/12/2026)
              <Box pb="4">
                {CAMPOS.filter(([k]) => (c.fields ?? []).includes(k)).map(([k, rotulo]) => (
                  <Grid key={k} templateColumns={{ base: '1fr', md: '180px 1fr' }} columnGap="4" rowGap="1" py="2" borderTopWidth="1px" borderColor="border.subtle">
                    <Text textStyle="bodySm" fontWeight="600" color="fg.heading">
                      {rotulo}
                    </Text>
                    <ValorCampo chave={k} ls={v.valores?.[k] ?? []} />
                  </Grid>
                ))}
                <Grid templateColumns={{ base: '1fr', md: '180px 1fr' }} columnGap="4" rowGap="1" py="2" borderTopWidth="1px" borderColor="border.subtle">
                  <Text textStyle="bodySm" fontWeight="600" color="fg.heading">
                    Categorias ({c.categories?.length ?? 0})
                  </Text>
                  <Flex gap="1.5" flexWrap="wrap">
                    {(c.categories ?? []).map((cat) => (
                      <Tag key={cat} tone="neutral" label={cat} size="sm" />
                    ))}
                  </Flex>
                </Grid>
                <Flex pt="3" borderTopWidth="1px" borderColor="border.subtle">
                  <Button size="xs" variant="outline">
                    Usar esta versão
                  </Button>
                </Flex>
              </Box>
            )}
          </Box>
        )
      })}
    </Box>
  )
}


// O briefing que vai ao MPI Plus: o atual com o que foi revisado por cima
function contentsDe(briefing) {
  const fields = CAMPOS.map(([k]) => k).filter((k) => (briefing.valores[k] ?? []).length > 0)
  return { fields, categories: briefing.categorias, field_count: fields.length, category_count: briefing.categorias.length }
}

// O briefing que vai ao MPI Plus: o atual com o que foi revisado por cima
function briefingAplicado(r) {
  const valores = { ...BRIEFING_ATUAL.valores }
  for (const [k] of CAMPOS) {
    if (r.descartes[k] === 'apagar') valores[k] = []
    else if (r.descartes[k] !== 'nao_aplicar' && (r.valores[k] ?? []).length) valores[k] = r.valores[k]
  }
  return { valores, categorias: r.categorias.length ? r.categorias : BRIEFING_ATUAL.categorias }
}


// ── Página ───────────────────────────────────────────────────────────────────
const ENTRADAS_DA_API = {
  contato: (varreduraApi.data.contato?.input?.urls ?? []).join('\n'),
  empresa: (varreduraApi.data.empresa?.input?.urls ?? []).join('\n'),
  produtos: (varreduraApi.data.produtos?.input?.palavras ?? []).join('\n'),
}
const ENTRADAS_VAZIAS = { contato: '', empresa: '', produtos: '' }
const novoResultado = (entradas) => ({ ...resultadoDaVarredura(entradas), entradas: { ...entradas }, editados: {}, descartes: {} })

// Valores de cada versão. A lista da API (/briefing/snapshots) só traz os NOMES dos campos; o homolog busca os
// valores ao abrir a versão (chamada ainda não levantada — pergunta para o dev).
// - versão com same_content_as_current: valores = briefing atual (/briefing/current) — real;
// - as outras: ⚠️ FICTÍCIO — valores do briefing atual nos campos que a versão tem (as categorias são as reais da versão).
const VERSOES_INICIAIS = versoesApi.data.map((v) => ({ ...v, valores: BRIEFING_ATUAL.valores }))

// Situações do botão flutuante "Situação:" (ferramenta do protótipo)
const SITUACOES = [
  { valor: 'nova', rotulo: 'Sem varredura', descricao: 'Projeto antigo, nunca varrido: campos vazios e nada para revisar' },
  { valor: 'varrida', rotulo: 'Varrida', descricao: 'Links e palavras da varredura real do projeto 30, com o resultado para revisar' },
]

function Pagina({ situacao }) {
  const inicial = situacao === 'nova' ? ENTRADAS_VAZIAS : ENTRADAS_DA_API
  const [entradas, setEntradas] = useState(inicial)
  // O que foi varrido por último em cada campo (null = nunca varrido)
  const [varridos, setVarridos] = useState(situacao === 'nova' ? { contato: null, empresa: null, produtos: null } : { ...ENTRADAS_DA_API })
  const [resultado, setResultado] = useState(() => novoResultado(inicial))
  const [versoes, setVersoes] = useState(VERSOES_INICIAIS)

  // Varre um grupo só: troca os campos dele (e as categorias, se for Produtos e serviços) pelo que o crawler achou
  const varrerGrupo = (id) => {
    const texto = entradas[id]
    setVarridos((s) => ({ ...s, [id]: texto }))
    const novo = resultadoDaVarredura({ ...ENTRADAS_VAZIAS, [id]: texto })
    setResultado((r) => {
      if (id === 'produtos') return { ...r, categorias: novo.categorias }
      const chaves = GRUPOS.find((g) => g.id === id).campos.map(([k]) => k)
      const tirar = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !chaves.includes(k)))
      return {
        ...r,
        valores: { ...r.valores, ...Object.fromEntries(chaves.map((k) => [k, novo.valores[k]])) },
        editados: tirar(r.editados),
        descartes: tirar(r.descartes),
      }
    })
  }
  const descartarTudo = () => {
    setVarridos({ contato: null, empresa: null, produtos: null })
    setResultado(novoResultado(ENTRADAS_VAZIAS))
  }
  const aplicar = () => {
    const b = briefingAplicado(resultado)
    setVersoes((vs) => {
      const n = Math.max(0, ...vs.map((v) => v.version)) + 1
      const nova = { id: `nova-${n}`, version: n, kind: 'applied', label: 'Varredura aplicada', created_at: new Date().toISOString(), is_current: true, contents: contentsDe(b), valores: b.valores }
      return [nova, ...vs.map((v) => ({ ...v, is_current: false }))]
    })
  }
  return (
    <Flex direction="column" gap="4">
      <Validacao v={validacaoApi.data} />
      <PainelVarredura entradas={entradas} setEntradas={setEntradas} varridos={varridos} onVarrer={varrerGrupo} />
      <PainelRevisao resultado={resultado} varridos={varridos} setResultado={setResultado} onDescartarTudo={descartarTudo} onAplicar={aplicar} />
      <Versoes versoes={versoes} />
    </Flex>
  )
}

export function Briefing() {
  const [situacao, setSituacao] = useState('varrida')
  const [resumo, setResumo] = useState('A')
  return (
    <VariacaoResumo.Provider value={resumo}>
      <Pagina key={situacao} situacao={situacao} />
      <ComparadorVariantes
        grupos={[
          { titulo: 'Situação:', valor: situacao, onChange: setSituacao, opcoes: SITUACOES },
          { titulo: 'Resumo:', valor: resumo, onChange: setResumo, opcoes: VARIACOES_RESUMO },
        ]}
      />
    </VariacaoResumo.Provider>
  )
}
