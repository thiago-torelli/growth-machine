import { useState } from 'react'
import { Box, Button, Flex, Grid, Menu, Portal, Text } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { menuContent, menuItem } from '../project/menuStyles.js'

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
}

const SEVERIDADE = { critical: 'Crítica', warning: 'Atenção', ok: 'OK' }

// ── Etapas da auditoria por dimensão (títulos = zL do homolog) ─────────────
// Padrão pedido pelo Thiago (18/11/2026):
//   esquerda → título + TOTAL avaliado (`total`)
//   direita  → "N com problema" (`problemas`) + DETALHE dos erros, alinhado à direita (`detalhe`)
// `o` = output da dimensão (ex.: paginas_auditadas), para etapas que não trazem o próprio total.
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`
const juntar = (partes) => partes.filter(([n]) => n > 0).map(([n, um, varios]) => plural(n, um, varios)).join(' · ') || null
const contarPor = (lista, chave) => (lista ?? []).reduce((acc, x) => ({ ...acc, [x[chave]]: (acc[x[chave]] ?? 0) + 1 }), {})
const legivel = (txt) => String(txt ?? '').toLowerCase().replace(/_/g, ' ')

// Tipos de lacuna conhecidos (dados do projeto 30); outros caem no texto da API.
const TIPO_LACUNA = { CLUSTER_FORA_DO_BRIEFING: ['cluster fora do briefing', 'clusters fora do briefing'] }

const ETAPAS_AUDITORIA = {
  1: [
    {
      chave: 'etapa1_presenca',
      titulo: 'Palavra-chave no H1 e no title',
      total: (d) => plural(d.palavras_avaliadas ?? 0, 'palavra avaliada', 'palavras avaliadas'),
      problemas: (d) => d.achados?.length ?? 0,
      detalhe: (d) => {
        const a = d.achados ?? []
        const conta = (h1, title) => a.filter((x) => !!x.presente_no_h1 === h1 && !!x.presente_no_title === title).length
        return juntar([
          [conta(false, true), 'sem a palavra no H1', 'sem a palavra no H1'],
          [conta(true, false), 'sem a palavra no title', 'sem a palavra no title'],
          [conta(false, false), 'sem a palavra no H1 e no title', 'sem a palavra no H1 e no title'],
        ])
      },
    },
    {
      chave: 'etapa2_clusters',
      titulo: 'Títulos e H1 duplicados',
      total: (d, o) => (o?.paginas_auditadas != null ? plural(o.paginas_auditadas, 'página auditada', 'páginas auditadas') : null),
      problemas: (d) => d.clusters?.length ?? 0,
      detalhe: (d) =>
        juntar([
          [d.grupos_por_h1 ?? 0, 'grupo com H1 repetido', 'grupos com H1 repetido'],
          [d.grupos_por_title ?? 0, 'grupo com title repetido', 'grupos com title repetido'],
        ]),
    },
    {
      chave: 'etapa3_canibalizacao',
      titulo: 'Canibalização julgada por IA',
      total: (d) => plural(d.paginas_avaliadas ?? 0, 'página avaliada', 'páginas avaliadas'),
      problemas: (d) => d.achados?.length ?? 0,
      // A IA diz o que fazer com cada par de páginas (ex.: definir_canonical)
      detalhe: (d) =>
        Object.entries(contarPor(d.achados, 'acao'))
          .map(([acao, n]) => `${n} para ${legivel(acao)}`)
          .join(' · ') || null,
    },
    {
      chave: 'etapa2b_fora_estudo',
      titulo: 'Páginas fora do estudo',
      total: (d, o) => (o?.paginas_auditadas != null ? plural(o.paginas_auditadas, 'página auditada', 'páginas auditadas') : null),
      problemas: (d) => d.urls?.length ?? 0,
      // A API só traz a lista de endereços (sem tipo de erro); o que existe é quantas institucionais foram ignoradas.
      detalhe: (d) => (d.institucionais_ignoradas ? plural(d.institucionais_ignoradas, 'institucional ignorada', 'institucionais ignoradas') : null),
    },
    {
      chave: 'etapa4_pacote',
      titulo: 'Estudo × pacote contratado',
      total: (d) => `${plural(d.total_no_estudo ?? 0, 'palavra', 'palavras')} no estudo · pacote de ${d.pacote} · bônus até ${d.limite_de_bonus}`,
      // Checagem de sim/não: o problema é passar do pacote (violacao); o detalhe é o excedente.
      problemas: (d) => (d.violacao ? Math.max(1, d.excedente ?? 0) : 0),
      detalhe: (d) => (d.violacao ? d.motivo ?? plural(d.excedente ?? 0, 'palavra acima do limite', 'palavras acima do limite') : null),
    },
    {
      chave: 'etapa5_aderencia',
      titulo: 'Aderência ao briefing',
      total: (d) => plural(d.categorias_avaliadas ?? 0, 'categoria do briefing avaliada', 'categorias do briefing avaliadas'),
      problemas: (d) => d.achados?.length ?? 0,
      detalhe: (d) =>
        Object.entries(contarPor(d.achados, 'tipo_lacuna'))
          .map(([tipo, n]) => (TIPO_LACUNA[tipo] ? plural(n, ...TIPO_LACUNA[tipo]) : `${n} · ${legivel(tipo)}`))
          .join(' · ') || null,
    },
  ],
}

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
  const decisao = DECISAO[detalhe?.detail?.recommended_decision]
  return (
    <Flex gap="5" flexWrap="wrap" align="center">
      {anterior && (
        // Pedido do Thiago: "Análise anterior"; a data mais suave que a nota; indicador ao lado da nota.
        <Flex align="center" gap="1.5" textStyle="caption">
          <Text as="span" color="fg.muted">
            Análise anterior:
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

// 2 · O que foi encontrado
function OQueEncontramos({ n, detalhe }) {
  const etapas = ETAPAS_AUDITORIA[n]
  const dados = detalhe?.detail?.details
  if (!etapas) {
    // PROTÓTIPO: só a D1 foi desenhada até agora (decisão do Thiago: D1 primeiro, depois as outras).
    return (
      <Text textStyle="caption" color="fg.subtle">
        Achados desta dimensão: próxima etapa do protótipo.
      </Text>
    )
  }
  if (!dados) {
    return (
      <Text textStyle="caption" color="fg.subtle">
        Sem achados neste ciclo.
      </Text>
    )
  }
  return (
    <Box borderWidth="1px" borderColor="border.subtle" borderRadius="l2" bg="bg.panel">
      {etapas
        .filter((e) => dados[e.chave])
        .map((e, i) => {
          const d = dados[e.chave]
          const qtd = e.problemas(d)
          const total = e.total(d, detalhe?.output)
          const det = qtd > 0 ? e.detalhe(d) : null
          return (
            <Grid
              key={e.chave}
              templateColumns="minmax(0, 1fr) auto"
              alignItems="start"
              gap="4"
              px="3"
              py="2.5"
              borderTopWidth={i === 0 ? '0' : '1px'}
              borderColor="border.subtle"
            >
              <Box minW={0}>
                <Text textStyle="bodySm" color="fg.heading">
                  {e.titulo}
                </Text>
                {total && (
                  <Text textStyle="caption" color="fg.muted">
                    {total}
                  </Text>
                )}
              </Box>
              {/* Pedidos do Thiago (18/11/2026): os dois casos no MESMO formato de etiqueta
                  (amarela "N com problema" / verde "Sem problemas"); a linha do detalhe existe sempre —
                  sem detalhe, mostra "—" para guardar o lugar e manter a etiqueta alinhada. */}
              <Flex direction="column" align="flex-end" gap="0.5" textAlign="end">
                {qtd > 0 ? (
                  <Tag tone="danger" label={`${qtd} com problema`} size="sm" peso="600" />
                ) : (
                  <Tag tone="success" label="Sem problemas" size="sm" peso="600" />
                )}
                <Text textStyle="caption" color={det ? 'fg.muted' : 'fg.subtle'}>
                  {det ?? '—'}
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
  running: { label: 'Rodando', tone: 'info' },
  queued: { label: 'Na fila', tone: 'neutral' },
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

function LinhaDoTempo({ execucao }) {
  const etapas = execucao.stages ?? []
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

function BotaoRodar({ n, temExecucao }) {
  const rotulo = temExecucao ? 'Reprocessar' : 'Rodar'
  // D1 tem duas formas de rodar (eN do homolog); as outras, uma só.
  if (n !== 1) {
    return (
      <Button size="xs" variant="outline">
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
                Rodar com nova varredura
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

function Execucao({ n, execucoes }) {
  const ultima = execucoes[0]
  const anteriores = execucoes.slice(1)
  if (!ultima) {
    return (
      <Flex align="center" justify="space-between" gap="3">
        <Text textStyle="caption" color="fg.muted">
          Nunca executada
        </Text>
        <BotaoRodar n={n} temExecucao={false} />
      </Flex>
    )
  }
  const st = STATUS_EXEC[ultima.status] ?? { label: ultima.status, tone: 'neutral' }
  const linha = [mesCurto(ultima.reference_month), quando(ultima), ultima.triggered_by && `por ${ultima.triggered_by}`, duracao(ultima.duration_s)]
    .filter(Boolean)
    .join(' · ')
  return (
    // Pedido do Thiago (18/11/2026): menos espaço vertical (12px → 8px) para o grupo ficar coeso.
    <Flex direction="column" gap="2">
      <Flex align="center" justify="space-between" gap="3" flexWrap="wrap">
        <Flex align="center" gap="2" flexWrap="wrap">
          <Tag tone={st.tone} label={st.label} size="sm" />
          {/* Pedido do Thiago: mais contraste (fg.muted → fg.support) */}
          <Text textStyle="caption" color="fg.support">
            {linha}
          </Text>
        </Flex>
        <BotaoRodar n={n} temExecucao />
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
        <OQueEncontramos n={d.n} detalhe={detalhe} />
      </Box>
      <Box borderTopWidth="1px" borderColor="border.subtle" pt="4">
        <TituloSecao>Execução</TituloSecao>
        <Execucao n={d.n} execucoes={execucoes} />
      </Box>
    </Flex>
  )
}
