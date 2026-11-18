# As 10 dimensões do Prontuário: o que os dados reais mostram

_Feito em 18/11/2026. Fontes: (1) dados reais da API do homolog em `mock-api/coleta/projeto_{16,30,2380,2389}.json` e `mock-api/projects_30_*.json`; (2) bundle do front do homolog (`gm-homolog/index.js`, lido por função); (3) "Levantamento único das RNs" (RN-88, RN-96, RN-112 a RN-121 e a decisão de outubro GM-427); (4) PRD V1 (3), só onde ainda vale._

Objetivo: dizer, para cada dimensão, **o que existe nos dados** para preencher o esqueleto já aprovado da dimensão aberta:

1. **Cabeçalho:** análise anterior, decisão sugerida, ações geradas.
2. **"O que foi encontrado":** uma linha por etapa/checagem. **Esquerda:** título + total avaliado. **Direita:** etiqueta "N com problema" (vermelha) ou "Sem problemas" (verde), mais uma linha de detalhe do erro.
3. **Execução.**

Convenções:
- `detail.x` = campo do topo de `analysis.dimensions[].detail`; `details.x` = `detail.details.x` (por etapa); `output.x` = `analysis.dimensions[].output.x`.
- Projetos citados só pelo ID. Endereços trocados por caminho genérico (`/pagina-x`).
- **(dedução)** = conclusão minha, não está escrita na fonte.
- "Visto" = aparece nos dados. "Só no código" = existe um texto ou ramo no bundle, mas nenhum dos 4 projetos o mostra.

---

## Resumo

| Dim | Tem nota (`score`)? | Etapas/checagens nos dados | Encaixa no padrão total/problema/detalhe? | Estados vistos nos dados | Estados só no código |
|---|---|---|---|---|---|
| 1 Estudo | Sim (aderência) | 6 etapas (`etapa1_presenca`, `etapa2_clusters`, `etapa3_canibalizacao`, `etapa2b_fora_estudo`, `etapa4_pacote`, `etapa5_aderencia`) | **Sim**, com ressalvas em `etapa4_pacote` (sim/não) e `etapa1` (detalhe precisa de `situacao`) | Atenção com apontamentos (16, 30, 2380, 2389/1775); **crítica com trava** (2389/698); execução falhou e interrompida (2389 set, 30 out) | — (a D1 não tem componente especial) |
| 2 Conteúdo | Sim (cobertura semântica) | 4 blocos: `por_palavra` (SERP), `title_meta`, `confianca`, `pdf` | **Sim** nos 4 | Crítica (16, 30, 2380); blocos com e sem achados; execução falhou por tempo (2380) | "Sem varredura", "checagem falhou", "projeto sem domínio", falhas do Search Console (PDF), "classificação parcial" |
| 3 Arquitetura | Sim (sempre 0 nos dados) | 6 etapas (`etapa1_universo` … `etapa6_quebrados`) | **Parcial:** 3 etapas são medição, não problema; a profundidade não é julgada | Crítica 0 em todos (16, 30/697, 2380) | Páginas não verificadas; "Nenhum link de corpo" |
| 4 W3C | Sim | 1 lista de `grupos` (tipos de erro), mais contadores | **Sim**, por grupo ou por severidade | Crítica 0 (16, 30/697), com "crítico", "aviso" e "cosmético/só exibido" | Validador fora do ar, sem varredura, sem HTML, nenhuma página avaliável, "O validador não encontrou nenhum problema" |
| 5 PageSpeed | Sim (null quando pulada) | Páginas (`paginas[]`) + oportunidades (`detail.opportunities[]`) | **Sim** | OK com nota 100 (16); OK 98 com 6 abaixo da régua (2380); **pulada, sem dado** (30/1769) | Truncado no teto (visto em 2380), "ainda não rodou", outros motivos sem dado |
| 6 Schemas | Sim | 1 lista de `grupos` por código, mais `paginas[]` | **Sim** | Crítica 0 (16, 2380); briefing indisponível (2380) | Formato não auditado, casca de SPA, home não encontrada, "Nenhum problema de schema" |
| 7 Indexabilidade | Sim (nota por item) | 6 itens de pontos + sinais do site + problemas do site e por página | **Sim**, por item | OK 87 (16) com 1 problema do site e 1 aviso por página; execução com uma etapa falha (16) | Robots fora do ar, bloqueia o site, sitemap ausente/inválido, "nota alta mas crítica" |
| 8 Search Console | **Não** (`score` null) | 4 subchecagens 8A–8D | **Sim**, por subchecagem (8D adiada) | Atenção (16, 2380), **crítica e causa raiz sem nota** (30/1769), 8C "dim5-nao-rodou" (30/1769), 8D "adiada" (todos) | Google sem acesso, "nenhuma URL inspecionada", "nada avaliado", "ainda não rodou" |
| 9 Servidor | **Não** | Noites do Sentinela + páginas medidas agora + achados + causas | **Parcial:** sem achados nos dados; "noites" é medição | **"Sem dado de servidor: 0 noites medidas"** com severidade OK (16) | Recorrente, oscilação, normal, páginas sem resposta (timeout, DNS, certificado…) |
| 10 Leads | **Não** | 10A captação, 10B, 10D, 10E qualidade, lead zerado, site | **Parcial:** 10A e 10E sim; site é inventário; 10B e 10D sem rótulo no código | Crítica (16): formulário zerado + 100% spam | Fora do score (tráfego baixo), cliente novo, relatório fora do ar, "ainda não rodou" |

**Para todas as dimensões, na execução** (código `sN`/`cN`/`aN`): "Na fila", "Rodando · etapa X de Y", "Faltam premissas", "Última execução falhou", "última execução interrompida", "nunca executada", "Esta dimensão ainda não foi executada neste projeto.". Vistos nos dados: falhou, interrompida, concluída. "Faltam premissas" e "na fila/rodando" só no código.

---

## Como o homolog monta a dimensão aberta hoje (vale para todas)

Função `JL` (linha da dimensão no acordeão):

1. **Etiquetas na linha:** "Causa raiz" (`is_root_cause`), **"Trava auditoria"** (`blocks_audit`), a situação da execução (`sN`), a severidade (`severity`) e a barra de nota (`qL`; mostra "—" quando `score` é null).
2. **Campos do topo:** todos os campos escalares de `detail` aparecem como "Rótulo: valor". O rótulo vem de `mL` ou, quando não existe, do próprio nome do campo, com `_` trocado por espaço e a inicial em maiúscula (`gL`). Objetos e listas não aparecem (`_L` devolve null). Exceção: na D9, `hL` esconde `ttfb_recurrent_issue`, `cache_cdn_issue`, `redirect_chain_issue`, `ssl_dns_issue`, `routing` e `m3_recommended`.
   - `recommended_decision` é traduzido por `$T`: keep "Manter", bonus "Bonificar", complement "Complementar", reconcile "Reconciliar", send_cs "Enviar ao CS", rebuild "Refazer", remove_markup "Remover marcação sem correspondência", fix_template "Corrigir no template", fix_pages "Corrigir páginas pontuais". **Valor fora dessa lista aparece cru** (ex.: D2 `generate`; D3 `create_linking_package` e `adjust_menu`) (dedução, pela lógica de `_L`).
3. **Execução:** bloco `cN`.
4. **Etapas `zL`:** só existem para a **D1 e a D3**. Cada etapa é desenhada por `VL`:
   - `VL` pega a primeira lista entre `achados`, `clusters` e `vereditos`; se não houver nenhuma, usa `urls`.
   - Com itens, mostra **"N achado(s)"** (amarelo); sem itens, **"sem problemas"**.
   - Dentro, lista os campos escalares da etapa e, quando não há itens, `motivo` ou "Nada a reportar nesta etapa.".
5. **Componente especial `NL[n]`:** D2 `PL`, D3 `VO`, D4 `YO`, D5 `qk`, D6 `oA`, D7 `FL`, D8 `UA`, D9 `Qj`, D10 `sj`. Cada um busca **um endpoint próprio**, por exemplo `/projects/:id/achados-de-html`, `…/achados-de-title-meta`, `…/achados-de-confianca`, `…/achados-de-pdf`, `…/achados-de-performance`, `…/achados-de-schema`, `…/achados-de-indexabilidade`, `…/achados-de-presenca-no-google`, `…/achados-de-captacao`, `…/achados-de-servidor` e `…/robots-txt`. **Esses retornos não estão na coleta.** Os campos que os componentes leem batem, pelo nome, com os de `detail`/`output` da análise (dedução).
6. **"Detalhes técnicos: como foi apurado"** (`HL`): etapas de IA com tempo e **custo em US$** ("Custo de IA desta auditoria").

**Divergência transversal:** a RN-73 proíbe mostrar custo de API na interface, mas `HL` mostra "US$ …", e o `detail` da D1 traz `custo`, `modelo` e `tokens` nas etapas 3 e 5.

**Trava do estudo (RN-88), como aparece hoje:**
- No topo da página (`TV`): "**Auditoria travada pelo Estudo.** A Dimensão 1 encontrou problema crítico no estudo (auditoria de MM/AAAA). As demais dimensões ficam bloqueadas até o estudo ser refeito no MPI Plus e a Dimensão 1 ser reexecutada sem crítico."
- Em cada dimensão de 2 a 10: a premissa `estudo_travado` ("Estudo sem problema crítico (RN-88)") fica não-ok. A linha então mostra "Faltam premissas", e o corpo mostra "Falta para esta dimensão rodar:" com a lista (`cN`). Não há um texto próprio de "bloqueada pelo estudo" dentro da dimensão.
- No resumo, a saúde mostra a legenda "parcial — bloqueado no Estudo".
- Visto nos dados: análise 2389/698 (`study_locked: true`, D1 `blocks_audit: true`, nota 0). Nenhuma dimensão de 2 a 10 aparece nessa análise.

**Premissas do projeto 30** (`projects_30_dimension_runs_premissas_dimension_N.json`): todas com `pode_rodar: true`. Premissas opcionais não-ok vistas: D8 `dimensao_5`; D9 `sentinela` ("Sem noites medidas: a recorrência não pode ser confirmada e o resultado fica no máximo como oscilação.") e `dimensao_5`.

---

## D1 · Estudo / Auditoria MPI

**O que a regra pede (RN-112):** audita o estudo do MPI Plus contra briefing, metodologia, pacote contratado e páginas reais (FireCrawl). A saída é uma decisão: manter, bonificar, complementar, reconciliar, enviar ao CS ou refazer. Nada é automático. **RN-88:** o estudo crítico trava as dimensões 2 a 10. O PRD (critério 1) define crítico como "score abaixo de 50%".

### Etapas nos dados

Iguais nas 7 análises com D1. Títulos de `zL[1]`.

| Chave | Título no homolog | TOTAL avaliado | O que é PROBLEMA | DETALHE possível | "Sem problemas" |
|---|---|---|---|---|---|
| `etapa1_presenca` | Palavra-chave no H1 e no title | `palavras_avaliadas` (ex.: 40 no 30/1774; 529 no 2389) | `achados[]` (ex.: 26 no 30/1774; 527 no 2389/698) | Por `cobertura[].situacao`: `parcial` / `apenas_url` / `sem_pagina` / `completa`. Ex. 30/1774: "25 parciais · 1 só na URL"; 2389/1775: "27 sem página · 3 só na URL". Dentro de "parcial", `presente_no_h1` / `presente_no_title` dizem o que falta | `achados` vazio; todas `completa` (16, 2380, 30/697) |
| `etapa2_clusters` | Títulos e H1 duplicados | não há campo de total na etapa; o protótipo usa `output.paginas_auditadas` (ex.: 38) | `clusters[]` | `grupos_por_h1`, `grupos_por_title` | `clusters` vazio, com `motivo` "Nenhum title ou H1 se repete literalmente…" (todas as 7) |
| `etapa3_canibalizacao` | Canibalização julgada por IA | `paginas_avaliadas` (ex.: 38; 498) | `achados[]` (= `casos`; ex.: 4; 50) | Por `achados[].acao`: `definir_canonical` / `consolidar_301`. Ex. 2389/1775: "36 definir canonical · 14 consolidar com 301". Cada achado tem `confianca` e `racional` | `achados` vazio, com `motivo` "O agente avaliou as paginas e nao encontrou disputa…" (2389/698) |
| `etapa2b_fora_estudo` | Páginas fora do estudo | não há total de páginas na etapa; há `institucionais_ignoradas` (ex.: 3) e, no 2380, `fora_do_contrato_ignoradas` | `fora_do_estudo` = tamanho de `urls[]` (ex.: 4; 17; 19) | só a lista de caminhos; não há tipos | `fora_do_estudo` 0 (não visto) |
| `etapa4_pacote` | Estudo × pacote contratado | `total_no_estudo` vs `pacote` (ex.: 40 de 40) | `violacao: true` (**sim/não**) e `excedente` | `excedente`, `bonificadas` / `limite_de_bonus`, `teto_pct` | `violacao: false`, `excedente: 0` (todas as 7) |
| `etapa5_aderencia` | Aderência ao briefing | `categorias_avaliadas` (ex.: 30; 0 no 2380 e no 2389) | `achados[]` = `lacunas` (ex.: 6 no 30/1774) | Por `achados[].severidade` (`ALTA`, `CRITICA`) e `tipo_lacuna`; cada um traz `evidencia_briefing` × `evidencia_estudo` | `lacunas: 0` com `motivo`. Ex. 16: "avaliou 27 categoria(s)… e nao encontrou lacuna". **Atenção:** 2380 e 2389 têm 0 lacunas porque "O briefing não tem categoria classificada para comparar com o estudo." Isso não é "sem problemas", é **não avaliado** |

### Campos do `detail` de resumo (rótulo do `mL`)

- `adherence_score` "Aderência"
- `briefing_gaps` "Lacunas de briefing"
- `keywords_without_page` "Palavras sem página"
- `pages_outside_study` "Páginas fora do estudo"
- `cannibalization_cases` "Casos de canibalização"
- `package_violation` "Viola o pacote"
- `recommended_decision` "Decisão sugerida" (vistos: `complement` → "Complementar"; `rebuild` → "Refazer", no 2389/698)

O `output` traz `paginas_auditadas`, `palavras_no_estudo`, `pacote_contratado`, `principais` e `crawl_task_id` (sem rótulo próprio no `mL`; não aparecem no homolog, pois `JL` só lê `detail`).

### Estados

| Estado | Onde |
|---|---|
| Com apontamentos, atenção | **Visto:** 16/1773 (60), 30/1774 (55), 30/697 (60), 30/5 (55), 2380/1777 (60), 2389/1775 (64,9) |
| Crítica + trava (RN-88) | **Visto:** 2389/698. Nota 0, `blocks_audit: true`, `study_locked: true`, decisão `rebuild`; 526 de 529 palavras sem página e só 6 páginas auditadas (provável varredura incompleta, dedução). Código: etiqueta "Trava auditoria" (`JL`) e faixa `TV` |
| Tudo certo (OK) | Não visto |
| Execução falhou | **Visto:** 30 (out/2026, "attempted too many times"); 2389 (set/2026, 5 falhas: "O fluxo 'dim1-crawl-disparar' não concluiu."). Código: "Última execução falhou" |
| Interrompida | **Visto:** 2389 (set/2026) |
| Faltam premissas | Só no código. As premissas da D1 são `website`, `dataforseo` e `hard_stop_posicionamento` (projeto 30) |

Formas de rodar (código `aN`): "Reavaliar sem varredura" e "Rodar com nova varredura" (cobrada pelo DataForSEO).

### Divergências

- A RN-112 cita "7 etapas" e o texto da execução diz "As 7 etapas da Dimensão 1", mas os dados e o `zL[1]` têm **6**.
- **O protótipo atual (`ETAPAS_AUDITORIA`) erra o detalhe da `etapa1_presenca`.** As palavras `sem_pagina` entram em `achados` com H1 e title falsos, e o protótipo as conta como "sem a palavra no H1 e no title". O certo é separar por `cobertura[].situacao`.
- A `etapa5_aderencia` com briefing sem categorias dá "sem problemas" no homolog (`VL` não acha itens). O correto seria "não avaliada".
- A `etapa4_pacote` sempre mostra "sem problemas" no `VL`, mesmo com `violacao: true`, porque não há lista (dedução pela lógica de `VL`).
- O PRD fala em crítico "abaixo de 50%". Nos dados, a única crítica tem nota 0. O corte real não está nos dados.

### Encaixe no padrão

**Funciona.** Ressalvas: a `etapa4_pacote` é sim/não (problema = "excede o pacote em N"), e a `etapa2_clusters` não tem total próprio.

---

## D2 · Conteúdo / Imagem / GEO

**O que a regra pede (RN-113):** audita o conteúdo de todas as páginas MPI elegíveis contra o padrão da SERP da palavra-alvo e decide: manter, ajustar, complementar, refazer, gerar novo ou aguardar maturação. Gerar e refazer só depois do clique humano.

### Blocos nos dados

`details` tem `por_palavra`, `title_meta`, `confianca` e `pdf`. A análise 30/697 (setembro) tem só `por_palavra`. O homolog (`PL`) mostra **só** "Title e meta description", "Autoria e confiança" e "Conteúdo preso em PDF". O `por_palavra` só aparece em "Detalhes técnicos" (`GL`: decisão e cobertura por palavra) e nas ações (dedução).

| Chave | Título no homolog | TOTAL avaliado | O que é PROBLEMA | DETALHE possível | "Sem problemas" |
|---|---|---|---|---|---|
| `por_palavra` | sem título (não há bloco no `PL`) | `output.palavras_avaliadas` (ex.: 31; 40; 150) | `output.criticas` (ex.: 27; 38; 134). Bate nos 4 casos com **`cobertura_semantica` < 60** (dedução) | Por `decisao_recomendada`: `complementar` / `gerar_novo` / `ajustar` / null. Ex. 30/1774: "28 gerar novo · 10 complementar · 2 ajustar". Também: `projeto_presente` (está na SERP?) e `lacunas[].severidade` (critica/alta/media/baixa) | não visto (`criticas` 0) |
| `title_meta` | Title e meta description | `paginas_avaliadas` (ex.: 38; 63; 166) | `paginas_com_achado` (ex.: 16; 17) | `contagem`: `title_acima` / `title_ausente` / `description_acima` / `description_ausente`. Ex.: "16 title acima do limite". Limites em `limites` (60/160) | `paginas_com_achado: 0` (16). Código: "Nenhuma página com title ou meta description fora do limite" |
| `confianca` | Autoria e confiança | `paginas_avaliadas` de `paginas_informativas_total` (ex.: 2 de 2) | `achados[]` (ex.: 1; 2) | `contagem`: `sem_autor` / `sem_fontes`; `tema_sensivel`; `pagina_sobre.encontrada` | `achados` vazio. Código: "Nenhuma página com problema". **Atenção, 2380:** 0 de 0 páginas informativas e `severidade: warning` |
| `pdf` | Conteúdo preso em PDF | `total_inventariados` (PDFs achados; ex.: 0; 1) e `paginas_lidas` | `relevantes` (ex.: 1 no 30/1774) | `contagem`: `trafego_google` / `linkado_no_corpo` / `casa_palavra`; também `quebrados[]` e `nao_verificados` | `total_inventariados: 0`. Código: "Nenhum PDF encontrado" / "Nenhum PDF com conteúdo relevante" |

### Campos do `detail` de resumo (nenhum tem rótulo no `mL`; o homolog mostra o nome técnico)

- `semantic_coverage` (ex.: "20.58")
- `intent_match` (sempre null)
- `missing_topics` (ex.: 62)
- `missing_entities` (sempre 0)
- `pages_evaluated` (ex.: 40)
- `broken_images` (0)
- `images_to_webp` (0)
- `image_score` (null)
- `has_geo_faq_block` (false)
- `recommended_decision`: sempre `generate`, que não está no `$T` e aparece cru

O `output` traz `criticas`, `palavras_avaliadas` e `palavras_presentes`.

### Estados

| Estado | Onde |
|---|---|
| Crítica | **Visto:** 16 (45), 30/1774 (20,58), 30/697 (53,68), 30/5 (55,49), 2380 (16,09); causa raiz em 16, 30/1774, 30/697 e 2380 |
| Bloco com e sem achados | **Visto:** `title_meta` 0 (16) e 16 (30); `pdf` 0 e 1 |
| Execução falhou | **Visto:** 2380, "Tempo total esgotado (6h)"; interrompida 2× (2380) |
| Bloco indisponível | Só no código (`XO`, `rk`, `yk`): "Este projeto ainda não tem varredura concluída.", "A checagem falhou nesta execução; a Dimensão 2 concluiu sem ela.", "O projeto não tem domínio cadastrado…", falhas do Search Console no PDF ("gsc-sem-acesso", "cota-esgotada"…), "Classificação parcial: …" |
| Resposta direta (GEO) | **Visto:** `resposta_direta.status` = `nao_avaliavel` em quase tudo, com motivo "agente-nao-informou"; `nao_responde` em 1 (2380). Código (`yM`): "Responde direto", "Responde, mas não de forma direta", "Não responde", "Não avaliado" |
| OK | Não visto |

### Divergências

- A RN-113 lista as decisões manter, ajustar, complementar, refazer, gerar novo e aguardar maturação. Nos dados aparecem só `complementar`, `ajustar`, `gerar_novo` e null (16 palavras sem página no 2380).
- Os campos de imagem (`broken_images`, `images_to_webp`, `image_score`) e GEO (`has_geo_faq_block`) estão sempre zerados ou nulos: a parte "Imagem/GEO" do nome não tem dado.
- O bloco central da regra (comparação com a SERP por palavra) não tem bloco na dimensão aberta do homolog.
- Rótulos em inglês no topo, porque falta `mL` para a D2.

### Encaixe no padrão

**Funciona** para os 4 blocos. O `por_palavra` precisa de uma linha nova ("Conteúdo × SERP": N palavras avaliadas, N com cobertura baixa, detalhe por decisão).

---

## D3 · Arquitetura MPI / Silo / Linkagem

**O que a regra pede (RN-114):** monta a arquitetura esperada (pilar, variações, laterais) a partir do estudo e compara com os links reais. Valida link para o pilar, linkagem lateral, páginas órfãs, links quebrados, âncoras, cabeçalho e rodapé, profundidade e páginas fora do estudo. Nada é publicado automaticamente.

### Etapas nos dados

Títulos de `zL[3]`.

| Chave | Título no homolog | TOTAL avaliado | O que é PROBLEMA | DETALHE possível | "Sem problemas" |
|---|---|---|---|---|---|
| `etapa1_universo` | Páginas das palavras contratadas | `paginas_no_universo` (ex.: 30; 125) | `palavras_sem_pagina` (0 em todos) | — | `palavras_sem_pagina: 0` (todos) |
| `etapa2_grafo` | Mapa de links por camada | `paginas_lidas` (ex.: 30) | **não é problema, é medição**; no máximo `paginas_nao_verificadas[]` | `links_por_camada`: contextual / nav / header / footer / aside / breadcrumb. Ex. 16: "6 de corpo · 1260 de menu…" | — |
| `etapa3_sem_entrada` | Sem entrada dentro do MPI | universo (`etapa1.paginas_no_universo`) | `total` = `achados[]` (ex.: 24 de 30; 125 de 125) | Por achado: `entradas_so_por_template` (ex.: 29), `entradas_fora_universo`, `exemplos_de_template[].layer` | não visto |
| `etapa4_so_template` | Ligadas só por menu ou rodapé | universo | `paginas_so_por_template` (ex.: 24; 125) | `pares_so_por_template` × `pares_com_link_contextual` (ex.: 24 × 6); `sem_saida_contextual[]` | não visto |
| `etapa5_profundidade` | Profundidade de cliques | universo | `inalcancaveis[]` (ex.: 30 de 30; 125 de 125) e `caminho_fora_do_universo` | `por_nivel[]` (vazio em todos) | **não julgada**: `julgada: false`, com `motivo` "A profundidade máxima aceitável não está cadastrada na régua da dimensão… (RN-122)" |
| `etapa6_quebrados` | Links quebrados | `destinos_nao_verificados` (ex.: 1; 2) é o que não deu para checar | `total` (0 em todos), `amostra[]`, `paginas_de_origem[]` | — | `total: 0` (todos) |

### Campos do `detail` de resumo (rótulo `mL`)

- `orphan_pages` "Sem entrada dentro do MPI"
- `broken_links` "Links quebrados"
- `variations_without_pillar_link` "Variações sem link para o pilar" (sempre null)
- `pages_outside_linking_rule` "Páginas fora da regra de linkagem"
- `pillar_structure_ok` "Estrutura de pilar íntegra" (sempre false)
- `max_depth` "Profundidade máxima (cliques)" (null)
- `recommended_decision`: `create_linking_package` (16, 30) ou `adjust_menu` (2380), nenhum dos dois no `$T`

O `output` traz `links_de_corpo`, `links_de_template`, `paginas_lidas`, `paginas_sem_html`, `paginas_no_universo` e `palavras_sem_pagina`.

### Estados

| Estado | Onde |
|---|---|
| Crítica com nota 0 | **Visto:** 16, 30/697, 2380 (todos 0) |
| Componente especial (`VO`/`LO`/`HO`) | Só no código. Filtro "Entre contratadas / Linkagem de corpo / Menu e blocos"; resumo "links de corpo · páginas que recebem link de corpo · links de menu e blocos"; vazio "Nenhum link de corpo entre as páginas do universo MPI" + "Toda a linkagem hoje é por menu, rodapé ou bloco automático."; "Não verificadas: O HTML desta página não pôde ser lido…"; aviso "Informativo: não entra na nota nem na severidade da Dim 3" |
| Plano de linkagem (`gM`/`hM`) | Só no código: "páginas sem link de corpo · com origem sugerida · com texto já escrito (só linkar)", "Confirme antes de aplicar." Aparece no detalhe da ação (dedução) |
| OK, sem dado | Não visto |

### Divergências

- **Bug de leitura no homolog:** `VL` só conta `achados`/`clusters`/`vereditos`/`urls`. Por isso, `etapa4_so_template` (24 páginas), `etapa5_profundidade` (30 inalcançáveis) e `etapa6_quebrados` (`amostra`) mostram **"sem problemas"** mesmo com problema (dedução pela lógica de `VL` × dados).
- O `mL` tem o rótulo `paginas_inalcancaveis`, mas o campo nos dados é `inalcancaveis`.
- A RN pede pilar, variações, laterais e âncoras. `variations_without_pillar_link` é sempre null e `pillar_structure_ok` sempre false: o estudo não traz o pilar (o código `gM` diz "o estudo do MPI Plus não traz qual página é o pilar do silo").
- A profundidade não é julgada (falta régua, RN-122).

### Encaixe no padrão

**Parcial.** Funciona para `etapa3`, `etapa4`, `etapa6` e `etapa1`. A `etapa2` é medição (mostrar como informação, sem etiqueta). A `etapa5` precisa de um estado "medida, não julgada".

---

## D4 · W3C / Validação Estrutural de HTML

**O que a regra pede (RN-115):** valida o HTML pelo W3C, sem IA. Agrupa erros por página, componente ou modelo e classifica por impacto e recorrência. Erro isolado vira ação pontual; erro recorrente vira macroatividade de modelo; aviso leve só é exibido.

### Checagens nos dados

`details.grupos[]`: cada grupo é um tipo de achado. Campos: `severidade` (critical/warning/info), `tipo` (error/info), `origem` (template/pagina), `categoria`, `gera_acao`, `motivo_sem_acao`, `paginas_afetadas`, `ocorrencias`, `mensagem` (em inglês, do validador) e `evidencia` (linha, coluna, trecho).

| Linha possível | TOTAL avaliado | O que é PROBLEMA | DETALHE possível | "Sem problemas" |
|---|---|---|---|---|
| Validação do HTML (uma linha) ou uma linha por severidade | `output.paginas_avaliadas` (ex.: 38; 64) | `output.paginas_com_acao` (ex.: 38; 64) | Por grupo: `severidade` × `origem`. Ex. 30/697: "2 críticos de página isolada · 2 avisos (1 de template) · 1 cosmético só exibido". Por categoria (`qO`): quebra a renderização / afeta a leitura pelo buscador / estrutura do documento / hierarquia de títulos / acessibilidade / cosmético | `paginas_sem_achado` = avaliadas. Código: "O validador não encontrou nenhum problema nas páginas avaliadas" |

### Campos do `detail` de resumo (rótulo `mL`)

- `pages_evaluated` "Páginas validadas"
- `pages_unavailable` "Páginas que não deu para validar"
- `errors_total` "Erros do validador (ocorrências)"
- `warnings_total` "Avisos do validador (ocorrências)"
- `critical_errors` "Ocorrências de impacto crítico"
- `template_level_error` "Tem erro de template"
- `pages_affected` "Páginas com algum achado"
- `pages_with_critical_error` "Páginas com erro crítico"
- `error_classification` é objeto e não aparece

O `output` tem rótulo para tudo: `paginas_sem_achado`, `acoes_de_template`, `acoes_pontuais`, `grupos_so_exibidos`, `nota`, `faixa_ok` (90), `faixa_critica` (60), `base_da_nota` (`sem_acao`).

### Estados

| Estado | Onde |
|---|---|
| Crítica 0 | **Visto:** 16 (0 erros críticos, mas 1 erro de template em 38 páginas) e 30/697 (8 ocorrências críticas em 1 página) |
| Achado "só exibido" | **Visto:** cosmético, `motivo_sem_acao: categoria-sem-acao`. Código: "só exibido", "Não gera tarefa: aviso em poucas páginas para ser recorrente.", "O impacto principal deste achado é da Dimensão N." (`dimensao_dona`, sempre null nos dados) |
| Sem dado | Só no código (`KO`): "O validador de HTML não respondeu.", "Este projeto ainda não tem varredura concluída.", "Nenhuma varredura tem HTML no disco — o provedor guarda o HTML bruto por 7 dias.", "A varredura não tem página HTML que responda 200.", "Nenhuma página pôde ser avaliada." |
| Nenhum achado gera tarefa | Só no código: "Nenhum achado gera tarefa nesta execução" |
| OK | Não visto |

### Divergências

- A RN-115 diz que "qualquer erro é crítico" deixou de ser a regra padrão. No projeto 16, porém, um único erro de severidade **aviso** no template tirou todas as 38 páginas de "limpa" e deu **nota 0 / crítica** (`base_da_nota: sem_acao`, `faixa_critica: 60`).
- As mensagens do validador vêm em inglês.

### Encaixe no padrão

**Funciona**, por grupo ou por severidade. Total = páginas validadas; problema = páginas com tarefa; detalhe = tipos.

---

## D5 · PageSpeed / Performance Front-end

**O que a regra pede (RN-116):** PageSpeed por URL, celular e computador, nas páginas MPI elegíveis. Agrupa problemas recorrentes por modelo e gera ação pontual ou macroatividade. A IA só traduz. Servidor e TTFB vão para a D9. Imagem de conteúdo é cruzada com a D2.

### Checagens nos dados

| Linha possível | TOTAL avaliado | O que é PROBLEMA | DETALHE possível | "Sem problemas" |
|---|---|---|---|---|
| Páginas medidas | `output.paginas_medidas` de `output.total_elegivel` (ex.: 100 de 125, `truncado_no_teto: true`, no 2380) | `output.paginas_abaixo_da_regua` (ex.: 6 no 2380), régua `corte_de_score` 80 | Por `details.paginas[].faixa`: ok / ajuste / otimizar / crítica (`output.paginas_ajuste`, `paginas_otimizar`, `paginas_criticas`). Ex. 2380: "6 para ajuste pontual". Mais `paginas_com_metrica_ruim` (5) por `cwv_ruim` | `paginas_abaixo_da_regua: 0` (16, nota 100) |
| Oportunidades | `detail.opportunities[]` = tipos de achado (`output.achados`: 9) | `gera_acao: true` | Por `categoria`: css-js / imagem / fonte / layout / cache / servidor / terceiro. Por `origem`: template / página. Ex. 16: "4 CSS e JS · 2 estabilidade visual · 1 cache · 1 imagens · 1 fontes", todos de template | — |

### Campos do `detail` de resumo (rótulo `mL`)

- `urls_evaluated` "Páginas medidas"
- `urls_unavailable` "Páginas que não deu para medir"
- `urls_eligible` "Páginas do universo MPI"
- `avg_score_mobile` "Nota média no celular"
- `avg_score_desktop` "Nota média no computador"
- `urls_below_threshold` "Páginas abaixo da régua"
- `critical_urls` "Páginas críticas"
- `template_issue` "Tem problema de template"
- `core_web_vitals` e `opportunities` são listas e não aparecem

### Estados

| Estado | Onde |
|---|---|
| OK, nota 100, sem página abaixo | **Visto:** 16. Mas com 9 macroatividades de template geradas |
| OK com páginas abaixo da régua | **Visto:** 2380 (98; 6 em ajuste; truncado no teto) |
| Pulada, sem dado | **Visto:** 30/1769: `status: skipped`, `score` null, `output.motivo: todas-as-paginas-indisponiveis`, 37 sem medição. Texto: "Nenhuma página pôde ser medida — verifique a cota da chave do PageSpeed." Código: "Sem dado para auditar (…)." |
| Truncado no teto | **Visto:** 2380. Código: "O site tem mais páginas no estudo do que o teto por execução — a leitura acima é de uma parte dele." |
| Achado de outra dimensão | Só no código: "É problema da Dimensão N — a tarefa nasce lá, não aqui." (`encaminhados` 0 nos dados) |
| Ainda não rodou | Só no código: "A Dimensão 5 ainda não rodou neste projeto." |
| Página crítica, dimensão crítica | Não visto |

### Divergências

- Uma dimensão **OK com nota 100** gera 9 macroatividades (16): verde no resumo, mas com tarefas.
- No 30/1769, a D5 pulada tem `severity: warning`.
- A RN fala em M3 para servidor (anulado pela GM-427). O código só encaminha para "Dimensão N".

### Encaixe no padrão

**Funciona**, com duas linhas: páginas e oportunidades.

---

## D6 · Schemas JSON-LD / Dados Estruturados

**O que a regra pede (RN-117):** valida o JSON-LD por URL elegível: presença, tipo correto, validade técnica, propriedades obrigatórias, duplicidade e conflito. A IA não julga validade. Bloqueia schema spam.

### Checagens nos dados

`details.grupos[]` por `codigo`, com `tipo_schema`, `severidade`, `origem`, `acao` (inserir/corrigir), `gera_acao` e `paginas_afetadas`; e `details.paginas[]` com `codigos[]`.

| Linha possível | TOTAL avaliado | O que é PROBLEMA | DETALHE possível | "Sem problemas" |
|---|---|---|---|---|
| Schemas (uma linha, ou uma por código) | `output.paginas_avaliadas` (ex.: 31; 126) de `total_elegivel` | `output.paginas_com_acao` (31; 126) | Por `codigo` (rótulos `Qk`): Schema obrigatório ausente / Tipo errado / JSON-LD inválido / Propriedade obrigatória ausente / Propriedade recomendada ausente (só exibido) / URL relativa / BreadcrumbList incoerente / Duplicados ou conflitantes / Risco de spam / Contato divergente. Ex. 16: "7 tipos de schema obrigatório ausentes (Organization, LocalBusiness, WebSite, WebPage, Service, ItemPage, BreadcrumbList) · 1 propriedade obrigatória ausente · 3 recomendadas (só exibido)" | `paginas_sem_achado` = avaliadas. Código: "Nenhum problema de schema nas páginas avaliadas" |

### Campos do `detail` de resumo (rótulo `mL`)

- `urls_evaluated` "Páginas medidas" (rótulo herdado da D5)
- `missing_required_schema` "Páginas com schema obrigatório ausente"
- `invalid_jsonld` "Páginas com marcação inválida"
- `wrong_type` "Páginas com tipo de schema errado"
- `conflicting_or_duplicate` "Páginas com schema conflitante"
- `schema_spam_risk` "Risco de schema spam"
- `template_issue` "Tem problema de template"
- `recommended_decision` `fix_template` → "Corrigir no template"

### Estados

| Estado | Onde |
|---|---|
| Crítica 0 | **Visto:** 16, 2380 |
| Briefing indisponível | **Visto:** 2380 (`briefing_indisponivel: true`). Código (`aA`, "O que a nota não cobre:"): "O briefing do MPI Plus não respondeu: a checagem de tipo (serviço × produto) ficou de fora." |
| Outras ressalvas | Só no código: páginas com pouco texto, "A home não foi encontrada na varredura…", truncado no teto, HTML não é o da varredura mais recente, formato só microdata/RDFa, casca de SPA |
| Sem dado | Só no código: sem varredura, sem HTML no disco, nenhuma página avaliável |
| OK | Não visto |

### Divergências

- No 16, `invalid_jsonld: 30` / `marcacao_invalida: 30`, mas nenhum grupo tem código `jsonld_invalido`: o número do topo não bate com a lista.
- O rótulo de `urls_evaluated` diz "Páginas medidas" (vem da D5), quando aqui é "avaliadas".

### Encaixe no padrão

**Funciona.**

---

## D7 · Sitemap / Robots / Indexabilidade Técnica

**O que a regra pede (RN-118):** não usa o MPI Plus. Verifica sitemap.xml, robots.txt, status HTTP, canonical, noindex, URLs quebradas, duplicadas ou redirecionadas, bloqueio de WebP, CSS e JS, e LLM.txt / AI Instructions. Bloqueio de página relevante é crítico; LLM.txt é aviso ou oportunidade.

### Checagens nos dados

Projeto 16 apenas.

| Chave | Título no homolog | TOTAL avaliado | O que é PROBLEMA | DETALHE possível | "Sem problemas" |
|---|---|---|---|---|---|
| `output.itens.points_indexable_pages` | "Páginas relevantes indexáveis" (`label`) | `details.achados.paginas.relevantes` (31) | relevantes não indexáveis (`detail.noindex_relevant_pages`, `bad_canonical`) | `problemas_por_pagina[].checagem`: noindex / canonical divergente / fora do sitemap / bloqueio no robots… Ex.: "1 fora do sitemap (aviso, só exibido)" | `earned` = `points` (4 de 4) |
| `points_robots` | "robots.txt acessível e sem bloquear arquivos" | 38 páginas | páginas que carregam arquivo bloqueado (32 de 38) | `problemas_do_site[]`: "62 arquivos (CSS, JS, fontes ou imagens) bloqueados no robots.txt", causa "Disallow: /inc/" | `earned` = `points` |
| `points_sitemap` | "Sitemap presente e limpo" | `sinais.sitemap.urls_declaradas` (42) | problemas de limpeza (0) | URL quebrada, duplicada, com parâmetro, de outro domínio, canonical… (`vA`) | `precisa_de_limpeza: false` |
| `points_links` | "Links e URLs íntegros" | 42 URLs verificadas | com erro ou redirect (0) | quebradas / duplicadas | "0 de 42…" |
| `points_ai_bots` | "Robôs de IA liberados" | `ai_bots.resumo.citacao_total` (7) | citação bloqueados (0) | citação × treino (`ai_bots.robos[]`, 15 robôs) | "7 de 7 … liberados" |
| `points_llms_txt` | "llms.txt" | — | — | — | **não avaliado** (`evaluated: false`, "llms.txt não verificado.") |

Cada item traz `label`, `detail` (frase pronta), `earned`, `points` e `evaluated`. O homolog os mostra em "Nota por item" (`bN`, nas etapas da execução), com seções `xN[7]`: "Robots" e "Sitemap".

### Campos do `detail` de resumo (sem rótulo no `mL`; o homolog mostra o nome técnico)

- `sitemap_accessible` (true)
- `robots_accessible` (true)
- `noindex_relevant_pages` (0)
- `broken_urls` (0)
- `duplicate_urls` (0)
- `bad_canonical` (0)
- `blocks_critical_assets` (**true**)
- `llm_txt_present` (false)

O componente `IA`/`FA` dá rótulos próprios: "páginas relevantes", "sem problema", "relevantes com noindex", "URLs quebradas", "URLs duplicadas", "canonicals divergentes", "assets bloqueados".

### Estados

| Estado | Onde |
|---|---|
| OK 87,37 com 1 problema do site (`severidade: action`, gera tarefa) e 1 aviso só exibido | **Visto:** 16 |
| Etapa da execução falhou com resultado OK | **Visto:** 16, etapa `assets` `failed`, e uma execução anterior falhou ("Erro inesperado…") |
| Severidades por achado | Só no código: "Crítico", "Ação técnica" (visto), "Aviso" (visto), "Oportunidade" |
| "A nota é alta, mas um problema do site deixa a dimensão crítica." | Só no código |
| robots.txt ao vivo (`pM`/`uM`) | Só no código: Liberado / Bloqueia o site inteiro / Ausente / Recusou a leitura (429) / Negou a leitura (403) / Inválido (HTML) / Redirecionamentos demais / Erro de servidor / Não apurado |
| Sem dado | Só no código: "O site não respondeu ao robots.txt nem ao sitemap…" |
| Crítica | Não visto |

### Divergências

- `llm_txt_present: false` aparece como "Não" no topo, mas `llms_txt.verificado: false`: não foi verificado, o que não é o mesmo que "ausente".
- A RN cita "AI Instructions". Nos dados há robôs de IA (citação × treino), não AI Instructions.
- `blocks_critical_assets: true` com severidade geral OK.

### Encaixe no padrão

**Funciona**, por item de pontos: total e problema vêm na frase `detail`, mas não em campos numéricos separados (só na frase). Para o detalhe, cruzar com `problemas_do_site` / `problemas_por_pagina` pela `checagem`. O item llms.txt precisa do estado "não avaliado".

---

## D8 · Search Console / Presença no Google

**O que a regra pede (RN-119):** usa o Google Search Console (indexação, cobertura, consultas, cliques, CTR, Core Web Vitals reais), cruzando com FireCrawl e o relatório do MPI Plus. SemRush para backlinks tóxicos, com revisão humana. Bloqueio, canonical e noindex são da D7; performance, da D5; servidor, da D9; conteúdo sem tração, da D2.

### Subchecagens nos dados

Em `output.subchecagens` e `details.subchecagens`, cada uma com `situacao`, `motivo`, `achados` e `contadores`. Nomes do código `LA`.

| Chave | Título no homolog | TOTAL avaliado | O que é PROBLEMA | DETALHE possível | "Sem problemas" |
|---|---|---|---|---|---|
| `8A` | Indexação e canonical | `contadores.paginas_inspecionadas` (31; 126; 38) | `not_indexed_relevant` + `coverage_errors` + `canonical_divergences` (ex.: 1 erro de cobertura no 30/1769) | Por `achados[].tipo`: `erro_de_cobertura` (crítico) / `nova_nao_indexada` (info, `em-maturacao`, 58 no 2380). Evidência: `cobertura` do Google | `achados: 0` (16): "Avaliada, sem achados." |
| `8B` | Impressões e CTR | páginas com dados (`details.8B.paginas[]`, 85 no 2380) | `achados` (21; 8; 19) | Por `tipo`: `ctr_baixo` / `queda_de_impressoes`. Ex. 16: "18 CTR baixo · 3 queda de impressões" | não visto |
| `8C` | Core Web Vitals reais | — | `urls_bad_cwv` (0) | — | `achados: 0` (16, 2380) |
| `8D` | Backlinks | — | — | — | **adiada** em todos: `situacao: nao_avaliada`, `motivo: adiada`. Texto: "Ficou para uma história própria: a fonte (SemRush) ainda não está confirmada." |

### Campos do `detail` de resumo

O `mL` não tem rótulos. O componente `UA` dá rótulos próprios:
- `not_indexed_relevant` "Não indexadas"
- `coverage_errors` "Erros de cobertura"
- `canonical_divergences` "Canonical trocado"
- `impressions_drop_pct` "Variação das impressões" (ex.: "-15.70")
- `avg_ctr` "CTR médio"
- `urls_bad_cwv` "CWV reais ruins"
- `toxic_backlinks` (0)

O `output.resumo` traz `criticos`, `avisos` e `informativos`.

### Estados

| Estado | Onde |
|---|---|
| Atenção | **Visto:** 16, 2380 |
| Crítica e **causa raiz sem nota** | **Visto:** 30/1769 (`score` null, `is_root_cause: true`) |
| Subchecagem adiada | **Visto:** 8D em todos |
| Subchecagem não avaliada por dependência | **Visto:** 30/1769, 8C `dim5-nao-rodou`: "A Dimensão 5 não rodou neste mês — é dela que vêm os Core Web Vitals reais." |
| Achado só informativo (em maturação) | **Visto:** 2380. Código: "Página nova: o Google ainda pode estar processando. Sem tarefa por enquanto." |
| Sem dado do Google | Só no código: "Sem dado do Google (…)", "Dado indisponível: … Sem o Google, a Dimensão 8 fica fora do Score de Saúde neste ciclo.", "nenhuma-url-inspecionada", "sem-paginas-relevantes", "nada-avaliado", "erro-inesperado" |
| Ainda não rodou | Só no código |
| Interrompida | **Visto:** 16 (3×), 30 |
| OK | Não visto |

### Divergências

- `toxic_backlinks: 0` com a 8D adiada: o zero engana, porque não foi medido.
- No 30/1769, a 8C diz "Dimensão 5 não rodou neste mês", mas a D5 rodou em outubro (pulada, sem medição). O motivo é impreciso.
- Uma dimensão **sem nota** pode ser causa raiz (30/1769).

### Encaixe no padrão

**Funciona**, por subchecagem. Total = páginas inspecionadas ou com dados; problema = `achados` da subchecagem; detalhe por `tipo`; e estados "adiada" e "não avaliada (motivo)".

---

## D9 · Servidor / TTFB / Infraestrutura

**O que a regra pede (RN-120, reescrita em outubro pela GM-427):** a regra escrita ainda cita GTmetrix e M3, mas **a decisão de outubro tirou GTmetrix e M3** (a empresa tem DevOps interno) e cancelou o relatório diário ao DevOps (GM-428). Segue: resposta inicial/TTFB, cache e CDN, DNS, SSL, redirecionamentos, com Sentinela e PageSpeed de apoio. TTFB ruim isolado não basta; a decisão olha recorrência.

### Checagens nos dados

Projeto 16 apenas.

| Bloco | Título no homolog | TOTAL avaliado | O que é PROBLEMA | DETALHE possível | "Sem problemas" |
|---|---|---|---|---|---|
| `details.noites` + `recorrencia` | Noites do Sentinela | `noites_medidas` de `recorrencia.janela` (0 de 7) | `noites_lentas` acima de `limite_ms` (800); recorrente a partir de `minimo` (3) | por noite: `situacao` lenta / normal / sem_resposta / `sem_linha` | Código: "Servidor respondendo dentro do limite" (`normal`) |
| `details.paginas` | Páginas medidas | 10 (home + 9 MPI; "de 31 candidatas, cortadas no teto de 10") | página com `situacao` diferente de `medida`, ou TTFB alto | `origem` (Home / Apontada pela Dim 5 / MPI), `ttfb_ms` (ex.: 196), `desvios`, `compactacao`, `cache.sinal`, `cdn` | todas "medida" (16) |
| `details.achados` | Achados | — | `achados[]` (0) | `tipo`, `severidade`, `incidente_do_sentinela` | vazio (16) |
| `details.causas_provaveis` | Causa provável | — | — | `tipo` + `texto` | vazio. Código: "Causa não identificada pelos cabeçalhos." |

### Campos do `detail` de resumo

- `avg_ttfb_ms` "Tempo médio de resposta, páginas de agora" (151,80)
- `ttfb_recurrent_issue`, `cache_cdn_issue`, `redirect_chain_issue`, `ssl_dns_issue` e `routing` ficam **escondidos** (`hL`)

O `output` traz `classificacao_ttfb` (`sem_dado`), `decisao_recomendada` ("Aguardar mais noites de medição"), `encaminhamento` (null), `resumo.texto`.

### Estados

| Estado | Onde |
|---|---|
| **Sem dado de servidor: 0 noites medidas** | **Visto:** 16. `classificacao_ttfb: sem_dado`, mas `severity: ok`; etapa "historico" `skipped` |
| Recorrente / oscilação / normal | Só no código (`Uj`): "Problema recorrente", "Oscilação: revalidar", "Servidor respondendo dentro do limite" |
| Encaminhamento | Só no código: "Infraestrutura (DevOps)", "Hospedagem", "Revalidar" |
| Página sem resposta | Só no código: "Sem resposta (tempo esgotado)", "Endereço não encontrado", "Certificado inválido", "Conexão recusada", "Endereço bloqueado", "Não medida (tempo da execução acabou)", "Não medida (falha nossa na medição)" |
| Nenhuma página medida | Só no código: "nenhuma página respondeu a tempo…", "o servidor recusou a conexão em todas as páginas.", etc. |
| Já acompanhado pelo Sentinela | Só no código: "Já acompanhado pelo Sentinela desde …" |
| Ainda não rodou | Só no código: "A Dimensão 9 ainda não rodou neste projeto." |

### Divergências

- A RN-120 escrita (GTmetrix, M3) está desatualizada pela GM-427. O homolog segue a GM-427: não há GTmetrix e `m3_recommended` fica escondido.
- **"Sem dado" aparece como severidade OK**, com etiqueta verde (16).
- A noite com `situacao: sem_linha` não tem rótulo no código e cai em "sem medição".

### Encaixe no padrão

**Parcial.** As "Páginas medidas" encaixam (total 10, problema = lentas ou sem resposta). As "Noites" são uma medição com estado próprio ("0 de 7 noites medidas"). Sem nota.

---

## D10 · Captação e Qualidade de Leads

**O que a regra pede (RN-121):** diagnostica se os canais captam, salvam, entregam e qualificam leads: relatório × base de leads, formulário, WhatsApp, SendGrid, DNS e e-mail (MX, SPF, DKIM, DMARC), HTTP checker, tráfego e spam. Falha de formulário só alerta se houver formulário ativo; lead zerado é lido junto com tráfego e canais.

### Subchecagens nos dados

Projeto 16 apenas. Em `output.subchecagens`: `10A`, `10B`, `10D`, `10E` e `lead_zerado`, todas `avaliada`.

| Chave | Título no homolog | TOTAL avaliado | O que é PROBLEMA | DETALHE possível | "Sem problemas" |
|---|---|---|---|---|---|
| `10A` / `details.captacao` | Captação | `total` (43 leads) e `trafego` (170) no mês fechado | `achados` com `subchecagem: 10A` (ex.: `formulario_zerado`, crítico) | Por canal: formulário 0 × média 2; WhatsApp 43 × média 252; `queda_de_leads_pct`, `queda_acompanha_trafego` | Código: "Queda acompanha o tráfego… Sem achado." |
| `10E` / `details.qualidade` | Qualidade | `qualidade.total` (43) | `qualidade.spam` (43 = 100%) | `por_motivo`: duplicado / e-mail inválido / telefone inválido / fora do perfil. Ex.: "43 duplicados · 1 telefone inválido" | não visto |
| `lead_zerado` | Lead zerado | — | alerta aberto (`alerta_lead_zerado`) | `aberto_em` | null (16). Código: "Nenhum alerta aberto quando a Dimensão 10 rodou." |
| `details.site` + `paginas` | Site | `paginas_lidas` (31) | formulário ou botão com problema | por página: `formularios[]` (0 em todas), `whatsapp[].origem` widget/link, `situacao` (`nao_verificado` em todas) | Código: "Botão OK" |
| `10B`, `10D` | **sem rótulo no código** | — | — | — | `avaliada` |

### Campos do `detail` de resumo (sem rótulo no `mL`)

- `has_form` (true)
- `uses_whatsapp` (true)
- `whatsapp_cta_ok` (null)
- `leads_zeroed_with_traffic` (false)
- `total_leads` (43)
- `spam_leads` (43)
- `spam_pct` (100)

O `output` traz `mes_fechado` ("2026-10"), `conta_no_score` (true), `resumo` (2 críticos).

### Estados

| Estado | Onde |
|---|---|
| Crítica com 2 achados que geram tarefa | **Visto:** 16 |
| Fora do Score | Só no código: "Fora do Score — tráfego abaixo do mínimo da régua" / "sem dado neste ciclo"; "Não avaliável: … por regra, não se julga neste ciclo." |
| Cliente novo | Só no código: "Histórico curto (N meses): a queda só é julgada com 3 meses anteriores." |
| Dado indisponível | Só no código: relatório fora do ar, mês não gerado, sem contrato, leads ou tráfego indisponíveis, HTML ausente |
| Achado só no painel | Só no código: "O alerta de lead zerado já é o aviso…", "O problema pode estar na detecção do GM, não no site…" |
| Ainda não rodou | Só no código: "A Dimensão 10 ainda não rodou neste projeto." |
| Interrompida | **Visto:** 16 (1×) |

### Divergências

- `has_form: true` no topo, mas nenhuma das 31 páginas lidas tem formulário (`formularios` vazio). O código prevê esse caso (`formulario_nao_detectado`: "O problema pode estar na detecção do GM"), mas no 16 o achado gerado foi `formulario_zerado`.
- A RN pede SendGrid e DNS/e-mail (MX, SPF, DKIM, DMARC). **Não há nada disso nos dados nem no código da dimensão aberta.**
- `10B` e `10D` existem nos dados sem nome no código. Não há `10C`.
- 100% de spam por "duplicado" em leads de WhatsApp. O código avisa: "Leads de WhatsApp sem e-mail ou telefone, ou com o e-mail fixo da origem, não contam como spam, mas entram no total." Vale conferir com a PO.

### Encaixe no padrão

**Parcial.** 10A e 10E encaixam. "Site" é inventário (formulário e WhatsApp por página). 10B e 10D não têm o que mostrar além de "avaliada". Sem nota.

---

## Lacunas de dados (valeria procurar em outros projetos)

1. **D1 OK** (sem apontamento) e D1 com `violacao: true` no pacote (`etapa4_pacote`).
2. **D1 com briefing classificado e lacunas críticas** em mais de um projeto (só o 30 tem lacunas).
3. **Uma análise com trava (RN-88) que tenha D2–D10 com a premissa `estudo_travado` não-ok**, para ver "Faltam premissas" na prática.
4. **D2 OK ou atenção** (todas são críticas) e D2 com `title_ausente`/`description_ausente`, `sem_autor`, tema sensível e PDF quebrado.
5. **D3 com nota maior que 0**, com links quebrados (`etapa6_quebrados.total` > 0) e com profundidade julgada (depende da régua RN-122).
6. **D4 sem achados ou OK**, e D4 com "validador indisponível".
7. **D5 com páginas críticas ou "otimizar"** e D5 crítica; D5 com achado encaminhado à D2/D9 (`encaminhados` > 0).
8. **D6 OK** e D6 com spam, conflito, tipo errado ou contato divergente.
9. **D7 crítica** (robots bloqueando, sitemap ausente, noindex em página relevante) e D7 com llms.txt verificado.
10. **D8 com 8A crítica de verdade** (não indexadas relevantes, canonical trocado), D8 OK e D8 sem acesso ao Google.
11. **D9 com noites medidas**: recorrente (TTFB lento ≥ 3 de 7 noites), oscilação e normal; com causa provável e encaminhamento.
12. **D10 fora do score** (tráfego abaixo do mínimo), cliente novo, lead zerado com alerta aberto e botão de WhatsApp inválido; algum projeto que mostre o que são 10B e 10D.
13. **Qualquer dimensão "na fila" ou "rodando"**, e qualquer uma com "Faltam premissas" obrigatórias.
14. **Retornos dos endpoints `/achados-de-*`** (não estão na coleta): são eles que alimentam os componentes da dimensão aberta no homolog.

## Coleta complementar (18/11/2026): busca das lacunas na carteira do homolog

Varri a carteira inteira do homolog (2.403 projetos, `GET /projects`). **Só 7 têm auditoria com Score de Saúde:** 16, 30, 2380 (já coletados), 2388, 1779, 1722 e 829. Os quatro novos foram baixados para `mock-api/coleta/` (não versionado), com as análises, as execuções e os retornos de `/achados-de-*` (o 829 sem os achados, por tempo esgotado).

| Projeto · análise | Mês | Dimensões (nota · severidade) | O que acrescenta |
|---|---|---|---|
| 2388 · 1771 | out | 1: 65 Atenção · 2: 38 · 3: 0 · 4: 0 · **5: 19 Crítica** · 6: 0 · **8: OK** | D5 crítica; **D8 OK** |
| 1779 · 699 | set | 1: 60 · 2: 38 · 3: 0 · 4: 0 · **5: 0 Crítica** | D5 crítica (nota 0) |
| 1722 · 1770 | out | 1: 65 · 2: 41 · 3: 0 · 4: 0 · 5: 94 OK · 6: 0 · **7: 100 OK** · 8: Atenção · **10: Crítica** | **D7 tudo certo (100)**; mais uma D10 crítica |
| 829 · 696 | set | **1: 45 Crítica, trava** (`blocks_audit` e `study_locked` = true) · **3: 3,33 Crítica, causa raiz** | **Trava do estudo vista nos dados**; **D3 com nota acima de 0** |
| 829 · 1768 | out | 1: 55 · 2: 40 · 6: 0 · 7: 88 OK | — |
| 829 · 1776 | nov | 4: 0 · 5: 0 | — |

**Estados de execução vistos** (todas as execuções dos 8 projetos): concluída; falhou com "Nenhuma varredura ingerida para auditar. Rode uma varredura antes." (D1, 1722), "Tempo total esgotado (6h)" (D2, 2380) e "Erro inesperado na execução…" (D7, D8); interrompida manualmente (D1, D2, D7, D8, D10). **Nenhuma** execução na fila ou rodando.

**Divergência nova:** no 829 (set/2026), o estudo está travado (`study_locked = true`, D1 crítica com 45), mas a **D3 tem resultado e é a causa raiz**. Pela RN-88, as dimensões 2 a 10 deveriam estar bloqueadas. Pergunta para o dev: a D3 rodou antes da trava, ou a trava não está bloqueando?

**Lacunas que continuam abertas (não existem em nenhum projeto do homolog):**
1. **D9 com noites medidas.** A carteira inteira tem `server_status_counts` zerado (recorrente 0, oscilação 0, sem dado 0, normal 0); a única D9 rodada (projeto 16) tem "0 noites medidas". Os estados recorrente, oscilação e normal só existem no código.
2. **Uma dimensão de 2 a 10 mostrada como "bloqueada pelo estudo".** O 829 tem a trava, mas a única outra dimensão do mês (D3) aparece com resultado.
3. **"Tudo certo"** na D1, D2, D4 e D6: nenhum projeto tem. Usar os textos de estado vazio do código.
4. **D5 com páginas críticas na lista de achados** e **D7 crítica**: ainda não vistas (a D5 crítica do 2388 e do 1779 precisa ser conferida nos achados).
5. **Execução na fila ou rodando**: só no código.
