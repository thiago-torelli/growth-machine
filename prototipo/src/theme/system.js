import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'
import { homologConfig } from './homolog-theme.generated.js'

// Tema = exatamente o do homolog (gerado por `npm run tema`).
// Se algum dia precisarmos de algo só do protótipo, entra aqui, por cima — nunca no arquivo gerado.
export const system = createSystem(defaultConfig, defineConfig(homologConfig))
