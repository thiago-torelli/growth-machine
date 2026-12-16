import { Box, Flex, Portal, Text, Tooltip, chakra } from '@chakra-ui/react'
import { STATUS } from './painel.js'

// Gráficos do Painel de Tarefas, feitos só com caixas, SVG e tokens do tema (sem biblioteca de gráfico).
// O gráfico "O que terminou" fica em Terminou.jsx.
// O gráfico de colunas por semana saiu em 16/12/2026 (o Thiago não gostou das datas).

export const nomeDaSerie = (k) => STATUS[k].plural ?? STATUS[k].rotulo

export function Dica({ titulo, partes, children }) {
  return (
    <Tooltip.Root openDelay={80} closeDelay={40} positioning={{ placement: 'top' }}>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Content textStyle="caption">
            <Flex direction="column" minW="120px">
              <Text fontWeight="600">{titulo}</Text>
              {partes.map(([rotulo, n]) => (
                <Flex key={rotulo} justify="space-between" gap="4">
                  <span>{rotulo}</span>
                  <Text as="span" fontWeight="600" fontVariantNumeric="tabular-nums">
                    {n}
                  </Text>
                </Flex>
              ))}
            </Flex>
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  )
}

export function Legenda({ series }) {
  return (
    <Flex gap="3" flexWrap="wrap">
      {series.map((k) => (
        <Flex key={k} align="center" gap="1.5">
          <Box w="8px" h="8px" borderRadius="2px" bg={STATUS[k].cor} />
          <Text textStyle="caption" color="fg.muted">
            {nomeDaSerie(k)}
          </Text>
        </Flex>
      ))}
    </Flex>
  )
}

// PIZZA — uma fatia por tipo de tarefa (a fazer + em progresso), com a legenda ao lado.
// `fatias`: [{ id, rotulo, cor, aFazer, emProgresso }]. Clicar na fatia ou na legenda filtra a tabela.
const Fatia = chakra('path')
const R = 50
const ponto = (volta) => [R + R * Math.sin(volta * 2 * Math.PI), R - R * Math.cos(volta * 2 * Math.PI)].map((x) => x.toFixed(3)).join(' ')
function desenho(de, ate) {
  // fatia única: o círculo inteiro, em dois arcos
  if (ate - de >= 0.9999) return `M ${R} 0 A ${R} ${R} 0 1 1 ${R} ${2 * R} A ${R} ${R} 0 1 1 ${R} 0 Z`
  return `M ${R} ${R} L ${ponto(de)} A ${R} ${R} 0 ${ate - de > 0.5 ? 1 : 0} 1 ${ponto(ate)} Z`
}

export function Pizza({ fatias, ativa, onEscolher, vazio }) {
  const soma = (f) => f.aFazer + f.emProgresso
  const total = fatias.reduce((s, f) => s + soma(f), 0)
  if (!total)
    return (
      <Flex flex="1" minH="168px" align="center" justify="center">
        <Text textStyle="bodySm" color="fg.muted">
          {vazio}
        </Text>
      </Flex>
    )
  let volta = 0
  const comFatia = fatias
    .filter((f) => soma(f) > 0)
    .map((f) => {
      const de = volta
      volta += soma(f) / total
      return { ...f, d: desenho(de, volta) }
    })
  const apagada = (f) => ativa && ativa !== f.id
  return (
    <Flex flex="1" align="center" justify="center" gap="6" flexWrap="wrap" py="1">
      <chakra.svg viewBox="-1 -1 102 102" w="168px" h="168px" flexShrink={0} role="img" aria-label={comFatia.map((f) => `${f.rotulo}: ${soma(f)}`).join(', ')}>
        {comFatia.map((f) => (
          <Dica
            key={f.id}
            titulo={f.rotulo}
            partes={[
              ['A fazer', f.aFazer],
              ['Em progresso', f.emProgresso],
              ['Do total', `${Math.round((soma(f) / total) * 100)}%`],
            ]}
          >
            <Fatia d={f.d} fill={f.cor} stroke="bg.panel" strokeWidth={comFatia.length > 1 ? '1.2' : '0'} strokeLinejoin="round" cursor="pointer" opacity={apagada(f) ? 0.3 : 1} transitionProperty="opacity" transitionDuration="fast" _hover={{ opacity: apagada(f) ? 0.5 : 0.85 }} onClick={() => onEscolher(f.id)} />
          </Dica>
        ))}
      </chakra.svg>
      <Flex direction="column" gap="1" flex="1" minW="176px" maxW="280px">
        {fatias.map((f) => (
          <Flex key={f.id} as="button" type="button" disabled={!soma(f)} onClick={() => onEscolher(f.id)} aria-pressed={ativa === f.id} align="flex-start" gap="2" px="2" py="1.5" borderRadius="l2" textAlign="left" bg={ativa === f.id ? 'accent.subtle' : undefined} opacity={soma(f) ? 1 : 0.6} cursor={soma(f) ? 'pointer' : 'default'} _hover={soma(f) && ativa !== f.id ? { bg: 'bg.subtle' } : undefined}>
            <Box w="10px" h="10px" mt="5px" borderRadius="2px" bg={f.cor} flexShrink={0} />
            <Box flex="1" minW={0}>
              <Text textStyle="bodySm" color="fg">
                {f.rotulo}
              </Text>
              <Text textStyle="caption" color="fg.muted">
                {soma(f) ? [f.aFazer && `${f.aFazer} a fazer`, f.emProgresso && `${f.emProgresso} em progresso`].filter(Boolean).join(' · ') : 'Nada em aberto'}
              </Text>
            </Box>
            <Text textStyle="itemName" color="fg.heading" fontVariantNumeric="tabular-nums">
              {soma(f)}
            </Text>
          </Flex>
        ))}
      </Flex>
    </Flex>
  )
}

// Barras deitadas. `dados`: [{ id, rotulo, inicio?, valores }]. Com `onEscolher`, a linha vira botão.
export function Barras({ dados, series, onEscolher, larguraRotulo = '132px', vazio }) {
  const total = (d) => series.reduce((s, k) => s + (d.valores[k] ?? 0), 0)
  const max = Math.max(0, ...dados.map(total))
  if (!max)
    return (
      <Text textStyle="bodySm" color="fg.muted" py="4">
        {vazio}
      </Text>
    )
  return (
    <Flex direction="column" gap="1" mx="-2">
      {dados.map((d) => {
        const n = total(d)
        const visiveis = series.filter((k) => d.valores[k] > 0)
        return (
          <Dica key={d.id} titulo={d.rotulo} partes={series.map((k) => [nomeDaSerie(k), d.valores[k] ?? 0])}>
            <Flex
              align="center"
              gap="3"
              px="2"
              w="100%"
              minH="36px"
              borderRadius="l2"
              textAlign="left"
              _hover={{ bg: 'bg.subtle' }}
              {...(onEscolher ? { as: 'button', type: 'button', onClick: () => onEscolher(d.id), cursor: 'pointer', 'aria-label': `Ver só ${d.rotulo}` } : { tabIndex: 0 })}
            >
              <Flex w={larguraRotulo} flexShrink={0} align="center" gap="2" minW={0}>
                {d.inicio}
                <Text textStyle="bodySm" color="fg" truncate>
                  {d.rotulo}
                </Text>
              </Flex>
              <Flex flex="1" minW={0} align="center" gap="2">
                <Flex gap="2px" h="16px" w={`calc((100% - 32px) * ${n / max})`}>
                  {visiveis.map((k, i) => (
                    <Box key={k} flexGrow={d.valores[k]} flexBasis="0" minW="2px" bg={STATUS[k].cor} borderRightRadius={i === visiveis.length - 1 ? '4px' : undefined} />
                  ))}
                </Flex>
                <Text textStyle="caption" fontWeight="600" color="fg" fontVariantNumeric="tabular-nums">
                  {n}
                </Text>
              </Flex>
            </Flex>
          </Dica>
        )
      })}
    </Flex>
  )
}
