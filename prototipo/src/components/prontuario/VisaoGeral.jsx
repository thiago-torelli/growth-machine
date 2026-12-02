import { Box, Flex, Grid, Text } from '@chakra-ui/react'
import { Tag, toneTokens } from '../Tag.jsx'
import { Icon } from '../Icon.jsx'
import { lerPesoMorto } from './Poda.jsx'

// Prontuário · 1ª camada "Como está": as 3 notas + Real × esperado.
// Substitui, no redesenho, o bloco de resumo (kL) e o painel "Real × esperado" (fL + LL) do homolog.
// Mesmos dados e regras do homolog:
// - Índice MPI = analysis.index_final (2 casas, vírgula), tom pelo status da análise.
// - Saúde técnica = health_score 0–100, régua ≥80/≥60/≥40; parcial = sem cor + "parcial".
// - Peso morto = analysis.peso_morto (páginas fracas ÷ avaliadas na Poda). Sem cor, some quando a poda nunca
//   rodou, e o clique abre a Poda e desce até ela. Fica por ÚLTIMO (Thiago, 23/11/2026; no homolog vem antes
//   da Maturação).
// - Maturação = maturity_final em %.
// - Real × esperado = metrics.{positioning,traffic,leads}.{real,expected} + index_* (fração do esperado).
//   Posicionamento vem em fração (0,42 → 42,0%); tráfego e leads em número inteiro.
// O seletor de ciclo do homolog NÃO entra aqui: o ciclo é escolhido no cabeçalho.
// Layout escolhido pelo Thiago (16/11/2026): A (duas faixas) com as notas em blocos. B e C foram removidas.

const STATUS = {
  great: { label: 'Ótimo', tone: 'great' },
  good: { label: 'Bom', tone: 'good' },
  regular: { label: 'Regular', tone: 'regular' },
  bad: { label: 'Ruim', tone: 'bad' },
  unrated: { label: 'Sem análise', tone: 'unrated' },
  no_study: { label: 'Sem estudo válido', tone: 'noStudy' },
  error: { label: 'Erro', tone: 'danger' },
  no_metric: { label: 'Análise bloqueada', tone: 'warning' },
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const faixa = (pct) => (pct >= 80 ? 'great' : pct >= 60 ? 'good' : pct >= 40 ? 'regular' : 'bad')
const num = (v) => (v == null || v === '' || Number.isNaN(Number(v)) ? null : Number(v))

function fmt(valor, formato) {
  const n = num(valor)
  if (n == null) return '—'
  if (formato === 'fracao') return `${(n * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
  return n.toLocaleString('pt-BR')
}

// Traduz a análise para o que a tela mostra (um lugar só para as regras).
export function lerVisaoGeral(a) {
  const st = STATUS[a.status]
  const index = num(a.index_final)
  const saude = num(a.health_score)
  const maturacao = num(a.maturity_final)
  const peso = lerPesoMorto(a.peso_morto)
  const resultado = (titulo, m, indice, formato) => {
    const pct = num(indice) == null ? null : Math.round(num(indice) * 100)
    return { titulo, real: fmt(m?.real, formato), esperado: fmt(m?.expected, formato), pct, tone: pct == null ? null : faixa(pct) }
  }
  const resultados = [
    resultado('Posicionamento', a.metrics?.positioning, a.index_positioning, 'fracao'),
    resultado('Tráfego orgânico', a.metrics?.traffic, a.index_traffic),
    resultado('Leads', a.metrics?.leads, a.index_leads),
  ]
  const [ano, mes] = (a.reference_month ?? '').split('-')
  const exec = a.executado_em ? a.executado_em.slice(0, 10).split('-').reverse().join('/') : null
  return {
    ciclo: ano ? `${MESES[Number(mes) - 1]}/${ano}` : '—',
    executada: exec,
    notas: [
      {
        chave: 'index',
        rotulo: 'Índice MPI',
        valor: index == null ? '—' : index.toFixed(2).replace('.', ','),
        cor: index != null && st ? toneTokens(st.tone).fg : 'fg.heading',
        etiqueta: index != null && st ? st : null,
        apoio: index == null ? 'Ainda sem índice neste ciclo' : null,
      },
      {
        chave: 'saude',
        rotulo: 'Saúde técnica',
        valor: saude == null ? '—' : String(saude),
        cor: saude != null && !a.health_score_partial ? toneTokens(faixa(saude)).fg : 'fg.heading',
        sufixo: saude != null ? 'de 100' : null,
        apoio: a.health_score_partial ? 'Parcial — nem todas as dimensões rodaram' : saude == null ? 'Ainda sem nota neste ciclo' : null,
        parcial: !!a.health_score_partial,
      },
      {
        chave: 'maturacao',
        rotulo: 'Maturação',
        valor: maturacao == null ? '—' : `${Math.round(maturacao)}%`,
        cor: 'fg.heading',
        apoio: maturacao == null ? 'Ainda sem maturação neste ciclo' : null,
      },
      peso && {
        chave: 'peso',
        rotulo: 'Peso morto',
        valor: peso.valor,
        semNumero: peso.semNumero,
        cor: 'fg.heading',
        apoio: peso.fracas != null ? `${Number(peso.fracas).toLocaleString('pt-BR')} de ${Number(peso.avaliadas).toLocaleString('pt-BR')} páginas fracas` : null,
        ajuda: peso.ajuda,
        irParaPoda: true,
      },
    ].filter(Boolean),
    resultados,
    semResultados: resultados.every((r) => r.real === '—' && r.esperado === '—'),
  }
}

// ── peças ───────────────────────────────────────────────────────────────────
function Titulo({ v }) {
  return (
    <Flex align="baseline" justify="space-between" gap="3" flexWrap="wrap" mb="4">
      <Text as="h2" textStyle="sectionTitle" color="fg.heading">
        Visão geral
      </Text>
      <Text textStyle="caption" color="fg.muted">
        Análise de {v.ciclo}
        {v.executada && ` · executada em ${v.executada}`}
      </Text>
    </Flex>
  )
}

function Nota({ n, grande = true }) {
  return (
    <Box>
      {/* "Ver na Poda" no canto superior direito, na linha do rótulo (Thiago, 25/11/2026): antes ficava
          embaixo e deixava os 4 blocos mais altos que o necessário */}
      <Flex align="baseline" justify="space-between" gap="2" mb="1">
        <Text textStyle="caption" color="fg.muted">
          {n.rotulo}
        </Text>
        {n.irParaPoda && (
          <Flex align="center" gap="0.5" textStyle="caption" color="fg.link" flexShrink={0}>
            <Text as="span" fontWeight="600">
              Ver na Poda
            </Text>
            <Icon name="arrow-right" size={12} transform="rotate(90deg)" />
          </Flex>
        )}
      </Flex>
      <Flex align="baseline" gap="2" flexWrap="wrap">
        <Text textStyle={grande && !n.semNumero ? 'hero' : 'metric'} color={n.cor}>
          {n.valor}
        </Text>
        {n.sufixo && (
          <Text textStyle="caption" color="fg.muted">
            {n.sufixo}
          </Text>
        )}
        {n.etiqueta && <Tag tone={n.etiqueta.tone} label={n.etiqueta.label} size="sm" />}
      </Flex>
      {n.apoio && (
        <Text textStyle="caption" color="fg.muted" mt="1">
          {n.apoio}
        </Text>
      )}
    </Box>
  )
}

function Barra({ r }) {
  return (
    <Box h="6px" bg="bg.muted" borderRadius="full" overflow="hidden">
      {r.pct != null && <Box h="100%" w={`${Math.min(100, r.pct)}%`} bg={toneTokens(r.tone).solid} borderRadius="full" />}
    </Box>
  )
}

function PctDoEsperado({ r }) {
  if (r.pct == null) return null
  return (
    <Text textStyle="caption" fontWeight="600" fontVariantNumeric="tabular-nums" color={toneTokens(r.tone).fg}>
      {r.pct}% do esperado
    </Text>
  )
}

function SemResultados() {
  return (
    <Flex align="center" justify="center" minH="96px" borderWidth="1px" borderStyle="dashed" borderColor="border" borderRadius="l2" px="4">
      <Text textStyle="bodySm" color="fg.muted" textAlign="center">
        Este ciclo ainda não tem real × esperado de posicionamento, tráfego e leads.
      </Text>
    </Flex>
  )
}

function Resultado({ r }) {
  // Pedido do Thiago: mais respiro vertical (rótulo→número 4→8px; número→barra 8→12px).
  return (
    <Box>
      <Flex align="baseline" justify="space-between" gap="2" mb="2">
        <Text textStyle="caption" color="fg.muted">
          {r.titulo}
        </Text>
        <PctDoEsperado r={r} />
      </Flex>
      <Flex align="baseline" gap="1.5" mb="3">
        <Text textStyle="metric" color="fg.heading">
          {r.real}
        </Text>
        <Text textStyle="caption" color="fg.muted">
          de {r.esperado} esperado
        </Text>
      </Flex>
      <Barra r={r} />
    </Box>
  )
}

// ── Layout: duas faixas (notas em cima, resultados embaixo) ─────────────────
// ESCOLHIDA pelo Thiago (16/11/2026), com as notas em blocos (como na C) e números grandes (`hero`).
function Layout({ v, onIrParaPoda }) {
  return (
    <Box layerStyle="panel" p={{ base: '4', md: '6' }}>
      <Titulo v={v} />
      <Grid templateColumns={{ base: '1fr', md: `repeat(${v.notas.length}, 1fr)` }} gap="3">
        {v.notas.map((n) =>
          n.irParaPoda ? (
            // O bloco inteiro leva à Poda (no homolog, abre o bloco Poda)
            <Box
              key={n.chave}
              as="button"
              type="button"
              textAlign="left"
              layerStyle="inset"
              p="5"
              title={n.ajuda}
              aria-label={`Peso morto: ${n.valor}. Ir para a Poda.`}
              onClick={onIrParaPoda}
              _hover={{ borderColor: 'border.emphasized' }}
            >
              <Nota n={n} />
            </Box>
          ) : (
            <Box key={n.chave} layerStyle="inset" p="5">
              <Nota n={n} />
            </Box>
          ),
        )}
      </Grid>
      <Box h="1px" bg="border.subtle" my="6" />
      {/* TESTE pedido pelo Thiago: título no mesmo estilo de H2 do "Visão geral" (`sectionTitle`, 16px negrito).
          Versão anterior (para voltar): <Text as="h3" textStyle="label" fontWeight="700" color="fg.support" mb="3"> */}
      {/* Ajuste do Thiago: tamanho de H2, mas com peso regular (700 → 400). */}
      <Text as="h2" textStyle="sectionTitle" fontWeight="400" color="fg.heading" mb="4">
        Resultado do ciclo · real × esperado
      </Text>
      {v.semResultados ? (
        <SemResultados />
      ) : (
        <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={{ base: '5', md: '8' }}>
          {v.resultados.map((r) => (
            <Resultado key={r.titulo} r={r} />
          ))}
        </Grid>
      )}
    </Box>
  )
}

export function VisaoGeral({ analysis, onIrParaPoda }) {
  const v = lerVisaoGeral(analysis)
  return <Layout v={v} onIrParaPoda={onIrParaPoda} />
}
