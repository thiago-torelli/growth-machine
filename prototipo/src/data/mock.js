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
