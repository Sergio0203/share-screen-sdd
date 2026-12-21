# Research: T12 · Recado sobre a tela de quem transmite

Versões conferidas: Electron 45.8.2 (Chromium 156.0.8078.159), a fixada em `desktop/package.json`.
"Medido" quer dizer testado aqui com esse Electron no macOS; Windows e Linux ficam para o roteiro
manual. Links do Electron apontam para a tag `v45.8.2`.

## 1. Janela dos recados: descartável

- **Decision**: uma `BrowserWindow` do tamanho da área transmitida, criada quando há recado para mostrar
  e **destruída** quando não há mais. Nunca é escondida e mostrada de novo. Opções: `show: false`,
  `transparent`, `frame: false`, `focusable: false`, `skipTaskbar`, `resizable: false`,
  `hasShadow: false`, no Windows `type: "toolbar"`, e `backgroundThrottling: false`, `sandbox`,
  `contextIsolation`, sem Node. Depois: `setIgnoreMouseEvents(true)`,
  `setAlwaysOnTop(true, "screen-saver")`, `setContentProtection(true)` (Windows) e `showInactive()`.
  Sem `parent`: uma janela filha some quando a principal é minimizada.
- **Rationale**: "a janela existe se, e só se, há recado na tela" cumpre o FR-010 e deixa a limpeza do
  FR-009 com um gesto só (`destroy()`). Também evita dois problemas de esconder e mostrar: a proteção
  perdida ou preta ([#45844](https://github.com/electron/electron/issues/45844),
  [#29085](https://github.com/electron/electron/issues/29085)) e um quadro antigo aparecer por um
  instante. Medido: criar e carregar leva 70 a 100 ms, dentro do 1 s do FR-001. No Windows, medir no
  roteiro manual.
- **Fontes**: [base-window](https://github.com/electron/electron/blob/v45.8.2/docs/api/base-window.md)
  (cliques, `screen-saver` acima da barra de tarefas),
  [opções](https://github.com/electron/electron/blob/v45.8.2/docs/api/structures/base-window-options.md)
  (`focusable: false` no Linux tira a janela do gerenciador e a mantém por cima),
  [estilos do Windows](https://learn.microsoft.com/en-us/windows/win32/winmsg/extended-window-styles)
  (janela de ferramenta não aparece na barra nem no Alt+Tab).
- **Alternatives considered**: janela sempre aberta e vazia (contraria o FR-010 e pode custar desempenho
  ao jogo); esconder e mostrar (defeitos acima); uma janela por recado (mais peças).

## 2. Não vazar na transmissão (FR-004)

- **Fato**: `setContentProtection(true)` usa `WDA_EXCLUDEFROMCAPTURE`, que tira a janela da captura a
  partir do Windows 10 2004 (build 19041); antes, ela sai preta. Vale na composição **seguinte**.
  ([Electron](https://github.com/electron/electron/blob/v45.8.2/docs/api/base-window.md),
  [Microsoft](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-setwindowdisplayaffinity))
- **Risco achado**: [#47834](https://github.com/electron/electron/issues/47834) continua **aberta** e descreve
  a nossa combinação (transparente, sem foco, `setIgnoreMouseEvents(true)`): a janela protegida aparece na
  captura, confirmado no Windows 10 19045 e relatado no Windows 11 22000; do 22621 em diante, não.
  - `setIgnoreMouseEvents(true)` põe `WS_EX_LAYERED` na janela, que é parte da combinação com defeito.
  - A mitigação do PR [#47856](https://github.com/electron/electron/pull/47856) **não está** no código da 45.8.2
    ([arquivo](https://github.com/electron/electron/blob/v45.8.2/shell/browser/ui/win/electron_desktop_window_tree_host_win.cc)).
  - `isContentProtected()` só devolve o que foi pedido, e no #29085 a captura saía preta com a proteção
    ligada. Ler o estado, sozinho, não basta.
- **Decision**: três barreiras; se uma falhar, **ou se houver dúvida**, não há recado sobre a tela nessa
  transmissão, só um registro no log.
  1. **Build**: `suportaRecadosNaTela` exige 19041 ou mais novo.
  2. **Teste de verdade, a cada compartilhamento**, depois da escolha no seletor e antes de responder ao
     pedido de captura; ninguém assiste ainda. No canto da área de trabalho do monitor transmitido abrem duas
     janelas criadas pela **mesma função** da janela dos recados: um **controle sem proteção**, de cor
     uniforme, e por cima dele a **protegida**, metade pintada e metade transparente. Uma captura só, e
     `avaliarTeste` ([data-model](data-model.md)) exige que o controle **apareça** e que, no Windows, a
     protegida **suma por inteiro**. O controle prova que a captura enxerga janelas assim; sem ele, uma
     captura que não mostrasse nada passaria por sucesso. No Windows, a proteção da janela também é lida.
  3. **A cada janela**: ela abre **vazia**. Depois de dois quadros desenhados, a página avisa; o app lê
     `GetWindowDisplayAffinity` com o `koffi` e só com `0x11` envia os recados. Como a janela já foi
     composta protegida, nenhum pixel de recado aparece antes da proteção.
- **Quando o teste roda**: só com suporte e com uma fonte que pode ter área (`precisaDeTeste`): nunca em
  Windows antigo, macOS, Wayland ou XWayland, nem com janela no X11. Roda mesmo com a opção desligada, para ela
  poder ser ligada no meio da transmissão. Nada fica guardado: repete a cada compartilhamento, porque monitor,
  placa e programa em tela cheia mudam. Prazo total de **1,5 s** (em geral, menos de 1 s); passou, reprovou.
  Falhar nunca impede o compartilhamento.
- **Monitor do teste**: o transmitido; com janela, o mais próximo dos limites dela; sem saber, o do Telão.
- **Privacidade da captura do teste**: `desktopCapturer` devolve a imagem de **todos** os monitores. Ela fica
  só na memória do processo principal, nunca em arquivo, log ou IPC; o app lê só a região da marca e solta a
  referência em `finally`.
- **Contorno num ponto só**: `OPACIDADE_DOS_RECADOS`, em `desktop/src/config.js` (vazio por padrão; variável
  `TELAO_RECADOS_OPACIDADE` para testar sem gerar outro instalador), usado pela função que cria as janelas. A
  #47834 cita uma opacidade menor que 1 na criação, mas os relatos divergem; por isso não entra de saída.
- **Limites**: o `desktopCapturer` e a transmissão usam os capturadores do Chromium, mas podem escolher métodos
  diferentes, e o teste vale para o instante em que roda: uma mudança de placa, driver ou modo de tela no meio
  da transmissão não é percebida. O roteiro confere o que o amigo vê. Com HDR, as cores da captura podem fugir
  da tolerância e reprovar sem vazamento.
- **Alternatives considered**: confiar só no `setContentProtection` (defeito aberto); só na leitura do estado
  (idem); testar uma vez por abertura do app (aprova uma situação que pode já ter mudado); aprovar na dúvida
  (vazaria justamente no caso que o FR-004 proíbe).

## 3. Linux com X11

- `setContentProtection` não existe no Linux; o recado em dobro é aceito (FR-004a).
- **Risco**: sem compositor, uma janela transparente fica opaca e taparia a tela inteira de preto. O mesmo
  teste do §2 cobre: a metade transparente não pode sair preta, e a marca precisa aparecer. Se não, não há
  recado sobre a tela.
- **O que o teste não cobre**: alguns ambientes suspendem o compositor quando um jogo entra em tela cheia. Se
  isso acontecer **depois** do teste, a janela dos recados pode abrir preta sobre o jogo, por até 9 s.
  - **Plano B**: limitar a janela à área ocupada pelos recados (`setShape`, ou janela do tamanho da união
    deles), para o preto ficar do tamanho do recado. Não entrou agora: não é simples. A página teria de medir
    e devolver os retângulos a cada quadro do deslize, e no Linux a forma da janela pode brigar com a área que
    deixa o clique passar. Só vale se o roteiro mostrar o problema.
  - **Enquanto isso**: desligar a opção resolve na hora.
- **Sessão real** (FR-013): `XDG_SESSION_TYPE` diferente de `wayland`, sem `WAYLAND_DISPLAY` e com
  `DISPLAY`. O XWayland tem `WAYLAND_DISPLAY`, então conta como Wayland. Quem usa `startx` tem
  `XDG_SESSION_TYPE=tty` e conta como X11.

## 4. Seguir a janela transmitida (US3)

- **Windows. Decision**: `koffi`, já no pacote, num módulo próprio (`janelas-windows.js`): `IsWindow`,
  `IsIconic`, `GetForegroundWindow` com `GetAncestor(GA_ROOTOWNER)` (uma caixa de diálogo do programa conta
  como ele) e `DwmGetWindowAttribute(DWMWA_EXTENDED_FRAME_BOUNDS)`. Os pixels físicos viram DIP com
  `screen.screenToDipRect(null, …)`. O HWND vem do id da fonte (`hwndDaFonte`, da T11).
  - **Bate com a imagem?** Pelo Windows Graphics Capture, o WebRTC usa exatamente
    `DWMWA_EXTENDED_FRAME_BOUNDS`
    ([wgc_capture_source.cc](https://webrtc.googlesource.com/src/+/refs/heads/main/modules/desktop_capture/win/wgc_capture_source.cc)).
    Pelo método antigo, corta as bordas invisíveis de `GetWindowRect`, com diferença de poucos pixels
    ([window_capture_utils.cc](https://webrtc.googlesource.com/src/+/refs/heads/main/modules/desktop_capture/win/window_capture_utils.cc)).
    Conferir o 1% do SC-002 no roteiro.
  - **Quando consulta**: a cada 100 ms, só com recado para mostrar e janela transmitida. Sem recado, nada
    roda.
- **X11. Decision (Sergio, 2026-12-21)**: no X11, recados sobre a tela só ao transmitir a **tela inteira**;
  com uma janela, ficam só dentro do Telão. O Electron não informa posição nem foco de janelas de outros
  programas, e os caminhos achados são frágeis; seguir a janela no X11 fica para uma tarefa futura:

  | Caminho | Por que não entrou |
  |---|---|
  | `koffi` + `libxcb` | Levaria ao Linux o `koffi`, hoje excluído de propósito e conferido no `desktop.yml`; estruturas C lidas à mão, bordas que variam por ambiente, sem como testar aqui |
  | `koffi` + `libX11` | O tratador de erros padrão da Xlib encerra o programa se a janela fechar entre duas consultas |
  | `xprop` / `xwininfo` | Programas que podem não estar instalados; o AppImage não os garante |

## 5. Quem calcula o quê

- **Decision**: o site filtra e repassa; o app decide onde fica a área; a página da janela posiciona.
  - **Site**: função pura `recadosParaATelaReal` devolve os recados de **outros** sobre a transmissão da
    **própria** pessoa, na ordem do servidor. Prazo, fade e limite de texto já vêm resolvidos do servidor.
  - **App**: valida e entrega à página, com a janela já do tamanho da área.
  - **Página**: como a janela *é* a área, a posição é CSS:
    `translate(max(0px, min(calc(var(--x) * 100vw), calc(100vw - 100%))), …)`. Medido no Electron 45.8.2:
    desliza entre dois pontos e para na borda (janela de 1000 px, recado de 200 px, `x = 1` → 800 px).
- **Rationale**: a página local não alcança `public/js/`, que fica fora do pacote do app. Com o CSS não é
  preciso copiar `posicao-recado.js`, e mudar o tamanho da área não exige recálculo. Os tempos repetidos no
  CSS (100 ms de deslize, 1 s de fade) ficam presos ao site por um teste que compara os dois arquivos.
- **Alternatives considered**: copiar os módulos do site no build (caminhos diferentes em desenvolvimento e
  no pacote); carregar a página do site (exige rede e dá ao site uma janela por cima de tudo).

## 6. Telão minimizado ou na bandeja

- **Medido** (macOS, 4 s, `setInterval` de 50 ms), com `backgroundThrottling: false`: escondida ou
  minimizada, a página continua `visible`, com 80 disparos e intervalo máximo de 53 ms. Com o padrão
  (`true`), escondida: 5 disparos e 1000 ms.
- **Decision**: mesmo assim, o caminho dos recados não depende de timers do site. O repasse acontece no
  próprio evento de mensagem do WebSocket. O deslize e o fade rodam na janela dos recados, que está
  visível. Os prazos do app rodam no processo principal.
- **Fonte**: [web-preferences](https://github.com/electron/electron/blob/v45.8.2/docs/api/structures/web-preferences.md).

## 7. Nada preso: renovação e prazo de silêncio

- **Problema**: numa queda silenciosa (o roteador perde a internet), o navegador não fecha o WebSocket em
  3 s, e o aviso do servidor não chega a quem caiu. Sem novidade, o app não distingue "ninguém mexeu" de
  "a conexão caiu".
- **Decision**: enquanto uma sala tem recados, o servidor **reenvia a mesma mensagem `recados` a cada
  segundo**, no intervalo de ping que já existe. O app apaga tudo se passar **2,5 s** com recado na tela e
  sem mensagem do site. Se a mensagem voltar, o recado volta.
- **Rationale**: uma regra só cobre conexão caída, site travado e página morta, dentro dos 3 s do FR-009.
  Não há mensagem nova no protocolo: a lista já é o estado completo, e desenhá-la de novo não muda nada.
  O tráfego extra existe só enquanto há recado, numa sala de até 6 pessoas.
- **Testes existentes**: dois testes de `websocket.test.js` supunham que a próxima mensagem `recados` seria
  diferente da anterior. Passam a esperar **por condição** (`esperarRecados(cliente, condicao)`), com as
  mesmas verificações de conteúdo e de tempo.
- **Custo**: muda `src/salas.js` e `src/servidor.js`, que a T11 não tocava. O navegador não percebe.
- **Alternatives considered**: prazo de 9,5 s no app, sem mexer no servidor (não cumpre os 3 s); evento
  `offline` do navegador (só vê cabo ou Wi-Fi desligado); mensagem de pulso própria (protocolo novo).

**Ponto único de limpeza**: `limpar()` destrói a janela, esquece a fonte e a lista e cancela os timers. Só ele
esquece a fonte. `null` destrói a janela e esquece a lista, mas lembra a fonte: entre a escolha no seletor e o
site se considerar transmitindo, um recado sobre a tela de outra pessoa faz a página mandar `null`, e a
transmissão que está começando não pode perder a fonte por isso.

| Evento | Quem chama |
|---|---|
| Parar de compartilhar, ou a fonte fechar | site → `informarRecados(null)`: apaga, mas lembra a fonte até o próximo pedido |
| Sair da sala, conexão fechada, `pagehide` | site → `informarSala(false)` (já existe) |
| Novo pedido de captura (troca) | `captura.js`, no início do pedido |
| Recarregar ou navegar | `did-navigate` |
| Queda da página do site | `render-process-gone` |
| Janela principal fechada, sair, atualizar | `closed` da principal |
| Queda do app | o sistema fecha as janelas do processo |
| Site travado ou conexão muda | prazo de 2,5 s: apaga, mas lembra a fonte |

## 8. Geometria

- **Tela inteira**: monitor cujo `id` é o `display_id` da fonte; a área é `display.bounds` (DIP). O
  Electron preenche o campo no Windows e no X11, mas pode deixá-lo vazio
  ([código](https://github.com/electron/electron/blob/v45.8.2/shell/browser/api/electron_api_desktop_capturer.cc)).
  Vazio ou desconhecido: com um monitor só, é ele; com vários, **não mostra**, porque o monitor errado é
  pior que nenhum.
- **Mudanças**: `display-metrics-changed`, `display-added` e `display-removed` recalculam a área; sem
  monitor, a janela é destruída. Depois de `setBounds`, se `getBounds` diferir (monitores com escalas
  diferentes), aplica mais uma vez.
- **Tamanho do texto**: em `rem`, segue a escala do sistema.

## 9. Convivência com o resto do app

- **Seletor**: um pedido de captura começa por `limpar()`, então a janela não existe quando as fontes são
  listadas. A do teste (§2) abre depois da escolha.
- **Fechar o app**: `window-all-closed` só dispara sem nenhuma janela; por isso o `closed` da principal
  chama `limpar()`. O mesmo caminho serve ao `quitAndInstall` da atualização.
- **Instância única e bandeja**: usam a referência da janela principal; nada muda.
- **App antigo com site novo**: `informarRecados` não existe na ponte e o site não faz nada.
  **App novo com site antigo**: o app nunca recebe recados e nunca cria a janela deles.

## 10. Jogos em tela cheia exclusiva

O jogo toma o monitor e outras janelas podem não aparecer. As otimizações de tela inteira do Windows rodam
muitos desses jogos numa janela sem bordas, em que sobreposições funcionam
([Microsoft](https://devblogs.microsoft.com/directx/demystifying-full-screen-optimizations/)). O app não
tenta detectar o caso; as notas da versão explicam (FR-014).

## 11. Dependências

Nenhuma nova. `koffi` já está no pacote do Windows (T11). O pacote do Linux não muda.
