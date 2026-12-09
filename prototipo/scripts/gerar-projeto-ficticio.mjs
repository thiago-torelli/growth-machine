// Gera o PROJETO FICTÍCIO do protótipo ("Modular Containers") a partir dos dados reais do
// Brasmódulos (projeto 30 do homolog), baixados em ../mock-api (pasta NÃO versionada).
//
// Uso:  npm run ficticio
// Saída: src/data/ficticio/*.json  (o protótipo lê daqui)
//
// O que o gerador faz (decidido pelo Thiago em 23/11/2026):
//   1. Copia as respostas da API do projeto 30 (análise, execuções, ações, achados das dimensões).
//   2. Troca o nome e o site do cliente por um fictício, e os telefones por números falsos.
//   3. Confere no fim que não sobrou nenhuma menção ao cliente real (se sobrar, o script para com erro).
//
// Quando o homolog mudar: baixe de novo para ../mock-api e rode `npm run ficticio`.
// Valores INVENTADOS para lacunas (estados que não existem em nenhum projeto real) entram numa
// etapa à parte, documentada em docs/projeto-ficticio.md — nunca misturados com a cópia.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.dirname(fileURLToPath(import.meta.url))
const MOCK = path.resolve(raiz, '../../mock-api')
const SAIDA = path.resolve(raiz, '../src/data/ficticio')

// ── Cliente fictício ──────────────────────────────────────────────────────────
export const FICTICIO = {
  nome: 'Modular Containers',
  dominio: 'modularcontainers.com.br',
}

// Arquivo de saída ← arquivo de origem em ../mock-api
const ARQUIVOS = {
  'projeto.json': 'projects_30.json',
  'analysis.json': 'projects_30_analysis.json',
  'actions.json': 'projects_30_actions.json',
  'dimension-runs.json': 'projects_30_dimension_runs.json',
  'user.json': 'user.json',
  'notifications-summary.json': 'notifications_summary.json',
  // Aba Briefing & Estudo (09/12/2026) — chamadas listadas em mock-api/_index.json
  'briefing-validacao.json': 'projects_30_briefing_validation.json',
  'briefing-varredura.json': 'projects_30_briefing_drafts.json',
  'briefing-atual.json': 'projects_30_briefing_current.json',
  'briefing-versoes.json': 'projects_30_briefing_snapshots_page_1_per_page_10.json',
  'briefing-versoes-descartadas.json': 'projects_30_briefing_snapshots_discarded.json',
  'briefing-tarefas.json': 'task_domains_briefing.json',
  'bonificacao.json': 'projects_30_bonificacao.json',
  'estudo-geracao.json': 'projects_30_estudo_geracao.json',
  // Endpoints que a dimensão aberta do homolog busca (coleta de 23/11/2026)
  ...Object.fromEntries(
    [
      'score-diagnostico', 'mapa-de-linkagem', 'robots-txt',
      'achados-de-html', 'achados-de-title-meta', 'achados-de-confianca', 'achados-de-pdf',
      'achados-de-performance', 'achados-de-schema', 'achados-de-indexabilidade',
      'achados-de-presenca-no-google', 'achados-de-captacao', 'achados-de-servidor', 'achados-de-poda',
    ].map((n) => [`${n}.json`, `coleta-2026-11-23/${n}.json`]),
  ),
}

// ── Trocas de texto (aplicadas em todo texto dos JSON, depois de lidos) ───────
const TROCAS = [
  // 1º domínio e pedaços de endereço, sempre em minúsculas (ex.: www.brasmodulos.com.br,
  //    /brasmodulos-nova-identidade). Vem antes do nome para não virar "Modular Containers.com.br".
  [/brasmodulos/g, FICTICIO.dominio.split('.')[0]],
  // 2º nome com e sem acento, inclusive dentro de endereços codificados (%C3%B3 = ó)
  //    O resto da palavra é opcional: trechos de HTML cortados no meio ("<h3>Brasmó") também saem.
  [/BRASM(?:Ó|O|%C3%93)[A-Z]*/g, FICTICIO.nome.toUpperCase()],
  [/Bras\s?m(?:ó|o|%C3%B3)[a-z]*/gi, FICTICIO.nome],
  // telefones → número falso no mesmo formato
  [/\(?\b\d{2}\)?\s?9\d{4}-\d{4}\b/g, '(11) 90000-0000'],
  [/\(?\b\d{2}\)?\s?\d{4}-\d{4}\b/g, '(11) 3000-0000'],
  // endereço do cliente real (briefing) → ⚠️ FICTÍCIO: rua e CEP inventados, mesma cidade
  [/Av\. Vereador Aroldo Alves Neves/g, 'Av. das Indústrias'],
  [/09445-400/g, '09400-000'],
]

const trocar = (s) => TROCAS.reduce((t, [re, novo]) => t.replace(re, novo), s)

function anonimizar(v) {
  if (typeof v === 'string') return trocar(v)
  if (Array.isArray(v)) return v.map(anonimizar)
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [trocar(k), anonimizar(x)]))
  return v
}

// ── Execução ──────────────────────────────────────────────────────────────────
fs.mkdirSync(SAIDA, { recursive: true })
const sobrou = []
for (const [destino, origem] of Object.entries(ARQUIVOS)) {
  const arq = path.join(MOCK, origem)
  if (!fs.existsSync(arq)) {
    console.warn(`⚠ faltou ${origem} em mock-api — pulei ${destino}`)
    continue
  }
  const dados = anonimizar(JSON.parse(fs.readFileSync(arq, 'utf8')))
  const texto = JSON.stringify(dados, null, 1)
  for (const m of texto.match(/bras\s?m(?:ó|o|%c3%b3)|\\u00f3dulo|aroldo alves|09445-400/gi) ?? []) sobrou.push(`${destino}: ${m}`)
  fs.writeFileSync(path.join(SAIDA, destino), texto + '\n')
  console.log(`✓ ${destino}  (${(texto.length / 1024).toFixed(0)} KB)`)
}

if (sobrou.length) {
  console.error('✗ Sobrou menção ao cliente real:\n  ' + [...new Set(sobrou)].join('\n  '))
  process.exit(1)
}
console.log(`\nProjeto fictício "${FICTICIO.nome}" gerado em src/data/ficticio/`)
