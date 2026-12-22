# Research: T15 · Correções da auditoria

Cada afirmação sobre biblioteca ou sistema traz a prova ou a marca **não confirmado** (constituição, princípio VI). As
fontes são da versão usada: `livekit-client` 2.24.1, `loopback-capture` 5.0.0, Electron 45.8.2, que usa o Chromium
156.0.8078.159 (`DEPS` do Electron) e o WebRTC `19576e37` (`DEPS` do Chromium).

## 1. Falha de mídia por trilha

**Causa**: `app.js` só fazia `pessoasSemMidia.add(id)`, e `midia.js` descartava o identificador da trilha.

**O que o LiveKit entrega** (`node_modules/livekit-client/dist/livekit-client.esm.mjs`):

- `trackSubscriptionFailed(trackSid, participant, error)`. Quando o servidor recusa (`handleSubscriptionError`), a
  publicação ainda está em `participant.trackPublications`, um `Map` com o sid como chave, e tem `source`.
- `addSubscribedMediaTrack` também emite a falha, sem publicação, depois de 20 tentativas de 150 ms. Como o app usa
  `autoSubscribe: false`, a trilha só chega depois de pedida a partir de uma publicação conhecida. Sem ela, a mídia foi
  retirada nesse meio-tempo, e nada é marcado.
- `trackUnpublished(publication, participant)` sai a cada publicação removida, inclusive quando a pessoa sai.
- `trackSubscribed` espera o fim de uma reconexão (`emitWhenConnected`) e sai depois de `reconnected`: limpar no
  `reconnected` não apaga nada que chegue em seguida.

**Decision**: guardar `sid → { identidade, fonte }` em `falhas-midia.js`. O sid evita que a saída de uma publicação
antiga apague a falha da nova, da mesma fonte. A chegada limpa todas as falhas daquela pessoa e fonte.

**Reconexão**: numa retomada curta, as publicações são as mesmas. Só limpar esconderia uma falha que continua, então o
app também pede de novo o que tinha falhado (`setSubscribed(true)`, que sempre envia o pedido). **Não confirmado**: que o
servidor tente de novo, ou avise de novo, nesse caso (T021).

**Som da tela**: tinha falha, mas nenhum aviso próprio. Ganha um texto, mostrado só para a transmissão aberta.

## 2. Som do Windows

**No app.** O README do `loopback-capture` 5.0.0 diz que uma falha depois do início para o som e só aparece em
`capture.lastError` (`string | null`), que a captura não acompanha a troca do dispositivo padrão e que `lastError` deve
ser lido antes de `stop()`, que pode lançar. Em `src/addon.rs`, sem sessão `lastError` volta a `null`.

- **Decision**: um vigia lê `lastError` a cada 1 s, só enquanto há captura. Na queda: para o vigia, encerra a captura
  (tolerando o erro do `stop()`) e avisa uma vez.
- A captura some do `som-windows.js` e vai para `logica/controle-som.js`, sem Electron, para ser testada. Cada início tem
  uma sessão: parar ou começar outra invalida a anterior, mesmo que ela ainda esteja carregando o módulo.
- **Não confirmado**: que trocar ou desconectar o fone preencha `lastError` na captura por processo. Os dois modos que o
  app usa ativam o dispositivo virtual `VIRTUAL_AUDIO_DEVICE_PROCESS_LOOPBACK` (`src/windows.rs`), e não a saída padrão,
  que é a da qual o README fala. Ela pode continuar, cair ou ficar muda (T019).

**Na página.** `iniciar()` guardava tudo em variáveis comuns a todos os inícios: `parar()` durante o `addModule` zerava
`contexto` e a linha seguinte lançava erro, tratado como falha; `parar()` durante `somDaTela` saía sem avisar o app.

- **Decision**: uma sessão por início. Depois de cada espera, o início confere se ainda vale. Se a captura ligou depois
  da parada e não há outro início, a página manda parar. Se há outro, não manda: pararia o som novo.
- Isso protege também quem tem o app 1.2.0, que recebe o site novo antes do app novo.

**Alternatives considered**: enfileirar os inícios (o segundo esperaria o primeiro sem necessidade); avisar pela página
(não há canal do app para ela, e a notificação da FR-007a já existe).

## 3. Linux: Wayland e XWayland

**Telas e janelas.** Em `StartHandling` (`shell/browser/api/electron_api_desktop_capturer.cc`), o capturador genérico,
que serve telas e janelas, só é criado quando os dois tipos são pedidos. Com `["screen"]`, `CreateRawScreenCapturer`
cria o portal com `CaptureType::kScreen`. A documentação (`docs/api/desktop-capturer.md`, "Linux") confirma que, com os
dois, a fonte volta como janela. O portal abre uma vez só, porque `need_screen` vira falso.

**Quando o portal é usado.** `DesktopCapturer::IsRunningUnderWayland()` (WebRTC, `desktop_capturer.cc`) exige
`XDG_SESSION_TYPE` começando por `wayland` **e** `WAYLAND_DISPLAY` definido. Nesse caso os capturadores do X11 nem são
criados; fora dele, só eles são. O modo da janela (`--ozone-platform=x11`) não entra na conta: **o app em XWayland, com
as duas variáveis, continua usando o portal**. O risco está na sessão Wayland sem `WAYLAND_DISPLAY`: o app olhava só
`XDG_SESSION_TYPE`, recebia as telas do X11 e aceitava a única como escolhida.

**Prova da escolha.** `NativeDesktopMediaList` marca as fontes do portal com `IdType::kNativePickerSession`, e
`DesktopMediaID::ToString()` acrescenta `:s` ao id (`window:1:0:s`). As fontes do X11 nunca têm esse final.

**Decision**: (a) o seletor do sistema só é tentado com as mesmas duas condições do WebRTC, lidas a cada pedido, porque o
Chromium pode definir `WAYLAND_DISPLAY` ao abrir (`InspectWaylandDisplay`); (b) uma fonte só é aceita se for única e o
id terminar em `:s`; senão, abre o seletor do Telão; lista vazia continua sendo cancelamento.

**O que depende do id**: nada depois do portal. Os recados sobre a tela não existem no Wayland (`suportaRecadosNaTela`)
e não são preparados nesse caminho; o som e o `hwndDaFonte` são só do Windows. O site não lê o tipo da fonte.

**Não confirmado**: tudo isto num Linux de verdade, e se a captura reaproveita a escolha sem abrir o seletor de novo
(T020). No código, ela usa o token guardado (`RestoreTokenManager`), que depende da versão do portal.

## 4. Recado com 100 caracteres

`bloquearAcimaDoLimite` cancela o `beforeinput`, então não há `input` e nada vai ao servidor. O servidor reinicia o prazo
a cada `escrever`, mesmo com o texto igual, e tira o `apagando` (`escreverRecado` em `src/salas.js`).

**Decision**: ao barrar uma inserção por falta de espaço, reenviar o texto atual pelo caminho normal. Vale para digitar,
trocar por sugestão e colar. Colar sem texto e Enter não contam. Sem mudança no protocolo.

## 5. Testes antes de publicar

**Workflows**: um job `testes` (`npm ci`, `npm test`, `npm run format:check`, na raiz) e `needs: testes` no job que gera.
Com `needs`, o GitHub pula o job seguinte se o anterior falhar; em `desktop.yml`, `informar-protecao` e `publicar` já
dependem de `construir`. Os testes da raiz cobrem também `desktop/src/logica/`.

**Teste instável**: reproduzido com 24 execuções ao mesmo tempo. O primeiro teste falhou com
`'erro' !== 'entrou'` depois de 172 ms. A sala de teste expirava em 100 ms sem ninguém dentro, e o primeiro teste paga a
carga inicial do `fetch` e do WebSocket. **Decision**: tolerância de 1 s nos testes; o teste da expiração continua
esperando mais do que ela. Nada é repetido.

**Segunda causa**: com a tolerância corrigida, 1 de 96 execuções sob a mesma carga ainda falhou, com o primeiro teste
parado até o limite de 10 s. O ping de teste era de 50 ms, e quem não responde até o ping seguinte é derrubado. Medido
à parte, com pausas de 60 ms no processo: a 50 ms caem 10 de 10 conexões saudáveis; a 300 ms, nenhuma. O registro
daquela execução não mostra a queda, então a ligação com ela é a explicação mais provável, não um fato observado.
**Decision**: ping de 200 ms nos testes, abaixo dos 300 medidos para o recado de teste (1 s) ainda ser reenviado várias
vezes; a queda silenciosa deve ser percebida em até 10 pings, a mesma proporção de antes. Com as duas
correções, 0 falhas em 288 execuções sob a mesma carga.

**Falha que trava**: quando um teste falhava, as conexões dele ficavam abertas e o processo não terminava. O auxiliar
passa a derrubá-las ao fechar o servidor, e o job tem limite de 10 minutos.
