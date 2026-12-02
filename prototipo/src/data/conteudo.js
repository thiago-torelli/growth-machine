// Aba Conteúdo — dados do protótipo (Thiago, 30/11/2026). Inventário do homolog: docs/conteudo-inventario.md
//
// O que é real × inventado:
//   - As 7 ações APROVADAS que geram texto são REAIS (GET /projects/30/analysis, ciclo nov/2026, com o nome
//     fictício): /container-adaptado-escritorio, /container-adaptado-lanchonete, /aluguel-container-bilheteria,
//     /container-dormitorio, /container-escritorio-banheiro, /container-frigorifico e /container-guarita.
//     Também são reais os textos das ações e os estados de 2 delas: /aluguel-container-bilheteria "pronta para
//     gerar" e /container-adaptado-escritorio "Falha na geração".
//   - ⚠️ FICTÍCIO: a ETAPA em que as outras 5 estão (em revisão, ajuste solicitado, gerando e 2 enviadas
//     para a Fila de Execução) e todo o TEXTO GERADO. No homolog, nenhuma ação do projeto chegou a ter texto gerado.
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
  // ── textos dos EXEMPLOS EXTRAS (⚠️ FICTÍCIO, pedido do Thiago em 02/12/2026 para testar mais) ──
  salaDeAula: {
    titulo: null,
    meta_description: null,
    blocos: () => [
      b('h2', 'Container sala de aula'),
      b('p', 'A sala de aula em container atende escolas em reforma, cursos técnicos e projetos sociais que precisam de espaço rápido. Cabe uma turma de até 30 alunos no modelo de 40 pés.'),
      b('h2', 'Conforto térmico e acústico'),
      b('p', 'As paredes recebem isolamento termoacústico, e o ar-condicionado é dimensionado para a turma cheia. O barulho da rua não atrapalha a aula.'),
      b('h2', 'Acessibilidade'),
      b('li', 'Rampa de acesso com corrimão'),
      b('li', 'Porta com 90 cm de largura'),
      b('li', 'Banheiro adaptado opcional'),
    ],
    imagens: [{ arquivo: 'container-sala-de-aula.jpg', alt: 'Sala de aula montada dentro de um container de 40 pés' }],
  },
  // Texto LONGO (28 blocos), como os textos reais do projeto 829 (29 e 30 blocos)
  refeitorio: {
    titulo: null,
    meta_description: null,
    blocos: () => [
      b('h2', 'Container refeitório para obras e indústrias'),
      b('p', 'O refeitório em container leva conforto para a hora da refeição em canteiros de obras, fazendas e indústrias afastadas. A estrutura chega pronta, com mesas, bancos, pias e tomadas para micro-ondas.'),
      ...['Capacidade por tamanho', 'Itens que vêm de fábrica', 'Normas que o refeitório atende', 'Instalação no canteiro', 'Manutenção e limpeza', 'Comprar ou alugar'].flatMap((h, i) => [
        b('h3', h),
        b('p', `Parágrafo ${i + 1} do texto gerado sobre "${h.toLowerCase()}". Explica o assunto com medidas, prazos e exemplos de clientes que usam o refeitório em container.`),
        b('li', `Primeiro ponto sobre ${h.toLowerCase()}`),
        b('li', `Segundo ponto sobre ${h.toLowerCase()}`),
      ]),
      b('h2', 'Peça um orçamento'),
      b('p', 'Informe o número de pessoas por turno e o local da obra. A Modular Containers responde com o modelo indicado e o prazo de entrega.'),
    ],
    imagens: [{ arquivo: 'refeitorio-container-interno.jpg', alt: 'Refeitório em container com mesas e bancos' }, { arquivo: 'refeitorio-container-externo.jpg', alt: '' }],
  },
  vestiario: {
    titulo: null,
    meta_description: null,
    blocos: () => [
      b('h2', 'Container vestiário'),
      b('p', 'O vestiário em container tem armários, bancos e chuveiros, e atende as exigências da NR-24 para canteiros de obras e indústrias.'),
      b('h2', 'Modelos disponíveis'),
      b('li', 'Vestiário masculino e feminino no mesmo container, com divisória'),
      b('li', 'Vestiário com sanitários acoplados'),
      b('li', 'Vestiário com lavanderia'),
      b('h2', 'Prazo de entrega'),
      b('p', 'Os modelos padrão saem em até 15 dias. Projetos sob medida levam de 30 a 45 dias.'),
    ],
    imagens: [],
  },
  deposito: {
    titulo: null,
    meta_description: null,
    blocos: () => [
      b('h2', 'Container depósito', true),
      b('p', 'O container depósito guarda materiais, ferramentas e estoque com segurança: tem portas com trava reforçada e piso naval resistente a carga pesada.', true),
      b('h2', 'Tamanhos', true),
      b('p', 'Modelos de 10, 20 e 40 pés, para venda ou locação mensal.', true),
    ],
    imagens: [{ arquivo: 'container-deposito.jpg', alt: 'Container depósito com as portas abertas' }],
  },
  casa: {
    titulo: null,
    meta_description: null,
    blocos: () => [
      b('h2', 'Casa container', true),
      b('p', 'A casa container une rapidez de obra e acabamento de residência: fica pronta em até 60 dias, com projeto de arquitetura, elétrica, hidráulica e isolamento térmico.', true),
      b('h2', 'Plantas mais pedidas', true),
      b('li', 'Casa de 1 quarto em um container de 40 pés', true),
      b('li', 'Casa de 2 quartos com dois containers de 40 pés', true),
      b('li', 'Casa de campo com varanda em deck de madeira', true),
      b('h2', 'Quanto custa', true),
      b('p', 'O preço depende da planta e do acabamento escolhido. A Modular Containers apresenta o orçamento com o projeto 3D antes de começar a obra.', true),
    ],
    imagens: [{ arquivo: 'casa-container-fachada.jpg', alt: 'Casa container com varanda' }],
  },
}

// `aprovados`: quantos blocos (do começo) já estão aprovados — se vier, vale por cima do que está no TEXTOS.
// `marcas`: { [posição do bloco]: { editado: true } | { regerado: true } }
function asset({ texto, estado, rodada = 1, versao = 1, origem = 'generated', trilha = [], liberacao = null, ajuste = null, aprovados = null, marcas = {} }) {
  const t = typeof texto === 'string' ? TEXTOS[texto] : texto ?? null // nome do TEXTOS ou o próprio texto
  const blocos = t?.blocos().map((bl, i) => ({ ...bl, ...(aprovados != null ? { aprovado: i < aprovados } : {}), ...marcas[i] }))
  return {
    estado,
    rodada,
    versao: { numero: versao, origem },
    conteudo: t ? { titulo: t.titulo, meta_description: t.meta_description, blocos, imagens: t.imagens } : null,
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
  // ⚠️ FICTÍCIO: aprovado e enviado para a Fila de Execução
  683: {
    modo: 'complementar',
    portao: null,
    geracao: { asset_status: 'approved', sync_status: 'sent', product_context: '' },
    asset: asset({ texto: 'frigorifico', estado: 'approved', versao: 2, origem: 'manual_edit', liberacao: { aprovado_por: 'Ana Ribeiro', aprovado_em: '2026-11-25T15:32:00', sync_status: 'sent' }, trilha: [{ evento: 'version_created', quem: 'MPI Plus', quando: '2026-11-24T10:00:00' }, { evento: 'block_edited', quem: 'Ana Ribeiro', quando: '2026-11-25T15:20:00' }, { evento: 'approved', quem: 'Ana Ribeiro', quando: '2026-11-25T15:32:00' }] }),
  },
  // ⚠️ FICTÍCIO: aprovado e enviado para a Fila de Execução. O `sync_status` (envio ao MPI Plus do homolog) não aparece mais na tela (Thiago, 02/12/2026)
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

// ── EXEMPLOS EXTRAS (⚠️ FICTÍCIO: tudo inventado, pedido do Thiago em 02/12/2026 para testar mais) ──
// 10 ações espalhadas pelos 5 filtros. A descrição segue o formato das ações reais da Dimensão 2.
const LACUNA = (sev, tema, sugestao) => `• [${sev}] ${tema} — ${sugestao}`
function ficticia({ id, termo, slug, severidade, cobertura, lacunas = [], agente, aprovada_em }) {
  const nova = !slug
  const url = nova ? null : `${DOMINIO}/${slug}`
  const descricao = [
    nova ? `Criar página para "${termo}" — 1 texto.` : `Revisão de conteúdo da página ${url} — 1 texto.`,
    '',
    `▸ ${termo}`,
    nova
      ? `O site não tem página para "${termo}". Criar uma página nova para a busca.`
      : `A página de "${termo}" tem a base certa, mas não cobre parte do que a SERP cobre. Complementar com o que falta.`,
    'Situação: NÃO aparece entre os primeiros colocados desta busca.',
    `Cobertura semântica: ${cobertura}`,
    ...(lacunas.length ? ['', 'O que a SERP cobre e esta página não:', ...lacunas] : []),
    ...(agente ? ['', `Agente: ${agente}`] : []),
  ].join('\n')
  return daAnalise(
    { id, dimension: 2, description: descricao, severity: severidade, location: nova ? `Palavra: ${termo}` : url, approved_at: aprovada_em },
    nova ? { local: `Palavra: ${termo}`, payload: { tipo: 'conteudo_por_pagina', url_da_pagina: null, termos: termosDaDescricao(descricao).map((x) => ({ ...x, decisao: 'gerar_novo' })) } } : {},
  )
}
const EVENTOS = (...lista) => lista.map(([evento, quem, quando]) => ({ evento, quem, quando }))
const portaoLivre = (volume = { liberadas_no_mes: 3, limite: 5, aviso: false }) => ({ exige: true, estado: 'awaiting_analyst', pagina_existente: { status: 'free' }, briefing: { status: 'verified' }, volume, liberacao: null })

const EXTRAS = [
  // Para liberar · limite de páginas novas já alcançado (mostra a 2ª frase do Volume)
  {
    acao: ficticia({ id: 'ct-f1', termo: 'Container para posto de saúde', severidade: 'high', cobertura: '0% (crítica)', agente: 'Busca com volume relevante na região e sem página no site. Recomendação: criar uma página nova.', aprovada_em: '2026-11-28T10:15:00' }),
    trabalho: { modo: 'gerar', portao: portaoLivre({ liberadas_no_mes: 5, limite: 5, aviso: true }), geracao: { asset_status: null, product_context: '' }, asset: null },
  },
  // Para liberar · a checagem ainda está rodando
  {
    acao: ficticia({ id: 'ct-f2', termo: 'Container para estande de vendas', severidade: 'medium', cobertura: '0% (crítica)', aprovada_em: '2026-12-01T16:40:00' }),
    trabalho: { modo: 'gerar', portao: { exige: true, estado: 'checking', pagina_existente: null, briefing: { status: 'verified' }, volume: { liberadas_no_mes: 3, limite: 5, aviso: false }, liberacao: null }, geracao: { asset_status: null, product_context: '' }, asset: null },
  },
  // Para gerar · página nova já liberada, com diferencial (as informações técnicas ficam opcionais)
  {
    acao: ficticia({ id: 'ct-f3', termo: 'Container para loja pop-up', severidade: 'high', cobertura: '0% (crítica)', aprovada_em: '2026-11-26T11:00:00' }),
    trabalho: {
      modo: 'gerar',
      portao: { exige: true, estado: 'released', pagina_existente: { status: 'free' }, briefing: { status: 'verified' }, volume: { liberadas_no_mes: 3, limite: 5, aviso: false }, liberacao: { diferencial_tipo: 'social_proof', diferencial: 'Montou 40 lojas pop-up para marcas de moda em shoppings de São Paulo em 2025.', justificativa: '', liberada_por: 'Ana Ribeiro', liberada_em: '2026-11-27T09:20:00' } },
      geracao: { asset_status: null, product_context: '' },
      asset: null,
    },
  },
  // Para gerar · página existente, pronta para complementar
  {
    acao: ficticia({
      id: 'ct-f4', termo: 'Container vestiário', slug: 'container-vestiario', severidade: 'high', cobertura: '62% (atenção)', aprovada_em: '2026-11-29T14:05:00',
      lacunas: [LACUNA('ALTA', 'Não cita a NR-24, que a SERP inteira menciona.', 'Incluir uma seção sobre as exigências da NR-24 para vestiários.'), LACUNA('MEDIA', 'Não mostra os modelos com sanitário acoplado.', 'Adicionar a lista de modelos disponíveis.')],
    }),
    trabalho: { modo: 'complementar', portao: null, geracao: { asset_status: null, product_context: '' }, asset: null },
  },
  // Gerando
  {
    acao: ficticia({ id: 'ct-f5', termo: 'Container almoxarifado', slug: 'container-almoxarifado', severidade: 'medium', cobertura: '55% (atenção)', aprovada_em: '2026-11-30T08:50:00', lacunas: [LACUNA('MEDIA', 'Falta falar de prateleiras e organização interna.', 'Adicionar um bloco sobre as opções de prateleiras.')] }),
    trabalho: { modo: 'complementar', portao: null, geracao: { asset_status: 'generating', product_context: 'Almoxarifado de 20 pés com prateleiras metálicas e iluminação em LED.' }, asset: asset({ estado: 'generating', rodada: 1 }) },
  },
  // Para revisar · nenhum bloco aprovado ainda
  {
    acao: ficticia({ id: 'ct-f6', termo: 'Container sala de aula', slug: 'container-sala-de-aula', severidade: 'high', cobertura: '40% (crítica)', aprovada_em: '2026-11-27T13:30:00', lacunas: [LACUNA('CRITICA', 'Não fala de conforto térmico e acústico.', 'Incluir uma seção sobre isolamento e climatização.'), LACUNA('ALTA', 'Não cita acessibilidade.', 'Adicionar os itens de acessibilidade.')] }),
    trabalho: {
      modo: 'complementar', portao: null,
      geracao: { asset_status: 'in_review', product_context: 'Sala de aula em container de 40 pés para até 30 alunos.' },
      asset: asset({ texto: 'salaDeAula', estado: 'in_review', aprovados: 0, trilha: EVENTOS(['version_created', 'MPI Plus', '2026-12-01T10:00:00']) }),
    },
  },
  // Para revisar · texto longo (28 blocos), já com bloco editado e bloco regerado, 10 aprovados
  {
    acao: ficticia({ id: 'ct-f7', termo: 'Container refeitório', slug: 'container-refeitorio', severidade: 'critical', cobertura: '35% (crítica)', aprovada_em: '2026-11-25T09:10:00', lacunas: [LACUNA('CRITICA', 'Não informa a capacidade por tamanho.', 'Incluir uma tabela de capacidade por modelo.'), LACUNA('ALTA', 'Não cita as normas de refeitório (NR-24).', 'Adicionar uma seção sobre normas.'), LACUNA('MEDIA', 'Não explica a instalação no canteiro.', 'Adicionar um passo a passo da instalação.')] }),
    trabalho: {
      modo: 'complementar', portao: null,
      geracao: { asset_status: 'in_review', product_context: 'Refeitórios de 20 e 40 pés, para 12 a 40 pessoas por turno.' },
      asset: asset({
        texto: 'refeitorio', estado: 'in_review', versao: 3, origem: 'block_regenerated', aprovados: 10, marcas: { 11: { editado: true }, 14: { regerado: true } },
        trilha: EVENTOS(['version_created', 'MPI Plus', '2026-11-28T10:00:00'], ['block_approved', 'Helena Costa', '2026-11-28T15:00:00'], ['block_edited', 'Helena Costa', '2026-11-28T15:12:00'], ['block_regeneration_requested', 'Helena Costa', '2026-11-28T15:20:00']),
      }),
    },
  },
  // Para revisar · falta só 1 bloco
  {
    acao: ficticia({ id: 'ct-f8', termo: 'Container vestiário com sanitário', slug: 'container-vestiario-sanitario', severidade: 'medium', cobertura: '58% (atenção)', aprovada_em: '2026-11-26T15:45:00', lacunas: [LACUNA('MEDIA', 'Não informa o prazo de entrega.', 'Incluir prazos dos modelos padrão e sob medida.')] }),
    trabalho: {
      modo: 'complementar', portao: null,
      geracao: { asset_status: 'in_review', product_context: '' },
      asset: asset({ texto: 'vestiario', estado: 'in_review', aprovados: 7, trilha: EVENTOS(['version_created', 'MPI Plus', '2026-11-29T11:00:00'], ['block_approved', 'Ana Ribeiro', '2026-11-30T09:00:00']) }),
    },
  },
  // Enviada · aprovada sem mudanças
  {
    acao: ficticia({ id: 'ct-f9', termo: 'Container depósito', slug: 'container-deposito', severidade: 'medium', cobertura: '60% (atenção)', aprovada_em: '2026-11-20T10:00:00', lacunas: [LACUNA('MEDIA', 'Não lista os tamanhos.', 'Adicionar os tamanhos disponíveis.')] }),
    trabalho: {
      modo: 'complementar', portao: null,
      geracao: { asset_status: 'approved', product_context: '' },
      asset: asset({ texto: 'deposito', estado: 'approved', liberacao: { aprovado_por: 'Helena Costa', aprovado_em: '2026-11-24T17:10:00' }, trilha: EVENTOS(['version_created', 'MPI Plus', '2026-11-23T09:30:00'], ['approved', 'Helena Costa', '2026-11-24T17:10:00']) }),
    },
  },
  // Enviada · passou por um ajuste antes (2ª rodada)
  {
    acao: ficticia({ id: 'ct-f10', termo: 'Casa container', slug: 'casa-container', severidade: 'critical', cobertura: '30% (crítica)', aprovada_em: '2026-11-18T14:00:00', lacunas: [LACUNA('CRITICA', 'Não mostra plantas nem preços.', 'Incluir as plantas mais pedidas e como o preço é calculado.')] }),
    trabalho: {
      modo: 'complementar', portao: null,
      geracao: { asset_status: 'approved', product_context: 'Casas de 1 e 2 quartos em containers de 40 pés, com projeto 3D.' },
      asset: asset({
        texto: 'casa', estado: 'approved', rodada: 2, liberacao: { aprovado_por: 'Ana Ribeiro', aprovado_em: '2026-11-26T11:30:00' },
        trilha: EVENTOS(['version_created', 'MPI Plus', '2026-11-19T10:00:00'], ['changes_requested', 'Ana Ribeiro', '2026-11-20T16:00:00'], ['version_created', 'MPI Plus', '2026-11-25T10:00:00'], ['approved', 'Ana Ribeiro', '2026-11-26T11:30:00']),
      }),
    },
  },
]

// ── MAIS EXEMPLOS (⚠️ FICTÍCIO, Thiago 02/12/2026): +3 gerando, +5 para revisar, +6 enviadas ──
// Texto curto montado a partir do termo: título, abertura, 2 seções e uma lista.
const textoCurto = (termo, secoes, itens, aprovado = false) => ({
  titulo: null,
  meta_description: null,
  blocos: () => [
    b('h2', termo, aprovado),
    b('p', `O ${termo.toLowerCase()} da Modular Containers chega pronto para uso, com projeto, montagem e entrega em todo o estado. A estrutura tem instalação elétrica, isolamento térmico e acabamento interno.`, aprovado),
    ...secoes.flatMap(([h, p]) => [b('h2', h, aprovado), b('p', p, aprovado)]),
    ...itens.map((i) => b('li', i, aprovado)),
  ],
  imagens: [{ arquivo: `${termo.toLowerCase().replace(/\s+/g, '-')}.jpg`, alt: '' }],
})
const lacunaPadrao = (tema) => [LACUNA('ALTA', `Não fala de ${tema}.`, `Incluir uma seção sobre ${tema}.`)]

const GERANDO = [
  ['ct-g1', 'Container escritório 40 pés', 'container-escritorio-40-pes', 'high', 'layout interno', 'Escritório de 40 pés com 2 salas, copa e banheiro.'],
  ['ct-g2', 'Container loja', 'container-loja', 'medium', 'vitrine e fachada', ''],
  ['ct-g3', 'Container para evento', 'container-para-evento', 'critical', 'prazos de montagem', 'Containers para camarim, bilheteria e bar em eventos de até 3 dias.'],
].map(([id, termo, slug, severidade, tema, contexto], i) => ({
  acao: ficticia({ id, termo, slug, severidade, cobertura: '45% (crítica)', aprovada_em: `2026-12-0${1 + (i % 2)}T09:${10 + i}:00`, lacunas: lacunaPadrao(tema) }),
  trabalho: { modo: 'complementar', portao: null, geracao: { asset_status: 'generating', product_context: contexto }, asset: asset({ estado: 'generating', rodada: 1 }) },
}))

// [id, termo, slug, severidade, tema da lacuna, blocos aprovados, quem, marcas]
const REVISAR = [
  ['ct-r1', 'Container banheiro', 'container-banheiro', 'critical', 'acessibilidade', 0, 'Ana Ribeiro', {}],
  ['ct-r2', 'Container portaria', 'container-portaria', 'high', 'segurança e vigilância', 3, 'Helena Costa', {}],
  ['ct-r3', 'Container ambulatório', 'container-ambulatorio', 'high', 'normas da vigilância sanitária', 5, 'Ana Ribeiro', { 6: { editado: true } }],
  ['ct-r4', 'Container lavanderia', 'container-lavanderia', 'medium', 'consumo de água e energia', 1, 'Helena Costa', { 3: { regerado: true } }],
  ['ct-r5', 'Container cozinha industrial', 'container-cozinha-industrial', 'critical', 'exaustão e coifa', 8, 'Ana Ribeiro', {}],
].map(([id, termo, slug, severidade, tema, aprovados, quem, marcas], i) => ({
  acao: ficticia({ id, termo, slug, severidade, cobertura: '50% (crítica)', aprovada_em: `2026-11-2${i}T10:00:00`, lacunas: lacunaPadrao(tema) }),
  trabalho: {
    modo: 'complementar', portao: null,
    geracao: { asset_status: 'in_review', product_context: '' },
    asset: asset({
      texto: textoCurto(termo, [[`${tema.charAt(0).toUpperCase()}${tema.slice(1)}`, `Seção gerada para cobrir ${tema}, com exemplos e medidas.`], ['Comprar ou alugar', 'A Modular Containers vende e aluga, com manutenção incluída na locação.']], ['Entrega em todo o estado', 'Projeto sob medida', 'Garantia de 12 meses']),
      estado: 'in_review', aprovados, marcas, versao: Object.keys(marcas).length ? 2 : 1, origem: marcas[3]?.regerado ? 'block_regenerated' : 'manual_edit',
      trilha: EVENTOS(['version_created', 'MPI Plus', `2026-11-2${i + 2}T09:00:00`], ...(aprovados ? [['block_approved', quem, `2026-11-2${i + 3}T11:00:00`]] : [])),
    }),
  },
}))

// [id, termo, slug, severidade, tema da lacuna, quem aprovou, dia da aprovação, passou por ajuste?]
const ENVIADAS = [
  ['ct-e1', 'Container hospedagem', 'container-hospedagem', 'high', 'conforto dos quartos', 'Ana Ribeiro', '2026-11-10', false],
  ['ct-e2', 'Container sanitário', 'container-sanitario', 'medium', 'manutenção', 'Helena Costa', '2026-11-12', true],
  ['ct-e3', 'Container bar', 'container-bar', 'high', 'licenças para funcionar', 'Ana Ribeiro', '2026-11-14', false],
  ['ct-e4', 'Container oficina', 'container-oficina', 'medium', 'instalação trifásica', 'Helena Costa', '2026-11-17', false],
  ['ct-e5', 'Container clínica', 'container-clinica', 'critical', 'normas da Anvisa', 'Ana Ribeiro', '2026-11-19', true],
  ['ct-e6', 'Container quiosque', 'container-quiosque', 'low', 'tamanhos compactos', 'Helena Costa', '2026-11-21', false],
].map(([id, termo, slug, severidade, tema, quem, dia, ajuste]) => ({
  acao: ficticia({ id, termo, slug, severidade, cobertura: '55% (atenção)', aprovada_em: `${dia}T08:00:00`, lacunas: lacunaPadrao(tema) }),
  trabalho: {
    modo: 'complementar', portao: null,
    geracao: { asset_status: 'approved', product_context: '' },
    asset: asset({
      texto: textoCurto(termo, [[`${tema.charAt(0).toUpperCase()}${tema.slice(1)}`, `Seção gerada para cobrir ${tema}.`]], ['Entrega em todo o estado', 'Projeto sob medida'], true),
      estado: 'approved', rodada: ajuste ? 2 : 1, liberacao: { aprovado_por: quem, aprovado_em: `${dia}T17:30:00` },
      trilha: EVENTOS(
        ['version_created', 'MPI Plus', `${dia}T09:00:00`],
        ...(ajuste ? [['changes_requested', quem, `${dia}T11:00:00`], ['version_created', 'MPI Plus', `${dia}T14:00:00`]] : []),
        ['approved', quem, `${dia}T17:30:00`],
      ),
    }),
  },
}))

EXTRAS.push(...GERANDO, ...REVISAR, ...ENVIADAS)

const reais = (base.analysis?.actions ?? []).filter((x) => x.generates_in_mpi_plus && x.state === 'approved').map((x) => daAnalise(x))

// Ações aprovadas que já estão na aba Conteúdo quando o protótipo abre
export const acoesConteudo = [...PAGINAS_NOVAS.map((p) => p.acao), ...reais, ...EXTRAS.map((p) => p.acao)]
export const trabalhoInicial = {
  ...Object.fromEntries([...PAGINAS_NOVAS, ...EXTRAS].map((p) => [p.acao.id, p.trabalho])),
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
