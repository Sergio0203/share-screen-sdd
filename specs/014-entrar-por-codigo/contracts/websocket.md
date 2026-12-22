# Contrato WebSocket (versão T14)

Altera [T02](../../002-entrar-sala-link/contracts/websocket.md). O que não está aqui continua igual.

## `entrar`

`idSala` é o código na forma canônica (`K7M4PQ`). `chave` continua com 22 caracteres.

## `erro`

| `codigo` | Quando | Depois |
|---|---|---|
| `sala-inexistente` | formato inválido (não conta) ou sala inexistente (conta 1 erro) | fecha a conexão |
| `muitas-tentativas` **(T14)** | endereço no limite, exista a sala ou não | fecha a conexão |

O limite é o mesmo da consulta HTTP: os erros dos dois caminhos se somam. Ele só vale para `entrar`; quem já está numa
sala não é afetado. Uma página aberta antes da publicação, que não conhece `muitas-tentativas`, mostra "Você perdeu a
conexão com a sala".
