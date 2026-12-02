# Perguntas em aberto

_Lista única de perguntas para o PO e para os devs, reunida em 30/11/2026. Ela junta as perguntas que estavam em quatro arquivos:_

- _`HANDOFF.md` (seção 6);_
- _`decisoes-de-design.md` (seção 3);_
- _`fila-de-acoes-inventario.md` (o bloco "A confirmar com o PO", no topo, e a seção "Perguntas abertas");_
- _`proposta-sem-ciclo.md`._

_Cada pergunta indica de onde veio. Repetições foram juntadas numa pergunta só._

**Situação:** ⏳ em aberto · ✅ respondida · 🔁 juntada com outra pergunta

_"Resposta do Thiago" é o que o Thiago (designer) já sabe ou decidiu. Não passou pelo PO, a menos que esteja escrito._

---

## Para o PO

### Página do projeto e cabeçalho

**PO-01** ✅ **Nome "Prontuário".** A equipe de Growth usa esse nome no dia a dia, ou podemos propor outro?
**Resposta do Thiago (30/11/2026):** a equipe de Growth não usa esse nome, porque não tem essa etapa no fluxo dela. Mas é o nome que a equipe que constrói o produto usa. **O nome "Prontuário" fica.**
_Origem: HANDOFF, PO 1._

**PO-02** ✅ **O que é "Busca Cliente".** É o texto que aparece embaixo do domínio, e na API é o campo `company.name`. É a empresa, a unidade do Grupo que atende o cliente, o tipo de cliente ou um texto provisório?
**Resposta do Thiago (30/11/2026):** é o nome da **empresa do Grupo** que tem o contrato com o cliente e hospeda o site. Existem outras empresas do Grupo, que aparecem em outros projetos no homolog. Não é o nome do cliente, por isso a PO-03 continua aberta.
_Origem: HANDOFF, PO 2 e PO 7 (🔁 eram a mesma pergunta)._

**PO-03** ⏳ **Nome comercial do cliente na trilha.** Decidido pelo Thiago em 16/11/2026: o nome fica na trilha. Esse dado **não existe na API**. Em `GET /projects/:id`, o campo `name` é o domínio ("www.brasmodulos.com.br") e `company.name` é "Busca Cliente". De onde puxar o nome? Uma pista é o MPI Plus (`mpi_plus_project_id` = 73). No protótipo, o nome está fixo e marcado como provisório em `prototipo/src/data/mock.js` (`nomeComercialProvisorio`).
_Origem: HANDOFF, PO 6._

**PO-04** ✅ **Saúde técnica no cabeçalho.** Vale mostrar? A nota é de cada análise e pode confundir. Havia três variantes no protótipo, apagadas em 27/11/2026 e recuperáveis pelo git: B (bloco à direita), C (no seletor de análise) e D (no subtítulo).
**Resposta do Thiago (30/11/2026):** **não.** O cabeçalho fica sem nota.
_Origem: HANDOFF, PO 8._

**PO-05** ✅ **Nota durante o trabalho.** A nota MPI e a saúde do projeto são consultadas enquanto se trabalha na Fila de Ações e no Conteúdo? Isso define se elas ficam fixas no topo.
**Resposta do Thiago (30/11/2026):** provavelmente não. Fica fora da lista do PO por enquanto. Volta se aparecer um motivo para perguntar.
_Origem: HANDOFF, PO 3._

**PO-06** ✅ **Ciclo escolhido.** O ciclo escolhido vale para todas as abas, ou cada aba mostra sempre o mês vigente?
**Resposta do Thiago (30/11/2026):** **vale para todas as abas, por enquanto.** O Thiago vai conversar com o PO sobre reestruturar o projeto com uma visão geral, que não dependa de um ciclo (ver PO-22 a PO-26).
_Origem: HANDOFF, PO 5._

**PO-07** ✅ **Tablet e celular.** O app é usado em tablet ou celular, ou só em desktop?
**Resposta do PO (23/11/2026):** o foco é a partir de 1024px, com ajustes leves para tablet e sem versão para celular.
_Origem: HANDOFF, PO 4._

### Prontuário e dimensões

**PO-08** ⏳ **Catálogo de Regras de Negócio.** O PO mandou o levantamento das RN-01 a RN-122 (18/11/2026). Ainda falta o texto das RN-EST e das RN-SGA (catálogo de 146).
_Origem: decisões de design, PO 1._

**PO-09** ⏳ **Régua de decisão da Dimensão 1 (RN-04 / RN-112).** Quais são as faixas de aderência para cada decisão? De onde vêm "Bonificar" e "Enviar ao CS"?
_Origem: decisões de design, PO 3._

**PO-10** ⏳ **D9 sem noites medidas, mas com páginas boas.** No projeto 30 (nov/2026), o Sentinela não mediu nenhuma noite (0 de 7), mas as 10 páginas medidas na hora responderam em 140 ms em média, sem nenhuma lenta. O homolog mostra a D9 como **OK**; o resumo diz "Sem dado de servidor" e a decisão é "Aguardar mais noites de medição". A D9 deve aparecer como OK (as páginas estão boas) ou como "não apurado" (a recorrência, que é o centro da regra, não foi medida)? O protótipo mostra OK.
_Origem: decisões de design, PO 4._

**PO-11** ⏳ **RN-88.** O levantamento de RNs do PO (18/11/2026) diz que a RN-88 é a trava da auditoria pelo Estudo. O homolog usa "RN-88" no "Portão de URLs (limite de 2000)", ou seja, o rótulo está errado no homolog. A pergunta correspondente para o dev é a DEV-10.
_Origem: decisões de design, PO 2._

### Fila de Ações: para onde vai a ação aprovada

**PO-12** ⏳ **Destino das ações aprovadas.** O protótipo manda para a aba Conteúdo só as ações que geram texto no MPI Plus (`gera_no_mpi_plus`). Assim, title/meta e poda "melhorar", que são da dimensão Conteúdo mas não geram texto, vão para a Fila Front-end. Está certo?
_Origem: decisões de design, PO 5._

**PO-13** ⏳ **Ações de infraestrutura.** As ações com responsável "infraestrutura" (1 no projeto 30) também vão para a Fila Front-end?
_Origem: Fila de Ações, "A confirmar" 1, e decisões de design, PO 5 (🔁)._

**PO-14** ✅ **Salesforce.** A Fila Front-end substitui o envio ao Salesforce (RN-75 / RN-78, adiado no GM-120)?
**Resposta do Thiago (30/11/2026):** o Salesforce vai ser usado no futuro, mas **por enquanto tudo é feito sem ele**. O produto precisa funcionar sozinho, sem esse fluxo externo.
_Origem: Fila de Ações, "A confirmar" 2, e decisões de design, PO 5 (🔁)._

**PO-15** ⏳ **Nome do menu.** É "Fila Front-end" (como no Figma) ou "Fila de Execução" (como no homolog)?
_Origem: Fila de Ações, "A confirmar" 3._

### Fila de Ações: decisão e estados

**PO-16** ✅ **"Executar junto".** No homolog, as ações da mesma página vêm num pacote obrigatório (`mandatory_package`) com a etiqueta "Executar junto", mas cada ação tem o próprio Aprovar/Descartar. Exemplo do projeto 30: /container-almoxarifado tem "Revisão de conteúdo" (vai para Conteúdo) e "Ajustar title/meta description" (vai para a Fila Front-end). O analista pode aprovar uma e descartar a outra, ou o pacote é aprovado ou descartado inteiro? Deve virar uma ação de pacote ou é só um aviso para quem executa? O protótipo segue o homolog (uma decisão por ação).
**Resposta do Thiago (30/11/2026):**
1. O analista **pode aprovar uma ação e descartar a outra.**
2. "Executar junto" é **uma indicação** para o analista e para o dev, não uma trava. O vínculo se desfaz quando uma ação é aprovada e a outra não.
3. **Regra nova:** quando alguém aprova uma ação ligada a outra, a próxima ação que abre é a ligada a ela.
_Origem: decisões de design, PO 6, e Fila de Ações, PO 2 (🔁)._

**PO-17** ⏳ **Aprovação em massa e confirmação.** A aprovação em massa (por seção ou por pacote) é desejada? Aprovar a remoção de uma página deve pedir confirmação?
_Origem: Fila de Ações, PO 3._

**PO-18** ⏳ **Poda "remover" e o CS.** A poda "remover" segue valendo (RF-55) ou cai pela RN-84, que diz que a poda nunca sugere remover? Hoje é a única ação que vai para o CS (`exige_confirmacao_cs`), então a resposta muda o fluxo com o CS.
_Origem: Fila de Ações, PO 4._

**PO-19** ⏳ **Estados sem filtro.** Em qual filtro ficam as ações "Exportada" e "Em execução"? "Resolvidas" deve contar as que ainda esperam confirmação (28 de 30 no projeto 30)?
_Origem: Fila de Ações, PO 1._

**PO-20** ⏳ **"Criar página" para página que já existe.** Quando a decisão do termo é "Criar página", mas a página existe, o que o analista deve entender? E como tratar o conflito com a canibalização da D1 (a D1 sugere juntar /aluguel-container-stand-vendas e /container-stand-vendas, e a D2 pede "Criar página" para termos das duas)?
_Origem: Fila de Ações, PO 5._

**PO-21** ⏳ **Prioridade.** A prioridade deve ser mostrada como número global (P10…P115) ou como posição dentro da fila visível?
_Origem: Fila de Ações, PO 6._

### Proposta "o projeto como um todo, não por ciclo"

_Rascunho do Thiago, ainda não decidido. Contexto em `proposta-sem-ciclo.md`. Estas perguntas são para o PO e os devs juntos._

**PO-22** ⏳ **Notas gerais.** O Score de Saúde e o Índice MPI hoje são de uma análise. No modelo novo, seriam calculados com a última leitura de cada dimensão?

**PO-23** ✅ **Dados mensais de verdade.** O "Resultado do mês · real × esperado", os leads e o posicionamento vêm do relatório mensal do MPI Plus. Esses blocos continuam com mês, mesmo que as dimensões não sejam mensais?
**Resposta (02/12/2026, trazida pelo Thiago):** não. O resultado é do **ciclo** e se atualiza a cada ciclo. **Tudo fica "por ciclo"** nos textos. No protótipo: "Resultado do ciclo · real × esperado" (Visão geral), "sem posicionamento neste ciclo" (aviso de Hard Stop da Poda) e, na Dimensão 10, a etapa "Relatório do ciclo" (texto proposto por cima do que a API manda).

**PO-24** ⏳ **Dependências entre dimensões.** A Dimensão 1 crítica trava a auditoria das outras, e partes da 8 e da 9 dependem da 5. Isso continua valendo sem o ciclo?

**PO-25** ⏳ **A mesma ação em leituras diferentes.** Se a Dimensão 2 roda de novo e acha o mesmo problema, a ação deve ser a mesma, e não uma cópia. Hoje a API copia a ação de um ciclo para o outro. É a maior mudança no back.

**PO-26** ⏳ **O que é o "ciclo" depois disso.** Seria só o agendamento que roda todas as dimensões juntas (por exemplo, quando chega o relatório do MPI Plus)?

---

## Para o dev

### Acesso e entrega

**DEV-01** ⏳ Mandar a branch que roda no homolog (o zip veio antigo).
_Origem: HANDOFF, dev 1._

**DEV-02** ⏳ Mandar a pasta `.claude/docs/` do repositório da API (PRD, personas-screens, convenções de front e de Chakra).
_Origem: HANDOFF, dev 2._

**DEV-03** ⏳ Qual versão do `react-icons` / Lucide está no homolog?
_Origem: HANDOFF, dev 3._

**DEV-04** ⏳ Como a entrega do Thiago chega ao app oficial: PR no Bitbucket ou entrega para o dev juntar?
_Origem: HANDOFF, dev 4._

### Dados da análise e do Prontuário

**DEV-05** ⏳ **`health_score_partial`.** O que faz esse campo ser `true` em `/projects/:id/analysis` e em `ciclos[]`? É "nem todas as dimensões de 2 a 10 concluídas"? E por que `health_score` vem 0, e não `null`, quando a análise é parcial? Exemplo: no projeto 30, ciclo 1774, só as dimensões 1 e 2 rodaram.
_Origem: HANDOFF, dev 5._

**DEV-06** ⏳ **Horário da execução.** O homolog mostra 16:57 no cabeçalho da execução (`started_at`) e 16:45 no histórico (`created_at`) para a mesma execução. O protótipo usa `started_at ?? created_at` nos dois lugares. Qual é o certo?
_Origem: decisões de design, dev 1._

**DEV-07** ⏳ **Nota "—" na D1.** No estado "Primeira análise", o homolog mostra a nota da D1 como "—", embora a execução diga "Aderência 55%".
_Origem: decisões de design, dev 2._

**DEV-08** ⏳ **"As 7 etapas da Dimensão 1".** A nota da etapa de auditoria fala em 7 etapas; o front (`zL`) e os dados (`detail.details`) têm 6.
_Origem: decisões de design, dev 3._

**DEV-09** ⏳ **Dimensões ausentes.** No estado "Primeira análise", as dimensões 4, 7, 9 e 10 não aparecem na lista do homolog.
_Origem: decisões de design, dev 4._

**DEV-10** ⏳ **RN do limite de URLs.** Qual RN rege o "Portão de URLs (limite de 2000)"? O homolog mostra "RN-88", mas a RN-88 é a trava da auditoria pelo Estudo (ver PO-11).
_Origem: decisões de design, PO 2._

### Fila de Ações

**DEV-11** ⏳ **Descrição duplicada.** A `descricao` pode vir sem os trechos que já vêm estruturados no `payload` (termos, lacunas, evidência da poda), ou com um título curto separado?
_Origem: Fila de Ações, dev 1._

**DEV-12** ⏳ **"Onde" legível.** `local` e `local_tecnico` são sempre iguais. Existe um "Onde" legível para as ações de template, D8 e D10? Hoje vêm valores como "template:05b3…" e "8B:macro:ctr_baixo".
_Origem: Fila de Ações, dev 2._

**DEV-13** ⏳ **Ordem.** A ordem das seções e dos blocos é definida pelo back? Com qual critério?
_Origem: Fila de Ações, dev 3._

**DEV-14** ⏳ **Alerta de 28 dias.** O alerta de 28 dias sem execução (RN-04 / RN-28) vai aparecer na Fila?
_Origem: Fila de Ações, dev 4._
