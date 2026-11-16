import { Box, Text } from '@chakra-ui/react'
import { toneTokens } from '../Tag.jsx'

// Saúde técnica no cabeçalho — EXPLORAÇÃO (16/11/2026): variantes B, C e D para o Thiago comparar.
// Dado: `health_score` (0–100) e `health_score_partial` da análise escolhida no seletor (mesmo campo
// que o homolog mostra no Prontuário e no Histórico). Cores: mesma régua do homolog
// (≥80 ótimo, ≥60 bom, ≥40 regular, abaixo ruim). Parcial → número sem cor de status, com "parcial".

function toneDaSaude(score) {
  return score >= 80 ? 'great' : score >= 60 ? 'good' : score >= 40 ? 'regular' : 'bad'
}

export function saudeDoCiclo(ciclo) {
  const score = ciclo?.health_score
  const parcial = !!ciclo?.health_score_partial
  const temNota = score != null
  return {
    valor: temNota ? String(score) : '—',
    parcial,
    cor: temNota && !parcial ? toneTokens(toneDaSaude(score)).fg : 'fg.heading',
  }
}

// B — bloco de número, mesmo desenho do Prontuário do homolog (rótulo caption + número `metric`)
export function SaudeBloco({ saude }) {
  return (
    <Box pr="2">
      <Text textStyle="caption" color="fg.muted">
        Saúde técnica
      </Text>
      <Box display="flex" alignItems="baseline" gap="1.5">
        <Text textStyle="metric" color={saude.cor}>
          {saude.valor}
        </Text>
        {saude.parcial && (
          <Text textStyle="caption" color="fg.muted">
            parcial
          </Text>
        )}
      </Box>
    </Box>
  )
}

// C — dentro do botão do seletor de análise
export function SaudeNoSeletor({ saude }) {
  return (
    <Text as="span" textStyle="body" color="intent.neutral.fg">
      · Saúde{' '}
      <Text as="span" fontWeight="600" color={saude.cor}>
        {saude.valor}
      </Text>
      {saude.parcial && ' (parcial)'}
    </Text>
  )
}

// D — no subtítulo, discreto
export function SaudeNoSubtitulo({ saude }) {
  return (
    <Text textStyle="bodySm" color="fg.muted">
      Saúde técnica{' '}
      <Text as="span" fontWeight="600" color={saude.cor}>
        {saude.valor}
      </Text>
      {saude.parcial && ' (parcial)'}
    </Text>
  )
}
