// Sugestões de bonificação — EXEMPLO para o protótipo.
// ⚠️ FICTÍCIO: o projeto 30 nunca rodou a bonificação (GET /projects/30/bonificacao → execucao.status "nunca_rodou",
// listas vazias). As palavras abaixo foram inventadas no formato que o homolog lê (campos do código do homolog,
// 09/12/2026): keyword, status, search_volume, similarity, reference_keyword (palavra do estudo), source_keyword,
// decided_by, decided_at, sent_to_mpi_plus_at, expires_at, expired_at, incorporated_at, discard_reason,
// exclusion_reason, exclusion_evidence.
// As vagas (pacote 40, teto 50%, limite 20) são as REAIS do projeto 30.

import bonificacaoApi from './ficticio/bonificacao.json'

const helena = { id: 1, name: 'Helena Costa' }
const dias = (n) => new Date(Date.now() + n * 864e5).toISOString()

export const bonificacaoExemplo = {
  vagas: bonificacaoApi.data.vagas,
  execucao: {
    status: 'done',
    reason: null,
    avisos: [],
    finished_at: dias(-1),
    contadores: { candidatas: 160, similares: 14, sugeridas: 5, excluidas: 3 },
  },
  sugeridas: [
    { id: 101, keyword: 'container escritório usado', status: 'sugerida', search_volume: 2400, similarity: 0.91, reference_keyword: 'container escritório', source_keyword: 'container escritório' },
    { id: 102, keyword: 'container para depósito', status: 'sugerida', search_volume: 1900, similarity: 0.86, reference_keyword: 'container almoxarifado', source_keyword: 'container almoxarifado' },
    { id: 103, keyword: 'container loja', status: 'sugerida', search_volume: 1300, similarity: 0.82, reference_keyword: 'container lanchonete', source_keyword: 'container lanchonete' },
    { id: 104, keyword: 'container casa', status: 'sugerida', search_volume: 6600, similarity: 0.79, reference_keyword: 'container habitável', source_keyword: 'container habitável' },
    { id: 105, keyword: 'módulo sanitário', status: 'sugerida', search_volume: null, similarity: 0.77, reference_keyword: 'container banheiro', source_keyword: 'container banheiro' },
  ],
  aceitas: [],
  enviadas: [
    { id: 201, keyword: 'container refeitório para obra', status: 'enviada', search_volume: 390, similarity: 0.93, reference_keyword: 'container refeitório', decided_by: helena, decided_at: dias(-6), sent_to_mpi_plus_at: dias(-6), expires_at: dias(24) },
    { id: 202, keyword: 'aluguel de container escritório', status: 'enviada', search_volume: 880, similarity: 0.9, reference_keyword: 'container escritório', decided_by: helena, decided_at: dias(-3), sent_to_mpi_plus_at: dias(-3), expires_at: dias(27) },
  ],
  vencidas: [
    { id: 301, keyword: 'container guarita preço', status: 'vencida', search_volume: 320, similarity: 0.88, reference_keyword: 'container guarita', decided_by: helena, sent_to_mpi_plus_at: dias(-40), expired_at: dias(-10) },
  ],
  incorporadas: [
    { id: 401, keyword: 'container vestiário obra', status: 'incorporada', search_volume: 210, similarity: 0.92, reference_keyword: 'container vestiário', decided_by: helena, sent_to_mpi_plus_at: dias(-60), incorporated_at: dias(-45) },
  ],
  descartadas: [
    { id: 501, keyword: 'container marítimo 40 pés', status: 'descartada', search_volume: 5400, similarity: 0.74, reference_keyword: 'container', decided_by: helena, decided_at: dias(-6), discard_reason: 'O cliente não vende container marítimo.' },
  ],
  excluidas: [
    { id: 601, keyword: 'containers escritório', status: 'excluida', search_volume: 480, exclusion_reason: 'quase-sinonimo', exclusion_evidence: 'container escritório' },
    { id: 602, keyword: 'container sala de aula preço', status: 'excluida', search_volume: 140, exclusion_reason: 'ja-tem-pagina', exclusion_evidence: 'https://www.modularcontainers.com.br/container-sala-de-aula' },
    { id: 603, keyword: 'container frigorífico usado', status: 'excluida', search_volume: 260, exclusion_reason: 'sem-vaga', exclusion_evidence: null },
  ],
}
