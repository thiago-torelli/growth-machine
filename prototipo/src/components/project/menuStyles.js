// Visual compartilhado pelos menus do cabeçalho (análise, analista, ⋯).
// Base: Figma "Menu de análises (aberto)" (15:181)
// https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=15-181

export const menuContent = {
  p: '1.5',
  bg: 'bg.panel',
  borderWidth: '1px',
  borderColor: 'border',
  borderRadius: 'l3',
  boxShadow: 'overlay',
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
}

export const menuItem = {
  px: '2.5',
  py: '2',
  gap: '2.5',
  borderRadius: 'l2',
  cursor: 'pointer',
  _highlighted: { bg: 'bg.subtle' },
}

export const menuItemSelected = {
  bg: 'accent.subtle',
  _highlighted: { bg: 'accent.subtle' },
}

export const menuLinkItem = {
  ...menuItem,
  justifyContent: 'space-between',
  textStyle: 'body',
  fontWeight: '600',
  color: 'fg.link',
}

export const menuSeparator = { my: '0', borderColor: 'border.subtle' }
