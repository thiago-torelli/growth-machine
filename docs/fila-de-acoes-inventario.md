# Inventário da aba Fila de Ações (homolog)

_Levantado em 23/11/2026 a partir de quatro fontes: o código publicado no homolog (bundle `index.js` salvo nesse dia), o texto e a árvore de acessibilidade da aba no projeto 30 (ciclo nov/2026), os dados reais de `GET /projects/:id/actions` (em `prototipo/src/data/ficticio/actions.json`, com o cliente trocado para o fictício "Modular Containers") e as regras do PRD V1 e do levantamento de RNs. Os nomes entre crases, como `aI`, são os nomes minificados no bundle e servem para achar o trecho de novo. Os textos entre aspas estão exatamente como aparecem no homolog, com o nome do cliente trocado._


## ▶ Para que serve a tela (entendimento do Thiago, 23/11/2026)

- O analista **lê o que precisa ser feito** e **decide se faz sentido fazer**: aprova ou descarta a ação ("task"). Ele não executa nada aqui.
- **Depois de aprovar:**
  - ação **de conteúdo** (dimensão Conteúdo) → vai para a aba **Conteúdo**, onde o texto é gerado;
  - **qualquer outra** ação → vai **automaticamente** para a **Fila Front-end** (no homolog, menu "Fila de Execução"), como lista do que fazer.
- **A confirmar com o PO:**
  1. as ações com responsável "infraestrutura" (1 no projeto 30) também vão para a Fila Front-end?
  2. o envio ao Salesforce (RN-75/RN-78, adiado em GM-120) foi substituído pela Fila Front-end?
  3. o nome do menu é "Fila Front-end" (Figma) ou "Fila de Execução" (homolog)?

## Mapa da tela (de cima para baixo)

```
Aba "Fila de Ações" (no menu de abas do projeto, com a contagem de pendentes: "78")
└─ Painel "Fila de ações" (YF)
    ├─ Filtros por decisão (eI): 78 Pendentes · 0 Aguardando CS · 7 Aprovadas · 30 Resolvidas · 0 Descartadas
    │   └─ [condicional] "Levadas" (só aparece com contagem > 0 ou quando está ativo)
    ├─ [condicional, só em Resolvidas] aviso "N ações não apareceram na última auditoria…"
    ├─ [vazio] estado vazio do filtro (tI)
    └─ Seções por dimensão (XF), recolhíveis; só a 1ª começa aberta
        ├─ cabeçalho: "2 · Conteúdo / Imagem / GEO" · Causa raiz · "21 críticas" · "50 ações"
        └─ Blocos (QF)
            ├─ bloco com título (página): caminho · "página · N textos" · Executar junto
            │   └─ ações do bloco
            └─ bloco sem título: ações soltas
                └─ Linha da ação (aI)
                    ├─ coluna 1: prioridade "P10"
                    ├─ coluna 2: descrição (clicável) · etiquetas (severidade, estado, "Referente a …")
                    │            · painel do tipo: textos da página / plano de linkagem / evidência da poda
                    └─ coluna 3: Aprovar · Descartar · (olho) Ver detalhe e histórico
                        └─ Descartar abre, na própria linha, um campo de motivo
Modal "Detalhe da ação" ($M): Problema · Evidência · Onde · Responsável sugerido · Etapa · Estado
                              · Histórico da decisão · botões de decisão no rodapé
```

## Como fica com os dados do projeto 30 (ciclo nov/2026, `analysis_id` 1774)

- **Contagens no topo** (vêm de `data.resumo`): 78 pendentes · 0 aguardando CS · 7 aprovadas · 30 resolvidas · 0 descartadas. O resumo também traz `levadas: 0` (por isso o filtro "Levadas" não aparece) e `a_confirmar: 28` (só aparece no filtro Resolvidas).
- **A API só devolve as ações do filtro ativo.** No filtro Pendentes vêm 78 ações, todas `pending`. As 7 aprovadas e as 30 resolvidas não estão no arquivo; só a contagem delas.
- **9 seções (dimensões), nesta ordem:** 2, 6, 3, 5, 7, 4, 8, 1, 10. A D9 não tem ação.

| Seção | Ações | Severidades (`secoes[].severidades`) | O que o cabeçalho mostra | Blocos |
|---|---|---|---|---|
| 2 · Conteúdo / Imagem / GEO | 50 | 21 críticas, 20 médias, 9 baixas | Causa raiz · "21 críticas" · "50 ações" | 22 de página com "Executar junto" + 20 sem pacote |
| 6 · Schemas JSON-LD / Dados Estruturados | 7 | 7 críticas | "7 críticas" · "7 ações" | 1 sem título |
| 3 · Arquitetura MPI / Silo / Linkagem | 1 | 1 alta | "1 alta" · "1 ação" | 1 sem título |
| 5 · PageSpeed / Performance Front-end | 11 | 10 médias, 1 baixa | "10 médias" · "11 ações" | 1 sem título |
| 7 · Sitemap / Robots / Indexabilidade Técnica | 3 | 3 médias | "3 médias" · "3 ações" | 1 sem título |
| 4 · W3C / Validação Estrutural de HTML | 2 | 2 médias | "2 médias" · "2 ações" | 1 sem título |
| 8 · Search Console / Presença no Google / Sinais Externos | 2 | 2 médias | "2 médias" · "2 ações" | 1 sem título |
| 1 · Estudo / Auditoria MPI | 1 | 1 média | "1 média" · "1 ação" | 1 pacote "Canibalização: /container-stand-vendas" |
| 10 · Captação e Qualidade de Leads | 1 | 1 média | "1 média" · "1 ação" | 1 sem título |

- **Por tipo (`payload.tipo`):** 22 `conteudo_por_pagina` (revisão de texto da página), 16 `title_meta`, 10 `poda` (8 "melhorar", 2 "remover"), 1 `confianca`, 1 `pdf`, 1 `plano_de_linkagem`, 1 `ctr_baixo`, 1 `queda_de_impressoes`, 1 `spam_alto` e **24 sem tipo** (schemas, performance, sitemap/robots, W3C e a canibalização da D1).
- **Por severidade:** 28 críticas, 1 alta, 39 médias, 10 baixas.
- **Causa raiz:** 40 ações (todas da D2, menos as 10 de poda).
- **Exigem o CS:** 2 (as duas podas "remover": /implantacao-iso9001 e /presentes-rodoanel).
- **"Recorrentes" (`macroatividade`):** 23. **Geram no MPI Plus (`gera_no_mpi_plus`):** 24 (22 de conteúdo, autor/fontes e o PDF).
- **Vieram de um ciclo anterior (`veio_de`):** 12 (10 de set/2026, 2 de out/2026). Só 7 aparecem na tela, porque as outras estão em seções fechadas.
- **Prioridades:** P10 a P115, com buracos (P1–P9, P31, P37–P56, P60–P66). Os buracos somam 37, exatamente as 7 aprovadas + 30 resolvidas. Ou seja, a prioridade é a posição entre **todas** as 115 ações do ciclo, não só entre as pendentes **(dedução)**.
- **Responsável sugerido:** front-end 42, conteúdo 12, infraestrutura 1, sem responsável 23 (as 22 de conteúdo e a canibalização).
- Nenhuma ação tem histórico (`decisoes: 0`), motivo, quem aprovou ou "sumiu da auditoria".

## Estrutura dos dados (`GET /projects/:id/actions`)

Parâmetros: `estado` (`pendentes`, `aguardando_cs`, `aprovadas`, `resolvidas`, `descartadas`, `levadas`) e, ao olhar um ciclo antigo, `analysis_id`. A aba lê o filtro da URL (`?estado=`); o padrão é `pendentes`.

```
data
├─ analysis_id
├─ resumo: pendentes · aguardando_cs · aprovadas · resolvidas · descartadas · levadas · a_confirmar
└─ secoes[]: dimensao · dimensao_nome · titulo ("2 · Conteúdo / Imagem / GEO") · severidades{critical,high,medium,low}
    └─ blocos[]: id · titulo (URL da página ou null) · subtitulo ("página · 1 texto") · tipo (mandatory_package | isolated_item) · prioridade
        └─ acoes[]
```

**Campos de cada ação**

| Campo | O que é | Usado na tela? |
|---|---|---|
| `id`, `prioridade` | Identificador e posição na fila ("P10") | Sim |
| `dimensao`, `dimensao_nome` | Dimensão de origem | Sim (modal: "Etapa") |
| `descricao` | Texto longo, já montado pelo back (com quebras de linha, "▸", "•", "[CRITICA]") | Sim, inteiro, como título da linha |
| `severidade` | critical / high / medium / low | Sim (etiqueta) |
| `causa_raiz` | Se a ação é da dimensão causa raiz | Só no cabeçalho da seção e no modal |
| `estado`, `estado_rotulo` | Estado da decisão (ver tabela de estados) | Etiqueta só quando difere do filtro |
| `payload` | Dados do tipo de ação (ver abaixo) | Sim, para 3 tipos |
| `exige_confirmacao_cs` | Exige o CS com o cliente | Troca o botão para "Aprovar e enviar ao CS" |
| `local`, `local_tecnico` | "Onde" | Modal ("Onde"). Nos 78 casos os dois são iguais |
| `responsavel_sugerido` | front-end / conteudo / infraestrutura | Modal |
| `macroatividade` | Problema recorrente (de template) | Modal (etiqueta "Recorrente") |
| `gera_no_mpi_plus`, `geracao` | Se gera conteúdo no MPI Plus e se já pode gerar | Decide para onde o clique leva; a geração fica na aba Conteúdo |
| `alcance` | Em quantas páginas aparece | Modal ("Encontrado em N páginas do site.") |
| `veio_de`, `levada_para` | Ciclo de origem e de destino (`reference_month`, `analysis_id`) | Etiqueta "Referente a …" e texto "Levada para …" |
| `sumiu_da_auditoria` | Não apareceu na reauditoria | Aviso na linha |
| `concluida_pelo_executor`, `concluido_por`, `aprovado_por` | Quem fez o quê | Decide quais botões aparecem (dupla checagem) |
| `justificativa`, `motivo_da_reabertura`, `decisoes` | Motivos e nº de decisões no histórico | Linha (descartada) e modal |
| `evolucao_sugerida` | Sugere registrar no Histórico de Evolução | Já deixa a caixa marcada ao confirmar |
| `portao`, `asset` | Portão de diferenciação e conteúdo gerado | Só na aba Conteúdo |
| `descartado_por`, `descartado_por_nome`, `descartado_em`, `decidido_em`, `reaberto_por`, `reaberto_em`, `observacao` | Rastro da decisão | Não usados diretamente na linha |

**`payload` por tipo (o que vem nos dados)**

| Tipo | Campos principais | Painel próprio na linha? |
|---|---|---|
| `conteudo_por_pagina` | `url_da_pagina`, `termos[]` (termo, decisao, severidade, cobertura_semantica, projeto_presente, posicao_do_projeto, lacunas[] com tema/sugestao/severidade/evidencia_serp, diferenciais, justificativa, resposta_direta) | Sim: "N texto(s) nesta página" |
| `plano_de_linkagem` | `resumo` (universo, paginas_sem_entrada, com_sugestao, texto_pronto, derivadas, origem_tambem_orfa), `paginas[]` | Sim: números + "Plano, em ordem de execução" |
| `poda` | `decisao` (melhorar/consolidar/remover), `destino`, `evidencia` (cliques_180d, impressoes_180d, palavras, similaridade, quase_duplicata_de, backlinks, janela_dias), `url_da_pagina` | Sim: etiqueta da recomendação + evidência |
| `title_meta` | `problemas[]` (campo, texto, limite, comprimento, problema) | Não |
| `confianca` | `paginas[]`, `contagem` (sem_autor, sem_fontes), `tema_sensivel` | Não |
| `pdf` | `url_do_pdf`, `gsc` (cliques, impressões), `sinais[]`, `paginas_que_linkam` | Não |
| `ctr_baixo`, `queda_de_impressoes` | `urls[]`, `origem`, `subchecagem` ("8B") | Não |
| `spam_alto` | `mes`, `evidencia` (spam, total, spam_pct, por_motivo) | Não |
| sem tipo (schemas, performance, sitemap, W3C) | `urls[]`, `paginas_afetadas`, `evidencia`, `origem: template` etc. | Não |

Nos tipos sem painel, tudo o que o analista vê é o texto de `descricao`.

## Cada elemento

### Aba e contagem
- Rótulo "Fila de Ações" com um círculo de número = `resumo.pendentes` (leitura acessível: "78 ação(ões) pendente(s)"). A contagem vem de uma chamada extra a `/actions` feita pela página do projeto.
- Permissão do módulo: `fila_acoes.view`. Sem ela, a aba não aparece.

### Título e filtros
- Título "Fila de ações" (com "a" minúsculo; a aba usa "Ações").
- 5 botões de filtro, cada um com **número grande + rótulo**: "Pendentes", "Aguardando CS", "Aprovadas", "Resolvidas", "Descartadas" (+ "Levadas"). Só "Pendentes" tem cor própria (amarelo `warning` quando > 0); os outros ficam cinza. O ativo ganha fundo e borda. O filtro fica na URL (`?estado=`), e trocar de filtro faz uma nova chamada à API.
- Cada filtro mostra um estado da ação: Pendentes → `pending`; Aguardando CS → `awaiting_cs`; Aprovadas → `approved`; Resolvidas → `validated`; Descartadas → `discarded`; Levadas → `carried_over`.
- **Aviso em Resolvidas** (amarelo): "1 ação não apareceu na última auditoria e espera a sua confirmação." / "28 ações não apareceram na última auditoria e esperam a sua confirmação." (de `resumo.a_confirmar`).

### Seção por dimensão (`XF`)
- Recolhível (o mesmo cabeçalho recolhível `pF` do Prontuário). **Só a primeira seção começa aberta**; as outras 8 começam fechadas.
- Cabeçalho: `titulo` ("2 · Conteúdo / Imagem / GEO") + etiqueta "Causa raiz" (amarela `warning`, se alguma ação da seção é causa raiz) + **só a severidade mais alta** ("21 críticas"; as 20 médias e 9 baixas não aparecem) + "N ações".
- Ordem das seções: vem pronta da API. Parece ser causa raiz primeiro, depois a gravidade **(dedução)**.

### Bloco (`QF`)
- `mandatory_package` com título: barra à esquerda mais forte + caminho da página (a URL vira só o caminho, ex.: "/container-habitavel"; a URL completa fica no `title`) + subtítulo ("página · 1 texto") + etiqueta cinza com ícone de corrente **"Executar junto"**. É só uma etiqueta, não um botão.
- `isolated_item` com título: mesma estrutura, barra mais fraca, sem "Executar junto" (ex.: "/container-banheiro" · "página").
- Bloco sem título: as ações aparecem soltas (D3 a D10, e a dupla autor/fontes + PDF na D2).
- Ordem dos blocos: pela menor prioridade de cada um (P10, P11… P30, depois P67, P68…) **(dedução pelos dados)**. Um bloco pode juntar tipos diferentes: o de /container-almoxarifado tem a revisão de texto (P18) e o title (P71); o de /container-habitavel-preco começa pelo title (P75) e só depois vem o texto (P106).

### Linha da ação (`aI`)
1. **Prioridade** "P10" (`title`: "Prioridade 10 na fila do projeto").
2. **Descrição** (`descricao`), inteira, em negrito, respeitando as quebras de linha. É um botão:
   - se a ação gera no MPI Plus e é da D2 → leva à aba **Conteúdo** (`/projetos/:id/conteudo?acao=…&pagina=…`);
   - se gera no MPI Plus e é da D1 → leva à aba **Briefing & Estudo**;
   - nos outros casos (poda, ações técnicas) → abre o modal **Detalhe da ação**.
   - Na linkagem (D3), mostra só o primeiro parágrafo.
3. **Etiquetas** embaixo da descrição:
   - severidade: "Crítica" (vermelho), "Alta" (`attention`), "Média" (amarelo), "Baixa" (cinza);
   - estado: só quando é diferente do filtro (ex.: "Confirmar se resolveu" dentro de Resolvidas) ou quando é "Levada ao ciclo seguinte";
   - **"Referente a setembro/2026"**: etiqueta-link, quando a ação veio de outro ciclo (`veio_de`). O clique troca a página inteira para aquele ciclo (`?ciclo=`);
   - "Levada para …" (texto-link), quando a ação foi levada para o ciclo seguinte.
   - A etiqueta "Causa raiz" **não aparece** na linha da Fila (só no cabeçalho da seção e no modal).
4. **Painel do tipo** (só 3 tipos):
   - Conteúdo (`gA`): caixa "1 texto nesta página" / "N textos nesta página", com uma linha recolhível por termo: termo · decisão ("Complementar", "Criar página", "Ajustar", "Refazer", "Manter") · severidade do termo ("Crítico", "Alta", "Aviso", "Média", "Baixa"). Aberta: situação na SERP, "Cobertura semântica: 40% (crítica)", "O que a SERP cobre e esta página não", "Resposta direta" (com etiqueta), "Preservar (o concorrente não tem): …", "Agente: …". Pode aparecer o aviso "Esta página tinha decisões por termo, e elas divergiam."
   - Linkagem (`aA`): números ("páginas sem link de corpo", "com origem sugerida", "com texto já escrito (só linkar)"), aviso "Confirme antes de aplicar." e a lista "Plano, em ordem de execução", com 8 páginas e "ver as outras N".
   - Poda (`JM`): etiqueta "Recomendação: melhorar" (amarelo) / "Recomendação: consolidar" (azul, com "→ /destino") / "Recomendação: remover" (vermelho) + linha "Cliques no Google (6 meses): 0 · Palavras: 374 · Similaridade: não informado · Backlinks: não verificados".
5. **Avisos na linha:** "Não apareceu na última auditoria — confirme se foi resolvida." (se `sumiu_da_auditoria`) e "Motivo: …" em itálico (se descartada).
6. **Botões à direita** (ver Fluxos). O ícone de olho **"Ver detalhe e histórico"** só aparece quando o clique na descrição leva a outra aba. No projeto 30, são 24 olhos, todos na D2.

### Modal "Detalhe da ação" (`$M`)
- Diálogo centralizado (não é gaveta), com fechar no canto. Ao lado do título: severidade, "Causa raiz" e "Recorrente" (se `macroatividade`).
- Corpo, nesta ordem:
  - "Problema" (`descricao`);
  - "Evidência": o plano de linkagem, "Textos desta página" (conteúdo), "Evidência da poda" (5 campos: Cliques no Google (6 meses), Impressões no Google (6 meses), Palavras, Similaridade, Backlinks + "Recomendação: o GM nunca remove nem redireciona nada — a execução é manual.") ou "Encontrado em N páginas do site.";
  - "Onde" (`local`) · "Responsável sugerido" (Front-end / Infraestrutura / Conteúdo);
  - "Etapa" (= nome da dimensão) · "Estado";
  - "Histórico da decisão", quando `decisoes > 0`: uma linha por decisão, com etiqueta do estado, "nome · dd/mm/aaaa hh:mm · veio de X" e o motivo. Sem histórico, mostra "Motivo do descarte" e "Motivo da reabertura", se houver.
  - Campo vazio mostra "Não determinado ainda" em itálico.
- Rodapé: os mesmos botões de decisão da linha, em tamanho maior e coloridos (Aprovar verde, Descartar vermelho). Se o estado já saiu da decisão: "Esta ação já saiu da fila de decisão e não aceita mais aprovação ou descarte."
- Histórico com erro: "Não foi possível carregar o histórico." Carregando: "Carregando histórico…".

## Estados da ação

| Estado (API) | Rótulo | Tom | Filtro | Visto no projeto 30? |
|---|---|---|---|---|
| `pending` | "Pendente" | warning | Pendentes | **Sim (78)** |
| `awaiting_cs` | "Aguardando CS" | warning | Aguardando CS | Só a contagem (0) |
| `approved` | "Aprovada" | success | Aprovadas | Só a contagem (7) |
| `exported` | "Exportada" | info | — (sem filtro) | Não, só no código |
| `in_execution` | "Em execução" | info | — (sem filtro) | Não, só no código |
| `pending_validation` | "Confirmar se resolveu" | warning | Resolvidas (a confirmar) **(dedução)** | Só a contagem (`a_confirmar` 28) |
| `validated` | "Resolvida" | success | Resolvidas | Só a contagem (30) |
| `discarded` | "Descartada" | neutral | Descartadas | Só a contagem (0) |
| `carried_over` | "Levada ao ciclo seguinte" | neutral | Levadas (escondido) | Não |

Fonte: `VM` (tons) e `UM` (rótulos) no bundle.

**Estados da tela**
- Carregando: "Carregando a fila de ações…".
- Erro: "Não foi possível carregar a fila de ações" + "As decisões já tomadas estão salvas — só esta leitura falhou. Tente de novo; se o erro voltar, avise a equipe de plataforma." + botão "Tentar de novo".
- Vazio por filtro (`tI`):
  - Pendentes: "Nada esperando decisão" / "Todas as ações sugeridas já foram decididas. Veja "Aprovadas" e "Descartadas" para revisar o que foi decidido."
  - Aguardando CS: "Nenhuma ação esperando o CS" / "A ação que o analista aprova e que precisa da confirmação do CS com o cliente aparece aqui, até o CS confirmar ou o cliente recusar."
  - Aprovadas: "Nenhuma ação aprovada ainda" / "O que for aprovado aparece aqui, esperando execução — com quem aprovou e quando."
  - Resolvidas: "Nenhuma ação resolvida ainda" / "A ação chega aqui quando a reauditoria não encontra mais o problema — e você confirma se ele sumiu porque foi resolvido."
  - Descartadas: "Nenhuma ação descartada" / "O que for descartado aparece aqui, com a justificativa de quem descartou."
  - Levadas: "Nenhuma ação levada ao ciclo seguinte" / "As ações que não terminaram no mês e foram levadas para o ciclo seguinte aparecem aqui. O ciclo anterior é só leitura."
- Ciclo anterior: no lugar dos botões, "Só leitura: ciclo anterior." (e o aviso geral "Você está vendo um ciclo anterior.").
- Modo antigo sem projeto (lista simples "Fila de ações (N)" ou "Nenhuma ação sugerida nesta análise."): **parece código legado** **(dedução)**.
- **Não existe:** paginação, busca, ordenação, filtro por severidade, responsável ou tipo, nem aprovação em lote. As 50 ações da D2 aparecem todas de uma vez.

## Fluxos

Todos os painéis de motivo abrem **na própria linha** (não em modal): pergunta em negrito, campo de texto com exemplo, botão de confirmar colorido, "Cancelar" e, quando o motivo é obrigatório, o contador "Mínimo de 10 caracteres." → "N caracteres". Erro ao salvar: a mensagem do servidor ou "Não foi possível salvar a decisão.". Depois de salvar, a fila e a contagem da aba são recarregadas.

### 1. Aprovar (pendente → aprovada)
1. Botão "Aprovar" (`fila_acoes.approve`).
2. **Um clique, sem confirmação e sem motivo** → `POST /actions/:id/approve`.
3. A ação sai de Pendentes e vai para Aprovadas ("esperando execução"). Se for de conteúdo, a geração continua na aba Conteúdo (portão de diferenciação → MPI Plus).

### 2. Aprovar uma ação que exige o CS (poda "remover")
1. Na linha, o texto já avisa: "Recomendação: remover /implantacao-iso9001. Exige aprovação do analista e confirmação do CS com o cliente. Backlinks não verificados: conferir antes de aprovar."
2. Botão "Aprovar e enviar ao CS" + legenda "O CS confirma com o cliente antes de a ação ser liberada." Também é um clique, sem confirmação.
3. A ação vai para Aguardando CS. Lá, quem tem `fila_acoes.confirm_cs` vê:
   - "Confirmar com o cliente": "Alguma observação sobre a conversa com o cliente? (opcional)" · ex.: "Ex.: o responsável autorizou por e-mail." · aviso "O GM não remove nada: depois da confirmação a ação fica Aprovada, para execução manual." · botão verde "Confirmar com o cliente" → fica Aprovada;
   - "Cliente recusou": "Por que o cliente não autorizou?" (obrigatório) · ex.: "Ex.: o cliente quer manter a página — ela é usada em campanha." · aviso "A ação vai para "Descartadas", com o seu motivo e o seu nome no histórico." · botão vermelho "Registrar recusa do cliente".
4. **Dupla checagem:** quem aprovou não pode confirmar ("Você aprovou esta ação — outra pessoa precisa confirmar com o cliente."), mas pode registrar a recusa. Sem a permissão: "Aguardando confirmação do CS."

### 3. Descartar (pendente → descartada)
1. Botão "Descartar" (`fila_acoes.discard`).
2. Abre na linha: "Por que esta ação será descartada?" · ex.: "Ex.: falso positivo — as páginas atendem intenções diferentes." · **motivo obrigatório, com no mínimo 10 caracteres**.
3. Botão vermelho "Confirmar descarte" → `POST /discard {motivo}`. Na lista de Descartadas, aparece "Motivo: …".

### 4. Reabrir (aprovada, descartada ou aguardando CS → pendente)
- Botão fantasma com seta "Reabrir" (`fila_acoes.reopen`) → "Por que esta ação volta para a fila?" · ex.: "Ex.: descartei por engano — o achado procede depois de reler." · obrigatório · botão laranja "Confirmar reabertura".

### 5. Confirmar se resolveu (reauditoria não achou mais o problema)
- O sistema marca `pending_validation` e a linha mostra "Não apareceu na última auditoria — confirme se foi resolvida."
- "Confirmar que foi resolvido" (`validacao.validate`): "Alguma observação sobre a conferência? (opcional)" · ex.: "Ex.: conferi na página — o H1 duplicado saiu." · mais a caixa **"Registrar no Histórico de Evolução do Projeto"** (Categoria: Página nova, Serviço, Oferta, Localização, Contato; "O que mudou no site", até 2.000 caracteres; aviso "Este texto vai para o briefing do cliente no MPI Plus e não pode ser editado depois.").
- "Não foi resolvido" → "Por que esta ação volta para a fila?" · ex.: "Ex.: a página saiu do ar — o problema não foi resolvido." · botão "Devolver para a fila".

### 6. Validar entrega (o executor marcou como concluída)
- "Validar entrega" → "Alguma observação sobre a entrega? (opcional)" · ex.: "Ex.: conferi no site — o title da /bombas está corrigido." · com a mesma caixa do Histórico de Evolução.
- "Devolver ao executor" → "O que o executor precisa corrigir?" (obrigatório) · ex.: "Ex.: o title da /bombas continua duplicado.".
- "Reabrir decisão" → mesma pergunta da reabertura + aviso "A ação volta para Pendentes, para nova decisão — não vai para o executor."
- Dupla checagem (RN-49): quem concluiu não valida ("Você concluiu esta ação — outra pessoa precisa validar."). A conclusão em si (`/complete`, com URL) não acontece nesta aba; parece ser feita na **Fila de Execução** do menu **(dedução)**.

### 7. Executar junto
- É só uma etiqueta no bloco `mandatory_package`. Não tem botão nem ação: cada ação do pacote continua sendo aprovada ou descartada sozinha.

### 8. Ver detalhe e histórico
- Olho na linha (quando a descrição leva a outra aba) ou clique na descrição (nas ações técnicas e de poda) → modal "Detalhe da ação". O histórico só é carregado quando `decisoes > 0` (`GET /actions/:id/decisions`).

### Permissões
`fila_acoes.view`, `fila_acoes.approve`, `fila_acoes.discard`, `fila_acoes.reopen`, `fila_acoes.confirm_cs` e `validacao.validate`. Botão sem permissão simplesmente não aparece (não fica desabilitado).

## Regras de produto que se aplicam (PRD V1 e levantamento de RNs)

- **Governança humana / RN-47:** nada é publicado nem gerado sem clique explícito do analista. **RF-27:** a fila é priorizada e apresentada para aprovação do analista.
- **RN-49:** dupla checagem por duas pessoas (aprovar × validar). O código aplica isso em "Validar entrega" e na confirmação do CS.
- **RN-103 / RN-104:** a revisão interna (analista + CS) é no GM; a aprovação do cliente é no MPI Plus. O cliente nunca acessa o GM.
- **RN-75 / RN-78 / RF-29:** só as ações aprovadas vão ao Salesforce (título e escopo). A integração foi **adiada** (GM-120). O estado "Exportada" existe no código, mas não tem filtro.
- **RN-04 / RN-28:** ação não executada em 28 dias gera alerta ao gerente. Nada disso aparece na Fila hoje.
- **RF-55 × RN-84:** a poda pode recomendar "remover" (por critério objetivo), mas a RN-84 diz que nunca sugere remover. É uma contradição em aberto no levantamento de RNs. O homolog usa "remover" + CS.
- **RN-73:** sem custo de IA na tela. A Fila não mostra custo.
- **RN-89 / RF-26:** as ações devem ser "localizadas, priorizadas e na linguagem de quem executa ou lê" (ver problemas 4 e 5).

## Problemas e divergências

**Fatos (vistos no código e nos dados)**
1. **Informação repetida na ação de conteúdo:** a `descricao` já traz termo, situação, cobertura e lacunas; logo abaixo, o painel "1 texto nesta página" repete o mesmo conteúdo, recolhível. Na poda, a descrição diz "Evidência: 0 cliques no Google em 180 dias, 374 palavras." e a linha seguinte repete "Cliques no Google (6 meses): 0 · Palavras: 374…", com duas unidades de tempo para o mesmo dado.
2. **Texto longo como título:** a descrição inteira, de até cerca de 15 linhas, em negrito, é o "título" clicável da linha. Não há título curto.
3. **Três nomes e cores para a mesma severidade:** na ação, "Crítica" (vermelho) e "Alta" (`attention`); no termo, "Crítico" (masculino) e "Alta" (vermelho); dentro do texto, "[CRITICA]", "[ALTA]" e "[MEDIA]", em maiúsculas e sem acento. "Baixa" é cinza na ação e azul no termo.
4. **Termos técnicos e códigos para o analista:** "SERP", "Cobertura semântica: 40% (crítica — RN-113)", "JSON-LD", "CTR", "honeypot" e mensagens do validador W3C em inglês ("The “base” element must come before…"). No modal, "Onde" mostra `local`, que em 30+ ações é um código interno: "template:05b3f0846ca2dd1d", "8B:macro:ctr_baixo", "10E:site:spam", "projeto:linkagem-de-silo".
5. **Erros de texto vindos do back:** "1 cliques", "12 página(s)", "lead(s)", "Ganho estimado: 0.3 s" (ponto, fora do pt-BR).
6. **O cabeçalho da seção esconde severidades:** "21 críticas" na D2, que também tem 20 médias e 9 baixas; "10 médias" na D5, que tem 1 baixa.
7. **"30 Resolvidas" inclui 28 que ainda esperam confirmação** (`a_confirmar`). O número só é explicado depois do clique no filtro **(dedução: a API agrupa `pending_validation` em Resolvidas)**.
8. **Estados sem lugar:** "Exportada" e "Em execução" existem, mas nenhum filtro mostra essas ações.
9. **"Ver detalhe e histórico" é inconsistente:** em 24 ações é um olho separado; nas outras 54, o detalhe abre pelo clique no texto, sem nenhuma pista visual. O clique no texto às vezes abre um modal e às vezes troca de aba.
10. **"Executar junto" parece ação, mas é etiqueta.** Também não há como aprovar o pacote de uma vez.
11. **Aprovar não tem confirmação nem desfazer imediato** (só "Reabrir", com motivo obrigatório). "Aprovar e enviar ao CS" numa remoção de página também é um clique só.
12. **Volume sem paginação:** 50 ações na seção aberta, sem busca nem filtro.
13. **"Referente a setembro/2026"** quer dizer "veio do ciclo de setembro", mas lê-se como "trata do mês de setembro". O clique troca o projeto inteiro para o ciclo antigo.
14. **O modal chama a dimensão de "Etapa".** No Prontuário, "etapa" é a etapa da execução/auditoria.
15. **"Causa raiz" muda de lugar:** aparece no cabeçalho da seção e no modal, mas não na linha.
16. Título "Fila de ações" × aba "Fila de Ações" (maiúscula diferente).

**Interpretação (a validar)**
- A ação de conteúdo é apresentada como "Revisão de conteúdo da página …" + "A página existe no site mas não aparece na SERP…", mas a decisão do termo é **"Criar página"**. Para o analista, isso é contraditório ("criar" uma página que já existe).
- Há **conflito entre seções**: a D1 sugere consolidar /aluguel-container-stand-vendas e /container-stand-vendas (canibalização), enquanto a D2 pede "Criar página" para termos das duas. A fila não liga uma coisa à outra.
- A Fila mistura duas leituras: **decidir** (pendentes) e **acompanhar** (aguardando CS, aprovadas, resolvidas). Hoje são o mesmo componente, com botões diferentes.
- A prioridade "P10…P115" é global e tem buracos na visão de Pendentes; o analista não vê "1, 2, 3", e a ordem das seções não segue a prioridade (a D6, com P32, vem depois da D2, que vai até P115).

## Onde a Fila precisa conversar com as decisões do Prontuário (`decisoes-de-design.md`)

- **Etiqueta Causa raiz** (1.4): no protótipo é cheia, `red.700`; no homolog da Fila é amarela (`warning`). Precisa seguir a decisão do Prontuário.
- **Etiquetas em semibold (600)** (1.4): vale também para severidade, estado, "Executar junto" e "Referente a".
- **Severidades:** o Prontuário usa "Crítica / Atenção / OK" (régua da dimensão); a Fila usa "Crítica / Alta / Média / Baixa" (régua da ação). É preciso decidir se as duas convivem e com quais cores.
- **"Ações geradas" + "Ver na Fila de Ações"** (2.4): o link do Prontuário deve abrir a Fila já na seção da dimensão.
- **O Prontuário não lista ações** (2.3): a Fila é o único lugar delas.
- **Poda** (2c): as 10 ações de poda da Fila são as mesmas linhas da tabela da Poda no Prontuário. Os rótulos ("Recomendação: melhorar", "Backlinks não verificados") e os botões ("Processar", e não "Rodar") devem bater.
- **Paginação** (2c): o componente `Paginacao.jsx` (25 por página) já existe para reaproveitar.
- **Sem custo de IA** (2.6, RN-73): manter.
- **Seletor de ciclo no cabeçalho** (Prontuário, interpretação): a Fila também respeita o ciclo escolhido (só leitura no ciclo anterior).
- **"Processar" no lugar de "Rodar"** e textos em pt-BR (2.6, 2c): aplicar aos textos da Fila que vêm do front.

## Perguntas abertas

**Para o PO**
1. Em qual filtro ficam as ações "Exportada" e "Em execução"? "Resolvidas" deve contar as que ainda esperam confirmação (28 de 30 no projeto 30)?
2. "Executar junto" deve virar uma ação de pacote (aprovar/descartar tudo de uma vez) ou é só um aviso para o executor?
3. A aprovação em massa (por seção ou por pacote) é desejada? E a aprovação de "remover" página deve pedir confirmação?
4. A poda "remover" segue valendo (RF-55) ou cai pela RN-84? Isso muda o fluxo com o CS.
5. Quando a decisão do termo é "Criar página", mas a página existe, o que o analista deve entender? E como tratar o conflito com a canibalização da D1?
6. A prioridade deve ser mostrada como número global (P10…P115) ou como posição dentro da fila visível?

**Para o dev**
1. A `descricao` pode vir sem os trechos que já vêm estruturados no `payload` (termos, lacunas, evidência da poda), ou com um título curto separado?
2. `local` e `local_tecnico` são sempre iguais. Existe um "Onde" legível para as ações de template, D8 e D10 (hoje vêm "template:05b3…", "8B:macro:ctr_baixo")?
3. A ordem das seções e dos blocos é definida pelo back? Com qual critério?
4. O alerta de 28 dias sem execução (RN-04/RN-28) vai aparecer na Fila?
