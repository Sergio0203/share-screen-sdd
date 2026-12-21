# Implementation Plan: T11 · App desktop para Windows e Linux

**Branch**: `011-app-desktop` | **Date**: 2026-12-21 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/011-app-desktop/spec.md`

## Summary

Um app desktop opcional, para Windows e Linux, que abre o site implantado do Telão numa janela
própria e acrescenta só o que o navegador não dá: seletor próprio de tela/janela com miniaturas e
som do computador no Windows, atalho global `Ctrl+Shift+M` para o microfone, ícone na bandeja e
"Entrar pelo link…". O site, o servidor e a imagem Docker não mudam, exceto uma ponte pequena no
site que só age dentro do app.

Abordagem: **Electron** + **electron-builder** numa pasta própria, `desktop/` (research §1, §2). O
app carrega `https://share.sergiocesarjr.com.br` (§3). O pedido de captura do site é interceptado
no processo principal, que mostra o seletor do Telão e responde com a fonte e, no Windows, o som do
computador "como o Discord" no Windows 10 2004+: da janela, só o som do programa; da tela, o
computador sem o próprio Telão (captura de som por processo do WASAPI pelo módulo
`loopback-capture`, entregue ao site como faixa de áudio comum pela ponte, §15); no Windows
anterior, só a imagem, com aviso; no Linux, sem som, e no Wayland pelo seletor do sistema (§5). Sem esse tratador o Electron
recusa todo compartilhamento, por isso compartilhar pelo app entra com a US2. A
bandeja e o atalho espelham o estado da sala e do microfone que o site informa por
`window.telaoDesktop` (preload) e `public/js/ponte-desktop.js` (§6–§8,
[contracts/ponte-desktop.md](contracts/ponte-desktop.md)). Toda regra fica em funções puras em
`desktop/src/logica/`, testadas pelo `npm test` da raiz (§10). Ao abrir, o app consulta a última
release no GitHub e avisa se há versão nova (§11); a partir do 1.1.0, no Windows e no
`.AppImage`, o `electron-updater` baixa e instala sozinho (§16). Um workflow disparado por tag `desktop-v*` gera
`.exe`, `.AppImage` e `.deb` em runners Windows e Linux e publica a release com as notas em pt-BR
(§12, [contracts/distribuicao.md](contracts/distribuicao.md)).

## Technical Context

**Language/Version**: JavaScript (módulos ES; o preload em CommonJS), Node.js 22+ para testes e
build; runtime Electron (estável mais recente, versão fixada)

**Primary Dependencies**: **novas, só em `desktop/`**: `electron` e `electron-builder`
(desenvolvimento); `electron-updater` (atualização automática, §16); `loopback-capture` e `koffi` (opcionais, usadas só no Windows, com binários
prontos; research §15). Nenhuma dependência nova no servidor nem no site

**Storage**: `preferencias.json` na pasta de dados do app (3 avisos de "primeira vez"); nada das
salas; o armazenamento do site no app é separado do navegador (app e navegador contam como duas
pessoas)

**Testing**: `node:test` — unitários das funções puras do app (`tests/unit/desktop/`) e da ponte
do site (`tests/unit/ponte-desktop.test.js`), no `npm test` da raiz; roteiro manual em
[quickstart.md](quickstart.md) para seletor, som, bandeja, atalho, notificações e instaladores

**Target Platform**: Windows 10/11 64 bits; Linux 64 bits (Debian/Ubuntu pelo `.deb`, demais pelo
`.AppImage`; X11 e Wayland). Builds em `windows-latest` e `ubuntu-latest` do GitHub Actions

**Project Type**: aplicação desktop (casca do site) + pequena mudança no site + CI de release

**Performance Goals**: seletor aberto em ≤ 2 s (SC-004); atalho muda o microfone em ≤ 1 s (SC-006);
mesmos tempos do navegador para T01–T10 (SC-002)

**Constraints**: o navegador continua completo, e a única mudança visível é o botão "Baixar o
app" (FR-003, FR-022); o app não embute servidor nem cópia do site (FR-001); sem assinatura de
código (aviso do SmartScreen aceito); atualização automática só no Windows e no `.AppImage`, sem
interromper quem está numa sala (FR-020, §16); textos em pt-BR (FR-021)

**Scale/Scope**: `desktop/` com ~1 processo principal dividido em ~6 módulos, 1 preload, 3 janelas
locais pequenas (seletor, entrar pelo link, erro), ~15 funções puras em 10 módulos; no site, 1 módulo novo (~25
linhas) e ~6 chamadas em `app.js`; 1 workflow novo; 2 ajustes de CI/Docker

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio / regra | Verificação | Status |
|---|---|---|
| I. Simplicidade | Duas dependências novas (Electron e electron-builder), isoladas em `desktop/`, exigidas por FR-006/FR-007/FR-010/FR-013/FR-018; nada além disso (sem framework de interface, sem `electron-updater`, sem bibliotecas de bandeja/atalho). O app não duplica o site. Justificativa em Complexity Tracking | ✅ (justificado) |
| II. Código legível | Funções puras nomeadas em pt-BR (`estadoDaBandeja`, `acaoAoFecharJanela`, `caminhoDaSala`, `versaoMaisNova`, `agruparFontes`…); o processo principal só liga essas regras ao Electron; textos num só arquivo (`desktop/src/textos.js`); Prettier da raiz cobre `desktop/` | ✅ |
| III. Testes da lógica principal | A lógica principal do app (estado da bandeja, regra de fechar, atalho, validação do link, versão nova, agrupamento e resposta da captura, avisos de primeira vez, erro de carregamento) é pura e testada com `node --test`; a ponte do site também. Partes nativas no roteiro manual | ✅ |
| IV. Erros claros em pt-BR | Mensagens novas: erro ao abrir o site, link inválido, atalho indisponível, avisos do Windows sem som e do Wayland — todas dizem o que houve e o que fazer; falhas da verificação de versão são silenciosas por decisão da spec (FR-020: não impedem nenhuma ação) | ✅ |
| V. Interface em pt-BR | Todos os textos do app em pt-BR ([contracts/ui-desktop.md](contracts/ui-desktop.md)); Chromium iniciado em `pt-BR`; seletor do Wayland e diálogos do sistema são do sistema operacional (exceção permitida) | ✅ |
| Restrição: "o usuário MUST NOT precisar instalar software adicional para compartilhar ou assistir" | **Em conformidade**: o app é opcional. Tudo continua possível no navegador, sem nenhuma mudança para quem não instala (FR-003, SC-008); a ponte do site não faz nada fora do app. Não é preciso emendar a constituição | ✅ |
| Restrição: escala de amigos | Nada muda nas salas (até 6 pessoas) | ✅ |
| Restrição: tecnologia justificada no plano | research §1 (Electron × Tauri × PWA × Forge) | ✅ |

**Re-check pós-design**: ✅ sem violações novas. A ponte é o único ponto de contato com o site e é
inerte no navegador; o servidor não muda.

**Mudanças em código de tarefas anteriores** (necessárias, não violações):

- T03/T05/T10 (`public/js/app.js`): chamadas à ponte em `mostrarTelaSala`, no `aoMudar` do
  microfone e em `encerrarMidia()` (saída comum a fechar, erro, `encerrarConexao` e `pagehide`).
  Nenhum comportamento muda no navegador.
- Implantação: `.dockerignore` ganha `desktop`; `build.yml` ganha `paths-ignore: ["desktop/**"]`.

## Project Structure

### Documentation (this feature)

```text
specs/011-app-desktop/
├── plan.md              # Este arquivo
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── ponte-desktop.md # window.telaoDesktop e public/js/ponte-desktop.js
│   ├── ui-desktop.md    # textos e janelas do app
│   └── distribuicao.md  # versão, workflow, arquivos da release, verificação de versão nova
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
desktop/                         # NOVO: pacote próprio, fora da imagem Docker
├── package.json                 # electron + electron-builder (dev), "main": "src/principal.js", config do build
├── package-lock.json
├── NOTAS-DA-VERSAO.md           # texto pt-BR da página de downloads (FR-019)
├── recursos/                    # icone.png (512), bandeja-fora.png, bandeja-microfone-ligado.png, bandeja-microfone-desligado.png
└── src/
    ├── principal.js             # ponto de entrada: instância única, janela, liga os módulos abaixo
    ├── config.js                # ENDERECO_SITE (+ TELAO_ENDERECO em desenvolvimento)
    ├── textos.js                # todos os textos do app
    ├── janela.js                # janela principal, menu "Telão", erro de carregamento, links externos, fechar
    ├── captura.js               # setDisplayMediaRequestHandler, seletor, Wayland
    ├── som-windows.js           # som por processo (loopback-capture + koffi), PCM para a página
    ├── bandeja.js               # Tray + menu
    ├── atalho.js                # globalShortcut + notificações
    ├── entrar-link.js           # janela "Entrar pelo link…" (processo principal)
    ├── versao.js                # consulta da release mais nova (aviso "Baixar": .deb e desenvolvimento)
    ├── atualizacao.js           # electron-updater: Windows e AppImage (§16)
    ├── preferencias.js          # leitura/escrita de preferencias.json
    ├── preload.cjs              # window.telaoDesktop (contextBridge)
    ├── logica/                  # funções puras, sem electron (research §10)
    │   ├── bandeja.js  janela.js  link-sala.js  versao.js  fontes.js
    │   └── captura.js  atalho.js  avisos.js  carregamento.js  estado-sala.js  som-windows.js
    ├── seletor/                 # seletor.html, seletor.js, seletor.css, preload-seletor.cjs
    ├── entrar-link/             # entrar-link.html, entrar-link.js, preload-entrar-link.cjs
    └── erro/                    # erro.html, erro.js (sem preload: endereço do site e textos na query)

public/js/
├── ponte-desktop.js             # NOVO: inerte no navegador
├── baixar-app.js                # NOVO: regra do botão "Baixar o app" (§16)
├── som-desktop.js               # NOVO: PCM do app → faixa de áudio (AudioWorklet)
├── som-desktop-processador.js   # NOVO: o processador do AudioWorklet
├── midia.js                     # pede o som extra da tela quando o getDisplayMedia vem sem som
└── app.js                       # chama a ponte (sala, microfone, som da tela)

tests/unit/
├── desktop/                     # NOVO: um arquivo por módulo de desktop/src/logica/
└── ponte-desktop.test.js        # NOVO

.github/workflows/
├── desktop.yml                  # NOVO: tag desktop-v* → instaladores + release
└── build.yml                    # paths-ignore desktop/**
.dockerignore                    # + desktop
README.md                        # seção "App desktop"
```

**Structure Decision**: o app fica em `desktop/`, com `package.json` próprio, para que o Electron
não entre no `npm install` do servidor, na imagem Docker nem no CI da imagem. As regras do app
ficam em `desktop/src/logica/` (ES puro) e são testadas a partir de `tests/unit/desktop/`, de modo
que um único `npm test` na raiz continua cobrindo todo o projeto sem instalar o Electron. O site
ganha só `public/js/ponte-desktop.js`.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Dependência nova `electron` (runtime do app) | Só um runtime desktop dá seletor próprio com miniaturas, som do sistema no Windows, bandeja e atalho global (FR-006/FR-007/FR-010/FR-013); o Electron usa o mesmo Chromium em que o site já funciona (`getDisplayMedia`, WebRTC, `livekit-client`) | **Tauri**: no Linux usa o WebKitGTK, com suporte fraco a `getDisplayMedia` e WebRTC — o compartilhamento, motivo do app, ficaria pior que no navegador. **PWA**: não tem seletor próprio, som do sistema, bandeja nem atalho global |
| Dependência nova `electron-builder` (empacotamento) | Gerar `.exe` (instalador), `.AppImage` e `.deb` (FR-018) | **Electron Forge**: makers e plugins separados por formato, sem `.AppImage` oficial; **empacotar à mão**: scripts próprios para NSIS, AppImage e dpkg, muito mais código |
| Dependência nativa `loopback-capture` (som por processo, §15) | FR-007 "como o Discord": som só da janela escolhida e som da tela sem o próprio Telão exigem a captura por processo do WASAPI, que nem o Electron nem o Chromium expõem | **`loopback` do Electron com `restrictOwnAudio`** (plano B, mantido pela variável): sem som por janela e só no Windows 11. **Addon próprio em `desktop/nativo/`**: ~300 linhas de C++/COM impossíveis de testar fora do Windows, mais compilação no CI; o módulo pronto já tem os dois modos e binário win32-x64 |
| Dependência `electron-updater` (atualização automática, §16) | FR-020: baixar e instalar a versão nova sozinho no Windows (NSIS) e no AppImage, com conferência de sha512, sem downgrade e com download diferencial | **Código próprio**: baixar, conferir o hash e rodar o instalador do NSIS em silêncio ou trocar o AppImage em uso é justamente o que o pacote faz, e já testado; **update.electronjs.org**: não atende Linux |
| Dependência nativa `koffi` (FFI) | Achar o PID dono da janela compartilhada (`GetWindowThreadProcessId`), que o `desktopCapturer` não informa | **PowerShell**: 1 a 2 s por chamada. **Addon próprio**: compilação no CI para uma chamada só |
| Novo workflow de release (`desktop.yml`) | Instaladores gerados sem passos manuais a cada versão (SC-007); Windows e Linux precisam compilar no próprio sistema | Publicar à mão: contraria SC-007 |
