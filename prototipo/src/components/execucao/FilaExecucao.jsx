import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, CloseButton, Dialog, Drawer, Flex, Grid, IconButton, Input, Menu, NativeSelect, Portal, Table, Text, Textarea, chakra } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { Paginacao } from '../Paginacao.jsx'
import { menuContent, menuItem, menuItemSelected, menuLinkItem, menuSeparator } from '../project/menuStyles.js'
import { BlocoOnde, Etiquetas, Onde, Porque } from '../acoes/FilaDeAcoes.jsx'
import { ORDEM_SEVERIDADE, SEVERIDADE, dataBR, mesCurto, partes, tituloCurto, urlDaAcao } from '../acoes/regras.js'
import { DEVS, nomeDe, situacaoInicial, situacaoMuitas, tarefas } from '../../data/fila-execucao.js'

// FILA DE EXECUÇÃO (menu "Fila Front-end") — 3 variações para o Thiago comparar (02/12/2026).
// Base: a tela do homolog (FrontendScreen): todos os clientes, agrupado por cliente e ciclo; "Concluído"
// pede a URL alterada e uma observação; "Ver ação" mostra a descrição e o texto aprovado com "Copiar".
// NOVO (não existe no homolog): RESPONSÁVEL da tarefa — o dev pega para ele; o gestor atribui.
//   A · Comigo + backlog — seções empilhadas: o que é meu, o que está sem dono, o resto
//   B · Tabelas com filtros — dev: "Atribuídas a mim" + "Sem responsável"; gestor: uma tabela; gaveta ao abrir (v2, 07/12)
//   C · Lista + painel — igual à Fila de Ações e à aba Conteúdo: contadores, lista e painel de trabalho
// No protótipo, nada é salvo.

export const VARIANTES_FILA = [
  { valor: 'A', rotulo: 'A', descricao: 'Comigo + backlog: seções empilhadas' },
  { valor: 'B', rotulo: 'B', descricao: 'Tabelas com filtros, status e gaveta da tarefa' },
  { valor: 'C', rotulo: 'C', descricao: 'Lista + painel, como a Fila de Ações' },
]

const MAX_OBS = 2000 // homolog
const agora = () => new Date().toISOString()
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`
const diaMes = (iso) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : null)

// ── estado da fila (quem é o responsável, conclusão) ─────────────────────────
function useFila(cenario) {
  const [sit, setSit] = useState(() => (cenario === 'muitas' ? situacaoMuitas : situacaoInicial))
  const de = (t) => sit[t.id] ?? {}
  const mudar = (ids, fn) =>
    setSit((s) => {
      const n = { ...s }
      for (const id of ids) n[id] = fn(n[id] ?? {})
      return n
    })
  return {
    de,
    atribuir: (ids, devId, quem) =>
      mudar(ids, (x) => (devId ? { ...x, responsavel: devId, atribuida_por: quem.nome, atribuida_em: agora() } : { ...x, responsavel: null, atribuida_por: null, atribuida_em: null })),
    concluir: (t, dados, quem) => mudar([t.id], (x) => ({ ...x, concluida: { por: quem.nome, em: agora(), ...dados } })),
  }
}

// Em que "caixa" a tarefa está, do ponto de vista de quem está logado
function caixa(s, perfil) {
  if (s.concluida) return 'concluidas'
  if (!s.responsavel) return 'sem'
  if (perfil.papel === 'dev') return s.responsavel === perfil.id ? 'comigo' : 'equipe'
  return 'atribuidas'
}
const CAIXAS = {
  dev: [
    { chave: 'comigo', rotulo: 'Comigo', vazio: 'Nada com você agora. Pegue uma tarefa sem responsável.' },
    { chave: 'sem', rotulo: 'Sem responsável', vazio: 'Todas as tarefas já têm responsável.' },
    { chave: 'equipe', rotulo: 'Com a equipe', vazio: 'Ninguém mais está com tarefas.' },
    { chave: 'concluidas', rotulo: 'Concluídas', vazio: 'Nenhuma tarefa concluída esperando validação.' },
  ],
  gestor: [
    { chave: 'sem', rotulo: 'Sem responsável', vazio: 'Todas as tarefas já têm responsável.' },
    { chave: 'atribuidas', rotulo: 'Atribuídas', vazio: 'Nenhuma tarefa atribuída.' },
    { chave: 'concluidas', rotulo: 'Concluídas', vazio: 'Nenhuma tarefa concluída esperando validação.' },
  ],
}

// Mais grave primeiro; na mesma gravidade, a aprovada há mais tempo primeiro
const ordenar = (lista) => [...lista].sort((a, b) => ORDEM_SEVERIDADE.indexOf(a.severidade) - ORDEM_SEVERIDADE.indexOf(b.severidade) || String(a.aprovada_em).localeCompare(String(b.aprovada_em)))
function porCliente(lista) {
  const grupos = new Map()
  for (const t of lista) {
    const k = `${t.cliente.id}-${t.ciclo}`
    if (!grupos.has(k)) grupos.set(k, { chave: k, cliente: t.cliente, ciclo: t.ciclo, itens: [] })
    grupos.get(k).itens.push(t)
  }
  return [...grupos.values()]
}

// ── peças em comum ───────────────────────────────────────────────────────────
function Avatar({ nome, size = 28 }) {
  const iniciais = nome.split(' ').map((p) => p[0]).slice(0, 2).join('')
  return (
    <Flex w={`${size}px`} h={`${size}px`} borderRadius="full" bg="accent.500" color="white" align="center" justify="center" flexShrink={0} textStyle="micro" fontWeight="700" title={nome}>
      {iniciais}
    </Flex>
  )
}

function Responsavel({ s, perfil, soAvatar = false }) {
  if (!s.responsavel)
    return (
      <Flex align="center" gap="1.5" color="fg.muted" title="Sem responsável">
        <Icon name="inbox" size={14} />
        {!soAvatar && <Text textStyle="caption">Sem responsável</Text>}
      </Flex>
    )
  const nome = nomeDe(s.responsavel)
  return (
    <Flex align="center" gap="1.5" minW={0}>
      <Avatar nome={nome} />
      {!soAvatar && (
        <Text textStyle="caption" color="fg" truncate>
          {s.responsavel === perfil.id ? 'Você' : nome}
        </Text>
      )}
    </Flex>
  )
}

function Severidade({ t }) {
  const s = SEVERIDADE[t.severidade] ?? SEVERIDADE.low
  return <Tag tone={s.tone} label={s.rotulo} dot size="sm" />
}

// Seletor de responsável (gestor). "Sem responsável" devolve a tarefa ao backlog.
function SeletorResponsavel({ valor, onChange, rotulo = 'Responsável', w = '170px' }) {
  return (
    <NativeSelect.Root size="xs" w={w} onClick={(e) => e.stopPropagation()}>
      <NativeSelect.Field aria-label={rotulo} value={valor ?? ''} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">Sem responsável</option>
        {DEVS.map((d) => (
          <option key={d.id} value={d.id}>
            {d.nome}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  )
}

// Botões da tarefa conforme quem está logado
function AcoesDaTarefa({ t, s, perfil, fila, onConcluir, compacto = false }) {
  const parar = (fn) => (e) => {
    e.stopPropagation()
    fn()
  }
  if (s.concluida) return <Tag tone="success" label="Aguardando validação" size="sm" />
  if (perfil.papel === 'gestor') return <SeletorResponsavel valor={s.responsavel} onChange={(dev) => fila.atribuir([t.id], dev, perfil)} />
  if (!s.responsavel)
    return (
      <Button size="xs" variant="outline" onClick={parar(() => fila.atribuir([t.id], perfil.id, perfil))}>
        <Icon name="user-plus" size={12} />
        Pegar para mim
      </Button>
    )
  if (s.responsavel !== perfil.id) return compacto ? null : <Responsavel s={s} perfil={perfil} />
  return (
    <Flex gap="1" align="center">
      <Button size="xs" variant="surface" onClick={parar(() => onConcluir(t))}>
        <Icon name="check" size={12} />
        Concluído
      </Button>
      {!compacto && (
        <Button size="xs" variant="ghost" onClick={parar(() => fila.atribuir([t.id], null, perfil))} title="Devolver para as tarefas sem responsável">
          Soltar
        </Button>
      )}
    </Flex>
  )
}

// Faixa de devolução (homolog: "Devolvida: motivo — por X em dd/mm")
function Devolvida({ s }) {
  const d = s.devolucao
  if (!d || s.concluida) return null
  return (
    <Text mt="1.5" px="2" py="1" borderRadius="l1" bg="intent.attention.surface" color="intent.attention.fg" textStyle="caption" fontWeight="600" alignSelf="flex-start">
      Devolvida: {d.motivo}
      {d.devolvida_por ? ` — por ${d.devolvida_por}` : ''}
      {d.devolvida_em ? ` em ${diaMes(d.devolvida_em)}` : ''}
    </Text>
  )
}

function BotaoCopiar({ texto, rotulo }) {
  const [ok, setOk] = useState(false)
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto)
      setOk(true)
      setTimeout(() => setOk(false), 1500)
    } catch {
      // sem permissão de copiar: o texto continua selecionável
    }
  }
  return (
    <Button size="xs" variant="surface" onClick={copiar} aria-label={`Copiar ${rotulo}`}>
      <Icon name={ok ? 'check' : 'copy'} size={12} />
      {ok ? 'Copiado' : 'Copiar'}
    </Button>
  )
}

// Texto aprovado na aba Conteúdo, pronto para copiar (homolog: componente do "Ver ação")
function ConteudoAprovado({ t }) {
  const c = t.conteudo
  if (!c)
    return (
      <Text textStyle="bodySm" color="fg.muted">
        Esta ação não tem conteúdo para copiar. Siga a instrução da ação.
      </Text>
    )
  const blocos = c.blocos ?? []
  const textoTodo = blocos.map((b) => (b.nivel === 'li' ? `• ${b.texto}` : b.texto)).join('\n\n')
  const Campo = ({ rotulo, texto, children }) => (
    <Box>
      <Flex align="center" justify="space-between" gap="3" mb="0.5">
        <Text textStyle="caption" color="fg.muted">
          {rotulo}
        </Text>
        {texto && <BotaoCopiar texto={texto} rotulo={rotulo} />}
      </Flex>
      {texto ? children : <Text textStyle="bodySm" color="fg.muted">não informado</Text>}
    </Box>
  )
  return (
    <Flex direction="column" gap="3">
      <Text textStyle="caption" color="fg.muted">
        Versão {c.versao} · aprovada{t.aprovada_por ? ` por ${t.aprovada_por}` : ''}
        {t.aprovada_em ? ` em ${dataBR(t.aprovada_em)}` : ''}
      </Text>
      <Campo rotulo="Title" texto={c.titulo}>
        <Text textStyle="bodySm">{c.titulo}</Text>
      </Campo>
      <Campo rotulo="Meta description" texto={c.meta_description}>
        <Text textStyle="bodySm">{c.meta_description}</Text>
      </Campo>
      <Campo rotulo="Texto" texto={textoTodo}>
        <Flex direction="column" gap="1.5" p="3" bg="bg.subtle" borderRadius="l2">
          {blocos.map((b) => (
            <Text key={b.id} textStyle={b.nivel === 'p' || b.nivel === 'li' ? 'bodySm' : 'label'} color={b.nivel === 'p' || b.nivel === 'li' ? 'fg' : 'fg.heading'} ps={b.nivel === 'li' ? '3' : undefined}>
              {b.nivel === 'li' ? `• ${b.texto}` : b.texto}
            </Text>
          ))}
        </Flex>
      </Campo>
    </Flex>
  )
}

// Detalhe da tarefa (aberto na linha, nas variações A e B)
function Detalhe({ t, s }) {
  return (
    <Flex direction="column" gap="4" py="2" maxW="900px">
      {urlDaAcao(t) && <BlocoOnde a={t} />}
      <Box>
        <Text textStyle="label" color="fg.heading" mb="1.5">
          O que fazer
        </Text>
        <Text textStyle="bodySm" color="fg" mb="2">
          {partes(t).resumo}
        </Text>
        <Porque a={t} />
      </Box>
      {t.conteudo && (
        <Box>
          <Text textStyle="label" color="fg.heading" mb="1.5">
            Conteúdo aprovado
          </Text>
          <ConteudoAprovado t={t} />
        </Box>
      )}
      <Historico t={t} s={s} />
    </Flex>
  )
}

function Historico({ t, s }) {
  const linhas = [
    t.aprovada_em && `Aprovada por ${t.aprovada_por ?? '—'} em ${dataBR(t.aprovada_em)}`,
    s.responsavel && s.atribuida_em && `${s.atribuida_por === nomeDe(s.responsavel) ? `${nomeDe(s.responsavel)} pegou para si` : `Atribuída a ${nomeDe(s.responsavel)} por ${s.atribuida_por}`} em ${dataBR(s.atribuida_em)}`,
    s.devolucao && `Devolvida por ${s.devolucao.devolvida_por} em ${dataBR(s.devolucao.devolvida_em)}`,
    s.concluida && `Concluída por ${s.concluida.por} em ${dataBR(s.concluida.em)}${s.concluida.url ? ` · ${s.concluida.url}` : ''}`,
  ].filter(Boolean)
  return (
    <Flex direction="column" gap="0.5">
      {linhas.map((l) => (
        <Text key={l} textStyle="caption" color="fg.muted">
          {l}
        </Text>
      ))}
    </Flex>
  )
}

// Modal "Concluir ação" — textos e regras do homolog (URL obrigatória, observação até 2.000)
function ConcluirDialog({ alvo, onClose, onConfirmar }) {
  const [url, setUrl] = useState('')
  const [obs, setObs] = useState('')
  useEffect(() => {
    setUrl('') // homolog: começa vazio
    setObs('')
  }, [alvo])
  return (
    <Dialog.Root open={!!alvo} onOpenChange={(d) => !d.open && onClose()} placement="center">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg="bg.panel" borderRadius="l3" boxShadow="overlay" maxW="480px">
            <Dialog.Header>
              <Dialog.Title textStyle="sectionTitle" color="fg.heading">
                Concluir ação
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              {alvo && (
                <Flex direction="column" gap="3.5">
                  <Box>
                    <Text textStyle="bodySm" color="fg.muted" lineClamp={2}>
                      {partes(alvo).resumo}
                    </Text>
                    <Text textStyle="bodySm" color="fg.muted" mt="1">
                      Informe a página que você alterou.
                    </Text>
                  </Box>
                  <Box>
                    <Text as="label" htmlFor="concluir-url" display="block" textStyle="label" color="fg.heading" mb="1">
                      URL alterada
                    </Text>
                    <Input id="concluir-url" size="sm" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://exemplo.com.br/pagina" autoFocus />
                  </Box>
                  <Box>
                    <Text as="label" htmlFor="concluir-obs" display="block" textStyle="label" color="fg.heading" mb="1">
                      Observação (opcional)
                    </Text>
                    <Textarea id="concluir-obs" size="sm" rows={3} maxLength={MAX_OBS} value={obs} onChange={(e) => setObs(e.target.value)} />
                  </Box>
                </Flex>
              )}
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" size="sm" onClick={onClose}>
                Cancelar
              </Button>
              <Button size="sm" disabled={!url.trim()} onClick={() => onConfirmar(alvo, { url: url.trim(), observacao: obs.trim() })}>
                Confirmar
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

function CabecalhoCliente({ g, extra }) {
  return (
    <Flex align="baseline" justify="space-between" gap="3" flexWrap="wrap" px="4" py="2.5" bg="bg.subtle" borderBottomWidth="1px" borderColor="border.subtle">
      <Text textStyle="bodySm" color="fg.heading">
        <Text as="span" fontWeight="600">
          {g.cliente.nome}
        </Text>
        <Text as="span" color="fg.muted">
          {' '}
          — {g.cliente.site} · Ciclo {mesCurto(g.ciclo)}
        </Text>
      </Text>
      <Text textStyle="caption" color="fg.muted">
        {extra ?? plural(g.itens.length, 'ação', 'ações')}
      </Text>
    </Flex>
  )
}

function Vazio({ texto }) {
  return (
    <Text textStyle="bodySm" color="fg.muted" px="4" py="5">
      {texto}
    </Text>
  )
}

// ── Variação A · Comigo + backlog ────────────────────────────────────────────
// Linha de tarefa com detalhe que abre embaixo (como o "Ver ação" do homolog)
function LinhaA({ t, s, perfil, fila, aberta, onAlternar, onConcluir, mostrarCliente }) {
  return (
    <Box borderTopWidth="1px" borderColor="border.subtle" _first={{ borderTopWidth: 0 }}>
      <Flex as="div" role="button" tabIndex={0} onClick={onAlternar} onKeyDown={(e) => e.key === 'Enter' && onAlternar()} gap="3" align="center" px="4" py="2.5" cursor="pointer" bg={aberta ? 'bg.subtle' : undefined} _hover={{ bg: 'bg.subtle' }}>
        <Box minW={0} flex="1">
          <Text textStyle="bodySm" fontWeight="600" color="fg.heading" lineClamp={2}>
            {tituloCurto(t)}
          </Text>
          <Flex gap="2" align="center" mt="0.5" minW={0} flexWrap="wrap">
            {mostrarCliente && (
              <Text textStyle="caption" color="fg.support" fontWeight="600" flexShrink={0}>
                {t.cliente.nome}
              </Text>
            )}
            <Onde a={t} />
            <Text textStyle="caption" color="fg.muted" flexShrink={0}>
              · Dimensão {t.dimensao}
            </Text>
          </Flex>
          <Devolvida s={s} />
        </Box>
        <Box flexShrink={0}>
          <Severidade t={t} />
        </Box>
        <Text textStyle="caption" color="fg.muted" w="88px" flexShrink={0} display={{ base: 'none', md: 'block' }} title="Aprovada em">
          {diaMes(t.aprovada_em)}
        </Text>
        <Flex flexShrink={0} justify="flex-end" minW={{ md: '190px' }}>
          <AcoesDaTarefa t={t} s={s} perfil={perfil} fila={fila} onConcluir={onConcluir} />
        </Flex>
        <Icon name="chevron-down" size={16} color="fg.muted" transform={aberta ? 'rotate(180deg)' : undefined} transition="transform 0.15s" />
      </Flex>
      {aberta && (
        <Box px="4" pb="4" bg="bg.subtle">
          <Detalhe t={t} s={s} />
        </Box>
      )}
    </Box>
  )
}

function SecaoA({ titulo, n, ajuda, children, recolhivel = false, inicialAberta = true }) {
  const [aberta, setAberta] = useState(inicialAberta)
  return (
    <Box>
      <Flex as={recolhivel ? 'button' : 'div'} type={recolhivel ? 'button' : undefined} onClick={recolhivel ? () => setAberta((v) => !v) : undefined} align="baseline" gap="2" mb="2" aria-expanded={recolhivel ? aberta : undefined}>
        {recolhivel && <Icon name="chevron-right" size={14} color="fg.muted" transform={aberta ? 'rotate(90deg)' : undefined} transition="transform 0.15s" alignSelf="center" />}
        <Text as="h3" textStyle="label" color="fg.heading">
          {titulo}
        </Text>
        <Text textStyle="caption" color="fg.muted">
          {n}
        </Text>
        {ajuda && (
          <Text textStyle="caption" color="fg.muted" display={{ base: 'none', md: 'inline' }}>
            · {ajuda}
          </Text>
        )}
      </Flex>
      {aberta && children}
    </Box>
  )
}

function VariacaoA({ lista, perfil, fila, onConcluir }) {
  const [aberta, setAberta] = useState(null)
  const alternar = (id) => setAberta((v) => (v === id ? null : id))
  const daCaixa = (c) => ordenar(lista.filter((t) => caixa(fila.de(t), perfil) === c))
  const linha = (t, mostrarCliente) => <LinhaA key={t.id} t={t} s={fila.de(t)} perfil={perfil} fila={fila} aberta={aberta === t.id} onAlternar={() => alternar(t.id)} onConcluir={onConcluir} mostrarCliente={mostrarCliente} />
  const painelPorCliente = (itens) =>
    porCliente(itens).map((g) => (
      <Box key={g.chave} layerStyle="panel" overflow="hidden">
        <CabecalhoCliente g={g} />
        {g.itens.map((t) => linha(t, false))}
      </Box>
    ))
  const sem = daCaixa('sem')
  const concluidas = daCaixa('concluidas')

  if (perfil.papel === 'dev') {
    const comigo = daCaixa('comigo')
    const equipe = daCaixa('equipe')
    return (
      <Flex direction="column" gap="6">
        <SecaoA titulo="Comigo" n={comigo.length} ajuda="o que você pegou ou recebeu">
          <Box layerStyle="panel" overflow="hidden">{comigo.length ? comigo.map((t) => linha(t, true)) : <Vazio texto={CAIXAS.dev[0].vazio} />}</Box>
        </SecaoA>
        <SecaoA titulo="Sem responsável" n={sem.length} ajuda="pegue uma tarefa para você">
          <Flex direction="column" gap="3">
            {sem.length ? painelPorCliente(sem) : <Box layerStyle="panel"><Vazio texto={CAIXAS.dev[1].vazio} /></Box>}
          </Flex>
        </SecaoA>
        <SecaoA titulo="Com a equipe" n={equipe.length} recolhivel inicialAberta={false}>
          <Box layerStyle="panel" overflow="hidden">{equipe.length ? equipe.map((t) => linha(t, true)) : <Vazio texto={CAIXAS.dev[2].vazio} />}</Box>
        </SecaoA>
        <SecaoA titulo="Concluídas — aguardando validação" n={concluidas.length} recolhivel inicialAberta={false}>
          <Box layerStyle="panel" overflow="hidden">{concluidas.length ? concluidas.map((t) => linha(t, true)) : <Vazio texto={CAIXAS.dev[3].vazio} />}</Box>
        </SecaoA>
      </Flex>
    )
  }
  // gestor: o backlog primeiro; depois, uma seção por dev (carga de cada um)
  return (
    <Flex direction="column" gap="6">
      <SecaoA titulo="Sem responsável" n={sem.length} ajuda="escolha quem vai fazer">
        <Flex direction="column" gap="3">
          {sem.length ? painelPorCliente(sem) : <Box layerStyle="panel"><Vazio texto={CAIXAS.gestor[0].vazio} /></Box>}
        </Flex>
      </SecaoA>
      {DEVS.map((d) => {
        const doDev = ordenar(lista.filter((t) => fila.de(t).responsavel === d.id && !fila.de(t).concluida))
        return (
          <SecaoA key={d.id} titulo={d.nome} n={plural(doDev.length, 'tarefa', 'tarefas')} recolhivel>
            <Box layerStyle="panel" overflow="hidden">{doDev.length ? doDev.map((t) => linha(t, true)) : <Vazio texto="Nenhuma tarefa com esta pessoa." />}</Box>
          </SecaoA>
        )
      })}
      <SecaoA titulo="Concluídas — aguardando validação" n={concluidas.length} recolhivel inicialAberta={false}>
        <Box layerStyle="panel" overflow="hidden">{concluidas.length ? concluidas.map((t) => linha(t, true)) : <Vazio texto={CAIXAS.gestor[2].vazio} />}</Box>
      </SecaoA>
    </Flex>
  )
}

function SelectSimples({ rotulo, valor, onChange, opcoes, w = '200px' }) {
  return (
    <NativeSelect.Root size="sm" w={w}>
      <NativeSelect.Field aria-label={rotulo} value={valor} onChange={(e) => onChange(e.target.value)}>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  )
}

// ── Variação B · Tabelas com filtros (versão 3 — pedidos do Thiago, 07/12/2026) ─
// Dev: duas tabelas — "Atribuídas a mim" e "Sem responsável" —, CADA UMA com os seus filtros.
// Gestor: uma tabela só, com os filtros no topo.
// Status: só Pendente, Devolvida e Concluída (o dev só tem uma ação: concluir; não existe "em andamento").
// Quem atribui: o GESTOR escolhe qualquer dev (seletor). O DEV só pega para ele ("Pegar para mim").
// Clicar na linha (ou em "Ver detalhes", sempre o último à direita) abre a tarefa numa GAVETA à direita, com o fundo escurecido.
// Cada tabela mostra no máximo 10 linhas, com a Paginação do homolog.
const POR_PAGINA = 10

const STATUS_TAREFA = {
  pendente: { rotulo: 'Pendente', tone: 'neutral' },
  devolvida: { rotulo: 'Devolvida', tone: 'warning' },
  concluida: { rotulo: 'Concluída', tone: 'success' },
}
const ORDEM_STATUS = ['pendente', 'devolvida', 'concluida']
// Devolvida = o analista recusou a conclusão (faixa "Devolvida" do homolog) e ela voltou a ser feita
function statusDe(s) {
  if (s.concluida) return 'concluida'
  if (s.devolucao) return 'devolvida'
  return 'pendente'
}

function StatusTarefa({ s }) {
  const st = STATUS_TAREFA[statusDe(s)]
  return <Tag tone={st.tone} label={st.rotulo} size="sm" />
}

// Padrão: só o que ainda falta fazer
const FILTROS_INICIAIS = { busca: '', status: ['pendente', 'devolvida'], responsavel: [], cliente: [], severidade: [] }

// Filtro em menu com várias escolhas (como os do Jira)
function FiltroMenu({ rotulo, opcoes, selecionados, onChange }) {
  const n = selecionados.length
  const resumo = n === 0 ? rotulo : n === 1 ? `${rotulo}: ${opcoes.find((o) => o.valor === selecionados[0])?.rotulo ?? ''}` : `${rotulo}: ${n}`
  const alternar = (v) => onChange(selecionados.includes(v) ? selecionados.filter((x) => x !== v) : [...selecionados, v])
  return (
    <Menu.Root closeOnSelect={false} positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <Button size="sm" variant="surface" {...(n ? { bg: 'accent.subtle', borderColor: 'accent.border', color: 'accent.fg', _hover: { bg: 'accent.muted' } } : {})}>
          {resumo}
          <Icon name="chevron-down" size={14} />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} minW="230px">
            {opcoes.map((o) => {
              const marcado = selecionados.includes(o.valor)
              return (
                <Menu.CheckboxItem key={o.valor} value={o.valor} checked={marcado} onCheckedChange={() => alternar(o.valor)} {...menuItem}>
                  <Flex w="16px" h="16px" flexShrink={0} borderRadius="l1" borderWidth="1.5px" borderColor={marcado ? 'accent.solid' : 'border.emphasized'} bg={marcado ? 'accent.solid' : 'bg.panel'} color="white" align="center" justify="center">
                    {marcado && <Icon name="check" size={11} />}
                  </Flex>
                  <Box flex="1" minW={0}>{o.conteudo ?? <Text textStyle="bodySm">{o.rotulo}</Text>}</Box>
                  {o.n != null && (
                    <Text textStyle="caption" color="fg.muted" fontVariantNumeric="tabular-nums">
                      {o.n}
                    </Text>
                  )}
                </Menu.CheckboxItem>
              )
            })}
            {n > 0 && (
              <>
                <Menu.Separator {...menuSeparator} />
                <Menu.Item value="limpar" onClick={() => onChange([])} {...menuLinkItem} textStyle="bodySm">
                  Limpar
                </Menu.Item>
              </>
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

// `campos`: quais filtros esta barra mostra além da busca, do cliente e da severidade
function BarraFiltros({ filtros, setFiltros, lista, fila, campos = {}, inicial }) {
  const mudar = (k) => (v) => setFiltros((f) => ({ ...f, [k]: v }))
  const conta = (fn) => lista.filter(fn).length
  const clientes = [...new Map(lista.map((t) => [t.cliente.id, t.cliente])).values()]
  const alterado = JSON.stringify(filtros) !== JSON.stringify(inicial)
  return (
    <Flex gap="2" align="center" flexWrap="wrap">
      <Box position="relative" w={{ base: '100%', md: '260px' }}>
        <Box position="absolute" left="2.5" top="50%" transform="translateY(-50%)" color="fg.muted" pointerEvents="none" display="flex">
          <Icon name="search" size={15} />
        </Box>
        <Input size="sm" ps="8" value={filtros.busca} onChange={(e) => mudar('busca')(e.target.value)} placeholder="Buscar ação, página ou cliente" aria-label="Buscar" />
      </Box>
      {campos.status && (
        <FiltroMenu
          rotulo="Status"
          selecionados={filtros.status}
          onChange={mudar('status')}
          opcoes={ORDEM_STATUS.map((k) => ({ valor: k, rotulo: STATUS_TAREFA[k].rotulo, n: conta((t) => statusDe(fila.de(t)) === k) }))}
        />
      )}
      {campos.responsavel && (
        <FiltroMenu
          rotulo="Responsável"
          selecionados={filtros.responsavel}
          onChange={mudar('responsavel')}
          opcoes={[
            { valor: 'sem', rotulo: 'Sem responsável', n: conta((t) => !fila.de(t).responsavel) },
            ...DEVS.map((d) => ({
              valor: d.id,
              rotulo: d.nome,
              n: conta((t) => fila.de(t).responsavel === d.id),
              conteudo: (
                <Flex align="center" gap="2">
                  <Avatar nome={d.nome} size={24} />
                  <Text textStyle="bodySm">{d.nome}</Text>
                </Flex>
              ),
            })),
          ]}
        />
      )}
      <FiltroMenu rotulo="Cliente" selecionados={filtros.cliente} onChange={mudar('cliente')} opcoes={clientes.map((c) => ({ valor: String(c.id), rotulo: c.nome, n: conta((t) => t.cliente.id === c.id) }))} />
      <FiltroMenu rotulo="Severidade" selecionados={filtros.severidade} onChange={mudar('severidade')} opcoes={ORDEM_SEVERIDADE.map((k) => ({ valor: k, rotulo: SEVERIDADE[k].rotulo, n: conta((t) => t.severidade === k) }))} />
      {alterado && (
        <Box as="button" type="button" onClick={() => setFiltros(inicial)} textStyle="bodySm" fontWeight="600" color="fg.link" px="2" _hover={{ textDecoration: 'underline' }}>
          Restaurar filtros
        </Box>
      )}
    </Flex>
  )
}

function aplicarFiltros(lista, f, fila) {
  const termo = f.busca.trim().toLowerCase()
  return lista.filter((t) => {
    const s = fila.de(t)
    if (f.status.length && !f.status.includes(statusDe(s))) return false
    if (f.responsavel.length && !f.responsavel.includes(s.responsavel ?? 'sem')) return false
    if (f.cliente.length && !f.cliente.includes(String(t.cliente.id))) return false
    if (f.severidade.length && !f.severidade.includes(t.severidade)) return false
    if (termo && ![tituloCurto(t), urlDaAcao(t) ?? '', t.cliente.nome].some((x) => x.toLowerCase().includes(termo))) return false
    return true
  })
}

// GESTOR — seletor de responsável no MESMO desenho do botão "Analista" do cabeçalho do projeto:
// círculo tracejado + "Atribuir" quando vazio; menu com "Sem responsável", os devs e um rodapé.
function EscolherResponsavel({ valor, onChange }) {
  const nome = valor ? nomeDe(valor) : null
  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }} onSelect={(d) => onChange(d.value === 'sem' || d.value === valor ? null : d.value)}>
      <Menu.Trigger asChild>
        <Flex as="button" type="button" onClick={(e) => e.stopPropagation()} align="center" gap="2" h="36px" ps="1" pe="2.5" borderRadius="l2" borderWidth="1px" borderColor="transparent" textAlign="left" maxW="100%" _hover={{ bg: 'bg.panel', borderColor: 'border.emphasized' }} aria-label={nome ? `Responsável: ${nome}. Trocar` : 'Atribuir responsável'}>
          {nome ? (
            <Avatar nome={nome} />
          ) : (
            <Flex w="28px" h="28px" borderRadius="full" borderWidth="1.5px" borderStyle="dashed" borderColor="border.emphasized" align="center" justify="center" color="fg.muted" flexShrink={0}>
              <Icon name="plus" size={14} />
            </Flex>
          )}
          <Text textStyle="caption" fontWeight="600" color={nome ? 'fg' : 'fg.link'} truncate>
            {nome ?? 'Atribuir'}
          </Text>
          <Icon name="chevron-down" size={12} color="fg.muted" />
        </Flex>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} minW="250px" onClick={(e) => e.stopPropagation()}>
            <Menu.Item value="sem" {...menuItem} {...(!valor ? menuItemSelected : {})}>
              <Flex w="28px" h="28px" borderRadius="full" borderWidth="1.5px" borderStyle="dashed" borderColor="border.emphasized" flexShrink={0} />
              <Text textStyle="bodySm" flex="1" fontWeight={!valor ? '600' : '400'}>
                Sem responsável
              </Text>
              {!valor && <Icon name="check" size={14} color="accent.solid" />}
            </Menu.Item>
            <Menu.Separator {...menuSeparator} />
            {DEVS.map((d) => (
              <Menu.Item key={d.id} value={d.id} {...menuItem} {...(valor === d.id ? menuItemSelected : {})}>
                <Avatar nome={d.nome} />
                <Text textStyle="bodySm" flex="1" fontWeight={valor === d.id ? '600' : '400'}>
                  {d.nome}
                </Text>
                {valor === d.id && <Icon name="check" size={14} color="accent.solid" />}
              </Menu.Item>
            ))}
            <Menu.Separator {...menuSeparator} />
            <Text textStyle="caption" color="fg.muted" px="2.5" py="2">
              Só aparecem devs ativos da equipe de front-end.
            </Text>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

// `base`: as tarefas da tabela antes dos filtros. Filtros: `filtrosDeFora` (gestor, barra no topo)
// ou a barra própria da tabela (dev), com os campos de `campos`.
function TabelaTarefas({ titulo, ajuda, base, perfil, fila, modo, onAbrir, onConcluir, vazio, filtrosDeFora, campos, selecao, divisorias = false }) {
  const [filtrosProprios, setFiltrosProprios] = useState(FILTROS_INICIAIS)
  const filtros = filtrosDeFora ?? filtrosProprios
  const [pagina, setPagina] = useState(1)
  const chaveFiltros = JSON.stringify(filtros)
  useEffect(() => setPagina(1), [chaveFiltros])
  const ordenadas = ordenar(aplicarFiltros(base, filtros, fila))
  const ultima = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA))
  const atual = Math.min(pagina, ultima)
  const daPagina = ordenadas.slice((atual - 1) * POR_PAGINA, atual * POR_PAGINA)
  const minhas = modo === 'minhas'
  const dev = perfil.papel === 'dev' // coluna de botões só na visão do dev
  const colunas = 6 + (dev ? 1 : 0) + (selecao ? 1 : 0)
  const todasMarcadas = selecao && daPagina.length > 0 && daPagina.every((t) => selecao.marcadas.has(t.id))

  // Telas menores: a tabela rola na horizontal e a coluna de ações fica FIXA à direita.
  // Enquanto houver conteúdo escondido atrás dela, aparece um esmaecido na borda esquerda da coluna.
  const rolagemRef = useRef(null)
  const [escondeConteudo, setEscondeConteudo] = useState(false)
  useEffect(() => {
    const el = rolagemRef.current
    if (!el) return
    const medir = () => setEscondeConteudo(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    medir()
    el.addEventListener('scroll', medir, { passive: true })
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', medir)
      ro.disconnect()
    }
  }, [])
  // coluna fixa: o fundo herda o da linha (inclusive no hover)
  const fixa = {
    position: 'sticky',
    right: 0,
    zIndex: 1,
    bg: 'inherit',
    _before: escondeConteudo
      ? { content: '""', position: 'absolute', top: 0, bottom: 0, left: '-24px', w: '24px', pointerEvents: 'none', bgGradient: 'to-r', gradientFrom: 'transparent', gradientTo: 'rgba(15, 23, 42, 0.10)' }
      : undefined,
    ...(divisorias || escondeConteudo ? { borderLeftWidth: '1px', borderLeftColor: 'border' } : {}),
  }
  // divisórias entre colunas (versão "com marcação")
  const div = divisorias ? { borderRightWidth: '1px', borderRightColor: 'border.subtle' } : {}

  return (
    <Box as="section" aria-label={titulo}>
      <Flex align="baseline" gap="2" mb="2.5" flexWrap="wrap">
        <Text as="h2" textStyle="sectionTitle" color="fg.heading">
          {titulo}
        </Text>
        <Text textStyle="bodySm" color="fg.muted" fontVariantNumeric="tabular-nums">
          {ordenadas.length === base.length ? base.length : `${ordenadas.length} de ${base.length}`}
        </Text>
        {ajuda && (
          <Text textStyle="caption" color="fg.muted">
            · {ajuda}
          </Text>
        )}
      </Flex>
      {!filtrosDeFora && (
        <Box mb="2.5">
          <BarraFiltros filtros={filtrosProprios} setFiltros={setFiltrosProprios} lista={base} fila={fila} campos={campos} inicial={FILTROS_INICIAIS} />
        </Box>
      )}
      <Box layerStyle="panel" overflow="hidden">
        <Box ref={rolagemRef} overflowX="auto">
          <Table.Root size="sm" interactive aria-label={titulo} tableLayout="fixed" minW="1060px" css={divisorias ? { '& th:not(:last-child), & td:not(:last-child)': div } : undefined}>
            <Table.Header>
              <Table.Row>
                {selecao && (
                  <Table.ColumnHeader w="36px" ps="4">
                    <Marcar type="checkbox" aria-label="Selecionar as tarefas desta página" checked={!!todasMarcadas} onChange={() => selecao.definir(daPagina.map((t) => t.id), !todasMarcadas)} />
                  </Table.ColumnHeader>
                )}
                {/* larguras fixas: as colunas das duas tabelas do dev ficam alinhadas */}
                <Table.ColumnHeader ps={selecao ? undefined : '4'}>Ação</Table.ColumnHeader>
                <Table.ColumnHeader w="170px">Cliente</Table.ColumnHeader>
                <Table.ColumnHeader w="104px">Severidade</Table.ColumnHeader>
                <Table.ColumnHeader w="112px">Status</Table.ColumnHeader>
                <Table.ColumnHeader w={dev ? "156px" : "176px"}>Responsável</Table.ColumnHeader>
                <Table.ColumnHeader w="112px" pe={dev ? undefined : "4"}>Aprovada</Table.ColumnHeader>
                {dev && <Table.ColumnHeader w="208px" pe="4" {...fixa} bg="bg.muted" />}
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {daPagina.length === 0 && (
                <Table.Row _hover={{ bg: 'transparent' }}>
                  <Table.Cell colSpan={colunas} p="0">
                    <Vazio texto={vazio} />
                  </Table.Cell>
                </Table.Row>
              )}
              {daPagina.map((t) => {
                const s = fila.de(t)
                const marcada = selecao?.marcadas.has(t.id)
                const responsavel = s.concluida || minhas
                  ? <Responsavel s={s} perfil={perfil} />
                  : dev
                    ? <Responsavel s={s} perfil={perfil} />
                    : <EscolherResponsavel valor={s.responsavel} onChange={(d) => fila.atribuir([t.id], d, perfil)} />
                return (
                  <Table.Row key={t.id} onClick={() => onAbrir(t.id)} cursor="pointer" bg={marcada ? 'bg.subtle' : undefined}>
                    {selecao && (
                      <Table.Cell ps="4" onClick={(e) => e.stopPropagation()}>
                        <Marcar type="checkbox" aria-label={`Selecionar ${tituloCurto(t)}`} checked={!!marcada} onChange={() => selecao.definir([t.id], !marcada)} />
                      </Table.Cell>
                    )}
                    <Table.Cell ps={selecao ? undefined : '4'}>
                      <Text textStyle="bodySm" fontWeight="600" color="fg.heading" lineClamp={2}>
                        {tituloCurto(t)}
                      </Text>
                      <Onde a={t} mt="0.5" />
                    </Table.Cell>
                    <Table.Cell>
                      <Text textStyle="bodySm" color="fg" truncate title={t.cliente.nome}>
                        {t.cliente.nome}
                      </Text>
                      <Text textStyle="caption" color="fg.muted">
                        Ciclo {mesCurto(t.ciclo)}
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Severidade t={t} />
                    </Table.Cell>
                    <Table.Cell>
                      <StatusTarefa s={s} />
                    </Table.Cell>
                    <Table.Cell>{responsavel}</Table.Cell>
                    <Table.Cell pe={dev ? undefined : '4'}>
                      <Text textStyle="bodySm" color="fg" fontVariantNumeric="tabular-nums">
                        {diaMes(t.aprovada_em)}
                      </Text>
                      {t.aprovada_por && (
                        <Text textStyle="caption" color="fg.muted" truncate>
                          {t.aprovada_por}
                        </Text>
                      )}
                    </Table.Cell>
                    {dev && (
                      <Table.Cell ps="3" pe="4" onClick={(e) => e.stopPropagation()} {...fixa}>
                        {/* A ação principal da tabela fica sempre no mesmo lugar (Concluir / Pegar para mim);
                            "Ver detalhes" sempre colado à direita. Mesma largura nas duas tabelas → colunas alinhadas. */}
                        <Flex gap="2" justify="flex-end" align="center">
                          {minhas && !s.concluida && (
                            <Button size="xs" variant="surface" onClick={() => onConcluir(t)}>
                              <Icon name="check" size={12} />
                              Concluir
                            </Button>
                          )}
                          {!minhas && !s.responsavel && (
                            <Button size="xs" variant="surface" onClick={() => fila.atribuir([t.id], perfil.id, perfil)}>
                              <Icon name="user-plus" size={12} />
                              Pegar para mim
                            </Button>
                          )}
                          <IconButton size="xs" variant="surface" aria-label="Ver detalhes" title="Ver detalhes" onClick={() => onAbrir(t.id)}>
                            <Icon name="eye" size={14} />
                          </IconButton>
                        </Flex>
                      </Table.Cell>
                    )}
                  </Table.Row>
                )
              })}
            </Table.Body>
          </Table.Root>
        </Box>
        {ordenadas.length > POR_PAGINA && (
          <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" px="4" py="4" borderTopWidth="1px" borderColor="border.subtle">
            <Text textStyle="caption" color="fg.muted" fontVariantNumeric="tabular-nums">
              {(atual - 1) * POR_PAGINA + 1}–{Math.min(atual * POR_PAGINA, ordenadas.length)} de {ordenadas.length}
            </Text>
            <Paginacao pagina={atual} ultimaPagina={ultima} onChange={setPagina} />
          </Flex>
        )}
      </Box>
    </Box>
  )
}

// Gaveta da tarefa: abre à direita, por cima da página, e escurece o fundo
function GavetaTarefa({ t, perfil, fila, onFechar, onConcluir }) {
  return (
    <Drawer.Root open={!!t} onOpenChange={(e) => !e.open && onFechar()} placement="end" size="lg">
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content bg="bg.panel" maxW="680px">
            {t && <PainelC t={t} s={fila.de(t)} perfil={perfil} fila={fila} onConcluir={onConcluir} gaveta />}
            <Drawer.CloseTrigger asChild>
              <CloseButton size="sm" position="absolute" top="3" right="3" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}

const Marcar = chakra('input')

function VariacaoB({ lista, perfil, fila, onConcluir, divisorias }) {
  const gestor = perfil.papel === 'gestor'
  const [filtros, setFiltros] = useState(FILTROS_INICIAIS) // só o gestor usa (barra no topo)
  const [abertaId, setAbertaId] = useState(null)
  const [marcadas, setMarcadas] = useState(() => new Set())
  const [destino, setDestino] = useState('')
  useEffect(() => {
    setFiltros(FILTROS_INICIAIS)
    setMarcadas(new Set())
  }, [perfil.papel])

  const aberta = lista.find((t) => t.id === abertaId) ?? null
  const comuns = { perfil, fila, onAbrir: setAbertaId, onConcluir, divisorias }
  const selecao = {
    marcadas,
    definir: (ids, marcar) =>
      setMarcadas((m) => {
        const n = new Set(m)
        for (const id of ids) marcar ? n.add(id) : n.delete(id)
        return n
      }),
  }

  return (
    <Flex direction="column" gap="7">
      {gestor ? (
        <Flex direction="column" gap="4">
          <BarraFiltros filtros={filtros} setFiltros={setFiltros} lista={lista} fila={fila} campos={{ status: true, responsavel: true }} inicial={FILTROS_INICIAIS} />
          {marcadas.size > 0 && (
            <Flex align="center" gap="3" flexWrap="wrap" px="4" py="2.5" borderRadius="l2" bg="intent.info.surface" borderWidth="1px" borderColor="intent.info.border">
              <Text textStyle="bodySm" fontWeight="600" color="intent.info.fg">
                {plural(marcadas.size, 'tarefa selecionada', 'tarefas selecionadas')}
              </Text>
              <SelectSimples rotulo="Atribuir a" valor={destino} onChange={setDestino} opcoes={[{ valor: '', rotulo: 'Atribuir a…' }, ...DEVS.map((d) => ({ valor: d.id, rotulo: d.nome })), { valor: 'ninguem', rotulo: 'Sem responsável' }]} />
              <Button
                size="sm"
                disabled={!destino}
                onClick={() => {
                  fila.atribuir([...marcadas], destino === 'ninguem' ? null : destino, perfil)
                  setMarcadas(new Set())
                  setDestino('')
                }}
              >
                Atribuir
              </Button>
              <Box as="button" type="button" onClick={() => setMarcadas(new Set())} textStyle="caption" fontWeight="600" color="fg.link" _hover={{ textDecoration: 'underline' }}>
                Limpar seleção
              </Box>
            </Flex>
          )}
          <TabelaTarefas titulo="Tarefas" ajuda="escolha quem vai fazer cada uma" base={lista} modo="atribuir" vazio="Nenhuma tarefa com esses filtros." filtrosDeFora={filtros} selecao={selecao} {...comuns} />
        </Flex>
      ) : (
        <Flex direction="column" gap="10">
          <TabelaTarefas titulo="Atribuídas a mim" base={lista.filter((t) => fila.de(t).responsavel === perfil.id)} modo="minhas" campos={{ status: true }} vazio="Nada com você com esses filtros. Pegue uma tarefa sem responsável." {...comuns} />
          <Box as="hr" borderTopWidth="1px" borderColor="border" />
          <TabelaTarefas titulo="Sem responsável" ajuda="pegue uma tarefa para você" base={lista.filter((t) => !fila.de(t).responsavel)} modo="atribuir" vazio="Nenhuma tarefa sem responsável com esses filtros." {...comuns} />
        </Flex>
      )}

      <GavetaTarefa t={aberta} perfil={perfil} fila={fila} onFechar={() => setAbertaId(null)} onConcluir={onConcluir} />
    </Flex>
  )
}

// ── Variação C · Lista + painel (igual à Fila de Ações e à aba Conteúdo) ─────
function Contadores({ opcoes, valor, onChange }) {
  return (
    <Flex gap="2" flexWrap="wrap">
      {opcoes.map((f) => {
        const sel = f.chave === valor
        return (
          <Flex key={f.chave} as="button" type="button" onClick={() => onChange(f.chave)} aria-pressed={sel} direction="column" align="flex-start" minW="112px" px="3" py="2" borderRadius="l2" borderWidth="1px" borderColor={sel ? 'border.emphasized' : 'border.subtle'} bg={sel ? 'bg.subtle' : 'bg.panel'} _hover={sel ? undefined : { borderColor: 'border' }}>
            <Text textStyle="metric" color="fg.heading" fontVariantNumeric="tabular-nums">
              {f.n}
            </Text>
            <Text textStyle="caption" color="fg.muted">
              {f.rotulo}
            </Text>
          </Flex>
        )
      })}
    </Flex>
  )
}

function ItemC({ t, s, perfil, ativo, onClick }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ativo) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [ativo])
  const sev = SEVERIDADE[t.severidade] ?? SEVERIDADE.low
  return (
    <Flex ref={ref} as="button" type="button" onClick={onClick} aria-current={ativo || undefined} w="100%" gap="2.5" align="flex-start" px="4" py="2.5" textAlign="left" borderTopWidth="1px" borderColor="border.subtle" borderLeftWidth="3px" borderLeftColor={ativo ? 'accent.500' : 'transparent'} bg={ativo ? 'bg.muted' : 'transparent'} _hover={{ bg: ativo ? 'bg.muted' : 'bg.subtle' }}>
      <Box w="8px" h="8px" mt="6px" borderRadius="full" bg={`intent.${sev.tone}.solid`} flexShrink={0} title={sev.rotulo} />
      <Box minW={0} flex="1">
        <Text textStyle="bodySm" fontWeight={ativo ? '600' : '400'} color="fg.heading" lineClamp={2}>
          {tituloCurto(t)}
        </Text>
        <Onde a={t} mt="0.5" />
        {s.devolucao && !s.concluida && <Tag tone="attention" label="Devolvida" size="sm" mt="1" />}
      </Box>
      <Box mt="2px">
        <Responsavel s={s} perfil={perfil} soAvatar />
      </Box>
    </Flex>
  )
}

// `gaveta`: o mesmo painel dentro da gaveta da variação B (sem moldura; responsável no seletor novo)
function PainelC({ t, s, perfil, fila, onConcluir, gaveta = false }) {
  const gestor = perfil.papel === 'gestor'
  const meu = s.responsavel === perfil.id
  const moldura = gaveta ? { h: '100%' } : { layerStyle: 'panel', position: { lg: 'sticky' }, top: '4', maxH: { lg: 'calc(100dvh - 56px - 32px)' } }
  return (
    <Flex {...moldura} direction="column" overflow="hidden">
      <Flex direction="column" gap="4" ps={{ base: '4', md: '6' }} pe={gaveta ? '14' : { base: '4', md: '6' }} pt={{ base: '4', md: '6' }} pb="5" borderBottomWidth="1px" borderColor="border.subtle">
        <Flex direction="column" gap="2">
          <Text textStyle="caption" color="fg.muted">
            <Text as="span" fontWeight="600" color="fg.support">
              {t.cliente.nome}
            </Text>{' '}
            · Ciclo {mesCurto(t.ciclo)} · Dimensão {t.dimensao} · {t.dimensao_nome}
          </Text>
          <Etiquetas a={t} />
        </Flex>
        <Text as="h3" textStyle="sectionTitle" color="fg.heading">
          {partes(t).resumo}
        </Text>
        {urlDaAcao(t) && <BlocoOnde a={t} />}
        {/* responsável: o bloco novo desta tela */}
        <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" p="3" borderRadius="l2" borderWidth="1px" borderColor="border.subtle">
          <Flex align="center" gap="2">
            <Text textStyle="caption" color="fg.muted">
              Responsável
            </Text>
            {gaveta && gestor && !s.concluida ? <EscolherResponsavel valor={s.responsavel} onChange={(dev) => fila.atribuir([t.id], dev, perfil)} /> : <Responsavel s={s} perfil={perfil} />}
          </Flex>
          {!gaveta && gestor && !s.concluida && <SeletorResponsavel valor={s.responsavel} onChange={(dev) => fila.atribuir([t.id], dev, perfil)} rotulo="Atribuir a" />}
          {!gestor && !s.responsavel && (
            <Button size="xs" variant="outline" onClick={() => fila.atribuir([t.id], perfil.id, perfil)}>
              <Icon name="user-plus" size={12} />
              Pegar para mim
            </Button>
          )}
          {!gestor && meu && !s.concluida && (
            <Button size="xs" variant="ghost" onClick={() => fila.atribuir([t.id], null, perfil)}>
              Soltar
            </Button>
          )}
        </Flex>
        <Devolvida s={s} />
      </Flex>
      <Box flex="1" minH="80px" overflowY="auto" px={{ base: '4', md: '6' }} py="5">
        <Flex direction="column" gap="5">
          <Box>
            <Text textStyle="label" color="fg.heading" mb="1.5">
              Por que fazer
            </Text>
            <Porque a={t} />
          </Box>
          {t.conteudo && (
            <Box>
              <Text textStyle="label" color="fg.heading" mb="1.5">
                Conteúdo aprovado
              </Text>
              <ConteudoAprovado t={t} />
            </Box>
          )}
          <Historico t={t} s={s} />
        </Flex>
      </Box>
      <Box px={{ base: '4', md: '6' }} py="4" borderTopWidth="1px" borderColor="border.subtle">
        {s.concluida ? (
          <Text textStyle="caption" color="fg.muted">
            Concluída por {s.concluida.por}. Agora ela espera a validação do analista.
          </Text>
        ) : !gestor && meu ? (
          <Flex align="center" gap="3" flexWrap="wrap">
            <Button size="sm" onClick={() => onConcluir(t)}>
              <Icon name="check" size={12} />
              Concluir
            </Button>
            <Text textStyle="caption" color="fg.muted">
              Informe a página alterada. Depois, o analista valida.
            </Text>
          </Flex>
        ) : (
          <Text textStyle="caption" color="fg.muted">
            {gestor ? 'Escolha quem vai fazer esta tarefa.' : s.responsavel ? `Com ${nomeDe(s.responsavel)}.` : 'Pegue a tarefa para poder concluir.'}
          </Text>
        )}
      </Box>
    </Flex>
  )
}

function VariacaoC({ lista, perfil, fila, onConcluir }) {
  const caixas = CAIXAS[perfil.papel]
  const [filtro, setFiltro] = useState(caixas[0].chave)
  useEffect(() => setFiltro(CAIXAS[perfil.papel][0].chave), [perfil.papel])
  // a tarefa que mudou de caixa (ex.: acabou de pegar) continua à vista até trocar de filtro
  const [mantidas, setMantidas] = useState(() => new Set())
  const trocar = (f) => {
    setFiltro(f)
    setMantidas(new Set())
  }
  const opcoes = caixas.map((c) => ({ ...c, n: lista.filter((t) => caixa(fila.de(t), perfil) === c.chave).length }))
  const visiveis = ordenar(lista.filter((t) => caixa(fila.de(t), perfil) === filtro || mantidas.has(t.id)))
  const [ativaId, setAtivaId] = useState(null)
  const ativa = visiveis.find((t) => t.id === ativaId) ?? visiveis[0]
  useEffect(() => {
    if (ativa && !mantidas.has(ativa.id)) setMantidas((m) => new Set([...m, ativa.id]))
  }, [ativa?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const grupos = porCliente(visiveis)

  return (
    <Flex direction="column" gap="4">
      <Contadores opcoes={opcoes} valor={filtro} onChange={trocar} />
      {visiveis.length === 0 ? (
        <Box layerStyle="panel">
          <Vazio texto={caixas.find((c) => c.chave === filtro)?.vazio} />
        </Box>
      ) : (
        <Grid templateColumns={{ base: '1fr', lg: 'minmax(300px, 2fr) 3fr' }} gap="4" alignItems="start">
          <Box layerStyle="panel" overflow="hidden">
            {grupos.map((g) => (
              <Box key={g.chave}>
                <CabecalhoCliente g={g} extra={String(g.itens.length)} />
                {g.itens.map((t) => (
                  <ItemC key={t.id} t={t} s={fila.de(t)} perfil={perfil} ativo={t.id === ativa?.id} onClick={() => setAtivaId(t.id)} />
                ))}
              </Box>
            ))}
          </Box>
          {ativa && <PainelC key={ativa.id} t={ativa} s={fila.de(ativa)} perfil={perfil} fila={fila} onConcluir={onConcluir} />}
        </Grid>
      )}
    </Flex>
  )
}

// ── Página ───────────────────────────────────────────────────────────────────
export function FilaExecucao({ variante = 'A', perfil, divisorias = false }) {
  const fila = useFila(perfil.cenario)
  const [concluindo, setConcluindo] = useState(null)
  const abertas = tarefas.filter((t) => !fila.de(t).concluida)
  const nClientes = new Set(abertas.map((t) => t.cliente.id)).size
  const minhas = abertas.filter((t) => fila.de(t).responsavel === perfil.id).length
  const semDono = abertas.filter((t) => !fila.de(t).responsavel).length
  const props = { lista: tarefas, perfil, fila, onConcluir: setConcluindo }
  const resumo = useMemo(
    () => (perfil.papel === 'dev' ? `${plural(minhas, 'tarefa', 'tarefas')} com você · ${semDono} sem responsável` : `${semDono} sem responsável`),
    [perfil.papel, minhas, semDono],
  )

  return (
    <Box p={{ base: '4', md: '6' }} pb={{ base: '24', md: '24' }} maxW="1600px">
      {/* cabeçalho da página (homolog: PageHeader "Fila de Execução" + "N ações em M clientes") */}
      <Flex align="flex-end" justify="space-between" gap="3" flexWrap="wrap" mb="5">
        <Box>
          <Text as="h1" textStyle="pageTitle" color="fg.heading">
            Fila de Execução
          </Text>
          <Text textStyle="bodySm" color="fg.muted" mt="1">
            {plural(abertas.length, 'ação', 'ações')} em {plural(nClientes, 'cliente', 'clientes')} · {resumo}
          </Text>
        </Box>
      </Flex>
      {variante === 'A' && <VariacaoA {...props} />}
      {variante === 'B' && <VariacaoB {...props} divisorias={divisorias} />}
      {variante === 'C' && <VariacaoC {...props} />}
      <ConcluirDialog
        alvo={concluindo}
        onClose={() => setConcluindo(null)}
        onConfirmar={(t, dados) => {
          fila.concluir(t, dados, perfil)
          setConcluindo(null)
        }}
      />
    </Box>
  )
}
