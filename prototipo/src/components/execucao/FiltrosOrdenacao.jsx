import { useLayoutEffect, useRef, useState } from 'react'
import { Box, Button, Flex, IconButton, Input, Menu, NativeSelect, Popover, Portal, Text } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { menuContent, menuItem, menuSeparator } from '../project/menuStyles.js'

// FILTRO E ORDENAÇÃO no estilo do Notion, com o nosso design system (Thiago, 08/12/2026).
// Referência (Mobbin, Notion web):
//   filtro    https://mobbin.com/flows/969cefbf-ba28-4050-bdd7-22b50c5356ce
//   ordenação https://mobbin.com/flows/04e24ea6-33df-46f4-92d7-d5de8ddfe46c
// Fluxo:
// - Barra numa linha: busca, os chips ao lado dela e "Filtrar" + "Ordenar" à direita. "Filtrar" lista as colunas;
//   escolher uma cria um CHIP ao lado da busca e já abre o popover dele: "Status [é ▾]" + opções com caixa de marcar. Aplica na hora, sem "Aplicar".
// - O chip resume a escolha ("Status: Pendente, Devolvida") e fica destacado quando está filtrando.
//   "+ Filtro" ao lado acrescenta outro; os filtros se somam (a linha precisa passar em todos).
// - "Ordenar" lista as colunas; escolher uma cria o chip de ordenação. No popover: alça para arrastar,
//   coluna, direção e X; "+ Adicionar critério" (quantos quiser, até usar todas as colunas) e "Remover ordenação".
// - Sem ordenação escolhida, vale a ordem padrão da tabela.
// - Diferente do Notion: a direção tem nome próprio por coluna ("Mais grave primeiro", "A → Z"…), em vez de
//   "Crescente/Decrescente"; e "Restaurar padrão" volta aos filtros iniciais da tabela.
//
// Estado: { busca, regras: [{ campo, op: 'e' | 'nao', valores: [] }], ordens: [{ campo, dir: 'asc' | 'desc' }] }
// Campos de filtro: { chave, rotulo, valorDe(t), opcoes: [{ valor, rotulo, n, conteudo? }], oculto? }
// Campos de ordem:  { chave, rotulo, comparar(a, b) (asc), direcoes: [rótulo asc, rótulo desc] }

// Mesmo destaque que os filtros da Fila já usavam quando ativos
const destaque = { bg: 'accent.subtle', borderColor: 'accent.border', color: 'accent.fg', _hover: { bg: 'accent.muted' } }

export function filtrar(lista, estado, camposFiltro, textoDe) {
  const termo = estado.busca.trim().toLowerCase()
  return lista.filter((t) => {
    for (const r of estado.regras) {
      const campo = camposFiltro.find((c) => c.chave === r.campo)
      if (!campo || !r.valores.length) continue
      const bate = r.valores.includes(campo.valorDe(t))
      if (r.op === 'e' ? !bate : bate) return false
    }
    return !termo || textoDe(t).some((x) => x.toLowerCase().includes(termo))
  })
}

export function ordenar(lista, ordens, camposOrdem, padrao) {
  return [...lista].sort((a, b) => {
    for (const o of ordens) {
      const campo = camposOrdem.find((c) => c.chave === o.campo)
      const c = campo ? campo.comparar(a, b) : 0
      if (c) return o.dir === 'asc' ? c : -c
    }
    return padrao(a, b)
  })
}

function resumoFiltro(campo, regra) {
  const nomes = regra.valores.map((v) => campo.opcoes.find((o) => o.valor === v)?.rotulo).filter(Boolean)
  if (!nomes.length) return campo.rotulo
  return `${campo.rotulo}${regra.op === 'nao' ? ' não é' : ''}: ${nomes.join(', ')}`
}

// Lista de colunas (o menu de "Filtrar", "+ Filtro" e "Ordenar")
function MenuColunas({ titulo, campos, onEscolher, children, lado = 'start' }) {
  return (
    <Menu.Root positioning={{ placement: `bottom-${lado}` }} onSelect={(d) => onEscolher(d.value)}>
      <Menu.Trigger asChild>{children}</Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} minW="220px">
            <Text textStyle="caption" color="fg.muted" px="2.5" pt="1" pb="1">
              {titulo}
            </Text>
            {campos.map((c) => (
              <Menu.Item key={c.chave} value={c.chave} {...menuItem}>
                <Text textStyle="bodySm">{c.rotulo}</Text>
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

function CaixaMarcar({ marcado }) {
  return (
    <Flex w="16px" h="16px" flexShrink={0} borderRadius="l1" borderWidth="1.5px" borderColor={marcado ? 'accent.solid' : 'border.emphasized'} bg={marcado ? 'accent.solid' : 'bg.panel'} color="white" align="center" justify="center">
      {marcado && <Icon name="check" size={11} />}
    </Flex>
  )
}

// Altura de 5 opções da lista (cada uma: 8px + 21px de texto + 8px; 2px entre elas)
const ALTURA_5_OPCOES = `${5 * 37 + 4 * 2}px`

// Chip de um filtro + o popover dele
function ChipFiltro({ campo, regra, aberto, onAbrir, onMudar, onRemover }) {
  const ativo = regra.valores.length > 0
  const alternar = (v) => onMudar({ ...regra, valores: regra.valores.includes(v) ? regra.valores.filter((x) => x !== v) : [...regra.valores, v] })
  const [busca, setBusca] = useState('')
  const termo = busca.trim().toLowerCase()
  // `fixo`: opção que fica sempre no topo, fora da ordem alfabética (ex.: "Sem responsável")
  const opcoes = campo.buscavel
    ? [...campo.opcoes.filter((o) => o.fixo), ...campo.opcoes.filter((o) => !o.fixo).sort((a, b) => a.rotulo.localeCompare(b.rotulo, 'pt-BR'))].filter((o) => !termo || o.rotulo.toLowerCase().includes(termo))
    : campo.opcoes
  return (
    <Popover.Root
      open={aberto}
      onOpenChange={(e) => {
        if (!e.open) setBusca('')
        onAbrir(e.open)
      }}
      positioning={{ placement: 'bottom-start' }}
    >
      <Popover.Trigger asChild>
        <Button size="sm" variant="surface" borderRadius="full" maxW="320px" {...(ativo ? destaque : {})}>
          <Text as="span" truncate>
            {resumoFiltro(campo, regra)}
          </Text>
          <Icon name="chevron-down" size={14} />
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content {...menuContent} w="280px">
            <Flex align="center" gap="1" px="2.5" pt="1" pb="1">
              <Text textStyle="caption" color="fg.muted">
                {campo.rotulo}
              </Text>
              <NativeSelect.Root size="xs" variant="plain" w="auto">
                <NativeSelect.Field aria-label="Condição" value={regra.op} onChange={(e) => onMudar({ ...regra, op: e.target.value })} textStyle="caption" fontWeight="600" color="fg" ps="1" pe="6">
                  <option value="e">é</option>
                  <option value="nao">não é</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
              <IconButton size="xs" variant="ghost" ms="auto" color="fg.muted" aria-label="Remover filtro" title="Remover filtro" onClick={onRemover}>
                <Icon name="trash" size={14} />
              </IconButton>
            </Flex>
            {/* Campo com busca (Cliente e Responsável — Thiago, 08/12/2026): campo de texto em cima, lista em ordem alfabética
                com no máximo 5 opções visíveis; passou disso, rola */}
            {campo.buscavel && (
              <Box position="relative" px="1" pb="1">
                <Box position="absolute" left="3.5" top="50%" transform="translateY(-50%)" mt="-2px" color="fg.muted" pointerEvents="none" display="flex">
                  <Icon name="search" size={14} />
                </Box>
                <Input size="sm" ps="8" autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`Buscar ${campo.rotulo.toLowerCase()}`} aria-label={`Buscar ${campo.rotulo.toLowerCase()}`} />
              </Box>
            )}
            <Flex direction="column" gap="2px" {...(campo.buscavel ? { maxH: ALTURA_5_OPCOES, overflowY: 'auto' } : {})}>
              {opcoes.map((o) => {
                const marcado = regra.valores.includes(o.valor)
                return (
                  <Flex key={o.valor} as="button" type="button" onClick={() => alternar(o.valor)} align="center" textAlign="left" w="100%" flexShrink={0} {...menuItem} _hover={{ bg: 'bg.subtle' }}>
                    <CaixaMarcar marcado={marcado} />
                    <Box flex="1" minW={0}>{o.conteudo ?? <Text textStyle="bodySm">{o.rotulo}</Text>}</Box>
                    {o.n != null && (
                      <Text textStyle="caption" color="fg.muted" fontVariantNumeric="tabular-nums">
                        {o.n}
                      </Text>
                    )}
                  </Flex>
                )
              })}
              {opcoes.length === 0 && (
                <Text textStyle="bodySm" color="fg.muted" px="2.5" py="2">
                  Nenhum {campo.rotulo.toLowerCase()} encontrado
                </Text>
              )}
            </Flex>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  )
}

function SelectPequeno({ rotulo, valor, onChange, opcoes, ...rest }) {
  return (
    <NativeSelect.Root size="sm" {...rest}>
      <NativeSelect.Field aria-label={rotulo} value={valor} onChange={(e) => onChange(e.target.value)}>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  )
}

// Chip da ordenação + o popover com os critérios
function ChipOrdem({ ordens, campos, aberto, onAbrir, onMudar }) {
  const [arrastando, setArrastando] = useState(null)
  const rotuloDe = (k) => campos.find((c) => c.chave === k)?.rotulo ?? k
  const livres = campos.filter((c) => !ordens.some((o) => o.campo === c.chave))
  const trocar = (i, novo) => onMudar(ordens.map((o, j) => (j === i ? novo : o)))
  const soltar = (i) => {
    if (arrastando == null || arrastando === i) return
    const n = [...ordens]
    const [item] = n.splice(arrastando, 1)
    n.splice(i, 0, item)
    onMudar(n)
    setArrastando(null)
  }
  return (
    <Popover.Root open={aberto} onOpenChange={(e) => onAbrir(e.open)} positioning={{ placement: 'bottom-start' }}>
      <Popover.Trigger asChild>
        <Button size="sm" variant="surface" borderRadius="full" maxW="320px" {...destaque}>
          <Icon name="arrow-up-down" size={14} />
          <Text as="span" truncate>
            {ordens.map((o) => rotuloDe(o.campo)).join(', ')}
          </Text>
          <Icon name="chevron-down" size={14} />
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content {...menuContent} w="auto" minW="380px">
            <Text textStyle="caption" color="fg.muted" px="2.5" pt="1" pb="1">
              Ordenar por
            </Text>
            {ordens.map((o, i) => {
              const campo = campos.find((c) => c.chave === o.campo)
              const opcoesCampo = [campo, ...livres].filter(Boolean).map((c) => ({ valor: c.chave, rotulo: c.rotulo }))
              return (
                <Flex
                  key={o.campo}
                  align="center"
                  gap="2"
                  px="1"
                  py="1"
                  borderRadius="l2"
                  draggable={ordens.length > 1}
                  onDragStart={() => setArrastando(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => soltar(i)}
                  onDragEnd={() => setArrastando(null)}
                  bg={arrastando === i ? 'bg.subtle' : undefined}
                >
                  <Box color="fg.muted" cursor={ordens.length > 1 ? 'grab' : 'default'} opacity={ordens.length > 1 ? 1 : 0.4} title="Arraste para mudar a prioridade" display="flex">
                    <Icon name="grip" size={14} />
                  </Box>
                  <SelectPequeno rotulo="Coluna" valor={o.campo} onChange={(v) => trocar(i, { campo: v, dir: 'asc' })} opcoes={opcoesCampo} w="140px" />
                  <SelectPequeno
                    rotulo="Direção"
                    valor={o.dir}
                    onChange={(v) => trocar(i, { ...o, dir: v })}
                    opcoes={[
                      { valor: 'asc', rotulo: campo?.direcoes[0] ?? 'Crescente' },
                      { valor: 'desc', rotulo: campo?.direcoes[1] ?? 'Decrescente' },
                    ]}
                    w="190px"
                  />
                  <IconButton size="xs" variant="ghost" color="fg.muted" aria-label={`Tirar ${rotuloDe(o.campo)} da ordenação`} title="Tirar este critério" onClick={() => onMudar(ordens.filter((_, j) => j !== i))}>
                    <Icon name="x" size={14} />
                  </IconButton>
                </Flex>
              )
            })}
            <Box as="hr" {...menuSeparator} borderTopWidth="1px" my="1" />
            {livres.length > 0 && (
              <Flex as="button" type="button" align="center" w="100%" {...menuItem} _hover={{ bg: 'bg.subtle' }} color="fg.muted" onClick={() => onMudar([...ordens, { campo: livres[0].chave, dir: 'asc' }])}>
                <Icon name="plus" size={14} />
                <Text textStyle="bodySm">Adicionar critério</Text>
              </Flex>
            )}
            <Flex as="button" type="button" align="center" w="100%" {...menuItem} _hover={{ bg: 'bg.subtle' }} color="fg.muted" onClick={() => onMudar([])}>
              <Icon name="trash" size={14} />
              <Text textStyle="bodySm">Remover ordenação</Text>
            </Flex>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  )
}

export function BarraFiltrosOrdenacao({ estado, setEstado, inicial, camposFiltro, camposOrdem, placeholderBusca }) {
  // Qual popover está aberto: 'f:<campo>', 'ordem' ou nenhum
  const [aberto, setAberto] = useState(null)
  // Abre depois que o menu de colunas fecha (senão o menu, ao devolver o foco, fecha o popover)
  const abrirDepois = (id) => setTimeout(() => setAberto(id), 60)
  const mudar = (fn) => setEstado((e) => ({ ...e, ...fn(e) }))
  const visiveis = camposFiltro.filter((c) => !c.oculto)
  const regras = estado.regras.filter((r) => visiveis.some((c) => c.chave === r.campo))
  const filtrando = regras.some((r) => r.valores.length)
  const livres = visiveis.filter((c) => !regras.some((r) => r.campo === c.chave))
  const alterado = JSON.stringify(estado) !== JSON.stringify(inicial)

  const escolherFiltro = (chave) => {
    if (!estado.regras.some((r) => r.campo === chave)) mudar((e) => ({ regras: [...e.regras, { campo: chave, op: 'e', valores: [] }] }))
    abrirDepois(`f:${chave}`)
  }
  const escolherOrdem = (chave) => {
    mudar(() => ({ ordens: [{ campo: chave, dir: 'asc' }] }))
    abrirDepois('ordem')
  }
  const mudarRegra = (nova) => mudar((e) => ({ regras: e.regras.map((r) => (r.campo === nova.campo ? nova : r)) }))
  const removerRegra = (chave) => {
    setAberto(null)
    mudar((e) => ({ regras: e.regras.filter((r) => r.campo !== chave) }))
  }

  const botaoBarra = (ativo) => ({ size: 'sm', variant: 'ghost', color: ativo ? 'accent.fg' : 'fg.muted', _hover: { bg: 'bg.subtle', color: ativo ? 'accent.fg' : 'fg' } })

  // Uma linha só (Thiago, 08/12/2026): busca e, ao lado dela, os chips; "Filtrar" e "Ordenar" à direita,
  // alinhados com a borda direita da tabela.
  // Quando não cabe tudo numa linha (telas menores ou muitos chips): a busca e os botões ficam em cima e
  // os chips descem para a linha de baixo, à esquerda. A medida é feita no espaço real da barra.
  const linhaRef = useRef(null)
  const chipsRef = useRef(null)
  const acoesRef = useRef(null)
  const buscaRef = useRef(null)
  const [quebra, setQuebra] = useState(false)
  useLayoutEffect(() => {
    const medir = () => {
      const linha = linhaRef.current
      const filhos = chipsRef.current ? [...chipsRef.current.children] : []
      if (!linha || !filhos.length) return setQuebra(false)
      const GAP = 8
      const chips = filhos.reduce((s, c) => s + c.offsetWidth, 0) + GAP * (filhos.length - 1)
      const total = (buscaRef.current?.offsetWidth ?? 0) + GAP + chips + GAP * 2 + (acoesRef.current?.offsetWidth ?? 0)
      setQuebra(total > linha.clientWidth)
    }
    medir()
    const ro = new ResizeObserver(medir)
    if (linhaRef.current) ro.observe(linhaRef.current)
    return () => ro.disconnect()
  })

  return (
    <Flex ref={linhaRef} gap="2" align="center" flexWrap="wrap">
      <Box ref={buscaRef} position="relative" w={{ base: '100%', md: '260px' }}>
        <Box position="absolute" left="2.5" top="50%" transform="translateY(-50%)" color="fg.muted" pointerEvents="none" display="flex">
          <Icon name="search" size={15} />
        </Box>
        <Input size="sm" ps="8" value={estado.busca} onChange={(e) => mudar(() => ({ busca: e.target.value }))} placeholder={placeholderBusca} aria-label="Buscar" />
      </Box>

      {(regras.length > 0 || estado.ordens.length > 0) && (
        <Flex ref={chipsRef} gap="2" align="center" flexWrap="wrap" minW={0} order={quebra ? 2 : 1} w={quebra ? '100%' : 'auto'}>
          {estado.ordens.length > 0 && (
            <>
              <ChipOrdem
                ordens={estado.ordens}
                campos={camposOrdem}
                aberto={aberto === 'ordem'}
                onAbrir={(abrir) => setAberto(abrir ? 'ordem' : null)}
                onMudar={(ordens) => {
                  if (!ordens.length) setAberto(null)
                  mudar(() => ({ ordens }))
                }}
              />
              {regras.length > 0 && <Box w="1px" h="20px" bg="border" mx="1" />}
            </>
          )}
          {regras.map((r) => (
            <ChipFiltro
              key={r.campo}
              campo={visiveis.find((c) => c.chave === r.campo)}
              regra={r}
              aberto={aberto === `f:${r.campo}`}
              onAbrir={(abrir) => setAberto(abrir ? `f:${r.campo}` : null)}
              onMudar={mudarRegra}
              onRemover={() => removerRegra(r.campo)}
            />
          ))}
          {livres.length > 0 && regras.length > 0 && (
            <MenuColunas titulo="Filtrar por" campos={livres} onEscolher={escolherFiltro}>
              <Button size="sm" variant="ghost" color="fg.muted" _hover={{ bg: 'bg.subtle', color: 'fg' }}>
                <Icon name="plus" size={14} />
                Filtro
              </Button>
            </MenuColunas>
          )}
        </Flex>
      )}

      {/* "Restaurar padrão" à direita, antes de Filtrar e Ordenar (Thiago, 08/12/2026) */}
      <Flex ref={acoesRef} gap="1" align="center" ms="auto" order={quebra ? 1 : 2}>
        {alterado && (
          <Box as="button" type="button" onClick={() => { setAberto(null); setEstado(inicial) }} textStyle="bodySm" fontWeight="600" color="fg.link" px="2" me="1" _hover={{ textDecoration: 'underline' }}>
            Restaurar padrão
          </Box>
        )}
        <MenuColunas titulo="Filtrar por" campos={visiveis} onEscolher={escolherFiltro} lado="end">
          <Button {...botaoBarra(filtrando)}>
            <Icon name="filter" size={15} />
            Filtrar
          </Button>
        </MenuColunas>
        {estado.ordens.length ? (
          <Button {...botaoBarra(true)} onClick={() => setAberto('ordem')}>
            <Icon name="arrow-up-down" size={15} />
            Ordenar
          </Button>
        ) : (
          <MenuColunas titulo="Ordenar por" campos={camposOrdem} onEscolher={escolherOrdem} lado="end">
            <Button {...botaoBarra(false)}>
              <Icon name="arrow-up-down" size={15} />
              Ordenar
            </Button>
          </MenuColunas>
        )}
      </Flex>
    </Flex>
  )
}
