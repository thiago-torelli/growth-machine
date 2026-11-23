import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, Flex, Grid, Text, Textarea } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { ESTADO, FILTROS, MIN_MOTIVO, SEVERIDADE, destino, mesCurto, onde, paginasDaAcao, partes, resumoSeveridades, tituloCurto, urlDaAcao } from './regras.js'

// Fila de Ações — redesenho (Thiago, 23/11/2026). Sem Figma: segue as regras e os dados do homolog
// (docs/fila-de-acoes-inventario.md) e a direção aprovada:
//   1. cada ação em 2–3 linhas (o que fazer, onde, para onde vai); o texto do agente abre só se quiser;
//   2. Aprovar e Descartar sempre à vista;
//   3. mostra para onde a ação vai ao ser aprovada (Conteúdo · Fila Front-end · CS com o cliente);
//   4. gravidade com um nome só; o cabeçalho da seção mostra TODAS as gravidades.
// Duas variações no comparador: 'lista' (abre na própria linha) e 'leitura' (lista + painel ao lado).
// No protótipo, Aprovar/Descartar só mudam o estado na tela (nada é salvo).

// ── estado local das decisões ────────────────────────────────────────────────
function useDecisoes() {
  const [decisoes, setDecisoes] = useState({}) // { [id]: { estado, motivo } }
  const decidir = (a, estado, motivo) => setDecisoes((d) => ({ ...d, [a.id]: { estado, motivo } }))
  const desfazer = (a) =>
    setDecisoes((d) => {
      const { [a.id]: _, ...resto } = d
      return resto
    })
  return { decisoes, decidir, desfazer }
}

const estadoDe = (a, decisoes) => decisoes[a.id]?.estado ?? a.estado

// ── peças ────────────────────────────────────────────────────────────────────
function Filtros({ contagens, ativo, onChange }) {
  return (
    <Flex gap="2" flexWrap="wrap">
      {FILTROS.filter((f) => !f.soComContagem || contagens[f.chave] > 0 || ativo === f.chave).map((f) => {
        const sel = f.chave === ativo
        const n = contagens[f.chave] ?? 0
        return (
          <Flex
            key={f.chave}
            as="button"
            type="button"
            onClick={() => onChange(f.chave)}
            aria-pressed={sel}
            direction="column"
            align="flex-start"
            minW="112px"
            px="3"
            py="2"
            borderRadius="l2"
            borderWidth="1px"
            borderColor={sel ? 'border.emphasized' : 'border.subtle'}
            bg={sel ? 'bg.subtle' : 'bg.panel'}
            _hover={sel ? undefined : { borderColor: 'border' }}
          >
            <Text textStyle="metric" color={f.chave === 'pendentes' && n > 0 ? 'intent.warning.fg' : 'fg.heading'} fontVariantNumeric="tabular-nums">
              {n}
            </Text>
            <Text textStyle="caption" color="fg.muted">
              {f.rotulo}
            </Text>
          </Flex>
        )
      })}
    </Flex>
  )
}

function Destino({ a, compacto = false }) {
  const d = destino(a)
  return (
    <Flex as="span" display="inline-flex" align="center" gap="1" textStyle="caption" color="fg.muted" title={d.ajuda} whiteSpace="nowrap">
      <Icon name="arrow-right" size={12} />
      {compacto ? d.rotulo : `Ao aprovar, vai para ${d.rotulo}`}
    </Flex>
  )
}

function Severidade({ a }) {
  const s = SEVERIDADE[a.severidade] ?? SEVERIDADE.low
  return <Tag tone={s.tone} label={s.rotulo} dot size="sm" />
}

function Etiquetas({ a }) {
  const veio = mesCurto(a.veio_de?.reference_month)
  return (
    <Flex gap="1.5" flexWrap="wrap" align="center">
      <Severidade a={a} />
      {a.macroatividade && <Tag tone="neutral" label="Recorrente" size="sm" title="O mesmo problema aparece em várias páginas: tratar no template." />}
      {veio && <Tag tone="neutral" label={`Veio de ${veio}`} size="sm" title="Ação que ficou pendente de um ciclo anterior." />}
    </Flex>
  )
}

// Aprovar / Descartar (com motivo obrigatório na própria linha, como no homolog)
function Decisao({ a, decisoes, decidir, desfazer, tamanho = 'xs', cheio = false }) {
  const [descartando, setDescartando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const dec = decisoes[a.id]
  if (dec) {
    const e = ESTADO[dec.estado]
    return (
      <Flex align="center" gap="2" flexWrap="wrap" justify={cheio ? 'flex-start' : 'flex-end'}>
        <Tag tone={e.tone} label={e.rotulo} size="sm" />
        {dec.estado !== 'discarded' && (
          <Text textStyle="caption" color="fg.muted">
            foi para {destino(a).rotulo}
          </Text>
        )}
        <Box as="button" type="button" onClick={() => desfazer(a)} textStyle="caption" fontWeight="600" color="fg.link" _hover={{ textDecoration: 'underline' }}>
          Desfazer
        </Box>
      </Flex>
    )
  }
  if (descartando) {
    const ok = motivo.trim().length >= MIN_MOTIVO
    return (
      <Flex direction="column" gap="2" w="100%" minW={{ md: '280px' }}>
        <Textarea size="sm" rows={2} autoFocus placeholder="Por que esta ação não faz sentido?" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        <Flex justify="space-between" align="center" gap="2">
          <Text textStyle="caption" color="fg.muted">
            Mínimo de {MIN_MOTIVO} caracteres
          </Text>
          <Flex gap="2">
            <Button size="xs" variant="ghost" onClick={() => setDescartando(false)}>
              Cancelar
            </Button>
            <Button size="xs" colorPalette="red" disabled={!ok} onClick={() => decidir(a, 'discarded', motivo.trim())}>
              Descartar
            </Button>
          </Flex>
        </Flex>
      </Flex>
    )
  }
  const cs = a.exige_confirmacao_cs
  return (
    <Flex gap="2" justify={cheio ? 'flex-start' : 'flex-end'} flexWrap="wrap">
      <Button size={tamanho} onClick={() => decidir(a, cs ? 'awaiting_cs' : 'approved')}>
        <Icon name="check" size={12} />
        {cs ? 'Aprovar e enviar ao CS' : 'Aprovar'}
      </Button>
      <Button size={tamanho} variant="outline" onClick={() => setDescartando(true)}>
        <Icon name="x" size={12} />
        Descartar
      </Button>
    </Flex>
  )
}

// Texto completo do agente (o "porquê"), com as marcações do back ("▸", "•") como texto corrido
function TextoDoAgente({ texto }) {
  if (!texto) return null
  return (
    <Text textStyle="bodySm" color="fg.support" whiteSpace="pre-line">
      {texto}
    </Text>
  )
}

function CabecalhoSecao({ s, aberta, onAlternar, pendentes, empilhado = false, estilo = 'quadrado' }) {
  const sev = resumoSeveridades(s.severidades)
  // Variação B (coluna estreita), Thiago 23/11/2026: chevron ao lado do título; a contagem embaixo do
  // título; "Causa raiz" alinhada no topo, à direita.
  const nomeDimensao = String(s.titulo ?? '').replace(/^\d+\s*·\s*/, '')
  if (empilhado) {
    // Variação B (coluna estreita) — 3 versões do cabeçalho no comparador "Cabeçalho:" (Thiago, 23/11/2026).
    // Em todas: chevron ao lado do título; "Causa raiz" no topo, à direita; aberta = fundo bg.subtle
    // (separa o título dos itens, que ficam no branco do painel); hover um tom acima (bg.muted).
    const chevron = <Icon name="chevron-right" size={16} color="fg.muted" flexShrink={0} mt="4px" transform={aberta ? 'rotate(90deg)' : undefined} transition="transform 0.15s" />
    const nAcoes = `${pendentes} ${pendentes === 1 ? 'ação' : 'ações'}`
    const nome = (
      <Text textStyle="body" color="fg.heading" lineHeight="1.35">
        <Text as="span" fontWeight="500">
          {nomeDimensao}
        </Text>
      </Text>
    )
    const pontos = (
      <Flex align="center" gap="3" flexWrap="wrap" textStyle="caption" color="fg.muted">
        <Text as="span" color="fg.support">
          {nAcoes}
        </Text>
        {sev.map((x) => (
          <Flex as="span" key={x.chave} align="center" gap="1">
            <Box w="6px" h="6px" borderRadius="full" bg={`intent.${SEVERIDADE[x.chave].tone}.solid`} />
            {x.texto}
          </Flex>
        ))}
      </Flex>
    )
    let corpo
    if (estilo === 'sobretitulo') {
      // 2 · Sobretítulo: "DIMENSÃO 2" pequeno em cima, o nome no meio, a contagem embaixo
      corpo = (
        <Flex align="flex-start" gap="2" minW={0}>
          {chevron}
          <Flex direction="column" gap="1" minW={0}>
            <Text textStyle="micro" color="fg.muted" textTransform="uppercase" letterSpacing="0.06em">
              <Text as="span" fontWeight="600">
                Dimensão {s.dimensao}
              </Text>
            </Text>
            {nome}
            <Box mt="0.5">{pontos}</Box>
          </Flex>
        </Flex>
      )
    } else if (estilo === 'barra') {
      // 3 · Barra: número e nome numa linha; embaixo, uma barrinha com a proporção das gravidades
      const total = sev.reduce((t, x) => t + x.n, 0) || 1
      corpo = (
        <Flex align="flex-start" gap="2" minW={0} flex="1">
          {chevron}
          <Flex direction="column" gap="2" minW={0} flex="1">
            <Text textStyle="body" color="fg.heading" lineHeight="1.35">
              <Text as="span" color="fg.muted" fontVariantNumeric="tabular-nums">
                {s.dimensao}
              </Text>
              <Text as="span" color="fg.subtle" mx="1.5">
                ·
              </Text>
              <Text as="span" fontWeight="500">
                {nomeDimensao}
              </Text>
            </Text>
            <Flex align="center" gap="2.5">
              <Flex flex="1" maxW="160px" h="6px" borderRadius="full" overflow="hidden" gap="2px" bg="bg.muted" title={sev.map((x) => x.texto).join(' · ')}>
                {sev.map((x) => (
                  <Box key={x.chave} h="100%" w={`${(x.n / total) * 100}%`} bg={`intent.${SEVERIDADE[x.chave].tone}.solid`} />
                ))}
              </Flex>
              <Text textStyle="caption" color="fg.support" whiteSpace="nowrap">
                {nAcoes}
              </Text>
            </Flex>
          </Flex>
        </Flex>
      )
    } else {
      // 1 · Número em quadrado (a versão aprovada antes): o número separado num quadradinho
      corpo = (
        <Flex align="flex-start" gap="2.5" minW={0}>
          {chevron}
          <Flex align="center" justify="center" w="24px" h="24px" flexShrink={0} borderRadius="l1" bg={aberta ? 'bg.panel' : 'bg.subtle'} borderWidth="1px" borderColor="border.subtle" textStyle="label" color="fg.support" fontVariantNumeric="tabular-nums">
            {s.dimensao}
          </Flex>
          <Flex direction="column" gap="1.5" minW={0} pt="2px">
            {nome}
            {pontos}
          </Flex>
        </Flex>
      )
    }
    return (
      <Flex as="button" type="button" onClick={onAlternar} aria-expanded={aberta} w="100%" align="flex-start" justify="space-between" gap="3" px="4" py="3.5" textAlign="left" bg={aberta ? 'bg.subtle' : undefined} _hover={{ bg: aberta ? 'bg.muted' : 'bg.subtle' }}>
        {corpo}
        {s.causa_raiz && (
          <Box flexShrink={0}>
            <Tag tone="severe" variant="solid" bg="red.700" label="Causa raiz" size="sm" />
          </Box>
        )}
      </Flex>
    )
  }
  return (
    <Flex as="button" type="button" onClick={onAlternar} aria-expanded={aberta} w="100%" align="center" justify="space-between" gap="3" px="4" py="3" textAlign="left" _hover={{ bg: 'bg.subtle' }}>
      <Flex align="center" gap="2.5" minW={0} flexWrap="wrap">
        <Icon name="chevron-right" size={16} color="fg.muted" transform={aberta ? 'rotate(90deg)' : undefined} transition="transform 0.15s" />
        <Text textStyle="itemName" color="fg.heading">
          {s.titulo}
        </Text>
        {/* Causa raiz: etiqueta cheia vermelha, igual ao Prontuário (no homolog aqui é amarela) */}
        {s.causa_raiz && <Tag tone="severe" variant="solid" bg="red.700" label="Causa raiz" size="sm" />}
      </Flex>
      <Flex align="center" gap="3" flexShrink={0}>
        <Text textStyle="caption" color="fg.muted" display={{ base: 'none', md: 'block' }}>
          {sev.map((x) => x.texto).join(' · ')}
        </Text>
        <Text textStyle="caption" fontWeight="600" color="fg.heading" whiteSpace="nowrap">
          {pendentes} {pendentes === 1 ? 'ação' : 'ações'}
        </Text>
      </Flex>
    </Flex>
  )
}

// ── Variação A · Lista (abre na própria linha) ───────────────────────────────
function LinhaA({ a, ...dec }) {
  const [aberta, setAberta] = useState(false)
  const { resumo, detalhe } = partes(a)
  return (
    <Box px="4" py="3" borderTopWidth="1px" borderColor="border.subtle">
      <Grid templateColumns={{ base: '1fr', md: 'minmax(0, 1fr) auto' }} gap={{ base: '2', md: '4' }} alignItems="start">
        <Box minW={0}>
          <Etiquetas a={a} />
          <Text textStyle="body" fontWeight="600" color="fg.heading" mt="1.5" lineClamp={2}>
            {resumo}
          </Text>
          <Flex align="center" gap="3" mt="1" flexWrap="wrap">
            <Destino a={a} />
            {detalhe && (
              <Flex as="button" type="button" onClick={() => setAberta((v) => !v)} align="center" gap="0.5" textStyle="caption" fontWeight="600" color="fg.link" aria-expanded={aberta}>
                {aberta ? 'Ocultar o porquê' : 'Ver o porquê'}
                <Icon name="chevron-down" size={12} transform={aberta ? 'rotate(180deg)' : undefined} />
              </Flex>
            )}
          </Flex>
        </Box>
        <Decisao a={a} {...dec} />
      </Grid>
      {aberta && (
        <Box mt="3" p="3" bg="bg.subtle" borderRadius="l2">
          <TextoDoAgente texto={detalhe} />
        </Box>
      )}
    </Box>
  )
}

function VariacaoLista({ secoes, filtro, ...dec }) {
  const [abertas, setAbertas] = useState(() => new Set([secoes[0]?.dimensao]))
  const alternar = (n) => setAbertas((s) => (s.has(n) ? new Set([...s].filter((x) => x !== n)) : new Set([...s, n])))
  return (
    <Flex direction="column" gap="3">
      {secoes.map((s) => (
        <Box key={s.dimensao} layerStyle="panel" overflow="hidden">
          <CabecalhoSecao s={s} aberta={abertas.has(s.dimensao)} onAlternar={() => alternar(s.dimensao)} pendentes={s.acoes.length} />
          {abertas.has(s.dimensao) &&
            s.grupos.map((g) => (
              <Box key={g.id}>
                {g.titulo && (
                  <Flex align="center" gap="2" px="4" pt="3" pb="1" borderTopWidth="1px" borderColor="border.subtle" bg="bg.subtle">
                    <Text textStyle="label" color="fg.support">
                      {g.titulo}
                    </Text>
                    {g.juntas && <Tag tone="info" icon="workflow" label="Executar junto" size="sm" title="Ações da mesma página: fazer de uma vez." />}
                  </Flex>
                )}
                {g.acoes.map((a) => (
                  <LinhaA key={a.id} a={a} filtro={filtro} {...dec} />
                ))}
              </Box>
            ))}
        </Box>
      ))}
    </Flex>
  )
}

// ── Variação B · Leitura (lista à esquerda, painel ao lado) ──────────────────
// Ajustes do Thiago (23/11/2026):
//   1. na lista, no lugar de "vai para…", a PÁGINA (ou template / site inteiro) onde a ação acontece;
//   2. painel com mais detalhes: onde (com link para abrir a página e a lista de páginas), para onde vai;
//   3. rolagem: a página rola a lista inteira; o card de detalhe tem a altura do próprio texto e fica
//      preso no topo (sticky, 16px). Testamos limitar a rolagem ao fim do card e o Thiago preferiu este.
// Altura máxima do card = tela − barra do topo (56px) − 16px em cima − 16px embaixo; passando disso,
// o "porquê" rola por dentro e a decisão fica fixa no rodapé.
const ALTURA_MAX_B = 'calc(100dvh - 56px - 32px)'

function Onde({ a, ...rest }) {
  const o = onde(a)
  return (
    <Flex align="center" gap="1" textStyle="caption" color="fg.muted" minW={0} {...rest}>
      <Icon name={o.icone} size={12} style={{ flexShrink: 0 }} />
      <Text as="span" truncate title={o.texto}>
        {o.texto}
      </Text>
    </Flex>
  )
}

function ItemB({ a, ativo, onClick, decidida }) {
  const ref = useRef(null)
  // Ao pular sozinha para a próxima, a lista acompanha
  useEffect(() => {
    if (ativo) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [ativo])
  const s = SEVERIDADE[a.severidade] ?? SEVERIDADE.low
  const dec = decidida ? ESTADO[decidida] : null
  return (
    <Flex
      ref={ref}
      as="button"
      type="button"
      onClick={onClick}
      aria-current={ativo || undefined}
      w="100%"
      gap="2.5"
      align="flex-start"
      px="4"
      py="2.5"
      textAlign="left"
      borderTopWidth="1px"
      borderColor="border.subtle"
      borderLeftWidth="3px"
      borderLeftColor={ativo ? 'accent.500' : 'transparent'}
      // selecionado: bg.muted (shell.200), um tom acima do hover e do título aberto (bg.subtle, shell.100)
      bg={ativo ? 'bg.muted' : 'transparent'}
      _hover={{ bg: ativo ? 'bg.muted' : 'bg.subtle' }}
    >
      <Box w="8px" h="8px" mt="6px" borderRadius="full" bg={`intent.${s.tone}.solid`} flexShrink={0} title={s.rotulo} opacity={decidida ? 0.4 : 1} />
      <Box minW={0} flex="1" opacity={decidida ? 0.55 : 1}>
        <Text textStyle="bodySm" fontWeight={ativo ? '600' : '400'} color="fg.heading" lineClamp={2}>
          {tituloCurto(a)}
        </Text>
        <Onde a={a} mt="0.5" />
      </Box>
      {dec && <Tag tone={dec.tone} label={dec.rotulo} size="sm" />}
    </Flex>
  )
}

// Onde a ação acontece: página principal com link + as outras páginas citadas
const LIMITE_PAGINAS = 5
function BlocoOnde({ a }) {
  const o = onde(a)
  const url = urlDaAcao(a)
  const { lista, omitidas } = paginasDaAcao(a)
  const [todas, setTodas] = useState(false)
  const varias = lista.length > 1
  const visiveis = todas ? lista : lista.slice(0, LIMITE_PAGINAS)
  return (
    <Box p="3" bg="bg.subtle" borderRadius="l2">
      <Flex align="center" justify="space-between" gap="3">
        <Flex align="center" gap="2" minW={0}>
          <Icon name={o.icone} size={16} color="fg.muted" style={{ flexShrink: 0 }} />
          <Text textStyle="bodySm" fontWeight="600" color="fg.heading" truncate title={o.texto}>
            {o.texto}
          </Text>
        </Flex>
        {url && !varias && (
          <Flex as="a" href={url} target="_blank" rel="noreferrer" align="center" gap="1" textStyle="caption" fontWeight="600" color="fg.link" flexShrink={0} _hover={{ textDecoration: 'underline' }}>
            Abrir no site
            <Icon name="external-link" size={12} />
          </Flex>
        )}
      </Flex>
      {varias && (
        <Box as="ul" mt="2" pl="6" listStyleType="none">
          {visiveis.map((c, i) => (
            <Text as="li" key={`${c}-${i}`} textStyle="caption" color="fg.support" truncate title={c}>
              {c}
            </Text>
          ))}
          {(lista.length > LIMITE_PAGINAS || omitidas > 0) && (
            <Flex as="li" gap="3" mt="1" textStyle="caption">
              {lista.length > LIMITE_PAGINAS && (
                <Box as="button" type="button" onClick={() => setTodas((v) => !v)} fontWeight="600" color="fg.link" _hover={{ textDecoration: 'underline' }}>
                  {todas ? 'Mostrar menos' : `Ver todas as ${lista.length}`}
                </Box>
              )}
              {omitidas > 0 && (todas || lista.length <= LIMITE_PAGINAS) && <Text color="fg.muted">e mais {omitidas} que a auditoria não listou</Text>}
            </Flex>
          )}
        </Box>
      )}
    </Box>
  )
}

function VariacaoLeitura({ secoes, decisoes, cabecalho, ...dec }) {
  const todas = secoes.flatMap((s) => s.acoes)
  const [ativaId, setAtivaId] = useState(todas[0]?.id)
  const ativa = todas.find((a) => a.id === ativaId) ?? todas[0]
  // Depois de decidir, pula para a próxima ainda sem decisão (triagem rápida)
  const proxima = (atual) => {
    const i = todas.findIndex((a) => a.id === atual.id)
    return [...todas.slice(i + 1), ...todas.slice(0, i)].find((a) => !decisoes[a.id] && a.id !== atual.id)
  }
  const decidir = (a, estado, motivo) => {
    dec.decidir(a, estado, motivo)
    const p = proxima(a)
    if (p) setTimeout(() => setAtivaId(p.id), 350)
  }
  const [fechadas, setFechadas] = useState(() => new Set(secoes.slice(1).map((s) => s.dimensao)))
  const alternar = (n) => setFechadas((s) => (s.has(n) ? new Set([...s].filter((x) => x !== n)) : new Set([...s, n])))
  // A ativa sempre fica com a seção aberta (o pulo automático pode cair em outra dimensão)
  useEffect(() => {
    if (ativa && fechadas.has(ativa.dimensao)) setFechadas((s) => new Set([...s].filter((x) => x !== ativa.dimensao)))
  }, [ativa?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const { resumo, detalhe } = ativa ? partes(ativa) : {}
  return (
    <Grid templateColumns={{ base: '1fr', lg: 'minmax(300px, 2fr) 3fr' }} gap="4" alignItems="start">
      <Box layerStyle="panel" overflow="hidden">
        {secoes.map((s) => (
          <Box key={s.dimensao} borderTopWidth="1px" borderColor="border.subtle" _first={{ borderTopWidth: 0 }}>
            <CabecalhoSecao s={s} aberta={!fechadas.has(s.dimensao)} onAlternar={() => alternar(s.dimensao)} pendentes={s.acoes.length} empilhado estilo={cabecalho} />
            {!fechadas.has(s.dimensao) && s.acoes.map((a) => <ItemB key={a.id} a={a} ativo={a.id === ativa?.id} decidida={decisoes[a.id]?.estado} onClick={() => setAtivaId(a.id)} />)}
          </Box>
        ))}
      </Box>
      {ativa && (
        <Flex layerStyle="panel" direction="column" position={{ lg: 'sticky' }} top="4" maxH={{ lg: ALTURA_MAX_B }} overflow="hidden">
          {/* topo fixo, em 3 grupos com respiro entre eles (Thiago, 23/11/2026):
              1. contexto (dimensão + etiquetas) · 2. o quê (título) · 3. onde + para onde vai */}
          <Flex direction="column" gap="4" px={{ base: '4', md: '6' }} pt={{ base: '4', md: '6' }} pb="5" borderBottomWidth="1px" borderColor="border.subtle">
            <Flex direction="column" gap="2">
              <Text textStyle="caption" color="fg.muted">
                Dimensão {ativa.dimensao} · {ativa.dimensao_nome}
              </Text>
              <Etiquetas a={ativa} />
            </Flex>
            <Text as="h3" textStyle="sectionTitle" color="fg.heading">
              {resumo}
            </Text>
            <Flex direction="column" gap="2.5">
              <BlocoOnde key={ativa.id} a={ativa} />
              <Destino a={ativa} />
            </Flex>
          </Flex>
          {/* meio: o porquê, rola por dentro */}
          <Box flex="1" minH="80px" overflowY="auto" px={{ base: '4', md: '6' }} py="5">
            {/* mesmo título de seção do "O que foi encontrado" do Prontuário (TituloSecao) */}
            <Text as="h4" textStyle="label" color="fg.heading" fontWeight="700" mb="2">
              Por que esta ação existe
            </Text>
            {detalhe ? <TextoDoAgente texto={detalhe} /> : <Text textStyle="bodySm" color="fg.muted">Sem explicação além do resumo.</Text>}
          </Box>
          {/* rodapé fixo: decisão */}
          <Box px={{ base: '4', md: '6' }} py="4" borderTopWidth="1px" borderColor="border.subtle">
            <Decisao key={ativa.id} a={ativa} decisoes={decisoes} {...dec} decidir={decidir} tamanho="sm" cheio />
          </Box>
        </Flex>
      )}
    </Grid>
  )
}

// ── tela ─────────────────────────────────────────────────────────────────────
function Vazio({ titulo, descricao }) {
  return (
    <Flex direction="column" align="center" justify="center" gap="1" minH="140px" layerStyle="panel" borderStyle="dashed" px="4" textAlign="center">
      <Text textStyle="bodySm" fontWeight="600" color="fg.heading">
        {titulo}
      </Text>
      <Text textStyle="caption" color="fg.muted">
        {descricao}
      </Text>
    </Flex>
  )
}

export function FilaDeAcoes({ dados, variacao = 'leitura', cabecalho = 'quadrado' }) {
  const [filtro, setFiltro] = useState('pendentes')
  const { decisoes, decidir, desfazer } = useDecisoes()

  // Seções com as ações do filtro ativo (pendentes vêm da API; as outras, das decisões feitas na tela)
  const secoes = useMemo(() => {
    const est = FILTROS.find((f) => f.chave === filtro)?.estado
    return (dados?.secoes ?? [])
      .map((s) => {
        const grupos = (s.blocos ?? [])
          .map((b) => ({
            id: b.id ?? `${s.dimensao}-${b.prioridade}`,
            titulo: b.titulo ? partes({ descricao: b.titulo }).resumo : null,
            juntas: b.tipo === 'mandatory_package' && (b.acoes?.length ?? 0) > 1,
            // Na lista "Pendentes", as decididas continuam à vista (com "Desfazer") até trocar de filtro
            acoes: (b.acoes ?? []).filter((a) => (filtro === 'pendentes' ? a.estado === 'pending' : estadoDe(a, decisoes) === est)),
          }))
          .filter((g) => g.acoes.length)
        const acoes = grupos.flatMap((g) => g.acoes)
        return { ...s, grupos, acoes, causa_raiz: acoes.some((a) => a.causa_raiz) }
      })
      .filter((s) => s.acoes.length)
  }, [dados, filtro, decisoes])

  // Contagens: as da API ± as decisões feitas na tela
  const contagens = useMemo(() => {
    const c = { ...(dados?.resumo ?? {}) }
    for (const d of Object.values(decisoes)) {
      c.pendentes -= 1
      const f = FILTROS.find((x) => x.estado === d.estado)
      if (f) c[f.chave] = (c[f.chave] ?? 0) + 1
    }
    return c
  }, [dados, decisoes])

  const total = secoes.reduce((t, s) => t + s.acoes.length, 0)
  const props = { secoes, filtro, decisoes, decidir, desfazer }

  return (
    <Flex direction="column" gap="4">
      <Box layerStyle="panel" p={{ base: '4', md: '6' }}>
        <Flex align="baseline" justify="space-between" gap="3" flexWrap="wrap" mb="1">
          <Text as="h2" textStyle="sectionTitle" color="fg.heading">
            Fila de ações
          </Text>
        </Flex>
        <Text textStyle="caption" color="fg.muted" mb="4">
          Leia cada ação e decida se faz sentido fazer. Ao aprovar, a ação de conteúdo vai para a aba Conteúdo e as outras vão para a Fila Front-end.
        </Text>
        <Filtros contagens={contagens} ativo={filtro} onChange={setFiltro} />
      </Box>

      {total === 0 ? (
        filtro === 'pendentes' ? (
          <Vazio titulo="Nenhuma ação pendente" descricao="Tudo o que a auditoria apontou já foi decidido." />
        ) : (
          <Vazio titulo={`Nenhuma ação em "${FILTROS.find((f) => f.chave === filtro)?.rotulo}" nesta tela`} descricao="No protótipo só existem as pendentes; aprove ou descarte uma para vê-la aqui." />
        )
      ) : variacao === 'leitura' ? (
        <VariacaoLeitura key={filtro} {...props} cabecalho={cabecalho} />
      ) : (
        <VariacaoLista key={filtro} {...props} />
      )}
    </Flex>
  )
}
