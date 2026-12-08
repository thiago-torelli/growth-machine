# Decisões de design — redesenho da página de projeto (Growth Machine)

_Registro das decisões tomadas por Thiago Torelli (UX/UI) no protótipo, com o motivo de cada uma. Escrito para ser lido por devs e pelas IAs deles: cada item diz **o que mudou em relação ao homolog**, **por quê** e **onde está no código do protótipo**. Atualizado em 18/11/2026._

## Como ler

- **Fonte da verdade visual:** o homolog (`homolog.growthmachine.idealtrends.io`). Tokens, `textStyles`, `layerStyles` e componentes do protótipo foram extraídos do bundle do homolog (`prototipo/scripts/extrair-tema-homolog.mjs`). Valor novo só entra quando o homolog não tem equivalente.
- **Fonte das regras:** o código do homolog e o PRD V1 (enviado pelo PO; parte dele está desatualizada). O Catálogo de Regras de Negócio (RNs) **não está** no PRD — só os números das regras.
- **Protótipo:** `prototipo/` (React 19 + Vite + Chakra UI 3). Dados reais do projeto 30 vêm de `mock-api/` (respostas capturadas da API do homolog; **não versionado**, contém dados de cliente).
- Cada decisão tem: **Decisão** · **Motivo** · **Código**. Quando o motivo é uma restrição de dado ou de regra, a fonte é citada.

---

## 1. Aba Prontuário · Dimensões (lista e blocos)

Código: `prototipo/src/components/prontuario/Dimensoes.jsx`

### 1.1 Duas visualizações: Blocos (padrão) e Lista
- **Decisão:** seletor Blocos/Lista no canto do painel; Blocos é o padrão.
- **Motivo:** os blocos dão a leitura rápida das 10 notas; a lista serve para quem quer abrir e comparar dimensões em sequência. O seletor reusa o desenho do filtro segmentado do homolog.

### 1.2 A visualização escolhida é lembrada
- **Decisão:** a última escolha (Blocos/Lista) fica salva; sair do Prontuário e voltar mantém a escolha.
- **Motivo:** o analista que prefere a lista não deve ter que trocar toda vez que volta à aba.
- **Código:** `localStorage`, chave `gm.prontuario.dimensoes.visualizacao`. No app oficial, cabe ao dev decidir se fica no navegador ou na preferência do usuário (servidor).

### 1.3 Ordem sempre numérica (1 a 10), rótulo só com o número
- **Motivo:** posição fixa ajuda a memorizar onde cada dimensão está; o "D" antes do número não acrescentava informação.

### 1.4 Etiquetas
| Etiqueta | Tom | Observação |
|---|---|---|
| Causa raiz | `severe` (vermelho-escuro), **etiqueta cheia** (`variant="solid"`, fundo `red.700` #B91C1C, texto branco; o `red.800` do `severe` ficou pesado demais) | **Diverge do homolog** (lá é `warning`, clara). Decisão do designer: a causa raiz é o ponto mais grave do ciclo e precisa se destacar das críticas. Desde 18/11/2026 ela substitui o fundo vermelho do bloco (ver 1.6). Nos Blocos, fica no canto superior direito (as outras etiquetas ficam embaixo da barra); na Lista, ao lado do título (as outras ficam à direita). |
| Crítica | `danger` | Igual ao homolog. |
| Atenção | `warning` | Igual ao homolog. |
| Trava auditoria | `danger` | Igual ao homolog. PRD: o Estudo (D1) abaixo de 50% trava as outras dimensões (RF-15). |
| Nunca executada | `neutral` (cinza) | **Desde 23/11/2026.** Antes era um texto solto embaixo do nome; virou etiqueta, no mesmo lugar das outras. |
| Processando · etapa X de Y / Na fila | `info` (azul) | **Desde 23/11/2026.** Igual ao homolog, que escreve "Rodando"; aqui é "Processando", para casar com o botão "Processar". |
| Faltam premissas | `warning` (amarelo) | **Desde 23/11/2026.** Igual ao homolog. Dentro da dimensão, aviso "Falta para esta dimensão processar:" com a lista, e o botão desabilitado. |
| Saudável (OK) | `success`, com bolinha | **Desde 23/11/2026** (antes não aparecia). O homolog escreve "OK"; o designer trocou por "Saudável" porque "OK" é curto demais e some na tela, e "Saudável" usa o mesmo vocabulário da "Saúde técnica". Mostrar um sinal de "está tudo bem" evita que a falta de etiqueta pareça falta de dado. |

- **Peso do texto das etiquetas: semibold (600).** O componente de etiqueta do homolog declara `fontWeight: 600`, mas o `textStyle` (`micro`/`caption`, peso 400) anula esse valor — medido no navegador, aqui e no homolog, em 18/11/2026: as etiquetas saem com peso 400. No protótipo, o `Tag` ganhou a prop `peso`, que aplica o peso num `span` interno. O padrão é 600 em **todas** as etiquetas do protótipo (decisão do designer).

### 1.5 Nota na Lista: barra + número + "/100"
- **Decisão:** na Lista, a nota aparece com a barrinha colorida pela régua (56px, mais larga que os 40px do homolog), o número em `metric` (22px) e "/100" pequeno em cinza.
- **Motivo:** só o número parecia "um número solto", sem escala. O "/100" dá a escala e a barra dá a leitura rápida da faixa (cor). O conjunto "número /100" fica numa caixa de 72px alinhada à direita, a 10px da barra (6px ficou colado demais).

### 1.6 Nenhum bloco ou linha tem fundo colorido
- **Decisão (18/11/2026):** o fundo vermelho da causa raiz (`intent.danger.surface` + borda `status.bad.border`) foi **desligado** (`USAR_FUNDO_CAUSA_RAIZ = false` em `Dimensoes.jsx`). Antes, ele tinha sido mantido a pedido do PO.
- **Motivo:** o fundo chamava atenção demais e competia com o bloco aberto. O destaque da causa raiz passou para a etiqueta cheia (ver 1.4).

---

## 2. Dimensão aberta (acordeão da Lista)

Código: `prototipo/src/components/prontuario/DimensaoAberta.jsx` · dados em `prototipo/src/data/mock.js` (`detalhePorDimensao`, `execucoesPorDimensao`, `acoesPorDimensao`).

### 2.1 Na Lista, a dimensão abre como acordeão
- **Decisão:** clicar na linha abre o conteúdo logo abaixo dela; várias podem ficar abertas (como no homolog). Nos Blocos, ver 2.1b.
- **Motivo:** na lista, abrir no lugar mantém o contexto das outras dimensões.
- **Visual:** a área aberta usa fundo `bg.subtle` (o mesmo do `layerStyle inset`) e os cartões internos ficam em `bg.panel`, para mostrar que o conteúdo está "dentro" da dimensão.

### 2.1b Nos Blocos, a dimensão abre numa faixa abaixo da fileira
- **Decisão (18/11/2026):** clicar num bloco abre uma faixa da largura toda **logo abaixo da fileira** do bloco, com o mesmo conteúdo do acordeão da Lista. Só uma aberta por vez. Os **outros blocos ficam apagados** (opacidade 35%; passar o mouse reacende) e o aberto ganha borda azul (`accent.500`).
- **Animação:** a faixa cresce e encolhe (`grid-template-rows` 0fr ↔ 1fr), **0,45s para abrir e para fechar**, curva `cubic-bezier(0.4, 0, 0.2, 1)`. Trocar de bloco na mesma fileira só troca o conteúdo (fade); trocar de fileira fecha uma faixa enquanto abre a outra. Respeita "reduzir movimento".
- **Descartados:** **painel lateral** (bonito, mas pede muito conteúdo e fica vazio em dimensões com pouca informação — código apagado) e **página da dimensão** (código apagado em 27/11/2026; recuperável pelo git, commit `862228c`).
- **Motivo da opacidade:** só a borda azul não bastava para mostrar qual bloco está aberto.

### 2.2 Esqueleto igual para as 10 dimensões
A ordem é pensada pelo que o analista quer saber primeiro: **como está → o que foi encontrado → como rodou.**
1. **Cabeçalho** (análise anterior, decisão sugerida, ações geradas)
2. **O que foi encontrado** (as etapas da auditoria)
3. **Execução** (situação, botão Rodar/Reprocessar, etapas, execuções anteriores)

- **Motivo:** no homolog a D1 aberta mostra quase só a execução ("como rodou"), sem dizer o que está errado. O PRD define o Prontuário como diagnóstico da auditoria (Fase 3): cada dimensão gera nota e achados, que viram ações (RF-26). Só o recheio da parte 2 muda por dimensão.

### 2.3 O Prontuário não repete o que outras abas já mostram
- **Decisão:** a dimensão aberta **não lista as ações** nem mostra a **evolução completa**.
- **Motivo:** as abas **Fila de Ações** e **Evolução** existem para isso. O Prontuário mostra só o resumo e aponta para elas.

### 2.4 Cabeçalho da dimensão aberta
| Item | Decisão | Motivo |
|---|---|---|
| **Análise anterior** | Nota da execução **concluída** mais recente antes da atual (pula as que falharam), com o mês em cinza mais claro que a nota. | "Mês anterior" seria errado quando um mês falhou (ex.: D1 em out/2026 falhou → a anterior é set/2026). A data é secundária à nota. |
| **Indicador de tendência** | Só o ícone: subiu (verde), caiu (vermelho), igual (cinza). O número de pontos fica só no `title`/`aria-label`. | Leitura rápida da direção; o número exato não é necessário ali. |
| **Decisão sugerida** | Rótulos do homolog (`$T`): Manter, Bonificar, Complementar, Reconciliar, Enviar ao CS, Refazer. | RN-112 (D1): a saída da auditoria do estudo é uma decisão — manter, sugerir bonificação, complementar, reconciliar cadastro e páginas, enviar ao CS ou refazer no MPI Plus. **Pendente com o PO:** as faixas (pesos, travas e limites são parametrizados na Tela 8). Obs.: no PRD, "RN-04" aparece ao lado da régua, mas no levantamento de RNs a RN-04 é o alerta de 28 dias. |
| **Ações geradas** | Só a contagem + link "Ver na Fila de Ações". | É informação de topo (o que essa dimensão gerou de trabalho), mas a lista fica na Fila (ver 2.3). A API já agrupa as ações por dimensão (`GET /projects/:id/actions` → `data.secoes[].dimensao`). |

### 2.5 "O que foi encontrado"
- **Título:** "O que foi encontrado" (e não "O que encontramos").
- **Uma linha por etapa da auditoria**, com os títulos do homolog (`zL`).
- **Padrão de cada linha:**
  - **esquerda:** título da etapa + **total avaliado** (ex.: "40 palavras avaliadas");
  - **direita:** **"N com problema"** + **detalhe do erro** logo abaixo, alinhado à direita (ex.: "25 sem a palavra no H1 · 1 sem a palavra no H1 e no title").
- **Motivo:** o homolog mostra "26 achados" ao lado de "Palavra-chave no H1 e no title", o que dá a entender que 26 é algo bom (26 palavras presentes). Separar **total** de **problema** e dizer **qual** é o problema elimina a ambiguidade.
- **Os dois casos são etiquetas no mesmo formato:** "N com problema" (`Tag tone="danger"`, vermelha) e "Sem problemas" (`Tag tone="success"`, verde), no tamanho pequeno (`sm`) e em semibold (600), para o positivo ser lido como positivo e as linhas ficarem visualmente iguais.
- **A linha do detalhe existe sempre:** sem detalhe, mostra "—". Assim a etiqueta fica na mesma altura em todas as linhas.
- **Limitações de dado (D1):**
  - "Páginas fora do estudo": a API só manda a lista de URLs, sem o motivo de cada uma; o detalhe mostrado é "N institucionais ignoradas" (contexto, não erro).
  - "Estudo × pacote contratado": checagem de sim/não; o detalhe só aparece quando há violação (palavras acima do limite).
  - "Títulos e H1 duplicados" e "Páginas fora do estudo" não trazem total próprio; usam `output.paginas_auditadas` da dimensão.

### 2.5b "O que foi encontrado" nas 10 dimensões (18/11/2026)
- **Código:** `prototipo/src/components/prontuario/etapas.js` (uma lista de etapas por dimensão, sem visual; cada etapa lê a dimensão da análise e devolve total, problemas, detalhe e estado). Fonte de cada campo: `docs/dimensoes-dados-reais.md`.
- **É um mockup para os devs:** os campos e textos são a melhor leitura dos dados de hoje. A precisão de cada etapa (o que conta como problema, os textos) fica com os devs. Dimensões sem dado real no homolog (ex.: D9 com noites medidas) usam o que o código do homolog prevê.
- **Etiquetas por linha:** vermelha "N com problema" (ou "Com problema" quando não há contagem, ex.: itens de pontos da D7), verde "Sem problemas" e **três cinzas novas**:
  - **"Não apurado"** (termo do homolog, usado na D7; escolhido pelo designer entre "Sem dado", "Não apurado" e "Não verificado"): a checagem rodou, mas não conseguiu avaliar (ex.: D8 Backlinks adiada; D9 com 0 noites medidas; D1 aderência com briefing sem categorias). **Motivo:** no homolog esses casos aparecem como "sem problemas" ou OK, o que engana.
  - **"Não julgada"**: medida, mas sem régua (D3 profundidade, RN-122).
  - **"Informativo"**: medição que não gera problema (D3 mapa de links; achados "só exibidos" da D4 e D6; formulários e WhatsApp da D10).
- **Etapas corrigidas em relação ao homolog** (o homolog mostra "sem problemas" porque só conta certas listas): D3 "Ligadas só por menu ou rodapé" e "Profundidade"; D1 "Estudo × pacote" com violação.
- **D1, etapa 1:** o detalhe agora separa "sem a palavra no H1/title", "só no endereço da página" e "sem página" (antes, "só no endereço" era contado como "sem a palavra no H1 e no title").
- **D2:** linha nova "Conteúdo × padrão da SERP" (o centro da RN-113, que no homolog só aparece nos detalhes técnicos).

### 2.5c Estados da dimensão inteira (18/11/2026)
- **Sem nota (D8, D9, D10):** a API manda nota nula por natureza. A lista e o bloco mostram um **traço longo "—"**, como no homolog (sem barra e sem "/100"); a explicação fica no texto de ajuda ao passar o mouse. **Desde 23/11/2026** (antes era o texto "Sem nota", que parecia problema). O resumo do painel conta "N de 10 rodaram neste ciclo".
- **Não apurado (a dimensão toda):** etiqueta cinza "Não apurado" na linha/bloco quando a dimensão foi pulada (`status: skipped`, ex.: D5 sem medição) ou a D9 está "sem dado" **e nenhuma página foi medida**. A severidade (Atenção/OK) é escondida nesse caso, porque não vale.
  - **D9 com páginas medidas (23/11/2026):** se a D9 vem "sem dado" (0 noites do Sentinela), mas as páginas medidas na hora responderam bem, a linha segue a severidade da API (OK, como no homolog). Só a linha "Noites do Sentinela" fica "Não apurado". **A confirmar com o PO** (pergunta 4).
- **Bloqueada pelo estudo (RN-88):** com `study_locked`, as dimensões 2 a 10 que não rodaram mostram "Bloqueada pelo estudo (dimensão 1 crítica)" e, abertas, um aviso no lugar dos achados. **Motivo:** no homolog só aparece "Faltam premissas".
- **Decisão sugerida:** traduzidas no protótipo as decisões que o homolog mostra em inglês: `generate` "Gerar conteúdo novo", `create_linking_package` "Criar pacote de linkagem", `adjust_menu` "Ajustar o menu" (**a confirmar com o PO/dev**). Na D9, usa a frase de `output.decisao_recomendada`.
- **Dados no protótipo (23/11/2026):** empresa fictícia "Modular Containers", gerada dos dados reais do projeto 30 (`npm run ficticio`). O botão "Visão:" troca a **situação** (típico, tudo com problema, tudo certo, estudo travado, não apurado, execução), não o projeto. Ver `docs/projeto-ficticio.md`.

### 2.6 Execução
| Item | Decisão | Motivo |
|---|---|---|
| **Linha da execução** | Etiqueta de situação + "mês · data, hora · por quem · duração", em `fg.support`. | Mais contraste que `fg.muted` (pedido do designer). |
| **Botão Processar/Reprocessar** | ("Processar" no lugar de "Rodar" desde 23/11/2026, a pedido do designer.) Botão com borda (`variant="outline"`), em vez do botão fantasma pequeno do homolog. Na D1, abre um menu com "Reavaliar sem varredura" e "Rodar com nova varredura (cobrada pelo DataForSEO)". | No homolog a ação fica pouco visível. As duas formas de rodar a D1 vêm do homolog. |
| **"Etapas desta execução"** | Renomeado de "Etapas da última execução". | Continua correto quando o analista escolhe uma análise passada no cabeçalho da página. |
| **Linha do tempo das etapas** | Cópia do homolog: "Etapa N de M", barra segmentada (verde concluída / vermelha falhou / azul rodando) e uma etapa por linha com bolinha de status ligada por um traço vertical. | Deixa visível em qual etapa a execução parou ou deu erro. |
| **Execuções anteriores** | Só uma linha por execução (situação, mês, data, quem, duração, nota ou onde parou). **Sem** linha do tempo nem detalhe. | Para ver o detalhe de uma execução passada, o analista troca a análise no cabeçalho da página. |
| **Colunas fixas** | "Etapas desta execução" e "Execuções anteriores" em duas colunas de largura fixa (empilham no celular). | Abrir as etapas não pode empurrar a outra coluna. |
| **Sem custo de IA** | O custo (US$) das etapas de IA **não aparece**. | RN-73 / PRD RF-42: proibido mostrar custo por token ou preço de APIs na interface. O homolog mostra hoje ("Detalhes técnicos: como foi apurado"). |
| **Sem número de regra de negócio** | Nenhum "RN-…" aparece na tela. Ex.: "Cobertura semântica: 33% (crítica — RN-113)" vira "Cobertura semântica: 33% (crítica)". | Regra do produto, passada pelo designer (25/11/2026). Os textos da API trazem a regra junto; o protótipo limpa tudo na entrada dos dados (`prototipo/src/data/semRegras.js`, usado em `mock.js`). O app oficial precisa da mesma limpeza, ou o back deve parar de mandar a regra no texto. |

---

## 2c. Peso morto e Poda (23/11/2026)

- **Peso morto na Visão geral:** 4º bloco, **o último** (no homolog vem entre a Saúde técnica e a Maturação; ordem pedida pelo designer). Sem cor (é informativo: não altera a Saúde técnica). Embaixo, "N de M páginas fracas"; o link "Ver na Poda" fica no canto superior direito, na linha do rótulo, para o bloco não ficar mais alto que os outros (designer, 25/11/2026); o clique no bloco **abre a Poda e desce até ela**. Some quando a poda nunca rodou; mostra "em andamento" ou "não avaliado" nos outros estados (regras e textos do homolog, `RP`).
- **Poda — páginas fracas:** painel abaixo das Dimensões, **recolhível e começando fechado**, igual ao homolog. **Motivo:** menos informação na tela; quem precisa abre pelo cabeçalho ("Mostrar"/"Ocultar") ou pelo Peso morto. O botão "Processar poda" fica dentro, ao lado da última execução.
- Conteúdo igual ao homolog: última execução + etiquetas das fontes; aviso "A poda só recomenda…"; 5 números (Peso morto, Páginas fracas, Remover, Consolidar, Melhorar); aviso de backlinks não verificados e de páginas fora da avaliação; filtro por recomendação (mesmo visual do seletor Blocos/Lista); tabela (Página, Recomendação, Cliques 180 dias, Palavras, Quase-duplicata de, Backlinks, Situação); estados vazios, indisponível, falhou e em andamento.
- **Tabela com no máximo 25 linhas por página** (o homolog usa 50), com a paginação embaixo: contagem ("1–25 de 62") à esquerda e os botões à direita. A paginação é **cópia do componente do homolog** (`src/components/Paginacao.jsx`): botões `surface`, página atual `solid`, no máximo 5 números com "…" e primeira/última página; some quando há uma página só. Trocar o filtro volta para a página 1.
- **Botões:** "Processar poda", "Reprocessar" e "Tentar de novo" (no homolog: "Rodar poda", "Rodar de novo"), para casar com as dimensões. Nos textos de motivo, "Rode" virou "Processe".

---

## 2b. Responsividade (combinado com o PO em 23/11/2026)

- **Foco: telas de 1024px para cima** (notebook e desktop). **Tablet** (768 a 1023px): só ajustes leves. **Celular: fora do escopo.**
- **Breakpoints:** os padrão do Chakra UI, iguais aos do homolog (o tema do homolog não define breakpoints próprios): `sm` 480px · `md` 768px · `lg` 1024px · `xl` 1280px · `2xl` 1536px.
- Hoje o homolog só muda de comportamento em 1024px (abaixo disso, o menu lateral vira gaveta). O protótipo segue igual.
- **Animação do menu lateral (23/11/2026, diverge do homolog):** no homolog, ao expandir, os textos aparecem num espaço ainda estreito e os ícones "pulam" (na horizontal, porque trocam de centralizado para alinhado à esquerda; e na vertical, porque o título do grupo é mais alto que a linha divisória). No protótipo nada muda de lugar: os ícones ficam fixos, os textos só ficam transparentes (sem quebra de linha) e o título do grupo e a linha divisória ocupam a mesma altura. Efeitos colaterais: o recuo dos itens aumentou 4px (menu com `px` 12px, antes 8px) e, recolhido, o espaço entre os grupos ficou maior (o mesmo do título).

---

## 2d. Fila de Ações (23/11/2026, em teste)

> **Ajustes de 08/12/2026** (card de detalhe, lista e Fila de Execução): resumo para o dev em [`ajustes-2026-12-08-dev.md`](ajustes-2026-12-08-dev.md).

- **Para que serve:** o analista lê a ação e decide se faz sentido fazer (Aprovar / Descartar). Depois de aprovada, a ação de conteúdo vai para a aba Conteúdo e as outras vão para a Fila Front-end. Inventário do homolog: `docs/fila-de-acoes-inventario.md`.
- **Direção aprovada pelo designer:** (1) cada ação em 2–3 linhas — o que fazer (1ª linha da `descricao`, com os endereços reduzidos ao caminho), a gravidade e para onde vai; o texto do agente abre só sob demanda ("Ver o porquê"); (2) Aprovar e Descartar sempre à vista; (3) "Ao aprovar, vai para Conteúdo / Fila Front-end / CS com o cliente"; (4) gravidade com um nome só (Crítica · Alta · Média · Baixa, tons do homolog) e o cabeçalho da seção com **todas** as gravidades.
- **Escolhida a B · Leitura** (a A · Lista, em que a ação abria na própria linha, foi apagada em 27/11/2026). **B · Leitura** (lista à esquerda; leitura e decisão no painel ao lado; depois de decidir, pula para a próxima).
- **Mantido do homolog:** filtros do topo com contagem; seções por dimensão (só a 1ª aberta); agrupamento por página com "Executar junto"; descartar exige motivo (mínimo 10 caracteres); poda "remover" vira "Aprovar e enviar ao CS".
- **Diferente do homolog:** sem o número de prioridade ("P10"), porque tem buracos e confunde; "Referente a setembro/2026" virou a etiqueta "Referente à análise anterior: setembro/2026" (texto do designer, 25/11/2026; o clique não troca o projeto de mês); "Causa raiz" com a etiqueta cheia vermelha do Prontuário; depois de decidir, a ação fica à vista com "Desfazer" até trocar de filtro.
- **Destino da ação:** "Conteúdo" quando `gera_no_mpi_plus` é verdadeiro (o mesmo campo que o homolog usa para levar à aba Conteúdo); "CS com o cliente" quando `exige_confirmacao_cs`; o resto, "Fila Front-end". **A confirmar com o PO** (pergunta 5).
- **Escolhida: B · Leitura** (designer, 23/11/2026), com estes ajustes:
  - **Lista:** cada item mostra o título curto (sem repetir a página, "no template" ou "em N páginas") e, embaixo, **onde** a ação acontece: a página (`/container-habitavel`), "Template · 37 páginas", "N páginas" ou "Site inteiro". O "vai para" saiu da lista, porque o analista já sabe o destino de cada dimensão e o painel mostra isso.
  - **Painel:** (08/12/2026: cabeçalho compacto e em destaque, página no canto superior direito como link, sem "Abrir no site"; ver `docs/ajustes-2026-12-08-dev.md`.) Até então: um bloco "onde", com "Abrir no site" quando é uma página só, ou a lista das páginas citadas (5 primeiras, "Ver todas", "e mais N que a auditoria não listou"). O "Ao aprovar, vai para…" fica no painel, no rodapé, na mesma linha dos botões Aprovar e Descartar (27/11/2026: antes ficava no topo, longe do botão).
  - **Rolagem:** a página rola a lista inteira. O card de detalhe tem a altura do próprio texto e fica preso a 16px do topo (sticky); com texto curto, sobra espaço vazio embaixo dele, e isso é aceito. A altura máxima do card é `100dvh − 56px − 32px`; passando disso, o "porquê" rola por dentro. **Desde 08/12/2026, a decisão não fica mais fixa no rodapé: vem no fim do texto e rola junto** (ver `docs/ajustes-2026-12-08-dev.md`). Também testamos limitar a rolagem ao fim do card (a lista acompanhando a altura dele), mas o designer preferiu este comportamento (23/11/2026).
  - **Cabeçalho da dimensão na lista:** escolhida a versão **2 · Sobretítulo** (designer, 25/11/2026): "DIMENSÃO 2" pequeno, em caixa alta e semibold, em cima do nome; embaixo, o total de ações **em semibold** (para ter mais peso) e as gravidades em pontos coloridos. As versões 1 · Quadrado e 3 · Barra ficaram de fora.
  - **Ordenar (novo; o homolog não tem):** botão "Ordenar:" na linha dos filtros, à direita, com um menu no visual dos menus do cabeçalho. Opções: **"Mais críticas primeiro"** (padrão: mais Críticas → mais Altas → mais Médias → mais Baixas, empate pelo número da dimensão, contando só as ações do filtro ativo) e **"Dimensão (1 a 10)"**, igual ao Prontuário. Motivo: a ordem da API (2, 6, 3, 5, 7, 4, 8, 1, 10) não tem critério claro (designer, 25/11/2026).
  - **Fundo do cabeçalho da dimensão (B):** sempre `bg.subtle` (aberta ou fechada), com hover em `bg.muted`. Separa com clareza as dimensões, que abrem e fecham, dos itens de ação, que ficam no branco do painel (designer, 25/11/2026). Antes: fechada em branco, aberta em `bg.subtle`. A linha entre as dimensões passou de `border.subtle` para `border`, a mesma cor da borda do painel, para continuar visível sobre o cinza.
  - **"Por que esta ação existe" nas ações de conteúdo:** o texto corrido virou um bloco por termo, separados por divisória ("N termos nesta página" quando há mais de um). Em cada termo: nome (semibold) + etiqueta da decisão ("Criar página", "Complementar", "Ajustar", os rótulos do homolog) + gravidade; a frase do back; um quadro com "Na SERP" e "Cobertura semântica" (em vermelho quando crítica); "O que a SERP cobre e esta página não", uma lacuna por linha com a gravidade e a sugestão; e "Leitura do agente". Dados de `payload.termos`; as frases vêm do texto do back, sem reescrever. Isso cobre também a caixa "N textos nesta página" do homolog (decisão e gravidade por termo), sem repetir o texto (designer, 25/11/2026). Com essa hierarquia, os títulos "Por que esta ação existe" e, nos pacotes, "Por que este ponto existe" saíram do painel (designer, 25/11/2026).
  - **"Executar junto" (B):** quando o back manda 2 ou mais ações da mesma página num pacote obrigatório (`mandatory_package`), elas ficam **próximas** na lista, sob um cabeçalho com a página e a etiqueta "Executar junto · N ações", com uma linha vertical ligando as ações. **Cada ação continua com a própria seleção e o próprio Aprovar/Descartar**, igual ao homolog (conferido pelo designer em 25/11/2026: são tarefas diferentes, que vão para lugares diferentes). No painel, um aviso azul "Executar junto com esta ação da mesma página:" mostra a outra ação, que dá para clicar. (Testamos juntar as duas num item só, aprovado inteiro, e o designer desistiu: o "juntar" que ele queria era o dos textos de uma ação, já resolvido no porquê organizado por termo.) **Diferente do homolog:** lá a etiqueta aparece mesmo com 1 ação no pacote (20 dos 23 casos no projeto 30); aqui, só quando há o que juntar (designer, 25/11/2026). No projeto 30 são 3 páginas, todas com Revisão de conteúdo + Ajustar title/meta.
  - **Grupos por página (B):** a API já junta as ações da mesma página e ordena a página pela ação mais urgente (por isso uma Baixa aparece logo abaixo de uma Média da mesma página). Agora toda página com 2+ ações vira **um grupo** visível na lista, juntando ações soltas e ligadas: cabeçalho com o **ícone de página**, o caminho e "N ações nesta página"; itens recuados, com uma linha à esquerda montada ação por ação. Ações **soltas**: linha cinza. Ações **ligadas** ("Executar junto", pacote obrigatório): um vão de 6px um pouco acima da bolinha da 1ª ligada; a linha fica **azul da bolinha da 1ª à bolinha da última**, com um **elo de corrente** entre elas; outro vão de 6px; e a linha volta cinza. O "Executar junto" não tem etiqueta no cabeçalho: aparece numa **dica (tooltip)** ao passar o mouse na linha azul ou no elo (designer, 25/11/2026). Testamos antes: etiqueta, moldura azul, corrente na linha inteira, elo em cada ação e colchete. Exemplo **fictício** do caso completo (Crítica solta + 2 Médias ligadas + Baixa solta): página /container-portaria, na Dimensão 2 (`prototipo/src/data/acoes-exemplo.js`; no projeto 30 não existe esse caso). A dica usa o Tooltip padrão do Chakra; **falta conferir** se o homolog tem um tooltip com estilo próprio.
  - **Número de textos na lista (B):** ações de conteúdo mostram "N textos" na linha do onde ("/container-stand-vendas · 3 textos"), 1 texto por termo (`payload.termos`), o mesmo número do "página · N textos" do homolog (designer, 25/11/2026). Dentro de um grupo "Executar junto", a página já está no cabeçalho do grupo, então o "N textos" vai ao lado do título da tarefa, numa linha só ("Revisão de conteúdo · 1 texto").
  - **Cabeçalho fixo na lista (B):** ao rolar, o cabeçalho da dimensão aberta para a 16px do topo, a mesma altura do card de detalhe, e fica ali até a lista daquela dimensão acabar; depois sobe e some. Preso, ele vira o "topo do card": borda e cantos de cima redondos (raio `l3`, igual ao painel), com uma faixa da cor da página acima, para os itens que já passaram não aparecerem. Motivo: em dimensões com muitas ações, o analista perdia a referência de qual dimensão estava lendo (designer, 25/11/2026).
  - **Abrir e fechar a seção:** com a mesma animação suave das dimensões do Prontuário (altura + opacidade, 0,45s), nas variações A e B (designer, 25/11/2026).

---

## 3. Divergências com o homolog e perguntas em aberto

**Para o dev:**
1. **Horário da execução:** o homolog mostra 16:57 no cabeçalho da execução (`started_at`) e 16:45 no histórico (`created_at`) para a mesma execução. O protótipo usa `started_at ?? created_at` nos dois lugares. Qual é o certo?
2. **Nota "—" na D1:** no estado "Primeira análise", o homolog mostra a nota da D1 como "—", embora a execução diga "Aderência 55%".
3. **"As 7 etapas da Dimensão 1":** a nota da etapa de auditoria fala em 7 etapas; o front (`zL`) e os dados (`detail.details`) têm 6.
4. **Dimensões ausentes:** no estado "Primeira análise", as dimensões 4, 7, 9 e 10 não aparecem na lista do homolog.

**Para o PO:**
1. **Catálogo de Regras de Negócio:** o PO mandou o levantamento das RN-01 a 122 (18/11/2026); ainda falta o texto das RN-EST e RN-SGA (catálogo de 146).
2. **RN-88:** confirmado pelo levantamento de RNs do PO (18/11/2026): RN-88 é a trava da auditoria pelo Estudo. O homolog usa "RN-88" no "Portão de URLs (limite de 2000)" — rótulo errado no homolog (pergunta para o dev: qual RN rege o limite de URLs?).
3. **Régua de decisão (RN-04):** faixas de aderência para cada decisão; origem de "Bonificar" e "Enviar ao CS".
4. **D9 sem noites medidas, mas com páginas boas:** no projeto 30 (nov/2026), o Sentinela não mediu nenhuma noite (0 de 7), mas as 10 páginas medidas na hora responderam em 140 ms em média, sem nenhuma lenta. O homolog mostra a D9 como **OK**; o resumo dela diz "Sem dado de servidor" e a decisão é "Aguardar mais noites de medição". A D9 deve aparecer como OK (as páginas estão boas) ou como "não apurado" (a recorrência, que é o centro da regra, não foi medida)? O protótipo mostra OK.
5. **Destino das ações aprovadas:** o protótipo manda para a aba Conteúdo só as ações que geram texto no MPI Plus (`gera_no_mpi_plus`). Assim, title/meta e poda "melhorar", que são da dimensão Conteúdo mas não geram texto, vão para a Fila Front-end. Está certo? E as ações de infraestrutura (1 no projeto 30) também vão para a Fila Front-end? A Fila Front-end substitui o envio ao Salesforce (RN-75/RN-78)?
6. **"Executar junto": dá para aprovar um ponto e o outro não?** No homolog, ações da mesma página vêm num pacote obrigatório (`mandatory_package`) com a etiqueta "Executar junto", mas cada ação tem o próprio Aprovar/Descartar. Exemplo do projeto 30: /container-almoxarifado tem "Revisão de conteúdo" (vai para Conteúdo) e "Ajustar title/meta description" (vai para a Fila Front-end). O analista pode aprovar a revisão e descartar o title/meta? Ou o pacote é aprovado ou descartado inteiro? O protótipo segue o homolog (uma decisão por ação). **Menos urgente desde 25/11/2026**, porque o protótipo voltou a ser igual ao homolog; perguntar só para confirmar o que "Executar junto" significa para o analista.
