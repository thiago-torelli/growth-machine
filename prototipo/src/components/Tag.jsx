import { Box, Flex } from '@chakra-ui/react'
import { Icon } from './Icon.jsx'

// Etiqueta — cópia do componente de etiqueta do homolog (tone → tokens status.* / intent.*).
// Figma: "Etiqueta" (12:24)
// https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=12-24
const TONES = {
  bad: 'status.bad',
  regular: 'status.regular',
  good: 'status.good',
  great: 'status.great',
  unrated: 'status.unrated',
  noStudy: 'status.noStudy',
  danger: 'intent.danger',
  severe: 'intent.severe',
  attention: 'intent.attention',
  warning: 'intent.warning',
  success: 'intent.success',
  info: 'intent.info',
  neutral: 'intent.neutral',
  diagnostic: 'intent.diagnostic',
  commercial: 'intent.commercial',
  special: 'intent.special',
}

export function toneTokens(tone) {
  const t = TONES[tone] ?? TONES.neutral
  return { solid: `${t}.solid`, surface: `${t}.surface`, border: `${t}.border`, fg: `${t}.fg` }
}

// `peso`: peso REAL do texto. O fontWeight 600 abaixo é anulado pelo textStyle (micro/caption = 400) —
// no homolog também (medido em 18/11/2026). Por isso o peso vai num span interno. Padrão 600 em TODAS as etiquetas (decisão do Thiago, 18/11/2026).
export function Tag({ tone = 'neutral', label, dot, icon, size = 'md', variant = 'subtle', peso = '600', ...rest }) {
  const c = toneTokens(tone)
  const sm = size === 'sm'
  const plain = variant === 'plain'
  // 'solid' = fundo cheio + texto branco (fg.inverted). Usada na Causa raiz (pedido do Thiago, 18/11/2026).
  const solid = variant === 'solid'
  return (
    <Flex
      as="span"
      display="inline-flex"
      align="center"
      gap="1.5"
      h={sm ? '20px' : '22px'}
      px={plain ? '0' : sm ? '1.5' : '2'}
      borderRadius="l1"
      bg={plain ? 'transparent' : solid ? c.solid : c.surface}
      color={plain ? 'fg' : solid ? 'fg.inverted' : c.fg}
      fontFamily="heading"
      fontWeight="600"
      textStyle={sm ? 'micro' : 'caption'}
      lineHeight="1"
      whiteSpace="nowrap"
      {...rest}
    >
      {(dot || plain) && (
        <Box as="span" w="6px" h="6px" borderRadius="full" bg={c.solid} flexShrink={0} aria-hidden="true" />
      )}
      {icon && <Icon name={icon} size={sm ? 11 : 12} />}
      {peso ? (
        <Box as="span" fontWeight={peso}>
          {label}
        </Box>
      ) : (
        label
      )}
    </Flex>
  )
}
