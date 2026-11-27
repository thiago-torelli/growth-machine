# Proposta: o projeto como um todo, não por ciclo

_Rascunho do designer (Thiago Torelli), 27/11/2026, para conversar com o PO. **Ainda não decidido.** O protótipo segue o modelo atual (por análise) até essa conversa._

## O problema

Hoje a página de projeto é organizada **por ciclo** (uma análise, ex.: "nov/2026"): o Prontuário mostra o resultado daquela análise e a Fila de Ações mostra só as ações daquela análise.

Mas as dimensões **rodam de forma independente**: cada uma tem a própria execução, data, botão "Processar" e estado (processando, falhou, pulada, travada…). O ciclo é só o momento em que todas rodam juntas.

Prender tudo ao ciclo cria problemas que não existem para o analista:

- **Ações "levadas"** para o ciclo seguinte e a etiqueta "Referente à análise anterior" (`veio_de` / `levada_para`): a mesma ação é copiada de um ciclo para o outro.
- **Resolvidas e aprovadas só da análise escolhida:** para saber o que já foi feito no projeto, é preciso trocar de análise uma por uma.
- **Textos com "mês"**, quando o ciclo não é necessariamente mensal.

## A proposta

| Tela | Hoje (por ciclo) | Proposta (projeto) |
|---|---|---|
| **Prontuário** | Resultado de uma análise | **Como o projeto está agora:** cada dimensão com a **última leitura e a data dela**, e o estado (travada, resolvida, em maturação…) |
| **Fila de Ações** | Ações de uma análise | **Uma fila só do projeto.** Cada ação mostra de que dimensão veio e **quando ela foi lida** (ex.: "Dimensão 2 · lida em 19/11/2026") |
| **Histórico** | Lista de análises | Linha do tempo do que foi lido e feito |

Com isso, as aprovadas e as resolvidas deixam de ser "só deste relatório": viram o registro de tudo o que foi feito no projeto.

## Perguntas para o PO e os devs

1. **Notas gerais:** o Score de Saúde e o Índice MPI hoje são de uma análise. No modelo novo, seriam calculados com a última leitura de cada dimensão?
2. **Dados mensais de verdade:** o "Resultado do mês · real × esperado", os leads e o posicionamento vêm do relatório mensal do MPI Plus. Esses blocos continuam com mês (o dado é mensal), mesmo que as dimensões não sejam?
3. **Dependências entre dimensões:** a Dimensão 1 crítica trava a auditoria das outras, e partes da 8 e da 9 dependem da 5. Isso continua valendo sem o ciclo?
4. **A mesma ação em leituras diferentes:** se a Dimensão 2 roda de novo e acha o mesmo problema, a ação deve ser **a mesma** (não uma cópia). Hoje a API copia a ação de um ciclo para o outro. É a maior mudança no back.
5. **O que é o "ciclo" depois disso:** só o agendamento que roda todas as dimensões juntas (por exemplo, quando chega o relatório do MPI Plus)?

## O que hoje diz o contrário (para ter em mente)

- **PRD V1, RF-07:** "Disparar o ciclo para toda a carteira na chegada do relatório mensal".
- **Homolog (texto de tela, no código de 27/11/2026):** "Um ciclo por mês, do mais recente ao mais antigo. Abra um mês para ler a análise completa."
