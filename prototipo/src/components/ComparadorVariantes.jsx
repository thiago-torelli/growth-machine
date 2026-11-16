import { Box, Flex, Text } from '@chakra-ui/react'

// FERRAMENTA DO PROTÓTIPO (não faz parte do app): alterna variantes de design para comparação.
// Aceita um grupo (titulo/opcoes/valor/onChange) ou vários em `grupos` — cada grupo vira uma linha.
export function ComparadorVariantes({ grupos, ...umGrupo }) {
  const lista = grupos ?? [umGrupo]
  return (
    <Flex
      direction="column"
      gap="1.5"
      position="fixed"
      bottom="4"
      right="4"
      zIndex="toast"
      p="2"
      pl="3"
      bg="bg.inverted"
      color="fg.inverted"
      borderRadius="l3"
      boxShadow="overlay"
    >
      {lista.map((g) => (
        <Flex key={g.titulo} align="center" justify="space-between" gap="2">
          <Text textStyle="caption" fontWeight="600">
            {g.titulo}
          </Text>
          <Flex gap="1">
            {g.opcoes.map((o) => (
              <Box
                key={o.valor}
                as="button"
                type="button"
                onClick={() => g.onChange(o.valor)}
                title={o.descricao}
                px="2.5"
                h="28px"
                borderRadius="l2"
                textStyle="caption"
                fontWeight="700"
                bg={g.valor === o.valor ? 'accent.500' : 'transparent'}
                color="white"
                _hover={{ bg: g.valor === o.valor ? 'accent.500' : 'whiteAlpha.200' }}
              >
                {o.rotulo}
              </Box>
            ))}
          </Flex>
        </Flex>
      ))}
    </Flex>
  )
}
