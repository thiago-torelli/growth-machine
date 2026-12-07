import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'
import { homologConfig } from './homolog-theme.generated.js'

// Tema = o do homolog (gerado por `npm run tema`).
// Se algum dia precisarmos de algo só do protótipo, entra aqui, por cima — nunca no arquivo gerado.

// Escala tipográfica +2 degraus (proposta para o produto, dez/2026).
// Tamanhos em rem (base 16px) para respeitar o tamanho de fonte escolhido no navegador.
// Comentário de cada linha: valor atual no homolog → valor proposto.
const fs = (fontSize) => ({ value: { fontSize } })

const escalaTipografica = defineConfig({
  theme: {
    textStyles: {
      pageTitle: fs('1.75rem'), //     24px → 28px
      sectionTitle: fs('1.25rem'), //  16px → 20px
      cardTitle: fs('1rem'), //        14px → 16px
      body: fs('1rem'), //             14px → 16px
      bodySm: fs('0.9375rem'), //      13px → 15px
      caption: fs('0.875rem'), //      12px → 14px
      micro: fs('0.8125rem'), //       11px → 13px
      label: fs('0.875rem'), //        12px → 14px
      itemName: fs('1rem'), //         14px → 16px
      numeric: fs('0.9375rem'), //     13px → 15px
      metric: fs('1.625rem'), //       22px → 26px
      hero: fs('2.25rem'), //          32px → 36px
      prose: fs('1.0625rem'), //       14px → 17px
    },
    recipes: {
      button: {
        variants: {
          size: {
            sm: { fontSize: '0.9375rem' }, // 13px → 15px
            md: { fontSize: '1rem' }, //      14px → 16px
            lg: { fontSize: '1rem' }, //      14px → 16px
          },
        },
      },
      badge: {
        variants: {
          size: {
            sm: { fontSize: '0.8125rem' }, // 11px → 13px
            md: { fontSize: '0.875rem' }, //  12px → 14px
          },
        },
      },
    },
  },
})

export const system = createSystem(defaultConfig, defineConfig(homologConfig), escalaTipografica)
