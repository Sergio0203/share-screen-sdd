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
textos e janelas em [contracts/ui-desktop.md](contracts/ui-desktop.md) (chaves entre colchetes);
versão, workflow e release em [contracts/distribuicao.md](contracts/distribuicao.md). Nenhum texto
do app fora de `desktop/src/textos.js`, e o nome do app sempre por `TEXTOS.nomeApp` (nunca o
literal `"Telão"` em `.js`); nenhum texto novo no site. Dependências novas: só `electron` e
`electron-builder`, em `desktop/package.json` (`devDependencies`, versões exatas). Módulos de
`desktop/src/logica/` NÃO importam `electron` nem módulos `node:` com efeitos (só lógica; podem
importar `../textos.js`). Não mexer em `src/` (servidor). Após cada fase, `npm test` e
`npm run format:check` devem passar (na raiz).

**Atenção (Electron)**: sem `setDisplayMediaRequestHandler`, o Electron recusa todo
`getDisplayMedia`, e o site trata a recusa como cancelamento: o botão "Compartilhar tela" não faz
nada. Compartilhar a própria tela pelo app só funciona a partir da US2 (research §4).

### Constantes

```text
Endereço do site: https://share.sergiocesarjr.com.br (desenvolvimento: variável TELAO_ENDERECO)
Atalho: CommandOrControl+Shift+M (fixo; exibido como Ctrl+Shift+M)
Recursos do Chromium ligados: enable-features=GlobalShortcutsPortal (uma única opção enable-features)
Miniaturas do seletor: 320×180
Janela principal: 1280×800 inicial, mínimo 900×600, título TEXTOS.nomeApp
Formato do id de sala: /^[A-Za-z0-9_-]{22}$/ (src/ids.js)
Release mais nova: GET https://api.github.com/repos/Sergio0203/share-screen-sdd/releases/latest
  (Accept: application/vnd.github+json, sem token, tempo limite 5 s)
Tag de release: desktop-vX.Y.Z (versão inicial do app: 1.0.0)
Arquivos: Telao-X.Y.Z-Windows-instalador.exe, Telao-X.Y.Z-Linux.AppImage,
  Telao-X.Y.Z-Linux-Debian-Ubuntu.deb
Canais IPC: telao:sala, telao:microfone (página → app); telao:alternar-microfone (app → página);
  telao:entrar-link (janela "Entrar pelo link…" → app); telao:seletor-fontes,
  telao:seletor-escolha (seletor ↔ app)
Preferências: <userData>/preferencias.json
  { avisoBandejaMostrado, avisoWaylandMostrado, avisoAtalhoWaylandMostrado }
```

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: pacote `desktop/` isolado do servidor, textos e ícones

- [X] T001 Criar `desktop/package.json` com `"name": "telao-desktop"`, `"productName": "Telão"`, `"version": "1.0.0"`, `"description": "App desktop do Telão: compartilhe a tela com os amigos, com voz e câmera."`, `"author": { "name": "Sergio0203", "email": "Sergio0203@users.noreply.github.com" }`, `"homepage": "https://github.com/Sergio0203/share-screen-sdd"`, `"private": true`, `"type": "module"`, `"main": "src/principal.js"`, scripts `start` = `electron .` e `dist` = `electron-builder --publish never`, e `electron` e `electron-builder` em `devDependencies` (versões estáveis mais recentes, exatas, sem `^`); gerar `desktop/package-lock.json` com `npm install` dentro de `desktop/` (research §1, §2, §12)
- [X] T002 Configuração do electron-builder no campo `build` de `desktop/package.json`: `appId` `br.com.sergiocesarjr.telao`, `executableName` `telao`, `files` só `src/**` e `recursos/**`, `directories.output` `dist`; `win.target` `nsis` (x64) com `nsis.oneClick: false`, `nsis.allowToChangeInstallationDirectory: true`, `nsis.createDesktopShortcut: true`, `nsis.createStartMenuShortcut: true`, `nsis.shortcutName: "Telão"`, idioma do instalador pt-BR (`nsis.language: "1046"`), `win.artifactName` `Telao-${version}-Windows-instalador.${ext}`; `linux.target` `AppImage` e `deb` (x64), `linux.category` `Network`, `linux.maintainer` igual ao `author`, `appImage.artifactName` `Telao-${version}-Linux.${ext}`, `deb.artifactName` `Telao-${version}-Linux-Debian-Ubuntu.${ext}`; ícone `recursos/icone.png` (contracts/distribuicao.md)
- [X] T003 [P] Isolar `desktop/` do servidor: adicionar `desktop` ao `.dockerignore`; em `.github/workflows/build.yml` adicionar `paths-ignore: ["desktop/**"]` ao gatilho `push`; adicionar `desktop/dist/` ao `.gitignore` e ao `.prettierignore` (research §2)
- [X] T004 [P] Ícones em `desktop/recursos/`: `icone.png` (512×512, logo do Telão da T09 sobre o degradê vermelho/preto) e, em 32×32 com fundo transparente, `bandeja-fora.png`, `bandeja-microfone-ligado.png` e `bandeja-microfone-desligado.png` (o logo, com marca de microfone e de microfone cortado; visíveis em barra clara e escura). Gerados uma vez a partir do SVG do logo (ferramenta à escolha, nenhuma dependência nova) e commitados
- [X] T005 [P] Criar `desktop/src/config.js` exportando `ENDERECO_SITE` (`process.env.TELAO_ENDERECO` ou `https://share.sergiocesarjr.com.br`, sem `/` no fim) e `ATALHO_MICROFONE` (`"CommandOrControl+Shift+M"`) (research §3, §7)
- [X] T006 [P] Criar `desktop/src/textos.js` com um export `TEXTOS` congelado contendo exatamente as chaves de [contracts/ui-desktop.md](contracts/ui-desktop.md), com os textos de lá: `nomeApp`, `erroAbrirSite`, `tentarDeNovo`, `recarregar`, `sair`, `entrarPeloLink` (`"Entrar pelo link…"`, com reticências), `tituloEntrarPeloLink`, `coleOLink`, `entrar`, `cancelar`, `linkInvalido`, `tituloSeletor`, `grupoTelas`, `grupoJanelas`, `telaInteira`, `telaNumero(n)` (função → `"Tela n"`), `compartilhar`, `compartilharSom`, `avisoWindowsSemSom`, `avisoLinuxSemSom`, `avisoWayland` (texto único de escolha da tela + som), `entendi`, `abrirTelao`, `ligarMicrofone`, `desligarMicrofone`, `dicaBandejaFora`, `dicaBandejaLigado`, `dicaBandejaDesligado`, `avisoBandeja`, `microfoneLigado`, `microfoneDesligado`, `atalhoIndisponivel`, `avisoAtalhoWayland`, `ok`, `versaoNova` (`"Há uma versão nova do Telão."`, com ponto), `baixar`, `agoraNao`

**Checkpoint**: `cd desktop && npm install` funciona; `npm test` na raiz passa sem instalar nada em `desktop/`; a imagem Docker não muda.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: processo principal mínimo (uma instância, janela com o site), preferências e a
verificação do som no Windows — base de todas as histórias

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T007 [P] Testes em `tests/unit/desktop/avisos.test.js` para `desktop/src/logica/avisos.js`: `lerPreferencias(texto)` devolve `{ avisoBandejaMostrado: false, avisoWaylandMostrado: false, avisoAtalhoWaylandMostrado: false }` para texto ausente, JSON inválido, tipos errados ou campos faltando, e preserva `true` válidos; `avisoPendente(preferencias, "bandeja" | "wayland" | "atalhoWayland")` é `true` só se o campo correspondente é `false`; `marcarAviso(preferencias, qual)` devolve um objeto novo com o campo em `true` sem alterar o original
- [X] T008 [P] Implementar `desktop/src/logica/avisos.js` (`lerPreferencias`, `avisoPendente`, `marcarAviso`) — data-model.md "Preferências"
- [X] T009 Criar `desktop/src/preferencias.js`: lê `<app.getPath("userData")>/preferencias.json` com `lerPreferencias` (arquivo ausente = padrão) e grava com `writeFile` ao marcar um aviso; erros de gravação são ignorados (o pior caso é o aviso aparecer de novo)
- [X] T010 Criar `desktop/src/janela.js` com `criarJanelaPrincipal()`: `BrowserWindow` com as dimensões das Constantes e título `TEXTOS.nomeApp`, `autoHideMenuBar: false`, `webPreferences` com `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false` e `preload: desktop/src/preload.cjs` (único preload da janela; arquivo criado vazio aqui e preenchido na US3); carrega `ENDERECO_SITE`
- [X] T011 Criar `desktop/src/principal.js` (ponto de entrada): `app.requestSingleInstanceLock()` (sem a trava, `app.quit()`; no evento `second-instance`, mostrar, restaurar e focar a janela — FR-016); antes de `ready`, `app.commandLine.appendSwitch("lang", "pt-BR")`, `appendSwitch("ozone-platform-hint", "auto")` e `appendSwitch("enable-features", "GlobalShortcutsPortal")` — antes, confirmar na documentação/notas da versão fixada do Electron que o recurso `GlobalShortcutsPortal` existe (se não existir, não ligar e anotar em research §7) (research §5, §7, §13); no Windows, `app.setAppUserModelId("br.com.sergiocesarjr.telao")`; em `ready`, criar a janela principal; `window-all-closed` → `app.quit()`
- [X] T012 Verificar o eco do som do computador no **Windows 10 e no Windows 11** (research §4, decisão D1): (1) ler a documentação de `session.setDisplayMediaRequestHandler` da versão fixada do Electron e confirmar quais valores de `audio` ela aceita (`"loopback"`, `"loopbackWithMute"`, e se `"loopbackWithoutChrome"` existe); (2) com um tratador provisório em `desktop/src/captura.js` que responde `callback({ video: <primeira tela>, audio: <valor> })`, numa sala com um amigo falando e um vídeo tocando, compartilhar e conferir se o amigo ouve o vídeo **sem** ouvir a própria voz — testar `"loopback"` (desconfiar de que o Electron ignora o `restrictOwnAudio` do site) e `"loopbackWithoutChrome"` (se aceito). Registrar em research §4 o valor de `audio` que funciona e em quais versões/builds do Windows, ou que nenhum funciona; essa é a regra de `podeCompartilharSom` (T029/T031). Se nenhum funcionar, aplicar a D1: o som não é oferecido e o seletor mostra `avisoWindowsSemSom`; a US2 segue normalmente

**Checkpoint**: `cd desktop && npm start` abre o Telão implantado numa janela; abrir de novo só traz a janela para a frente; dá para criar uma sala, falar, ligar a câmera e assistir ao compartilhamento dos outros. Compartilhar a própria tela ainda não funciona (o botão não faz nada) até a US2. Regra do som no Windows registrada em research §4.

---

## Phase 3: User Story 1 - Instalar o app e usar o Telão numa janela própria (Priority: P1) 🎯 MVP

**Goal**: app instalável no Windows e no Linux, que abre o site, entra numa sala pelo link, mostra
erro claro sem internet, abre links externos no navegador e avisa de versão nova. Compartilhar a
própria tela fica para a US2.

**Independent Test**: quickstart §4 "US1": instalar pelos arquivos da release, criar sala, amigo no
navegador, voz/câmera/recados nos dois sentidos e assistir ao compartilhamento do amigo, app e
navegador como duas pessoas, "Entrar pelo link…", sem internet, mudança no site, versão nova.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T013 [P] [US1] Testes em `tests/unit/desktop/link-sala.test.js` para `caminhoDaSala(texto, enderecoSite)`: aceita `"<site>/sala/<id22>"`, com espaços nas pontas, com `/` no fim, com `?x=1` e `#y` (descartados) → `"/sala/<id22>"`; recusa (→ `null`) outra origem (`https://exemplo.com/sala/<id22>`, `http://` quando o site é `https://`, outro subdomínio), id com 21 ou 23 caracteres ou caractere fora de `[A-Za-z0-9_-]`, caminho `/`, `/sala/`, `/sala/<id>/extra`, texto vazio e texto que não é URL; e para `ehDoSite(url, enderecoSite)`: `true` para qualquer caminho da mesma origem, `false` para outra origem, para `file:` e para URLs inválidas
- [X] T014 [P] [US1] Testes em `tests/unit/desktop/carregamento.test.js` para `deveMostrarErro({ codigo, framePrincipal })`: `true` para erro de rede no frame principal (ex.: `-106` sem internet, `-105` nome não resolvido, `-102` conexão recusada); `false` para `-3` (navegação cancelada) e para qualquer erro fora do frame principal; e para `enderecoDaPaginaDeErro({ enderecoSite, texto, botao })`: devolve a query `site=…&texto=…&botao=…` com os três valores codificados (`URLSearchParams`)
- [X] T015 [P] [US1] Testes em `tests/unit/desktop/versao.test.js` para `versaoMaisNova(instalada, tag)`: `("1.0.0", "desktop-v1.0.1")`, `("1.0.0", "desktop-v1.1.0")`, `("1.9.0", "desktop-v1.10.0")`, `("1.0.0", "desktop-v2.0.0")` → `true`; mesma versão, versão menor, `"v1.2.0"`, `"desktop-v1.2"`, `"desktop-v1.2.0-beta.1"`, `null`, `undefined` e número → `false`

### Implementation for User Story 1

- [X] T016 [P] [US1] Implementar `desktop/src/logica/link-sala.js` (`caminhoDaSala`, `ehDoSite`) com `new URL` dentro de `try` — data-model.md "Link de sala"
- [X] T017 [P] [US1] Implementar `desktop/src/logica/carregamento.js` (`deveMostrarErro`, `enderecoDaPaginaDeErro`) — research §10
- [X] T018 [P] [US1] Implementar `desktop/src/logica/versao.js` (`versaoMaisNova`): tag só no formato `/^desktop-v(\d+)\.(\d+)\.(\d+)$/`, comparação número a número — contracts/distribuicao.md
- [X] T019 [P] [US1] Página de erro em `desktop/src/erro/` (`erro.html`, `erro.js`), **sem preload** (a janela principal só tem o preload da ponte): `erro.js` lê `site`, `texto` e `botao` de `new URLSearchParams(location.search)`, mostra o texto e o botão (`textContent`, nunca `innerHTML`) e, no clique, faz `location.href = site` só se `site` começar com `https://` ou, em desenvolvimento, com `http://localhost` ou `http://127.0.0.1`; visual escuro com vermelho como a T09, CSS no próprio HTML; `lang="pt-BR"` (contracts/ui-desktop.md "Erro ao abrir o site")
- [X] T020 [US1] Em `desktop/src/janela.js`: ao `did-fail-load` com `deveMostrarErro` verdadeiro, `janela.loadFile(erro/erro.html, { search: enderecoDaPaginaDeErro({ enderecoSite: ENDERECO_SITE, texto: TEXTOS.erroAbrirSite, botao: TEXTOS.tentarDeNovo }) })`; o "Tentar de novo" volta ao site pela própria página (FR-005), e `will-navigate` (T021) permite essa navegação porque o destino é do site
- [X] T021 [US1] Em `desktop/src/janela.js`: links externos (FR-017) — `webContents.setWindowOpenHandler` nega e, se `!ehDoSite`, chama `shell.openExternal`; `will-navigate` para fora do site cancela (`event.preventDefault()`) e abre no navegador padrão
- [X] T022 [P] [US1] Janela "Entrar pelo link…" em `desktop/src/entrar-link/` (`entrar-link.html`, `entrar-link.js`, `preload-entrar-link.cjs`): modal filha da principal, título `tituloEntrarPeloLink`, campo com rótulo `coleOLink` (foco ao abrir), botões `entrar`/`cancelar`, `Enter` entra e `Esc` cancela; o preload expõe `window.telaoLink = { textos, entrar(texto) → Promise<boolean>, cancelar() }` via `ipcRenderer.invoke("telao:entrar-link", texto)` (os textos chegam do processo principal por `additionalArguments`); se a resposta é `false`, mostra `linkInvalido` abaixo do campo
- [X] T023 [US1] Criar `desktop/src/entrar-link.js` (processo principal) com `abrirEntrarPeloLink(janelaPrincipal)`: abre a janela do T022 (uma por vez); trata `telao:entrar-link` com `caminhoDaSala(texto, ENDERECO_SITE)` → se válido, `janelaPrincipal.loadURL(ENDERECO_SITE + caminho)`, mostra a principal, fecha o modal e responde `true`; senão responde `false` (FR-004)
- [X] T024 [US1] Menu da janela em `desktop/src/janela.js` (`Menu.setApplicationMenu`): um menu com rótulo `TEXTOS.nomeApp` e os itens `entrarPeloLink` (chama `abrirEntrarPeloLink`), `recarregar` (`CmdOrCtrl+R`, recarrega a página, ou carrega o site se estiver na página de erro) e `sair` (`CmdOrCtrl+Q`, `app.quit()`) — contracts/ui-desktop.md
- [X] T025 [US1] Criar `desktop/src/versao.js` com `verificarVersaoNova(janelaPrincipal)`: `fetch` da Constante com o cabeçalho `Accept: application/vnd.github+json` e `AbortSignal.timeout(5000)`; com status 200 e `versaoMaisNova(app.getVersion(), json.tag_name)`, `dialog.showMessageBox` com título `nomeApp`, mensagem `versaoNova` e botões `baixar`/`agoraNao`; `baixar` → `shell.openExternal(json.html_url)`; qualquer erro → nada (FR-020). Premissa (research §11): o repositório só publica releases do app. Chamar uma vez em `principal.js` após criar a janela
- [X] T026 [P] [US1] Criar `desktop/NOTAS-DA-VERSAO.md` em pt-BR (FR-019): qual arquivo baixar (Windows → `.exe`; Debian/Ubuntu → `.deb`; outros Linux → `.AppImage`); Windows: aviso "O Windows protegeu o computador"/"editor desconhecido" é esperado porque o app não tem certificado pago — clicar em "Mais informações" e "Executar assim mesmo"; Windows: o som do computador só vai junto com a tela onde o Windows permitir tirar dele as vozes da sala (resultado do T012; onde não permitir, vai só a imagem e o seletor avisa); Linux: o som do computador não vai junto com a tela; Wayland: a escolha da tela é feita pela janela do próprio Linux e o atalho `Ctrl+Shift+M` pode não funcionar com o Telão em segundo plano (o botão da sala sempre funciona); `.AppImage`: dar permissão de execução (Propriedades → "Permitir executar como programa" ou `chmod +x`); o app e o navegador contam como duas pessoas na sala; o app é opcional e o site continua funcionando no navegador
- [X] T027 [US1] Criar `.github/workflows/desktop.yml` (contracts/distribuicao.md): gatilhos `push.tags: ["desktop-v*"]` e `workflow_dispatch`; job `construir` em matriz `windows-latest` e `ubuntu-latest` com `actions/checkout@v4`, `actions/setup-node@v4` (Node 22, cache npm de `desktop/package-lock.json`), passo que falha se a tag (`github.ref_name` sem `desktop-v`) for diferente da `version` de `desktop/package.json` (só quando disparado por tag), `npm ci` e `npm run dist` em `desktop/`, e `actions/upload-artifact@v4` (nome por sistema) com um padrão por linha no `path` — `desktop/dist/Telao-*.exe`, `desktop/dist/Telao-*.AppImage`, `desktop/dist/Telao-*.deb` (o upload não expande `{}`) — e `if-no-files-found: ignore`; job `publicar` (`needs: construir`, só em tag, `permissions: contents: write`) com `actions/checkout@v4`, `actions/download-artifact@v4` (todos os artefatos numa pasta) e `gh release create "$GITHUB_REF_NAME" --title "Telão <versão>" --notes-file desktop/NOTAS-DA-VERSAO.md <arquivos>` usando `GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`

**Checkpoint**: US1 completa — `npm test` passa; o app abre o site, entra por link, mostra erro sem internet, abre links externos no navegador e avisa versão nova. (A montagem dos instaladores pelo workflow é conferida no T051.)

---

## Phase 4: User Story 2 - Escolher a tela ou janela com miniaturas e levar o som do computador (Priority: P1)

**Goal**: compartilhar pelo app, com seletor próprio com miniaturas, som do computador no Windows
onde permitido (sem eco), aviso no Linux e seletor do sistema no Wayland.

**Independent Test**: quickstart §4 "US2" no Windows 10, Windows 11, Linux X11 e Linux Wayland.

**Depende de**: T012 (regra do som no Windows registrada em research §4).

### Tests for User Story 2 ⚠️

- [X] T028 [P] [US2] Testes em `tests/unit/desktop/fontes.test.js` para `agruparFontes(fontes, idPropria)` (entrada no formato `{ id, name, thumbnailVazia, miniatura, icone }` já convertido pelo processo principal): `screen:*` vão para `telas` e `window:*` para `janelas`, na ordem recebida; uma tela só → nome `TEXTOS.telaInteira`; várias → `TEXTOS.telaNumero(1)`, `TEXTOS.telaNumero(2)`…; a fonte com `id === idPropria` some; janelas com nome vazio somem; `thumbnailVazia` → `miniatura: null` mantendo `icone`; sem janelas → `janelas: []` — data-model.md "Fonte de compartilhamento"
- [X] T029 [P] [US2] Testes em `tests/unit/desktop/captura.test.js` para `podeCompartilharSom({ plataforma, versaoSistema })` conforme a regra registrada no T012 (`"linux"` → sempre `false`; os casos do Windows saem do resultado do T012: ex. por build mínimo, ou sempre `false` se nenhum valor de `audio` funcionou); `respostaDaCaptura({ plataforma, somPermitido, escolha })`: `escolha: null` → `{ cancelar: true }`; `"win32"` + `somPermitido` + `comSom: true` → `{ id, comSom: true }`; `"win32"` + `somPermitido` + `comSom: false` → `{ id, comSom: false }`; `"win32"` sem `somPermitido` + `comSom: true` → `{ id, comSom: false }`; `"linux"` + `comSom: true` → `{ id, comSom: false }`; e `usarSeletorDoSistema({ plataforma, tipoSessao })`: `true` só para `"linux"` + `"wayland"` — data-model.md "Escolha no seletor"

### Implementation for User Story 2

- [X] T030 [P] [US2] Implementar `desktop/src/logica/fontes.js` (`agruparFontes`) usando `TEXTOS.telaInteira`/`TEXTOS.telaNumero(n)` (importar de `../textos.js`)
- [X] T031 [P] [US2] Implementar `desktop/src/logica/captura.js` (`podeCompartilharSom`, `respostaDaCaptura`, `usarSeletorDoSistema`)
- [X] T032 [P] [US2] Seletor em `desktop/src/seletor/` (`seletor.html`, `seletor.css`, `seletor.js`, `preload-seletor.cjs`) conforme contracts/ui-desktop.md: título `tituloSeletor`; grupos `grupoTelas`/`grupoJanelas` (grupo vazio escondido) em grade de cartões com miniatura (ou ícone, ou só o nome) e nome cortado com reticências; caixa `compartilharSom` marcada só quando o processo principal informa `somPermitido`; aviso `avisoWindowsSemSom` no Windows sem `somPermitido`; aviso `avisoLinuxSemSom` no Linux (X11); botões `compartilhar` (desabilitado até escolher) e `cancelar`; clique seleciona, duplo clique compartilha, `Esc` cancela, setas/Tab navegáveis; o preload expõe `window.telaoSeletor = { aoReceberFontes(funcao), escolher({ id, comSom }), cancelar() }` (canais `telao:seletor-fontes`, que também leva `textos`, `plataforma` e `somPermitido`, e `telao:seletor-escolha`); visual da T09; `lang="pt-BR"`
- [X] T033 [US2] Implementar `desktop/src/captura.js` (substitui o provisório do T012) com `configurarCaptura(janelaPrincipal, preferencias)`: `session.defaultSession.setDisplayMediaRequestHandler(tratador)`; se `usarSeletorDoSistema`, mostra uma vez `avisoWayland` (texto único de escolha da tela + som; `dialog.showMessageBox` com título `nomeApp` e botão `entendi`; marca `avisoWaylandMostrado`), chama `desktopCapturer.getSources({ types: ["screen"] })` (só telas, para o portal abrir uma vez; o que o portal oferece é anotado no quickstart, passo L) e responde `{ video: <primeira fonte> }` sem som (lista vazia → `callback({})`); senão busca as fontes (`types: ["screen", "window"]`, `thumbnailSize` 320×180, `fetchWindowIcons: true`), converte miniaturas/ícones com `toDataURL()`, agrupa com `agruparFontes(fontes, janelaPrincipal.getMediaSourceId())`, calcula `somPermitido = podeCompartilharSom({ plataforma: process.platform, versaoSistema: os.release() })`, abre o seletor como janela modal filha com título `nomeApp` (uma por vez; fechar a janela = cancelar) e responde segundo `respostaDaCaptura`: `{ video: fonte, audio: <valor registrado no T012> }` com som, `{ video: fonte }` sem som, `callback({})` ao cancelar (research §4, §5)
- [X] T034 [US2] Ligar `configurarCaptura` em `desktop/src/principal.js` após criar a janela principal

**Checkpoint**: US2 completa — `npm test` passa; quickstart "US2" confere seletor, som sem eco onde permitido (Windows 10 e 11), aviso do Windows sem som, aviso no Linux e Wayland.

---

## Phase 5: User Story 3 - Ligar e desligar o microfone com o app em segundo plano (Priority: P2)

**Goal**: ponte site ↔ app e atalho global `Ctrl+Shift+M` com aviso do sistema.

**Independent Test**: quickstart §4 "US3" — atalho com jogo em tela cheia, fora de sala, atalho
indisponível, aviso do Wayland; navegador sem mudança.

### Tests for User Story 3 ⚠️

- [X] T035 [P] [US3] Testes em `tests/unit/ponte-desktop.test.js` para `criarPonteDesktop(ponte)` (contracts/ponte-desktop.md): com `ponte` `undefined`, `entrouNaSala`, `saiuDaSala`, `microfoneMudou(true)` e `aoPedirAlternarMicrofone(fn)` não lançam erro e não fazem nada; com ponte falsa, `entrouNaSala()` → `informarSala(true)`, `saiuDaSala()` → `informarSala(false)`, `microfoneMudou(true/false)` → `informarMicrofone(true/false)`, `aoPedirAlternarMicrofone(fn)` → repassa `fn`
- [X] T036 [P] [US3] Testes em `tests/unit/desktop/atalho.test.js` para `acaoDoAtalho({ naSala })` (`naSala` → `"alternar"`, senão `"nada"`) e `avisosDoAtalho({ registrado, wayland, preferencias })`: `registrado: false` → inclui `"atalhoIndisponivel"`; `wayland` com `avisoAtalhoWaylandMostrado: false` → inclui `"atalhoWayland"` seja qual for `registrado`; `wayland` com o aviso já mostrado → não inclui; fora do Wayland e registrado → lista vazia
- [X] T037 [P] [US3] Testes em `tests/unit/desktop/estado-sala.test.js` para `criarEstadoSala()` de `desktop/src/logica/estado-sala.js`: começa `{ naSala: false, microfone: false }`; `informarSala(true)` → numa sala com microfone `false`; `informarMicrofone(true)` numa sala → `true`; `informarMicrofone` fora de sala é ignorado; `informarSala(false)` e `reiniciar()` (nova página) voltam ao estado inicial; valores não booleanos são ignorados; ouvintes registrados com `aoMudar(fn)` são chamados só quando o estado muda — data-model.md "Estado na sala"

### Implementation for User Story 3

- [X] T038 [P] [US3] Criar `public/js/ponte-desktop.js` com `criarPonteDesktop(ponte = globalThis.telaoDesktop)` conforme contracts/ponte-desktop.md (inerte sem ponte)
- [X] T039 [US3] Em `public/js/app.js`: criar a ponte uma vez no módulo; chamar `entrouNaSala()` em `mostrarTelaSala`; `microfoneMudou(ligado)` no `aoMudar` do botão do microfone (junto do `sala.enviar` existente); `aoPedirAlternarMicrofone(() => microfone.botao.click())` ao montar a sala; `saiuDaSala()` dentro de `encerrarMidia()` (saída comum a fechar a conexão, erro da sala, `encerrarConexao` e `pagehide`). Nenhuma mudança visível no navegador; testes de T01–T10 continuam passando
- [X] T040 [P] [US3] Implementar `desktop/src/logica/atalho.js` (`acaoDoAtalho`, `avisosDoAtalho`) e `desktop/src/logica/estado-sala.js` (`criarEstadoSala`)
- [X] T041 [US3] Preencher `desktop/src/preload.cjs`: só se `location.origin` for a origem de `ENDERECO_SITE` (recebida por `process.argv` via `webPreferences.additionalArguments` em `janela.js`), `contextBridge.exposeInMainWorld("telaoDesktop", Object.freeze({ informarSala, informarMicrofone, aoPedirAlternarMicrofone }))` com os canais IPC das Constantes; `aoPedirAlternarMicrofone` guarda só a última função; na página de erro (`file:`) não expõe nada
- [X] T042 [US3] Em `desktop/src/principal.js`/`janela.js`: um `criarEstadoSala()` compartilhado; `ipcMain.on("telao:sala")` e `ipcMain.on("telao:microfone")` (só da janela principal) atualizam o estado; `did-start-navigation` do frame principal (navegação nova, não na mesma página) chama `reiniciar()`
- [X] T043 [US3] Criar `desktop/src/atalho.js` com `configurarAtalho(janelaPrincipal, estadoSala, preferencias)`: `registrado = globalShortcut.register(ATALHO_MICROFONE, …)`; ao apertar, se `acaoDoAtalho` der `"alternar"`, `webContents.send("telao:alternar-microfone")`; mostra, em sequência, as caixas de `avisosDoAtalho({ registrado, wayland: process.env.XDG_SESSION_TYPE === "wayland", preferencias })` com título `nomeApp` e botão `ok`: `atalhoIndisponivel` (uma vez a cada abertura, FR-011) e `avisoAtalhoWayland` (marca `avisoAtalhoWaylandMostrado`, FR-011a); `estadoSala.aoMudar`: quando o microfone muda até 3 s depois de um pedido do atalho, `new Notification({ title: TEXTOS.nomeApp, body: microfoneLigado | microfoneDesligado }).show()` (FR-012); `globalShortcut.unregisterAll()` em `will-quit`. Ligar em `principal.js`

**Checkpoint**: US3 completa — `npm test` passa; o atalho alterna o microfone com o app em segundo plano; no navegador nada mudou.

---

## Phase 6: User Story 4 - Ícone na bandeja do sistema (Priority: P3)

**Goal**: ícone com três estados, menu, fechar a janela numa sala mantém o app na bandeja.

**Independent Test**: quickstart §4 "US4" — ícone e menu, fechar numa sala e fora de sala, "Sair"
numa sala, ambiente sem bandeja.

**Depende de**: US3 (ponte e estado da sala, T038–T042) e US1 (`abrirEntrarPeloLink`, T023).

### Tests for User Story 4 ⚠️

- [X] T044 [P] [US4] Testes em `tests/unit/desktop/bandeja.test.js` para `estadoDaBandeja({ naSala, microfone })`: fora de sala → ícone `bandeja-fora.png`, dica `TEXTOS.dicaBandejaFora`, menu `[abrir, entrarPeloLink, separador, sair]`; numa sala com microfone ligado → `bandeja-microfone-ligado.png`, dica `TEXTOS.dicaBandejaLigado`, menu com item `desligarMicrofone`; desligado → `bandeja-microfone-desligado.png`, dica `TEXTOS.dicaBandejaDesligado`, item `ligarMicrofone` (itens identificados por um campo `acao` e com o texto de `TEXTOS`); e para `temBandeja({ plataforma, ambiente })`: `"win32"` → `true`; `"linux"` com `XDG_CURRENT_DESKTOP` `"GNOME"` → `false`; `"ubuntu:GNOME"`, `"KDE"`, `"X-Cinnamon"`, `"XFCE"` e vazio → `true` (research §6)
- [X] T045 [P] [US4] Testes em `tests/unit/desktop/janela.test.js` para `acaoAoFecharJanela({ naSala, temBandeja, saindo })`: `saindo` → `"fechar"`; sem bandeja → `"fechar"`; fora de sala → `"fechar"`; numa sala com bandeja → `"esconder"` (FR-014)

### Implementation for User Story 4

- [X] T046 [P] [US4] Implementar `desktop/src/logica/bandeja.js` (`estadoDaBandeja`, `temBandeja`) e `desktop/src/logica/janela.js` (`acaoAoFecharJanela`)
- [X] T047 [US4] Criar `desktop/src/bandeja.js` com `configurarBandeja(janelaPrincipal, estadoSala)`: se `temBandeja({ plataforma: process.platform, ambiente: process.env.XDG_CURRENT_DESKTOP })`, cria o `Tray` e, a cada `estadoSala.aoMudar`, aplica `estadoDaBandeja` (imagem de `recursos/`, `setToolTip`, `setContextMenu` montado a partir das `acao`: `abrir` mostra e foca a janela, `entrarPeloLink` chama `abrirEntrarPeloLink`, `ligarMicrofone`/`desligarMicrofone` envia `telao:alternar-microfone`, `sair` sai do app); clique no ícone mostra a janela; devolve `{ temBandeja }`. Ligar em `principal.js`
- [X] T048 [US4] Fechar e sair em `desktop/src/janela.js`/`principal.js`: flag `saindo` ligada em `before-quit` (inclui "Sair" do menu e da bandeja); no `close` da janela principal, `acaoAoFecharJanela({ naSala, temBandeja, saindo })` → `"esconder"`: `event.preventDefault()`, `janela.hide()` e, se `avisoPendente(preferencias, "bandeja")`, `Notification` com título `nomeApp` e corpo `avisoBandeja`, e `marcarAviso`; `"fechar"`: deixa fechar (a página encerra e o WebSocket fecha: os outros veem a pessoa sair, T02). `window-all-closed` só sai quando não está escondida na bandeja (FR-014, FR-015)

**Checkpoint**: US4 completa — `npm test` passa; quickstart "US4" confere ícone, menu, fechar e sair.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T049 [P] Seção "App desktop (Windows e Linux)" no `README.md`: o que o app acrescenta, que é opcional, onde baixar (página de releases), limitações (Windows: aviso de editor desconhecido e som do computador só onde o sistema permitir; Linux: sem som do computador; Wayland: seletor do sistema e atalho que pode não funcionar em segundo plano; app e navegador contam como duas pessoas), como rodar em desenvolvimento (`cd desktop && npm install && npm start`, `TELAO_ENDERECO`) e como publicar uma versão (subir `version` em `desktop/package.json`, criar a tag `desktop-vX.Y.Z`)
- [X] T050 [P] Conferir que todo texto do app está em `desktop/src/textos.js` (nenhuma string visível solta em `desktop/src/**/*.js` e `*.html`, nenhum literal `"Telão"` em `.js` fora de `textos.js`) e que as chaves e os textos batem com contracts/ui-desktop.md (FR-021)
- [ ] T051 **Pendente (manual)**: exige push; passo 0 do [roteiro-teste-manual.md](roteiro-teste-manual.md). Disparar `.github/workflows/desktop.yml` por `workflow_dispatch` e conferir que os dois jobs `construir` geram os três arquivos com os nomes das Constantes, inclusive o `.deb` (SC-007)
- [X] T052 Rodar `npm test` e `npm run format:check` na raiz; corrigir o que falhar
- [ ] T053 **Pendente (manual)**: seguir o [roteiro-teste-manual.md](roteiro-teste-manual.md). Executar o roteiro manual completo do [quickstart.md](quickstart.md) §4 em Windows 10, Windows 11, Linux X11 e Linux Wayland, inclusive "Navegador (SC-008)", e anotar o resultado (e qualquer desvio) no PR

---

## Phase 8: Som do Windows "como o Discord" (US2, FR-007, FR-007a, SC-005; 2026-12-21)

**Goal**: no Windows 10 2004+, da janela vai só o som do programa e da tela inteira vai o som do
computador sem o Telão, por captura de som por processo (research §15).

**Independent Test**: roteiro manual §1.2 e §2 (janela de vídeo, tela inteira, Windows sem
suporte); `npm test` cobre as regras puras.

### Tests ⚠️

- [X] T054 [P] [US2] Testes em `tests/unit/desktop/som-windows.test.js`: `regraDoSomWindows` (ausente/`processo` → `{ permitido: true, modo: "processo", buildMinimo: 19041 }`; `loopback` → modo `loopback`; `nenhum` → `permitido: false`; valor desconhecido → padrão); `hwndDaFonte` (`"window:132456:0"` → `132456`; `"screen:0:0"`, `"window:abc:0"`, `""` → `null`); `alvoDoSom` (tela → excluir `pidDoApp`; janela com PID → incluir; janela com PID 0/ausente → `null`; id desconhecido → `null`); `podeCompartilharSom` com a regra nova: build 19041 sim, 18363 não
- [X] T055 [P] [US2] Testes em `tests/unit/som-desktop.test.js` para `pcm16ParaCanais` (separa esquerdo/direito, escala −32768…32767 para −1…~1, buffer vazio e quadro incompleto) e `criarSomDoDesktop` com ponte e fábrica de áudio falsas (sem som → `null`; com som → faixa e PCM repassado; `parar` chama `pararSomDaTela` e fecha o contexto)
- [X] T056 [P] [US2] Testes em `tests/unit/ponte-desktop.test.js` para `somDaTela`/`pararSomDaTela` (sem ponte → `false`/nada) e em `tests/unit/midia.test.js`: tela sem som pede `somExtraDaTela` e publica a faixa como `FONTES.somTela`; tela com som não pede; parar chama `aoPararTela`

### Implementation

- [X] T057 [P] [US2] `desktop/src/logica/som-windows.js` (`regraDoSomWindows`, `hwndDaFonte`, `alvoDoSom`); `desktop/src/config.js` passa a montar `SOM_DO_COMPUTADOR_WINDOWS` com `regraDoSomWindows(process.env.TELAO_SOM_WINDOWS)`
- [X] T058 [P] [US2] `public/js/som-desktop.js` (`pcm16ParaCanais`, `criarSomDoDesktop(ponte, { criarContexto })`) e `public/js/som-desktop-processador.js` (AudioWorkletProcessor `telao-som`; fila em `public/js/fila-de-som.js`: junta ~40 ms, teto ~120 ms, silêncio quando vazia)
- [X] T059 [US2] `public/js/ponte-desktop.js` (`somDaTela`, `pararSomDaTela`), `public/js/midia.js` (opções `somExtraDaTela` e `aoPararTela`) e `public/js/app.js` (liga `criarSomDoDesktop(ponteDesktop)` em `criarMidia`)
- [X] T060 [US2] `desktop/package.json`: `optionalDependencies` exatas `loopback-capture` 5.0.0 e `koffi` 3.4.1; `build.asarUnpack: ["**/*.node"]` e `build.npmRebuild: false`; atualizar `package-lock.json`
- [X] T061 [US2] `desktop/src/som-windows.js`: `pidDaJanela(hwnd)` (koffi + `GetWindowThreadProcessId`), `prepararSom(fonteId)` (guarda o alvo pendente), canais `telao:som-iniciar`/`telao:som-parar` (só do frame principal da janela principal), envio de `telao:som-pcm`, parada em `did-navigate`, `closed` e `will-quit`; falhas → notificação `somNaoCaptado` (FR-007a). Módulos nativos carregados com `import()` só no Windows
- [X] T062 [US2] `desktop/src/captura.js`: no modo `processo`, responder só com o vídeo e preparar o som; no modo `loopback`, `audio: "loopback"` como antes. `desktop/src/preload.cjs`: `somDaTela`/`pararSomDaTela`. `desktop/src/janela.js`: `autoplayPolicy: "no-user-gesture-required"`. `desktop/src/textos.js`: `somNaoCaptado`
- [X] T063 [US2] `.github/workflows/desktop.yml`: passo no Windows que confere os `.node` do `loopback-capture` e do `koffi` em `dist/win-unpacked/resources/app.asar.unpacked`
- [X] T064 [US2] `specs/011-app-desktop/roteiro-teste-manual.md` (som da janela, da tela, Windows sem suporte, plano B, falha), `desktop/NOTAS-DA-VERSAO.md`, `README.md`
- [X] T065 Rodar `npm test` e `npm run format:check`
- [X] T067 [US2] Revisão do som (research §15, "Revisão do som"): descartar o som pendente a cada pedido (`criarSomPendente`); `vcruntime140.dll` junto do `.node` no pacote do Windows; `somFalhou` (FR-007a); fila de ~40/120 ms (`public/js/fila-de-som.js`); ponte de som só no Windows; módulos do Windows fora do pacote do Linux; `koffi` 3.4.1; carga dos módulos no `telao.exe` pelo CI; roteiro com Windows Sandbox, site no ar e travamento ao iniciar
- [ ] T066 **Pendente (manual)**:: roteiro §1.2 e §2 no Windows 10 22H2 e no Windows 11

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências.
- **Foundational (Phase 2)**: depende do Setup; bloqueia todas as histórias. O T012 (verificação do
  som) depende de T010–T011 e precisa de um Windows 10 e um Windows 11.
- **US1 (Phase 3)** e **US2 (Phase 4)**: dependem só da Foundational; podem andar em paralelo.
- **US3 (Phase 5)**: depende da Foundational; a parte do site (T038–T039) é independente do resto.
- **US4 (Phase 6)**: depende da US3 (ponte e estado da sala) e usa `abrirEntrarPeloLink` da US1
  (T023).
- **Polish (Phase 7)**: depois das histórias desejadas.

### Within Each User Story

- Testes antes da implementação (devem falhar primeiro).
- Funções puras (`desktop/src/logica/`) antes dos módulos do processo principal que as usam.
- `principal.js` é editado por T011, T012, T025, T034, T042, T043, T047, T048: essas tarefas não rodam em
  paralelo entre si. `janela.js` é editado por T010, T020, T021, T024, T041, T042, T048.

### Parallel Opportunities

- Setup: T003, T004, T005, T006 juntos depois de T001/T002.
- Foundational: T007 e T008 em paralelo com T010.
- US1: T013–T015 juntos; T016–T019, T022 e T026 juntos.
- US2: T028–T029 juntos; T030–T032 juntos.
- US3: T035–T037 juntos; T038 e T040 juntos.
- US4: T044–T045 juntos.

---

## Parallel Example: User Story 1

```text
# Testes juntos:
T013 tests/unit/desktop/link-sala.test.js
T014 tests/unit/desktop/carregamento.test.js
T015 tests/unit/desktop/versao.test.js

# Depois, implementação em arquivos diferentes:
T016 desktop/src/logica/link-sala.js
T017 desktop/src/logica/carregamento.js
T018 desktop/src/logica/versao.js
T019 desktop/src/erro/
T022 desktop/src/entrar-link/
T026 desktop/NOTAS-DA-VERSAO.md
```

## Parallel Example: User Story 2

```text
# Testes juntos:
T028 tests/unit/desktop/fontes.test.js
T029 tests/unit/desktop/captura.test.js
# Depois:
T030 desktop/src/logica/fontes.js
T031 desktop/src/logica/captura.js
T032 desktop/src/seletor/
```

---

## Implementation Strategy

### MVP First (User Stories 1 e 2)

1. Phase 1 (Setup) e Phase 2 (Foundational, com a verificação do som no Windows).
2. Phase 3 (US1): app instalável, que abre o site, entra pelo link e gera os instaladores; já dá
   para falar, ligar a câmera, mandar recados e assistir ao compartilhamento dos outros.
3. Phase 4 (US2): compartilhar a própria tela pelo app. Sem ela, o botão "Compartilhar tela" do app
   não faz nada (o Electron recusa a captura sem o tratador), então o MVP publicável é US1 + US2.
4. **Parar e validar** com o quickstart "US1" e "US2".

### Incremental Delivery

1. Setup + Foundational → app abre o site; regra do som definida.
2. US1 → instaladores e release (ainda sem compartilhar pelo app).
3. US2 → seletor próprio e som no Windows: primeira release publicável (`desktop-v1.0.0`).
4. US3 → ponte + atalho do microfone.
5. US4 → bandeja.
6. Polish → README, conferência dos instaladores, roteiro manual completo.

---

## Notes

- [P] = arquivos diferentes, sem dependência de tarefa incompleta.
- Não publicar uma release (`desktop-v*`) antes de concluir a US2: sem ela, o app não compartilha a
  tela.
- A versão do Electron fica fixada; atualizar o Electron é uma mudança própria, com o T012 e o
  roteiro do quickstart de novo.

---

## Phase 9: Atualização automática e botão "Baixar o app" (FR-020, FR-022; 2026-12-21)

**Goal**: o app se atualiza sozinho no Windows e no AppImage sem interromper quem está numa sala;
o site oferece o app a quem está num computador com Windows ou Linux (research §16).

**Independent Test**: roteiro manual "Atualização" e "Botão no site"; `npm test` cobre as regras.

- [X] T068 [P] Testes em `tests/unit/desktop/atualizacao.test.js`: `modoDeAtualizacao` (Windows empacotado → `automatica`; AppImage → `automatica`; `.deb` → `aviso`; não empacotado → `aviso`; Linux sem AppImage nem tipo → `aviso`) e `deveAvisarAtualizacao` (fora de sala e versão nova → sim; numa sala → não; versão já perguntada → não; sem versão baixada → não)
- [X] T069 [P] Testes em `tests/unit/baixar-app.test.js` para `deveMostrarBaixarApp`: Windows (Chrome, Edge, Firefox) e Linux (Chrome, Firefox) → sim; Android (traz "Linux"), iPhone, iPad, macOS, ChromeOS, `userAgentData.mobile` e dentro do app → não
- [X] T070 [P] `desktop/src/logica/atualizacao.js` e `public/js/baixar-app.js`
- [X] T071 `desktop/src/atualizacao.js` (`configurarAtualizacao(janela, estadoSala)` com `electron-updater`) e `desktop/src/principal.js` (atualização automática ou aviso, um só); `desktop/src/textos.js`: `atualizacaoPronta`, `atualizacaoDetalhe`, `reiniciarAgora`, `depois`
- [X] T072 `desktop/package.json`: `electron-updater` 6.8.11 em `dependencies`, `build.publish` (github), `version` 1.1.0; lockfile
- [X] T073 Site: `public/js/app.js` (link "Baixar o app" na tela inicial), `public/js/textos.js` (`baixarApp`), `public/js/icones.js` (`baixar`) e `public/estilos.css` (`.baixar-app`)
- [X] T074 `.github/workflows/desktop.yml`: enviar `latest*.yml` e `*.blockmap`; conferir `app-update.yml` e que cada arquivo citado nos `.yml` existe com o mesmo nome; `publicar` cria rascunho e só depois marca como latest
- [X] T075 Roteiro manual (atualização 1.1.0 → 1.1.1 dentro e fora de uma sala, Windows e AppImage; `.deb`; do 1.0.0; botão no site), `desktop/NOTAS-DA-VERSAO.md`, `README.md`
- [X] T076 `npm test` e `npm run format:check`
- [ ] T077 **Pendente (manual)**: roteiro "Atualização" e "Botão no site"
