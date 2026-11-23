import { useState } from 'react'
import { Box, Flex, IconButton, Link, Menu, Portal, Text } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { EditarUrlDialog } from './EditarUrlDialog.jsx'
import { SaudeBloco, SaudeNoSeletor, SaudeNoSubtitulo, saudeDoCiclo } from './SaudeTecnica.jsx'
import { menuContent, menuItem, menuItemSelected, menuLinkItem, menuSeparator } from './menuStyles.js'

// Cabeçalho da página de projeto — versão do Thiago (Versão A ajustada).
// Figma: "Versão A · Identidade + abas com seletor de análise" (18:573), bloco "Cabeçalho do projeto" (18:577)
// https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=18-573
//
// Regra: o que já existe no homolog (contêiner, trilha, título, subtítulo, abas, contador, etiqueta)
// usa os MESMOS estilos do código do homolog. Só os elementos novos do Figma
// (botão de analista, menu ⋯, seletor de análise, aba Histórico) seguem o Figma, com tokens do tema.

// Estado da infraestrutura → etiqueta. Tons e rótulos iguais aos do homolog.
const INFRA = {
  no_ar: { label: 'No ar', tone: 'success' },
  ip_externo: { label: 'IP externo', tone: 'diagnostic' },
  site_suspenso: { label: 'Suspenso', tone: 'commercial' },
  site_down: { label: 'Fora do ar', tone: 'danger' },
  db_error: { label: 'Erro de banco', tone: 'severe' },
  ssl_expired: { label: 'SSL expirado', tone: 'attention' },
  ssl_expiring: { label: 'SSL expirando', tone: 'warning' },
  dns_fail: { label: 'DNS falho', tone: 'special' },
}

export const PROJECT_TABS = [
  { to: 'prontuario', label: 'Prontuário' },
  { to: 'acoes', label: 'Fila de Ações' },
  { to: 'conteudo', label: 'Conteúdo' },
  { to: 'briefing', label: 'Briefing & Estudo' },
  { to: 'evolucao', label: 'Evolução' },
  { to: 'historico', label: 'Histórico' }, // novo: no homolog o Histórico não tinha aba
]

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
function mesCurto(referenceMonth) {
  const [ano, mes] = referenceMonth.split('-')
  return `${MESES[Number(mes) - 1]}/${ano}`
}

// ── Trilha (estilo do homolog) ──────────────────────────────────────────────
// O último item (nome comercial) é novo, do Figma (18:581); cor `fg` como no Figma.
function Trilha({ nomeComercial }) {
  return (
    <Flex as="nav" aria-label="Trilha" align="center" gap="1" mb="2" textStyle="caption" color="fg.muted" flexWrap="wrap">
      <Link href="#" color="fg.muted" _hover={{ color: 'fg.link', textDecoration: 'underline' }}>
        Painel de Carteira
      </Link>
      <Icon name="chevron-right" size={11} color="fg.subtle" />
      {nomeComercial && (
        <Text as="span" color="fg" aria-current="page">
          {nomeComercial}
        </Text>
      )}
    </Flex>
  )
}

function dataBR(isoDate) {
  if (!isoDate) return null
  const [ano, mes, dia] = isoDate.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

function iniciais(nome) {
  return nome.split(' ').map((p) => p[0]).slice(0, 2).join('')
}

// Item de menu com título + linha de apoio (mesmo desenho do menu de análises).
function ItemDuasLinhas({ value, titulo, apoio, selecionado, onClick }) {
  return (
    <Menu.Item value={value} onClick={onClick} {...menuItem} {...(selecionado ? menuItemSelected : {})}>
      <Box flex="1" minW={0} lineHeight="1.3">
        <Text textStyle="body" lineHeight="1.3" fontWeight={selecionado ? '600' : '400'} color="fg">
          {titulo}
        </Text>
        {apoio && (
          <Text textStyle="caption" lineHeight="1.3" color="fg.muted">
            {apoio}
          </Text>
        )}
      </Box>
      {selecionado && <Icon name="check" size={16} color="accent.solid" />}
    </Menu.Item>
  )
}

// ── Analista: botão (Figma 20:912) + dropdown ───────────────────────────────
// Regras copiadas do homolog: a lista vem de GET /projects/:id/analistas-candidatos
// (só analistas ativos que atendem a empresa do projeto) e sempre existe a opção
// "Sem analista responsável". Salvar = PUT /projects/:id/analista.
const SEM_ANALISTA = 'nenhum'

function Analista({ analyst, candidatos, onChange }) {
  const valorAtual = analyst ? String(analyst.id) : SEM_ANALISTA

  // Desmarcar: escolher "Sem analista responsável" OU clicar de novo no analista já marcado.
  function escolher(valor) {
    if (valor === SEM_ANALISTA || valor === valorAtual) return onChange(null)
    onChange(candidatos.find((c) => String(c.id) === valor) ?? null)
  }

  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }} onSelect={(d) => escolher(d.value)}>
      <Menu.Trigger asChild>
        <Flex
          as="button"
          type="button"
          align="center"
          gap="2"
          h="40px"
          pl="2"
          pr="3.5"
          bg="bg.panel"
          borderWidth="1px"
          borderColor="border"
          borderRadius="l2"
          textAlign="left"
          transitionProperty="background-color, border-color"
          transitionDuration="fast"
          _hover={{ bg: 'bg.subtle', borderColor: 'border.emphasized' }}
        >
          {analyst ? (
            // Avatar com iniciais: mesmo estilo do avatar da barra do topo (homolog)
            <Flex w="26px" h="26px" borderRadius="full" bg="navy.700" align="center" justify="center" fontFamily="heading" fontWeight="600" color="white" textStyle="micro" flexShrink={0}>
              {iniciais(analyst.name)}
            </Flex>
          ) : (
            <Flex w="26px" h="26px" borderRadius="full" borderWidth="1.5px" borderStyle="dashed" borderColor="border.emphasized" align="center" justify="center" color="fg.muted" flexShrink={0}>
              <Icon name="plus" size={14} />
            </Flex>
          )}
          <Box lineHeight="1.2">
            <Text textStyle="caption" lineHeight="1.2" color="fg.muted">
              Analista
            </Text>
            <Text textStyle="cardTitle" lineHeight="1.2" color={analyst ? 'fg.heading' : 'fg.link'}>
              {analyst ? analyst.name : 'Atribuir'}
            </Text>
          </Box>
        </Flex>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} minW="280px" maxW="320px">
            <ItemDuasLinhas value={SEM_ANALISTA} titulo="Sem analista responsável" selecionado={valorAtual === SEM_ANALISTA} />
            {candidatos.length > 0 && <Menu.Separator {...menuSeparator} />}
            {/* Lista grande → rolagem só nesta parte (cabem ~6 nomes); "Sem analista" e o rodapé ficam fixos */}
            {candidatos.length > 0 && (
              <Flex direction="column" gap="2px" maxH="232px" overflowY="auto">
                {candidatos.map((c) => (
                  <ItemDuasLinhas key={c.id} value={String(c.id)} titulo={c.name} selecionado={valorAtual === String(c.id)} />
                ))}
              </Flex>
            )}
            <Menu.Separator {...menuSeparator} />
            <Text textStyle="caption" color="fg.muted" px="2.5" py="2">
              {candidatos.length === 0
                ? 'Nenhum analista atende esta empresa. O vínculo é feito em Gestão de Usuários.'
                : 'Só aparecem analistas ativos que atendem a empresa deste projeto.'}
            </Text>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

// ── Menu ⋯ (Figma 12:25) ────────────────────────────────────────────────────
// Itens decididos pelo Thiago em 16/11/2026. "Definir analista" NÃO entra (tem botão próprio).
// Endpoints do homolog: Editar URL (no homolog, "Alterar site") = PUT /projects/:id/website
// · Gerar boletim = POST /projects/:id/boletins · Rodar análise = POST /projects/:id/dimension-runs.
// No protótipo, só "Abrir o site" funciona de verdade. "Copiar domínio" foi retirado pelo Thiago.
function MaisAcoes({ website, onEditarUrl }) {
  const dominio = (website || '').replace(/^https?:\/\//, '').replace(/\/$/, '')

  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }} onSelect={(d) => d.value === 'editar-url' && onEditarUrl()}>
      <Menu.Trigger asChild>
        <IconButton aria-label="Mais ações" variant="outline" size="sm" color="fg.muted" borderColor="border" bg="bg.panel">
          <Icon name="ellipsis" size={18} />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} minW="280px">
            <ItemDuasLinhas value="editar-url" titulo="Editar URL" apoio="Muda o endereço que a varredura usa" />
            <ItemDuasLinhas
              value="abrir-site"
              titulo="Abrir o site"
              apoio={`${dominio} em nova aba`}
              onClick={() => window.open(website, '_blank', 'noopener')}
            />            <Menu.Separator {...menuSeparator} />
            <ItemDuasLinhas value="gerar-boletim" titulo="Gerar boletim para o cliente" apoio="Boletim da análise vigente" />
            <ItemDuasLinhas value="rodar-analise" titulo="Processar análise de novo" apoio="Executa as dimensões outra vez" />
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

// ── Abas (estilo do homolog) ────────────────────────────────────────────────
function Abas({ ativa, onChange, acoesPendentes }) {
  return (
    <Flex as="nav" aria-label="Seções do projeto" gap="1" overflowX="auto" mb="-1px">
      {PROJECT_TABS.map((tab) => {
        const isActive = tab.to === ativa
        return (
          <Flex
            key={tab.to}
            as="button"
            type="button"
            onClick={() => onChange(tab.to)}
            aria-current={isActive ? 'page' : undefined}
            flexShrink={0}
            align="center"
            gap="2"
            px="3"
            h="40px"
            textStyle="bodySm"
            fontFamily="heading"
            fontWeight={isActive ? '700' : '500'}
            color={isActive ? 'fg.heading' : 'fg.muted'}
            borderBottomWidth="2px"
            borderColor={isActive ? 'accent.500' : 'transparent'}
            transitionProperty="color, border-color"
            transitionDuration="fast"
            _hover={{ color: 'fg.heading' }}
          >
            {tab.label}
            {tab.to === 'acoes' && acoesPendentes > 0 && (
              <Box
                as="span"
                minW="18px"
                px="1"
                borderRadius="full"
                bg={isActive ? 'accent.500' : 'bg.muted'}
                color={isActive ? 'white' : 'fg.muted'}
                textStyle="micro"
                fontWeight="700"
                lineHeight="18px"
                textAlign="center"
                fontVariantNumeric="tabular-nums"
                aria-label={`${acoesPendentes} ação(ões) pendente(s)`}
              >
                {acoesPendentes}
              </Box>
            )}
          </Flex>
        )
      })}
    </Flex>
  )
}

// ── Seletor de análise (novo, do Figma 18:610) ──────────────────────────────
function SeletorAnalise({ ciclos, cicloId, onChange, onVerHistorico, mostrarSaude = false }) {
  const vigenteId = ciclos[0]?.id
  const atual = ciclos.find((c) => c.id === cicloId) ?? ciclos[0]
  if (!atual) return null
  const isVigente = atual.id === vigenteId
  return (
    <Menu.Root
      positioning={{ placement: 'bottom-end' }}
      onSelect={(d) => (d.value === 'historico' ? onVerHistorico() : onChange(Number(d.value)))}
    >
      <Menu.Trigger asChild>
        <Flex
          as="button"
          type="button"
          flexShrink={0}
          align="center"
          gap="1.5"
          h="32px"
          px="2.5"
          mb="1"
          bg="accent.subtle"
          borderWidth="1px"
          borderColor="accent.border"
          borderRadius="l2"
          textStyle="body"
          _hover={{ bg: 'accent.muted' }}
        >
          <Text as="span" color="intent.neutral.fg">
            Análise:
          </Text>
          <Text as="span" fontWeight="600" color="accent.fg">
            {mesCurto(atual.reference_month)}
          </Text>
          {isVigente && (
            <Box as="span" px="1.5" borderRadius="full" bg="bg.panel" textStyle="caption" fontWeight="600" color="accent.fg">
              vigente
            </Box>
          )}
          {mostrarSaude && <SaudeNoSeletor saude={saudeDoCiclo(atual)} />}
          <Icon name="chevron-down" size={14} color="accent.fg" />
        </Flex>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          {/* Figma: "Menu de análises (aberto)" (15:181)
              https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=15-181 */}
          <Menu.Content {...menuContent} minW="260px">
            {ciclos.slice(0, MAX_ANALISES_NO_MENU).map((c) => (
              <ItemAnalise key={c.id} ciclo={c} selecionado={c.id === atual.id} vigente={c.id === vigenteId} />
            ))}
            <Menu.Separator {...menuSeparator} />
            <Menu.Item value="historico" {...menuLinkItem}>
              Ver histórico completo
              <span aria-hidden="true">→</span>
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

// Regra (Thiago, 16/11/2026): o menu mostra no máximo 5 análises, da mais recente para a mais antiga.
// As anteriores ficam só no Histórico ("Ver histórico completo").
const MAX_ANALISES_NO_MENU = 5

// Rótulos e tons da nota — os mesmos do homolog (status do projeto).
const STATUS = {
  great: { label: 'Ótimo', tone: 'status.great' },
  good: { label: 'Bom', tone: 'status.good' },
  regular: { label: 'Regular', tone: 'status.regular' },
  bad: { label: 'Ruim', tone: 'status.bad' },
}

function diaMes(iso) {
  if (!iso) return null
  const [, mes, dia] = iso.slice(0, 10).split('-')
  return `${dia}/${mes}`
}

function ItemAnalise({ ciclo, selecionado, vigente }) {
  const status = STATUS[ciclo.status]
  const nota = ciclo.index_final != null ? Number(ciclo.index_final).toFixed(2).replace('.', ',') : null
  const executada = diaMes(ciclo.executado_em)
  return (
    <ItemDuasLinhas
      value={String(ciclo.id)}
      selecionado={selecionado}
      titulo={`${mesCurto(ciclo.reference_month)}${vigente ? ' · vigente' : ''}`}
      apoio={
        <>
          {executada ? `Executada em ${executada}` : 'Ainda não executada'}
          {' · '}
          {status && nota ? (
            <Text as="span" fontWeight="600" color={`${status.tone}.fg`}>
              {status.label} {nota}
            </Text>
          ) : (
            'sem nota'
          )}
        </>
      }
    />
  )
}

// ── Cabeçalho completo ──────────────────────────────────────────────────────
export function ProjectHeader({ project, nomeComercial, ciclos, candidatos = [], acoesPendentes, abaAtiva, onAbaChange, saudeVariante = 'B' }) {
  const [cicloId, setCicloId] = useState(ciclos[0]?.id ?? null)
  // A nota acompanha a análise escolhida no seletor.
  const saude = saudeDoCiclo(ciclos.find((c) => c.id === cicloId) ?? ciclos[0])
  const [analyst, setAnalyst] = useState(project.analyst ?? null)
  const [website, setWebsite] = useState(project.website ?? '')
  const [editandoUrl, setEditandoUrl] = useState(false)
  const infra = INFRA[project.infra?.state]
  const proximaAnalise = dataBR(project.next_analysis_at)

  return (
    <Box bg="bg.panel" borderBottomWidth="1px" borderColor="border" px={{ base: '4', md: '6' }} pt="4">
      <Trilha nomeComercial={nomeComercial} />

      <Flex align="flex-start" justify="space-between" gap="4" mb="4">
        <Box minW={0}>
          <Flex align="center" gap="2" flexWrap="wrap">
            {/* Pedido do Thiago: um degrau acima do pageTitle (24px) na escala de tamanhos do tema → 3xl (30px). */}
            <Text as="h1" textStyle="pageTitle" fontSize="3xl" color="fg.heading">
              {project.name}
            </Text>
            {infra && <Tag tone={infra.tone} label={infra.label} dot />}
          </Flex>
          <Flex align="center" gap="1.5" flexWrap="wrap" mt="1.5">
            <Text textStyle="bodySm" color="fg.muted">
              {project.company?.name || '—'}
            </Text>
            {proximaAnalise && (
              <>
                <Text textStyle="bodySm" color="fg.muted">
                  ·
                </Text>
                <Text textStyle="bodySm" color="fg.muted">
                  Próxima análise {proximaAnalise}
                </Text>
              </>
            )}
            {saudeVariante === 'D' && (
              <>
                <Text textStyle="bodySm" color="fg.muted">
                  ·
                </Text>
                <SaudeNoSubtitulo saude={saude} />
              </>
            )}
          </Flex>
        </Box>

        <Flex align="center" gap="2" flexShrink={0}>
          {saudeVariante === 'B' && <SaudeBloco saude={saude} />}
          <Analista analyst={analyst} candidatos={candidatos} onChange={setAnalyst} />
          <MaisAcoes website={website} onEditarUrl={() => setEditandoUrl(true)} />
          <EditarUrlDialog open={editandoUrl} onOpenChange={setEditandoUrl} website={website} onSalvo={setWebsite} />
        </Flex>
      </Flex>

      <Flex align="flex-end" justify="space-between" gap="4">
        <Abas ativa={abaAtiva} onChange={onAbaChange} acoesPendentes={acoesPendentes} />
        <SeletorAnalise ciclos={ciclos} cicloId={cicloId} onChange={setCicloId} onVerHistorico={() => onAbaChange('historico')} mostrarSaude={saudeVariante === 'C'} />
      </Flex>
    </Box>
  )
}
