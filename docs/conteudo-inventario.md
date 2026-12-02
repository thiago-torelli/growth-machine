# Inventário da aba Conteúdo (homolog)

_Levantado em 30/11/2026 a partir de três fontes:_

- _o código publicado no homolog nesse dia (bundle `index-C5ifnEph.js` e a tela `FrontendScreen-xlfU5ekS.js`, da Fila de Execução);_
- _os dados reais de `GET /projects/30/analysis` (projeto 30, Brasmódulos, ciclo nov/2026), copiados em 23/11 para `mock-api/coleta-2026-11-23/analysis.json`;_
- _as decisões do Thiago nesta data._

_A aba ainda **não foi vista na tela** do homolog com dados. Os nomes entre crases, como `dI`, são os nomes minificados no bundle e servem para achar o trecho de novo. Os textos entre aspas estão exatamente como aparecem no código._

## ▶ Para que serve a tela (entendimento do Thiago, 30/11/2026)

O analista transforma uma ação de conteúdo aprovada em texto pronto para o site.

```
Fila de Ações          Aba Conteúdo                                  MPI Plus            Fila de Execução
─────────────          ─────────────────────────────────────────    ────────────        ────────────────
Aprovar a ação  ──▶  1. Checagem de página nova (só algumas)  ──▶  CS leva ao     ──▶  dev copia o texto
                     2. Gerar o texto (o MPI Plus escreve)         cliente para        e publica
                     3. Revisar: editar, regerar, aprovar          aprovação
                     4. Aprovar o texto inteiro
```

**Decisões do Thiago (30/11/2026)**
1. **A aba Conteúdo mostra só as ações já aprovadas na Fila de Ações.** No homolog, ela mostra todas as ações que geram texto, até as pendentes (ver Problema 1).
2. ~~**O passo pelo MPI Plus fica**, por enquanto: o texto aprovado vai para o MPI Plus, onde o CS conduz a aprovação do cliente.~~ **Mudou em 02/12/2026:** o envio ao MPI Plus **sai da tela**. Aprovar o texto = enviar para a **Fila de Execução**, onde o dev publica. Saíram do protótipo: "Enviando ao MPI Plus…", "Enviado ao MPI Plus", "Falha no envio ao MPI Plus", o botão "Reenviar" e o aviso "A aprovação do cliente é feita no MPI Plus, conduzida pelo CS".
3. **Depois de pronto, o texto vai para a Fila de Execução**, para o dev publicar. O homolog já faz isso.
4. **Não existe "cancelar o texto".** Os caminhos são editar, regerar um bloco ou "Solicitar ajuste" (refazer o texto inteiro).
5. **(02/12/2026) A revisão é por bloco**, como no homolog: Aprovar · Editar · Regerar em cada bloco. **Novo, fora do homolog:** "Desfazer aprovação" num bloco aprovado por engano (evento "Aprovação do bloco desfeita" no histórico).
6. **(02/12/2026) A tela da aba Conteúdo está fechada** com a informação que temos do projeto. O protótipo tem exemplos fictícios em todos os filtros, para teste (`prototipo/src/data/conteudo.js`, bloco "EXEMPLOS EXTRAS").

## Mapa da tela (de cima para baixo)

```
Aba "Conteúdo" (contador "51" no menu de abas)
└─ Painel "Conteúdo delegado ao MPI Plus (51)"
   │   ajuda: "O Growth Machine diagnostica e aprova; a geração acontece no MPI Plus."
   └─ Para cada ação que gera texto (sem paginação, sem filtro, sem agrupamento):
       ├─ Linha da ação (uI): prioridade · descrição · etiquetas (severidade, estado) — sem botões
       ├─ [se portao.exige] Bloco "Checagem de página nova" (lP)    → etapa 1
       ├─ Bloco "Geração do conteúdo" (DP)                          → etapa 2
       └─ [se já gerou] Bloco "Conteúdo gerado" (JN)                → etapas 3 e 4
           ├─ coluna "Padrão esperado": página, termos, diferencial
           ├─ coluna "Conteúdo": Title · Meta description · blocos de texto · Imagens
           │   └─ cada bloco: Aprovar · Editar · Regerar
           ├─ "Aprovar e liberar ao cliente" · "Solicitar ajuste"
           └─ Histórico (eventos e versões, recolhível)
Vazio: "Nenhuma ação de conteúdo nesta análise. Conteúdo é gerado no MPI Plus após aprovação."
```

Os blocos 1, 2 e 3 são caixas cinza (`bg.subtle`) empilhadas embaixo da linha da ação. A linha usa o mesmo componente da Fila de Ações, mas **sem os botões de decisão** e sem o olho "Ver detalhe".

## Como fica com os dados do projeto 30 (ciclo nov/2026)

**51 ações geram texto** (`generates_in_mpi_plus`), todas da Dimensão 2. É o "51" do contador da aba, cuja origem estava em aberto no `HANDOFF.md`.

| Estado da ação | Ações | Checagem de página nova | Geração | Como fica na aba |
|---|---|---|---|---|
| Pendente | 22 | não exige | "Complementar", bloqueado: "Aprove a ação na Fila antes de gerar." | botão desabilitado |
| Pendente | 2 | não exige | bloqueado: "Este tipo de ação ainda não gera conteúdo." | botão desabilitado |
| Confirmar se resolveu (`pending_validation`) | 18 | exige, "Aguardando aprovação" | "Gerar", bloqueado: "Aprove a ação na Fila antes de gerar." | ver Problema 6 |
| Aprovada | 5 | não exige | **"Complementar", liberado** | pronta para gerar |
| Aprovada | 2 | não exige | **"Falha na geração"** → "Tentar de novo" | falhou no MPI Plus |
| Resolvida | 2 | não exige | bloqueado | botão desabilitado |

- **Pela decisão 1, só 7 dessas ações apareceriam na aba:** as 5 aprovadas prontas para gerar e as 2 com falha.
- **Nenhuma ação tem texto gerado com sucesso.** No projeto 30, as etapas 3 e 4 só são conhecidas pelo código. O projeto 829 tem texto gerado (ver a seção "Texto gerado de verdade").
- Exemplo de ação aprovada pronta para gerar: "Revisão de conteúdo da página https://www.brasmodulos.com.br/container-adaptado-escritorio — 1 texto. ▸ Container adaptado para escritório".
- As 2 "fora do escopo" são "Incluir autor e fontes citadas nas páginas informativas" e "Migrar o conteúdo de apresentacao-comercial.pdf para uma página HTML…".
- Numa das ações com falha, o campo de informações técnicas tem um texto de teste: "Inclua que o barbosa é especialista em SEO".

## Etapa 1 — Checagem de página nova (`lP`, "Gate 1")

**Quando aparece:** só se `portao.exige` for verdadeiro. No projeto 30, isso vale para as 18 ações de "página nova" (`modo: gerar`). Nas ações de página existente (`complementar`), o bloco não aparece.

**Para que serve:** antes de criar uma página nova, confere se o site já tem uma página para aquela busca e pede o **diferencial** da empresa, para o texto não sair genérico.

Cabeçalho: "Checagem de página nova" + etiqueta de estado + "Ver detalhes da checagem" / "Ocultar detalhes da checagem".

| Estado (`portao.estado`) | Etiqueta | Tom | O que mostra |
|---|---|---|---|
| `inactive` | "Aguardando aprovação" | neutral | "A checagem roda quando a ação é aprovada na Fila." |
| `checking` | "Checando" | info | "Checando se o site já tem uma página para esta busca…"; depois de um tempo, "A checagem está demorando mais que o esperado." + "Rechecar" |
| `blocked` | "Página já existe" | danger | "O site já tem uma página para esta busca: melhore a existente em vez de criar outra." + link da página + "Semelhança de N%, pela palavra contratada '…'" + link "Ver a ação 'Melhorar a página existente'" |
| `awaiting_analyst` | "Aguardando liberação" | warning | Três partes: **Página existente**, **Diferencial** (formulário) e **Volume** |
| `released` | "Liberada para gerar" | success | "Liberada para gerar no MPI Plus (Gate 1)" + tipo, diferencial, justificativa, "Liberada por … em …" |

**Formulário de liberação** (estado `awaiting_analyst`):
1. **Página existente:** "Nenhuma página do site responde a esta busca.", "Esta busca ainda não foi checada." ou "Não foi possível checar: …", com o motivo: sem termo, sem rastreio, serviço de comparação fora do ar ou checagem falhou.
2. **Tipo do diferencial** (lista): "Dado local", "Prova social" ou "Resposta a uma pergunta real".
3. **Diferencial** (texto, até 2.000 caracteres, com o contador "N de 2000 caracteres").
4. **Justificativa:** obrigatória (mínimo de 10 caracteres) quando há um destes motivos, listados embaixo de "A justificativa é obrigatória porque:": "Sem diferencial", "Briefing não verificado" ou "A checagem de página existente não rodou". Nos outros casos, é opcional.
5. **Volume:** "Volume sob controle: N de M páginas novas liberadas no mês." ou o aviso "Este site já teve N páginas novas liberadas neste mês; o limite é M."
6. Botão **"Liberar para gerar"** + legenda "Liberar deixa a ação pronta para o "Gerar", que acontece no MPI Plus."
- Aviso sobre o briefing: "Não foi possível ler o briefing no MPI Plus: o diferencial não pode ser comprovado." ou "Cliente sem briefing com dados da empresa: o diferencial não pode ser comprovado."
- API: `GET /actions/:id/portao`, `POST /portao/rechecar`, `POST /portao/liberar {diferencial_tipo, diferencial, justificativa}`.

## Etapa 2 — Geração do conteúdo (`DP`)

Cabeçalho: "Geração do conteúdo" + etiqueta de estado + botão à direita.

**Botão** (o rótulo depende de `geracao.modo` e do estado):

| Situação | Botão |
|---|---|
| Ainda sem texto, ou depois de um ajuste solicitado | "Gerar" (página nova), "Complementar" (página existente) ou "Refazer" |
| Falha na geração | "Tentar de novo" |
| Aprovado, mas o envio ao MPI Plus falhou | "Reenviar" |
| Em revisão ou aprovado | sem botão |

- Junto do botão "Gerar", "Complementar" ou "Refazer": campo **"Informações técnicas do produto ou serviço"** (até 5.000 caracteres), com o exemplo "Ex.: bombas submersas de 1 a 5 cv, em aço inox, com garantia de 2 anos." e a legenda "Obrigatório quando a ação não tem o diferencial da checagem de página nova. Vai no pedido do texto junto com a palavra e a descrição da empresa do briefing."
- **Botão desabilitado:** o motivo aparece embaixo (`geracao.motivo`):
  - "Aprove a ação na Fila antes de gerar.";
  - "A checagem de página nova ainda não liberou esta ação.";
  - "Este tipo de ação ainda não gera conteúdo.";
  - "Já há uma geração em andamento.";
  - "O conteúdo está em revisão (Gate 2).";
  - "O conteúdo já foi aprovado.".
- **Modal "Faltam dados para gerar o texto"** ("Preencha o que está abaixo e clique de novo." · botão "Entendi"). Lista o que falta:
  - "Palavra-chave da ação";
  - "Descrição da empresa" ("Preencha … no briefing do cliente, no MPI Plus");
  - "Informações técnicas do produto ou serviço".
- Etiquetas de estado (`asset_status`, e `sync_status` depois de aprovado):

| Estado | Etiqueta | Tom |
|---|---|---|
| (sem texto) | "Sem conteúdo gerado" | neutral |
| `generating` | "Gerando" | info |
| `generation_failed` | "Falha na geração" | danger |
| `in_review` | "Em revisão" | warning |
| `changes_requested` | "Ajuste solicitado" | attention |
| `approved` | "Aprovado no GM" | success |
| `approved` + `pending` | "Enviando ao MPI Plus…" | info |
| `approved` + `sent` | "Enviado ao MPI Plus" | success |
| `approved` + `failed` | "Falha no envio ao MPI Plus" | danger |

- A tela consulta de novo a cada 3 s enquanto está gerando ou enviando.
- API: `GET /actions/:id/geracao`, `POST /geracao {product_context}`, `POST /geracao/reenviar`.

## Etapas 3 e 4 — Conteúdo gerado: revisar e aprovar (`JN`, "Gate 2")

**Cabeçalho:** "Conteúdo gerado" · "Rodada N · versão N · gerada" (ou "editada pelo analista" ou "bloco regerado") · "Ver conteúdo gerado" / "Ocultar conteúdo gerado". O texto só carrega quando o bloco é aberto.

**Duas colunas** (uma só em telas menores que `lg`):
- **Padrão esperado:** endereço da página + termos (o mesmo painel da Fila) + "Diferencial do portão (tipo)". Sem dado: "Sem padrão registrado."
- **Conteúdo:**
  - "Title" e "Meta description" ("não informado" quando vazios);
  - os **blocos de texto**, cada um com o nível dele (`h1`, `h2`, `h3`, `p`, `li`; o item de lista leva "• ");
  - "Imagens": "arquivo — alt" ou "arquivo — sem alt-text".
- Enquanto gera: "Gerando no MPI Plus…". Se falhou: "A geração falhou no MPI Plus e não devolveu conteúdo."

**Em cada bloco** (só com `pode_decidir`), botões fantasma pequenos:

| Botão | O que abre | Limite | Botão de envio |
|---|---|---|---|
| "Aprovar" (some depois de aprovado; o bloco ganha a etiqueta "Aprovado") | nada, um clique | | |
| "Editar" (edição à mão) | campo "Texto do bloco", já preenchido | 20.000 | "Salvar" · "Cancelar" |
| "Regerar" (só com `pode_regerar_bloco`) | "O que deve mudar neste bloco? (obrigatório)" | 1.000 | "Pedir regeração" · "Cancelar" |

- Durante a regeração, o bloco mostra "Regerando…" e todos os botões ficam travados.

**No texto inteiro:**
1. **"Aprovar e liberar ao cliente"** (`pode_aprovar`) abre um modal com o mesmo título:
   - "Estes N blocos serão aprovados junto:" + a lista dos blocos ainda não aprovados (ou "Todos os blocos já foram aprovados.");
   - aviso azul "A aprovação do cliente é feita no MPI Plus, conduzida pelo CS";
   - "Cancelar" · **"Aprovar e liberar"**.
   - Depois: "Aprovado no GM por … em … · Enviado ao MPI Plus." (verde) ou "· Falha no envio" (vermelho).
2. **"Solicitar ajuste"** (`pode_solicitar_ajuste`) abre um modal:
   - "Volta para nova geração (Gate 1). Nada é enviado ao cliente.";
   - "Motivo (obrigatório)", até 2.000 caracteres;
   - "Cancelar" · "Solicitar ajuste".
   - Depois: "Ajuste solicitado por … em …: motivo. Aguarda nova geração (Gate 1)." Com isso, o botão de gerar volta na etapa 2.
3. **Histórico** (recolhível), com eventos e versões:
   - eventos: "Versão criada", "Bloco aprovado", "Bloco editado", "Regeração de bloco pedida", "Regeração de bloco falhou", "Aprovado no GM" e "Ajuste solicitado", cada um com quem e quando;
   - versões: "Versão N · origem · quem · quando".
- Ciclo anterior: "Só leitura: este ciclo é anterior ao vigente."
- Toda decisão manda o número da versão (`versao`). Se o texto mudou nesse meio-tempo, o servidor recusa e a tela recarrega.
- API: `GET /actions/:id/asset`, `POST /asset/blocos/:bloco/aprovar`, `PATCH /asset/blocos/:bloco {texto}`, `POST /asset/blocos/:bloco/regerar {instrucao}`, `POST /asset/aprovar`, `POST /asset/solicitar-ajuste {motivo}`.

## Depois da aba — Fila de Execução (outra tela, menu "Fila de Execução")

- Lista as ações aprovadas para o dev (`GET /execution-queue`). Botões "Ver ação", "Concluir ação" e "Fechar ação".
- **Ação de conteúdo com texto aprovado:** mostra o texto com botões **"Copiar"** por campo. Aviso: "A aprovação do cliente é feita no MPI Plus. Confirme com o CS antes de publicar."
- **Ação de conteúdo com texto ainda não aprovado:** "O conteúdo desta ação ainda não foi aprovado pelo analista. Não publique até ele aparecer aqui." Ou seja, a ação já aparece na Fila de Execução antes de o texto ficar pronto.
- **Ação sem texto:** "Esta ação não tem conteúdo para copiar. Siga a instrução da ação."
- API do texto aprovado: `GET /actions/:id/conteudo-aprovado`.

## Permissões

- `revisao_conteudo.view`: vê a aba.
- `revisao_conteudo.approve`: vê os botões de gerar, de bloco e de aprovar. Sem ela, os botões simplesmente não aparecem.
- `fila_acoes.view`: abre os detalhes da checagem de página nova.
- Além disso, a API devolve permissões por ação: `pode_gerar`, `pode_decidir`, `pode_regerar_bloco`, `pode_aprovar`, `pode_solicitar_ajuste`, `pode_rechecar` e `pode_liberar`.

## Problemas e divergências

**Fatos (vistos no código e nos dados)**
1. **A aba mostra ações não aprovadas.** 44 das 51 não podem ser geradas: aparecem com o botão desabilitado e "Aprove a ação na Fila antes de gerar.". Pela decisão 1, saem da aba.
2. **O contador "51" conta tudo**, inclusive o que não pode ser trabalhado. Pela decisão 1, seriam 7.
3. **"Gate 1" quer dizer duas coisas:** a checagem de página nova ("Liberada para gerar no MPI Plus (Gate 1)") e a nova geração depois de um ajuste ("Volta para nova geração (Gate 1)"). "Gate 2" aparece só uma vez ("em revisão (Gate 2)"). É jargão interno na tela do analista.
4. **"Aprovar e liberar ao cliente"** dá a entender que o texto vai direto ao cliente, mas ele vai para o MPI Plus e passa pelo CS. Além disso, "Gerar … que acontece no MPI Plus", na legenda do portão, contradiz o botão "Gerar", que fica no Growth Machine.
5. **Sem paginação, filtro ou agrupamento:** as ações vêm numa lista única, cada uma com até 3 caixas embaixo. A Fila agrupa por dimensão e por página; esta aba não.
6. **18 ações "Confirmar se resolveu" com a checagem em "Aguardando aprovação"** e a geração bloqueada por "Aprove a ação na Fila antes de gerar." Elas já passaram da aprovação (estão em Resolvidas, a confirmar). O texto é contraditório. **(dedução: são ações de um ciclo anterior que a reauditoria não achou mais)**
7. **A Fila de Execução mostra a ação de conteúdo antes de o texto estar pronto**, só com o aviso "Não publique". Isso não bate com a decisão 3.
8. **Nomes diferentes para o MPI Plus:** "MPI Plus" nesta aba e "MPI+" em outras telas ("Enviado ao MPI+").
9. **Texto de teste nos dados do homolog:** "Inclua que o barbosa é especialista em SEO".

**Interpretação (a validar)**
- A aba mistura **três trabalhos diferentes**: liberar a página nova (etapa 1), pedir o texto (etapa 2) e revisar o texto (etapas 3 e 4). Hoje eles aparecem como caixas soltas embaixo de cada ação, sem uma indicação de "em que passo esta ação está".
- O analista não tem uma visão de "o que preciso fazer agora". Seria útil separar, por exemplo, "para liberar", "para gerar", "gerando", "para revisar" e "enviadas".

## Onde a aba precisa conversar com o que já foi decidido

- **Fila de Ações** (`fila-de-acoes-inventario.md`): a linha da ação é o mesmo componente. Etiquetas em semibold, severidades e "Causa raiz" seguem as decisões da Fila.
- **Destino das ações aprovadas** (PO-12 em `perguntas-em-aberto.md`): o protótipo já manda para Conteúdo só o que tem `gera_no_mpi_plus`. Title/meta e poda "melhorar" vão para a Fila de Execução.
- **"Executar junto"** (PO-16): quando a revisão de conteúdo e o title/meta da mesma página forem aprovados, a próxima ação a abrir é a ligada.
- **Ciclo anterior:** só leitura, como na Fila.
- **Sem custo de IA** (RN-73).

## Perguntas abertas

**Para o PO**
1. **Quando a ação de conteúdo entra na Fila de Execução?** Hoje ela entra assim que a ação é aprovada, com "Não publique". A decisão do Thiago é entrar só com o texto pronto. Isso muda o back?
2. **Como o dev sabe que o cliente aprovou no MPI Plus?** Hoje o aviso só diz "Confirme com o CS antes de publicar". O Growth Machine recebe essa resposta de volta?
3. **Limite de páginas novas por mês** (checagem de página nova, Volume): de onde vem o número e quem o ajusta?
4. **Quando o modo é "Refazer"**, e não "Gerar" ou "Complementar"?

**Para o dev**
1. A aba pode receber só as ações aprovadas (filtro no back), ou o filtro fica no front?
2. O que define `pode_regerar_bloco`? Há bloco que não pode ser regerado?
3. As 18 ações `pending_validation` com o portão `inactive` e "Aprove a ação na Fila antes de gerar.": é dado antigo ou comportamento esperado?
4. O campo "Informações técnicas" (`product_context`) fica salvo por ação e volta preenchido na próxima geração? (Os dados mostram que sim, mas falta confirmar.)

## Texto gerado de verdade: projeto 829 (www.masterfilter.com.br)

_Busca feita em 30/11/2026 na API do homolog (só leitura): dos 1.900 projetos, o 829 é o primeiro com texto gerado. São 8 ações: 4 "Gerando", 3 "Em revisão" e 1 "Aprovado no GM". O conteúdo não foi copiado para o projeto, porque é de outro cliente real._

- **O texto é longo:** 29 e 30 blocos nas duas ações lidas (816 e 817).
- **Começa em H2, e não em H1.** Os subtítulos são H3, às vezes em CAIXA ALTA ("A IMPORTÂNCIA DA MANUTENÇÃO FILTRO CENTRAL DE AGUA"). Há parágrafos e listas (`li`).
- **Title e meta description vêm vazios** (`null`), então a tela mostra "não informado" nos dois. **Imagens:** nenhuma.
- **O "Padrão esperado" vem completo:** página, termos com cobertura semântica, posição, gravidade e lacunas com evidência da SERP. É o mesmo formato das ações da Fila.
- **Ação 816 ("Em revisão"):** versão 2, de origem "bloco regerado". Pode decidir, aprovar, solicitar ajuste e regerar bloco. Informações técnicas: "Inclua filtro com prazo de 24 meses". Geração bloqueada por "em_revisao".
- **Ação 817 ("Aprovado no GM"):** versão 1, criada por "Helena Costa". Todos os blocos aparecem como aprovados e nenhuma decisão é mais permitida.
- **O que isso muda no desenho:** a revisão precisa de espaço para cerca de 30 blocos, com rolagem e um jeito de saber quantos já foram aprovados. O texto da ação 817 tem sinais de texto antigo da página ("FILTRO CENTRAL DE INOX PARA A PURIFICAÇÃO DE ÁGUA"), o que sugere que "complementar" reescreve a página inteira **(dedução)**.

## Para conferir na tela do homolog

1. O jeito como as 3 caixas aparecem embaixo de cada ação, com dados reais (projeto 30 ou 829).
2. As 2 ações com "Falha na geração" do projeto 30: o que aparece com o conteúdo aberto.
