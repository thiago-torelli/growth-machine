import { useEffect, useMemo, useState } from 'react'
import { Box, Drawer, Flex, Portal, Text } from '@chakra-ui/react'
import { ComparadorVariantes } from './components/ComparadorVariantes.jsx'
import { Sidebar } from './components/shell/Sidebar.jsx'
import { Topbar } from './components/shell/Topbar.jsx'
import { ProjectHeader, PROJECT_TABS } from './components/project/ProjectHeader.jsx'
import { VisaoGeral } from './components/prontuario/VisaoGeral.jsx'
import { Dimensoes, montarDimensoes } from './components/prontuario/Dimensoes.jsx'
import { ID_PODA, Poda } from './components/prontuario/Poda.jsx'
import { Bonificacao } from './components/prontuario/Bonificacao.jsx'
import { bonificacaoExemplo } from './data/bonificacao-exemplo.js'
import { FilaDeAcoes, useDecisoes } from './components/acoes/FilaDeAcoes.jsx'
import { Conteudo } from './components/conteudo/Conteudo.jsx'
import { Briefing } from './components/briefing/Briefing.jsx'
import { useConteudo } from './components/conteudo/useConteudo.js'
import { DetalhesTecnicos } from './components/prontuario/DetalhesTecnicos.jsx'
import { FilaExecucao } from './components/execucao/FilaExecucao.jsx'
import { PainelTarefas } from './components/painel/PainelTarefas.jsx'
import { OPCOES_TERMINOU } from './components/painel/Terminou.jsx'
import { PERFIS } from './data/fila-execucao.js'
import { PERFIS_PAINEL } from './data/painel-tarefas.js'
import { rastreamentos } from './data/rastreamentos.js'
import {
  filaPorCiclo,
  acoesPendentes,
  analistasCandidatos,
  ciclos,
  nomeComercialProvisorio,
  notificacoesTotal,
  project,
  user,
} from './data/mock.js'
import { VISOES } from './data/visoes.js'

// Página de projeto: cabeçalho + aba Prontuário (em construção).
// Figma: 18:573 — https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=18-573
export default function App() {
  // Página aberta pelo menu lateral (Thiago, 02/12/2026): a página do projeto ou a Fila de Execução.
  // "Painel de Carteira" volta para o projeto; os outros itens do menu ainda não existem no protótipo.
  const [pagina, setPagina] = useState('projeto')
  const navegar = (id) => {
    if (id === 'frontend' || id === 'tarefas') setPagina(id)
    if (id === 'carteira') setPagina('projeto')
    setNavGaveta(false)
  }
  // Fila de Execução: variação A/B/C e quem está logado (dev ou gestor) — ferramentas do protótipo
  const [perfilFila, setPerfilFila] = useState('dev')
  // Painel de Tarefas (Thiago, 16/12/2026): quem está logado (analista, dev ou gestor)
  const [perfilPainel, setPerfilPainel] = useState('analista')
  const [terminou, setTerminou] = useState('resumo') // opção do gráfico "O que terminou"
  // Decisão do Thiago: o projeto abre no Prontuário.
  const [aba, setAba] = useState('prontuario')
  // VISÃO (Thiago, 23/11/2026): a mesma empresa fictícia em situações diferentes — típico, tudo com
  // problema, tudo certo, estudo travado… (src/data/visoes.js). Vale para a Visão geral e as Dimensões.
  const [visao, setVisao] = useState(VISOES[0].valor)
  // Poda recolhível, começa fechada (igual ao homolog). O Peso morto abre e desce até ela.
  const [podaAberta, setPodaAberta] = useState(false)
  // Sugestões de bonificação: recolhível, começa fechada, como a Poda (Thiago, 09/12/2026)
  const [bonificacaoAberta, setBonificacaoAberta] = useState(false)
  // Análise escolhida no seletor do cabeçalho: a Fila de Ações mostra as ações dessa análise
  const [cicloId, setCicloId] = useState(ciclos[0]?.id ?? null)
  const irParaPoda = () => {
    setPodaAberta(true)
    requestAnimationFrame(() => document.getElementById(ID_PODA)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const fonte = useMemo(() => (VISOES.find((v) => v.valor === visao) ?? VISOES[0]).montar(), [visao])

  // Decisões da Fila guardadas aqui: a ação de conteúdo aprovada na Fila entra na aba Conteúdo
  // (Thiago, 30/11/2026). Só vale para a análise vigente.
  const decisoes = useDecisoes()
  const aprovadasDeConteudo = useMemo(() => {
    const todas = (filaPorCiclo[0]?.secoes ?? []).flatMap((s) => (s.blocos ?? []).flatMap((b) => b.acoes ?? []))
    return todas.filter((a) => a.gera_no_mpi_plus && decisoes.decisoes[a.id]?.estado === 'approved')
  }, [decisoes.decisoes])
  const conteudo = useConteudo({ acoesDaFila: aprovadasDeConteudo, usuario: user.name })

  // Dimensões: blocos/lista é escolhido dentro do próprio painel; ordem sempre numérica (decisões do Thiago).
  const dimensoes = montarDimensoes(fonte)

  // Menu lateral igual ao homolog (AE): recolhido é lembrado (gm.navColapsada); abaixo de 1024px vira gaveta.
  const [navColapsada, setNavColapsada] = useState(() => {
    try {
      return localStorage.getItem('gm.navColapsada') === '1'
    } catch {
      return false
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem('gm.navColapsada', navColapsada ? '1' : '0')
    } catch {
      // sem armazenamento: só não lembra
    }
  }, [navColapsada])
  const [navGaveta, setNavGaveta] = useState(false)

  const rotulo = PROJECT_TABS.find((t) => t.to === aba)?.label

  return (
    <Flex h="100dvh" w="100%" overflow="hidden" bg="bg.canvas">
      <Box display={{ base: 'none', lg: 'block' }} h="100%">
        <Sidebar colapsada={navColapsada} activeId={pagina === 'projeto' ? 'carteira' : pagina} onNavigate={navegar} onToggle={() => setNavColapsada((v) => !v)} />
      </Box>
      <Drawer.Root open={navGaveta} onOpenChange={(e) => setNavGaveta(e.open)} placement="start" size="xs">
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content bg="bg.sidebar">
              <Sidebar activeId={pagina === 'projeto' ? 'carteira' : pagina} onNavigate={navegar} />
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
      <Flex flex="1" direction="column" minW={0}>
        <Topbar user={user} notificacoes={notificacoesTotal} onOpenNav={() => setNavGaveta(true)} />
        {pagina === 'frontend' && (
          <Box flex="1" overflowY="auto">
            <FilaExecucao key={perfilFila} perfil={PERFIS[perfilFila]} />
          </Box>
        )}
        {pagina === 'tarefas' && (
          <Box flex="1" overflowY="auto">
            <PainelTarefas key={perfilPainel} perfil={PERFIS_PAINEL[perfilPainel]} terminou={terminou} />
          </Box>
        )}
        <Box flex="1" overflowY="auto" display={pagina === 'projeto' ? 'block' : 'none'}>
          <ProjectHeader
            project={project}
            nomeComercial={nomeComercialProvisorio}
            ciclos={ciclos}
            candidatos={analistasCandidatos}
            acoesPendentes={acoesPendentes}
            abaAtiva={aba}
            onAbaChange={setAba}
            cicloId={cicloId}
            onCicloChange={setCicloId}
          />
          <Flex direction="column" gap="4" p={{ base: '4', md: '6' }}>
            {aba === 'prontuario' && <VisaoGeral analysis={fonte.analysis} onIrParaPoda={irParaPoda} />}
            {aba === 'prontuario' && <Dimensoes
                dimensoes={dimensoes}
                detalhes={fonte.detalhes}
                execucoes={fonte.execucoes}
                acoes={fonte.acoes}
                onVerAcoes={() => setAba('acoes')}
              />}
            {/* Poda: recolhível, começa fechada, abaixo das Dimensões (Thiago, 23/11/2026) */}
            {aba === 'prontuario' && <Poda key={visao} dados={fonte.poda} aberta={podaAberta} onAlternar={() => setPodaAberta((v) => !v)} />}
            {/* Sugestões de bonificação: logo abaixo da Poda (Thiago, 09/12/2026). Só aparece a partir de um nível de
                qualidade do projeto — regra em aberto (dev + PO); no protótipo aparece sempre. */}
            {aba === 'prontuario' && <Bonificacao dados={bonificacaoExemplo} aberta={bonificacaoAberta} onAlternar={() => setBonificacaoAberta((v) => !v)} />}
            {aba === 'acoes' && <FilaDeAcoes ciclos={filaPorCiclo} cicloId={cicloId} onCicloChange={setCicloId} usuarioId={user.id} decisoesCompartilhadas={decisoes} />}
            {aba === 'briefing' && <Briefing />}
            {aba === 'conteudo' && <Conteudo conteudo={conteudo} onIrParaFila={() => setAba('acoes')} />}
            {/* Detalhes técnicos: link discreto no fim do Prontuário, começa fechado (igual ao homolog) */}
            {aba === 'prontuario' && <DetalhesTecnicos rastreamentos={rastreamentos} />}
            {aba !== 'acoes' && aba !== 'prontuario' && aba !== 'conteudo' && aba !== 'briefing' && <Flex h="160px" align="center" justify="center" borderWidth="1px" borderStyle="dashed" borderColor="border.emphasized" borderRadius="l3">
              <Text textStyle="body" color="fg.muted">
                {`Conteúdo da aba ${rotulo} (fora deste protótipo)`}
              </Text>
            </Flex>}
          </Flex>
        </Box>
      </Flex>

      {pagina === 'frontend' && (
        <ComparadorVariantes
          grupos={[
            {
              titulo: 'Logado como:',
              valor: perfilFila,
              onChange: setPerfilFila,
              opcoes: [
                { valor: 'dev', rotulo: 'Dev', descricao: 'Lucas Martins (dev) com poucas tarefas: pega tarefas para ele' },
                { valor: 'devMuitas', rotulo: 'Dev com muitas', descricao: 'Lucas Martins (dev) com 16 tarefas: "Atribuídas a mim" já pagina' },
                { valor: 'gestor', rotulo: 'Gestor', descricao: 'Helena Costa (gestora): atribui tarefas aos devs' },
              ],
            },
          ]}
        />
      )}
      {pagina === 'tarefas' && (
        <ComparadorVariantes
          grupos={[
            { titulo: 'O que terminou:', valor: terminou, onChange: setTerminou, opcoes: OPCOES_TERMINOU },
            {
              titulo: 'Logado como:',
              valor: perfilPainel,
              onChange: setPerfilPainel,
              opcoes: [
                { valor: 'analista', rotulo: 'Analista', descricao: 'Ana Ribeiro (analista): decide ações, revisa textos e valida entregas' },
                { valor: 'dev', rotulo: 'Dev', descricao: 'Lucas Martins (dev): executa as tarefas' },
                { valor: 'gestor', rotulo: 'Gestor', descricao: 'Helena Costa (gestora): vê todo mundo, por BU ou por pessoa' },
              ],
            },
          ]}
        />
      )}
      {pagina === 'projeto' && aba === 'prontuario' && (
        <ComparadorVariantes
          grupos={[
            {
              titulo: 'Visão:',
              valor: visao,
              onChange: setVisao,
              opcoes: VISOES.map(({ valor, rotulo, descricao }) => ({ valor, rotulo, descricao })),
            },
          ]}
        />
      )}
    </Flex>
  )
}
