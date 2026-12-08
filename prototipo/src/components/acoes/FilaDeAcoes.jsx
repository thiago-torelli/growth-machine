import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, Checkbox, Flex, Grid, Menu, Portal, Text, Textarea, Tooltip } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { menuContent, menuItem, menuItemSelected } from '../project/menuStyles.js'
import { ESTADO, FILTROS, MIN_MOTIVO, SEVERIDADE, dataBR, destino, filtroDoEstado, mesCurto, mesExtenso, onde, paginasDaAcao, partes, resumoSeveridades, tituloCurto, urlDaAcao } from './regras.js'

// Fila de Ações — redesenho (Thiago, 23/11/2026). Sem Figma: segue as regras e os dados do homolog
// (docs/fila-de-acoes-inventario.md) e a direção aprovada:
//   1. cada ação em 2–3 linhas (o que fazer, onde, para onde vai); o texto do agente abre só se quiser;
//   2. Aprovar e Descartar sempre à vista;
//   3. mostra para onde a ação vai ao ser aprovada (Conteúdo · Fila de Execução · CS com o cliente);
//   4. gravidade com um nome só; o cabeçalho da seção mostra TODAS as gravidades.
// Variação escolhida (Thiago, 23/11/2026): B · Leitura — lista à esquerda, leitura e decisão no painel ao lado.
// (A variação A · Lista, que abria a ação na própria linha, foi apagada em 27/11/2026.)
// No protótipo, Aprovar/Descartar só mudam o estado na tela (nada é salvo).

// ── estado das decisões ──────────────────────────────────────────────────────
// Fica no App (e não aqui dentro) para a aba Conteúdo ver as ações de conteúdo aprovadas na Fila
// (Thiago, 30/11/2026: a ação só entra em Conteúdo depois de aprovada aqui).
export function useDecisoes() {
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

// ── ordenação das seções (Thiago, 25/11/2026; o homolog não tem) ─────────────
// "Mais críticas primeiro" (padrão): mais Críticas → mais Altas → mais Médias → mais Baixas; empate pelo
// número da dimensão. Conta só as ações do filtro ativo. "Dimensão": 1 a 10, igual ao Prontuário.
const ORDENS = [
  { valor: 'criticas', rotulo: 'Mais críticas primeiro', apoio: 'Seções com mais ações críticas no topo' },
  { valor: 'dimensao', rotulo: 'Dimensão (1 a 10)', apoio: 'Mesma ordem do Prontuário' },
]
const PESO_SEVERIDADE = ['critical', 'high', 'medium', 'low']
function ordenarSecoes(secoes, ordem) {
  const porDimensao = (a, b) => a.dimensao - b.dimensao
  if (ordem === 'dimensao') return [...secoes].sort(porDimensao)
  const contar = (s) => PESO_SEVERIDADE.map((k) => s.acoes.filter((a) => a.severidade === k).length)
  return [...secoes].sort((a, b) => {
    const ca = contar(a)
    const cb = contar(b)
    for (let i = 0; i < ca.length; i++) if (ca[i] !== cb[i]) return cb[i] - ca[i]
    return porDimensao(a, b)
  })
}

function Ordenar({ valor, onChange }) {
  const atual = ORDENS.find((o) => o.valor === valor) ?? ORDENS[0]
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }} onSelect={(d) => onChange(d.value)}>
      <Menu.Trigger asChild>
        <Flex
          as="button"
          type="button"
          align="center"
          gap="1.5"
          h="36px"
          px="3"
          bg="bg.panel"
          borderWidth="1px"
          borderColor="border"
          borderRadius="l2"
          textStyle="bodySm"
          transitionProperty="background-color, border-color"
          transitionDuration="fast"
          _hover={{ bg: 'bg.subtle', borderColor: 'border.emphasized' }}
        >
          <Icon name="arrow-up-down" size={14} color="fg.muted" />
          <Text as="span" color="fg.muted">
            Ordenar:
          </Text>
          <Text as="span" color="fg.heading" fontWeight="600">
            {atual.rotulo}
          </Text>
          <Icon name="chevron-down" size={14} color="fg.muted" />
        </Flex>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content {...menuContent} minW="260px">
            {ORDENS.map((o) => {
              const sel = o.valor === atual.valor
              return (
                <Menu.Item key={o.valor} value={o.valor} {...menuItem} {...(sel ? menuItemSelected : {})}>
                  <Box flex="1" minW={0} lineHeight="1.3">
                    <Text textStyle="body" lineHeight="1.3" fontWeight={sel ? '600' : '400'} color="fg">
                      {o.rotulo}
                    </Text>
                    <Text textStyle="caption" lineHeight="1.3" color="fg.muted">
                      {o.apoio}
                    </Text>
                  </Box>
                  {sel && <Icon name="check" size={16} color="accent.solid" />}
                </Menu.Item>
              )
            })}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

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

// `veioComoDica` (Thiago, 08/12/2026, cabeçalho do detalhe da Fila): a etiqueta "Referente à análise anterior"
// vira só um ícone ⓘ ao lado da gravidade, com o texto numa dica ao passar o mouse.
export function Etiquetas({ a, veioComoDica = false, flexWrap = 'wrap' }) {
  const veio = mesExtenso(a.veio_de?.reference_month)
  return (
    <Flex gap="1.5" flexWrap={flexWrap} align="center">
      <Severidade a={a} />
      {a.macroatividade && <Tag tone="neutral" label="Recorrente" size="sm" title="O mesmo problema aparece em várias páginas: tratar no template." />}
      {veio && !veioComoDica && <Tag tone="neutral" label={`Referente à análise anterior: ${veio}`} size="sm" title="Ação que ficou pendente de uma análise anterior." />}
      {veio && veioComoDica && <DicaVeio texto={`Referente à análise anterior: ${veio}. Ação que ficou pendente de uma análise anterior.`} />}
    </Flex>
  )
}

function DicaVeio({ texto }) {
  return (
    <Tooltip.Root openDelay={150} closeDelay={50} positioning={{ placement: 'top' }}>
      <Tooltip.Trigger asChild>
        <Box as="span" display="inline-flex" color="fg.muted" cursor="help" tabIndex={0} aria-label={texto} _hover={{ color: 'fg.heading' }}>
          <Icon name="info" size={14} />
        </Box>
      </Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Content maxW="260px" textStyle="caption">
            {texto}
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  )
}

// Aprovar / Descartar (com motivo obrigatório na própria linha, como no homolog)
// comDestino: mostra "Ao aprovar, vai para…" ao lado dos botões (Thiago, 27/11/2026)
function Decisao({ a, decisoes, decidir, desfazer, tamanho = 'xs', cheio = false, comDestino = false }) {
  const [descartando, setDescartando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const dec = decisoes[a.id]
  if (dec) {
    const e = ESTADO[dec.estado]
    return (
      <Flex align="center" gap="2" flexWrap="wrap" justify={cheio ? 'flex-start' : 'flex-end'}>
        <Tag tone={e.tone} label={e.rotulo} size="sm" />
        {(dec.estado === 'approved' || dec.estado === 'awaiting_cs') && (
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
    <Flex gap="2" justify={cheio ? 'flex-start' : 'flex-end'} align="center" flexWrap="wrap">
      <Button size={tamanho} onClick={() => decidir(a, cs ? 'awaiting_cs' : 'approved')}>
        <Icon name="check" size={12} />
        {cs ? 'Aprovar e enviar ao CS' : 'Aprovar'}
      </Button>
      <Button size={tamanho} variant="outline" onClick={() => setDescartando(true)}>
        <Icon name="x" size={12} />
        Descartar
      </Button>
      {comDestino && (
        <Box ml="2">
          <Destino a={a} />
        </Box>
      )}
    </Flex>
  )
}

// ── "Por que" das ações de CONTEÚDO, organizado por termo (Thiago, 25/11/2026) ───────────────
// Antes o texto vinha corrido. Agora cada termo é um bloco, separado por divisória, com hierarquia:
//   termo + decisão + gravidade  →  frase do back  →  Na SERP / Cobertura  →  lacunas  →  leitura do agente.
// Os dados estruturados vêm de payload.termos (decisão, gravidade, lacunas, justificativa); as frases
// "A página…", "Situação:" e "Cobertura semântica:" vêm do trecho do termo na própria descrição, sem reescrever.
// Rótulos da decisão = os do homolog (caixa "N textos nesta página").
const DECISAO_TERMO = { gerar_novo: 'Criar página', complementar: 'Complementar', ajustar: 'Ajustar', refazer: 'Refazer', manter: 'Manter' }
const SEV_LACUNA = { critica: 'critical', alta: 'high', media: 'medium', baixa: 'low' }

function trechosPorTermo(detalhe) {
  const mapa = {}
  for (const bloco of String(detalhe ?? '').split(/\n(?=▸ )/)) {
    const [primeira, ...resto] = bloco.trim().split('\n')
    if (!primeira?.startsWith('▸ ')) continue
    const corpo = resto.join('\n')
    const intro = resto.find((l) => l.trim() && !/^(Situação|Cobertura semântica|O que a SERP|Agente):?/.test(l.trim()) && !l.trim().startsWith('•'))
    mapa[primeira.slice(2).trim()] = {
      intro: intro?.trim(),
      situacao: corpo.match(/^Situação:\s*(.+)$/m)?.[1]?.trim(),
      cobertura: corpo.match(/^Cobertura semântica:\s*(.+)$/m)?.[1]?.trim(),
    }
  }
  return mapa
}

function SubtituloPorque({ children, extra }) {
  return (
    <Flex align="baseline" gap="2" mb="1.5">
      <Text textStyle="caption" color="fg.muted">
        <Text as="span" fontWeight="600">
          {children}
        </Text>
      </Text>
      {extra && (
        <Text textStyle="caption" color="fg.subtle">
          {extra}
        </Text>
      )}
    </Flex>
  )
}

function TermoConteudo({ t, trecho }) {
  const sev = SEVERIDADE[t.severidade]
  const lacunas = t.lacunas ?? []
  const coberturaCritica = /crítica/i.test(trecho?.cobertura ?? '')
  return (
    <Flex direction="column" gap="4">
      {/* 1. o termo, com a decisão e a gravidade dele */}
      <Flex direction="column" gap="2">
        <Text textStyle="body" color="fg.heading" lineHeight="1.35">
          <Text as="span" fontWeight="600">
            {t.termo}
          </Text>
        </Text>
        <Flex gap="1.5" flexWrap="wrap">
          {DECISAO_TERMO[t.decisao] && <Tag tone="neutral" label={DECISAO_TERMO[t.decisao]} size="sm" title="Decisão para este termo" />}
          {sev && <Tag tone={sev.tone} label={sev.rotulo} dot size="sm" />}
        </Flex>
        {trecho?.intro && (
          <Text textStyle="bodySm" color="fg.support">
            {trecho.intro}
          </Text>
        )}
      </Flex>

      {/* 2. os números: posição na SERP e cobertura */}
      {(trecho?.situacao || trecho?.cobertura) && (
        <Grid templateColumns="max-content 1fr" columnGap="4" rowGap="1.5" p="3" bg="bg.subtle" borderRadius="l2" textStyle="bodySm">
          {trecho.situacao && (
            <>
              <Text color="fg.muted">Na SERP</Text>
              <Text color="fg.heading">{trecho.situacao}</Text>
            </>
          )}
          {trecho.cobertura && (
            <>
              <Text color="fg.muted">Cobertura semântica</Text>
              <Text color={coberturaCritica ? 'intent.danger.fg' : 'fg.heading'}>
                <Text as="span" fontWeight="600">
                  {trecho.cobertura}
                </Text>
              </Text>
            </>
          )}
        </Grid>
      )}

      {/* 3. o que falta na página, cada lacuna com a gravidade e a sugestão */}
      {lacunas.length > 0 && (
        <Box>
          <SubtituloPorque extra={`${lacunas.length} ${lacunas.length === 1 ? 'ponto' : 'pontos'}`}>O que a SERP cobre e esta página não</SubtituloPorque>
          <Flex as="ul" direction="column" listStyleType="none">
            {lacunas.map((l, i) => {
              const s = SEVERIDADE[SEV_LACUNA[l.severidade]] ?? SEVERIDADE.low
              return (
                <Flex as="li" key={i} gap="2.5" py="2.5" borderTopWidth={i ? '1px' : 0} borderColor="border.subtle">
                  <Box w="8px" h="8px" mt="6px" borderRadius="full" bg={`intent.${s.tone}.solid`} flexShrink={0} title={s.rotulo} />
                  <Box minW={0}>
                    <Text textStyle="bodySm" color="fg.heading">
                      <Text as="span" fontWeight="600">
                        {l.tema}
                      </Text>
                    </Text>
                    {l.sugestao && (
                      <Flex gap="1.5" mt="0.5" align="flex-start">
                        <Icon name="arrow-right" size={12} color="fg.muted" mt="4px" flexShrink={0} />
                        <Text textStyle="bodySm" color="fg.support">
                          {l.sugestao}
                        </Text>
                      </Flex>
                    )}
                  </Box>
                </Flex>
              )
            })}
          </Flex>
        </Box>
      )}

      {/* 4. a leitura do agente */}
      {t.justificativa && (
        <Box>
          <SubtituloPorque>Leitura do agente</SubtituloPorque>
          <Text textStyle="bodySm" color="fg.support">
            {t.justificativa}
          </Text>
        </Box>
      )}
    </Flex>
  )
}

function PorqueConteudo({ a, detalhe }) {
  const termos = a.payload?.termos ?? []
  const trechos = trechosPorTermo(detalhe)
  return (
    <Box>
      {termos.length > 1 && (
        <Text textStyle="caption" color="fg.muted" mb="3">
          {termos.length} termos nesta página
        </Text>
      )}
      {termos.map((t, i) => (
        <Box key={t.termo} pt={i ? '5' : 0} mt={i ? '5' : 0} borderTopWidth={i ? '1px' : 0} borderColor="border">
          <TermoConteudo t={t} trecho={trechos[t.termo]} />
        </Box>
      ))}
    </Box>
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

function CabecalhoSecao({ s, aberta, onAlternar, pendentes, empilhado = false, preso = false }) {
  const sev = resumoSeveridades(s.severidades)
  // Variação B (coluna estreita), Thiago 23/11/2026: chevron ao lado do título; a contagem embaixo do
  // título; "Causa raiz" alinhada no topo, à direita.
  const nomeDimensao = String(s.titulo ?? '').replace(/^\d+\s*·\s*/, '')
  if (empilhado) {
    // Variação B (coluna estreita): chevron ao lado do título; "Causa raiz" no topo, à direita; fundo bg.subtle sempre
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
      // gap 12 → 10px (Thiago, 08/12/2026): ajuda a contagem caber numa linha só
      <Flex align="center" columnGap="2.5" rowGap="1" flexWrap="wrap" textStyle="caption" color="fg.muted">
        {/* Total de ações em semibold, para ter mais peso (Thiago, 25/11/2026) */}
        <Text as="span" color="fg.support" fontWeight="600">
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
    // Cabeçalho escolhido: 2 · Sobretítulo (Thiago, 25/11/2026). "DIMENSÃO 2" pequeno em cima, o nome
    // no meio, a contagem embaixo. As versões 1 · Quadrado e 3 · Barra foram removidas.
    const corpo = (
      <Flex align="flex-start" gap="2" minW={0}>
        {chevron}
        <Flex direction="column" gap="1" minW={0}>
          <Text textStyle="micro" color="fg.muted" textTransform="uppercase" letterSpacing="0.06em">
            <Text as="span" fontWeight="600">
              Dimensão {s.dimensao}
            </Text>
          </Text>
          {nome}
        </Flex>
      </Flex>
    )
    // A contagem ("54 ações · 22 críticas · 22 médias · 10 baixas") fica FORA da coluna do título e usa a
    // largura toda do cabeçalho, inclusive embaixo da "Causa raiz" (Thiago, 08/12/2026: as "10 baixas"
    // quebravam para uma 2ª linha). Recuo de 24px = chevron (16px) + gap (8px), alinhada ao título.
    return (
      <Flex as="button" type="button" onClick={onAlternar} aria-expanded={aberta} w="100%" direction="column" gap="1.5" px="4" py="3.5" textAlign="left"
        // fundo bg.subtle aberta OU fechada (Thiago, 25/11/2026): separa as dimensões dos itens de ação,
        // que ficam no branco do painel. Hover um tom acima (bg.muted).
        bg="bg.subtle"
        // preso no topo (SecaoB): vira o "topo do card", com borda e cantos redondos iguais aos do painel
        // preso: a borda cai em cima da borda do card, por isso a mesma cor dela (border.emphasized desde 08/12/2026)
        {...(preso ? { borderWidth: '1px', borderBottomWidth: 0, borderColor: 'border.emphasized', borderTopRadius: 'l3' } : {})}
        _hover={{ bg: 'bg.muted' }}>
        <Flex w="100%" align="flex-start" justify="space-between" gap="3">
          {corpo}
          {s.causa_raiz && (
            <Box flexShrink={0}>
              <Tag tone="severe" variant="solid" bg="red.700" label="Causa raiz" size="sm" />
            </Box>
          )}
        </Flex>
        <Box pl="6">{pontos}</Box>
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

// Abrir/fechar a seção com a MESMA animação das dimensões do Prontuário (GavetaLista em
// prontuario/Dimensoes.jsx), pedido do Thiago (25/11/2026): grid-template-rows 0fr ↔ 1fr + opacidade,
// 0,45s. Depois de aberta uma vez, o conteúdo continua montado para não sumir no meio do fechar.
function Gaveta({ aberta, children }) {
  const [jaAbriu, setJaAbriu] = useState(aberta)
  if (aberta && !jaAbriu) setJaAbriu(true)
  return (
    <Box
      display="grid"
      gridTemplateRows={aberta ? '1fr' : '0fr'}
      opacity={aberta ? 1 : 0}
      transition="grid-template-rows 0.45s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease-in-out"
      _motionReduce={{ transition: 'none' }}
      aria-hidden={!aberta}
      inert={!aberta ? true : undefined}
    >
      <Box minH="0" overflow="hidden">
        {jaAbriu && children}
      </Box>
    </Box>
  )
}

// ── Variação B · Leitura (lista à esquerda, painel ao lado) ──────────────────
// Ajustes do Thiago (23/11/2026):
//   1. na lista, no lugar de "vai para…", a PÁGINA (ou template / site inteiro) onde a ação acontece;
//   2. painel com mais detalhes: onde (com link para abrir a página e a lista de páginas), para onde vai;
//   3. rolagem: a página rola a lista inteira; o card de detalhe tem a altura do próprio texto e fica
//      preso no topo (sticky, 16px). Testamos limitar a rolagem ao fim do card e o Thiago preferiu este.
// Altura máxima do card = tela − barra do topo (56px) − 16px em cima − 16px embaixo; passando disso,
// o "porquê" rola por dentro. A decisão vem no fim do texto e rola junto (08/12/2026; antes ficava fixa no rodapé).
const ALTURA_MAX_B = 'calc(100dvh - 56px - 32px)'
// Sombra do cabeçalho do detalhe ao rolar (Thiago, 08/12/2026: "um pouco mais suave" que a `overlay`).
// ⚠️ VALOR NOVO, não existe no tema do homolog: mesma cor das sombras do tema (rgba 5,25,55), menor e mais clara.
// A `overlay` do tema é 0 10px 30px -6px rgba(5, 25, 55, .22).
export const SOMBRA_CABECALHO = '0 4px 12px -4px rgba(5, 25, 55, .12)'

// Quantos textos a ação de conteúdo vai gerar (1 por termo) — o "página · 4 textos" do homolog
const nTextos = (a) => {
  const n = a.payload?.tipo === 'conteudo_por_pagina' ? a.payload.termos?.length ?? 0 : 0
  return n ? `${n} ${n === 1 ? 'texto' : 'textos'}` : null
}

export function Onde({ a, ...rest }) {
  const o = onde(a)
  const textos = nTextos(a)
  return (
    <Flex align="center" gap="1" textStyle="caption" color="fg.muted" minW={0} {...rest}>
      <Icon name={o.icone} size={12} style={{ flexShrink: 0 }} />
      <Text as="span" truncate title={o.texto}>
        {/* "4 textos" na linha do onde (Thiago, 25/11/2026) */}
        {textos ? `${o.texto} · ${textos}` : o.texto}
      </Text>
    </Flex>
  )
}

function ItemB({ a, ativo, onClick, decidida, noGrupo = false, filtro = 'pendentes' }) {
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
      // ao pular para a próxima, o item não pode parar escondido atrás do cabeçalho fixo (~16px + ~95px)
      scrollMarginTop="128px"
      w="100%"
      gap="2.5"
      align="flex-start"
      px="4"
      // no grupo "Executar junto": recuado, à direita da linha que liga as ações
      pl={noGrupo ? `${RECUO_GRUPO}px` : '4'}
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
          {/* no grupo "Executar junto", o "N textos" fica ao lado do título, numa linha só (Thiago, 25/11/2026) */}
          {noGrupo && nTextos(a) && (
            <Text as="span" textStyle="caption" fontWeight="400" color="fg.muted">
              {' '}· {nTextos(a)}
            </Text>
          )}
        </Text>
        {!noGrupo && <Onde a={a} mt="0.5" />}
      </Box>
      {dec ? <Tag tone={dec.tone} label={dec.rotulo} size="sm" /> : <LadoDireito a={a} filtro={filtro} />}
    </Flex>
  )
}

// Fora de Pendentes, à direita do item: "Confirmar se resolveu" (o rótulo do homolog para as Resolvidas
// que esperam o analista) ou a data da última decisão (Thiago, 27/11/2026).
function LadoDireito({ a, filtro }) {
  if (filtro === 'pendentes') return null
  if (a.estado === 'pending_validation') return <Tag tone="warning" label={ESTADO.pending_validation.rotulo} size="sm" />
  const em = a.decidido_em ?? a.historico?.at(-1)?.em
  if (!em) return null
  return (
    <Text textStyle="caption" color="fg.muted" whiteSpace="nowrap" mt="2px" title={dataBR(em, true)}>
      {dataBR(em).slice(0, 5)}
    </Text>
  )
}

// ── Grupos por página na B (Thiago, 25/11/2026) ──────────────────────────────
// A API já junta as ações da MESMA página e ordena a página pela ação mais urgente; por isso uma Baixa
// pode aparecer logo abaixo de uma Média. Agora isso fica visível: toda página com 2+ ações vira um
// GRUPO na lista (cabeçalho com o ícone de página, o caminho e "N ações nesta página"; itens recuados,
// ligados por uma linha à esquerda).
// Quando o back manda ações como pacote obrigatório (`mandatory_package`) = "Executar junto": estão
// LIGADAS e devem ser feitas ao mesmo tempo. Esse trecho da linha fica azul, com um elo de corrente
// entre as ações, e o "Executar junto" aparece numa dica (tooltip) ao passar o mouse na linha azul ou
// no elo — sem etiqueta no cabeçalho (Thiago, 25/11/2026).
// Cada ação continua com a própria seleção e o próprio Aprovar/Descartar, igual ao homolog.
const RECUO_GRUPO = 40 // px — o item começa à direita da linha do grupo
const X_LINHA = 25 // px — centro da linha (alinhado ao ícone do cabeçalho)
const Y_BOLINHA = 20 // px — centro da bolinha no item (py 10px + mt 6px + 4px)
const VAO = 6 // px — o "respiro" sem linha antes e depois do trecho azul
const DICA_JUNTO = 'Executar junto: estas ações são da mesma página e devem ser feitas ao mesmo tempo.'

// Dica (tooltip) do "Executar junto", usada na linha azul e no elo
function DicaJunto({ children }) {
  return (
    <Tooltip.Root openDelay={150} closeDelay={50} positioning={{ placement: 'right' }}>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Content maxW="260px" textStyle="caption">
            {DICA_JUNTO}
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  )
}

// A linha é montada AÇÃO POR AÇÃO, porque numa mesma página podem existir ações soltas e ligadas.
// Ex.: Crítica solta, 2 Médias ligadas, Baixa solta:
//   cinza desce do cabeçalho e passa pela 1ª ação  →  vão de 6px um pouco acima da bolinha da 2ª
//   →  azul começa NA ALTURA DA BOLINHA da 2ª, com o elo entre a 2ª e a 3ª, e termina na bolinha da 3ª
//   →  vão de 6px  →  a linha volta cinza até a bolinha da 4ª (a última).
function LinhaSegmentada({ elos, children }) {
  const itens = Array.isArray(children) ? children : [children]
  const n = itens.length
  const cinza = (props) => <Box position="absolute" left={`${X_LINHA}px`} w="2px" borderRadius="full" bg="border.emphasized" pointerEvents="none" zIndex="0" {...props} />
  // azul: área de 12px para o mouse (a linha tem só 2px), com a dica do "Executar junto"
  const azul = (props) => (
    <DicaJunto>
      <Box position="absolute" left={`${X_LINHA - 5}px`} w="12px" zIndex="1" cursor="help" {...props}>
        <Box position="absolute" left="5px" top="0" bottom="0" w="2px" borderRadius="full" bg="intent.info.solid" />
      </Box>
    </DicaJunto>
  )
  return itens.map((item, i) => {
    const e = elos?.[i]
    const ant = i > 0 ? elos?.[i - 1] : undefined
    const prox = i < n - 1 ? elos?.[i + 1] : undefined
    const seguido = e && e === ant // continua a corrente da ação de cima
    const comeca = e && e !== ant // primeira ação de uma corrente
    let cima
    if (seguido) cima = azul({ top: 0, h: `${Y_BOLINHA}px` })
    else if (comeca) cima = cinza({ top: 0, h: `${Y_BOLINHA - VAO}px` })
    else cima = cinza({ top: 0, h: `${Y_BOLINHA}px` })
    let baixo = null
    if (e && prox === e) baixo = azul({ top: `${Y_BOLINHA}px`, bottom: 0 })
    // fim da corrente: o cinza volta logo abaixo da bolinha, com o MESMO vão de cima
    else if (e && i < n - 1) baixo = cinza({ top: `${Y_BOLINHA + VAO}px`, bottom: 0 })
    else if (!e && i < n - 1) baixo = cinza({ top: `${Y_BOLINHA}px`, bottom: 0 })
    return (
      <Box key={item.key ?? i} position="relative">
        {cima}
        {baixo}
        {seguido && (
          <DicaJunto>
            <Flex position="absolute" left={`${X_LINHA - 10}px`} top="-11px" zIndex="2" w="22px" h="22px" align="center" justify="center" borderRadius="full" bg="bg.panel" borderWidth="1px" borderColor="intent.info.border" cursor="help" aria-label={DICA_JUNTO}>
              <Icon name="link" size={12} color="intent.info.fg" />
            </Flex>
          </DicaJunto>
        )}
        {item}
      </Box>
    )
  })
}

function GrupoPagina({ g, children }) {
  const pag = g.acoes[0] ? onde(g.acoes[0]).texto : g.titulo
  return (
    // isolation: as camadas da linha azul e do elo ficam DENTRO do grupo e não passam por cima do
    // cabeçalho fixo da dimensão nem da faixa acima dele ao rolar
    <Box position="relative" borderTopWidth="1px" borderColor="border.subtle" isolation="isolate">
      {/* cabeçalho: ícone de página + caminho + quantas ações (sem etiqueta de "Executar junto") */}
      <Flex align="center" gap="2" flexWrap="wrap" pl="19px" pr="4" pt="2.5" pb="1">
        <Icon name="file" size={14} color="fg.muted" style={{ flexShrink: 0 }} />
        <Text textStyle="caption" color="fg.heading" truncate title={pag} minW={0}>
          <Text as="span" fontWeight="600">
            {pag}
          </Text>
        </Text>
        <Text textStyle="caption" color="fg.muted">
          {g.acoes.length} ações nesta página
        </Text>
      </Flex>
      <Box position="relative" css={{ '& button': { borderTopColor: 'transparent' } }}>
        <LinhaSegmentada elos={g.elos}>{children}</LinhaSegmentada>
      </Box>
    </Box>
  )
}

function BlocoJunto({ outras, onIr }) {
  if (!outras?.length) return null
  return (
    <Flex direction="column" gap="1.5" p="3" borderRadius="l2" borderWidth="1px" borderColor="intent.info.border" bg="intent.info.surface">
      <Flex align="center" gap="2">
        <Icon name="workflow" size={14} color="intent.info.fg" style={{ flexShrink: 0 }} />
        <Text textStyle="caption" color="intent.info.fg">
          <Text as="span" fontWeight="600">
            Executar junto com {outras.length === 1 ? 'esta ação' : `estas ${outras.length} ações`} da mesma página:
          </Text>
        </Text>
      </Flex>
      <Flex as="ul" direction="column" gap="1" pl="6" listStyleType="none">
        {outras.map((o) => (
          <Box as="li" key={o.id}>
            <Flex as="button" type="button" onClick={() => onIr(o.id)} align="center" gap="1" textStyle="bodySm" color="fg.link" textAlign="left" _hover={{ textDecoration: 'underline' }}>
              <Text as="span" fontWeight="600">
                {tituloCurto(o)}
              </Text>
              <Icon name="arrow-right" size={12} style={{ flexShrink: 0 }} />
            </Flex>
          </Box>
        ))}
      </Flex>
    </Flex>
  )
}

// O "porquê" de uma ação (conteúdo organizado por termo; o resto, texto do back)
export function Porque({ a }) {
  const { detalhe } = partes(a)
  if (a.payload?.tipo === 'conteudo_por_pagina' && a.payload.termos?.length) return <PorqueConteudo a={a} detalhe={detalhe} />
  if (detalhe) return <TextoDoAgente texto={detalhe} />
  return (
    <Text textStyle="bodySm" color="fg.muted">
      Sem explicação além do resumo.
    </Text>
  )
}

// Onde a ação acontece: página principal com link + as outras páginas citadas
const LIMITE_PAGINAS = 5
// Página da ação no canto superior direito do painel, na linha da dimensão (Thiago, 08/12/2026):
// o próprio caminho é o link (abre o site em outra aba) e só a seta indica isso — sem "Abrir no site".
// Sem URL (template, site inteiro), o texto aparece sem link. Ações com várias páginas usam o BlocoOnde.
export const variasPaginas = (a) => paginasDaAcao(a).lista.length > 1

export function PaginaNoTopo({ a }) {
  const o = onde(a)
  const url = urlDaAcao(a)
  const conteudo = (
    <>
      <Icon name={o.icone} size={14} color="fg.muted" style={{ flexShrink: 0 }} />
      <Text as="span" truncate title={o.texto}>
        {o.texto}
      </Text>
      {url && <Icon name="external-link" size={12} style={{ flexShrink: 0 }} />}
    </>
  )
  const base = { align: 'center', gap: '1.5', minW: 0, flexShrink: 1, ms: 'auto', textStyle: 'caption', fontWeight: '600' }
  return url ? (
    <Flex as="a" href={url} target="_blank" rel="noreferrer" title={`Abrir ${o.texto} no site`} color="fg.link" _hover={{ textDecoration: 'underline' }} {...base}>
      {conteudo}
    </Flex>
  ) : (
    <Flex color="fg.heading" {...base}>
      {conteudo}
    </Flex>
  )
}

// `compacto` (Thiago, 08/12/2026): sem a caixa cinza, só a linha da página — usado no cabeçalho do painel
export function BlocoOnde({ a, compacto = false }) {
  const o = onde(a)
  const url = urlDaAcao(a)
  const { lista, omitidas } = paginasDaAcao(a)
  const [todas, setTodas] = useState(false)
  const varias = lista.length > 1
  const visiveis = todas ? lista : lista.slice(0, LIMITE_PAGINAS)
  return (
    <Box {...(compacto ? {} : { p: '3', bg: 'bg.subtle', borderRadius: 'l2' })}>
      <Flex align="center" justify={compacto ? 'flex-start' : 'space-between'} gap="3">
        <Flex align="center" gap="2" minW={0}>
          <Icon name={o.icone} size={compacto ? 14 : 16} color="fg.muted" style={{ flexShrink: 0 }} />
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

// Seção da lista B com o cabeçalho FIXO (Thiago, 25/11/2026): ao rolar, o cabeçalho da dimensão aberta
// para a 16px do topo (a mesma altura em que o card de detalhe para) e fica ali até a lista dessa
// dimensão acabar; aí sobe junto e some. Enquanto está preso, ganha a borda de cima e uma faixa da cor
// do fundo da página acima dele, para os itens que já passaram não aparecerem nesses 16px.
const TOPO_FIXO = 16 // px — igual ao top="4" do card de detalhe
const RAIO_FOLGA = 16 // px — maior que o raio l3 do painel, para a faixa cobrir os cantos
function SecaoB({ s, aberta, onAlternar, children }) {
  const ref = useRef(null)
  const [preso, setPreso] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !aberta) return setPreso(false)
    let rolagem = el.parentElement
    while (rolagem && !/(auto|scroll)/.test(getComputedStyle(rolagem).overflowY)) rolagem = rolagem.parentElement
    const alvo = rolagem ?? window
    let quadro = 0
    const medir = () => {
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(() => {
        const topo = rolagem ? rolagem.getBoundingClientRect().top : 0
        setPreso(el.getBoundingClientRect().top < topo + TOPO_FIXO - 0.5)
      })
    }
    medir()
    alvo.addEventListener('scroll', medir, { passive: true })
    window.addEventListener('resize', medir)
    return () => {
      cancelAnimationFrame(quadro)
      alvo.removeEventListener('scroll', medir)
      window.removeEventListener('resize', medir)
    }
  }, [aberta])
  return (
    // divisão entre dimensões em "border" (um tom acima de border.subtle), a mesma cor da borda do painel:
    // com o fundo cinza nos cabeçalhos, a mais clara sumia (Thiago, 25/11/2026)
    <Box ref={ref} borderTopWidth="1px" borderColor="border" _first={{ borderTopWidth: 0 }}>
      <Box
        position="sticky"
        top={`${TOPO_FIXO}px`}
        zIndex="1"
        // preso: estica 1px para cada lado, para a borda do cabeçalho cair em cima da borda do painel
        mx={preso ? '-1px' : 0}
        // a borda de cima soma 1px de altura; a margem negativa devolve, e a lista não pula ao prender
        mb={preso ? '-1px' : 0}
        // faixa da cor da página acima; desce um pouco por TRÁS do cabeçalho (zIndex -1) para preencher
        // os cantos arredondados, onde senão apareceriam a borda reta do painel e os itens que passaram
        _before={
          preso
            ? { content: '""', position: 'absolute', left: 0, right: 0, bottom: `calc(100% - ${RAIO_FOLGA}px)`, h: `${TOPO_FIXO + RAIO_FOLGA}px`, bg: 'bg.canvas', zIndex: -1 }
            : undefined
        }
      >
        <CabecalhoSecao s={s} aberta={aberta} onAlternar={onAlternar} pendentes={s.acoes.length} empilhado preso={preso} />
      </Box>
      <Gaveta aberta={aberta}>{children}</Gaveta>
    </Box>
  )
}

function VariacaoLeitura({ secoes, decisoes, filtro, leitura = () => false, rodapeLista = null, usuarioId = null, ...dec }) {
  const todas = secoes.flatMap((s) => s.acoes)
  const [ativaId, setAtivaId] = useState(todas[0]?.id)
  const ativa = todas.find((a) => a.id === ativaId) ?? todas[0]
  // Cabeçalho do detalhe em destaque (Thiago, 08/12/2026: "tudo muito igual", principalmente ao rolar).
  // Escolhida a C de 3 variações: fundo cinza (bg.subtle, o mesmo do cabeçalho da dimensão na lista) +
  // sombra suave só quando o texto está rolado. As outras (A · só cinza, B · só sombra) foram removidas.
  // A sombra acompanha a rolagem (08/12/2026: com liga/desliga ela demorava e entrava "dura"): vai de 0 a
  // 100% nos primeiros 24px rolados, sem esperar uma animação.
  const [rolado, setRolado] = useState(0)
  useEffect(() => setRolado(0), [ativa?.id])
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
  const [fechadas, setFechadas] = useState(() => new Set(secoes.slice(1).map((s) => s.chave)))
  const alternar = (n) => setFechadas((s) => (s.has(n) ? new Set([...s].filter((x) => x !== n)) : new Set([...s, n])))
  // A ativa sempre fica com a seção aberta (o pulo automático pode cair em outra dimensão)
  useEffect(() => {
    const dela = ativa && secoes.find((s) => s.acoes.some((x) => x.id === ativa.id))?.chave
    if (dela && fechadas.has(dela)) setFechadas((s) => new Set([...s].filter((x) => x !== dela)))
  }, [ativa?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const { resumo } = ativa ? partes(ativa) : {}
  // Outras ações do mesmo pacote "Executar junto" da ativa
  const juntoCom = (a) => {
    // só as do MESMO pacote (elo): na página podem existir ações soltas
    const g = secoes.flatMap((s) => s.grupos).find((x) => x.acoes.some((y) => y.id === a.id))
    if (!g) return []
    const elo = g.elos[g.acoes.findIndex((y) => y.id === a.id)]
    return elo ? g.acoes.filter((y, k) => g.elos[k] === elo && y.id !== a.id) : []
  }
  return (
    <Grid templateColumns={{ base: '1fr', lg: 'minmax(300px, 2fr) 3fr' }} gap="4" alignItems="start">
      {/* overflow "clip" (e não "hidden"): corta os cantos do mesmo jeito, mas deixa o cabeçalho fixo funcionar */}
      <Flex direction="column" gap="3" minW={0}>
      {/* borda do card um tom mais escura (border.emphasized), igual ao card de detalhe (Thiago, 08/12/2026) */}
      <Box layerStyle="panel" borderColor="border.emphasized" overflow="clip" style={{ overflowClipMargin: '1px' }}>
        {secoes.map((s) => (
          <SecaoB key={s.chave} s={s} aberta={!fechadas.has(s.chave)} onAlternar={() => alternar(s.chave)}>
            {s.grupos.map((g) => {
              const itens = g.acoes.map((a) => <ItemB key={a.id} a={a} ativo={a.id === ativa?.id} decidida={decisoes[a.id]?.estado} onClick={() => setAtivaId(a.id)} noGrupo={g.mesmaPagina} filtro={filtro} />)
              return g.mesmaPagina ? (
                <GrupoPagina key={g.id} g={g}>
                  {itens}
                </GrupoPagina>
              ) : (
                itens
              )
            })}
          </SecaoB>
        ))}
      </Box>
      {rodapeLista}
      </Flex>
      {ativa && (
        // Borda do card um tom mais escura (border.emphasized no lugar de border), para destacar do fundo
        // (Thiago, 08/12/2026)
        <Flex layerStyle="panel" borderColor="border.emphasized" direction="column" position={{ lg: 'sticky' }} top="4" maxH={{ lg: ALTURA_MAX_B }} overflow="hidden">
          {/* topo fixo, COMPACTO (Thiago, 08/12/2026 — na tela do notebook sobrava pouco espaço para ler):
              1. dimensão + etiquetas na mesma linha · 2. título · 3. a página numa linha só, sem a caixa cinza.
              Antes (23/11): 3 grupos empilhados com respiro (gap 16px, padding 24px) e a página numa caixa cinza. */}
          <Flex
            direction="column"
            gap="2"
            // margens maiores (Thiago, 08/12/2026: "muito próximo da borda"): 24 → 32px dos lados, 16/12 → 20/16px
            px={{ base: '5', md: '8' }}
            pt="5"
            pb="4"
            borderBottomWidth="1px"
            borderColor="border"
            bg="bg.subtle"
            position="relative"
            zIndex="1"
          >
            <Box position="absolute" inset="0" pointerEvents="none" boxShadow={SOMBRA_CABECALHO} opacity={rolado} aria-hidden="true" />
            {/* SEMPRE 2 linhas (Thiago, 08/12/2026): a linha de cima nunca quebra; quem encolhe é a página
                à direita, que corta com "…" e mostra o caminho inteiro ao passar o mouse */}
            <Flex align="center" gap="3">
              <Flex align="center" gap="2" flexWrap="nowrap" flexShrink={0} whiteSpace="nowrap">
                <Text textStyle="caption" color="fg.muted">
                  Dimensão {ativa.dimensao} · {ativa.dimensao_nome}
                </Text>
                <Etiquetas a={ativa} veioComoDica flexWrap="nowrap" />
              </Flex>
              {!variasPaginas(ativa) && <PaginaNoTopo a={ativa} />}
            </Flex>
            <Text as="h3" textStyle="sectionTitle" color="fg.heading">
              {resumo}
            </Text>
            {(variasPaginas(ativa) || juntoCom(ativa).length > 0) && (
              <Flex direction="column" gap="2">
                {variasPaginas(ativa) && <BlocoOnde key={ativa.id} a={ativa} compacto />}
                <BlocoJunto outras={juntoCom(ativa)} onIr={setAtivaId} />
              </Flex>
            )}
          </Flex>
          {/* meio: o porquê, rola por dentro. Sem o título "Por que esta ação existe" (Thiago, 25/11/2026):
              o texto já tem hierarquia própria */}
          <Box key={ativa.id} flex="1" minH="80px" overflowY="auto" px={{ base: '5', md: '8' }} pt="6" pb="6" onScroll={(e) => setRolado(Math.min(1, e.currentTarget.scrollTop / 24))}>
            {/* fora de Pendentes, o histórico da decisão vem primeiro (Thiago, 27/11/2026) */}
            {ativa.historico?.length > 0 && (
              <Box pb="5" mb="5" borderBottomWidth="1px" borderColor="border">
                <Historico a={ativa} />
              </Box>
            )}
            {ativa.conclusoes?.length > 0 && (
              <Box pb="5" mb="5" borderBottomWidth="1px" borderColor="border">
                <Conclusoes a={ativa} />
              </Box>
            )}
            <Porque a={ativa} />
            {/* decisão (Pendentes) ou situação + o que dá para fazer (demais abas): NÃO fica mais fixa no
                rodapé (Thiago, 08/12/2026) — vem no fim do texto e rola junto, para sobrar espaço de leitura */}
            <Box mt="5" pt="4" borderTopWidth="1px" borderColor="border.subtle">
              {ativa.estado === 'pending' || decisoes[ativa.id] ? (
                <Decisao key={ativa.id} a={ativa} decisoes={decisoes} {...dec} decidir={decidir} tamanho="sm" cheio comDestino />
              ) : (
                <Situacao key={ativa.id} a={ativa} leitura={leitura(ativa)} decidir={decidir} usuarioId={usuarioId} />
              )}
            </Box>
          </Box>
        </Flex>
      )}
    </Grid>
  )
}

// ── Fora de Pendentes: histórico e situação da ação (Thiago, 27/11/2026) ─────────
// Regras e textos do homolog (docs/fila-de-acoes-inventario.md, "Fluxos" 4 e 5 e "Ver detalhe e histórico").

// Histórico da decisão: uma linha por decisão — estado, quem, quando e o motivo (GET /actions/:id/decisions)
function Historico({ a }) {
  const h = a.historico ?? []
  return (
    <Box>
      <SubtituloPorque>Histórico da decisão</SubtituloPorque>
      <Flex as="ol" direction="column" listStyleType="none">
        {h.map((x, i) => {
          const e = ESTADO[x.estado] ?? ESTADO.pending
          return (
            <Flex as="li" key={i} direction="column" gap="1" py="2.5" borderTopWidth={i ? '1px' : 0} borderColor="border.subtle">
              <Flex align="center" gap="2" flexWrap="wrap">
                <Tag tone={e.tone} label={e.rotulo} size="sm" />
                <Text textStyle="caption" color="fg.muted">
                  {x.por} · {dataBR(x.em, true)}
                </Text>
              </Flex>
              {x.motivo && (
                <Text textStyle="bodySm" color="fg.support">
                  {x.motivo}
                </Text>
              )}
            </Flex>
          )
        })}
      </Flex>
    </Box>
  )
}

// Campo de motivo/observação que abre no lugar dos botões (igual ao homolog)
function CampoMotivo({ pergunta, exemplo, obrigatorio = true, botao, cor, aviso, onConfirmar, onCancelar, children }) {
  const [texto, setTexto] = useState('')
  const n = texto.trim().length
  const ok = !obrigatorio || n >= MIN_MOTIVO
  return (
    <Flex direction="column" gap="2" w="100%">
      <Text textStyle="bodySm" color="fg.heading">
        <Text as="span" fontWeight="600">
          {pergunta}
        </Text>
      </Text>
      <Textarea size="sm" rows={2} autoFocus placeholder={exemplo} value={texto} onChange={(e) => setTexto(e.target.value)} />
      {aviso && (
        <Text textStyle="caption" color="fg.muted">
          {aviso}
        </Text>
      )}
      {children}
      <Flex justify="space-between" align="center" gap="2">
        <Text textStyle="caption" color="fg.muted">
          {obrigatorio ? (n ? `${n} caracteres` : `Mínimo de ${MIN_MOTIVO} caracteres`) : 'Opcional'}
        </Text>
        <Flex gap="2">
          <Button size="xs" variant="ghost" onClick={onCancelar}>
            Cancelar
          </Button>
          <Button size="xs" colorPalette={cor} disabled={!ok} onClick={() => onConfirmar(texto.trim())}>
            {botao}
          </Button>
        </Flex>
      </Flex>
    </Flex>
  )
}

// Uma linha sobre a situação: quem decidiu, quando e o que aconteceu
function linhaDaSituacao(a) {
  const ultima = a.historico?.at(-1)
  switch (a.estado) {
    case 'approved':
      return `Por ${a.aprovado_por} em ${dataBR(a.decidido_em)} · foi para ${destino(a).rotulo}, esperando execução`
    case 'awaiting_cs':
      return 'Esperando o CS confirmar com o cliente'
    case 'pending_validation':
      if (a.concluida_pelo_executor) return `Concluída por ${a.concluido_por_nome} em ${dataBR(a.conclusoes?.at(-1)?.concluido_em ?? a.decidido_em)}`
      return `Aprovada por ${a.aprovado_por} em ${dataBR(a.historico?.[0]?.em)}`
    case 'validated':
      return `Confirmada por ${ultima?.por} em ${dataBR(ultima?.em)}`
    case 'discarded':
      return `Por ${a.descartado_por_nome} em ${dataBR(a.descartado_em)}`
    case 'carried_over':
      return `Levada para a análise de ${mesCurto(a.levada_para?.reference_month)}`
    default:
      return null
  }
}

// Painéis de motivo/observação de cada botão — perguntas, exemplos, botões e cores copiados do homolog (zM)
const PAINEIS = {
  reabrir: { pergunta: 'Por que esta ação volta para a fila?', exemplo: 'Ex.: descartei por engano — o achado procede depois de reler.', botao: 'Confirmar reabertura', cor: 'orange', estado: 'pending' },
  reabrirDecisao: {
    pergunta: 'Por que esta ação volta para a fila?',
    exemplo: 'Ex.: descartei por engano — o achado procede depois de reler.',
    botao: 'Confirmar reabertura',
    cor: 'orange',
    aviso: 'A ação volta para Pendentes, para nova decisão — não vai para o executor.',
    estado: 'pending',
  },
  devolver: { pergunta: 'Por que esta ação volta para a fila?', exemplo: 'Ex.: a página saiu do ar — o problema não foi resolvido.', botao: 'Devolver para a fila', cor: 'orange', estado: 'pending' },
  confirmar: { pergunta: 'Alguma observação sobre a conferência?', exemplo: 'Ex.: conferi na página — o H1 duplicado saiu.', botao: 'Confirmar que foi resolvido', cor: 'green', opcional: true, evolucao: true, estado: 'validated' },
  validarEntrega: { pergunta: 'Alguma observação sobre a entrega?', exemplo: 'Ex.: conferi no site — o title da /bombas está corrigido.', botao: 'Validar entrega', cor: 'green', opcional: true, evolucao: true, estado: 'validated' },
  // Devolver ao executor (POST /actions/:id/return): a ação volta para a execução, ainda aprovada (dedução)
  devolverAoExecutor: { pergunta: 'O que o executor precisa corrigir?', exemplo: 'Ex.: o title da /bombas continua duplicado.', botao: 'Devolver ao executor', cor: 'orange', estado: 'approved' },
}

// Conclusões do executor: quem concluiu, quando, de onde, o endereço entregue e a observação (homolog: dN)
function Conclusoes({ a }) {
  return (
    <Box>
      <SubtituloPorque>Conclusões do executor</SubtituloPorque>
      <Flex direction="column" gap="2.5">
        {a.conclusoes.map((c) => (
          <Box key={c.id}>
            <Text textStyle="caption" color="fg.muted">
              {c.concluido_por_nome ?? 'autor não registrado'} · {dataBR(c.concluido_em, true)} · {c.origem_rotulo}
            </Text>
            {c.url && (
              <Text as="a" href={c.url} target="_blank" rel="noopener noreferrer" display="block" textStyle="bodySm" color="fg.link" wordBreak="break-all" _hover={{ textDecoration: 'underline' }}>
                {c.url}
              </Text>
            )}
            {c.observacao && (
              <Text textStyle="bodySm" color="fg.support" mt="0.5">
                {c.observacao}
              </Text>
            )}
          </Box>
        ))}
      </Flex>
    </Box>
  )
}

// Rodapé fora de Pendentes: a situação da ação + os botões que o homolog mostra em cada caso (BM):
//   aprovada / aguardando CS / descartada → Reabrir
//   "Confirmar se resolveu" porque SUMIU DA AUDITORIA → Confirmar que foi resolvido · Não foi resolvido
//   "Confirmar se resolveu" porque o EXECUTOR CONCLUIU → Validar entrega · Devolver ao executor · Reabrir decisão
//     (dupla checagem: quem concluiu não valida, mas pode devolver)
function Situacao({ a, leitura, decidir, usuarioId }) {
  const [abrir, setAbrir] = useState(null) // chave de PAINEIS
  const [evolucao, setEvolucao] = useState(!!a.evolucao_sugerida)
  const e = ESTADO[a.estado] ?? ESTADO.pending
  const aConfirmar = a.estado === 'pending_validation'
  const doExecutor = aConfirmar && a.concluida_pelo_executor === true
  const doAuditor = aConfirmar && !doExecutor
  const voceConcluiu = doExecutor && usuarioId != null && Number(a.concluido_por) === Number(usuarioId)
  const reabrir = doExecutor
    ? { painel: 'reabrirDecisao', rotulo: 'Reabrir decisão' }
    : doAuditor
      ? { painel: 'devolver', rotulo: 'Não foi resolvido' }
      : ['approved', 'awaiting_cs', 'discarded'].includes(a.estado)
        ? { painel: 'reabrir', rotulo: 'Reabrir' }
        : null

  if (abrir) {
    const p = PAINEIS[abrir]
    return (
      <CampoMotivo
        pergunta={p.pergunta}
        exemplo={p.exemplo}
        obrigatorio={!p.opcional}
        botao={p.botao}
        cor={p.cor}
        aviso={p.aviso}
        onCancelar={() => setAbrir(null)}
        onConfirmar={(m) => decidir(a, p.estado, m)}
      >
        {p.evolucao && (
          <Checkbox.Root size="sm" checked={evolucao} onCheckedChange={(d) => setEvolucao(!!d.checked)}>
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label textStyle="bodySm">Registrar no Histórico de Evolução do Projeto</Checkbox.Label>
          </Checkbox.Root>
        )}
      </CampoMotivo>
    )
  }

  return (
    <Flex direction="column" gap="3">
      {a.sumiu_da_auditoria && (
        <Flex align="flex-start" gap="2" p="3" borderRadius="l2" borderWidth="1px" borderColor="intent.warning.border" bg="intent.warning.surface">
          <Icon name="warning" size={14} color="intent.warning.fg" mt="3px" style={{ flexShrink: 0 }} />
          <Text textStyle="bodySm" color="intent.warning.fg">
            Não apareceu na última auditoria — confirme se foi resolvida.
          </Text>
        </Flex>
      )}
      <Flex align="center" gap="2" flexWrap="wrap" minW={0}>
        <Tag tone={e.tone} label={e.rotulo} size="sm" />
        <Text textStyle="caption" color="fg.muted">
          {linhaDaSituacao(a)}
        </Text>
      </Flex>
      {a.estado === 'discarded' && a.justificativa && (
        <Text textStyle="bodySm" color="fg.support" fontStyle="italic">
          Motivo: {a.justificativa}
        </Text>
      )}
      {!leitura && (
        <Flex gap="2" flexWrap="wrap" align="center">
          {doAuditor && (
            <Button size="sm" onClick={() => setAbrir('confirmar')}>
              <Icon name="check" size={12} />
              Confirmar que foi resolvido
            </Button>
          )}
          {doExecutor && !voceConcluiu && (
            <Button size="sm" onClick={() => setAbrir('validarEntrega')}>
              <Icon name="check" size={12} />
              Validar entrega
            </Button>
          )}
          {doExecutor && (
            <Button size="sm" variant="outline" onClick={() => setAbrir('devolverAoExecutor')}>
              <Icon name="arrow-left" size={12} />
              Devolver ao executor
            </Button>
          )}
          {reabrir && (
            <Button size="sm" variant="ghost" onClick={() => setAbrir(reabrir.painel)}>
              <Icon name="arrow-left" size={14} />
              {reabrir.rotulo}
            </Button>
          )}
        </Flex>
      )}
      {!leitura && voceConcluiu && (
        <Text textStyle="caption" color="fg.muted">
          Você concluiu esta ação — outra pessoa precisa validar.
        </Text>
      )}
      {leitura && (
        <Text textStyle="caption" color="fg.muted">
          Só leitura: análise anterior.
        </Text>
      )}
    </Flex>
  )
}

// ── A · C: até onde a lista vai no tempo (Thiago, 27/11/2026) ────────────────
// A: só a análise escolhida no seletor do cabeçalho (como o homolog); as anteriores, trocando a análise.
// C: a mesma coisa + "Todas as análises", numa lista só, uma seção por análise.
// Nada de "mês" nos textos: o ciclo de análise não é necessariamente mensal (Thiago, 27/11/2026). O nome
// de cada análise é o do seletor do cabeçalho ("nov/2026", de reference_month).
const SUBTITULO = {
  pendentes: 'Leia cada ação e decida se faz sentido fazer. Ao aprovar, a ação de conteúdo vai para a aba Conteúdo e as outras vão para a Fila de Execução.',
  aguardando_cs: 'Remoções de página que esperam o CS confirmar com o cliente.',
  aprovadas: 'O que foi aprovado e espera execução, com quem aprovou e quando.',
  resolvidas: 'A ação chega aqui quando a auditoria não encontra mais o problema — e você confirma se ele sumiu porque foi resolvido.',
  descartadas: 'O que foi descartado, com a justificativa de quem descartou.',
  levadas: 'Ações que não foram concluídas nesta análise e foram levadas para a seguinte.',
}
// Estados vazios: textos do homolog (tI)
const VAZIO = {
  pendentes: ['Nada esperando decisão', 'Todas as ações sugeridas já foram decididas. Veja "Aprovadas" e "Descartadas" para revisar o que foi decidido.'],
  aguardando_cs: ['Nada aguardando o CS', 'As remoções de página aprovadas esperam aqui a confirmação do CS com o cliente.'],
  aprovadas: ['Nenhuma ação aprovada ainda', 'O que for aprovado aparece aqui, esperando execução — com quem aprovou e quando.'],
  resolvidas: ['Nenhuma ação resolvida ainda', 'A ação chega aqui quando a reauditoria não encontra mais o problema — e você confirma se ele sumiu porque foi resolvido.'],
  descartadas: ['Nenhuma ação descartada', 'O que for descartado aparece aqui, com a justificativa de quem descartou.'],
  levadas: ['Nenhuma ação levada para a análise seguinte', 'As ações que não foram concluídas nesta análise e foram levadas para a seguinte aparecem aqui. A análise anterior é só leitura.'],
}


// Fim da lista: deixa claro que a lista é só desta análise e leva à anterior (Thiago, 27/11/2026)
function FimDaAnalise({ ciclo, anterior, onVerAnterior }) {
  return (
    <Flex direction="column" align="center" gap="2" py="4" px="4" textAlign="center" borderWidth="1px" borderStyle="dashed" borderColor="border.emphasized" borderRadius="l3">
      <Text textStyle="caption" color="fg.muted">
        Estas são as ações da análise de {mesCurto(ciclo.reference_month)}. Para ver outra análise, use o seletor no topo da página.
      </Text>
      <Flex gap="4" flexWrap="wrap" justify="center">
        {anterior && (
          <Flex as="button" type="button" onClick={onVerAnterior} align="center" gap="1" textStyle="caption" fontWeight="600" color="fg.link" _hover={{ textDecoration: 'underline' }}>
            Ver a análise anterior ({mesCurto(anterior.reference_month)})
            <Icon name="arrow-right" size={12} />
          </Flex>
        )}
      </Flex>
    </Flex>
  )
}

// Análise anterior escolhida no seletor: tudo só leitura
function AvisoLeitura({ ciclo, vigente, onVigente }) {
  return (
    <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" p="3" mb="4" borderRadius="l2" borderWidth="1px" borderColor="intent.info.border" bg="intent.info.surface">
      <Flex align="center" gap="2">
        <Icon name="history" size={16} color="intent.info.fg" style={{ flexShrink: 0 }} />
        <Text textStyle="bodySm" color="intent.info.fg">
          Você está vendo a análise de {mesCurto(ciclo.reference_month)}. Só leitura: as decisões são feitas na análise vigente.
        </Text>
      </Flex>
      <Button size="xs" variant="outline" onClick={onVigente}>
        Ir para a análise vigente
      </Button>
    </Flex>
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

// Todas as ações de uma lista de análises (para as contagens)
function* todasAsAcoes(ciclos) {
  for (const c of ciclos) for (const s of c.secoes ?? []) for (const b of s.blocos ?? []) yield* b.acoes ?? []
}

// Contagem por filtro, pelo estado ATUAL (o da API ou o decidido na tela)
function contar(ciclos, decisoes) {
  const c = { a_confirmar: 0 }
  for (const a of todasAsAcoes(ciclos)) {
    const est = estadoDe(a, decisoes)
    const f = filtroDoEstado(est)
    if (f) c[f.chave] = (c[f.chave] ?? 0) + 1
    if (est === 'pending_validation') c.a_confirmar += 1
  }
  return c
}

// `ciclos`: a Fila de cada análise (a vigente primeiro), de data/acoes-historico.js.
// `cicloId`: a análise escolhida no seletor do cabeçalho (cada aba mostra só essa análise).
// `decisoesCompartilhadas`: o useDecisoes() do App (sem ele, a Fila guarda as decisões sozinha).
export function FilaDeAcoes({ ciclos, cicloId, onCicloChange, usuarioId = null, filtroInicial = 'pendentes', decisoesCompartilhadas = null }) {
  const [filtro, setFiltro] = useState(filtroInicial)
  const [ordem, setOrdem] = useState('criticas')
  const locais = useDecisoes()
  const { decisoes, decidir, desfazer } = decisoesCompartilhadas ?? locais

  const vigente = ciclos[0]
  const ciclo = ciclos.find((c) => c.id === cicloId) ?? vigente
  const iCiclo = ciclos.indexOf(ciclo)
  const anterior = ciclos[iCiclo + 1] ?? null
  // Só leitura: ação de uma análise que não é a vigente
  const leitura = (a) => a._ciclo !== vigente.id

  // As seções: as dimensões da análise escolhida
  const fonte = useMemo(() => ciclo.secoes.map((s) => ({ ...s, chave: `d${s.dimensao}` })), [ciclo])

  // Seções com as ações do filtro ativo
  const secoes = useMemo(() => {
    const estados = FILTROS.find((f) => f.chave === filtro)?.estados ?? []
    // entra se o estado da API OU o decidido na tela é deste filtro: o que foi decidido continua à vista
    // (com "Desfazer") até trocar de filtro, e o que foi reaberto aparece em Pendentes
    const entra = (a) => estados.includes(a.estado) || estados.includes(estadoDe(a, decisoes))
    const filtradas = fonte
      .map((s) => {
        // 1. blocos da API, só com as ações do filtro ativo
        let blocos = (s.blocos ?? [])
          .map((b, k) => ({
            // alguns blocos vêm sem id e sem prioridade: a posição garante uma chave única
            id: b.id ?? `${s.chave}-${b.prioridade ?? 'b'}-${k}`,
            titulo: b.titulo ? partes({ descricao: b.titulo }).resumo : null,
            pacote: b.tipo === 'mandatory_package',
            acoes: (b.acoes ?? []).filter(entra),
          }))
          .filter((b) => b.acoes.length)
        // Resolvidas: as "A confirmar" primeiro (são as que pedem ação do analista)
        if (filtro === 'resolvidas') {
          const confirmar = (b) => b.acoes.some((a) => a.estado === 'pending_validation')
          blocos = [...blocos.filter(confirmar), ...blocos.filter((b) => !confirmar(b))]
        }
        // 2. junta os blocos da MESMA página num grupo só, na posição do primeiro (Thiago, 25/11/2026).
        //    Cada ação guarda o `elo` do pacote "Executar junto" a que pertence (só se o pacote tiver 2+
        //    ações dentro do filtro); as ações de um pacote ficam sempre seguidas.
        const grupos = []
        const posicao = new Map()
        for (const b of blocos) {
          const elo = b.pacote && b.acoes.length > 1 ? b.id : null
          const itens = b.acoes.map((a) => ({ a, elo }))
          if (b.titulo && posicao.has(b.titulo)) {
            grupos[posicao.get(b.titulo)].itens.push(...itens)
            continue
          }
          if (b.titulo) posicao.set(b.titulo, grupos.length)
          grupos.push({ id: b.id, titulo: b.titulo, itens })
        }
        for (const g of grupos) {
          g.acoes = g.itens.map((x) => x.a)
          g.elos = g.itens.map((x) => x.elo)
          g.juntas = g.elos.some(Boolean)
          // página com 2+ ações (ligadas ou não): vira grupo na lista B
          g.mesmaPagina = !!g.titulo && g.acoes.length > 1
          delete g.itens
        }
        const acoes = grupos.flatMap((g) => g.acoes)
        // gravidades contadas nas ações visíveis (a API só manda as das pendentes)
        const severidades = {}
        for (const a of acoes) severidades[a.severidade] = (severidades[a.severidade] ?? 0) + 1
        return { ...s, grupos, acoes, severidades, causa_raiz: acoes.some((a) => a.causa_raiz) }
      })
      .filter((s) => s.acoes.length)
    return ordenarSecoes(filtradas, ordem)
  }, [fonte, filtro, decisoes, ordem])

  // Contagens: da análise escolhida
  const contagens = useMemo(() => contar([ciclo], decisoes), [ciclo, decisoes])

  const total = secoes.reduce((t, s) => t + s.acoes.length, 0)
  const props = { secoes, filtro, decisoes, decidir, desfazer, leitura, usuarioId }
  const [tituloVazio, textoVazio] =
    filtro === 'pendentes' && ciclo !== vigente
      ? ['Nada esperando decisão nesta análise', 'O que ficou pendente nesta análise foi levado para a seguinte.']
      : VAZIO[filtro] ?? VAZIO.pendentes
  // Fim da lista do mês (fora de Pendentes): como ver os meses anteriores
  const rodapeLista =
    filtro !== 'pendentes' ? (
      <FimDaAnalise ciclo={ciclo} anterior={anterior} onVerAnterior={() => onCicloChange?.(anterior.id)} />
    ) : null

  return (
    <Flex direction="column" gap="4">
      <Box layerStyle="panel" p={{ base: '4', md: '6' }}>
        {ciclo !== vigente && <AvisoLeitura ciclo={ciclo} vigente={vigente} onVigente={() => onCicloChange?.(vigente.id)} />}
        <Flex align="baseline" justify="space-between" gap="3" flexWrap="wrap" mb="1">
          <Text as="h2" textStyle="sectionTitle" color="fg.heading">
            Fila de ações
          </Text>
        </Flex>
        <Text textStyle="caption" color="fg.muted" mb="4">
          {SUBTITULO[filtro]}
        </Text>
        {/* Ordenar: na linha dos filtros, à direita (Thiago, 25/11/2026) */}
        <Flex align="flex-end" justify="space-between" gap="3" flexWrap="wrap">
          <Filtros contagens={contagens} ativo={filtro} onChange={setFiltro} />
          <Ordenar valor={ordem} onChange={setOrdem} />
        </Flex>
        {/* Resolvidas: o aviso do homolog, com o número das que esperam confirmação */}
        {filtro === 'resolvidas' && contagens.a_confirmar > 0 && (
          <Flex align="center" gap="2" mt="4" p="3" borderRadius="l2" borderWidth="1px" borderColor="intent.warning.border" bg="intent.warning.surface">
            <Icon name="warning" size={14} color="intent.warning.fg" style={{ flexShrink: 0 }} />
            <Text textStyle="bodySm" color="intent.warning.fg">
              {contagens.a_confirmar === 1
                ? '1 ação não apareceu na última auditoria e espera a sua confirmação.'
                : `${contagens.a_confirmar} ações não apareceram na última auditoria e esperam a sua confirmação.`}
            </Text>
          </Flex>
        )}
      </Box>

      {total === 0 ? (
        <Flex direction="column" gap="3">
          <Vazio titulo={tituloVazio} descricao={textoVazio} />
          {rodapeLista}
        </Flex>
      ) : (
        <VariacaoLeitura key={`${filtro}-${ordem}-${ciclo.id}`} {...props} rodapeLista={rodapeLista} />
      )}
    </Flex>
  )
}
