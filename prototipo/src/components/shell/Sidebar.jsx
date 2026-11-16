import { Box, Flex, Text } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'

// Menu lateral — mesmos estilos do homolog (componente do shell do app).
// Figma: "Shell / Menu lateral" (12:35)
// https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=12-35
const NAV = [
  { group: 'OPERAÇÃO' },
  { id: 'carteira', icon: 'list', label: 'Painel de Carteira' },
  { id: 'gerencial', icon: 'dashboard', label: 'Painel Gerencial' },
  { id: 'sentinela', icon: 'warning', label: 'Sentinela' },
  { id: 'frontend', icon: 'tasks', label: 'Fila Front-end' },
  { group: 'ADMINISTRAÇÃO' },
  { id: 'usuarios', icon: 'users', label: 'Gestão de Usuários' },
  { id: 'parametros', icon: 'settings', label: 'Parametrização' },
  { id: 'agentes', icon: 'certificate-check', label: 'Central de Agentes' },
  { id: 'provedores', icon: 'brain-circuit', label: 'Provedores de IA' },
  { id: 'fluxos', icon: 'workflow', label: 'Fluxos de IA' },
]

export function Sidebar({ activeId = null }) {
  return (
    <Flex as="aside" direction="column" w="236px" h="100%" flexShrink={0} bg="bg.sidebar" color="fg.onSidebar" overflow="hidden">
      <Flex h="56px" align="center" gap="2.5" px="4" flexShrink={0}>
        <Flex
          w="28px"
          h="28px"
          flexShrink={0}
          borderRadius="l2"
          bg="accent.500"
          color="white"
          align="center"
          justify="center"
          textStyle="bodySm"
          fontFamily="heading"
          fontWeight="700"
        >
          GM
        </Flex>
        <Box minW={0}>
          <Text textStyle="cardTitle" color="fg.onSidebarStrong" lineHeight="1.2" truncate>
            Growth Machine
          </Text>
          <Text textStyle="micro" color="fg.onSidebarMuted" lineHeight="1.3">
            Método MPI
          </Text>
        </Box>
      </Flex>

      <Box as="nav" aria-label="Navegação principal" flex="1" overflowY="auto" px="2" pb="4">
        {NAV.map((item, i) => {
          if (item.group) {
            return (
              <Text key={`g${i}`} textStyle="micro" fontFamily="heading" fontWeight="600" color="fg.onSidebarMuted" px="2.5" pt="5" pb="1.5">
                {item.group}
              </Text>
            )
          }
          const active = item.id === activeId
          return (
            <Flex
              key={item.id}
              as="a"
              href="#"
              align="center"
              gap="2.5"
              h="36px"
              px="2.5"
              mt="1px"
              borderRadius="l2"
              bg={active ? 'bg.sidebarActive' : 'transparent'}
              color={active ? 'fg.onSidebarStrong' : 'fg.onSidebar'}
              textStyle="bodySm"
              fontFamily="heading"
              fontWeight={active ? '600' : '400'}
              textDecoration="none"
              transitionProperty="background-color, color"
              transitionDuration="fast"
              _hover={{ bg: 'bg.sidebarHover', color: 'fg.onSidebarStrong' }}
            >
              <Icon name={item.icon} size={17} />
              <Box as="span" flex="1" minW={0} truncate>
                {item.label}
              </Box>
            </Flex>
          )
        })}
      </Box>
    </Flex>
  )
}
