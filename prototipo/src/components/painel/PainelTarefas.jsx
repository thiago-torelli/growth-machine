import { useState } from 'react'
import { Box, Button, Flex, Menu, Portal, Text } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { menuContent, menuItem, menuItemSelected } from '../project/menuStyles.js'
import { Avatar, ConcluirDialog, SelectSimples } from '../execucao/FilaExecucao.jsx'
import { ORDEM_SEVERIDADE, SEVERIDADE } from '../acoes/regras.js'
import { DEVS } from '../../data/fila-execucao.js'
import { BUS, PESSOAS, TIPOS, tarefasPainel } from '../../data/painel-tarefas.js'
import { toneTokens } from '../Tag.jsx'
import { Barras, Legenda, Pizza } from './Graficos.jsx'
import { Terminou, apoioTerminou } from './Terminou.jsx'
import { GavetaPainel } from './GavetaPainel.jsx'
import { TabelaPainel, camposDaTabela, filtroVazio } from './TabelaPainel.jsx'
import { PERIODOS, STATUS, aberta, haDias, noPeriodo, statusDe, usePainel } from './painel.js'

// PAINEL DE TAREFAS (menu "Painel de Tarefas") — tela NOVA (Thiago, 16/12/2026). Não existe no homolog.
// Em cima, números e gráficos; embaixo, a tabela da Fila de Execução, que também é o registro do que já foi feito.
//   - Analista e dev veem as próprias tarefas. O gestor vê todo mundo, por BU ou por pessoa.
//   - Status novo: "Em progresso" (botão "Iniciar").
// Decisões e perguntas em aberto: docs/painel-de-tarefas.md
// Enquanto o Thiago não aprova, a Fila de Execução continua no menu, sem mudança.

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`

// Botão com menu (período, BU, pessoa) — mesmo visual dos menus do cabeçalho do projeto
function Seletor({ rotulo, icone, valor, opcoes, onChange }) {
  const atual = opcoes.find((o) => o.valor === valor) ?? opcoes[0]
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }} onSelect={(d) => onChange(d.value)}>
      <Menu.Trigger asChild>
        <Button size="sm" variant="surface" aria-label={`${rotulo}: ${atual.rotulo}. Trocar`}>
          <Icon name={icone} size={14} />
          {atual.rotulo}
          <Icon name="chevron-down" size={12} />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} minW="220px">
            {opcoes.map((o) => {
              const ativo = o.valor === atual.valor
              return (
                <Menu.Item key={o.valor} value={o.valor} {...menuItem} {...(ativo ? menuItemSelected : {})}>
                  {o.inicio}
                  <Text textStyle="bodySm" flex="1" fontWeight={ativo ? '600' : '400'}>
                    {o.rotulo}
                  </Text>
                  {ativo && <Icon name="check" size={14} color="accent.solid" />}
                </Menu.Item>
              )
            })}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

// Mesmo desenho do seletor Blocos/Lista do Prontuário
function Alternador({ rotulo, valor, opcoes, onChange }) {
  return (
    <Flex role="group" aria-label={rotulo} display="inline-flex" gap="0.5" p="0.5" bg="bg.muted" borderRadius="l2">
      {opcoes.map((o) => {
        const ativo = o.valor === valor
        return (
          <Flex key={o.valor} as="button" type="button" onClick={() => onChange(o.valor)} aria-pressed={ativo} align="center" px="2.5" h="26px" borderRadius="l1" borderWidth="1px" borderColor={ativo ? 'border' : 'transparent'} bg={ativo ? 'bg.panel' : 'transparent'} color={ativo ? 'fg.heading' : 'fg.muted'} textStyle="label" whiteSpace="nowrap" _hover={ativo ? undefined : { color: 'fg.heading' }}>
            {o.rotulo}
          </Flex>
        )
      })}
    </Flex>
  )
}

// Número do topo: também é um atalho para filtrar a tabela
function Numero({ rotulo, n, apoio, cor, ativo, onClick }) {
  return (
    <Box as="button" type="button" onClick={onClick} aria-pressed={ativo} textAlign="left" p="4" borderRadius="l3" borderWidth="1px" borderColor={ativo ? 'accent.solid' : 'border'} bg={ativo ? 'accent.subtle' : 'bg.panel'} transitionProperty="background-color, border-color" transitionDuration="fast" _hover={{ borderColor: ativo ? 'accent.solid' : 'border.emphasized' }}>
      <Flex align="center" gap="2">
        {cor && <Box w="8px" h="8px" borderRadius="2px" bg={cor} flexShrink={0} />}
        <Text textStyle="label" color="fg.support">
          {rotulo}
        </Text>
      </Flex>
      <Text textStyle="hero" color="fg.heading" mt="2.5">
        {n}
      </Text>
      <Text textStyle="caption" color="fg.muted" mt="1.5">
        {apoio}
      </Text>
    </Box>
  )
}

function Quadro({ titulo, apoio, lado, children }) {
  return (
    <Flex as="section" aria-label={titulo} direction="column" layerStyle="panel" p="5" minW={0}>
      <Flex justify="space-between" align="flex-start" gap="3" flexWrap="wrap" mb="3">
        <Box>
          <Text as="h2" textStyle="sectionTitle" color="fg.heading">
            {titulo}
          </Text>
          <Text textStyle="caption" color="fg.muted" mt="0.5">
            {apoio}
          </Text>
        </Box>
        {lado}
      </Flex>
      {children}
    </Flex>
  )
}

// `terminou`: opção do gráfico "O que terminou" (A resumo · B calendario · C ritmo), para o Thiago comparar
export function PainelTarefas({ perfil, terminou = 'resumo' }) {
  const gestor = perfil.papel === 'gestor'
  const dev = perfil.papel === 'dev'
  const painel = usePainel()
  const [periodoId, setPeriodoId] = useState(PERIODOS[0].valor)
  const [bu, setBu] = useState('todas')
  const [pessoa, setPessoa] = useState('todas')
  const [agrupar, setAgrupar] = useState('bu')
  const [filtros, setFiltros] = useState(filtroVazio)
  const [escopo, setEscopo] = useState('minhas') // só o dev troca: 'minhas' | 'sem' (sem responsável)
  const [abertaId, setAbertaId] = useState(null)
  const [concluindo, setConcluindo] = useState(null)
  const [marcadas, setMarcadas] = useState(() => new Set())
  const [destino, setDestino] = useState('')
  const periodo = PERIODOS.find((p) => p.valor === periodoId)
  const estaAberta = (t) => aberta(painel.de(t))
  const donoDe = (t) => painel.de(t).responsavel

  // Quais tarefas a página mostra: as minhas ou, para o gestor, as da BU e da pessoa escolhidas.
  // Em aberto = agora; terminadas = só as do período.
  const naBu = tarefasPainel.filter((t) => bu === 'todas' || t.cliente.bu === bu)
  const doEscopo = gestor ? naBu.filter((t) => pessoa === 'todas' || donoDe(t) === pessoa) : tarefasPainel.filter((t) => donoDe(t) === perfil.id)
  const lista = doEscopo.filter((t) => estaAberta(t) || noPeriodo(painel.de(t), periodo))
  const contar = (l) => {
    const r = { a_fazer: 0, em_progresso: 0, concluida: 0, descartada: 0, devolvidas: 0 }
    for (const t of l) {
      const st = statusDe(painel.de(t))
      if (st === 'devolvida') r.devolvidas++
      r[st === 'devolvida' ? 'a_fazer' : st]++ // devolvida também está por fazer
    }
    return r
  }
  const n = contar(lista)
  const abertas = lista.filter(estaAberta)
  const maisAntiga = abertas.map((t) => painel.de(t).iniciada_em).filter(Boolean).sort()[0]
  const semDono = tarefasPainel.filter((t) => estaAberta(t) && !donoDe(t))

  // Cada número é um atalho do filtro "Status" da tabela: clicar liga, clicar de novo desliga
  const regraStatus = filtros.regras.find((r) => r.campo === 'status')
  const statusAtivos = regraStatus?.op === 'e' ? regraStatus.valores : []
  const ligado = (vals) => escopo === 'minhas' && statusAtivos.length === vals.length && vals.every((v) => statusAtivos.includes(v))
  const filtrarStatus = (vals) => {
    const desligar = ligado(vals)
    setEscopo('minhas')
    setFiltros((f) => ({ ...f, regras: [...f.regras.filter((r) => r.campo !== 'status'), ...(desligar ? [] : [{ campo: 'status', op: 'e', valores: vals }])] }))
  }
  const mudarEscopo = (v) => {
    setFiltros(filtroVazio())
    setEscopo(v)
  }

  // Tabela: num mês passado, só o que terminou nele (a não ser que o filtro peça as que estão em aberto)
  const semResponsavel = dev && escopo === 'sem'
  const comAbertas = periodo.atual || statusAtivos.some((v) => v !== 'concluida' && v !== 'descartada')
  const base = semResponsavel ? semDono : comAbertas ? lista : lista.filter((t) => !estaAberta(t))
  const tipos = Object.keys(TIPOS).filter((k) => gestor || TIPOS[k].papel === perfil.papel)
  const campos = camposDaTabela(semResponsavel ? semDono : lista, painel, { gestor, tipos, status: !semResponsavel })

  // Pizza: o que está em aberto (a fazer + em progresso) por tipo de tarefa.
  // O dev só tem um tipo (Executar), então para ele a divisão é por severidade.
  const papel = gestor ? PESSOAS.find((p) => p.id === pessoa)?.papel : perfil.papel
  const campoPizza = papel === 'dev' ? 'severidade' : 'tipo'
  const gruposPizza =
    papel === 'dev'
      ? ORDEM_SEVERIDADE.map((k) => ({ id: k, rotulo: SEVERIDADE[k].rotulo, cor: toneTokens(SEVERIDADE[k].tone).solid }))
      : Object.keys(TIPOS)
          .filter((k) => !papel || TIPOS[k].papel === papel)
          .map((k) => ({ id: k, rotulo: TIPOS[k].rotulo, cor: TIPOS[k].cor }))
  const fatias = gruposPizza.map((g) => {
    const v = contar(abertas.filter((t) => t[campoPizza] === g.id))
    return { ...g, aFazer: v.a_fazer, emProgresso: v.em_progresso }
  })
  // Clicar numa fatia filtra a tabela por ela e só pelo que está em aberto; clicar de novo desliga
  const EM_ABERTO = ['a_fazer', 'devolvida', 'em_progresso']
  const regraPizza = filtros.regras.find((r) => r.campo === campoPizza)
  const fatiaAtiva = ligado(EM_ABERTO) && regraPizza?.op === 'e' && regraPizza.valores.length === 1 ? regraPizza.valores[0] : null
  const filtrarFatia = (id) => {
    const desligar = fatiaAtiva === id
    setEscopo('minhas')
    setFiltros((f) => ({
      ...f,
      regras: [
        ...f.regras.filter((r) => r.campo !== 'status' && r.campo !== campoPizza),
        ...(desligar
          ? []
          : [
              { campo: 'status', op: 'e', valores: EM_ABERTO },
              { campo: campoPizza, op: 'e', valores: [id] },
            ]),
      ],
    }))
  }

  // O que terminou. O dev não descarta, então só vê as concluídas.
  const seriesFim = papel === 'dev' ? ['concluida'] : ['concluida', 'descartada']

  // Gestor: comparação por BU ou por pessoa (some quando ele escolhe uma pessoa só)
  const comparar = gestor && pessoa === 'todas'
  const porBu = bu === 'todas' && agrupar === 'bu'
  const seriesTudo = ['a_fazer', 'em_progresso', 'concluida', 'descartada']
  const grupo = (id, rotulo, l, inicio) => ({ id, rotulo, inicio, valores: contar(l) })
  const barras = !comparar
    ? []
    : porBu
      ? BUS.map((b) => grupo(b, b, lista.filter((t) => t.cliente.bu === b)))
      : PESSOAS.map((p) => grupo(p.id, p.nome, lista.filter((t) => donoDe(t) === p.id), <Avatar nome={p.nome} size={24} />)).filter((d) => seriesTudo.some((k) => d.valores[k]))

  const mudarBu = (v) => {
    setBu(v)
    setPessoa('todas')
    setFiltros(filtroVazio())
    setMarcadas(new Set())
  }
  const mudarPessoa = (v) => {
    setPessoa(v)
    setFiltros(filtroVazio())
    setMarcadas(new Set())
  }
  const marcar = (ids, sim) =>
    setMarcadas((m) => {
      const novo = new Set(m)
      for (const id of ids) sim ? novo.add(id) : novo.delete(id)
      return novo
    })
  const pessoasDaBu = PESSOAS.filter((p) => naBu.some((t) => donoDe(t) === p.id))

  return (
    <Box p={{ base: '4', md: '6' }} pb={{ base: '24', md: '24' }} maxW="1600px">
      <Flex align="flex-end" justify="space-between" gap="3" flexWrap="wrap" mb="5">
        <Box>
          <Text as="h1" textStyle="pageTitle" color="fg.heading">
            Painel de Tarefas
          </Text>
          <Text textStyle="bodySm" color="fg.muted" mt="1">
            {gestor ? 'O que a equipe tem para fazer, está fazendo e já fez' : 'O que você tem para fazer, está fazendo e já fez'}
          </Text>
        </Box>
        <Flex gap="2" flexWrap="wrap">
          {gestor && (
            <>
              <Seletor rotulo="BU" icone="building" valor={bu} onChange={mudarBu} opcoes={[{ valor: 'todas', rotulo: 'Todas as BUs' }, ...BUS.map((b) => ({ valor: b, rotulo: b }))]} />
              <Seletor rotulo="Pessoa" icone="users" valor={pessoa} onChange={mudarPessoa} opcoes={[{ valor: 'todas', rotulo: 'Todas as pessoas' }, ...pessoasDaBu.map((p) => ({ valor: p.id, rotulo: p.nome, inicio: <Avatar nome={p.nome} size={24} /> }))]} />
            </>
          )}
          <Seletor rotulo="Período" icone="calendar" valor={periodoId} onChange={setPeriodoId} opcoes={PERIODOS} />
        </Flex>
      </Flex>

      <Box display="grid" gridTemplateColumns={{ base: '1fr 1fr', lg: 'repeat(4, 1fr)' }} gap="4" mb="4">
        <Numero rotulo="A fazer" n={n.a_fazer} cor={STATUS.a_fazer.cor} apoio={n.devolvidas ? `agora · ${plural(n.devolvidas, 'devolvida', 'devolvidas')}` : 'agora'} ativo={ligado(['a_fazer', 'devolvida'])} onClick={() => filtrarStatus(['a_fazer', 'devolvida'])} />
        <Numero rotulo="Em progresso" n={n.em_progresso} cor={STATUS.em_progresso.cor} apoio={maisAntiga ? `agora · a mais antiga, ${haDias(maisAntiga)}` : 'agora'} ativo={ligado(['em_progresso'])} onClick={() => filtrarStatus(['em_progresso'])} />
        <Numero rotulo="Concluídas" n={n.concluida} cor={STATUS.concluida.cor} apoio={periodo.texto} ativo={ligado(['concluida'])} onClick={() => filtrarStatus(['concluida'])} />
        {dev ? (
          <Numero rotulo="Sem responsável" n={semDono.length} apoio="agora · você pode pegar" ativo={semResponsavel} onClick={() => mudarEscopo(semResponsavel ? 'minhas' : 'sem')} />
        ) : (
          <Numero rotulo="Descartadas" n={n.descartada} cor={STATUS.descartada.cor} apoio={periodo.texto} ativo={ligado(['descartada'])} onClick={() => filtrarStatus(['descartada'])} />
        )}
      </Box>

      {/* Gestor: 3 quadros lado a lado em telas largas; em telas menores, a comparação desce e ocupa a linha toda */}
      <Box display="grid" gridTemplateColumns={{ base: '1fr', lg: '1fr 1fr', '2xl': comparar ? 'repeat(3, 1fr)' : '1fr 1fr' }} gap="4" mb="8">
        <Quadro titulo="Em aberto" apoio={`A fazer e em progresso agora, por ${papel === 'dev' ? 'severidade' : 'tipo de tarefa'}`}>
          <Pizza fatias={fatias} ativa={fatiaAtiva} onEscolher={filtrarFatia} vazio="Nada em aberto." />
        </Quadro>
        <Quadro titulo="O que terminou" apoio={apoioTerminou(terminou, periodo, seriesFim.length > 1)}>
          <Terminou variante={terminou} tarefas={doEscopo.filter((t) => !estaAberta(t))} painel={painel} periodo={periodo} series={seriesFim} porCliente={papel === 'dev'} />
        </Quadro>
        {comparar && (
          <Box display="grid" gridColumn={{ lg: 'span 2', '2xl': 'auto' }} minW={0}>
            <Quadro
              titulo={porBu ? 'Por BU' : bu === 'todas' ? 'Por pessoa' : `Pessoas em ${bu}`}
              apoio={`Em aberto agora e o que terminou ${periodo.texto}`}
              lado={bu === 'todas' && <Alternador rotulo="Comparar por" valor={agrupar} onChange={setAgrupar} opcoes={[{ valor: 'bu', rotulo: 'BU' }, { valor: 'pessoa', rotulo: 'Pessoa' }]} />}
            >
              <Barras dados={barras} series={seriesTudo} larguraRotulo="148px" vazio="Nenhuma tarefa." onEscolher={porBu ? mudarBu : mudarPessoa} />
              <Box mt="auto" pt="3">
                <Legenda series={seriesTudo} />
              </Box>
            </Quadro>
          </Box>
        )}
      </Box>

      <Flex align="center" gap="3" mb="2.5" flexWrap="wrap" minH="32px">
        <Text as="h2" textStyle="sectionTitle" color="fg.heading">
          Tarefas
        </Text>
        {dev && <Alternador rotulo="Quais tarefas" valor={escopo} onChange={mudarEscopo} opcoes={[{ valor: 'minhas', rotulo: 'Minhas' }, { valor: 'sem', rotulo: `Sem responsável (${semDono.length})` }]} />}
        <Text textStyle="caption" color="fg.muted">
          {semResponsavel ? 'Ao iniciar, a tarefa fica com você' : comAbertas ? `Em aberto agora e o que terminou ${periodo.texto}` : `O que terminou ${periodo.texto}`}
        </Text>
      </Flex>

      {gestor && marcadas.size > 0 && (
        <Flex align="center" gap="3" flexWrap="wrap" px="4" py="2.5" mb="2.5" borderRadius="l2" bg="intent.info.surface" borderWidth="1px" borderColor="intent.info.border">
          <Text textStyle="bodySm" fontWeight="600" color="intent.info.fg">
            {plural(marcadas.size, 'tarefa selecionada', 'tarefas selecionadas')}
          </Text>
          <SelectSimples rotulo="Atribuir a" valor={destino} onChange={setDestino} opcoes={[{ valor: '', rotulo: 'Atribuir a…' }, ...DEVS.map((d) => ({ valor: d.id, rotulo: d.nome })), { valor: 'ninguem', rotulo: 'Sem responsável' }]} />
          <Button
            size="sm"
            disabled={!destino}
            onClick={() => {
              painel.atribuir([...marcadas], destino === 'ninguem' ? null : destino, perfil)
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

      <TabelaPainel key={`${escopo}|${periodoId}|${bu}|${pessoa}`} base={base} filtros={filtros} setFiltros={setFiltros} campos={campos} perfil={perfil} painel={painel} onAbrir={setAbertaId} onConcluir={setConcluindo} marcadas={marcadas} marcar={marcar} />

      <GavetaPainel t={tarefasPainel.find((t) => t.id === abertaId) ?? null} perfil={perfil} painel={painel} onFechar={() => setAbertaId(null)} onConcluir={setConcluindo} />
      <ConcluirDialog
        alvo={concluindo}
        onClose={() => setConcluindo(null)}
        onConfirmar={(t, dados) => {
          painel.concluir(t, dados, perfil)
          setConcluindo(null)
        }}
      />
    </Box>
  )
}
