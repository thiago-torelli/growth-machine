import { useState } from 'react'
import { HOJE, situacaoPainel } from '../../data/painel-tarefas.js'

// PAINEL DE TAREFAS — regras (status, período, estado). Sem nada visual aqui.

// Status da tarefa. "Em progresso" é NOVO (Thiago, 16/12/2026); no homolog, o mais perto é `in_execution`.
// "Descartada" = a mesma da Fila de Ações (o analista recusa a ação, com motivo).
// `cor`: cor no gráfico (token). Separação para daltonismo conferida em 16/12/2026.
export const STATUS = {
  em_progresso: { rotulo: 'Em progresso', tone: 'info', cor: 'accent.500' },
  devolvida: { rotulo: 'Devolvida', tone: 'warning' },
  a_fazer: { rotulo: 'A fazer', tone: 'neutral', cor: 'accent.300' },
  concluida: { rotulo: 'Concluída', plural: 'Concluídas', tone: 'success', cor: 'intent.success.solid' },
  descartada: { rotulo: 'Descartada', plural: 'Descartadas', tone: 'neutral', icone: 'x', cor: 'intent.neutral.solid' },
}
export const ORDEM_STATUS = Object.keys(STATUS)

export function statusDe(s) {
  if (s.descartada) return 'descartada'
  if (s.concluida) return 'concluida'
  if (s.iniciada_em) return 'em_progresso'
  if (s.devolucao) return 'devolvida'
  return 'a_fazer'
}
export const fimDe = (s) => s.concluida?.em ?? s.descartada?.em ?? null
export const aberta = (s) => !fimDe(s)

// Período: mês do calendário. Só vale para o que terminou; o que está em aberto é sempre "agora".
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
const dd = (n) => String(n).padStart(2, '0')
const [ANO, MES] = HOJE.split('-').map(Number)
const mesAtras = (n) => {
  const d = new Date(ANO, MES - 1 - n, 1)
  return { chave: `${d.getFullYear()}-${dd(d.getMonth() + 1)}`, nome: MESES[d.getMonth()], ano: d.getFullYear() }
}
const ultimos3 = [2, 1, 0].map(mesAtras)
export const PERIODOS = [
  ...[0, 1, 2].map((n) => {
    const m = mesAtras(n)
    return { valor: m.chave, rotulo: `${m.nome}/${m.ano}`, texto: `em ${m.nome.toLowerCase()}`, meses: [m.chave], atual: n === 0 }
  }),
  { valor: '3m', rotulo: 'Últimos 3 meses', texto: 'nos últimos 3 meses', meses: ultimos3.map((m) => m.chave), atual: true },
]
export const noPeriodo = (s, periodo) => periodo.meses.includes(String(fimDe(s)).slice(0, 7))

// "2026-12" → "dezembro" e o mês anterior ("2026-11")
export const nomeDoMes = (chave) => MESES[Number(chave.slice(5, 7)) - 1].toLowerCase()
export const mesAnterior = (chave) => {
  const d = new Date(Number(chave.slice(0, 4)), Number(chave.slice(5, 7)) - 2, 1)
  return `${d.getFullYear()}-${dd(d.getMonth() + 1)}`
}

export const diaMes = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : null)
export const haDias = (iso) => {
  const n = Math.max(0, Math.round((new Date(`${HOJE}T00:00`) - new Date(`${iso.slice(0, 10)}T00:00`)) / 86400000))
  return n === 0 ? 'desde hoje' : `há ${n} ${n === 1 ? 'dia' : 'dias'}`
}

const agora = () => {
  const d = new Date()
  return `${HOJE}T${dd(d.getHours())}:${dd(d.getMinutes())}:00`
}

// Estado das tarefas (no protótipo, nada é salvo)
export function usePainel() {
  const [sit, setSit] = useState(situacaoPainel)
  const mudar = (ids, fn) => setSit((s) => ({ ...s, ...Object.fromEntries(ids.map((id) => [id, fn(s[id] ?? {})])) }))
  const comDono = (x, id, quem) => (x.responsavel === id ? x : { ...x, responsavel: id, atribuida_por: quem.nome, atribuida_em: agora() })
  const semDono = { responsavel: null, atribuida_por: null, atribuida_em: null, iniciada_em: null }
  return {
    de: (t) => sit[t.id] ?? {},
    // trocar de responsável tira do "Em progresso": quem recebe ainda não começou
    atribuir: (ids, pessoa, quem) => mudar(ids, (x) => (pessoa ? (x.responsavel === pessoa ? x : { ...comDono(x, pessoa, quem), iniciada_em: null }) : { ...x, ...semDono })),
    iniciar: (t, quem) => mudar([t.id], (x) => ({ ...comDono(x, quem.id, quem), iniciada_em: agora() })),
    pausar: (t) => mudar([t.id], (x) => ({ ...x, iniciada_em: null })),
    concluir: (t, dados, quem) => mudar([t.id], (x) => ({ ...x, concluida: { por: quem.nome, em: agora(), ...dados } })),
    descartar: (t, motivo, quem) => mudar([t.id], (x) => ({ ...x, descartada: { por: quem.nome, em: agora(), motivo } })),
  }
}
