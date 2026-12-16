import { acoesDados } from './mock.js'
import { acoesConteudo, trabalhoInicial } from './conteudo.js'

// Dados da FILA DE EXECUÇÃO (menu "Fila de Execução") — protótipo, 02/12/2026.
//
// O que é real × inventado:
//   - Real (homolog, tela FrontendScreen): a fila junta TODOS os clientes, um grupo por cliente e ciclo, com
//     Ação · Página · Severidade · Dimensão · Aprovada (por quem, quando) · "Concluído" (URL alterada +
//     observação) · "Ver ação" (descrição + texto aprovado com "Copiar") · faixa "Devolvida: motivo — por X em dd/mm".
//   - Real (texto): as ações da Modular Containers são as da Fila de Ações (projeto 30 com nome fictício).
//   - ⚠️ FICTÍCIO: que essas ações estão APROVADAS (no projeto 30 nenhuma ação de front-end foi aprovada).
//   - ⚠️ FICTÍCIO: os outros 3 clientes. As ações deles são cópias das da Modular Containers, com o domínio
//     e a palavra principal trocados.
//   - ⚠️ FICTÍCIO E NOVO (não existe no homolog): RESPONSÁVEL da tarefa (pegar / atribuir), os devs e o gestor.

export const DEVS = [
  { id: 'dev-lucas', nome: 'Lucas Martins' },
  { id: 'dev-bruna', nome: 'Bruna Teixeira' },
  { id: 'dev-rafael', nome: 'Rafael Gomes' },
]
// Analistas (FICTÍCIOS): os mesmos que aparecem como "Aprovada por". Usados no Painel de Tarefas.
export const ANALISTAS = [
  { id: 'analista-ana', nome: 'Ana Ribeiro' },
  { id: 'analista-marcos', nome: 'Marcos Lima' },
]
// Quem está logado (botão "Logado como" do protótipo)
export const PERFIS = {
  dev: { id: 'dev-lucas', nome: 'Lucas Martins', papel: 'dev' },
  // mesmo dev, outro cenário: muitas tarefas com ele (a tabela "Atribuídas a mim" já pagina)
  devMuitas: { id: 'dev-lucas', nome: 'Lucas Martins', papel: 'dev', cenario: 'muitas' },
  gestor: { id: 'gestor-helena', nome: 'Helena Costa', papel: 'gestor' },
}
export const nomeDe = (id) => [...DEVS, ...ANALISTAS].find((d) => d.id === id)?.nome ?? (id === PERFIS.gestor.id ? PERFIS.gestor.nome : null)

const CICLO = '2026-11-01'
export const todas = (acoesDados?.secoes ?? []).flatMap((s) => (s.blocos ?? []).flatMap((b) => b.acoes ?? []))
const porId = (id) => todas.find((a) => a.id === id)

export const CLIENTES = {
  modular: { id: 30, nome: 'Modular Containers', site: 'www.modularcontainers.com.br' },
  aco: { id: 412, nome: 'Aço Forte Estruturas', site: 'www.acoforteestruturas.com.br', dominio: 'acoforteestruturas', palavra: 'galpao', Palavra: 'Galpão' },
  hidro: { id: 518, nome: 'Hidrobombas Vale', site: 'www.hidrobombasvale.com.br', dominio: 'hidrobombasvale', palavra: 'bomba', Palavra: 'Bomba' },
  lumina: { id: 733, nome: 'Lumina Iluminação Industrial', site: 'www.luminaindustrial.com.br', dominio: 'luminaindustrial', palavra: 'luminaria', Palavra: 'Luminária' },
}

// Cópia de uma ação da Modular Containers para outro cliente (troca domínio, nome e palavra principal)
export function copiarPara(a, c) {
  const texto = JSON.stringify(a)
    .replaceAll('modularcontainers', c.dominio)
    .replaceAll('Modular Containers', c.nome)
    .replaceAll('containers', `${c.palavra}s`)
    .replaceAll('container', c.palavra)
    .replaceAll('Containers', `${c.Palavra}s`)
    .replaceAll('Container', c.Palavra)
  return { ...JSON.parse(texto), id: `${c.id}-${a.id}` }
}

const dia = (d, h = '10:00') => `2026-${d}T${h}:00`

// [id da ação, cliente, aprovada por, aprovada em]
const LISTA = [
  // Modular Containers (ações reais do projeto, aprovação fictícia)
  [988, 'modular', 'Ana Ribeiro', dia('11-24', '09:10')],
  [989, 'modular', 'Ana Ribeiro', dia('11-24', '09:12')],
  [990, 'modular', 'Ana Ribeiro', dia('11-24', '09:15')],
  [669, 'modular', 'Ana Ribeiro', dia('11-25', '14:02')],
  [672, 'modular', 'Ana Ribeiro', dia('11-25', '14:05')],
  [733, 'modular', 'Helena Costa', dia('11-26', '10:30')],
  [734, 'modular', 'Helena Costa', dia('11-26', '10:31')],
  [977, 'modular', 'Ana Ribeiro', dia('11-27', '16:40')],
  [983, 'modular', 'Ana Ribeiro', dia('11-27', '16:42')],
  [995, 'modular', 'Ana Ribeiro', dia('11-28', '11:00')],
  [665, 'modular', 'Helena Costa', dia('11-28', '11:20')],
  // Aço Forte Estruturas
  [991, 'aco', 'Marcos Lima', dia('11-21', '15:00')],
  [992, 'aco', 'Marcos Lima', dia('11-21', '15:02')],
  [669, 'aco', 'Marcos Lima', dia('11-22', '09:40')],
  [980, 'aco', 'Marcos Lima', dia('11-22', '09:45')],
  [984, 'aco', 'Marcos Lima', dia('11-22', '09:47')],
  [735, 'aco', 'Marcos Lima', dia('11-23', '13:15')],
  // Hidrobombas Vale
  [988, 'hidro', 'Ana Ribeiro', dia('11-19', '10:00')],
  [993, 'hidro', 'Ana Ribeiro', dia('11-19', '10:03')],
  [994, 'hidro', 'Ana Ribeiro', dia('11-19', '10:05')],
  [981, 'hidro', 'Ana Ribeiro', dia('11-20', '17:20')],
  [736, 'hidro', 'Ana Ribeiro', dia('11-20', '17:25')],
  // Lumina Iluminação Industrial
  [990, 'lumina', 'Marcos Lima', dia('11-29', '08:50')],
  [666, 'lumina', 'Marcos Lima', dia('11-29', '08:55')],
  [982, 'lumina', 'Marcos Lima', dia('11-30', '12:10')],
  [986, 'lumina', 'Marcos Lima', dia('11-30', '12:12')],
  [987, 'lumina', 'Marcos Lima', dia('11-30', '12:15')],
  [714, 'lumina', 'Marcos Lima', dia('12-01', '09:30')],
]

// Ações de CONTEÚDO com texto aprovado na aba Conteúdo (vêm com o texto para copiar)
const DE_CONTEUDO = ['ct-f9', 'ct-f10', 683]

function montar() {
  const itens = []
  for (const [id, chave, aprovador, em] of LISTA) {
    const base = porId(id)
    if (!base) continue
    const c = CLIENTES[chave]
    const a = chave === 'modular' ? { ...base } : copiarPara(base, c)
    itens.push({ ...a, cliente: c, ciclo: CICLO, aprovada_por: aprovador, aprovada_em: em, conteudo: null })
  }
  for (const id of DE_CONTEUDO) {
    const a = acoesConteudo.find((x) => x.id === id)
    const t = trabalhoInicial[id]
    if (!a || !t?.asset?.conteudo) continue
    itens.push({ ...a, cliente: CLIENTES.modular, ciclo: CICLO, aprovada_por: t.asset.liberacao?.aprovado_por, aprovada_em: t.asset.liberacao?.aprovado_em, conteudo: { ...t.asset.conteudo, versao: t.asset.versao?.numero ?? 1 } })
  }
  return itens
}

export const tarefas = montar()

// ⚠️ FICTÍCIO: situação inicial de cada tarefa (responsável, devolução, conclusão).
// Chave = id da tarefa. O que não está aqui começa SEM RESPONSÁVEL.
const ini = (responsavel, extra = {}) => ({ responsavel, atribuida_por: responsavel === 'dev-lucas' ? 'Lucas Martins' : 'Helena Costa', atribuida_em: dia('12-01', '09:00'), ...extra })
export const situacaoInicial = {
  988: ini('dev-lucas'),
  989: ini('dev-lucas'),
  733: ini('dev-lucas', { devolucao: { motivo: 'A meta description ficou com mais de 160 caracteres.', devolvida_por: 'Ana Ribeiro', devolvida_em: dia('12-02', '08:40') } }),
  'ct-f9': ini('dev-lucas'),
  '412-991': ini('dev-bruna'),
  '412-992': ini('dev-bruna'),
  '412-669': ini('dev-bruna', { concluida: { por: 'Bruna Teixeira', em: dia('12-01', '17:30'), url: 'https://www.acoforteestruturas.com.br/', observacao: 'Corrigido no template do rodapé.' } }),
  '518-988': ini('dev-rafael'),
  '518-993': ini('dev-rafael'),
  '518-981': ini('dev-rafael', { concluida: { por: 'Rafael Gomes', em: dia('12-02', '10:15'), url: 'https://www.hidrobombasvale.com.br/', observacao: '' } }),
  977: ini('dev-bruna'),
}

// ⚠️ FICTÍCIO: cenário "Dev com muitas tarefas" — as 12 primeiras tarefas sem responsável também vão para o Lucas.
export const situacaoMuitas = {
  ...situacaoInicial,
  ...Object.fromEntries(
    tarefas
      .filter((t) => !situacaoInicial[t.id])
      .slice(0, 12)
      .map((t) => [t.id, ini('dev-lucas')]),
  ),
}
