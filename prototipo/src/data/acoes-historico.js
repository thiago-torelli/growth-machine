// ⚠️ DADOS FICTÍCIOS — Fila de Ações fora de "Pendentes" (pedido do Thiago, 27/11/2026).
//
// Por que existe: a API do homolog só devolve as ações do filtro ativo, e a captura do projeto 30 tem
// apenas o filtro Pendentes. Das outras, sabemos só as CONTAGENS (resumo de nov/2026): 7 aprovadas,
// 30 resolvidas (28 delas "a confirmar"), 0 descartadas, 0 aguardando CS e 0 levadas.
// Aqui elas são INVENTADAS a partir de ações reais (cópias de pendentes do projeto 30), seguindo os
// campos e as regras do homolog (docs/fila-de-acoes-inventario.md: "Campos de cada ação" e "Fluxos").
//
// O que é real × inventado:
//   - nov/2026 (análise vigente, 1774): as pendentes são REAIS. Aprovadas (7) e resolvidas (30, sendo
//     28 "Confirmar se resolveu") seguem as contagens reais, com as prioridades que faltam na fila real
//     (P1–P9, P31, P37–P56, P60–P66 = 37 buracos = 7 + 30). As 3 descartadas são INVENTADAS (o real é 0),
//     para a aba não ficar vazia.
//   - out, set, ago e jul/2026 (ciclos reais do seletor de análise): tudo inventado. As "levadas" de
//     set (10) e out (2) são as mesmas ações que hoje aparecem como pendentes "Referente à análise
//     anterior" (campo `veio_de` real).
//   - Das 28 "a confirmar" de nov, 6 foram CONCLUÍDAS PELO EXECUTOR (validar entrega / devolver ao
//     executor); 1 delas pelo próprio usuário logado, para mostrar a dupla checagem.
//   - Nomes de quem decidiu: os 10 analistas fictícios de teste (analistas-teste.js).
//   - Datas, motivos de descarte e observações: inventados, no formato dos exemplos do homolog.
//
// Cada ação ganha `historico` (o que GET /actions/:id/decisions devolveria: uma linha por decisão,
// com estado, quem, quando e o motivo) e `_ciclo` (id da análise a que pertence — só do protótipo).

import { ANALISTAS_TESTE } from './analistas-teste.js'

// gerador pseudoaleatório com semente: os dados ficam iguais a cada recarga
function sorteador(semente) {
  let s = semente
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648
    return s / 2147483648
  }
}

const NOMES = ANALISTAS_TESTE.map((a) => a.name)

// Ciclos do seletor de análise (reais) + dia da execução de cada análise (nov é real: 19/11; os outros, inventados)
const CICLOS = [
  { id: 1769, ref: '2026-10-01', dia: 20, validadas: 24, descartadas: 4, levadas: 'out' },
  { id: 697, ref: '2026-09-01', dia: 18, validadas: 19, descartadas: 3, levadas: 'set' },
  { id: 5, ref: '2026-08-01', dia: 19, validadas: 15, descartadas: 2 },
  { id: 72, ref: '2026-07-01', dia: 18, validadas: 11, descartadas: 1 },
]

// Motivos de descarte (formato do exemplo do homolog: "Ex.: falso positivo — as páginas atendem intenções diferentes.")
function motivoDescarte(a, r) {
  const tipo = a.payload?.tipo
  const porTipo = {
    title_meta: ['O title atual foi escolhido pelo cliente para uma campanha — manter até o fim do ano.', 'Falso positivo — o title tem 58 caracteres no site; a auditoria leu uma versão antiga.'],
    conteudo_por_pagina: ['O cliente deixou de oferecer esse modelo; a página vai sair do ar no próximo mês.', 'O termo não é prioridade do cliente neste semestre (combinado na reunião de briefing).'],
    poda: ['A página é usada em anúncio pago e não pode ser alterada agora.', 'Página institucional pedida pelo cliente; manter mesmo com pouco tráfego.'],
    pdf: ['O PDF é o catálogo oficial do fornecedor; o cliente não pode editar.'],
    confianca: ['O cliente não quer expor o nome dos autores; vamos tratar com fontes no texto.'],
  }
  const geral = ['Falso positivo — conferi na página e o problema não existe.', 'Falso positivo — as páginas atendem intenções diferentes.', 'A lentidão vem do chat do cliente, que não pode ser removido do site.']
  const lista = porTipo[tipo] ?? geral
  return lista[Math.floor(r() * lista.length)]
}

const OBSERVACOES = ['Conferi na página — a correção está no ar.', 'Texto publicado; conferido no site.', 'Conferi no site — o title novo já aparece.', null, null, 'Validado com o print do executor.']

const dois = (n) => String(n).padStart(2, '0')
// data ISO dentro do mês de `ref` (ou do mês seguinte, com `mesSeguinte`)
function data(ref, dia, hora, mesSeguinte = false) {
  let [ano, mes] = ref.split('-').map(Number)
  if (mesSeguinte) {
    mes += 1
    if (mes > 12) {
      mes = 1
      ano += 1
    }
  }
  return `${ano}-${dois(mes)}-${dois(Math.min(dia, 28))}T${dois(hora)}:${dois((dia * 7 + hora * 13) % 60)}:00`
}
const proximoMes = (ref) => data(ref, 1, 0, true).slice(0, 10)
function mesAnterior(ref) {
  const [ano, mes] = ref.split('-').map(Number)
  return mes === 1 ? `${ano - 1}-12-01` : `${ano}-${dois(mes - 1)}-01`
}

// Cópia de uma ação real, com id novo e o estado inventado
function copia(a, extra) {
  return { ...structuredClone(a), veio_de: null, levada_para: null, sumiu_da_auditoria: false, decisoes: 0, ...extra }
}

// Uma ação por bloco (a API devolve blocos por página); mantém a página do bloco original
function emBlocos(lista, blocoDe) {
  return lista.map((a) => {
    const b = blocoDe.get(a.__origem) ?? {}
    return { id: `b-${a.id}`, titulo: b.titulo ?? null, subtitulo: b.subtitulo ?? null, tipo: 'isolated_item', prioridade: a.prioridade, acoes: [a] }
  })
}

// Junta blocos nas seções por dimensão, no formato da API (secoes[].blocos[].acoes[])
function emSecoes(blocos, nomes) {
  const porDim = new Map()
  for (const b of blocos) {
    const d = b.acoes[0].dimensao
    if (!porDim.has(d)) porDim.set(d, [])
    porDim.get(d).push(b)
  }
  return [...porDim.entries()]
    .sort((x, y) => x[0] - y[0])
    .map(([d, bs]) => ({ dimensao: d, dimensao_nome: nomes.get(d), titulo: `${d} · ${nomes.get(d)}`, blocos: bs.sort((x, y) => x.prioridade - y.prioridade) }))
}

// ── estados ──────────────────────────────────────────────────────────────────
function aprovada(a, ref, dia, r) {
  const quem = NOMES[Math.floor(r() * NOMES.length)]
  const em = data(ref, dia + 1 + Math.floor(r() * 6), 9 + Math.floor(r() * 8))
  return { estado: 'approved', aprovado_por: quem, decidido_em: em, decisoes: 1, historico: [{ estado: 'approved', por: quem, em }] }
}

function resolvida(a, ref, dia, r, confirmada) {
  // aprovada no mês anterior; a auditoria desta análise não achou mais o problema
  const ap = { estado: 'approved', por: NOMES[Math.floor(r() * NOMES.length)], em: data(mesAnterior(ref), 3 + Math.floor(r() * 20), 10 + Math.floor(r() * 6)) }
  ap.aprovado_por = ap.por
  ap.historico = [{ estado: 'approved', por: ap.por, em: ap.em }]
  const auditoria = { estado: 'pending_validation', por: 'Auditoria', em: data(ref, dia, 4), motivo: 'O problema não apareceu na auditoria desta análise.' }
  const base = { aprovado_por: ap.aprovado_por, sumiu_da_auditoria: true, evolucao_sugerida: a.payload?.tipo === 'conteudo_por_pagina' }
  if (!confirmada) return { ...base, estado: 'pending_validation', decidido_em: ap.historico[0].em, decisoes: 2, historico: [...ap.historico, auditoria] }
  const quem = NOMES[Math.floor(r() * NOMES.length)]
  const em = data(ref, dia + 2 + Math.floor(r() * 5), 11 + Math.floor(r() * 6))
  const obs = OBSERVACOES[Math.floor(r() * OBSERVACOES.length)]
  return { ...base, estado: 'validated', decidido_em: em, observacao: obs, decisoes: 3, historico: [...ap.historico, auditoria, { estado: 'validated', por: quem, em, motivo: obs }] }
}

// Concluída pelo executor (Fila de Execução): fica "Confirmar se resolveu" esperando o analista
// validar a entrega (homolog: pending_validation + concluida_pelo_executor). `conclusoes` = o que
// GET /actions/:id/decisions devolve junto com as decisões ("Conclusões do executor").
// `quem` = { id, nome }; quando é o usuário logado, o homolog não deixa ele mesmo validar (dupla checagem).
function concluida(a, ref, dia, r, quem) {
  const ap = { por: NOMES[Math.floor(r() * NOMES.length)], em: data(ref, dia + 1 + Math.floor(r() * 3), 9 + Math.floor(r() * 6)) }
  const em = data(ref, dia + 4 + Math.floor(r() * 3), 10 + Math.floor(r() * 7))
  const obs = ['Title e description trocados e publicados.', 'Texto publicado na página.', 'Corrigido no template e publicado.', null][Math.floor(r() * 4)]
  const url = a.payload?.url_da_pagina ?? a.payload?.urls?.[0] ?? null
  return {
    estado: 'pending_validation',
    aprovado_por: ap.por,
    concluida_pelo_executor: true,
    concluido_por: quem.id,
    concluido_por_nome: quem.nome,
    decidido_em: em,
    decisoes: 1,
    conclusoes: [{ id: `c-${a.id}`, concluido_por_nome: quem.nome, concluido_em: em, origem_rotulo: 'Fila de Execução', url, observacao: obs, da_propria_acao: true }],
    historico: [{ estado: 'approved', por: ap.por, em: ap.em }],
  }
}

function descartada(a, ref, dia, r) {
  const quem = NOMES[Math.floor(r() * NOMES.length)]
  const em = data(ref, dia + 1 + Math.floor(r() * 7), 9 + Math.floor(r() * 8))
  const motivo = motivoDescarte(a, r)
  return { estado: 'discarded', justificativa: motivo, descartado_por_nome: quem, descartado_em: em, decidido_em: em, decisoes: 1, historico: [{ estado: 'discarded', por: quem, em, motivo }] }
}

function levada(ref, destinoRef) {
  const em = data(ref, 28, 23)
  return { estado: 'carried_over', levada_para: { reference_month: destinoRef }, decisoes: 1, historico: [{ estado: 'carried_over', por: 'Sistema', em, motivo: 'Não foi concluída nesta análise: foi levada para a seguinte.' }] }
}

// ── montagem ─────────────────────────────────────────────────────────────────
// `pendentes` = resposta real de GET /projects/:id/actions (filtro Pendentes), já com as ações de exemplo.
export function montarFilaPorCiclo(pendentes, ciclos, usuario = null) {
  const secoesReais = pendentes?.secoes ?? []
  const nomes = new Map(secoesReais.map((s) => [s.dimensao, s.dimensao_nome]))
  const blocoDe = new Map()
  const reais = []
  for (const s of secoesReais)
    for (const b of s.blocos)
      for (const a of b.acoes) {
        if (String(a.id).startsWith('exemplo')) continue
        blocoDe.set(a.id, b)
        reais.push(a)
      }
  // modelos variados: alterna dimensões para não ficar tudo da D2
  const porDim = new Map()
  for (const a of reais) {
    if (!porDim.has(a.dimensao)) porDim.set(a.dimensao, [])
    porDim.get(a.dimensao).push(a)
  }
  // sorteia a dimensão (todas com a mesma chance) e pega a próxima ação real dela, em rodízio
  const dims = [...porDim.keys()]
  const vez = new Map(dims.map((d) => [d, 0]))
  const rm = sorteador(30)
  // `usados`: a mesma ação real não se repete dentro de uma análise
  let usados = new Set()
  const proximoModelo = () => {
    for (let tentativa = 0; tentativa < 200; tentativa++) {
      const d = dims[Math.floor(rm() * dims.length)]
      const lista = porDim.get(d)
      const i = vez.get(d)
      vez.set(d, i + 1)
      const m = lista[i % lista.length]
      if (!usados.has(m.id)) {
        usados.add(m.id)
        return m
      }
    }
    return reais.find((a) => !usados.has(a.id)) ?? reais[0]
  }
  let seq = 0
  const nova = (modelo, ciclo, prioridade, estado) => ({ ...copia(modelo, { id: `h${++seq}`, prioridade, _ciclo: ciclo }), __origem: modelo.id, ...estado })

  // nov/2026 (vigente): pendentes reais + 7 aprovadas + 30 resolvidas (28 a confirmar) + 3 descartadas
  const vigente = ciclos[0]
  const r = sorteador(1774)
  const buracos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 31, ...Array.from({ length: 20 }, (_, i) => 37 + i), 60, 61, 62, 63, 64, 65, 66]
  const extrasNov = buracos.map((p, i) => {
    const m = proximoModelo()
    if (i < 7) return nova(m, vigente.id, p, aprovada(m, vigente.reference_month, 19, r))
    // 6 das 28 "a confirmar" foram concluídas pelo executor (a 1ª, pelo próprio usuário logado)
    if (i < 13) {
      const quem = i === 7 && usuario ? { id: usuario.id, nome: usuario.name } : { id: 9100 + i, nome: NOMES[(i * 3) % NOMES.length] }
      return nova(m, vigente.id, p, concluida(m, vigente.reference_month, 19, r, quem))
    }
    return nova(m, vigente.id, p, resolvida(m, vigente.reference_month, 19, r, i >= 35)) // as 2 últimas já confirmadas
  })
  for (let i = 0; i < 3; i++) {
    const m = proximoModelo()
    extrasNov.push(nova(m, vigente.id, 116 + i, descartada(m, vigente.reference_month, 19, r)))
  }
  const blocosNov = emBlocos(extrasNov, blocoDe)
  const secoesNov = secoesReais.map((s) => ({ ...s, blocos: s.blocos.map((b) => ({ ...b, acoes: b.acoes.map((a) => ({ ...a, _ciclo: vigente.id })) })) }))
  for (const b of blocosNov) {
    const d = b.acoes[0].dimensao
    let s = secoesNov.find((x) => x.dimensao === d)
    if (!s) {
      s = { dimensao: d, dimensao_nome: nomes.get(d), titulo: `${d} · ${nomes.get(d)}`, blocos: [] }
      secoesNov.push(s)
    }
    s.blocos = [...s.blocos, b]
  }

  // ciclos anteriores: resolvidas confirmadas + descartadas + levadas (só leitura)
  const veioDe = (mes) => reais.filter((a) => a.veio_de?.reference_month === mes)
  const anteriores = CICLOS.map((c) => {
    const rc = sorteador(c.id)
    // as levadas são ações reais fixas: não podem aparecer de novo como resolvidas no mesmo mês
    usados = new Set(c.levadas ? veioDe(c.ref).map((a) => a.id) : [])
    const acoes = []
    let p = 1
    for (let i = 0; i < c.validadas; i++) {
      const m = proximoModelo()
      acoes.push(nova(m, c.id, p++, resolvida(m, c.ref, c.dia, rc, true)))
    }
    for (let i = 0; i < c.descartadas; i++) {
      const m = proximoModelo()
      acoes.push(nova(m, c.id, p++, descartada(m, c.ref, c.dia, rc)))
    }
    if (c.levadas) for (const m of veioDe(c.ref)) acoes.push(nova(m, c.id, p++, levada(c.ref, proximoMes(c.ref))))
    return { id: c.id, reference_month: c.ref, secoes: emSecoes(emBlocos(acoes, blocoDe), nomes) }
  })

  return [{ id: vigente.id, reference_month: vigente.reference_month, vigente: true, secoes: secoesNov }, ...anteriores.filter((c) => ciclos.some((x) => x.id === c.id))]
}
