import { Box, Button, Flex, IconButton } from '@chakra-ui/react'
import { Icon } from './Icon.jsx'

// Paginação — CÓPIA do componente do homolog (CP + wP no bundle; usado na Poda e em outras listas).
// Botões "surface" do tema do homolog; página atual em "solid". Mostra no máximo `janela` números,
// com "…" e a primeira/última página. Some quando há só uma página.
// IconButton igual ao do homolog (fo): size sm, variant surface, cor fg.muted, ícone 15px.

function paginasVisiveis(atual, ultima, janela) {
  if (ultima <= janela + 2) return Array.from({ length: ultima }, (_, i) => i + 1)
  const meio = Math.floor(janela / 2)
  let ini = Math.max(1, atual - meio)
  const fim = Math.min(ultima, ini + janela - 1)
  ini = Math.max(1, fim - janela + 1)
  const l = []
  if (ini > 1) l.push(1)
  if (ini > 2) l.push('…')
  for (let i = ini; i <= fim; i++) l.push(i)
  if (fim < ultima - 1) l.push('…')
  if (fim < ultima) l.push(ultima)
  return l
}

export function Paginacao({ pagina, ultimaPagina, onChange, janela = 5, desabilitada = false }) {
  if (!ultimaPagina || ultimaPagina < 2) return null
  const ir = (p) => {
    const alvo = Math.min(Math.max(1, p), ultimaPagina)
    if (alvo !== pagina) onChange(alvo)
  }
  return (
    <Flex as="nav" aria-label="Paginação" gap="1.5" align="center">
      <IconButton aria-label="Página anterior" size="sm" variant="surface" color="fg.muted" disabled={desabilitada || pagina <= 1} onClick={() => ir(pagina - 1)}>
        <Icon name="chevron-left" size={15} />
      </IconButton>
      {paginasVisiveis(pagina, ultimaPagina, janela).map((p, i) =>
        p === '…' ? (
          <Box key={`gap-${i}`} px="1" color="fg.subtle" textStyle="numeric" aria-hidden="true">
            …
          </Box>
        ) : (
          <Button
            key={p}
            size="sm"
            variant={p === pagina ? 'solid' : 'surface'}
            onClick={() => ir(p)}
            disabled={desabilitada}
            aria-current={p === pagina ? 'page' : undefined}
            aria-label={`Página ${p}`}
            px="2"
            fontVariantNumeric="tabular-nums"
          >
            {p}
          </Button>
        ),
      )}
      <IconButton aria-label="Próxima página" size="sm" variant="surface" color="fg.muted" disabled={desabilitada || pagina >= ultimaPagina} onClick={() => ir(pagina + 1)}>
        <Icon name="chevron-right" size={15} />
      </IconButton>
    </Flex>
  )
}
