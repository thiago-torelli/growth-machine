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
  { id: 'tarefas', icon: 'list-checks', label: 'Painel de Tarefas' }, // NOVO, não existe no homolog (Thiago, 16/12/2026)
  { id: 'frontend', icon: 'tasks', label: 'Fila de Execução' }, // igual ao homolog (Thiago, 08/12/2026; antes "Fila Front-end")
  { group: 'ADMINISTRAÇÃO' },
  { id: 'usuarios', icon: 'users', label: 'Gestão de Usuários' },
  { id: 'parametros', icon: 'settings', label: 'Parametrização' },
  { id: 'agentes', icon: 'certificate-check', label: 'Central de Agentes' },
  { id: 'provedores', icon: 'brain-circuit', label: 'Provedores de IA' },
  { id: 'fluxos', icon: 'workflow', label: 'Fluxos de IA' },
]

// Responsivo igual ao homolog (EE + AE): de 1024px (lg) para cima o menu fica fixo e pode ser RECOLHIDO
// para 60px (só ícones; a escolha fica salva em gm.navColapsada); abaixo de 1024px some e abre como gaveta.
export const LARGURA_MENU = '236px'
export const LARGURA_MENU_RECOLHIDO = '60px'

// Animação suave (Thiago, 23/11/2026 — no homolog os ícones "pulam" ao expandir):
// nada muda de lugar entre recolhido e aberto. Os ícones ficam sempre na mesma posição (alinhados à
// esquerda, já no centro da faixa de 60px), os textos nunca saem da tela — só ficam transparentes e
// sem quebra de linha — e o título de grupo e a linha divisória ocupam a mesma altura.
const textoSome = (c) => ({ opacity: c ? 0 : 1, transitionProperty: 'opacity', transitionDuration: 'moderate', whiteSpace: 'nowrap', overflow: 'hidden', 'aria-hidden': c || undefined })

// Botão de recolher/expandir (Thiago, 09/12/2026 — saiu do topo): aberto, à direita do logo;
// recolhido, embaixo do GM. 28px, igual ao logo, para ficar centrado na faixa de 60px.
function BotaoRecolher({ colapsada, onToggle, ...props }) {
  const rotulo = colapsada ? 'Expandir menu' : 'Recolher menu'
  return (
    <Flex
      as="button"
      type="button"
      onClick={onToggle}
      aria-label={rotulo}
      title={rotulo}
      w="28px"
      h="28px"
      flexShrink={0}
      align="center"
      justify="center"
      borderRadius="l2"
      color="fg.onSidebarMuted"
      transitionProperty="background-color, color"
      transitionDuration="fast"
      _hover={{ bg: 'bg.sidebarHover', color: 'fg.onSidebarStrong' }}
      {...props}
    >
      <Icon name={colapsada ? 'panel-left-open' : 'panel-left-close'} size={17} />
    </Flex>
  )
}

// onToggle ausente (gaveta abaixo de 1024px): sem botão de recolher.
export function Sidebar({ activeId = null, colapsada = false, onNavigate, onToggle }) {
  const c = colapsada
  return (
    <Flex as="aside" direction="column" w={c ? LARGURA_MENU_RECOLHIDO : LARGURA_MENU} h="100%" flexShrink={0} bg="bg.sidebar" color="fg.onSidebar" transitionProperty="width" transitionDuration="moderate" overflow="hidden">
      {/* px 16px: o logo (28px) fica centrado na faixa de 60px e não se move ao abrir */}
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
        <Box flex="1" minW={0} {...textoSome(c)}>
          <Text textStyle="cardTitle" color="fg.onSidebarStrong" lineHeight="1.2" truncate>
            Growth Machine
          </Text>
          <Text textStyle="micro" color="fg.onSidebarMuted" lineHeight="1.3">
            Método MPI
          </Text>
        </Box>
        {onToggle && !c && <BotaoRecolher colapsada={false} onToggle={onToggle} ml="auto" />}
      </Flex>
      {onToggle && c && (
        <Flex px="4" pb="1" flexShrink={0}>
          <BotaoRecolher colapsada onToggle={onToggle} />
        </Flex>
      )}

      {/* px 12px (homolog: 8px) + item 10px: ícone de 17px centrado na faixa de 60px */}
      <Box as="nav" aria-label="Navegação principal" flex="1" overflowY="auto" overflowX="hidden" px="3" pb="4">
        {NAV.map((item, i) => {
          if (item.group) {
            // Mesma altura nos dois estados: aberto mostra o título; recolhido, uma linha no mesmo lugar
            return (
              <Box key={`g${i}`} position="relative" pt="5" pb="1.5">
                <Text textStyle="micro" fontFamily="heading" fontWeight="600" color="fg.onSidebarMuted" px="2.5" {...textoSome(c)}>
                  {item.group}
                </Text>
                <Box position="absolute" left="2" w="20px" top="calc(50% + 7px)" h="1px" bg="border.onSidebar" opacity={c ? 1 : 0} transitionProperty="opacity" transitionDuration="moderate" />
              </Box>
            )
          }
          const active = item.id === activeId
          return (
            <Flex
              key={item.id}
              as="a"
              href="#"
              onClick={(e) => {
                e.preventDefault()
                onNavigate?.(item.id)
              }}
              aria-current={active ? 'page' : undefined}
              title={c ? item.label : undefined}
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
              <Box as="span" flex="1" minW={0} {...textoSome(c)}>
                {item.label}
              </Box>
            </Flex>
          )
        })}
      </Box>
    </Flex>
  )
}
