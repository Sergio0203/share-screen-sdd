---

description: "Task list for T11 · App desktop para Windows e Linux"
---

# Tasks: T11 · App desktop para Windows e Linux

**Input**: Design documents from `/specs/011-app-desktop/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (ponte-desktop.md,
ui-desktop.md, distribuicao.md), quickstart.md

**Tests**: Incluídos (constituição, Princípio III). Toda regra do app é uma função pura em
`desktop/src/logica/`, testada em `tests/unit/desktop/` com `node --test` pelo `npm test` da raiz,
sem instalar o Electron; a ponte do site é testada em `tests/unit/ponte-desktop.test.js`. Em cada
fase, os testes vêm antes da implementação e devem falhar primeiro. As partes nativas (seletor
real, som do computador, bandeja, atalho, notificações, instaladores) são conferidas no roteiro
manual do [quickstart.md](quickstart.md).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

App em `desktop/` (pacote próprio, fora da imagem Docker); site em `public/`; testes em `tests/`;
workflows em `.github/workflows/`. Ver [plan.md](plan.md).

**Regras gerais**: decisões em [research.md](research.md) ("research §N"); campos e regras em
[data-model.md](data-model.md); ponte em [contracts/ponte-desktop.md](contracts/ponte-desktop.md);
textos e janelas em [contracts/ui-desktop.md](contracts/ui-desktop.md); versão, workflow e release
em [contracts/distribuicao.md](contracts/distribuicao.md). Nenhum texto do app fora de
`desktop/src/textos.js`; nenhum texto novo no site. Dependências novas: só `electron` e
`electron-builder`, em `desktop/package.json` (`devDependencies`, versões exatas). Módulos de
`desktop/src/logica/` NÃO importam `electron` nem `node:` com efeitos (só lógica). Não mexer em
`src/` (servidor). Após cada fase, `npm test` e `npm run format:check` devem passar (na raiz).

### Constantes

```text
Endereço do site: https://share.sergiocesarjr.com.br (desenvolvimento: variável TELAO_ENDERECO)
Atalho: CommandOrControl+Shift+M (fixo; exibido como Ctrl+Shift+M)
Miniaturas do seletor: 320×180
Janela principal: 1280×800 inicial, mínimo 900×600, título "Telão"
Formato do id de sala: /^[A-Za-z0-9_-]{22}$/ (src/ids.js)
Release mais nova: GET https://api.github.com/repos/Sergio0203/share-screen-sdd/releases/latest
  (Accept: application/vnd.github+json, sem token, tempo limite 5 s)
Tag de release: desktop-vX.Y.Z (versão inicial do app: 1.0.0)
Arquivos: Telao-X.Y.Z-Windows-instalador.exe, Telao-X.Y.Z-Linux.AppImage,
  Telao-X.Y.Z-Linux-Debian-Ubuntu.deb
Canais IPC: telao:sala, telao:microfone (página → app); telao:alternar-microfone (app → página)
Preferências: <userData>/preferencias.json { avisoBandejaMostrado, avisoWaylandMostrado }
```

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: pacote `desktop/` isolado do servidor, textos e ícones

- [ ] T001 Criar `desktop/package.json` (`"name": "telao-desktop"`, `"productName": "Telão"`, `"version": "1.0.0"`, `"private": true`, `"type": "module"`, `"main": "src/principal.js"`, scripts `start` = `electron .` e `dist` = `electron-builder --publish never`) com `electron` e `electron-builder` em `devDependencies` (versões estáveis mais recentes, exatas, sem `^`) e gerar `desktop/package-lock.json` com `npm install` dentro de `desktop/` (research §1, §2)
- [ ] T002 Configuração do electron-builder no campo `build` de `desktop/package.json`: `appId` `br.com.sergiocesarjr.telao`, `files` só `src/**` e `recursos/**`, `directories.output` `dist`; `win.target` `nsis` (x64) com `nsis.oneClick: false`, `nsis.allowToChangeInstallationDirectory: true`, `nsis.createDesktopShortcut: true`, `nsis.createStartMenuShortcut: true`, `nsis.shortcutName: "Telão"`, idioma do instalador pt-BR (`nsis.language: "1046"`), `artifactName` `Telao-${version}-Windows-instalador.${ext}`; `linux.target` `AppImage` e `deb` (x64), `linux.category` `Network`, `appImage.artifactName` `Telao-${version}-Linux.${ext}`, `deb.artifactName` `Telao-${version}-Linux-Debian-Ubuntu.${ext}`; ícone `recursos/icone.png` (contracts/distribuicao.md)
- [ ] T003 [P] Isolar `desktop/` do servidor: adicionar `desktop` ao `.dockerignore`; em `.github/workflows/build.yml` adicionar `paths-ignore: ["desktop/**"]` ao gatilho `push`; adicionar `desktop/dist/` ao `.gitignore` e ao `.prettierignore` (research §2)
- [ ] T004 [P] Ícones em `desktop/recursos/`: `icone.png` (512×512, logo do Telão da T09 sobre o degradê vermelho/preto) e, em 32×32 com fundo transparente, `bandeja-fora.png`, `bandeja-microfone-ligado.png` e `bandeja-microfone-desligado.png` (o logo, com marca de microfone e de microfone cortado; visíveis em barra clara e escura). Gerados uma vez a partir do SVG do logo (ferramenta à escolha, nenhuma dependência nova) e commitados
- [ ] T005 [P] Criar `desktop/src/config.js` exportando `ENDERECO_SITE` (`process.env.TELAO_ENDERECO` ou `https://share.sergiocesarjr.com.br`, sem `/` no fim) e `ATALHO_MICROFONE` (`"CommandOrControl+Shift+M"`) (research §3, §7)
- [ ] T006 [P] Criar `desktop/src/textos.js` com todos os textos de [contracts/ui-desktop.md](contracts/ui-desktop.md), um export `TEXTOS` congelado, nomes em pt-BR (ex.: `erroAbrirSite`, `tentarDeNovo`, `tituloSeletor`, `grupoTelas`, `grupoJanelas`, `telaInteira`, `telaNumero(n)`, `compartilharSom`, `avisoLinuxSemSom`, `avisoWayland`, `entendi`, `entrarPeloLink`, `coleOLink`, `entrar`, `cancelar`, `compartilhar`, `linkInvalido`, `abrirTelao`, `ligarMicrofone`, `desligarMicrofone`, `sair`, `recarregar`, `microfoneLigado`, `microfoneDesligado`, `dicaBandeja…`, `avisoBandeja`, `atalhoOcupado`, `versaoNova`, `baixar`, `agoraNao`, `ok`)

**Checkpoint**: `cd desktop && npm install` funciona; `npm test` na raiz passa sem instalar nada em `desktop/`; a imagem Docker não muda.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: processo principal mínimo (uma instância, janela com o site) e preferências — base de
todas as histórias

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T007 [P] Testes em `tests/unit/desktop/avisos.test.js` para `desktop/src/logica/avisos.js`: `lerPreferencias(texto)` devolve `{ avisoBandejaMostrado: false, avisoWaylandMostrado: false }` para texto ausente, JSON inválido, tipos errados ou campos faltando, e preserva `true` válidos; `avisoPendente(preferencias, "bandeja" | "wayland")` é `true` só se o campo correspondente é `false`; `marcarAviso(preferencias, qual)` devolve um objeto novo com o campo em `true` sem alterar o original
- [ ] T008 [P] Implementar `desktop/src/logica/avisos.js` (`lerPreferencias`, `avisoPendente`, `marcarAviso`) — data-model.md "Preferências"
- [ ] T009 Criar `desktop/src/preferencias.js`: lê `<app.getPath("userData")>/preferencias.json` com `lerPreferencias` (arquivo ausente = padrão) e grava com `writeFile` ao marcar um aviso; erros de gravação são ignorados (o pior caso é o aviso aparecer de novo)
- [ ] T010 Criar `desktop/src/janela.js` com `criarJanelaPrincipal()`: `BrowserWindow` com as dimensões e o título das Constantes, `autoHideMenuBar: false`, `webPreferences` com `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false` e `preload: desktop/src/preload.cjs` (arquivo criado vazio aqui; preenchido na US3); carrega `ENDERECO_SITE`
- [ ] T011 Criar `desktop/src/principal.js` (ponto de entrada): `app.requestSingleInstanceLock()` (sem a trava, `app.quit()`; no evento `second-instance`, mostrar, restaurar e focar a janela — FR-016); antes de `ready`, `app.commandLine.appendSwitch("lang", "pt-BR")` e `appendSwitch("ozone-platform-hint", "auto")` (research §5, §13); no Windows, `app.setAppUserModelId("br.com.sergiocesarjr.telao")`; em `ready`, criar a janela principal; `window-all-closed` → `app.quit()`

**Checkpoint**: `cd desktop && npm start` abre o Telão implantado numa janela; abrir de novo só traz a janela para a frente; dá para criar uma sala e usar como no navegador (seletor ainda é o do Chromium).

---

## Phase 3: User Story 1 - Instalar o app e usar o Telão numa janela própria (Priority: P1) 🎯 MVP

**Goal**: app instalável no Windows e no Linux, que abre o site, entra numa sala pelo link, mostra
erro claro sem internet, abre links externos no navegador e avisa de versão nova.

**Independent Test**: quickstart §4 "US1": instalar pelos arquivos da release, criar sala, amigo no
navegador, voz/câmera/tela nos dois sentidos, "Entrar pelo link", sem internet, mudança no site,
versão nova.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T012 [P] [US1] Testes em `tests/unit/desktop/link-sala.test.js` para `caminhoDaSala(texto, enderecoSite)`: aceita `"<site>/sala/<id22>"`, com espaços nas pontas, com `/` no fim, com `?x=1` e `#y` (descartados) → `"/sala/<id22>"`; recusa (→ `null`) outra origem (`https://exemplo.com/sala/<id22>`, `http://` quando o site é `https://`, outro subdomínio), id com 21 ou 23 caracteres ou caractere fora de `[A-Za-z0-9_-]`, caminho `/`, `/sala/`, `/sala/<id>/extra`, texto vazio e texto que não é URL; e para `ehDoSite(url, enderecoSite)`: `true` para qualquer caminho da mesma origem, `false` para outra origem e para URLs inválidas
- [ ] T013 [P] [US1] Testes em `tests/unit/desktop/carregamento.test.js` para `deveMostrarErro({ codigo, framePrincipal })`: `true` para erro de rede no frame principal (ex.: `-106` sem internet, `-105` nome não resolvido, `-102` conexão recusada); `false` para `-3` (navegação cancelada) e para qualquer erro fora do frame principal
- [ ] T014 [P] [US1] Testes em `tests/unit/desktop/versao.test.js` para `versaoMaisNova(instalada, tag)`: `("1.0.0", "desktop-v1.0.1")`, `("1.0.0", "desktop-v1.1.0")`, `("1.9.0", "desktop-v1.10.0")`, `("1.0.0", "desktop-v2.0.0")` → `true`; mesma versão, versão menor, `"v1.2.0"`, `"desktop-v1.2"`, `"desktop-v1.2.0-beta.1"`, `null`, `undefined` e número → `false`

### Implementation for User Story 1

- [ ] T015 [P] [US1] Implementar `desktop/src/logica/link-sala.js` (`caminhoDaSala`, `ehDoSite`) com `new URL` dentro de `try` — data-model.md "Link de sala"
- [ ] T016 [P] [US1] Implementar `desktop/src/logica/carregamento.js` (`deveMostrarErro`) — research §10
- [ ] T017 [P] [US1] Implementar `desktop/src/logica/versao.js` (`versaoMaisNova`): tag só no formato `/^desktop-v(\d+)\.(\d+)\.(\d+)$/`, comparação número a número — contracts/distribuicao.md
- [ ] T018 [P] [US1] Página de erro em `desktop/src/erro/` (`erro.html`, `erro.js`, `preload-erro.cjs`): texto `erroAbrirSite` e botão `tentarDeNovo` (o preload expõe `window.telaoErro = { tentarDeNovo() }` que envia `telao:tentar-de-novo`); visual escuro com vermelho como a T09, CSS no próprio HTML; `lang="pt-BR"`
- [ ] T019 [US1] Em `desktop/src/janela.js`: ao `did-fail-load` com `deveMostrarErro` verdadeiro, carregar `erro/erro.html`; `telao:tentar-de-novo` volta a carregar `ENDERECO_SITE` (FR-005)
- [ ] T020 [US1] Em `desktop/src/janela.js`: links externos (FR-017) — `webContents.setWindowOpenHandler` nega e, se `!ehDoSite`, chama `shell.openExternal`; `will-navigate` para fora do site cancela (`event.preventDefault()`) e abre no navegador padrão
- [ ] T021 [P] [US1] Janela "Entrar pelo link" em `desktop/src/entrar-link/` (`entrar-link.html`, `entrar-link.js`, `preload-entrar-link.cjs`): modal filha da principal, campo com rótulo `coleOLink` (foco ao abrir), botões `entrar`/`cancelar`, `Enter` entra e `Esc` cancela; o preload expõe `window.telaoLink = { entrar(texto) → Promise<boolean>, cancelar() }` via `ipcRenderer.invoke("telao:entrar-link", texto)`; se a resposta é `false`, mostra `linkInvalido` abaixo do campo
- [ ] T022 [US1] Criar `desktop/src/entrar-link.js` (processo principal) com `abrirEntrarPeloLink(janelaPrincipal)`: abre a janela do T021 (uma por vez); trata `telao:entrar-link` com `caminhoDaSala(texto, ENDERECO_SITE)` → se válido, `janelaPrincipal.loadURL(ENDERECO_SITE + caminho)`, mostra a principal, fecha o modal e responde `true`; senão responde `false` (FR-004)
- [ ] T023 [US1] Menu da janela em `desktop/src/janela.js` (`Menu.setApplicationMenu`): um menu `Telão` com `entrarPeloLink` (chama `abrirEntrarPeloLink`), `recarregar` (`CmdOrCtrl+R`, recarrega a página, ou o site se estiver na página de erro) e `sair` (`CmdOrCtrl+Q`, `app.quit()`) — contracts/ui-desktop.md
- [ ] T024 [US1] Criar `desktop/src/versao.js` com `verificarVersaoNova(janelaPrincipal)`: `fetch` da Constante com `AbortSignal.timeout(5000)`; com status 200 e `versaoMaisNova(app.getVersion(), json.tag_name)`, `dialog.showMessageBox` com `versaoNova` e botões `baixar`/`agoraNao`; `baixar` → `shell.openExternal(json.html_url)`; qualquer erro → nada (FR-020). Chamar uma vez em `principal.js` após criar a janela
- [ ] T025 [P] [US1] Criar `desktop/NOTAS-DA-VERSAO.md` em pt-BR (FR-019): qual arquivo baixar (Windows → `.exe`; Debian/Ubuntu → `.deb`; outros Linux → `.AppImage`); Windows: aviso "O Windows protegeu o computador"/"editor desconhecido" é esperado porque o app não tem certificado pago — clicar em "Mais informações" e "Executar assim mesmo"; Linux: o som do computador não vai junto com a tela; no Wayland a escolha da tela é feita pela janela do próprio Linux; `.AppImage`: dar permissão de execução (Propriedades → "Permitir executar como programa" ou `chmod +x`); o app é opcional e o site continua funcionando no navegador
- [ ] T026 [US1] Criar `.github/workflows/desktop.yml` (contracts/distribuicao.md): gatilhos `push.tags: ["desktop-v*"]` e `workflow_dispatch`; job `construir` em matriz `windows-latest` e `ubuntu-latest` com `actions/checkout@v4`, `actions/setup-node@v4` (Node 22, cache npm de `desktop/package-lock.json`), passo que falha se a tag (`github.ref_name` sem `desktop-v`) for diferente da `version` de `desktop/package.json` (só quando disparado por tag), `npm ci` e `npm run dist` em `desktop/`, `actions/upload-artifact@v4` com `desktop/dist/Telao-*.{exe,AppImage,deb}`; job `publicar` (`needs: construir`, só em tag, `permissions: contents: write`) com `actions/download-artifact@v4` e `gh release create "$GITHUB_REF_NAME" --title "Telão <versão>" --notes-file desktop/NOTAS-DA-VERSAO.md <arquivos>` usando `GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`

**Checkpoint**: US1 completa — `npm test` passa; o app abre o site, entra por link, mostra erro sem internet e avisa versão nova; `workflow_dispatch` gera os três instaladores como artefatos.

---

## Phase 4: User Story 2 - Escolher a tela ou janela com miniaturas e levar o som do computador (Priority: P1)

**Goal**: seletor próprio com miniaturas, som do computador no Windows sem eco, aviso no Linux e
seletor do sistema no Wayland.

**Independent Test**: quickstart §4 "US2" no Windows, Linux X11 e Linux Wayland.

### Verificação de risco (fazer primeiro)

- [ ] T027 [US2] Verificar no Windows, antes do resto da US2, o eco do som do computador (research §4): um tratador provisório em `desktop/src/captura.js` que responde `callback({ video: <primeira tela>, audio: "loopback" })`; numa sala com um amigo falando e um vídeo tocando, compartilhar e confirmar que o amigo ouve o vídeo e **não** ouve a própria voz (a restrição `restrictOwnAudio` do site é respeitada). Se ouvir, tentar `audio: "loopbackWithoutChrome"`; se nenhum funcionar, parar a US2, registrar o resultado em `specs/011-app-desktop/research.md` §4 e levar à coordenação antes de continuar (FR-007)

### Tests for User Story 2 ⚠️

- [ ] T028 [P] [US2] Testes em `tests/unit/desktop/fontes.test.js` para `agruparFontes(fontes, idPropria)` (entrada no formato `{ id, name, thumbnailVazia, miniatura, icone }` já convertido pelo processo principal): `screen:*` vão para `telas` e `window:*` para `janelas`, na ordem recebida; uma tela só → nome `Tela inteira`; várias → `Tela 1`, `Tela 2`…; a fonte com `id === idPropria` some; janelas com nome vazio somem; `thumbnailVazia` → `miniatura: null` mantendo `icone`; sem janelas → `janelas: []` — data-model.md "Fonte de compartilhamento"
- [ ] T029 [P] [US2] Testes em `tests/unit/desktop/captura.test.js` para `respostaDaCaptura({ plataforma, escolha })`: `escolha: null` → `{ cancelar: true }`; `"win32"` + `comSom: true` → `{ id, comSom: true }`; `"win32"` + `comSom: false` → `{ id, comSom: false }`; `"linux"` + `comSom: true` → `{ id, comSom: false }`; e para `usarSeletorDoSistema({ plataforma, tipoSessao })`: `true` só para `"linux"` + `"wayland"` — data-model.md "Escolha no seletor"

### Implementation for User Story 2

- [ ] T030 [P] [US2] Implementar `desktop/src/logica/fontes.js` (`agruparFontes`) usando `TEXTOS.telaInteira`/`TEXTOS.telaNumero(n)` (importar de `../textos.js`)
- [ ] T031 [P] [US2] Implementar `desktop/src/logica/captura.js` (`respostaDaCaptura`, `usarSeletorDoSistema`)
- [ ] T032 [P] [US2] Seletor em `desktop/src/seletor/` (`seletor.html`, `seletor.css`, `seletor.js`, `preload-seletor.cjs`) conforme contracts/ui-desktop.md: título `tituloSeletor`; grupos `grupoTelas`/`grupoJanelas` (grupo vazio escondido) em grade de cartões com miniatura (ou ícone, ou só o nome) e nome cortado com reticências; caixa `compartilharSom` marcada só no Windows; aviso `avisoLinuxSemSom` só no Linux; botões `compartilhar` (desabilitado até escolher) e `cancelar`; clique seleciona, duplo clique compartilha, `Esc` cancela, setas/Tab navegáveis; o preload expõe `window.telaoSeletor = { aoReceberFontes(funcao), escolher({ id, comSom }), cancelar() }` (canais `telao:seletor-fontes`, `telao:seletor-escolha`); visual da T09; `lang="pt-BR"`
- [ ] T033 [US2] Implementar `desktop/src/captura.js` (substitui o provisório do T027) com `configurarCaptura(janelaPrincipal, preferencias)`: `session.defaultSession.setDisplayMediaRequestHandler(tratador)`; se `usarSeletorDoSistema`, mostra uma vez `avisoWayland` (`dialog.showMessageBox`, botão `entendi`; marca `avisoWaylandMostrado`), chama `desktopCapturer.getSources({ types: ["screen", "window"] })` e responde com a primeira fonte (lista vazia → `callback({})`); senão busca as fontes (`thumbnailSize` 320×180, `fetchWindowIcons: true`), converte miniaturas/ícones com `toDataURL()`, agrupa com `agruparFontes(fontes, janelaPrincipal.getMediaSourceId())`, abre o seletor como janela modal filha (uma por vez; fechar a janela = cancelar) e responde segundo `respostaDaCaptura`: `{ video: fonte, audio: <valor validado no T027> }` com som, `{ video: fonte }` sem som, `callback({})` ao cancelar (research §4, §5)
- [ ] T034 [US2] Ligar `configurarCaptura` em `desktop/src/principal.js` após criar a janela principal

**Checkpoint**: US2 completa — `npm test` passa; quickstart "US2" confere seletor, som sem eco no Windows, aviso no Linux e Wayland.

---

## Phase 5: User Story 3 - Ligar e desligar o microfone com o app em segundo plano (Priority: P2)

**Goal**: ponte site ↔ app e atalho global `Ctrl+Shift+M` com aviso do sistema.

**Independent Test**: quickstart §4 "US3" — atalho com jogo em tela cheia, fora de sala, atalho
ocupado; navegador sem mudança.

### Tests for User Story 3 ⚠️

- [ ] T035 [P] [US3] Testes em `tests/unit/ponte-desktop.test.js` para `criarPonteDesktop(ponte)` (contracts/ponte-desktop.md): com `ponte` `undefined`, `entrouNaSala`, `saiuDaSala`, `microfoneMudou(true)` e `aoPedirAlternarMicrofone(fn)` não lançam erro e não fazem nada; com ponte falsa, `entrouNaSala()` → `informarSala(true)`, `saiuDaSala()` → `informarSala(false)`, `microfoneMudou(true/false)` → `informarMicrofone(true/false)`, `aoPedirAlternarMicrofone(fn)` → repassa `fn`
- [ ] T036 [P] [US3] Testes em `tests/unit/desktop/atalho.test.js` para `acaoDoAtalho({ naSala })` (`naSala` → `"alternar"`, senão `"nada"`) e para `criarEstadoSala()` de `desktop/src/logica/estado-sala.js`: começa `{ naSala: false, microfone: false }`; `informarSala(true)` → numa sala com microfone `false`; `informarMicrofone(true)` numa sala → `true`; `informarMicrofone` fora de sala é ignorado; `informarSala(false)` e `reiniciar()` (nova página) voltam ao estado inicial; valores não booleanos são ignorados; ouvintes registrados com `aoMudar(fn)` são chamados só quando o estado muda — data-model.md "Estado na sala"

### Implementation for User Story 3

- [ ] T037 [P] [US3] Criar `public/js/ponte-desktop.js` com `criarPonteDesktop(ponte = globalThis.telaoDesktop)` conforme contracts/ponte-desktop.md (inerte sem ponte)
- [ ] T038 [US3] Em `public/js/app.js`: criar a ponte uma vez no módulo; chamar `entrouNaSala()` em `mostrarTelaSala`; `microfoneMudou(ligado)` no `aoMudar` do botão do microfone (junto do `sala.enviar` existente); `aoPedirAlternarMicrofone(() => microfone.botao.click())` ao montar a sala; `saiuDaSala()` em `encerrarConexao` e nas telas de erro da sala (`mostrarSalaInexistente`, `mostrarSalaCheia`, `mostrarErroComNovaTentativa`, `mostrarAviso`). Nenhuma mudança visível no navegador; testes de T01–T10 continuam passando
- [ ] T039 [P] [US3] Implementar `desktop/src/logica/atalho.js` (`acaoDoAtalho`) e `desktop/src/logica/estado-sala.js` (`criarEstadoSala`)
- [ ] T040 [US3] Preencher `desktop/src/preload.cjs`: só se `location.origin` for a origem de `ENDERECO_SITE` (recebida por `process.argv` via `webPreferences.additionalArguments` em `janela.js`), `contextBridge.exposeInMainWorld("telaoDesktop", Object.freeze({ informarSala, informarMicrofone, aoPedirAlternarMicrofone }))` com os canais IPC das Constantes; `aoPedirAlternarMicrofone` guarda só a última função
- [ ] T041 [US3] Em `desktop/src/principal.js`/`janela.js`: um `criarEstadoSala()` compartilhado; `ipcMain.on("telao:sala")` e `ipcMain.on("telao:microfone")` (só da janela principal) atualizam o estado; `did-start-navigation` do frame principal (navegação nova, não na mesma página) chama `reiniciar()`
- [ ] T042 [US3] Criar `desktop/src/atalho.js` com `configurarAtalho(janelaPrincipal, estadoSala)`: `globalShortcut.register(ATALHO_MICROFONE, …)`; se `acaoDoAtalho` der `"alternar"`, `webContents.send("telao:alternar-microfone")`; se `register` devolver `false`, `dialog.showMessageBox` com `atalhoOcupado` e `ok` (uma vez por abertura, FR-011); `estadoSala.aoMudar`: quando o microfone muda depois de um pedido do atalho (até 3 s), `new Notification({ title: "Telão", body: microfoneLigado | microfoneDesligado }).show()` (FR-012); `globalShortcut.unregisterAll()` em `will-quit`. Ligar em `principal.js`

**Checkpoint**: US3 completa — `npm test` passa; o atalho alterna o microfone com o app em segundo plano; no navegador nada mudou.

---

## Phase 6: User Story 4 - Ícone na bandeja do sistema (Priority: P3)

**Goal**: ícone com três estados, menu, fechar a janela numa sala mantém o app na bandeja.

**Independent Test**: quickstart §4 "US4" — ícone e menu, fechar numa sala e fora de sala, "Sair"
numa sala, ambiente sem bandeja.

**Depende de**: US3 (ponte e estado da sala, T037–T041).

### Tests for User Story 4 ⚠️

- [ ] T043 [P] [US4] Testes em `tests/unit/desktop/bandeja.test.js` para `estadoDaBandeja({ naSala, microfone })`: fora de sala → ícone `bandeja-fora.png`, dica `Telão`, menu `[abrir, entrarPeloLink, separador, sair]`; numa sala com microfone ligado → `bandeja-microfone-ligado.png`, dica `Telão · microfone ligado`, menu com item `desligarMicrofone`; desligado → `bandeja-microfone-desligado.png`, dica `Telão · microfone desligado`, item `ligarMicrofone` (itens identificados por um campo `acao` e com o texto de `TEXTOS`); e para `temBandeja({ plataforma, ambiente })`: `"win32"` → `true`; `"linux"` com `XDG_CURRENT_DESKTOP` `"GNOME"` → `false`; `"ubuntu:GNOME"`, `"KDE"`, `"X-Cinnamon"`, `"XFCE"` e vazio → `true` (research §6)
- [ ] T044 [P] [US4] Testes em `tests/unit/desktop/janela.test.js` para `acaoAoFecharJanela({ naSala, temBandeja, saindo })`: `saindo` → `"fechar"`; sem bandeja → `"fechar"`; fora de sala → `"fechar"`; numa sala com bandeja → `"esconder"` (FR-014)

### Implementation for User Story 4

- [ ] T045 [P] [US4] Implementar `desktop/src/logica/bandeja.js` (`estadoDaBandeja`, `temBandeja`) e `desktop/src/logica/janela.js` (`acaoAoFecharJanela`)
- [ ] T046 [US4] Criar `desktop/src/bandeja.js` com `configurarBandeja(janelaPrincipal, estadoSala)`: se `temBandeja({ plataforma: process.platform, ambiente: process.env.XDG_CURRENT_DESKTOP })`, cria o `Tray` e, a cada `estadoSala.aoMudar`, aplica `estadoDaBandeja` (imagem de `recursos/`, `setToolTip`, `setContextMenu` montado a partir das `acao`: `abrir` mostra e foca a janela, `entrarPeloLink` chama `abrirEntrarPeloLink`, `ligarMicrofone`/`desligarMicrofone` envia `telao:alternar-microfone`, `sair` sai do app); clique no ícone mostra a janela; devolve `{ temBandeja }`. Ligar em `principal.js`
- [ ] T047 [US4] Fechar e sair em `desktop/src/janela.js`/`principal.js`: flag `saindo` ligada em `before-quit` (inclui "Sair" do menu e da bandeja); no `close` da janela principal, `acaoAoFecharJanela({ naSala, temBandeja, saindo })` → `"esconder"`: `event.preventDefault()`, `janela.hide()` e, se `avisoPendente(preferencias, "bandeja")`, `Notification` com `avisoBandeja` e `marcarAviso`; `"fechar"`: deixa fechar (a página encerra e o WebSocket fecha: os outros veem a pessoa sair, T02). `window-all-closed` só sai quando não está escondida na bandeja (FR-014, FR-015)

**Checkpoint**: US4 completa — `npm test` passa; quickstart "US4" confere ícone, menu, fechar e sair.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T048 [P] Seção "App desktop (Windows e Linux)" no `README.md`: o que o app acrescenta, que é opcional, onde baixar (página de releases), limitações (Windows: aviso de editor desconhecido; Linux: sem som do computador; Wayland: seletor do sistema), como rodar em desenvolvimento (`cd desktop && npm install && npm start`, `TELAO_ENDERECO`) e como publicar uma versão (subir `version` em `desktop/package.json`, criar a tag `desktop-vX.Y.Z`)
- [ ] T049 [P] Conferir que todo texto do app está em `desktop/src/textos.js` (nenhuma string visível solta em `desktop/src/**/*.js` e `*.html` além dos que vêm de `TEXTOS`) e bate com contracts/ui-desktop.md (FR-021)
- [ ] T050 Rodar `npm test` e `npm run format:check` na raiz; corrigir o que falhar
- [ ] T051 Disparar `.github/workflows/desktop.yml` por `workflow_dispatch` e conferir que os dois jobs `construir` geram os três arquivos com os nomes das Constantes (SC-007)
- [ ] T052 Executar o roteiro manual completo do [quickstart.md](quickstart.md) §4 em Windows, Linux X11 e Linux Wayland, inclusive "Navegador (SC-008)", e anotar o resultado (e qualquer desvio) no PR

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências.
- **Foundational (Phase 2)**: depende do Setup; bloqueia todas as histórias.
- **US1 (Phase 3)** e **US2 (Phase 4)**: dependem só da Foundational; podem andar em paralelo.
- **US3 (Phase 5)**: depende da Foundational; a parte do site (T037–T038) é independente do resto.
- **US4 (Phase 6)**: depende da US3 (ponte e estado da sala) e usa `abrirEntrarPeloLink` da US1
  (T022).
- **Polish (Phase 7)**: depois das histórias desejadas.

### Within Each User Story

- Testes antes da implementação (devem falhar primeiro).
- Funções puras (`desktop/src/logica/`) antes dos módulos do processo principal que as usam.
- US2: T027 (verificação do eco) antes de tudo.
- `principal.js` é editado por T011, T024, T034, T041, T042, T046, T047: essas tarefas não rodam em
  paralelo entre si.

### Parallel Opportunities

- Setup: T003, T004, T005, T006 juntos depois de T001/T002.
- Foundational: T007 e T008 em paralelo com T010.
- US1: T012–T014 juntos; T015–T018, T021 e T025 juntos.
- US2: T028–T029 juntos; T030–T032 juntos.
- US3: T035–T036 juntos; T037 e T039 juntos.
- US4: T043–T044 juntos.

---

## Parallel Example: User Story 1

```text
# Testes juntos:
T012 tests/unit/desktop/link-sala.test.js
T013 tests/unit/desktop/carregamento.test.js
T014 tests/unit/desktop/versao.test.js

# Depois, implementação em arquivos diferentes:
T015 desktop/src/logica/link-sala.js
T016 desktop/src/logica/carregamento.js
T017 desktop/src/logica/versao.js
T018 desktop/src/erro/
T021 desktop/src/entrar-link/
T025 desktop/NOTAS-DA-VERSAO.md
```

## Parallel Example: User Story 2

```text
# Depois do T027:
T028 tests/unit/desktop/fontes.test.js
T029 tests/unit/desktop/captura.test.js
# Depois:
T030 desktop/src/logica/fontes.js
T031 desktop/src/logica/captura.js
T032 desktop/src/seletor/
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (Setup) e Phase 2 (Foundational).
2. Phase 3 (US1): app instalável, que abre o site, entra pelo link e gera os instaladores.
3. **Parar e validar** com o quickstart "US1": já dá para usar o Telão pelo app (com o seletor do
   Chromium).

### Incremental Delivery

1. Setup + Foundational → app abre o site.
2. US1 → instaladores e release (MVP).
3. US2 → seletor próprio e som no Windows (principal motivo do app).
4. US3 → ponte + atalho do microfone.
5. US4 → bandeja.
6. Polish → README, roteiro manual completo, release `desktop-v1.0.0`.

---

## Notes

- [P] = arquivos diferentes, sem dependência de tarefa incompleta.
- Não publicar uma release (`desktop-v*`) antes de concluir a US2: o principal motivo do app é o
  seletor/som.
- A versão do Electron fica fixada; atualizar o Electron é uma mudança própria, com o roteiro do
  quickstart de novo.
