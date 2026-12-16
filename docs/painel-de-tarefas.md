# Painel de Tarefas

_Tela nova, pedida em 16/12/2026. Não existe no homolog. Menu lateral → "Painel de Tarefas". Nome provisório._

**Situação:** 1ª versão no protótipo, aguardando a revisão do Thiago. Código: `prototipo/src/components/painel/` e `prototipo/src/data/painel-tarefas.js`.

## Para que serve
Acompanhar as tarefas: o que falta fazer, o que está em progresso, o que foi concluído e o que foi descartado. É a evolução da Fila de Execução: em cima, números e gráficos; embaixo, a tabela da fila, que também serve de registro do que já foi feito.

## Decisões do Thiago (16/12/2026)
1. **Quem usa:** analista e dev, cada um com as suas tarefas. O gestor vê todo mundo, por **BU** ou por **pessoa**.
2. **Status novo: "Em progresso"**, para mostrar no que a pessoa está trabalhando.
3. **"Descartada"** (e não "Cancelada"): é a mesma da Fila de Ações, com motivo obrigatório.
4. **Registro:** uma linha por tarefa, na tabela que já existia na Fila de Execução. O passo a passo fica na gaveta.

5. **Em aberto em pizza (2ª rodada):** a fazer + em progresso, uma fatia por tipo de tarefa.
6. **O gráfico de colunas por semana saiu** (2ª rodada): o Thiago não gostou das datas.

**Esperando escolha:** "O que terminou" tem 3 opções no botão flutuante: A · Resumo (quantas, contra o mês anterior, e de que tipo), B · Calendário (um quadradinho por dia) e C · Ritmo (linha do mês contra a do mês anterior). Código: `Terminou.jsx`.

## Escolhas da 1ª versão (a validar com o Thiago)
- **Pizza do dev:** por severidade, porque o dev só tem um tipo de tarefa (Executar). Clicar numa fatia filtra a tabela.
- **Comparação com o mês anterior:** no mês em andamento, vale até o mesmo dia do mês anterior.
- **Tarefas do analista:** Decidir ação, Revisar texto e Validar entrega. **Do dev:** Executar.
- **Status:** A fazer → Em progresso → Concluída ou Descartada. "Devolvida" continua existindo e conta em "A fazer".
- **Iniciar** uma tarefa sem responsável deixa a tarefa com quem iniciou. "Voltar para A fazer" desfaz o início.
- **Período:** vale só para o que terminou. "A fazer" e "Em progresso" mostram sempre o momento atual. Num mês passado, a tabela mostra só o que terminou nele.
- Clicar num número do topo filtra a tabela. No gráfico do gestor, clicar numa BU mostra as pessoas dela; clicar numa pessoa mostra só ela.
- **BU da tarefa** = a empresa do projeto (`company.name`), não a da pessoa.
- O gestor só atribui tarefas de execução; as do analista seguem o analista do projeto.
- A Fila de Execução continua no menu até a aprovação desta tela.

## Perguntas em aberto
1. **PO:** qual é a lista completa de BUs? No protótipo: Busca Cliente e Ideal Marketing (API), Doutores da Web (Thiago) e MPI Solutions (PRD V1).
2. **Dev:** o estado `in_execution` ("Em execução"), previsto no código do homolog, pode ser usado para "Em progresso"? A data de início fica gravada?
3. **PO:** cada ação a decidir é uma tarefa? Um projeto pode ter muitas (o projeto 30 tinha 78 pendentes), o que pode encher o painel do analista. A alternativa é uma tarefa por projeto ("Decidir 78 ações").

## Dados
As ações são textos reais do projeto 30 com nome fictício. Pessoas, datas, responsáveis, motivos e o histórico de outubro a dezembro são **fictícios**. A data de "hoje" é fixa em 16/12/2026.
