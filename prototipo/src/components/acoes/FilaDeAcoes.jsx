import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, Flex, Grid, Menu, Portal, Text, Textarea } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { menuContent, menuItem, menuItemSelected } from '../project/menuStyles.js'
import { ESTADO, FILTROS, MIN_MOTIVO, ORDEM_SEVERIDADE, SEVERIDADE, destino, mesExtenso, onde, paginasDaAcao, partes, resumoSeveridades, tituloCurto, urlDaAcao } from './regras.js'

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

function Etiquetas({ a }) {
  const veio = mesExtenso(a.veio_de?.reference_month)
  return (
    <Flex gap="1.5" flexWrap="wrap" align="center">
      <Severidade a={a} />
      {a.macroatividade && <Tag tone="neutral" label="Recorrente" size="sm" title="O mesmo problema aparece em várias páginas: tratar no template." />}
      {veio && <Tag tone="neutral" label={`Referente à análise anterior: ${veio}`} size="sm" title="Ação que ficou pendente de uma análise anterior." />}
    </Flex>
  )
}

// Aprovar / Descartar (com motivo obrigatório na própria linha, como no homolog)
// `destinos`: texto pronto de "foi para …" (pacote "Executar junto": os pontos podem ir para lugares diferentes)
function Decisao({ a, decisoes, decidir, desfazer, tamanho = 'xs', cheio = false, destinos }) {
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
            foi para {destinos ?? destino(a).rotulo}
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
      <Flex align="center" gap="3" flexWrap="wrap" textStyle="caption" color="fg.muted">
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
          <Box mt="0.5">{pontos}</Box>
        </Flex>
      </Flex>
    )
    return (
      <Flex as="button" type="button" onClick={onAlternar} aria-expanded={aberta} w="100%" align="flex-start" justify="space-between" gap="3" px="4" py="3.5" textAlign="left"
        // fundo bg.subtle aberta OU fechada (Thiago, 25/11/2026): separa as dimensões dos itens de ação,
        // que ficam no branco do painel. Hover um tom acima (bg.muted).
        bg="bg.subtle"
        // preso no topo (SecaoB): vira o "topo do card", com borda e cantos redondos iguais aos do painel
        {...(preso ? { borderWidth: '1px', borderBottomWidth: 0, borderColor: 'border', borderTopRadius: 'l3' } : {})}
        _hover={{ bg: 'bg.muted' }}>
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
          <Gaveta aberta={abertas.has(s.dimensao)}>
            {s.grupos.map((g) => (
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
          </Gaveta>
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

// Quantos textos a ação de conteúdo vai gerar (1 por termo) — o "página · 4 textos" do homolog
const nTextos = (a) => {
  const n = a.payload?.tipo === 'conteudo_por_pagina' ? a.payload.termos?.length ?? 0 : 0
  return n ? `${n} ${n === 1 ? 'texto' : 'textos'}` : null
}

function Onde({ a, ...rest }) {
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
      // ao pular para a próxima, o item não pode parar escondido atrás do cabeçalho fixo (~16px + ~95px)
      scrollMarginTop="128px"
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

// ── "Executar junto" na B (Thiago, 25/11/2026) ───────────────────────────────
// Ações da MESMA página que o back manda num pacote obrigatório (bloco `mandatory_package`, 2+ ações)
// viram UM item na lista: a página + os pontos a tratar. Ao clicar, o painel mostra os pontos separados,
// e Aprovar/Descartar vale para todos juntos (não dá para aprovar um e descartar o outro).
// ⚠️ PERGUNTA AO PO: existe a possibilidade de aprovar um ponto e o outro não? Se existir, voltar a
// selecionar ação por ação (como era antes desta mudança).
// Com 1 ação só no pacote, o homolog mostra a etiqueta "Executar junto" mesmo assim; aqui não, porque
// não há nada para juntar.
const ordemSev = (k) => ORDEM_SEVERIDADE.indexOf(k) === -1 ? 99 : ORDEM_SEVERIDADE.indexOf(k)
const sevMaisAlta = (acoes) => [...acoes].sort((x, y) => ordemSev(x.severidade) - ordemSev(y.severidade))[0]?.severidade

function ItemPacote({ u, ativo, onClick, decidida }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ativo) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [ativo])
  const s = SEVERIDADE[sevMaisAlta(u.acoes)] ?? SEVERIDADE.low
  const dec = decidida ? ESTADO[decidida] : null
  const o = onde(u.acoes[0])
  return (
    <Flex
      ref={ref}
      as="button"
      type="button"
      onClick={onClick}
      aria-current={ativo || undefined}
      scrollMarginTop="128px"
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
      bg={ativo ? 'bg.muted' : 'transparent'}
      _hover={{ bg: ativo ? 'bg.muted' : 'bg.subtle' }}
    >
      <Box w="8px" h="8px" mt="6px" borderRadius="full" bg={`intent.${s.tone}.solid`} flexShrink={0} title={s.rotulo} opacity={decidida ? 0.4 : 1} />
      <Box minW={0} flex="1" opacity={decidida ? 0.55 : 1}>
        <Flex align="center" gap="1" minW={0}>
          <Icon name={o.icone} size={12} color="fg.muted" style={{ flexShrink: 0 }} />
          <Text textStyle="bodySm" fontWeight={ativo ? '600' : '400'} color="fg.heading" truncate title={o.texto}>
            {o.texto}
          </Text>
        </Flex>
        <Box mt="1">
          <Tag tone="info" icon="workflow" label={`Executar junto · ${u.acoes.length} pontos`} size="sm" title="Pontos da mesma página: aprovar e fazer de uma vez." />
        </Box>
        {/* os pontos do pacote, um por linha */}
        <Flex as="ul" direction="column" gap="0.5" mt="1.5" listStyleType="none">
          {u.acoes.map((a) => {
            const sa = SEVERIDADE[a.severidade] ?? SEVERIDADE.low
            const textos = nTextos(a)
            return (
              <Flex as="li" key={a.id} align="center" gap="1.5" textStyle="caption" color="fg.support" minW={0}>
                <Box w="6px" h="6px" borderRadius="full" bg={`intent.${sa.tone}.solid`} flexShrink={0} title={sa.rotulo} />
                <Text as="span" truncate>
                  {tituloCurto(a)}
                  {textos && (
                    <Text as="span" color="fg.muted">
                      {' '}· {textos}
                    </Text>
                  )}
                </Text>
              </Flex>
            )
          })}
        </Flex>
      </Box>
      {dec && <Tag tone={dec.tone} label={dec.rotulo} size="sm" />}
    </Flex>
  )
}

// O "porquê" de uma ação (conteúdo organizado por termo; o resto, texto do back)
function Porque({ a }) {
  const { detalhe } = partes(a)
  if (a.payload?.tipo === 'conteudo_por_pagina' && a.payload.termos?.length) return <PorqueConteudo a={a} detalhe={detalhe} />
  if (detalhe) return <TextoDoAgente texto={detalhe} />
  return (
    <Text textStyle="bodySm" color="fg.muted">
      Sem explicação além do resumo.
    </Text>
  )
}

// Painel do pacote: cada ponto numa seção própria, com título, gravidade, para onde vai e o porquê
function PontosDoPacote({ acoes }) {
  return (
    <Flex direction="column">
      {acoes.map((a, i) => (
        <Box key={a.id} pt={i ? '6' : 0} mt={i ? '6' : 0} borderTopWidth={i ? '2px' : 0} borderColor="border">
          <Text textStyle="caption" color="fg.muted" mb="1">
            <Text as="span" fontWeight="600">
              Ponto {i + 1} de {acoes.length}
            </Text>
          </Text>
          <Text as="h4" textStyle="itemName" color="fg.heading" mb="2">
            {partes(a).resumo}
          </Text>
          <Flex align="center" gap="3" flexWrap="wrap" mb="4">
            <Etiquetas a={a} />
            <Destino a={a} />
          </Flex>
          <Porque a={a} />
        </Box>
      ))}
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

function VariacaoLeitura({ secoes, decisoes, ...dec }) {
  // Itens selecionáveis da lista: uma ação sozinha OU um pacote "Executar junto" (2+ ações da mesma página)
  const unidades = useMemo(
    () =>
      secoes.flatMap((s) =>
        s.grupos.flatMap((g) => (g.juntas ? [{ id: `pacote-${g.id}`, dimensao: s.dimensao, acoes: g.acoes, pacote: true }] : g.acoes.map((a) => ({ id: a.id, dimensao: s.dimensao, acoes: [a] })))),
      ),
    [secoes],
  )
  const [ativaId, setAtivaId] = useState(unidades[0]?.id)
  const ativa = unidades.find((u) => u.id === ativaId) ?? unidades[0]
  const lider = ativa?.acoes[0] // no pacote, a decisão é guardada em todas; a 1ª ação representa o pacote
  const decididaDe = (u) => decisoes[u.acoes[0].id]?.estado
  // Depois de decidir, pula para o próximo item ainda sem decisão (triagem rápida)
  const proxima = (atual) => {
    const i = unidades.findIndex((u) => u.id === atual.id)
    return [...unidades.slice(i + 1), ...unidades.slice(0, i)].find((u) => !decididaDe(u) && u.id !== atual.id)
  }
  // Aprovar/Descartar/Desfazer valem para TODAS as ações do item (no pacote, os pontos vão juntos)
  const decidir = (_a, estado, motivo) => {
    ativa.acoes.forEach((a) => dec.decidir(a, estado, motivo))
    const p = proxima(ativa)
    if (p) setTimeout(() => setAtivaId(p.id), 350)
  }
  const desfazer = () => ativa.acoes.forEach((a) => dec.desfazer(a))
  const [fechadas, setFechadas] = useState(() => new Set(secoes.slice(1).map((s) => s.dimensao)))
  const alternar = (n) => setFechadas((s) => (s.has(n) ? new Set([...s].filter((x) => x !== n)) : new Set([...s, n])))
  // O item ativo sempre fica com a seção aberta (o pulo automático pode cair em outra dimensão)
  useEffect(() => {
    if (ativa && fechadas.has(ativa.dimensao)) setFechadas((s) => new Set([...s].filter((x) => x !== ativa.dimensao)))
  }, [ativa?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const resumo = !ativa ? '' : ativa.pacote ? `${ativa.acoes.length} pontos para tratar juntos nesta página` : partes(lider).resumo
  const destinos = ativa?.pacote ? [...new Set(ativa.acoes.map((a) => destino(a).rotulo))].join(' e ') : undefined
  return (
    <Grid templateColumns={{ base: '1fr', lg: 'minmax(300px, 2fr) 3fr' }} gap="4" alignItems="start">
      {/* overflow "clip" (e não "hidden"): corta os cantos do mesmo jeito, mas deixa o cabeçalho fixo funcionar */}
      <Box layerStyle="panel" overflow="clip" style={{ overflowClipMargin: '1px' }}>
        {secoes.map((s) => (
          <SecaoB key={s.dimensao} s={s} aberta={!fechadas.has(s.dimensao)} onAlternar={() => alternar(s.dimensao)}>
            {unidades
              .filter((u) => u.dimensao === s.dimensao)
              .map((u) =>
                u.pacote ? (
                  <ItemPacote key={u.id} u={u} ativo={u.id === ativa?.id} decidida={decididaDe(u)} onClick={() => setAtivaId(u.id)} />
                ) : (
                  <ItemB key={u.id} a={u.acoes[0]} ativo={u.id === ativa?.id} decidida={decididaDe(u)} onClick={() => setAtivaId(u.id)} />
                ),
              )}
          </SecaoB>
        ))}
      </Box>
      {ativa && (
        <Flex layerStyle="panel" direction="column" position={{ lg: 'sticky' }} top="4" maxH={{ lg: ALTURA_MAX_B }} overflow="hidden">
          {/* topo fixo, em 3 grupos com respiro entre eles (Thiago, 23/11/2026):
              1. contexto (dimensão + etiquetas) · 2. o quê (título) · 3. onde + para onde vai */}
          <Flex direction="column" gap="4" px={{ base: '4', md: '6' }} pt={{ base: '4', md: '6' }} pb="5" borderBottomWidth="1px" borderColor="border.subtle">
            <Flex direction="column" gap="2">
              <Text textStyle="caption" color="fg.muted">
                Dimensão {lider.dimensao} · {lider.dimensao_nome}
              </Text>
              {ativa.pacote ? (
                <Flex gap="1.5" flexWrap="wrap">
                  <Tag tone={(SEVERIDADE[sevMaisAlta(ativa.acoes)] ?? SEVERIDADE.low).tone} label={(SEVERIDADE[sevMaisAlta(ativa.acoes)] ?? SEVERIDADE.low).rotulo} dot size="sm" />
                  <Tag tone="info" icon="workflow" label="Executar junto" size="sm" title="Pontos da mesma página: aprovar e fazer de uma vez." />
                </Flex>
              ) : (
                <Etiquetas a={lider} />
              )}
            </Flex>
            <Text as="h3" textStyle="sectionTitle" color="fg.heading">
              {resumo}
            </Text>
            <Flex direction="column" gap="2.5">
              <BlocoOnde key={ativa.id} a={lider} />
              {ativa.pacote ? (
                <Text textStyle="caption" color="fg.muted">
                  Ao aprovar, os {ativa.acoes.length} pontos são aprovados juntos.
                </Text>
              ) : (
                <Destino a={lider} />
              )}
            </Flex>
          </Flex>
          {/* meio: o porquê, rola por dentro */}
          <Box key={ativa.id} flex="1" minH="80px" overflowY="auto" px={{ base: '4', md: '6' }} py="5">
            {ativa.pacote ? (
              <PontosDoPacote acoes={ativa.acoes} />
            ) : (
              // Sem o título "Por que esta ação existe" (Thiago, 25/11/2026): o texto já tem hierarquia própria
              <Porque a={lider} />
            )}
          </Box>
          {/* rodapé fixo: decisão (no pacote, vale para todos os pontos) */}
          <Box px={{ base: '4', md: '6' }} py="4" borderTopWidth="1px" borderColor="border.subtle">
            <Decisao key={ativa.id} a={lider} decisoes={decisoes} {...dec} decidir={decidir} desfazer={desfazer} destinos={destinos} tamanho="sm" cheio />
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

export function FilaDeAcoes({ dados, variacao = 'leitura' }) {
  const [filtro, setFiltro] = useState('pendentes')
  const [ordem, setOrdem] = useState('criticas')
  const { decisoes, decidir, desfazer } = useDecisoes()

  // Seções com as ações do filtro ativo (pendentes vêm da API; as outras, das decisões feitas na tela)
  const secoes = useMemo(() => {
    const est = FILTROS.find((f) => f.chave === filtro)?.estado
    const filtradas = (dados?.secoes ?? [])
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
    return ordenarSecoes(filtradas, ordem)
  }, [dados, filtro, decisoes, ordem])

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
        {/* Ordenar: na linha dos filtros, à direita (Thiago, 25/11/2026) */}
        <Flex align="flex-end" justify="space-between" gap="3" flexWrap="wrap">
          <Filtros contagens={contagens} ativo={filtro} onChange={setFiltro} />
          <Ordenar valor={ordem} onChange={setOrdem} />
        </Flex>
      </Box>

      {total === 0 ? (
        filtro === 'pendentes' ? (
          <Vazio titulo="Nenhuma ação pendente" descricao="Tudo o que a auditoria apontou já foi decidido." />
        ) : (
          <Vazio titulo={`Nenhuma ação em "${FILTROS.find((f) => f.chave === filtro)?.rotulo}" nesta tela`} descricao="No protótipo só existem as pendentes; aprove ou descarte uma para vê-la aqui." />
        )
      ) : variacao === 'leitura' ? (
        <VariacaoLeitura key={`${filtro}-${ordem}`} {...props} />
      ) : (
        <VariacaoLista key={`${filtro}-${ordem}`} {...props} />
      )}
    </Flex>
  )
}
