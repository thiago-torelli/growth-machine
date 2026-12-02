# De "mês" para "ciclo"

_Histórico das trocas de texto feitas em 02/12/2026._

**Por quê:** a resposta da PO-23 (`perguntas-em-aberto.md`) diz que o resultado do prontuário é do **ciclo** e se atualiza a cada ciclo, e não por mês. Por isso, os textos falam em "ciclo", e não em "mês".

## O que mudou

| # | Onde aparece | Como era | Como ficou | Arquivo |
|---|---|---|---|---|
| 1 | Prontuário › Visão geral, título do bloco de resultados | Resultado do mês · real × esperado | Resultado do **ciclo** · real × esperado | `prototipo/src/components/prontuario/VisaoGeral.jsx` |
| 2 | Prontuário › Poda, aviso quando a poda trava (Hard Stop) | O relatório do MPI Plus veio sem posicionamento no mês fechado (Hard Stop). A poda volta quando ele chegar. | O relatório do MPI Plus veio sem posicionamento **neste ciclo** (Hard Stop). A poda volta quando ele chegar. | `prototipo/src/components/prontuario/Poda.jsx` |
| 3 | Prontuário › Dimensão 10 aberta, linha do tempo da execução (nome da etapa) | Relatório mensal | Relatório do **ciclo** | `prototipo/src/components/prontuario/DimensaoAberta.jsx` |
| 4 | Mesma etapa da Dimensão 10 (texto de apoio) | Leads por canal e tráfego do mês fechado no relatório do MPI Plus | Leads por canal e tráfego do **ciclo**, no relatório do MPI Plus | `prototipo/src/components/prontuario/DimensaoAberta.jsx` |

**Atenção (itens 3 e 4):** esses textos vêm da API (`GET /projects/:id/dimension-runs`, etapa `relatorio`). O protótipo escreve o texto novo por cima, na tela. Para valer no produto, a troca precisa ser feita também no back-end.

## Ainda com "mês" (não decidido)

- **Dimensão 10, nota da etapa do relatório** (vem da API): "Mês 2026-10: 9 lead(s) de formulário, 117 de WhatsApp e 997 visita(s)." A nota cita outubro numa análise de novembro.
- **Aba Conteúdo, volume:** "X de Y páginas novas liberadas neste mês" (campo `liberadas_no_mes` da API). Se o limite de páginas for mensal por contrato, o "mês" está certo ali.

## Antes disso

Em 27/11/2026, a Fila de Ações já tinha deixado de usar "mês": cada análise passou a ser chamada pelo nome do seletor do cabeçalho (ex.: "nov/2026"). O motivo era que o ciclo de análise não é necessariamente mensal.
