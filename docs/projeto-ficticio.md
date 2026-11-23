# Projeto fictício e visões do protótipo

_Criado em 23/11/2026._

## A empresa fictícia

O protótipo mostra a **"Modular Containers"** (`www.modularcontainers.com.br`), uma empresa **inventada**. Ela não é um cliente real.

- **Base:** os dados reais do projeto 30 do homolog (Brasmódulos), na análise de nov/2026 executada em 19/11/2026. É o projeto mais completo do homolog, com as 10 dimensões rodadas.
- **O que o gerador troca:** o nome do cliente, o domínio e os telefones. Os caminhos das páginas (por exemplo, `/container-almoxarifado`), as notas e as contagens continuam reais.
- **Gerador:** `prototipo/scripts/gerar-projeto-ficticio.mjs`, rodado com `npm run ficticio`. Ele lê `mock-api/` (não versionado) e escreve em `prototipo/src/data/ficticio/`. No fim, confere que não sobrou nenhuma menção ao cliente real; se sobrar, para com erro.
- **Para atualizar quando o homolog mudar:**
  1. baixe de novo as respostas da API do projeto 30 para `mock-api/`;
  2. rode `npm run ficticio`.

## As visões (botão "Visão:", no canto inferior direito)

O protótipo é a referência para os devs. Por isso o botão não troca de **projeto**: ele troca de **situação** da mesma empresa, para o dev ver como cada tela fica em cada caso. As visões são montadas em `prototipo/src/data/visoes.js`. Tudo o que é inventado fica marcado com ⚠️ FICTÍCIO no código.

| Visão | O que mostra | Real × inventado |
|---|---|---|
| **Típico** (padrão) | 5 críticas, 3 em atenção, 2 saudáveis, causa raiz na D2 | Dimensões **reais**. Visão geral **fictícia** (Índice MPI, maturação e real × esperado não vêm na análise real) |
| **Com problema** | Todas as linhas do "O que foi encontrado" com problema | Inventado em cima do típico: D9 com lentidão recorrente (5 de 7 noites), D7 crítica, 8A e 8C com achados, formulário zerado e alerta de lead zerado. **A D1 fica em atenção de propósito:** D1 crítica trava a auditoria (RN-88), que é a visão "Travado" |
| **Tudo certo** | As 10 dimensões saudáveis, "Sem problemas" em todas as linhas, 0 ações | Inventado. Só a 8D (Backlinks) continua "adiada", porque está assim em todos os projetos do homolog |
| **Travado** | D1 crítica com "Trava auditoria"; dimensões 2 a 10 "Bloqueada pelo estudo" | Nota e decisão da D1 inventadas. O caso existe de verdade no homolog (projetos 829 e 2389, set/2026) |
| **Não apurado** | D5 pulada; D8 sem acesso ao Google; D9 sem noites e sem resposta das páginas; D10 fora do Score; linhas soltas sem dado (aderência da D1, title/meta da D2, briefing da D6) | Ajustes inventados, mas cada um segue um caso real do homolog ou um texto do código do homolog |
| **Execução** | D1 processando, D2 na fila, D3 falhou ("Tempo total esgotado (6h)"), D4 interrompida, D5 faltam premissas, D6 nunca executada | Execuções novas inventadas. "Falhou" e "interrompida" existem de verdade no homolog |

## Poda em cada visão

| Visão | Poda | Peso morto |
|---|---|---|
| Típico | **Real**: 12 fracas de 57 (2 remover, 10 melhorar) | 21,1% |
| Com problema | 62 fracas de 120 (as 12 reais repetidas com outro endereço, para a paginação aparecer), com as três recomendações, quase-duplicatas, cobertura parcial do Search Console e páginas fora da avaliação | 51,7% |
| Tudo certo | Nenhuma página fraca nas 57 avaliadas | 0,0% |
| Travado | Indisponível: estudo travado | não avaliado |
| Não apurado | Processada, mas nenhuma página avaliada (novas ou sem HTML) | não avaliado |
| Execução | Processando agora (mostra os números da execução anterior) | em andamento |

## Estados de execução desenhados em 23/11/2026 (visão "Execução")

- **Processando · etapa X de Y** e **Na fila** (etiquetas azuis): aparecem na linha e no bloco da dimensão. Os textos vêm do homolog, que escreve "Rodando"; o designer trocou por "Processando" para casar com o botão "Processar". Enquanto há execução em andamento, o botão fica desabilitado.
- **Faltam premissas** (etiqueta amarela): aparece na linha e no bloco. Dentro da dimensão, um aviso amarelo "Falta para esta dimensão processar:" lista o que falta, e o botão fica desabilitado. Os textos e a regra vêm do homolog (premissas obrigatórias não atendidas, de `GET /projects/:id/dimension-runs/premissas?dimension=N`).

## Removido em 23/11/2026

- O botão "Dimensões:", que alternava entre os projetos reais 16, 2380, 1722, 829 e 30.
- O botão "Visão geral: Reais / Exemplo".
