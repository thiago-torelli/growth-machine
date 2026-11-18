import { Box, Flex, Text, chakra } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'

// Barra do topo — mesmos estilos do homolog.
// Figma: "Shell / Barra do topo" (12:56)
// https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=12-56
function initials(name) {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('')
}

const squareButton = {
  as: 'button',
  type: 'button',
  w: '32px',
  h: '32px',
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 'l2',
  color: 'fg.muted',
  _hover: { bg: 'bg.subtle', color: 'fg.heading' },
}

export function Topbar({ user, notificacoes = 0, navColapsada = false, onToggleNav, onOpenNav }) {
  return (
    <Flex as="header" h="56px" flexShrink={0} bg="bg.topbar" align="center" gap="2" px={{ base: '3', md: '4' }} borderBottomWidth="1px" borderColor="border">
      {/* Igual ao homolog: de 1024px para cima recolhe/expande o menu; abaixo, abre o menu em gaveta */}
      <Box {...squareButton} display={{ base: 'none', lg: 'flex' }} onClick={onToggleNav} aria-label={navColapsada ? 'Expandir menu' : 'Recolher menu'} title={navColapsada ? 'Expandir menu' : 'Recolher menu'}>
        <Icon name="menu" size={17} />
      </Box>
      <Box {...squareButton} display={{ base: 'flex', lg: 'none' }} onClick={onOpenNav} aria-label="Abrir menu">
        <Icon name="menu" size={17} />
      </Box>

      <Flex
        as="form"
        role="search"
        onSubmit={(e) => e.preventDefault()}
        align="center"
        gap="2"
        h="34px"
        flex="1"
        maxW="420px"
        minW="0"
        px="3"
        borderRadius="l2"
        bg="bg.subtle"
        borderWidth="1px"
        borderColor="transparent"
        color="fg.muted"
        transitionProperty="background-color, border-color"
        transitionDuration="fast"
        _focusWithin={{ bg: 'bg.panel', borderColor: 'border.focus' }}
      >
        <Icon name="search" size={15} />
        <chakra.input
          type="search"
          placeholder="Buscar projeto, cliente ou domínio…"
          aria-label="Buscar projeto, cliente ou domínio"
          flex="1"
          minW={0}
          bg="transparent"
          border="none"
          outline="none"
          color="fg"
          textStyle="bodySm"
          _placeholder={{ color: 'fg.placeholder' }}
        />
      </Flex>

      <Box ml="auto" />

      {/* Notificações: mesmo visual do botão ghost sm do homolog */}
      <Box position="relative" flexShrink={0}>
        <Flex
          as="button"
          type="button"
          title="Notificações"
          aria-label={notificacoes > 0 ? `Notificações: ${notificacoes} em aberto` : 'Notificações'}
          position="relative"
          h="34px"
          minW="34px"
          align="center"
          justify="center"
          borderRadius="l2"
          color="fg.muted"
          _hover={{ bg: 'bg.subtle', color: 'fg.heading' }}
        >
          <Icon name="bell" size={15} />
          {notificacoes > 0 && (
            <Flex
              position="absolute"
              top="-4px"
              right="-4px"
              minW="17px"
              h="17px"
              px="1"
              borderRadius="l2"
              bg="intent.danger.solid"
              borderWidth="2px"
              borderColor="bg.topbar"
              align="center"
              justify="center"
              textStyle="micro"
              fontWeight="700"
              fontFamily="heading"
              color="white"
              lineHeight="1"
            >
              {notificacoes > 99 ? '99+' : notificacoes}
            </Flex>
          )}
        </Flex>
      </Box>

      <Flex as="button" type="button" aria-label="Abrir menu do usuário" align="center" gap="2" h="40px" pl="1" pr="2" ml="1" borderRadius="full" flexShrink={0} _hover={{ bg: 'bg.subtle' }}>
        <Flex w="30px" h="30px" borderRadius="full" bg="navy.700" align="center" justify="center" fontFamily="heading" fontWeight="600" color="white" textStyle="caption" flexShrink={0}>
          {initials(user.name)}
        </Flex>
        <Box lineHeight="1.25" textAlign="left" display={{ base: 'none', sm: 'block' }}>
          <Text textStyle="bodySm" fontFamily="heading" fontWeight="600" color="fg.heading">
            {user.name}
          </Text>
          <Text textStyle="micro" color="fg.muted">
            {user.roleLabel}
          </Text>
        </Box>
        <Icon name="chevron-down" size={12} color="fg.subtle" />
      </Flex>
    </Flex>
  )
}
