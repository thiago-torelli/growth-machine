import { useState } from 'react'
import { Box, Button, Flex, Text, Textarea } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'

// Prontuário · Sugestões de bonificação — palavras parecidas com o estudo, para oferecer ao cliente (upsell).
// Veio da aba Briefing & Estudo (Thiago, 09/12/2026), logo abaixo da Poda, no mesmo formato dela
// (painel recolhível, começa fechado).
// ⚠️ REGRA EM ABERTO: o bloco só aparece quando o projeto atinge um nível X de qualidade — o dev define com o PO.
//    No protótipo ele aparece sempre.
// Fonte: GET /projects/:id/bonificacao (+ /bonificacao-runs/premissas, POST /bonificacao-runs,
// PATCH /bonificacao/sugestoes/:id, POST /bonificacao/sugestoes/:id/enviar-ao-mpi-plus).
// Textos e regras copiados do código do homolog (componentes IB, RB, zB, HB, KB, qB, XB, $B e helpers eV, tV,
// nV, rV, aV, oV, sV, cV, EB — bundle index-PgJztCug.js, 09/12/2026). Plurais por extenso no lugar de "(s)".

// ── Regras e textos do homolog ───────────────────────────────────────────────
const SELO = {
  aceita: { label: 'Aguardando envio ao MPI Plus (Gate 1)', tone: 'info' },
  tetoAtingido: { label: 'Teto de bonificação atingido', tone: 'warning' },
  enviada: { label: 'Enviada ao MPI Plus', tone: 'success' },
  incorporada: { label: 'No estudo aprovado', tone: 'success' },
  vencida: { label: 'Vencida sem estudo aprovado', tone: 'warning' },
}
const MOTIVO_EXCLUSAO = {
  'quase-sinonimo': (e) => (e ? `quase igual a ${e}` : 'quase igual a uma palavra do estudo'),
  'ja-tem-pagina': (e) => (e ? `já tem página: ${caminho(e)}` : 'já tem página no site'),
  'sem-vaga': () => 'sem vaga no teto',
}
const MIN_JUSTIFICATIVA = 10

const n = (v) => (Number.isFinite(v) ? v.toLocaleString('pt-BR') : '—')
const plural = (v, um, varios) => `${n(v ?? 0)} ${v === 1 ? um : varios}`
const data = (iso) => (iso ? new Date(iso).toLocaleDateString('pt-BR') : null)
const caminho = (url) => {
  try {
    return new URL(url).pathname
  } catch {
    return url
  }
}
const volume = (v) => (v == null ? 'volume não disponível' : `${n(v)} ${v === 1 ? 'busca/mês' : 'buscas/mês'}`)
const parecida = (s) => {
  if (!Number.isFinite(s.similarity)) return null
  const p = Math.round(s.similarity * 100)
  return s.reference_keyword ? `parecida com ${s.reference_keyword} (${p}%)` : `${p}% parecida com o estudo`
}
const origem = (s) => (s.source_keyword ? `pesquisa relacionada a ${s.source_keyword}` : null)
const decisao = (s) => {
  const enviada = ['enviada', 'incorporada', 'vencida'].includes(s.status) && !!s.sent_to_mpi_plus_at
  const o = s.status === 'descartada' ? 'descartada' : enviada ? 'enviada' : 'aceita'
  const quem = s.decided_by?.name ? ` por ${s.decided_by.name}` : ''
  const quando = data(enviada ? s.sent_to_mpi_plus_at : s.decided_at)
  return `${o}${quem}${quando ? ` · ${quando}` : ''}`
}
const prazo = (iso) => {
  if (!iso) return null
  const fim = new Date(iso)
  const d = Math.round((new Date(fim.toDateString()) - new Date(new Date().toDateString())) / 864e5)
  if (fim <= new Date()) return `prazo encerrado em ${data(iso)}`
  return d <= 0 ? 'vence hoje' : d === 1 ? `vence amanhã (${data(iso)})` : `vence em ${d} dias (${data(iso)})`
}
const tinhaSidoEnviada = (s) => (s.status === 'descartada' && s.sent_to_mpi_plus_at ? `tinha sido enviada ao MPI Plus em ${data(s.sent_to_mpi_plus_at)}` : null)
const entrouNoEstudo = (s) => (s.status === 'incorporada' ? `entrou no estudo aprovado em ${data(s.incorporated_at)}` : null)
const venceu = (s) => (s.status === 'vencida' && s.expired_at ? `venceu em ${data(s.expired_at)}` : null)
const exclusao = (s) => MOTIVO_EXCLUSAO[s.exclusion_reason]?.(s.exclusion_evidence) ?? s.exclusion_reason ?? 'excluída'

// Descartar fica vermelho ao passar o mouse (mesma regra da aba Briefing, Thiago, 09/12/2026)
const HOVER_PERIGO = { color: 'intent.danger.fg', bg: 'intent.danger.surface' }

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

function Vazio({ titulo, descricao }) {
  return (
    <Flex direction="column" align="center" justify="center" gap="1" minH="96px" borderWidth="1px" borderStyle="dashed" borderColor="border" borderRadius="l2" px="4" py="5" textAlign="center">
      <Text textStyle="bodySm" fontWeight="600" color="fg.heading">
        {titulo}
      </Text>
      <Text textStyle="caption" color="fg.muted">
        {descricao}
      </Text>
    </Flex>
  )
}

function BotaoDescartar({ palavra, ...props }) {
  return (
    <Button size="xs" variant="ghost" color="fg.muted" _hover={HOVER_PERIGO} aria-label={`Descartar ${palavra}`} {...props}>
      Descartar
    </Button>
  )
}

// Uma palavra: nome + selo, detalhes em cinza, ações à direita
function Palavra({ s, selo, detalhes, nota, acoes, painel }) {
  return (
    <Box as="li" py="2.5" borderTopWidth="1px" borderColor="border.subtle" _first={{ borderTopWidth: '0' }}>
      <Flex align="center" justify="space-between" gap="3" flexWrap="wrap">
        <Box minW={0} flex="1">
          <Flex align="center" gap="2" flexWrap="wrap">
            <Text textStyle="itemName" color="fg.heading" overflowWrap="anywhere">
              {s.keyword}
            </Text>
            {selo && <Tag tone={selo.tone} label={selo.label} size="sm" />}
          </Flex>
          <Text textStyle="caption" color="fg.muted" mt="0.5">
            {detalhes.filter(Boolean).join(' · ')}
          </Text>
          {nota && (
            <Text textStyle="caption" color="fg.muted" mt="0.5" overflowWrap="anywhere">
              {nota}
            </Text>
          )}
        </Box>
        {acoes && (
          <Flex gap="1" flexShrink={0}>
            {acoes}
          </Flex>
        )}
      </Flex>
      {painel}
    </Box>
  )
}

// Enviada: descartar pede justificativa (mínimo de 10 caracteres)
function Enviada({ s, onDescartar }) {
  const [aberto, setAberto] = useState(false)
  const [texto, setTexto] = useState('')
  const curto = texto.trim().length < MIN_JUSTIFICATIVA
  return (
    <Palavra
      s={s}
      selo={SELO.enviada}
      detalhes={[decisao(s), prazo(s.expires_at), volume(s.search_volume), parecida(s)]}
      acoes={aberto ? null : <BotaoDescartar palavra={s.keyword} onClick={() => setAberto(true)} />}
      painel={
        aberto && (
          <Box mt="2">
            <Text as="label" htmlFor={`descarte-${s.id}`} display="block" textStyle="label" color="fg.support" mb="1">
              Por que esta palavra sai do MPI Plus?
            </Text>
            <Textarea id={`descarte-${s.id}`} size="sm" rows={2} maxLength={2000} autoFocus placeholder="Ex.: o cliente deixou de vender essa linha de produto." value={texto} onChange={(e) => setTexto(e.target.value)} />
            <Text textStyle="caption" color="fg.muted" mt="1">
              A palavra sai da lista que o MPI Plus lê e libera a vaga. Se ela já entrou no estudo, a remoção é feita no MPI Plus.
            </Text>
            <Flex gap="2" mt="2" align="center" flexWrap="wrap">
              <Button size="xs" colorPalette="red" disabled={curto} onClick={() => onDescartar(texto.trim())}>
                Confirmar descarte
              </Button>
              <Button size="xs" variant="ghost" onClick={() => (setAberto(false), setTexto(''))}>
                Cancelar
              </Button>
              <Text textStyle="caption" color={curto ? 'intent.warning.fg' : 'fg.muted'}>
                {curto ? `Mínimo de ${MIN_JUSTIFICATIVA} caracteres.` : `${texto.trim().length} caracteres`}
              </Text>
            </Flex>
          </Box>
        )
      }
    />
  )
}

function Lista({ children }) {
  return (
    <Box as="ul" listStyleType="none" m="0" p="0">
      {children}
    </Box>
  )
}

// Subtítulo de cada lista: mesmo padrão da Revisão da varredura (sublinhado na cor do título, 2px)
function Secao({ titulo, children }) {
  return (
    <Box>
      <Text as="h3" textStyle="cardTitle" color="fg.heading" w="fit-content" maxW="100%" pb="2" mb="1" borderBottomWidth="2px" borderColor="fg.heading">
        {titulo}
      </Text>
      {children}
    </Box>
  )
}

// Listas de consulta (No estudo aprovado, Descartadas, Excluídas): fechadas, abrem num clique (igual ao homolog)
function Recolhivel({ titulo, children }) {
  const [aberto, setAberto] = useState(false)
  return (
    <Box>
      <Box as="button" type="button" onClick={() => setAberto((v) => !v)} aria-expanded={aberto} display="inline-flex" alignItems="center" gap="1" textStyle="label" fontWeight="600" color="fg.link">
        <Icon name="chevron-right" size={14} transform={aberto ? 'rotate(90deg)' : undefined} transition="transform 0.15s" />
        {titulo}
      </Box>
      {aberto && <Box mt="1">{children}</Box>}
    </Box>
  )
}

// ── bloco ────────────────────────────────────────────────────────────────────
export const ID_BONIFICACAO = 'bloco-bonificacao'

export function Bonificacao({ dados, aberta, onAlternar }) {
  const [listas, setListas] = useState(() => ({
    sugeridas: dados.sugeridas ?? [],
    aceitas: dados.aceitas ?? [],
    enviadas: dados.enviadas ?? [],
    vencidas: dados.vencidas ?? [],
    incorporadas: dados.incorporadas ?? [],
    descartadas: dados.descartadas ?? [],
    excluidas: dados.excluidas ?? [],
  }))
  const { sugeridas, aceitas, enviadas, vencidas, incorporadas, descartadas, excluidas } = listas
  const ex = dados.execucao ?? {}
  const status = ex.status ?? 'nunca_rodou'
  const c = ex.contadores

  // Vagas: o limite é fixo (teto % do pacote); "aceitas ou enviadas" ocupam vaga
  const v = dados.vagas ?? {}
  const ocupadas = aceitas.length + enviadas.length
  const vagas = Math.max(0, (v.limite ?? 0) - (v.bonificadas ?? 0) - ocupadas)
  const semVaga = vagas === 0
  const excedente = v.excedente ?? 0

  // Protótipo: as decisões mudam só a tela
  const mover = (de, para, s, extra = {}) =>
    setListas((l) => ({ ...l, [de]: l[de].filter((x) => x.id !== s.id), [para]: [{ ...s, ...extra }, ...l[para]] }))
  const agora = () => new Date().toISOString()
  const enviar = (de, s) =>
    mover(de, 'enviadas', s, { status: 'enviada', decided_by: { name: 'Helena Costa' }, decided_at: agora(), sent_to_mpi_plus_at: agora(), expires_at: new Date(Date.now() + 30 * 864e5).toISOString() /* ⚠️ prazo de 30 dias inventado */ })
  const descartar = (de, s, motivo) => mover(de, 'descartadas', s, { status: 'descartada', decided_by: { name: 'Helena Costa' }, decided_at: agora(), discard_reason: motivo ?? null })
  const desfazer = (s) => mover('descartadas', 'sugeridas', s, { status: 'sugerida', decided_by: null, decided_at: null, discard_reason: null, sent_to_mpi_plus_at: null })

  const aguardando = sugeridas.length
  return (
    <Box id={ID_BONIFICACAO} layerStyle="panel" scrollMarginTop="4">
      {/* Cabeçalho clicável: abre e fecha (igual à Poda) */}
      <Flex
        as="button"
        type="button"
        onClick={onAlternar}
        aria-expanded={aberta}
        aria-controls={`${ID_BONIFICACAO}-conteudo`}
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
              Sugestões de bonificação
            </Text>
            <Text textStyle="caption" color="fg.muted">
              {/* ⚠️ TEXTO NOVO (resumo do bloco fechado) */}
              {aguardando > 0 ? `${plural(aguardando, 'palavra aguardando decisão', 'palavras aguardando decisão')}` : 'Nenhuma palavra aguardando decisão'} · {plural(vagas, 'vaga', 'vagas')}
            </Text>
          </Box>
        </Flex>
        <Text textStyle="caption" fontWeight="600" color="fg.link" flexShrink={0}>
          {aberta ? 'Ocultar' : 'Mostrar'}
        </Text>
      </Flex>

      {aberta && (
        <Box id={`${ID_BONIFICACAO}-conteudo`} px={{ base: '4', md: '6' }} pb={{ base: '4', md: '6' }}>
          {/* Vagas + botão (mesma linha da "última execução + botão" da Poda) */}
          <Flex align="center" justify="space-between" gap="3" flexWrap="wrap" mb="1">
            <Flex align="center" gap="2" flexWrap="wrap">
              <Text textStyle="bodySm" color="fg" fontVariantNumeric="tabular-nums">
                {[
                  `Vagas: ${n(vagas)} de ${n(v.limite)} (teto ${n(v.teto_pct)}% do pacote de ${n(v.pacote)})`,
                  plural(v.bonificadas ?? 0, 'já bonificada', 'já bonificadas'),
                  plural(ocupadas, 'aceita ou enviada', 'aceitas ou enviadas'),
                  ...(excedente > 0 ? [plural(excedente, 'acima do teto', 'acima do teto')] : []),
                ].join(' · ')}
              </Text>
              {semVaga && <Tag tone={SELO.tetoAtingido.tone} label={SELO.tetoAtingido.label} size="sm" />}
            </Flex>
            <Button size="xs" variant="outline" disabled={status === 'running'}>
              <Icon name="play" size={12} />
              {status === 'running' ? 'Gerando…' : 'Sugerir bonificação'}
            </Button>
          </Flex>
          <Text textStyle="caption" color="fg.muted" mb="4">
            Palavras parecidas com o estudo, até o teto de bonificação. Enviar ao MPI Plus deixa a palavra disponível para o MPI Plus incluir no estudo, que o cliente aprova pelo CS.
          </Text>

          {status === 'nunca_rodou' ? (
            <Vazio
              titulo="Nenhuma sugestão de bonificação ainda"
              descricao="Clique em “Sugerir bonificação” para o GM propor palavras parecidas com o estudo, até o limite de vagas. Cada sugestão espera a sua decisão."
            />
          ) : (
            <Flex direction="column" gap="6">
              {status === 'done' && (
                <Text textStyle="caption" color="fg.muted" fontVariantNumeric="tabular-nums" mt="-2">
                  {[
                    `Última geração${ex.finished_at ? ` · ${data(ex.finished_at)}` : ''}`,
                    ...(c
                      ? [
                          plural(c.candidatas, 'pesquisa avaliada', 'pesquisas avaliadas'),
                          plural(c.similares, 'parecida', 'parecidas'),
                          plural(c.sugeridas, 'sugerida', 'sugeridas'),
                          plural(c.excluidas, 'excluída', 'excluídas'),
                        ]
                      : []),
                  ].join(' · ')}
                </Text>
              )}

              <Secao titulo={`Sugeridas (${n(sugeridas.length)})`}>
                {semVaga && sugeridas.length > 0 && (
                  <Box my="2">
                    <Aviso>Teto de bonificação atingido: enviar ao MPI Plus fica bloqueado até abrir vaga. Descartar continua disponível.</Aviso>
                  </Box>
                )}
                {sugeridas.length === 0 ? (
                  <Text textStyle="bodySm" color="fg.muted" py="2.5">
                    Nenhuma sugestão aguardando decisão.
                  </Text>
                ) : (
                  <Lista>
                    {sugeridas.map((s) => (
                      <Palavra
                        key={s.id}
                        s={s}
                        detalhes={[volume(s.search_volume), parecida(s), origem(s)]}
                        acoes={
                          <>
                            <Button size="xs" variant="surface" disabled={semVaga} onClick={() => enviar('sugeridas', s)} aria-label={`Enviar ao MPI Plus ${s.keyword}`}>
                              Enviar ao MPI Plus
                            </Button>
                            <BotaoDescartar palavra={s.keyword} onClick={() => descartar('sugeridas', s)} />
                          </>
                        }
                      />
                    ))}
                  </Lista>
                )}
              </Secao>

              {aceitas.length > 0 && (
                <Secao titulo={`Aceitas (${n(aceitas.length)})`}>
                  <Lista>
                    {aceitas.map((s) => (
                      <Palavra
                        key={s.id}
                        s={s}
                        selo={SELO.aceita}
                        detalhes={[decisao(s), volume(s.search_volume), parecida(s)]}
                        acoes={
                          <Button size="xs" variant="surface" onClick={() => enviar('aceitas', s)}>
                            Enviar ao MPI Plus
                          </Button>
                        }
                      />
                    ))}
                  </Lista>
                </Secao>
              )}

              {enviadas.length > 0 && (
                <Secao titulo={`Enviadas (${n(enviadas.length)})`}>
                  <Lista>
                    {enviadas.map((s) => (
                      <Enviada key={s.id} s={s} onDescartar={(motivo) => descartar('enviadas', s, motivo)} />
                    ))}
                  </Lista>
                </Secao>
              )}

              {vencidas.length > 0 && (
                <Secao titulo={`Vencidas (${n(vencidas.length)})`}>
                  {semVaga && (
                    <Box my="2">
                      <Aviso>Teto de bonificação atingido: enviar de novo fica bloqueado até abrir vaga. Descartar continua disponível.</Aviso>
                    </Box>
                  )}
                  <Lista>
                    {vencidas.map((s) => (
                      <Palavra
                        key={s.id}
                        s={s}
                        selo={SELO.vencida}
                        detalhes={[decisao(s), venceu(s), volume(s.search_volume)]}
                        acoes={
                          <>
                            <Button size="xs" variant="surface" disabled={semVaga} onClick={() => enviar('vencidas', s)} aria-label={`Enviar de novo ${s.keyword}`}>
                              Enviar de novo
                            </Button>
                            <BotaoDescartar palavra={s.keyword} onClick={() => descartar('vencidas', s)} />
                          </>
                        }
                      />
                    ))}
                  </Lista>
                </Secao>
              )}

              {(incorporadas.length > 0 || descartadas.length > 0 || excluidas.length > 0) && (
                <Flex direction="column" gap="3" pt="4" borderTopWidth="1px" borderColor="border.subtle">
                  {incorporadas.length > 0 && (
                    <Recolhivel titulo={`No estudo aprovado (${n(incorporadas.length)})`}>
                      <Lista>
                        {incorporadas.map((s) => (
                          <Palavra key={s.id} s={s} selo={SELO.incorporada} detalhes={[decisao(s), entrouNoEstudo(s), volume(s.search_volume)]} />
                        ))}
                      </Lista>
                    </Recolhivel>
                  )}
                  {descartadas.length > 0 && (
                    <Recolhivel titulo={`Descartadas (${n(descartadas.length)})`}>
                      <Lista>
                        {descartadas.map((s) => (
                          <Palavra
                            key={s.id}
                            s={s}
                            detalhes={[decisao(s), tinhaSidoEnviada(s), volume(s.search_volume), parecida(s)]}
                            nota={s.discard_reason ? `Justificativa: ${s.discard_reason}` : null}
                            acoes={
                              <Button size="xs" variant="ghost" color="fg.muted" onClick={() => desfazer(s)} aria-label={`Desfazer ${s.keyword}`}>
                                Desfazer
                              </Button>
                            }
                          />
                        ))}
                      </Lista>
                    </Recolhivel>
                  )}
                  {excluidas.length > 0 && (
                    <Recolhivel titulo={`Excluídas (${n(excluidas.length)})`}>
                      <Lista>
                        {excluidas.map((s) => (
                          <Palavra key={s.id} s={s} detalhes={[exclusao(s), volume(s.search_volume)]} />
                        ))}
                      </Lista>
                    </Recolhivel>
                  )}
                </Flex>
              )}
            </Flex>
          )}
        </Box>
      )}
    </Box>
  )
}
