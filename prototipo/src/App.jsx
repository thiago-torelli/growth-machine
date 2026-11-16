import { useState } from 'react'
import { Box, Flex, Text } from '@chakra-ui/react'
import { Sidebar } from './components/shell/Sidebar.jsx'
import { Topbar } from './components/shell/Topbar.jsx'
import { ProjectHeader, PROJECT_TABS } from './components/project/ProjectHeader.jsx'
import { acoesPendentes, analistasCandidatos, ciclos, nomeComercialProvisorio, notificacoesTotal, project, user } from './data/mock.js'

// Página de projeto (só o cabeçalho; o conteúdo das abas ainda não faz parte do protótipo).
// Figma: 18:573 — https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=18-573
export default function App() {
  // Decisão do Thiago: o projeto abre no Prontuário.
  const [aba, setAba] = useState('prontuario')
  // Saúde técnica no cabeçalho: DESLIGADA (Thiago, 16/11/2026) até o PO dizer se vale mostrar.
  // Para voltar a comparar, troque para 'B', 'C' ou 'D' e reative o <ComparadorVariantes> abaixo.
  const saudeVariante = null
  const rotulo = PROJECT_TABS.find((t) => t.to === aba)?.label

  return (
    <Flex h="100dvh" w="100%" overflow="hidden" bg="bg.canvas">
      <Sidebar />
      <Flex flex="1" direction="column" minW={0}>
        <Topbar user={user} notificacoes={notificacoesTotal} />
        <Box flex="1" overflowY="auto">
          <ProjectHeader project={project} nomeComercial={nomeComercialProvisorio} ciclos={ciclos} candidatos={analistasCandidatos} acoesPendentes={acoesPendentes} abaAtiva={aba} onAbaChange={setAba} saudeVariante={saudeVariante} />
          <Box p={{ base: '4', md: '6' }}>
            <Flex h="200px" align="center" justify="center" borderWidth="1px" borderStyle="dashed" borderColor="border.emphasized" borderRadius="l3">
              <Text textStyle="body" color="fg.muted">
                Conteúdo da aba {rotulo} (fora deste protótipo)
              </Text>
            </Flex>
          </Box>
        </Box>
      </Flex>
      {/* Comparador de variantes (ferramenta do protótipo) — desligado enquanto não há exploração aberta.
      <ComparadorVariantes
        titulo="Saúde técnica:"
        valor={saudeVariante}
        onChange={setSaudeVariante}
        opcoes={[
          { valor: 'B', rotulo: 'B', descricao: 'Bloco de número à direita' },
          { valor: 'C', rotulo: 'C', descricao: 'Dentro do seletor de análise' },
          { valor: 'D', rotulo: 'D', descricao: 'No subtítulo' },
        ]}
      /> */}
    </Flex>
  )
}
