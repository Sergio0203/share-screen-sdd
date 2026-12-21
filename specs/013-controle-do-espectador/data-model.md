# Data Model: T13 · Controle do espectador

Tudo no navegador de quem assiste. O servidor e as mensagens não mudam.

## Destaque (altera T05 e T07)

`escolherDestaque(lista, idVoce, escolha)` → `{ destaque, miniaturas }`

| Situação | `destaque` |
|---|---|
| `escolha` está transmitindo | a escolhida |
| sem escolha válida, a própria pessoa transmite | a própria |
| sem escolha válida, só os outros transmitem | `null` |

`miniaturas`: todas as outras, da mais recente à mais antiga. Formato dos itens sem mudança.

| Evento | `escolha` |
|---|---|
| clicar em "Ver a tela de X" | id de X |
| "Fechar transmissão" | `null` |
| a transmissão escolhida acaba (já existe) | `null` |
| entrar ou recarregar | `null` |

`assistindo` enviado ao servidor = id do `destaque`, ou `null` (já existe).

## Volumes (`public/js/volumes.js`)

`criarVolumes({ ler, salvar })`; `tipo` é `"transmissao"` ou `"voz"`; `nome` é o da lista da sala.

| Função | Efeito |
|---|---|
| `de(tipo, nome)` | `{ volume: 0–100, mudo }`; nunca ajustado → `{ volume: 100, mudo: false }` |
| `experimentar(tipo, nome, volume)` | durante o arraste: vale para `de`, não grava; 0 → `mudo: true` |
| `mudarVolume(tipo, nome, volume)` | encerra o arraste; > 0 → grava e desfaz o silêncio; 0 → silencia e mantém o gravado de antes |
| `alternarMudo(tipo, nome)` | liga ou desliga o silêncio; não grava |

Na tela, o controle mostra 0 quando `mudo` e `volume` quando não.

**Gravado** em `localStorage`, chave `volumes`: `{"transmissao":[["Ana",30]],"voz":[["Bruno",50]]}`

- só volumes de 1 a 99; voltar a 100 tira o par;
- leitura tolerante: JSON inválido, tipo errado, nome vazio ou número fora de 1 a 100 → o item é ignorado;
- sem `localStorage`, vale só em memória.

**Em memória**, enquanto a pessoa está na sala: silêncios, por tipo e nome.

`mudancaDeVolumePermitida({ criarAudio, esperar })` → `Promise<boolean>` (research §4).

## Som aplicado (`midia.js`)

`somDe(identidade, tipo)`, dado por `app.js`:

| Tipo | Resultado |
|---|---|
| `voz` | o de `volumes.de("voz", nome)` |
| `transmissao`, é a aberta | o de `volumes.de("transmissao", nome)` |
| `transmissao`, não é a aberta | `{ volume: 1, mudo: true }` |
| pessoa ainda não está na lista | voz: `{ volume: 1, mudo: false }`; transmissão: `mudo: true` |

`volume` é convertido de 0–100 para 0–1. Aplicado ao criar ou religar cada `<audio>` e em `atualizarSons()`.
