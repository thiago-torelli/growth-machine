import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'
import { homologConfig } from './homolog-theme.generated.js'

// Tema = o do homolog (gerado por `npm run tema`).
// Se algum dia precisarmos de algo só do protótipo, entra aqui, por cima — nunca no arquivo gerado.

// Escala tipográfica +1 ou +2px por estilo (proposta para o produto, dez/2026).
// +2px em tudo ficou grande demais no notebook; o Thiago ajustou estilo a estilo (08/12/2026).
// Tamanhos em rem (base 16px) para respeitar o tamanho de fonte escolhido no navegador.
// Comentário de cada linha: valor atual no homolog → valor proposto.
// Guia para os devs (doc "Escala tipográfica: ajuste por estilo"):
// https://claude.ai/artifact/Vz2kfNemw47GrMw6QNJjey
const fs = (fontSize) => ({ value: { fontSize } })

const escalaTipografica = defineConfig({
  theme: {
    textStyles: {
      pageTitle: fs('1.625rem'), //    24px → 26px
      sectionTitle: fs('1.125rem'), // 16px → 18px
      cardTitle: fs('0.9375rem'), //   14px → 15px
      body: fs('1rem'), //             14px → 16px (ajuste do Thiago, 08/12)
      bodySm: fs('0.875rem'), //       13px → 14px
      caption: fs('0.875rem'), //      12px → 14px (ajuste do Thiago, 08/12)
      micro: fs('0.75rem'), //         11px → 12px
      label: fs('0.875rem'), //        12px → 14px (ajuste do Thiago, 08/12)
      itemName: fs('0.9375rem'), //    14px → 15px
      numeric: fs('0.875rem'), //      13px → 14px
      metric: fs('1.5rem'), //         22px → 24px
      hero: fs('2.125rem'), //         32px → 34px
      prose: fs('1rem'), //            14px → 16px
    },
    recipes: {
      button: {
        variants: {
          size: {
            sm: { fontSize: '0.875rem' }, //  13px → 14px
            md: { fontSize: '0.9375rem' }, // 14px → 15px
            lg: { fontSize: '0.9375rem' }, // 14px → 15px
          },
        },
      },
      badge: {
        variants: {
          size: {
            sm: { fontSize: '0.75rem' }, //   11px → 12px
            md: { fontSize: '0.8125rem' }, // 12px → 13px
          },
        },
      },
    },
  },
})

export const system = createSystem(defaultConfig, defineConfig(homologConfig), escalaTipografica)
