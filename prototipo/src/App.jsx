import { useEffect, useMemo, useState } from 'react'
import { Box, Drawer, Flex, Portal, Text } from '@chakra-ui/react'
import { ComparadorVariantes } from './components/ComparadorVariantes.jsx'
import { Sidebar } from './components/shell/Sidebar.jsx'
import { Topbar } from './components/shell/Topbar.jsx'
import { ProjectHeader, PROJECT_TABS } from './components/project/ProjectHeader.jsx'
import { VisaoGeral } from './components/prontuario/VisaoGeral.jsx'
import { Dimensoes, montarDimensoes } from './components/prontuario/Dimensoes.jsx'
import { ID_PODA, Poda } from './components/prontuario/Poda.jsx'
import { FilaDeAcoes, useDecisoes } from './components/acoes/FilaDeAcoes.jsx'
import { Conteudo } from './components/conteudo/Conteudo.jsx'
import { useConteudo } from './components/conteudo/useConteudo.js'
import { DetalhesTecnicos } from './components/prontuario/DetalhesTecnicos.jsx'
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
  // Decisão do Thiago: o projeto abre no Prontuário.
  const [aba, setAba] = useState('prontuario')
  // VISÃO (Thiago, 23/11/2026): a mesma empresa fictícia em situações diferentes — típico, tudo com
  // problema, tudo certo, estudo travado… (src/data/visoes.js). Vale para a Visão geral e as Dimensões.
  const [visao, setVisao] = useState(VISOES[0].valor)
  // Poda recolhível, começa fechada (igual ao homolog). O Peso morto abre e desce até ela.
  const [podaAberta, setPodaAberta] = useState(false)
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
        <Box flex="1" overflowY="auto">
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
            {aba === 'acoes' && <FilaDeAcoes ciclos={filaPorCiclo} cicloId={cicloId} onCicloChange={setCicloId} usuarioId={user.id} decisoesCompartilhadas={decisoes} />}
            {aba === 'conteudo' && <Conteudo conteudo={conteudo} onIrParaFila={() => setAba('acoes')} />}
            {/* Detalhes técnicos: link discreto no fim do Prontuário, começa fechado (igual ao homolog) */}
            {aba === 'prontuario' && <DetalhesTecnicos rastreamentos={rastreamentos} />}
            {aba !== 'acoes' && aba !== 'prontuario' && aba !== 'conteudo' && <Flex h="160px" align="center" justify="center" borderWidth="1px" borderStyle="dashed" borderColor="border.emphasized" borderRadius="l3">
              <Text textStyle="body" color="fg.muted">
                {`Conteúdo da aba ${rotulo} (fora deste protótipo)`}
              </Text>
            </Flex>}
          </Flex>
        </Box>
      </Flex>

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
