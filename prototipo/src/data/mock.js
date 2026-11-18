// Dados reais do projeto 30 (Brasmódulos), copiados da API do homolog para ../mock-api.
// Aqui só lemos e traduzimos para o formato que as telas usam — sem inventar valores.
import projectRes from '@mock/projects_30.json'
import analysisRes from '@mock/projects_30_analysis.json'
import actionsRes from '@mock/projects_30_actions.json'
import userRes from '@mock/user.json'
import notificationsRes from '@mock/notifications_summary.json'
import { ANALISTAS_TESTE } from './analistas-teste.js'

export const project = projectRes.data

// ⚠️ PROVISÓRIO — NÃO EXISTE NA API. O nome comercial do cliente não vem em /projects/:id
// (o campo `name` é o domínio e `company.name` é "Busca Cliente"). O nome só aparece no meio
// de textos das análises. Precisa ser puxado (talvez do MPI Plus, `mpi_plus_project_id`) — levar ao PO.
export const nomeComercialProvisorio = 'Brasmódulos'
export const ciclos = analysisRes.ciclos ?? []
// Análise do ciclo vigente (nov/2026). Só temos a resposta do vigente no mock.
export const analysis = analysisRes.data

// Execuções das dimensões (GET /projects/30/dimension-runs) → última execução por dimensão.
import runsRes from '@mock/projects_30_dimension_runs.json'
const runs = Array.isArray(runsRes) ? runsRes : runsRes.data ?? []
export const ultimaExecucao = {}
for (const r of [...runs].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))) {
  if (!ultimaExecucao[r.dimension]) ultimaExecucao[r.dimension] = r
}
// Todas as execuções de cada dimensão, da mais nova para a mais antiga (para "Execuções anteriores").
export const execucoesPorDimensao = {}
for (const r of [...runs].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))) {
  ;(execucoesPorDimensao[r.dimension] ??= []).push(r)
}

// Ações geradas por dimensão (GET /projects/30/actions → data.secoes[].dimensao) — só a contagem,
// a lista fica na aba Fila de Ações (pedido do Thiago, 18/11/2026).
export const acoesPorDimensao = {}
for (const s of actionsRes.data?.secoes ?? []) {
  acoesPorDimensao[s.dimensao] = (s.blocos ?? []).reduce((t, b) => t + (b.acoes?.length ?? 0), 0)
}

// Resultado detalhado de cada dimensão no ciclo (analysis.dimensions[].detail / output).
export const detalhePorDimensao = Object.fromEntries((analysisRes.data?.dimensions ?? []).map((d) => [Number(d.dimension), d]))

// ⚠️ EXEMPLO — NOTAS FICTÍCIAS das 10 dimensões, só para avaliar a lista cheia.
export const dimensoesExemplo = [
  { dimension: 1, score: 55, severity: 'warning' },
  { dimension: 2, score: 21, severity: 'critical', is_root_cause: true },
  { dimension: 3, score: 38, severity: 'critical' },
  { dimension: 4, score: 72, severity: 'warning' },
  { dimension: 5, score: 64, severity: 'warning' },
  { dimension: 6, score: 91, severity: 'ok' },
  { dimension: 7, score: 85, severity: 'ok' },
  { dimension: 8, score: 47, severity: 'warning' },
  { dimension: 9, score: 78, severity: 'warning' },
  { dimension: 10, score: 33, severity: 'critical', blocks_audit: false },
]

// ⚠️ EXEMPLO PREENCHIDO — VALORES FICTÍCIOS, NÃO VÊM DA API.
// Só para o Thiago avaliar a hierarquia da Visão geral com todos os campos cheios
// (a análise real de nov/2026 vem quase toda vazia). Mesmo formato de /projects/:id/analysis.
export const analysisExemplo = {
  ...analysisRes.data,
  status: 'good',
  index_final: 7.85,
  health_score: 72,
  health_score_partial: false,
  maturity_final: 64,
  index_positioning: 0.84,
  index_traffic: 0.8,
  index_leads: 1.15,
  metrics: {
    positioning: { real: 0.42, expected: 0.5 },
    traffic: { real: 1840, expected: 2300 },
    leads: { real: 23, expected: 20 },
  },
}
export const acoesPendentes = actionsRes.data?.resumo?.pendentes ?? 0
export const notificacoesTotal = notificationsRes.data?.total ?? 0

// Analistas candidatos (GET /projects/30/analistas-candidatos). Essa resposta AINDA NÃO foi
// capturada do homolog; enquanto o arquivo não existir, a lista fica vazia (sem nomes inventados).
const candidatosFile = import.meta.glob('@mock/projects_30_analistas_candidatos.json', { eager: true })
const candidatosRes = Object.values(candidatosFile)[0]?.default
// Liga/desliga a lista FICTÍCIA de teste (src/data/analistas-teste.js). Com `false`, a lista fica
// vazia até a resposta real ser capturada — e o menu mostra o aviso "Nenhum analista atende…".
const USAR_ANALISTAS_DE_TESTE = true
export const analistasCandidatos = candidatosRes?.data ?? (USAR_ANALISTAS_DE_TESTE ? ANALISTAS_TESTE : [])

const u = userRes.data ?? userRes
export const user = { name: u.name, roleLabel: u.roles?.[0]?.name ?? 'Sem papel atribuído' }
