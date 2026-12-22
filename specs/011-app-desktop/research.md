# Research: T11 · App desktop para Windows e Linux

O Telão é um site (T01–T10) servido em `https://share.sergiocesarjr.com.br`. A T11 cria um app
desktop opcional que abre esse site numa janela própria e acrescenta só o que o navegador não dá:
seletor próprio com miniaturas, som do computador no Windows, atalho global do microfone e ícone na
bandeja. Esta pesquisa fixa cada escolha técnica; os números `§` são citados no plano e nas tarefas.

## 1. Tecnologia do app

- **Decision**: **Electron** (versão estável mais recente no momento da implementação, fixada exata
  no `package.json`), com **electron-builder** para gerar os instaladores. São as duas únicas
  dependências novas, ambas de desenvolvimento do pacote `desktop/`.
- **Rationale**: o Electron traz o mesmo Chromium do Chrome, onde o site já é testado (T05/T06/T10:
  `getDisplayMedia`, WebRTC e `livekit-client`). Ele expõe exatamente as quatro peças pedidas: a
  interceptação do pedido de captura (`session.setDisplayMediaRequestHandler`) com a lista de
  telas e janelas com miniaturas (`desktopCapturer.getSources`) e captura do som do sistema no
  Windows (`audio: "loopback"`); `Tray`; `globalShortcut`; `Notification`. O electron-builder gera
  `.exe` (NSIS), `.AppImage` e `.deb` a partir de uma configuração só. Para o `.deb`, o
  `package.json` do app precisa de `description`, `author` (`name` e `email`) e `homepage`; o
  executável se chama `telao`.
- **Alternatives considered**:
  - *Tauri*: app bem menor, mas no Linux usa o WebKitGTK, com suporte fraco a `getDisplayMedia` e
    WebRTC; o compartilhamento (motivo do app) ficaria pior que no navegador. Descartado antes da
    spec.
  - *PWA instalável*: não dá seletor próprio, som do sistema, bandeja nem atalho global.
  - *Electron Forge* em vez de electron-builder: mais peças (makers separados por formato,
    plugins) para o mesmo resultado; o `.AppImage` nem é maker oficial.

## 2. Onde o código fica

- **Decision**: pasta **`desktop/`** na raiz, com o próprio `package.json` (`"type": "module"`,
  `"private": true`) e `package-lock.json`. O servidor (`src/`), o site (`public/`) e a imagem
  Docker não ganham dependência nenhuma. `desktop` entra no `.dockerignore`, e o workflow da imagem
  (`build.yml`) ignora mudanças só em `desktop/**`.
- **Rationale**: o Electron pesa centenas de MB; mantê-lo fora do `package.json` da raiz evita que
  `npm install` do servidor, a imagem Docker e o CI da imagem fiquem lentos.
- **Lógica testável**: as regras do app ficam em `desktop/src/logica/*.js`, módulos ES puros, sem
  importar `electron`. Os testes ficam em `tests/unit/desktop/` e rodam no `npm test` da raiz
  (`node --test "tests/**/*.test.js"`), sem instalar o Electron.

## 3. Endereço do site

- **Decision**: o app abre `https://share.sergiocesarjr.com.br`, definido numa constante em
  `desktop/src/config.js`. A variável de ambiente `TELAO_ENDERECO` troca o endereço só para
  desenvolvimento (ex.: `http://localhost:3000`).
- **Rationale**: FR-001 (o app não tem cópia do site); um endereço só, sem tela de configuração.
- O app tem armazenamento próprio (o do Chromium dentro da pasta de dados do app), separado do
  navegador da pessoa: o `localStorage` do site no app não tem as chaves do navegador. Por isso a
  mesma pessoa no app e no navegador conta como duas pessoas na sala (edge case da spec, D2).
- O app não guarda cache próprio das páginas: o cache HTTP do Chromium segue os cabeçalhos do
  servidor, como no navegador, então a versão nova do site aparece ao recarregar ou reabrir
  (SC-003). Nada é recarregado sozinho no meio de uma sala (edge case da spec).

## 4. Seletor próprio e som do computador (US2)

- **Decision**: no processo principal, `session.defaultSession.setDisplayMediaRequestHandler`
  intercepta cada `getDisplayMedia` do site (o site não muda: `midia.js` continua chamando
  `getDisplayMedia` com as mesmas opções). O tratador:
  1. busca as fontes com `desktopCapturer.getSources({ types: ["screen", "window"],
     thumbnailSize: 320×180, fetchWindowIcons: true })`;
  2. tira a própria janela do Telão da lista (equivalente ao `selfBrowserSurface: "exclude"` do
     site) e agrupa em "Telas" e "Janelas" (função pura `agruparFontes`, §10);
  3. abre o seletor: uma janela modal local (`desktop/src/seletor/seletor.html`), com preload
     próprio, que recebe os grupos e devolve `{ id, comSom }` ou `null` (Cancelar / fechar);
  4. responde ao pedido: `callback({ video: fonte, audio: <valor registrado no T012> })` no Windows,
     se `somPermitido` e com "Compartilhar o som do computador" marcado; `callback({ video: fonte })` sem som; `callback(null)` ao cancelar
     (o site recebe `AbortError`, tratado como cancelamento pela T05, sem mensagem; ver o fim do §4).
- **Sem tratador não há compartilhamento**: no Electron, sem `setDisplayMediaRequestHandler`, todo
  `getDisplayMedia` é recusado (não existe o seletor genérico do Chrome); como o site trata
  `NotAllowedError` como cancelamento, o botão "Compartilhar tela" simplesmente não faria nada.
  Por isso compartilhar a própria tela pelo app só existe a partir da US2; a US1 cobre assistir.
- **Eco (FR-007)**: o `loopback` do Windows captura tudo o que toca no computador, inclusive as
  vozes dos amigos que o próprio Telão reproduz. O site pede `restrictOwnAudio: true` (T05 research
  §5), mas é provável que o Electron **ignore** essa restrição quando o tratador responde com
  `audio: "loopback"` (a restrição vale para a captura escolhida pelo seletor do Chrome), e não é
  certo que a versão fixada aceite `"loopbackWithoutChrome"` como valor de `audio`. **Decision**:
  verificar logo depois do esqueleto do app (Fase 2), no **Windows 10 e no Windows 11**, primeiro
  na documentação de `setDisplayMediaRequestHandler` da versão fixada e depois na prática (amigo
  falando + vídeo tocando): (a) `loopback` com `restrictOwnAudio`; (b) `loopbackWithoutChrome`, se
  a documentação o aceitar. O resultado vira a regra pura `podeCompartilharSom` (§10), registrada
  aqui ao fim da verificação: o som só é oferecido onde uma das opções exclui o som do próprio app.
  Onde nenhuma funcionar (decisão D1 do Sergio), a opção "Compartilhar o som do computador" não
  aparece, o seletor mostra o aviso `avisoWindowsSemSom` e só a imagem vai; a US2 segue normalmente.
  `loopbackWithMute` foi descartado: silencia o computador de quem compartilha.
- **Resultado da verificação na documentação (T012, 2026-12-21)**: na versão fixada, **Electron
  45.8.2**, a documentação de `ses.setDisplayMediaRequestHandler`
  ([docs/api/session.md](https://github.com/electron/electron/blob/v45.8.2/docs/api/session.md))
  e o tipo `Streams` de `electron.d.ts` aceitam em `audio` só `"loopback"`, `"loopbackWithMute"`
  ou um `WebFrameMain`; **`"loopbackWithoutChrome"` não existe**, e nada indica que o
  `restrictOwnAudio` do site seja respeitado quando o tratador escolhe `loopback`. Cancelar a
  escolha deve responder `callback(null)` (o site recebe `AbortError`, que a T05 já trata como
  cancelamento); `callback({})` não está documentado. **Decisão aplicada**: o app implementa as
  duas saídas da D1, com a escolha num ponto único, `SOM_DO_COMPUTADOR_WINDOWS` em
  `desktop/src/config.js`: **por padrão `permitido: false`** (sem a opção de som, com
  `avisoWindowsSemSom`), até o teste prático no Windows 10 e no 11 (roteiro manual) mostrar que,
  com `loopback`, o amigo não ouve a própria voz. Para esse teste, abrir o app com a variável
  `TELAO_SOM_WINDOWS=loopback` liga o som sem gerar outro instalador. Se funcionar, basta mudar o
  padrão para `permitido: true` (e `buildMinimo`, se só valer a partir de um build do Windows).
  **Substituído pelo §15** (som "como o Discord", 2026-12-21).
- **Minimizadas**: janela sem miniatura (miniatura vazia) mostra o ícone da janela
  (`appIcon`), ou só o nome (edge case).
- **Alternatives considered**: `useSystemPicker` (só macOS); deixar o seletor do Chromium (é o que
  o navegador já faz, sem miniaturas por janela nem opção de som).

## 5. Linux: sem som e Wayland

- **Linux sem som (FR-008)**: o Chromium não captura o som do sistema no Linux pelo `loopback`.
  O seletor mostra o aviso fixo e responde sempre sem `audio`.
- **Wayland (FR-009)**: no Wayland, um app não pode listar as janelas dos outros; a captura passa
  pelo portal do sistema (PipeWire). **Decision**: o app roda nativo no Wayland
  (`--ozone-platform-hint=auto`) com a captura por PipeWire (`WebRTCPipeWireCapturer`, padrão no
  Chromium atual); quando a sessão é Wayland (`XDG_SESSION_TYPE=wayland`), o tratador **não** abre
  o seletor do Telão: na primeira vez mostra o aviso único "No seu sistema, a escolha da tela é
  feita pela janela do próprio Linux, e o som do computador não vai junto com a tela." (caixa de
  mensagem com "Entendi"; o aviso de som do seletor do Telão não aparece no Wayland, então os dois
  vão juntos) e então chama `getSources({ types: ["screen", "window"] })`, que abre o seletor do
  sistema e devolve a fonte escolhida. Cancelar no seletor do sistema faz o `getSources` falhar
  (documentação do Electron 45: no PipeWire ele devolve uma fonte só e rejeita quando a pessoa
  cancela); lista vazia ou falha → `callback(null)` (edge case "permissão negada").
- **Correção (T15, 2026-12-21)**: esta seção dizia para pedir só `"screen"`, supondo que o portal
  ofereceria telas e janelas. É o contrário: no Electron 45.8.2 o capturador que serve as duas só é
  usado com os dois tipos juntos, abre o portal uma vez, e a fonte volta com id de janela. O portal
  depende também de `WAYLAND_DISPLAY`, e a escolha feita nele é reconhecida pelo id terminado em `:s`.
  Provas em [T15 research §3](../015-correcoes-da-auditoria/research.md).
- **X11**: seletor do Telão normal, com o aviso de som do Linux.

## 6. Ícone na bandeja (US4)

- **Decision**: `Tray` com três imagens PNG (`fora`, `microfone-ligado`, `microfone-desligado`),
  dica (tooltip) e menu montados por uma função pura (`estadoDaBandeja`, §10). Clique no ícone
  mostra a janela (Windows; no Linux com AppIndicator o clique abre o menu, que tem "Abrir o
  Telão").
- **Sem bandeja**: o Electron não informa se a área de notificação existe. **Decision**: função pura
  `temBandeja({ plataforma, ambiente })`: Windows → sim; Linux → não quando `XDG_CURRENT_DESKTOP`
  é GNOME puro (sem a extensão de AppIndicator, ex.: Fedora Workstation), sim nos demais (Ubuntu
  traz `ubuntu:GNOME` com a extensão; KDE, Cinnamon, XFCE têm bandeja). Sem bandeja, o app não cria
  o ícone e fechar a janela fecha o app (FR-014).
- **Fechar a janela (FR-014)**: o evento `close` da janela consulta a função pura
  `acaoAoFecharJanela({ naSala, temBandeja, saindo })` → `"esconder"` ou `"fechar"`. O aviso de
  primeira vez é um balão do sistema (`Notification`).

## 7. Atalho global do microfone (US3)

- **Decision**: `globalShortcut.register("CommandOrControl+Shift+M")` ao abrir o app (fixo,
  clarify Q3). `register` devolve `false` quando o atalho não pode ser ativado (em geral, outro
  programa já o usa) → aviso FR-011 uma vez a cada abertura (caixa de mensagem, chave
  `atalhoIndisponivel`; o texto não afirma a causa). Ao apertar: se a ponte informou que a pessoa está numa sala, o app pede à
  página para alternar o microfone (§8); fora de sala, nada.
- **Conflito conhecido**: `Ctrl+Shift+M` é também o atalho de mudo do **Discord** e do **Microsoft
  Teams**, mas nesses programas ele só vale com o programa em foco, então não registram atalho
  global e não bloqueiam o nosso. Com o Discord configurado com atalho global igual, o registro
  falha e vale o FR-011. Registrado só aqui; a spec já cobre o conflito.
- **Wayland**: atalhos globais não funcionam pelo X11 no Wayland; o Chromium usa o portal
  `GlobalShortcuts`. **Verificado na documentação da versão fixada** (Electron 45.8.2,
  [docs/api/global-shortcut.md](https://github.com/electron/electron/blob/v45.8.2/docs/api/global-shortcut.md),
  "Usage on Linux"): os recursos `GlobalShortcutsPortal` e `GlobalShortcutsPortalPreferredTrigger`
  **já vêm ligados por padrão**, então o app **não** passa `enable-features` (desvio do T011,
  que previa ligar o recurso). A mesma página exige uma identidade de portal válida: `desktopName`
  no `package.json` igual ao `.desktop` instalado (o app usa `"telao.desktop"`, o nome que o
  electron-builder dá ao arquivo a partir de `executableName`); o GNOME mostra um pedido de
  confirmação na primeira vez, e com um id inválido o GNOME 50 recusa o atalho sem avisar. Se o
  GNOME recusar `telao.desktop` por não ser um id em DNS reverso, o ponto de ajuste é
  `desktopName` (e o nome do `.desktop`) em `desktop/package.json`. **Pendente de verificação
  manual.** Mesmo com o portal, `register` pode devolver `true` sem que o atalho
  funcione em segundo plano (o sistema pode pedir confirmação ou não ter o portal). Por isso, no
  Wayland, o app mostra uma vez (guardado em `avisoAtalhoWaylandMostrado`), independentemente do
  retorno de `register`, o aviso `avisoAtalhoWayland` (FR-011a); se `register` falhar, vale também
  o FR-011. Verificado no quickstart.
- **Avisos (FR-012)**: `Notification` do sistema com "Microfone ligado"/"Microfone desligado". No
  Windows, o app define o `AppUserModelId` para as notificações aparecerem.

## 8. Ponte entre o site e o app

- **Decision**: um preload (`desktop/src/preload.cjs`, CommonJS porque o preload roda isolado)
  expõe, com `contextBridge`, o objeto **`window.telaoDesktop`**, só dentro do app. No site, um
  módulo pequeno novo, `public/js/ponte-desktop.js`, é chamado por `app.js`:
  - informa ao app quando a pessoa entra/sai de uma sala e quando o microfone muda;
  - registra uma função que o app chama no atalho/menu para alternar o microfone; ela faz o mesmo
    que um clique no botão do microfone (mesmas regras e mensagens, FR-010).
  `saiuDaSala()` é chamado dentro de `encerrarMidia()` de `app.js`, a saída comum a fechar a
  conexão, erro da sala, `encerrarConexao` e `pagehide`.
  No navegador, `window.telaoDesktop` não existe e o módulo não faz nada (FR-003). Contrato em
  [contracts/ponte-desktop.md](contracts/ponte-desktop.md).
- **Rationale**: o estado já vive no site; o app só espelha. Uma ponte com 2 funções de ida e 1 de
  volta é o mínimo para bandeja + atalho.
- **Alternatives considered**: o app ler o DOM da página (`executeJavaScript`) para achar o botão
  do microfone: frágil a qualquer mudança visual (T09); o app conversar com o servidor: exigiria
  mudar o protocolo da sala.

## 9. "Entrar pelo link…" e links externos

- **"Entrar pelo link…" (FR-004)**: item no menu da janela (menu "Telão") e no menu da bandeja; abre
  uma janela local pequena (`desktop/src/entrar-link/`) com um campo e "Entrar"/"Cancelar". A
  função pura `caminhoDaSala(texto, enderecoSite)` aceita só links do próprio site no formato
  `/sala/<id>` (id de 22 caracteres base64url, como `src/ids.js`), devolve o caminho, e o app
  carrega `enderecoSite + caminho` na janela principal; caso contrário mostra o erro do FR-004 na
  própria janela. Já numa sala, carregar outra página sai da sala atual (o WebSocket fecha, T02).
- **Links externos (FR-017)**: `setWindowOpenHandler` e `will-navigate` consultam a função pura
  `ehDoSite(url, enderecoSite)`; fora do site → `shell.openExternal` e a navegação é cancelada.
- **Uma instância (FR-016)**: `app.requestSingleInstanceLock()`; a segunda instância sai e a
  primeira mostra a janela (`second-instance`).

## 10. Lógica em funções puras (Princípio III)

Módulos em `desktop/src/logica/`, sem `electron`, testados com `node --test`:

| Módulo | Função | Regras |
|---|---|---|
| `bandeja.js` | `estadoDaBandeja({ naSala, microfone })` | ícone, dica e itens do menu para os 3 estados (FR-013) |
| `bandeja.js` | `temBandeja({ plataforma, ambiente })` | §6 |
| `janela.js` | `acaoAoFecharJanela({ naSala, temBandeja, saindo })` | FR-014 |
| `link-sala.js` | `caminhoDaSala(texto, enderecoSite)` | FR-004 |
| `link-sala.js` | `ehDoSite(url, enderecoSite)` | FR-017 |
| `versao.js` | `versaoMaisNova(instalada, tag)` | FR-020 (§11) |
| `fontes.js` | `agruparFontes(fontes, idPropria)` | FR-006, edge cases (sem janelas, minimizada, própria janela) |
| `captura.js` | `respostaDaCaptura({ plataforma, somPermitido, escolha })` | FR-007/FR-008: com som só no Windows, onde permitido, e se marcado |
| `captura.js` | `podeCompartilharSom({ plataforma, versaoSistema })` | FR-007/D1: regra definida pela verificação do §4 |
| `captura.js` | `usarSeletorDoSistema({ plataforma, ambiente })` | FR-009: Linux + Wayland com o portal (T15) |
| `estado-sala.js` | `criarEstadoSala()` | espelho do estado informado pela ponte (data-model "Estado na sala"); testado em `estado-sala.test.js` |
| `atalho.js` | `acaoDoAtalho({ naSala })` | FR-010 (fora de sala → nada) |
| `atalho.js` | `avisosDoAtalho({ registrado, wayland, preferencias })` | FR-011, FR-011a |
| `avisos.js` | `lerPreferencias(texto)` | preferências ausentes ou inválidas → padrão |
| `avisos.js` | `avisoPendente(preferencias, qual)` / `marcarAviso` | avisos de "primeira vez" (FR-009, FR-011a, FR-014) |
| `carregamento.js` | `deveMostrarErro({ codigo, framePrincipal })` | FR-005 (ignora navegação cancelada) |
| `carregamento.js` | `enderecoDaPaginaDeErro({ enderecoSite, texto, botao })` | FR-005: query da página de erro (sem preload) |

No site, `public/js/ponte-desktop.js` é testado em `tests/unit/ponte-desktop.test.js` com uma ponte
falsa (sem ponte → nada acontece).

Partes nativas (seletor real, `loopback`, bandeja, atalho, notificações, instaladores) não têm teste
automatizado: ficam no roteiro manual de [quickstart.md](quickstart.md).

## 11. Versão nova do app (FR-020)

- **Decision**: ao abrir, o app faz um `GET` sem token em
  `https://api.github.com/repos/Sergio0203/share-screen-sdd/releases/latest` (repositório público;
  limite de 60 pedidos/hora por IP, muito acima de uma consulta por abertura). Compara o
  `tag_name` (`desktop-vX.Y.Z`) com `app.getVersion()` pela função pura `versaoMaisNova`. Pedido
  com o cabeçalho `Accept: application/vnd.github+json`. **Premissa**: o repositório só publica
  releases do app desktop (a imagem Docker vai para o GHCR, sem release), então a "mais recente" é
  sempre do app; se um dia houver releases de outro tipo, `versaoMaisNova` as ignora pelo formato
  da tag, e a verificação deixa de avisar até a próxima release do app
  (semver sem pré-versões). Se mais nova, caixa de mensagem com "Baixar" (abre o `html_url` da
  release no navegador padrão) e "Agora não". Qualquer falha (sem internet, limite, resposta
  estranha) → silêncio (FR-020).
- **Atualização (2026-12-21)**: no Windows e no `.AppImage` este aviso foi substituído pela
  atualização automática (§16); ele continua no `.deb` e no app de desenvolvimento.
- **Alternatives considered**: `electron-updater` (descartado no clarify da época; adotado depois,
  §16); arquivo de versão servido pelo próprio site (mais
  uma rota no servidor para algo que o GitHub já dá).

## 12. Instaladores e releases (FR-018, FR-019)

- **Decision**: workflow novo **`.github/workflows/desktop.yml`**, disparado por tag
  **`desktop-v*`** (ex.: `desktop-v1.0.0`) e por `workflow_dispatch` (montar sem publicar), separado
  do `build.yml` da imagem:
  1. job `construir` em matriz `windows-latest` e `ubuntu-latest` (cada sistema compila o próprio
     instalador): confere que a tag bate com a versão do `desktop/package.json`, `npm ci` e
     `npx electron-builder --publish never` em `desktop/`; envia os arquivos como artefatos;
  2. job `publicar` (ubuntu): faz `checkout` (o `gh` e as notas precisam do repositório), baixa
     os artefatos (um padrão de arquivo por linha no `path` do upload: o upload-artifact não
     expande `{}`) e cria a release como **rascunho** com
     `gh release create <tag> --draft --title "Telão <versão>" --notes-file desktop/NOTAS-DA-VERSAO.md`,
     anexando os três instaladores e os metadados da atualização (§16). Só depois de todos os
     arquivos enviados, `gh release edit <tag> --draft=false --latest` a torna pública e "latest"
     (permissão `contents: write`, `GITHUB_TOKEN`).
- **Nomes dos arquivos** (sistema no nome, edge case da spec): `Telao-<versão>-Windows-instalador.exe`,
  `Telao-<versão>-Linux.AppImage`, `Telao-<versão>-Linux-Debian-Ubuntu.deb`.
- **Instalador Windows**: NSIS assistido em pt-BR, com atalhos na área de trabalho e no menu
  Iniciar (US1 cenário 1), sem assinatura (aviso do SmartScreen aceito).
- **`.deb`**: instala no menu de aplicativos; **`.AppImage`**: executável único (a pessoa dá
  permissão de execução; explicado nas notas).
- **Notas da versão** (`desktop/NOTAS-DA-VERSAO.md`, pt-BR, FR-019): qual arquivo baixar por
  sistema; aviso "editor desconhecido" do Windows e como continuar ("Mais informações" →
  "Executar assim mesmo"); som do computador no Windows só onde o sistema permitir tirar o som do
  próprio Telão (senão vai só a imagem, com aviso); Linux sem som do computador; Wayland usa a
  janela do próprio Linux e o atalho pode não funcionar em segundo plano; como dar permissão ao
  `.AppImage`.
- **Alternatives considered**: `electron-builder --publish always` (cria a release com tag `v*`
  própria e corre risco de duas releases concorrentes da matriz); disparo a cada push na `main`
  (gera releases demais; a versão do app só muda quando o app muda).

## 13. Textos do Chromium e do sistema

- O menu de contexto, diálogos de permissão do sistema operacional e o seletor do Wayland vêm do
  sistema, fora do controle do app (Princípio V permite). O app inicia o Chromium com o idioma
  `pt-BR` (opção de linha de comando `lang`) para os textos internos dele.
- Mensagens do site que falam do "cadeado ao lado do endereço" (T03/T04) continuam iguais no app
  (FR-002: mesmos textos); no app, permissões de câmera/microfone são liberadas pelo próprio app,
  e o erro só aparece quando o **sistema** nega — caso coberto pelas outras mensagens existentes.

## 14. Desvios na implementação

Registrados durante o `/speckit-implement`. O que depende dos sistemas reais está em
[roteiro-teste-manual.md](roteiro-teste-manual.md).

- **Cancelar o seletor**: `callback(null)`, não `callback({})` (§4, §5), conforme a documentação
  do Electron 45.
- **Som no Windows**: a decisão D1 virou um ponto único, `SOM_DO_COMPUTADOR_WINDOWS` em
  `desktop/src/config.js` (padrão sem som; a variável `TELAO_SOM_WINDOWS` liga para teste), e
  `podeCompartilharSom` recebe essa regra como parâmetro (`regra`), além de plataforma e versão.
- **Wayland**: nenhum `enable-features` no `principal.js` (§7): o portal de atalhos já vem ligado.
- **Módulos auxiliares** que o plano não listava: `desktop/src/caminhos.js` (caminhos de `src/` e
  `recursos/`, evita import circular) e `desktop/src/titulo.js` (o título "Telão" não é trocado
  pelo `<title>` das páginas).
- **Janela escondida na bandeja**: `backgroundThrottling: false` na janela principal, para a sala
  não ser freada enquanto a janela está escondida (FR-014).
- **Preferências**: `carregarPreferencias()` também expõe `atual()`, usado por `avisosDoAtalho`.
- **Revisão de código**: o estado da sala volta a "fora" só no `did-navigate` (o
  `did-start-navigation` dispara também em navegação que o `will-navigate` cancela); resposta 5xx
  do site mostra a página de erro (`erroHttpDoSite`), porque não gera `did-fail-load`; no caminho
  do seletor do sistema, qualquer fonte que não veio do portal abre o seletor do Telão, mesmo que
  seja uma só (`respostaDoSeletorDoSistema`; corrigido na T15).

## 15. Som do Windows "como o Discord" (FR-007, FR-007a, SC-005; 2026-12-21)

Pedido do Sergio depois de instalar a 1.0.0: com o `loopback` desligado por padrão (§4), o app só
mostrava `avisoWindowsSemSom`. A spec passou a exigir o som da **janela** (só o programa dono
dela) e o da **tela inteira** (o computador sem o próprio Telão), no Windows 10 versão 2004 ou
mais novo.

- **Mecanismo do Windows**: captura de som por processo do WASAPI (*process loopback*):
  `ActivateAudioInterfaceAsync` com `AUDIOCLIENT_ACTIVATION_TYPE_PROCESS_LOOPBACK`, em
  `PROCESS_LOOPBACK_MODE_INCLUDE_TARGET_PROCESS_TREE` (janela: o PID dono e os filhos dele) ou
  `PROCESS_LOOPBACK_MODE_EXCLUDE_TARGET_PROCESS_TREE` (tela: tudo menos a árvore do Telão).
  A árvore do Telão começa no processo principal do Electron (`process.pid`) e inclui o processo
  de áudio do Chromium, que toca as vozes da sala; por isso as vozes ficam de fora.
  A documentação da Microsoft
  ([PROCESS_LOOPBACK_MODE](https://learn.microsoft.com/en-us/windows/win32/api/audioclientactivationparams/ne-audioclientactivationparams-process_loopback_mode))
  cita o build 20348; na prática a API existe desde o Windows 10 2004 (build 19041), que é o que
  o OBS exige para a "Captura de áudio de aplicativo". O limite fica em `buildMinimo: 19041`, no
  ponto único (`SOM_DO_COMPUTADOR_WINDOWS`), e o roteiro manual confere no Windows 10 22H2.
- **Decision: módulo pronto, sem addon próprio.** Pesquisa no npm (2026-12-21):
  - **`loopback-capture` 5.0.0** (MIT; [WerdoxDev/loopback-capture](https://github.com/WerdoxDev/loopback-capture)):
    addon Node-API 9 em Rust, mantido (versões de jul. a nov. de 2026), com **binário pronto para
    win32-x64** dentro do pacote (sem compilar na instalação nem no CI) e exatamente os dois
    modos: `start(pid, cb)` → inclui a árvore; `startSystemAudio(cb, pid)` → exclui a árvore. PCM
    16 bits, estéreo, 48 kHz, em `Buffer`; buffers de silêncio não são entregues; fila limitada.
    Node-API 9 é estável entre versões, então o mesmo binário serve no Electron 45. **Escolhido.**
  - `@ventsin/audio-capture` 0.1.0: também N-API com binário pronto, mas publicado em
    1º/12/2026, versão 0.x sem histórico. Descartado por ser novo demais.
  - `thomas-quant/wasapi-loopback`: só o modo de exclusão e sem pacote no npm. Descartado.
  - `electron-audio-loopback`: usa o `loopback` do próprio Electron, sem som por processo.
  - **Addon próprio em `desktop/nativo/`**: ~300 linhas de C++ com COM e WASAPI que não dá para
    testar fora do Windows, mais o passo de compilação no CI. Descartado, porque o módulo pronto
    cobre tudo.
- **PID dono da janela**: o id do `desktopCapturer` é `window:<HWND>:<n>`. O HWND sai por função
  pura (`hwndDaFonte`), e o PID vem de `GetWindowThreadProcessId` (user32), chamada pelo
  **`koffi` 3.4.1** (FFI, MIT, mantido, com binários prontos por plataforma em pacotes opcionais
  `@koromix/koffi-<plataforma>`). Assim fica uma chamada de sistema em JavaScript, sem compilar
  nada. Alternativas: PowerShell (1 a 2 s por chamada, lento demais para o seletor) e addon próprio
  (o mesmo custo de antes).
- **Como o som chega ao site** (sem mudar o LiveKit nem o servidor):
  1. o tratador do `setDisplayMediaRequestHandler` responde **só com o vídeo**
     (`callback({ video: fonte })`). A documentação do Electron 45 aceita em `audio` só
     `loopback`, `loopbackWithMute` ou um `WebFrameMain`, então não dá para entregar uma faixa
     pronta por ali. O tratador guarda o alvo do som (incluir/excluir e o PID) como "pendente";
  2. o `getDisplayMedia` do site volta sem faixa de som. O site (`midia.js`) pede então à ponte
     `somDaTela`. Dentro do app, o processo principal inicia a captura do `loopback-capture` e
     manda cada pedaço de PCM para a página por `webContents.send("telao:som-pcm")`; no navegador,
     a ponte responde `false` e nada muda;
  3. no site, `public/js/som-desktop.js` monta a faixa: `AudioContext` a 48 kHz →
     `AudioWorkletNode` (`public/js/som-desktop-processador.js`, uma fila curta que solta silêncio
     quando falta dado; ver "Revisão" abaixo) → `MediaStreamAudioDestinationNode`.
     A faixa resultante é uma `MediaStreamTrack` de áudio comum, publicada como o som da tela
     (`FONTES.somTela`) pelo mesmo caminho de sempre. Nada toca localmente (o nó não liga em
     `ctx.destination`), então quem compartilha não ouve o som duas vezes;
  4. parar de compartilhar chama `pararSomDaTela` na ponte; o processo principal também para a
     captura numa navegação nova, ao fechar a janela e ao sair.
  A conversão de PCM 16 bits para dois `Float32Array` é a função pura `pcm16ParaCanais`.
  A janela principal ganha `autoplayPolicy: "no-user-gesture-required"`, para o `AudioContext`
  não nascer suspenso.
- **Plano B, sem código nativo**: o Electron 45 passou a respeitar o `restrictOwnAudio` com o
  tratador próprio ([electron#52455](https://github.com/electron/electron/pull/52455), nas notas
  do [Electron 45](https://www.electronjs.org/blog/electron-45-0)). Como o site já pede
  `restrictOwnAudio: true`, responder `audio: "loopback"` vira `loopbackWithoutChrome` "nas
  plataformas suportadas". Projetos que usam isso relatam o Windows 11 (build 22000+). Esse
  caminho só serve para a tela inteira: na janela vai o computador todo, não só o programa. Por
  isso não é o padrão. Ele fica disponível pela variável `TELAO_SOM_WINDOWS=loopback`, para
  comparar no teste ou usar se o módulo falhar.
- **Ponto único**: `SOM_DO_COMPUTADOR_WINDOWS` em `desktop/src/config.js`, montado por
  `regraDoSomWindows(process.env.TELAO_SOM_WINDOWS)`: padrão
  `{ permitido: true, modo: "processo", buildMinimo: 19041 }`. A variável aceita `processo`,
  `loopback` (plano B) e `nenhum` (volta ao aviso).
- **Falhas (FR-007a)**: não carregar o módulo, não achar o PID ou a captura não iniciar → a imagem
  segue sem som e uma notificação diz `somNaoCaptado`.
- **Limites conhecidos**: um programa que toca o som por outro processo, fora da árvore dele (ex.:
  apps UWP, cuja janela pertence ao `ApplicationFrameHost`), fica sem som ao compartilhar a
  janela; a tela inteira leva o som dele. A captura da tela fica presa ao dispositivo de saída
  padrão escolhido no início (o módulo não troca de dispositivo sozinho).
- **Empacotamento**: os dois módulos entram como `optionalDependencies` exatas de `desktop/`. O
  `loopback-capture` declara só `win32`/`linux`, então o `npm install` no Mac os pula; o `npm test`
  da raiz não os carrega, porque só testa `desktop/src/logica/`. O processo principal os importa
  com `import()` só no Windows. No `electron-builder`: `asarUnpack: ["**/*.node"]` e
  `npmRebuild: false` (são binários Node-API prontos, sem `binding.gyp`). O workflow não compila
  nada, mas ganha um passo que confere se os dois `.node` estão no pacote do Windows.
- **Alternatives considered**: o plano B como padrão (sem som por janela e só no Windows 11);
  addon próprio; uma janela escondida que tocasse o PCM e fosse entregue como `WebFrameMain` em
  `audio` (o som tocaria no computador de quem compartilha, e esse áudio entraria na própria
  captura da tela).
- **Revisão do som (2026-12-21)**:
  - **Pendente descartado a cada pedido**: o tratador do `setDisplayMediaRequestHandler` começa
    descartando o som pendente (`criarSomPendente`, em `logica/som-windows.js`). Sem isso, um pedido que falhasse depois do
    seletor (ex.: `NotReadableError`) deixava o alvo guardado, e o compartilhamento seguinte levava
    o som mesmo com a caixa desmarcada.
  - **`vcruntime140.dll`**: o `.node` win32-x64 do `loopback-capture` 5.0.0 importa
    `VCRUNTIME140.dll`. Das outras importações, as `api-ms-win-crt-*` são do CRT universal, que vem
    no Windows 10 e 11, e as demais (`KERNEL32`, `ole32`, `combase`, `mmdevapi`, `avrt`…) são do
    sistema. Nenhuma outra DLL da pasta de redistribuíveis é necessária: não há `VCRUNTIME140_1`
    nem `MSVCP140` (conferido na tabela de importação com `objdump -p`). O Electron não traz o
    CRT, e um Windows limpo pode não ter. O job do Windows copia o `vcruntime140.dll` x64 dos
    redistribuíveis do Visual Studio do runner (`VC/Redist/MSVC/<versão>/x64/Microsoft.VC*.CRT`,
    achado pelo `vswhere`) para a pasta do `.node` antes do build. Ele é desempacotado junto
    (`asarUnpack`) e o workflow falha se não estiver no pacote. O Node carrega o `.node` com
    `LOAD_WITH_ALTERED_SEARCH_PATH` (libuv), então o Windows procura as dependências na pasta do
    próprio `.node`. O arquivo é redistribuível pela licença do Visual Studio. O `koffi` não precisa
    disso: o `.node` dele importa só `KERNEL32` e `ADVAPI32`.
  - **`koffi` 3.4.1** (06/12/2026) em vez da 3.5.1 (17/12/2026, com 4 dias na revisão e sem
    proveniência no npm). A 3.4.1 é Node-API 8 (o Electron 45 aceita) e tem o mesmo formato de
    protótipo com `_Out_`, conferido.
  - **Falha no site (FR-007a)**: se o `addModule`/`resume` falhar depois de a captura começar, o site
    chama `somFalhou` na ponte (`telao:som-falhou`, só do frame principal da janela principal), e o
    app para a captura e mostra `somNaoCaptado`.
  - **Ponte**: `somDaTela`, `pararSomDaTela` e `somFalhou` só são expostos no Windows. Nos outros
    sistemas, `ponte-desktop.js` responde "sem som".
  - **Fila do AudioWorklet** (`public/js/fila-de-som.js`): junta ~40 ms (1920 quadros) antes de
    tocar e de novo depois de cada falta, e o teto é ~120 ms (5760 quadros).
  - **Linux**: `linux.files` no `electron-builder` tira do `.deb` e do `.AppImage` o
    `loopback-capture`, o `koffi`, o `@koromix` e as dependências deles (`bindings`,
    `file-uri-to-path`). O workflow confere a lista do `app.asar`.
  - **CI**: além de conferir os arquivos, o job do Windows carrega os dois módulos no `telao.exe`
    empacotado com `ELECTRON_RUN_AS_NODE=1`. O runner já tem o CRT no sistema, então a cópia do
    `vcruntime140.dll` só é provada no Windows Sandbox do roteiro manual.
  - **Ativação síncrona**: o `start`/`startSystemAudio` do módulo é síncrono no processo principal.
    Se a ativação do WASAPI demorar, a janela trava até ela terminar. Verificar no Windows 10 22H2
    (roteiro).

## 16. Atualização automática e botão "Baixar o app" (FR-020, FR-022; 2026-12-21)

Pedido do Sergio: o app se atualiza sozinho, e o site oferece o app.

- **Decision: `electron-updater` 6.8.11** (dependência de execução de `desktop/`, versão fixa;
  publicada em 20/10/2026, a `latest` do npm). Conferido no código do pacote
  (`out/main.js`, `out/providers/GitHubProvider.js`, `out/NsisUpdater.js`, `out/DebUpdater.js`,
  `out/AppUpdater.js`):
  - **Formatos**: no Windows usa o `NsisUpdater` (o nosso instalador NSIS); no Linux, o
    `AppImageUpdater` quando o app roda como AppImage (variável `APPIMAGE`), e o `DebUpdater`
    quando `resources/package-type` diz `deb`. O `DebUpdater` instala com `dpkg -i` por `pkexec`
    ou `sudo`, ou seja, pede a senha do sistema e depende de qual dos dois existe. É frágil para o
    nosso público. **No `.deb` fica o aviso com "Baixar"** (§11).
  - **Tag `desktop-vX.Y.Z`**: o provider `github` (o padrão para `github.com`, sem
    `allowPrerelease`) lê `https://github.com/<dono>/<repo>/releases/latest` com
    `Accept: application/json` (sem a API, sem limite de pedidos) e usa a `tag_name` como vier;
    baixa de `/releases/download/<tag>/<arquivo>`. A versão comparada vem do `latest.yml`, não da
    tag. Então a nossa tag funciona sem o provider `generic`.
  - **Sem assinatura no Windows**: o `NsisUpdater.verifySignature` só confere a assinatura se o
    `app-update.yml` tiver `publisherName`; sem certificado ele não tem, e a verificação é pulada.
    A instalação roda o instalador com `/S --updated`. O SmartScreen não aparece na atualização,
    porque o arquivo não vem de um navegador.
  - **Segurança**: só HTTPS (`github.com`). O `sha512` do `latest.yml` é conferido depois do
    download, e um arquivo diferente é descartado. `allowDowngrade` fica `false` (o padrão, que só
    muda se o app definir `channel`, e ele não define): versão menor ou igual não é instalada.
    **Sem assinatura, a confiança depende da conta do GitHub do projeto**: quem controlar a conta
    (ou o `GITHUB_TOKEN` do workflow) publica uma versão que todos instalam. É o mesmo risco do
    download manual, agora sem a pessoa no meio. Mitigações: 2FA na conta, releases só pelo
    workflow, e assinatura de código no futuro (`publisherName`).
- **Comportamento** (`desktop/src/atualizacao.js`, regras em `logica/atualizacao.js`):
  - `modoDeAtualizacao`: `automatica` no Windows empacotado e no `.AppImage`; `aviso` no `.deb`,
    em outros pacotes e fora do pacote (desenvolvimento). Um modo por vez: no `automatica` o aviso
    antigo de "Baixar" não roda, e vice-versa (um aviso só por formato).
  - Procura ao abrir e a cada 4 horas (`checkForUpdates`); baixa sozinho (`autoDownload`) e
    instala ao sair (`autoInstallOnAppQuit`).
  - No `update-downloaded`, `deveAvisarAtualizacao` decide: fora de sala e ainda sem pergunta
    para essa versão → caixa "Há uma versão nova do Telão pronta para instalar." com "Reiniciar
    agora" (`quitAndInstall(true, true)`: silencioso e reabre) e "Depois". Numa sala: espera; a
    pergunta aparece quando o estado da sala muda para "fora". Uma pergunta por versão por
    abertura.
  - Erros (`error`, rejeição do `checkForUpdates`) só vão para o log.
- **Metadados na release**: com `publish: [{ provider: "github", owner, repo }]` no
  `package.json`, o `electron-builder` grava o `resources/app-update.yml` no app e, em
  `dist/`, o `latest.yml` (Windows) e o `latest-linux.yml` (AppImage), mais os `.blockmap`
  (download diferencial). O `--publish never` continua: quem publica é o job `publicar`. O
  workflow confere que cada arquivo citado nos `.yml` (`url`/`path`) existe com o mesmo nome e
  é enviado junto, e falha se faltar algum `.yml`, `.blockmap` ou o `app-update.yml`.
- **Do 1.0.0 para o 1.1.0**: o 1.0.0 não tem o atualizador, mas consulta a API
  `releases/latest` (§11). A `desktop-v1.1.0` é maior que `1.0.0`, então ele mostra uma vez o
  aviso "Baixar". A pessoa instala o 1.1.0 por cima, e daí em diante vale a atualização
  automática (Windows e AppImage) ou o aviso (`.deb`).
- **Botão no site** (`public/js/baixar-app.js`): `deveMostrarBaixarApp({ userAgent,
  userAgentData, noApp })`. Mostra só com `Windows NT` ou `Linux`/`X11` no user agent e sem
  sinais de celular (`Android`, que também traz "Linux", `iPhone`/`iPad`/`Mobile`,
  `userAgentData.mobile`). Esconde no ChromeOS (`CrOS`: o app não instala lá), no macOS e
  dentro do app (`window.telaoDesktop` existe). O link vai para
  `https://github.com/Sergio0203/share-screen-sdd/releases/latest` (o GitHub redireciona para a
  release mais nova, cuja página já explica qual arquivo baixar e o SmartScreen, FR-019), com
  `target="_blank"` e `rel="noopener"`. Ícone `baixar` (Lucide "download").
- **Ordem segura de publicação**: (1) a release `desktop-v1.1.0` publicada pelo workflow (rascunho
  → latest só com todos os arquivos); (2) só então o site com o botão no ar. Antes de existir
  release, `releases/latest` não leva a um instalador.
- **Alternatives considered**: provider `generic` em `releases/latest/download/` (funcionaria,
  mas o `github` já aceita a tag e baixa da tag exata); `update-electron-app`/`update.electronjs.org`
  (só Windows e macOS, e exige assinatura no macOS); atualizar o `.deb` pelo `DebUpdater` (senha do
  sistema a cada versão); manter só o aviso (contraria o pedido).
