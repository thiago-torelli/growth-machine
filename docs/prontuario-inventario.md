# Inventário da aba Prontuário (homolog)

_Levantado em 16/11/2026, a partir do código publicado no homolog (`index-CPn6XJJt.js`) e dos dados reais do projeto 30 em `mock-api/`. Os nomes entre crases como `kL` são os nomes minificados no bundle; servem para achar o trecho de novo._

## Mapa da tela (de cima para baixo)

```
Prontuário
├─ [condicional] "Por que não há Índice" (SV/CV): pré-requisitos do cálculo (6 itens)
├─ [condicional] Alerta Hard Stop / "Auditoria travada pelo Estudo" (TV)
├─ 1. Resumo (kL), sem título
│   ├─ etiqueta de status · "Ciclo" (select nativo com os ciclos)
│   ├─ números: Índice MPI · Saúde técnica · Peso morto (atalho p/ Poda) · Maturação
│   ├─ aviso "Você está vendo um ciclo anterior" + "Voltar ao mais recente"
│   └─ parecer: Causa raiz · resumo executivo · Correlações (recolhível) · Prioridade recomendada · Confiança
├─ 2. Real × esperado: Posicionamento · Tráfego orgânico · Leads (real, esperado, %, barra)
├─ 3. Dimensões: contagem por severidade + 10 linhas expansíveis
│   └─ linha: nº · nome · Causa raiz · Trava auditoria · status da execução · severidade · nota+barra · Rodar/Reprocessar
│       └─ aberta: chips do detail · execução (progresso, fila, etapas, execuções anteriores, interromper)
│                  · etapas da auditoria (dims 1 e 3) · painel próprio da dimensão (dims 2–10)
│                  · "Detalhes técnicos: como foi apurado" (etapas de IA, tempo, custo)
├─ 4. Poda — páginas fracas (recolhível, fechado): 5 números · filtro · tabela paginada · Rodar poda
└─ 5. Detalhes técnicos: rastreamento do site (recolhível, fechado): rastreamentos, páginas e HTML
```

## Como fica com os dados do projeto 30 (ciclo nov/2026)

- A etiqueta de status mostra **"Sem análise"** (`analysis.status` = null), enquanto o cadastro diz "Ótimo" (`project.current_status` = great).
- Índice MPI "—", **Saúde técnica "0"** (parcial, mas sem aviso), Peso morto oculto (a poda nunca rodou), Maturação "—".
- Parecer: só a linha "Causa raiz · Dimensão 2"; não há resumo nem prioridade (`opinion` = null).
- Real × esperado: os 3 cartões aparecem como "— de —".
- Dimensões: **10 linhas**, mas **só 2 têm nota** (D1 55 "Atenção"; D2 21 "Crítica", causa raiz). As D3, D4, D5 e D8 rodaram em meses anteriores, mas aparecem sem nada. As D6, D7, D9 e D10 nunca rodaram.
- Volume dentro das dimensões: a D1 tem 6 etapas (26 itens de presença e 17 URLs fora do estudo); a trilha técnica da D2 tem 83 etapas em 40 palavras-chave.

## Pontos pouco otimizados

**Fatos (vistos no código e nos dados)**
1. A etiqueta contradiz o cadastro ("Sem análise" × "Ótimo").
2. Aparece um "0" de saúde sem o aviso de parcial.
3. O Real × esperado mostra um bloco inteiro de "—", sem estado vazio.
4. São sempre 10 dimensões, sem filtro nem ordenação. As que rodaram em ciclos anteriores aparecem vazias.
5. Há rótulos em inglês ou técnicos ("Semantic coverage", "Has geo faq block", "Provider id") e números com ponto ("55.00").
6. Há recolhível dentro de recolhível, até 4 níveis, com 3 aparências diferentes de recolhível.
7. Tem muito volume sem paginação: 83 etapas, 26 itens, 17 URLs de uma vez.
8. Há informação repetida (causa raiz, nota e severidade em vários lugares).
9. Cada uma das 10 linhas faz as mesmas chamadas de API, cerca de 20 requisições (é questão do dev).
10. Algumas ações ficam escondidas ou inconsistentes: Rodar é um botão ghost xs, Interromper usa o `confirm()` do navegador e o menu da D1 não é desabilitado quando faltam premissas.
11. "Primeira análise" lista só 6 das 10 dimensões.
12. Os custos aparecem com precisões diferentes e fora do formato pt-BR.
13. Os textos de ajuda longos ficam em tooltip.

**Interpretação (a validar)**
- O resumo não tem título nem hierarquia entre "estado do ciclo" e "parecer".
- A aba mistura leitura de negócio (resumo, real × esperado) com operação técnica (rodar, filas, custos, rastreamentos, tokens) no mesmo nível visual.
- Os painéis das dimensões têm estrutura parecida, mas os rótulos e filtros variam. Dá para padronizar.
- O seletor de ciclo do Prontuário duplica o seletor de análise do cabeçalho novo. A Poda e o rastreamento mostram sempre a última execução, mesmo quando se olha um ciclo antigo.
