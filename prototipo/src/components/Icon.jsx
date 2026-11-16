import { chakra } from '@chakra-ui/react'
import {
  LuBadgeCheck,
  LuBell,
  LuBrainCircuit,
  LuCheck,
  LuChevronDown,
  LuChevronRight,
  LuEllipsis,
  LuLayoutDashboard,
  LuLayoutGrid,
  LuLayoutList,
  LuList,
  LuListChecks,
  LuMenu,
  LuPlus,
  LuSearch,
  LuSettings,
  LuTriangleAlert,
  LuUsers,
  LuWorkflow,
} from 'react-icons/lu'

// Espelha o <Icon name size color> do homolog: nome curto → ícone Lucide (react-icons/lu).
// Figma: componentes "Ícone/<nome-lucide>" no frame 17:175
// https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=17-175
const ICONS = {
  // nomes usados pelo homolog
  list: LuLayoutList,
  dashboard: LuLayoutDashboard,
  warning: LuTriangleAlert,
  tasks: LuListChecks,
  users: LuUsers,
  settings: LuSettings,
  'certificate-check': LuBadgeCheck,
  'brain-circuit': LuBrainCircuit,
  workflow: LuWorkflow,
  menu: LuMenu,
  search: LuSearch,
  bell: LuBell,
  'chevron-down': LuChevronDown,
  'chevron-right': LuChevronRight,
  check: LuCheck,
  // novos (versão do Thiago)
  plus: LuPlus,
  'layout-grid': LuLayoutGrid,
  'list-plain': LuList,
  ellipsis: LuEllipsis,
}

export function Icon({ name, size = 16, color = 'currentColor', ...rest }) {
  const Svg = ICONS[name]
  if (!Svg) return null
  return (
    <chakra.span
      color={color}
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      lineHeight={1}
      {...rest}
    >
      <Svg size={size} color="currentColor" />
    </chakra.span>
  )
}
