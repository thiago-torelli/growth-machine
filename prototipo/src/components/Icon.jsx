import { chakra } from '@chakra-ui/react'
import {
  LuArrowRight,
  LuArrowUpDown,
  LuBadgeCheck,
  LuBell,
  LuBrainCircuit,
  LuCheck,
  LuChevronDown,
  LuChevronRight,
  LuChevronLeft,
  LuClock,
  LuEllipsis,
  LuExternalLink,
  LuEye,
  LuFile,
  LuFiles,
  LuGlobe,
  LuInfo,
  LuPanelLeftClose,
  LuPanelLeftOpen,
  LuLayoutTemplate,
  LuLink,
  LuLayoutDashboard,
  LuLayoutGrid,
  LuLayoutList,
  LuList,
  LuListChecks,
  LuMenu,
  LuMinus,
  LuMoveRight,
  LuPlay,
  LuPlus,
  LuSearch,
  LuSettings,
  LuTrendingDown,
  LuTrendingUp,
  LuTriangleAlert,
  LuUsers,
  LuWorkflow,
  LuArrowLeft,
  LuHistory,
  LuPencil,
  LuRefreshCw,
  LuX,
  LuCopy,
  LuUser,
  LuUserPlus,
  LuInbox,
  LuListFilter,
  LuGripVertical,
  LuTrash2,
  LuClipboardCheck,
  LuPause,
  LuCalendar,
  LuBuilding2,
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
  'panel-left-close': LuPanelLeftClose,
  'panel-left-open': LuPanelLeftOpen,
  search: LuSearch,
  bell: LuBell,
  'chevron-down': LuChevronDown,
  'chevron-right': LuChevronRight,
  'chevron-left': LuChevronLeft,
  check: LuCheck,
  // novos (versão do Thiago)
  plus: LuPlus,
  'layout-grid': LuLayoutGrid,
  'list-plain': LuList,
  ellipsis: LuEllipsis,
  // dimensão aberta (nomes iguais aos do homolog: play, x, minus, clock)
  play: LuPlay,
  x: LuX,
  minus: LuMinus,
  clock: LuClock,
  'arrow-right': LuArrowRight,
  // Fila de Ações: onde está a ação (página, várias páginas, template, site inteiro)
  file: LuFile,
  files: LuFiles,
  globe: LuGlobe,
  template: LuLayoutTemplate,
  'external-link': LuExternalLink,
  info: LuInfo,
  'arrow-up-down': LuArrowUpDown, // botão "Ordenar"
  link: LuLink, // elo entre ações "Executar junto"
  'arrow-left': LuArrowLeft, // "Reabrir", "Devolver ao executor" (igual ao homolog)
  history: LuHistory, // histórico da decisão
  // aba Conteúdo: editar e regerar um bloco do texto gerado
  pencil: LuPencil,
  refresh: LuRefreshCw,
  // tendência da nota (subiu / desceu / igual)
  'trend-up': LuTrendingUp,
  'trend-down': LuTrendingDown,
  'trend-flat': LuMoveRight,
  // Fila de Execução: copiar o texto (mesmo nome do homolog), responsável, atribuir, sem responsável
  copy: LuCopy,
  user: LuUser,
  'user-plus': LuUserPlus,
  inbox: LuInbox,
  eye: LuEye,
  // Fila de Execução: filtro e ordenação no estilo do Notion (Thiago, 08/12/2026)
  filter: LuListFilter,
  grip: LuGripVertical,
  trash: LuTrash2,
  // Painel de Tarefas (Thiago, 16/12/2026)
  'list-checks': LuClipboardCheck,
  pause: LuPause,
  calendar: LuCalendar,
  building: LuBuilding2,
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
