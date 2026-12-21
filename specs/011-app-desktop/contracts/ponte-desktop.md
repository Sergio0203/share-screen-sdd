# Contrato: ponte entre o site e o app desktop

A ponte liga o site (que já sabe se a pessoa está numa sala e o estado do microfone) ao processo
principal do app (bandeja e atalho). Ela **só existe dentro do app**: no navegador,
`window.telaoDesktop` é `undefined` e o site se comporta exatamente como na T10 (FR-003).

Research: [§8](../research.md#8-ponte-entre-o-site-e-o-app).

## Lado do app: `window.telaoDesktop`

Exposto pelo preload `desktop/src/preload.cjs` com `contextBridge.exposeInMainWorld`, só para
páginas do endereço do site (o preload confere `location.origin`). Objeto congelado, sem acesso a
nada do Electron além destas funções (as três últimas só no Windows; nos demais sistemas não existem e
`ponte-desktop.js` responde "sem som"):

| Função | Direção | Efeito |
|---|---|---|
| `informarSala(naSala: boolean)` | site → app | a pessoa entrou (`true`) ou saiu (`false`) de uma sala |
| `informarMicrofone(ligado: boolean)` | site → app | o microfone mudou (por clique, atalho ou dispositivo desconectado) |
| `aoPedirAlternarMicrofone(funcao: () => void)` | app → site | registra a função chamada quando o app pede para alternar o microfone (atalho ou menu da bandeja); uma chamada nova substitui a anterior |
| `somDaTela(aoReceber: (pcm: ArrayBuffer) => void) → Promise<boolean>` | site ↔ app | depois do `getDisplayMedia`, pede o som que o seletor deixou pendente (Windows, research §15); `true` = a captura começou e cada pedaço de PCM (16 bits, estéreo, 48 kHz, intercalado) chega em `aoReceber`; `false` = não há som (nada pendente, Linux ou falha, FR-007a). Uma chamada nova substitui a função anterior |
| `pararSomDaTela()` | site → app | o compartilhamento parou: o app para a captura do som |
| `somFalhou()` | site → app | a faixa de som não pôde ser montada depois de a captura começar: o app para a captura e mostra `somNaoCaptado` (FR-007a) |

Canais IPC (internos ao app, entre preload e processo principal):

| Canal | Tipo | Dados |
|---|---|---|
| `telao:sala` | `ipcRenderer.send` | `boolean` |
| `telao:microfone` | `ipcRenderer.send` | `boolean` |
| `telao:alternar-microfone` | `webContents.send` (principal → página) | nenhum |
| `telao:som-iniciar` | `ipcRenderer.invoke` | nenhum → `boolean` |
| `telao:som-pcm` | `webContents.send` (principal → página) | `Uint8Array` com o PCM |
| `telao:som-parar` | `ipcRenderer.send` | nenhum |
| `telao:som-falhou` | `ipcRenderer.send` | nenhum |

Regras:

- Valores que não sejam `boolean` são ignorados pelo processo principal.
- Ao carregar outra página na janela (recarregar, "Entrar pelo link…", erro de carregamento), o
  processo principal volta ao estado "fora de sala" até a página informar de novo.
- `telao:alternar-microfone` só é enviado quando o estado é "numa sala" (`acaoDoAtalho`, research
  §10).

## Lado do site: `public/js/ponte-desktop.js`

```js
export function criarPonteDesktop(ponte = globalThis.telaoDesktop)
// → { entrouNaSala(), saiuDaSala(), microfoneMudou(ligado), aoPedirAlternarMicrofone(funcao),
//     somDaTela(aoReceber) → Promise<boolean>, pararSomDaTela(), somFalhou() }
```

- Sem `ponte` (navegador), todas as funções existem e não fazem nada; `somDaTela` resolve `false`.
- `app.js` chama:
  - `entrouNaSala()` ao mostrar a tela da sala (`mostrarTelaSala`) e `saiuDaSala()` dentro de
    `encerrarMidia()`, a saída comum a fechar a conexão, erro da sala, `encerrarConexao` e
    `pagehide`;
  - `microfoneMudou(ligado)` dentro do `aoMudar` do botão do microfone (cobre clique, atalho e
    dispositivo desconectado);
  - `aoPedirAlternarMicrofone(() => microfone.botao.click())` ao montar a sala: o atalho faz
    exatamente o que o clique faz, inclusive mensagens de erro e o bloqueio quando o servidor de
    mídia está fora (T10);
  - `somDaTela`/`pararSomDaTela` por meio de `public/js/som-desktop.js`, que `midia.js` usa quando
    o `getDisplayMedia` volta sem faixa de som (opções `somExtraDaTela` e `aoPararTela` de
    `criarMidia`).
- Nenhum texto novo no site; nenhuma mudança visível no navegador.

## Testes

- `tests/unit/ponte-desktop.test.js`: sem ponte, nada quebra; com ponte falsa, cada chamada do site
  chega à função certa com o valor certo; `aoPedirAlternarMicrofone` repassa a função; `somDaTela`
  resolve `false` sem ponte e repassa a função com ponte.
- `tests/unit/som-desktop.test.js`: `pcm16ParaCanais` e a montagem da faixa com uma ponte falsa.
- `tests/unit/midia.test.js`: tela sem som pede `somExtraDaTela` e publica a faixa como som da tela;
  parar chama `aoPararTela`.
- O lado do app (preload/IPC) é verificado pelo roteiro manual do [quickstart](../quickstart.md).
