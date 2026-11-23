import { useState } from 'react'
import { Box, Button, Flex, Grid, Table, Text } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'
import { Paginacao } from '../Paginacao.jsx'

// Prontuário · Poda — páginas fracas (o que consolidar, melhorar ou remover).
// Fonte: GET /projects/:id/achados-de-poda (e analysis.peso_morto para o número da Visão geral).
// Cópia das regras e textos do homolog (componentes nF, rF, iF, aF, tF e helpers BP, HP, JP, YP, NP).
// Decisões do Thiago (23/11/2026):
//   - painel abaixo das Dimensões, RECOLHÍVEL e começando FECHADO, igual ao homolog (menos informação na
//     tela); o clique no Peso morto da Visão geral abre e desce até ele;
//   - botões "Processar poda" / "Reprocessar" / "Tentar de novo" (no homolog, "Rodar poda" / "Rodar de novo").

// ── Regras e textos do homolog ───────────────────────────────────────────────
const DECISAO = {
  consolidar: { rotulo: 'Consolidar', tone: 'info' },
  melhorar: { rotulo: 'Melhorar', tone: 'warning' },
  remover: { rotulo: 'Remover', tone: 'danger' },
}
const BACKLINKS = { nao_verificado: 'não verificados', com_backlink: 'com backlinks', sem_backlink: 'sem backlinks' }
const TOM_ACAO = { pending: 'warning', awaiting_cs: 'warning', approved: 'success', exported: 'info', in_execution: 'info', pending_validation: 'warning', validated: 'success', discarded: 'neutral', carried_over: 'neutral' }
const MOTIVO_LINHA = {
  'pagina-contratada': 'Página contratada: a poda nunca recomenda remover nem consolidar.',
  'destino-da-consolidacao': 'Fica como destino das páginas que consolidam nela.',
  'destino-sem-cliques': 'O destino também não recebe cliques: todo o grupo está sem tráfego.',
}
// Por que a poda não pôde avaliar (jP do homolog). "Rode" → "Processe", para casar com o botão.
const MOTIVO_INDISPONIVEL = {
  'sem-crawl': 'Este projeto ainda não tem varredura com páginas HTML. Processe a Dimensão 1 primeiro — a poda lê as páginas da última varredura.',
  'hard-stop-posicionamento': 'O relatório do MPI Plus veio sem posicionamento no mês fechado (Hard Stop). A poda volta quando ele chegar.',
  'estudo-travado': 'A Dimensão 1 encontrou problema crítico no estudo, e a poda fica bloqueada até o estudo ser refeito no MPI Plus e a Dimensão 1 ser reprocessada sem crítico.',
  'sem-html-no-disco': 'Os arquivos de HTML desta varredura não estão mais guardados (o provedor os mantém por 7 dias). Processe a Dimensão 1 para uma varredura nova e depois a poda.',
  'sem-universo-mpi': 'Nenhuma palavra contratada casou com página do site, então não há páginas para avaliar.',
  'comparacao-grande-demais': 'O site tem páginas demais para comparar quase-duplicatas de uma vez, e a poda não foi concluída.',
  'janela-invalida': 'A janela de cliques da régua está fora do que o Google guarda. Ajuste a régua da poda na Parametrização.',
  'erro-inesperado': 'Erro inesperado nesta execução. O detalhe técnico foi registrado no log.',
  'execucao-travada': 'A execução anterior não terminou — o processamento foi interrompido. Processe a poda de novo.',
}
const MOTIVO_PADRAO = 'Não foi possível concluir a poda agora. Tente de novo em alguns minutos.'
// No máximo 25 linhas por página (Thiago, 23/11/2026; o homolog usa 50). Paginação embaixo da tabela.
const POR_PAGINA = 25

const n = (v) => (Number.isFinite(v) ? v.toLocaleString('pt-BR') : '—')
const pct = (v) => (Number.isFinite(v) ? `${v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%` : '—')
const caminho = (url) => {
  if (typeof url !== 'string' || !url.trim()) return null
  try {
    const u = new URL(url.trim())
    return `${u.pathname}${u.search}`
  } catch {
    return url
  }
}
const dataHora = (iso) => {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

// Etiquetas das fontes da execução (BP do homolog)
function fontes(f = {}) {
  const l = []
  if (f.gsc === 'ok') l.push({ texto: 'Search Console: ok', tone: 'success' })
  if (f.gsc === 'indisponivel') l.push({ texto: 'Search Console: indisponível', tone: 'danger' })
  if (f.gsc_cobertura === 'parcial') l.push({ texto: 'Search Console cobre só parte das páginas', tone: 'warning' })
  if (f.gsc_cobertura === 'nao_verificada') l.push({ texto: 'Cobertura do Search Console não verificada', tone: 'warning' })
  if (f.backlinks && f.backlinks !== 'nao_verificado' && BACKLINKS[f.backlinks]) l.push({ texto: `Backlinks: ${BACKLINKS[f.backlinks]}`, tone: 'neutral' })
  if (f.duplicatas === 'ok') l.push({ texto: 'Quase-duplicatas: comparadas', tone: 'neutral' })
  if (f.duplicatas === 'indisponivel') l.push({ texto: 'Quase-duplicatas: indisponível', tone: 'warning' })
  if (f.universo_mpi === 'vazio') l.push({ texto: 'Nenhuma página contratada encontrada no site', tone: 'warning' })
  return l
}

// Páginas que ficaram de fora da avaliação (zP do homolog)
function foraDaAvaliacao(na = {}) {
  const v = (k) => (Number.isFinite(na[k]) ? na[k] : 0)
  const l = [
    v('nova') > 0 && `${v('nova')} nova(s), ainda sem idade para serem avaliadas`,
    v('sem_html') > 0 && `${v('sem_html')} sem HTML guardado`,
    v('sem_texto') > 0 && `${v('sem_texto')} sem nenhum texto visível`,
    v('fora_da_propriedade') > 0 && `${v('fora_da_propriedade')} fora da propriedade do Search Console`,
  ].filter(Boolean)
  return l.length ? l.join(' · ') : null
}

// Situação da página (YP do homolog)
function situacao(p) {
  if (p.acao) return { rotulo: p.acao.estado_rotulo ?? 'Estado desconhecido', tone: TOM_ACAO[p.acao.estado] ?? 'neutral' }
  const dim = /^dimensao-(\d+)$/.exec(p.motivo_sem_acao ?? '')
  if (dim) return { rotulo: `Já tratada na Dimensão ${dim[1]}`, tone: 'neutral' }
  if (p.motivo === 'pagina-contratada') return { rotulo: 'Página contratada', tone: 'neutral' }
  if (p.idade === 'nova') return { rotulo: 'Página nova', tone: 'neutral' }
  return { rotulo: 'Sem ação', tone: 'neutral' }
}

// ── Peso morto para a Visão geral (RP do homolog) ────────────────────────────
// null = não mostra o bloco (a poda nunca rodou). Informativo: não altera a Saúde técnica.
const INFORMATIVO = 'Informativo: não altera a Saúde técnica.'
export function lerPesoMorto(pm) {
  const st = pm?.status
  if (!pm || st === 'nunca_rodou') return null
  const sem = (valor, texto) => ({ valor, semNumero: true, ajuda: `${texto} ${INFORMATIVO}` })
  if (st === 'running') return sem('em andamento', 'A poda está processando agora.')
  if (st === 'done') {
    if (!Number.isFinite(pm.pct)) return sem('não avaliado', 'A poda foi processada, mas nenhuma página foi avaliada.')
    return { valor: pct(pm.pct), semNumero: false, fracas: pm.fracas, avaliadas: pm.avaliadas, ajuda: `Páginas fracas ÷ páginas avaliadas na poda deste ciclo. ${INFORMATIVO}` }
  }
  if (st === 'unavailable') return sem('não avaliado', 'A poda não pôde avaliar este projeto (dado indisponível). Veja o motivo na Poda.')
  if (st === 'failed') return sem('não avaliado', 'A última execução da poda não terminou.')
  return sem('não avaliado', 'A poda devolveu um estado que esta tela ainda não conhece.')
}

// ── peças ────────────────────────────────────────────────────────────────────
function Aviso({ tone = 'warning', icone = 'warning', titulo, children }) {
  return (
    <Flex gap="2" align="flex-start" px="3" py="2.5" bg={`intent.${tone}.surface`} borderWidth="1px" borderColor={`intent.${tone}.border`} borderRadius="l2">
      <Icon name={icone} size={16} color={`intent.${tone}.fg`} mt="1px" flexShrink={0} />
      <Box textStyle="bodySm" color="fg.heading">
        {titulo && (
          <Text fontWeight="700" mb="0.5">
            {titulo}
          </Text>
        )}
        {children}
      </Box>
    </Flex>
  )
}

function Numeros({ t }) {
  const itens = [
    { chave: 'peso', rotulo: 'Peso morto', valor: pct(t?.peso_morto_pct), ajuda: 'Páginas fracas ÷ páginas avaliadas. Sem página avaliada não há percentual: aparece "—", e não 0%.' },
    { chave: 'fracas', rotulo: 'Páginas fracas', valor: n(t?.fracas), de: t?.avaliadas != null ? n(t.avaliadas) : null },
    { chave: 'remover', rotulo: 'Recomendação: remover', valor: n(t?.remover), cor: t?.remover > 0 ? 'intent.danger.fg' : undefined },
    { chave: 'consolidar', rotulo: 'Recomendação: consolidar', valor: n(t?.consolidar) },
    { chave: 'melhorar', rotulo: 'Recomendação: melhorar', valor: n(t?.melhorar) },
  ]
  return (
    <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' }} gap="3">
      {itens.map((i) => (
        <Box key={i.chave} layerStyle="inset" p="4" title={i.ajuda}>
          <Text textStyle="caption" color="fg.muted" mb="1">
            {i.rotulo}
          </Text>
          <Flex align="baseline" gap="1.5">
            <Text textStyle="metric" color={i.cor ?? 'fg.heading'} fontVariantNumeric="tabular-nums">
              {i.valor}
            </Text>
            {i.de && (
              <Text textStyle="caption" color="fg.muted">
                de {i.de}
              </Text>
            )}
          </Flex>
        </Box>
      ))}
    </Grid>
  )
}

// Filtro por recomendação — mesmo visual do seletor Blocos/Lista das Dimensões
function Filtro({ t, valor, onChange }) {
  const opcoes = [
    { id: null, rotulo: `Todas (${n((t?.consolidar ?? 0) + (t?.melhorar ?? 0) + (t?.remover ?? 0))})` },
    { id: 'remover', rotulo: `Remover (${n(t?.remover ?? 0)})` },
    { id: 'consolidar', rotulo: `Consolidar (${n(t?.consolidar ?? 0)})` },
    { id: 'melhorar', rotulo: `Melhorar (${n(t?.melhorar ?? 0)})` },
  ]
  return (
    <Flex role="group" aria-label="Recomendação" display="inline-flex" flexWrap="wrap" gap="0.5" p="0.5" bg="bg.subtle" borderRadius="l2">
      {opcoes.map((o) => {
        const ativo = o.id === valor
        return (
          <Box
            key={o.id ?? 'todas'}
            as="button"
            type="button"
            onClick={() => onChange(o.id)}
            aria-pressed={ativo}
            px="2.5"
            h="26px"
            borderRadius="l1"
            borderWidth="1px"
            borderColor={ativo ? 'border' : 'transparent'}
            bg={ativo ? 'bg.panel' : 'transparent'}
            color={ativo ? 'fg.heading' : 'fg.muted'}
            textStyle="label"
            whiteSpace="nowrap"
            _hover={ativo ? undefined : { color: 'fg.heading' }}
          >
            {o.rotulo}
          </Box>
        )
      })}
    </Flex>
  )
}

function Vazio({ titulo, descricao }) {
  return (
    <Flex direction="column" align="center" justify="center" gap="1" minH="96px" borderWidth="1px" borderStyle="dashed" borderColor="border" borderRadius="l2" px="4" py="5" textAlign="center">
      <Text textStyle="bodySm" fontWeight="600" color="fg.heading">
        {titulo}
      </Text>
      {descricao && (
        <Text textStyle="caption" color="fg.muted">
          {descricao}
        </Text>
      )}
    </Flex>
  )
}

function Tabela({ paginas }) {
  return (
    <Table.ScrollArea borderWidth="1px" borderColor="border.subtle" borderRadius="l2">
      <Table.Root size="sm">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Página</Table.ColumnHeader>
            <Table.ColumnHeader>Recomendação</Table.ColumnHeader>
            <Table.ColumnHeader textAlign="end">Cliques (Google, 180 dias)</Table.ColumnHeader>
            <Table.ColumnHeader textAlign="end">Palavras</Table.ColumnHeader>
            <Table.ColumnHeader>Quase-duplicata de</Table.ColumnHeader>
            <Table.ColumnHeader>Backlinks</Table.ColumnHeader>
            <Table.ColumnHeader>Situação</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {paginas.map((p) => {
            const d = DECISAO[p.decisao]
            const notas = [MOTIVO_LINHA[p.motivo], p.exige_confirmacao_cs ? 'Exige confirmação do CS' : null].filter(Boolean)
            const destino = p.decisao === 'consolidar' ? caminho(p.consolidar_em) : null
            const vizinha = caminho(p.quase_duplicata_de)
            const s = situacao(p)
            return (
              <Table.Row key={p.url}>
                <Table.Cell maxW="280px">
                  <Text textStyle="bodySm" color="fg.heading" truncate title={p.url}>
                    {caminho(p.url)}
                  </Text>
                </Table.Cell>
                <Table.Cell>
                  {d ? <Tag tone={d.tone} label={d.rotulo} size="sm" /> : '—'}
                  {destino && (
                    <Text textStyle="caption" color="fg.muted" mt="0.5">
                      em {destino}
                    </Text>
                  )}
                  {notas.map((t) => (
                    <Text key={t} textStyle="caption" color="fg.muted" mt="0.5">
                      {t}
                    </Text>
                  ))}
                </Table.Cell>
                <Table.Cell textAlign="end" fontVariantNumeric="tabular-nums">
                  {n(p.cliques_180d)}
                </Table.Cell>
                <Table.Cell textAlign="end" fontVariantNumeric="tabular-nums">
                  {n(p.palavras)}
                </Table.Cell>
                <Table.Cell>
                  {vizinha ? (
                    <Text textStyle="caption" color="fg.heading">
                      {vizinha}
                      {Number.isFinite(p.similaridade) && (
                        <Text as="span" color="fg.muted">
                          {' '}
                          · {p.similaridade.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </Text>
                      )}
                    </Text>
                  ) : (
                    '—'
                  )}
                </Table.Cell>
                <Table.Cell>
                  <Text textStyle="caption" color="fg.muted">
                    {BACKLINKS[p.backlinks] ?? 'não informado'}
                  </Text>
                </Table.Cell>
                <Table.Cell>
                  <Tag tone={s.tone} label={s.rotulo} size="sm" />
                </Table.Cell>
              </Table.Row>
            )
          })}
        </Table.Body>
      </Table.Root>
    </Table.ScrollArea>
  )
}

// ── seção ────────────────────────────────────────────────────────────────────
export const ID_PODA = 'bloco-poda'

export function Poda({ dados, aberta, onAlternar }) {
  const [filtro, setFiltroEstado] = useState(null)
  const [pagina, setPagina] = useState(1)
  const setFiltro = (f) => {
    setFiltroEstado(f)
    setPagina(1)
  }
  const status = dados?.status ?? 'nunca_rodou'
  const t = dados?.totais
  const rodando = status === 'running'
  const jaRodou = !['nunca_rodou'].includes(status)
  const botao = status === 'nunca_rodou' ? 'Processar poda' : status === 'failed' ? 'Tentar de novo' : 'Reprocessar'
  const quando = dataHora(dados?.executado_em)
  const filtradas = (dados?.paginas ?? []).filter((p) => !filtro || p.decisao === filtro)
  const ultimaPagina = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA))
  const inicio = (Math.min(pagina, ultimaPagina) - 1) * POR_PAGINA
  const paginas = filtradas.slice(inicio, inicio + POR_PAGINA)
  const temResultado = status === 'done' || (rodando && t)
  const fora = foraDaAvaliacao(t?.nao_avaliadas)
  const avisos = [
    dados?.fontes?.backlinks === 'nao_verificado' && 'Backlinks não verificados: ainda não há fonte de links externos, então confira à mão antes de aprovar uma remoção.',
    fora && `Fora da avaliação: ${fora}.`,
  ].filter(Boolean)

  return (
    <Box id={ID_PODA} layerStyle="panel" scrollMarginTop="4">
      {/* Cabeçalho clicável: abre e fecha (igual ao homolog) */}
      <Flex
        as="button"
        type="button"
        onClick={onAlternar}
        aria-expanded={aberta}
        aria-controls={`${ID_PODA}-conteudo`}
        w="100%"
        align="center"
        justify="space-between"
        gap="3"
        p={{ base: '4', md: '6' }}
        textAlign="left"
        borderRadius="inherit"
        _hover={{ bg: 'bg.subtle' }}
      >
        <Flex align="center" gap="2.5" minW={0}>
          <Icon name="chevron-right" size={16} color="fg.muted" transform={aberta ? 'rotate(90deg)' : undefined} transition="transform 0.15s" flexShrink={0} />
          <Box minW={0}>
            <Text as="h2" textStyle="sectionTitle" color="fg.heading">
              Poda — páginas fracas
            </Text>
            <Text textStyle="caption" color="fg.muted">
              O que consolidar, melhorar ou remover
            </Text>
          </Box>
        </Flex>
        <Text textStyle="caption" fontWeight="600" color="fg.link" flexShrink={0}>
          {aberta ? 'Ocultar' : 'Mostrar'}
        </Text>
      </Flex>

      {aberta && (
        <Box id={`${ID_PODA}-conteudo`} px={{ base: '4', md: '6' }} pb={{ base: '4', md: '6' }}>
          {/* Última execução + fontes + botão */}
          <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" mb="3">
            <Flex align="center" gap="2" flexWrap="wrap">
              {jaRodou && (
                <>
                  <Text textStyle="caption" color="fg.support">
                    {rodando ? 'Execução em andamento' : `Última execução da poda do projeto${quando ? ` · ${quando}` : ''}`}
                  </Text>
                  {!rodando && fontes(dados?.fontes).map((f) => <Tag key={f.texto} tone={f.tone} label={f.texto} size="sm" />)}
                </>
              )}
            </Flex>
            <Button size="xs" variant="outline" disabled={rodando} title={rodando ? 'A poda já está processando' : undefined}>
              <Icon name="play" size={12} />
              {botao}
            </Button>
          </Flex>

          <Text textStyle="caption" color="fg.muted" mb="4">
            A poda só recomenda: consolidar, melhorar ou remover é decisão do analista — e, para remover, também do CS com o cliente — e acontece fora do GM.
          </Text>

          <Flex direction="column" gap="4">
            {rodando && (
              <Aviso tone="info" icone="clock">
                A poda está processando agora. {t ? 'Os números abaixo são da execução anterior.' : ''}
              </Aviso>
            )}
            {status === 'unavailable' && <Aviso titulo="A poda não pôde avaliar este projeto.">{MOTIVO_INDISPONIVEL[dados?.motivo] ?? MOTIVO_PADRAO}</Aviso>}
            {status === 'failed' && (
              <Aviso tone="danger" icone="x" titulo="A última execução da poda não terminou.">
                {MOTIVO_INDISPONIVEL[dados?.motivo] ?? MOTIVO_PADRAO}
              </Aviso>
            )}
            {status === 'nunca_rodou' && <Vazio titulo="A poda ainda não foi processada neste projeto" descricao="Ela lê as páginas da última varredura e recomenda o que consolidar, melhorar ou remover." />}

            {temResultado && (
              <>
                <Numeros t={t} />
                {avisos.length > 0 && (
                  <Aviso>
                    {avisos.map((a) => (
                      <Text key={a}>{a}</Text>
                    ))}
                  </Aviso>
                )}
                {t?.fracas > 0 && <Filtro t={t} valor={filtro} onChange={setFiltro} />}
                {paginas.length > 0 ? (
                  <>
                    <Tabela paginas={paginas} />
                    {/* Contagem à esquerda, paginação à direita (no homolog, a contagem fica sozinha à direita) */}
                    <Flex align="center" justify="space-between" gap="3" flexWrap="wrap">
                      <Text textStyle="caption" color="fg.muted">
                        {n(inicio + 1)}–{n(inicio + paginas.length)} de {n(filtradas.length)}
                      </Text>
                      <Paginacao pagina={Math.min(pagina, ultimaPagina)} ultimaPagina={ultimaPagina} onChange={setPagina} />
                    </Flex>
                  </>
                ) : filtro ? (
                  <Vazio titulo="Nenhuma página com esta recomendação" descricao="Troque o filtro para ver as outras recomendações desta execução." />
                ) : t?.avaliadas ? (
                  <Vazio titulo={`Nenhuma página fraca nas ${n(t.avaliadas)} avaliadas`} descricao="Nada a recomendar para este projeto nesta execução." />
                ) : (
                  <Vazio titulo="Nenhuma página foi avaliada" descricao={fora ?? 'A execução não encontrou páginas com HTML e com idade para serem avaliadas.'} />
                )}
              </>
            )}
          </Flex>
        </Box>
      )}
    </Box>
  )
}
