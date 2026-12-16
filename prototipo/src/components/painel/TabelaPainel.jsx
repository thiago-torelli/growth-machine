import { useEffect, useState } from 'react'
import { Box, Button, Flex, IconButton, Table, Text, chakra } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { Paginacao } from '../Paginacao.jsx'
import { BarraFiltrosOrdenacao, filtrar, ordenar } from '../execucao/FiltrosOrdenacao.jsx'
import { EscolherResponsavel, Responsavel, Severidade, Vazio, useColunaFixa } from '../execucao/FilaExecucao.jsx'
import { Onde } from '../acoes/FilaDeAcoes.jsx'
import { ORDEM_SEVERIDADE, SEVERIDADE, mesCurto, tituloCurto, urlDaAcao } from '../acoes/regras.js'
import { nomeDe } from '../../data/fila-execucao.js'
import { TIPOS } from '../../data/painel-tarefas.js'
import { ORDEM_STATUS, STATUS, aberta, diaMes, fimDe, haDias, statusDe } from './painel.js'

// Tabela do Painel de Tarefas: a mesma da Fila de Execução (busca, filtros, ordenação, paginação, coluna fixa)
// + Tipo, Início e Fim. Também é o registro do que já foi feito: uma linha por tarefa (Thiago, 16/12/2026).

const POR_PAGINA = 10
const Marcar = chakra('input')
export const filtroVazio = () => ({ busca: '', regras: [], ordens: [] })
const porTexto = (fn) => (a, b) => fn(a).localeCompare(fn(b), 'pt-BR')

export function StatusTarefa({ s }) {
  const st = STATUS[statusDe(s)]
  return <Tag tone={st.tone} label={st.rotulo} icon={st.icone} size="sm" />
}

// Ordem padrão: em progresso, devolvida, a fazer (mais grave primeiro) e, no fim, o que terminou (mais recente primeiro)
const ordemPadrao = (painel) => (a, b) => {
  const [x, y] = [painel.de(a), painel.de(b)]
  const peso = (s) => (aberta(s) ? ORDEM_STATUS.indexOf(statusDe(s)) : 9)
  return peso(x) - peso(y) || (aberta(x) ? ORDEM_SEVERIDADE.indexOf(a.severidade) - ORDEM_SEVERIDADE.indexOf(b.severidade) : fimDe(y).localeCompare(fimDe(x)))
}

// Colunas que dá para filtrar e ordenar
export function camposDaTabela(lista, painel, { gestor, tipos, status = true }) {
  const conta = (fn) => lista.filter(fn).length
  const clientes = [...new Map(lista.map((t) => [t.cliente.id, t.cliente])).values()].sort(porTexto((c) => c.nome))
  const st = (t) => statusDe(painel.de(t))
  const temDono = (t) => !!painel.de(t).responsavel
  const filtro = [
    { chave: 'status', rotulo: 'Status', oculto: !status, valorDe: st, opcoes: ORDEM_STATUS.map((k) => ({ valor: k, rotulo: STATUS[k].rotulo, n: conta((t) => st(t) === k) })) },
    { chave: 'tipo', rotulo: 'Tipo', oculto: tipos.length < 2, valorDe: (t) => t.tipo, opcoes: tipos.map((k) => ({ valor: k, rotulo: TIPOS[k].rotulo, n: conta((t) => t.tipo === k) })) },
    { chave: 'cliente', rotulo: 'Cliente', buscavel: true, valorDe: (t) => String(t.cliente.id), opcoes: clientes.map((c) => ({ valor: String(c.id), rotulo: c.nome, n: conta((t) => t.cliente.id === c.id) })) },
    { chave: 'severidade', rotulo: 'Severidade', valorDe: (t) => t.severidade, opcoes: ORDEM_SEVERIDADE.map((k) => ({ valor: k, rotulo: SEVERIDADE[k].rotulo, n: conta((t) => t.severidade === k) })) },
    {
      chave: 'dono',
      rotulo: 'Responsável',
      oculto: !gestor, // para escolher UMA pessoa, o gestor usa o seletor do topo
      valorDe: (t) => (temDono(t) ? 'com' : 'sem'),
      opcoes: [
        { valor: 'sem', rotulo: 'Sem responsável', n: conta((t) => !temDono(t)) },
        { valor: 'com', rotulo: 'Com responsável', n: conta(temDono) },
      ],
    },
  ]
  const ordem = [
    { chave: 'acao', rotulo: 'Tarefa', comparar: porTexto(tituloCurto), direcoes: ['A → Z', 'Z → A'] },
    { chave: 'cliente', rotulo: 'Cliente', comparar: porTexto((t) => t.cliente.nome), direcoes: ['A → Z', 'Z → A'] },
    { chave: 'severidade', rotulo: 'Severidade', comparar: (a, b) => ORDEM_SEVERIDADE.indexOf(a.severidade) - ORDEM_SEVERIDADE.indexOf(b.severidade), direcoes: ['Mais grave primeiro', 'Menos grave primeiro'] },
    gestor && { chave: 'responsavel', rotulo: 'Responsável', comparar: porTexto((t) => nomeDe(painel.de(t).responsavel) ?? '￿'), direcoes: ['A → Z', 'Z → A'] },
    { chave: 'inicio', rotulo: 'Início', comparar: porTexto((t) => painel.de(t).iniciada_em ?? '9'), direcoes: ['Mais antigo primeiro', 'Mais recente primeiro'] },
    { chave: 'fim', rotulo: 'Fim', comparar: porTexto((t) => fimDe(painel.de(t)) ?? '9'), direcoes: ['Mais antigo primeiro', 'Mais recente primeiro'] },
  ].filter(Boolean)
  return { filtro, ordem }
}

export function TabelaPainel({ base, filtros, setFiltros, campos, perfil, painel, onAbrir, onConcluir, marcadas, marcar }) {
  const gestor = perfil.papel === 'gestor'
  const [pagina, setPagina] = useState(1)
  const textoDaBusca = (t) => [tituloCurto(t), urlDaAcao(t) ?? '', t.cliente.nome, nomeDe(painel.de(t).responsavel) ?? '']
  const lista = ordenar(filtrar(base, filtros, campos.filtro, textoDaBusca), filtros.ordens, campos.ordem, ordemPadrao(painel))
  // Volta para a página 1 só quando o resultado muda (chip ainda vazio não conta), igual à Fila de Execução
  const chave = JSON.stringify({ ...filtros, regras: filtros.regras.filter((r) => r.valores.length) })
  useEffect(() => setPagina(1), [chave])
  const ultima = Math.max(1, Math.ceil(lista.length / POR_PAGINA))
  const atual = Math.min(pagina, ultima)
  const daPagina = lista.slice((atual - 1) * POR_PAGINA, atual * POR_PAGINA)
  const { rolagemRef, fixa } = useColunaFixa()
  // O gestor só atribui execução em aberto; as tarefas do analista seguem o analista do projeto
  const atribuivel = (t) => gestor && t.tipo === 'executar' && aberta(painel.de(t))
  const marcaveis = daPagina.filter(atribuivel)
  const todas = marcaveis.length > 0 && marcaveis.every((t) => marcadas.has(t.id))

  return (
    <Box>
      <Box mb="2.5">
        <BarraFiltrosOrdenacao estado={filtros} setEstado={setFiltros} inicial={filtroVazio()} camposFiltro={campos.filtro} camposOrdem={campos.ordem} placeholderBusca={gestor ? 'Buscar tarefa, cliente ou pessoa' : 'Buscar tarefa, página ou cliente'} />
      </Box>
      <Box layerStyle="panel" overflow="hidden">
        <Box ref={rolagemRef} overflowX="auto">
          <Table.Root size="sm" interactive aria-label="Tarefas" tableLayout="fixed" minW={gestor ? '1180px' : '1080px'}>
            <Table.Header>
              <Table.Row>
                {gestor && (
                  <Table.ColumnHeader w="36px" ps="4">
                    <Marcar type="checkbox" aria-label="Selecionar as tarefas desta página" disabled={!marcaveis.length} checked={todas} onChange={() => marcar(marcaveis.map((t) => t.id), !todas)} />
                  </Table.ColumnHeader>
                )}
                <Table.ColumnHeader ps={gestor ? undefined : '4'}>Tarefa</Table.ColumnHeader>
                <Table.ColumnHeader w="180px">Cliente</Table.ColumnHeader>
                <Table.ColumnHeader w="124px">Tipo</Table.ColumnHeader>
                <Table.ColumnHeader w="104px">Severidade</Table.ColumnHeader>
                <Table.ColumnHeader w="120px">Status</Table.ColumnHeader>
                {gestor && <Table.ColumnHeader w="184px">Responsável</Table.ColumnHeader>}
                <Table.ColumnHeader w="84px">Início</Table.ColumnHeader>
                <Table.ColumnHeader w="84px">Fim</Table.ColumnHeader>
                <Table.ColumnHeader w={gestor ? '64px' : '164px'} pe="4" {...fixa} bg="bg.muted" />
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {daPagina.length === 0 && (
                <Table.Row _hover={{ bg: 'transparent' }}>
                  <Table.Cell colSpan={gestor ? 10 : 8} p="0">
                    <Vazio texto="Nenhuma tarefa com esses filtros." />
                  </Table.Cell>
                </Table.Row>
              )}
              {daPagina.map((t) => {
                const s = painel.de(t)
                const st = statusDe(s)
                const marcada = marcadas.has(t.id)
                return (
                  <Table.Row key={t.id} onClick={() => onAbrir(t.id)} cursor="pointer" bg={marcada ? 'bg.subtle' : undefined}>
                    {gestor && (
                      <Table.Cell ps="4" onClick={(e) => e.stopPropagation()}>
                        {atribuivel(t) && <Marcar type="checkbox" aria-label={`Selecionar ${tituloCurto(t)}`} checked={marcada} onChange={() => marcar([t.id], !marcada)} />}
                      </Table.Cell>
                    )}
                    <Table.Cell ps={gestor ? undefined : '4'}>
                      <Text textStyle="bodySm" fontWeight="600" color="fg.heading" lineClamp={2}>
                        {tituloCurto(t)}
                      </Text>
                      <Onde a={t} mt="0.5" />
                    </Table.Cell>
                    <Table.Cell>
                      <Text textStyle="bodySm" color="fg" truncate title={t.cliente.nome}>
                        {t.cliente.nome}
                      </Text>
                      <Text textStyle="caption" color="fg.muted" truncate>
                        {gestor ? t.cliente.bu : `Ciclo ${mesCurto(t.ciclo)}`}
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Text textStyle="bodySm" color="fg">
                        {TIPOS[t.tipo].rotulo}
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Severidade t={t} />
                    </Table.Cell>
                    <Table.Cell>
                      <StatusTarefa s={s} />
                      {st === 'em_progresso' && (
                        <Text textStyle="caption" color="fg.muted" mt="0.5">
                          {haDias(s.iniciada_em)}
                        </Text>
                      )}
                    </Table.Cell>
                    {gestor && <Table.Cell>{atribuivel(t) ? <EscolherResponsavel valor={s.responsavel} onChange={(d) => painel.atribuir([t.id], d, perfil)} /> : <Responsavel s={s} perfil={perfil} />}</Table.Cell>}
                    {[s.iniciada_em, fimDe(s)].map((em, i) => (
                      <Table.Cell key={i}>
                        <Text textStyle="bodySm" color={em ? 'fg' : 'fg.muted'} fontVariantNumeric="tabular-nums">
                          {diaMes(em) ?? '—'}
                        </Text>
                      </Table.Cell>
                    ))}
                    <Table.Cell ps="3" pe="4" onClick={(e) => e.stopPropagation()} {...fixa}>
                      <Flex gap="2" justify="flex-end" align="center">
                        {!gestor && aberta(s) && st !== 'em_progresso' && (
                          <Button size="xs" variant="surface" onClick={() => painel.iniciar(t, perfil)}>
                            <Icon name="play" size={12} />
                            Iniciar
                          </Button>
                        )}
                        {!gestor && st === 'em_progresso' && (
                          <Button size="xs" variant="surface" onClick={() => (t.tipo === 'executar' ? onConcluir(t) : onAbrir(t.id))}>
                            <Icon name="check" size={12} />
                            {t.tipo === 'decidir' ? 'Decidir' : 'Concluir'}
                          </Button>
                        )}
                        <IconButton size="xs" variant="surface" aria-label="Ver detalhes" title="Ver detalhes" onClick={() => onAbrir(t.id)}>
                          <Icon name="eye" size={14} />
                        </IconButton>
                      </Flex>
                    </Table.Cell>
                  </Table.Row>
                )
              })}
            </Table.Body>
          </Table.Root>
        </Box>
        {lista.length > POR_PAGINA && (
          <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" px="4" py="4" borderTopWidth="1px" borderColor="border.subtle">
            <Text textStyle="caption" color="fg.muted" fontVariantNumeric="tabular-nums">
              {(atual - 1) * POR_PAGINA + 1}–{Math.min(atual * POR_PAGINA, lista.length)} de {lista.length}
            </Text>
            <Paginacao pagina={atual} ultimaPagina={ultima} onChange={setPagina} />
          </Flex>
        )}
      </Box>
    </Box>
  )
}
