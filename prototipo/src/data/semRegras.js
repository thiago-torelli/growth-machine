// Nenhuma regra de negócio ("RN-113", "RN-88"…) aparece na tela (regra passada pelo Thiago, 25/11/2026).
// Os textos da API às vezes trazem a regra junto, por exemplo:
//   "Cobertura semântica: 33% (crítica — RN-113)"  →  "Cobertura semântica: 33% (crítica)"
//   "Conta as URLs do domínio (RN-88)"              →  "Conta as URLs do domínio"
// semRegras() limpa um texto; semRegrasEmTudo() percorre uma resposta inteira da API.

const RN = String.raw`\bRN-[A-Z]*-?\d+(?:\s*[/,e]\s*\d+)*`

export function semRegras(texto) {
  if (typeof texto !== 'string' || !texto.includes('RN-') || /^https?:\/\//.test(texto)) return texto
  return (
    texto
      // parênteses só com a regra: " (RN-88)" some inteiro
      .replace(new RegExp(String.raw`\s*\(\s*${RN}\s*\)`, 'g'), '')
      // regra depois de um travessão ou hífen dentro do texto: "(crítica — RN-113)" → "(crítica)"
      .replace(new RegExp(String.raw`\s*[—–-]\s*${RN}`, 'g'), '')
      // qualquer outra menção solta
      .replace(new RegExp(String.raw`\s*${RN}`, 'g'), '')
      // sobras: parênteses vazios e espaço antes de pontuação
      .replace(/\s*\(\s*\)/g, '')
      .replace(/[ \t]+([.,;:)])/g, '$1')
  )
}

export function semRegrasEmTudo(valor) {
  if (typeof valor === 'string') return semRegras(valor)
  if (Array.isArray(valor)) return valor.map(semRegrasEmTudo)
  if (valor && typeof valor === 'object') {
    const novo = {}
    for (const [k, v] of Object.entries(valor)) novo[k] = semRegrasEmTudo(v)
    return novo
  }
  return valor
}
