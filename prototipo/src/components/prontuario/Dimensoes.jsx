import { useState } from 'react'
import { Box, Flex, Grid, Text } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag, toneTokens } from '../Tag.jsx'
import { DimensaoAberta } from './DimensaoAberta.jsx'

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
export function montarDimensoes({ dimensoesDoCiclo = [], ultimaExecucao = {}, refCiclo }) {
  return NOMES_DIMENSOES.map((nome, i) => {
    const n = i + 1
    const d = dimensoesDoCiclo.find((x) => Number(x.dimension) === n)
    const run = ultimaExecucao[n]
    const notaCiclo = arred(d?.score)
    const notaAnterior = notaCiclo == null && run?.reference_month !== refCiclo ? arred(run?.resultado?.score) : null
    let situacao = null
    if (notaCiclo == null) {
      if (!run) situacao = 'Nunca executada'
      else if (run.reference_month !== refCiclo) situacao = `Não rodou neste ciclo · última em ${mesCurto(run.reference_month)}`
      else situacao = 'Sem nota neste ciclo'
    }
    return {
      n,
      nome,
      nota: notaCiclo ?? notaAnterior,
      notaDoCiclo: notaCiclo != null,
      critica: d?.severity === 'critical',
      atencao: d?.severity === 'warning',
      causaRaiz: !!d?.is_root_cause,
      travaAuditoria: !!d?.blocks_audit,
      situacao,
    }
  })
}

// ── peças ───────────────────────────────────────────────────────────────────
// Tons: Crítica = danger · Atenção = warning · Trava auditoria = danger (iguais ao homolog;
// "Trava auditoria" vermelha confirmada pelo Thiago em 16/11/2026).
// Causa raiz = SEVERE (vermelho-escuro) — decisão do Thiago (16/11/2026); no homolog ela é warning.
// "OK" existe no homolog, mas fica de fora para não poluir (decisão do Thiago, 16/11/2026).
function Etiquetas({ d }) {
  if (!d.causaRaiz && !d.critica && !d.atencao && !d.travaAuditoria) return null
  return (
    <Flex gap="1.5" flexWrap="wrap">
      {d.causaRaiz && <Tag tone="severe" label="Causa raiz" size="sm" peso="600" />}
      {d.critica && <Tag tone="danger" label="Crítica" dot size="sm" peso="600" />}
      {d.atencao && <Tag tone="warning" label="Atenção" dot size="sm" peso="600" />}
      {d.travaAuditoria && <Tag tone="danger" label="Trava auditoria" size="sm" peso="600" />}
    </Flex>
  )
}

function Nota({ d, tamanho = 'metric' }) {
  const apagada = !d.notaDoCiclo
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
  const comNota = dims.filter((d) => d.notaDoCiclo).length
  return (
    <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" mb="4">
      <Box>
        <Text as="h2" textStyle="sectionTitle" color="fg.heading">
          Dimensões
        </Text>
        <Text textStyle="caption" color="fg.muted">
          {comNota} de 10 com nota neste ciclo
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
        {variante === 'barraLegenda' && (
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
        const fundo = d.causaRaiz ? DESTAQUE.bg : 'bg.panel'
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
              _hover={{ bg: d.causaRaiz ? DESTAQUE.bg : 'bg.subtle' }}
            >
              <Text textStyle="numeric" color="fg.muted">
                {d.n}
              </Text>
              <Box minW={0}>
                <Text textStyle="itemName" color="fg.heading" truncate>
                  {d.nome}
                </Text>
                {d.situacao && (
                  <Text textStyle="caption" color="fg.muted">
                    {d.situacao}
                  </Text>
                )}
              </Box>
              {/* A célula das etiquetas existe SEMPRE (mesmo vazia): senão a nota e o chevron
                  escorregam uma coluna para a esquerda nas linhas sem etiqueta. */}
              <Flex justify="flex-end">
                <Etiquetas d={d} />
              </Flex>
              {/* Nota na lista: barra + número + /100 (decisão do Thiago, 18/11/2026) */}
              <Box textAlign="end">
                <NotaLista d={d} variante={extras.notaVariante} historico={extras.execucoes?.[d.n]} />
              </Box>
              <Icon name="chevron-down" size={16} color="fg.subtle" transform={aberta ? 'rotate(180deg)' : undefined} transition="transform 0.15s" />
            </Grid>
            {aberta && (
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
        )
      })}
    </Flex>
  )
}

// ── B · Grade: um cartão por dimensão (5 × 2) ───────────────────────────────
function Grade({ dims }) {
  return (
    <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)', xl: 'repeat(5, 1fr)' }} gap="3">
      {dims.map((d) => (
        <Flex
          key={d.n}
          as="button"
          type="button"
          direction="column"
          gap="2"
          p="4"
          textAlign="left"
          borderWidth="1px"
          borderColor={d.causaRaiz ? DESTAQUE.border : 'border'}
          bg={d.causaRaiz ? DESTAQUE.bg : 'bg.panel'}
          borderRadius="l2"
          _hover={{ borderColor: d.causaRaiz ? DESTAQUE.border : 'border.emphasized' }}
        >
          <Text textStyle="numeric" color="fg.muted">
            {d.n}
          </Text>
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
              <Etiquetas d={d} />
            )}
          </Box>
        </Flex>
      ))}
    </Grid>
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
export function Dimensoes({ dimensoes, detalhes, execucoes, acoes, onVerAcoes, notaVariante = 'numero' }) {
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
      {visualizacao === 'lista' ? <Lista dims={dims} extras={{ detalhes, execucoes, acoes, onVerAcoes, notaVariante }} /> : <Grade dims={dims} />}
    </Box>
  )
}
