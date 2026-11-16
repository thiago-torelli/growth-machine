import { useState } from 'react'
import { Box, Flex, Grid, Text } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag, toneTokens } from '../Tag.jsx'

// Prontuário · 2ª camada "O que fazer": as 10 dimensões sempre à vista.
// Pedido do Thiago (16/11/2026): nota sempre presente + etiquetas quando a dimensão está crítica
// ou é a pior do ciclo (no homolog, "Causa raiz" = `is_root_cause`).
// Regras do homolog: nomes fixos das 10 dimensões (vT), nota arredondada 0–100 (qL),
// cor da barra pela régua ≥80/≥60/≥40.
// Proposta nova: quando a dimensão não rodou no ciclo, mostra a ÚLTIMA nota conhecida (de outro mês),
// apagada e com o mês — no homolog essas linhas ficam vazias.
// Decisões do Thiago (16/11/2026): visualização em BLOCOS por padrão, com opção de LISTA no canto
// superior do bloco; na lista, só o número da nota (sem barra); destaque da causa raiz mais claro.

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
      {d.causaRaiz && <Tag tone="severe" label="Causa raiz" size="sm" />}
      {d.critica && <Tag tone="danger" label="Crítica" dot size="sm" />}
      {d.atencao && <Tag tone="warning" label="Atenção" dot size="sm" />}
      {d.travaAuditoria && <Tag tone="danger" label="Trava auditoria" size="sm" />}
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

// ── A · Lista: uma linha por dimensão ───────────────────────────────────────
function Lista({ dims }) {
  return (
    <Flex direction="column" borderWidth="1px" borderColor="border" borderRadius="l2" overflow="hidden">
      {dims.map((d, i) => (
        <Grid
          key={d.n}
          as="button"
          type="button"
          templateColumns="32px minmax(0, 1fr) auto 40px 20px"
          alignItems="center"
          gap="4"
          px="4"
          py="3"
          textAlign="left"
          bg={d.causaRaiz ? DESTAQUE.bg : 'bg.panel'}
          borderTopWidth={i === 0 ? '0' : '1px'}
          borderColor="border.subtle"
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
          {/* Na lista, só o número da nota (sem barra) — pedido do Thiago */}
          <Box textAlign="end">
            <Nota d={d} tamanho="sectionTitle" />
          </Box>
          <Icon name="chevron-right" size={16} color="fg.subtle" />
        </Grid>
      ))}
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

// Sempre na ordem numérica, de 1 a 10 (decisão do Thiago, 16/11/2026).
export function Dimensoes({ dimensoes }) {
  const [visualizacao, setVisualizacao] = useState('blocos')
  const dims = dimensoes
  return (
    <Box layerStyle="panel" p={{ base: '4', md: '6' }}>
      <Cabecalho dims={dimensoes} visualizacao={visualizacao} onVisualizacao={setVisualizacao} />
      {visualizacao === 'lista' ? <Lista dims={dims} /> : <Grade dims={dims} />}
    </Box>
  )
}
