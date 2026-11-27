import { useState } from 'react'
import { Box, Button, Flex, Text } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { Tag } from '../Tag.jsx'

// Prontuário · "Detalhes técnicos: rastreamento do site" — o último item da página.
// Cópia da estrutura e dos textos do homolog (OT, WT, UT, VT, HT, MT, NT, PT, FT, jT):
//   - um LINK discreto (não um painel), começando FECHADO; aberto, lista as varreduras do site;
//   - cada varredura: endereço, data, situação; "ver as páginas e o HTML" abre a lista de páginas;
//   - cada página abre Title, H1, Palavras, OnPage e a cópia do HTML.
// Diferenças do homolog:
//   - o custo da varredura ("US$ 0.00123") NÃO aparece (RN-73: proibido mostrar custo na interface);
//   - o protótipo não tem HTML guardado: no lugar da cópia da página, um espaço reservado.
// Dados: data/rastreamentos.js (⚠️ FICTÍCIO).

// Situação da varredura (zT do homolog)
const SITUACAO = {
  rastreando: { rotulo: 'Rastreando', tone: 'diagnostic' },
  aguardando_gravacao: { rotulo: 'Aguardando', tone: 'warning' },
  gravando: { rotulo: 'Gravando', tone: 'special' },
  pronto: { rotulo: 'Pronto', tone: 'success' },
  ingestao_falhou: { rotulo: 'Falha ao gravar', tone: 'danger' },
  crawl_falhou: { rotulo: 'Falha no rastreio', tone: 'danger' },
}
const EM_ANDAMENTO = ['rastreando', 'aguardando_gravacao', 'gravando']

const tamanho = (b) => (!b ? '—' : b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`)
const plural = (n, um, varios) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`

// Botão-link com chevron (OT do homolog)
function LinkRecolhivel({ rotulo, icone, aberto, onAlternar }) {
  return (
    <Flex
      as="button"
      type="button"
      onClick={onAlternar}
      aria-expanded={aberto}
      align="center"
      gap="1.5"
      alignSelf="flex-start"
      color="fg.link"
      textStyle="caption"
      fontWeight="600"
      borderRadius="l1"
      _hover={{ textDecoration: 'underline' }}
    >
      {icone && <Icon name={icone} size={13} color="currentColor" />}
      {rotulo}
      <Icon name="chevron-down" size={12} color="currentColor" transform={aberto ? 'rotate(180deg)' : undefined} transition="transform 0.15s" />
    </Flex>
  )
}

function Campo({ rotulo, valor }) {
  return (
    <Box minW={0}>
      <Text textStyle="micro" fontWeight="700" color="fg.subtle">
        {rotulo}
      </Text>
      <Text textStyle="caption" color={valor != null && valor !== '' ? 'fg.heading' : 'intent.danger.fg'}>
        {valor != null && valor !== '' ? valor : '— vazio —'}
      </Text>
    </Box>
  )
}

function BotaoAba({ ativo, onClick, children }) {
  return (
    <Button variant="surface" size="xs" onClick={onClick} aria-pressed={ativo} color={ativo ? 'fg.heading' : 'fg.muted'} {...(ativo && { bg: 'bg.subtle', borderColor: 'border.emphasized' })}>
      {children}
    </Button>
  )
}

// Uma página da varredura (NT do homolog)
function LinhaPagina({ p, aberta, onAlternar }) {
  const [aba, setAba] = useState('render')
  const erro = p.status_code >= 400
  return (
    <Box borderBottomWidth="1px" borderColor="border" _last={{ borderBottomWidth: 0 }}>
      <Flex
        as="button"
        type="button"
        onClick={onAlternar}
        aria-expanded={aberta}
        w="100%"
        textAlign="left"
        align="center"
        gap="2"
        px="2.5"
        py="2"
        bg={aberta ? 'bg.subtle' : 'bg.panel'}
        _hover={{ bg: 'bg.subtle' }}
      >
        <Icon name={aberta ? 'chevron-down' : 'chevron-right'} size={13} color="fg.subtle" />
        <Box flex="1" minW={0}>
          <Text textStyle="caption" color="fg.heading" fontFamily="mono" truncate>
            {p.path}
          </Text>
          <Text textStyle="micro" color="fg.subtle" truncate>
            {p.title || '— sem title —'}
          </Text>
        </Box>
        <Flex gap="2" align="center" flexShrink={0}>
          {p.status_code && (
            <Text textStyle="micro" color={erro ? 'intent.danger.fg' : 'fg.subtle'} fontFamily="mono">
              {p.status_code}
            </Text>
          )}
          <Text textStyle="micro" color="fg.subtle">
            {tamanho(p.html_bytes)}
          </Text>
          {!p.tem_html && (
            <Text textStyle="micro" fontWeight="700" color="intent.warning.fg">
              sem HTML
            </Text>
          )}
        </Flex>
      </Flex>
      {aberta && (
        <Box px="2.5" py="2.5" bg="bg.subtle">
          <Flex gap="3.5" flexWrap="wrap" mb="2">
            <Campo rotulo="Title" valor={p.title} />
            <Campo rotulo="H1" valor={p.h1} />
            {p.word_count != null && <Campo rotulo="Palavras" valor={p.word_count.toLocaleString('pt-BR')} />}
            {p.onpage_score != null && <Campo rotulo="OnPage" valor={p.onpage_score} />}
          </Flex>
          {p.tem_html ? (
            <Box>
              <Flex gap="1.5" mb="1.5" flexWrap="wrap" align="center">
                <BotaoAba ativo={aba === 'render'} onClick={() => setAba('render')}>
                  Página renderizada
                </BotaoAba>
                <BotaoAba ativo={aba === 'fonte'} onClick={() => setAba('fonte')}>
                  Código-fonte
                </BotaoAba>
                <Text as="a" href={p.url} target="_blank" rel="noreferrer noopener" textStyle="micro" fontWeight="600" color="fg.link" ml="auto">
                  abrir o site ao vivo ↗
                </Text>
              </Flex>
              {/* No homolog, um iframe com a cópia guardada. O protótipo não tem o HTML. */}
              <Flex h="160px" align="center" justify="center" px="4" textAlign="center" borderWidth="1px" borderStyle="dashed" borderColor="border.emphasized" borderRadius="l2" bg="bg.panel">
                <Text textStyle="caption" color="fg.muted">
                  {aba === 'render' ? 'Aqui aparece a cópia da página guardada na varredura.' : 'Aqui aparece o HTML como a auditoria o leu.'} (Não há HTML no protótipo.)
                </Text>
              </Flex>
              <Text textStyle="micro" color="fg.subtle" mt="1">
                {aba === 'render'
                  ? 'Cópia local do dia da varredura, sem scripts nem recursos externos — pode diferir visualmente do site ao vivo.'
                  : 'O HTML como a auditoria o leu.'}
              </Text>
            </Box>
          ) : (
            <Text textStyle="caption" color="fg.muted">
              O HTML desta página não foi guardado — o DataForSEO só o mantém por 7 dias.
            </Text>
          )}
        </Box>
      )}
    </Box>
  )
}

// As páginas de uma varredura, com filtro por URL ou título (MT do homolog)
function Paginas({ paginas }) {
  const [busca, setBusca] = useState('')
  const [aberta, setAberta] = useState(null)
  const q = busca.trim().toLowerCase()
  const visiveis = q ? paginas.filter((p) => p.path.toLowerCase().includes(q) || (p.title ?? '').toLowerCase().includes(q)) : paginas
  const comHtml = paginas.filter((p) => p.tem_html)
  const bytes = comHtml.reduce((t, p) => t + p.html_bytes, 0)
  return (
    <Box>
      <Flex justify="space-between" align="center" gap="2.5" flexWrap="wrap" mb="2">
        <Text textStyle="caption" color="fg.muted">
          {plural(paginas.length, 'página', 'páginas')} · {comHtml.length.toLocaleString('pt-BR')} com HTML guardado
          {bytes ? ` · ${tamanho(bytes)} de conteúdo` : ''}
        </Text>
        <Box
          as="input"
          type="search"
          placeholder="filtrar por URL ou título"
          aria-label="Filtrar páginas por URL ou título"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          textStyle="caption"
          px="2"
          py="1"
          borderRadius="l2"
          borderWidth="1px"
          borderColor="border"
          bg="bg.panel"
          minW="190px"
        />
      </Flex>
      <Box borderWidth="1px" borderColor="border" borderRadius="l2" overflow="hidden" maxH="520px" overflowY="auto">
        {visiveis.map((p) => (
          <LinhaPagina key={p.id} p={p} aberta={aberta === p.id} onAlternar={() => setAberta((x) => (x === p.id ? null : p.id))} />
        ))}
        {visiveis.length === 0 && (
          <Text textStyle="caption" color="fg.subtle" p="2.5">
            Nenhuma página casa com “{busca}”.
          </Text>
        )}
      </Box>
    </Box>
  )
}

// Uma varredura (UT do homolog)
function Varredura({ c }) {
  const [verPaginas, setVerPaginas] = useState(false)
  const s = SITUACAO[c.situacao] ?? { rotulo: c.situacao, tone: 'neutral' }
  const emAndamento = EM_ANDAMENTO.includes(c.situacao)
  return (
    <Box bg="bg.panel" borderWidth="1px" borderColor="border" borderRadius="l3" px="4" py="3.5">
      <Flex align="center" justify="space-between" gap="2.5" mb="2.5">
        <Box minW={0}>
          <Text textStyle="cardTitle" fontWeight="700" color="fg.heading" truncate>
            {c.target}
          </Text>
          <Text textStyle="micro" color="fg.subtle" mt="1px">
            {new Date(c.created_at).toLocaleString('pt-BR')}
          </Text>
        </Box>
        <Tag tone={s.tone} label={s.rotulo} size="sm" />
      </Flex>
      {c.situacao === 'rastreando' && (
        <Flex align="center" gap="2">
          <Box w="6px" h="6px" borderRadius="full" bg="intent.diagnostic.solid" flexShrink={0} />
          <Text textStyle="caption" color="fg.muted">
            {plural(c.pages_crawled, 'página varrida', 'páginas varridas')}
            {c.pages_in_queue > 0 && ` · ${plural(c.pages_in_queue, 'candidata', 'candidatas')} na fila`}
          </Text>
        </Flex>
      )}
      {c.situacao === 'gravando' && (
        <Text textStyle="caption" color="intent.special.fg">
          Gravando {c.ingested_offset} de {c.total_items_count ?? '?'} páginas…
        </Text>
      )}
      {c.situacao === 'aguardando_gravacao' && (
        <Text textStyle="caption" color="intent.warning.fg">
          Rastreamento concluído ({c.pages_crawled} páginas). A gravação começa em instantes.
        </Text>
      )}
      {c.situacao === 'pronto' && (
        <Box>
          <Flex align="center" gap="1.5" flexWrap="wrap">
            <Icon name="certificate-check" size={13} color="intent.success.fg" />
            <Text textStyle="caption" color="intent.success.fg">
              {c.pages_stored === 1 ? '1 página disponível para análise' : `${c.pages_stored.toLocaleString('pt-BR')} páginas disponíveis para análise`}
            </Text>
            <Text as="button" type="button" onClick={() => setVerPaginas((v) => !v)} textStyle="micro" fontWeight="600" color="fg.link" _hover={{ textDecoration: 'underline' }}>
              {verPaginas ? 'ocultar páginas' : 'ver as páginas e o HTML'}
            </Text>
          </Flex>
          {verPaginas && (
            <Box mt="2.5">
              <Paginas paginas={c.paginas ?? []} />
            </Box>
          )}
        </Box>
      )}
      {(c.situacao === 'ingestao_falhou' || c.situacao === 'crawl_falhou') && (
        <Box>
          <Text textStyle="caption" color="intent.danger.fg">
            {c.error_message || 'Falha sem detalhe registrado.'}
          </Text>
          {c.situacao === 'ingestao_falhou' && (
            <Text textStyle="micro" color="fg.subtle" mt="1">
              A gravação será retomada automaticamente de onde parou
              {c.ingested_offset > 0 && ` (${c.ingested_offset} páginas já gravadas)`}.
            </Text>
          )}
        </Box>
      )}
      {emAndamento && (
        <Button variant="ghost" size="xs" mt="2">
          Atualizar agora
        </Button>
      )}
    </Box>
  )
}

export function DetalhesTecnicos({ rastreamentos = [] }) {
  const [aberto, setAberto] = useState(false)
  return (
    <Flex direction="column" mt="1">
      <LinkRecolhivel rotulo="Detalhes técnicos: rastreamento do site" icone="settings" aberto={aberto} onAlternar={() => setAberto((v) => !v)} />
      {aberto && (
        <Box layerStyle="panel" p={{ base: '4', md: '5' }} mt="2">
          {rastreamentos.length === 0 ? (
            <Flex direction="column" align="center" gap="1" py="8" textAlign="center">
              <Icon name="certificate-check" size={20} color="fg.subtle" />
              <Text textStyle="bodySm" fontWeight="600" color="fg.heading">
                Nenhum rastreamento ainda
              </Text>
              <Text textStyle="caption" color="fg.muted">
                Processe a Dimensão 1 com nova varredura, no Prontuário, para coletar as páginas deste projeto.
              </Text>
            </Flex>
          ) : (
            <Flex direction="column" gap="2.5">
              {rastreamentos.map((c) => (
                <Varredura key={c.id} c={c} />
              ))}
            </Flex>
          )}
        </Box>
      )}
    </Flex>
  )
}
