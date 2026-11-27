// ⚠️ FICTÍCIO — rastreamentos do site (GET /projects/:id/crawls e /crawls/:id/paginas).
// Não há coleta real destes endpoints em mock-api/. Os campos seguem o que o homolog lê (WT, UT, MT, NT):
//   crawl:  id, target, created_at, situacao, pages_crawled, pages_in_queue, pages_stored,
//           ingested_offset, total_items_count, error_message (o `cost` existe, mas NÃO aparece: RN-73)
//   página: id, url, path, title, h1, status_code, html_bytes, tem_html, word_count, onpage_score
// As URLs, títulos e contagens de palavras saem dos achados fictícios (poda, title/meta, HTML, ações e
// análise). São 63 páginas: o número de páginas que a auditoria de HTML leu (achados-de-html).
import podaJson from './ficticio/achados-de-poda.json'
import titleMetaJson from './ficticio/achados-de-title-meta.json'
import htmlJson from './ficticio/achados-de-html.json'
import actionsJson from './ficticio/actions.json'
import analysisJson from './ficticio/analysis.json'

const dados = (j) => j?.data ?? j

// Gerador com semente: os mesmos números a cada carga
function sorteio(semente) {
  let s = semente
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648
    return s / 2147483648
  }
}

const TOTAL_DE_PAGINAS = 63

const caminho = (url) => {
  try {
    return new URL(url).pathname
  } catch {
    return url
  }
}
const tituloDoCaminho = (path) => {
  const nome = path.replace(/^\/|\/$/g, '').replace(/-/g, ' ')
  if (!nome) return 'Modular Containers - Aluguel e venda de containers'
  return `${nome.charAt(0).toUpperCase()}${nome.slice(1)} - Modular Containers`
}

function montarPaginas(semente, { comHtml }) {
  const r = sorteio(semente)
  const poda = dados(podaJson)
  const titles = new Map()
  for (const a of dados(titleMetaJson).achados ?? []) if (a.campo === 'title') titles.set(a.url, a.texto)
  const palavras = new Map((poda.paginas ?? []).map((p) => [p.url, p.palavras]))
  const urls = new Set([...titles.keys(), ...palavras.keys()])
  for (const a of dados(htmlJson).achados ?? []) for (const u of a.urls ?? []) urls.add(u)
  // completa com as URLs que aparecem nas ações e na análise, até o total de páginas lidas
  const outras = JSON.stringify([actionsJson, analysisJson]).match(/https:\/\/www\.modularcontainers\.com\.br\/[a-z0-9/-]*/g) ?? []
  for (const u of [...new Set(outras)].sort()) {
    if (urls.size >= TOTAL_DE_PAGINAS) break
    urls.add(u)
  }
  return [...urls]
    .filter((u) => /modularcontainers\.com\.br/.test(u))
    .slice(0, TOTAL_DE_PAGINAS)
    .sort()
    .map((url, i) => {
      const path = caminho(url)
      const title = titles.get(url) ?? tituloDoCaminho(path)
      const status = i === 7 ? 404 : i === 19 ? 301 : 200
      return {
        id: semente * 1000 + i,
        url,
        path,
        title: i === 11 ? null : title,
        h1: i === 23 ? null : title.replace(/ - Modular Containers$/, ''),
        status_code: status,
        html_bytes: Math.round(38000 + r() * 90000),
        tem_html: comHtml && status === 200,
        word_count: palavras.get(url) ?? Math.round(250 + r() * 900),
        onpage_score: Math.round(70 + r() * 28),
      }
    })
}

const paginasNov = montarPaginas(3, { comHtml: true })
// O HTML de varreduras antigas não fica guardado (o provedor só o mantém por 7 dias)
const paginasOut = montarPaginas(2, { comHtml: false }).slice(0, -4)

export const rastreamentos = [
  {
    id: 3,
    target: 'modularcontainers.com.br',
    created_at: '2026-11-19T12:41:08-03:00',
    situacao: 'pronto',
    pages_crawled: paginasNov.length + 4,
    pages_stored: paginasNov.length,
    paginas: paginasNov,
  },
  {
    id: 2,
    target: 'modularcontainers.com.br',
    created_at: '2026-10-17T09:12:44-03:00',
    situacao: 'pronto',
    pages_crawled: paginasOut.length + 3,
    pages_stored: paginasOut.length,
    paginas: paginasOut,
  },
  {
    id: 1,
    target: 'modularcontainers.com.br',
    created_at: '2026-09-15T10:03:21-03:00',
    situacao: 'crawl_falhou',
    pages_crawled: 0,
    pages_stored: 0,
    error_message: 'O site não respondeu dentro do tempo limite da varredura.',
    paginas: [],
  },
]
