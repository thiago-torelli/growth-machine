// VISÕES do protótipo (Thiago, 23/11/2026): a mesma empresa fictícia em situações diferentes,
// para o dev ver como cada tela fica quando dá erro, quando está tudo certo, quando trava etc.
// Lista completa e o que é real × inventado: docs/projeto-ficticio.md
//
// Cada visão devolve o mesmo formato:
//   analysis          → GET /projects/:id/analysis (data) — Visão geral + dimensions[]
//   ultimaExecucao    → { [dimensão]: run mais recente }     (GET /projects/:id/dimension-runs)
//   execucoes         → { [dimensão]: runs, mais nova primeiro }
//   acoes             → { [dimensão]: nº de ações geradas }  (GET /projects/:id/actions)
import { base } from './mock.js'

function porDimensao(runs) {
  const ordenadas = [...runs].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
  const ultima = {}
  const execucoes = {}
  for (const r of ordenadas) {
    if (!ultima[r.dimension]) ultima[r.dimension] = r
    ;(execucoes[r.dimension] ??= []).push(r)
  }
  return { ultima, execucoes }
}

function contarAcoes(secoes) {
  const acoes = {}
  for (const s of secoes) acoes[s.dimensao] = (s.blocos ?? []).reduce((t, b) => t + (b.acoes?.length ?? 0), 0)
  return acoes
}

function montar({ analysis, runs, secoesDeAcoes, premissas = {}, poda }) {
  const { ultima, execucoes } = porDimensao(runs)
  return {
    analysis,
    poda, // GET /projects/:id/achados-de-poda (seção Poda) — o Peso morto da Visão geral vem de analysis.peso_morto
    dimensoesDoCiclo: analysis.dimensions ?? [],
    detalhes: Object.fromEntries((analysis.dimensions ?? []).map((d) => [Number(d.dimension), d])),
    ultimaExecucao: ultima,
    execucoes,
    acoes: contarAcoes(secoesDeAcoes),
    refCiclo: analysis.reference_month,
    estudoTravado: !!analysis.study_locked,
    premissas, // { [dimensão]: [{ rotulo, detalhe }] } — premissas obrigatórias que faltam
  }
}

// ── Ferramentas para montar as visões ─────────────────────────────────────────
const clonar = (x) => structuredClone(x)
const REF = base.analysis.reference_month // ciclo vigente (nov/2026)

// Aplica ajustes por dimensão: { [n]: (dim) => void } — cada dim chega clonada (pode alterar à vontade)
function comAjustes(analysis, ajustes) {
  const a = { ...analysis, dimensions: analysis.dimensions.map((d) => clonar(d)) }
  for (const d of a.dimensions) ajustes[d.dimension]?.(d)
  return a
}
const det = (d) => (d.detail.details ??= {})

// Visão geral do projeto típico. A análise real vem sem Índice MPI, maturação e real × esperado;
// ⚠️ FICTÍCIOS (os mesmos do antigo "Exemplo", aprovados em 16/11/2026).
const VISAO_GERAL_FICTICIA = {
  status: 'good',
  index_final: 7.85,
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

// ── 1. Projeto típico ─────────────────────────────────────────────────────────
// Dimensões: REAIS (Brasmódulos, nov/2026, executado em 19/11) — 5 críticas, 3 em atenção, 2 OK,
// causa raiz na D2. Só a Visão geral é fictícia.
const tipico = () => montar({ ...base, analysis: { ...base.analysis, ...VISAO_GERAL_FICTICIA } })

// ── 2. Tudo com problema ──────────────────────────────────────────────────────
// Parte do típico e põe problema em TODAS as linhas do "O que foi encontrado". ⚠️ FICTÍCIO: tudo o
// que está nos ajustes abaixo. A D1 fica em ATENÇÃO de propósito: D1 crítica trava a auditoria
// (RN-88) — esse caso é a visão "Estudo travado".
const tudoComProblema = () =>
  montar({
    ...base,
    analysis: comAjustes(
      { ...base.analysis, ...VISAO_GERAL_FICTICIA, status: 'bad', index_final: 3.2, health_score: 12 },
      {
        1: (d) => {
          d.score = '41.00'
          Object.assign(det(d).etapa2_clusters, {
            clusters: [{ chave: 'h1', urls: ['/container-escritorio', '/container-escritorio-sp'] }, { chave: 'title', urls: ['/container-almoxarifado', '/aluguel-container-almoxarifado'] }],
            grupos_por_h1: 1,
            grupos_por_title: 1,
          })
          Object.assign(det(d).etapa4_pacote, { violacao: true, excedente: 6, total_no_estudo: 46 })
        },
        2: (d) => {
          d.score = '12.00'
        },
        3: (d) => {
          d.is_root_cause = false
          det(d).etapa1_universo.palavras_sem_pagina = 3
          Object.assign(det(d).etapa5_profundidade, { julgada: true, profundidade_maxima: 3 })
          Object.assign(det(d).etapa6_quebrados, {
            total: 5,
            paginas_de_origem: ['/container-acoplado', '/container-alojamento', '/locacao-container'],
            amostra: [{ de: '/container-acoplado', para: '/container-antigo', status: 404 }],
          })
        },
        5: (d) => {
          d.output.paginas_criticas = 4
        },
        7: (d) => {
          d.score = '28.00'
          d.severity = 'critical'
          const i = d.output.itens
          Object.assign(i.points_indexable_pages, { earned: 1, detail: '9 de 38 páginas relevantes com noindex.' })
          Object.assign(i.points_links, { earned: 0.6, detail: '12 de 73 URLs verificadas com erro ou redirect; 3 grupos de URLs repetidas.' })
          Object.assign(i.points_ai_bots, { earned: 0, detail: '0 de 7 robôs de IA de citação liberados.' })
          Object.assign(i.points_llms_txt, { evaluated: true, earned: 0, points: 0.5, detail: 'llms.txt ausente.' })
        },
        8: (d) => {
          d.severity = 'critical'
          const s = d.output.subchecagens
          s['8A'].achados = 4
          s['8C'].achados = 2
          det(d).achados = [
            ...(det(d).achados ?? []),
            { url: '/container-habitavel', tipo: 'nao_indexada', subchecagem: '8A', severidade: 'critical', gera_acao: true },
            { url: '/container-sobreteto', tipo: 'nao_indexada', subchecagem: '8A', severidade: 'critical', gera_acao: true },
            { url: '/container-frigorifico', tipo: 'erro_de_cobertura', subchecagem: '8A', severidade: 'critical', gera_acao: true },
            { url: '/container-escritorio', tipo: 'canonical_divergente', subchecagem: '8A', severidade: 'warning', gera_acao: true },
            { url: '/aluguel-container-bilheteria', tipo: 'cwv_ruim', subchecagem: '8C', severidade: 'warning', gera_acao: true },
            { url: '/container-almoxarifado', tipo: 'cwv_ruim', subchecagem: '8C', severidade: 'warning', gera_acao: true },
          ]
        },
        9: (d) => {
          d.severity = 'critical'
          const x = det(d)
          const ttfb = [1420, 980, 1310, 640, 1550, 1180, 720]
          x.noites = x.noites.map((n, i) => ({ ...n, ttfb_ms: ttfb[i], situacao: ttfb[i] > 800 ? 'lenta' : 'normal' }))
          x.recorrencia = { minimo: 3, janela: 7, noites_medidas: 7, noites_lentas: 5 }
          x.limite_ms = 800
          x.paginas = x.paginas.map((p, i) => (i < 4 ? { ...p, ttfb_ms: 1100 + i * 140 } : p))
          x.causas_provaveis = [{ tipo: 'cache', texto: 'Sem cache de página: cada visita monta a página de novo no servidor' }]
          d.detail.avg_ttfb_ms = '612.40'
          d.detail.ttfb_recurrent_issue = true
          Object.assign(d.output, { classificacao_ttfb: 'recorrente', decisao_recomendada: 'Encaminhar à infraestrutura (DevOps)', encaminhamento: 'Infraestrutura (DevOps)', noites_medidas: 7, noites_lentas: 5 })
        },
        10: (d) => {
          d.severity = 'critical'
          const x = det(d)
          x.captacao.formulario = 0
          x.achados = [...(x.achados ?? []), { tipo: 'formulario_zerado', subchecagem: '10A', severidade: 'critical', gera_acao: true }]
          x.alerta_lead_zerado = { aberto_em: '2026-11-12T09:00:00+00:00' }
        },
      },
    ),
  })

// ── 3. Tudo certo ─────────────────────────────────────────────────────────────
// Parte do típico e zera os problemas de todas as linhas. ⚠️ FICTÍCIO: tudo nos ajustes abaixo.
// Fica de fora (real em todos os projetos do homolog): 8D Backlinks "adiada".
const tudoCerto = () =>
  montar({
    ...base,
    secoesDeAcoes: [],
    analysis: comAjustes(
      { ...base.analysis, ...VISAO_GERAL_FICTICIA, status: 'great', index_final: 9.4, health_score: 96, health_score_partial: false },
      {
        1: (d) => {
          Object.assign(d, { score: '92.00', severity: 'ok' })
          d.detail.recommended_decision = 'keep'
          const x = det(d)
          x.etapa1_presenca.achados = []
          x.etapa1_presenca.cobertura = (x.etapa1_presenca.cobertura ?? []).map((c) => ({ ...c, situacao: 'completa', presente_no_h1: true, presente_no_title: true }))
          x.etapa3_canibalizacao.achados = []
          Object.assign(x.etapa2b_fora_estudo, { urls: [], fora_do_estudo: 0 })
          x.etapa5_aderencia.achados = []
        },
        2: (d) => {
          Object.assign(d, { score: '88.00', severity: 'ok', is_root_cause: false })
          const x = det(d)
          x.por_palavra = x.por_palavra.map((p) => ({ ...p, cobertura_semantica: 86, decisao_recomendada: null }))
          d.output.criticas = 0
          Object.assign(x.title_meta, { paginas_com_achado: 0, contagem: {} })
          Object.assign(x.confianca, { achados: [], contagem: {} })
          Object.assign(x.pdf, { relevantes: 0, contagem: {}, quebrados: [] })
        },
        3: (d) => {
          Object.assign(d, { score: '90.00', severity: 'ok' })
          const x = det(d)
          Object.assign(x.etapa3_sem_entrada, { total: 0, achados: [] })
          Object.assign(x.etapa4_so_template, { paginas_so_por_template: 0, pares_com_link_contextual: 148 })
          Object.assign(x.etapa5_profundidade, { julgada: true, profundidade_maxima: 3, inalcancaveis: [] })
        },
        4: (d) => {
          Object.assign(d, { score: '96.00', severity: 'ok' })
          d.output.paginas_com_acao = 0
          det(d).grupos = (det(d).grupos ?? []).filter((g) => !g.gera_acao)
        },
        5: (d) => {
          Object.assign(d, { score: '94.00', severity: 'ok' })
          Object.assign(d.output, { paginas_abaixo_da_regua: 0, paginas_ajuste: 0, paginas_otimizar: 0, paginas_criticas: 0 })
          Object.assign(d.detail, { avg_score_mobile: '92.00', avg_score_desktop: '98.00' })
          d.detail.opportunities = (d.detail.opportunities ?? []).map((o) => ({ ...o, gera_acao: false }))
        },
        6: (d) => {
          Object.assign(d, { score: '100.00', severity: 'ok' })
          d.output.paginas_com_acao = 0
          d.output.paginas_avaliadas = d.output.total_elegivel
          det(d).grupos = (det(d).grupos ?? []).filter((g) => !g.gera_acao)
        },
        7: (d) => {
          Object.assign(d, { score: '100.00', severity: 'ok' })
          const i = d.output.itens
          for (const k of Object.keys(i)) i[k].earned = i[k].points
          i.points_robots.detail = 'robots.txt presente; nenhuma página carrega arquivo bloqueado.'
          i.points_sitemap.detail = '0 problemas de limpeza em 73 URLs do sitemap.'
          Object.assign(i.points_llms_txt, { evaluated: true, detail: 'llms.txt presente.' })
        },
        8: (d) => {
          d.severity = 'ok'
          for (const k of ['8A', '8B', '8C']) d.output.subchecagens[k].achados = 0
          det(d).achados = []
        },
        9: (d) => {
          d.severity = 'ok'
          const x = det(d)
          const ttfb = [310, 290, 335, 280, 300, 320, 295]
          x.noites = x.noites.map((n, i) => ({ ...n, ttfb_ms: ttfb[i], situacao: 'normal' }))
          x.recorrencia = { minimo: 3, janela: 7, noites_medidas: 7, noites_lentas: 0 }
          x.limite_ms = 800
          Object.assign(d.output, { classificacao_ttfb: 'normal', decisao_recomendada: null, noites_medidas: 7, noites_lentas: 0 })
        },
        10: (d) => {
          d.severity = 'ok'
          const x = det(d)
          x.achados = []
          Object.assign(x.qualidade, { spam: 0, percentual: 0, por_motivo: {} })
          x.alerta_lead_zerado = null
        },
      },
    ),
  })

// ── 4. Estudo travado (RN-88) ─────────────────────────────────────────────────
// A D1 crítica trava a auditoria: as dimensões 2 a 10 não rodam neste ciclo. ⚠️ FICTÍCIO: a nota
// e a decisão da D1. Visto de verdade no homolog nos projetos 829 (set/2026) e 2389 (set/2026).
const estudoTravado = () => {
  const analysis = comAjustes(
    { ...base.analysis, ...VISAO_GERAL_FICTICIA, study_locked: true, health_score: null, health_score_partial: true },
    {
      1: (d) => {
        Object.assign(d, { score: '38.00', severity: 'critical', is_root_cause: true, blocks_audit: true })
        d.detail.recommended_decision = 'rebuild'
      },
    },
  )
  analysis.dimensions = analysis.dimensions.filter((d) => Number(d.dimension) === 1)
  // Execuções deste ciclo das dimensões 2 a 10 somem (não rodaram por causa da trava)
  const runs = base.runs.filter((r) => r.dimension === 1 || r.reference_month !== REF)
  return montar({ ...base, runs, analysis })
}

// ── 5. Não apurado ────────────────────────────────────────────────────────────
// Dimensões que rodaram mas não conseguiram medir, e linhas soltas sem dado. ⚠️ FICTÍCIO: os
// ajustes abaixo, que seguem os casos REAIS do homolog: D5 pulada (proj. 30, out/2026), D9 sem
// noites (proj. 16 e 30), briefing sem categorias (proj. 2380 e 2389), briefing indisponível (2380).
const naoApurado = () =>
  montar({
    ...base,
    analysis: comAjustes(
      { ...base.analysis, ...VISAO_GERAL_FICTICIA, health_score_partial: true },
      {
        1: (d) => {
          Object.assign(det(d).etapa5_aderencia, { categorias_avaliadas: 0, achados: [], motivo: 'O briefing não tem categoria classificada para comparar com o estudo.' })
        },
        2: (d) => {
          Object.assign(det(d).title_meta, { dado_indisponivel: true, motivo: 'A varredura não trouxe o HTML das páginas' })
        },
        5: (d) => {
          Object.assign(d, { score: null, status: 'skipped' })
          d.output.motivo = 'todas-as-paginas-indisponiveis'
        },
        6: (d) => {
          det(d).briefing_indisponivel = true
        },
        8: (d) => {
          d.status = 'skipped'
          for (const k of ['8A', '8B', '8C']) Object.assign(d.output.subchecagens[k], { situacao: 'nao_avaliada', motivo: 'sem-acesso-google', achados: 0 })
          det(d).achados = []
        },
        9: (d) => {
          det(d).paginas = det(d).paginas.map((p) => ({ ...p, situacao: 'sem_resposta', motivo: 'timeout', ttfb_ms: null }))
          d.detail.avg_ttfb_ms = null
        },
        10: (d) => {
          d.status = 'skipped'
          d.output.conta_no_score = false
          d.output.motivo = 'trafego-abaixo-do-minimo'
          det(d).captacao.trafego = 64
        },
      },
    ),
  })

// ── 6. Execução ───────────────────────────────────────────────────────────────
// Uma situação de execução por dimensão: D1 processando · D2 na fila · D3 falhou · D4 interrompida ·
// D5 faltam premissas · D6 nunca executada · as outras concluídas. ⚠️ FICTÍCIO: as execuções novas
// abaixo e a premissa da D5 (a lista de premissas obrigatórias da D5 é real: GET …/premissas?dimension=5).
// Estados REAIS vistos no homolog: falhou ("Tempo total esgotado (6h)", proj. 2380) e interrompida.
const execucao = () => {
  const agora = '2026-11-23T14:05:00+00:00'
  const ultimaDe = (n) => base.runs.filter((r) => r.dimension === n).sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))[0]
  const nova = (n, campos, estados) => {
    const r = clonar(ultimaDe(n))
    return {
      ...r,
      id: 900000 + n,
      created_at: agora,
      started_at: agora,
      finished_at: null,
      duration_s: null,
      error: null,
      triggered_by: 'Helena Costa',
      ...campos,
      stages: (r.stages ?? []).map((s, i) => ({ ...s, status: estados(i), finished_at: estados(i) === 'done' ? agora : null })),
    }
  }
  const novas = [
    nova(1, { status: 'running' }, (i) => (i < 2 ? 'done' : i === 2 ? 'running' : 'pending')),
    nova(2, { status: 'pending', started_at: null }, () => 'pending'),
    nova(3, { status: 'failed', error: 'Tempo total esgotado (6h)', finished_at: agora, duration_s: 21600 }, (i) => (i < 1 ? 'done' : i === 1 ? 'failed' : 'skipped')),
    nova(4, { status: 'cancelled', finished_at: agora, duration_s: 312 }, (i) => (i < 1 ? 'done' : 'skipped')),
  ]
  // D5: sem resultado neste ciclo, porque falta a chave do PageSpeed (premissa obrigatória)
  const runs = [...base.runs.filter((r) => r.dimension !== 6 && !(r.dimension === 5 && r.reference_month === REF)), ...novas]
  const analysis = { ...base.analysis, ...VISAO_GERAL_FICTICIA, dimensions: base.analysis.dimensions.filter((d) => ![5, 6].includes(Number(d.dimension))) }
  const premissas = { 5: [{ rotulo: 'Chave do PageSpeed Insights', detalhe: 'nenhuma chave cadastrada' }] }
  return montar({ ...base, runs, analysis, premissas })
}

// ── Poda por visão ───────────────────────────────────────────────────────────
// Típico: REAL (poda de 19/11/2026: 12 fracas de 57, 21,1%). Nas outras, ⚠️ FICTÍCIO em cima do real.
// Cada função devolve [achados-de-poda, analysis.peso_morto].
const podaReal = base.poda
const pesoDe = (p) => ({ pct: p.totais?.peso_morto_pct ?? null, fracas: p.totais?.fracas ?? null, avaliadas: p.totais?.avaliadas ?? null, status: p.status })

const PODA = {
  tipico: () => [podaReal, base.analysis.peso_morto],
  // Mais páginas fracas, com as três recomendações, quase-duplicatas e páginas fora da avaliação
  problema: () => {
    const p = clonar(podaReal)
    const dest = (c) => p.paginas.find((x) => x.decisao === 'melhorar' && x !== c)?.url
    p.paginas.forEach((x, i) => {
      if (i >= 2 && i < 5) Object.assign(x, { decisao: 'consolidar', consolidar_em: dest(x), quase_duplicata_de: dest(x), similaridade: 0.91 - i * 0.02 })
      if (i === 5 || i === 6) Object.assign(x, { decisao: 'remover', exige_confirmacao_cs: true })
    })
    // 62 páginas fracas (o real tem 12): cópias das reais com outro endereço, para a paginação aparecer (25 por página)
    const reais = p.paginas
    for (let k = 1; p.paginas.length < 62; k++) for (const x of reais) if (p.paginas.length < 62) p.paginas.push({ ...x, url: `${x.url}-${k + 1}`, acao: x.acao && { ...x.acao, id: x.acao.id * 100 + k } })
    const conta = (dec) => p.paginas.filter((x) => x.decisao === dec).length
    Object.assign(p.totais, { avaliadas: 120, fracas: 62, remover: conta('remover'), consolidar: conta('consolidar'), melhorar: conta('melhorar'), peso_morto_pct: 51.67, nao_avaliadas: { nova: 3, sem_html: 2, sem_texto: 0, fora_da_propriedade: 0 } })
    p.fontes.gsc_cobertura = 'parcial'
    return [p, pesoDe(p)]
  },
  // Nenhuma página fraca
  certo: () => {
    const p = clonar(podaReal)
    p.paginas = []
    Object.assign(p.totais, { fracas: 0, remover: 0, consolidar: 0, melhorar: 0, peso_morto_pct: 0 })
    return [p, pesoDe(p)]
  },
  // Estudo travado: a poda fica bloqueada (motivo e texto do homolog: "estudo-travado")
  travado: () => {
    const p = { status: 'unavailable', motivo: 'estudo-travado', paginas: [], totais: null }
    return [p, { status: 'unavailable' }]
  },
  // Rodou, mas nenhuma página pôde ser avaliada
  naoApurado: () => {
    const p = clonar(podaReal)
    p.paginas = []
    Object.assign(p.totais, { avaliadas: 0, fracas: 0, remover: 0, consolidar: 0, melhorar: 0, peso_morto_pct: null, nao_avaliadas: { nova: 6, sem_html: 51, sem_texto: 0, fora_da_propriedade: 0 } })
    return [p, { status: 'done', pct: null }]
  },
  // Processando agora (mostra os números da execução anterior)
  execucao: () => [{ ...podaReal, status: 'running' }, { status: 'running' }],
}

const comPoda = (chave, montarVisao) => () => {
  const r = montarVisao()
  const [poda, peso] = PODA[chave]()
  return { ...r, poda, analysis: { ...r.analysis, peso_morto: peso } }
}

export const VISOES = [
  { valor: 'tipico', rotulo: 'Típico', descricao: 'Projeto típico: mistura de críticas, atenção e OK (dados reais + Visão geral fictícia)', montar: comPoda('tipico', tipico) },
  { valor: 'problema', rotulo: 'Com problema', descricao: 'Todas as dimensões com problema em todas as linhas (FICTÍCIO)', montar: comPoda('problema', tudoComProblema) },
  { valor: 'certo', rotulo: 'Tudo certo', descricao: 'Todas as dimensões saudáveis, sem problemas (FICTÍCIO)', montar: comPoda('certo', tudoCerto) },
  { valor: 'travado', rotulo: 'Travado', descricao: 'Estudo crítico trava a auditoria das dimensões 2 a 10 (RN-88)', montar: comPoda('travado', estudoTravado) },
  { valor: 'naoApurado', rotulo: 'Não apurado', descricao: 'Dimensões e linhas que rodaram mas não conseguiram medir', montar: comPoda('naoApurado', naoApurado) },
  { valor: 'execucao', rotulo: 'Execução', descricao: 'Processando, na fila, falhou, interrompida, faltam premissas e nunca executada', montar: comPoda('execucao', execucao) },
]
