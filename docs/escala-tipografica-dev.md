# Escala tipográfica: resumo para o dev

Atualizado em 08/12/2026. Os tamanhos de fonte do tema aumentam 1 ou 2px por estilo. Pesos, entrelinhas e espaçamento entre letras não mudam.

## Estilos de texto (`textStyles`)

Só o `fontSize` muda. Os valores novos estão em `rem`, com base de 16px.

| Estilo | Homolog | Novo | `fontSize` |
| --- | --- | --- | --- |
| `pageTitle` | 24px | 26px | `1.625rem` |
| `sectionTitle` | 16px | 18px | `1.125rem` |
| `cardTitle` | 14px | 15px | `0.9375rem` |
| `body` | 14px | 16px | `1rem` |
| `bodySm` | 13px | 14px | `0.875rem` |
| `caption` | 12px | 14px | `0.875rem` |
| `micro` | 11px | 12px | `0.75rem` |
| `label` | 12px | 14px | `0.875rem` |
| `itemName` | 14px | 15px | `0.9375rem` |
| `numeric` | 13px | 14px | `0.875rem` |
| `metric` | 22px | 24px | `1.5rem` |
| `hero` | 32px | 34px | `2.125rem` |
| `prose` | 14px | 16px | `1rem` |

## Receitas de componentes

Muda o `fontSize` das variantes de tamanho. As alturas fixas não mudam: botões com 34, 38 e 44px e badges com 20 e 24px.

| Componente | Tamanho | Homolog | Novo | `fontSize` |
| --- | --- | --- | --- | --- |
| `button` | `sm` | 13px | 14px | `0.875rem` |
| `button` | `md` | 14px | 15px | `0.9375rem` |
| `button` | `lg` | 14px | 15px | `0.9375rem` |
| `badge` | `sm` | 11px | 12px | `0.75rem` |
| `badge` | `md` | 12px | 13px | `0.8125rem` |

## Observações

- Toda a mudança fica na configuração do tema (Chakra UI v3). O tamanho de fonte do `html` continua em 16px, a base dos `rem`.
- Os `rem` respeitam quem aumenta a fonte nas configurações do navegador. Em `px`, isso não acontece.
- Validado no notebook. Ainda falta conferir em monitor 1920×1080 e 4K.
- Referência no protótipo: `prototipo/src/theme/system.js`.
- Guia completo, com contexto e cenários de teste: [Escala tipográfica: ajuste por estilo](https://claude.ai/artifact/Vz2kfNemw47GrMw6QNJjey).
