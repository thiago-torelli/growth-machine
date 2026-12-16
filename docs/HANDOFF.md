# HANDOFF — Growth Machine (redesign do front)

_Atualizado em 25/11/2026. Sessão de 16/11 rodou no **Maestri**; daqui pra frente o trabalho segue no **Orca**._

## ▶ Começar aqui

**Onde paramos (16/12/2026):** tela nova **Painel de Tarefas** (menu lateral), 1ª versão para o Thiago revisar: números, gráficos e a tabela da Fila de Execução com o status novo "Em progresso". Botão flutuante "Logado como" (Analista / Dev / Gestor). Decisões e perguntas em aberto: `docs/painel-de-tarefas.md`. Na 2ª rodada entrou a pizza "Em aberto" e saiu o gráfico por semana. **Próximo passo:** o Thiago escolhe entre as 3 opções de "O que terminou" (botão flutuante: A · Resumo, B · Calendário, C · Ritmo); depois, apagar as outras duas e continuar a revisão da tela. Se a tela for aprovada, a Fila de Execução sai do menu (perguntar antes). Para abrir: `npm run dev` em `prototipo/`, http://localhost:5180.

**Onde paramos (09/12/2026):** aba **Briefing & Estudo** montada (`prototipo/src/components/briefing/Briefing.jsx`), página corrida como no homolog: Validação com o cliente → Varredura do site (3 campos, um botão "Varrer" em cada) → **Revisão da varredura** (o "Resultado a aplicar" do homolog) → Versões do briefing (abertas mostram todos os campos). Bonificação e Histórico de Evolução saíram da aba. Fluxo explicado pelo PO, decisões e perguntas em aberto: `docs/briefing-inventario.md`. Botão flutuante "Situação:" (Varrida / Sem varredura).
- **Também em 09/12:** **"Sugestões de bonificação"** foi para o Prontuário, abaixo da Poda (`prototipo/src/components/prontuario/Bonificacao.jsx`), recolhível como ela. Textos e regras do código do homolog; palavras fictícias (`data/bonificacao-exemplo.js`). **Em aberto (dev + PO):** o nível de qualidade a partir do qual o bloco aparece.

**Onde paramos (02/12/2026, fim do dia):** **Fila Front-end** (menu lateral → "Fila Front-end"), com **3 variações** para o Thiago escolher (botão flutuante: Variação A/B/C e Logado como Dev/Gestor):
- **A · Comigo + backlog:** seções empilhadas (Comigo · Sem responsável por cliente · Com a equipe · Concluídas); o gestor vê uma seção por dev.
- **B · Tabela com filtros:** uma tabela com a coluna Responsável; o gestor marca várias e atribui em lote.
- **C · Lista + painel:** igual à Fila de Ações e à aba Conteúdo.
- Base do homolog (tela `FrontendScreen`): agrupado por cliente e ciclo; "Concluído" pede URL alterada + observação; "Ver ação" com texto aprovado e "Copiar". **Novo:** responsável da tarefa (pegar / atribuir). Clientes, devs e responsáveis são fictícios (`prototipo/src/data/fila-execucao.js`). Código: `prototipo/src/components/execucao/FilaExecucao.jsx`.
- **Próximo passo:** o Thiago escolhe a variação; depois, tirar as outras (mostrar a lista antes de apagar).
- Também em 02/12: textos de "mês" viraram "ciclo" (`docs/mes-para-ciclo.md`); aba Conteúdo fechada (`docs/conteudo-inventario.md`, decisões 2, 5 e 6). Em aberto: como escrever a nota "Mês 2026-10" da Dimensão 10.

**Antes (25/11/2026):** ajustes da **Fila de Ações (B · Leitura)**, todos em `docs/decisoes-de-design.md` 2d:
- cabeçalho das dimensões **2 · Sobretítulo** (as versões 1 e 3 foram removidas), com o total de ações em semibold, fundo cinza sempre e **fixo no topo** enquanto a lista da dimensão rola (cantos redondos);
- abrir e fechar as dimensões com a animação do Prontuário; botão **"Ordenar:"** (Mais críticas primeiro · Dimensão 1 a 10). A ordem da API é, na prática, por gravidade;
- o porquê das ações de conteúdo **organizado por termo** (decisão, gravidade, Na SERP, cobertura, lacunas, leitura do agente), sem o título "Por que esta ação existe";
- **"Executar junto"**: 2+ ações da mesma página ficam próximas na lista (cabeçalho da página + linha ligando), mas cada uma com a própria seleção e decisão, igual ao homolog; "N textos" na lista;
- etiqueta "Referente à análise anterior: setembro/2026"; **nenhum "RN-…" aparece na tela** (`prototipo/src/data/semRegras.js`);
- Prontuário: "Ver na Poda" no canto superior direito do bloco Peso morto.
- **Próximo passo:** o Thiago segue conferindo a Fila de Ações; pergunta 5 para o PO (a 6 ficou menos urgente).

**Antes (23/11/2026, fim do dia):**
- **Prontuário:**
  - entrou o bloco **Peso morto**, o último da Visão geral, que leva à Poda;
  - entrou a seção **Poda**, recolhível e fechada no início, com tabela de 25 linhas e paginação copiada do homolog (`components/Paginacao.jsx`).
- **Fila de Ações** (`components/acoes/`): o Thiago escolheu a **variação B · Leitura**, com a lista à esquerda e o painel de detalhe ao lado, e ela já abre por padrão.
  - (25/11: escolhida a versão 2 · Sobretítulo do cabeçalho das dimensões.)
  - Decisões e motivos: `docs/decisoes-de-design.md` 2c e 2d. Inventário do homolog: `docs/fila-de-acoes-inventario.md`.
  - **Pergunta 5 para o PO:** para onde vai a ação aprovada.
- Ainda é um espaço reservado: "Detalhes técnicos: rastreamento do site", no Prontuário.

**Antes (23/11/2026):** o protótipo agora mostra uma **empresa fictícia, "Modular Containers"**, gerada dos dados reais do Brasmódulos (projeto 30), cuja análise de nov/2026 foi reprocessada no homolog em 19/11 com as 10 dimensões. O botão **"Visão:"** (canto inferior direito) troca a **situação**: Típico, Com problema, Tudo certo, Travado, Não apurado e Execução. Tudo está explicado em `docs/projeto-ficticio.md`.
- **Próximo passo: a aba Fila de Ações.** A responsividade do Prontuário foi conferida em 23/11 (foco ≥ 1024px, combinado com o PO; ver `decisoes-de-design.md` 2b).
- Os dados fictícios ficam em `prototipo/src/data/ficticio/` (versionados) e funcionam nos dois computadores. Para atualizar a partir do homolog: baixe a API do projeto 30 para `mock-api/` e rode `npm run ficticio`.
- **Ao falar de algo fora da visão "Típico", diga sempre em qual visão está** (pedido do Thiago).
- Novidades de design de 23/11 (todas em `docs/decisoes-de-design.md`): etiqueta verde "Saudável" (o OK do homolog); traço longo "—" nas dimensões sem nota (8, 9 e 10); "Nunca executada" como etiqueta cinza; botão "Processar" no lugar de "Rodar"; estados "Processando · etapa X de Y", "Na fila" e "Faltam premissas"; D9 com páginas boas aparece como OK (**pergunta 4 para o PO**).

**Antes (18/11/2026):** as **10 dimensões abertas** estão no protótipo com dados reais (`etapas.js`), nas duas formas de abrir (acordeão na Lista, faixa abaixo da fileira nos Blocos), com os estados "Sem nota" (D8–D10), "Não apurado", "Não julgada", "Informativo" e "Bloqueada pelo estudo". **Próximo passo: responsividade da aba Prontuário; depois, a aba Fila de Ações.**
- Dados reais de 7 projetos do homolog estão em `mock-api/coleta/` (NÃO versionado — fica só neste computador; desde 23/11 o protótipo não depende mais dela). O que cada dimensão traz: `docs/dimensoes-dados-reais.md`.
- **Todas as decisões e os motivos** (para os devs e as IAs deles): `docs/decisoes-de-design.md`. **Leia antes de mexer** no Prontuário.
- **PRD V1** (enviado pelo PO, parte desatualizada): `C:\Users\thiago.torelli\Downloads\PRD - V1 (3).md`. O Catálogo de RNs **não** está nele (só os números das regras). Perguntas para o PO e o dev estão na seção 3 do `decisoes-de-design.md`.
- **Decididos em 18/11/2026:**
  - a visualização Blocos/Lista é lembrada (`localStorage`);
  - na Lista, a nota tem barra (56px) + número `metric` + "/100";
  - **toda etiqueta sai em semibold (600)**: o `Tag` tem `peso = '600'` por padrão, porque o `textStyle` anula o `fontWeight` (no homolog também);
  - sem custo de IA na tela (PRD RF-42).
- **Pendente com o Thiago:** confirmar 3 motivos que eu deduzi no `decisoes-de-design.md` (causa raiz vermelho-escuro, blocos e lista, ordem numérica). Ainda está em aberto a decisão sobre a "nota do mês passado" (dimensão que não rodou no ciclo).

**Antes (16/11/2026):** o protótipo está em `prototipo/` (React 19 + Vite + Chakra UI 3). Ele tem o shell (menu lateral e barra do topo) e o `ProjectHeader` da versão do Thiago (Figma `18:573`), com os dados reais do `mock-api/`. O Thiago está conferindo o visual.

**Como rodar:** `cd prototipo && npm install && npm run dev` e abrir http://localhost:5180 no navegador do Orca. Desde 23/11 a pasta `mock-api/` não é mais necessária (só para `npm run ficticio`).

**Regra decidida pelo Thiago: o código do homolog é a fonte da verdade.** Se um estilo já existe no homolog, usamos o mesmo.
- O tema vem do bundle do homolog por meio de `npm run tema` (`prototipo/scripts/extrair-tema-homolog.mjs`). Ele traz tokens, semantic tokens, os 13 textStyles, layerStyles e as recipes de button, badge e table. **Não edite** `homolog-theme.generated.js`.
- As partes que já existem no homolog (shell, trilha, título, subtítulo, abas, contador e etiqueta) copiam os estilos do código do homolog. Só os elementos novos (botão de analista, menu ⋯, seletor de análise e aba Histórico) seguem o Figma, sempre com tokens.

**Decidido em 16/11/2026:** a trilha mostra o nome comercial, que é provisório porque não existe na API (ver a pergunta 6 para o PO). O subtítulo fica "Busca Cliente · Próxima análise 01/12/2026", vindo de `next_analysis_at`.

**Menu de análises (Figma `15:181`), regra do Thiago:** o menu mostra **no máximo 5 análises**, da mais recente para a mais antiga. As mais antigas ficam só no Histórico, pelo link "Ver histórico completo →", que leva à aba Histórico. Cada item mostra o mês, a data de execução e a nota, com os rótulos e as cores de status do homolog, ou "sem nota".

**Menu ⋯ e dropdown de analista (16/11/2026):** os dois usam o mesmo visual do menu de análises, com os estilos compartilhados em `prototipo/src/components/project/menuStyles.js`.
- O ⋯ tem: **Editar URL** (no homolog o nome é "Alterar site"; o Thiago trocou para não deixar dúvida), Abrir o site, Gerar boletim para o cliente e Rodar análise de novo. "Copiar domínio" foi retirado. "Editar URL" abre um modal simples (`EditarUrlDialog.jsx`) com as regras e os textos do editor de site do homolog. No protótipo, o salvar é simulado. "Definir analista" não entra no ⋯, porque tem botão próprio.
- O analista segue as regras do homolog: a lista vem de `GET /projects/:id/analistas-candidatos`, existe a opção "Sem analista responsável" e há um aviso quando a lista está vazia.
- **Falta capturar** a resposta de `analistas-candidatos` do projeto 30 para o `mock-api/` (`projects_30_analistas_candidatos.json`). Enquanto ela não existe, o protótipo usa **10 nomes FICTÍCIOS de teste**, de `prototipo/src/data/analistas-teste.js`. Isso pode ser desligado com `USAR_ANALISTAS_DE_TESTE = false` em `mock.js`.
- Para desmarcar o analista, a pessoa escolhe "Sem analista responsável" ou clica de novo no nome já marcado. A lista de nomes rola quando passa de cerca de 6 nomes.
- No Figma, o estado "sem analistas" ficou registrado no frame `26:609` ("Menu de analista (aberto) · sem analistas").

**Etiqueta de infraestrutura:** passou a usar "No ar", igual ao homolog (decidido em 16/11/2026).

**Saúde técnica no cabeçalho: DESLIGADA por decisão do Thiago (16/11/2026).** Ele vai perguntar ao PO se vale mostrar, porque a nota pode confundir por estar ligada à análise. O código das variantes foi **apagado em 27/11/2026** (limpeza antes de compartilhar o repositório com o PO). Se o PO quiser, ele está no histórico do git, no commit `862228c` (`prototipo/src/components/project/SaudeTecnica.jsx`).

**Exploração (apagada em 27/11/2026; recuperável pelo git):** O dado é `health_score` (0–100) e `health_score_partial` da análise escolhida no seletor. Havia três variantes em `SaudeTecnica.jsx`, alternadas por um botão flutuante (`ComparadorVariantes.jsx`, ferramenta só do protótipo):
- **B:** bloco de número à direita, no mesmo desenho do Prontuário;
- **C:** dentro do seletor de análise;
- **D:** no subtítulo.

**Prontuário (começou em 16/11/2026):** o inventário da tela atual está em `docs/prontuario-inventario.md`. O plano tem 3 camadas: **"Como está"** (notas e real × esperado), **"O que fazer"** (dimensões priorizadas) e **"Como foi apurado"** (a parte técnica).
- **Etapa 1 em andamento: a Visão geral** (`prototipo/src/components/prontuario/VisaoGeral.jsx`), com Índice MPI, Saúde técnica, Maturação e Real × esperado. **Escolhida: A com as notas em blocos, como na C, e os números grandes (`hero`).** B e C foram removidas do código. Há um interruptor de dados, que começa em "Exemplo": "Reais" (nov/2026, quase vazio) ou "Exemplo" (valores **FICTÍCIOS** em `mock.js`, `analysisExemplo`).
- O seletor de ciclo do Prontuário do homolog **não** entra; o ciclo é escolhido no cabeçalho.
- **Etapa 2 em andamento: Dimensões** (`prontuario/Dimensoes.jsx`). Pedido do Thiago: as 10 dimensões sempre à vista, a nota sempre presente e etiquetas de "Crítica" e "Causa raiz". **Decidido:** a visualização padrão é em **blocos** (grade 5 × 2), com um seletor **Blocos/Lista** no canto superior do painel. A lista mostra só o número da nota, sem barra; os blocos têm a barra. Só a causa raiz tem fundo, no tom mais claro de vermelho do tema (`intent.danger.surface`, red.50); as críticas não têm fundo. O Thiago acha o fundo dispensável, mas manteve porque pode agradar o PO. As etiquetas são:
- **Causa raiz:** vermelho-escuro (`severe`). É decisão do Thiago; no homolog ela é amarela.
- **Crítica:** vermelha.
- **Atenção:** amarela. Foi adicionada a pedido do Thiago.
- **Trava auditoria:** vermelha, igual ao homolog. Marca a D1 quando o estudo trava as outras dimensões; no futuro merece um aviso próprio.
- **"OK":** não aparece. A ordem é **sempre numérica**, de 1 a 10, e o rótulo é **só o número** ("2", e não "D2"). As duas coisas foram decididas em 16/11/2026. **Proposta nova:** uma dimensão que não rodou no ciclo mostra a última nota conhecida, apagada e com o mês. O guia do que cada dimensão traz está em `docs/dimensoes-guia.md`.
- Depende do PO: o que é cada nota e qual é a principal.

**Pendências do cabeçalho:** o contador da aba Conteúdo (não achamos a fonte do 51), o texto "Site no ar" × "No ar" do homolog, e o que acontece ao clicar em "Atribuir" e em "Alterar site".

**Ainda em aberto:** perguntar ao dev como a entrega chega no app oficial (PR no Bitbucket com branch `feature-<JiraID>` ou entrega do componente para ele juntar).

---

## 1. O projeto

- **Growth Machine (GM):** ferramenta **interna** do Grupo Ideal Trends para a equipe de Growth trabalhar o SEO dos clientes (método MPI). Fluxo de negócio: briefing → estudo de palavras-chave → trabalho de Growth.
- **Backend e front já existem**, feitos só por devs, sem designer. O Thiago (designer UX/UI) entrou para **repaginar só os fluxos vitais**, construindo **em cima do que existe**, sem criar um design system robusto.
- **PO:** Gabriel. **Projeto de referência no homolog:** Brasmódulos (`/projetos/30`), indicado pelo PO por ser o mais completo.
- **Prioridade:** 1) página de projeto e suas abas (começando pelo **cabeçalho**, que aparece em todas); 2) depois o Painel de Carteira. Telas de **Administração ficam fora** por enquanto.

## 2. Fontes de verdade (importante)

| Para quê | Fonte |
|---|---|
| Visual, cores, tokens, comportamento atual | **Homolog:** https://homolog.growthmachine.idealtrends.io (o Thiago faz o login; nunca digitar a senha dele). API: `https://homolog-api.growthmachine.idealtrends.io/api` |
| Regras de produto e convenções | `codigo-dev/idealtrends-growthmachine.idealtrends.io-1d75f772e10f/CLAUDE.md` e `README.md` (do dev) |
| Dados reais para protótipo | `mock-api/` (28 respostas GET da API do projeto 30; índice em `mock-api/_index.json`) |
| Tokens do tema Chakra (lidos do homolog) | `referencias/tokens-chakra-homolog.json` (665 variáveis CSS `--chakra-*`) |
| Design | Figma `APP - Growth Machine`, página **Playground** (ver seção 5) |

**O zip em `codigo-dev/` é uma versão ANTIGA** (commit `1d75f772e10f`, provavelmente a `main`). Provas: não tem as rotas `/historico` e `/evolucao`, a Fila de Ações está como "stub", o tema é outro (`gm.navy`, `gm.blue`...) e os dados vêm de `src/data/*.js` (mock fixo), não da API. **Usar só para regras e estrutura; nunca usar o tema dele.** Já foi pedida ao dev a branch que roda no homolog (sem resposta até agora). O dev disse que o código atual tem o backend atrelado e não roda no PC do Thiago; a sugestão do dev foi rodar o front com a API mockada.

## 3. Stack e regras do código (do CLAUDE.md do dev)

- React 19 + Vite + **Chakra UI 3**: o **único** sistema de UI (não introduzir outra biblioteca de componentes). `@tanstack/react-query`, `react-router-dom`, `axios` (só em `src/services/`), `@xyflow/react`, `react-icons`.
- Ícones: **Lucide via `react-icons/lu`** (`src/data/icons.js` é um registro de nomes para `Lu*`; `components/common/Icon.jsx` tem fallback em SVG).
- Breakpoints: os padrões do Chakra (480 / 768 / 1024 / 1280 / 1536). Ainda é preciso confirmar se alguém usa o app fora do desktop.
- Regras de negócio que afetam a UI:
  - **RN-73:** nunca mostrar custo de IA ou uso de token.
  - **RN-104:** o cliente nunca acessa o GM; toda tela é interna. O fluxo do cliente é do MPI Plus.
  - **RN-98:** telas de projeto só via seleção de cliente, nunca no menu principal.
  - **Governança humana:** nada é gerado ou publicado sozinho; sempre com clique explícito do analista e etapas de revisão visíveis.
  - **Fronteiras:** o GM diagnostica, o MPI Plus gera conteúdo, o Salesforce executa. A UI nunca sugere que o GM publica.
- Git do repo oficial: Bitbucket, branch `feature-JiraID` / `fix-JiraID` a partir de `main`, merge com 1 aprovação + CI.
- Documentação de produto (PRD, personas, convenções de Chakra) fica em `.claude/docs/` do **repo da API**. Ainda não recebemos; vale pedir.

## 4. A página de projeto hoje (homolog)

Abas: **Prontuário**, **Fila de Ações (50)**, **Conteúdo (51)**, **Briefing & Estudo**, **Evolução**. O projeto **abre em `/historico`**, que não aparece como aba.

- **Cabeçalho atual:** trilha "Painel de Carteira ›" / domínio em 24px negrito navy / linha "Busca Cliente · www.brasmodulos.com.br [Alterar] · Sem analista responsável [Definir]" / abas.
- **Problemas apontados:** domínio repetido; ações pequenas (12px) escondidas no texto; Histórico sem aba ativa; tamanhos de texto 11 e 13px fora da escala do tema; nota e saúde escondidas no Prontuário.
- **Chamadas de API por aba:** registradas em `mock-api/_index.json`. Todas as abas pedem `/user`, `/notifications/summary`, `/projects/30`, `/projects/30/analysis` e `/projects/30/actions`. O Prontuário pede também `dimension-runs` e `premissas?dimension=N`; o Briefing pede `briefing/*`, `bonificacao*`, `estudo/geracao` e `/flows`; a Evolução pede `boletins`.
- **Campos úteis de `/projects/30`:** `name` (domínio), `company.name` ("Busca Cliente"), `project_kind` ("service"), `analyst` (null), `published_at`, `next_analysis_at` (2026-12-01), `infra.state` ("no_ar"), `current_status`, `current_index`. Não existe campo com o nome comercial "Bras Módulos".

## 5. Decisões tomadas

**Cabeçalho do projeto:**
1. O projeto passa a **abrir no Prontuário**, e não no Histórico. (O nome "Prontuário" é estranho para o Thiago, mas pode ser o termo da equipe; está perguntado ao PO.)
2. **Tag/seletor da análise (ciclo)** visível no cabeçalho, por exemplo "nov/2026 · vigente".
3. **"Alterar site" e "Definir analista"** são reorganizados e ganham mais destaque visual. "Alterar site" vai para o menu ⋯ (ação rara, que mexe na varredura).
4. **Nota MPI no topo:** ainda em aberto; só sobe se fizer falta nas outras abas.
5. **Versão escolhida:** a do Thiago no Figma, nó `18:573`, que é a Versão A ajustada. Ela tem trilha, domínio + etiqueta "Site no ar", subtítulo, botão de analista, ⋯, abas (com Histórico) e o seletor "Análise: nov/2026 · vigente" à direita das abas.
   - O subtítulo hoje diz "Busca Cliente · Numero", mas **"Numero" foi esquecido e não significa nada**. O Thiago vai escolher outro dado. Opções vindas da API: Tipo (Serviço), "No ar desde 21/05/2026", Próxima análise 01/12/2026.
   - A trilha mostra "Bras Modulos (Nome da empresa)". Esse dado **não existe na API**: precisa confirmar a fonte com o PO.

**Figma** (arquivo `gnnlz1np1u7j64ehYJd4Ku`, página Playground `7:2`): https://www.figma.com/design/gnnlz1np1u7j64ehYJd4Ku/APP---Growth-Machine?node-id=18-573
- **Coleção de variáveis `Cores`**, modo "Claro": **90 variáveis** com os valores exatos do homolog. Os grupos são `bg/*` (9), `fg/*` (8), `border/*` (4), `accent/*` (5), `status/{great,good,regular,bad,no-study,unrated}/{solid,fg,surface,border}` e `intent/{success,danger,warning,info,neutral,attention,diagnostic,commercial,special,severe}/*`. Os nomes espelham os tokens do Chakra (`bg.canvas` vira `bg/canvas`). O code syntax WEB é `var(--chakra-colors-…)` e cada variável tem uso restrito ao tipo certo de propriedade.
- **Ainda sem variável:** espaçamento, raio (valores do homolog: 4/6/12px), estilos de texto e sombras. **Estilos de texto ficam para depois**, por decisão do Thiago, que primeiro estiliza e depois tiramos o mínimo de design system do que ele aprovar.
- **Componentes locais** no frame "Componentes (rascunho)" (`12:2`):
  - `Contador` (`12:8`)
  - `Aba` (`12:17`; propriedades Rótulo, Contador e Estado)
  - `Etiqueta` (`12:24`)
  - `Botão ícone / Mais ações` (`12:25`)
  - `Item de menu` (`12:34`; com troca de Ícone)
  - `Shell / Menu lateral` (`12:35`) e `Shell / Barra do topo` (`12:56`), ambos **fiéis ao homolog**
  - **21 ícones** `Ícone/<nome-lucide>` no frame `17:175`: 13 com o desenho copiado do homolog (o app usa uma versão antiga da Lucide; o `bell` difere da atual) e 8 do `lucide-static@0.469.0`.
- **Frames:** Versão A (`13:13`), Versão B · barra de propriedades (`14:67`), Versão C · compacta com menu de análises (`15:123`) e a **versão do Thiago (`18:573`)**.
- **Fonte:** Open Sans. No Figma não existe o peso 500 (Medium), que o app usa nas abas inativas; no Figma ficou Regular.
- **Observações já passadas ao Thiago:** no homolog nenhum item do menu fica ativo dentro do projeto (em UX, "Painel de Carteira" deveria ficar marcado); o avatar e o nome do usuário usam o navy `#012F73`.

**Rascunhos HTML anteriores** (exploração, já superados pelo Figma): https://claude.ai/artifact/JhshSrWiArSLT8Ve9fKxZf (privado).

## 6. Perguntas em aberto

**Para o PO (Gabriel; pedir o nome completo ao Thiago antes de usar em texto formal):**
1. O nome "Prontuário" é usado pela equipe de Growth no dia a dia, ou podemos propor outro?
2. O que é "Busca Cliente": a empresa, o tipo de cliente ou um texto provisório? (Na API é `company.name`.)
3. A nota MPI e a saúde do projeto são consultadas enquanto se trabalha na Fila de Ações e no Conteúdo?
4. O app é usado em tablet ou celular, ou só em desktop?
5. O ciclo escolhido deve valer para todas as abas, ou cada aba sempre mostra o mês vigente?
6. **Nome comercial do cliente na trilha (decidido pelo Thiago em 16/11/2026: fica na trilha).** Esse dado **não existe na API**. Em `GET /projects/:id`, o campo `name` é o domínio ("www.brasmodulos.com.br") e `company.name` é "Busca Cliente". "Brasmódulos" só aparece no meio dos textos das análises. **Precisa ser puxado de algum lugar.** Uma pista é o MPI Plus (`mpi_plus_project_id` = 73). No protótipo, o nome está fixo e marcado como provisório em `prototipo/src/data/mock.js` (`nomeComercialProvisorio`).
7. O que é "Busca Cliente" (`company.name`): é a empresa ou unidade do Grupo que atende o cliente? (Ligada à pergunta 2.)
8. **Vale mostrar a saúde técnica no cabeçalho?** A nota é de cada análise e pode confundir. Havia três variantes no protótipo (apagadas em 27/11/2026, recuperáveis pelo git): B (bloco à direita), C (no seletor de análise) e D (no subtítulo).

**Para o dev:**
1. Mandar a branch que roda no homolog (o zip veio antigo).
2. Mandar `.claude/docs/` do repo da API (PRD, personas-screens, convenções de front e Chakra).
3. Qual versão do `react-icons` / Lucide está no homolog.
4. Como a entrega do Thiago chega no app oficial (PR no Bitbucket ou entrega para o dev juntar).
5. O que define `health_score_partial = true` em `/projects/:id/analysis` e em `ciclos[]`? É "nem todas as dimensões 2–10 concluídas"? E por que `health_score` vem 0, em vez de `null`, quando a análise é parcial? Exemplo: no projeto 30, ciclo 1774, só as dimensões 1 e 2 rodaram.

## 7. Arquivos nesta pasta

- `HANDOFF.md`: este arquivo.
- `codigo-dev/…-1d75f772e10f/`: código antigo do front (somente leitura, não rodar).
- `mock-api/`: respostas da API do projeto 30. **Contém dados reais do cliente** (telefones, e-mails, endereço). Nunca publicar nem commitar.
- `referencias/tokens-chakra-homolog.json`: dump dos tokens do tema lidos do homolog. Reler do homolog se o tema mudar.
- A pasta é um **repositório git** desde 16/11/2026, com a branch `main` sincronizada com o GitHub privado https://github.com/thiago-torelli/growth-machine. O `.gitignore` deixa de fora `mock-api/` e `codigo-dev/`; no outro computador, essas duas pastas precisam ser copiadas à mão.
- A memória do Claude para este projeto fica em `~/.claude/projects/C--Users-thiago-torelli-Documents-Projetos-Growth-Machine/memory/` (`growth-machine-fontes.md`).

## 8. Como trabalhar com o Thiago

As regras completas estão em `~/.claude/CLAUDE.md` (não estão duplicadas aqui). Em resumo:
- Português do Brasil, **modo ADHD** (skill `i-have-adhd`), um passo por vez e confirmar antes de cada movimento.
- Ele decide o design; nada de valores inventados (tudo vem do homolog ou dos tokens).
- O teste visual é dele (não ficar tirando print para conferir); no fim, mandar uma lista numerada do que ele deve olhar.
- Commit e push só quando ele pedir; antes de apagar, mostrar a lista e esperar o ok.
- **Navegador: só o embutido do Orca.** Nada externo (Jira, mensagens, publicar) sem confirmação a cada ação.
- O homolog precisa de login dele: abrir no navegador do Orca e esperar ele logar.

## 9. Skills sugeridas para a próxima sessão

- `i-have-adhd:i-have-adhd`: no começo da sessão (formato obrigatório).
- `orca-cli`: abrir o homolog e o protótipo no navegador embutido do Orca.
- `figma:figma-use` + `figma:figma-generate-design`: para editar o Figma (sempre com as variáveis de `Cores` e os componentes locais).
- `figma:figma-generate-library`: quando for criar estilos de texto e variáveis de espaçamento e raio.
- `figma:figma-design-to-code`: para levar o nó `18:573` para código.
- `mattpocock-skills:handoff`: no fim de cada etapa.
