// "O que foi encontrado" — uma linha por etapa/checagem, para as 10 dimensões.
// Fonte: docs/dimensoes-dados-reais.md (dados reais da API do homolog + código do homolog + RNs do PO).
// PROTÓTIPO PARA OS DEVS: os campos e textos são a melhor leitura de hoje; os devs ajustam com precisão.
//
// Cada etapa: { chave, titulo, ler(dim) } — `dim` é a dimensão da análise (analysis.dimensions[]).
// `ler` devolve null (etapa não existe nesta análise) ou uma LINHA:
//   total     → texto da esquerda, embaixo do título (o que foi avaliado)
//   problemas → número (0 = sem problemas) ou true (problema sem contagem)
//   detalhe   → texto da direita, embaixo da etiqueta (qual é o problema)
//   estado    → 'nao_avaliada' (etiqueta cinza "Não apurado"; NÃO é "sem problemas")
//               'nao_julgada'  (medido, mas sem régua para julgar)
//               'info'         (medição; não gera problema)
//   motivo    → por que não foi avaliada (vai na linha de detalhe)
//
// Padrão do Thiago (18/11/2026): ESQUERDA = título + total · DIREITA = etiqueta + detalhe.

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`
const num = (v) => (v == null || v === '' || Number.isNaN(Number(v)) ? null : Number(v))
const fmt = (v) => (num(v) == null ? '—' : num(v).toLocaleString('pt-BR'))
// Junta [n, singular, plural] com n > 0 em "a · b · c"
const juntar = (partes) =>
  partes
    .filter(([n]) => n > 0)
    .map(([n, um, varios]) => plural(n, um, varios ?? um))
    .join(' · ') || null
const contarPor = (lista, chave) =>
  (lista ?? []).reduce((acc, x) => {
    const k = typeof chave === 'function' ? chave(x) : x?.[chave]
    acc[k] = (acc[k] ?? 0) + 1
    return acc
  }, {})
const legivel = (txt) => String(txt ?? '').replace(/[_-]/g, ' ').toLowerCase()
const det = (dim) => dim?.detail?.details ?? {}
const out = (dim) => dim?.output ?? {}

// Rótulos (dos componentes do homolog quando existem; senão, tradução direta do campo)
const DECISAO_D2 = { complementar: ['complementar', 'complementar'], ajustar: ['ajustar', 'ajustar'], gerar_novo: ['gerar página nova', 'gerar página nova'], refazer: ['refazer', 'refazer'], manter: ['manter', 'manter'] }
const SCHEMA = {
  obrigatorio_ausente: ['schema obrigatório ausente', 'schemas obrigatórios ausentes'],
  tipo_errado: ['tipo de schema errado', 'tipos de schema errados'],
  jsonld_invalido: ['JSON-LD inválido', 'JSON-LD inválidos'],
  propriedade_obrigatoria_ausente: ['propriedade obrigatória ausente', 'propriedades obrigatórias ausentes'],
  propriedade_recomendada_ausente: ['propriedade recomendada ausente', 'propriedades recomendadas ausentes'],
  url_relativa: ['URL relativa', 'URLs relativas'],
  breadcrumb_incoerente: ['BreadcrumbList incoerente', 'BreadcrumbList incoerentes'],
  duplicado_conflitante: ['schema duplicado ou conflitante', 'schemas duplicados ou conflitantes'],
  spam: ['risco de spam', 'riscos de spam'],
  contato_divergente: ['contato divergente', 'contatos divergentes'],
}
const CATEGORIA_D5 = { 'css-js': 'CSS e JS', imagem: 'imagens', fonte: 'fontes', layout: 'estabilidade visual', cache: 'cache', servidor: 'servidor', terceiro: 'scripts de terceiros' }
const CATEGORIA_D4 = { cosmetico: ['cosmético', 'cosméticos'], headings: ['hierarquia de títulos', 'hierarquia de títulos'], 'estrutura-do-documento': ['estrutura do documento', 'estrutura do documento'], acessibilidade: ['acessibilidade', 'acessibilidade'], renderizacao: ['quebra a renderização', 'quebram a renderização'], buscador: ['afeta a leitura pelo buscador', 'afetam a leitura pelo buscador'] }
const SEVERIDADE_D4 = { critical: ['erro crítico', 'erros críticos'], warning: ['aviso', 'avisos'], info: ['cosmético', 'cosméticos'] }
const TIPO_D8 = {
  erro_de_cobertura: ['erro de cobertura', 'erros de cobertura'],
  nova_nao_indexada: ['página nova ainda não indexada', 'páginas novas ainda não indexadas'],
  nao_indexada: ['página não indexada', 'páginas não indexadas'],
  canonical_divergente: ['canonical trocado', 'canonicals trocados'],
  ctr_baixo: ['com CTR baixo', 'com CTR baixo'],
  queda_de_impressoes: ['com queda de impressões', 'com queda de impressões'],
  cwv_ruim: ['com Core Web Vitals ruins', 'com Core Web Vitals ruins'],
}
const SUB_D8 = { erro_de_cobertura: '8A', nova_nao_indexada: '8A', nao_indexada: '8A', canonical_divergente: '8A', ctr_baixo: '8B', queda_de_impressoes: '8B', cwv_ruim: '8C' }
const MOTIVO_NAO_AVALIADA = {
  adiada: 'Adiada: a fonte (SemRush) ainda não está confirmada',
  'dim5-nao-rodou': 'Depende da Dimensão 5, que não rodou neste mês',
  'sem-acesso-google': 'Sem acesso ao Google: a dimensão fica fora do Score de Saúde neste ciclo',
}
const TIPO_D10 = { formulario_zerado: 'formulário zerado', spam_total: 'leads como spam', lead_zerado: 'lead zerado', whatsapp_invalido: 'WhatsApp inválido', formulario_nao_detectado: 'formulário não detectado' }
const MOTIVO_SPAM = { duplicado: ['duplicado', 'duplicados'], email_invalido: ['e-mail inválido', 'e-mails inválidos'], telefone_invalido: ['telefone inválido', 'telefones inválidos'], fora_do_perfil: ['fora do perfil', 'fora do perfil'] }

// Quantidade por tipo, usando um mapa de rótulos [singular, plural]
const porTipo = (contagem, rotulos) =>
  juntar(Object.entries(contagem).map(([k, n]) => [n, ...(rotulos[k] ?? [legivel(k), legivel(k)])]))

export const ETAPAS = {
  // ── D1 · Estudo ────────────────────────────────────────────────────────────
  1: [
    {
      chave: 'etapa1_presenca',
      titulo: 'Palavra-chave no H1 e no title',
      ler: (dim) => {
        const d = det(dim).etapa1_presenca
        if (!d) return null
        // Correção (guia de 18/11): separar por cobertura[].situacao — "só no endereço" e "sem página" não
        // são o mesmo que "falta no H1 e no title".
        const c = (d.cobertura ?? []).filter((x) => x.situacao !== 'completa')
        const parcial = c.filter((x) => x.situacao === 'parcial')
        return {
          total: plural(d.palavras_avaliadas ?? 0, 'palavra avaliada', 'palavras avaliadas'),
          problemas: d.achados?.length ?? c.length,
          detalhe: juntar([
            [parcial.filter((x) => !x.presente_no_h1 && x.presente_no_title).length, 'sem a palavra no H1'],
            [parcial.filter((x) => x.presente_no_h1 && !x.presente_no_title).length, 'sem a palavra no title'],
            [parcial.filter((x) => !x.presente_no_h1 && !x.presente_no_title).length, 'sem a palavra no H1 e no title'],
            [c.filter((x) => x.situacao === 'apenas_url').length, 'só no endereço da página'],
            [c.filter((x) => x.situacao === 'sem_pagina').length, 'sem página', 'sem página'],
          ]),
        }
      },
    },
    {
      chave: 'etapa2_clusters',
      titulo: 'Títulos e H1 duplicados',
      ler: (dim) => {
        const d = det(dim).etapa2_clusters
        if (!d) return null
        return {
          total: out(dim).paginas_auditadas != null ? plural(out(dim).paginas_auditadas, 'página auditada', 'páginas auditadas') : null,
          problemas: d.clusters?.length ?? 0,
          detalhe: juntar([
            [d.grupos_por_h1 ?? 0, 'grupo com H1 repetido', 'grupos com H1 repetido'],
            [d.grupos_por_title ?? 0, 'grupo com title repetido', 'grupos com title repetido'],
          ]),
        }
      },
    },
    {
      chave: 'etapa3_canibalizacao',
      titulo: 'Canibalização julgada por IA',
      ler: (dim) => {
        const d = det(dim).etapa3_canibalizacao
        if (!d) return null
        const acoes = { definir_canonical: ['para definir canonical'], consolidar_301: ['para consolidar com redirecionamento 301'] }
        return {
          total: plural(d.paginas_avaliadas ?? 0, 'página avaliada', 'páginas avaliadas'),
          problemas: d.achados?.length ?? 0,
          detalhe: porTipo(contarPor(d.achados, 'acao'), acoes),
        }
      },
    },
    {
      chave: 'etapa2b_fora_estudo',
      titulo: 'Páginas fora do estudo',
      ler: (dim) => {
        const d = det(dim).etapa2b_fora_estudo
        if (!d) return null
        return {
          total: out(dim).paginas_auditadas != null ? plural(out(dim).paginas_auditadas, 'página auditada', 'páginas auditadas') : null,
          problemas: d.urls?.length ?? d.fora_do_estudo ?? 0,
          detalhe: juntar([[d.institucionais_ignoradas ?? 0, 'institucional ignorada', 'institucionais ignoradas']]),
        }
      },
    },
    {
      chave: 'etapa4_pacote',
      titulo: 'Estudo × pacote contratado',
      ler: (dim) => {
        const d = det(dim).etapa4_pacote
        if (!d) return null
        return {
          total: `${plural(d.total_no_estudo ?? 0, 'palavra', 'palavras')} no estudo · pacote de ${d.pacote} · bônus até ${d.limite_de_bonus}`,
          problemas: d.violacao ? Math.max(1, d.excedente ?? 0) : 0,
          detalhe: d.violacao ? d.motivo ?? plural(d.excedente ?? 0, 'palavra acima do limite', 'palavras acima do limite') : null,
        }
      },
    },
    {
      chave: 'etapa5_aderencia',
      titulo: 'Aderência ao briefing',
      ler: (dim) => {
        const d = det(dim).etapa5_aderencia
        if (!d) return null
        // Briefing sem categorias = NÃO avaliada (o homolog mostra "sem problemas" — divergência do guia)
        if (!d.categorias_avaliadas) return { total: 'Nenhuma categoria do briefing para comparar', estado: 'nao_avaliada', motivo: d.motivo ?? 'O briefing não tem categoria classificada' }
        const tipos = { CLUSTER_FORA_DO_BRIEFING: ['cluster fora do briefing', 'clusters fora do briefing'] }
        return {
          total: plural(d.categorias_avaliadas, 'categoria do briefing avaliada', 'categorias do briefing avaliadas'),
          problemas: d.achados?.length ?? 0,
          detalhe: porTipo(contarPor(d.achados, 'tipo_lacuna'), tipos),
        }
      },
    },
  ],

  // ── D2 · Conteúdo / Imagem / GEO ───────────────────────────────────────────
  2: [
    {
      chave: 'por_palavra',
      // Novo: no homolog este bloco (o centro da RN-113) só aparece nos detalhes técnicos.
      titulo: 'Conteúdo × padrão da SERP',
      ler: (dim) => {
        const d = det(dim).por_palavra
        if (!Array.isArray(d)) return null
        return {
          total: plural(out(dim).palavras_avaliadas ?? d.length, 'palavra avaliada', 'palavras avaliadas'),
          problemas: out(dim).criticas ?? d.filter((x) => num(x.cobertura_semantica) < 60).length,
          detalhe: (() => {
            const t = porTipo(contarPor(d.filter((x) => x.decisao_recomendada), 'decisao_recomendada'), DECISAO_D2)
            return t ? `decisão: ${t}` : null
          })(),
        }
      },
    },
    {
      chave: 'title_meta',
      titulo: 'Title e meta description',
      ler: (dim) => {
        const d = det(dim).title_meta
        if (!d) return null
        if (d.dado_indisponivel) return { estado: 'nao_avaliada', motivo: d.motivo ?? 'Dado indisponível' }
        const c = d.contagem ?? {}
        return {
          total: plural(d.paginas_avaliadas ?? 0, 'página avaliada', 'páginas avaliadas'),
          problemas: d.paginas_com_achado ?? 0,
          detalhe: juntar([
            [c.title_acima ?? 0, 'title acima do limite', 'titles acima do limite'],
            [c.title_ausente ?? 0, 'sem title', 'sem title'],
            [c.description_acima ?? 0, 'description acima do limite', 'descriptions acima do limite'],
            [c.description_ausente ?? 0, 'sem description', 'sem description'],
          ]),
        }
      },
    },
    {
      chave: 'confianca',
      titulo: 'Autoria e confiança',
      ler: (dim) => {
        const d = det(dim).confianca
        if (!d) return null
        if (d.dado_indisponivel) return { estado: 'nao_avaliada', motivo: d.motivo ?? 'Dado indisponível' }
        if (!d.paginas_informativas_total) return { total: 'Nenhuma página informativa no site', estado: 'nao_avaliada', motivo: 'Não há página informativa para avaliar' }
        const c = d.contagem ?? {}
        return {
          total: `${d.paginas_avaliadas} de ${plural(d.paginas_informativas_total, 'página informativa avaliada', 'páginas informativas avaliadas')}`,
          problemas: d.achados?.length ?? 0,
          detalhe: juntar([
            [c.sem_autor ?? 0, 'sem autor', 'sem autor'],
            [c.sem_fontes ?? 0, 'sem fontes citadas', 'sem fontes citadas'],
          ]),
        }
      },
    },
    {
      chave: 'pdf',
      titulo: 'Conteúdo preso em PDF',
      ler: (dim) => {
        const d = det(dim).pdf
        if (!d) return null
        if (d.dado_indisponivel) return { estado: 'nao_avaliada', motivo: d.motivo ?? 'Dado indisponível' }
        const c = d.contagem ?? {}
        return {
          total: plural(d.total_inventariados ?? 0, 'PDF encontrado', 'PDFs encontrados'),
          problemas: d.relevantes ?? 0,
          detalhe: juntar([
            [c.trafego_google ?? 0, 'com tráfego no Google', 'com tráfego no Google'],
            [c.linkado_no_corpo ?? 0, 'linkado no texto', 'linkados no texto'],
            [c.casa_palavra ?? 0, 'ligado a uma palavra do estudo', 'ligados a palavras do estudo'],
            [d.quebrados?.length ?? 0, 'quebrado', 'quebrados'],
          ]),
        }
      },
    },
  ],

  // ── D3 · Arquitetura / Silo / Linkagem ─────────────────────────────────────
  3: [
    {
      chave: 'etapa1_universo',
      titulo: 'Páginas das palavras contratadas',
      ler: (dim) => {
        const d = det(dim).etapa1_universo
        if (!d) return null
        return {
          total: plural(d.paginas_no_universo ?? 0, 'página no universo MPI', 'páginas no universo MPI'),
          problemas: d.palavras_sem_pagina ?? 0,
          detalhe: d.palavras_sem_pagina ? plural(d.palavras_sem_pagina, 'palavra sem página', 'palavras sem página') : null,
        }
      },
    },
    {
      chave: 'etapa2_grafo',
      titulo: 'Mapa de links por camada',
      ler: (dim) => {
        const d = det(dim).etapa2_grafo
        if (!d) return null
        const c = d.links_por_camada ?? {}
        // Medição, não problema (guia): sem etiqueta vermelha/verde
        return {
          total: plural(d.paginas_lidas ?? 0, 'página lida', 'páginas lidas'),
          estado: 'info',
          detalhe: juntar([
            [c.contextual ?? 0, 'link no texto', 'links no texto'],
            [c.nav ?? 0, 'de menu', 'de menu'],
            [c.header ?? 0, 'de cabeçalho', 'de cabeçalho'],
            [c.footer ?? 0, 'de rodapé', 'de rodapé'],
            [c.aside ?? 0, 'lateral', 'laterais'],
            [c.breadcrumb ?? 0, 'de breadcrumb', 'de breadcrumb'],
          ]),
        }
      },
    },
    {
      chave: 'etapa3_sem_entrada',
      titulo: 'Sem entrada dentro do MPI',
      ler: (dim) => {
        const d = det(dim).etapa3_sem_entrada
        if (!d) return null
        const u = det(dim).etapa1_universo?.paginas_no_universo
        const soTemplate = (d.achados ?? []).filter((x) => (x.entradas_so_por_template ?? 0) > 0).length
        return {
          total: u != null ? plural(u, 'página no universo', 'páginas no universo') : null,
          problemas: d.total ?? d.achados?.length ?? 0,
          detalhe: soTemplate ? `${soTemplate} só recebem link de menu ou rodapé` : 'sem link de outra página MPI',
        }
      },
    },
    {
      chave: 'etapa4_so_template',
      titulo: 'Ligadas só por menu ou rodapé',
      ler: (dim) => {
        const d = det(dim).etapa4_so_template
        if (!d) return null
        const u = det(dim).etapa1_universo?.paginas_no_universo
        // O homolog mostra "sem problemas" aqui (VL não lê estes campos) — divergência do guia
        return {
          total: u != null ? plural(u, 'página no universo', 'páginas no universo') : null,
          problemas: d.paginas_so_por_template ?? 0,
          detalhe: `${fmt(d.pares_so_por_template)} ligações só por menu · ${fmt(d.pares_com_link_contextual)} com link no texto`,
        }
      },
    },
    {
      chave: 'etapa5_profundidade',
      titulo: 'Profundidade de cliques',
      ler: (dim) => {
        const d = det(dim).etapa5_profundidade
        if (!d) return null
        const inalc = d.inalcancaveis?.length ?? 0
        if (d.julgada === false) {
          return {
            total: inalc ? plural(inalc, 'página não alcançada a partir da home', 'páginas não alcançadas a partir da home') : 'Medida a partir da home',
            estado: 'nao_julgada',
            motivo: 'Sem profundidade máxima cadastrada na régua', // regra RN-122 (não aparece na tela)
          }
        }
        return { total: 'Medida a partir da home', problemas: inalc, detalhe: inalc ? plural(inalc, 'página inalcançável', 'páginas inalcançáveis') : null }
      },
    },
    {
      chave: 'etapa6_quebrados',
      titulo: 'Links quebrados',
      ler: (dim) => {
        const d = det(dim).etapa6_quebrados
        if (!d) return null
        return {
          total: d.destinos_nao_verificados ? plural(d.destinos_nao_verificados, 'destino não verificado', 'destinos não verificados') : 'Links entre as páginas lidas',
          problemas: d.total ?? 0,
          detalhe: d.paginas_de_origem?.length ? plural(d.paginas_de_origem.length, 'página de origem', 'páginas de origem') : null,
        }
      },
    },
  ],

  // ── D4 · W3C / HTML ────────────────────────────────────────────────────────
  4: [
    {
      chave: 'validacao',
      titulo: 'Validação do HTML (W3C)',
      ler: (dim) => {
        const o = out(dim)
        const grupos = det(dim).grupos
        if (!grupos && o.paginas_avaliadas == null) return null
        const acao = (grupos ?? []).filter((g) => g.gera_acao)
        const sev = contarPor(acao, 'severidade')
        const template = acao.filter((g) => g.origem === 'template').length
        return {
          total: plural(o.paginas_avaliadas ?? 0, 'página validada', 'páginas validadas'),
          problemas: o.paginas_com_acao ?? 0,
          detalhe: [porTipo(sev, SEVERIDADE_D4), template ? plural(template, 'de template', 'de template') : null].filter(Boolean).join(' · ') || null,
        }
      },
    },
    {
      chave: 'so_exibidos',
      titulo: 'Achados só exibidos',
      ler: (dim) => {
        const so = (det(dim).grupos ?? []).filter((g) => !g.gera_acao)
        if (!so.length) return null
        return { total: 'Não geram tarefa (cosméticos ou pouco recorrentes)', estado: 'info', detalhe: porTipo(contarPor(so, 'categoria'), CATEGORIA_D4) }
      },
    },
  ],

  // ── D5 · PageSpeed ─────────────────────────────────────────────────────────
  5: [
    {
      chave: 'paginas',
      titulo: 'Páginas medidas (celular e computador)',
      ler: (dim) => {
        const o = out(dim)
        if (dim.status === 'skipped' || o.motivo) {
          return { total: o.paginas_medidas != null ? `${o.paginas_medidas} páginas medidas` : 'Nenhuma página medida', estado: 'nao_avaliada', motivo: o.motivo === 'todas-as-paginas-indisponiveis' ? 'Nenhuma página pôde ser medida — verifique a cota da chave do PageSpeed' : legivel(o.motivo) }
        }
        if (o.paginas_medidas == null) return null
        const dt = dim.detail ?? {}
        return {
          total: `${o.paginas_medidas} de ${plural(o.total_elegivel ?? o.paginas_medidas, 'página medida', 'páginas medidas')}${o.truncado_no_teto ? ' (teto por execução)' : ''} · nota média ${fmt(Math.round(num(dt.avg_score_mobile) ?? 0))} no celular e ${fmt(Math.round(num(dt.avg_score_desktop) ?? 0))} no computador`,
          problemas: o.paginas_abaixo_da_regua ?? 0,
          detalhe: juntar([
            [o.paginas_ajuste ?? 0, 'para ajuste pontual', 'para ajuste pontual'],
            [o.paginas_otimizar ?? 0, 'para otimizar', 'para otimizar'],
            [o.paginas_criticas ?? 0, 'crítica', 'críticas'],
          ]),
        }
      },
    },
    {
      chave: 'oportunidades',
      titulo: 'Oportunidades de melhoria',
      ler: (dim) => {
        const ops = dim.detail?.opportunities
        if (!Array.isArray(ops) || dim.status === 'skipped') return null
        const acao = ops.filter((x) => x.gera_acao)
        const template = acao.filter((x) => x.origem === 'template').length
        return {
          total: plural(ops.length, 'tipo de oportunidade encontrado', 'tipos de oportunidade encontrados'),
          problemas: acao.length,
          detalhe: [
            Object.entries(contarPor(acao, 'categoria'))
              .map(([k, n]) => `${n} ${CATEGORIA_D5[k] ?? legivel(k)}`)
              .join(' · '),
            template ? `${template} de template` : null,
          ]
            .filter(Boolean)
            .join(' · ') || null,
        }
      },
    },
  ],

  // ── D6 · Schemas JSON-LD ───────────────────────────────────────────────────
  6: [
    {
      chave: 'schemas',
      titulo: 'Dados estruturados (JSON-LD)',
      ler: (dim) => {
        const o = out(dim)
        const grupos = det(dim).grupos
        if (!grupos && o.paginas_avaliadas == null) return null
        const acao = (grupos ?? []).filter((g) => g.gera_acao)
        return {
          total: `${o.paginas_avaliadas ?? '—'} de ${plural(o.total_elegivel ?? 0, 'página avaliada', 'páginas avaliadas')}`,
          problemas: o.paginas_com_acao ?? 0,
          detalhe: porTipo(contarPor(acao, 'codigo'), SCHEMA),
        }
      },
    },
    {
      chave: 'so_exibidos',
      titulo: 'Achados só exibidos',
      ler: (dim) => {
        const so = (det(dim).grupos ?? []).filter((g) => !g.gera_acao)
        if (!so.length) return null
        return { total: 'Não geram tarefa', estado: 'info', detalhe: porTipo(contarPor(so, 'codigo'), SCHEMA) }
      },
    },
    {
      chave: 'tipo_briefing',
      titulo: 'Tipo de schema × briefing (serviço ou produto)',
      ler: (dim) => (det(dim).briefing_indisponivel ? { estado: 'nao_avaliada', motivo: 'O briefing do MPI Plus não respondeu' } : null),
    },
  ],

  // ── D7 · Sitemap / Robots / Indexabilidade ─────────────────────────────────
  // Uma linha por item de pontos (output.itens). O homolog já traz a frase pronta (`detail`).
  7: [
    ['points_indexable_pages', 'Páginas relevantes indexáveis'],
    ['points_robots', 'robots.txt sem bloquear arquivos'],
    ['points_sitemap', 'Sitemap presente e limpo'],
    ['points_links', 'Links e URLs íntegros'],
    ['points_ai_bots', 'Robôs de IA liberados'],
    ['points_llms_txt', 'llms.txt'],
  ].map(([chave, titulo]) => ({
    chave,
    titulo,
    ler: (dim) => {
      const i = out(dim).itens?.[chave]
      if (!i) return null
      if (!i.evaluated) return { total: i.label ?? titulo, estado: 'nao_avaliada', motivo: i.detail ?? 'Não verificado' }
      const cheio = num(i.earned) >= num(i.points)
      return {
        total: `${fmt(i.earned)} de ${fmt(i.points)} pontos`,
        problemas: cheio ? 0 : true,
        detalhe: cheio ? null : i.detail,
      }
    },
  })),

  // ── D8 · Search Console (sem nota) ─────────────────────────────────────────
  8: [
    ['8A', 'Indexação e canonical'],
    ['8B', 'Impressões e CTR'],
    ['8C', 'Core Web Vitals reais'],
    ['8D', 'Backlinks'],
  ].map(([chave, titulo]) => ({
    chave,
    titulo,
    ler: (dim) => {
      const s = out(dim).subchecagens?.[chave] ?? det(dim).subchecagens?.[chave]
      if (!s) return null
      if (s.situacao !== 'avaliada') return { estado: 'nao_avaliada', motivo: MOTIVO_NAO_AVALIADA[s.motivo] ?? legivel(s.motivo ?? 'não avaliada') }
      const achados = (det(dim).achados ?? []).filter((a) => (SUB_D8[a.tipo] ?? a.subchecagem) === chave)
      const ct = s.contadores ?? {}
      const total =
        chave === '8A' && ct.paginas_inspecionadas != null
          ? plural(ct.paginas_inspecionadas, 'página inspecionada', 'páginas inspecionadas')
          : chave === '8B' && det(dim)['8B']?.paginas
            ? `${plural(det(dim)['8B'].paginas.length, 'página com dados', 'páginas com dados')}${ct.avg_ctr != null ? ` · CTR médio ${fmt(ct.avg_ctr)}%` : ''}`
            : null
      return {
        total,
        problemas: s.achados ?? achados.length,
        detalhe: porTipo(contarPor(achados, 'tipo'), TIPO_D8),
      }
    },
  })),

  // ── D9 · Servidor / TTFB (sem nota) ────────────────────────────────────────
  9: [
    {
      chave: 'noites',
      titulo: 'Noites do Sentinela',
      ler: (dim) => {
        const d = det(dim)
        const r = d.recorrencia
        if (!r && !d.noites) return null
        const medidas = r?.noites_medidas ?? d.noites_medidas ?? 0
        if (!medidas) {
          return { total: `0 de ${r?.janela ?? 7} noites medidas`, estado: 'nao_avaliada', motivo: 'Sem medição noturna: a recorrência não pode ser confirmada' }
        }
        return {
          total: `${medidas} de ${r?.janela ?? 7} noites medidas · limite ${fmt(d.limite_ms)} ms`,
          problemas: r?.noites_lentas ?? d.noites_lentas ?? 0,
          detalhe: (r?.noites_lentas ?? 0) >= (r?.minimo ?? 3) ? 'lentidão recorrente' : null,
        }
      },
    },
    {
      chave: 'paginas',
      titulo: 'Páginas medidas agora',
      ler: (dim) => {
        const d = det(dim)
        if (!Array.isArray(d.paginas)) return null
        const lim = num(d.limite_ms) ?? 800
        // Nenhuma página respondeu: não dá para medir (texto do homolog: "nenhuma página respondeu a tempo")
        if (d.paginas.length && !d.paginas.some((p) => p.situacao === 'medida')) {
          return { total: `${plural(d.paginas.length, 'página tentada', 'páginas tentadas')}`, estado: 'nao_avaliada', motivo: 'Nenhuma página respondeu a tempo' }
        }
        const ruins = d.paginas.filter((p) => (p.situacao && p.situacao !== 'medida') || num(p.ttfb_ms) > lim)
        return {
          total: `${plural(d.paginas.length, 'página', 'páginas')} · resposta média ${fmt(Math.round(num(dim.detail?.avg_ttfb_ms) ?? 0))} ms`,
          problemas: ruins.length,
          detalhe: juntar([
            [ruins.filter((p) => num(p.ttfb_ms) > lim).length, `acima de ${lim} ms`, `acima de ${lim} ms`],
            [ruins.filter((p) => p.situacao && p.situacao !== 'medida').length, 'sem resposta', 'sem resposta'],
          ]),
        }
      },
    },
    {
      chave: 'causas',
      titulo: 'Causa provável',
      ler: (dim) => {
        const c = det(dim).causas_provaveis
        if (!c?.length) return null
        return { total: 'Pelos cabeçalhos das respostas', problemas: c.length, detalhe: c.map((x) => x.texto ?? legivel(x.tipo)).join(' · ') }
      },
    },
  ],

  // ── D10 · Leads (sem nota) ─────────────────────────────────────────────────
  10: [
    {
      chave: '10A',
      titulo: 'Captação',
      ler: (dim) => {
        const c = det(dim).captacao
        if (!c) return null
        // Fora do Score (texto do homolog): tráfego abaixo do mínimo da régua — a captação não é julgada
        if (out(dim).conta_no_score === false) {
          return { total: `${plural(c.trafego ?? 0, 'visita', 'visitas')} · mínimo ${fmt(c.trafego_minimo)}`, estado: 'nao_avaliada', motivo: 'Fora do Score — tráfego abaixo do mínimo da régua' }
        }
        const achados = (det(dim).achados ?? []).filter((a) => a.subchecagem === '10A')
        const mes = c.mes ? c.mes.split('-').reverse().join('/') : null
        return {
          total: `${plural(c.total ?? 0, 'lead', 'leads')} e ${plural(c.trafego ?? 0, 'visita', 'visitas')}${mes ? ` em ${mes}` : ''}`,
          problemas: achados.length,
          detalhe: [
            achados.map((a) => TIPO_D10[a.tipo] ?? legivel(a.tipo)).join(' · '),
            `formulário ${fmt(c.formulario)} (média ${fmt(c.media_formulario)}) · WhatsApp ${fmt(c.whatsapp)} (média ${fmt(c.media_whatsapp)})`,
          ]
            .filter(Boolean)
            .join(' · '),
        }
      },
    },
    {
      chave: '10E',
      titulo: 'Qualidade dos leads',
      ler: (dim) => {
        const q = det(dim).qualidade
        if (!q) return null
        return {
          total: plural(q.total ?? 0, 'lead analisado', 'leads analisados'),
          problemas: q.spam ?? 0,
          detalhe: [q.percentual != null ? `${fmt(q.percentual)}% spam` : null, porTipo(q.por_motivo ?? {}, MOTIVO_SPAM)].filter(Boolean).join(' · ') || null,
        }
      },
    },
    {
      chave: 'lead_zerado',
      titulo: 'Alerta de lead zerado',
      ler: (dim) => {
        if (!out(dim).subchecagens?.lead_zerado && !('alerta_lead_zerado' in det(dim))) return null
        const a = det(dim).alerta_lead_zerado
        return { total: 'Leads de todos os canais somados', problemas: a ? true : 0, detalhe: a ? 'alerta aberto' : null }
      },
    },
    {
      chave: 'site',
      titulo: 'Formulários e WhatsApp no site',
      ler: (dim) => {
        const d = det(dim)
        if (!d.site || !Array.isArray(d.paginas)) return null
        const comForm = d.paginas.filter((p) => p.formularios?.length).length
        const comWpp = d.paginas.filter((p) => p.whatsapp?.length).length
        return {
          total: plural(d.site.paginas_lidas ?? d.paginas.length, 'página lida', 'páginas lidas'),
          estado: 'info',
          detalhe: `${plural(comForm, 'com formulário', 'com formulário')} · ${plural(comWpp, 'com WhatsApp', 'com WhatsApp')}`,
        }
      },
    },
  ],
}

// Dimensões sem nota por natureza (a API manda score null) — RN-119/120/121 e guia de 18/11.
export const SEM_NOTA = new Set([8, 9, 10])

// A dimensão rodou mas não conseguiu avaliar (não é "sem problemas")
export function naoAvaliada(dim) {
  if (!dim) return false
  if (dim.status === 'skipped') return true
  if (dim.output?.conta_no_score === false) return true // D10 fora do Score (tráfego abaixo do mínimo)
  // D9 "sem dado": só é "Não apurado" na linha toda quando NADA foi medido (nem noites, nem páginas).
  // Com páginas medidas agora, vale a severidade da API (OK, como no homolog) e só a linha
  // "Noites do Sentinela" fica "Não apurado". Thiago, 23/11/2026 — dúvida anotada para o PO.
  if (dim.output?.classificacao_ttfb === 'sem_dado') {
    const paginas = dim.detail?.details?.paginas ?? []
    return !paginas.some((p) => p.situacao === 'medida')
  }
  return false
}
