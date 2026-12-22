# Contrato HTTP (versão T14)

Altera [T02](../../002-entrar-sala-link/contracts/http.md). O que não está aqui continua igual.

## `POST /api/salas`

**201 Created**

```json
{
  "id": "K7M4PQ",
  "link": "https://exemplo.com/sala/K7M4PQ",
  "chave": "q8Lr0dPz3kHn5WcY2bVt1g"
}
```

`id` passa a ser o código, na forma canônica. `chave` não muda.

## `GET /api/salas/<código>`

| Status | Corpo | Quando |
|---|---|---|
| 200 | `{ "cheia": false }` ou `{ "cheia": true }` | a sala existe |
| 404 | `{ "erro": "Sala não encontrada." }` | formato inválido (não conta) ou sala inexistente (conta 1 erro) |
| 429 | `{ "erro": "Muitas tentativas. Espere alguns minutos e tente de novo." }` | endereço no limite, exista a sala ou não |

Só a forma canônica é aceita; `k7m-4pq` recebe 404. Quem normaliza é a página.
