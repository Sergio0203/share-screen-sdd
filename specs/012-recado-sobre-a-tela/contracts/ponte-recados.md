# Contrato: recados do site para o app

Amplia a [ponte da T11](../../011-app-desktop/contracts/ponte-desktop.md). Nada do que existe muda.

## `window.telaoDesktop.informarRecados(recados)`

| Valor | Quando |
|---|---|
| `null` | a pessoa não está transmitindo. O app apaga o que houver, mas lembra a fonte ([data-model](../data-model.md)) |
| `[]` | transmite, sem recados de outros sobre a transmissão dela |
| `[{ id, nome, texto, x, y, apagando }]` | recados visíveis agora ([data-model](../data-model.md)) |

- É sempre o estado completo; repetir a mesma lista renova o prazo de silêncio.
- Existe em todos os sistemas; onde não há suporte, o app ignora.

## Captura do teste

Antes de cada transmissão, o app captura as telas para conferir a proteção (research §2). Essa imagem tem
todos os monitores: fica só na memória do processo principal, nunca vai para arquivo, log ou IPC (nem para o
site, nem para a janela dos recados). O app lê só a região da marca e descarta o resto em `finally`.

## Canais internos do app

| Canal | Direção | Dados | Validação |
|---|---|---|---|
| `telao:recados` | site → principal | valor acima | só do frame principal da janela principal; `validarRecados` |
| `telao:recados-pronta` | janela dos recados → principal | nenhum | só do `webContents` da janela atual |
| `telao:recados-mostrar` | principal → janela dos recados | lista validada | |

`preload-recados.cjs` expõe só `window.telaoRecados = { pronta(), aoMostrar(funcao) }`.

## Lado do site: `public/js/ponte-desktop.js`

`informarRecados(lista)` chama `ponte.informarRecados?.(lista)`: sem efeito no navegador e no app antigo.

`public/js/recados-tela-real.js`:

```js
recadosParaATelaReal(lista, idProprio, compartilhando) // → null | recado[]
```

- `compartilhando` falso → `null`. Senão, os itens com `alvo === idProprio`, `autor !== idProprio` e texto
  que não seja só espaços, na mesma ordem e só com os campos do contrato.
- `app.js` chama ao receber `recados` e quando o compartilhamento liga ou desliga, direto no evento, sem
  timer nem `requestAnimationFrame`.

## Servidor

Enquanto uma sala tem recados, `{ tipo: "recados", lista }` é reenviada a cada `intervaloPingMs` (1 s) a
todos da sala. Sem recados, nada é reenviado. Quem recebe não pode supor
que a próxima mensagem é diferente da anterior. O formato não muda
([T08](../../008-recado-segue-cursor/contracts/websocket.md)).

## Compatibilidade

| App | Site | Resultado |
|---|---|---|
| 1.1.0 | novo | como hoje |
| 1.2.0 | antigo | como hoje |
| navegador | novo | como hoje |
