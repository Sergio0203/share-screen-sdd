# Data Model: T14 · Entrar por código

## Código da sala

| Regra | Valor |
|---|---|
| Alfabeto | `BCDFGHJKMNPQRSTVWXYZ23456789` (28) |
| Forma canônica | 6 caracteres, `K7M4PQ`: `id` da sala, link, LiveKit, `localStorage["sala:<código>"]` |
| Forma exibida e copiada | `K7M-4PQ` |
| Unicidade | entre as salas vivas; pode voltar depois que a sala acaba |
| Siglas recusadas no sorteio | `/FDP\|PQP\|VSF\|VTNC\|KRL\|CRL\|PNC/` |

Chave de anfitrião, chave de participante, id público e id de recado: 22 caracteres (128 bits), sem mudança.

### `public/js/codigo-sala.js` (página e servidor)

| Função | Resultado |
|---|---|
| `codigoValido(valor)` | `true` só para texto na forma canônica |
| `lerCodigo(texto)` | tira espaços, traços (`\p{Pd}`) e marcas invisíveis (`\p{Cf}`), põe em maiúsculas; devolve o código ou `null` |
| `formatarCodigo(codigo)` | `K7M-4PQ` |
| `soletrarCodigo(codigo)` | `K 7 M 4 P Q`, para leitor de tela |
| `interpretarEntrada(texto, enderecoSite)` | `{ codigo }` ou `{ erro }`, tabela abaixo |

`interpretarEntrada`, na ordem:

| Texto | Resultado |
|---|---|
| vazio ou só espaços | `{ erro: "vazio" }` |
| tem `/` → é link; sem `http://` ou `https://`, completa com `https://` | segue nas três linhas abaixo |
| · não é URL ou o `host` não é o do site | `{ erro: "link" }` |
| · do site, caminho `/sala/<x>` (barra final, `?` e `#` ignorados), `lerCodigo(x)` válido | `{ codigo }` |
| · do site, `<x>` no formato antigo de 22 caracteres | `{ erro: "inexistente" }`; qualquer outro caminho → `{ erro: "link" }` |
| caractere fora do alfabeto, depois de normalizar | `{ erro: "caracteres" }` |
| quantidade diferente de 6 | `{ erro: "tamanho" }` |
| resto | `{ codigo }` |

`motivoDaResposta({ status, cheia })`, para a consulta: 200 com vaga → `null`; 200 cheia → `"cheia"`; 404 →
`"inexistente"`; 429 → `"muitas"`; sem resposta ou outro status → `"falha"`.

### `src/ids.js`

`gerarCodigoSala({ sortear = crypto.randomInt })` → código sem sigla recusada.

`criarRegistroSalas` ganha `gerarCodigo = gerarCodigoSala`; `criar()` sorteia até achar um código que não seja de sala
viva.

## Limite de tentativas (`src/limite-tentativas.js`)

`criarLimiteTentativas({ maximo = 20, prazoMs = 600_000, agendar })`

| Função | Efeito |
|---|---|
| `bloqueado(endereco)` | `true` com `maximo` erros ou mais no prazo corrente |
| `contarErro(endereco)` | soma 1; no primeiro erro, agenda apagar a entrada em `prazoMs` |

Estado: `Map` endereço → quantidade. Nada além disso é guardado. O agendamento não segura o processo (`unref`), como em
`salas.js`.

### Procurar uma sala (HTTP e WebSocket)

| Ordem | Condição | HTTP | WebSocket | Conta erro |
|---|---|---|---|---|
| 1 | `!codigoValido` | 404 | `sala-inexistente` | não |
| 2 | `bloqueado` | 429 | `muitas-tentativas` | não |
| 3 | sala não existe | 404 | `sala-inexistente` | **sim** |
| 4 | sala existe (com vaga, cheia ou nome inválido) | 200 | como hoje | não |

## Endereço (`src/endereco.js`)

`enderecoDoCliente({ headers, socket })` → texto. Regra em research §4. `::ffff:` é retirado de endereços IPv4.

Faixas privadas: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `127.0.0.0/8`, `::1`, `fc00::/7`.

## Guardado no navegador

`sala:<código>` continua com a chave da pessoa. **Novo**: é apagado quando o servidor responde que a sala não existe
(404 ou `sala-inexistente`), nunca com 429.
