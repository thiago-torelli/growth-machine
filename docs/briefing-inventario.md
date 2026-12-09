# Inventário da aba Briefing & Estudo (homolog)

_Levantado em 08/12/2026, na tela do homolog (`/projetos/30/briefing`, projeto 30, Brasmódulos, logado como Helena Costa · Administrador), e salvo em 09/12/2026. A leitura ficou registrada na conversa do agente de 08/12 e foi copiada para cá._

_Fontes:_
- _o texto e a estrutura da tela (árvore de acessibilidade), com os textos de ajuda dos ícones "ⓘ" e os menus abertos;_
- _os dados da API em `mock-api/` (chamadas listadas em `mock-api/_index.json`), usados para conferir de onde vem cada número._

_Os textos entre aspas estão exatamente como aparecem na tela._

## ▶ Como a tela funciona (Thiago, depois de conversar com o PO, 09/12/2026)

Usada sobretudo em **projetos antigos da casa que não passaram por briefing**. Um crawler lê os sites que já fizemos e preenche o briefing de forma mais automática.

| Etapa | Quem faz | O que acontece |
|---|---|---|
| **1. Varredura do site** | Analista | Em "Dados de contato" e "Dados da empresa", cola os links das páginas onde estão essas informações. Em "Produtos e serviços", cola a lista de produtos e serviços copiada do site. Clica em **Varrer** e o crawler roda. |
| **2. Revisão da varredura** (no homolog, "Resultado a aplicar") | Analista | Revisa o que o crawler encontrou, edita e/ou descarta. Clica em **Aplicar no briefing**: salva uma **versão** e envia o briefing ao MPI Plus. |
| **3. Aprovação no MPI Plus** | Analista (no MPI Plus) | O analista continua no MPI Plus. Toda mudança feita lá aparece aqui na hora e **salva uma versão nova**. |
| **4. Briefing aprovado** | — | Aprovado no MPI Plus, o briefing fica **travado** aqui e libera a análise de ciclo com todas as dimensões (o resto da aplicação). |

**Decisões do Thiago (09/12/2026):**
1. O nome "Resultado a aplicar" sai; a etapa se chama **"Revisão da varredura"**.
2. **Página corrida, como no homolog** (sem barra de etapas): Validação com o cliente → Varredura do site (3 campos + Varrer) → Revisão da varredura → Versões do briefing.
3. Sem textos explicativos ao lado dos botões.
4. **Sugestões de bonificação** e **Histórico de Evolução do Projeto** saem desta aba (serão contemplados em outros lugares).

**Perguntas para o PO (em aberto):**
1. Depois de "Aplicar no briefing", e antes da aprovação no MPI Plus, o analista pode varrer de novo?
2. Dá para varrer só um grupo (ex.: só Dados de contato) ou os 3 vão sempre juntos?
3. O "envio N de 2" e o prazo da validação (`limite_envios`, `deadline_at`) fazem parte da etapa 3? O cliente também aprova (via CS), ou só o analista?
4. Com o briefing aprovado e travado, uma alteração feita no MPI Plus gera versão nova aqui? A análise continua liberada?

## Ainda não lido (se for preciso, ler no homolog antes de desenhar)

1. O que abre no botão **"Editar"** de cada grupo da Varredura do site (provavelmente as URLs ou as palavras usadas na varredura).
2. O menu **"Incluir"**, das Categorias.
3. O botão **"Descartar"** ao lado de "Resultado a aplicar" (o do resultado inteiro).
4. **"Limpar tudo"**, das Versões, e **"Sugerir bonificação"**.
5. **A chamada que traz os valores de uma versão** ao abrir a linha em "Versões do briefing". A lista (`/briefing/snapshots`) só traz os nomes dos campos e as categorias; no protótipo, os valores das versões antigas são os do briefing atual (⚠️ fictício, exceto a versão igual à atual).
6. A tela com a validação em outros estados (enviado, prazo correndo, vencido, validado). O projeto 30 só mostra "Rascunho".

## Mapa da tela (de cima para baixo)

```
Cabeçalho do projeto e abas (iguais às outras abas)
├─ Faixa "Validação com o cliente" ⓘ
│    etiqueta "Rascunho" · "sem prazo correndo" · "envio 0 de 2"
│    aviso: "A análise aguarda a validação do cliente. …"
├─ Painel "Varredura do site" ⓘ
│    ├─ Dados de contato ⓘ · Editar · "3 campo(s) encontrado(s) em 1 URL(s) · varredura anterior"
│    ├─ Dados da empresa ⓘ · Editar · "9 campo(s) encontrado(s) em 1 URL(s) · varredura anterior"
│    └─ Produtos e serviços ⓘ · Editar · "30 categoria(s) sugerida(s) em 40 palavra(s) · varredura anterior"
├─ Bloco "Resultado a aplicar" ⓘ · Descartar
│    ├─ 14 campos, um embaixo do outro (cada um com Editar e Descartar)
│    ├─ Categorias (30) · Incluir · Descartar · lista de etiquetas com "x"
│    └─ "O que acontece ao aplicar" (abre texto) · botão "Aplicar no briefing"
├─ Bloco "Versões do briefing" ⓘ · Limpar tudo
│    └─ v3, v2, v1 (cada linha abre o conteúdo e o botão "Usar esta versão")
├─ Painel "Sugestões de bonificação" · botão "Sugerir bonificação"
└─ Painel "Histórico de Evolução do Projeto"
```

## 1. Validação com o cliente

| Item | Texto na tela | Dado da API (`GET /projects/30/briefing/validation`) |
|---|---|---|
| Título | "Validação com o cliente" | — |
| Ajuda ⓘ ("Onde a validação acontece") | "A conversa com o cliente acontece no MPI Plus: o CS envia, o cliente responde e o analista aprova ou reprova por lá. Aqui só se acompanha o andamento." | — |
| Etiqueta | "Rascunho" | `mpi_plus_status: "draft"` |
| Prazo | "sem prazo correndo" | `deadline_at: null`, `dias_restantes: null` |
| Envios | "envio 0 de 2" | `sent_count: 0`, `limite_envios: 2` |
| Aviso | "**A análise aguarda a validação do cliente.** O briefing voltou para rascunho. Envie ao cliente pelo MPI Plus para iniciar a validação." | `motivo_bloqueio: "aguardando_validacao"`, `pode_seguir: false` |

Outros campos que a API manda e que podem gerar estados que ainda não vimos: `validation_status`, `last_sent_at`, `escalated_at`, `prazo_vencido`, `dias_vencidos`, `expired_at`, `validated_at`, `em_tratativa`, `com_cliente`, `avanco_parametrizado`, `exige_aprovacao_admin`, `aprovacao_avanco`.

## 2. Varredura do site

**Ajuda ⓘ do painel:** "Lê as páginas indicadas e propõe os campos do briefing. O resultado aparece abaixo para revisão — nada vai para o MPI Plus até você clicar em Aplicar no briefing."

| Grupo | Ajuda ⓘ | Resumo na tela | Fonte lida (`GET /projects/30/briefing/drafts`) |
|---|---|---|---|
| Dados de contato | "Páginas com telefone, e-mail e endereço — normalmente /contato." | "3 campo(s) encontrado(s) em 1 URL(s) · varredura anterior" | `contato.input.urls`: `/contato` |
| Dados da empresa | "Páginas institucionais — normalmente /empresa ou /sobre." | "9 campo(s) encontrado(s) em 1 URL(s) · varredura anterior" | `empresa.input.urls`: `/empresa` |
| Produtos e serviços | "Palavras contratadas, uma por linha. Vira categoria no briefing." | "30 categoria(s) sugerida(s) em 40 palavra(s) · varredura anterior" | `produtos.input.palavras` (40 palavras) |

Cada grupo tem um botão **"Editar"**.

## 3. Resultado a aplicar

**Ajuda ⓘ:** "Confira antes de aplicar: dá para corrigir, remover item e incluir categoria. Nada aqui grava no MPI Plus até você clicar em Aplicar no briefing."

### Campos, na ordem da tela

O grupo de cada campo foi conferido nos dados (`drafts.<grupo>.output`). **Na tela, os grupos não aparecem:** os 14 campos vêm numa lista única.

| # | Campo | Grupo (chave na API) | Valor no projeto 30 |
|---|---|---|---|
| 1 | Telefones | Contato (`phones`) | 6 linhas: "telefone · (11) 4822-3000", "telefone · (11) 4822-1222", "celular · (11) 94702-9326", "celular · (11) 97665-2394", "celular · (11) 94700-3678", "celular · (11) 94702-1954" |
| 2 | E-mails | Contato (`emails`) | "comercial · atendimento@brasmodulos.com.br" |
| 3 | Endereços | Contato (`addresses`) | "09445-400 · Av. Vereador Aroldo Alves Neves · 1600 · Ribeirão Pires · SP" |
| 4 | Redes sociais | Contato (`social_links`) | vazio, com a etiqueta **"Não será aplicado"** |
| 5 | Site | Empresa (`current_website`) | "https://www.brasmodulos.com.br" |
| 6 | Descrição da empresa | Empresa (`company_overview`) | "A Brasmódulos é especializada na fabricação de módulos metálicos habitacionais, oferecendo soluções inovadoras para canteiros de obras, alojamentos e armazenagem de materiais da construção civil, indústria automotiva e química, além de eventos." |
| 7 | História | Empresa (`company_history`) | "Desde 1992, a Brasmódulos opera no mercado, fundada a partir da experiência e do espírito empreendedor de seus sócios." |
| 8 | Tempo de mercado | Empresa (`years_in_business`) | "31" |
| 9 | Público-alvo | Empresa (`target_audience`) | "Canteiros de obras, indústrias e empresas que necessitam de soluções habitacionais e de armazenagem." |
| 10 | Segmentos de atuação | Empresa (`business_segments`) | etiquetas: Construção Civil · Indústria Automotiva · Indústria Química · Eventos |
| 11 | Tipo de empresa | Empresa (`company_types`) | etiqueta: Fabricante |
| 12 | Certificações | Empresa (`certifications`) | "Atende as Normas Regulamentadoras NR18, NR24 e NR35." |
| 13 | Marcas parceiras | Empresa (`partner_brands`) | vazio, com a etiqueta **"Não será aplicado"** |
| 14 | Informações adicionais | Empresa (`additional_info`) | "Todos os produtos são fabricados com materiais 100% recicláveis e a empresa está presente em todo o território nacional e na América Latina." |

**A conta bate com o resumo da varredura:** Contato tem 4 campos e 1 vazio (3 encontrados); Empresa tem 10 campos e 1 vazio (9 encontrados).

### Ações de cada campo

- **"Editar"** (rótulo acessível "Editar Telefones", etc.).
- **"Descartar"** abre um menu com duas opções:
  - **"Não aplicar"**: "O briefing fica como está — nada é gravado neste campo."
  - **"Apagar no briefing"**: "Esvazia o campo no painel do cliente. Hoje está: telefone · (11) 4822-3000 (+5)" (o texto mostra o valor atual do briefing).

### Categorias (30)

- Grupo Produtos e serviços (`produtos.output.short_tail_keywords`).
- Botões **"Incluir"** e **"Descartar"**, e um "x" em cada etiqueta ("Remover container", etc.).
- Lista, na ordem da tela: container · aluguel de container · venda de container · fábrica de containers · container habitável · módulo habitacional · container escritório · container banheiro · container bilheteria · container para stand de vendas · container alojamento · container obra · container almoxarifado · container lanchonete · container cozinha · container dormitório · container refeitório · container vestiário · container chuveiro · container guarita · container sala de aula · container para arquivo morto · container refrigerado · container frigorífico · container acoplado · container adaptado · container com sobreteto · container em painel sandwich · container revestido · container termo acústico.

### Rodapé

- **"O que acontece ao aplicar"** (abre um texto): "A varredura substitui o conteúdo dos campos que encontrou, e a lista de categorias passa a ser a que está aqui — as que sobraram saem, exceto as que já tenham palavra-chave ou conteúdo. O estado anterior é salvo como versão antes da gravação, e é por ele que se volta atrás."
- Botão **"Aplicar no briefing"**.

## 4. Versões do briefing

**Ajuda ⓘ:** "A versão marcada como Atual é o conteúdo que está valendo no MPI Plus agora. Usar outra volta os campos do perfil e desfaz as categorias criadas depois — preservando as que já tenham palavras-chave vinculadas ou descrição. Nenhuma versão é apagada, e trocar para o conteúdo que já está valendo não cria versão nova."

Botão **"Limpar tudo"**. Fonte: `GET /projects/30/briefing/snapshots?page=1&per_page=10` (e `.../snapshots/discarded`, vazio no projeto 30).

| Versão | Tipo | Etiqueta | Conteúdo | Data |
|---|---|---|---|---|
| v3 | "Antes da varredura" | — | "12 campo(s), 31 categoria(s)" | 19/11/26, 11:46 |
| v2 | "Varredura aplicada" | — | "12 campo(s), 31 categoria(s)" | 26/08/26, 11:39 |
| v1 | "Antes da varredura" | **"Atual"** | "12 campo(s), 32 categoria(s)" | 26/08/26, 11:39 |

**Linha aberta** (foi aberta uma versão de 31 categorias): mostra os campos com título e valor (Descrição da empresa, "Segmentos de atuação" com os itens separados por "|", "Tempo de mercado" etc.), depois "Categorias (31)" em lista corrida separada por "·" (começa com "Sem Categoria"), e o botão **"Usar esta versão"**.

**Os dados em `mock-api/` são mais antigos que a tela:** eles têm só a v1 ("Antes da varredura", 32 categorias) e a v2 ("Varredura aplicada", 31 categorias, `is_current: true`), ambas de 26/08/26. A API manda, em cada versão, só os **nomes** dos campos (`contents.fields`) e a lista de categorias, não os valores. O protótipo usa esses dados (2 versões, v2 Atual) até a API ser baixada de novo.

**Ponto estranho para conferir com o dev:** a versão marcada "Atual" é a v1, a mais antiga, e não a v3.

## 5. Sugestões de bonificação

Fonte: `GET /projects/30/bonificacao` e `GET /projects/30/estudo/geracao`.

- Título "Sugestões de bonificação" e botão **"Sugerir bonificação"**.
- Texto: "Palavras parecidas com o estudo, até o teto de bonificação. Enviar ao MPI Plus deixa a palavra disponível para o MPI Plus incluir no estudo, que o cliente aprova pelo CS."
- Vagas: "Vagas: 20 de 20 (teto 50% do pacote de 40) · 0 já bonificadas · 0 aceitas ou enviadas" (`vagas.vagas`, `vagas.limite`, `vagas.teto_pct`, `vagas.pacote`, `vagas.bonificadas`, `vagas.aceitas_pendentes`).
- Vazio: "**Nenhuma sugestão de bonificação ainda**" e "Clique em “Sugerir bonificação” para o GM propor palavras parecidas com o estudo, até o limite de vagas. Cada sugestão espera a sua decisão."
- A API separa as palavras em `sugeridas`, `aceitas`, `descartadas`, `enviadas` e `excluidas` (todas vazias no projeto 30, `execucao.status: "nunca_rodou"`). `estudo/geracao` traz `decisao_recomendada: "complement"`, que não aparece na tela.

## 6. Histórico de Evolução do Projeto

- Título "Histórico de Evolução do Projeto".
- Texto: "Alterações estruturais do site que o GM acrescentou ao briefing do cliente no MPI Plus, a partir de ações confirmadas na Fila de Ações. O briefing aprovado não é reescrito."
- Vazio: "**Nenhuma alteração registrada ainda**" e "O histórico se preenche quando uma ação estrutural é confirmada na Fila de Ações com "Registrar no Histórico de Evolução do Projeto" marcado."
- Ligação com a Fila de Ações: a caixa "Registrar no Histórico de Evolução do Projeto" ao confirmar uma ação (ver `docs/fila-de-acoes-inventario.md`).

## Proposta de organização de 08/12/2026 (substituída pelas decisões de 09/12/2026 acima)

As informações são as mesmas do homolog, só reagrupadas:

1. **Validação com o cliente:** uma faixa curta no topo, com a etiqueta "Rascunho", o "envio 0 de 2" à direita e o aviso logo abaixo.
2. **Varredura do site + Resultado a aplicar** viram um painel só, com 3 grupos (Contato, Empresa, Produtos e serviços) e o resumo da varredura no título de cada grupo. Cada campo fica numa linha (nome · valor · Editar e Descartar). "Aplicar no briefing" fica no rodapé do painel. _O grupo de cada campo foi confirmado nos dados da API em 09/12; não é mais uma suposição._
3. **Versões do briefing:** uma lista compacta, uma linha por versão.
4. **Sugestões de bonificação** e **Histórico de Evolução** ficam lado a lado, porque os dois estão vazios.
5. **Empresa fictícia** Modular Containers, como nas outras abas: mudam o nome, o site e os telefones, e o endereço fica marcado como ⚠️ FICTÍCIO.
