import { Box, Flex, Text, chakra } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { HOJE, TIPOS } from '../../data/painel-tarefas.js'
import { Barras, Dica, Legenda } from './Graficos.jsx'
import { fimDe, mesAnterior, nomeDoMes, statusDe } from './painel.js'

// "O que terminou" — 3 opções para o Thiago comparar (16/12/2026), no botão flutuante "O que terminou":
//   A · Resumo:     quantas, comparado com o mês anterior, e de que tipo. Sem datas.
//   B · Calendário: o mês em quadradinhos; quanto mais escuro, mais tarefas concluídas no dia.
//   C · Ritmo:      a linha do mês subindo a cada conclusão, contra a do mês anterior.
// Escolhida uma, apagar as outras duas.

const HOJE_DIA = Number(HOJE.slice(8, 10))
const MES_ATUAL = HOJE.slice(0, 7)
const diasNoMes = (chave) => {
  const [a, m] = chave.split('-').map(Number)
  return new Date(a, m, 0).getDate()
}
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`

// Contas em comum. `tarefas`: todas as terminadas de quem está na tela, de qualquer mês
function contas(tarefas, painel) {
  const itens = tarefas.map((t) => {
    const s = painel.de(t)
    const em = fimDe(s)
    return { t, status: statusDe(s), mes: em.slice(0, 7), dia: Number(em.slice(8, 10)) }
  })
  return {
    itens,
    doMes: (chave, status, ateDia = 31) => itens.filter((i) => i.mes === chave && i.status === status && i.dia <= ateDia).length,
    noDia: (chave, dia, status) => itens.filter((i) => i.mes === chave && i.dia === dia && i.status === status).length,
    temMes: (chave) => itens.some((i) => i.mes === chave),
  }
}

// ── A · Resumo ───────────────────────────────────────────────────────────────
function Comparacao({ c, periodo }) {
  if (periodo.meses.length > 1) return null
  const [mes] = periodo.meses
  const antes = mesAnterior(mes)
  if (!c.temMes(antes)) return null
  // Mês em andamento: compara com o mês anterior ATÉ O MESMO DIA, senão ele sempre pareceria pior
  const parcial = mes === MES_ATUAL
  const diferenca = c.doMes(mes, 'concluida') - c.doMes(antes, 'concluida', parcial ? HOJE_DIA : 31)
  const referencia = parcial ? `que em ${nomeDoMes(antes)}, até o dia ${HOJE_DIA}` : `que em ${nomeDoMes(antes)}`
  return (
    <Flex align="center" gap="1.5" color={diferenca > 0 ? 'intent.success.fg' : 'fg.muted'}>
      <Icon name={diferenca > 0 ? 'trend-up' : diferenca < 0 ? 'trend-down' : 'trend-flat'} size={14} />
      <Text textStyle="bodySm">
        {diferenca === 0 ? `O mesmo ${referencia}` : `${Math.abs(diferenca)} a ${diferenca > 0 ? 'mais' : 'menos'} ${referencia}`}
      </Text>
    </Flex>
  )
}

function Resumo({ c, periodo, series, porCliente }) {
  const doPeriodo = c.itens.filter((i) => periodo.meses.includes(i.mes))
  const concluidas = doPeriodo.filter((i) => i.status === 'concluida').length
  // O dev só tem um tipo de tarefa (executar): para ele, a divisão é por cliente
  const grupos = new Map()
  for (const { t, status } of doPeriodo) {
    const id = porCliente ? t.cliente.id : t.tipo
    if (!grupos.has(id)) grupos.set(id, { id, rotulo: porCliente ? t.cliente.nome : TIPOS[t.tipo].rotulo, valores: {} })
    const v = grupos.get(id).valores
    v[status] = (v[status] ?? 0) + 1
  }
  const soma = (d) => series.reduce((s, k) => s + (d.valores[k] ?? 0), 0)
  return (
    <Flex direction="column" gap="3" flex="1">
      <Flex align="baseline" gap="3" flexWrap="wrap">
        <Flex align="baseline" gap="2">
          <Text textStyle="hero" color="fg.heading">
            {concluidas}
          </Text>
          <Text textStyle="bodySm" color="fg">
            {concluidas === 1 ? 'concluída' : 'concluídas'}
          </Text>
        </Flex>
        <Comparacao c={c} periodo={periodo} />
      </Flex>
      <Barras dados={[...grupos.values()].sort((a, b) => soma(b) - soma(a))} series={series} larguraRotulo={porCliente ? '176px' : '112px'} vazio={`Nada terminado ${periodo.texto}.`} />
      {series.length > 1 && (
        <Box mt="auto">
          <Legenda series={series} />
        </Box>
      )}
    </Flex>
  )
}

// ── B · Calendário ───────────────────────────────────────────────────────────
const SEMANA = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom']
// Um verde só, do claro ao escuro. Texto escuro nos claros e branco nos escuros.
const TONS = [
  { bg: 'bg.subtle', color: 'fg.muted' },
  { bg: 'green.100', color: 'green.900' },
  { bg: 'green.300', color: 'green.900' },
  { bg: 'green.700', color: 'white' },
  { bg: 'green.900', color: 'white' },
]

function Mes({ chave, c, series, max, compacto }) {
  const [a, m] = chave.split('-').map(Number)
  const vazios = (new Date(a, m - 1, 1).getDay() + 6) % 7 // a semana começa na segunda
  const dias = Array.from({ length: diasNoMes(chave) }, (_, i) => i + 1)
  return (
    <Box flex="1" minW={compacto ? '104px' : 0}>
      {compacto && (
        <Text textStyle="label" color="fg.support" mb="1.5" textTransform="capitalize">
          {nomeDoMes(chave)}
        </Text>
      )}
      <Box display="grid" gridTemplateColumns="repeat(7, 1fr)" gap={compacto ? '2px' : '1'}>
        {!compacto &&
          SEMANA.map((d) => (
            <Text key={d} textStyle="micro" color="fg.muted" textAlign="center">
              {d}
            </Text>
          ))}
        {Array.from({ length: vazios }, (_, i) => (
          <Box key={`v${i}`} />
        ))}
        {dias.map((d) => {
          const n = c.noDia(chave, d, 'concluida')
          const futuro = chave === MES_ATUAL && d > HOJE_DIA
          const tom = TONS[n ? Math.max(1, Math.ceil((n / max) * 4)) : 0]
          const celula = (
            <Flex h={compacto ? '16px' : '28px'} align="center" justify="center" borderRadius="l1" bg={futuro ? 'transparent' : tom.bg} color={futuro ? 'fg.subtle' : tom.color} textStyle="micro" fontVariantNumeric="tabular-nums" outlineWidth={chave === MES_ATUAL && d === HOJE_DIA ? '1.5px' : '0'} outlineStyle="solid" outlineColor="accent.solid" {...(futuro ? {} : { tabIndex: 0 })}>
              {compacto ? '' : d}
            </Flex>
          )
          if (futuro) return <Box key={d}>{celula}</Box>
          return (
            <Dica key={d} titulo={`${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`} partes={series.map((k) => [k === 'concluida' ? 'Concluídas' : 'Descartadas', c.noDia(chave, d, k)])}>
              {celula}
            </Dica>
          )
        })}
      </Box>
    </Box>
  )
}

function Calendario({ c, periodo, series }) {
  const porDia = new Map()
  for (const i of c.itens) if (periodo.meses.includes(i.mes) && i.status === 'concluida') porDia.set(`${i.mes}-${i.dia}`, (porDia.get(`${i.mes}-${i.dia}`) ?? 0) + 1)
  const max = Math.max(1, ...porDia.values())
  const compacto = periodo.meses.length > 1
  return (
    <Flex direction="column" gap="3" flex="1">
      <Flex gap="4" flexWrap="wrap">
        {periodo.meses.map((chave) => (
          <Mes key={chave} chave={chave} c={c} series={series} max={max} compacto={compacto} />
        ))}
      </Flex>
      <Flex align="center" gap="1.5" mt="auto">
        <Text textStyle="caption" color="fg.muted">
          Nenhuma
        </Text>
        {TONS.map((t) => (
          <Box key={t.bg} w="14px" h="14px" borderRadius="l1" bg={t.bg} />
        ))}
        <Text textStyle="caption" color="fg.muted">
          {plural(max, 'concluída', 'concluídas')} no dia
        </Text>
      </Flex>
    </Flex>
  )
}

// ── C · Ritmo ────────────────────────────────────────────────────────────────
const ALTURA = 168
const Linha = chakra('polyline')
const topoRedondo = (max) => [4, 6, 8, 10, 20, 30, 40, 50, 60, 80, 100, 150, 200, 300, 400, 500].find((n) => n >= max) ?? Math.ceil(max / 100) * 100

function Ritmo({ c, periodo }) {
  const varios = periodo.meses.length > 1
  const antes = mesAnterior(periodo.meses[0])
  const meses = varios ? periodo.meses : [...(c.temMes(antes) ? [antes] : []), periodo.meses[0]]
  const CORES = ['border.emphasized', 'intent.neutral.solid', 'intent.success.solid'].slice(-meses.length)
  const linhas = meses.map((chave, i) => {
    const ultimo = chave === MES_ATUAL ? HOJE_DIA : diasNoMes(chave)
    let soma = 0
    const valores = Array.from({ length: ultimo }, (_, d) => (soma += c.noDia(chave, d + 1, 'concluida')))
    return { chave, nome: nomeDoMes(chave), cor: CORES[i], valores, atual: i === meses.length - 1 }
  })
  const topo = topoRedondo(Math.max(1, ...linhas.map((l) => l.valores.at(-1))))
  const x = (dia) => ((dia - 1) / 30) * 100
  const y = (v) => 100 - (v / topo) * 100
  return (
    <Flex direction="column" gap="3" flex="1">
      <Flex gap="2" pt="2">
        <Box position="relative" w="24px" h={`${ALTURA}px`} flexShrink={0} aria-hidden="true">
          {[topo, topo / 2, 0].map((v, i) => (
            <Text key={v} position="absolute" right="0" top={`calc(${i * 50}% - 8px)`} textStyle="micro" lineHeight="16px" color="fg.muted" fontVariantNumeric="tabular-nums">
              {v}
            </Text>
          ))}
        </Box>
        <Box flex="1" minW={0} pe="2">
          <Box position="relative" h={`${ALTURA}px`}>
            {[0, 50, 100].map((p) => (
              <Box key={p} position="absolute" left="0" right="0" top={`${p}%`} h="1px" bg={p === 100 ? 'border.emphasized' : 'border.subtle'} />
            ))}
            <chakra.svg viewBox="0 0 100 100" preserveAspectRatio="none" position="absolute" inset="0" w="100%" h="100%" overflow="visible" aria-hidden="true">
              {linhas.map((l) => (
                <Linha key={l.chave} points={l.valores.map((v, i) => `${x(i + 1)},${y(v)}`).join(' ')} fill="none" stroke={l.cor} strokeWidth="2px" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              ))}
            </chakra.svg>
            {linhas.map((l) => (
              <Box key={l.chave} position="absolute" left={`${x(l.valores.length)}%`} top={`${y(l.valores.at(-1))}%`} transform="translate(-50%, -50%)" w="10px" h="10px" borderRadius="full" bg={l.cor} borderWidth="2px" borderColor="bg.panel" boxSizing="content-box" />
            ))}
            {/* faixas invisíveis, uma por dia: a dica mostra todos os meses naquele dia */}
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <Dica key={d} titulo={`Até o dia ${d}`} partes={[...linhas].reverse().map((l) => [l.nome, l.valores[d - 1] ?? '—'])}>
                <Box position="absolute" top="0" bottom="0" left={`calc(${x(d)}% - ${100 / 60}%)`} w={`${100 / 30}%`} _hover={{ _before: { content: '""', position: 'absolute', top: 0, bottom: 0, left: '50%', w: '1px', bg: 'border.emphasized' } }} />
              </Dica>
            ))}
          </Box>
          <Box position="relative" h="18px" mt="2">
            {[1, 10, 20, 31].map((d) => (
              <Text key={d} position="absolute" left={`${x(d)}%`} transform={d === 1 ? undefined : d === 31 ? 'translateX(-100%)' : 'translateX(-50%)'} textStyle="caption" color="fg.muted" whiteSpace="nowrap">
                dia {d}
              </Text>
            ))}
          </Box>
        </Box>
      </Flex>
      <Flex gap="4" flexWrap="wrap" mt="auto">
        {[...linhas].reverse().map((l) => (
          <Flex key={l.chave} align="center" gap="1.5">
            <Box w="14px" h="2px" borderRadius="full" bg={l.cor} />
            <Text textStyle="caption" color={l.atual ? 'fg' : 'fg.muted'}>
              <Box as="span" textTransform="capitalize">
                {l.nome}
              </Box>
              : {l.valores.at(-1)}
            </Text>
          </Flex>
        ))}
      </Flex>
    </Flex>
  )
}

export const OPCOES_TERMINOU = [
  { valor: 'resumo', rotulo: 'A · Resumo', descricao: 'Quantas, comparado com o mês anterior, e de que tipo. Sem datas.' },
  { valor: 'calendario', rotulo: 'B · Calendário', descricao: 'O mês em quadradinhos: quanto mais escuro, mais tarefas concluídas no dia.' },
  { valor: 'ritmo', rotulo: 'C · Ritmo', descricao: 'A linha do mês, comparada com a do mês anterior.' },
]
export const apoioTerminou = (variante, periodo, comDescartadas) =>
  ({
    resumo: `${comDescartadas ? 'Tarefas concluídas e descartadas' : 'Tarefas concluídas'} ${periodo.texto}`,
    calendario: `Tarefas concluídas por dia ${periodo.texto}`,
    ritmo: 'Tarefas concluídas, somando dia a dia',
  })[variante]

export function Terminou({ variante, tarefas, painel, periodo, series, porCliente }) {
  const c = contas(tarefas, painel)
  if (variante === 'calendario') return <Calendario c={c} periodo={periodo} series={series} />
  if (variante === 'ritmo') return <Ritmo c={c} periodo={periodo} />
  return <Resumo c={c} periodo={periodo} series={series} porCliente={porCliente} />
}
