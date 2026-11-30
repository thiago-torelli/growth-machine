import { useMemo, useRef, useState } from 'react'
import { acoesConteudo, textoGerado, trabalhoInicial, trabalhoNovo } from '../../data/conteudo.js'

// Estado da aba Conteúdo. Fica no App, para não se perder ao trocar de aba.
// Regras e textos: docs/conteudo-inventario.md. No protótipo, nada é salvo, e o "MPI Plus" é simulado
// com um tempo de espera (gerar = 3 s; regerar bloco = 2 s; enviar = 1,5 s).

// Etapa da ação na aba (os filtros do topo)
export const ETAPAS = [
  { chave: 'liberar', rotulo: 'Para liberar', subtitulo: 'Páginas novas: confira se o site já tem página para a busca e registre o diferencial.' },
  { chave: 'gerar', rotulo: 'Para gerar', subtitulo: 'Ações aprovadas na Fila, prontas para pedir o texto ao MPI Plus.' },
  { chave: 'gerando', rotulo: 'Gerando', subtitulo: 'O MPI Plus está escrevendo o texto. Ele volta para revisão quando ficar pronto.' },
  { chave: 'revisar', rotulo: 'Para revisar', subtitulo: 'Leia o texto gerado, ajuste o que for preciso e aprove.' },
  { chave: 'enviadas', rotulo: 'Enviadas', subtitulo: 'Textos aprovados. O CS leva ao cliente no MPI Plus e, depois, o dev publica pela Fila de Execução.' },
]

export function etapaDe(t) {
  if (!t) return 'gerar'
  if (t.portao?.exige && t.portao.estado !== 'released') return 'liberar'
  const s = t.geracao?.asset_status
  if (s === 'generating') return 'gerando'
  if (s === 'in_review') return 'revisar'
  if (s === 'approved') return 'enviadas'
  return 'gerar' // sem texto, falha na geração ou ajuste solicitado
}

const agora = () => new Date().toISOString()

// `acoesDaFila`: ações de conteúdo aprovadas na Fila nesta sessão (decisões do App)
export function useConteudo({ acoesDaFila = [], usuario = 'Helena Costa' } = {}) {
  const [trabalho, setTrabalho] = useState(trabalhoInicial)
  const timers = useRef([])

  const acoes = useMemo(() => {
    const ids = new Set(acoesConteudo.map((a) => a.id))
    return [...acoesConteudo, ...acoesDaFila.filter((a) => !ids.has(a.id))]
  }, [acoesDaFila])

  const de = (a) => trabalho[a.id] ?? trabalhoNovo(a)
  const mudar = (a, fn) => setTrabalho((tr) => ({ ...tr, [a.id]: fn(tr[a.id] ?? trabalhoNovo(a)) }))
  const depois = (ms, fn) => timers.current.push(setTimeout(fn, ms))
  const evento = (t, ev) => ({ ...t.asset, trilha: [...(t.asset?.trilha ?? []), { evento: ev, quem: usuario, quando: agora() }] })
  const novaVersao = (asset, origem) => {
    const numero = (asset.versao?.numero ?? 1) + 1
    return { ...asset, versao: { numero, origem }, versoes: [...(asset.versoes ?? []), { numero, origem, criada_por: usuario, criada_em: agora() }] }
  }

  const acoesDeTrabalho = {
    // Etapa 1 — checagem de página nova
    liberar: (a, { tipo, diferencial, justificativa }) =>
      mudar(a, (t) => ({ ...t, portao: { ...t.portao, estado: 'released', liberacao: { diferencial_tipo: tipo, diferencial, justificativa, liberada_por: usuario, liberada_em: agora() } } })),
    rechecar: (a) => {
      const antes = de(a).portao?.estado
      mudar(a, (t) => ({ ...t, portao: { ...t.portao, estado: 'checking' } }))
      depois(2000, () => mudar(a, (t) => ({ ...t, portao: { ...t.portao, estado: antes } })))
    },
    // Etapa 2 — pedir o texto ao MPI Plus
    gerar: (a, productContext) => {
      mudar(a, (t) => ({
        ...t,
        geracao: { ...t.geracao, asset_status: 'generating', product_context: productContext },
        asset: { ...(t.asset ?? {}), estado: 'generating', rodada: (t.asset?.rodada ?? 0) + 1, conteudo: null, ajuste: t.asset?.ajuste ?? null, trilha: t.asset?.trilha ?? [], versoes: [] },
      }))
      depois(3000, () =>
        mudar(a, (t) => ({
          ...t,
          geracao: { ...t.geracao, asset_status: 'in_review' },
          asset: {
            ...t.asset,
            estado: 'in_review',
            conteudo: textoGerado(a),
            versao: { numero: 1, origem: 'generated' },
            versoes: [{ numero: 1, origem: 'generated', criada_por: 'MPI Plus', criada_em: agora() }],
            trilha: [...(t.asset?.trilha ?? []), { evento: 'version_created', quem: 'MPI Plus', quando: agora() }],
            bloco_em_regeracao: null,
          },
        })),
      )
    },
    // Etapas 3 e 4 — revisar e aprovar
    aprovarBloco: (a, id) =>
      mudar(a, (t) => ({ ...t, asset: { ...evento(t, 'block_approved'), conteudo: { ...t.asset.conteudo, blocos: t.asset.conteudo.blocos.map((b) => (b.id === id ? { ...b, aprovado: true } : b)) } } })),
    editarBloco: (a, id, texto) =>
      mudar(a, (t) => ({
        ...t,
        asset: novaVersao({ ...evento(t, 'block_edited'), conteudo: { ...t.asset.conteudo, blocos: t.asset.conteudo.blocos.map((b) => (b.id === id ? { ...b, texto, aprovado: false, editado: true } : b)) } }, 'manual_edit'),
      })),
    regerarBloco: (a, id) => {
      mudar(a, (t) => ({ ...t, asset: { ...evento(t, 'block_regeneration_requested'), bloco_em_regeracao: id } }))
      depois(2000, () =>
        mudar(a, (t) => ({
          ...t,
          asset: novaVersao(
            { ...t.asset, bloco_em_regeracao: null, conteudo: { ...t.asset.conteudo, blocos: t.asset.conteudo.blocos.map((b) => (b.id === id ? { ...b, aprovado: false, regerado: true } : b)) } },
            'block_regenerated',
          ),
        })),
      )
    },
    aprovarTexto: (a) => {
      mudar(a, (t) => ({
        ...t,
        geracao: { ...t.geracao, asset_status: 'approved', sync_status: 'pending' },
        asset: {
          ...evento(t, 'approved'),
          estado: 'approved',
          conteudo: { ...t.asset.conteudo, blocos: t.asset.conteudo.blocos.map((b) => ({ ...b, aprovado: true })) },
          liberacao: { aprovado_por: usuario, aprovado_em: agora(), sync_status: 'pending' },
        },
      }))
      depois(1500, () => mudar(a, (t) => ({ ...t, geracao: { ...t.geracao, sync_status: 'sent' }, asset: { ...t.asset, liberacao: { ...t.asset.liberacao, sync_status: 'sent' } } })))
    },
    solicitarAjuste: (a, motivo) =>
      mudar(a, (t) => ({
        ...t,
        modo: 'refazer',
        geracao: { ...t.geracao, asset_status: 'changes_requested' },
        asset: { ...evento(t, 'changes_requested'), estado: 'changes_requested', ajuste: { pedido_por: usuario, pedido_em: agora(), motivo } },
      })),
    reenviar: (a) => {
      mudar(a, (t) => ({ ...t, geracao: { ...t.geracao, sync_status: 'pending' }, asset: { ...t.asset, liberacao: { ...t.asset.liberacao, sync_status: 'pending' } } }))
      depois(1500, () => mudar(a, (t) => ({ ...t, geracao: { ...t.geracao, sync_status: 'sent' }, asset: { ...t.asset, liberacao: { ...t.asset.liberacao, sync_status: 'sent' } } })))
    },
  }

  return { acoes, de, ...acoesDeTrabalho }
}
