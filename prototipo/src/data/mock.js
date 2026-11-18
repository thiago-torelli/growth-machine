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

// ── Dados reais de OUTROS projetos (coleta de 18/11/2026, mock-api/coleta — NÃO versionado) ──
// Servem para mostrar as 10 dimensões abertas com dado real (o projeto 30 só tem a D1 e a D2 em nov).
// Cada fonte: um projeto + uma análise. O cabeçalho da página continua sendo o do projeto 30.
const coletas = import.meta.glob('@mock/coleta/projeto_*.json', { eager: true, import: 'default' })
const coleta = (p) => Object.entries(coletas).find(([k]) => k.endsWith(`projeto_${p}.json`))?.[1]

function montarFonte(p, analysisId) {
  const c = coleta(p)
  if (!c) return null
  const an = c.analises?.[analysisId]
  const runs = Array.isArray(c.runs) ? c.runs : c.runs?.data ?? []
  const ordenadas = [...runs].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
  const ultima = {}
  const execucoes = {}
  for (const r of ordenadas) {
    if (!ultima[r.dimension]) ultima[r.dimension] = r
    ;(execucoes[r.dimension] ??= []).push(r)
  }
  const acoes = {}
  for (const s of c.acoes?.secoes ?? []) acoes[s.dimensao] = (s.blocos ?? []).reduce((t, b) => t + (b.acoes?.length ?? 0), 0)
  return {
    dimensoesDoCiclo: an?.dimensions ?? [],
    detalhes: Object.fromEntries((an?.dimensions ?? []).map((d) => [Number(d.dimension), d])),
    ultimaExecucao: ultima,
    execucoes,
    acoes,
    refCiclo: an?.reference_month,
    estudoTravado: !!an?.study_locked,
  }
}

// Fontes oferecidas no comparador (só as que existem na máquina)
export const FONTES_DIMENSOES = [
  { valor: 'p16', rotulo: 'Proj. 16', descricao: 'Projeto 16, nov/2026 — as 10 dimensões rodadas', fonte: () => montarFonte(16, '1773') },
  { valor: 'p2380', rotulo: 'Proj. 2380', descricao: 'Projeto 2380, nov/2026 — D5 com páginas abaixo da régua', fonte: () => montarFonte(2380, '1777') },
  { valor: 'p1722', rotulo: 'Proj. 1722', descricao: 'Projeto 1722, out/2026 — D7 tudo certo (100)', fonte: () => montarFonte(1722, '1770') },
  { valor: 'p829', rotulo: 'Trava', descricao: 'Projeto 829, set/2026 — estudo crítico travando a auditoria (RN-88)', fonte: () => montarFonte(829, '696') },
].filter((f) => f.fonte())
