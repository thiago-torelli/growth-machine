// Gerador do tema: lê a configuração do Chakra que roda no HOMOLOG e escreve
// src/theme/homolog-theme.generated.js. Também baixa as fontes Open Sans.
//
// Uso:  npm run tema
// Rode de novo sempre que o tema do homolog mudar. Não edite o arquivo gerado à mão.
//
// Como funciona: o homolog publica um bundle JS minificado. Nele, o tema é
// montado com `createSystem(defaultConfig, defineConfig({ theme: {...}, globalCss: {...} }))`.
// Este script acha esse trecho, pega cada pedaço (cores, raios, estilos de texto…)
// e avalia SÓ esses literais de dados num sandbox sem acesso a nada.

import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const HOMOLOG = 'https://homolog.growthmachine.idealtrends.io'
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'src/theme/homolog-theme.generated.js')
const FONTS = ['Regular', 'Medium', 'SemiBold', 'Bold']

async function get(url, as = 'text') {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${r.status} ao baixar ${url}`)
  return as === 'buffer' ? Buffer.from(await r.arrayBuffer()) : r.text()
}

// Devolve o texto entre o parêntese/chave em `open` e o seu par.
function balanced(src, open) {
  const pairs = { '(': ')', '{': '}', '[': ']' }
  const stack = [pairs[src[open]]]
  let i = open + 1
  let quote = null
  for (; i < src.length && stack.length; i++) {
    const c = src[i]
    if (quote) {
      if (c === '\\') i++
      else if (c === quote) quote = null
      continue
    }
    if (c === '"' || c === "'" || c === '`') quote = c
    else if (pairs[c]) stack.push(pairs[c])
    else if (c === stack[stack.length - 1]) stack.pop()
  }
  if (stack.length) throw new Error('Trecho sem fechamento')
  return src.slice(open, i)
}

// Pega `NOME=helper({...})` e devolve só o objeto `{...}`.
function definition(src, name, before) {
  const re = new RegExp(`[,;\\s]${name.replace(/\$/g, '\\$')}=[\\w$.]+\\(\\{`, 'g')
  let m, last = null
  while ((m = re.exec(src)) && m.index < before) last = m
  if (!last) throw new Error(`Não achei a definição de ${name}`)
  return balanced(src, last.index + last[0].length - 1)
}

// Aplica `fn` só nos trechos de código fora de strings.
function outsideStrings(src, fn) {
  let out = '', buf = '', quote = null
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quote) {
      out += c
      if (c === '\\') out += src[++i]
      else if (c === quote) quote = null
    } else if (c === '"' || c === "'" || c === '`') {
      out += fn(buf) + c
      buf = ''
      quote = c
    } else buf += c
  }
  return out + fn(buf)
}

function evalLiteral(code) {
  const out = vm.runInNewContext(`(${code})`, Object.create(null), { timeout: 1000 })
  return JSON.parse(JSON.stringify(out))
}

async function main() {
  const html = await get(HOMOLOG + '/')
  const entry = html.match(/src="(\/assets\/index-[\w-]+\.js)"/)?.[1]
  if (!entry) throw new Error('Não achei o bundle principal no HTML do homolog')
  const js = await get(HOMOLOG + entry)

  // Ponto de ancoragem: o globalCss do app, que é único no bundle.
  const anchor = js.indexOf('globalCss:{"html, body, #root"')
  if (anchor < 0) throw new Error('Não achei o globalCss do tema no bundle')
  const configStart = js.lastIndexOf('({theme:', anchor)
  const configSrc = balanced(js, configStart + 1)

  // Troca as referências (variáveis minificadas) pela definição de cada uma,
  // ignorando o que está dentro de strings.
  const resolved = outsideStrings(configSrc, (code) =>
    code.replace(/(?<=:)[A-Za-z_$][\w$]*(?=[,}])/g, (ref) => definition(js, ref, configStart)),
  )
  const config = evalLiteral(resolved)

  const header = `// ARQUIVO GERADO por scripts/extrair-tema-homolog.mjs — não edite à mão.\n` +
    `// Fonte: ${HOMOLOG}${entry}\n// Gerado em: ${new Date().toISOString()}\n\n`
  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, header + 'export const homologConfig = ' + JSON.stringify(config, null, 2) + '\n')
  console.log('Tema escrito em', OUT)
  console.log('  tokens:', Object.keys(config.theme.tokens || {}).join(', '))
  console.log('  semanticTokens:', Object.keys(config.theme.semanticTokens || {}).join(', '))
  console.log('  textStyles:', Object.keys(config.theme.textStyles || {}).length)

  for (const w of FONTS) {
    const file = `OpenSans-${w}.ttf`
    const buf = await get(`${HOMOLOG}/fonts/${file}`, 'buffer')
    writeFileSync(join(ROOT, 'public/fonts', file), buf)
  }
  console.log('Fontes baixadas em public/fonts/')
}

main().catch((e) => {
  console.error('Falhou:', e.message)
  process.exit(1)
})
