import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, CloseButton, Dialog, Drawer, Flex, IconButton, Input, Menu, NativeSelect, Portal, Table, Text, Textarea, chakra } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { Paginacao } from '../Paginacao.jsx'
import { menuContent, menuItem, menuItemSelected, menuLinkItem, menuSeparator } from '../project/menuStyles.js'
import { BlocoOnde, Etiquetas, Onde, Porque } from '../acoes/FilaDeAcoes.jsx'
import { ORDEM_SEVERIDADE, SEVERIDADE, dataBR, mesCurto, partes, tituloCurto, urlDaAcao } from '../acoes/regras.js'
import { DEVS, nomeDe, situacaoInicial, situacaoMuitas, tarefas } from '../../data/fila-execucao.js'

// FILA DE EXECUÇÃO (menu "Fila Front-end").
// Base: a tela do homolog (FrontendScreen): todos os clientes; "Concluir" pede a URL alterada e uma observação;
// os detalhes mostram a descrição e o texto aprovado com "Copiar".
// NOVO (não existe no homolog): RESPONSÁVEL da tarefa — o dev pega para ele; o gestor atribui.
// Desenho escolhido pelo Thiago em 07/12/2026 (era a variação B). As variações A (Comigo + backlog) e
// C (lista + painel) foram removidas; estão no commit 36ef1fc, se precisar recuperar.
// No protótipo, nada é salvo.

const MAX_OBS = 2000 // homolog
const agora = () => new Date().toISOString()
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`
const diaMes = (iso) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : null)

// ── estado da fila (quem é o responsável, conclusão) ─────────────────────────
function useFila(cenario) {
  const [sit, setSit] = useState(() => (cenario === 'muitas' ? situacaoMuitas : situacaoInicial))
  const de = (t) => sit[t.id] ?? {}
  const mudar = (ids, fn) =>
    setSit((s) => {
      const n = { ...s }
      for (const id of ids) n[id] = fn(n[id] ?? {})
      return n
    })
  return {
    de,
    atribuir: (ids, devId, quem) =>
      mudar(ids, (x) => (devId ? { ...x, responsavel: devId, atribuida_por: quem.nome, atribuida_em: agora() } : { ...x, responsavel: null, atribuida_por: null, atribuida_em: null })),
    concluir: (t, dados, quem) => mudar([t.id], (x) => ({ ...x, concluida: { por: quem.nome, em: agora(), ...dados } })),
  }
}

// Mais grave primeiro; na mesma gravidade, a aprovada há mais tempo primeiro
const ordenar = (lista) => [...lista].sort((a, b) => ORDEM_SEVERIDADE.indexOf(a.severidade) - ORDEM_SEVERIDADE.indexOf(b.severidade) || String(a.aprovada_em).localeCompare(String(b.aprovada_em)))

// ── peças em comum ───────────────────────────────────────────────────────────
function Avatar({ nome, size = 28 }) {
  const iniciais = nome.split(' ').map((p) => p[0]).slice(0, 2).join('')
  return (
    <Flex w={`${size}px`} h={`${size}px`} borderRadius="full" bg="accent.500" color="white" align="center" justify="center" flexShrink={0} textStyle="micro" fontWeight="700" title={nome}>
      {iniciais}
    </Flex>
  )
}

function Responsavel({ s, perfil, soAvatar = false }) {
  if (!s.responsavel)
    return (
      <Flex align="center" gap="1.5" color="fg.muted" title="Sem responsável">
        <Icon name="inbox" size={14} />
        {!soAvatar && <Text textStyle="caption">Sem responsável</Text>}
      </Flex>
    )
  const nome = nomeDe(s.responsavel)
  return (
    <Flex align="center" gap="1.5" minW={0}>
      <Avatar nome={nome} />
      {!soAvatar && (
        <Text textStyle="caption" color="fg" truncate>
          {s.responsavel === perfil.id ? 'Você' : nome}
        </Text>
      )}
    </Flex>
  )
}

function Severidade({ t }) {
  const s = SEVERIDADE[t.severidade] ?? SEVERIDADE.low
  return <Tag tone={s.tone} label={s.rotulo} dot size="sm" />
}

// Faixa de devolução (homolog: "Devolvida: motivo — por X em dd/mm")
function Devolvida({ s }) {
  const d = s.devolucao
  if (!d || s.concluida) return null
  return (
    <Text mt="1.5" px="2" py="1" borderRadius="l1" bg="intent.attention.surface" color="intent.attention.fg" textStyle="caption" fontWeight="600" alignSelf="flex-start">
      Devolvida: {d.motivo}
      {d.devolvida_por ? ` — por ${d.devolvida_por}` : ''}
      {d.devolvida_em ? ` em ${diaMes(d.devolvida_em)}` : ''}
    </Text>
  )
}

function BotaoCopiar({ texto, rotulo }) {
  const [ok, setOk] = useState(false)
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto)
      setOk(true)
      setTimeout(() => setOk(false), 1500)
    } catch {
      // sem permissão de copiar: o texto continua selecionável
    }
  }
  return (
    <Button size="xs" variant="surface" onClick={copiar} aria-label={`Copiar ${rotulo}`}>
      <Icon name={ok ? 'check' : 'copy'} size={12} />
      {ok ? 'Copiado' : 'Copiar'}
    </Button>
  )
}

// Texto aprovado na aba Conteúdo, pronto para copiar (homolog: componente do "Ver ação")
function ConteudoAprovado({ t }) {
  const c = t.conteudo
  if (!c)
    return (
      <Text textStyle="bodySm" color="fg.muted">
        Esta ação não tem conteúdo para copiar. Siga a instrução da ação.
      </Text>
    )
  const blocos = c.blocos ?? []
  const textoTodo = blocos.map((b) => (b.nivel === 'li' ? `• ${b.texto}` : b.texto)).join('\n\n')
  const Campo = ({ rotulo, texto, children }) => (
    <Box>
      <Flex align="center" justify="space-between" gap="3" mb="0.5">
        <Text textStyle="caption" color="fg.muted">
          {rotulo}
        </Text>
        {texto && <BotaoCopiar texto={texto} rotulo={rotulo} />}
      </Flex>
      {texto ? children : <Text textStyle="bodySm" color="fg.muted">não informado</Text>}
    </Box>
  )
  return (
    <Flex direction="column" gap="3">
      <Text textStyle="caption" color="fg.muted">
        Versão {c.versao} · aprovada{t.aprovada_por ? ` por ${t.aprovada_por}` : ''}
        {t.aprovada_em ? ` em ${dataBR(t.aprovada_em)}` : ''}
      </Text>
      <Campo rotulo="Title" texto={c.titulo}>
        <Text textStyle="bodySm">{c.titulo}</Text>
      </Campo>
      <Campo rotulo="Meta description" texto={c.meta_description}>
        <Text textStyle="bodySm">{c.meta_description}</Text>
      </Campo>
      <Campo rotulo="Texto" texto={textoTodo}>
        <Flex direction="column" gap="1.5" p="3" bg="bg.subtle" borderRadius="l2">
          {blocos.map((b) => (
            <Text key={b.id} textStyle={b.nivel === 'p' || b.nivel === 'li' ? 'bodySm' : 'label'} color={b.nivel === 'p' || b.nivel === 'li' ? 'fg' : 'fg.heading'} ps={b.nivel === 'li' ? '3' : undefined}>
              {b.nivel === 'li' ? `• ${b.texto}` : b.texto}
            </Text>
          ))}
        </Flex>
      </Campo>
    </Flex>
  )
}

function Historico({ t, s }) {
  const linhas = [
    t.aprovada_em && `Aprovada por ${t.aprovada_por ?? '—'} em ${dataBR(t.aprovada_em)}`,
    s.responsavel && s.atribuida_em && `${s.atribuida_por === nomeDe(s.responsavel) ? `${nomeDe(s.responsavel)} pegou para si` : `Atribuída a ${nomeDe(s.responsavel)} por ${s.atribuida_por}`} em ${dataBR(s.atribuida_em)}`,
    s.devolucao && `Devolvida por ${s.devolucao.devolvida_por} em ${dataBR(s.devolucao.devolvida_em)}`,
    s.concluida && `Concluída por ${s.concluida.por} em ${dataBR(s.concluida.em)}${s.concluida.url ? ` · ${s.concluida.url}` : ''}`,
  ].filter(Boolean)
  return (
    <Flex direction="column" gap="0.5">
      {linhas.map((l) => (
        <Text key={l} textStyle="caption" color="fg.muted">
          {l}
        </Text>
      ))}
    </Flex>
  )
}

// Modal "Concluir ação" — textos e regras do homolog (URL obrigatória, observação até 2.000)
function ConcluirDialog({ alvo, onClose, onConfirmar }) {
  const [url, setUrl] = useState('')
  const [obs, setObs] = useState('')
  useEffect(() => {
    setUrl('') // homolog: começa vazio
    setObs('')
  }, [alvo])
  return (
    <Dialog.Root open={!!alvo} onOpenChange={(d) => !d.open && onClose()} placement="center">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg="bg.panel" borderRadius="l3" boxShadow="overlay" maxW="480px">
            <Dialog.Header>
              <Dialog.Title textStyle="sectionTitle" color="fg.heading">
                Concluir ação
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              {alvo && (
                <Flex direction="column" gap="3.5">
                  <Box>
                    <Text textStyle="bodySm" color="fg.muted" lineClamp={2}>
                      {partes(alvo).resumo}
                    </Text>
                    <Text textStyle="bodySm" color="fg.muted" mt="1">
                      Informe a página que você alterou.
                    </Text>
                  </Box>
                  <Box>
                    <Text as="label" htmlFor="concluir-url" display="block" textStyle="label" color="fg.heading" mb="1">
                      URL alterada
                    </Text>
                    <Input id="concluir-url" size="sm" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://exemplo.com.br/pagina" autoFocus />
                  </Box>
                  <Box>
                    <Text as="label" htmlFor="concluir-obs" display="block" textStyle="label" color="fg.heading" mb="1">
                      Observação (opcional)
                    </Text>
                    <Textarea id="concluir-obs" size="sm" rows={3} maxLength={MAX_OBS} value={obs} onChange={(e) => setObs(e.target.value)} />
                  </Box>
                </Flex>
              )}
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" size="sm" onClick={onClose}>
                Cancelar
              </Button>
              <Button size="sm" disabled={!url.trim()} onClick={() => onConfirmar(alvo, { url: url.trim(), observacao: obs.trim() })}>
                Confirmar
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

function Vazio({ texto }) {
  return (
    <Text textStyle="bodySm" color="fg.muted" px="4" py="5">
      {texto}
    </Text>
  )
}

function SelectSimples({ rotulo, valor, onChange, opcoes, w = '200px' }) {
  return (
    <NativeSelect.Root size="sm" w={w}>
      <NativeSelect.Field aria-label={rotulo} value={valor} onChange={(e) => onChange(e.target.value)}>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  )
}

// ── Tabelas com filtros (pedidos do Thiago, 07/12/2026) ─────────────────────
// Dev: duas tabelas — "Atribuídas a mim" e "Sem responsável" —, CADA UMA com os seus filtros.
// Gestor: uma tabela só, com os filtros no topo.
// Status: só Pendente, Devolvida e Concluída (o dev só tem uma ação: concluir; não existe "em andamento").
// Quem atribui: o GESTOR escolhe qualquer dev (seletor). O DEV só pega para ele ("Pegar para mim").
// Clicar na linha (ou em "Ver detalhes", sempre o último à direita) abre a tarefa numa GAVETA à direita, com o fundo escurecido.
// Cada tabela mostra no máximo 10 linhas, com a Paginação do homolog.
const POR_PAGINA = 10

const STATUS_TAREFA = {
  pendente: { rotulo: 'Pendente', tone: 'neutral' },
  devolvida: { rotulo: 'Devolvida', tone: 'warning' },
  concluida: { rotulo: 'Concluída', tone: 'success' },
}
const ORDEM_STATUS = ['pendente', 'devolvida', 'concluida']
// Devolvida = o analista recusou a conclusão (faixa "Devolvida" do homolog) e ela voltou a ser feita
function statusDe(s) {
  if (s.concluida) return 'concluida'
  if (s.devolucao) return 'devolvida'
  return 'pendente'
}

function StatusTarefa({ s }) {
  const st = STATUS_TAREFA[statusDe(s)]
  return <Tag tone={st.tone} label={st.rotulo} size="sm" />
}

// Padrão: só o que ainda falta fazer
const FILTROS_INICIAIS = { busca: '', status: ['pendente', 'devolvida'], responsavel: [], cliente: [], severidade: [] }

// Filtro em menu com várias escolhas (como os do Jira)
function FiltroMenu({ rotulo, opcoes, selecionados, onChange }) {
  const n = selecionados.length
  const resumo = n === 0 ? rotulo : n === 1 ? `${rotulo}: ${opcoes.find((o) => o.valor === selecionados[0])?.rotulo ?? ''}` : `${rotulo}: ${n}`
  const alternar = (v) => onChange(selecionados.includes(v) ? selecionados.filter((x) => x !== v) : [...selecionados, v])
  return (
    <Menu.Root closeOnSelect={false} positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <Button size="sm" variant="surface" {...(n ? { bg: 'accent.subtle', borderColor: 'accent.border', color: 'accent.fg', _hover: { bg: 'accent.muted' } } : {})}>
          {resumo}
          <Icon name="chevron-down" size={14} />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} minW="230px">
            {opcoes.map((o) => {
              const marcado = selecionados.includes(o.valor)
              return (
                <Menu.CheckboxItem key={o.valor} value={o.valor} checked={marcado} onCheckedChange={() => alternar(o.valor)} {...menuItem}>
                  <Flex w="16px" h="16px" flexShrink={0} borderRadius="l1" borderWidth="1.5px" borderColor={marcado ? 'accent.solid' : 'border.emphasized'} bg={marcado ? 'accent.solid' : 'bg.panel'} color="white" align="center" justify="center">
                    {marcado && <Icon name="check" size={11} />}
                  </Flex>
                  <Box flex="1" minW={0}>{o.conteudo ?? <Text textStyle="bodySm">{o.rotulo}</Text>}</Box>
                  {o.n != null && (
                    <Text textStyle="caption" color="fg.muted" fontVariantNumeric="tabular-nums">
                      {o.n}
                    </Text>
                  )}
                </Menu.CheckboxItem>
              )
            })}
            {n > 0 && (
              <>
                <Menu.Separator {...menuSeparator} />
                <Menu.Item value="limpar" onClick={() => onChange([])} {...menuLinkItem} textStyle="bodySm">
                  Limpar
                </Menu.Item>
              </>
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

// `campos`: quais filtros esta barra mostra além da busca, do cliente e da severidade
function BarraFiltros({ filtros, setFiltros, lista, fila, campos = {}, inicial }) {
  const mudar = (k) => (v) => setFiltros((f) => ({ ...f, [k]: v }))
  const conta = (fn) => lista.filter(fn).length
  const clientes = [...new Map(lista.map((t) => [t.cliente.id, t.cliente])).values()]
  const alterado = JSON.stringify(filtros) !== JSON.stringify(inicial)
  return (
    <Flex gap="2" align="center" flexWrap="wrap">
      <Box position="relative" w={{ base: '100%', md: '260px' }}>
        <Box position="absolute" left="2.5" top="50%" transform="translateY(-50%)" color="fg.muted" pointerEvents="none" display="flex">
          <Icon name="search" size={15} />
        </Box>
        <Input size="sm" ps="8" value={filtros.busca} onChange={(e) => mudar('busca')(e.target.value)} placeholder="Buscar ação, página ou cliente" aria-label="Buscar" />
      </Box>
      {campos.status && (
        <FiltroMenu
          rotulo="Status"
          selecionados={filtros.status}
          onChange={mudar('status')}
          opcoes={ORDEM_STATUS.map((k) => ({ valor: k, rotulo: STATUS_TAREFA[k].rotulo, n: conta((t) => statusDe(fila.de(t)) === k) }))}
        />
      )}
      {campos.responsavel && (
        <FiltroMenu
          rotulo="Responsável"
          selecionados={filtros.responsavel}
          onChange={mudar('responsavel')}
          opcoes={[
            { valor: 'sem', rotulo: 'Sem responsável', n: conta((t) => !fila.de(t).responsavel) },
            ...DEVS.map((d) => ({
              valor: d.id,
              rotulo: d.nome,
              n: conta((t) => fila.de(t).responsavel === d.id),
              conteudo: (
                <Flex align="center" gap="2">
                  <Avatar nome={d.nome} size={24} />
                  <Text textStyle="bodySm">{d.nome}</Text>
                </Flex>
              ),
            })),
          ]}
        />
      )}
      <FiltroMenu rotulo="Cliente" selecionados={filtros.cliente} onChange={mudar('cliente')} opcoes={clientes.map((c) => ({ valor: String(c.id), rotulo: c.nome, n: conta((t) => t.cliente.id === c.id) }))} />
      <FiltroMenu rotulo="Severidade" selecionados={filtros.severidade} onChange={mudar('severidade')} opcoes={ORDEM_SEVERIDADE.map((k) => ({ valor: k, rotulo: SEVERIDADE[k].rotulo, n: conta((t) => t.severidade === k) }))} />
      {alterado && (
        <Box as="button" type="button" onClick={() => setFiltros(inicial)} textStyle="bodySm" fontWeight="600" color="fg.link" px="2" _hover={{ textDecoration: 'underline' }}>
          Restaurar filtros
        </Box>
      )}
    </Flex>
  )
}

function aplicarFiltros(lista, f, fila) {
  const termo = f.busca.trim().toLowerCase()
  return lista.filter((t) => {
    const s = fila.de(t)
    if (f.status.length && !f.status.includes(statusDe(s))) return false
    if (f.responsavel.length && !f.responsavel.includes(s.responsavel ?? 'sem')) return false
    if (f.cliente.length && !f.cliente.includes(String(t.cliente.id))) return false
    if (f.severidade.length && !f.severidade.includes(t.severidade)) return false
    if (termo && ![tituloCurto(t), urlDaAcao(t) ?? '', t.cliente.nome].some((x) => x.toLowerCase().includes(termo))) return false
    return true
  })
}

// GESTOR — seletor de responsável no MESMO desenho do botão "Analista" do cabeçalho do projeto:
// círculo tracejado + "Atribuir" quando vazio; menu com "Sem responsável", os devs e um rodapé.
function EscolherResponsavel({ valor, onChange }) {
  const nome = valor ? nomeDe(valor) : null
  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }} onSelect={(d) => onChange(d.value === 'sem' || d.value === valor ? null : d.value)}>
      <Menu.Trigger asChild>
        <Flex as="button" type="button" onClick={(e) => e.stopPropagation()} align="center" gap="2" h="36px" ps="1" pe="2.5" borderRadius="l2" borderWidth="1px" borderColor="transparent" textAlign="left" maxW="100%" _hover={{ bg: 'bg.panel', borderColor: 'border.emphasized' }} aria-label={nome ? `Responsável: ${nome}. Trocar` : 'Atribuir responsável'}>
          {nome ? (
            <Avatar nome={nome} />
          ) : (
            <Flex w="28px" h="28px" borderRadius="full" borderWidth="1.5px" borderStyle="dashed" borderColor="border.emphasized" align="center" justify="center" color="fg.muted" flexShrink={0}>
              <Icon name="plus" size={14} />
            </Flex>
          )}
          <Text textStyle="caption" fontWeight="600" color={nome ? 'fg' : 'fg.link'} truncate>
            {nome ?? 'Atribuir'}
          </Text>
          <Icon name="chevron-down" size={12} color="fg.muted" />
        </Flex>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} minW="250px" onClick={(e) => e.stopPropagation()}>
            <Menu.Item value="sem" {...menuItem} {...(!valor ? menuItemSelected : {})}>
              <Flex w="28px" h="28px" borderRadius="full" borderWidth="1.5px" borderStyle="dashed" borderColor="border.emphasized" flexShrink={0} />
              <Text textStyle="bodySm" flex="1" fontWeight={!valor ? '600' : '400'}>
                Sem responsável
              </Text>
              {!valor && <Icon name="check" size={14} color="accent.solid" />}
            </Menu.Item>
            <Menu.Separator {...menuSeparator} />
            {DEVS.map((d) => (
              <Menu.Item key={d.id} value={d.id} {...menuItem} {...(valor === d.id ? menuItemSelected : {})}>
                <Avatar nome={d.nome} />
                <Text textStyle="bodySm" flex="1" fontWeight={valor === d.id ? '600' : '400'}>
                  {d.nome}
                </Text>
                {valor === d.id && <Icon name="check" size={14} color="accent.solid" />}
              </Menu.Item>
            ))}
            <Menu.Separator {...menuSeparator} />
            <Text textStyle="caption" color="fg.muted" px="2.5" py="2">
              Só aparecem devs ativos da equipe de front-end.
            </Text>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

// `base`: as tarefas da tabela antes dos filtros. Filtros: `filtrosDeFora` (gestor, barra no topo)
// ou a barra própria da tabela (dev), com os campos de `campos`.
function TabelaTarefas({ titulo, ajuda, base, perfil, fila, modo, onAbrir, onConcluir, vazio, filtrosDeFora, campos, selecao }) {
  const [filtrosProprios, setFiltrosProprios] = useState(FILTROS_INICIAIS)
  const filtros = filtrosDeFora ?? filtrosProprios
  const [pagina, setPagina] = useState(1)
  const chaveFiltros = JSON.stringify(filtros)
  useEffect(() => setPagina(1), [chaveFiltros])
  const ordenadas = ordenar(aplicarFiltros(base, filtros, fila))
  const ultima = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA))
  const atual = Math.min(pagina, ultima)
  const daPagina = ordenadas.slice((atual - 1) * POR_PAGINA, atual * POR_PAGINA)
  const minhas = modo === 'minhas'
  const dev = perfil.papel === 'dev' // coluna de botões só na visão do dev
  const colunas = 6 + (dev ? 1 : 0) + (selecao ? 1 : 0)
  const todasMarcadas = selecao && daPagina.length > 0 && daPagina.every((t) => selecao.marcadas.has(t.id))

  // Telas menores: a tabela rola na horizontal e a coluna de ações fica FIXA à direita.
  // Enquanto houver conteúdo escondido atrás dela, aparece um esmaecido na borda esquerda da coluna.
  const rolagemRef = useRef(null)
  const [escondeConteudo, setEscondeConteudo] = useState(false)
  useEffect(() => {
    const el = rolagemRef.current
    if (!el) return
    const medir = () => setEscondeConteudo(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    medir()
    el.addEventListener('scroll', medir, { passive: true })
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', medir)
      ro.disconnect()
    }
  }, [])
  // coluna fixa: o fundo herda o da linha (inclusive no hover)
  const fixa = {
    position: 'sticky',
    right: 0,
    zIndex: 1,
    bg: 'inherit',
    _before: escondeConteudo
      ? { content: '""', position: 'absolute', top: 0, bottom: 0, left: '-24px', w: '24px', pointerEvents: 'none', bgGradient: 'to-r', gradientFrom: 'transparent', gradientTo: 'rgba(15, 23, 42, 0.10)' }
      : undefined,
    ...(escondeConteudo ? { borderLeftWidth: '1px', borderLeftColor: 'border' } : {}),
  }

  return (
    <Box as="section" aria-label={titulo}>
      <Flex align="baseline" gap="2" mb="2.5" flexWrap="wrap">
        <Text as="h2" textStyle="sectionTitle" color="fg.heading">
          {titulo}
        </Text>
        <Text textStyle="bodySm" color="fg.muted" fontVariantNumeric="tabular-nums">
          {ordenadas.length === base.length ? base.length : `${ordenadas.length} de ${base.length}`}
        </Text>
        {ajuda && (
          <Text textStyle="caption" color="fg.muted">
            · {ajuda}
          </Text>
        )}
      </Flex>
      {!filtrosDeFora && (
        <Box mb="2.5">
          <BarraFiltros filtros={filtrosProprios} setFiltros={setFiltrosProprios} lista={base} fila={fila} campos={campos} inicial={FILTROS_INICIAIS} />
        </Box>
      )}
      <Box layerStyle="panel" overflow="hidden">
        <Box ref={rolagemRef} overflowX="auto">
          <Table.Root size="sm" interactive aria-label={titulo} tableLayout="fixed" minW="1060px">
            <Table.Header>
              <Table.Row>
                {selecao && (
                  <Table.ColumnHeader w="36px" ps="4">
                    <Marcar type="checkbox" aria-label="Selecionar as tarefas desta página" checked={!!todasMarcadas} onChange={() => selecao.definir(daPagina.map((t) => t.id), !todasMarcadas)} />
                  </Table.ColumnHeader>
                )}
                {/* larguras fixas: as colunas das duas tabelas do dev ficam alinhadas */}
                <Table.ColumnHeader ps={selecao ? undefined : '4'}>Ação</Table.ColumnHeader>
                <Table.ColumnHeader w="170px">Cliente</Table.ColumnHeader>
                <Table.ColumnHeader w="104px">Severidade</Table.ColumnHeader>
                <Table.ColumnHeader w="112px">Status</Table.ColumnHeader>
                <Table.ColumnHeader w={dev ? "156px" : "176px"}>Responsável</Table.ColumnHeader>
                <Table.ColumnHeader w="112px" pe={dev ? undefined : "4"}>Aprovada</Table.ColumnHeader>
                {dev && <Table.ColumnHeader w="208px" pe="4" {...fixa} bg="bg.muted" />}
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {daPagina.length === 0 && (
                <Table.Row _hover={{ bg: 'transparent' }}>
                  <Table.Cell colSpan={colunas} p="0">
                    <Vazio texto={vazio} />
                  </Table.Cell>
                </Table.Row>
              )}
              {daPagina.map((t) => {
                const s = fila.de(t)
                const marcada = selecao?.marcadas.has(t.id)
                const responsavel = s.concluida || minhas
                  ? <Responsavel s={s} perfil={perfil} />
                  : dev
                    ? <Responsavel s={s} perfil={perfil} />
                    : <EscolherResponsavel valor={s.responsavel} onChange={(d) => fila.atribuir([t.id], d, perfil)} />
                return (
                  <Table.Row key={t.id} onClick={() => onAbrir(t.id)} cursor="pointer" bg={marcada ? 'bg.subtle' : undefined}>
                    {selecao && (
                      <Table.Cell ps="4" onClick={(e) => e.stopPropagation()}>
                        <Marcar type="checkbox" aria-label={`Selecionar ${tituloCurto(t)}`} checked={!!marcada} onChange={() => selecao.definir([t.id], !marcada)} />
                      </Table.Cell>
                    )}
                    <Table.Cell ps={selecao ? undefined : '4'}>
                      <Text textStyle="bodySm" fontWeight="600" color="fg.heading" lineClamp={2}>
                        {tituloCurto(t)}
                      </Text>
                      <Onde a={t} mt="0.5" />
                    </Table.Cell>
                    <Table.Cell>
                      <Text textStyle="bodySm" color="fg" truncate title={t.cliente.nome}>
                        {t.cliente.nome}
                      </Text>
                      <Text textStyle="caption" color="fg.muted">
                        Ciclo {mesCurto(t.ciclo)}
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Severidade t={t} />
                    </Table.Cell>
                    <Table.Cell>
                      <StatusTarefa s={s} />
                    </Table.Cell>
                    <Table.Cell>{responsavel}</Table.Cell>
                    <Table.Cell pe={dev ? undefined : '4'}>
                      <Text textStyle="bodySm" color="fg" fontVariantNumeric="tabular-nums">
                        {diaMes(t.aprovada_em)}
                      </Text>
                      {t.aprovada_por && (
                        <Text textStyle="caption" color="fg.muted" truncate>
                          {t.aprovada_por}
                        </Text>
                      )}
                    </Table.Cell>
                    {dev && (
                      <Table.Cell ps="3" pe="4" onClick={(e) => e.stopPropagation()} {...fixa}>
                        {/* A ação principal da tabela fica sempre no mesmo lugar (Concluir / Pegar para mim);
                            "Ver detalhes" sempre colado à direita. Mesma largura nas duas tabelas → colunas alinhadas. */}
                        <Flex gap="2" justify="flex-end" align="center">
                          {minhas && !s.concluida && (
                            <Button size="xs" variant="surface" onClick={() => onConcluir(t)}>
                              <Icon name="check" size={12} />
                              Concluir
                            </Button>
                          )}
                          {!minhas && !s.responsavel && (
                            <Button size="xs" variant="surface" onClick={() => fila.atribuir([t.id], perfil.id, perfil)}>
                              <Icon name="user-plus" size={12} />
                              Pegar para mim
                            </Button>
                          )}
                          <IconButton size="xs" variant="surface" aria-label="Ver detalhes" title="Ver detalhes" onClick={() => onAbrir(t.id)}>
                            <Icon name="eye" size={14} />
                          </IconButton>
                        </Flex>
                      </Table.Cell>
                    )}
                  </Table.Row>
                )
              })}
            </Table.Body>
          </Table.Root>
        </Box>
        {ordenadas.length > POR_PAGINA && (
          <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" px="4" py="4" borderTopWidth="1px" borderColor="border.subtle">
            <Text textStyle="caption" color="fg.muted" fontVariantNumeric="tabular-nums">
              {(atual - 1) * POR_PAGINA + 1}–{Math.min(atual * POR_PAGINA, ordenadas.length)} de {ordenadas.length}
            </Text>
            <Paginacao pagina={atual} ultimaPagina={ultima} onChange={setPagina} />
          </Flex>
        )}
      </Box>
    </Box>
  )
}

// Gaveta da tarefa: abre à direita, por cima da página, e escurece o fundo
function GavetaTarefa({ t, perfil, fila, onFechar, onConcluir }) {
  return (
    <Drawer.Root open={!!t} onOpenChange={(e) => !e.open && onFechar()} placement="end" size="lg">
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content bg="bg.panel" maxW="680px">
            {t && <PainelTarefa t={t} s={fila.de(t)} perfil={perfil} fila={fila} onConcluir={onConcluir} />}
            <Drawer.CloseTrigger asChild>
              <CloseButton size="sm" position="absolute" top="3" right="3" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}

const Marcar = chakra('input')

function Tabelas({ lista, perfil, fila, onConcluir }) {
  const gestor = perfil.papel === 'gestor'
  const [filtros, setFiltros] = useState(FILTROS_INICIAIS) // só o gestor usa (barra no topo)
  const [abertaId, setAbertaId] = useState(null)
  const [marcadas, setMarcadas] = useState(() => new Set())
  const [destino, setDestino] = useState('')
  useEffect(() => {
    setFiltros(FILTROS_INICIAIS)
    setMarcadas(new Set())
  }, [perfil.papel])

  const aberta = lista.find((t) => t.id === abertaId) ?? null
  const comuns = { perfil, fila, onAbrir: setAbertaId, onConcluir }
  const selecao = {
    marcadas,
    definir: (ids, marcar) =>
      setMarcadas((m) => {
        const n = new Set(m)
        for (const id of ids) marcar ? n.add(id) : n.delete(id)
        return n
      }),
  }

  return (
    <Flex direction="column" gap="7">
      {gestor ? (
        <Flex direction="column" gap="4">
          <BarraFiltros filtros={filtros} setFiltros={setFiltros} lista={lista} fila={fila} campos={{ status: true, responsavel: true }} inicial={FILTROS_INICIAIS} />
          {marcadas.size > 0 && (
            <Flex align="center" gap="3" flexWrap="wrap" px="4" py="2.5" borderRadius="l2" bg="intent.info.surface" borderWidth="1px" borderColor="intent.info.border">
              <Text textStyle="bodySm" fontWeight="600" color="intent.info.fg">
                {plural(marcadas.size, 'tarefa selecionada', 'tarefas selecionadas')}
              </Text>
              <SelectSimples rotulo="Atribuir a" valor={destino} onChange={setDestino} opcoes={[{ valor: '', rotulo: 'Atribuir a…' }, ...DEVS.map((d) => ({ valor: d.id, rotulo: d.nome })), { valor: 'ninguem', rotulo: 'Sem responsável' }]} />
              <Button
                size="sm"
                disabled={!destino}
                onClick={() => {
                  fila.atribuir([...marcadas], destino === 'ninguem' ? null : destino, perfil)
                  setMarcadas(new Set())
                  setDestino('')
                }}
              >
                Atribuir
              </Button>
              <Box as="button" type="button" onClick={() => setMarcadas(new Set())} textStyle="caption" fontWeight="600" color="fg.link" _hover={{ textDecoration: 'underline' }}>
                Limpar seleção
              </Box>
            </Flex>
          )}
          <TabelaTarefas titulo="Tarefas" ajuda="escolha quem vai fazer cada uma" base={lista} modo="atribuir" vazio="Nenhuma tarefa com esses filtros." filtrosDeFora={filtros} selecao={selecao} {...comuns} />
        </Flex>
      ) : (
        <Flex direction="column" gap="10">
          <TabelaTarefas titulo="Atribuídas a mim" base={lista.filter((t) => fila.de(t).responsavel === perfil.id)} modo="minhas" campos={{ status: true }} vazio="Nada com você com esses filtros. Pegue uma tarefa sem responsável." {...comuns} />
          <Box as="hr" borderTopWidth="1px" borderColor="border" />
          <TabelaTarefas titulo="Sem responsável" ajuda="pegue uma tarefa para você" base={lista.filter((t) => !fila.de(t).responsavel)} modo="atribuir" vazio="Nenhuma tarefa sem responsável com esses filtros." {...comuns} />
        </Flex>
      )}

      <GavetaTarefa t={aberta} perfil={perfil} fila={fila} onFechar={() => setAbertaId(null)} onConcluir={onConcluir} />
    </Flex>
  )
}

// Conteúdo da gaveta da tarefa
function PainelTarefa({ t, s, perfil, fila, onConcluir }) {
  const gestor = perfil.papel === 'gestor'
  const meu = s.responsavel === perfil.id
  return (
    <Flex h="100%" direction="column" overflow="hidden">
      <Flex direction="column" gap="4" ps={{ base: '4', md: '6' }} pe="14" pt={{ base: '4', md: '6' }} pb="5" borderBottomWidth="1px" borderColor="border.subtle">
        <Flex direction="column" gap="2">
          <Text textStyle="caption" color="fg.muted">
            <Text as="span" fontWeight="600" color="fg.support">
              {t.cliente.nome}
            </Text>{' '}
            · Ciclo {mesCurto(t.ciclo)} · Dimensão {t.dimensao} · {t.dimensao_nome}
          </Text>
          <Etiquetas a={t} />
        </Flex>
        <Text as="h3" textStyle="sectionTitle" color="fg.heading">
          {partes(t).resumo}
        </Text>
        {urlDaAcao(t) && <BlocoOnde a={t} />}
        {/* responsável: o bloco novo desta tela */}
        <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" p="3" borderRadius="l2" borderWidth="1px" borderColor="border.subtle">
          <Flex align="center" gap="2">
            <Text textStyle="caption" color="fg.muted">
              Responsável
            </Text>
            {gestor && !s.concluida ? <EscolherResponsavel valor={s.responsavel} onChange={(dev) => fila.atribuir([t.id], dev, perfil)} /> : <Responsavel s={s} perfil={perfil} />}
          </Flex>
          {!gestor && !s.responsavel && (
            <Button size="xs" variant="surface" onClick={() => fila.atribuir([t.id], perfil.id, perfil)}>
              <Icon name="user-plus" size={12} />
              Pegar para mim
            </Button>
          )}
          {!gestor && meu && !s.concluida && (
            <Button size="xs" variant="ghost" onClick={() => fila.atribuir([t.id], null, perfil)}>
              Soltar
            </Button>
          )}
        </Flex>
        <Devolvida s={s} />
      </Flex>
      <Box flex="1" minH="80px" overflowY="auto" px={{ base: '4', md: '6' }} py="5">
        <Flex direction="column" gap="5">
          <Box>
            <Text textStyle="label" color="fg.heading" mb="1.5">
              Por que fazer
            </Text>
            <Porque a={t} />
          </Box>
          {t.conteudo && (
            <Box>
              <Text textStyle="label" color="fg.heading" mb="1.5">
                Conteúdo aprovado
              </Text>
              <ConteudoAprovado t={t} />
            </Box>
          )}
          <Historico t={t} s={s} />
        </Flex>
      </Box>
      <Box px={{ base: '4', md: '6' }} py="4" borderTopWidth="1px" borderColor="border.subtle">
        {s.concluida ? (
          <Text textStyle="caption" color="fg.muted">
            Concluída por {s.concluida.por}. Agora ela espera a validação do analista.
          </Text>
        ) : !gestor && meu ? (
          <Flex align="center" gap="3" flexWrap="wrap">
            <Button size="sm" onClick={() => onConcluir(t)}>
              <Icon name="check" size={12} />
              Concluir
            </Button>
            <Text textStyle="caption" color="fg.muted">
              Informe a página alterada. Depois, o analista valida.
            </Text>
          </Flex>
        ) : (
          <Text textStyle="caption" color="fg.muted">
            {gestor ? 'Escolha quem vai fazer esta tarefa.' : s.responsavel ? `Com ${nomeDe(s.responsavel)}.` : 'Pegue a tarefa para poder concluir.'}
          </Text>
        )}
      </Box>
    </Flex>
  )
}

// ── Página ───────────────────────────────────────────────────────────────────
export function FilaExecucao({ perfil }) {
  const fila = useFila(perfil.cenario)
  const [concluindo, setConcluindo] = useState(null)
  const abertas = tarefas.filter((t) => !fila.de(t).concluida)
  const nClientes = new Set(abertas.map((t) => t.cliente.id)).size
  const minhas = abertas.filter((t) => fila.de(t).responsavel === perfil.id).length
  const semDono = abertas.filter((t) => !fila.de(t).responsavel).length
  const props = { lista: tarefas, perfil, fila, onConcluir: setConcluindo }
  const resumo = useMemo(
    () => (perfil.papel === 'dev' ? `${plural(minhas, 'tarefa', 'tarefas')} com você · ${semDono} sem responsável` : `${semDono} sem responsável`),
    [perfil.papel, minhas, semDono],
  )

  return (
    <Box p={{ base: '4', md: '6' }} pb={{ base: '24', md: '24' }} maxW="1600px">
      {/* cabeçalho da página (homolog: PageHeader "Fila de Execução" + "N ações em M clientes") */}
      <Flex align="flex-end" justify="space-between" gap="3" flexWrap="wrap" mb="5">
        <Box>
          <Text as="h1" textStyle="pageTitle" color="fg.heading">
            Fila de Execução
          </Text>
          <Text textStyle="bodySm" color="fg.muted" mt="1">
            {plural(abertas.length, 'ação', 'ações')} em {plural(nClientes, 'cliente', 'clientes')} · {resumo}
          </Text>
        </Box>
      </Flex>
      <Tabelas {...props} />
      <ConcluirDialog
        alvo={concluindo}
        onClose={() => setConcluindo(null)}
        onConfirmar={(t, dados) => {
          fila.concluir(t, dados, perfil)
          setConcluindo(null)
        }}
      />
    </Box>
  )
}
