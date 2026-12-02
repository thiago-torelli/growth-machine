import { useState } from 'react'
import { Box, Button, Flex, Grid, Menu, Portal, Text } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { menuContent, menuItem } from '../project/menuStyles.js'
import { ETAPAS } from './etapas.js'

// Prontuário · dimensão aberta (acordeão da LISTA) — pedido do Thiago (18/11/2026).
// Esqueleto igual para as 10 dimensões; o recheio de "O que encontramos" muda por dimensão.
//   1. Resumo — mês anterior (só 1 linha; a evolução completa fica na aba Evolução) + decisão sugerida
//   2. O que encontramos — as etapas da auditoria, com a contagem de achados
//   3. Ações — só a contagem + link (a lista fica na aba Fila de Ações)
//   4. Execução — 1 linha sempre à vista; etapas e execuções anteriores fechadas por padrão
// Fontes: homolog (zL = títulos das etapas, VL = "N achados"/"sem problemas", $T = decisão sugerida,
// iN = status das etapas, aN = botão Rodar/Reprocessar) e PRD V1 (RF-18: o estudo é auditado contra
// briefing, metodologia, pacote e páginas reais). SEM custo de IA: o PRD proíbe (RF-42).

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const mesCurto = (ref) => {
  const [ano, mes] = (ref ?? '').split('-')
  return ano ? `${MESES[Number(mes) - 1]}/${ano}` : '—'
}
// Igual ao homolog (vL): "06/11, 16:57"
const dataHora = (iso) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : null
// Igual ao homolog: "58s", "1min 24s", "6min 57s"
const duracao = (s) => {
  if (s == null) return null
  const m = Math.floor(s / 60)
  return m ? `${m}min ${s % 60}s` : `${s}s`
}

// $T do homolog
const DECISAO = {
  keep: 'Manter',
  bonus: 'Bonificar',
  complement: 'Complementar',
  reconcile: 'Reconciliar',
  send_cs: 'Enviar ao CS',
  rebuild: 'Refazer',
  remove_markup: 'Remover marcação sem correspondência',
  fix_template: 'Corrigir no template',
  fix_pages: 'Corrigir páginas pontuais',
  // Fora do $T do homolog (lá aparecem em inglês) — tradução do protótipo, a confirmar com o PO/dev:
  generate: 'Gerar conteúdo novo',
  create_linking_package: 'Criar pacote de linkagem',
  adjust_menu: 'Ajustar o menu',
}

const SEVERIDADE = { critical: 'Crítica', warning: 'Atenção', ok: 'Saudável' } // 'Saudável' = OK do homolog (Thiago, 23/11/2026)

// ── peças ───────────────────────────────────────────────────────────────────
function TituloSecao({ children }) {
  return (
    <Text as="h3" textStyle="label" color="fg.heading" fontWeight="700" mb="2">
      {children}
    </Text>
  )
}

function Dado({ rotulo, valor }) {
  return (
    <Text textStyle="caption" color="fg.muted">
      {rotulo}:{' '}
      <Text as="span" fontWeight="700" color="fg.heading">
        {valor}
      </Text>
    </Text>
  )
}

// Tendência: compara a nota atual com a da análise anterior (pedido do Thiago, 18/11/2026).
const TENDENCIA = {
  subiu: { icone: 'trend-up', cor: 'intent.success.fg', texto: (d) => `subiu ${d} pontos` },
  desceu: { icone: 'trend-down', cor: 'intent.danger.fg', texto: (d) => `caiu ${d} pontos` },
  igual: { icone: 'trend-flat', cor: 'fg.muted', texto: () => 'continuou igual' },
}

function Tendencia({ atual, anterior }) {
  if (atual == null || anterior == null) return null
  const dif = Math.round(atual) - Math.round(anterior)
  const t = TENDENCIA[dif > 0 ? 'subiu' : dif < 0 ? 'desceu' : 'igual']
  return (
    <Flex as="span" display="inline-flex" align="center" gap="0.5" color={t.cor} aria-label={`Nota atual ${t.texto(Math.abs(dif))}`} title={`Nota atual ${t.texto(Math.abs(dif))}`}>
      {/* Só o ícone (decisão do Thiago, 18/11/2026); quantos pontos fica no title/aria-label. */}
      <Icon name={t.icone} size={14} />
    </Flex>
  )
}

// 1 · Resumo
function Resumo({ d, execucoes, detalhe, acoes = 0, onVerAcoes }) {
  // Análise anterior = a execução concluída mais recente ANTES da última (pula as que falharam)
  const anterior = execucoes.slice(1).find((e) => e.status === 'completed' && e.resultado?.score != null)
  const rd = detalhe?.detail?.recommended_decision
  // D9 traz a decisão já em texto (output.decisao_recomendada)
  const decisao = rd ? DECISAO[rd] ?? String(rd).replace(/_/g, ' ') : detalhe?.output?.decisao_recomendada ?? null
  return (
    <Flex gap="5" flexWrap="wrap" align="center">
      {anterior && (
        // Pedido do Thiago: "Análise anterior"; a data mais suave que a nota; indicador ao lado da nota.
        <Flex align="center" gap="1.5" textStyle="caption">
          <Text as="span" color="fg.muted">
            Nota na análise anterior:
          </Text>
          <Text as="span" fontWeight="700" color="fg.heading" fontVariantNumeric="tabular-nums">
            {Math.round(anterior.resultado.score)}
          </Text>
          <Tendencia atual={d.nota} anterior={anterior.resultado.score} />
          <Text as="span" color="fg.subtle">
            · {mesCurto(anterior.reference_month)}
          </Text>
        </Flex>
      )}
      {decisao && <Dado rotulo="Decisão sugerida" valor={decisao} />}
      {/* Pedido do Thiago (18/11/2026): as ações geradas sobem para este cabeçalho (antes era um cartão
          separado). Só a contagem + link; a lista fica na aba Fila de Ações. */}
      <Flex align="center" gap="1.5" textStyle="caption">
        <Dado rotulo="Ações geradas" valor={acoes} />
        {acoes > 0 && (
          <Flex as="button" type="button" onClick={onVerAcoes} align="center" gap="0.5" fontWeight="600" color="fg.link" _hover={{ textDecoration: 'underline' }}>
            Ver na Fila de Ações
            <Icon name="arrow-right" size={12} />
          </Flex>
        )}
      </Flex>
    </Flex>
  )
}

// 2 · O que foi encontrado — as linhas vêm de ./etapas.js (as 10 dimensões).
// Etiquetas (decisões do Thiago, 18/11/2026; semibold 600, tamanho sm):
//   vermelha "N com problema" (ou "Com problema" quando não há contagem) · verde "Sem problemas"
//   cinza "Não apurado" (rodou mas não conseguiu apurar — NÃO é "sem problemas"; termo do homolog, D7)
//   cinza "Não julgada" (medida, mas sem régua) · cinza "Informativo" (medição, não gera problema)
// A linha do detalhe existe sempre; sem detalhe, "—" guarda o lugar.
function EtiquetaLinha({ l }) {
  if (l.estado === 'nao_avaliada') return <Tag tone="neutral" label="Não apurado" size="sm" />
  if (l.estado === 'nao_julgada') return <Tag tone="neutral" label="Não julgada" size="sm" />
  if (l.estado === 'info') return <Tag tone="neutral" label="Informativo" size="sm" />
  if (l.problemas === true) return <Tag tone="danger" label="Com problema" size="sm" />
  if (l.problemas > 0) return <Tag tone="danger" label={`${l.problemas.toLocaleString('pt-BR')} com problema`} size="sm" />
  return <Tag tone="success" label="Sem problemas" size="sm" />
}

function OQueEncontramos({ n, detalhe, bloqueada }) {
  if (bloqueada) {
    return (
      <Flex gap="2" align="flex-start" px="3" py="2.5" bg="bg.panel" borderWidth="1px" borderColor="border.subtle" borderRadius="l2">
        <Icon name="warning" size={16} color="intent.danger.fg" mt="1px" />
        <Text textStyle="bodySm" color="fg.heading">
          <Text as="span" fontWeight="700">
            Bloqueada pelo estudo.
          </Text>{' '}
          A Dimensão 1 está crítica e trava a auditoria das outras dimensões até o estudo ser refeito no MPI Plus.
        </Text>
      </Flex>
    )
  }
  const etapas = ETAPAS[n] ?? []
  const linhas = detalhe ? etapas.map((e) => ({ e, l: e.ler(detalhe) })).filter((x) => x.l) : []
  if (!linhas.length) {
    return (
      <Text textStyle="caption" color="fg.subtle">
        Sem achados neste ciclo: a dimensão não rodou nesta análise.
      </Text>
    )
  }
  return (
    <Box borderWidth="1px" borderColor="border.subtle" borderRadius="l2" bg="bg.panel">
      {linhas.map(({ e, l }, i) => {
        const textoDireita = l.estado === 'nao_avaliada' || l.estado === 'nao_julgada' ? l.motivo : l.problemas || l.estado === 'info' ? l.detalhe : null
        return (
          <Grid key={e.chave} templateColumns="minmax(0, 1fr) auto" alignItems="start" gap="4" px="3" py="2.5" borderTopWidth={i === 0 ? '0' : '1px'} borderColor="border.subtle">
            <Box minW={0}>
              <Text textStyle="bodySm" color="fg.heading">
                {e.titulo}
              </Text>
              <Text textStyle="caption" color="fg.muted">
                {l.total ?? '—'}
              </Text>
            </Box>
            <Flex direction="column" align="flex-end" gap="0.5" textAlign="end" maxW={{ base: '200px', md: '360px' }}>
              <EtiquetaLinha l={l} />
              <Text textStyle="caption" color={textoDireita ? 'fg.muted' : 'fg.subtle'}>
                {textoDireita ?? '—'}
              </Text>
            </Flex>
          </Grid>
        )
      })}
    </Box>
  )
}

// 4 · Execução
const STATUS_EXEC = {
  completed: { label: 'Concluída', tone: 'success' },
  failed: { label: 'Falhou', tone: 'danger' },
  running: { label: 'Processando', tone: 'info' }, // "Rodando" no homolog (Thiago, 23/11/2026)
  pending: { label: 'Na fila', tone: 'info' }, // status da API para a fila
  queued: { label: 'Na fila', tone: 'info' },
  cancelled: { label: 'Interrompida', tone: 'neutral' },
}
// iN do homolog
const STATUS_ETAPA = {
  done: { bg: 'intent.success.surface', cor: 'intent.success.fg', icone: 'check' },
  running: { bg: 'intent.info.surface', cor: 'intent.info.fg', icone: 'clock' },
  failed: { bg: 'intent.danger.surface', cor: 'intent.danger.fg', icone: 'x' },
  skipped: { bg: 'intent.neutral.surface', cor: 'fg.subtle', icone: 'minus' },
  pending: { bg: 'bg.subtle', cor: 'fg.subtle', icone: 'clock' },
}

const quando = (e) => dataHora(e.started_at ?? e.created_at)
const ondeParou = (e) => {
  const etapas = e.stages ?? []
  const i = etapas.findIndex((s) => s.status !== 'done')
  return i >= 0 ? `parou na etapa ${i + 1} de ${etapas.length}` : null
}

// ── Linha do tempo das etapas — cópia do homolog (TN + EN + ON) ─────────────
// "Etapa N de M", barra segmentada colorida pela situação da execução e, abaixo, uma etapa por linha
// com bolinha de status ligada à próxima por um traço vertical (mostra onde parou ou deu erro).
const COR_BARRA = { failed: 'intent.danger.solid', cancelled: 'border.emphasized', completed: 'intent.success.solid' }

// Texto PROPOSTO por cima do que a API manda: tudo é "por ciclo", nada de "mês" (Thiago, 02/12/2026).
// Na API (dimension-runs, Dimensão 10): "Relatório mensal" · "Leads por canal e tráfego do mês fechado no relatório do MPI Plus".
const TEXTO_ETAPA = {
  relatorio: { label: 'Relatório do ciclo', detail: 'Leads por canal e tráfego do ciclo, no relatório do MPI Plus' },
}

function LinhaDoTempo({ execucao }) {
  const etapas = (execucao.stages ?? []).map((s) => ({ ...s, ...TEXTO_ETAPA[s.key] }))
  const total = etapas.length
  const concluidas = etapas.filter((s) => ['done', 'failed', 'skipped'].includes(s.status)).length
  const rodando = etapas.findIndex((s) => s.status === 'running')
  const atual = Math.min(Math.max(rodando >= 0 ? rodando + 1 : concluidas, 1), total)
  const ativa = ['pending', 'running'].includes(execucao.status)
  const corBarra = COR_BARRA[execucao.status] ?? 'intent.info.solid'
  return (
    <Box>
      <Text textStyle="micro" fontWeight="600" color={ativa ? 'fg.link' : 'fg.subtle'} mb="1.5">
        Etapa {atual} de {total}
        {rodando >= 0 && `: ${etapas[rodando].label}`}
      </Text>
      <Flex gap="3px" mb="9px">
        {etapas.map((s, i) => (
          <Box key={s.key} flex="1" h="4px" borderRadius="l1" bg={i < concluidas ? corBarra : 'bg.muted'} />
        ))}
      </Flex>
      {etapas.map((s, i) => {
        const c = STATUS_ETAPA[s.status] ?? STATUS_ETAPA.pending
        const ultima = i === total - 1
        return (
          <Flex key={s.key} gap="9px" align="stretch">
            <Flex direction="column" align="center" flexShrink={0}>
              <Flex w="20px" h="20px" borderRadius="full" bg={c.bg} color={c.cor} align="center" justify="center">
                <Icon name={c.icone} size={11} />
              </Flex>
              {!ultima && <Box w="2px" flex="1" minH="16px" bg="border" />}
            </Flex>
            <Box pb={ultima ? '0' : '8px'} flex="1" minW={0}>
              <Flex align="center" gap="6px" flexWrap="wrap">
                <Text textStyle="micro" color="fg.subtle" fontFamily="mono">
                  {i + 1}/{total}
                </Text>
                <Text textStyle="caption" fontWeight="600" color={s.status === 'pending' ? 'fg.subtle' : 'fg.heading'}>
                  {s.label}
                </Text>
                {s.status === 'running' && (
                  <Text textStyle="micro" fontFamily="heading" fontWeight="700" color="fg.link">
                    em andamento
                  </Text>
                )}
                {s.status === 'skipped' && (
                  <Text textStyle="micro" fontFamily="heading" color="fg.subtle">
                    Não executada
                  </Text>
                )}
              </Flex>
              {s.detail && (
                <Text textStyle="micro" color="fg.subtle">
                  {s.detail}
                </Text>
              )}
              {s.note && (
                <Text textStyle="micro" color={s.status === 'failed' ? 'intent.danger.fg' : 'fg.muted'} mt="1px">
                  {s.note}
                </Text>
              )}
            </Box>
          </Flex>
        )
      })}
    </Box>
  )
}

function Recolhivel({ titulo, children }) {
  const [aberto, setAberto] = useState(false)
  return (
    <Box>
      <Flex
        as="button"
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        align="center"
        gap="1.5"
        textStyle="caption"
        fontWeight="600"
        color="fg.muted"
        _hover={{ color: 'fg.heading' }}
      >
        <Icon name="chevron-right" size={14} transform={aberto ? 'rotate(90deg)' : undefined} transition="transform 0.15s" />
        {titulo}
      </Flex>
      {aberto && (
        <Box mt="2" pl="5">
          {children}
        </Box>
      )}
    </Box>
  )
}

function BotaoRodar({ n, temExecucao, bloqueado = false, ocupado = false }) {
  // "Processar" no lugar de "Rodar" (Thiago, 23/11/2026) — par com "Reprocessar"
  const rotulo = temExecucao ? 'Reprocessar' : 'Processar'
  // Desabilitado com premissa faltando ou com execução em andamento (como no homolog)
  const ajuda = bloqueado ? 'Faltam premissas para esta dimensão processar' : ocupado ? 'Já existe uma execução em andamento' : undefined
  // D1 tem duas formas de rodar (eN do homolog); as outras, uma só.
  if (n !== 1 || bloqueado || ocupado) {
    return (
      <Button size="xs" variant="outline" disabled={bloqueado || ocupado} title={ajuda}>
        <Icon name="play" size={12} />
        {rotulo}
      </Button>
    )
  }
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <Button size="xs" variant="outline" aria-label={`${rotulo} Dimensão ${n}`}>
          <Icon name="play" size={12} />
          {rotulo}
          <Icon name="chevron-down" size={12} />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} minW="260px">
            <Menu.Item value="sem-varredura" {...menuItem} flexDirection="column" alignItems="flex-start" gap="0">
              <Text textStyle="body" fontWeight="600" color="fg.heading">
                Reavaliar sem varredura
              </Text>
              <Text textStyle="caption" color="fg.muted">
                Usa as páginas já varridas
              </Text>
            </Menu.Item>
            <Menu.Item value="com-varredura" {...menuItem} flexDirection="column" alignItems="flex-start" gap="0">
              <Text textStyle="body" fontWeight="600" color="fg.heading">
                Processar com nova varredura
              </Text>
              <Text textStyle="caption" color="fg.muted">
                Varre o site de novo (cobrada pelo DataForSEO)
              </Text>
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

// "Falta para esta dimensão processar:" — texto e regra do homolog (premissas obrigatórias não-ok).
function AvisoPremissas({ faltando }) {
  return (
    <Flex gap="2" align="flex-start" px="3" py="2.5" bg="intent.warning.surface" borderWidth="1px" borderColor="intent.warning.border" borderRadius="l2">
      <Icon name="warning" size={16} color="intent.warning.fg" mt="1px" />
      <Box>
        <Text textStyle="bodySm" fontWeight="700" color="fg.heading">
          Falta para esta dimensão processar:
        </Text>
        {faltando.map((p) => (
          <Text key={p.rotulo} textStyle="bodySm" color="fg.heading">
            {p.rotulo}
            {p.detalhe ? ` — ${p.detalhe}` : ''}
          </Text>
        ))}
      </Box>
    </Flex>
  )
}

function Execucao({ n, execucoes, faltamPremissas }) {
  const ultima = execucoes[0]
  const anteriores = execucoes.slice(1)
  const bloqueado = !!faltamPremissas?.length
  if (!ultima) {
    return (
      <Flex direction="column" gap="2">
        {bloqueado && <AvisoPremissas faltando={faltamPremissas} />}
        <Flex align="center" justify="space-between" gap="3">
          {/* Etiqueta cinza, igual à da linha da dimensão (Thiago, 23/11/2026) */}
          {bloqueado ? <Tag tone="warning" label="Faltam premissas" size="sm" /> : <Tag tone="neutral" label="Nunca executada" size="sm" />}
          <BotaoRodar n={n} temExecucao={false} bloqueado={bloqueado} />
        </Flex>
      </Flex>
    )
  }
  const ocupado = ['running', 'pending', 'queued'].includes(ultima.status)
  const st = STATUS_EXEC[ultima.status] ?? { label: ultima.status, tone: 'neutral' }
  const linha = [mesCurto(ultima.reference_month), quando(ultima), ultima.triggered_by && `por ${ultima.triggered_by}`, duracao(ultima.duration_s)]
    .filter(Boolean)
    .join(' · ')
  return (
    // Pedido do Thiago (18/11/2026): menos espaço vertical (12px → 8px) para o grupo ficar coeso.
    <Flex direction="column" gap="2">
      {bloqueado && <AvisoPremissas faltando={faltamPremissas} />}
      <Flex align="center" justify="space-between" gap="3" flexWrap="wrap">
        <Flex align="center" gap="2" flexWrap="wrap">
          <Tag tone={st.tone} label={st.label} size="sm" />
          {/* Pedido do Thiago: mais contraste (fg.muted → fg.support) */}
          <Text textStyle="caption" color="fg.support">
            {linha}
          </Text>
        </Flex>
        <BotaoRodar n={n} temExecucao bloqueado={bloqueado} ocupado={ocupado} />
      </Flex>
      {ultima.status === 'failed' && (
        <Text textStyle="caption" color="intent.danger.fg">
          A última execução {ondeParou(ultima) ?? 'falhou'}.
        </Text>
      )}
      {/* Duas colunas FIXAS (pedido do Thiago, 18/11/2026): abrir as etapas não empurra mais as execuções anteriores. */}
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="6" alignItems="start">
        {ultima.stages?.length > 0 && (
          // "desta" e não "da última": continua certo quando o analista escolhe uma análise passada no cabeçalho.
          <Recolhivel titulo={`Etapas desta execução (${ultima.stages.length})`}>
            <LinhaDoTempo execucao={ultima} />
          </Recolhivel>
        )}
        {anteriores.length > 0 && (
          <Recolhivel titulo={`Execuções anteriores (${anteriores.length})`}>
            <Flex direction="column" gap="1.5">
              {anteriores.map((e) => {
                const s = STATUS_EXEC[e.status] ?? { label: e.status, tone: 'neutral' }
                const resultado =
                  e.status === 'completed' && e.resultado?.score != null
                    ? `${Math.round(e.resultado.score)} · ${SEVERIDADE[e.resultado.severity] ?? ''}`
                    : e.status === 'failed'
                      ? ondeParou(e)
                      : null
                return (
                  <Flex key={e.id} align="center" gap="2" flexWrap="wrap">
                    <Tag tone={s.tone} label={s.label} size="sm" />
                    <Text textStyle="caption" color="fg.heading" fontWeight="600">
                      {mesCurto(e.reference_month)}
                    </Text>
                    <Text textStyle="caption" color="fg.muted">
                      {[quando(e), e.triggered_by, duracao(e.duration_s), resultado].filter(Boolean).join(' · ')}
                    </Text>
                  </Flex>
                )
              })}
            </Flex>
          </Recolhivel>
        )}
      </Grid>
    </Flex>
  )
}

// ── conteúdo aberto ─────────────────────────────────────────────────────────
export function DimensaoAberta({ d, detalhe, execucoes = [], acoes = 0, onVerAcoes }) {
  return (
    <Flex direction="column" gap="5">
      <Resumo d={d} execucoes={execucoes} detalhe={detalhe} acoes={acoes} onVerAcoes={onVerAcoes} />
      <Box>
        <TituloSecao>O que foi encontrado</TituloSecao>
        <OQueEncontramos n={d.n} detalhe={detalhe} bloqueada={d.bloqueada} />
      </Box>
      <Box borderTopWidth="1px" borderColor="border.subtle" pt="4">
        <TituloSecao>Execução</TituloSecao>
        <Execucao n={d.n} execucoes={execucoes} faltamPremissas={d.faltamPremissas} />
      </Box>
    </Flex>
  )
}
