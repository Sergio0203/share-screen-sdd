# Roteiro de teste manual: app desktop (011)

O que não dá para testar sem os sistemas de verdade. A ordem é a prática: Windows 10, Windows 11,
Linux X11 e Linux Wayland. Cada passo diz o que fazer, o que deve acontecer e, se falhar, onde
ajustar no código. Os caminhos são relativos à raiz do repositório.

Precisa de: um amigo (ou um segundo computador) num navegador comum, uma sala nova a cada rodada, e
fones no computador de teste, para o eco não vir pela caixa de som.

Anote o resultado de cada passo no PR (✅, ❌ ou observação). Os passos marcados **[decide]** mudam
o código conforme o resultado.

## 0. Gerar os instaladores (T051)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Depois do push da branch, rodar o workflow **desktop** à mão (Actions → desktop → Run workflow). | Os dois jobs `construir` terminam verdes. Os artefatos têm `Telao-1.0.0-Windows-instalador.exe`, `Telao-1.0.0-Linux.AppImage` e `Telao-1.0.0-Linux-Debian-Ubuntu.deb`. O job `publicar` não roda, porque não há tag. | `.github/workflows/desktop.yml` e a seção `build` de `desktop/package.json` (`artifactName`, `nsis`, `deb`) |
| No job do Windows, os passos "Conferir os módulos nativos do som no pacote do Windows" e "Carregar os módulos nativos do som no telao.exe"; no do Linux, "Conferir que o pacote do Linux não leva os módulos do som". | Passam: os `.node` do `loopback-capture` e do `koffi` e o `vcruntime140.dll` estão em `win-unpacked/resources/app.asar.unpacked` e carregam no Electron; o pacote do Linux não os leva. | `asarUnpack` e `npmRebuild` em `build` de `desktop/package.json`; `optionalDependencies` |
| Conferir que nenhum `push` na `main` que só mexe em `desktop/` dispara a imagem do site. | O workflow `build` não roda. | `paths-ignore` em `.github/workflows/build.yml` |

Sem push, dá para gerar localmente em cada sistema: `cd desktop && npm ci && npm run dist` (sai em
`desktop/dist/`).

## 1. Windows 10

### 1.1 Instalação e janela (US1)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Executar o `.exe`. | O SmartScreen mostra "editor desconhecido". "Mais informações" → "Executar assim mesmo" abre o instalador em português. Ele deixa escolher a pasta e cria os atalhos "Telão" no menu Iniciar e na área de trabalho. Tudo em até 3 min. | Textos: `desktop/NOTAS-DA-VERSAO.md`. Instalador: `build.nsis` em `desktop/package.json` (`language: 1046`, `shortcutName`). |
| Abrir o Telão. | A janela "Telão" (1280×800) abre na página inicial do site, com o menu **Telão** (Entrar pelo link…, Recarregar, Sair). | Endereço: `ENDERECO_SITE` em `desktop/src/config.js`. Janela e menu: `desktop/src/janela.js`. |
| Criar uma sala no app. O amigo entra pelo navegador. | Voz, câmera e recados funcionam nos dois sentidos. O compartilhamento do amigo aparece no app em destaque e vai para tela cheia. | Nada no app mexe nisso. Se só falhar no app, conferir as permissões de mídia do Electron em `desktop/src/janela.js`. |
| Abrir a mesma sala no navegador do mesmo computador. | Aparecem duas pessoas. | Comportamento esperado (FR-018). |
| Menu Telão → Entrar pelo link…: colar o link de outra sala. Depois, colar `https://exemplo.com`. | O link da sala abre a tela de nome dela. O outro mostra "Esse link não é de uma sala do Telão…". Esc fecha a janela. | `caminhoDaSala` em `desktop/src/logica/link-sala.js` e `desktop/src/entrar-link.js` |
| Desligar a internet e abrir o app. Religar e clicar em "Tentar de novo". | Primeiro aparece a página de erro com o texto em pt-BR e o botão. Depois do clique, o site abre. Ctrl+R também volta ao site. | `deveMostrarErro` em `desktop/src/logica/carregamento.js` e `desktop/src/erro/` |
| Com o site fora do ar atrás do proxy (parar o container do site; o proxy responde 502), abrir o app ou apertar Ctrl+R. | Aparece a mesma página de erro em pt-BR, não uma página em branco ou "Bad Gateway". | `erroHttpDoSite` em `desktop/src/logica/carregamento.js` e o `did-navigate` em `mostrarErroSemInternet` (`desktop/src/janela.js`) |
| Com o app aberto, abrir o Telão de novo. | Só a janela que já existe vem para a frente. | `requestSingleInstanceLock` em `desktop/src/principal.js` |
| Clicar num link do site que leve para fora dele. | Abre no navegador padrão. | `abrirLinksExternosNoNavegador` em `desktop/src/janela.js` e `ehDoSite` em `desktop/src/logica/link-sala.js` |
| Com o **1.0.0** instalado e a release `desktop-v1.1.0` publicada, abrir o app. | Aparece uma vez a caixa "Há uma versão nova do Telão.". "Baixar" abre a página da release e "Agora não" fecha. Sem internet, nada aparece. | `versaoMaisNova` em `desktop/src/logica/versao.js` e `desktop/src/versao.js` (código do 1.0.0) |
| Com o 1.1.0 instalado, ver a seção 6 (atualização automática). | | |

### 1.2 Seletor e som (US2)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Na sala, "Compartilhar tela". | Em até 2 s abre o seletor "Escolha o que compartilhar", com os grupos "Telas" e "Janelas", miniaturas e nomes. A janela do Telão não aparece. Uma janela minimizada aparece com ícone. | Fontes: `getSources` em `desktop/src/captura.js` (tamanho da miniatura, `fetchWindowIcons`). Filtro e nomes: `agruparFontes` em `desktop/src/logica/fontes.js`. |
| Escolher uma janela (duplo clique ou "Compartilhar"). Depois fechar a janela compartilhada. | O amigo vê em até 5 s. Ao fechar a janela, o compartilhamento para. | `respostaDaCaptura` em `desktop/src/logica/captura.js` |
| Abrir o seletor e cancelar (botão, Esc ou X). | Nada é compartilhado e o site não mostra erro. | O cancelamento responde `callback(null)` em `desktop/src/captura.js`, que o site trata como cancelado. |
| **Antes dos testes de som**: conferir que o site no ar já tem o som do app (`curl -sI https://share.sergiocesarjr.com.br/js/som-desktop.js` responde 200). O instalador só traz a casca: a faixa de som é montada pelo site. | Responde 200. Sem isso, o compartilhamento vai sem som e sem aviso. | Implantar o site da branch antes (`public/js/som-desktop.js`, `fila-de-som.js` e `som-desktop-processador.js`). |
| **Windows 10 22H2: travamento ao iniciar o som.** Compartilhar com som e observar a janela do Telão logo depois de clicar em "Compartilhar". | A janela não trava. Anotar se travar de 5 a 10 s: a ativação do WASAPI é síncrona no processo principal. | `start`/`startSystemAudio` em `desktop/src/som-windows.js`. Se travar, mover a captura para um `utilityProcess` (research §15, "Ativação síncrona"). |
| **Som da janela.** Com o amigo falando, um vídeo tocando no navegador (ex.: YouTube no Chrome) e uma música tocando em **outro** programa, compartilhar a **janela do navegador** com "Compartilhar o som do computador" marcado. | O amigo ouve o vídeo, mas **não ouve a música do outro programa nem a própria voz de volta**. Quem compartilha não ouve o vídeo em dobro nem eco. | PID da janela: `pidDaJanela` (koffi + `GetWindowThreadProcessId`) em `desktop/src/som-windows.js`, a partir de `hwndDaFonte` em `desktop/src/logica/som-windows.js`. Alvo "incluir": `alvoDoSom`. |
| **Som da tela inteira.** O mesmo cenário, compartilhando a **tela inteira**. | O amigo ouve o vídeo **e** a música, e **não ouve a própria voz de volta** (o Telão fica de fora). Quem compartilha não ouve eco. | Alvo "excluir" com `process.pid` em `alvoDoSom`; captura em `configurarSomWindows` (`desktop/src/som-windows.js`) |
| Jogo em tela cheia ou em janela, compartilhando a janela do jogo. | O amigo ouve o jogo, e só ele. | Jogos que tocam o som por outro processo (inicializador) ficam sem som na janela: anotar o jogo. A tela inteira leva o som. |
| Ouvir por 2 min: atraso e qualidade. | O som acompanha a imagem (atraso de no máximo ~0,2 s), sem estalos nem cortes constantes. | Fila do AudioWorklet: `QUADROS_PARA_COMECAR` (~40 ms) e `QUADROS_NO_MAXIMO` (~120 ms) em `public/js/fila-de-som.js`; conversão em `pcm16ParaCanais` (`public/js/som-desktop.js`) |
| Parar de compartilhar. Compartilhar de novo outra janela. | O som para junto com a imagem. No segundo compartilhamento vai só o som da janela nova. | `pararSomDaTela` (`public/js/som-desktop.js` → `telao:som-parar`) e `parar()` em `desktop/src/som-windows.js` |
| Desmarcar "Compartilhar o som do computador". | Vai só a imagem. | `respostaDaCaptura` em `desktop/src/logica/captura.js` |
| Compartilhar a janela de um app da Microsoft Store (ex.: Filmes e TV). | Pode ir sem som, porque a janela pertence ao `ApplicationFrameHost` e não ao app. Anotar. Pela tela inteira, o som vai. | Limite conhecido (research §15) |
| **Windows limpo, sem o Visual C++ (Windows Sandbox).** Ligar o recurso "Área Restrita do Windows" (Windows 10/11 Pro), copiar o instalador para dentro dela, instalar o Telão e compartilhar uma janela com som. Conferir também que `C:\Windows\System32\vcruntime140.dll` não existe no Sandbox. | O som vai, sem a notificação `somNaoCaptado`. Isso prova que o `vcruntime140.dll` que vai junto do módulo basta. | Passo "Levar o vcruntime140.dll para junto do módulo de som" em `.github/workflows/desktop.yml` e `asarUnpack` em `desktop/package.json`. Se falhar, copiar a DLL também para a pasta do `telao.exe` (`extraFiles`). |
| **Falha (FR-007a).** Apagar a pasta `resources\app.asar.unpacked\node_modules\loopback-capture` da instalação e compartilhar com som. Reinstalar depois. | A imagem vai, sem som, e aparece a notificação "Não foi possível levar o som junto. Só a imagem está sendo compartilhada." | `avisarSemSom` em `desktop/src/som-windows.js` |
| **Windows sem suporte.** Num Windows 10 anterior à versão 2004 (ex.: 1909, numa máquina virtual), ou simulando com `set TELAO_SOM_WINDOWS=nenhum` no Prompt e depois `"<pasta de instalação>\telao.exe"` (por padrão a pasta fica em `%LOCALAPPDATA%\Programs`). | A caixa de som não aparece. O seletor mostra "Neste computador, o som não pode ir junto com a tela sem repetir as vozes da sala…" e vai só a imagem. | `buildMinimo` (19041) em `regraDoSomWindows` (`desktop/src/logica/som-windows.js`); comparação em `podeCompartilharSom` (`desktop/src/logica/captura.js`) |
| **[decide] Plano B**, só para comparar: `set TELAO_SOM_WINDOWS=loopback` e a tela inteira com som. | No Windows 11 o amigo não deve ouvir a própria voz (o Electron usa `loopbackWithoutChrome`). No Windows 10 é provável que ouça. Na janela, vai o som do computador todo. | Se o som por processo falhar e o plano B passar, o padrão pode virar `loopback` em `regraDoSomWindows`. Anotar em research §15. |

### 1.3 Atalho (US3)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Numa sala com o microfone ligado, pôr outro programa em tela cheia e apertar `Ctrl+Shift+M`. Apertar de novo. | Em até 1 s o microfone desliga e aparece a notificação "Telão / Microfone desligado". O amigo vê o estado em até 3 s. O segundo aperto liga de novo, com a notificação "Microfone ligado". | Atalho: `ATALHO_MICROFONE` em `desktop/src/config.js` e `desktop/src/atalho.js`. Ponte: `desktop/src/preload.cjs`, `public/js/ponte-desktop.js` e as chamadas em `public/js/app.js`. Sem notificação: `setAppUserModelId` em `desktop/src/principal.js`, que precisa ser igual ao `appId` do `package.json`. |
| Fora de sala, apertar o atalho. | Nada acontece. | `acaoDoAtalho` em `desktop/src/logica/atalho.js` |
| Abrir antes um programa que registra `Ctrl+Shift+M` como atalho global (ex.: Discord com atalho global configurado) e depois abrir o Telão. | Aparece a caixa "Não foi possível ativar o atalho Ctrl+Shift+M…", uma vez a cada abertura. O botão do microfone continua funcionando. | `avisosDoAtalho` em `desktop/src/logica/atalho.js` |

### 1.4 Bandeja (US4)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Olhar o ícone fora de sala, depois numa sala com o microfone desligado e depois ligado. | Os três ícones mudam (o ligado tem um selo verde; o desligado, um selo cinza riscado). A dica é "Telão", "Telão · microfone desligado" ou "Telão · microfone ligado". | `estadoDaBandeja` em `desktop/src/logica/bandeja.js`. Imagens: `desktop/recursos/bandeja-*.png`. |
| Clique direito no ícone. | O menu tem "Abrir o Telão", "Entrar pelo link…", "Ligar microfone" ou "Desligar microfone" (só numa sala), um separador e "Sair". O item do microfone alterna, como o botão. | `desktop/src/bandeja.js` |
| Numa sala, fechar a janela (X). Clicar no ícone. | A janela some, o app fica na bandeja e a voz continua. Na primeira vez aparece a notificação "O Telão continua aberto na bandeja…". O clique traz a janela de volta. | `acaoAoFecharJanela` em `desktop/src/logica/janela.js` e `controlarFechamento` em `desktop/src/janela.js`. Se a voz cair escondida: `backgroundThrottling` em `desktop/src/janela.js`. |
| Numa sala, arrastar um link ou arquivo para a janela. Depois, fechar a janela. | A janela não sai da sala. A bandeja continua mostrando o microfone, o atalho continua funcionando e fechar a janela só a esconde. | `acompanharSala` em `desktop/src/janela.js` (o estado só volta a "fora" no `did-navigate`) |
| Fora de sala, fechar a janela. | O app fecha. | `acaoAoFecharJanela` |
| Numa sala, "Sair" na bandeja. | O amigo vê a pessoa sair em até 3 s e o app fecha. | Flag `saindo` (`before-quit`) em `controlarFechamento` |

## 2. Windows 11

Repetir o Windows 10 inteiro. Prestar atenção em:

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Todos os passos de som de 1.2 (janela, tela inteira, jogo, parar, plano B). | Mesmo resultado do Windows 10. No plano B, o Windows 11 é onde o `loopbackWithoutChrome` deve funcionar. | Os mesmos de 1.2 |
| Bandeja no Windows 11 (ícones podem ir para o menu "^" dos ocultos). | O ícone aparece na área de notificação ou no menu de ocultos e funciona igual. | Nada a ajustar no código. |
| SmartScreen do Windows 11 (pode ser o "Smart App Control"). | O aviso é contornável como descrito nas notas. Se o Smart App Control bloquear sem opção, anotar. | `desktop/NOTAS-DA-VERSAO.md` |

## 3. Linux X11 (ex.: Ubuntu com "Ubuntu em Xorg", Linux Mint)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| `sudo apt install ./Telao-1.0.0-Linux-Debian-Ubuntu.deb`. Depois, `chmod +x` no `.AppImage` e executá-lo. | O `.deb` instala e o Telão aparece no menu, com ícone. O `.AppImage` abre direto. Se ele não abrir por falta da libfuse2 (Ubuntu 22.04+), anotar e explicar nas notas. | `build.linux` e `build.deb` em `desktop/package.json`; `desktop/NOTAS-DA-VERSAO.md` |
| Repetir 1.1 (janela, link, erro, instância única, links externos, versão nova). | Igual ao Windows. | Os mesmos pontos de 1.1 |
| "Compartilhar tela". | Abre o seletor próprio, com miniaturas, e o aviso de que no Linux o som do computador não vai junto. Não há caixa de som. O amigo recebe só imagem. | `usarSeletorDoSistema` e `podeCompartilharSom` em `desktop/src/logica/captura.js` |
| Atalho (1.3). | Funciona em segundo plano. | Os mesmos de 1.3 |
| Bandeja (1.4). No Ubuntu (`ubuntu:GNOME`), KDE, Cinnamon e XFCE. | O ícone aparece. Lá o clique costuma abrir o menu, que tem "Abrir o Telão". | `temBandeja` em `desktop/src/logica/bandeja.js` |
| **[decide]** GNOME puro sem extensão de bandeja (ex.: Fedora Workstation; conferir `echo $XDG_CURRENT_DESKTOP` = `GNOME`). | Não aparece ícone, e fechar a janela fecha o app, mesmo numa sala. | `temBandeja` em `desktop/src/logica/bandeja.js`. Se algum ambiente com bandeja ficar sem ícone (ou o contrário), ajustar a regra e o teste em `tests/unit/desktop/bandeja.test.js`. |

## 4. Linux Wayland (ex.: Ubuntu padrão, Fedora, KDE Plasma 6)

Conferir antes: `echo $XDG_SESSION_TYPE` deve mostrar `wayland`.

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Abrir o app. | A janela é nativa do Wayland, sem borrão de escala. Na primeira abertura aparece a caixa `avisoAtalhoWayland`, uma vez só. | Wayland nativo: `ozone-platform-hint` em `desktop/src/principal.js`. Aviso: `avisosDoAtalho` em `desktop/src/logica/atalho.js` (preferência `avisoAtalhoWaylandMostrado`). |
| "Compartilhar tela" pela primeira vez. | Aparece a caixa única "No seu sistema, a escolha da tela é feita pelo próprio sistema…" → "Entendi" → abre o seletor do sistema, uma vez só. Escolher compartilha só a imagem. Da segunda vez, sem caixa. | Fluxo do Wayland em `desktop/src/captura.js` (preferência `avisoWaylandMostrado`) |
| **[decide]** Anotar se o seletor do sistema oferece janelas além de telas. | O app pede só `screen`. Se o portal mostrar só telas e a pessoa quiser janelas, avaliar `types: ["screen", "window"]`. | `types` do `getSources` no fluxo do Wayland em `desktop/src/captura.js`. Anotar em research §5. |
| Com o Telão rodando pelo XWayland (abrir com `telao --ozone-platform=x11`) e dois monitores, "Compartilhar tela". | Abre o seletor do Telão com as telas, e nada é compartilhado sem a pessoa escolher. Com um monitor só, a única tela pode ir direto: anotar se isso acontece. | `respostaDoSeletorDoSistema` em `desktop/src/logica/captura.js` |
| Cancelar o seletor do sistema. | Nada é compartilhado e não aparece erro. | O `catch` do `getSources` no fluxo do Wayland responde `callback(null)` (`desktop/src/captura.js`). |
| **[decide]** Atalho com o Telão em segundo plano, no GNOME e no KDE. | O sistema pode pedir para autorizar o atalho (o GNOME mostra uma caixa). Autorizado, ele alterna o microfone como no X11. Anotar o resultado por ambiente. | A identidade do app no portal é `desktopName` (`telao.desktop`) em `desktop/package.json`, e precisa bater com o `.desktop` instalado pelo `.deb`. Com o `.AppImage` sem integração, o GNOME pode negar em silêncio: anotar. Research §7. |
| Bandeja (1.4), conforme o ambiente. | Igual ao X11: no Ubuntu e no KDE há ícone; no GNOME puro, não. | `temBandeja` em `desktop/src/logica/bandeja.js` |

## 5. Navegador (SC-008)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Repetir 1.1 (a sala com o amigo) só com navegadores (Chrome, Firefox). | Nada mudou além do botão "Baixar o app" na tela inicial (seção 7). O console não mostra erro de `telaoDesktop`. | `criarPonteDesktop` em `public/js/ponte-desktop.js` (sem ponte, tudo vira função vazia) |

## 6. Atualização automática (FR-020, research §16)

Preparo: publicar a `desktop-v1.1.0` pelo workflow e instalar. Depois subir `version` para
`1.1.1` (só para o teste), criar a tag `desktop-v1.1.1` e esperar o workflow terminar. Para não
esperar 4 horas, fechar e abrir o app depois da publicação.

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Página da release `desktop-v1.1.1`. | Tem os três instaladores, o `Telao-1.1.1-Windows-instalador.exe.blockmap`, o `latest.yml` e o `latest-linux.yml`. A release só apareceu como "latest" com tudo enviado. | Passos "Conferir os metadados da atualização" e "Criar a release" em `.github/workflows/desktop.yml` |
| **Windows, fora de uma sala**: abrir o 1.1.0 e esperar 1 a 2 min. | Aparece "Há uma versão nova do Telão pronta para instalar." com "Reiniciar agora" e "Depois". Só esse aviso, nunca o de "Baixar". | `configurarAtualizacao` em `desktop/src/atualizacao.js`; `modoDeAtualizacao` em `desktop/src/logica/atualizacao.js` |
| "Reiniciar agora". | O app fecha, instala sem mostrar o instalador e abre de novo; "Sobre"/título ou `%LOCALAPPDATA%\Programs\…` mostram o 1.1.1. Sem aviso do SmartScreen. | `quitAndInstall(true, true)` em `desktop/src/atualizacao.js` |
| Repetir com "Depois" e então "Sair" pela bandeja. | O app fecha e, ao abrir de novo, já é o 1.1.1. | `autoInstallOnAppQuit` |
| **Windows, numa sala**: entrar numa sala com um amigo, compartilhando a tela, e então publicar a versão seguinte (ou abrir o app já na sala antes do download terminar). | Nada aparece nem é interrompido: voz, tela e câmera seguem. Ao sair da sala, aparece a pergunta. | `deveAvisarAtualizacao` e `estadoSala.aoMudar` em `desktop/src/atualizacao.js` |
| **Windows instalado "para todos os usuários"**. | "Reiniciar agora" pede a permissão de administrador e instala. Anotar. | Research §16 |
| **AppImage**: os mesmos quatro passos acima (fora e dentro de uma sala). | Igual ao Windows. O arquivo `.AppImage` é trocado pelo novo no mesmo lugar e continua executável. | `AppImageUpdater` do `electron-updater` (variável `APPIMAGE`) |
| **`.deb`** com o 1.1.0 instalado e o 1.1.1 publicado. | Só a caixa "Há uma versão nova do Telão." com "Baixar"; nada é baixado nem instalado sozinho. | `modoDeAtualizacao` (sem `APPIMAGE` → `aviso`) |
| Sem internet (desligar a rede) ao abrir o app no Windows e no AppImage. | Nenhum aviso nem erro; o app abre a página de erro do site, como antes. | `autoUpdater.on("error")` só registra no log |

## 7. Botão "Baixar o app" no site (FR-022)

Implantar o site **depois** de a release `desktop-v1.1.0` estar publicada (research §16).

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Tela inicial no Chrome e no Firefox do Windows e do Linux. | Abaixo de "Criar sala", o link "Baixar o app" com o ícone de download, menos destacado que "Criar sala". | `.baixar-app` em `public/estilos.css`; `criarLinkBaixarApp` em `public/js/app.js` |
| Clicar em "Baixar o app". | Abre a página da release mais nova numa aba nova; a aba do Telão continua. | `ENDERECO_DOWNLOADS` em `public/js/baixar-app.js` |
| Tela inicial no celular (Android e iPhone), no macOS e dentro do app desktop. | O botão não aparece. | `deveMostrarBaixarApp` em `public/js/baixar-app.js` |

## Pendências conhecidas

- Som do computador no Windows (research §15): som por processo pelo `loopback-capture`,
  nunca executado aqui (macOS). O limite do Windows 10 2004 (19041) vem da prática (OBS), não da
  documentação da Microsoft, que cita 20348: confirmar no Windows 10 22H2.
- Atalho no Wayland (research §7): depende do portal e do `desktopName`; resultado por ambiente a
  anotar.
- Bandeja no GNOME puro: a regra `temBandeja` vem da documentação dos ambientes e não foi vista
  rodando.
- O app nunca foi aberto no ambiente de desenvolvimento (macOS, sem o binário do Electron): tudo
  acima é a primeira execução real.
