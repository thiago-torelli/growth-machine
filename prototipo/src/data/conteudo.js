// Aba Conteúdo — dados do protótipo (Thiago, 30/11/2026). Inventário do homolog: docs/conteudo-inventario.md
//
// O que é real × inventado:
//   - As 7 ações APROVADAS que geram texto são REAIS (GET /projects/30/analysis, ciclo nov/2026, com o nome
//     fictício): /container-adaptado-escritorio, /container-adaptado-lanchonete, /aluguel-container-bilheteria,
//     /container-dormitorio, /container-escritorio-banheiro, /container-frigorifico e /container-guarita.
//     Também são reais os textos das ações e os estados de 2 delas: /aluguel-container-bilheteria "pronta para
//     gerar" e /container-adaptado-escritorio "Falha na geração".
//   - ⚠️ FICTÍCIO: a ETAPA em que as outras 5 estão (em revisão, ajuste solicitado, gerando, enviada, falha
//     no envio) e todo o TEXTO GERADO. No homolog, nenhuma ação do projeto chegou a ter texto gerado.
//   - ⚠️ FICTÍCIO: 2 ações de PÁGINA NOVA, para mostrar a "Checagem de página nova" (liberar e "página já
//     existe"). No projeto 30, nenhuma ação aprovada passa por ela.
// Os termos e lacunas de cada ação são lidos da própria descrição real (o /analysis não manda o payload).

import { base } from './mock.js'

const DOMINIO = 'https://www.modularcontainers.com.br'

// ── da descrição real para o formato da Fila (payload.termos) ────────────────
const SEV = { CRITICA: 'critica', ALTA: 'alta', MEDIA: 'media', BAIXA: 'baixa' }
function decisaoDoTermo(intro) {
  if (/existe no site mas não aparece/i.test(intro)) return 'gerar_novo'
  if (/próxima do padrão/i.test(intro)) return 'ajustar'
  return 'complementar'
}
function termosDaDescricao(descricao) {
  return String(descricao)
    .split(/\n(?=▸ )/)
    .filter((b) => b.trim().startsWith('▸ '))
    .map((bloco) => {
      const [primeira, ...resto] = bloco.trim().split('\n')
      const intro = resto.find((l) => l.trim() && !/^(Situação|Cobertura|O que a SERP|Agente|Preservar)/.test(l.trim()) && !l.trim().startsWith('•')) ?? ''
      const lacunas = resto
        .map((l) => l.trim().match(/^•\s*\[(\w+)\]\s*(.+?)\s+—\s+(.+)$/))
        .filter(Boolean)
        .map(([, s, tema, sugestao]) => ({ tema, sugestao, severidade: SEV[s] ?? 'baixa' }))
      const agente = resto.find((l) => l.startsWith('Agente:'))
      return { termo: primeira.slice(2).trim(), decisao: decisaoDoTermo(intro), lacunas, justificativa: agente?.replace(/^Agente:\s*/, '') ?? null }
    })
}

const nomeD2 = base.secoesDeAcoes.find((s) => s.dimensao === 2)?.dimensao_nome ?? 'Conteúdo / Imagem / GEO'

function daAnalise(x, extra = {}) {
  const url = String(x.description).match(/https?:\/\/\S+?(?=\s|$)/)?.[0]
  return {
    id: x.id,
    dimensao: x.dimension,
    dimensao_nome: nomeD2,
    prioridade: null,
    descricao: x.description,
    severidade: x.severity,
    local: url ?? x.location,
    gera_no_mpi_plus: true,
    payload: { tipo: 'conteudo_por_pagina', url_da_pagina: url, termos: termosDaDescricao(x.description) },
    estado: 'approved',
    aprovado_por: 'Ana Ribeiro', // ⚠️ FICTÍCIO: o /analysis não diz quem aprovou
    decidido_em: x.approved_at ?? '2026-11-20T10:12:00',
    ...extra,
  }
}

// ── texto gerado de exemplo (⚠️ FICTÍCIO) ────────────────────────────────────
let seqBloco = 0
const b = (nivel, texto, aprovado = false) => ({ id: `bl${++seqBloco}`, nivel, texto, aprovado })

const TEXTOS = {
  lanchonete: {
    titulo: null, // real (projeto 829): o MPI Plus devolve title e meta vazios
    meta_description: null,
    blocos: () => [
      b('h2', 'Container adaptado para lanchonete', true),
      b('p', 'O container adaptado para lanchonete é uma forma rápida de abrir um ponto de venda de alimentos. A estrutura chega pronta, com instalações elétricas e hidráulicas, e pode ser levada para outro endereço quando o negócio mudar de lugar.', true),
      b('h2', 'Vantagens em relação a outros modelos'),
      b('p', 'Comparado a um food truck, o container oferece mais área de preparo e de atendimento. Comparado a uma construção de alvenaria, fica pronto em semanas, sem obra no local, e mantém o valor de revenda.'),
      b('li', 'Montagem em até 30 dias após a aprovação do projeto'),
      b('li', 'Estrutura em aço com tratamento contra corrosão'),
      b('li', 'Layout interno desenhado para o cardápio do cliente'),
      b('h2', 'Quanto custa montar uma lanchonete em container'),
      b('p', 'O investimento depende do tamanho (20 ou 40 pés), do acabamento e dos equipamentos incluídos. A Modular Containers envia o orçamento detalhado depois de entender o cardápio e o volume de atendimento previsto.'),
      b('h2', 'Equipamentos essenciais'),
      b('p', 'Uma lanchonete em container costuma ter chapa, fritadeira, coifa com exaustão, bancada em inox, pia com água quente e fria, e espaço para refrigeradores. Todos são posicionados no projeto para respeitar as normas da vigilância sanitária.'),
    ],
    imagens: [{ arquivo: 'container-lanchonete-fachada.jpg', alt: 'Container adaptado para lanchonete com balcão de atendimento aberto' }, { arquivo: 'container-lanchonete-interno.jpg', alt: '' }],
  },
  frigorifico: {
    titulo: null, // real (projeto 829): o MPI Plus devolve title e meta vazios
    meta_description: null,
    blocos: () => [
      b('h2', 'Container frigorífico', true),
      b('p', 'O container frigorífico é uma câmara fria móvel: mantém a temperatura entre -25 °C e +25 °C e pode ser instalado em qualquer terreno plano, com uma ligação de energia.', true),
      b('h2', 'Quem usa container frigorífico', true),
      b('p', 'Frigoríficos, distribuidoras de alimentos, indústrias farmacêuticas e eventos que precisam de estoque refrigerado temporário.', true),
      b('h2', 'Comprar ou alugar', true),
      b('p', 'A Modular Containers vende e aluga containers frigoríficos de 20 e 40 pés, com manutenção do equipamento de refrigeração incluída no contrato de locação.', true),
    ],
    imagens: [{ arquivo: 'container-frigorifico.jpg', alt: 'Container frigorífico branco de 40 pés' }],
  },
  guarita: {
    titulo: null, // real (projeto 829): o MPI Plus devolve title e meta vazios
    meta_description: null,
    blocos: () => [
      b('h2', 'Container guarita', true),
      b('p', 'A guarita em container é usada em portarias de obras, condomínios, estacionamentos e indústrias. Chega pronta, com janelas amplas, ar-condicionado e banheiro opcional.', true),
      b('h2', 'Locação ou venda', true),
      b('p', 'Para obras com prazo definido, a locação costuma sair mais em conta. Para uso permanente, a compra evita o custo mensal e permite personalizar o acabamento.', true),
    ],
    imagens: [],
  },
}

function asset({ texto, estado, rodada = 1, versao = 1, origem = 'generated', trilha = [], liberacao = null, ajuste = null }) {
  const t = texto ? TEXTOS[texto] : null
  return {
    estado,
    rodada,
    versao: { numero: versao, origem },
    conteudo: t ? { titulo: t.titulo, meta_description: t.meta_description, blocos: t.blocos(), imagens: t.imagens } : null,
    trilha,
    versoes: Array.from({ length: versao }, (_, i) => ({ numero: i + 1, origem: i === 0 ? 'generated' : origem, criada_por: i === 0 ? 'MPI Plus' : 'Ana Ribeiro', criada_em: '2026-11-24T14:20:00' })),
    liberacao,
    ajuste,
    bloco_em_regeracao: null,
  }
}

// O "trabalho" de cada ação na aba Conteúdo: checagem de página nova (portao), geração e texto (asset).
// modo: 'gerar' (página nova) · 'complementar' (página existente) · 'refazer' (depois de um ajuste)
const ETAPAS_INICIAIS = {
  // REAL: aprovada, pronta para gerar
  679: { modo: 'complementar', portao: null, geracao: { asset_status: null, product_context: '' }, asset: null },
  // REAL: aprovada, a geração falhou no MPI Plus (o "product_context" real era um texto de teste; trocado)
  676: { modo: 'complementar', portao: null, geracao: { asset_status: 'generation_failed', product_context: 'Container de 20 pés com ar-condicionado, isolamento termoacústico e duas tomadas por estação de trabalho.' }, asset: asset({ estado: 'generation_failed', rodada: 0 }) },
  // ⚠️ FICTÍCIO: em revisão, 2 blocos já aprovados
  677: {
    modo: 'complementar',
    portao: null,
    geracao: { asset_status: 'in_review', product_context: 'Containers de 20 e 40 pés, com coifa, bancada em inox e instalação elétrica trifásica.' },
    asset: asset({ texto: 'lanchonete', estado: 'in_review', trilha: [{ evento: 'version_created', quem: 'MPI Plus', quando: '2026-11-24T14:20:00' }, { evento: 'block_approved', quem: 'Ana Ribeiro', quando: '2026-11-25T09:05:00' }, { evento: 'block_approved', quem: 'Ana Ribeiro', quando: '2026-11-25T09:06:00' }] }),
  },
  // ⚠️ FICTÍCIO: ajuste solicitado → volta para gerar ("Refazer")
  680: {
    modo: 'refazer',
    portao: null,
    geracao: { asset_status: 'changes_requested', product_context: '' },
    asset: asset({ estado: 'changes_requested', ajuste: { pedido_por: 'Ana Ribeiro', pedido_em: '2026-11-26T16:40:00', motivo: 'O texto ficou genérico: faltou a tabela de preços por tamanho e as opções de personalização que a SERP mostra.' }, trilha: [{ evento: 'version_created', quem: 'MPI Plus', quando: '2026-11-25T11:00:00' }, { evento: 'changes_requested', quem: 'Ana Ribeiro', quando: '2026-11-26T16:40:00' }] }),
  },
  // ⚠️ FICTÍCIO: gerando agora
  682: { modo: 'complementar', portao: null, geracao: { asset_status: 'generating', product_context: 'Escritório em container com banheiro acoplado, de 20 ou 40 pés.' }, asset: asset({ estado: 'generating', rodada: 1 }) },
  // ⚠️ FICTÍCIO: aprovado e enviado ao MPI Plus
  683: {
    modo: 'complementar',
    portao: null,
    geracao: { asset_status: 'approved', sync_status: 'sent', product_context: '' },
    asset: asset({ texto: 'frigorifico', estado: 'approved', versao: 2, origem: 'manual_edit', liberacao: { aprovado_por: 'Ana Ribeiro', aprovado_em: '2026-11-25T15:32:00', sync_status: 'sent' }, trilha: [{ evento: 'version_created', quem: 'MPI Plus', quando: '2026-11-24T10:00:00' }, { evento: 'block_edited', quem: 'Ana Ribeiro', quando: '2026-11-25T15:20:00' }, { evento: 'approved', quem: 'Ana Ribeiro', quando: '2026-11-25T15:32:00' }] }),
  },
  // ⚠️ FICTÍCIO: aprovado, mas o envio ao MPI Plus falhou
  684: {
    modo: 'complementar',
    portao: null,
    geracao: { asset_status: 'approved', sync_status: 'failed', product_context: '' },
    asset: asset({ texto: 'guarita', estado: 'approved', liberacao: { aprovado_por: 'Ana Ribeiro', aprovado_em: '2026-11-27T10:02:00', sync_status: 'failed' }, trilha: [{ evento: 'version_created', quem: 'MPI Plus', quando: '2026-11-26T09:00:00' }, { evento: 'approved', quem: 'Ana Ribeiro', quando: '2026-11-27T10:02:00' }] }),
  },
}

// ⚠️ FICTÍCIO: 2 ações de página nova (passam pela checagem de página nova)
const PAGINAS_NOVAS = [
  {
    acao: {
      id: 'ct-nova-1',
      dimensao: 2,
      dimensao_nome: nomeD2,
      prioridade: null,
      descricao: 'Criar página para "Container para feira e eventos" — 1 texto.\n\n▸ Container para feira e eventos\nO site não tem página para "Container para feira e eventos". Criar uma página nova para a busca.\nSituação: NÃO aparece entre os primeiros colocados desta busca.\nCobertura semântica: 0% (crítica)\n\nAgente: Nenhuma página do site responde a esta busca, que tem volume relevante na região do cliente. Recomendação: criar uma página nova.',
      severidade: 'high',
      local: 'Palavra: Container para feira e eventos',
      gera_no_mpi_plus: true,
      payload: { tipo: 'conteudo_por_pagina', url_da_pagina: null, termos: [{ termo: 'Container para feira e eventos', decisao: 'gerar_novo', lacunas: [], justificativa: 'Nenhuma página do site responde a esta busca, que tem volume relevante na região do cliente. Recomendação: criar uma página nova.' }] },
      estado: 'approved',
      aprovado_por: 'Ana Ribeiro',
      decidido_em: '2026-11-21T09:30:00',
    },
    trabalho: {
      modo: 'gerar',
      portao: { exige: true, estado: 'awaiting_analyst', pagina_existente: { status: 'free' }, briefing: { status: 'verified' }, volume: { liberadas_no_mes: 2, limite: 5, aviso: false }, liberacao: null },
      geracao: { asset_status: null, product_context: '' },
      asset: null,
    },
  },
  {
    acao: {
      id: 'ct-nova-2',
      dimensao: 2,
      dimensao_nome: nomeD2,
      prioridade: null,
      descricao: 'Criar página para "Container para canteiro de obras" — 1 texto.\n\n▸ Container para canteiro de obras\nO site não tem página para "Container para canteiro de obras". Criar uma página nova para a busca.\nSituação: NÃO aparece entre os primeiros colocados desta busca.\nCobertura semântica: 0% (crítica)',
      severidade: 'medium',
      local: 'Palavra: Container para canteiro de obras',
      gera_no_mpi_plus: true,
      payload: { tipo: 'conteudo_por_pagina', url_da_pagina: null, termos: [{ termo: 'Container para canteiro de obras', decisao: 'gerar_novo', lacunas: [], justificativa: null }] },
      estado: 'approved',
      aprovado_por: 'Ana Ribeiro',
      decidido_em: '2026-11-21T09:34:00',
    },
    trabalho: {
      modo: 'gerar',
      portao: {
        exige: true,
        estado: 'blocked',
        pagina_existente: { status: 'taken', url: `${DOMINIO}/container-alojamento-obra`, semelhanca: 82, origem: 'contracted_keyword', referencia: 'Container alojamento obra' },
        // a ação "Melhorar a página existente" é REAL: está em Pendentes na Fila (id 688)
        acao_de_melhoria: { id: 688, estado: 'pending' },
      },
      geracao: { asset_status: null, product_context: '' },
      asset: null,
    },
  },
]

const reais = (base.analysis?.actions ?? []).filter((x) => x.generates_in_mpi_plus && x.state === 'approved').map((x) => daAnalise(x))

// Ações aprovadas que já estão na aba Conteúdo quando o protótipo abre
export const acoesConteudo = [...PAGINAS_NOVAS.map((p) => p.acao), ...reais]
export const trabalhoInicial = {
  ...Object.fromEntries(PAGINAS_NOVAS.map((p) => [p.acao.id, p.trabalho])),
  ...ETAPAS_INICIAIS,
}

// Trabalho de uma ação aprovada agora na Fila (ainda sem nada: pronta para gerar)
export function trabalhoNovo(a) {
  return { modo: a.geracao?.modo ?? 'complementar', portao: null, geracao: { asset_status: null, product_context: '' }, asset: null }
}

// Texto que o "MPI Plus" devolve no protótipo ao clicar em Gerar (⚠️ FICTÍCIO, montado a partir dos termos)
export function textoGerado(a) {
  const termos = a.payload?.termos ?? []
  const principal = termos[0]?.termo ?? 'Container'
  const blocos = [
    b('h2', principal),
    b('p', `A Modular Containers fabrica e aluga ${principal.toLowerCase()} sob medida, com projeto, montagem e entrega em todo o estado. A estrutura chega pronta para uso, com instalações elétricas e acabamento interno.`),
  ]
  for (const t of termos.slice(0, 3)) {
    for (const l of (t.lacunas ?? []).slice(0, 2)) {
      // subtítulo a partir da sugestão: "Incluir uma seção detalhando as aplicações do X." → "Aplicações do X"
      const sub = l.sugestao
        .replace(/^(Adicionar|Incluir|Criar|Expandir|Comparar|Implementar)\s+((uma|um|as|os|o|a)\s+)?/i, '')
        .replace(/^(seção|bloco|tabela|lista|guia)\s+((que\s+)?(detalhando|destacando|descrevendo|explicando|apresenta|explique|descreva|destaque|com|sobre|de)\s+)?/i, '')
        .replace(/^(as|os|o|a)\s+(diversas\s+|diferentes\s+|principais\s+)?/i, '')
        .split(/[,.;]| e (exemplos|informações|detalhes)/)[0]
        .trim()
      blocos.push(b('h2', sub.charAt(0).toUpperCase() + sub.slice(1)))
      blocos.push(b('p', `Texto gerado para cobrir: ${l.tema.replace(/\.$/, '')}. A versão final traz exemplos, medidas e condições comerciais da Modular Containers.`))
    }
  }
  if (blocos.length === 2) blocos.push(b('h2', 'Perguntas frequentes'), b('li', 'Qual o prazo de entrega?'), b('li', 'É possível alugar em vez de comprar?'))
  return {
    titulo: null,
    meta_description: null,
    blocos,
    imagens: [{ arquivo: `${principal.toLowerCase().replace(/\s+/g, '-')}.jpg`, alt: '' }],
  }
}
