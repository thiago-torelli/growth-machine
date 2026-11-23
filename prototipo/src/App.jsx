import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Drawer, Flex, Portal, Text } from '@chakra-ui/react'
import { ComparadorVariantes } from './components/ComparadorVariantes.jsx'
import { Sidebar } from './components/shell/Sidebar.jsx'
import { Topbar } from './components/shell/Topbar.jsx'
import { ProjectHeader, PROJECT_TABS } from './components/project/ProjectHeader.jsx'
import { VisaoGeral } from './components/prontuario/VisaoGeral.jsx'
import { Dimensoes, PaginaDimensao, montarDimensoes } from './components/prontuario/Dimensoes.jsx'
import { ID_PODA, Poda } from './components/prontuario/Poda.jsx'
import { FilaDeAcoes } from './components/acoes/FilaDeAcoes.jsx'
import {
  acoesDados,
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
  // Decisão do Thiago: o projeto abre no Prontuário.
  const [aba, setAba] = useState('prontuario')
  // Saúde técnica no cabeçalho: DESLIGADA (Thiago, 16/11/2026) até o PO dizer se vale mostrar.
  // Para voltar a comparar, troque para 'B', 'C' ou 'D' e adicione um grupo no <ComparadorVariantes>.
  const saudeVariante = null

  // Exploração da Visão geral do Prontuário (16/11/2026)
  // Pedido do Thiago: começar com o EXEMPLO (fictício) para ver a tela cheia.
  // Nota na LISTA de dimensões — variantes em teste (Thiago, 18/11/2026: a nota parece um número solto)
  const notaVariante = 'barraLegenda' // decidido: barra + /100 (outras variantes seguem no Dimensoes.jsx)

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

  // VISÃO (Thiago, 23/11/2026): a mesma empresa fictícia em situações diferentes — típico, tudo com
  // problema, tudo certo, estudo travado… (src/data/visoes.js). Vale para a Visão geral e as Dimensões.
  const [visao, setVisao] = useState(VISOES[0].valor)
  // Fila de Ações — duas variações em teste (Thiago, 23/11/2026): 'lista' (abre na linha) · 'leitura' (painel ao lado)
  const [variacaoAcoes, setVariacaoAcoes] = useState('leitura') // B escolhida (23/11/2026)
  const [cabecalhoAcoes, setCabecalhoAcoes] = useState('quadrado')
  // Poda recolhível, começa fechada (igual ao homolog). O Peso morto abre e desce até ela.
  const [podaAberta, setPodaAberta] = useState(false)
  const irParaPoda = () => {
    setPodaAberta(true)
    requestAnimationFrame(() => document.getElementById(ID_PODA)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const fonte = useMemo(() => (VISOES.find((v) => v.valor === visao) ?? VISOES[0]).montar(), [visao])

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
            {aba === 'prontuario' && paginaDimensao == null && <VisaoGeral analysis={fonte.analysis} onIrParaPoda={irParaPoda} />}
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
            {/* Poda: recolhível, começa fechada, abaixo das Dimensões (Thiago, 23/11/2026) */}
            {aba === 'prontuario' && paginaDimensao == null && <Poda key={visao} dados={fonte.poda} aberta={podaAberta} onAlternar={() => setPodaAberta((v) => !v)} />}
            {aba === 'acoes' && <FilaDeAcoes dados={acoesDados} variacao={variacaoAcoes} cabecalho={cabecalhoAcoes} />}
            {paginaDimensao == null && aba !== 'acoes' && <Flex h="160px" align="center" justify="center" borderWidth="1px" borderStyle="dashed" borderColor="border.emphasized" borderRadius="l3">
              <Text textStyle="body" color="fg.muted">
                {aba === 'prontuario' ? 'Detalhes técnicos: rastreamento do site (próxima etapa)' : `Conteúdo da aba ${rotulo} (fora deste protótipo)`}
              </Text>
            </Flex>}
          </Flex>
        </Box>
      </Flex>

      {aba === 'acoes' && (
        <ComparadorVariantes
          grupos={[
            {
              titulo: 'Variação:',
              valor: variacaoAcoes,
              onChange: setVariacaoAcoes,
              opcoes: [
                { valor: 'lista', rotulo: 'A · Lista', descricao: 'Cada ação abre na própria linha' },
                { valor: 'leitura', rotulo: 'B · Leitura', descricao: 'Lista à esquerda, leitura e decisão no painel ao lado' },
              ],
            },
            // Cabeçalho das dimensões na lista da B — 3 versões (Thiago, 23/11/2026)
            ...(variacaoAcoes === 'leitura'
              ? [
                  {
                    titulo: 'Cabeçalho:',
                    valor: cabecalhoAcoes,
                    onChange: setCabecalhoAcoes,
                    opcoes: [
                      { valor: 'quadrado', rotulo: '1 · Quadrado', descricao: 'Número num quadradinho; gravidades em pontos coloridos' },
                      { valor: 'sobretitulo', rotulo: '2 · Sobretítulo', descricao: '"DIMENSÃO 2" pequeno em cima do nome' },
                      { valor: 'barra', rotulo: '3 · Barra', descricao: 'Barrinha com a proporção das gravidades' },
                    ],
                  },
                ]
              : []),
          ]}
        />
      )}
      {aba === 'prontuario' && (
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
