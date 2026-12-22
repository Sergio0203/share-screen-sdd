# Implementation Plan: T14 · Entrar por código

**Branch**: `014-entrar-por-codigo` | **Date**: 2026-12-21 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/014-entrar-por-codigo/spec.md`

## Summary

O id da sala passa a ser um código de 6 caracteres de um alfabeto de 28 (research §1); chaves e ids públicos ficam com
128 bits. Um módulo puro lê, confere e formata o código na página e no servidor (§5). A tela inicial consulta a sala por
HTTP e entra direto (§6). Um limite de 20 erros por endereço em 10 minutos, comum a HTTP e WebSocket, sustenta o código
curto (§2, §3), com o endereço que o Traefik informa (§4). O menu do app desktop vai numa fase à parte, versão 1.3.0
(§10). Sem dependência nova.

## Technical Context

**Language/Version**: JavaScript (módulos ES); Node.js 22+ no servidor e nos testes

**Primary Dependencies**: nenhuma nova. `ws`, `livekit-client` 2.24.1; Electron em `desktop/`, sem mudança

**Storage**: memória do servidor (salas e tentativas); `localStorage` (`sala:<código>`)

**Testing**: `node:test` pelo `npm test`; DOM, celular e produção no `roteiro-teste-manual.md`

**Target Platform**: Chrome, Edge, Firefox e Safari atuais, iPhone e Android; produção atrás do Traefik v3.5.3

**Project Type**: aplicação web, com app desktop opcional

**Performance Goals**: sem meta nova; "Entrar" acrescenta uma consulta curta antes do WebSocket

**Constraints**: código curto nunca no ar sem o limite; endereço de internet só em memória, até 10 min; 320 px

**Scale/Scope**: salas de até 6, poucas ao mesmo tempo; 3 módulos novos

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio / regra | Verificação | Status |
|---|---|---|
| I. Simplicidade | Sem dependência; um `Map` e um prazo no limite; reaproveita a consulta e o "Criar sala" | ✅ |
| II. Código legível | Código, limite e endereço em módulos próprios; DOM só em `app.js` | ✅ |
| III. Testes da lógica principal | Código, sorteio, limite, endereço, HTTP e WebSocket testados antes; DOM no roteiro | ✅ |
| IV. Erros claros em pt-BR | Uma mensagem por situação, junto do campo, sem termo técnico | ✅ |
| V. Interface em pt-BR | Textos só em `textos.js`, no site e no app | ✅ |
| Não instalar software | Tudo no site; o app é opcional | ✅ |

**Re-check pós-design**: ✅ sem violações. Complexity Tracking não se aplica.

**Mudanças em tarefas anteriores**:

- T01: endereço da sala de 128 bits para 28,8; ao criar, copia o código, e não o link.
- T02: consulta e `entrar` ganham a recusa por excesso; erro do nome passa do topo para junto do campo.
- T11: "Entrar pelo link…" do app 1.2.0 recusa as salas novas; volta na 1.3.0 como "Entrar numa sala…".

## Project Structure

### Documentation (this feature)

```text
specs/014-entrar-por-codigo/
├── spec.md  plan.md  research.md  data-model.md  quickstart.md  tasks.md
├── contracts/http.md  websocket.md  ui.md
├── checklists/requirements.md
└── roteiro-teste-manual.md
```

### Source Code (repository root)

```text
src/
├── ids.js                    # gerarCodigoSala; segredos sem mudança
├── salas.js                  # criar() usa o código
├── limite-tentativas.js      # NOVO
├── endereco.js               # NOVO
└── servidor.js               # limite na consulta e no entrar

public/
├── estilos.css               # divisória, erro no campo, código em destaque
└── js/
    ├── codigo-sala.js        # NOVO: também usado pelo servidor
    ├── copiar.js             # copiarLink → copiarTexto
    └── app.js  textos.js

desktop/                      # fase própria, versão 1.3.0
├── package.json
└── src/logica/link-sala.js  src/textos.js  src/entrar-link.js  src/entrar-link/

tests/
├── unit/codigo-sala.test.js  limite-tentativas.test.js  endereco.test.js        # NOVOS
├── unit/ids.test.js  salas.test.js  copiar.test.js  desktop/link-sala.test.js
└── integration/api-salas.test.js  websocket.test.js  limite.test.js (NOVO)

README.md
```

**Structure Decision**: a do projeto: regra pura em módulos sem DOM; código comum a página e servidor em `public/js/`,
como `nome.js`.

## Riscos

| Risco | Tratamento |
|---|---|
| Código curto no ar sem o limite | Limite na Phase 2, antes de encurtar o id; publicação única do site |
| Endereço errado: todos no mesmo limite, ou limite contornável | Testes de cabeçalho forjado; prova na produção logo após publicar (roteiro §3) |
| Um na rede esgota o limite e os outros esperam | Aceito (research §3); 20 erros dão folga |
| Quem usa o menu do app 1.2.0 não consegue entrar | Avisar os amigos; 1.3.0 em seguida. Windows e AppImage se atualizam sozinhos; `.deb` só avisa |
| Quem recebe só o código não sabe o endereço do site | "Copiar link" ao lado |
| Rede com milhares de endereços acerta uma sala qualquer | Aceito (research §2); 7 caracteres se um dia for preciso |

## Publicação

1. Site e servidor juntos, de preferência sem ninguém em sala: o reinício acaba com as salas abertas.
2. Prova do limite na produção (roteiro §3).
3. Depois, com ok próprio do Sergio, a release `desktop-v1.3.0`. O site não depende dela.
