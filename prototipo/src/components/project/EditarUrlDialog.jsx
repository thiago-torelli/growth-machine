import { useEffect, useState } from 'react'
import { Button, CloseButton, Dialog, Input, Portal, Text } from '@chakra-ui/react'

// Modal "Editar URL" — aberto pelo menu ⋯ do cabeçalho.
// Regras e textos copiados do editor de site do homolog (lá ele é inline, no subtítulo, e se chama "Alterar"):
// placeholder, dica "Com https:// à frente…", botão Salvar desabilitado se vazio ou igual ao atual,
// "Salvando…" durante o envio, Enter salva e Esc cancela. API real: PUT /projects/:id/website { website }.
// No protótipo, o salvar é simulado (não chama a API).
export function EditarUrlDialog({ open, onOpenChange, website, onSalvo }) {
  const [valor, setValor] = useState(website ?? '')
  const [salvando, setSalvando] = useState(false)

  // Sempre que abrir, começa com o endereço atual.
  useEffect(() => {
    if (open) setValor(website ?? '')
  }, [open, website])

  const semMudanca = !valor.trim() || valor.trim() === website

  function salvar() {
    if (semMudanca || salvando) return
    setSalvando(true)
    setTimeout(() => {
      setSalvando(false)
      onSalvo(valor.trim())
      onOpenChange(false)
    }, 600)
  }

  return (
    <Dialog.Root open={open} onOpenChange={(d) => onOpenChange(d.open)} placement="center">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg="bg.panel" borderRadius="l3" boxShadow="overlay" maxW="480px">
            <Dialog.Header>
              <Dialog.Title textStyle="sectionTitle" color="fg.heading">
                Editar URL
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text as="label" htmlFor="editar-url" textStyle="label" color="fg.support" display="block" mb="1.5">
                Site do projeto
              </Text>
              <Input
                id="editar-url"
                type="url"
                size="sm"
                value={valor}
                autoFocus
                placeholder="https://www.exemplo.com.br"
                onChange={(e) => setValor(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && salvar()}
              />
              <Text textStyle="micro" color="fg.subtle" mt="1">
                Com https:// à frente — é o endereço que a varredura vai usar.
              </Text>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="ghost" size="sm">
                  Cancelar
                </Button>
              </Dialog.ActionTrigger>
              <Button size="sm" onClick={salvar} disabled={semMudanca} loading={salvando} loadingText="Salvando…">
                Salvar
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
