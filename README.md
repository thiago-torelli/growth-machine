# Growth Machine: protótipo do redesenho da página de projeto

Protótipo navegável, feito em código, do redesenho da **página de projeto** do Growth Machine. Desenho e decisões de design: Thiago Torelli (UX/UI).

O protótipo é a referência visual e de comportamento para o time. Ele **não é o produto**: não se conecta à API e não salva nada.

## Como abrir

Requisito: [Node.js](https://nodejs.org) 22 ou mais novo.

```bash
cd prototipo
npm install
npm run dev
```

Depois, abra http://localhost:5180 no navegador.

## O que tem no protótipo

| Aba | Estado |
|---|---|
| **Prontuário** | Pronta: Visão geral, as 10 dimensões (em Blocos e em Lista), Peso morto e Poda |
| **Fila de Ações** | Pronta: lista à esquerda e, ao lado, um painel com a leitura e a decisão de cada ação |
| **Conteúdo** | **Em construção (1ª versão, 30/11/2026):** filtros por etapa, lista à esquerda e painel de trabalho ao lado. A ação de conteúdo aprovada na Fila aparece aqui. Inventário em [`docs/conteudo-inventario.md`](docs/conteudo-inventario.md) |
| Demais abas | Fora deste protótipo |

O cabeçalho do projeto também foi redesenhado: menu de análises, analista responsável e menu ⋯.

### O botão "Visão:" (canto inferior direito, na aba Prontuário)

Este botão é uma ferramenta do protótipo e **não faz parte da tela**. Ele troca a **situação** do projeto, para que dê para ver como cada parte da tela fica em cada caso:

| Visão | O que mostra |
|---|---|
| **Típico** (padrão) | Uma mistura de dimensões críticas, em atenção e saudáveis |
| **Com problema** | Todas as linhas com problema |
| **Tudo certo** | As 10 dimensões saudáveis, sem nenhuma ação |
| **Travado** | O estudo crítico trava a auditoria das dimensões 2 a 10 |
| **Não apurado** | Dimensões que rodaram, mas não conseguiram medir |
| **Execução** | Processando, na fila, falhou, interrompida, faltam premissas e nunca executada |

## Os dados

O protótipo mostra uma **empresa fictícia, a "Modular Containers"**. Os dados dela foram gerados a partir de um projeto real do homolog, com nome, site e telefones trocados. As notas, as contagens e os caminhos das páginas são reais. O que foi inventado para completar uma situação fica marcado com `⚠️ FICTÍCIO` no código.

Detalhes em [`docs/projeto-ficticio.md`](docs/projeto-ficticio.md).

## Documentação

| Arquivo | Conteúdo |
|---|---|
| [`docs/decisoes-de-design.md`](docs/decisoes-de-design.md) | **Comece por aqui.** Cada decisão de design, o motivo e onde ela está no código, além das perguntas em aberto |
| [`docs/projeto-ficticio.md`](docs/projeto-ficticio.md) | A empresa fictícia e as visões |
| [`docs/prontuario-inventario.md`](docs/prontuario-inventario.md) | O que o Prontuário do homolog tem hoje |
| [`docs/fila-de-acoes-inventario.md`](docs/fila-de-acoes-inventario.md) | O que a Fila de Ações do homolog tem hoje |
| [`docs/conteudo-inventario.md`](docs/conteudo-inventario.md) | O que a aba Conteúdo do homolog tem hoje, e as decisões de 30/11 |
| [`docs/perguntas-em-aberto.md`](docs/perguntas-em-aberto.md) | Todas as perguntas para o PO e para o dev, num lugar só |
| [`docs/dimensoes-guia.md`](docs/dimensoes-guia.md) · [`docs/dimensoes-dados-reais.md`](docs/dimensoes-dados-reais.md) | As 10 dimensões e o que cada uma traz da API |
| [`docs/HANDOFF.md`](docs/HANDOFF.md) | Diário de trabalho do protótipo (interno) |

## Stack

React 19, Vite e Chakra UI 3. O tema (tokens, `textStyles`, `recipes`) é extraído do bundle do homolog por `npm run tema`, para que cores e estilos sejam os mesmos do produto.
