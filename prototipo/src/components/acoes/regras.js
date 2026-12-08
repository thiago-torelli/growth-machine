// Fila de Ações — leitura dos dados de GET /projects/:id/actions para a tela.
// Inventário completo do homolog: docs/fila-de-acoes-inventario.md
//
// Para que serve a tela (Thiago, 23/11/2026): o analista LÊ o que precisa ser feito e DECIDE se faz
// sentido — aprova ou descarta. Depois de aprovada, a ação de conteúdo vai para a aba Conteúdo e as
// outras vão sozinhas para a Fila de Execução.

// Severidade — rótulos e tons do homolog (LO): Crítica danger · Alta attention · Média warning · Baixa neutral.
// Um nome só (no homolog aparece "Crítica", "Crítico" e "[CRITICA]").
export const SEVERIDADE = {
  critical: { rotulo: 'Crítica', plural: 'críticas', tone: 'danger' },
  high: { rotulo: 'Alta', plural: 'altas', tone: 'attention' },
  medium: { rotulo: 'Média', plural: 'médias', tone: 'warning' },
  low: { rotulo: 'Baixa', plural: 'baixas', tone: 'neutral' },
}
export const ORDEM_SEVERIDADE = ['critical', 'high', 'medium', 'low']

// Estados (UM + VM do homolog)
export const ESTADO = {
  pending: { rotulo: 'Pendente', tone: 'warning' },
  awaiting_cs: { rotulo: 'Aguardando CS', tone: 'warning' },
  approved: { rotulo: 'Aprovada', tone: 'success' },
  exported: { rotulo: 'Exportada', tone: 'info' },
  in_execution: { rotulo: 'Em execução', tone: 'info' },
  pending_validation: { rotulo: 'Confirmar se resolveu', tone: 'warning' },
  validated: { rotulo: 'Resolvida', tone: 'success' },
  discarded: { rotulo: 'Descartada', tone: 'neutral' },
  carried_over: { rotulo: 'Levada ao ciclo seguinte', tone: 'neutral' },
}

// Filtros do topo (eI do homolog) — "Levadas" só aparece com contagem
// `estados`: quais estados cada filtro mostra. Em Resolvidas entram também as "Confirmar se resolveu"
// (pending_validation): o resumo do homolog conta as 28 "a confirmar" dentro das 30 resolvidas.
export const FILTROS = [
  { chave: 'pendentes', rotulo: 'Pendentes', estado: 'pending', estados: ['pending'] },
  { chave: 'aguardando_cs', rotulo: 'Aguardando CS', estado: 'awaiting_cs', estados: ['awaiting_cs'] },
  { chave: 'aprovadas', rotulo: 'Aprovadas', estado: 'approved', estados: ['approved'] },
  { chave: 'resolvidas', rotulo: 'Resolvidas', estado: 'validated', estados: ['pending_validation', 'validated'] },
  { chave: 'descartadas', rotulo: 'Descartadas', estado: 'discarded', estados: ['discarded'] },
  { chave: 'levadas', rotulo: 'Levadas', estado: 'carried_over', estados: ['carried_over'], soComContagem: true },
]
export const filtroDoEstado = (estado) => FILTROS.find((f) => f.estados.includes(estado))

// "21/11/2026" e "21/11/2026 14:32"
const doisD = (n) => String(n).padStart(2, '0')
export function dataBR(iso, comHora = false) {
  if (!iso) return null
  const d = new Date(iso)
  const dia = `${doisD(d.getDate())}/${doisD(d.getMonth() + 1)}/${d.getFullYear()}`
  return comHora ? `${dia} ${doisD(d.getHours())}:${doisD(d.getMinutes())}` : dia
}

// Para onde a ação vai depois de aprovada.
// ⚠️ A CONFIRMAR COM O PO: o Thiago disse "conteúdo vai para a aba Conteúdo; o resto vai para a Fila de
// Execução". Aqui "conteúdo" = `gera_no_mpi_plus` (o mesmo campo que o homolog usa para levar à aba
// Conteúdo). Por isso title/meta e poda "melhorar", que são da D2 mas não geram texto, vão para a Fila de Execução.
export function destino(a) {
  if (a.exige_confirmacao_cs) return { rotulo: 'CS com o cliente', icone: 'users', ajuda: 'Remover página: o CS confirma com o cliente antes.' }
  if (a.gera_no_mpi_plus) return { rotulo: 'Conteúdo', icone: 'tasks', ajuda: 'O texto é gerado na aba Conteúdo.' }
  return { rotulo: 'Fila de Execução', icone: 'list', ajuda: 'Entra na lista do que fazer da Fila de Execução.' }
}

// Endereço completo → só o caminho (/pagina-x)
export const caminho = (txt) =>
  String(txt ?? '').replace(/https?:\/\/[^\s"')]+/g, (url) => {
    try {
      const u = new URL(url)
      return `${u.pathname}${u.search}` || '/'
    } catch {
      return url
    }
  })

// O que fazer (1ª linha da descrição) × o resto (texto do agente, aberto sob demanda)
export function partes(a) {
  const linhas = String(a.descricao ?? '').split('\n')
  const resumo = caminho(linhas[0].trim()).replace(/\s+—\s+\d+\s+textos?\.$/, '').replace(/\.$/, '')
  const detalhe = linhas.slice(1).join('\n').trim()
  return { resumo, detalhe: caminho(detalhe) }
}

// Página da ação (para mostrar "em /pagina-x")
export function pagina(a) {
  const url = a.payload?.url_da_pagina ?? a.payload?.urls?.[0]
  return url ? caminho(url) : null
}

// Endereço completo da página principal da ação (para "Abrir no site")
export function urlDaAcao(a) {
  const p = a.payload ?? {}
  const pg = p.paginas?.[0]
  const doLocal = String(a.local ?? '').match(/https?:\/\/[^\s#]+/)?.[0]
  return p.url_da_pagina ?? p.url_do_pdf ?? p.urls?.[0] ?? (typeof pg === 'string' ? pg : pg?.url) ?? doLocal ?? null
}

// Todas as páginas que a ação cita (payload.urls · paginas · exemplos) + quantas ficaram de fora da lista
export function paginasDaAcao(a) {
  const p = a.payload ?? {}
  const bruto = p.urls ?? (Array.isArray(p.paginas) ? p.paginas : null) ?? p.exemplos ?? []
  const lista = bruto.map((x) => caminho(typeof x === 'string' ? x : x.url))
  const total = p.paginas_afetadas ?? p.quantidade ?? a.alcance ?? lista.length
  return { lista, total, omitidas: Math.max(0, total - lista.length) }
}

// ONDE a ação acontece, em uma linha (Thiago, 23/11/2026: na lista, mostrar a página no lugar do "vai para")
export function onde(a) {
  const p = a.payload ?? {}
  const loc = String(a.local ?? '')
  const { lista, total } = paginasDaAcao(a)
  const plural = (n) => `${n} ${n === 1 ? 'página' : 'páginas'}`
  if (loc.startsWith('template:') || p.origem === 'template') return { icone: 'template', texto: total ? `Template · ${plural(total)}` : 'Template' }
  if (loc.includes('↔')) return { icone: 'files', texto: loc }
  if (/^site:|:site:|^arquivos:|^projeto:/.test(loc) && !(total > 0 && lista.length)) return { icone: 'globe', texto: 'Site inteiro' }
  if (total > 1) return { icone: 'files', texto: plural(total) }
  const url = urlDaAcao(a)
  if (url) {
    const c = caminho(url)
    return { icone: 'file', texto: c === '/' ? '/ · página inicial' : c }
  }
  return { icone: 'globe', texto: 'Site inteiro' }
}

// Título curto para a lista: tira o que já aparece em "onde" (a página, "no template", "em N páginas")
export function tituloCurto(a) {
  let t = partes(a).resumo.split(/\.\s/)[0]
  t = t
    .replace(/^Recomendação:\s*/i, '')
    .replace(/^Corrigir (no template|na página):.*erro de HTML.*$/i, 'Corrigir erro de HTML')
    .replace(/\s+—\s*em \d+ páginas do site.*$/, '')
    .replace(/\s+—\s*\d+ páginas com o mesmo problema.*$/, '')
    .replace(/\s+(no template|na página)(:.*)?$/, '')
    .replace(/\s+(da página|de|—\s*em)\s+\/\S*$/, '')
    .replace(/^remover\s+\/\S*$/i, 'Remover a página')
    .replace(/:\s*\d+ impressões.*$/, '')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

const MESES =['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
export const mesCurto = (ref) => {
  const [ano, mes] = String(ref ?? '').split('-')
  return ano && mes ? `${MESES[Number(mes) - 1]}/${ano}` : null
}
const MESES_EXTENSO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const mesExtenso = (ref) => {
  const [ano, mes] = String(ref ?? '').split('-')
  return ano && mes ? `${MESES_EXTENSO[Number(mes) - 1]}/${ano}` : null
}

// "21 críticas · 20 médias · 9 baixas" — TODAS as severidades (no homolog, só a mais alta)
export function resumoSeveridades(sev = {}) {
  return ORDEM_SEVERIDADE.filter((k) => sev[k] > 0).map((k) => ({ chave: k, n: sev[k], texto: `${sev[k]} ${sev[k] === 1 ? SEVERIDADE[k].rotulo.toLowerCase() : SEVERIDADE[k].plural}` }))
}

export const MIN_MOTIVO = 10 // descartar exige motivo com 10+ caracteres (homolog)
