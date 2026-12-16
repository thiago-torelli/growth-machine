import { useState } from 'react'
import { Box, Button, CloseButton, Drawer, Flex, Portal, Text, Textarea } from '@chakra-ui/react'
import { Icon } from '../Icon.jsx'
import { ConteudoAprovado, Devolvida, EscolherResponsavel, Responsavel } from '../execucao/FilaExecucao.jsx'
import { BlocoOnde, Etiquetas, Porque } from '../acoes/FilaDeAcoes.jsx'
import { MIN_MOTIVO, dataBR, mesCurto, partes, urlDaAcao } from '../acoes/regras.js'
import { nomeDe } from '../../data/fila-execucao.js'
import { TIPOS } from '../../data/painel-tarefas.js'
import { StatusTarefa } from './TabelaPainel.jsx'
import { STATUS, aberta, fimDe, statusDe } from './painel.js'

// Gaveta da tarefa (Painel de Tarefas): mesma estrutura da gaveta da Fila de Execução + o passo a passo.

function PassoAPasso({ t, s }) {
  const fim = s.concluida ?? s.descartada
  const dono = nomeDe(s.responsavel)
  const passos = [
    t.aprovada_em && ['Ação aprovada', t.aprovada_por, t.aprovada_em],
    dono && s.atribuida_em && [`Com ${dono}`, s.atribuida_por && s.atribuida_por !== dono ? `atribuída por ${s.atribuida_por}` : null, s.atribuida_em],
    s.devolucao && ['Devolvida', s.devolucao.devolvida_por, s.devolucao.devolvida_em],
    s.iniciada_em && ['Em progresso', null, s.iniciada_em],
    fim && [s.concluida ? 'Concluída' : 'Descartada', fim.por, fim.em, [fim.motivo, fim.url, fim.observacao].filter(Boolean).join(' · ')],
  ]
    .filter(Boolean)
    .sort((a, b) => a[2].localeCompare(b[2]))
  if (!passos.length)
    return (
      <Text textStyle="bodySm" color="fg.muted">
        Ainda sem movimento.
      </Text>
    )
  return (
    <Flex as="ol" direction="column" listStyleType="none">
      {passos.map(([nome, quem, em, nota], i) => (
        <Flex as="li" key={nome} gap="3">
          <Flex direction="column" align="center" pt="1.5">
            <Box w="8px" h="8px" borderRadius="full" bg={i === passos.length - 1 ? 'accent.solid' : 'border.emphasized'} flexShrink={0} />
            {i < passos.length - 1 && <Box w="1px" flex="1" bg="border" mt="1" />}
          </Flex>
          <Box pb="3" minW={0}>
            <Text textStyle="bodySm" color="fg">
              <Text as="span" fontWeight="600">
                {nome}
              </Text>
              {quem ? ` · ${quem}` : ''}
            </Text>
            <Text textStyle="caption" color="fg.muted">
              {dataBR(em, true)}
            </Text>
            {nota && (
              <Text textStyle="caption" color="fg" mt="0.5" wordBreak="break-word">
                {nota}
              </Text>
            )}
          </Box>
        </Flex>
      ))}
    </Flex>
  )
}

function Frase({ children }) {
  return (
    <Text textStyle="caption" color="fg.muted">
      {children}
    </Text>
  )
}

const BOTAO_PRINCIPAL = { decidir: 'Aprovar', revisar: 'Aprovar texto', validar: 'Validar entrega', executar: 'Concluir' }

function Rodape({ t, s, perfil, painel, onConcluir }) {
  const [descartando, setDescartando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const st = statusDe(s)
  if (!aberta(s))
    return (
      <Frase>
        {STATUS[st].rotulo} em {dataBR(fimDe(s))}.
      </Frase>
    )
  if (perfil.papel === 'gestor') return <Frase>{t.tipo === 'executar' ? 'Escolha quem vai fazer esta tarefa.' : 'Esta tarefa fica com o analista do projeto.'}</Frase>
  if (st !== 'em_progresso')
    return (
      <Flex align="center" gap="3" flexWrap="wrap">
        <Button size="sm" onClick={() => painel.iniciar(t, perfil)}>
          <Icon name="play" size={12} />
          Iniciar
        </Button>
        <Frase>{s.responsavel ? 'A tarefa passa para "Em progresso".' : 'A tarefa fica com você e passa para "Em progresso".'}</Frase>
      </Flex>
    )
  // Descartar: mesma regra da Fila de Ações (motivo com 10+ caracteres)
  if (descartando)
    return (
      <Flex direction="column" gap="2">
        <Textarea size="sm" rows={2} autoFocus aria-label="Motivo do descarte" placeholder="Por que esta ação não faz sentido?" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        <Flex justify="space-between" align="center" gap="2">
          <Frase>Mínimo de {MIN_MOTIVO} caracteres</Frase>
          <Flex gap="2">
            <Button size="xs" variant="ghost" onClick={() => setDescartando(false)}>
              Cancelar
            </Button>
            <Button size="xs" colorPalette="red" disabled={motivo.trim().length < MIN_MOTIVO} onClick={() => painel.descartar(t, motivo.trim(), perfil)}>
              Descartar
            </Button>
          </Flex>
        </Flex>
      </Flex>
    )
  return (
    <Flex align="center" gap="2" flexWrap="wrap">
      <Button size="sm" onClick={() => (t.tipo === 'executar' ? onConcluir(t) : painel.concluir(t, {}, perfil))}>
        <Icon name="check" size={12} />
        {BOTAO_PRINCIPAL[t.tipo]}
      </Button>
      {t.tipo === 'decidir' && (
        <Button size="sm" variant="outline" onClick={() => setDescartando(true)}>
          <Icon name="x" size={12} />
          Descartar
        </Button>
      )}
      <Button size="sm" variant="ghost" ms="auto" onClick={() => painel.pausar(t)}>
        <Icon name="pause" size={12} />
        Voltar para A fazer
      </Button>
    </Flex>
  )
}

function Bloco({ titulo, children }) {
  return (
    <Box>
      <Text textStyle="label" color="fg.heading" mb="1.5">
        {titulo}
      </Text>
      {children}
    </Box>
  )
}

export function GavetaPainel({ t, perfil, painel, onFechar, onConcluir }) {
  const s = t ? painel.de(t) : {}
  return (
    <Drawer.Root open={!!t} onOpenChange={(e) => !e.open && onFechar()} placement="end" size="lg">
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content bg="bg.panel" maxW="680px">
            {t && (
              <Flex h="100%" direction="column" overflow="hidden">
                <Flex direction="column" gap="4" ps={{ base: '4', md: '6' }} pe="14" pt={{ base: '4', md: '6' }} pb="5" borderBottomWidth="1px" borderColor="border.subtle">
                  <Flex direction="column" gap="2">
                    <Text textStyle="caption" color="fg.muted">
                      <Text as="span" fontWeight="600" color="fg.support">
                        {t.cliente.nome}
                      </Text>{' '}
                      · {t.cliente.bu} · Ciclo {mesCurto(t.ciclo)} · {TIPOS[t.tipo].rotulo}
                    </Text>
                    <Flex align="center" gap="2" flexWrap="wrap">
                      <StatusTarefa s={s} />
                      <Etiquetas a={t} />
                    </Flex>
                  </Flex>
                  <Text as="h3" textStyle="sectionTitle" color="fg.heading">
                    {partes(t).resumo}
                  </Text>
                  {urlDaAcao(t) && <BlocoOnde a={t} />}
                  <Flex align="center" gap="2" p="3" borderRadius="l2" borderWidth="1px" borderColor="border.subtle">
                    <Text textStyle="caption" color="fg.muted">
                      Responsável
                    </Text>
                    {perfil.papel === 'gestor' && t.tipo === 'executar' && aberta(s) ? <EscolherResponsavel valor={s.responsavel} onChange={(d) => painel.atribuir([t.id], d, perfil)} /> : <Responsavel s={s} perfil={perfil} />}
                    {perfil.papel === 'dev' && s.responsavel === perfil.id && aberta(s) && (
                      <Button size="xs" variant="ghost" ms="auto" onClick={() => painel.atribuir([t.id], null, perfil)}>
                        Soltar
                      </Button>
                    )}
                  </Flex>
                  <Devolvida s={s} />
                </Flex>
                <Box flex="1" minH="80px" overflowY="auto" px={{ base: '4', md: '6' }} py="5">
                  <Flex direction="column" gap="5">
                    <Bloco titulo="Passo a passo">
                      <PassoAPasso t={t} s={s} />
                    </Bloco>
                    <Bloco titulo="Por que fazer">
                      <Porque a={t} />
                    </Bloco>
                    {t.conteudo && (
                      <Bloco titulo="Conteúdo aprovado">
                        <ConteudoAprovado t={t} />
                      </Bloco>
                    )}
                  </Flex>
                </Box>
                <Box px={{ base: '4', md: '6' }} py="4" borderTopWidth="1px" borderColor="border.subtle">
                  <Rodape key={t.id} t={t} s={s} perfil={perfil} painel={painel} onConcluir={onConcluir} />
                </Box>
              </Flex>
            )}
            <Drawer.CloseTrigger asChild>
              <CloseButton size="sm" position="absolute" top="3" right="3" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}
