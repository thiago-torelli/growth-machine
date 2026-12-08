# Ajustes de 08/12/2026: resumo para o dev

Mudanças de design feitas no protótipo em 08/12/2026, depois da reunião. Cada item diz o que mudou, o porquê e onde está no código do protótipo (`prototipo/src/`). Os tokens são os do tema do homolog; o único valor que não existe no tema está marcado com ⚠️.

## 1. Fila de Ações: card de detalhe (painel à direita)

Motivo geral: em telas menores (notebook), o cabeçalho e o rodapé fixos deixavam pouco espaço para ler o texto da ação.

**Vale para todas as etapas da Fila** (Pendentes, Aprovadas, Descartadas etc.): elas usam o mesmo card. Fora de Pendentes, o que vai para o fim do texto é a situação da ação e os botões dela.

| # | O que mudou | Antes | Agora |
| --- | --- | --- | --- |
| 1.1 | **Decisão no fim do texto** | Aprovar / Descartar / "Ao aprovar, vai para…" (e, fora de Pendentes, a situação) num rodapé fixo, fora da área que rola | O bloco vem no fim do conteúdo e rola junto com ele. Separado por `borderTop 1px border.subtle`, `mt 20px`, `pt 16px` |
| 1.2 | **Dimensão + etiquetas numa linha** | "Dimensão N · nome" numa linha e as etiquetas (gravidade, "Referente à análise anterior") na linha de baixo | Os dois na mesma linha (`gap 8px`), **sem quebrar** (`nowrap`, `flex-shrink: 0`). O cabeçalho tem **sempre 2 linhas**: esta e o título (exceção: ação com 2 ou mais páginas, ver abaixo) |
| 1.2b | **"Referente à análise anterior" vira dica** | Etiqueta cinza "Referente à análise anterior: setembro/2026" | Só um ícone ⓘ (`info`, 14px, `fg.muted`, hover `fg.heading`) ao lado da gravidade. Ao passar o mouse (ou focar com o teclado), uma dica (Tooltip, acima) mostra "Referente à análise anterior: setembro/2026. Ação que ficou pendente de uma análise anterior." Vale no cabeçalho do detalhe da Fila e da aba Conteúdo; a Fila de Execução continua com a etiqueta |
| 1.3 | **Página no canto superior direito** | Caixa cinza (`bg.subtle`) embaixo do título, com o caminho e o link "Abrir no site" | Na mesma linha da dimensão, sempre alinhada à direita (`margin-left: auto`). É ela quem encolhe quando falta espaço (`min-width: 0`, `flex-shrink: 1`): corta com reticências, quanto for preciso, e mostra o caminho inteiro ao passar o mouse (`title`). O **próprio caminho é o link** (`fg.link`, `caption` 600, abre em nova aba) e só o ícone `external-link` (12px) indica isso. O texto "Abrir no site" saiu |
| 1.4 | **Destaque do cabeçalho** | Fundo branco, igual ao resto do card | Fundo `bg.subtle` (o mesmo do cabeçalho da dimensão na lista) e borda de baixo `border` |
| 1.5 | **Sombra do cabeçalho ao rolar** | Não tinha | Sombra embaixo do cabeçalho quando o texto está rolado. A opacidade acompanha a rolagem: vai de 0 a 1 nos primeiros 24px (`opacity = min(1, scrollTop / 24)`), sem `transition`. Volta a 0 ao trocar de ação |
| 1.6 | **Borda do card** | `border` | `border.emphasized` |
| 1.7 | **Margens internas** | Laterais 24px; cabeçalho 16px em cima e 12px embaixo; texto 20px em cima e embaixo | Laterais **32px** (20px abaixo de 768px); cabeçalho **20 / 16px**; texto **24 / 24px**. Respiro entre os itens do cabeçalho: 16 → 8px |

⚠️ **Valor novo (1.5):** o tema só tem a sombra `overlay` (`0 10px 30px -6px rgba(5, 25, 55, .22)`), que ficou forte demais. A sombra usada é `0 4px 12px -4px rgba(5, 25, 55, .12)`: mesma cor das sombras do tema, menor e mais clara.

**Casos especiais da página no canto (1.3):**
- **Ação sem URL** (template, site inteiro): o texto aparece no mesmo lugar, em `fg.heading`, sem link e sem a seta.
- **Ação com 2 ou mais páginas:** não vai para o canto; a lista de páginas continua embaixo do título, como 3ª parte do cabeçalho (5 primeiras, "Ver todas", "e mais N que a auditoria não listou"), sem a caixa cinza.

**Mantido:** o cabeçalho continua fixo no topo do card; o card continua `sticky` a 16px do topo, com altura máxima `100dvh − 56px − 32px`.

**Código:** `components/acoes/FilaDeAcoes.jsx`:
- `VariacaoLeitura`: o card de detalhe (cabeçalho, margens, borda, decisão no fim do texto). A sombra é uma camada absoluta dentro do cabeçalho (`boxShadow: SOMBRA_CABECALHO`) com a opacidade ligada à rolagem do miolo (`onScroll`);
- `PaginaNoTopo`: a página no canto (1.3);
- `BlocoOnde` com `compacto`: a lista de várias páginas, sem a caixa cinza;
- `Etiquetas` com `veioComoDica` e `DicaVeio`: o ⓘ com a dica (1.2b). O ícone `info` (`LuInfo`, do lucide) entrou em `components/Icon.jsx`.

## 1b. Aba Conteúdo: o mesmo card de detalhe

O painel de trabalho da aba Conteúdo recebeu as mesmas mudanças do item 1, em todas as etapas (Liberar, Gerar, Gerando, Revisar, Enviadas): 1.1 (a ação da etapa no fim do texto), 1.2, 1.2b, 1.3, 1.4, 1.5, 1.6 e 1.7. A borda do card da lista também passou para `border.emphasized` (como o 2.1).

Diferenças em relação à Fila:
- **Etapas (Geração — Revisão — Fila de Execução):** saíram do cabeçalho e são a 1ª coisa da área que rola (20px de respiro embaixo); rolam junto com o texto. Assim o cabeçalho do Conteúdo também tem sempre 2 linhas.
- **Página nova (sem endereço):** no canto direito, no lugar do link, aparece "+ Página nova · “termo”", sem link, cortando com reticências; o texto inteiro aparece ao passar o mouse. Antes era uma caixa cinza "Página nova para a busca “termo”" embaixo do título.
- **Etapa sem ação** (ex.: checagem em andamento): o bloco do fim some, sem deixar a linha divisória solta (`:empty { display: none }`).

**Código:** `components/conteudo/Conteudo.jsx`, componente `Painel` (usa `PaginaNoTopo`, `SOMBRA_CABECALHO` e `variasPaginas`, exportados de `FilaDeAcoes.jsx`) e o card da lista no componente `Conteudo`.

## 2. Fila de Ações: lista (à esquerda)

| # | O que mudou | Antes | Agora |
| --- | --- | --- | --- |
| 2.1 | **Borda do card da lista** | `border` | `border.emphasized`, igual ao card de detalhe |
| 2.2 | **Borda do cabeçalho da dimensão preso no topo** | `border` | `border.emphasized`. Preso, ele fica em cima da borda do card, então precisa da mesma cor. As linhas entre uma dimensão e outra continuam `border` |
| 2.3 | **Contagem da dimensão numa linha** | "54 ações · 22 críticas · 22 médias" e, quebrando para a linha de baixo, "10 baixas" | A contagem saiu da coluna do título e usa a largura toda do cabeçalho, inclusive embaixo da etiqueta "Causa raiz". Recuo de 24px (chevron 16px + gap 8px), alinhada ao título. Respiro entre os itens: 12 → 10px. Em colunas muito estreitas ela ainda quebra |

**Código:** `components/acoes/FilaDeAcoes.jsx`, componentes `CabecalhoSecao` (versão `empilhado`) e `SecaoB`, e o card da lista em `VariacaoLeitura`.

## 3. Fila de Execução

| # | O que mudou | Antes | Agora |
| --- | --- | --- | --- |
| 3.1 | **Nome no menu lateral** | "Fila Front-end" | "Fila de Execução", igual ao homolog e ao título da página |
| 3.2 | **Busca no filtro Responsável** | Lista simples de responsáveis | Campo de texto em cima, igual ao filtro Cliente: lista em ordem alfabética, no máximo 5 opções visíveis (passou disso, rola), filtra enquanto digita. "Sem responsável" fica sempre no topo, fora da ordem alfabética |
| 3.3 | **Sombra da coluna de ações fixa** (telas menores, tabela rolando na horizontal) | Faixa de 24px com degradê até `rgba(15, 23, 42, .10)`, que liga/desliga | Mesmo padrão da sombra do cabeçalho do detalhe (1.5): faixa de 12px à esquerda da coluna, degradê até `rgba(5, 25, 55, .12)` (cor e intensidade da sombra do item 1.5). A opacidade acompanha a rolagem: `opacity = min(1, conteúdoEscondido / 24)`, em que `conteúdoEscondido = scrollWidth − clientWidth − scrollLeft`. Some suave ao chegar no fim da tabela. A borda esquerda (`border`) continua enquanto houver conteúdo escondido |
| 3.4 | **Nome na Fila de Ações** | "Fila Front-end" como destino da ação aprovada | "Fila de Execução" em todo lugar: "Ao aprovar, vai para Fila de Execução", "foi para Fila de Execução", a dica do destino e o texto de ajuda do filtro Pendentes (`components/acoes/regras.js`, função `destino`; `FilaDeAcoes.jsx`, textos dos filtros) |

**Código:** `components/shell/Sidebar.jsx` (3.1); `components/execucao/FilaExecucao.jsx`, função `colunasDaTabela`, campo `responsavel` com `buscavel: true` e opção `fixo: true`; `components/execucao/FiltrosOrdenacao.jsx`, `ChipFiltro` (3.2); `FilaExecucao.jsx`, objeto `fixa` e estado `restante` da tabela (3.3).

