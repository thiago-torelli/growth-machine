# Guia das 10 dimensões do Prontuário

_Feito em 16/11/2026, a partir do código do homolog (`index-CPn6XJJt.js`) e dos dados reais do projeto 30. Serve para entender **o que cada dimensão traz** antes de desenhar._

## O que toda dimensão tem (vem da API)

| Campo | Na API | Exemplo (projeto 30) |
|---|---|---|
| Número e nome | `dimension`, `name` | 2 · Conteúdo / Imagem / GEO |
| Nota de 0 a 100 | `score` | "20.58" → mostrada como **21** |
| Severidade | `severity`: `critical` (Crítica) · `warning` (Atenção) · `ok` (OK) | critical |
| Situação | `status`: `critical` · `action_suggested` · `skipped`… | critical |
| É a causa raiz? | `is_root_cause` (só uma por ciclo; é a "pior" dimensão do ciclo) | true na D2 |
| Trava a auditoria? | `blocks_audit` | false |
| Detalhe | `detail` (campos variam por dimensão) | — |

As execuções vêm de `GET /projects/:id/dimension-runs` e trazem a situação da última execução (na fila, rodando, concluída, falhou, interrompida), o mês, a data, quem rodou e o resultado (nota e severidade).

**Atenção:** a análise do ciclo só traz as dimensões que rodaram **naquele ciclo**. No projeto 30 (nov/2026), só a D1 e a D2. A D3, a D4, a D5 e a D8 rodaram em meses anteriores, mas o homolog as mostra **vazias**. A D6, a D7, a D9 e a D10 nunca rodaram.

## O que cada dimensão mostra quando é aberta

| Dim | Nome | O que avalia (em palavras simples) | O que aparece aberta | Projeto 30 (última execução) |
|---|---|---|---|---|
| 1 | Estudo / Auditoria MPI | Se o estudo de palavras-chave combina com o site e o briefing | 6 etapas: palavra-chave no H1/title, títulos duplicados, canibalização (IA), páginas fora do estudo, estudo × pacote, aderência ao briefing | nov · **55** · Atenção |
| 2 | Conteúdo / Imagem / GEO | Qualidade do conteúdo para cada palavra-chave | Title e meta description; autoria e confiança; conteúdo preso em PDF | nov · **21** · Crítica · **Causa raiz** |
| 3 | Arquitetura MPI / Silo / Linkagem | Como as páginas se ligam entre si | Mapa de links por camada (entre páginas contratadas, no corpo, no menu) | set · 0 · Crítica |
| 4 | W3C / Validação de HTML | Erros no código HTML das páginas | Páginas validadas e sem achado; o que vira tarefa × tudo que o validador achou | set · 0 · Crítica |
| 5 | PageSpeed / Performance | Velocidade no celular e no computador | 6 números (abaixo da régua, críticas, médias…); achados por problema e por página | out · pulada (sem nota) |
| 6 | Schemas JSON-LD | Dados estruturados para o Google | Páginas avaliadas; achados com ação "Remover marcação" | nunca rodou |
| 7 | Sitemap / Robots / Indexabilidade | Se o Google consegue ler e indexar o site | robots.txt ao vivo; problemas do site e por página | nunca rodou |
| 8 | Search Console / Presença no Google | Como o site aparece no Google (indexação, cliques, CTR) | Até 6 números (não indexadas, erros, CTR, CWV…); estado de cada subchecagem | out · Crítica (sem nota) |
| 9 | Servidor / TTFB / Infraestrutura | Tempo de resposta e estabilidade do servidor | Noites do Sentinela, achados, causa provável, tabela de páginas medidas (9 colunas) | nunca rodou |
| 10 | Captação e Qualidade de Leads | Formulários, WhatsApp e qualidade dos leads | Fora do score, captação, lead zerado, qualidade, site | nunca rodou |

Além disso, **toda dimensão aberta** traz:
- a **execução**: progresso, fila, etapas, "Execuções anteriores (n)" e os botões **Rodar/Reprocessar** e **Interromper**;
- **"Detalhes técnicos: como foi apurado"**: as etapas de IA, com tempo e custo (só para quem opera).

## Regras do homolog que valem para o redesenho
- A nota é arredondada (20,58 → 21). A cor da barra segue a régua: verde a partir de 80, azul a partir de 60, amarelo a partir de 40, vermelho abaixo de 40.
- **Rodar e Reprocessar** substituem o resultado do mês; a execução anterior vai para o histórico.
- A **D1** tem duas formas de rodar: "Reavaliar sem varredura" e "Rodar com nova varredura", que é cobrada pelo DataForSEO.
- Uma dimensão pode ficar bloqueada por **falta de premissas** ou pelo **estudo travado**.
