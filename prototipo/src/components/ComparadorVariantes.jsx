import { Box, Flex, Text } from '@chakra-ui/react'

// FERRAMENTA DO PROTÓTIPO (não faz parte do app): alterna variantes de design para comparação.
export function ComparadorVariantes({ titulo, opcoes, valor, onChange }) {
  return (
    <Flex
      position="fixed"
      bottom="4"
      right="4"
      zIndex="toast"
      align="center"
      gap="2"
      p="2"
      pl="3"
      bg="bg.inverted"
      color="fg.inverted"
      borderRadius="l3"
      boxShadow="overlay"
    >
      <Text textStyle="caption" fontWeight="600">
        {titulo}
      </Text>
      {opcoes.map((o) => (
        <Box
          key={o.valor}
          as="button"
          type="button"
          onClick={() => onChange(o.valor)}
          title={o.descricao}
          px="2.5"
          h="28px"
          borderRadius="l2"
          textStyle="caption"
          fontWeight="700"
          bg={valor === o.valor ? 'accent.500' : 'transparent'}
          color="white"
          _hover={{ bg: valor === o.valor ? 'accent.500' : 'whiteAlpha.200' }}
        >
          {o.rotulo}
        </Box>
      ))}
    </Flex>
  )
}
