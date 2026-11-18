import { useEffect, useRef, useState } from 'react'
import { Box, Drawer, Flex, Portal, Text } from '@chakra-ui/react'
import { ComparadorVariantes } from './components/ComparadorVariantes.jsx'
import { Sidebar } from './components/shell/Sidebar.jsx'
import { Topbar } from './components/shell/Topbar.jsx'
import { ProjectHeader, PROJECT_TABS } from './components/project/ProjectHeader.jsx'
import { VisaoGeral } from './components/prontuario/VisaoGeral.jsx'
import { Dimensoes, PaginaDimensao, montarDimensoes } from './components/prontuario/Dimensoes.jsx'
import {
  acoesPendentes,
  acoesPorDimensao,
  analistasCandidatos,
  analysis,
  analysisExemplo,
  ciclos,
  detalhePorDimensao,
  dimensoesExemplo,
  FONTES_DIMENSOES,
  execucoesPorDimensao,
  nomeComercialProvisorio,
  ultimaExecucao,
  notificacoesTotal,
  project,
  user,
} from './data/mock.js'

// Página de projeto: cabeçalho + aba Prontuário (em construção).
// Figma: 18:573 — https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=18-573
export default function App() {
  // Decisão do Thiago: o projeto abre no Prontuário.
  const [aba, setAba] = useState('prontuario')
  // Saúde técnica no cabeçalho: DESLIGADA (Thiago, 16/11/2026) até o PO dizer se vale mostrar.
  // Para voltar a comparar, troque para 'B', 'C' ou 'D' e adicione um grupo no <ComparadorVariantes>.
  const saudeVariante = null

  // Exploração da Visão geral do Prontuário (16/11/2026)
  // Pedido do Thiago: começar com o EXEMPLO (fictício) para ver a tela cheia.
  // Nota na LISTA de dimensões — variantes em teste (Thiago, 18/11/2026: a nota parece um número solto)
  const notaVariante = 'barraLegenda' // decidido: barra + /100 (outras variantes seguem no Dimensoes.jsx)
  const [dados, setDados] = useState('exemplo') // 'reais' = nov/2026 do mock · 'exemplo' = FICTÍCIO preenchido

  // Como o BLOCO da dimensão abre — decidido (Thiago, 18/11/2026): 'grade' (faixa abaixo da fileira).
  // O painel lateral foi apagado; a 'pagina' saiu do comparador (o código segue em Dimensoes.jsx).
  const [aberturaBlocos, setAberturaBlocosEstado] = useState('grade')
  // Variante 'pagina': número da dimensão aberta (null = Prontuário normal)
  const [paginaDimensao, setPaginaDimensaoEstado] = useState(null)
  const rolagem = useRef(null)
  const setPaginaDimensao = (n) => {
    setPaginaDimensaoEstado(n)
    rolagem.current?.scrollTo({ top: 0 })
  }
  const setAberturaBlocos = (v) => {
    setAberturaBlocosEstado(v)
    setPaginaDimensaoEstado(null)
  }
  const trocarAba = (a) => {
    setAba(a)
    setPaginaDimensaoEstado(null)
  }

  // De onde vêm os dados das DIMENSÕES (Thiago, 18/11/2026: mostrar as 10 com dado real para os devs).
  // 'p30' = projeto 30 (o do cabeçalho; só D1 e D2 em nov). As outras são projetos coletados do homolog.
  const [fonteDim, setFonteDim] = useState(FONTES_DIMENSOES[0]?.valor ?? 'p30')
  const fonte = FONTES_DIMENSOES.find((f) => f.valor === fonteDim)?.fonte() ?? {
    dimensoesDoCiclo: dados === 'exemplo' ? dimensoesExemplo : analysis.dimensions,
    ultimaExecucao: dados === 'exemplo' ? {} : ultimaExecucao,
    refCiclo: analysis.reference_month,
    detalhes: detalhePorDimensao,
    execucoes: execucoesPorDimensao,
    acoes: acoesPorDimensao,
  }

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
        <Sidebar colapsada={navColapsada} />
      </Box>
      <Drawer.Root open={navGaveta} onOpenChange={(e) => setNavGaveta(e.open)} placement="start" size="xs">
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content bg="bg.sidebar">
              <Sidebar onNavigate={() => setNavGaveta(false)} />
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
      <Flex flex="1" direction="column" minW={0}>
        <Topbar user={user} notificacoes={notificacoesTotal} navColapsada={navColapsada} onToggleNav={() => setNavColapsada((v) => !v)} onOpenNav={() => setNavGaveta(true)} />
        <Box ref={rolagem} flex="1" overflowY="auto">
          <ProjectHeader
            project={project}
            nomeComercial={nomeComercialProvisorio}
            ciclos={ciclos}
            candidatos={analistasCandidatos}
            acoesPendentes={acoesPendentes}
            abaAtiva={aba}
            onAbaChange={trocarAba}
            saudeVariante={saudeVariante}
          />
          <Flex direction="column" gap="4" p={{ base: '4', md: '6' }}>
            {aba === 'prontuario' && paginaDimensao != null && (
              <PaginaDimensao
                dimensoes={dimensoes}
                n={paginaDimensao}
                detalhes={fonte.detalhes}
                execucoes={fonte.execucoes}
                acoes={fonte.acoes}
                onVerAcoes={() => trocarAba('acoes')}
                onIr={setPaginaDimensao}
                onVoltar={() => setPaginaDimensao(null)}
              />
            )}
            {aba === 'prontuario' && paginaDimensao == null && <VisaoGeral analysis={dados === 'exemplo' ? analysisExemplo : analysis} />}
            {aba === 'prontuario' && paginaDimensao == null && <Dimensoes
                dimensoes={dimensoes}
                detalhes={fonte.detalhes}
                execucoes={fonte.execucoes}
                acoes={fonte.acoes}
                onVerAcoes={() => trocarAba('acoes')}
                notaVariante={notaVariante}
                aberturaBlocos={aberturaBlocos}
                onAbrirPagina={setPaginaDimensao}
              />}
            {paginaDimensao == null && <Flex h="160px" align="center" justify="center" borderWidth="1px" borderStyle="dashed" borderColor="border.emphasized" borderRadius="l3">
              <Text textStyle="body" color="fg.muted">
                {aba === 'prontuario' ? 'Poda e detalhes técnicos (próximas etapas)' : `Conteúdo da aba ${rotulo} (fora deste protótipo)`}
              </Text>
            </Flex>}
          </Flex>
        </Box>
      </Flex>

      {aba === 'prontuario' && (
        <ComparadorVariantes
          grupos={[
            {
              titulo: 'Dimensões:',
              valor: fonteDim,
              onChange: setFonteDim,
              opcoes: [
                ...FONTES_DIMENSOES.map(({ valor, rotulo, descricao }) => ({ valor, rotulo, descricao })),
                { valor: 'p30', rotulo: 'Proj. 30', descricao: 'Projeto 30 (o do cabeçalho), nov/2026 — só D1 e D2' },
              ],
            },
            {
              titulo: 'Visão geral:',
              valor: dados,
              onChange: setDados,
              opcoes: [
                { valor: 'reais', rotulo: 'Reais', descricao: 'Análise real de nov/2026 (quase vazia)' },
                { valor: 'exemplo', rotulo: 'Exemplo', descricao: 'Valores FICTÍCIOS, só para avaliar a hierarquia' },
              ],
            },
          ]}
        />
      )}
    </Flex>
  )
}
