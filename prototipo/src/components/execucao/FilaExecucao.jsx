import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, CloseButton, Dialog, Flex, Grid, Input, NativeSelect, Portal, Table, Text, Textarea, chakra } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { BlocoOnde, Etiquetas, Onde, Porque } from '../acoes/FilaDeAcoes.jsx'
import { ORDEM_SEVERIDADE, SEVERIDADE, dataBR, mesCurto, partes, tituloCurto, urlDaAcao } from '../acoes/regras.js'
import { DEVS, nomeDe, situacaoInicial, tarefas } from '../../data/fila-execucao.js'

// FILA DE EXECUÇÃO (menu "Fila Front-end") — 3 variações para o Thiago comparar (02/12/2026).
// Base: a tela do homolog (FrontendScreen): todos os clientes, agrupado por cliente e ciclo; "Concluído"
// pede a URL alterada e uma observação; "Ver ação" mostra a descrição e o texto aprovado com "Copiar".
// NOVO (não existe no homolog): RESPONSÁVEL da tarefa — o dev pega para ele; o gestor atribui.
//   A · Comigo + backlog — seções empilhadas: o que é meu, o que está sem dono, o resto
//   B · Tabela com filtros — uma tabela só, com a coluna Responsável e atribuição em lote (gestor)
//   C · Lista + painel — igual à Fila de Ações e à aba Conteúdo: contadores, lista e painel de trabalho
// No protótipo, nada é salvo.

export const VARIANTES_FILA = [
  { valor: 'A', rotulo: 'A', descricao: 'Comigo + backlog: seções empilhadas' },
  { valor: 'B', rotulo: 'B', descricao: 'Tabela com filtros e atribuição em lote' },
  { valor: 'C', rotulo: 'C', descricao: 'Lista + painel, como a Fila de Ações' },
]

const MAX_OBS = 2000 // homolog
const agora = () => new Date().toISOString()
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`
const diaMes = (iso) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : null)

// ── estado da fila (quem é o responsável, conclusão) ─────────────────────────
function useFila() {
  const [sit, setSit] = useState(situacaoInicial)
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
function Avatar({ nome, size = 22 }) {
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

// ── Variação B · Tabela com filtros ──────────────────────────────────────────
function Segmentos({ opcoes, valor, onChange }) {
  return (
    <Flex role="group" aria-label="Filtro" display="inline-flex" flexWrap="wrap" gap="0.5" p="0.5" bg="bg.subtle" borderRadius="l2">
      {opcoes.map((o) => {
        const sel = o.chave === valor
        return (
          <Box key={o.chave} as="button" type="button" onClick={() => onChange(o.chave)} aria-pressed={sel} px="3" h="28px" borderRadius="l1" textStyle="caption" fontWeight={sel ? '600' : '400'} color={sel ? 'fg.heading' : 'fg.muted'} bg={sel ? 'bg.panel' : 'transparent'} boxShadow={sel ? 'xs' : undefined}>
            {o.rotulo}{' '}
            <Text as="span" color="fg.muted" fontVariantNumeric="tabular-nums">
              {o.n}
            </Text>
          </Box>
        )
      })}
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

const Marcar = chakra('input')

function VariacaoB({ lista, perfil, fila, onConcluir }) {
  const gestor = perfil.papel === 'gestor'
  const caixas = CAIXAS[perfil.papel]
  const [filtro, setFiltro] = useState(caixas[0].chave)
  const [cliente, setCliente] = useState('')
  const [dev, setDev] = useState('')
  const [aberta, setAberta] = useState(null)
  const [selecionadas, setSelecionadas] = useState(() => new Set())
  const [destino, setDestino] = useState('')
  useEffect(() => {
    setFiltro(CAIXAS[perfil.papel][0].chave)
    setSelecionadas(new Set())
  }, [perfil.papel])

  const doCliente = lista.filter((t) => !cliente || String(t.cliente.id) === cliente).filter((t) => !dev || fila.de(t).responsavel === dev)
  const contagem = (c) => (c === 'todas' ? doCliente.length : doCliente.filter((t) => caixa(fila.de(t), perfil) === c).length)
  const opcoes = [...caixas, { chave: 'todas', rotulo: 'Todas' }].map((c) => ({ ...c, n: contagem(c.chave) }))
  const visiveis = ordenar(filtro === 'todas' ? doCliente : doCliente.filter((t) => caixa(fila.de(t), perfil) === filtro))
  const clientes = [...new Map(lista.map((t) => [t.cliente.id, t.cliente])).values()]
  const marcar = (id) =>
    setSelecionadas((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  const todasMarcadas = visiveis.length > 0 && visiveis.every((t) => selecionadas.has(t.id))
  const colunas = gestor ? 8 : 7

  return (
    <Flex direction="column" gap="3">
      <Flex gap="3" align="center" flexWrap="wrap" justify="space-between">
        <Segmentos opcoes={opcoes} valor={filtro} onChange={setFiltro} />
        <Flex gap="2" flexWrap="wrap">
          <SelectSimples rotulo="Cliente" valor={cliente} onChange={setCliente} opcoes={[{ valor: '', rotulo: 'Todos os clientes' }, ...clientes.map((c) => ({ valor: String(c.id), rotulo: c.nome }))]} w="220px" />
          {gestor && <SelectSimples rotulo="Responsável" valor={dev} onChange={setDev} opcoes={[{ valor: '', rotulo: 'Todos os responsáveis' }, ...DEVS.map((d) => ({ valor: d.id, rotulo: d.nome }))]} />}
        </Flex>
      </Flex>

      {gestor && selecionadas.size > 0 && (
        <Flex align="center" gap="3" flexWrap="wrap" px="4" py="2.5" borderRadius="l2" bg="intent.info.surface" borderWidth="1px" borderColor="intent.info.border">
          <Text textStyle="bodySm" fontWeight="600" color="intent.info.fg">
            {plural(selecionadas.size, 'tarefa selecionada', 'tarefas selecionadas')}
          </Text>
          <SelectSimples rotulo="Atribuir a" valor={destino} onChange={setDestino} opcoes={[{ valor: '', rotulo: 'Atribuir a…' }, ...DEVS.map((d) => ({ valor: d.id, rotulo: d.nome })), { valor: 'ninguem', rotulo: 'Sem responsável' }]} />
          <Button
            size="sm"
            disabled={!destino}
            onClick={() => {
              fila.atribuir([...selecionadas], destino === 'ninguem' ? null : destino, perfil)
              setSelecionadas(new Set())
              setDestino('')
            }}
          >
            Atribuir
          </Button>
          <Box as="button" type="button" onClick={() => setSelecionadas(new Set())} textStyle="caption" fontWeight="600" color="fg.link" _hover={{ textDecoration: 'underline' }}>
            Limpar seleção
          </Box>
        </Flex>
      )}

      <Box layerStyle="panel" overflow="hidden">
        <Box overflowX="auto">
          <Table.Root size="sm" interactive aria-label="Fila de Execução">
            <Table.Header>
              <Table.Row>
                {gestor && (
                  <Table.ColumnHeader w="36px" ps="4">
                    <Marcar type="checkbox" aria-label="Selecionar todas" checked={todasMarcadas} onChange={() => setSelecionadas(todasMarcadas ? new Set() : new Set(visiveis.map((t) => t.id)))} />
                  </Table.ColumnHeader>
                )}
                <Table.ColumnHeader ps={gestor ? undefined : '4'}>Ação</Table.ColumnHeader>
                <Table.ColumnHeader>Cliente</Table.ColumnHeader>
                <Table.ColumnHeader>Severidade</Table.ColumnHeader>
                <Table.ColumnHeader>Responsável</Table.ColumnHeader>
                <Table.ColumnHeader>Aprovada</Table.ColumnHeader>
                <Table.ColumnHeader textAlign="end" />
                <Table.ColumnHeader w="36px" pe="4" />
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {visiveis.length === 0 && (
                <Table.Row>
                  <Table.Cell colSpan={colunas}>
                    <Vazio texto={caixas.find((c) => c.chave === filtro)?.vazio ?? 'Nenhuma tarefa com esses filtros.'} />
                  </Table.Cell>
                </Table.Row>
              )}
              {visiveis.map((t) => {
                const s = fila.de(t)
                const ab = aberta === t.id
                return [
                  <Table.Row key={t.id} onClick={() => setAberta(ab ? null : t.id)} cursor="pointer" bg={ab || selecionadas.has(t.id) ? 'bg.subtle' : undefined}>
                    {gestor && (
                      <Table.Cell ps="4" onClick={(e) => e.stopPropagation()}>
                        <Marcar type="checkbox" aria-label={`Selecionar ${tituloCurto(t)}`} checked={selecionadas.has(t.id)} onChange={() => marcar(t.id)} />
                      </Table.Cell>
                    )}
                    <Table.Cell ps={gestor ? undefined : '4'} maxW="420px">
                      <Text textStyle="bodySm" fontWeight="600" color="fg.heading" lineClamp={2}>
                        {tituloCurto(t)}
                      </Text>
                      <Onde a={t} mt="0.5" />
                      <Devolvida s={s} />
                    </Table.Cell>
                    <Table.Cell>
                      <Text textStyle="bodySm" color="fg" whiteSpace="nowrap">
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
                      <Responsavel s={s} perfil={perfil} />
                    </Table.Cell>
                    <Table.Cell>
                      <Text textStyle="caption" color="fg.muted" whiteSpace="nowrap">
                        {diaMes(t.aprovada_em)}
                        {t.aprovada_por ? ` · ${t.aprovada_por}` : ''}
                      </Text>
                    </Table.Cell>
                    <Table.Cell textAlign="end" whiteSpace="nowrap">
                      <Flex justify="flex-end">
                        <AcoesDaTarefa t={t} s={s} perfil={perfil} fila={fila} onConcluir={onConcluir} compacto />
                      </Flex>
                    </Table.Cell>
                    <Table.Cell pe="4">
                      <Icon name="chevron-down" size={16} color="fg.muted" transform={ab ? 'rotate(180deg)' : undefined} transition="transform 0.15s" />
                    </Table.Cell>
                  </Table.Row>,
                  ab && (
                    <Table.Row key={`${t.id}-detalhe`} bg="bg.subtle" _hover={{ bg: 'bg.subtle' }}>
                      <Table.Cell colSpan={colunas} px="4">
                        <Detalhe t={t} s={s} />
                      </Table.Cell>
                    </Table.Row>
                  ),
                ]
              })}
            </Table.Body>
          </Table.Root>
        </Box>
      </Box>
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

function PainelC({ t, s, perfil, fila, onConcluir }) {
  const gestor = perfil.papel === 'gestor'
  const meu = s.responsavel === perfil.id
  return (
    <Flex layerStyle="panel" direction="column" position={{ lg: 'sticky' }} top="4" maxH={{ lg: 'calc(100dvh - 56px - 32px)' }} overflow="hidden">
      <Flex direction="column" gap="4" px={{ base: '4', md: '6' }} pt={{ base: '4', md: '6' }} pb="5" borderBottomWidth="1px" borderColor="border.subtle">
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
            <Responsavel s={s} perfil={perfil} />
          </Flex>
          {gestor && !s.concluida && <SeletorResponsavel valor={s.responsavel} onChange={(dev) => fila.atribuir([t.id], dev, perfil)} rotulo="Atribuir a" />}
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
              Concluído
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
export function FilaExecucao({ variante = 'A', perfil }) {
  const fila = useFila()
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
    <Box p={{ base: '4', md: '6' }} maxW="1600px">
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
      {variante === 'B' && <VariacaoB {...props} />}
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
