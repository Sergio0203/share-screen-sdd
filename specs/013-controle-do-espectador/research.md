# Research: T13 · Controle do espectador

Versões conferidas: `livekit-client` 2.24.1 (a fixada em `package.json`, lida em `node_modules`). Fontes de
navegador consultadas em 2026-12-21.

## 1. O que fica em destaque

- **Decision**: `escolherDestaque(lista, idVoce, escolha)` passa a devolver
  `destaque = escolhido ?? propria ?? null`. Sem escolha, só a própria tela aparece sozinha; a dos outros vira
  miniatura. Fechar é `escolha = null`. Não existe estado "fechada".
- **Rationale**: "nenhuma abre sem clique" (FR-001) cobre de uma vez começar, entrar, fechar, acabar e trocar.
  `app.js` já volta `escolha` para `null` quando a transmissão escolhida acaba; se a mesma pessoa começar outra,
  a escolha antiga não existe mais e nada abre (US1, cenário 10).
- **Alternatives considered**: guardar quais transmissões foram fechadas (só seria preciso se as novas abrissem
  sozinhas, o que o Sergio não quis).

## 2. Parar de baixar de verdade (FR-004)

- **Decision**: nada novo. Fechar envia `assistindo: null`, que o servidor já aceita e já testa; a lista volta e
  `reaplicarAssinaturas` chama `publicacao.setSubscribed(false)` na imagem e no som.
- **Rationale**: conferido em `RemoteTrackPublication.ts`: `setSubscribed(false)` envia `UpdateSubscription` e o
  servidor de mídia deixa de mandar a faixa. `setEnabled(false)` só pausaria e manteria a assinatura.
- **Corte imediato do som**: a volta pelo servidor leva uma fração de segundo e, numa queda silenciosa da conexão
  da sala, pode não vir. Por isso o som de toda transmissão que não está aberta é silenciado na página na hora
  (§3), e a imagem sai da página na hora. O download para em seguida.
- **Quem transmite**: com `dynacast` ligado (T10 §6), se ninguém assina, o navegador de quem transmite pausa o
  envio. **Isso passa a ser comum**: toda transmissão começa sem ninguém assistindo. Consequências a conferir no
  roteiro manual:
  - o tempo entre o clique e a imagem inclui a retomada do envio (meta: 2 s, FR-002);
  - no Firefox, o LiveKit não desativa o envio: reduz taxa e tamanho e, ao retomar, volta aos valores do momento
    da publicação (`setPublishingLayersForSender`). Se a qualidade (T06) foi trocada no meio, o limite pode voltar
    ao antigo. Já existia, mas era raro. Se o roteiro confirmar, a correção é reaplicar
    `aplicarParametrosDeEnvio` e vira tarefa própria, porque mexe em quem transmite.

## 3. Volume e silêncio no elemento de som

- **Decision**: usar `volume` e `muted` dos `<audio>` que `midia.js` já cria, um por voz e um por transmissão.
  `criarMidia` recebe `somDe(identidade, tipo)` → `{ volume: 0–1, mudo }` e expõe `atualizarSons()`, que
  reaplica a todos. `tocar` aplica antes do `play()`.
- **Por que não `RemoteAudioTrack.setVolume`**: ele só age nos elementos ligados por `track.attach()`; o projeto
  monta o próprio `MediaStream` (T10), então a chamada não teria efeito. O elemento já é o ponto único.
- **Por que uma função, e não valores guardados na mídia**: quando o servidor de mídia cai, os elementos são
  descartados e recriados; perguntar na hora evita perder ou duplicar o estado.
- **Som da transmissão não aberta**: `somDe` devolve `mudo: true` para ela (corte imediato do §2).
- **Alternatives considered**: `webAudioMix` do LiveKit, que daria volume no iPhone e acima de 100%: passa todas as
  vozes por outro caminho de som, com risco de eco e de bloqueio do navegador, por algo fora da spec.

## 4. iPhone e iPad

- **Fato**: a página não muda o volume, mas silencia.
  - Apple: "The volume property is not settable in JavaScript"
    ([Device-Specific Considerations](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/Using_HTML5_Audio_Video/Device-SpecificConsiderations/Device-SpecificConsiderations.html), 2012).
  - Os [dados de compatibilidade da MDN](https://github.com/mdn/browser-compat-data/blob/main/api/HTMLMediaElement.json)
    dizem hoje que, no Safari do iOS, mudar `volume` não tem efeito, e que `muted` tem suporte normal.
  - O [código do WebKit](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/html/HTMLMediaElement.cpp)
    (`setVolume`, `m_volumeLocked`) mostra que o valor **parece** mudar e é desfeito numa tarefa seguinte.
- **Decision**: detectar pelo comportamento, uma vez ao abrir a página: criar um `<audio>`, pôr `volume = 0.5`,
  esperar 50 ms e ler. Diferente de 0.5 → sem controle de volume, só silenciar. Ler na mesma hora daria
  resposta errada. Até a resposta, o controle de volume fica escondido.
- **Alternatives considered**: procurar "iPhone" no nome do navegador (o iPad se apresenta como Mac).

## 5. Onde e como lembrar

- **Decision**: módulo puro `public/js/volumes.js`, com `localStorage` injetado como `ler` e `salvar`. Uma chave,
  `volumes`, com JSON de pares por tipo ([data-model](data-model.md)). Só o que difere de 100% é gravado. O
  silêncio fica em memória, no objeto criado ao entrar na sala.
- **Nome como chave**: o id público é novo a cada entrada (`src/salas.js`), e a chave secreta nunca sai para os
  outros. O nome é o único dado estável que quem ouve conhece. `Map`, e não objeto, para nomes como `__proto__`.
- **Arrastar até zero**: o controle avisa a cada passo (`input`) e ao soltar (`change`). Os passos valem só para o
  som na hora; ao soltar, o valor é gravado. Soltar em 0 silencia sem gravar, então desfazer volta ao volume de
  antes do arraste, e não a 5%.

## 6. Controles

- **Decision**: um componente, `public/js/controle-de-som.js` (botão de silenciar + `<input type="range">` de 0 a
  100, passo 5), usado sobre a transmissão e na lista. O `range` nativo já dá setas, toque e leitor de tela;
  `aria-valuetext` recebe "30%" ou "silenciado". O rótulo do botão muda com o estado, sem `aria-pressed`, para não
  anunciar o estado duas vezes.
- **Transmissão**: um grupo no canto superior direito da imagem, onde já está "Tela cheia": som, fechar, tela
  cheia. Dentro do contêiner que vai para tela cheia, então funciona nela.
- **Vozes**: na linha da pessoa, um botão com `aria-expanded` abre o componente numa segunda linha do item.
  Sempre visível para até 5 pessoas, encheria a lateral de 20 rem.
- **Lista refeita a cada mudança**: hoje `li.replaceChildren` recria tudo quando alguém liga o microfone, o que
  soltaria o arraste e o foco. Só os dados da pessoa passam a ser refeitos; botão e painel ficam (FR-010). As
  miniaturas também são recriadas a cada lista e perdem o foco: passam a ser refeitas só quando mudam.

## 7. Tela cheia

- **Decision**: em tela cheia, o grupo fica com opacidade 0 e `pointer-events: none`. A classe
  `mostrando-controles` o revela por 3 s, renovada por `pointermove` de mouse, `click` na imagem e uso dos
  controles. Foco por teclado (`:focus-visible`) e mouse parado em cima também o mantêm.
- **Toque que não aciona nada (US4, cenário 4)**: o toque revela no `click`, não no `pointerdown`. Com
  `pointer-events: none`, o alvo do toque é a imagem; revelar antes poderia entregar o clique ao botão.
- `:hover` só dentro de `@media (hover: hover)`: no toque ele fica preso e os controles nunca sumiriam.

## 8. Convivência com os recados

- `area-tela.js` cancela o `mousedown` fora do campo enquanto ele está aberto. **Isso impediria arrastar o
  volume.** Exceção só para `input[type=range]`; a próxima letra volta ao campo pela regra da T08
  (`voltarAoCampo`). Para os botões nada muda: o clique funciona e o foco fica no campo, evitando que um Enter
  por hábito acione o botão.
- `ehCampoDeTexto` já trata `range` como não texto, então `/` funciona com o foco nele. As setas não são "escrita".
- Fechar com o campo aberto já é tratado: mudar o destaque chama `fecharCampo("apagar")` e sai da tela cheia.

## 9. Aviso de transmissão no ar

- **Decision**: em `#area-tela`, sem destaque, o aviso e as miniaturas em estilo principal, com o texto "Ver a tela
  de X". Para leitor de tela, uma região `role="status"` **permanente** e visualmente escondida recebe o texto do
  aviso quando ele muda; região criada junto com o texto nem sempre é lida.
- **Layout**: as duas colunas da sala passam a depender de haver destaque, não de `#area-tela` estar visível. Sem
  isso, um aviso de duas linhas ocuparia o palco e espremeria as câmeras.

## 10. O que não muda

- `src/`: `assistindo` já aceita `null`. `desktop/`: o app abre o site e chama só a ponte, que não muda.
- `recados-tela-real.js` não depende do destaque de ninguém: os recados da T12 seguem iguais.
