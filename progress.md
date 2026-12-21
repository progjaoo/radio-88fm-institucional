# Progresso do Institucional - Rádio 88 FM

Registro contínuo solicitado pelo usuário. Atualizar a cada etapa, separando planejamento, implementação, validação e publicação. Não registrar segredos nem declarar integração/deploy sem evidência.

## 15/12/2026 - Plano 027: gestao da faixa superior de anuncios

- Titular escolheu a opcao2: imagem ou texto nativo editavel no Gestao, com estilos controlados e sem HTML livre. Atualizado o Plano027; esta e aprovacao do formato, nao do desenho completo ou da implementacao. Proxima decisao: salvar rascunho versus publicar automaticamente ao salvar.
- Iniciado brainstorming Superpowers e criado `plans-ecossistema/plan-027-faixa-superior-anuncios-rotativos.md`, como recorte do Plano018 D.1. Ainda nao e plano tecnico aprovado nem implementacao.
- Leitura do codigo confirmou faixa com imagens, cor por peca, rotacao6seg e pausas de acessibilidade; a lista permanece fixa/vazia e sem abastecimento pelo Gestao. Upload/snapshot R2 existentes sao candidatos a reuso, nao prova de CRUD da faixa concluido.
- BrowserOS Neo abriu uma nova aba e leu a Home Docker8086. Nao houve inspecao administrativa autenticada nem homologacao visual completa; geometria e anuncios reais ainda pendentes.
- Proxima decisao de negocio: artes prontas apenas ou tambem textos nativos editaveis com estilos controlados. Publicacao, clicabilidade e permissoes seguem para a entrevista. Nenhum dado, objeto R2, container, permissao ou deploy alterado.

## 08/12/2026 - Plano 024: rollout local em andamento

- Backup completo do banco `radio88_feed_preview` criado antes do startup das migrations: `local-dev/plan017-rollout/database-before-plan024-20261208.dump` (744,556 bytes, permissões 600). Conteúdo não foi impresso nem compartilhado.
- Imagens API, painel e Institucional compiladas no Compose `radio88-feed`; API compilada novamente após adicionar driver de mídia local. Container API recriado para aplicar 0039/0040 pendentes e 0041. O Compose reporta PostgreSQL como órfão por estar definido por outro arquivo; ele foi preservado e permaneceu healthy.
- Armazenamento local opt-in de demonstração, restrito a `NODE_ENV=development`, host interno `postgres`, banco `radio88_feed_preview`, diretório `local-dev/plan017-rollout/media` e namespace `demo/sweepstakes`. A API expõe os arquivos apenas em `/api/public/demo-media/*`; o fluxo padrão R2 permanece para os outros módulos. Nenhuma escrita externa em R2.
- Verificação dentro de `radio88-feed-api-1`: teste dirigido do storage/rota 3/3, incluindo escrita/leitura WebP, rejeição de namespace/caminho inválidos, gate de ambiente e CORP `cross-origin`; API respondeu 200 com `image/webp` e 404 fora do namespace. Catálogo API retornou três sorteios e detalhes 200; três capas WebP responderam 200. Institucional retornou 200 para as três páginas e para `sitemap-sorteios.xml`, que contém as três rotas. BrowserOS confirmou as imagens e os estados; suíte geral não foi executada nesta atualização.
- Três páginas sintéticas foram criadas e publicadas pela UI autenticada: Kit da Rádio 88 (`1d462559-f473-476e-97be-674a9c91b30a`, `http://127.0.0.1:8086/sorteio-demo-local-kit-radio`, aberto); Experiência Musical 88 (`4d9ce9fb-6120-458b-a3cd-82e1138b0c3f`, `http://127.0.0.1:8086/sorteio-demo-local-experiencia-musical`, início 2027-02-01 / em breve); Café com a 88 (`0bbf8723-04ab-4ba5-a969-d810162fb562`, `http://127.0.0.1:8086/sorteio-demo-local-cafe-com-a-88`, encerrado). As capas usam o logo existente processado no storage local de demonstração, sem escrita no R2.
- Consulta agregada pelos três IDs confirmou zero inscrições e zero draws. O exemplo Kit está aberto e mantém inscrições habilitadas apenas na stack local, cujas portas estão vinculadas a `127.0.0.1`; nenhum dado foi publicado externamente. Nenhuma conta, senha ou grant foi criado.
- Estado final do rollout: API, painel, Institucional, worker de e-mail e PostgreSQL healthy. Migrations 0039–0041 aplicadas; permissões novas no catálogo, sem `admin_permission_override` para essas chaves. Sem Preview, produção, push ou merge.
- O build da API mostrou avisos do `npm audit` para oito vulnerabilidades reportadas pelas dependências instaladas; não foi executado `npm audit fix`.

## 07/12/2026 - Preferencia de orquestracao

- Criada secao Orquestracao no Plano 024 e na documentacao de preferencias: planejamento com `6.1 SOL / EXTRA ALTO`; execucao com `6 LUNA / EXTRA ALTO`.
- Registro documental para futuras tarefas do ecossistema; nao representa troca automatica do modelo ou alteracao de configuracoes do Codex. Nenhuma implementacao ou publicacao realizada.
- Transferencia de execucao solicitada em nova sessao com modelo explicito. Antes da transferencia, foram criados no checkout Gestao os testes `reception-policy.test.ts`, `poll-handoff-format.test.ts` e o helper `reception-policy.ts`. A suite isolada de unitarios terminou com 344 testes aprovados e uma suite RED esperada por ausencia de `poll-handoff-format.ts`. Nenhum container foi reconstruido, nenhuma migration aplicada e nenhum deploy realizado nesta tentativa inicial. A nova sessao deve preservar todas as alteracoes previas e continuar a partir desse ponto.

## 19/11/2026 - Mini player no azul da tela Ouvir ao Vivo

- O fundo do mini player foi alterado do gradiente azul-escuro para o azul sólido institucional `#1360E8`, igual ao fundo das páginas `/ouvir` e `/assistir`. Controles, layout, safe area e conteúdo permanecem inalterados.
- Docker: somente o serviço Institucional foi reconstruído e recriado; `radio88-feed-institutional-1` está `Healthy`, e API, painel, Postgres e volumes foram preservados. Imagem anterior preservada em `radio88-feed-institutional:before-mini-player-live-blue`.
- BrowserOS em `http://127.0.0.1:8086/ouvir` confirmou por estilo computado que a tela e o mini player renderizam ambos `rgb(19, 96, 232)`; a captura visual também mostra o mesmo azul contínuo.
- Suíte completa: 238 testes/52 arquivos passaram; `npx tsc --noEmit` e `git diff --check` passaram. Build completo do container, SSR, prerender e validação SEO aprovados, com avisos preexistentes de Browserslist, PostCSS e tamanho de chunks.
- Publicado em `www.radio88fm.com` pela PR [#4](https://github.com/progjaoo/radio-88fm-institucional/pull/4), commit de produção `aea0ad3`; o deploy Vercel ficou `Ready` e BrowserOS confirmou novamente `rgb(19, 96, 232)` em `/ouvir`.
- Após a publicação, o titular confirmou em iPhone físico que o resultado visual ficou excelente. Esta confirmação registra a aparência do player e da tela; não implica validação da arte Now Playing ou de controles em background.
- A Preview da branch falhou no `feed:sync` porque `FEED_NAMESPACE` e `FEED_RELEASE_BASE_URL` estão escopados a outra branch de Preview. A Produção publicou com a configuração própria de Production; nenhum segredo ou dado do Feed foi alterado.

## 19/11/2026 - Safari iPhone: cor das safe areas (local)

- Diagnóstico: o fundo azul no shell, `body` azul e `viewport-fit=cover` não bastaram no iOS 26.1; a primeira captura continuou com as barras brancas.
- Implementação final local: documento azul apenas em `/ouvir` e `/assistir`, `theme-color` sincronizado com a rota, cabeçalho abaixo da safe area e faixas fixas opacas nas bordas para o Safari iOS amostrar a cor. Mini player mantém o preenchimento inferior seguro.
- Validação visual: captura do iPhone 17 Pro Max Simulator com Safari iOS 26.1 após recarregar `/ouvir` mostra status bar sobre fundo azul e barra inferior Safari azulada, não branca. A barra inferior fica em tom mais claro pelo efeito do próprio Safari. Captura da sessão em `/tmp/radio88-safari-safe-area-v2.png`.
- BrowserOS `8086`: `/` permaneceu branco; `/ouvir` reportou `rgb(19, 96, 232)`, meta azul e tema `broadcast`. As faixas ficam ocultas no Chromium.
- Docker: build completo, prerender e SEO aprovados; somente `institutional` recriado e `Healthy`. API, painel, Postgres e volumes preservados. Imagem anterior guardada em `radio88-feed-institutional:before-ios-edge-strips`.
- Validação de código: 238 testes/52 arquivos, `npx tsc --noEmit`, build Docker e `git diff --check` passaram. Permanecem avisos existentes de Browserslist, PostCSS, chunks e dependências.
- Limites: nenhuma publicação de produção. O logo no Now Playing continua sem validação positiva no Simulator; é independente da cor das barras e precisa de conferência em iPhone físico. WebKit registra caso de artwork ausente no Simulator apesar de funcionar em aparelho real ([bug 247043](https://bugs.webkit.org/show_bug.cgi?id=247043)). A regressão atual de viewport do Safari 26 consta no [bug 301108](https://bugs.webkit.org/show_bug.cgi?id=301108). Não foi possível automatizar gesto de rolagem porque o CUA falha ao iniciar (`failed to write kernel assets`).

## 19/11/2026 - Safari iPhone: arte Now Playing e rolagem (local)

- Titular testou no iOS Simulator e informou que o nome da musica apareceu no Now Playing, mas a logo da Radio 88 nao. O arquivo de arte e PNG colorido valido (512x512); o BrowserOS verificou resposta 200 e decodificacao tanto local quanto na URL HTTPS oficial.
- Media Session atualizada para publicar a logo colorida em uma unica URL HTTPS versionada e para definir `playing` sincronicamente no gesto do play, antes de iniciar a instancia existente de audio. Reaplicacao cobre play/playing, dados carregados, pause, retorno de aba e pageshow; sem segundo player ou autoplay.
- Rolagem: removido `overflow-x: clip` global de `html`, `body` e `#root`; recorte horizontal agora fica no conteudo principal. O shell usa altura minima do small viewport (`100svh`) com fallback, sem `height` fixa nem `overflow-y` global.
- Testes dirigidos do player 12/12 e suite completa 238/238 (52 arquivos), `tsc --noEmit` e builds cliente/SSR/prerender/SEO aprovados. Alertas legados de Browserslist/PostCSS/chunks permanecem.
- Docker atualizado apenas no servico `institutional`, com imagem anterior preservada em `radio88-feed-institutional:before-ios-safari-fix`; container reportou `Healthy`. API, painel, banco e volumes nao foram reiniciados.
- BrowserOS em `8086/ouvir`: Media Session mostra a musica atual, estado `playing` e a URL PNG HTTPS unica; documento tem 405 px de faixa vertical, e `html`, `body` e `#root` permanecem com overflow visivel. A imagem remota oficial decodifica em 512x512.
- `simctl` abriu a pagina local no Safari do iPhone 17 Pro Max e capturou a tela mobile com o titulo da musica e os controles. O CUA falhou ao inicializar (`failed to write kernel assets`); portanto nao foi possivel enviar toque no Play, ir ao background/Ilha Dinamica ou executar gesto de scroll via automacao. Arte no controle nativo e scroll no Safari Simulator continuam pendentes de confirmacao manual. Nenhuma publicacao em producao.
- Nova tentativa: o runtime CUA foi reiniciado, mas manteve a mesma falha. Safari foi reaberto em `/ouvir`; captura mostra a barra de rolagem vertical e o player pausado. Isso confirma que a pagina esta acessivel e com conteudo que ultrapassa o viewport, mas nao substitui o gesto de scroll nem valida a arte no Now Playing. Aguardando toque manual em Play/background para o aceite final.

## 18/11/2026 - Capas dos programas e card No Ar

- Ajuste de alinhamento: o card usa as mesmas margens e largura dos blocos adjacentes na Home. A arte ocupa 52% no desktop, define a altura pela proporção 16:9 e encosta na base sem recorte.

- Implementado no Institucional local: card compacto 16:9, cinco cores vinculadas às capas existentes e logo fixa no mini player. BrowserOS confirmou Favorito com imagem 1920 × 1080, borda `#D26F01` e card de 960 px. A geração de cor para novos uploads no Gestão continua pendente.
- A página Programação passou a usar as mesmas abas Radix e o mesmo estilo de Conteúdos. BrowserOS confirmou a troca da grade por clique e por seta + Enter. Typecheck, testes dirigidos e build passaram; sem deploy.
- [Plano 015](plans-ecossistema/plan-015-capas-de-programas-no-ar.md) e [proposta interativa](docs/design/programas-no-ar/proposta.html) preparados para aprovação. O mini player mantém a logo; o card compacto usa o tom da borda da arte, preserva a composição 16:9 e mantém fallback institucional.
- Validação no BrowserOS com as capas reais de Altar 88 e Temperatura Gospel, fallback de Favorito e prévia em 390 px. Nenhuma alteração na Home, no Docker ou na grade.

## 18/11/2026 - Cobertura de capas no player

- [Plano 014](plans-ecossistema/plan-014-cobertura-de-capas-itunes.md): diagnóstico em lote e homologação da estratégia sem exceções por música.
- Benchmark concluído: 33/50 com a busca original e 38/50 após o ajuste. Aumentar para 25 ou 50 resultados não elevou a cobertura. Mantida uma única chamada por faixa; rótulos finais da rádio, convidados confirmados e diferenças de `&/e/é` no título são tratados sem exceções por música.
- Homologado em `8086/ouvir`: 22 testes Node, 207 Vitest, typecheck, lint, build e resolvedor instalado conferidos. O BrowserOS mostrou capa ao vivo com o áudio pausado. Feed, painel, API e banco preservados. Sem deploy.

## 18/11/2026 - Capas de música no Ouvir ao Vivo

- Corrigido o falso negativo de “Eu Cuido de Ti”: `Cancao & Louvor` da VOX é reconhecido como o crédito único `Canção e Louvor` do iTunes. Outros créditos com `&` continuam exigindo os artistas da faixa.
- O player tenta novamente quando o endpoint ainda está na faixa anterior ou falha temporariamente. As tentativas são limitadas e canceladas ao trocar de faixa; a capa antiga nunca é usada para a nova.
- A busca real no iTunes retornou capas para sete faixas conhecidas, e todas as URLs 600×600 responderam HTTP 200. O EP de “Eu Cuido de Ti” usa a mesma imagem conferida na referência. [Diagnóstico e regressões](docs/integrations/music-artwork-recognition-hardening.md).
- Validação: 18 testes Node e 207 Vitest, typecheck, lint dirigido e build Docker passaram. Só o Institucional em `8086` foi atualizado; API, painel, PostgreSQL e release ativo do Feed foram preservados. Retorno local pela tag `radio88-feed-institutional:before-artwork-credit`.
- BrowserOS conferiu o player em pausa e a logo quando não havia faixa identificada. A faixa do print foi conferida no resolver do container com metadado reproduzido e iTunes real, sem alterar a transmissão. Sem deploy em produção.

## 18/11/2026 - Handoff do Institucional no Figma

- Criada a área **88 FM Institucional | Estado atual** na página Principal, sem modificar as telas existentes.
- [Plano 013](plans-ecossistema/plan-013-handoff-figma-institucional.md) executado parcialmente: biblioteca visual editável e masters criados para botões, headers desktop/mobile, player desktop/mobile, card No Ar, filtros, tabs/seletor, estado vazio, redes sociais e rodapé. Tokens de marca também foram incluídos.
- Capturas desktop de Home e Conteúdos estão na seção como referências temporárias (`514:1052` e `513:1052`). O catálogo de Conteúdos mostra o estado real de indisponibilidade, sem vídeos inventados. O BrowserOS confirmou as rotas locais atuais em `http://127.0.0.1:8086/` e `/conteudos`.
- Ainda não é o handoff final: faltam os frames compostos editáveis Home e Conteúdos para desktop e 390 px, a checagem de menu/carrossel mobile e a remoção das capturas de referência. O Figma MCP atingiu o limite de chamadas do plano Starter durante a inspeção; a UI do Figma está autenticada, mas esse limite impede prosseguir por MCP sem liberação/upgrade. As capturas foram preservadas para não apagar a única referência visual antes da substituição.

## 18/11/2026 - Conteúdos em celular

- Abaixo de 640 px, as abas viraram um seletor **Programa**; os seis recentes usam uma faixa horizontal que aceita deslize com o dedo e setas, sem autoplay. Destaque mais compacto. Tablet e desktop mantêm abas e grade.
- Homologação em BrowserOS com amostras isoladas em 390 e 768 px. Lint, typecheck, build e 15 testes dirigidos passaram. A chave e os dados do YouTube não foram alterados; a chave de produção será usada na futura publicação.
- Atualizado somente o Institucional do `radio88-feed` em `8086`, com o mesmo release do Feed. API, painel e PostgreSQL permaneceram saudáveis e não foram reiniciados. A imagem anterior foi preservada na tag `before-conteudos-mobile`.

## 18/11/2026 - Conteúdos no Institucional local

- Proposta implementada em `/conteudos`: novo dropdown no header com as quatro descrições, categorias compactas, busca e datas na URL, destaque, até seis recentes e link para a playlist. A rota legada `/debates` redireciona; Feed, Equipe e player permanecem.
- Conector server-side para as quatro playlists, cache e estados de erro/cobertura parcial. A chave legada retornou `403 ACCESS_DENIED`; o site usa o estado de indisponibilidade, sem conteúdo fictício. Catálogo persistente e validação ao vivo seguem pendentes.
- Docker em `8086`: reconstruído só o Institucional, mantendo o release do Feed, a API, o painel, o banco e o volume do site. Build, typecheck, lint dos arquivos alterados e testes de Conteúdos aprovados. BrowserOS: dropdown real e grade com seis vídeos em 390 px e desktop usando fixture separada. Suíte geral: 200 passaram; um teste de capa do player já falhava antes.
- [Integração](docs/integrations/conteudos-youtube.md) e [base Docker](docs/local-docker-baseline.md) documentadas. Sem deploy.

## 18/11/2026 - Base de homologação local no Docker

- Confirmado o projeto `radio88-feed` como base local: Institucional em `8086`, painel em `5181` e API em `3012`, com os quatro serviços saudáveis.
- Home conferida no BrowserOS e rotas principais e saúde verificadas por HTTP. A proposta Conteúdos não roda nessa imagem; os dois endpoints de YouTube/Debates responderam `404`.
- [Guia da base local](docs/local-docker-baseline.md) registra a imagem, os acessos e os cuidados para reproduzir o Compose e evoluir sem perder dados. Nenhum container ou volume alterado; nenhum deploy.

## 18/11/2026 - Descrições do menu Conteúdos

- Atualizadas as descrições do dropdown da proposta: Debate 88, Altar 88, Encerramento Enquete 88 e Cristo em Nós, conforme os textos fornecidos.
- Mantidos os nomes, ícones, playlists e comportamento de navegação existentes.

## 18/11/2026 - Seis vídeos em cada categoria

- Altar 88, Encerramento Enquete 88 e Cristo em Nós receberam amostras adicionais de suas playlists oficiais. Assim como em Debate 88, cada aba sem filtros tem um destaque e seis cards em “Mais de…”, sem repetir o destaque.
- Se houver filtros, a grade continua limitada a seis correspondências e não inclui vídeos fora da seleção. O link “Ver mais no YouTube” continua apontando à playlist de cada categoria. Datas e métricas são demonstrativas; a integração real não foi alterada.

## 18/11/2026 - Abas de categoria em Conteúdos

- A proposta usa o `Tabs` do shadcn/Radix existente, seguindo o visual segmentado da referência Base UI sem instalar outra biblioteca. Tipografia Archivo, hover azul claro, aba ativa azul com texto branco.
- As abas mantêm a categoria na URL e preservam busca e data ao trocar de programa. Alteração restrita ao protótipo, aguardando aprovação visual.
- Validação: lint e build isolado passaram. No BrowserOS, seta + Enter abriu Altar 88 e atualizou a URL; em 390 px, a página não apresentou rolagem horizontal.
- Refinamento: faixa compactada para 38 px no desktop (abas de 32 px mais a margem interna), com alvos de 44 px no toque. A aba selecionada usa o mesmo token azul de Anuncie e texto escuro para contraste. Apenas o protótipo foi alterado.
- Revisão visual seguinte: texto da aba selecionada em branco, conforme solicitado, preservando o azul de Anuncie e as dimensões compactas.

## 18/11/2026 - Simplificação da vitrine de Conteúdos

**Estado: proposta revisada para aprovação, sem mudanças no institucional funcional.**

- Topo reduzido ao título, com a tipografia de Feed/Debates. Removidos aviso superior, breadcrumb, slogan e descrições redundantes.
- Controles de busca e data sem caixa externa. Selects Radix de Ano/Mês/Dia com ícones Lucide e destaque azul em hover/foco, sem alterar componentes globais.
- Vitrine com seis itens quando disponíveis, sem repetir o destaque; filtros não buscam itens de fora para preencher a grade. O link Ver mais no YouTube leva à playlist da categoria.
- [Scan de interface](docs/design/conteudos/auditoria-visual.md) documentado. BrowserOS verificou seis cards e playlist de Debate 88, hover azul, seleção por teclado e layout de 390 px. Lint e build do protótipo passaram.
- [Plano 012](plans-ecossistema/plan-012-conteudos-youtube.md) atualizado: a vitrine não pagina; o catálogo subjacente permanece completo para consulta quando a integração for implementada.

## 18/11/2026 - Revisão visual de Conteúdos

**Estado: proposta revisada e aberta para aprovação; nenhuma alteração no site funcional.**

- Revisão do protótipo conforme o design institucional: header fixo de 64 px, cores, tipografia, espaçamentos, campos `Input`/`Select` e botões compartilhados. Feed e Equipe permanecem no header.
- Rodapé, redes sociais, WhatsApp e selos de lojas reaproveitados. A representação do mini player usa as classes institucionais sem executar áudio ou consultar a programação.
- Barra de categorias quebra em linhas no celular. Os filtros de data têm rótulos completos e valores padrão curtos; margem lateral no desktop evita colisão com a barra social.
- BrowserOS: hover e escolha de Altar 88 em desktop, escolha do dia 17 após Ano/Mês e troca para Cristo em Nós pelo menu de 390 px. Em 390 px, o documento não excedeu a largura do viewport.
- Lint, build isolado do protótipo e `git diff --check` conferidos. [Proposta](docs/design/conteudos/proposta.html) e [especificação visual](docs/design/conteudos/components.md) atualizadas. Publicação e integração com o YouTube seguem pendentes de aprovação.

## 17/11/2026 - Conteúdos / Plano 012

**Estado: proposta em preparação, aguardando aprovação; não implementado no site funcional.**

- Planejamento criado em [Plano 012](plans-ecossistema/plan-012-conteudos-youtube.md), como evolução do [Plano 011](plans-ecossistema/plan-011-debates-youtube.md).
- Header confirmado: INÍCIO, NOSSA RÁDIO, CONTEÚDOS com dropdown, FEED e EQUIPE. Feed e Equipe não serão removidos. Preservar Anuncie, Ouvir ao Vivo e Assistir.
- Quatro categorias: Debate 88, Altar 88, Encerramento Enquete 88 e Cristo em Nós; busca e filtros por ano/mês/dia.
- BrowserOS confirmou playlists públicas específicas das quatro categorias. Encerramentos podem não mencionar enquete no título; proposta usa associação à playlist, não apenas classificação textual.
- Protótipo isolado: [proposta](docs/design/conteudos/proposta.html), com componentes Radix existentes e dados demonstrativos identificados. Ainda não é uma integração real nem altera Docker/produção.
- Próximo gate: validar o protótipo no BrowserOS e submeter ao usuário; depois do aceite, executar etapas do plano com testes locais.

## Contexto do Plano 011

A página Debates e endpoints server-side foram implementados na etapa anterior, conforme [registro de integração](docs/integrations/debates-youtube.md). Há pendências de credencial no runtime local, catálogo persistente e histórico completo. O protótipo visual não comprova a resolução dessas pendências.

Este arquivo é o índice de evolução deste checkout a partir desta solicitação; os documentos anteriores permanecem preservados.

## 19/11/2026 - Disposicao do card No Ar

- Horario passa a compartilhar a primeira linha com No Ar / Radio 88 FM.
- Nome do programa e apresentadores compartilham a segunda linha em telas largas; apresentadores quebram para linha propria no mobile para preservar legibilidade.
- Altura, capa, cores e botoes de participacao/programacao preservados.
- Cinco testes de integracao Plano 007 aprovados. Atualizacao exclusiva do ambiente local; sem deploy em Producao.

### Refinamento visual do card No Ar

Identidade do programa a esquerda; horario com icone e locutores a direita, separados por linha vertical discreta. No mobile, a divisoria fica horizontal e os blocos se empilham. Mantidas capa, altura e acoes. Cinco testes de integracao aprovados.

- Ajuste fino: colunas do No Ar aproximadas, com menor espacamento e mais area para os locutores; mobile preservado.

- No Ar e nome do programa centralizados na coluna, com deslocamento discreto a direita em desktop; botoes centralizados abaixo.

## 19/11/2026 - Preparacao de release e controle de enquetes

- Branch codex/institucional-conteudos-programacao-20261119 agrupa Conteudos/YouTube, grade/No Ar, participacoes, Anuncie/midia kit, redes sociais e novo mini player/capas iTunes. Rota direta de enquete configurada no Vercel.
- Gestao: acao Retirar do ar, preservando respostas e sem republicacao automatica apos retirada manual; proximas enquetes continuam automaticas. Nenhuma escrita na agenda Google.
- Pendentes: operacao completa dos ouvintes, entrega das participacoes aos locutores, selecao e sorteios; nao estao liberados por esta entrega.
- Logo colorida do mini player gerou favicon PNG 48px/ICO, touch icon 180px e PNG social/Media Session 512px, com URL nova para caches. Google/mensageiros/Vercel podem reter a miniatura antiga ate nova captura.
- Gate: API de Producao ainda retorna 404 para programming/config; nao apontar o institucional oficial para Preview. Publicacao coordenada depende da promocao do Gestao/API e credenciais corretas.

### Rollout de producao - 19/11/2026

- Gestao/API publicados pelo commit 91b439a em Production, preservando a branch de Preview e sem merge na main. API health/ready 200. Backup Neon: backup-before-programming-release-20261119 (br-plain-term-axl7fwzd); migracoes 0017-0029 aplicadas pelo runner versionado.
- Seed real: 11 programas/37 horarios, repeticao com zero duplicacoes. Snapshot R2 production/radio-88 revisao 1 publicado pelo administrador, contrato publico validado e CORS oficial conferido. Capas locais nao foram copiadas entre buckets; usar upload autorizado na Producao.
- Super Admin provisionado por CLI segura, mantendo as duas contas legadas. E-mail confirmado pelo titular; verificacao e recuperacao entregues via Resend. Calendar read/manage/sync concedidos apenas explicitamente a conta raiz e auditados.
- OAuth de Producao concluido somente leitura; fonte 88 - ENQUETE ativa com Bom Dia 88. Agenda de origem nunca alterada. App Google ainda nao verificado: concluir publicacao/verificacao do app para evitar expiracao dos tokens em modo Testing.
- Institucional publicado da nova branch, sem main: primeiro deploy Ai1cS2QVnXc3461BdEhpRuhANBqx (9fa710c). Home oficial mostra programa e CTA da enquete real; formulario abriu sem envio de votos/cadastros de teste. Acao Retirar do ar presente no painel; nao executada em enquete real sem autorizacao especifica.
- 209 testes frontend + 26 backend institucional aprovados; build completo com feed production/radio-88 e SEO aprovado. Gestao: 38 testes de tela + 77 Calendar/PostgreSQL descartavel aprovados, typecheck/build API e build painel aprovados. Audit institucional: 5 moderados, zero altos/criticos (nao declarar audit zerado).
- Chave YouTube legada usa HTTP referrers e nao atende o backend. Criada chave separada radio88-institucional-youtube-backend-20261119, restrita somente a YouTube Data API v3; valor apenas em YOUTUBE_DATA_API_KEY, segredo Vercel Production/Preview. Chave antiga preservada. Validacao do canal real HTTP 200. Redeploy e validacao final do catalogo em andamento.
- Pendente de produto: entrega dos cadastros/participacoes aos locutores, selecao e sorteios. Retirada manual nao desativa automaticamente proximas enquetes e nao apaga historico.

### Conferencia final do catalogo e estrategia Git

- Redeploy Production 491LW7npNpdg4eEcwCb11iAG2GqG (8f69db4) READY com YOUTUBE_DATA_API_KEY server-side. BrowserOS confirmou catalogo real em /conteudos, destaque mais assistido e seis recentes, alem de /anuncie e formulario real por link direto sem gerar votos de teste.
- Titular aprovou integrar a nova branch na main e manter main como producao para preservar os hooks do CMS. Integracao somente fast-forward se main for ancestral; nunca force push.
- Google Agenda conectado em Production com leitura apenas. Fonte ativa 88 - ENQUETE / Bom Dia 88 confirmada; enquetes futuras reais agendadas e enquete atual visivel no CTA do site. Sem importar cadastros/votos ou tokens de Preview.
- Favicon/ICO/touch icon/Open Graph/Media Session e dados estruturados usam a identidade colorida. Cache de Google, mensageiros e miniaturas do Vercel pode atrasar a atualizacao externa.

### Encerramento do rollout

- Merge fast-forward aprovado pelo titular e concluido: institucional main 861a999; Gestao main 91b439a. Branches de trabalho preservadas. Institucional main em Production READY: 91fydZumWk5uc44AMN6KPXxyPKMm; API main READY: 6D484gHiyFxis3cKBTTojDuUtDKc; painel main READY: 5hbzT8hmx7bA4As6kjdoSaYMw5nC. Hooks continuam acompanhando main com o codigo novo.
- Logo colorida enviada tambem ao avatar do projeto Vercel. As capas musicais carregaram no ouvir oficial durante a conferencia; sem envio de votos/cadastros artificiais em Producao.
- Segredos temporarios de banco/OAuth/sessao removidos de /tmp. Senha raiz alterada pelo titular via recuperacao, revogando a sessao temporaria conforme esperado. Nao houve alteracao das senhas dos usuarios legados.

## 19/11/2026 - Privacidade e programacao mobile (somente local)

- Branch codex/programacao-mobile-privacidade-local, sem publicacao: politica completa em /privacidade com CNPJ 31.232.747/0001-07 e comercial@grupogtf.com.br, confirmados pelo titular. Alexa descrita apenas como reproducao ao vivo. Publicidade limitada ao paragrafo solicitado. Revisao final pelo responsavel/juridico antes de producao.
- Link discreto no footer, sumario, metadados, prerender e inclusao no sitemap. Mantidos noindex/exclusoes de URLs funcionais e privadas; sem prometer indexacao de todas as paginas ou ranking.
- Correcao da recusa de metricas: persiste denied, bloqueia eventos posteriores do GA e do Vercel Analytics. Padrao legado de coleta sem escolha nao foi alterado silenciosamente.
- Programacao usa carrossel nativo no mobile com gesto, setas, contador, teclado e movimento reduzido; grade desktop preservada, troca de dia reinicia a lista.
- Auditoria somente leitura do Search Console: sitemap Success, 7 indexadas/25 nao indexadas, incluindo 6 exemplos 403 e 6 exemplos 404 a investigar; sete URLs mobile precisam melhorar CWV. Nenhum pedido de indexacao enviado antes da publicacao aprovada.
- Detalhes, limites, fontes oficiais e checklist de publicacao: docs/privacy-seo-local-review.md.
- Detalhamento dos 403 identificou somente URLs PHP legadas; redirects permanentes especificos preparados para index.php/principal.php (home) e fatopopular_principal.php (grade). Efeito no firewall/Google so podera ser confirmado depois de publicar; producao nao alterada.

### Complemento solicitado: card No Ar e retirada de PHP

- Causa das cores encontrada: mapa de nomes de arquivos do Preview sem cor publicada pela API. Gestao na branch codex/program-image-edge-color-local ganhou migracao 0030, extracao Sharp no upload e imageEdgeColor por asset/snapshot. Sete assets locais preenchidos, repeticao zero; 272 testes unitarios API aprovados. Nenhum deploy ou migracao em Production.
- Compatibilidade dos snapshots antigos preservada. A cor publicada tem prioridade no Institucional; ausencia/erro mantem fallback, mini player continua com logo e a retirada de enquete continua respeitada.
- Titular solicitou remover PHP: pedidos Search Console enviados para index.php, principal.php e fatopopular_principal.php (prefixos especificos com variantes HTTP/HTTPS/www). Estado observado Processing request. Nao existe exclusao instantanea do historico de Pages. Preparado 410 Gone/noindex no site, substituindo a proposta anterior de redirects PHP; publicacao depende da aprovacao local.
- Enderecos antigos de privacidade e players receberam redirects especificos para as paginas equivalentes atuais. Nenhum bloqueio do dominio raiz.
- QA: 217 testes frontend, 29 servidor, typecheck/build/SEO aprovados; 272 unitarios API. Layout em 390px sem overflow e com contador/setas/troca de dia. Lint 0 erros/16 avisos preexistentes. Novas telas permanecem locais.
- Conferencia final HTTP no Docker: /privacidade e /programacao 200; PHP 410/noindex; aliases antigos de privacidade/audio/video 308 para equivalentes; rota inexistente segue 404. Quatro servicos saudaveis. Artefatos QA removidos e servidor temporario encerrado. Publicacao local das cores aguarda login do titular no painel; nova revisao 52 pendente, sem reabrir enquetes. Nao houve commit, push ou deploy desta entrega.

### Conferencia apos login e publicacao da grade local

- Login realizado pelo titular no BrowserOS; Publicar grade executado somente em http://127.0.0.1:5181/programas. Revisao 53 publicada no namespace preview/radio-88: 11 programas reais e 37 horarios, com imageEdgeColor nas seis capas de programas ativos. Programa de homologacao inativo ficou fora do snapshot publico.
- BrowserOS conferiu a home Docker: Temperatura Gospel com imagem carregada, cor recebida #FFB900, borda rgb(255,185,0), fundo derivado suave e altura 370px. Mini player preserva Logo Radio 88 FM. Bom Dia 88 tambem consta no snapshot com #E73C24, sem depender do nome/UUID do arquivo.
- GET local de enquete ativa para Bom Dia 88 e Temperatura Gospel retornou poll:null; CTA da home permanece OUVIR AO VIVO. Nenhuma enquete foi reaberta e nenhum voto/cadastro foi criado. Isto nao altera nem valida novamente o estado de uma enquete em Production.
- Pendencia de login/publicacao local encerrada. Nenhum commit, push, deploy, migracao de producao ou alteracao no Google Agenda realizado nesta conferencia.

## 19/11/2026 - Ajustes finais e publicacao autorizada

- Titular autorizou publicar os ajustes apos conferencia local. Programacao passa a ocultar o texto tecnico de fuso/vigencia e as datas de vigencia dos cards; horarios reais e regras da grade permanecem no backend.
- Media Session passa a oferecer somente PNGs da logo colorida (512/192/180), com URLs absolutas, reaplicacao no carregamento/reproducao/retorno da pagina e handlers de play/pause/stop no mesmo audio. Sem autoplay nem segunda instancia de streaming.
- Identificadores VOX da emissora, incluindo Radio Fm 88,7 - Volta Redonda, viram Radio 88 FM - O Som do Ceu! nos controles do sistema. Musica/artista continuam visiveis mesmo com audio pausado; fallback curto do mini player preservado.
- Testes novos de identificadores, metadata, PNGs, controles nativos e API indisponivel; conferencia fisica no Safari/iPhone segue necessaria, pois BrowserOS nao emula o painel de audio do iOS. Nao declarar compatibilidade fisica validada apenas por teste unitario.
- Rollout coordenado: backup/migracao 0030 e API de cores antes de publicar grade Production; depois Institucional com privacidade, SEO/410 PHP, carrossel e Media Session. Manter main como fonte de producao, sem copiar dados de Preview.
- Gate final: 237 testes frontend e 29 de servidor institucional aprovados; typecheck e build/prerender/SEO com Feed production/radio-88 aprovados, somente os dois artigos reais. Lint sem erros (16 avisos legados). API de cores commit 1b8c6d5 em Production READY (9559w9vQEaTTByFDsEo1wP1241zm); migracao/backfill Production concluidos com backup. Publicacao do snapshot oficial em conferencia.
- Confirmacao explicita adicional do titular recebida: publicar em Production todo o conjunto (programacao/audio, privacidade, SEO/410 PHP, recusa de metricas e carrossel) e Publicar grade oficial, sem reabrir enquetes. Bloqueio de confirmacao anterior resolvido; retomar somente essas operacoes autorizadas.

### Publicacao e conferencia nas URLs oficiais

- Main institucional a0b5d67 publicado com sucesso no deploy CNNCDKsiJY17sNQVGcaj696X6W8c (status Vercel success no GitHub). Politica publica com canonical /privacidade, index/follow, CNPJ e contato aprovados; sitemap inclui a politica e somente os dois artigos reais do Feed.
- API de cores em Production e grade oficial revisao 10 publicada pelo painel autenticado: 11 programas/37 horarios, seis capas com imageEdgeColor. Home oficial conferida com Temperatura Gospel, borda #FFB900 e altura 370px. CTA continua OUVIR AO VIVO, sem reabrir enquetes ou criar respostas.
- /programacao oficial conferida com seis cards de segunda e sem Vigencia, America/Sao_Paulo ou texto tecnico de fuso. Reiteracao do titular atendida: apenas horarios reais, nome do programa, locutores e conteudo editorial.
- Media Session oficial conferida no BrowserOS: Radio 88 FM - O Som do Ceu! quando sem musica e tres PNGs absolutos da identidade colorida. Safari/iPhone fisico ainda requer conferencia do titular; nao confundir teste Chromium com controle nativo do iOS.
- /index.php oficial retornou HTTP 410 no BrowserOS. Os pedidos de remocao PHP no Search Console seguem sujeitos ao processamento do Google; historico e indexacao nao desaparecem imediatamente.
- Complemento solicitado: hover dos cards de programacao com borda azul da radio, sombra leve e elevacao de 3px somente com mouse/ponteiro preciso. Sem zoom das imagens, sem cursor de link em cards informativos e sem transformacao/animacao com movimento reduzido. Carrossel por toque preservado.
- Complemento hover validado no Docker: quatro servicos radio88-feed saudaveis; borda rgb(3,137,226), sombra suave e nenhum deslocamento/transicao com prefers-reduced-motion ativo. Testes finais 237/237, typecheck e build/prerender/SEO de Production aprovados. Controle de audio oficial reproduziu e pausou a mesma transmissao; titulo Protetor - Rebeca Carvalho mantido apos pausa.
- Complemento 5f1820e confirmado Production READY no deploy CAUcQHYb4MZ43Xy7ZdcggaqqFSjw, associado a www.radio88fm.com. Pagina publica recebeu os seis program-card; conferencia em viewport de 440px sem overflow e sem vigencia, preservando o carrossel. Docker local tambem atualizado.
- Pendencia independente identificada no deploy automatico de Preview: FEED_NAMESPACE nao corresponde a VERCEL_ENV=preview, e o guardrail correto bloqueou o build DujgXuGrd1UrgJ4aiT65PqiRmvnx. Production concluiu normalmente. Ajustar futuramente as variaveis exclusivas de Preview para preview/radio-88 e seu bucket, sem remover a validacao nem misturar dados de producao/homologacao. Configuracoes Preview nao foram alteradas neste complemento visual.

### Card No Ar: alinhamento mobile

- Horario (com icone) e nome dos locutores centralizados acima dos botoes em telas abaixo de 640px. Disposicao desktop em duas colunas, cores das capas, altura e espacamento dos botoes preservados.
- Docker local reconstruido sem recriar API/painel/banco. BrowserOS conferiu em largura de 330px: text-align e justify-content center, informacoes acima dos botoes e sem overflow horizontal. 237 testes e typecheck aprovados; build/prerender/SEO no Docker aprovado. Nenhuma alteracao nas enquetes ou nos dados da grade.

## 19/11/2026 - Planejamento 016: ouvintes, promocoes e premios

- Analise solicitada com Context7, grill-me e improve-codebase-architecture; scan independente somente leitura do Gestao e inspecao do institucional/Radio88App local. PostgreSQL, Expo e Clerk pesquisados via Context7; gate juridico consultado em fontes oficiais SPA/ANPD. Dependencias internas grilling/codebase-design/domain-modeling e ferramenta Skill nao disponiveis; nao declarar execucao delas.
- Plano preliminar em plans-ecossistema/plan-016-promocoes-ouvintes-apuracao-premios.md. Aceites registrados: sorteio dentro do Gestao e login para promocoes, preservando identificacao opcional nas enquetes. Candidato recomendado para aprofundar: reconhecimento/origem do ouvinte; interface ainda nao definida, aguardando escolha.
- Sorteio auditado ja existe e deve ser preservado. Friccoes observadas: CPF ausente, divergencia de revogacao campanha/enquete, proveniencia declarada pelo cliente e revalidacao de autorizacao durante espera de lock. Capacidade de conferencia/premios/entrega proposta, nao implementada. Codigo local do app nao comprova versao das lojas.
- Plano separa perfil, inscricao, apuracao, contemplado e entrega; propoe numeracao/dedupe transacionais, CPF protegido, RBAC minimo, timeline e metricas sem PII, fases com testes/Docker/aceite. Regras de multiplicidade, verificacao, idade, ganhadores e retirada ainda dependem da entrevista.
- Relatorio visual temporario architecture-review-<timestamp>.html, fora do repositorio, com candidatos antes/depois e recomendacao. Nenhum dado pessoal/segredo lido, nenhuma alteracao nos outros repos, nenhuma suite executada e nenhum deploy/migration/commit nesta entrega. Alteracoes preexistentes em progress.md e Radio88App preservadas.
- Aceites adicionais do Plano 016: candidato A escolhido; validar CPF na inscricao e conferir titularidade documental apenas do contemplado antes da entrega, conforme regulamento. Continuidade planejada: perfil reutilizavel em novas promocoes, com inscricao/numero e aceite proprios; sem recadastro, sem adesao automatica e sem tratar login como comprovacao do CPF. Aprofundamento documental na secao 14, ainda nao implementado.
- Esclarecimento aprovado: site/app e enquetes sem login obrigatorio; autenticacao somente na jornada de sorteios e acesso ao proprio perfil/inscricoes. O controle de ouvintes identifica apenas perfis cadastrados e vinculos autorizados, sem identificar visitantes anonimos nem converter votos em inscricoes ou consentimento de marketing. Atualizacao documental, sem mudanca funcional.

## 20/11/2026 - Plano 016, primeira fatia de ouvintes sem Clerk

- Titular alterou a decisao: autenticacao propria por e-mail e senha; adicionar e-mail aos dados nome/bairro/cidade/WhatsApp/CPF. Site, streaming e enquetes continuam livres. Clerk nao foi adicionado; codigo preexistente do Radio88App nao foi alterado. API web/native preparada; cliente nativo novo ainda nao implementado.
- Campanhas, banners comerciais e modais ficam para revisao posterior; nenhum sorteio/premio novo criado nem dado legado fundido por telefone. A implementacao desta entrega e identidade/perfil + diretorio somente leitura, nao todo o roadmap do Plano 016.
- Gestao recebeu migration aditiva 0031, conta pendente cifrada, Argon2id, unicidade de e-mail/CPF, verificacao e reset de uso unico, sessoes revogaveis por transporte e fila duravel cifrada de e-mail. Fachada web no mesmo dominio usa cookie HttpOnly, Origin/CSRF e IP autenticado pelo servidor; app futuro usa Bearer opaco separado. Configuracao exige chaves separadas; PII/segredos nao entram em analytics ou logs. Revisao independente identificou isolamento de IP atras de proxy e disputa de cadastro pendente; ambos tratados e cobertos por testes.
- Novo painel /ouvintes/perfis com filtros, tabela, paginacao e historico; /ouvintes/cadastros preservado. Usa permissoes globais existentes, sem grants novos. Formulario /minha-conta no institucional com mascara, recuperacao/verificacao, perfil e logout; pagina no-store/noindex, fora do sitemap/analytics. Politica descreve conta apenas quando habilitada.
- Resend explicitamente ADIADO pelo titular. Nenhum e-mail real enviado. Autenticacao real fica desativada por flag; nao remover verificacao de e-mail para contornar esta pendencia. Diretorio local habilitado separadamente. Nenhum usuario/teste criado na base local corrente.
- Testes: 17 testes de seguranca/integracao de contas passaram em PostgreSQL descartavel novo, incluindo concorrencia real e locks; regressao API com flags desligadas: 288 testes passaram, 116 ignorados por gates das suites (inclui testes de integracao nao executados nessa rodada). Painel: 180 testes passaram e build/typecheck aprovados. Institucional e servidor com suites executadas; resultados finais registrados abaixo apos fechamento. Sem afirmar auditoria completa ou compatibilidade nativa em aparelhos reais.
- Docker iniciado; backup privado previo do banco local em /tmp/radio88-before-plan016.dump. API/painel/institucional reconstruidos, PostgreSQL/volumes preservados. Atualizacao inicialmente bloqueada pelo VERCEL_ENV=preview herdado com callback OAuth local; restaurado o unset VERCEL_ENV que o comando anterior usava, sem mudar o guard de OAuth nem escrever/excluir eventos Google. API conferida depois: /health 200, diretorio sem sessao 401, contas desativadas 404; migration 0031 aplicada; 1 perfil legado, 0 inscricoes legadas e 0 contas novas na consulta local atual. Totais atuais nao sao uma comparacao de contagem antes/depois.
- Imagens before-plan016 preservadas para reversao. Compose do diretorio/worker e runbook salvos; snapshot de ambiente local protegido e ignorado pelo Git. Site conferido no BrowserOS com Altar 88, mini player e navegacao sem login. Diretorio autenticado aguarda login do titular no painel local; verificacao automatizada de permissao/lista/detalhe passou com fixtures sinteticas.
- Nenhum commit/push/deploy de Production, migracao Neon, grant administrativo novo, mudanca nas campanhas/banners nem alteracao no app distribuido. Plano e docs/listener-accounts-local.md distinguem implementado, desativado e futuro.
- Fechamento automatizado: institucional 260/260 testes em 53 arquivos, servidor 33/33 testes, typecheck aprovado e build/prerender/SEO do Docker aprovado; painel 180/180 e build aprovados. Lint institucional sem erros, 16 avisos legados. Os 17 testes novos de conta/concorrencia e os 288 testes de regressao API sao rodadas distintas, com suas flags documentadas. PostgreSQL descartavel de testes parado depois da execucao, sem afetar o banco da radio.

## 2026-11-23 - Plano 016: quadro de execucao e historico de ouvintes

- Quadro no inicio do Plano 016 diferencia implementacao local, ativacao pendente e etapas futuras. Secoes antigas de analise/Clerk nao prevalecem sobre os aceites posteriores. Arquivo enviado ao painel lateral do Codex.
- Proxima tarefa executada: historico paginado de participacoes em campanhas no detalhe de Ouvintes. API aceita page/pageSize (20 por padrao, maximo 50), devolve participationsPagination e ordena por created_at/id; UI reutiliza navegacao de paginas, cache por operador/perfil/pagina e cancelamento da requisicao.
- Migration aditiva 0032 indexa listener_profile_id/created_at/id; sem novos grants, exportacoes ou vinculos de cadastros. Contatos continuam restritos. Enquetes seguem com contagem de mensagens identificadas, nao historico detalhado.
- Testes em PostgreSQL descartavel: 121 participacoes sinteticas, sete paginas, desempate de datas, isolamento de outro ouvinte, rejeicao de parametros, 404 e autenticacao. 17 testes de contas/seguranca aprovados; typecheck API aprovado. Painel: suite completa inicial 181 testes e build aprovados; contrato adicional incluido depois (resultado final registrado na conclusao).
- Limite conhecido: paginacao administrativa por offset e consulta viva, sem snapshot consistente entre cliques sob novas inscricoes; nao reutilizar essa listagem como conjunto de apuracao. Essa responsabilidade permanece no modulo futuro de sorteios.
- Resend real e ativacao de contas continuam adiados. Nenhuma promocao/sorteio novo, alteracao do app, push ou publicacao em producao. Homologacao visual autenticada depende de login local do titular.

- Conclusao da rodada 23/11: 182 testes do painel aprovados; imagens Docker de API/painel atualizadas localmente, migration 0032 aplicada, API /health OK, painel saudavel. BrowserOS autenticado: sidebar Ouvintes, lista e detalhe de cadastro legado sem participacoes conferidos; paginacao longa validada em banco descartavel, nao na base de trabalho. Resend/contas publicas permanecem desabilitados.

## 2026-11-23 - Plano 016 A4: Resend real e ativacao local

- Chave Resend existente localizada em arquivo privado de outro checkout do projeto e reutilizada sem exibir valores. Arquivos locais de API/site ignorados pelo Git, modo 0600; nenhum segredo no frontend. Dominio verificado com open/click tracking desativados.
- A4 implementada e ativa no Docker local: API, fachada de conta e worker separado. Healthcheck agregado e logs de status sem PII adicionados ao worker. HTTP 2xx sem id do provedor deixa de ser considerado aceite de envio.
- Validacao: quatro testes novos do adapter; 17 testes de contas/seguranca e typecheck aprovados. Smoke completo real em banco descartavel confirmou verificacao, recuperacao, rejeicao da senha antiga, revogacao de sessao e limpeza de payload. Dois e-mails de teste autorizados; ambos confirmados delivered no Resend (entrega ao servidor, nao comprovacao de leitura).
- BrowserOS abriu /minha-conta com login/cadastro e campos corretos. Fachada responde 401 sem sessao; API saudavel e worker saudavel. Sem cadastro ficticio na base de trabalho; Production nao alterada.
- Titular aprovou uma inscricao por ouvinte/promocao para B. Regulamento/elegibilidade ou escopo somente rascunho perguntados antes da ativacao; inscricoes, premios e sorteios novos nao implementados nesta rodada.
- Orientacoes dos agentes da pasta agents do projeto (Tech Lead, Backend, Security e QA) utilizadas, adaptadas a stack atual; nao usadas definicoes de agentes do Codex.
- Esclarecimento posterior: regulamento sera definido por promocao na criacao, nao globalmente. Condicoes externas (Instagram/curtir/compartilhar) nao sao comprovadas pelo login. Perguntado se a equipe conferira manualmente o contemplado; implementacao de inscricoes aguarda esse aceite, sem simular validacao externa.

## 2026-11-23 - Plano 016 B1/B2: regulamento e inscricao autenticada

- B1 implementada: Campanhas > Regulamento, texto/condicoes externas por campanha, historico de versoes com autor/data, controle de versao concorrente e opt-in somente em rascunho sem inscricoes legadas. Primeira inscricao congela regras; pausa/encerramento continuam disponiveis.
- B2 implementada: /promocoes/:slug no institucional, leitura do regulamento, aceite explicito, login do ouvinte, numero e recibo. API web/native reutiliza a conta completa verificada; nao aceita profileId do cliente. Uma inscricao por perfil/promocao, transacao e constraints contra duplicidade. Reenvio valido retorna mesmo recibo.
- Nenhum vinculo automatico com participantes de enquetes, nenhum e-mail adicionado ao formulario de enquetes. Conferencia de acoes sociais e responsabilidade manual do marketing, sem verificacao automatica nem comprovacao de CPF pelo login.
- Migration 0033 aditiva e guards nas duas tabelas bloqueiam contorno por rotas legadas nas campanhas protegidas. Campanhas antigas nao foram convertidas. Gate LISTENER_PROMOTIONS_ENABLED desligado por padrao e mantido desligado no ambiente de trabalho ate configurar/homologar uma promocao propria.
- Agentes/diretrizes utilizados da pasta agents do projeto: Tech Lead, Backend, Security, QA e frontend institucional; revisao por riscos e contratos, adaptada a stack atual.
- Testes em staging: API unitarios 282, painel 183, institucional 263, servidor 34 aprovados. Integracao B1/B2 9 testes; rodada final repetida pelo responsavel em banco descartavel novo, incluindo as ultimas assercoes das tres rotas legadas, todos aprovados. Typechecks e builds aprovados; build Docker completo do institucional concluido.
- Backup privado antes da migration: /tmp/radio88-before-plan016-b.dump. API/painel/institucional atualizados no Docker local e saudaveis; worker preservado. BrowserOS autenticado: botao Regulamento e formulario abertos, sem salvar/alterar campanha. API de promocao inexistente retorna 404. Inscricao real completa em navegador ainda depende de promocao/conta de homologacao; cliente nativo ainda nao homologado em aparelho.
- Sem criacao/publicacao de promocao real, sem dados sinteticos na base de trabalho e sem deploy/merge de producao. Apuracao, suplentes, conferencia e entrega permanecem nas etapas posteriores.

## 2026-11-23 - Proximo par Plano016: entrevista operacional

- Revisadas as consultas de ouvintes e participacoes e os agentes Product Manager/Tech Lead/Security da pasta do projeto.
- Propostas B3 (inscritos por promocao) e B4 (consultas separadas de ouvintes/enquetes), sem novo CRM/banco paralelo, merge de identidades ou ampliacao automatica de acesso.
- Context7 consultado sobre chaves de cache e consultas paginadas; regra de negocio continua definida pelo titular e docs.
- Perguntado se locutores permanecem apenas nas mensagens/nome/bairro de seus programas e marketing/admins permissionados concentram inscricoes/contatos. Aguardando resposta antes de implementar novas consultas/alterar RBAC. Nenhum codigo ou dado operacional alterado nesta rodada.

## 2026-11-23 - Plano016 B3/B4: inscritos e separacao operacional

- Aceite registrado: locutores permanecem no escopo de mensagens/nome/bairro de seus programas; contas/inscricoes/contatos restritos a operadores globalmente permissionados. Sem novos grants e sem alteracao das rotas de enquetes.
- B3: consulta Campanhas > Inscritos com busca por nome/bairro/cidade, situacao, pagina, numero/recibo, data e versao do regulamento. GET /api/admin/campaigns/:id/promotion-entries exige campaign.read E listener.read globais; contatos exigem listener.phone.read global. Sem CPF completo, hashes, IP, dispositivo ou dados de contas no DTO. Perfis apagados omitidos tambem do total; inscricoes legadas sem recibo nao entram.
- B4: Ouvintes distingue Todos os perfis, Contas verificadas e Perfis sem conta (legados); aviso de que conta nao equivale a inscricao, sem mesclar identidades ou reidentificar votos. Link de mensagens so para participation.read no workspace existente. Contatos falham fechados tambem na UI; troca de operador/campanha limpa contexto e pagina, queryKeys isoladas, gcTime zero e sem placeholder entre contextos.
- Agentes do projeto Backend/Security/QA/Tech Lead e CMS/UI-UX utilizados como diretrizes, em staging separado por camada; main revisou o contrato e aplicou seletivamente 17 arquivos. Sem migration nem configuracao privada nova.
- Validacao: API 286 unitarios; 8 integracao PostgreSQL descartavel (rodada final apos limite page<=1000000), painel 199 testes; typechecks e builds aprovados. Regressao completa do painel repetida apos pequena limpeza do teste de regulamento da etapa anterior. Sem dados sinteticos na base de trabalho.
- Docker API/painel atualizados, /health OK, institucional e worker preservados. BrowserOS abriu deslogado; homologacao visual autenticada solicitada ao titular e ainda pendente no momento deste registro. Gate de inscricoes permanece inalterado/desligado; nenhuma promocao real aberta, nenhum deploy.
- Limites: consulta viva por offset nao e snapshot de apuracao; interface nao executa sorteios, conferencia/entrega ou exportacoes. Sem teste em aparelho nativo nesta fatia.

## 2026-11-23 - Plano 016: aceite e inicio da apuracao protegida
- Titular aprovou ganhadores e suplentes configuraveis por promocao/regulamento, ressorteio com motivo e aprovacao por outro operador. Implementacao em andamento, ainda nao homologada nem publicada.
- Conferencia BrowserOS B3/B4 realizada: Inscritos retornou vazio na fixture expirada; grupos verificadas (zero) e legadas (um perfil) responderam; detalhe abriu sem alterar dados. Isso nao homologa inscricoes reais nem todas as permissoes com outro papel.
- Proxima fatia preserva sorteio legado e exige snapshot imutavel, selecao criptografica sem repeticao, idempotencia, revalidacao de autorizacao apos locks e historico de aprovacao. Contemplados permanecem sujeitos a conferencia manual; nenhuma entrega/publicacao automatica.
- Context7 PostgreSQL consultado: READ COMMITTED retorna versao atual apos espera de FOR UPDATE; locks devem seguir ordem consistente. Documentacao tecnica nao define regulamento comercial.

## 2026-11-23 - Plano 016: apuracao protegida implementada localmente
- Integrados 15 arquivos API e 10 painel, com verificacao de hashes de origem antes da aplicacao; alteracoes anteriores preservadas. Migration aditiva 0034, sem novos grants, contas ou promocoes reais.
- Regulamento versiona quantidade de ganhadores (1..100) e suplentes totais ordenados (0..100), congelados apos inscricoes. Institucional exibe quantidades quando retornadas pela API, mantendo compatibilidade com payload antigo.
- Campanhas de sorteio oferecem Apuracao: snapshot imutavel, hash canonico, selecao criptografica sem repeticao, recibos/numeros sem CPF ou contatos, estado provisorio e historico paginado. Campanha precisa encerrada e gate/permissoes globais validos.
- Ressorteio exige motivo e outro operador autorizado; revalida solicitante/aprovador apos locks, preserva resultado e aprovacao anteriores. Substitui TODO o conjunto (ganhadores e suplentes), exclui todos os selecionados anteriores, usa snapshot raiz ainda elegivel e nao promove suplentes automaticamente; comportamento explicitado na UI.
- Protecao de bypass nos endpoints legados e no banco; sorteio legado verdadeiro preservado. Rate limit 5/minuto; corrigido tratamento HTTP429 que antes virava500. Idempotencia vincula ator/acao/entrada.
- Testes finais no checkout: API294 unitarios/36arquivos e13 integracao PostgreSQL descartavel aprovados; painel225/32arquivos, lint e tipos aprovados; institucional3 testes focados aprovados e build Docker/SEO completo. Builds Docker API/painel/institucional concluidos. diff --check aprovado.
- Runner final isolado de .env via DOTENV_CONFIG_PATH=/dev/null e pool10: primeira repeticao no checkout sofreu pool local pequeno, corrigida sem mudar configuracao operacional; rodada final13/13 e294/294 passou. Sem enviar e-mail real ou inserir fixture na base operacional.
- Docker local atualizado: API /health OK, painel e minha-conta200, migration0034 aplicada na inicializacao. BrowserOS autenticado conferiu novos campos em Regulamento; fixture disponivel nao e promocao protegida de sorteio, portanto apuracao completa foi homologada por integracao/RTL, nao por sorteio visual real.
- Inscricoes e apuracao reais continuam desativadas por padrao. Sem deploy, merge, alteracao do app, conferencia documental ou entrega. Proxima fase: conferencia do contemplado, suplencia operacional e premios/retirada, com regras proprias antes de ativacao real.

## 2026-11-23 - Inicio da etapa de premios, conferencia e entrega
- Titular autorizou implementar premios/contemplados, conferencia manual do marketing e contato/retirada. Em andamento, nao concluida.
- Escopo tecnico: catalogo/alocacao vinculada a apuracao, estados de conferencia, registro de contatos e entrega unica auditada; sem fotos de documentos, sem CPF completo em listagens, sem mensagens automaticas.
- Pergunta operacional enviada sobre retirada pelo proprio contemplado versus terceiros; nao presumir autorizacao para terceiros. API/painel em staging separado, sem operacao real ou deploy.
- Titular confirmou necessidade de retirada por terceiro. Procedimento proposto: nome do recebedor, conferencia manual de autorizacao do contemplado e documento do recebedor, referencia interna/operador/data, sem foto ou CPF completo; confirmacao dos detalhes solicitada. Nao liberar retirada de terceiro sem campos e verificacoes obrigatorios.
- Decisao posterior do titular prevalece: retirada por terceiro exige somente nome e documento do contemplado. Implementacao usa nome e CPF cadastrado para conferencia transitoria no backend, sem registrar CPF novamente nem exigir dados/autorizacao do terceiro. Isso nao comprova por si so autorizacao ou titularidade; equipe continua responsavel pela entrega.

## 2026-11-23 - Plano016: premios, conferencia e entrega concluidos em local
- Integrados seletivamente12 arquivos API e9 painel apos conferir hashes originais/finais; nenhuma alteracao anterior revertida. Agentes Backend/Security/QA e CMS/UI-UX do projeto utilizados como orientacao, preservando Fastify/PostgreSQL/React existentes. Context7 PostgreSQL consultado para locks/consistencia transacional.
- Migration0035 aditiva: catalogo/estoque de premios, alocacao ligada ao recibo/apuracao, conferencias versionadas, tentativas de contato, entrega unica e historico de substituicao. Seis capacidades especificas novas, sem grants automaticos. Operacoes negadas por padrao e protegidas por LISTENER_PROMOTION_AWARDS_ENABLED.
- Campanhas > Premios e entregas: configuracao de quantidade, local/endereco/instrucoes/prazo de Brasilia e retirada por terceiro; premio congelado apos alocacao. Contemplado precisa pertencer ao resultado atual; estoque/alocacao/entrega com locks, versao esperada e idempotencia.
- Conferencias externa/documental separadas e manuais com motivo/autor/data; contato exige promotion.award.contact e listener.phone.read globais. Nome/localidade sao distintos de contatos restritos; revalidacao final tambem impede vazamento se permissao de contato for revogada durante leitura.
- Retirada por terceiro segue decisao final do titular: nome e CPF do CONTEMPLADO, sem dados ou documento do terceiro. Backend compara nome canonico e CPF cadastrado/HMAC; entrada transitoria, sem nova copia em registros/DTO/logs. Conhecer CPF nao e prova de autorizacao. Sem fotos/anexos ou mensagens automaticas.
- Entrega exige conferencias aprovadas, prazo vigente, premio/modalidade disponiveis e nenhuma entrega anterior. Registra referencia unica/operador/data. Ressorteio bloqueado quando houver responsabilidade ativa ou entrega; convocacao explicita do proximo suplente elegivel preserva alocacao impedida/cancelada e cria nova conferencia pendente, sem escolha arbitraria.
- Testes finais repetidos no checkout efetivo: API299 unitarios/37arquivos,12 integracao PostgreSQL da etapa e13 regressao da apuracao; painel262 testes/34arquivos, lint e tipos aprovados. Duas assercoes adicionais do responsavel reforcam bloqueio visual em estados entregue/substituido. Builds Docker API/painel local/QA concluidos; diff --check aprovado.
- BrowserOS com Docker QA isolado3015/5185 e banco plan016_phase5_browser_test: login sintetico; cadastro premio; alocacao; entrega pendente bloqueada; aprovacao; contato manual; CPF divergente recusado sem eco; impedimento; convocacao proximo suplente; nova conferencia; retirada por terceiro com nome/CPF corretos; referencia unica e ausencia de segunda entrega apos recarregar. Nenhum email ou premio real.
- Achado visual corrigido: gerenciador de senhas preenchia documento com credencial administrativa. Campo passou a documento mascarado/identificado como nao-login, sem React/query-state persistido; no BrowserOS final nao houve preenchimento indevido. Formularios de conferencia/contato bloqueados em registros entregues/substituidos.
- Docker operacional local atualizado e0035 aplicada. API /health OK; gates de inscricoes/premios reais permanecem false, sem novos grants em contas reais. Base operacional nao recebeu fixtures; QA separado preservado para inspecao. Sem commit/push/merge/deploy ou mudanca no Radio88App.
- Proximo bloco: consultas operacionais globais (ganhadores por promocao/premio/periodo/situacao, filas de pendencias e historico de premios do ouvinte), mantendo separacao de enquetes/contas. Depois jornada publica Minhas inscricoes e app, metricas/retencao/rollout. Nao declarar Plano016 completo.

## 2026-11-23 - Inicio das consultas operacionais e jornada institucional
- Titular autorizou etapas4/5: busca de ganhadores/filas/historico por perfil, catalogo publico, Minhas inscricoes e retorno seguro aposlogin. Confirmou catalogo publico e resultados privados somente do titular; nenhuma publicacao de outros ganhadores.
- Skills solicitadas carregadas. Impeccable context executado; PRODUCT.md registra fatos confirmados e direcao em docs/plan016/consultas-jornada-design.md. Identidade visual existente preservada; modoOperate, sem redesenho da marca ou imagens decorativas inventadas.
- API/painel em staging separado, institucional no checkout atual. Implementacao e testes em andamento; nenhum deploy/grant/gate real autorizado.

## 2026-11-23 - Plano016: consultas operacionais e jornada institucional concluidas em local
- Concluidas as etapas4/5 solicitadas. Visibilidade confirmada pelo titular: catalogo publico; recibos/resultados somente do proprio ouvinte autenticado. Sem nomes publicos de outros contemplados e sem unir enquetes, legados e contas de promocoes.
- Integracao seletiva com hashes originais conferidos:13 arquivos API e14 painel. Orientacao dos agentes do projeto Backend/Security/QA/CMS/UI-UX e skills web-design-guidelines, impeccable, frontend-design e design-taste; mantidos tokens/fontes/componentes do institucional.
- Campanhas > Fila operacional (/campanhas/operacao): filtros por promocao/premio/periodo civil da alocacao/situacao, filas Conferencia/Retirada, paginacao e deep link para operacao existente. Ouvintes > perfil inclui premios/entregas por ID exato, sem inferencias. Permissoes globais e contatos restritos rechecados; nenhum grant novo automatico.
- Institucional: /promocoes publico, /promocoes/:slug com regulamento/aceite/recibo e /minhas-inscricoes privado, com resultado individual e orientacoes autorizadas. Login retorna somente para rotas allowlist, sem inscrever automaticamente. Sessao revalidada em foco/visibilidade; recibo oculto e aceite limpo durante conferencia, troca de titular/logout nao restauram resposta atrasada.
- Facade same-origin com pagina/query/metodos limitados, sem Bearer do navegador e sem cookie no catalogo publico. Rotas privadas usam shell CSR proprio (sem hidratar home), no-store/no-referrer/noindex e exclusao de analytics. Somente catalogo publico incluido no sitemap; nenhum recibo/perfil/resultado no sitemap.
- BrowserOS percorreu catalogo -> login/retorno -> aceite -> recibo1 -> Minhas inscricoes; Gestao aprovou premio pendente que saiu de Conferencia e entrou em Retirada, refletindo local/prazo/terceiro no institucional. Filtros combinados funcionaram. Perfil com mesmo nome/telefone e sem conta manteve zero premios.
- Novo cadastro sintetico via UI, confirmacao pelo outbox local SEM envio ao Resend, login, area vazia, inscricao2 e recibo: nao viu premio de outra conta. Resend real foi homologado anteriormente na A4; nao confundir esta simulacao com novo teste de entrega externa.
- Responsividade medida em390/1440px sem overflow do documento; no painel390px tabela960px rola apenas no container358px. Capturas em .impeccable/review incluem jornada privada, detalhe da promocao, cadastro e prazo. Revisao independente final: disposition ship para os fixes de recibo/sessao e prazo completo; sem bug material na revisao backend/privacidade. DESIGN.md e docs/plan016/consultas-jornada-homologacao.md registram criterios/limites.
- Testes finais no checkout efetivo: API303 unitarios/38arquivos +12 integracao PostgreSQL, painel294/37arquivos, institucional299/59arquivos +6 facade. Tipos/lints/builds aprovados; lint institucional sem erros,17 avisos existentes; warnings de bundle/Browserslist existentes. Build Docker preservou Feed configurado e validou SEO.
- Docker local atualizado em3012/5181/8086; fontes finais do institucional conferidas por hash. Homologacao separada3015/5185/8088, banco descartavel55479. O build encontrou disco cheio e Docker parou; com autorizacao expressa foi executada somente limpeza de cache de builds. Nenhum container, imagem em uso, volume ou banco foi apagado; servicos recuperados. Disco continua com pouca folga e deve ser acompanhado.
- Gates efetivos reais de inscricoes/apuracao/premios continuam false; catalogo operacional principal vazio intencionalmente. Fixtures/credenciais somente em /tmp/radio88-phase6-browser; nao foram para a base real ou seed. Sem commit/push/merge/deploy/alteracao do app.
- Proxima etapa proposta: checklist de rollout/operacao (regulamento de promocao piloto, perfis RBAC explicitos, retencao/monitoramento e homologacao Preview), seguido de cliente Radio88App e metricas agregadas conforme roadmap. Plano016 completo ainda NAO concluido.

## 2026-11-23 - Plano017: separacao de Sorteios, paginas e operacao de enquetes
- Titular pediu PLANEJAMENTO antes de Preview/Production. Plano novo em plans-ecossistema/plan-017-sorteios-editorial-banners-e-enquetes.md, como evolucao do Plano016, sem reescrever nem declarar perdido o que foi implementado.
- Agente condutor definido conforme a pasta do projeto: Tech Lead/Arquiteto, com Product Manager, UI/UX, Mobile First, Backend/Database/Security/QA e Documentation. Responsabilidades adaptadas a stack real Fastify/PostgreSQL/React; nao migrar para .NET/MySQL por exemplos antigos dos agentes.
- Referencias docs/codigo/plan016 lidas; architecture-patterns aplicada ao monolito modular e migracao aditiva. Impeccable context carregado, mundo existente preservado; Web Interface Guidelines e Writing Guidelines consultadas. grill-me local apenas encaminha a ferramenta grilling indisponivel; rodada de duvidas feita pelo mecanismo disponivel, sem alegar execucao da ferramenta ausente.
- Aceites expressos: resultados continuam privados; Campanhas/formularios e Cadastros legados ficam separados de novos Sorteios; CRUD por campos com capa, descricao, premio e regulamento, sem copiar o editor livre do Feed.
- Plano inclui modulo/rotas/workspace Sorteios, adocao dos registros com promotion_policy sem trocar IDs, bloqueio de bypass legado inclusive no rascunho, edicao/publicacao separadas da abertura da inscricao, midia R2 e banner com destino tipado. Numero registrationNumber existente vira confirmacao amigavel; UUID continua interno, sem virar senha ou consulta publica.
- Propostas de Ouvintes e Enquetes reduzem caixas, preservam permissoes e identidades separadas; resultados/opinioes lado a lado no desktop e seletor mobile. Sem aprovacao obrigatoria de mensagens, publicacao de ganhadores ou nova automacao de sorteio.
- POC independente em docs/design/plan017-sorteios-poc.html e brief em docs/design/plan017-proposta.md. Servidor temporario loopback8094 entrega somente esse HTML; arquivos privados, escritas e conexoes de API bloqueados. Capa pode ser pre-visualizada localmente sem upload. Dados ficticios em memoria, sem login/cookie/banco real.
- Nove testes de prototipo passaram: ausencia de API/storage/alert, login sem autoinscricao, aceite/numero amigavel, limpeza no logout, estados encerrado/futuro, texto escapado, enquete sem moderacao, links do header preservados, todos os campos editaveis refletidos na previa e menu administrativo mobile. Testes nao comprovam o futuro backend funcional.
- BrowserOS mediu390/1440px sem overflow em pagina de sorteio e workspace de enquetes; capturas em docs/design/plan017-evidencias. Revisao independente de arquitetura nao encontrou falha material no plano. Revisao visual final aprovou a POC para apresentacao apos corrigir menu proprio do Gestao mobile e reflexo dos campos de descricao/premio/regulamento na previa; nao equivale a aceite do titular ou homologacao funcional. Nenhum container, migration, banco, permissao ou codigo funcional alterado nesta rodada.
- Fechamento: nove testes repetidos e diff --check aprovados. BrowserOS confirmou tambem a jornada simulada conta -> aceite -> numero000123; nenhum cadastro real realizado. Evidencias incluem pagina publica desktop/mobile, Sorteios/Ouvintes desktop, Enquetes desktop/mobile e menu mobile. Teclado completo e Safari real permanecem criterios da futura implementacao, nao homologados por esta POC.
- Proximo aceite: disposicao/navegacao da POC, incluindo faixa da conta e URL raiz reservada. Depois executar fases com testes e demonstracao local. Sem Preview, commit/push, merge ou deploy autorizado pelo planejamento.

## 2026-11-23 - Plano017: proposta de Enquetes revisada para operacao
- Titular pediu melhorar a gestao de enquetes com lista/filtros a esquerda e participacoes a direita, abrindo a participacao ao clicar. Alteracao somente na POC e documentacao; sistema funcional, Calendar, banco e producao permanecem intactos.
- Web Interface Guidelines atualizadas consultadas. Impeccable layout/Operate aplicadas sem rerodar context ja carregado na sessao; avaliacao estrutural independente pelo agente UI/UX do projeto e detector de layout sem achados mecanicos. Isso nao substitui conferencia visual.
- Nova composicao em duas colunas: enquetes 280-320px, painel direito com contexto, resultados recolhiveis e mensagens com previa curta. Clique abre o texto completo no mesmo painel, sem modal ou terceira coluna. Voltar/Anterior/Proxima, busca e ordenacao por enquete, paginacao local, anonimas e estados vazios/agendados/texto apenas.
- Em390px e larguras intermediarias, fluxo Enquetes -> Participacoes -> Mensagem, sem empilhar duas listas. Filtros e selecao preservados; abrir nao aprova, publica ou marca como lida. Busca privada somente em memoria, sem URL/storage/API. Nenhum contato ou documento exposto nos exemplos.
- Dezessete testes da POC passaram; diff --check aprovado. Revisao independente detectou perda de foco ao voltar de mensagem ainda nao carregada e reset de rolagem ao filtrar enquetes; ambos corrigidos com testes de regressao. BrowserOS mediu390/768/1024/1440px sem overflow horizontal do documento e exercitou fluxo de abertura/retorno por teclado com foco restaurado. Capturas v2 em docs/design/plan017-evidencias. Safari real, leitor de tela completo e permissoes/API pertencem a homologacao funcional futura.
- Plano017 secao10.2 e brief visual atualizados. Revisao independente final aprovou a POC para apresentacao, sem regressoes materiais neste escopo; BrowserOS nao registrou erros/avisos no console. Regressao visual confirmou foco m4 visivel e scroll180 preservado. Aguardando aceite visual da proposta revisada, sem iniciar implementacao funcional ou publicar Preview/Production.
- Detector completo sinalizou somente fonte Montserrat do institucional como overused-font: excecao intencional, pois preservar a identidade existente e requisito; o Gestao mantem DM Sans. Nenhuma troca de fonte ou tema foi feita para satisfazer heuristica generica.

## 2026-11-23 - Plano017: Enquetes funcionais e containers locais atualizados
- Titular aprovou a POC de Enquetes e pediu paridade visual, sobretudo nos filtros, alem de reunir o progresso existente do Plano016 nos containers canonicos5181/8086. Implementada apenas a fatia Enquetes da fase6; demais propostas de Sorteios/Ouvintes/editorial/banners/faixa da conta nao foram autorizadas por este aceite.
- Workspace em /enquetes/gestao: biblioteca lateral280-320px, busca com debounce300ms, filtros Programa/Situacao juntos, data no menu Gerenciar, resultados recolhiveis e participacoes com previa. Leitura completa inline com Voltar/Anterior/Proxima, foco e contexto preservados. DM Sans e densidade limitados a area; shell/sidebar/tema preservados. Editor, acoes, Calendar e rotas anteriores mantidos.
- API adiciona busca parametrizada literal de metadados q<=200 e data civil de inicio da edicao America/Sao_Paulo; participacoes recebem order=newest/oldest com cursor estavel created_at/ID e ancora no mesmo escopo. Contrato legado sem order permanece. Nenhuma migration ou novo grant.
- poll.read, poll.results.read e participation.read continuam independentes. Falha de metadados nao bloqueia votos/mensagens autorizados separadamente. Caches privados por ator/enquete/capacidade, cancelamento e limpeza; mensagens pesquisadas somente em memoria, sem URL/storage/analytics/contatos/documentos. Atualizacao nao aprova, publica nem marca mensagem como lida.
- Integracao seletiva:9arquivos API e15painel, hashes conferidos e alteracoes anteriores preservadas. Testes finais no checkout efetivo:336painel/38arquivos,309API/39arquivos e9PostgreSQL; tipos/lint/build aprovados. Regressao institucional299/59arquivos e6facade; SSR/prerender/SEO e builds Docker aprovados. Revisao independente sem regressao material nesse escopo.
- BrowserOS em banco isolado:3enquetes,12votos e103participacoes sinteticas; carga100->103, busca/filtros/ordem, HTML literal escapado, leitura por teclado, retorno/foco, agendada e texto apenas. Nenhuma fixture/conta sintetica na base operacional. Medidas finais390/768/1024/1440 sem overflow; corrigido label sr-only que ampliava o documento mobile. Evidencias em docs/design/plan017-implementacao.
- API3012, Gestao5181 e institucional8086 atualizados e saudaveis; institucional inclui progresso Plano016. Configuracao efetiva da API identica; no site mudou apenas FEED_PREVIEW_IMAGE_ID. PostgreSQL, volumes, rede e release Feed com2noticias preservados. Catalogo publico vazio intencionalmente, gates reais de promocoes mantidos; nao houve envio de email, alteracao/exclusao no Google Agenda ou reabertura de enquetes.
- Empacotamento final do painel usou dist compilado no host e nginx em contexto temporario; Dockerfile canonico nao alterado. Corrigida exclusao do dist pelo dockerignore no primeiro ensaio. Imagens anteriores preservadas com tag before-plan017. Limpeza restrita a cache de builds autorizada; host terminou com cerca de5,2GiB livres, sem remover bancos/volumes/imagens em uso.
- Pendencias antes de Preview: Safari real/leitor de tela completo/carga de producao; revisar dependencias. npm ci apontou26alertas totais existentes, incluindo7altos/2criticos; omit=dev apontou5moderados,0alto/critico nessa classificacao, sem provar ausencia de exposicao em ferramentas de republicacao. Nenhuma correcao automatica de dependencias. Warnings existentes de bundle/React Router registrados.
- Sem commit/push/merge/deploy ou alteracao no Radio88App. Plano017 e brief atualizados para distinguir POC, Enquetes funcionais e demais fases pendentes. Proximo passo e revisao do titular nos enderecos locais; nao declarar os Planos016/017 completos.

## 2026-11-23 - Plano017: inicio da implementacao restante em isolamento
- Titular autorizou implementar o restante do Plano017 com teste isolado antes de atualizar os containers canonicos. Novos stagings /tmp/radio88-plan017-full-api, -panel e -site, com manifests SHA256 das fontes atuais; sem copiar arquivos .env ou substituir as alteracoes locais existentes.
- Trabalho dividido conforme agentes do projeto: Backend/Database/Security na fronteira Sorteios/editorial/R2/RBAC, CMS/UI-UX no Gestao, Institutional/Mobile na jornada publica; revisao independente de arquitetura/seguranca. Stack real Fastify/PostgreSQL/React preservada.
- Ambiente proposto isolado3017/5187/8090, banco plan017_full_browser_test no PostgreSQL descartavel55479. Credenciais de homologacao, sem chaves reais Calendar/R2/YouTube e sem envio externo de email. Banco operacional, containers5181/8086 e producao nao alterados nesta fase.
- Contrato inicial definido no staging: publicacao e inscricao independentes, mesmo campaignId do Plano016, adocao por promotion_policy com dry-run, capacidades editoriais explicitas sem grants automaticos, capa processada e destino de banner tipado. Implementacao e testes ainda em andamento; este registro nao e aceite de conclusao.

## 2026-11-23 - Plano017: implementacao integrada e homologacao isolada
- Concluido o corte funcional das fases1-6, com homologacao integrada em3017/5187/8090 e banco descartavel plan017_full_browser_test. Nova area Sorteios, editor/capas/galeria, revisoes/publicacao, pausa/encerramento/arquivo, adocao explicita, banners tipados, paginas raiz/aliases, conta compacta, confirmacao amigavel e Ouvintes reorganizado. Enquetes preservada. Registro completo em docs/plan017/homologacao-isolada.md.
- Mesmo motor e IDs do Plano016; nenhuma duplicacao/merge de identidades. Migracoes aditivas0036-0038 somente em bancos descartaveis. SWEEPSTAKES_ENABLED false por padrao e novas capacidades independentes, sem grants reais automaticos. Guards SQL/servicos bloqueiam bypass legado; rollback exige pausar/retirar paginas e desativar gates antes de imagem antiga, sem alegar protecao contra cliente SQL arbitrario.
- Processamento real de imagem/WebP com adaptador de armazenamento restrito ao teste local; sem chamadas ao R2/Resend/Calendar real. Banner resolve destino atual e esconde destino retirado/arquivado. Material congelado apos inscricao; revisao de midia precisa republicar antes de nova inscricao. Sem exclusao fisica ou limpeza automatica de assets.
- SSR entrega H1/conteudo/canonical/capa e hidratacao validada, sem cookies privados na API publica. Sitemap principal virou indice independente, com sitemap-site.xml para institucional/Feed e sitemap-sorteios.xml dinamico. Rascunhos/contas/recibos/resultados privados excluidos. Artefatos SSR nao sao publicos; pagina retirada/arquivada404 e indisponibilidade503 sem inventar conteudo. Corrigido prerender repetido para reusar template limpo.
- BrowserOS percorreu criacao/upload/publicacao sem abrir inscricao, abertura explicita, login/retorno/aceite/numero000001, banner por teclado sem modal, encerramento/apuracao/premio/conferencia/entrega por terceiro e resultado privado. Adocao preservou ID, alias308 e arquivo404. Segunda conta criada/confirmada pelo outbox local sem envio externo, login e area vazia sem resultado alheio. Primeira conta reutilizada em segundo sorteio com aceite proprio, sem novo perfil; duas inscricoes contextualizadas em Minhas inscricoes.
- Responsividade390/768/1440 sem overflow do documento, capa16:9 carregada, header/player/redes preservados. Workspace mobile passou a seletor de secao44px em vez de3linhas de abas; RBAC e bloqueio por edicao nao salva preservados. Revisao independente final sem novos achados nesse refinamento;36testes focados aprovados. Capturas em docs/plan017/evidencias.
- Integracao seletiva validada por SHA256:37arquivos API,26painel,55institucional, preservando alteracoes existentes. Testes finais no checkout efetivo:314API/40arquivos,387painel/40arquivos,329institucional/68arquivos e56servidores/fachadas. PostgreSQL isolado71Plano017/016 e9Enquetes. Tipos/lints/builds/SEO aprovados;18avisos lint institucional e warnings de bundle/Browserslist/Router registrados. Alertas anteriores de dependencias continuam gate antes de Preview, sem autofix.
- Containers canonicos3012/5181/8086, seus volumes/bancos e configuracoes nao foram atualizados nesta rodada. Dados sinteticos/credenciais somente no runtime descartavel em /tmp. Sem commit/push/merge/Preview/producao ou implementacao real do Radio88App. Cliente HTTP nativo apenas validou contratos privados, sem DOM/cookies. Safari real/leitor de tela completo/escala e empacotamento Vercel pendentes.

## 2026-11-23 - POC complementar solicitada antes do encerramento
- Titular pediu nova proposta visual antes de implementar: menu hamburger mobile com fundo opaco/fosco, Minhas inscricoes reorganizada, faixa superior para sequencia de imagens de anuncios, acesso de conta por icone apos ASSISTIR e PROMOCOES entre FEED/EQUIPE. Feed/Equipe/Conteudos/player continuam.
- Mudancas restritas a POC HTML isolada para aprovacao. Futura tela ANUNCIOS no Gestao e integracao de campanhas/imagens ficam fora desta execucao; nenhum backend de anuncios ou alteracao funcional silenciosa autorizado pelo pedido de POC.
- POC complementar pronta em docs/design/plan017-header-inscricoes-poc.html, com proposta em plan017-header-inscricoes-proposta.md e servidor readonly loopback8096. Script reproduzivel scripts/preview-plan017-header.mjs. Somente HTML/logos em allowlist; API/arquivos privados/escrita404, CSP connect-src none e noindex. Fontes Montserrat/Archivo existentes, sem nova identidade ou dependencia.
- Minhas inscricoes virou lista editorial com capa16:9, numero/situacao/acao, filtros e retirada/dados tecnicos recolhidos. Conta por icone44px apos Assistir e junto ao hamburger mobile; PROMOCOES entre Feed/Equipe. Faixa superior exclusiva de imagens ilustrativas, altura reservada, variacao mobile/desktop e pausa/controle de movimento; futuro modulo Anuncios nao implementado.
- 17testes da POC aprovados, incluindo clique fora do menu. BrowserOS validou320/390/768/1024/1440 sem overflow, menu modal nativo com blur7px/escurecimento, Escape/foco restaurado, navegacao para conteudo apos fechamento, conta e retirada inline. Corrigido overflow5px nos filtros320. Revisao independente detectou ordem assincrona de foco e safe-area superior; ambos corrigidos com regressao. Removidos eyebrow/stripe decorativos; AppStore reutiliza SVG existente. Capturas em docs/design/plan017-header-inscricoes-evidencias. Safari real/leitor de tela completo pendentes.
- Nenhuma mudanca adicional nas telas funcionais, API ou containers pelo pedido da POC. Aguardando aprovacao visual antes de incorporar estes novos refinamentos e antes de atualizar3012/5181/8086.

## 2026-11-23 - POC: revisao da faixa de anuncios e catalogo compacto
- Atendidos os cinco ajustes visuais do titular na POC8096, sem mudar codigo funcional/API/containers: medidas desktop2400x96 e mobile780x96 para exibicao48px; conta sem contorno permanente; faixa automatica sem setas/play/pause e fundo correspondente a cada arte; cards menores com paginacao; backdrop integral sem faixa branca.
- Especificacao para o designer em docs/design/plan017-anuncio-topo-medidas.md. Artes2x separadas, mobile/compacto abaixo1024px, imagem inteira sem recorte e cor estendida pelas bordas. A POC usa cores pareadas com imagens ilustrativas; processamento/extracao automatica e Gestao Anuncios ficam para implementacao futura.
- Publicidade troca a cada6s. Respeita movimento reduzido/hover/menu/aba oculta. Preferencia acessivel recolhida no rodape permite uma imagem fixa; nao existem controles dentro da faixa. Nao afirmar auditoria WCAG completa por esses mecanismos.
- Catalogo com7exemplos publicos, sem resultados privados, pagina4desktop/3tablet/2mobile e navegacao numerada. Resize preserva item/foco, sem recriar popover de conta. Corrigida altura HTML450px que anulava a proporcao das imagens: height:auto garante16:9 real e cards compactos. Capas medidas281,5x158,3desktop e168x94,5mobile390.
- Backdrop mobile usa inset0 em toda viewport, mantendo painel preto nitido e fundo bloqueado/fosco, inclusive nas laterais/superior. Boneco permanece alvo44px, apenas com indicacao de foco por teclado, sem circulo visual.
- 25testes da POC aprovados. BrowserOS verificou troca automatica/cores, pagina2mobile, border0 da conta e backdrop0 nos quatro lados. Larguras320/390/768/1024/1180/1440 sem overflow. Revisao estatica independente apontou ausencia de pausa acessivel e perda de contexto no resize; ambas corrigidas, sem novo achado material na releitura. Evidenciasv2 em docs/design/plan017-header-inscricoes-evidencias/v2. Safari real/leitor de tela completo pendentes.

## 2026-11-23 | Plano 018: vitrine comercial de programas

- Recon da home, produtos e jornada comercial da Globo Ads, adaptados para as oportunidades da 88. Plano em `plans-ecossistema/plan-018-anuncie-portal-comercial.md`.
- POC isolada em `docs/design/plan018-anuncie/`: 11 programas, filtros, fichas, quatro formatos, mídia kit real e pedido simulado. Servidor local opcional: `node scripts/preview-plan018-anuncie.mjs` (8098).
- BrowserOS Neo: navegação na referência e fluxo de fim de semana → Cristo em Nós → patrocínio pré-selecionado → confirmação simulada. Vitrine em 390 px sem extrapolar a largura. Não houve deploy, migração, contato comercial nem alteração de /anuncie.

## 2026-11-23 | Plano 018 v2: portal e carrosséis
- Prévia isolada em 8108; v1 preservada. Recon público no BrowserOS, medidas e capturas. Home com quatro destaques, três trilhas horizontais, ficha por programa e formato, guias, busca e formulários demonstrativos.
- Testados gesto móvel no destaque, avanço do rail, menu, ficha/proposta contextual e busca sem acento. Capturas de 1440 e 390 px e especificações em `docs/design/plan018-anuncie/v2/replica/`. Checker dos 15 pares de tokens sem falhas AA; sweep de identidade limpo.
- Sem atualização de containers, deploy, envio de formulário ou concessão de acesso. Próxima decisão: homologar a navegação antes de integrar grade e captação comerciais reais.

## 2026-11-23 | Plano 018: componentes e movimento do portal comercial
- Removidas setas decorativas das ações; três atalhos editoriais com mídia própria; controles de carrossel padronizados. Menu, botões, fotos e destaques usam tempos distintos; telas ocultas não recebem foco.
- BrowserOS: desktop 1440 px e celular emulado 390 px, troca sem mudança de altura (461/534 px), swipe e avanço da trilha em 292 px; movimento reduzido sem transição. Evidências motion-desktop.jpg e motion-mobile.jpg. Testes de componentes: node --test docs/design/plan018-anuncie/v2/componentes.test.mjs.
- Apenas protótipo local de Anuncie. Sem captação, deploy ou alteração no site público.

## 2026-11-24 | Planejamento do portal comercial e padrão de frontend

- Plano 018 ampliado: portal em domínio configurável, gestão integral por blocos no Ecossistema Digital 88FM, banners comerciais separados da home no R2, versionamento de PDF preservando capa, produtos/programas/TVs, oportunidades e atendimento de propostas.
- Criado Plano 019 para Lançamentos e novidades: recomendação de contatos confirmados de anunciantes ativos com consentimento próprio, vínculo/conta B2B ainda sujeitos a definição; outbox, supressão, descadastro, webhook e contrato futuro do app.
- Criado docs/padroes-design-frontend.md: controles redondos com alvo 44 px, componente compartilhado e adoção incremental entre Programação, Conteúdos e Comercial; separação de responsabilidades entre Embla, CSS, GSAP e Motion.
- Consultadas referências locais de agentes/stack real e a organização da política de publicidade fornecida; não copiado texto jurídico nem assumidas práticas de coleta. Renomeação do Gestão e demais mudanças são tarefas do plano, não implementações já publicadas.
- Sem mudança de aplicação, biblioteca, banco, DNS, containers, envio ou produção nesta revisão documental.
## 2026-11-24 | Plano 018: gestão do subheader automático

- Incluída gestão explícita da faixa superior para institucional e portal comercial: imagens desktop/mobile no R2, cor de borda, ordem, vigência, publicação, pausa e prévia independentes do hero.
- Documentados altura de 48 px, arquivos 2x, alternância de seis segundos sem controles na faixa, preferência estática acessível, falhas de imagem e comportamento sem anúncios.
- Escopo incorporado à etapa B2; alteração apenas documental, sem afirmar integração operacional já entregue.

## 2026-11-24 | Plano 018: landing específica de aquisição
- Analisada no BrowserOS Neo a rota pública /globoads-anuncie, distinta da home usada antes. Nova POC isolada em 8118, com hero, presença regional, indicadores editoriais, cinco abas de formatos, carrossel de programas, apresentadores e proposta em duas etapas.
- Definidos campos de lead em schema/documento dedicados, sem CPF e com pedido de novidades separado da solicitação de proposta. Nenhum dado enviado, persistência, endpoint, migração ou integração operacional.
- V1/V2 preservadas; revisão de frontend vinculada ao Plano 018, sem descartar a gestão de mídia, domínio ou demais requisitos planejados.
- Verificação desta entrega: 7 testes locais aprovados; BrowserOS sem overflow em 320/390 px, menu com overlay e fundo inert; aba de TV e jornada de formulário sintético conferidas. Evidências em docs/design/plan018-anuncie/v3/replica/screens. Não declarada homologação física ou medição de performance.

## 2026-11-24 | Planos 016/017 instalados nos containers locais

- Atualizados API/worker 3012, Ecossistema Digital 88FM 5181 e institucional 8086 no projeto radio88-feed. Backup privado, ensaio das migrações 0036/0037/0038 em cópia e aplicação aditiva; PostgreSQL e volumes preservados, sem seed ou importação de fixtures. Flags de promoções/apuração/prêmios/editorial habilitadas sem publicar sorteios automaticamente.
- Com autorização explícita, 13 permissões individuais locais concedidas somente a joaomprog-root, com auditoria. Nenhum grant global, mudança em feed-preview, Preview ou produção. Identidade visual do painel renomeada, sem mudar autenticação/IDs.
- Os ajustes visuais aprovados anteriormente em POC agora estão no institucional funcional, não na página Anuncie: Promoções entre Feed e Equipe, bonequinho sem contorno após Assistir, menu mobile com fundo escuro/fosco integral, inscrições com detalhes recolhíveis e catálogo compacto paginado 4/3/2.
- Faixa superior preparada com artes responsivas e alternância de 6 s, fundo por arte e sem controles internos. Respeita preferência estática no rodapé, movimento reduzido, interação, menus, aba oculta/fora da viewport e falhas de imagem. Sem artes aprovadas configuradas, permanece oculta; a gestão de Anúncios e a extração automática de cores são futuras, não entregues como backend nesta etapa. Medidas: 2400 x 96 desktop / 780 x 96 mobile, faixa de 48 px.
- Testes: API 324 aprovados e 196 opt-in/integração não executados; painel 387 aprovados; institucional 338 aprovados em 69 arquivos. Build Docker, SSR/prerender/SEO concluídos. BrowserOS confirmou editor de sorteios/root, gestão de enquetes, conta, catálogo vazio, guarda de inscrições e navegação real. Nenhum sorteio/inscrição/email/upload real criado nesta rodada.
- BrowserOS no 8086 atualizado: overlay 390 x 844, x:0/y:0, blur7px e escurecimento integral; Escape restaura foco e rolagem. Sem overflow horizontal em 320/390/768/1440. Evidência em docs/design/plan017-implementacao/menu-mobile-390.jpg. Safari físico, registros reais de inscrição e auditoria assistiva completa não homologados nesta rodada.
- Reprodução e limites: compose.plan016-017-local.yaml e docs/plan017/atualizacao-local-2026-11-24.md. Configurações privadas/backup ignorados por Git e Docker. Não houve commit, push, merge ou deploy.

## 2026-11-24 | Plano 018: refinamento isolado da landing comercial

- POC de 8118 revisada com destaque central de programas e laterais menores, ciclo automático de 7 s, barras, mouse drag e controles circulares. Formulário com explicação à esquerda e superfície cinza à direita, campos compactos e três etapas Dados/Empresa/Revisão. CPF não coletado; novidades opcionais e separadas, sem envio/persistência/backend.
- 22 testes da POC aprovados. BrowserOS confirmou alternância automática, arraste por mouse, formulário sintético até confirmação e largura 390 sem overflow. O CDP não entregou eventos de toque na verificação; gesto físico não declarado como homologado. Capturas carrossel-revisado.jpg e formulario-revisado.jpg em docs/design/plan018-anuncie/v3/replica/screens.
- Atualizados contrato documental dos leads e Plano 018 para implementação futura. Esta POC não substitui /anuncie no institucional nem recebe os ajustes exclusivos do header institucional como se fossem gestão comercial implementada.

## 2026-11-24 | POC de distribuição do header institucional
- Proposta isolada em docs/design/plan017-header-distribuicao-poc.html, porta 8120. Início oculto na home e visível em simulação de outra página; navegação deslocada à esquerda, três ações agrupadas e conta na extremidade direita sem contorno. Bolinha ao vivo pulsante, estática com movimento reduzido.
- Somente proposta para aprovação. Não alterados aplicação funcional, container 8086 ou produção. O botão de simulação permite comparar os dois estados.
- Revisão da POC do header: navegação centralizada e marca deslocada para a direita; ações e conta mantidas no setor direito. Alteração apenas na proposta de 8120.

## 2026-11-24 | Header aprovado integrado ao institucional local
- Aplicada a distribuição aprovada na POC: navegação central, logo deslocada à direita, ações agrupadas e conta na extremidade. Início oculto na home, disponível nas páginas internas e no menu mobile quando apropriado.
- Bolinha de Ouvir ao vivo com pulso suave; movimento reduzido desativa a animação. Preservados conta real, dropdowns, anúncios e menu modal mobile.
- 339 testes aprovados em 69 arquivos, incluindo regressão de Início. Build local com SSR/prerender e validação SEO. Sem alteração de produção.

## 2026-11-24 | Handoff HTML do institucional para design
- Exportada home renderizada do Docker 8086 via BrowserOS, com header aprovado; snapshot estático sem scripts, áudio ou chamadas de API. CSS e imagens locais incorporados no HTML. Imagens remotas/fontes ainda dependem de internet.
- ZIP em docs/handoff inclui HTML da home, demais páginas pré-renderizadas e recursos públicos, sem SSR, JS, env, credenciais ou banco. LEIA-ME explica importação por plugin HTML/Figma e limitações; não equivale a componentes Figma nativos ou build operacional.

## 2026-11-24 | Transferência direta ao Figma iniciada
- Destino confirmado: 88FM SITE, página Principal (0:1). Inventário somente leitura identificou layouts existentes; nenhuma remoção ou mudança desses layouts.
- Proxy temporário local 8122 injeta somente o script oficial de captura no HTML de 8086, sem modificar o build/container. Captura da home enviada e em conversão.
- Escrita via use_figma bloqueada pelo limite MCP do plano Starter ao tentar criar a área de handoff. Não afirmar componentes, área organizada ou site completo entregues; aguardar resultado da captura e liberação da cota para restante.
- Captura concluída pelo serviço oficial: home adicionada em https://www.figma.com/design/lKtzydgUN1xZSMK2nxr6Rd?node-id=572-618. Resultado é captura em frames, não biblioteca de componentes. Inspeção estrutural, organização e demais telas permanecem bloqueadas pela cota de use_figma; entrega parcial, não concluída.

## 2026-11-24 | HTML portátil da POC Anuncie
- Gerado docs/handoff/anuncie-poc-2026-11-24.html com CSS, JS demonstrativo, imagens locais e PDF incorporados. Sem caminhos locais para esses recursos; fontes Google dependem de internet. Preservados carrosséis e wizard simulado, sem captação/backend.
- Exportação é referência HTML para importação por ferramenta compatível com Figma, não componentes Figma nativos. Aplicação e containers preservados.

## 2026-11-24 | Subheader reservado visível no desenvolvimento
- Titular esclareceu que deseja a faixa visível mesmo sem artes. Removidas peças ilustrativas provisórias; lista pública permanece vazia. Placeholder de 48 px alinhado à largura do header apenas em desenvolvimento ou build local com VITE_HEADER_AD_PREVIEW=true.
- Dockerfile/Compose local preparados com flag explícita; padrão de produção false. Gestão/publicação de imagens continua no Plano 018 B2, não implementada neste ajuste. 340 testes aprovados, incluindo reserva sem imagens e ausência da faixa vazia fora do modo local.
- Docker 8086 atualizado; BrowserOS confirmou faixa reservada de 48 px, sem imagens, alinhada ao header (mesmo x:16 e largura:1637 no desktop); verificação mobile390 sem overflow e larguras correspondentes.

## 2026-11-24 | Plano 020: colaboração do institucional no Framer
- Criado plans-ecossistema/plan-020-institucional-framer-colaboracao-designer.md. Objetivo esclarecido pelo titular: trabalho conjunto com designer, não migração automática da hospedagem/backend.
- Inspeção somente leitura do projeto hyLAzWbQL31A7Otk0WqN pelo conector: Home / augiA20Il, breakpoint Desktop 1200x1000, sem biblioteca local/CMS/código retornados no inventário. Edição e código permitidos; publicação não acionada. BrowserOS conferiu editor e referência 8086.
- Planejadas biblioteca editável, cobertura de rotas/estados e lotes F0–F5, começando por baseline/Home. Framer para propostas; Git/Docker para funcionamento; Gestão/API/R2 como autoridade de dados, sem ouvintes privados ou segredos no canvas.
- Documentados limites de Code Components, BFF/cookies/CSRF, localhost, CMS de referência, aprovações e retorno manual controlado ao código. Fontes oficiais conflitantes sobre exportação impedem prometer round-trip automático. Sem transferência, alteração do projeto Framer, convite, publicação, DNS ou mudanças de aplicação nesta etapa.

## 2026-11-24 | Plano 020: início da montagem no Framer
- Titular autorizou usar o projeto atual na main, sem publicação, após o Framer informar que branches não estão incluídas no plano.
- Criados tokens, estilos Montserrat/Archivo, componentes nativos de botão/header/subheader/retratos/estado vazio e primeira Home 1440/390 com assets públicos independentes de localhost. Guia de colaboração no canvas tFS0RRgbE.
- Home augiA20Il, layout compartilhado CxHbfWnod. Fotos individuais e textos editáveis, sem iframe ou página rasterizada. Card reutilizável apresentou divergência mobile; composição da Home foi restaurada em frames editáveis e a definição ficou para revisão.
- BrowserOS conferiu origem em 320/390/768/1440/1920 sem overflow horizontal; screenshots Framer desktop/mobile revisadas. Detalhes e pendências em docs/plan020/execucao-framer.md.
- Entrega parcial F0/F1, não plano concluído: faltam fidelidade de chrome/ícones/elementos flutuantes, overlay mobile, validação de edição pelo designer e demais rotas. F2–F5 não iniciados, respeitando gate de aprovação da Home. Sem publicação, DNS, alteração de produção, backend ou containers.

## 2026-11-24 | Planos 018/019: landing única e recebimento comercial isolado
- Titular reafirmou uma única página Anuncie, preparada para origem/subdomínio futuro. Atualizados planos para prevalecer sobre rotas antigas de ficha/proposta. Regra 019 confirmada: somente anunciante ativo validado, e-mail confirmado e consentimento específico.
- Implementada landing React com tabs Radix, carrossel Embla automático/arrastável com pausa/reduced motion, grade publicada, wizard de três etapas, mídia kit e contatos preservados. Configuração de origem HTTPS validada, sem criar domínio.
- No checkout do Gestão, módulo Commercial e migração 0039 aditiva: contato B2B segregado, proposta idempotente/lock/hash, histórico e snapshot do programa; outbox retida. Novidades registra apenas intenção pendente e mantém supressão; nenhum envio. Permissões novas sem grants automáticos.
- Fachada web com origem exata, upstream fixo, limites e somente recibo público. Homologação em 8094 + API 3019 + banco descartável radio88_commercial_20261124_test, sem alterar base operacional. BrowserOS completou cadastro sintético até confirmação; CORS isolado corrigido. Sem overflow em 320/390/768/1440/1920.
- 344 testes do institucional, 7 testes backend comercial e 4 da fachada aprovados; TypeScript/lint do recorte e build cliente aprovados. Advertência de bundle grande permanece. Registro e pendências: docs/plan018/implementacao-local.md.
- Planos ainda parciais: faltam CMS comercial/R2/kit/produtos, operação visual de propostas e confirmação/cancelamento/CMS/entrega do Plano 019. Não promovidos aos containers principais, Preview ou produção; nenhuma alteração de Framer ou DNS. Aguardar conferência do lote antes da integração seguinte.

## 2026-11-26 | Plano 021: proposta de Conta 88
- Registrado o [guia de login unificado com Clerk](plans-ecossistema/plan-021-conta-88-login-unificado-clerk.md) para institucional, Radio88App, futuro acesso de anunciantes e loja. Escopo documental; a conta própria do Plano 016 segue inalterada.
- Comparados os planos históricos 003–006 e os adaptadores Clerk no projeto-base/app com os contratos do Gestão dos planos 016–019. Primeiro passo: confirmar revisões, instâncias e esquema efetivamente ativos antes de portar código ou migrar cadastros.
- Proposto vínculo gradual com comprovação das duas contas e preservação dos recibos; enquetes, streaming e captação em Anuncie continuam públicos. Identidade não concede acesso administrativo, representação de empresa ou consentimento comercial.
- Documentados configuração por ambiente, requisitos mobile, testes, implantação por produto e reversão. Não houve instalação, alteração do Clerk/Google, DNS, coleta, envio de e-mails ou deploy.

## 2026-11-27 | Plano 022: Ecoa 88 FM e proposta visual
- Nova direção definida pelo titular: landing comercial Ecoa 88 FM, destino futuro ecoa.radio88fm.com. [Plano 022](plans-ecossistema/plan-022-ecoa-88fm-visual-e-migracao-anuncie.md) atualizado em conjunto com a indicação vigente do Plano 018, preservando os requisitos comerciais já implementados.
- Framer TJAbq3EgYgONCzJRrDKg inspecionado somente para leitura pelo conector e pelo MCP BrowserOS Neo: página L3lzopHHq (/anuncie), desktop/mobile, logo vetorial, hero, atalhos, seção de apresentação, oportunidades e footer. Nenhuma edição/publicação no projeto do designer.
- POC isolada em docs/design/plan022-ecoa/, servida por scripts/preview-plan022-ecoa.mjs em 127.0.0.1:8128. Artes do próprio Framer, menus, carrossel arrastável/automático com pausa e reduced motion, kit atual e orçamento de três etapas somente demonstrativo, sem chamadas de captação ou persistência.
- Seis testes Node/JSDOM aprovados. BrowserOS validou dimensões 320/390/768/1200/1440/1920 sem overflow horizontal e percurso móvel de orçamento com dados fictícios até confirmação simulada, incluindo aviso de privacidade. Evidências desktop/mobile/formulário na pasta da POC; não equivale a Safari/iPhone real.
- Pendências explícitas: mídias ainda azuis no layout, conteúdos de Insights (link Globo removido na POC), validação das peças 32/33 anos e vigência 2027. Formulário, footer operacional e controles são extensões propostas para aprovação.
- Backend, R2, domínio/DNS, login, envios, containers 8086/5181, Preview e produção preservados. Planos 018/019 não foram declarados concluídos.

## 2026-12-03 | Plano 023: revisão Calendar, enquetes e publicação
- Revisão solicitada com Superpowers systematic-debugging/writing-plans. [Plano 023](plans-ecossistema/plan-023-confiabilidade-google-agenda-enquetes.md) registra evidências, limitações, oito tarefas com ciclos RED/GREEN, contratos, segurança, homologação e gates de rollout.
- BrowserOS Neo confirmou em produção autenticada: fonte 88 - ENQUETE habilitada, Bom Dia 88 padrão, autorização registrada em 19/11/2026 às 11:14 e última sincronização em 26/11 às 11:10. Calendário ainda apresenta pautas antigas em dezembro, reproduzindo a divergência dos prints. Não é evidência de deslocamento uniforme de fuso.
- Hipótese prioritária, não confirmada por logs: expiração do refresh token de app OAuth em Testing após sete dias, risco já documentado no progresso. Status Conectada comprova registro salvo, não saúde atual. Cron/credenciais efetivas/SHA do deploy ainda precisam de conferência.
- Achados no checkout: atualização de importada futura depende de revisão do parser; projeção pode misturar datas de origem e horário da enquete; recuperação 410 pode avançar indicador de sucesso sem leitura nova; agregação da automação não expõe falhas de materialização; Atualizar dados só relê banco; CTA público pode reter enquete vencida em erro de rede. Plano separa problemas comprovados no código de hipóteses de produção.
- Cinco arquivos / 67 testes unitários Calendar/parser/env/schema/cron aprovados. Integrações PostgreSQL, reconexão real e Cron hospedado não foram executados nesta revisão. Responsabilidades contextualizadas pelos agentes do projeto, sem alegar revisão por subagentes.
- Na revisão diagnóstica inicial, nenhum comando de sincronização, reconexão, republicação, escrita/exclusão Google, migration, mudança de permissão, container ou deploy foi executado; o trabalho daquela etapa foi somente documental. A implementação local subsequente está registrada na entrada abaixo.

## 2026-12-03 | Plano 023: implementação local da confiabilidade de enquetes
- Implementada a expiração do CTA Participar com base em `endsAt`, mesmo quando o refetch falha; revalidação ao recuperar foco/visibilidade cobre o retorno do Safari. A API continua sendo autoridade para aceitar votos.
- `OnAirSection.test.tsx`: 2 testes dirigidos aprovados; `npx tsc -b` e `npm run build:client` passaram. Build alerta sobre Browserslist, PostCSS e bundle grande já existente.
- Implementação do backend, painel, migration e recuperação Calendar documentada no Plano 023 e no progresso do Gestão. Nenhum deploy, sync real ou evento Google alterado.

### 2026-12-03 | Plano 023: branch e Preview do Gestao/API
- Titular delimitou somente branch/Preview, aguardando conferencia antes de continuar. Branch codex/plan023-calendar-reliability, commit 237b437, isolada da base Production cd8f52a; 18 arquivos Calendar/documentacao. Nenhuma alteracao do Institucional ou dos planos de sorteios foi enviada.
- BrowserOS confirmou API/painel Preview Ready e login do painel. Preview ainda nao homologada funcionalmente: vinculo com nova API/env/banco e migration 0040 remota pendentes. Producao e main preservadas.
- Logs Vercel confirmam Cron executando a cada cinco minutos com CALENDAR_RECONNECT_REQUIRED. Reautorizar e necessario; nao afirmar Testing sem prova do projeto OAuth correto. Nenhuma escrita/exclusao Google ou sync real realizado.

## 2026-12-03 - Acesso administrativo na Preview do Plano 023

- A pedido do responsavel, as tres identidades administrativas ativas de producao e seus hashes de senha foram sincronizados para banco Neon isolado de Preview; sem copiar sessoes, tokens OAuth ou alterar senhas/banco de producao.
- Branch de release: `codex/plan023-calendar-reliability`; producao/main nao publicada.
- Configuracao parcial herdada do Resend causava falha de inicializacao. Corrigido o trio de variaveis exclusivamente nesta branch, com URL de retorno da Preview. Nenhum envio de email foi realizado nesta verificacao.
- API deploy `GGhS9M6aUeFecs2p8XusU5iaFWDL` Ready; `/health` 200. Fluxo pelo formulario no BrowserOS alcancou a API correta da Preview: preflight 204 e resposta de credenciais invalidas para usuario inexistente, sem erro de conexao.
- Login real aguarda o responsavel digitar sua senha atual de producao no navegador. Nenhuma senha em texto puro foi obtida ou registrada.
- Calendar/Cron e publicacoes continuam desabilitados nesta Preview; reconexao/autorizacao Google nao foi executada nem validada nesta tarefa de acesso.

### Confirmacao de acesso

O responsavel digitou sua senha diretamente no BrowserOS e devolveu o controle. Sessao autenticada confirmada na Preview, em `/enquetes/calendario`. As contas/senhas correspondem as de producao. A tela de calendario exibiu `Rota nao encontrada` porque a integracao Calendar continua desligada na configuracao isolada desta branch; a sincronizacao real ainda nao esta homologada e nao deve ser anunciada como pronta. Nenhuma publicacao em producao realizada.
# 2026-12-07 | Plano 024: levantamento Recepcao e enquetes

- Responsavel confirmou o limite de Sorteios: somente consulta de inscritos, conferencia de contemplados e registro de entregas; sem criar/publicar/apurar/atribuir/substituir. Registrado no Plano 024, sem concessao efetiva de permissoes.
- BrowserOS confirmou tela local autenticada na aba anterior. Dependencia ampla de `campaign.read`/`listener.read` na leitura de premios requer isolamento para o futuro perfil Recepcao. Proxima decisao: fluxo manual de preparo/copia/encaminhamento das participacoes. Detalhe individual e homologacao do papel ainda pendentes.
- Iniciado brainstorming do acesso setorial da Recepcao e preparacao das participacoes para os locutores no WhatsApp. Rascunho em `plans-ecossistema/plan-024-recepcao-acessos-setoriais-enquetes-whatsapp.md`; entrevista e aprovacao ainda pendentes, sem implementacao.
- Codigo confirma RBAC existente e vinculo voto/mensagem em `radio_poll_submission`; DTO administrativo de mensagens ainda nao projeta a alternativa. Nao agrupar pessoas por nome/bairro nem inferir voto legado.
- Nova aba BrowserOS local redirecionou ao login. Conferencia autenticada pendente, sem alegar validacao visual ou paridade do container.
- Preferencia de modelos registrada em `docs/preferencias-planejamento-execucao.md`; nenhum modelo foi trocado pelo agente. Nenhum envio WhatsApp, alteracao de permissao, banco, container ou producao.

### 07/12/2026 | Plano 024: implementacao local concluida

- O responsavel autorizou a implementacao e confirmou: Recepcao consulta inscritos, confere contemplados e registra entregas; nao cria/edita/publica/apura sorteios, nao aloca premios e nao substitui suplentes. Enquetes usam selecao por submissao, pre-visualizacao e copia manual, sem API ou envio WhatsApp.
- O plano foi decomposto em seis tarefas testaveis e assuncoes. A preferencia agora registra execucao do plano em Luna EXTRA ALTO e subagentes em Luna ALTO quando delegacao for autorizada.
- Implementado no checkout Gestao: permissao de leitura operacional sem grants automaticos, endpoints de consulta restrita e projecao de enquetes por vinculos explicitos de `radio_poll_submission`; escopo por programa respeita host ativo, DENY e sessao atual.
- Projecao e mensagem eliminam telefone/e-mail/CPF e nao incluem notas internas, dados agregados ou registros legados sem vinculo. O painel separa Inscricoes/Enquetes conforme permissao, reaproveita a conferencia/entrega existente e oculta edicao, apuracao, alocacao, contato e substituicao no modo Recepcao. A pre-visualizacao expira em 10 minutos e a copia e manual.
- Verificacao: API geral 50 arquivos/359 testes aprovados (21 suites integradas omitidas sem env de banco); Postgres descartavel com migrations 0001-0041, integracao Plano 024 25/25 e premiacao/entrega/idempotencia Plano 016 etapa 5 12/12; etapa 6, 47 arquivos/349 testes. Typecheck/build API aprovados. Painel: 42 arquivos/406 testes, TypeScript/build aprovados.
- BrowserOS abriu aba nova e nao reutilizou `sessionStorage`. A porta Docker 5181 serviu bundle antigo com rota ausente; a fonte Vite local redirecionou corretamente a `/login` sem sessao. A tela autenticada nao foi homologada visualmente porque a nova aba nao tinha sessao; os fluxos estao cobertos por testes de rota/componente.
- Nenhum grant/conta foi provisionado; migration aplicada apenas nos bancos descartaveis. Nenhum banco Docker persistente, container existente, volume, Preview, producao, WhatsApp, push ou merge foi alterado. O build do painel conserva o aviso ja presente de chunk principal acima de 500 kB.


## 08/12/2026 | Plano 025: planejamento do Design System e UX do Gestão

- Criado o plano canônico [Plano 025](plans-ecossistema/plan-025-design-system-ecossistema-digital-88fm.md), com 17 tarefas, contratos preservados, riscos, regressões e gates design → POC isolada → implementação isolada → Docker → Preview → aprovação → produção. Plano/design aguardam aprovação; nenhuma implementação ou POC do novo painel foi feita.
- Recon/design em [docs/design/plan025-ecossistema](docs/design/plan025-ecossistema/README.md): 47 superfícies, 21 fluxos, 97 itens de paridade, 36 composições oficiais mapeadas e 84 casos futuros de verificação. Estados observados foram separados dos confirmados no código e das propostas.
- BrowserOS Neo inspecionou Skills Hub/README Replica (sequência oficial confirmada), AdminCN Free/Full Navbar, calendário/tabelas e Shadcnblocks complementar/licenças. Não foi importado source, bundle ou asset dos templates. O titular reforçou o uso obrigatório do shadcn oficial; Replica serve para entender padrões, com componentes próprios só em lacunas documentadas.
- Titular confirmou banners com ativação manual, sem agenda nem vínculo de datas com sorteio. Proposta agrupa Ouvintes e Cadastros de formulários legados sob Cadastros, mantendo identidades/rotas antigas por aliases e Campanhas separada de Sorteios. Editor Feed, autenticação, RBAC e regras dos Planos009/010/016/017/023/024 preservados.
- Calendário de produção indicado pelo titular foi observado somente para leitura. O local também renderizou calendário após acesso sintético e mostrou Reconexão Google necessária; ausência relatada não foi atribuída automaticamente ao design. Sem sync, reconexão, publicação, apuração ou envio. Bundle/rota/permissão/flag e integração têm diagnóstico separado.
- Login salvo falhou; titular autorizou conta sintética local temporária. Criada com whitelist de leitura, sem telefone/exportação/escrita/sync/apuração/superadmin; ao final foi desativada, role/grants temporários removidos e sessões revogadas, verificado active=false/roles=0/sessions=0. Nenhuma conta/papel preexistente alterado; credenciais não foram guardadas no pacote. A aba de produção aberta pelo titular foi preservada.
- Tokens propostos claro/escuro verificados com contrast.py da Replica Design: 29 pares por tema, 58 no total, zero falhas AA nas combinações declaradas. Isso não homologa estilos renderizados, Safari ou todas as telas. Um builder check da especificação por subagente retornou nothing important left; não houve revisão paralela dos módulos por agentes do projeto.
- Exceção específica do Plano025 registrada em docs/preferencias-planejamento-execucao.md: execução futura SOL6.1 MÉDIO após aprovação, preservando a preferência Luna do Plano024. Nenhuma alteração de código do Gestão, migrations de produto, rebuild/restart dos serviços, Preview, produção, push ou merge.


## 08/12/2026 | Plano025: execução autorizada

- Titular aprovou implementar o plano com SOL6.1 MÉDIO e autorizou subagentes necessários em GPT LUNA6 EXTRA ALTO, pedindo economia de limite. Preparação do isolamento e POC oficial iniciada; nenhuma tarefa declarada concluída, nenhum deploy autorizado.


## 08/12/2026 | Plano 025: POC oficial shadcn em isolamento

- Plano/direção aprovados; iniciada somente a tarefa1 no worktree plan025-official-ui/gestao. O Gestão compartilhado não foi editado.
- POC pronta para revisão: shell/sidebar, tabela realista de Programas e grade, formulário/toolbar visual do Feed e calendário oficial com Mês/Lista, navegação, filtros programa/estado/texto e detalhe por dia. KPIs fictícios removidos. Fixtures são sintéticas e todas as datas do calendário são civis/all-day.
- Calendar e Select vieram do CLI oficial shadcn; react-day-picker@10.0.2 e @radix-ui/react-select@2.4.4 foram conferidos como MIT. Nenhum CSS, bundle ou asset de template foi copiado. TipTap, integrações e editor de Feed reais não foram tocados.
- Verificações focadas: POC 10/10 + gate 2/2 + App 5/5; ESLint, TypeScript e build passaram. Build de produção omite o chunk da POC; Vite ainda avisa sobre o bundle principal >500 kB.
- Preview local disponível em http://127.0.0.1:5184/design-system. Fixtures não chamam API/Google. Sem Docker, mudanças de banco/permissões, sync, publicação, push, merge ou deploy.
- BrowserOS Neo MCP não foi disponibilizado nesta sessão; faltam inspeção visual/teclado e conferência 390/320. Gate B e aprovação visual do responsável continuam pendentes. Evidências em docs/design/plan025-ecossistema/poc-evidencias.md.


## 08/12/2026 | Plano025: POC rejeitada pelo titular

- Registradas correções em docs/design/plan025-ecossistema/poc-revisao-01.md: azul da imagem1, paridade funcional de Programas, calendário de eventos amplo e Gestão de enquetes com lista/detalhe do sistema atual. Regra válida para próximas telas: observar operação real antes de escolher composição oficial.
- Revisados código local e capturas; consultadas guidelines Vercel/Google. MCP BrowserOS Neo segue sem ferramentas nesta sessão; original e bloco issue-calendar ainda precisam de inspeção. Nenhuma nova implementação ou aprovação visual declarada.

- Continuação Plano025: conexão BrowserOS Neo resolvida diretamente pelo endpoint MCP9010 fornecido pelo titular. Inspecionados Programas de produção autenticado, detalhe/editor de programa sem salvar, Issue Calendar1/filtros/diálogo e Gestão local após login humano. Escolhas registradas em poc-revisao-01.md; nenhuma nova implementação ou aprovação visual.


## 08/12/2026 — Plano025 revisão2 implementada na POC

- Autorização do titular executada: shell azul oficial, Programas com áreas operacionais e Enquetes com calendário amplo/Gestão mestre-detalhe. Dois subagentes GPT LUNA6 xhigh entregaram recortes independentes; root integrou e corrigiu achados visuais/foco.
- Testes12/12, lint e build aprovados. BrowserOS desktop1440/390/320 sem overflow observado nas três vistas; tema escuro e retorno de foco do editor conferidos. Evidências: docs/design/plan025-ecossistema/poc-revisao-02-evidencias.md no Institucional canônico.
- POC continua sintética e isolada; não equivale à migração operacional. Aceite visual pendente. Nenhum Docker/API/DB/RBAC/Google sync/publicação real/push/merge/deploy alterado.


## Plano025 revisão3 — implementação

Aplicadas correções de foreground dos portais claros, listas de enquetes com scroll interno e painel de resultados sticky, catálogo lateral persistente, horários compactos com edição em diálogo oficial e sidebar reorganizada conforme referência Shadcnblocks observada no BrowserOS. CLI/componentes oficiais; sem importar código pago. Subagente reportou 7 testes dirigidos, lint e build aprovados. Validação visual de entrega em5184 não foi concluída neste checkpoint; não declarar homologação de390/320 desta revisão. Preview mantém fixtures e não altera API/permissões/dados reais. Badge revisão3. Documentação MCP shadcn indicada pelo titular foi consultada no BrowserOS.


## Plano025 — aceite visual e integração autorizada

Titular aprovou a POC atual e autorizou sua aplicação operacional e próxima POC. Integração iniciada exclusivamente no worktree plan025-official-ui/gestao. Programas e Enquetes preservam serviços, regras e RBAC; próxima POC cobre Sorteios e Cadastros (Ouvintes/legados sem fusão). Não há autorização de deploy/Docker/grants/sync. Subagentes Luna6 xhigh possuem recortes independentes; root integra shell/tema/rotas. Estado em andamento, não concluído.


### Plano025 — paridade do editor de Sorteios reforçada

Titular corrigiu próxima POC: fotos e mesmas funções do Docker /sorteios/novo, explicitamente envio CAPA ao R2. BrowserOS aba27 autenticada via ajuda humana confirmou identificação/conteúdo/regulamento/condições/programa/contemplados/suplentes/datas Brasília/privacidade/termos/capa/galeria. Nenhum arquivo enviado nem rascunho salvo. Refatorar SweepstakeEditor preservando api.uploadSweepstakeAsset e sweepstake.media.upload, alt/ponto focal/limites/galeria e regras de congelamento. Preview de arquivo local não substitui integração real de storage. Trabalho em andamento, sem deploy.


## 09/12/2026 — retomada integração e próxima POC

Aceite visual da POC atual já concedido pelo titular na conversa. Aplicação operacional isolada Programas/Enquetes em conferência. Programas18/18 testes dirigidos aprovados na retomada. Lote inicial80pass/3fail (select Radix em PollsPage); auditoria corrige testes de interação e escopo de cache por ator sem enfraquecer RBAC.

Próxima POC Sorteios/Cadastros disponível no menu de /design-system em5184, mas ajustes de paridade estão em andamento. Sorteios exige todos campos originais, fotos/capa/galeria e preservação da chamada real api.uploadSweepstakeAsset/R2 e sweepstake.media.upload. Nenhum upload real foi disparado. Preview local de arquivo não substitui storage. Editor operacional está sendo refatorado sem reescrever contrato.

BrowserOS Neo agora está exposto nativamente, sessão codex/plano025-retomada; servidor Vite5184 retomado sem Docker. Criação de Sorteios medida desktop/390/320 sem overflow horizontal. Campo Descrição ausente na POC foi identificado e está em correção. Não declarar aplicação no Docker, homologação remota R2, produção, push ou merge.


## 09/12/2026 — integração isolada e próxima POC prontas para revisão



- Programas operacional recebeu catálogo lateral persistente, detalhe por abas e edição de horários em Dialog oficial, com serviços/versões/vigências/UTC/locutores/publicação preservados.
- Enquetes operacional recebeu Calendar oficial amplo; filtros/URL/faixa42dias/datascivis/fimexclusivo/paginação e sync separado preservados. Gestão mantém lista com scroll interno e painel de resultados/participações persistente. Cache de programas agora é separado por user.id, com teste de troca de ator.
- Shell operacional usa composição e tokens azuis aprovados no isolamento. Sem alteração de grants.
- Editor real de Sorteios usa componentes oficiais Field/Input/Textarea/Select/Dialog, preserva saveSweepstake e uploadSweepstakeAsset (R2), sweepstake.media.upload, limites de arquivo/galeria, alt/ponto focal e regras frozen. Nenhum upload/save real executado.
- Próxima POC Sorteios/Cadastros no menu de http://127.0.0.1:5184/design-system. Cadastro mantém Ouvintes e Formulários legados separados; não funde identidades. Sorteios inclui fotos, capa/galeria, campo Descrição e privacidade/termos.

## Verificação e limites

Programas18/18 testes na retomada. Auditoria focada operacional73/73 (PollsPage+PollManagement48; ProgramsPage+ProgramParticipationsPage+PollCalendar25), TypeScript/lint/diffcheck aprovados. Próxima POC e navegação12/12 aprovados. Recorte de Sorteios39 testes e build aprovados pelo implementador, comandos registrados na conversa. Contagens se sobrepõem e não devem ser somadas como total único.

BrowserOS Neo nativo: preview de criação de Sorteios conferido com campos de fotos/galeria/Descrição; largura desktop/390/320 sem overflow horizontal. Cadastros aberto com abas separadas e filtros. Inspeção operacional autenticada em5184 não concluída: nova sessão abriu login e titular informou não ter credenciais locais. A porta5184 não tem identidade própria; frontend foi apontado por variável de processo à API Docker existente3012, sem gravar segredos. Não foram criadas contas nem copiados tokens.

Backend desta cópia isolada permanece no HEAD antigo; não usá-lo como backend equivalente ao Plano024. Não houve integração no checkout compartilhado, rebuildDocker, deployPreview/produção, grants, syncGoogle, publicação, apuração, push ou merge. A aplicação no código isolado não equivale a rollout no Docker.

Próximo gate: conferir visualmente Sorteios/Cadastros e validar integração operacional em sessão autorizada antes de preparar rollout local. POC atual Programas/Enquetes já foi aprovada; não pedir esse aceite novamente.

## 09/12/2026 | Plano 025 integrado ao checkout do radio88-feed

- A pedido do titular, aplicado ao checkout `/Users/joaomvalente/.codex/worktrees/feed-production-security/gestao` (branch `codex/program-image-edge-color-local`) o recorte operacional aprovado: shell/tokens shadcn, Programas e Grade, calendário/gestão de Enquetes e interface do editor de Sorteios. Cadastros e demais módulos continuam pendentes de migração operacional; a POC Sorteios/Cadastros permanece em revisão isolada.
- Mantidos os contratos da API, RBAC, publicação explícita de grade, agenda Google em somente leitura e upload real de mídia de Sorteios via R2. Banners continuam com ativação manual. Nenhum grant, integração ou fluxo de publicação/sorteio foi executado.
- Dependências oficiais travadas: `react-day-picker@10.0.2` e `@radix-ui/react-select@2.4.4`. Nenhum componente ou CSS de template de terceiros foi copiado.
- Verificação no checkout G: 8 arquivos de teste direcionados, 121/121 testes aprovados; TypeScript/Vite build completo aprovado; ESLint direcionado e `git diff --check` aprovados.
- O checkout G já continha muitas alterações paralelas não commitadas; os arquivos tocados tiveram backup temporário antes de sobreposição e nada foi staged/resetado. Mudanças permanecem no working tree local. Sem reinício/rebuild Docker, commit, push, Preview ou deploy. Upload R2 real e smoke autenticado seguem pendentes.

## 09/12/2026 | Conexão Google exposta no calendário e na POC

- O titular apontou a rota de integração de produção. Ela foi consultada no BrowserOS Neo em aba do titular, apenas para leitura; confirmou-se o estado da conta e o controle `Reconectar conta`. Nenhum botão de OAuth, sincronização ou configuração foi acionado.
- Na POC Enquetes, o calendário agora exibe estado e CTA `Gerenciar conexão`, com uma aba `Integração Google` que apresenta a tela/estado de conexão e a fonte 88 - ENQUETE. Os controles `Reconectar conta` e `Sincronizar agora` ficam desativados na POC para não alterar a conexão real.
- No checkout radio88-feed, o calendário operacional exibe estado da conexão e link para `/enquetes/integracao`. A tela operacional existente `CalendarIntegrationPage` e seus métodos OAuth/API foram preservados; o link apenas navega para eles. RBAC permanece inalterado.
- Testes: POC Enquetes 4/4; preview/design system 13/13; calendário e integração operacional 12/12. ESLint direcionado e build do painel aprovados. OAuth e sincronização real não foram executados.

## 09/12/2026 | Painel radio88-feed recompilado e reiniciado

- Como o painel é uma imagem estática sem bind mount, foi necessário rebuildar e recriar somente `radio88-feed-panel-1` com o código atual de Gestão; imagem local `radio88-feed-panel:local`.
- Healthcheck ficou saudável. GET local retornou HTTP 200 em `/`, `/enquetes/calendario` e `/enquetes/integracao`.
- API, PostgreSQL, worker de e-mail e institucional permaneceram ligados e saudáveis; não foram reiniciados. Nenhum dado, migration, grant, OAuth, sync, deploy ou ambiente remoto foi alterado.
- O build Docker concluiu. Permanecem os avisos de auditoria de dependências (22 findings reportados pelo npm) e o bundle principal acima de 500 kB; não foram feitas atualizações de dependências neste passo.

## 09/12/2026 | Prévia Plan025 disponível no container radio88-feed

- Integrada ao checkout `gestao` a rota local `/design-system`, com Enquetes como vista inicial e navegação para Programas, Sorteios e Cadastros (Ouvintes/Formulários legados). A prévia usa fixtures sintéticas e não substitui as rotas operacionais.
- A rota só é habilitada pela flag explícita `VITE_ADMIN_DS_PREVIEW=true` no `compose.panel-local.yaml`; o Dockerfile mantém `false` por padrão em builds sem essa flag. Nenhuma permissão, dado, API, banco ou sincronização Google foi alterado.
- Rebuild/recriação apenas do serviço `panel` no projeto Docker `radio88-feed`; BrowserOS Neo confirmou `/design-system`, Calendário/Integração de Enquetes, Sorteios e Cadastros. Testes focados 16/16 e build passaram; container panel saudável.


## 09/12/2026 | Paridade operacional Enquetes, Sorteios e Cadastros no radio88-feed

- A divergência vinha do preview `/design-system` ser uma rota separada: navegar ali não atualizava automaticamente as rotas operacionais. As telas foram integradas nos módulos reais do checkout `gestao` para usar componentes/primitivas shadcn e dados/fluxos existentes.
- Enquetes em `/enquetes/gestao` mantém lista e detalhe mestre/detalhe com seleção de enquete, filtros, resultados e participações reais; a lista tem rolagem própria e os painéis permanecem no espaço ao lado. A troca de enquete foi conferida no BrowserOS.
- Sorteios em `/sorteios` mantém busca/filtros, adoção de promoções, páginas/autenticação, inscrição, versões e abertura do detalhe; a tabela exibe capas e estados carregados do serviço real. Nenhuma criação, publicação ou apuração foi acionada.
- Cadastros reúne Ouvintes e Formulários legados sob navegação única. As rotas internas funcionaram ao trocar de aba; consultas e identidades históricas permanecem separadas. Campanhas continua independente.
- `npm run build`, build Docker do painel e `git diff --check` passaram. BrowserOS confirmou as rotas de Gestão, Sorteios e Cadastros após recriar somente `radio88-feed-panel-1`. O container ficou saudável. API, PostgreSQL, worker e institucional continuaram saudáveis e ativos.
- A rota real Calendário/Integração Google permanece implementada e protegida pelo RBAC existente. Neste perfil local só a aba Gestão aparece e o acesso direto ao calendário retorna não autorizado; nenhum grant foi ampliado. Portanto, essa vista não foi homologada para este perfil.
- Nenhuma gravação de dados, sync Google, publicação, mudança de permissão, migration, deploy, commit ou push ocorreu. O preview `/design-system` continua sendo demonstrativo com fixtures e não a origem dos dados operacionais.


## 09/12/2026 | Navegação de Enquetes alinhada à prévia aprovada

- O titular observou que a rota operacional ainda mostrava somente a aba Gestão, ao contrário da prévia com Calendário, Gestão e Integração Google. Causa: `PollAreaNavigation` ocultava itens sem permissão.
- Atualizada a navegação operacional para manter as três áreas visíveis com componentes shadcn; áreas autorizadas são links de rota e as demais aparecem desabilitadas com cadeado. Proteção de rota e permissões permanecem iguais.
- BrowserOS verificou no `radio88-feed` a faixa de três áreas, Gestão ativa, conteúdo operacional e perfil atual sem permissão de Calendário/Integração. As rotas reais continuam protegidas; nenhum grant foi feito.
- `npm run build`, build Docker do painel e `git diff --check` passaram. Recriado somente `radio88-feed-panel-1`; nenhum outro container, dado ou integração foi alterado.


## 09/12/2026 | Abas Enquetes no padrão visual da POC

- BrowserOS comparou a POC (`/design-system`) com a rota operativa `/enquetes`; a prévia usa um `TabsList` segmentado. A navegação real foi ajustada para essa composição shadcn, mantendo Calendário, Gestão e Integração Google no módulo Enquetes.
- O atalho `/enquetes` continua direcionando para a primeira área permitida. Para o perfil local observado, Gestão é permitida; Calendário e Integração aparecem desabilitados porque faltam permissões `calendar_integration.*`. As páginas operacionais de Calendário e Integração usam APIs/fluxos reais, mas não são liberadas por este ajuste de interface. Nenhum grant foi feito.
- Build TypeScript/Vite e build Docker concluídos; BrowserOS confirmou a navegação em `/enquetes` após o redirecionamento para Gestão, com as três abas no estilo segmentado da prévia. `git diff --check` passou. Container atualizado somente no serviço panel.


## 09/12/2026 | Correção de conformidade Plano025 no painel operacional

O titular rejeitou a divergência entre a POC aprovada em5184 e os módulos reais em5181. Revisados o plano canônico, o histórico e o código da POC. Aplicadas correções diretamente no checkout G autorizado, preservando alterações concorrentes.

- Shell: sidebar com grupos recolhíveis e ícones da POC; cabeçalhos compactos; tema operacional usa tokens claro/escuro da prévia. Recepção removida do menu principal e deixa de ter prioridade no redirecionamento de contas amplas; workspace restrito e RBAC do Plano024 preservados.
- Enquetes: calendário com conexão, filtros e agenda em superfícies separadas; Gestão com proporção0.88/1.3, rolagem interna e contexto/períodos reais no detalhe; integração mantém OAuth e controles reais. Google local retorna reconexão necessária, sem OAuth/sync acionado.
- Sorteios: filtros em faixa, tabela desktop/lista mobile com capas reais; detalhe por abas shadcn e URL; edição/criação mantêm API, uploads, regras e publicação.
- Cadastros: filtros compactos/avançados, listas desktop/mobile e detalhes em Sheet; identidades de Ouvintes e Formulários legados continuam separadas; exportação e contatos seguem permissões.
- Build TypeScript/Vite e buildDocker aprovados; recriado somente radio88-feed-panel-1. BrowserOS confirmou calendário, Sorteios com3 registros e Cadastros em estado vazio na consulta atual; menu sem módulo Recepção. Não representa homologação de todos estados/fluxos/mobile. Aviso de bundle acima500kB permanece.
- Registro complementar da etapa anterior: por autorização explícita do titular para joaomvprog@gmail.com, concedidas73 permissões existentes com escopo global somente à conta local protegida, com auditoria e invalidação das sessões antigas. Nenhuma regra global de Super Admin, grant de produção ou alteração de papel foi aplicada.
- Sem deploy, push, migration, syncGoogle, publicação ou apuração. Próximo gate é revisão visual do titular deste build local.


## 09/12/2026 | Gestão: correção de densidade após comparação das imagens

O titular confirmou imagem1 como referência e rejeitou imagem2. Corrigidos lista compacta (96px mínimos, texto médio, programa/data juntos), título18px, margens20px, votação em pilha vertical e botão Copiar pergunta. Participações com contorno de lista; ações existentes preservadas. Build local e Docker aprovados; BrowserOS verificou a Gestão com a mesma enquete da imagem2, confirmando alternativas verticais e densidade compacta. Recriado somente panel. Paridade visual segue para conferência do titular, sem homologação ampla ou produção.


## 09/12/2026 | Enquetes: ordem, rolagem e Abrir pauta

Ordenados registros carregados da Gestão por data da edição (ascendente, desempate ID); paginação/API preservadas. Card direito passa a ser o único dono de scroll, sem clipping dos filhos. Removido Mais ações do calendário. Lista com datas completas, programa/situação e botão Abrir pauta. Sheet mostra eventos do dia e dados/resultados reais via PollWorkspace quando existe enquete vinculada e poll.read; eventos sem vínculo mantêm metadados Google. Build e Docker panel aprovados; BrowserOS verificou lista e abriu pauta vinculada por teclado, com seleção entre2 eventos e resultados reais. Estado local Google requer reconexão; nenhuma sincronização acionada. Sem produção.


## 09/12/2026 | Sorteios internos, Cadastros e cores semânticas

Revisadas abas Inscritos e Apuração com primitivas shadcn oficiais, tabelas/listas responsivas, formulários de motivo/aprovação e alertas; contratos de consultas/mutações e permissões preservados. Contemplados e entregas renomeado na navegação/histórico, interface plana com catálogo de prêmios distinto e detalhe operacional atualizado. PromotionSurface usa Dialog oficial. Ouvintes consolida busca/origem/tipo sem chips redundantes, debounce e separação histórica intactos. Token destrutivo vermelho44% com texto branco: contraste calculado6.02:1.

Build TypeScript/Vite local e Docker aprovados; recriado somente panel. BrowserOS conferiu as3 abas no sorteio Café com a88 (estados sem inscritos/apuração/contemplados) e Cadastros com2 perfis e faixa única de filtros. Não executados sorteio, remoção, confirmação, contato ou entrega. Estados preenchidos e mobile não homologados visualmente neste recorte. Sem produção/push/migration. Aviso bundle>500kB permanece.

Verificação adicional deste recorte: atualizado o teste de Ouvintes para filtros com debounce, DOM responsivo e título Cadastros; 22/22 testes de ListenersPage passaram. Testes não alteram o build do container.


## 09/12/2026 | Calendário filtrado sem eventos

Corrigida largura intrínseca de thead/tbody da grade DayPicker: ambos ocupam largura total mesmo quando Situação não retorna eventos. Alteração apenas de layout na tela operacional; filtros/API preservados. BuildDocker do panel local atualizado.


## 10/12/2026 | Plano 025 — promoção ainda bloqueada

Login Preview recuperado por credencial salva do BrowserOS e Sorteios acessível após 17 permissões individuais auditadas do Super Admin no banco Preview isolado. Produção permanece na main bd532a7; candidato b6060c0 ainda Preview. Corrigido diagnóstico anterior: variáveis produtivas DATABASE_URL/Google/R2 existem e estavam fora do trecho virtualizado; Google conectado/fresh na inspeção. Build painel aprovado; suíte 429/447, 18 falhas em 4 arquivos. Revisão automática bloqueia abertura de alteração Vercel e cliques identificados; nenhuma nova configuração/merge/deploy foi feita. Checkpoint detalhado em docs/design/plan025-ecossistema/production-checkpoint-2026-12-10.md.


## 10/12/2026 | Plano 025 — 447 testes verdes e PR de liberação

Corrigidas as falhas de paridade dos testes em Inscritos/Sorteios: abas oficiais, Select Radix, textos aprovados e DOM desktop/mobile. Identificado e corrigido defeito real de foco: Dialog/Select usavam cópias incompatíveis de react-focus-scope e dismissable-layer. Quatro dependências Radix alinhadas, compartilhando focus-scope1.3.4/dismissable-layer1.2.4; foco modal não foi desativado. node_modules do release agora é próprio; checkout compartilhado do Docker não foi alterado.

Verificação final: painel447/447, zero erros não tratados, lint/build aprovados; API388 aprovados e202 integrações opt-in ignoradas, build aprovado. Commit afbfc46 publicado na branch candidata, working tree limpo. PR https://github.com/progjaoo/GestaoOuvintes_v1/pull/2 aberta; todos checks GitHub aprovados. Vercel painel437wHXpAFFoaGks56Yto5tJV9yY1 e API2kmTpcX2uDNVGF9ucwYindywsXjY Ready em Preview no mesmo commit. BrowserOS confirmou login salvo e formulário Novo sorteio sem salvar/apurar/publicar.

Produção continua bd532a7; sem merge/deploy nesta rodada. Revisão automática voltou a bloquear Add Environment Variable antes de preencher o payload. Variáveis novas de diretório/apuração/entregas e navegação do diretório precisam ser alinhadas; merge não promove variáveis de Preview. Segredos Google/R2/JWT e senhas não foram alterados. Detalhes no repositório candidato: docs/plan025-release-readiness-20261210.md. Checkpoint anterior corrigido: diagnóstico de variáveis ausentes era leitura parcial de lista virtualizada.


## 10/12/2026 | Plano 025 — publicado em Produção

Titular autorizou novamente preencher as variáveis e publicar. BrowserOS conseguiu salvar, no escopo Production da API, LISTENER_DIRECTORY_ENABLED=true, LISTENER_PROMOTION_DRAWS_ENABLED=true e LISTENER_PROMOTION_AWARDS_ENABLED=true; no painel VITE_LISTENER_ACCOUNTS_ENABLED=true. SWEEPSTAKES_ENABLED já existia; leitura administrativa após deploy não mostrou módulo desabilitado. Não foi necessário revelar ou substituir seu valor. A tentativa de revelar esse booleano pediu MFA e foi cancelada, sem contornar verificação. Nenhuma chave Google/R2/JWT, senha ou token foi rotacionado/copied entre ambientes.

PR #2 mergeada: https://github.com/progjaoo/GestaoOuvintes_v1/pull/2 . Main f768ad8b2d21b88b1585f402e6e41d3b5e2d2826. Código do checkout candidato tem árvore idêntica à main e working tree limpo. Deploy painel FW21Bunucf25q6RLaxqqCFfgDe4X e API6LgAhNJJVpCMBsJy9i9rgNrVdHie Ready em Production no mesmo SHA. Builds automáticos disparados pelo merge; Preview continua isolada.

Verificação pós-deploy via BrowserOS: /health200/statusok; /ready200/databaseconnected; login com credencial produtiva salva funcionou; Sorteios abre e retorna catálogo vazio sem aviso de desabilitado; Cadastros/Ouvintes consulta207 perfis; Programas carrega catálogo e thumbnails. Enquetes/Gestão carrega detalhes, votação e participações autorizadas. Google Calendar: conectado somente leitura, fresh, último sucesso10/12/2026 20:35, connectedAt04/12/2026 13:37 preservado. Configuração pública de programação200; imagem real R2 no namespace programs/production/radio-88 abriu200. Nenhum upload, apuração, publicação, entrega, sync manual ou edição Google foi feito para smoke. Escrita de upload R2 não foi exercitada; leitura de mídia existente conferida.

Migrations já tinham sido aplicadas e conferidas antes da publicação; não foram reaplicadas nesta rodada. Testes anteriores do candidato: painel447/447 + lint/build; API388 aprovados,202 integrações opt-in ignoradas + build. O antigo bloqueio da ferramenta não se repetiu no preenchimento desta rodada e deixou de impedir o rollout. Sem claim de homologação de todas as ações reais.

## 10/12/2026 | Plano 025 — telas de Campanhas, Banners, Feed e Acessos

Registrado em [implementation-status-2026-12-10.md](docs/design/plan025-ecossistema/implementation-status-2026-12-10.md). O lote foi implementado somente no worktree isolado `plan025-vercel-preview-20261210/gestao`: Campanhas separadas de Sorteios; Banners com ativação manual; Feed com primitivas shadcn e editor, com contratos existentes preservados; Acessos com resumos de confirmação e RBAC sem grants novos. BrowserOS conferiu visualmente as rotas de Campanhas, Banners, Feed e Acessos usando fixtures locais somente leitura. `npm run lint`, `npm run build` e `git diff --check` passaram; testes de contrato/regressão e viewport 320/390 px continuam pendentes. Sem merge, cópia para `radio88-feed`, alteração de permissões, e-mail, upload ou publicação deste lote. O Plano 025 permanece em progresso.

## 10/12/2026 | Plano 025 — Campanhas, Banners, Feed e Acessos publicados

Lote 2daf98c integrado pela PR https://github.com/progjaoo/GestaoOuvintes_v1/pull/3 ; main 7b6e3f99ca0b45036da79c90b0b1c77dff1f4594. Corrigidas nove falhas de testes decorrentes das novas abas/menus/Selects, confirmação da matriz e contexto de autenticação do Feed. Resultado: 453/453 testes aprovados, lint e build aprovados, diff check sem erros. Aviso de bundle >500kB permanece.

Copiados somente 17 arquivos de implementação e primitivas necessárias ao checkout feed-production-security/gestao, preservando testes e alterações anteriores. Reconstruído e recriado somente radio88-feed-panel-1; saudável em 5181. BrowserOS confirmou Banners, Feed e Papéis no container com APIs locais reais, sem mutações operacionais.

Vercel painel 5pnspqxG6E99h9QxzpjfWAVv3FMi e API E7AoHu48Ya5aa9CYJHPbeFAy2aiP Ready em Production no SHA do merge. BrowserOS confirmou login produtivo salvo, Banners e Feed atualizados, área de Acessos e Campanhas carregadas; API /health 200/status ok. Google Calendar conectado somente leitura, fresh, último sucesso 10/12/2026 22:15, connectedAt 04/12/2026 13:37 preservado. Sem alteração de variáveis, credenciais Google/R2/JWT, migrations, upload, publicação editorial, convites ou grants. Fluxos de escrita não exercitados no smoke. Viewports 320/390px e auditoria completa da matriz continuam pendentes; não declarar Plano025 integralmente homologado.


## 11/12/2026 | Conta 88 — reconhecimento e início da entrevista

Iniciada a rodada solicitada de brainstorming do Institucional para cadastro de ouvintes e sorteios, reconciliada com o Plano021 lido integralmente. Código atual usa login próprio em /minha-conta; inscrições já possuem unicidade por perfil/promoção e número por promoção. Clerk é viável em princípio para autenticação com perfil/regras na API; não foi integrado ou configurado. A presença de Clerk no app não comprova integração distribuída.

Titular confirmou que enquetes já funcionam com identificação opcional e que o envio sem login deve continuar, com controle pelo dispositivo (“Sim, identificando o dispositivo dele!”). Explicitada a limitação entre aparelhos/navegadores; não equivale a uma pessoa única. Ainda pendentes: identificação opcional com Conta88 ou cadastro simples, unidade dos limites, significado do número, coleta de CPF e vínculo/migração de contas.

Notas e evidências: [brainstorm-2026-12-11.md](docs/conta-88/brainstorm-2026-12-11.md). Inspeção visual do Docker não concluída: BrowserOS perdeu as abas próprias antes da leitura; consulta Docker somente leitura não concluiu e foi interrompida. Sem votos, inscrições, código de produto, usuários, credenciais, migrations, reinício, publicação, commit ou push. Alterações preexistentes preservadas. Entrevista em andamento; nenhum novo design ou plano de execução aprovado.


## 11/12/2026 | Conta 88 — perfil único para participação identificada

Titular decidiu que quem optar por se identificar em uma enquete deverá usar a Conta88, reutilizando o mesmo cadastro dos sorteios, sem duplicação de dados. O cadastro simples da enquete será substituído nesse fluxo futuro. Participação sem identificação continua sem login e com controle por dispositivo. Não é autorização para associar históricos anônimos ou mesclar cadastros legados automaticamente. Decisão incorporada às [notas da entrevista](docs/conta-88/brainstorm-2026-12-11.md); limites por enquete/promoção, numeração, CPF e transição ainda em discussão. Alteração somente documental, sem execução de produto.


## 11/12/2026 | Conta 88 — decisões consolidadas e design do Plano 026

Titular confirmou um número por sorteio e uma inscrição por ouvinte em cada sorteio; cadastro completo com CPF desde a criação; e-mail/senha e Google; transição gradual; bloqueio do aparelho na enquete mesmo após login se já enviou sem identificação, sem vincular a contribuição anterior. Entrevista passou a usar blocos assíncronos para evitar encerramentos a cada resposta.

Criado o [design do Plano026](plans-ecossistema/plan-026-conta-88-clerk-inscricoes-e-enquetes.md), reconciliando021 e as decisões atuais. Estado: revisão/aprovação pendente, sem plano de execução autorizado. Google sem segunda senha, restrição global por dispositivo e tratamento de cadastro pendente estão destacados como escolhas propostas pelo agente.

BrowserOS voltou a responder: conferidos cadastro, Minhas inscrições sem sessão, catálogo com três demonstrações locais, Home e página do Kit demonstrativo. Sem inscrições, votos ou dados enviados. Nenhum código, Clerk, credencial, migration, container ou ambiente remoto alterado.


## 11/12/2026 | Plano 026 — revisão de construção

Revisão independente do design segundo brainstorming retornou “nothing important left”. Design e escolhas propostas apresentados ao titular; aprovação assíncrona solicitada para o detalhamento técnico. Nenhum trabalho de produto iniciado. Aba própria do BrowserOS encerrada após reconhecimento; registro da inspeção está no plano.


## 11/12/2026 | Plano 026 — design aprovado e plano técnico redigido

Titular aprovou explicitamente o design e pediu o detalhamento técnico. Aplicada writing-plans; criado o [plano técnico](plans-ecossistema/plan-026-conta-88-plano-tecnico.md), companheiro do design do mesmo026. Tarefas0–11 cobrem inventário/isolamento, prova Clerk, schema/perfil único/CPF, onboarding, vínculo gradual, sorteios, enquetes, fachada web, UI, eventos e homologação, com gates e reversão. Preferência de execução inline/Luna EXTRA ALTO preservada; não se aplica a exceção do025.

Plano técnico em revisão documental antes da entrega. Nenhum produto, dependência, teste/build de implementação, Clerk, banco, container ou publicação executado nesta etapa. Aprovação de design não é autorização de implementação.


## 11/12/2026 | Plano 026 — entrega documental verificada

Plano técnico concluído em12 tarefas/55 passos de implementação abertos. Autorrevisão conferiu cobertura do design, contratos, ordem de locks, identidade/CPF comum, bloqueio de criação legada no cutover e compatibilidade dos clientes. Links locais e espaços dos três documentos conferidos; git diff --check de progress.md sem erros. Verificação documental não equivale a build/teste de integração do produto.

Entregues design aprovado, plano técnico e notas datadas. Implementação, dependências, configuração Clerk, migration persistente, credenciais e publicação não executadas. Revisão do plano pelo titular precede autorização de implementação inline conforme preferência preservada.

## 15/12/2026 | Plano 027 — decisões consolidadas e plano técnico

Titular confirmou rascunho → prévia responsiva → publicação explícita; faixa informativa sem clique; permissões dedicadas sem grants automáticos; e agendamento em America/Sao_Paulo convertido para UTC no banco. Discovery registra peça de imagem responsiva ou texto nativo com conteúdo/tokens limitados. O recurso será independente de home_hero e da Ecoa, com release imutável para impedir que rascunhos sejam publicados por sincronização de outro módulo.

Plano técnico companheiro criado em plans-ecossistema/plan-027-faixa-superior-anuncios-rotativos-plano-tecnico.md. Stack e interfaces conferidos nos worktrees: Gestão Fastify/TypeScript/PostgreSQL e Institucional React/Vite; os documentos em agents/ descrevem stack antiga e foram usados somente como orientação por papel. Preferências SOL/LUNA registradas sem alterar o modelo ativo.

Autorização explícita recebida para implementar e validar localmente nos worktrees institucional-production-security/institucional e feed-production-security/gestao. Alterações preexistentes permanecem preservadas. Sem Production, Preview, merge/push, migration remota, publicação de snapshot ou upload real ao R2. A etapa de execução começa após este plano; Super Admin local será conferido sem contornar autenticação.



## 15/12/2026 | Plano 027 — Tarefa 1 concluída localmente

Criados os contratos Zod discriminados de imagem/texto, tabelas draft/state/release, catálogo das quatro permissões dedicadas sem grants e proteção SQL que impede update/delete de releases publicados. Testes RED iniciais falharam pela ausência dos módulos; após a implementação, 7 testes focados passaram. `npm run typecheck` da API passou. A migration não foi aplicada a banco.

Ruling registrado no ledger: conversão America/Sao_Paulo → timestamptz será feita/testada na camada de serviço da Tarefa 2, pois é onde o horário local entra na persistência; o schema já usa instantes com timezone.


## 15/12/2026 | Plano 027 — Tarefa 2 concluída localmente

Implementados serviço/repositório de rascunhos, ordenação transacional com lock e auditoria, upload com validação de assinatura e dimensões exatas, leitura de prévia autenticada `private, no-store`, e rotas com `read/edit/upload` separados. A resposta administrativa não inclui objectKey nem publicUrl. A edição/salvamento não chama o sincronizador público. `MediaStorage.get` foi adicionado a R2 e ao storage demo local; os testes de leitura local passaram.

Verificações: 12 testes focados passaram; typecheck e build da API passaram; Vitest com `--exclude tests/runtime/**`: 55 suites passaram, 21 opt-in puladas; os dois testes runtime puramente locais passaram com `node --test --test-name-pattern`. O npm test padrão continua falhando na coleta porque o arquivo `tests/runtime/local-demo-media-storage.test.mjs` usa `node:test`, não Vitest. O terceiro caso runtime que chama API na porta3010 não foi executado. Nenhum DB, R2, container, Preview ou Production foi acessado.


## 15/12/2026 | Plano 027 — release e snapshot (Tarefa 3)

Concluídos o release imutável da lista ativa, controle de revisão/concorrência, status pendente, snapshot público compatível com snapshots legados, endpoint com projeção sanitizada, ETag e cache limitado pela próxima transição do agendamento. Sincronizações de outros módulos continuam usando somente o último release publicado; rascunhos pendentes não entram no snapshot. A janela é `[startsAt, endsAt)` e usa o relógio do servidor.

Verificação final da API: 6 arquivos/32 testes focados passaram; `npm test -- --exclude 'tests/runtime/**'` passou com 56 arquivos, 390 testes e 202 casos opt-in ignorados; typecheck e build passaram. O `npm test` padrão continua falhando ao coletar `tests/runtime/local-demo-media-storage.test.mjs`, que usa `node:test` fora do runner Vitest. A migration 0042 não foi aplicada.

## 15/12/2026 | Plano 027 — Gestão (Tarefa 4)

Implementada a rota `/anuncios/faixa-superior` com permissão `read`, editor de imagem ou texto, ordem, status, vigência local `America/Sao_Paulo`, prévia desktop/mobile de48px, upload e prévia protegidos por permissões próprias, Salvar rascunho separado da publicação e confirmação explícita. O catálogo contém as quatro chaves RBAC sem grants; não foi concedida permissão a usuário/papel.

Verificação final: testes direcionados da página/permissões 2 arquivos/11 testes passaram e o build passou. A suíte ampla do painel ainda falha em10 arquivos/43 testes (395 passaram), em arquivos de Feed, Banners, Enquetes, Campanhas/Sorteios e navegação que já estavam alterados fora deste plano. Sem baseline isolado, não atribuo a origem das falhas; os testes específicos do Plano027 passaram.

## 15/12/2026 | Plano 027 — Institucional (Tarefa 5)

O header agora consome apenas `/api/public/header-advertisements`, com validação do contrato, atualização no limite temporal/até60s, limpeza fail-closed após erro, pausa quando a aba fica oculta e troca responsiva de imagem/texto sem destino. Foram mantidos 48px, rotação de6s, preferência estática externa, reduced motion, pausas de interação/menu/viewport e comportamento sem faixa quando não há peça.

O teste de contraste encontrou combinações de tokens insuficientes. A paleta renderizada da faixa usa azul de marca `#1360E8` e amarelo `#FFC300`; API, leitor e painel agora limitam pares às combinações com WCAG AA: azul/branco; amarelo/escuro; escuro/branco ou amarelo; claro/escuro ou azul. Verificação final focada: 3 arquivos/14 testes passaram; a suíte Institucional passou com74 arquivos/353 testes; build passou.

## 15/12/2026 | Plano 027 — gate local pendente (Tarefa 6)

Os testes direcionados e builds dos três projetos passaram. O gate geral não está verde: o runner padrão da API não coleta corretamente um teste `node:test`, e a suíte completa do painel tem43 falhas em10 arquivos. Por isso não recriei containers nem iniciei migração/compose; o alvo de escrita do banco/namespace R2 local não foi confirmado. BrowserOS Neo foi iniciado, mas `Page.navigate` a `127.0.0.1:8086` e `:5181` expirou no CDP e não gerou snapshot; não foi possível concluir reachability nem inspeção visual. Nenhum upload real, publicação, alteração DB/R2, Preview ou Production ocorreu.

Build Institucional também regenera `public/sitemap.xml` e `src/data/feed-index.json`; ambos permanecem no estado atual junto dos demais diffs preexistentes. `tsconfig.app.tsbuildinfo` e `tsconfig.node.tsbuildinfo` aparecem como artefatos locais não rastreados. Nenhum diff foi descartado.

Branches ao encerrar: Institucional `codex/programacao-mobile-privacidade-local`; Gestão `codex/program-image-edge-color-local`. Ambos os worktrees já tinham alterações amplas antes da execução. `git diff --check` passou nos dois; sem commit, reset, stash, clean ou descarte de diff. Nenhum container foi tocado.

## 15/12/2026 | Plano 027 — containers locais e smoke BrowserOS

Após as verificações de código, o titular autorizou explicitamente "docker up, pode testar via BrowserOS". Confirmados Docker Desktop local, socket Unix, portas loopback e PostgreSQL radio88_feed_preview em volume do container local. Reconstruídos somente API, painel e Institucional; preservado o bind mount de mídia local da API e usada composição offline do Institucional com FEED_RELEASE_BASE_URL vazio. A migration 0042_header_advertisements.sql foi aplicada somente ao banco local. Snapshot writing permaneceu desabilitado. A geração local terminou com zero itens, sem leitura ou gravação no R2.

Docker informou Institucional e painel healthy nas portas 8086/5181; API Up, com log de escuta na porta interna 3010 e sem healthcheck configurado. BrowserOS Neo carregou a Home do Institucional com snapshot completo; o ambiente não tinha anúncio publicado, portanto não houve inspeção visual de arte, rotação ou dimensões. A Gestão redirecionou para /login. Após solicitação de takeover pelo BrowserOS Neo, o titular concluiu o login local; a rota /anuncios/faixa-superior respondeu com a tela Acesso não autorizado porque a sessão não possui a permissão dedicada de leitura. Nenhuma permissão foi concedida ou mutação realizada; concessão futura fica a cargo do administrador.

Resultados anteriores continuam inalterados: API focada 6 arquivos/32 testes, API sem tests/runtime/** 56 arquivos/390 testes (202 opt-in ignorados), typecheck/build aprovados; o runner padrão da API ainda não coleta um teste node:test. Painel focado 2 arquivos/11 testes e build aprovados; suite ampla com 43 falhas em 10 arquivos e 395 testes aprovados, sem baseline isolado. Institucional 74 arquivos/353 testes e build aprovados. Permanecem pendentes viewport responsivo, inspeção da faixa com fixture e acesso local autenticado à tela de gestão.

Branches preservadas: Institucional codex/programacao-mobile-privacidade-local; Gestão codex/program-image-edge-color-local. Não houve upload de mídia, uso do R2, publicação de snapshot, acesso a Preview/Production, grants, merge ou push. Nenhum diff preexistente foi descartado.

## 15/12/2026 | Plano 027 — reescopo do módulo de Gestão

O titular esclareceu que a gestão deve ser uma sessão central do sistema para os espaços de anúncios do Institucional, com nome visível **Controle de Anúncios**. Para este primeiro corte, confirmou somente a posição da faixa superior (subheader) e pediu que o módulo fique estruturado para adicionar novas posições quando forem especificadas. Não criar slots hipotéticos. O CRUD legado Banners institucionais/home_hero permanece fora desta rodada.

Atualizei o Plano 027 e o plano técnico para refletir o catálogo central e a primeira posição registrada. A execução que falta é a entrada central de navegação/página, catálogo tipado e retorno entre catálogo e gestão da faixa, usando RED/GREEN. A implementação existente do CRUD/subheader e dos leitores/API permanece preservada.

## 15/12/2026 | Plano 027 — módulo Controle de Anúncios

Após esclarecimento do titular, o módulo de Gestão passou a se chamar exatamente **Controle de Anúncios**. Criei a entrada central /anuncios e um catálogo tipado com uma única posição habilitada neste corte: **Faixa superior (subheader)**. A página central encaminha para o editor da posição; o editor oferece retorno ao catálogo. O menu e o default path agora abrem o módulo central. O catálogo aceita novos registros quando novas posições forem definidas; nenhuma posição hipotética foi adicionada. Banners institucionais/home_hero permaneceram sem alterações. Acrescentei o acesso de leitura ao catálogo administrativo, sem conceder permissão a usuários ou papéis.

RED confirmou a falta inicial da página/rota central. GREEN: 14 testes focados em quatro arquivos e mais o teste direcionado de navegação passaram; build do painel passou. O container local do painel foi reconstruído, e BrowserOS Neo confirmou que /anuncios carrega a aplicação com redirect para login sem sessão. A sessão QA autenticada que testamos não tinha header_advertisement.read e recebeu Acesso não autorizado. Nenhum grant ou mutação foi realizado.

O aviso de bundle JavaScript maior que 500 kB continua no build. A inspeção visual autenticada permanece pendente até concessão administrativa da permissão dedicada. Sem publicação, merge/push ou acesso a Preview/Production.


## 16/12/2026 | Plano 027 — demonstração Docker e modal

O titular autorizou a concessão das quatro permissões dedicadas ao login root local. Foi criada uma exceção individual no banco Docker radio88_feed_preview, com auditoria, revisão de autorização e revogação das sessões antigas. O titular entrou novamente pelo BrowserOS Neo. Nenhuma outra conta ou papel recebeu permissões.

O módulo Controle de Anúncios passou a abrir Nova peça e Editar peça em modal com prévia desktop/mobile. A faixa usa os mesmos limites horizontais e largura máxima do header; a altura aprovada permanece 48 px. A publicação local de demonstração contém dois textos e duas peças de imagem, cada uma com arte desktop e mobile. As quatro artes foram geradas localmente e enviadas pelo painel. O BrowserOS Neo confirmou a alternância e o carregamento das duas imagens com largura natural 2400 px; a faixa e o header mediram 1618 px de largura no viewport testado.

Foi acrescentado um modo explícito de demonstração Docker, restrito ao banco local e sem credenciais R2, com snapshot e artes em volume local. O endpoint de artes só serve imagens referidas pelo snapshot publicado. Feed e Calendar ficam desativados nesse overlay. Nenhuma chamada de publicação ou upload foi feita ao R2. A preferência de anúncio fixo estava ativa no BrowserOS; foi desligada pela interface para demonstrar a rotação. O titular pode reativá-la no rodapé.

Testes focados da API e do Institucional passaram; o painel passou 8 testes focados e build com as dependências do lockfile em Docker. A instalação host do painel tinha react-router 6 enquanto o lockfile usa 7; os testes finais foram executados no build Docker. O servidor local do Institucional tinha uma importação duplicada que impedia iniciar; corrigida e validada com node --check.

O Docker Desktop encontrou erro de filesystem e o disco do Mac chegou a menos de 1 GiB livre. O daemon parou de responder após os builds; foi solicitada a reinicialização do Docker Desktop para recuperar os serviços, sem apagar volumes. A disponibilidade final depende do estado do daemon e do espaço livre. Capturas BrowserOS da faixa ficam disponíveis no chat. Sem merge, push ou alterações em produção.


## 16/12/2026 | Plano 026-A — integração local com 027

Integrei a base de segurança ao projeto Docker radio88-feed existente, preservando serviços, volumes e a faixa de anúncios do 027. A API 3012 atende a Conta 88; a instância 3013 foi mantida para reversão. O backup cifrado teve restauração verificada em banco isolado antes da migration aditiva 0046 no banco compartilhado.

Validação: 381 testes do Institucional, 430 da API e 122 integrações isoladas aprovados; builds e gates locais de dependências/SBOM passaram. O painel teve 42 falhas preexistentes também presentes na comparação com 027. BrowserOS confirmou a faixa e o formulário Conta 88. Permanecem os gates de CI/PR, painel, roteiro visual completo, infraestrutura pública, ensaio de reversão e aprovação de privacidade. Detalhes em docs/conta-88/security/qa.md e rollout.md.

Após reiniciar o Docker Desktop, API, painel, Institucional e PostgreSQL voltaram a executar; painel, Institucional e PostgreSQL ficaram healthy. O release local 3 contém quatro peças. A cor de fundo da arte Rádio foi ajustada para coincidir com as bordas do arquivo. A prévia autenticada dessa arte também carregou no modal. O disco do host continua com pouco espaço; novos builds podem falhar até haver espaço livre. A imagem temporária de verificação do painel foi removida.


## 16/12/2026 — Promoções: cards, carrossel e contemplados

Implementação autorizada após a proposta visual. O catálogo de Sorteios usa ProgramRail, o mesmo componente da Programação, com rótulos próprios e botões circulares de44px. Mobile mantém arraste nativo/scroll snap; desktop mantém grade. Os cards seguem imagem16:9 sem corte, borda/raio12px, status, título, resumo existente e ação Ver sorteio. Navegação da área e filtros foram separados visualmente. Paginação mantém6 registros em todos os viewports, evitando troca de URL e perda do registro ao redimensionar.

Detalhe público inclui Resultado do sorteio com nome e código do contemplado (número de inscrição). A API projeta somente esses dois campos e somente prêmios ativos com conferência externa/documental aprovada e sorteio atual; exclui perfil removido/inativo e resultados substituídos. Nenhum receipt, telefone, CPF, email ou ID privado foi adicionado à projeção. O contrato também foi atualizado no SSR. O banco Docker local tem zero contemplados confirmados; a UI de resultado foi conferida com fixture sintética nos testes, sem inventar ganhador no banco.

Validação:2 testes da projeção pública da API;16 testes focados do Institucional;20 testes do servidor público passaram. Builds API/Institucional passaram no Docker com as dependências do lockfile. O node_modules host está desatualizado (React Router e Clerk), então não foi usado como evidência final. BrowserOS Neo confirmou navegação por botões, gesto touch avançando do2º ao3º card, controles circulares44px e ausência de overflow em390px. A flag preexistente de mídia demonstrativa estava ausente no runtime local; foi reativada após validar o banco postgres/radio88_feed_preview, preservando as variáveis da Conta88, bind mount e volumes.

Somente API e Institucional locais foram reconstruídos. Sem migration, merge, push ou mudanças em produção. As alterações preexistentes dos dois worktrees foram preservadas. A seleção exata Luna Extra Alto não é controlável pelas ferramentas disponíveis; nenhuma troca de modelo foi alegada.

Conferência final: imagens locais carregadas;390px sem overflow e com controles circulares,1440px com três colunas e controles de carrossel ocultos. Institucional healthy e API Up. Detalhe local sem contemplado confirmado permanece sem resultado inventado.


## 16/12/2026 — Contemplado sintético para avaliação visual

A pedido explícito do titular, foi criada uma fixture somente no banco Docker radio88_feed_preview, no sorteio demo-local-kit-radio (Kit da Rádio88 — Demonstração local). Nome fictício: Mariana Exemplo — Teste local; número de inscrição88, apresentado como código000088. Criados perfil sintético, participação, inscrição, apuração de demonstração, prêmio e contemplação confirmada; registro de auditoria promotion.local_test_fixture_created identifica a natureza sintética. O sorteio demo foi encerrado e novas inscrições desativadas. Gatilhos de integridade permaneceram habilitados; os dados preexistentes de participação foram preservados. Nenhuma apuração real ou entrega foi realizada.

BrowserOS Neo abriu /sorteio-demo-local-kit-radio e confirmou Resultado do sorteio com o nome fictício e o código000088; captura disponível no chat. Nenhuma refatoração adicional nesta rodada. O titular pediu avaliar essa apresentação antes de prosseguir para a implementação seguinte. Produção não foi alterada.


## 16/12/2026 — Revisão visual do detalhe e resultado

Após crítica do titular ao bloco de resultado, aplicadas frontend-design e design-taste-frontend para estender a identidade existente. Direção: página de sorteio do ouvinte, com imagem/título/resultado na mesma composição e hierarquia por tipografia. Paleta existente branca, texto#141414, secundário#626870, azul de ação#005C99 e amarelo#FFC300; Montserrat para nome/títulos e Archivo para rótulos/texto. Sem nova fonte, biblioteca ou animação.

Removidos fundo azul, contorno, faixa lateral e distribuição distante entre nome e código. O resultado integra a coluna do título, com código imediatamente abaixo do nome; removida a frase redundante de confirmação. Sorteio encerrado com contemplado não exibe o painel repetido de inscrições. A chamada de participação e datas ficam fora da apresentação de resultado confirmado. As áreas de participação abertas usam superfície simples, sem caixa cinza. A imagem do detalhe preserva a arte inteira em16:9. Redação de quantidade usa singular/plural natural.

Build Docker aprovado;14 testes focados passaram; git diff --check sem erros. BrowserOS Neo conferiu390px sem overflow, resultado sem borda/fundo e ausência do painel repetido. Somente o Institucional local foi reconstruído; dados e API não foram alterados nesta revisão.

## 16/12/2026 — Card azul do resultado

A pedido do titular, o resultado voltou a usar card com fundo azul muito suave, borda azul da Rádio 88 e transição de 180 ms exclusivamente na cor da borda ao passar o ponteiro. O nome permanece em destaque e o código aparece logo abaixo. A preferência por movimento reduzido desativa a transição.

Em telas estreitas, os controles flutuantes ficam ocultos nessa página com resultado para não cobrir o conteúdo. Os links sociais permanecem no rodapé, que agora também oferece acesso ao WhatsApp.

Build local aprovado e contêiner do Institucional recriado. Os 14 testes focados passaram, com avisos preexistentes de React nos testes. BrowserOS Neo conferiu a apresentação desktop e a largura de 390px sem overflow. O hover foi definido em CSS para dispositivos com ponteiro preciso; a simulação de hover pelo protocolo não estava disponível no navegador. Nenhum serviço de produção foi alterado.

## 16/12/2026 — Aprovação do card de resultado

Titular aprovou o card azul. Confirmado que o contêiner local do Institucional já executa a versão aprovada junto ao catálogo, filtros, carrossel e detalhe de sorteios. Os arquivos da imagem correspondem aos arquivos do worktree. Contêineres locais em execução.

BrowserOS Neo validou o filtro Em breve, retorno a Todos e abertura do sorteio de demonstração com nome Mariana Exemplo e código 000088. Testes de carrossel, catálogo, detalhe, inscrições e contratos públicos passaram em Docker, 36 testes em 9 arquivos. O ambiente de testes emitiu avisos de React e limitações de mídia do jsdom. Nenhuma alteração em produção.


## 16/12/2026 — Temporização da faixa e integração local da Conta 88

Cada peça do Controle de Anúncios permite configurar a exibição de 2 a 30 segundos e a transição de 0 a 1.000 ms. Os valores padrão são 6 segundos e 300 ms. A prévia do editor permite testar a transição e respeita a preferência de movimento reduzido. O snapshot publicado inclui os valores ao publicar explicitamente. Snapshots antigos continuam válidos e usam os padrões. Nenhuma migração foi necessária.

A API local entregava quatro peças publicadas. O BrowserOS Neo confirmou alternância de imagem e texto na página inicial. A rotação pausa com a aba oculta, interação sobre a faixa, menus abertos, preferência estática ou movimento reduzido. A aba observada do usuário estava oculta durante parte da verificação, sem evidência suficiente para atribuir a ela a causa inicial.

O build local anterior do Institucional foi feito com a Conta 88 e as enquetes identificadas desativadas e a chave pública vazia. A API local já estava habilitada. O compose foi corrigido com a configuração de desenvolvimento existente e o Dockerfile local passou a validar esses parâmetros. O formulário Conta 88 e a opção Google reapareceram no BrowserOS Neo. A consulta sem sessão retornou 401. O login autenticado completo não foi executado.

O painel recebeu revalidação do HTML de entrada para evitar carregar a versão antiga após rebuild. No BrowserOS Neo, uma peça sintética foi salva somente como rascunho com 8 segundos e 450 ms e os valores persistiram na edição. O snapshot publicado permaneceu intacto.

Validação local com 26 testes da API, 15 do Institucional e 8 do painel aprovados. Builds dos três serviços aprovados e contêineres locais recriados. Sem publicação de anúncios adicionais, alteração de produção, merge ou push.


## 16/12/2026 — Plano022v2: reconhecimento ECOA e complemento MOSAICO

Criado documento companheiro em /Users/joaomvalente/Downloads/ECOSSISTEMA - PORTAL/docs/plan022/remapeamento-v2-2026-12-16.md, vinculado no topo do022 existente, sem nova numeração. MCP oficial Framer somente leitura confirmou /anuncie, /contaunificada, /a88fm, /anuncie/corrida e /anuncie/33anos. Mapeados CTAs, formulários, artes, estados e divergências mobile/copyGlobo/métricas sem fonte. BrowserOS:8086/anuncie atual,5181/login acessível,8128 conexão recusada; sem reinício.

Decisões do titular: Conta explicativa com acesso existente, B2B posterior; Festa e33Anos mesma oportunidade. Gestão completa em módulo apartado ECOA88FM dentro do ECOSSISTEMA88FM; API para exportar leads ao CRM MOSAICO, que gere o funil comercial. Direção/contrato da integração pendente. ANUNCIE será link direto ao domínioECOA após homologação, sem tela/modal institucional. Preferência atualizada: SOL6.1Médio para continuar planejamento; implementação futura LUNA6ExtraAlto quando autorizada, sem novas delegações.

Design/entregas propostos aguardam aprovação. Alterações desta sessão restritas à documentação; conteúdo anterior preservado. Sem código de produto, testes/build de produto, Framer, DB/R2, variáveis, contas/permissões, containers, DNS/TLS, envioCRM/e-mail, commit/push ou publicação.


## 16/12/2026 — Plano022: direção MOSAICO definida e contrato proposto

Titular confirmou que MOSAICO consultará a API de exportaçãoECOA; webhook próprio fica para evolução se necessário. Contrato documental em /Users/joaomvalente/Downloads/ECOSSISTEMA - PORTAL/docs/plan022/mosaico-api-exportacao-v1-proposta.md, vinculado ao remapeamento022v2. Proposta cobre identidade de máquina/escopo, eventos transacionais, cursor estável, paginação, bootstrap de origem comprovada, upsert/checkpoint no consumidor, correção/redact e operação no móduloECOA. Uma consulta bem-sucedida não comprova importação no CRM.

Somente planejamento/documentação e revisão inline; sem subagentes. Preferências SOL6.1Médio no planejamento e LUNA6ExtraAlto na implementação futura autorizada preservadas. Sem implementação da API, chave/credencial, DB/R2, containers, webhook/envioCRM, publicação, commit ou push. Conteúdo anterior deste progresso preservado por acréscimo.


## 17/12/2026 — Plano 028: prompt de Audiencia adaptado e encaminhamento

Lido o briefing anexado e criada copia adaptada em docs/plan028/prompt-audiencia-adaptado.md, preservando o original. Referencias atualizadas para P/docs e agents, G/docs e worktrees reais, I/plans-ecossistema/plan-028-audiencia-streaming.md e I/progress.md. Identificadas migrations concorrentes ate0046 e dois arquivos0042; a Fase0 deve inventariar sem renomear/aplicar nada. Registradas hipoteses de cloud/custos, qualidade/deduplicacao de fontes, horarios, metricas e privacidade a validar. Autorizacao restrita a leitura e planejamento, com parada obrigatoria apos Fase0; nenhuma implementacao, instalacao, migration, commit/push, container ou publicacao. Sessao propria do Codex solicitada dentro de ECOSSISTEMA - PORTAL.


## 17/12/2026 — Plano 028: SDD e direcao visual dos dashboards

Sessao Codex criada dentro de ECOSSISTEMA - PORTAL: Plano 028 - Audiencia do streaming (01a2842e-f880-76f1-823e-45b72380efe7), com briefing adaptado e gate de Fase0. Titular acrescentou SDD com Superpowers e uso de frontend-design, design-taste-frontend e Bklit. Adendo incorporado ao prompt documental e encaminhado a sessao; identificar pacote/projeto oficial Bklit, licenca e compatibilidade antes de propor dependencias, sem instalar nem habilitar telemetria. SDD nao elimina a parada para aprovacao do planejamento. Sem alteracoes de produto ou infraestrutura.


## 17/12/2026 — Plano 028: Fase 0 de Audiência preparada para aprovação

Briefing adaptado lido integralmente, incluindo adendo do titular. Sessão própria Plano028 manteve escopo de reconhecimento/brainstorm/planejamento. Criados plans-ecossistema/plan-028-audiencia-streaming.md e docs/plan028/{evidencias-fase0,revisao-fase0}.md, com contratos, arquivos/tarefas T0–T9, métricas operacionais, RBAC, retenção/consentimento propostos, custos datados e gates. Aceito documentalmente o método futuro SDD Superpowers, com frontend-design, design-taste-frontend e proposta Bklit UI MIT por registry shadcn; compatibilidade React18/Tailwind3 depende de POC aprovada. Não foi instalado pacote nem ativada telemetria. Preferência SOL6.1 EXTRA ALTO registrada sem alegar troca efetiva de modelo.

Git/worktrees/status confirmados em I/G; árvores extensamente alteradas foram preservadas. Migrations inventariadas em G/referência025/026/base: G tem41 arquivos até0046 e duas0042; runner usa filename completo. Nenhum número novo reservado antes de leitura futura do ledger autorizado. Docker somente leitura confirmou imagens026A/027 e labels de Compose temporário já ausente; origem exata de build/paridade com checkout não foi demonstrada. Painel5181 abriu login, Institucional8086 abriu home no BrowserOS Neo em abas próprias. Leitura pública Shoutcast respondeu stats e5entradas de played nesta máquina; não comprova acessoVercel, retenção/capacidade configurada nem completude do log. VoxTream sem sessão: relatórios privados não inspecionados, sem coleta deIP/PII. Abas próprias fechadas ao concluir.

Revisão de construção independente pelo subagente builder_check_028 conforme brainstorming encontrou três lacunas corrigidas:202fila versus consolidação posterior, prioridade temporal em segmentos disjuntos e heartbeat identificado condicionado a spike de estado/consentimento/custo. Releitura considerou os três pontos resolvidos para Fase0; não foi iniciada implementaçãoSDD. PropostaAagendada condicional/Creserva, Daemon não recomendado; Calendar separado, WhatsApp automático fora da fatia inicial; decisões do titular permanecem no final do plano.

Validação desta fase foi documental/inspeção somente leitura. Sem código de produto, instalação, testes/builds de produto, migration local/Neon, importação, mudançaCalendar, permissões/contas/R2, envio, funçãoPreview, reinício/rebuild de container, commit/push ou deploy. Fase0 encerrada aguardando aprovação, conforme pedido explícito; nenhuma aprovação futura presumida.


## 17/12/2026 — Plano 029: Area do Ouvinte e pedidos musicais

Iniciado brainstorming Superpowers e criado desenho para aprovacao em plans-ecossistema/plan-029-area-do-ouvinte-pedidos-musicais.md. BrowserOS Neo consultou formulario publico de pedido9776 e entrada do chat9776 sem enviar/entrar; aberto shellConta88 no Docker8086, leitura em carregamento nao comprova perfil autenticado. CodigoConta88/historico de inscricoes e handoff024 consultados. Titular confirmou encaminhamento humano de pedidos pelo Gestao, com mensagem pronta, e cota configuravel com defaultum pedido/hora porConta88. Janela movel60min, fila/status e area propria sao propostas de desenho, ainda sujeitas ao aceite. Chat fica apenas naPOC visual, sem sockets/servico/integração ao fornecedor.

Plano distingue recebido/copiado/atendido, protege contatos/CPF, preserva enquetes anonimas e sorteios e reaproveita Conta88 sem novo cadastro. Proposta dePOC isolada precede writing-plans tecnico e implementacao. Somente documentacao/reconhecimento; sem produto, testes/builds de produto, submissao, login, DB/R2, instalacao, containers, envioWhatsApp, commit/push ou producao.


## 17/12/2026 — Plano029: POC HTML da Area do Ouvinte e fila administrativa

Titular aprovou desenho e pediu POC antes da implementacao. Criadas paginas isoladas em docs/design/plan029-area-ouvinte, com CSS/JS compartilhados e iconesLucide do pacote existente; servidor scripts/preview-plan029.mjs em127.0.0.1:8129. Area com estados visitante/ativa/cota, formulario/historico sinteticos, enquetes/sorteios ilustrativos e chat desativado. Gestao com filtros/busca, lista/detalhe, selecao/previa de mensagem, copia simulada e modal de limite. Nenhuma sincronizacao real entre paginas ou API. Nao e porta de componentesReact/shadcn operacionais; header/sidebar/player sao contexto visual.

6/6 testesNode/JSDOM passaram. BrowserOSNeo conferiu paginas, pedido sintetico com limite e mensagem de nao envio, selecao/previa administrativa. Medidas do documento em320/390/768/1440px nas duas telas sem overflow horizontal; screenshot390 e desktop conferidos. Nao e aparelho real nem homologacao ampla de todos os controles. CSP impede connect/form, sem storage/cookies/clipboard/WhatsApp; fontesGoogle externas seguem CSS do design atual. Servidor inicial exigiu escalacao para bind da porta local; aberto com autorizacao. Sem dependencias instaladas, produto/contas/autenticacao real, testes/builds de produto, DB/R2, containers oficiais, merge/push ou deploy. README documenta usos/limites; aguardando aceite visual.


## 17/12/2026 — Plano 028: T0 com candidata isolada e gate pendente

Titular aprovou a Fase 0 e autorizou somente T0 da Fase 1 com SDD. Instalações, migrations, Preview e serviços pagos seguem sujeitos a OK separado. Calendar e produção preservados.

Criado e vinculado ao chat o worktree `plan028-audiencia/gestao`, branch `codex/plan028-audiencia-t0`, em `15b0815`. A auditoria comparou C/G/R com hashes. Foram identificadas 27 versões divergentes em três vias, 12 conflitos textuais na simulação e 28 imports ausentes na composição mínima do 027. Nenhum overlay foi aplicado. Os diagnósticos TypeScript sem emissão da API e do painel passaram com dependências existentes e ressalvas registradas. Uma tentativa inicial do painel com outra árvore falhou por ausência de react-router-dom. Nenhuma instalação ou build foi executado.

Shoutcast público respondeu por HTTPS no BrowserOS Neo. Foram observadas cinco entradas de played, sem garantia de retenção. Guias ZIEVO confirmam estatísticas do VoxTream, mas o ID específico, exportação, fuso e log privado seguem sem validação. Nenhuma função Preview, rotina ou conexão administrativa foi ativada. Custos do piloto são cenários datados, com conversão decimal de armazenamento corrigida.

Documentos em `docs/plan028/{baseline-execucao,viabilidade-fontes,orcamento-piloto,revisao-t0}.md` e inventários por hash em `docs/plan028/evidencias-t0/`. A revisão independente aprovou especificação e qualidade documental. O gate operacional permanece aberto para composição da baseline, conectividade, amostras saneadas, ledger autorizado, retenção, privacidade e orçamento. N não foi reservado. Sem T1, commit/push, migration, Calendar, produção, R2, contas ou serviços pagos.


## 17/12/2026 — Plano029: revisao lateral da Area do Ouvinte

Titular aprovou POC inicial e pediu menu esquerdo com Sorteios, Minhas inscricoes, Pedir musica, Enquetes, Chat88FM e Configuracoes da Conta; conteudo a direita. POC8129 atualizada: Sorteios inicial, cards/filtros sinteticos, inscricao ilustrativa, configuracoes com campos equivalentes ao cadastro atual e menu recolhivel mobile. Enquetes nao duplica votacao: estado semativa mostra mensagem literal solicitada; modoativa navega a destino demonstrativo isolado. Chat permanece visual/desativado.

Sidebar gerada por componentes shadcn existentes viaReactSSR, CSS Tailwind existente, sem adicionar pacotes ou alterar src; interacao local vanilla sem hidratacao/auth/dados reais. README explica geracao/limites. 7/7 testes passaram. BrowserOS confirmou desktop/menu390px/conta, ausencia de enquete e navegacao ativa demonstrativa. Servidor POC reaberto na mesma8129, somente ele; containers5181/8086 e prod intactos. Plano029 reconciliado; implementacao real/rotas/API permanecem pendentes de plano tecnico e aprovacao.


## 17/12/2026 — Plano029: Promocoes separada e inscricoes do proprio ouvinte

Titular solicitou catalogo somente na paginaPromocoes, com unico botaoMinhas inscricoes para Area do Ouvinte, e reafirmou privacidade por ouvinte logado. POC revista: /promocoes.html guarda catalogo/filtros; / abre Minhas inscricoes e menu semSorteios. Header aponta ao catalogo. CenarioVisitante oculta exemplos privados e pedeConta88; cadastro real/queries/autorizacao nao implementados nestaPOC. Plano documenta enforcement futuro naAPI, sem usar ocultacaoDOM como seguranca.

Teste novo observadoRED antes da separacao; 9/9 testes apos ajuste. BrowserOS percorreu catalogo->area e confirmou pedido de login no estadoVisitante sem inscricao visivel. Registros docs/plano atualizados; servidorPOC8129 reaberto, sem containers8086/5181, banco, contas, produto ou deploy.


## 17/12/2026 — Plano029: aceite final e consolidacao do desenho

Titular aprovou a revisao final daPOC e solicitou atualizar oPlano029. Documento principal consolidado: catalogo somente emPromocoes, unico botaoMinhas inscricoes paraArea do Ouvinte, lateral semSorteios, inscricoes exclusivas da identidade autenticada, solicitacao de login sem dados privados, enquete como atalho/ausencia literal, configuracoes equivalentes aMinha Conta e chat apenasvisual. Removidas pendencias visuais ja resolvidas; composicoes anteriores marcadas como historico substituido.

Estado agora desenho/POCaprovados; plano tecnico executavel e proximo passo, ainda nao criado nesta rodada. Permanecem especificacoes operacionais/seguranca e autorizacao de implementacao/release. SomentePlano029 e este registro documental alterados nesta rodada; sem alterarPOC, produto, containers, dados, permissoes, commit/push ou deploy.
# Plan 029: implementação autorizada

- O titular autorizou a implementação local da Área do Ouvinte, com teste em Docker isolado antes da integração ao container institucional `8086`.
- Plano técnico executável criado em `docs/superpowers/plans/2026-12-17-plan029-area-do-ouvinte.md`, após conferir os contratos existentes de Conta 88, promoções, enquetes e configuração do Docker local.
- Preservar alterações preexistentes nos worktrees Institucional e Gestão; sem limpeza, reset, stash, commit, Preview ou publicação de produção.
- Pendência de privacidade: prazo de retenção dos pedidos musicais enviado ao titular. Até a resposta, não criar purge automático nem liberar produção.
- Estado desta entrada: documentação atualizada; nenhuma API, migration, banco ou container alterado ainda.

## 17/12/2026 — Plano 029: retomada e retenção definida

- O titular definiu retenção de 90 dias contados do envio. Atualizei o plano técnico/especificação para excluir pedidos vencidos, preservar trilha administrativa sem FK/conteúdo e não excluir a Conta 88 nem dados de outras finalidades.
- Institucional: a política de privacidade agora descreve finalidade, encaminhamento manual por WhatsApp e retenção de 90 dias; atualizado o timestamp. O teste da política falha no node_modules atual por incompatibilidade preexistente `react-router` 6 instalado vs 7 do lockfile, então será repetido na imagem limpa com `npm ci`.
- API Gestão: criada migration aditiva `0048_music_request_retention.sql`, função idempotente de purga por corte parametrizado, cron diário autenticado com `CRON_SECRET` e feature gate. Não executado em nenhum banco ainda.
- TDD da retenção: teste primeiro falhou por módulo ausente; após implementação, 11/11 testes focados da retenção, schema e resolução de programa passaram. A fachada Institutional passou 21/21 testes de Área, retorno seguro e SEO; BFF passou 13/13.
- Compose `compose.plan029-isolated.yaml` criado com API/painel/site e Postgres em tmpfs, projeto/rede próprios, portas 3014/5183/8087/55473, sem volumes nomeados, R2, e-mail, Calendar, usuário real ou credenciais reais. Ainda não iniciado; próximo gate é validar `docker compose config`, builds e migration contra a instância descartável.
- `Dockerfile.feed-preview` e `Dockerfile.plan027-local` agora passam `VITE_MUSIC_REQUESTS_ENABLED` para o build do Vite.
- Container `8086`, API `3012`, painel `5181`, Postgres e Preview/Production permaneceram intactos até aqui. Ainda sem validação BrowserOS do stack novo e sem integração a `8086`.

## 17/12/2026 — Plano 029: homologação isolada e estado de enquete

- Compose isolado validado e iniciado em projeto próprio: Institucional `8087`, painel `5183`, API `3014`, Postgres `55473` em `tmpfs`; credenciais sintéticas, sem R2/Resend/Calendar, sem cadastro ou participação real. Migrações `0047` e `0048` foram aplicadas somente ao banco descartável. Os serviços compartilhados `8086/5181/3012/55471` não foram reconstruídos nem migrados.
- Builds limpos iniciais dos três serviços passaram; API `GET /health` respondeu 200 e fila administrativa sem autenticação respondeu 401. Cron de retenção recusou requisição sem token e aceitou apenas o segredo sintético no ambiente isolado.
- Retenção validada com linhas sintéticas: removeu um pedido com 91 dias, preservou um pedido com 89 dias, manteve a auditoria e a desassociou do pedido removido. Resposta operacional expõe somente prazo e contagem, sem identificadores.
- BrowserOS Neo no `8087`: estrutura e navegação da Área do Ouvinte renderizadas; Chat 88 FM é somente informativo, sem controles de envio; pedidos estão bloqueados no build isolado. A consulta de Enquetes ficou em carregamento infinito porque o `ProgrammingProvider` mantinha `loading` quando `VITE_ON_AIR_ENABLED=false`.
- Correção TDD em `ProgrammingProvider.tsx`: teste primeiro reproduziu `loading`, implementação muda o estado desativado para `unavailable`; testes do provider e ListenerHub passaram 12/12. BuildKit compilou cliente, SSR, prerender e validação SEO após a correção, mas falhou ao copiar a camada runtime por filesystem somente leitura.
- O filesystem raiz ficou com 116 MB livres e 100% de ocupação. A limpeza autorizada de cache foi tentada exclusivamente com `docker builder prune --all --force`, mas o daemon excedeu timeout; nenhuma limpeza foi concluída. Não reiniciar o Docker nem apagar manualmente arquivos, volumes, imagens ou containers. O BrowserOS ainda serve a imagem isolada anterior à correção.
- Bloqueio: sem espaço e daemon Docker responsivo não é possível reconstruir a imagem corrigida, terminar QA visual (incluindo sessão autenticada/responsividade) nem integrar a aplicação à porta `8086`. Não foi feito backup/migração do banco compartilhado, deploy, Preview/Production ou concessão de permissões. Próximo passo é recuperar espaço do Docker com segurança, repetir build e QA isolados e, antes da integração local, validar backup e compatibilidade das migrações aditivas.


## 17/12/2026 - Plano 029: integracao local e revisao final

- Corrigida porta administrativa:5183 pertence a outro projeto; Compose isolado passou para5184. Stack compartilhado8086/5181/3012/55471 confirmado expressamente pelo titular.
- Compose temporario anterior ausente; configuracao recuperada dos containers em manifests privados ignorados em local-dev/plan029-rollout. Backup PostgreSQL17 restaurado em container descartavel sem rede,41migrations; SHA256 f7765922923064d7f98f6385ac1a1923e5997ac74d050377015d62550ca75780. Primeira tentativaPg16 recusou formato sem restauracao;Pg17 correto passou.
- Migrations0047/0048 testadas duas vezes na copia e aplicadas transacionalmente somente local. Reconstruidos api/painel/institucional para plan029-local, preservando volumes,worker-email/API3013. VERCEL_ENV removido da API como comando local anterior fazia; validacoes de isolamento preservadas. Retencao diaria local autenticada com retry; segredo somente em manifesto privado.
- Titular autorizou tres permissoes music_request somente a joaomprog-root local; papel exclusivo criado,sem alterar papeis globais,com auditoria/revogacao de sessoes anteriores.
- Revisao independente identificou quatro defeitos corrigidos: castsSQL em auditoria,retencao acoplada a flag,formulario travado apos400,rascunho entre identidades. RED/GREEN de formulario e SQL registrados; reviewer confirmou fixes. Handler429 adicional corrigido apos BrowserOS:quota agora preserva nextAllowedAt;abuso permanece generico.
- Builds API/painel/site SSR/prerender/SEO passaram. Docker testes focados:44Institucional,12API,3painel. Cron local401sem segredo/200autenticado;rotas privadas401.
- BrowserOS no8086 com conta sintetica existente Teste Local Plano026:pedido88-4B5C30C7 criado,exibido no historico,segundo pedido recusado com proximo horario. Exatamente1registro rotulado nao veicular. No5181 autenticado:fila,previaWhatsApp sem envio,mudancaEm analise,salvamento do limite1/60min. Nenhum email/WhatsApp enviado.
- Limites:programacao publica local503 PROGRAMMING_PUBLIC_UNAVAILABLE,enquetes mostra indisponibilidade corretamente. Mobile390/aparelho real,concorrencia multidevice e suite completa de integracao ainda nao homologados. Nao declarar release de producao aprovado. Sem Preview/producao,commit/push,limpeza de volumes ou alteracaoCalendar.
- Handoff completo em docs/handoff/plan029-area-do-ouvinte-local.md. Pedido de sessao propria sera atendido com esse contexto,sem execucao automatica duplicada.
- Sessao propria criada no projeto ECOSSISTEMA - PORTAL: Plano029 - Area do Ouvinte (`01a2868b-fc91-7c72-bf3a-e92846cb644d`), com handoff e instrucao de apenas leitura/aguardar orientacao,sem duplicar execucao.
- Verificacao final: APIhealth200;fila sem sessao401;auditoria1handoff_prepared/1policy_changed/1status_changed. Copia restaurada tmpfs removida;backup privado preservado. Imagens finais APIsha256:f6e0a06b60e256b6d043600c03060183a1eba9627fd68acd4cf3e9de96be114b,painelsha256:f07fe9a91dbaec44afefd10103831004add861d9d20b8b60e78b4674adac7e30,sitesha256:72e3db37bdba5bfc85fae5d5336713e8233b783911af3fd6a32e8d1cbffd841f.


## Plano029 — homologacao retomada, bloqueio Docker (17/12/2026)
Autorizado apenas local. Corrigido adaptador de programacao para snapshot local validado (flags locais ja existentes), leitura e escrita atomica, sem R2. Cinco testes passaram. API respondeu200/ETag programming-53 e Enquetes mostrou ausencia de enquete ativa; fonte foi ultima revisao publicada local53,11programas, valida ate19/12. Backup do manifesto em local-dev/plan029-rollout/compose.before-homologacao.private.json.
BrowserOS390: secoes sem overflow; historico88-4B5C30C7 visivel. Ajustados no fonte botaoAtualizar44px e menu recolhivel aria-expanded/controls; esses ajustes NAO chegaram ao runtime: build compilou cliente/SSR/prerender/SEO mas falhou no runtime por disco cheio/read-only.
Integracao em Postgres17 descartavel plan029-qa-pg, porta interna55479. Novo teste de concorrencia do servico PASSOU: dois principals,1pedido/1quota,retries concorrentes mesmo recibo,conflito de payload,historico. RunnerAccount88 inclui music; fixtureTRUNCATE legada inclui novas tabelas. Observados96testes/12arquivos verdes antes do bloqueio; resultado agregado ainda indisponivel. Sem teste em aparelhos fisicos.
BLOQUEIO: host100% ocupado, Docker sem responder;3012/8086 retornam000(connection refused). Aprovacao solicitada para recuperar/reiniciarDocker e limpar somente cache debuild/temporarios plan029-qa-*. Nenhum volume persistente removido. Logs dentro de plan029-qa-runner:/tmp/integration4.log e /tmp/result4; preservar antes de remover. Publicacao local habilitada no manifesto final ainda exige recriar API apos recuperacao. Proximo: recuperarDocker, coletar suite, build final e up--no-deps api/institutional,conferirhealth/cron/programacao/mobile/foco. Sem Preview/producao/commit/push.


## Plano029 — checkpoint final de homologacao local (17/12/2026)

Este checkpoint substitui o bloqueioDocker da entrada anterior: recuperacao/reinicio e limpeza de cache autorizados pelo titular, concluidos sem remover volumes persistentes. Docker e servicos locais recuperados; temporarios plan029-qa-runner/plan029-qa-pg removidos depois de salvar evidencias.

- SuiteAccount88/pedidos/adjacentes: **115testes/16arquivos PASS**, bancosPostgres17 descartaveis separados. Log completo docs/qa/plan029-integration-local.log. Cinco testes de snapshotlocal e sete deListenerHub passaram; TypeScriptAPI e buildsite/SSR/prerender/SEO passaram.
-390px final emBrowserOS: menu recolhivel abre/fecha e recolhe ao selecionar; Enter funciona; todas as secoes sem overflow(scrollWidth390). Inputs44px/font16px, textarea16px eAtualizar44px. Correcoes integradas no8086final.
- Concorrencia: testePG com duas provas independentes valida1pedido/1quota e retriesidempotentes; duas abas reais desktop/mobile da conta sintetica receberam mesmo proximo horario22:22, banco local permaneceu com1pedido. Isto nao equivale a dois aparelhos fisicos/duas sessoesClerk reais.
-503corrigido pelo snapshotlocal protegido, semR2. APIprogramacao200,health200,fila sem sessao401,cron sem segredo401. Enquetes mostra ausencia literal. Revisao53 ja publicada foi copiada para arquivo local (valida ate19/12); fluxo administrativo local deve republicar antes do vencimento. Nenhuma enquete/grade ficticia criada.
- Manifesto privado final habilita publicacao local, namespace development/radio-88 e arquivo /var/lib/radio88/local-snapshots/programming.json; APIrecriada com essa configuracao. Original salvo em compose.before-homologacao.private.json. Sem Preview/producao,commit/push ou grants.
- Ainda sem evidencia: aparelho fisico, duas sessoesClerk/aparelhos distintos, enquete ativa real. Homologacao local avancou; nao declarar100% nem release aprovado. Relatorio: docs/qa/plan029-homologacao-local.md.


## 18/12/2026 — Plano029: layout administrativo de pedidos musicais
Reorganizada telaGestao5181: musica/artista em destaque,fila e ficha,previa na ficha,limite recolhivel,total consulta explicito. Mantidos shadcn/tokens e funcionalidades.3testes pagina/build passaram;BrowserOS390/1440 semoverflow. Somente painellocal reconstruido. Nenhuma mutacao de politica/status/envio realizada na revisao visual. Documento Gestao:docs/plan029-layout-pedidos-musicais.md. Sem Preview/producao/commit/push.


## 18/12/2026 — Plano029: fila compacta e limite em modal
Titular solicitou reduzircards e moverlimite para modal no topo. Linhas78px,lista comaltura limitada/rolagem,paginacao20,detalhes separados. ModalRadix comcancelar/Escape/focorestaurado.4testes/build passaram;BrowserOS1440/390 semoverflow. Somente painel5181 atualizado;nenhuma mutacaodepolitica/status/envio. Sem Preview/producao/commit/push.

## 18/12/2026 - Plano030: capas como player nativo VOX

Pedido inicial de planejamento investigado com brainstormingSuperpowers,codigo/docs014 e agentes locais. BrowserOSinspecionou player9776 e confirmou consulta completa iTunesmedia=music/limit1/semcountry+entity e primeiroresultado direto,sem copiariframe/codigo.6consultasdiagnosticas200 espaçadas:as duas faixas ja vinham nas buscas atuais,porem matcher rejeitava ano1995e creditoLucasCaettano versusCAETTANO. Evidencia docs/integrations/artwork-reliability-diagnostic-2026-12-18.json.

Titular redirecionou para IMPLEMENTAR essa politica e descartarvetorial. Alteradossomente server/music-artwork.mjs e seus testes:provider-first padrao,segurancaHTTPSApple mantida,uma reserva simplificada apenas na listavazia,limite2consultas,todas debitadasno10/min,semcascataaperros/429;strict como rollback. Cachememoriamatched1h/miss10min/erro1min/VOX15s/singleflight/max256preservado;cachecompartilhado ainda proposta,nao criado.

TDDRED/GREEN,26Nodepassaram. TestesUIiniciais no runtimeproduction falharam porReactact/jsxDEV;NODE_ENV=test passou23/23(hook,TrackArtwork,Ouvir). CandidataDockerisolada comVOXreproduzida/iTunesreal resolveuMotivoDaMinhaCancao=>Festa eGracasADeus=>JESUS;1consulta cada,segunda chamada veio docache.4HEADimagens600/100responderam200image/jpeg;sem download.

RolloutLOCALsomenteinstitutional8086,porimagemderivada da baselineviva para preservarFrontend/Conta88/header/novasrevisoes029. Tagartwork-plan030-20261218,rollbackbefore-artwork-plan030-20261218. Manifestsprivadossite-onlyemlocal-dev/plan030-rollout preservam ambiente/volumes/rede/comando. Gestao5181/API3012/banco/workersnaoalterados. APIhealth200;endpointartwork200not_found/trackKeynull porqueVOXao vivo retornouRadioFm88,7-VoltaRedonda/rj. BrowserOSviulogo carregada/controles;nao afirmar capasdasduasfaixas renderizadasao vivonaqueleinstante.

Plano030em plans-ecossistema/plan-030-capas-player-provider-first.md. Limiteassumido:firstresultnaogaranteidentidade/cobertura100%;semresultado/imagemseguraoufalha,logo/audioindependente. TermosApple/usoempublico continuamgatenao resolvido. Semvetorial,R2,cachepersistentenovo,migration,grants,envios,commit/push,Preview/Production.

## 18/12/2026 - Plano030: PR isolado de capas

A pedido do titular, criada branch codex/fix-capas-player-vox em worktree limpo
/Users/joaomvalente/.codex/worktrees/plan030-artwork-pr/institucional a partir de
origin/main aea0ad3. Somente server/music-artwork.mjs e server/music-artwork.test.mjs
foram aplicados e commitados (fa080a5); 26 testes Node passaram novamente.
Branch enviada ao GitHub (repositorio canonico radio-88fm-institucional;origin
antigo redireciona). PR #5 em RASCUNHO,1commit/2arquivos,+89/-23:
https://github.com/progjaoo/radio-88fm-institucional/pull/5
Sem merge/main/producao. Mudancas deConta88/AreaOuvinte/Gestao/banners/planos/docs
continuam fora do PR. Este registro so existe no worktree de desenvolvimento;
nao inclui o progress.md cumulativo no PR para preservar escopo estrito.
- Conferencia GitHub:PR5Draft,sem conflitos,Fileschanged2. CheckVercelfalhou no deploymentdpl_GkffrgWbGSsLiZTHh7oXNYgmrz5g;PreviewComments passou. DiagnosticoVercel redirecionou a autenticacaoGoogle,causa de falha ainda nao confirmada. Nao ampliar escopo nem alegarPreviewvalidada;nenhum merge/promocao realizado.

## 18/12/2026 - PR030: causa da falha da Preview confirmada

Nova conferencia BrowserOS autenticadoVercel:deployment GkffrgWbGSsLiZTHh7oXNYgmrz5g
falha em feed:sync,antes da compilacao do site,com erro
Feed namespace does not match the Vercel environment (feed-build-environment.ts:5).
Configuracoes FEED_NAMESPACE e FEED_RELEASE_BASE_URL existem emProduction e em
Preview restrita a preview/plan-051-feed-editorial; nao ha entradaProject aplicavel
normalmente a codex/fix-capas-player-vox. Correção recomendada:configurar essas
variaveis somente para a nova branch,com namespacepreview/radio-88 e fontePreview
correspondente,sem remover validacao de isolamento nem alterarProduction.
Nenhuma variavel foi editada/revelada,nem redeploy,merge ou alteracao de codigo.
PR5continuaDraftcom2arquivos;confirmacao do titular pendente para ajustePreview.

## 18/12/2026 - PR030: Preview de capas configurada e validada

Com autorizacao do titular, adicionadas FEED_NAMESPACE=preview/radio-88 e
FEED_RELEASE_BASE_URL da fonte publica R2 de Preview somente para a branch
codex/fix-capas-player-vox. Production desmarcada no formulario e entradas
existentes preservadas. Manifesto candidate de Preview validado antes do ajuste.

Redeploy exclusivo Preview dpl_6uXYA9V3Qw3FskUxAzLrDii2ZrQ9 concluiu Ready
em 27s, commit fa080a5. GitHub PR5 permanece Draft, 1commit/2arquivos,+89/-23,
sem conflitos e com os dois checks aprovados. Worktree do PR limpo; 26 testes
Node passaram novamente. Nenhum merge, promocao ou mudanca em Production.

BrowserOS: /ouvir carregou e API artwork respondeu HTTP200. Primeiras leituras
retornaram not_found/trackKeynull apesar de musica no navegador; rechecagem
posterior nos dominios unico e estavel retornou matched para Igreja Pequena,
Cassiane, album O Melhor da Musica Gospel Vol.2. Confirmada imagem Apple600px
carregada no player da Preview. Oscilacao inicial registrada, sem alegar
cobertura100% nem alterar comportamento de retry/client fora do escopo.

Preview: https://radio-88fm-institucional-git-codex-fi-0070f2-radio-88s-projects.vercel.app/ouvir
PR: https://github.com/progjaoo/radio-88fm-institucional/pull/5
Registro apenas neste worktree de desenvolvimento; progress.md nao incluido no PR.

## 18/12/2026 - PR030: capas publicadas em Production

Titular aprovou expressamente merge do PR5 e publicacao somente das capas.
26 testes Node passaram novamente no worktree limpo. BrowserOS confirmou
2 checks aprovados, 1commit/2arquivos e ausencia de conflitos; PR retirado de
rascunho e mesclado pela interface GitHub, sem deletar a branch.

Merge: d16bb5dbfab32daadd3a8f918d47370374b4ae5b, pais aea0ad3 e fa080a5.
git fetch e diff do merge contra primeiro pai confirmaram SOMENTE
server/music-artwork.mjs e server/music-artwork.test.mjs (+89/-23).
Nenhum codigo local de Area do Ouvinte, Conta88, anuncios, campanhas, sorteios,
Gestao ou planos foi enviado. Sem migrations, mudancas de variaveisProduction,
publicacao de grade ou alteracoes no Docker local.

Deploy automatico main: dpl_DRfYF1bPYWvt7PPSDNcJ551W569c, Ready em29s,
Production/Current, dominio www.radio88fm.com, commit d16bb5d.
https://vercel.com/radio-88s-projects/radio-88fm-institucional/DRfYF1bPYWvt7PPSDNcJ551W569c
https://github.com/progjaoo/radio-88fm-institucional/pull/5 (merged/closed)

Homologacao BrowserOS no dominio oficial /ouvir em18/12,14:44 BRT:
API artwork HTTP200, matched para Adorador Por Excelencia - Nani Azevedo,
album Excelencia; imagem Apple600px carregada (naturalWidth>0), confirmada
tambem por screenshot. Mini player manteve a logo colorida da radio e controles.
Primeira resposta pos-deploy foi not_found/trackKeynull; leitura posterior
e retries normais do cliente recuperaram a capa, sem novo deploy ou ajustes.
Nao foram testados reproducao de audio/MediaSession em aparelho fisico nesta
publicacao; nao afirmar cobertura100% ou equivalencia de todas as faixas.

Registro salvo apenas no worktree de desenvolvimento para nao publicar o
progress.md cumulativo nem disparar outro deploy com alteracoes fora do escopo.

## Plano 031 - Preview equipe (2026-12-21)

API integrada em https://radio88-equipe-api.vercel.app, health ok no BrowserOS; painel Ready em https://radio88-equipe-painel.vercel.app, protegido pela Vercel e ainda sem homologacao autenticada. Neon exclusivo br-young-sound-bdeytcgo/radio88_team_preview, 43 migrations; seed 11 programas/37 horarios idempotente. Dev/Designer provisionados inativos, sem senhas copiadas, convites pendentes. Workers finitos testados manualmente (email processed=0; retencao deletedCount=0, 90 dias), sem scheduler ativo. API: 20 testes direcionados aprovados. Painel: build passou; 409 testes passaram e 42 falharam. Institucional build local completo passou com avisos SSR; deploy aguarda conta Vercel proprietaria e Feed Preview. Nenhum merge em main ou publicacao produtiva. Registro detalhado em ECOSSISTEMA - PORTAL/progress.md e docs/preview/team-preview-runbook.md.

Gate adicional: R2 Preview respondeu 401 em HEAD somente leitura de programacao/config/Feed. Programacao publica da API Preview permanece 503, apesar do health 200. Nenhuma escrita R2 realizada. Corrigir chave restrita Preview antes da entrega ao Designer; nao usar producao como fallback.
