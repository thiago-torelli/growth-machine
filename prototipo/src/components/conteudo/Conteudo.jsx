import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, Flex, Grid, NativeSelect, Spinner, Text, Textarea } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { BlocoOnde, Etiquetas, Onde, PaginaNoTopo, Porque, SOMBRA_CABECALHO, variasPaginas } from '../acoes/FilaDeAcoes.jsx'
import { SEVERIDADE, dataBR, partes, tituloCurto, urlDaAcao } from '../acoes/regras.js'
import { ETAPAS, etapaDe } from './useConteudo.js'

// Aba Conteúdo — redesenho (Thiago, 30/11/2026). Sem Figma: segue as regras e os textos do homolog
// (docs/conteudo-inventario.md) e as decisões do Thiago:
//   1. só entram ações JÁ APROVADAS na Fila de Ações;
//   2. o texto aprovado vai direto para a Fila de Execução, para o dev publicar (02/12/2026: o envio
//      ao MPI Plus do homolog sai da tela; antes, em 30/11, ele tinha ficado "por enquanto");
//   3. não existe "cancelar o texto": editar, regerar um bloco ou solicitar ajuste.
// Estrutura escolhida (Thiago, 30/11/2026): IGUAL À FILA — filtros por etapa em cima, lista à esquerda,
// painel de trabalho à direita (mesmas peças da Fila: Etiquetas, BlocoOnde, Porque).
// No protótipo, nada é salvo e o MPI Plus é simulado (ver useConteudo.js).

const MODO = { gerar: 'Gerar', complementar: 'Complementar', refazer: 'Refazer' } // VC do homolog
const TIPOS_DIFERENCIAL = [
  { valor: 'local_data', rotulo: 'Dado local' },
  { valor: 'social_proof', rotulo: 'Prova social' },
  { valor: 'real_question', rotulo: 'Resposta a uma pergunta real' },
] // OC do homolog
const EVENTO = {
  version_created: 'Texto gerado',
  block_approved: 'Bloco aprovado',
  block_unapproved: 'Aprovação do bloco desfeita', // NOVO (não existe no homolog)
  block_edited: 'Bloco editado',
  block_regeneration_requested: 'Regeração de bloco pedida',
  block_regeneration_failed: 'Regeração de bloco falhou',
  approved: 'Texto aprovado',
  changes_requested: 'Ajuste solicitado',
} // IN do homolog ("Versão criada" → "Texto gerado")
const ORIGEM = { generated: 'gerada pelo MPI Plus', manual_edit: 'editada pelo analista', block_regenerated: 'bloco regerado' }
const LIMITE = { diferencial: 2000, justificativa: 2000, contexto: 5000, texto: 20000, instrucao: 1000, motivo: 2000 }
const MIN_JUSTIFICATIVA = 10
const ALTURA_MAX = 'calc(100dvh - 56px - 32px)' // igual ao painel da Fila

// Situação da ação, para a lista e o painel (rótulos e tons do homolog: wC, EC, UC)
function situacao(t) {
  const e = etapaDe(t)
  if (e === 'liberar') {
    if (t.portao.estado === 'blocked') return { tone: 'danger', rotulo: 'Página já existe' }
    if (t.portao.estado === 'checking') return { tone: 'info', rotulo: 'Checando' }
    return { tone: 'warning', rotulo: 'Aguardando liberação' }
  }
  if (e === 'gerar') {
    if (t.geracao?.asset_status === 'generation_failed') return { tone: 'danger', rotulo: 'Falha na geração' }
    if (t.geracao?.asset_status === 'changes_requested') return { tone: 'attention', rotulo: 'Ajuste solicitado' }
    return null
  }
  if (e === 'gerando') return { tone: 'info', rotulo: 'Gerando' }
  if (e === 'revisar') {
    const blocos = t.asset?.conteudo?.blocos ?? []
    return { tone: 'neutral', rotulo: `${blocos.filter((b) => b.aprovado).length} de ${blocos.length} blocos`, contagem: true }
  }
  return null // enviadas: todas estão na Fila de Execução (sem etiqueta repetida em cada linha)
}

const quando = (iso) => (iso ? dataBR(iso, true) : null)
const termoPrincipal = (a) => a.payload?.termos?.[0]?.termo ?? tituloCurto(a)

// ── peças ────────────────────────────────────────────────────────────────────
function Filtros({ contagens, ativo, onChange }) {
  return (
    <Flex gap="2" flexWrap="wrap">
      {ETAPAS.map((f) => {
        const sel = f.chave === ativo
        const n = contagens[f.chave] ?? 0
        return (
          <Flex key={f.chave} as="button" type="button" onClick={() => onChange(f.chave)} aria-pressed={sel} direction="column" align="flex-start" minW="112px" px="3" py="2" borderRadius="l2" borderWidth="1px" borderColor={sel ? 'border.emphasized' : 'border.subtle'} bg={sel ? 'bg.subtle' : 'bg.panel'} _hover={sel ? undefined : { borderColor: 'border' }}>
            <Text textStyle="metric" color="fg.heading" fontVariantNumeric="tabular-nums">
              {n}
            </Text>
            <Text textStyle="caption" color="fg.muted">
              {f.rotulo}
            </Text>
          </Flex>
        )
      })}
    </Flex>
  )
}

// Onde a ação acontece. Página nova ainda não tem endereço: mostra a busca.
function OndeConteudo({ a, ...rest }) {
  if (urlDaAcao(a)) return <Onde a={a} {...rest} />
  return (
    <Flex align="center" gap="1" textStyle="caption" color="fg.muted" minW={0} {...rest}>
      <Icon name="plus" size={12} style={{ flexShrink: 0 }} />
      <Text as="span" truncate>
        Página nova · {termoPrincipal(a)}
      </Text>
    </Flex>
  )
}

function Item({ a, t, ativo, onClick }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ativo) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [ativo])
  const s = SEVERIDADE[a.severidade] ?? SEVERIDADE.low
  const sit = situacao(t)
  return (
    <Flex ref={ref} as="button" type="button" onClick={onClick} aria-current={ativo || undefined} w="100%" gap="2.5" align="flex-start" px="4" py="2.5" textAlign="left" borderTopWidth="1px" borderColor="border.subtle" _first={{ borderTopWidth: 0 }} borderLeftWidth="3px" borderLeftColor={ativo ? 'accent.500' : 'transparent'} bg={ativo ? 'bg.muted' : 'transparent'} _hover={{ bg: ativo ? 'bg.muted' : 'bg.subtle' }}>
      <Box w="8px" h="8px" mt="6px" borderRadius="full" bg={`intent.${s.tone}.solid`} flexShrink={0} title={s.rotulo} />
      <Box minW={0} flex="1">
        <Text textStyle="bodySm" fontWeight={ativo ? '600' : '400'} color="fg.heading" lineClamp={2}>
          {tituloCurto(a)}
        </Text>
        <OndeConteudo a={a} mt="0.5" />
      </Box>
      {sit &&
        (sit.contagem ? (
          <Text textStyle="caption" color="fg.muted" whiteSpace="nowrap" mt="2px">
            {sit.rotulo}
          </Text>
        ) : (
          <Tag tone={sit.tone} label={sit.rotulo} size="sm" />
        ))}
    </Flex>
  )
}

// As etapas da ação, do começo ao fim (a checagem só para página nova)
function Passos({ t }) {
  const e = etapaDe(t)
  const passos = [...(t.portao?.exige ? [{ chave: 'liberar', rotulo: 'Checagem' }] : []), { chave: 'gerar', rotulo: 'Geração' }, { chave: 'revisar', rotulo: 'Revisão' }, { chave: 'enviadas', rotulo: 'Fila de Execução' }]
  const atual = passos.findIndex((p) => p.chave === (e === 'gerando' ? 'gerar' : e))
  const enviado = e === 'enviadas'
  return (
    <Flex as="ol" align="center" gap="2" flexWrap="wrap" listStyleType="none" aria-label="Etapas do conteúdo">
      {passos.map((p, i) => {
        const feito = i < atual || (enviado && i === atual)
        const agora = i === atual && !enviado
        return (
          <Flex as="li" key={p.chave} align="center" gap="2" aria-current={agora ? 'step' : undefined}>
            {i > 0 && <Box w="16px" h="1px" bg={feito || agora ? 'fg.muted' : 'border'} />}
            <Flex align="center" justify="center" w="20px" h="20px" borderRadius="full" flexShrink={0} bg={feito ? 'intent.success.solid' : agora ? 'accent.500' : 'bg.subtle'} borderWidth={feito || agora ? 0 : '1px'} borderColor="border" color={feito || agora ? 'fg.inverted' : 'fg.muted'} textStyle="micro">
              {feito ? <Icon name="check" size={11} /> : <Text as="span" fontWeight="600">{i + 1}</Text>}
            </Flex>
            <Text textStyle="caption" color={agora ? 'fg.heading' : 'fg.muted'}>
              <Text as="span" fontWeight={agora ? '600' : '400'}>
                {p.rotulo}
              </Text>
            </Text>
          </Flex>
        )
      })}
    </Flex>
  )
}

// Aviso no corpo do painel (mesmo formato do aviso de "Resolvidas" da Fila)
function Aviso({ tone = 'info', icon = 'warning', titulo, children, ...rest }) {
  return (
    <Flex gap="2" p="3" borderRadius="l2" borderWidth="1px" borderColor={`intent.${tone}.border`} bg={`intent.${tone}.surface`} {...rest}>
      <Icon name={icon} size={14} color={`intent.${tone}.fg`} style={{ flexShrink: 0, marginTop: 3 }} />
      <Box textStyle="bodySm" color={`intent.${tone}.fg`} minW={0}>
        {titulo && (
          <Text as="span" fontWeight="600" display="block">
            {titulo}
          </Text>
        )}
        {children}
      </Box>
    </Flex>
  )
}

function Subtitulo({ children, extra }) {
  return (
    <Flex align="baseline" gap="2" mb="2">
      <Text textStyle="label" color="fg.heading">
        {children}
      </Text>
      {extra && (
        <Text textStyle="caption" color="fg.muted">
          {extra}
        </Text>
      )}
    </Flex>
  )
}

function Campo({ id, rotulo, ajuda, contador, erro, children }) {
  return (
    <Box>
      <Text as="label" htmlFor={id} display="block" textStyle="bodySm" color="fg.heading" mb="1">
        <Text as="span" fontWeight="600">
          {rotulo}
        </Text>
      </Text>
      {children}
      <Flex justify="space-between" gap="3" mt="1">
        <Text textStyle="caption" color={erro ? 'intent.danger.fg' : 'fg.muted'} role={erro ? 'alert' : undefined}>
          {erro ?? ajuda}
        </Text>
        {contador && (
          <Text textStyle="caption" color="fg.muted" whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
            {contador}
          </Text>
        )}
      </Flex>
    </Box>
  )
}

// Recolhível simples (o "O que o texto precisa cobrir" e o histórico)
function Recolhivel({ titulo, extra, inicial = false, children }) {
  const [aberto, setAberto] = useState(inicial)
  return (
    <Box>
      <Flex as="button" type="button" onClick={() => setAberto((v) => !v)} aria-expanded={aberto} align="center" gap="1.5" textStyle="caption" color="fg.link" _hover={{ textDecoration: 'underline' }}>
        <Icon name="chevron-right" size={14} transform={aberto ? 'rotate(90deg)' : undefined} transition="transform 0.15s" />
        <Text as="span" fontWeight="600">
          {titulo}
        </Text>
        {extra && (
          <Text as="span" color="fg.muted">
            {extra}
          </Text>
        )}
      </Flex>
      {aberto && <Box mt="3">{children}</Box>}
    </Box>
  )
}

function Historico({ t }) {
  const trilha = t.asset?.trilha ?? []
  if (!trilha.length) return null
  return (
    <Recolhivel titulo="Histórico" extra={`${trilha.length} ${trilha.length === 1 ? 'registro' : 'registros'}`}>
      <Flex as="ul" direction="column" gap="1.5" listStyleType="none">
        {[...trilha].reverse().map((e, i) => (
          <Text as="li" key={i} textStyle="caption" color="fg.support">
            {[EVENTO[e.evento] ?? e.evento, e.quem, quando(e.quando)].filter(Boolean).join(' · ')}
          </Text>
        ))}
      </Flex>
    </Recolhivel>
  )
}

// ── Etapa 1: checagem de página nova ─────────────────────────────────────────
function CorpoLiberar({ a, t, form, setForm, onIrParaFila }) {
  const p = t.portao
  if (p.estado === 'checking')
    return (
      <Flex align="center" gap="2" color="fg.muted">
        <Spinner size="xs" />
        <Text textStyle="bodySm">Checando se o site já tem uma página para esta busca…</Text>
      </Flex>
    )
  if (p.estado === 'blocked') {
    const pe = p.pagina_existente
    return (
      <Flex direction="column" gap="4">
        <Aviso tone="danger" titulo="O site já tem uma página para esta busca: melhore a existente em vez de criar outra.">
          <Text as="span" display="block" wordBreak="break-all">
            {pe.url}
          </Text>
          <Text as="span" display="block" color="fg.muted">
            Semelhança de {pe.semelhanca}%, pela palavra contratada “{pe.referencia}”.
          </Text>
        </Aviso>
        {p.acao_de_melhoria && (
          <Flex as="button" type="button" onClick={onIrParaFila} align="center" gap="1" textStyle="bodySm" color="fg.link" alignSelf="flex-start" _hover={{ textDecoration: 'underline' }}>
            <Text as="span" fontWeight="600">
              Ver a ação “Melhorar a página existente” na Fila
            </Text>
            <Icon name="arrow-right" size={12} />
          </Flex>
        )}
      </Flex>
    )
  }
  // awaiting_analyst: página livre → diferencial → volume
  const semDiferencial = !form.diferencial.trim()
  const motivos = semDiferencial ? ['Sem diferencial'] : []
  const justObrigatoria = motivos.length > 0
  return (
    <Flex direction="column" gap="5">
      <Box>
        <Subtitulo>Página existente</Subtitulo>
        <Flex align="center" gap="2">
          <Icon name="check" size={14} color="intent.success.fg" />
          <Text textStyle="bodySm" color="fg">
            Nenhuma página do site responde a esta busca.
          </Text>
        </Flex>
      </Box>
      <Box>
        <Subtitulo>Diferencial</Subtitulo>
        <Flex direction="column" gap="3">
          <Campo id={`tipo-${a.id}`} rotulo="Tipo do diferencial" erro={!form.tipo && form.diferencial.trim() ? 'Escolha o tipo do diferencial.' : null}>
            <NativeSelect.Root size="sm" maxW="360px">
              <NativeSelect.Field id={`tipo-${a.id}`} value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
                <option value="">Escolha o tipo</option>
                {TIPOS_DIFERENCIAL.map((o) => (
                  <option key={o.valor} value={o.valor}>
                    {o.rotulo}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Campo>
          <Campo id={`dif-${a.id}`} rotulo="Diferencial" contador={`${form.diferencial.length} de ${LIMITE.diferencial}`} erro={form.tipo && !form.diferencial.trim() ? 'Escreva o diferencial.' : null}>
            <Textarea id={`dif-${a.id}`} size="sm" rows={3} maxLength={LIMITE.diferencial} placeholder="Ex.: atendemos feiras em todo o interior de SP com entrega em 48 horas." value={form.diferencial} onChange={(e) => setForm({ ...form, diferencial: e.target.value })} />
          </Campo>
          {(justObrigatoria || form.justificativa) && (
            <Campo
              id={`just-${a.id}`}
              rotulo={`Justificativa (${justObrigatoria ? 'obrigatória' : 'opcional'})`}
              ajuda={justObrigatoria ? `Obrigatória porque: ${motivos.join(', ').toLowerCase()}. Mínimo de ${MIN_JUSTIFICATIVA} caracteres.` : null}
            >
              <Textarea id={`just-${a.id}`} size="sm" rows={2} maxLength={LIMITE.justificativa} placeholder="Ex.: o cliente ainda não mandou os dados da empresa; o texto usa as informações do site." value={form.justificativa} onChange={(e) => setForm({ ...form, justificativa: e.target.value })} />
            </Campo>
          )}
        </Flex>
      </Box>
      <Box>
        <Subtitulo>Volume</Subtitulo>
        {/* Frases do homolog, sem mudança (Thiago, 02/12/2026). O "mês" fica: é o texto do homolog. */}
        <Text textStyle="bodySm" color="fg">
          {p.volume?.aviso
            ? `Este site já teve ${p.volume?.liberadas_no_mes ?? 0} páginas novas liberadas neste mês; o limite é ${p.volume?.limite ?? '—'}.`
            : `Volume sob controle: ${p.volume?.liberadas_no_mes ?? 0} de ${p.volume?.limite ?? '—'} páginas novas liberadas no mês.`}
        </Text>
      </Box>
    </Flex>
  )
}

// ── Etapa 2: gerar ───────────────────────────────────────────────────────────
function CorpoGerar({ a, t, contexto, setContexto, exigeContexto }) {
  const s = t.geracao?.asset_status
  const lib = t.portao?.liberacao
  return (
    <Flex direction="column" gap="5">
      {s === 'generation_failed' && (
        <Aviso tone="danger" titulo="A geração falhou no MPI Plus e não devolveu texto.">
          Confira as informações abaixo e tente de novo.
        </Aviso>
      )}
      {s === 'changes_requested' && t.asset?.ajuste && (
        <Aviso tone="attention" titulo={`Ajuste solicitado por ${t.asset.ajuste.pedido_por} em ${quando(t.asset.ajuste.pedido_em)}`}>
          {t.asset.ajuste.motivo}
        </Aviso>
      )}
      {lib && (
        <Box p="3" bg="bg.subtle" borderRadius="l2">
          <Flex align="center" gap="2" mb="1">
            <Tag tone="success" label="Liberada para gerar" icon="check" size="sm" />
            <Text textStyle="caption" color="fg.muted">
              por {lib.liberada_por} em {quando(lib.liberada_em)}
            </Text>
          </Flex>
          {lib.diferencial && (
            <Text textStyle="bodySm" color="fg">
              <Text as="span" fontWeight="600">
                {TIPOS_DIFERENCIAL.find((x) => x.valor === lib.diferencial_tipo)?.rotulo}:
              </Text>{' '}
              {lib.diferencial}
            </Text>
          )}
        </Box>
      )}
      <Campo
        id={`ctx-${a.id}`}
        rotulo="Informações técnicas do produto ou serviço"
        ajuda={exigeContexto ? 'Obrigatório quando a ação não tem diferencial. Vai no pedido do texto, junto com a busca e a descrição da empresa do briefing.' : 'Opcional. Vai no pedido do texto, junto com o diferencial e a descrição da empresa do briefing.'}
        contador={`${contexto.length} de ${LIMITE.contexto}`}
      >
        <Textarea id={`ctx-${a.id}`} size="sm" rows={3} maxLength={LIMITE.contexto} placeholder="Ex.: container de 20 pés, com ar-condicionado e isolamento termoacústico, entrega em 30 dias." value={contexto} onChange={(e) => setContexto(e.target.value)} />
      </Campo>
      <Recolhivel titulo="O que o texto precisa cobrir" inicial>
        <Porque a={a} />
      </Recolhivel>
    </Flex>
  )
}

// ── Etapas 3 e 4: revisar ────────────────────────────────────────────────────
const ESTILO_BLOCO = {
  h1: { textStyle: 'sectionTitle', color: 'fg.heading' },
  h2: { textStyle: 'cardTitle', color: 'fg.heading' },
  h3: { textStyle: 'itemName', color: 'fg.heading' },
  p: { textStyle: 'bodySm', color: 'fg' },
  li: { textStyle: 'bodySm', color: 'fg', ps: '4' },
}

function Bloco({ b, emRegeracao, ocupado, podeDecidir, onAprovar, onDesaprovar, onEditar, onRegerar }) {
  const [modo, setModo] = useState(null) // 'editar' | 'regerar'
  const [valor, setValor] = useState('')
  const estilo = ESTILO_BLOCO[b.nivel] ?? ESTILO_BLOCO.p
  const abrir = (m) => {
    setModo(m)
    setValor(m === 'editar' ? b.texto : '')
  }
  return (
    <Box
      className="group" // o _groupHover do Chakra 3 procura a classe "group" (role="group" não basta)
      position="relative"
      py="2"
      pl="3"
      pr="2"
      borderLeftWidth="2px"
      borderLeftColor={b.aprovado ? 'intent.success.solid' : 'transparent'}
      borderRadius="l1"
      _hover={podeDecidir ? { bg: 'bg.subtle' } : undefined}
      _focusWithin={podeDecidir ? { bg: 'bg.subtle' } : undefined}
    >
      {/* Texto com a MESMA LARGURA da coluna "Title" acima (grade de 2 colunas iguais, espaço de 12px), e o ✓ e os
          botões começando logo depois dele (Thiago, 16/12/2026) */}
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} columnGap="3" rowGap="1" alignItems="start">
        <Text {...estilo} minW={0} whiteSpace="pre-line" opacity={emRegeracao ? 0.5 : 1}>
          {b.nivel === 'li' ? `• ${b.texto}` : b.texto}
        </Text>
        {/* Coluna da direita com largura estável (Thiago, 16/12/2026): antes ela mudava de largura conforme o estado
            ("Aprovar" → "Desfazer aprovação", etiqueta, ✓) e o texto encolhia, desalinhando dos outros blocos.
            Agora cada lugar empilha todas as versões possíveis na mesma célula (gridArea "1 / 1") e mostra só a
            da vez (visibility): a largura é sempre a da maior. Os botões só aparecem com o mouse ou o foco. */}
        <Flex align="center" gap="1" minH="24px">
          <Grid justifyItems="start" alignItems="center">
            <Flex gridArea="1 / 1" align="center" gap="1" color="fg.muted" visibility={emRegeracao ? 'visible' : 'hidden'} aria-hidden={!emRegeracao}>
              <Spinner size="xs" />
              <Text textStyle="caption">Regerando…</Text>
            </Flex>
            {['Editado', 'Regerado'].map((rotulo) => {
              const ve = !emRegeracao && !b.aprovado && (b.editado ? 'Editado' : b.regerado ? 'Regerado' : null) === rotulo
              return (
                <Box key={rotulo} gridArea="1 / 1" visibility={ve ? 'visible' : 'hidden'} aria-hidden={!ve}>
                  <Tag tone="info" label={rotulo} size="sm" />
                </Box>
              )
            })}
            <Box gridArea="1 / 1" display="inline-flex" visibility={b.aprovado && !emRegeracao ? 'visible' : 'hidden'}>
              <Icon name="check" size={14} color="intent.success.fg" title="Bloco aprovado" />
            </Box>
          </Grid>
          {podeDecidir && (
            // Botões presos no canto direito do bloco (não ocupam lugar na coluna): a coluna tem a largura do "Title"
            // e os 3 botões não caberiam ao lado do ✓ sem quebrar linha
            <Flex
              position="absolute"
              top="2"
              right="2"
              gap="0.5"
              opacity="0"
              visibility={modo || emRegeracao ? 'hidden' : 'visible'}
              _groupHover={{ opacity: 1 }}
              _groupFocusWithin={{ opacity: 1 }}
              transition="opacity 0.1s"
            >
              <Grid>
                <Button gridArea="1 / 1" size="xs" variant="ghost" disabled={ocupado} onClick={onAprovar} aria-label="Aprovar o bloco" visibility={b.aprovado ? 'hidden' : 'visible'} tabIndex={b.aprovado ? -1 : undefined}>
                  <Icon name="check" size={12} />
                  Aprovar
                </Button>
                {/* NOVO (não existe no homolog): desfazer uma aprovação feita por engano (Thiago, 02/12/2026) */}
                <Button gridArea="1 / 1" size="xs" variant="ghost" disabled={ocupado} onClick={onDesaprovar} aria-label="Desfazer a aprovação do bloco" visibility={b.aprovado ? 'visible' : 'hidden'} tabIndex={b.aprovado ? undefined : -1}>
                  <Icon name="arrow-left" size={12} />
                  Desfazer aprovação
                </Button>
              </Grid>
              <Button size="xs" variant="ghost" disabled={ocupado} onClick={() => abrir('editar')} aria-label="Editar o bloco">
                <Icon name="pencil" size={12} />
                Editar
              </Button>
              <Button size="xs" variant="ghost" disabled={ocupado} onClick={() => abrir('regerar')} aria-label="Regerar o bloco">
                <Icon name="refresh" size={12} />
                Regerar
              </Button>
            </Flex>
          )}
        </Flex>
      </Grid>
      {modo && (
        <Flex direction="column" gap="2" mt="2">
          <Text as="label" textStyle="caption" color="fg.muted">
            {modo === 'editar' ? 'Texto do bloco' : 'O que deve mudar neste bloco? (obrigatório)'}
          </Text>
          <Textarea size="sm" rows={modo === 'editar' ? 4 : 2} autoFocus maxLength={modo === 'editar' ? LIMITE.texto : LIMITE.instrucao} placeholder={modo === 'regerar' ? 'Ex.: citar a garantia de 12 meses e o prazo de entrega.' : undefined} value={valor} onChange={(e) => setValor(e.target.value)} />
          <Flex gap="2">
            <Button
              size="xs"
              disabled={!valor.trim() || (modo === 'editar' && valor.trim() === b.texto)}
              onClick={() => {
                modo === 'editar' ? onEditar(valor.trim()) : onRegerar(valor.trim())
                setModo(null)
              }}
            >
              {modo === 'editar' ? 'Salvar' : 'Pedir regeração'}
            </Button>
            <Button size="xs" variant="ghost" onClick={() => setModo(null)}>
              Cancelar
            </Button>
          </Flex>
        </Flex>
      )}
    </Box>
  )
}

function CampoFixo({ rotulo, valor }) {
  return (
    <Box>
      <Text textStyle="caption" color="fg.muted">
        {rotulo}
      </Text>
      <Text textStyle="bodySm" color={valor ? 'fg' : 'fg.muted'} fontStyle={valor ? undefined : 'italic'}>
        {valor || 'não informado'}
      </Text>
    </Box>
  )
}

function TextoGerado({ a, t, podeDecidir, acoes }) {
  const c = t.asset?.conteudo
  if (!c) return null
  const blocos = c.blocos ?? []
  const aprovados = blocos.filter((b) => b.aprovado).length
  const emRegeracao = t.asset.bloco_em_regeracao
  const v = t.asset.versao
  return (
    <Flex direction="column" gap="4">
      <Flex align="center" justify="space-between" gap="3" flexWrap="wrap">
        <Text textStyle="caption" color="fg.muted">
          Rodada {t.asset.rodada ?? 1} · versão {v?.numero ?? 1} · {ORIGEM[v?.origem] ?? v?.origem}
        </Text>
        {podeDecidir && (
          <Flex align="center" gap="2" minW="160px">
            <Box flex="1" h="4px" bg="bg.muted" borderRadius="full" overflow="hidden">
              <Box h="100%" w={`${blocos.length ? (aprovados / blocos.length) * 100 : 0}%`} bg="intent.success.solid" transition="width 0.2s" />
            </Box>
            <Text textStyle="caption" color="fg.muted" whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
              {aprovados} de {blocos.length} blocos aprovados
            </Text>
          </Flex>
        )}
      </Flex>
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="3" p="3" bg="bg.subtle" borderRadius="l2">
        <CampoFixo rotulo="Title" valor={c.titulo} />
        <CampoFixo rotulo="Meta description" valor={c.meta_description} />
      </Grid>
      <Box>
        {blocos.map((b) => (
          <Bloco
            key={b.id}
            b={b}
            podeDecidir={podeDecidir}
            emRegeracao={emRegeracao === b.id}
            ocupado={emRegeracao != null}
            onAprovar={() => acoes.aprovarBloco(a, b.id)}
            onDesaprovar={() => acoes.desaprovarBloco(a, b.id)}
            onEditar={(texto) => acoes.editarBloco(a, b.id, texto)}
            onRegerar={() => acoes.regerarBloco(a, b.id)}
          />
        ))}
      </Box>
      {c.imagens?.length > 0 && (
        <Box>
          <Text textStyle="caption" color="fg.muted" mb="1">
            Imagens
          </Text>
          {c.imagens.map((im) => (
            <Text key={im.arquivo} textStyle="bodySm" color="fg" wordBreak="break-all">
              {im.arquivo} —{' '}
              <Text as="span" color={im.alt ? 'fg' : 'intent.warning.fg'}>
                {im.alt || 'sem texto alternativo'}
              </Text>
            </Text>
          ))}
        </Box>
      )}
    </Flex>
  )
}

// Decisão do Thiago (02/12/2026): o texto aprovado vai DIRETO para a Fila de Execução (o dev publica).
// O envio ao MPI Plus do homolog (sync_status: enviando / enviado / falha no envio / Reenviar) sai da tela.
function CorpoEnviada({ a, t, acoes }) {
  const l = t.asset?.liberacao ?? {}
  return (
    <Flex direction="column" gap="5">
      <Aviso tone="success" icon="check" titulo="Enviado para a Fila de Execução">
        Texto aprovado por {l.aprovado_por} em {quando(l.aprovado_em)}. O dev publica o texto pela Fila de Execução.
      </Aviso>
      <TextoGerado a={a} t={t} podeDecidir={false} acoes={acoes} />
      <Historico t={t} />
    </Flex>
  )
}

// ── Rodapé do painel: a ação principal de cada etapa ─────────────────────────
function Rodape({ a, t, form, contexto, exigeContexto, acoes }) {
  const [painel, setPainel] = useState(null) // 'aprovar' | 'ajuste'
  const [motivo, setMotivo] = useState('')
  const e = etapaDe(t)

  if (e === 'liberar') {
    if (t.portao.estado === 'blocked')
      return (
        <Flex align="center" justify="space-between" gap="3" flexWrap="wrap">
          <Text textStyle="caption" color="fg.muted">
            Esta busca não vira página nova. O texto entra pela ação da página existente.
          </Text>
          <Button size="sm" variant="outline" onClick={() => acoes.rechecar(a)}>
            <Icon name="refresh" size={12} />
            Rechecar
          </Button>
        </Flex>
      )
    if (t.portao.estado === 'checking') return null
    const sem = !form.diferencial.trim()
    const erro = (!!form.diferencial.trim() && !form.tipo) || (!!form.tipo && sem) || ((sem || form.justificativa) && form.justificativa.trim().length < MIN_JUSTIFICATIVA)
    return (
      <Flex align="center" gap="3" flexWrap="wrap">
        <Button size="sm" disabled={erro} onClick={() => acoes.liberar(a, { tipo: form.tipo, diferencial: form.diferencial.trim(), justificativa: form.justificativa.trim() })}>
          <Icon name="check" size={12} />
          Liberar para gerar
        </Button>
        <Text textStyle="caption" color="fg.muted">
          Depois de liberada, a ação vai para “Para gerar”.
        </Text>
      </Flex>
    )
  }

  if (e === 'gerar') {
    const falhou = t.geracao?.asset_status === 'generation_failed'
    const rotulo = falhou ? 'Tentar de novo' : MODO[t.modo] ?? 'Gerar'
    return (
      <Flex align="center" gap="3" flexWrap="wrap">
        <Button size="sm" disabled={exigeContexto && !contexto.trim()} onClick={() => acoes.gerar(a, contexto.trim())}>
          <Icon name={falhou || t.modo === 'refazer' ? 'refresh' : 'play'} size={12} />
          {rotulo}
        </Button>
        <Text textStyle="caption" color="fg.muted">
          {exigeContexto && !contexto.trim() ? 'Preencha as informações técnicas para gerar.' : 'O MPI Plus escreve o texto, e ele volta aqui para revisão.'}
        </Text>
      </Flex>
    )
  }

  if (e === 'gerando')
    return (
      <Text textStyle="caption" color="fg.muted">
        Nada a fazer agora: o texto volta para “Para revisar” quando ficar pronto.
      </Text>
    )

  if (e === 'revisar') {
    const pendentes = (t.asset?.conteudo?.blocos ?? []).filter((b) => !b.aprovado).length
    if (painel === 'aprovar')
      return (
        <Flex direction="column" gap="3">
          <Text textStyle="bodySm" color="fg.heading">
            <Text as="span" fontWeight="600">
              {pendentes === 0 ? 'Aprovar o texto e enviar para a Fila de Execução?' : `${pendentes === 1 ? 'O bloco ainda não aprovado será aprovado' : `Os ${pendentes} blocos ainda não aprovados serão aprovados`} junto.`}
            </Text>
          </Text>
          <Text textStyle="caption" color="fg.muted">
            O texto vai para a Fila de Execução, e o dev publica.
          </Text>
          <Flex gap="2">
            <Button size="sm" onClick={() => acoes.aprovarTexto(a)}>
              <Icon name="check" size={12} />
              Aprovar e enviar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPainel(null)}>
              Cancelar
            </Button>
          </Flex>
        </Flex>
      )
    if (painel === 'ajuste')
      return (
        <Flex direction="column" gap="2">
          <Text as="label" textStyle="bodySm" color="fg.heading">
            <Text as="span" fontWeight="600">
              O que precisa mudar no texto?
            </Text>
          </Text>
          <Textarea size="sm" rows={2} autoFocus maxLength={LIMITE.motivo} placeholder="Ex.: faltou a tabela de preços por tamanho que a SERP mostra." value={motivo} onChange={(ev) => setMotivo(ev.target.value)} />
          <Text textStyle="caption" color="fg.muted">
            O texto volta para nova geração. Nada vai para a Fila de Execução.
          </Text>
          <Flex gap="2">
            <Button size="sm" colorPalette="orange" disabled={!motivo.trim()} onClick={() => acoes.solicitarAjuste(a, motivo.trim())}>
              Solicitar ajuste
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPainel(null)}>
              Cancelar
            </Button>
          </Flex>
        </Flex>
      )
    return (
      <Flex align="center" gap="2" flexWrap="wrap">
        <Button size="sm" disabled={t.asset?.bloco_em_regeracao != null} onClick={() => setPainel('aprovar')}>
          <Icon name="check" size={12} />
          Aprovar texto
        </Button>
        <Button size="sm" variant="outline" disabled={t.asset?.bloco_em_regeracao != null} onClick={() => setPainel('ajuste')}>
          Solicitar ajuste
        </Button>
        <Text textStyle="caption" color="fg.muted" ml="1">
          Depois de aprovado, vai para a Fila de Execução.
        </Text>
      </Flex>
    )
  }

  // enviadas
  return (
    <Text textStyle="caption" color="fg.muted">
      Próximo passo fora desta aba: o dev publica o texto pela Fila de Execução.
    </Text>
  )
}

// ── Painel de trabalho (direita) ─────────────────────────────────────────────
function Painel({ a, t, acoes, onIrParaFila }) {
  const [form, setForm] = useState({ tipo: '', diferencial: '', justificativa: '' })
  const [contexto, setContexto] = useState(t.geracao?.product_context ?? '')
  const e = etapaDe(t)
  // homolog: as informações técnicas são obrigatórias quando a ação não tem o diferencial da checagem
  const exigeContexto = !t.portao?.liberacao?.diferencial
  const { resumo } = partes(a)
  // Sombra do cabeçalho acompanha a rolagem (igual à Fila de Ações, 08/12/2026)
  const [rolado, setRolado] = useState(0)
  const varias = urlDaAcao(a) && variasPaginas(a)
  return (
    // Mesmo layout do detalhe da Fila de Ações (Thiago, 08/12/2026; ver docs/ajustes-2026-12-08-dev.md):
    // borda border.emphasized; cabeçalho cinza, compacto e com sombra ao rolar; margens maiores; a ação da
    // etapa no fim do texto (não mais fixa no rodapé).
    <Flex layerStyle="panel" borderColor="border.emphasized" direction="column" position={{ lg: 'sticky' }} top="4" maxH={{ lg: ALTURA_MAX }} overflow="hidden">
      {/* topo: 1. dimensão + etiquetas + página (à direita) · 2. título. As etapas saíram daqui (08/12/2026) */}
      <Flex direction="column" gap="2" px={{ base: '5', md: '8' }} pt="5" pb="4" borderBottomWidth="1px" borderColor="border" bg="bg.subtle" position="relative" zIndex="1">
        <Box position="absolute" inset="0" pointerEvents="none" boxShadow={SOMBRA_CABECALHO} opacity={rolado} aria-hidden="true" />
        <Flex align="center" gap="3">
          <Flex align="center" gap="2" flexWrap="nowrap" flexShrink={0} whiteSpace="nowrap">
            <Text textStyle="caption" color="fg.muted">
              Dimensão {a.dimensao} · {a.dimensao_nome}
            </Text>
            <Etiquetas a={a} veioComoDica flexWrap="nowrap" />
          </Flex>
          {urlDaAcao(a) ? (
            !varias && <PaginaNoTopo a={a} />
          ) : (
            // Página nova (ainda sem endereço): no mesmo canto, sem link
            <Flex align="center" gap="1.5" minW={0} flexShrink={1} ms="auto" textStyle="caption" color="fg.heading" title={`Página nova para a busca “${termoPrincipal(a)}”`}>
              <Icon name="plus" size={14} color="fg.muted" style={{ flexShrink: 0 }} />
              <Text as="span" truncate>
                <Text as="span" fontWeight="600">
                  Página nova
                </Text>{' '}
                · “{termoPrincipal(a)}”
              </Text>
            </Flex>
          )}
        </Flex>
        <Text as="h3" textStyle="sectionTitle" color="fg.heading">
          {resumo}
        </Text>
        {varias && <BlocoOnde a={a} compacto />}
      </Flex>
      {/* meio: rola por dentro, com a ação da etapa no fim */}
      <Box key={a.id} flex="1" minH="80px" overflowY="auto" px={{ base: '5', md: '8' }} pt="6" pb="6" onScroll={(ev) => setRolado(Math.min(1, ev.currentTarget.scrollTop / 24))}>
        {/* etapas (Geração — Revisão — Fila de Execução): 1ª coisa do texto, rolam junto (Thiago, 08/12/2026:
            no cabeçalho ocupavam espaço demais) */}
        <Box mb="5">
          <Passos t={t} />
        </Box>
        {e === 'liberar' && <CorpoLiberar a={a} t={t} form={form} setForm={setForm} onIrParaFila={onIrParaFila} />}
        {e === 'gerar' && <CorpoGerar a={a} t={t} contexto={contexto} setContexto={setContexto} exigeContexto={exigeContexto} />}
        {e === 'gerando' && (
          <Flex direction="column" gap="5">
            <Flex align="center" gap="2" color="fg.muted">
              <Spinner size="xs" />
              <Text textStyle="bodySm">Gerando no MPI Plus…</Text>
            </Flex>
            {t.geracao?.product_context && (
              <Box>
                <Text textStyle="caption" color="fg.muted">
                  Informações técnicas enviadas
                </Text>
                <Text textStyle="bodySm" color="fg">
                  {t.geracao.product_context}
                </Text>
              </Box>
            )}
            <Recolhivel titulo="O que o texto precisa cobrir">
              <Porque a={a} />
            </Recolhivel>
          </Flex>
        )}
        {e === 'revisar' && (
          <Flex direction="column" gap="5">
            <Recolhivel titulo="O que o texto precisa cobrir">
              <Porque a={a} />
            </Recolhivel>
            <TextoGerado a={a} t={t} podeDecidir acoes={acoes} />
            <Historico t={t} />
          </Flex>
        )}
        {e === 'enviadas' && <CorpoEnviada a={a} t={t} acoes={acoes} />}
        {/* a ação da etapa: no fim do texto, rola junto (antes: rodapé fixo). Some quando a etapa não tem
            ação (ex.: checagem em andamento), para não sobrar a linha solta */}
        <Box mt="5" pt="4" borderTopWidth="1px" borderColor="border.subtle" _empty={{ display: 'none' }}>
          <Rodape key={`${a.id}-${e}`} a={a} t={t} form={form} contexto={contexto} exigeContexto={exigeContexto} acoes={acoes} />
        </Box>
      </Box>
    </Flex>
  )
}

const VAZIO = {
  liberar: ['Nenhuma página nova para liberar', 'As ações de página nova aprovadas na Fila aparecem aqui para a checagem.'],
  gerar: ['Nada esperando geração', 'Quando uma ação de conteúdo for aprovada na Fila de Ações, ela aparece aqui.'],
  gerando: ['Nenhum texto sendo gerado', 'Os textos pedidos ao MPI Plus aparecem aqui até ficarem prontos.'],
  revisar: ['Nenhum texto para revisar', 'Os textos gerados pelo MPI Plus aparecem aqui para a sua revisão.'],
  enviadas: ['Nenhum texto enviado ainda', 'Os textos aprovados aparecem aqui, depois de irem para a Fila de Execução.'],
}

// `conteudo`: o useConteudo() do App. `onIrParaFila`: abre a aba Fila de Ações.
export function Conteudo({ conteudo, onIrParaFila }) {
  const { acoes: lista, de } = conteudo
  const contagens = useMemo(() => {
    const c = {}
    for (const a of lista) c[etapaDe(de(a))] = (c[etapaDe(de(a))] ?? 0) + 1
    return c
  }, [lista, de])
  const [filtro, setFiltro] = useState(() => ETAPAS.find((f) => contagens[f.chave] > 0)?.chave ?? 'gerar')
  // a ação que mudou de etapa continua à vista até trocar de filtro (igual à Fila depois de decidir)
  const [mantidas, setMantidas] = useState(() => new Set())
  const trocarFiltro = (f) => {
    setFiltro(f)
    setMantidas(new Set())
  }
  const visiveis = lista.filter((a) => etapaDe(de(a)) === filtro || mantidas.has(a.id))
  const [ativaId, setAtivaId] = useState(null)
  const ativa = visiveis.find((a) => a.id === ativaId) ?? visiveis[0]
  useEffect(() => {
    if (ativa && etapaDe(de(ativa)) === filtro && !mantidas.has(ativa.id)) setMantidas((m) => new Set([...m, ativa.id]))
  }, [ativa?.id, filtro]) // eslint-disable-line react-hooks/exhaustive-deps
  const etapa = ETAPAS.find((f) => f.chave === filtro)
  const [tituloVazio, textoVazio] = VAZIO[filtro]

  return (
    <Flex direction="column" gap="4">
      <Box layerStyle="panel" p={{ base: '4', md: '6' }}>
        <Text as="h2" textStyle="sectionTitle" color="fg.heading" mb="1">
          Conteúdo
        </Text>
        <Text textStyle="caption" color="fg.muted" mb="4">
          {etapa.subtitulo}
        </Text>
        <Filtros contagens={contagens} ativo={filtro} onChange={trocarFiltro} />
      </Box>

      {visiveis.length === 0 ? (
        <Flex layerStyle="panel" direction="column" align="center" justify="center" gap="1" py="12" px="6" textAlign="center">
          <Text textStyle="itemName" color="fg.heading">
            {tituloVazio}
          </Text>
          <Text textStyle="bodySm" color="fg.muted" maxW="420px">
            {textoVazio}
          </Text>
        </Flex>
      ) : (
        <Grid templateColumns={{ base: '1fr', lg: 'minmax(300px, 2fr) 3fr' }} gap="4" alignItems="start">
          {/* borda um tom mais escura (border.emphasized), igual à Fila de Ações (Thiago, 08/12/2026) */}
          <Box layerStyle="panel" borderColor="border.emphasized" overflow="hidden">
            {visiveis.map((a) => (
              <Item key={a.id} a={a} t={de(a)} ativo={a.id === ativa?.id} onClick={() => setAtivaId(a.id)} />
            ))}
          </Box>
          {ativa && <Painel key={ativa.id} a={ativa} t={de(ativa)} acoes={conteudo} onIrParaFila={onIrParaFila} />}
        </Grid>
      )}
    </Flex>
  )
}
