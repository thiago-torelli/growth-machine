// ⚠️ EXEMPLO FICTÍCIO — só do protótipo (pedido do Thiago, 25/11/2026).
// Uma página com 4 ações, para mostrar a linha à esquerda dos grupos na Fila de Ações (variação B):
//   1. Crítica independente  → linha cinza
//   2. Média  ┐ ligadas ("Executar junto", pacote obrigatório) → linha azul com o elo
//   3. Média  ┘
//   4. Baixa independente    → depois de um pulo, a linha volta a ser cinza
// As ações são CÓPIAS de ações reais da Dimensão 2 (P21, P72, P67 e P111), com a página trocada para
// /container-portaria, que não existe no projeto (conferido: nenhuma menção nos dados). No projeto 30 não há
// nenhuma página com esse caso.

const URL_EXEMPLO = 'https://www.modularcontainers.com.br/container-portaria'
const CAMINHO_EXEMPLO = 'container-portaria'

// troca a página de origem pela do exemplo em todos os textos da ação
function naPaginaExemplo(acao, caminhoOrigem, extra = {}) {
  const json = JSON.stringify(acao).split(caminhoOrigem).join(CAMINHO_EXEMPLO)
  return { ...JSON.parse(json), ...extra }
}

export function comAcoesDeExemplo(dados) {
  if (!dados?.secoes) return dados
  const todas = dados.secoes.flatMap((s) => s.blocos.flatMap((b) => b.acoes))
  const pela = (p) => todas.find((a) => a.prioridade === p)
  const [critica, titleMeta, autor, baixa] = [pela(21), pela(72), pela(67), pela(111)]
  if (!critica || !titleMeta || !autor || !baixa) return dados

  const a1 = naPaginaExemplo(critica, 'container-cozinha', { id: 'exemplo-1', prioridade: 21.1, veio_de: null })
  const a2 = naPaginaExemplo(titleMeta, 'container-banheiro', { id: 'exemplo-2', prioridade: 21.2, veio_de: null })
  const a3 = {
    ...autor,
    id: 'exemplo-3',
    prioridade: 21.3,
    veio_de: null,
    descricao: autor.descricao.replace('nas páginas informativas', 'na página /container-portaria'),
    payload: { ...autor.payload, paginas: [URL_EXEMPLO], paginas_afetadas: 1, contagem: 1 },
  }
  const a4 = naPaginaExemplo(baixa, 'construcoes-modulos-habitacionais-jogos-olimpicos', { id: 'exemplo-4', prioridade: 21.4, veio_de: null })

  const blocos = [
    { id: 'exemplo-b1', titulo: URL_EXEMPLO, subtitulo: 'página · 1 texto', tipo: 'isolated_item', prioridade: 21.1, acoes: [a1] },
    { id: 'exemplo-b2', titulo: URL_EXEMPLO, subtitulo: 'página', tipo: 'mandatory_package', prioridade: 21.2, acoes: [a2, a3] },
    { id: 'exemplo-b3', titulo: URL_EXEMPLO, subtitulo: 'página', tipo: 'isolated_item', prioridade: 21.4, acoes: [a4] },
  ]

  const secoes = dados.secoes.map((s) => {
    if (s.dimensao !== 2) return s
    // entra logo depois do bloco da P21 (/container-cozinha), para aparecer perto do topo
    const i = s.blocos.findIndex((b) => b.acoes.some((a) => a.prioridade === 21))
    const novos = [...s.blocos]
    novos.splice(i + 1, 0, ...blocos)
    const sev = { ...s.severidades }
    sev.critical += 1
    sev.medium += 2
    sev.low += 1
    return { ...s, blocos: novos, severidades: sev }
  })
  return { ...dados, secoes, resumo: { ...dados.resumo, pendentes: (dados.resumo?.pendentes ?? 0) + 4 } }
}
