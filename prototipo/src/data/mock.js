// Dados do protótipo: a empresa FICTÍCIA "Modular Containers".
// Base = dados reais do projeto 30 do homolog (Brasmódulos), com nome, site e telefones trocados
// pelo gerador `npm run ficticio` (scripts/gerar-projeto-ficticio.mjs) → src/data/ficticio/*.json.
//
// VISÕES (Thiago, 23/11/2026): o protótipo não mostra projetos reais diferentes, e sim SITUAÇÕES da
// mesma empresa, para o dev ver "como fica a tela quando…". Cada visão é montada em visoes.js.
import projectJson from './ficticio/projeto.json'
import analysisJson from './ficticio/analysis.json'
import actionsJson from './ficticio/actions.json'
import runsJson from './ficticio/dimension-runs.json'
import userRes from './ficticio/user.json'
import notificationsRes from './ficticio/notifications-summary.json'
import podaJson from './ficticio/achados-de-poda.json'
import { ANALISTAS_TESTE } from './analistas-teste.js'
import { semRegrasEmTudo } from './semRegras.js'
import { comAcoesDeExemplo } from './acoes-exemplo.js'
import { montarFilaPorCiclo } from './acoes-historico.js'

// Nenhum "RN-…" na tela: os textos da API passam pela limpeza antes de chegar aos componentes.
const projectRes = semRegrasEmTudo(projectJson)
const analysisRes = semRegrasEmTudo(analysisJson)
const actionsRes = semRegrasEmTudo(actionsJson)
const runsRes = semRegrasEmTudo(runsJson)
const podaRes = semRegrasEmTudo(podaJson)

export const project = projectRes.data

// ⚠️ PROVISÓRIO — NÃO EXISTE NA API. O nome comercial do cliente não vem em /projects/:id
// (o campo `name` é o domínio e `company.name` é "Busca Cliente"). Levar ao PO.
export const nomeComercialProvisorio = 'Modular Containers'
export const ciclos = analysisRes.ciclos ?? []

// Respostas "cruas" da API (já com o nome fictício) — as visões partem daqui.
export const base = {
  analysis: analysisRes.data,
  runs: Array.isArray(runsRes) ? runsRes : runsRes.data ?? [],
  secoesDeAcoes: actionsRes.data?.secoes ?? [],
  poda: podaRes.data ?? podaRes, // GET /projects/:id/achados-de-poda
}

// Analistas candidatos: a resposta real do homolog veio vazia → lista FICTÍCIA de teste.
export const analistasCandidatos = ANALISTAS_TESTE

const u = userRes.data ?? userRes
export const user = { id: u.id, name: u.name, roleLabel: u.roles?.[0]?.name ?? 'Sem papel atribuído' }

// Fila de Ações: GET /projects/:id/actions (filtro Pendentes) — resumo + seções por dimensão.
// + 4 ações FICTÍCIAS numa página de exemplo (/container-portaria), ver acoes-exemplo.js
export const acoesDados = comAcoesDeExemplo(actionsRes.data)
export const acoesPendentes = acoesDados?.resumo?.pendentes ?? 0
// Fila de Ações por análise (vigente + anteriores), com aprovadas, resolvidas, descartadas e levadas
// ⚠️ FICTÍCIAS (ver acoes-historico.js). A vigente traz as pendentes reais.
export const filaPorCiclo = montarFilaPorCiclo(acoesDados, ciclos, u)
export const notificacoesTotal = notificationsRes.data?.total ?? 0
