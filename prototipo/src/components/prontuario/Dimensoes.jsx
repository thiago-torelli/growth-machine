import { Fragment, useState } from 'react'
import { Box, Flex, Grid, IconButton, Text, useBreakpointValue } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag, toneTokens } from '../Tag.jsx'
import { DimensaoAberta } from './DimensaoAberta.jsx'
import { SEM_NOTA, naoAvaliada } from './etapas.js'

// Prontuário · 2ª camada "O que fazer": as 10 dimensões sempre à vista.
// Pedido do Thiago (16/11/2026): nota sempre presente + etiquetas quando a dimensão está crítica
// ou é a pior do ciclo (no homolog, "Causa raiz" = `is_root_cause`).
// Regras do homolog: nomes fixos das 10 dimensões (vT), nota arredondada 0–100 (qL),
// cor da barra pela régua ≥80/≥60/≥40.
// Proposta nova: quando a dimensão não rodou no ciclo, mostra a ÚLTIMA nota conhecida (de outro mês),
// apagada e com o mês — no homolog essas linhas ficam vazias.
// Decisões do Thiago (16/11/2026): visualização em BLOCOS por padrão, com opção de LISTA no canto
// superior do bloco; destaque da causa raiz mais claro. Na lista (18/11): barra + número + /100.

// Destaque da pior dimensão (causa raiz) — o tom mais claro de vermelho do tema: red.50 (#FEF2F2).
// Histórico: red.200 → red.100 → red.50 (pedidos do Thiago). Só a causa raiz tem fundo; as críticas não.
const DESTAQUE = { bg: 'intent.danger.surface', border: 'status.bad.border' }
// DESLIGADO (Thiago, 18/11/2026): o fundo vermelho da causa raiz chamava atenção demais.
// A causa raiz passa a se destacar pela etiqueta cheia (variant="solid"). Para religar: true.
const USAR_FUNDO_CAUSA_RAIZ = false
const destacar = (d) => USAR_FUNDO_CAUSA_RAIZ && d.causaRaiz

export const NOMES_DIMENSOES = [
  'Estudo / Auditoria MPI',
  'Conteúdo / Imagem / GEO',
  'Arquitetura MPI / Silo / Linkagem',
  'W3C / Validação Estrutural de HTML',
  'PageSpeed / Performance Front-end',
  'Schemas JSON-LD / Dados Estruturados',
  'Sitemap / Robots / Indexabilidade Técnica',
  'Search Console / Presença no Google / Sinais Externos',
  'Servidor / TTFB / Infraestrutura',
  'Captação e Qualidade de Leads',
]

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const mesCurto = (ref) => {
  const [ano, mes] = (ref ?? '').split('-')
  return ano ? `${MESES[Number(mes) - 1]}/${ano}` : null
}
const faixa = (n) => (n >= 80 ? 'great' : n >= 60 ? 'good' : n >= 40 ? 'regular' : 'bad')
const arred = (v) => (v == null || v === '' || Number.isNaN(Number(v)) ? null : Math.round(Number(v)))

// Junta as dimensões do ciclo com as 10 fixas e com a última execução de cada uma.
// estudoTravado (RN-88): a D1 crítica trava a auditoria das dimensões 2 a 10.
// premissas: { [dimensão]: [{ rotulo, detalhe }] } — o que falta para a dimensão poder processar.
export function montarDimensoes({ dimensoesDoCiclo = [], ultimaExecucao = {}, refCiclo, estudoTravado = false, premissas = {} }) {
  return NOMES_DIMENSOES.map((nome, i) => {
    const n = i + 1
    const d = dimensoesDoCiclo.find((x) => Number(x.dimension) === n)
    const run = ultimaExecucao[n]
    const notaCiclo = arred(d?.score)
    const notaAnterior = notaCiclo == null && run?.reference_month !== refCiclo ? arred(run?.resultado?.score) : null
    // Estados novos (guia de 18/11/2026): sem nota por natureza (8, 9, 10), não avaliada, bloqueada pelo estudo.
    const semNota = SEM_NOTA.has(n) && !!d
    const bloqueada = estudoTravado && n >= 2 && !d
    const naoAval = naoAvaliada(d)
    // Estados novos (23/11/2026, textos do homolog XA): processando / na fila / faltam premissas
    const emAndamento = run && ['running', 'pending', 'queued'].includes(run.status) ? run : null
    const faltamPremissas = !bloqueada && premissas[n]?.length ? premissas[n] : null
    let situacao = null
    if (bloqueada) situacao = 'Bloqueada pelo estudo (dimensão 1 crítica)'
    else if (semNota || faltamPremissas) situacao = null
    else if (notaCiclo == null) {
      // "Nunca executada" virou etiqueta cinza (Thiago, 23/11/2026) — ver Etiquetas
      if (!run) situacao = null
      else if (run.reference_month !== refCiclo) situacao = `Não rodou neste ciclo · última em ${mesCurto(run.reference_month)}`
      else situacao = 'Sem nota neste ciclo'
    }
    return {
      n,
      nome,
      nota: notaCiclo ?? notaAnterior,
      notaDoCiclo: notaCiclo != null,
      // Com 'não avaliada', a severidade não vale (ex.: D5 pulada vem como warning; D9 sem dado vem como ok)
      critica: !naoAval && d?.severity === 'critical',
      atencao: !naoAval && d?.severity === 'warning',
      saudavel: !naoAval && d?.severity === 'ok',
      naoAvaliada: naoAval,
      semNota,
      bloqueada,
      causaRaiz: !!d?.is_root_cause,
      travaAuditoria: !!d?.blocks_audit,
      situacao,
      nuncaExecutada: !bloqueada && !semNota && !faltamPremissas && notaCiclo == null && !run,
      emAndamento,
      faltamPremissas,
    }
  })
}

// ── peças ───────────────────────────────────────────────────────────────────
// Tons: Crítica = danger · Atenção = warning · Trava auditoria = danger (iguais ao homolog;
// "Trava auditoria" vermelha confirmada pelo Thiago em 16/11/2026).
// Causa raiz = SEVERE (vermelho-escuro) — decisão do Thiago (16/11/2026); no homolog ela é warning.
// Severidade OK: etiqueta verde "Saudável" (Thiago, 23/11/2026 — antes ficava sem etiqueta; a palavra
// "OK" do homolog é curta demais e some na tela). Mesmo vocabulário da "Saúde técnica".
export const ROTULO_OK = 'Saudável'
function Etiquetas({ d, semCausaRaiz = false }) {
  const raiz = d.causaRaiz && !semCausaRaiz
  if (!raiz && !d.critica && !d.atencao && !d.saudavel && !d.travaAuditoria && !d.naoAvaliada && !d.nuncaExecutada && !d.emAndamento && !d.faltamPremissas) return null
  return (
    <Flex gap="1.5" flexWrap="wrap">
      {raiz && <Tag tone="severe" variant="solid" bg="red.700" label="Causa raiz" size="sm" peso="600" />}
      {d.critica && <Tag tone="danger" label="Crítica" dot size="sm" peso="600" />}
      {d.atencao && <Tag tone="warning" label="Atenção" dot size="sm" peso="600" />}
      {d.saudavel && <Tag tone="success" label={ROTULO_OK} dot size="sm" peso="600" />}
      {d.travaAuditoria && <Tag tone="danger" label="Trava auditoria" size="sm" peso="600" />}
      {/* Novo (18/11): rodou mas não conseguiu avaliar — não é "OK" */}
      {d.naoAvaliada && <Tag tone="neutral" label="Não apurado" size="sm" />}
      {/* Pedido do Thiago (23/11/2026): etiqueta cinza no lugar do texto solto */}
      {d.nuncaExecutada && <Tag tone="neutral" label="Nunca executada" size="sm" />}
      {/* 23/11/2026 — homolog (XA): "Rodando · etapa X de Y" e "Na fila" (info); "Faltam premissas" (warning).
          "Processando" no lugar de "Rodando", para casar com o botão "Processar" (Thiago). */}
      {d.emAndamento && <Tag tone="info" label={rotuloAndamento(d.emAndamento)} size="sm" />}
      {d.faltamPremissas && <Tag tone="warning" label="Faltam premissas" size="sm" />}
    </Flex>
  )
}

export function rotuloAndamento(run) {
  if (run.status !== 'running') return 'Na fila'
  const etapas = run.stages ?? []
  const i = etapas.findIndex((s) => s.status === 'running')
  return etapas.length ? `Processando · etapa ${i >= 0 ? i + 1 : 1} de ${etapas.length}` : 'Processando'
}

function Nota({ d, tamanho = 'metric' }) {
  const apagada = !d.notaDoCiclo
  // Dimensões 8, 9 e 10 não têm nota (são julgadas pelos achados) — traço longo, como no homolog
  // (Thiago, 23/11/2026: o texto "Sem nota" parecia problema). A explicação fica no title.
  if (d.semNota) {
    return (
      <Text textStyle={tamanho} color="fg.subtle" title="Esta dimensão não tem nota: ela é julgada pelos achados." aria-label="Sem nota">
        —
      </Text>
    )
  }
  return (
    <Text
      textStyle={tamanho}
      fontVariantNumeric="tabular-nums"
      color={d.nota == null ? 'fg.subtle' : apagada ? 'fg.subtle' : toneTokens(faixa(d.nota)).fg}
      aria-label={d.nota == null ? 'Sem nota' : `Nota ${d.nota} de 100`}
    >
      {d.nota ?? '—'}
    </Text>
  )
}

function Barra({ d }) {
  // Sem nota (8, 9, 10): a barra vira só um espaço, para os blocos manterem a mesma altura
  if (d.semNota) return <Box h="4px" />
  return (
    <Box h="4px" bg="bg.muted" borderRadius="full" overflow="hidden">
      {d.nota != null && (
        <Box h="100%" w={`${Math.max(0, Math.min(100, d.nota))}%`} bg={d.notaDoCiclo ? toneTokens(faixa(d.nota)).solid : 'border.emphasized'} borderRadius="full" />
      )}
    </Box>
  )
}

// Seletor Blocos/Lista — mesmo desenho do filtro segmentado do homolog (TO), com ícone.
const VISUALIZACOES = [
  { id: 'blocos', rotulo: 'Blocos', icone: 'layout-grid' },
  { id: 'lista', rotulo: 'Lista', icone: 'list-plain' },
]

function SeletorVisualizacao({ valor, onChange }) {
  return (
    <Flex role="group" aria-label="Visualização" display="inline-flex" gap="0.5" p="0.5" bg="bg.subtle" borderRadius="l2">
      {VISUALIZACOES.map((o) => {
        const ativo = o.id === valor
        return (
          <Flex
            key={o.id}
            as="button"
            type="button"
            onClick={() => onChange(o.id)}
            aria-pressed={ativo}
            align="center"
            gap="1.5"
            px="2.5"
            h="26px"
            borderRadius="l1"
            borderWidth="1px"
            borderColor={ativo ? 'border' : 'transparent'}
            bg={ativo ? 'bg.panel' : 'transparent'}
            color={ativo ? 'fg.heading' : 'fg.muted'}
            textStyle="label"
            whiteSpace="nowrap"
            _hover={ativo ? undefined : { color: 'fg.heading' }}
          >
            <Icon name={o.icone} size={14} />
            {o.rotulo}
          </Flex>
        )
      })}
    </Flex>
  )
}

function Cabecalho({ dims, visualizacao, onVisualizacao }) {
  const criticas = dims.filter((d) => d.critica).length
  const raiz = dims.find((d) => d.causaRaiz)
  // Dimensões 8–10 não têm nota: conta quantas RODARAM no ciclo (com nota ou sem nota por natureza)
  const comNota = dims.filter((d) => d.notaDoCiclo || d.semNota).length
  const bloqueadas = dims.filter((d) => d.bloqueada).length
  return (
    <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" mb="4">
      <Box>
        <Text as="h2" textStyle="sectionTitle" color="fg.heading">
          Dimensões
        </Text>
        <Text textStyle="caption" color="fg.muted">
          {comNota} de 10 rodaram neste ciclo
          {bloqueadas > 0 && ` · ${bloqueadas} bloqueadas pelo estudo`}
          {criticas > 0 && ` · ${criticas} ${criticas === 1 ? 'crítica' : 'críticas'}`}
          {raiz && ` · causa raiz: dimensão ${raiz.n}`}
        </Text>
      </Box>
      <SeletorVisualizacao valor={visualizacao} onChange={onVisualizacao} />
    </Flex>
  )
}

// ── Nota na LISTA: variantes em teste (pedido do Thiago, 18/11/2026: "parece um número solto") ──
// numero   = só o número (versão atual)
// barra    = barrinha 40×4 + número — igual ao homolog (qL)
// legenda  = número + "/100"
// tendencia = minigráfico de linha com as notas das execuções concluídas (mais antiga → mais nova)
function Minigrafico({ pontos, cor }) {
  const L = 48
  const A = 18
  const min = Math.min(...pontos, 0)
  const max = Math.max(...pontos, 100)
  const xy = pontos.map((v, i) => [
    pontos.length === 1 ? L / 2 : 2 + (i * (L - 4)) / (pontos.length - 1),
    A - 2 - ((v - min) / (max - min || 1)) * (A - 4),
  ])
  const [ux, uy] = xy[xy.length - 1]
  return (
    <Box as="svg" w={L + 'px'} h={A + 'px'} viewBox={'0 0 ' + L + ' ' + A} flexShrink={0} aria-hidden="true" color={cor}>
      <polyline points={xy.map((p) => p.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={ux} cy={uy} r="2.5" fill="currentColor" />
    </Box>
  )
}

// Largura FIXA da coluna da nota (cada linha é um Grid próprio; com "auto" as linhas desalinham).
const LARGURA_NOTA = { numero: "40px", barra: "80px", legenda: "76px", barraLegenda: "140px", tendencia: "92px" }

function NotaLista({ d, variante, historico = [] }) {
  if (variante === 'barra') {
    return (
      <Flex align="center" gap="2" justify="flex-end" minW="72px">
        <Box w="40px" h="4px" bg="bg.muted" borderRadius="full" overflow="hidden" display={{ base: 'none', sm: 'block' }}>
          {d.nota != null && (
            <Box h="100%" w={Math.max(0, Math.min(100, d.nota)) + '%'} bg={d.notaDoCiclo ? toneTokens(faixa(d.nota)).solid : 'border.emphasized'} borderRadius="full" />
          )}
        </Box>
        <Box minW="28px" textAlign="end">
          <Nota d={d} tamanho="sectionTitle" />
        </Box>
      </Flex>
    )
  }
  // Pedido do Thiago (18/11/2026): número maior (sectionTitle 16px → metric 22px) + "/100".
  // 'barraLegenda' = a mesma coisa com a barrinha do homolog na frente, para decidir se a barra entra.
  if (variante === 'legenda' || variante === 'barraLegenda') {
    return (
      // ESCOLHIDA (Thiago, 18/11/2026): barra + número maior + /100. Barra mais larga (40 → 56px).
      // Espaçamento: o de antes (10px + número alinhado à direita numa caixa de 72px) — testado 6px, ficou colado.
      <Flex align="center" gap="2.5" justify="flex-end">
        {variante === 'barraLegenda' && !d.semNota && (
          <Box w="56px" h="4px" bg="bg.muted" borderRadius="full" overflow="hidden" display={{ base: 'none', sm: 'block' }}>
            {d.nota != null && (
              <Box h="100%" w={Math.max(0, Math.min(100, d.nota)) + '%'} bg={d.notaDoCiclo ? toneTokens(faixa(d.nota)).solid : 'border.emphasized'} borderRadius="full" />
            )}
          </Box>
        )}
        <Flex align="baseline" gap="0.5" justify="flex-end" minW="72px">
          <Nota d={d} tamanho="metric" />
          {d.nota != null && (
            <Text textStyle="caption" color="fg.muted">
              /100
            </Text>
          )}
        </Flex>
      </Flex>
    )
  }
  if (variante === 'tendencia') {
    // Notas das execuções concluídas, da mais antiga para a mais nova (no máx. 6)
    const pontos = historico
      .filter((e) => e.status === 'completed' && e.resultado?.score != null)
      .map((e) => Math.round(e.resultado.score))
      .slice(0, 6)
      .reverse()
    return (
      <Flex align="center" gap="2" justify="flex-end" minW="84px">
        {pontos.length >= 2 ? (
          <Minigrafico pontos={pontos} cor={d.nota != null && d.notaDoCiclo ? toneTokens(faixa(d.nota)).solid : 'border.emphasized'} />
        ) : (
          <Box w="48px" display={{ base: 'none', sm: 'block' }} />
        )}
        <Box minW="28px" textAlign="end">
          <Nota d={d} tamanho="sectionTitle" />
        </Box>
      </Flex>
    )
  }
  return (
    <Box minW="40px" textAlign="end">
      <Nota d={d} tamanho="sectionTitle" />
    </Box>
  )
}

// ── A · Lista: uma linha por dimensão, que abre como ACORDEÃO ───────────────
// Pedido do Thiago (18/11/2026): na lista, a dimensão abre no lugar (como no homolog).
// Várias podem ficar abertas ao mesmo tempo (igual ao homolog).
function Lista({ dims, extras }) {
  const [abertas, setAbertas] = useState(() => new Set())
  const alternar = (n) =>
    setAbertas((atual) => {
      const novo = new Set(atual)
      novo.has(n) ? novo.delete(n) : novo.add(n)
      return novo
    })
  return (
    <Flex direction="column" borderWidth="1px" borderColor="border" borderRadius="l2" overflow="hidden">
      {dims.map((d, i) => {
        const aberta = abertas.has(d.n)
        const fundo = destacar(d) ? DESTAQUE.bg : 'bg.panel'
        return (
          <Box key={d.n} bg={fundo} borderTopWidth={i === 0 ? '0' : '1px'} borderColor="border.subtle">
            <Grid
              as="button"
              type="button"
              onClick={() => alternar(d.n)}
              aria-expanded={aberta}
              aria-controls={'dimensao-' + d.n}
              w="100%"
              templateColumns={`32px minmax(0, 1fr) auto ${LARGURA_NOTA[extras.notaVariante] ?? LARGURA_NOTA.numero} 20px`}
              alignItems="center"
              gap="4"
              px="4"
              py="3"
              textAlign="left"
              _hover={{ bg: destacar(d) ? DESTAQUE.bg : 'bg.subtle' }}
            >
              <Text textStyle="numeric" color="fg.muted">
                {d.n}
              </Text>
              <Box minW={0}>
                {/* Causa raiz ao lado do título (pedido do Thiago, 18/11/2026); sai da célula de etiquetas. */}
                <Flex align="center" gap="2" minW={0}>
                  <Text textStyle="itemName" color="fg.heading" truncate>
                    {d.nome}
                  </Text>
                  {d.causaRaiz && <Tag tone="severe" variant="solid" bg="red.700" label="Causa raiz" size="sm" flexShrink={0} />}
                </Flex>
                {d.situacao && (
                  <Text textStyle="caption" color="fg.muted">
                    {d.situacao}
                  </Text>
                )}
              </Box>
              {/* A célula das etiquetas existe SEMPRE (mesmo vazia): senão a nota e o chevron
                  escorregam uma coluna para a esquerda nas linhas sem etiqueta. */}
              <Flex justify="flex-end">
                <Etiquetas d={d} semCausaRaiz />
              </Flex>
              {/* Nota na lista: barra + número + /100 (decisão do Thiago, 18/11/2026) */}
              <Box textAlign="end">
                <NotaLista d={d} variante={extras.notaVariante} historico={extras.execucoes?.[d.n]} />
              </Box>
              <Icon name="chevron-down" size={16} color="fg.subtle" transform={aberta ? 'rotate(180deg)' : undefined} transition="transform 0.15s" />
            </Grid>
            <GavetaLista d={d} aberta={aberta} extras={extras} />
          </Box>
        )
      })}
    </Flex>
  )
}

// Conteúdo da linha aberta, com a MESMA animação da faixa da grade (pedido do Thiago, 18/11/2026):
// grid-template-rows 0fr ↔ 1fr + opacidade, 0,45s, suave. Depois de aberta uma vez, o conteúdo
// continua montado para não sumir no meio da animação de fechar.
function GavetaLista({ d, aberta, extras }) {
  const [jaAbriu, setJaAbriu] = useState(aberta)
  if (aberta && !jaAbriu) setJaAbriu(true)
  return (
    <Box
      display="grid"
      gridTemplateRows={aberta ? '1fr' : '0fr'}
      opacity={aberta ? 1 : 0}
      transition="grid-template-rows 0.45s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease-in-out"
      _motionReduce={{ transition: 'none' }}
      aria-hidden={!aberta}
      inert={!aberta ? true : undefined}
    >
      <Box minH="0" overflow="hidden">
        {jaAbriu && (
          // Recuo de 64px = alinha com a coluna do nome (16px de margem + 32px do número + 16px de espaço)
          <Box id={'dimensao-' + d.n} bg="bg.subtle" borderTopWidth="1px" borderColor="border.subtle" pl={{ base: '4', md: '16' }} pr="4" pt="4" pb="5">
            <DimensaoAberta
              d={d}
              detalhe={extras.detalhes?.[d.n]}
              execucoes={extras.execucoes?.[d.n] ?? []}
              acoes={extras.acoes?.[d.n] ?? 0}
              onVerAcoes={extras.onVerAcoes}
            />
          </Box>
        )}
      </Box>
    </Box>
  )
}

// ── B · Grade: um cartão por dimensão (5 × 2) ───────────────────────────────
// Como o bloco ABRE — 3 variantes em teste (pedido do Thiago, 18/11/2026), alternadas no comparador:
//   pagina = página da dimensão dentro do Prontuário (trilha + anterior/próxima) — controlada pelo App
//   grade  = o bloco abre numa faixa da largura toda, logo abaixo da fileira clicada
function Bloco({ d, selecionado, apagado, onClick }) {
  const borda = selecionado ? 'accent.500' : destacar(d) ? DESTAQUE.border : 'border'
  return (
    <Flex
      as="button"
      type="button"
      onClick={onClick}
      aria-expanded={selecionado}
      direction="column"
      gap="2"
      p="4"
      textAlign="left"
      borderWidth="1px"
      borderColor={borda}
      boxShadow={selecionado ? '0 0 0 1px var(--chakra-colors-accent-500)' : undefined}
      bg={destacar(d) ? DESTAQUE.bg : 'bg.panel'}
      borderRadius="l2"
      // Pedido do Thiago (18/11/2026): com um bloco aberto, os OUTROS ficam apagados (opacidade),
      // para o aberto se destacar mesmo quando é a causa raiz (fundo vermelho). Passar o mouse reacende.
      opacity={apagado ? 0.35 : 1}
      transition="opacity 0.2s ease, border-color 0.2s ease"
      _motionReduce={{ transition: 'none' }}
      _hover={{ opacity: 1, borderColor: selecionado ? 'accent.500' : destacar(d) ? DESTAQUE.border : 'border.emphasized' }}
    >
      {/* Decisão do Thiago (18/11/2026): só a CAUSA RAIZ fica no topo, ao lado do número, em etiqueta
          cheia (sem o fundo vermelho no bloco). As outras etiquetas voltaram para baixo da barra.
          A linha tem altura mínima da etiqueta para os títulos alinharem entre os blocos. */}
      {/* Causa raiz no canto superior direito do bloco (pedido do Thiago, 18/11/2026). */}
      <Flex align="center" justify="space-between" gap="2" minH="20px">
        <Text textStyle="numeric" color="fg.muted">
          {d.n}
        </Text>
        {d.causaRaiz && <Tag tone="severe" variant="solid" bg="red.700" label="Causa raiz" size="sm" />}
      </Flex>
      <Text textStyle="cardTitle" color="fg.heading" lineClamp={2} minH="38px">
        {d.nome}
      </Text>
      <Flex align="baseline" gap="1.5">
        <Nota d={d} />
        {d.nota != null && (
          <Text textStyle="caption" color="fg.muted">
            de 100
          </Text>
        )}
      </Flex>
      <Barra d={d} />
      <Box minH="20px">
        {d.situacao ? (
          <Text textStyle="caption" color="fg.muted">
            {d.situacao}
          </Text>
        ) : (
          <Etiquetas d={d} semCausaRaiz />
        )}
      </Box>
    </Flex>
  )
}

// Cabeçalho da dimensão aberta FORA da lista (painel e página): número, nome, etiquetas e nota.
// Na lista isso já está na própria linha; aqui precisa ser repetido.
export function CabecalhoDimensaoAberta({ d, extras, titulo = 'sectionTitle', acoes }) {
  return (
    <Flex align="flex-start" justify="space-between" gap="4" flexWrap="wrap">
      <Box minW={0}>
        <Text textStyle="numeric" color="fg.muted" mb="1">
          Dimensão {d.n}
        </Text>
        <Text as="h2" textStyle={titulo} color="fg.heading">
          {d.nome}
        </Text>
        {(d.situacao || d.causaRaiz || d.critica || d.atencao || d.saudavel || d.travaAuditoria || d.nuncaExecutada || d.emAndamento || d.faltamPremissas) && (
          <Box mt="2">
            {d.situacao ? (
              <Text textStyle="caption" color="fg.muted">
                {d.situacao}
              </Text>
            ) : (
              <Etiquetas d={d} />
            )}
          </Box>
        )}
      </Box>
      <Flex align="center" gap="3">
        <NotaLista d={d} variante="barraLegenda" historico={extras.execucoes?.[d.n]} />
        {acoes}
      </Flex>
    </Flex>
  )
}

function ConteudoAberto({ d, extras }) {
  return (
    <DimensaoAberta
      d={d}
      detalhe={extras.detalhes?.[d.n]}
      execucoes={extras.execucoes?.[d.n] ?? []}
      acoes={extras.acoes?.[d.n] ?? 0}
      onVerAcoes={extras.onVerAcoes}
    />
  )
}

// Quantas colunas a grade tem agora (muda com a largura da tela).
const COLUNAS_GRADE = { base: 1, sm: 2, lg: 3, xl: 5 }

// Uma "vaga" de faixa depois de CADA fileira; só a da fileira clicada fica aberta.
// Animação (pedido do Thiago, 18/11/2026): a vaga cresce/encolhe com grid-template-rows 0fr ↔ 1fr
// (altura automática, 220ms). Ao trocar de fileira, a antiga fecha enquanto a nova abre. Ao trocar de
// bloco na MESMA fileira, a faixa fica aberta e só o conteúdo troca, com um fade.
function FaixaNaGrade({ d, extras, onFechar }) {
  // Guarda a última dimensão mostrada para o conteúdo não sumir no meio da animação de fechar.
  const [ultima, setUltima] = useState(d)
  if (d && d !== ultima) setUltima(d)
  const mostrada = d ?? ultima
  const aberta = !!d
  return (
    <Box
      gridColumn="1 / -1"
      display="grid"
      gridTemplateRows={aberta ? '1fr' : '0fr'}
      opacity={aberta ? 1 : 0}
      // Abrir e fechar no MESMO tempo (0,45s), suave — pedidos do Thiago (18/11/2026).
      transition="grid-template-rows 0.45s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease-in-out"
      _motionReduce={{ transition: 'none' }}
      aria-hidden={!aberta}
      inert={!aberta ? true : undefined}
    >
      <Box minH="0" overflow="hidden">
        {mostrada && (
          // mb="3" = o espaço entre fileiras (a grade não tem gap vertical; ver Grade)
          <Box mb="3" bg="bg.subtle" borderWidth="1px" borderColor="border" borderRadius="l2" px={{ base: '4', md: '6' }} py="5" position="relative">
            <IconButton variant="ghost" size="sm" aria-label="Fechar" position="absolute" top="3" right="3" onClick={onFechar}>
              <Icon name="x" size={16} />
            </IconButton>
            <Box key={mostrada.n} animation="fade-in 0.2s ease-out" _motionReduce={{ animation: 'none' }}>
              <Text textStyle="label" color="fg.muted" mb="3" pr="10">
                {mostrada.n} · {mostrada.nome}
              </Text>
              <ConteudoAberto d={mostrada} extras={extras} />
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  )
}

function Grade({ dims, extras, abertura, onAbrirPagina }) {
  const [aberta, setAberta] = useState(null)
  const colunas = useBreakpointValue(COLUNAS_GRADE) ?? 1
  const alternar = (n) => setAberta((atual) => (atual === n ? null : n))
  const clicar = (n) => (abertura === 'pagina' ? onAbrirPagina?.(n) : alternar(n))
  const dAberta = dims.find((d) => d.n === aberta) ?? null
  const idx = dims.findIndex((d) => d.n === aberta)
  const fileiraAberta = idx < 0 ? -1 : Math.floor(idx / colunas)
  const naGrade = abertura === 'grade'

  return (
    <>
      {/* Na variante "grade", sem gap vertical: cada bloco tem mb="3" e a vaga fechada fica com 0px
          (com gap, cada vaga fechada somaria 12px entre as fileiras). */}
      <Grid
        templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)', xl: 'repeat(5, 1fr)' }}
        columnGap="3"
        rowGap={naGrade ? '0' : '3'}
        mb={naGrade ? '-3' : '0'}
      >
        {dims.map((d, i) => {
          const fimDaFileira = (i + 1) % colunas === 0 || i === dims.length - 1
          const fileira = Math.floor(i / colunas)
          return (
            <Fragment key={d.n}>
              <Box mb={naGrade ? '3' : '0'} display="flex">
                <Box flex="1" display="flex" flexDirection="column" css={{ '& > button': { flex: 1 } }}>
                  <Bloco
                    d={d}
                    selecionado={abertura !== 'pagina' && aberta === d.n}
                    apagado={naGrade && aberta != null && aberta !== d.n}
                    onClick={() => clicar(d.n)}
                  />
                </Box>
              </Box>
              {naGrade && fimDaFileira && (
                <FaixaNaGrade d={fileira === fileiraAberta ? dAberta : null} extras={extras} onFechar={() => setAberta(null)} />
              )}
            </Fragment>
          )
        })}
      </Grid>
    </>
  )
}

// Variante "pagina": a dimensão ocupa o lugar do Prontuário (o App troca o conteúdo).
// Trilha para voltar + setas para a dimensão anterior e a próxima (dá a volta: 10 → 1).
export function PaginaDimensao({ dimensoes, n, detalhes, execucoes, acoes, onVerAcoes, onIr, onVoltar }) {
  const i = dimensoes.findIndex((x) => x.n === n)
  const d = dimensoes[i]
  const ant = dimensoes[(i - 1 + dimensoes.length) % dimensoes.length]
  const prox = dimensoes[(i + 1) % dimensoes.length]
  const extras = { detalhes, execucoes, acoes, onVerAcoes }
  const Seta = ({ alvo, dir }) => (
    <Flex
      as="button"
      type="button"
      onClick={() => onIr(alvo.n)}
      align="center"
      gap="1.5"
      px="2.5"
      h="32px"
      borderWidth="1px"
      borderColor="border"
      borderRadius="l2"
      bg="bg.panel"
      textStyle="caption"
      fontWeight="600"
      color="fg.heading"
      _hover={{ borderColor: 'border.emphasized' }}
      title={`${alvo.n} · ${alvo.nome}`}
    >
      {dir === 'ant' && <Icon name="chevron-right" size={14} transform="rotate(180deg)" />}
      {dir === 'ant' ? `Anterior · ${alvo.n}` : `Próxima · ${alvo.n}`}
      {dir === 'prox' && <Icon name="chevron-right" size={14} />}
    </Flex>
  )
  return (
    <Box layerStyle="panel" overflow="hidden">
      <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" px={{ base: '4', md: '6' }} py="3" borderBottomWidth="1px" borderColor="border.subtle">
        <Flex as="nav" aria-label="Trilha" align="center" gap="1.5" textStyle="caption">
          <Box as="button" type="button" onClick={onVoltar} color="fg.link" fontWeight="600" _hover={{ textDecoration: 'underline' }}>
            Dimensões
          </Box>
          <Icon name="chevron-right" size={12} color="fg.subtle" />
          <Text as="span" color="fg.muted">
            {d.n} · {d.nome}
          </Text>
        </Flex>
        <Flex gap="2">
          <Seta alvo={ant} dir="ant" />
          <Seta alvo={prox} dir="prox" />
        </Flex>
      </Flex>
      <Box px={{ base: '4', md: '6' }} py="5" borderBottomWidth="1px" borderColor="border.subtle">
        <CabecalhoDimensaoAberta d={d} extras={extras} titulo="pageTitle" />
      </Box>
      <Box px={{ base: '4', md: '6' }} py="5" bg="bg.subtle">
        <ConteudoAberto d={d} extras={extras} />
      </Box>
    </Box>
  )
}

// Lembra a última visualização (Blocos/Lista) escolhida — pedido do Thiago (18/11/2026):
// sair do Prontuário e voltar mantém a escolha. Guardada no navegador (localStorage), por usuário/máquina.
const CHAVE_VISUALIZACAO = 'gm.prontuario.dimensoes.visualizacao'
const lerVisualizacao = () => {
  try {
    const v = localStorage.getItem(CHAVE_VISUALIZACAO)
    return VISUALIZACOES.some((o) => o.id === v) ? v : 'blocos'
  } catch {
    return 'blocos'
  }
}

// Sempre na ordem numérica, de 1 a 10 (decisão do Thiago, 16/11/2026).
export function Dimensoes({ dimensoes, detalhes, execucoes, acoes, onVerAcoes, notaVariante = 'numero', aberturaBlocos = 'grade', onAbrirPagina }) {
  const [visualizacao, setVisualizacaoEstado] = useState(lerVisualizacao)
  const setVisualizacao = (v) => {
    setVisualizacaoEstado(v)
    try {
      localStorage.setItem(CHAVE_VISUALIZACAO, v)
    } catch {
      // navegador sem armazenamento: só não lembra
    }
  }
  const dims = dimensoes
  return (
    <Box layerStyle="panel" p={{ base: '4', md: '6' }}>
      <Cabecalho dims={dimensoes} visualizacao={visualizacao} onVisualizacao={setVisualizacao} />
      {visualizacao === 'lista' ? <Lista dims={dims} extras={{ detalhes, execucoes, acoes, onVerAcoes, notaVariante }} /> : <Grade dims={dims} extras={{ detalhes, execucoes, acoes, onVerAcoes }} abertura={aberturaBlocos} onAbrirPagina={onAbrirPagina} />}
    </Box>
  )
}
