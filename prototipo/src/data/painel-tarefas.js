import { ANALISTAS, CLIENTES, DEVS, PERFIS, copiarPara, situacaoInicial, tarefas as tarefasDaFila, todas } from './fila-execucao.js'
import { acoesConteudo } from './conteudo.js'

// Dados do PAINEL DE TAREFAS (menu "Painel de Tarefas") — tela NOVA, não existe no homolog (Thiago, 16/12/2026).
//
// O que é real × inventado:
//   - Real (texto): as ações são as da Fila de Ações / Conteúdo do projeto 30, com nome fictício.
//   - Real (nomes de BU): "Busca Cliente" e "Ideal Marketing" (campo company.name da API) e "Doutores da Web"
//     (dito pelo Thiago). "MPI Solutions" vem do PRD V1 e do código antigo do dev. ⚠️ Confirmar a lista completa.
//   - ⚠️ FICTÍCIO: qual cliente é de qual BU (menos Modular Containers = Busca Cliente), as pessoas, as datas,
//     os responsáveis, os motivos de descarte e todo o histórico de outubro a dezembro.
//   - NOVO: o status "Em progresso". O homolog prevê `in_execution` ("Em execução") no código, sem uso visto.

export const HOJE = '2026-12-16' // data fixa do protótipo: os números não mudam com o passar dos dias

export const BUS = ['Busca Cliente', 'Doutores da Web', 'Ideal Marketing', 'MPI Solutions']
const BU_DO_CLIENTE = { modular: 'Busca Cliente', aco: 'Doutores da Web', hidro: 'Ideal Marketing', lumina: 'MPI Solutions' }
const CLIENTES_BU = Object.fromEntries(Object.entries(CLIENTES).map(([k, c]) => [k, { ...c, bu: BU_DO_CLIENTE[k] }]))
const chaveDoCliente = (id) => Object.keys(CLIENTES).find((k) => CLIENTES[k].id === id)

export const PERFIS_PAINEL = {
  analista: { ...ANALISTAS[0], papel: 'analista' },
  dev: PERFIS.dev,
  gestor: PERFIS.gestor,
}
export const PESSOAS = [...ANALISTAS.map((p) => ({ ...p, papel: 'analista' })), ...DEVS.map((p) => ({ ...p, papel: 'dev' }))]

// Tipos de tarefa: o que cada papel faz no fluxo que já existe.
// `cor`: fatia da pizza. As 4 passaram no teste de daltonismo, todas contra todas (16/12/2026).
export const TIPOS = {
  decidir: { rotulo: 'Decidir ação', cor: 'accent.600', papel: 'analista', onde: 'Fila de Ações' },
  revisar: { rotulo: 'Revisar texto', cor: 'cyan.500', papel: 'analista', onde: 'Conteúdo' },
  validar: { rotulo: 'Validar entrega', cor: 'amber.500', papel: 'analista', onde: 'Fila de Ações' },
  executar: { rotulo: 'Executar', cor: 'purple.500', papel: 'dev', onde: 'Fila de Execução' },
}

const ANALISTA_DO_CLIENTE = { modular: 'analista-ana', hidro: 'analista-ana', aco: 'analista-marcos', lumina: 'analista-marcos' }
const DEV_DO_CLIENTE = { modular: 'dev-lucas', aco: 'dev-bruna', hidro: 'dev-rafael', lumina: 'dev-lucas' }
const nome = (id) => PESSOAS.find((p) => p.id === id)?.nome

const MOTIVOS = [
  'A página vai sair do ar na reformulação do site.',
  'O cliente pediu para manter o texto como está.',
  'O termo não faz parte do que o cliente vende.',
  'O problema já foi resolvido em outra ação.',
]

// Sorteio com semente fixa: os dados saem sempre iguais
let semente = 20261216
const sorteio = () => {
  semente = (semente * 1103515245 + 12345) % 2147483648
  return semente / 2147483648
}
const inteiro = (a, b) => a + Math.floor(sorteio() * (b - a + 1))
const dd = (n) => String(n).padStart(2, '0')
const iso = (d, h = inteiro(9, 17)) => `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}T${dd(h)}:${dd(inteiro(0, 59))}:00`
const diaUtil = (d) => {
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1)
  return d
}
const diasAntes = (data, n) => {
  const d = new Date(data)
  d.setDate(d.getDate() - n)
  return diaUtil(d)
}

function montar() {
  const tarefas = []
  const situacao = {}
  let giro = 0
  const proxima = (lista) => lista[giro++ % lista.length]

  const nova = (tipo, chave, acao, prefixo, sit, ciclo) => {
    const base = chave === 'modular' ? { ...acao } : copiarPara(acao, CLIENTES[chave])
    const id = `${prefixo}-${tipo}-${chave}-${tarefas.length}`
    tarefas.push({ ...base, id, tipo, cliente: CLIENTES_BU[chave], ciclo, conteudo: null })
    situacao[id] = sit
  }
  const responsavelDe = (tipo, chave) => (TIPOS[tipo].papel === 'analista' ? ANALISTA_DO_CLIENTE : DEV_DO_CLIENTE)[chave]

  // 1) Execução em aberto: as mesmas tarefas da Fila de Execução
  for (const t of tarefasDaFila) {
    const id = `fila-${t.id}`
    tarefas.push({ ...t, id, tipo: 'executar', cliente: CLIENTES_BU[chaveDoCliente(t.cliente.id)] })
    situacao[id] = { ...(situacaoInicial[t.id] ?? {}) }
    const c = situacao[id].concluida
    if (c) situacao[id].iniciada_em = iso(diasAntes(c.em, 1), 9)
  }
  const emProgresso = { 'fila-988': '2026-12-15T09:20:00', 'fila-ct-f9': '2026-12-11T14:00:00', 'fila-412-991': '2026-12-14T10:10:00', 'fila-518-993': '2026-12-16T08:45:00' }
  for (const [id, em] of Object.entries(emProgresso)) if (situacao[id]) situacao[id].iniciada_em = em

  // 2) Em aberto do analista
  for (const chave of Object.keys(CLIENTES)) {
    const r = responsavelDe('decidir', chave)
    const aberta = (dias, iniciada) => ({ responsavel: r, atribuida_em: iso(diasAntes(`${HOJE}T12:00:00`, dias)), ...(iniciada ? { iniciada_em: iso(diasAntes(`${HOJE}T12:00:00`, iniciada)) } : {}) })
    const nDecidir = inteiro(3, 5)
    const nValidar = inteiro(1, 3)
    for (let i = 0; i < nDecidir; i++) nova('decidir', chave, proxima(todas), 'ab', aberta(inteiro(2, 9), i === 0 ? 1 : 0), '2026-12-01')
    nova('revisar', chave, proxima(acoesConteudo), 'ab', aberta(inteiro(2, 6), chave === 'modular' ? 2 : 0), '2026-12-01')
    for (let i = 0; i < nValidar; i++) nova('validar', chave, proxima(todas), 'ab', aberta(inteiro(1, 5), 0), '2026-11-01')
  }

  // 3) Histórico: o que foi concluído ou descartado de outubro a dezembro
  for (const [mes, ultimoDia, fator] of [[10, 31, 1], [11, 30, 1.2], [12, 15, 0.6]]) {
    for (const chave of Object.keys(CLIENTES)) {
      for (const [tipo, quantas] of [['decidir', 8], ['executar', 5], ['validar', 4], ['revisar', 2]]) {
        const n = Math.max(1, Math.round((quantas + inteiro(-1, 1)) * fator))
        for (let i = 0; i < n; i++) {
          const dia = new Date(2026, mes - 1, inteiro(1, ultimoDia))
          // fim de semana vai para a segunda seguinte, sem sair do mês
          while ((dia.getDay() === 0 || dia.getDay() === 6) && dia.getDate() < ultimoDia) dia.setDate(dia.getDate() + 1)
          if (dia.getDay() === 0 || dia.getDay() === 6) diaUtil(dia)
          const fim = iso(dia, inteiro(13, 17))
          const inicio = iso(diasAntes(fim, tipo === 'executar' ? inteiro(0, 4) : inteiro(0, 1)), inteiro(8, 12))
          const r = responsavelDe(tipo, chave)
          const descartada = tipo === 'decidir' && sorteio() < 0.28
          nova(tipo, chave, proxima(tipo === 'revisar' ? acoesConteudo : todas), 'hist', {
            responsavel: r,
            atribuida_em: iso(diasAntes(inicio, inteiro(1, 5)), 9),
            iniciada_em: inicio,
            ...(descartada
              ? { descartada: { por: nome(r), em: fim, motivo: MOTIVOS[inteiro(0, MOTIVOS.length - 1)] } }
              : { concluida: { por: nome(r), em: fim, observacao: '' } }),
          }, `2026-${dd(mes)}-01`)
        }
      }
    }
  }
  return { tarefas, situacao }
}

export const { tarefas: tarefasPainel, situacao: situacaoPainel } = montar()
