---

description: "Task list for T14 · Entrar por código"
---

# Tasks: T14 · Entrar por código

**Input**: Design documents from `/specs/014-entrar-por-codigo/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos (constituição, Princípio III). Em cada fase, os testes vêm antes da implementação e devem falhar
primeiro. DOM, celular e produção ficam no `roteiro-teste-manual.md`.

**Organization**: por user story. A US4 (limite) vem primeiro, porque o código curto não pode existir sem ela (FR-018).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: história a que a tarefa pertence

**Regras gerais**: decisões em [research.md](research.md) ("research §N"), regras em [data-model.md](data-model.md),
textos e rótulos em [contracts/ui.md](contracts/ui.md). Texto visível só em `textos.js`. Nenhuma dependência nova.
`gerarSegredo` e `idValido` não mudam. **`desktop/` só na Phase 8.** Após cada fase, `npm test` e
`npm run format:check` passam.

### Constantes

```text
ALFABETO_CODIGO = "BCDFGHJKMNPQRSTVWXYZ23456789"   TAMANHO_CODIGO = 6
SIGLAS_EVITADAS = /FDP|PQP|VSF|VTNC|KRL|CRL|PNC/
MAXIMO_TENTATIVAS = 20                             PRAZO_TENTATIVAS_MS = 600_000
```

---

## Phase 1: Setup

- [X] T001 [P] Criar `tests/unit/codigo-sala.test.js` com as tabelas do data-model "`public/js/codigo-sala.js`": `codigoValido` (canônico sim; minúscula, traço, 5 e 7 caracteres, `0`, `O`, vogal, `undefined` e número não); `lerCodigo` com `K7M4PQ`, `k7m-4pq`, `K7M 4PQ`, `  k7m4pq  `, travessão e marca invisível → `K7M4PQ`; `formatarCodigo`; `soletrarCodigo`; `interpretarEntrada` linha por linha, com link em `https`, `http`, sem protocolo, com barra final, `?` e `#`, código do link em minúsculas e com traço, `localhost:3000`, outro site, site certo sem sala, link antigo de 22 caracteres; e caractere proibido com tamanho errado → `caracteres`
- [X] T002 Implementar `public/js/codigo-sala.js`, sem DOM (depende de T001)
- [X] T003 [P] Adicionar a `public/js/textos.js` os textos de contracts/ui.md "Textos"

---

## Phase 2: User Story 4 - Ninguém entra chutando códigos (Priority: P1)

**Goal**: limite de tentativas erradas por endereço, comum a HTTP e WebSocket.

**Independent Test**: quickstart §2, passos 5 e 6. Nesta fase os ids ainda são longos, e só contam os de formato válido.

### Tests for User Story 4 ⚠️

> Escrever primeiro e ver falhar.

- [ ] T004 [P] [US4] Criar `tests/unit/limite-tentativas.test.js`, com relógio falso como o de `salas.test.js`: 19 erros não bloqueiam e o 20º bloqueia; endereços independentes; um só agendamento por prazo, não renovado por novos erros; no fim do prazo a entrada some e o endereço volta a poder; `bloqueado` nunca cria entrada
- [ ] T005 [P] [US4] Criar `tests/unit/endereco.test.js` para `enderecoDoCliente` (research §4): conexão privada com um item; com `"1.2.3.4, 5.6.7.8"` → `5.6.7.8`; conexão **pública** com cabeçalho → o da conexão; sem cabeçalho, vazio ou com último item inválido → o da conexão; `::ffff:10.0.1.2` conta como privada e `::ffff:` sai do resultado; IPv6 válido no cabeçalho é aceito; cada faixa privada do data-model
- [ ] T006 [US4] Criar `tests/integration/limite.test.js`, com `maximoTentativas` pequeno e um `X-Forwarded-For` por "pessoa": HTTP até o limite → 429 com o corpo do contrato; WebSocket → `muitas-tentativas` e fecha; erros de HTTP e WebSocket se somam; no limite, sala que existe também é recusada; outro endereço entra normalmente; mudar os itens **anteriores** do cabeçalho não contorna; 100 consultas a sala existente, inclusive cheia, não contam; formato inválido não conta e recebe 404 mesmo no limite; quem já está na sala continua recebendo a lista; depois de `prazoTentativasMs` curto, volta a entrar; nada é escrito no console

### Implementation for User Story 4

- [ ] T007 [P] [US4] Implementar `src/limite-tentativas.js`, com `agendar` sem segurar o processo, como em `src/salas.js` (depende de T004)
- [ ] T008 [P] [US4] Implementar `src/endereco.js` com `net.BlockList` e `net.isIP` (depende de T005)
- [ ] T009 [US4] Em `src/servidor.js`: opções `maximoTentativas` e `prazoTentativasMs` em `criarServidor`; um limite por servidor; endereço lido do pedido HTTP e do pedido de `upgrade` (hoje já emitido em `connection` e ignorado); aplicar a ordem da tabela "Procurar uma sala" do data-model em `consultarSalaPorHttp` e `tratarEntrar`, com `idValido` como formato por enquanto (depende de T006, T007 e T008)
- [ ] T010 [US4] Em `public/js/app.js`, 429 em `verificarSala` e `muitas-tentativas` em `tratarErro` → `mostrarErroComNovaTentativa(TEXTOS.muitasTentativas, …)`, tentando de novo por `abrirSala` (depende de T003 e T009)

**Checkpoint**: limite pronto; para quem usa, nada mudou.

---

## Phase 3: User Story 2 - Passar o código adiante (Priority: P1)

**Goal**: salas com código curto, em destaque e copiado ao criar.

**Independent Test**: quickstart §2, passo 1; abrir o link curto em outro navegador.

### Tests for User Story 2 ⚠️

- [ ] T011 [P] [US2] Em `tests/unit/ids.test.js`, testar `gerarCodigoSala`: 10.000 códigos passam em `codigoValido` e nenhum tem sigla de `SIGLAS_EVITADAS`; todos os 28 caracteres aparecem; com `sortear` injetado, um código com sigla é descartado e o seguinte é usado; `sortear` é sempre chamado com 28. Os testes de `gerarSegredo` e `idValido` ficam como estão
- [ ] T012 [P] [US2] Em `tests/unit/salas.test.js`, com `gerarCodigo` injetado: `id` no formato do código e `chave` com 22 caracteres; sorteio repetido de sala viva é refeito; código de sala expirada pode voltar; na sala nova de mesmo código, entrar com a chave de anfitrião da antiga **não** dá papel de anfitrião, e quem criou a nova o tem (FR-004, SC-006)
- [ ] T013 [P] [US2] Em `tests/integration/api-salas.test.js` e `tests/integration/websocket.test.js`: `id` e `link` no formato novo; 404 e `sala-inexistente` para código válido sem sala, forma não canônica (`k7m-4pq`) e id antigo de 22 caracteres; os dois últimos não contam no limite (em `limite.test.js`). Trocar por códigos válidos os ids de 22 caracteres que representam sala inexistente nesses arquivos e em `limite.test.js`
- [ ] T014 [P] [US2] Em `tests/unit/copiar.test.js`, trocar `copiarLink` por `copiarTexto`

### Implementation for User Story 2

- [ ] T015 [US2] Implementar `gerarCodigoSala({ sortear = crypto.randomInt })` em `src/ids.js`, com o alfabeto de `public/js/codigo-sala.js`; corrigir o comentário de `gerarSegredo`, que cita ids de sala (depende de T011)
- [ ] T016 [US2] Em `src/salas.js`, opção `gerarCodigo` e seu uso em `criar()`; em `src/servidor.js`, `codigoValido` no lugar de `idValido` na consulta e no `entrar`. As demais validações de chave e id público não mudam (depende de T009, T012, T013 e T015)
- [ ] T017 [US2] Renomear `copiarLink` para `copiarTexto` em `public/js/copiar.js` e nos usos de `public/js/app.js` (depende de T014)
- [ ] T018 [US2] Em `public/js/app.js`, `mostrarTelaSala`: código em destaque (visível com `aria-hidden`, mais o texto soletrado em `so-leitor-de-tela`) e "Copiar código", antes da linha do link; `criarSala` copia `formatarCodigo(sala.id)`, mostra "Código copiado!" ou destaca "Copiar código" (depende de T002, T003, T016 e T017)
- [ ] T019 [US2] Em `public/js/app.js`, `/sala/<x>`: com `lerCodigo(x)` válido e forma diferente, trocar o endereço pelo canônico com `history.replaceState` antes de abrir; sem código válido, seguir como hoje até "Esta sala não existe" (research §8). Em 404 e `sala-inexistente`, apagar `sala:<id>` do `localStorage`, tolerando armazenamento indisponível (research §7)
- [ ] T020 [US2] Em `public/estilos.css`, linha do código (letra grande de largura fixa, `user-select: all`), link menor, e as duas linhas em 320 px; atualizar o comentário de `button.destaque`

**Checkpoint**: salas com código e link curto funcionando pelo link. **Ainda não publicar**: falta onde digitar o código.

---

## Phase 4: User Story 1 - Entrar pela tela inicial com o código (Priority: P1) 🎯 MVP

**Goal**: nome e código na tela inicial levam direto à sala.

**Independent Test**: quickstart §2, passos 2 e 3.

- [ ] T021 [US1] Em `public/js/app.js`, função que cria o aviso de um campo (contracts/ui.md "Mensagens junto do campo"): `<p role="alert">` sempre na página, `aria-describedby`, `aria-invalid`, foco no campo e limpeza no `input`. Usá-la em `criarCampoNome` e `lerNomeDoCampo`, no lugar do aviso no topo, na tela inicial e na de nome
- [ ] T022 [US1] Em `public/js/app.js`, `mostrarTelaInicio`: divisória `ouEntre`, campo de código com os atributos de contracts/ui.md e botão "Entrar", na ordem do contrato; Enter no código → "Entrar"; Enter no nome → "Criar sala" com o código vazio (só espaços conta como vazio) e "Entrar" com ele preenchido (depende de T021)
- [ ] T023 [US1] Em `public/js/app.js`, `entrarPorCodigo`: conferir o nome e depois `interpretarEntrada(campo.value, location.origin)`; desabilitar os dois botões com "Entrando…"; `GET /api/salas/<código>`; com vaga, `pushState` e `mostrarTelaSala`; em qualquer erro, reabilitar os botões e avisar no campo do código. Ignorar a resposta se a tela inicial já não estiver aberta. Não apagar os campos em nenhum caso (depende de T019 e T022)
- [ ] T024 [US1] Em `public/estilos.css`, divisória com linha dos dois lados, `.linha-codigo` no padrão de `.linha-nome`, mensagem e borda de erro do campo com contraste suficiente, letra do campo de pelo menos 16 px

**Checkpoint**: o pedido original funciona de ponta a ponta.

---

## Phase 5: User Story 3 - Entender o que deu errado (Priority: P1)

**Goal**: uma mensagem certa para cada situação.

**Independent Test**: quickstart §2, passo 4; todas as linhas da tabela da US3.

- [ ] T025 [US3] Em `tests/unit/codigo-sala.test.js`, testar `motivoDaResposta({ status, cheia })`: 200 com vaga → `null`; 200 cheia → `"cheia"`; 404 → `"inexistente"`; 429 → `"muitas"`; sem resposta, 500 e 502 → `"falha"`. Implementar em `public/js/codigo-sala.js`
- [ ] T026 [US3] Em `public/js/app.js`, mapa único de motivo para texto (os de `interpretarEntrada` e os de `motivoDaResposta`) conforme a tabela de contracts/ui.md, usado por `entrarPorCodigo`; 404 também apaga `sala:<código>` (depende de T023 e T025)

**Checkpoint**: site pronto para revisão.

---

## Phase 6: User Story 5 - Celular, teclado e leitor de tela (Priority: P2)

**Goal**: digitar e colar sem atrito em qualquer aparelho.

**Independent Test**: roteiro §1 (teclado, leitor de tela, 320 px) e §2.

- [ ] T027 [US5] No navegador, com largura de 320 px e só com o teclado, conferir ordem do Tab, foco nos erros, leitura do código na árvore de acessibilidade e ausência de rolagem lateral na tela inicial (com erro) e na sala; corrigir em `public/js/app.js` e `public/estilos.css`

---

## Phase 7: Polish & publicação do site

- [ ] T028 [P] Atualizar o `README.md`: entrar com o código ou com o link; limite de tentativas; na "Implantação", o endereço de quem acessa vem do último item de `X-Forwarded-For`, e no `docker-compose.yml` com Caddy todos dividem o mesmo limite (research §4)
- [ ] T029 Rodar `npm test` e `npm run format:check`; fazer o quickstart §2 inteiro com dois perfis e anotar o resultado no `roteiro-teste-manual.md`
- [ ] T030 Itens **[decide]** do `roteiro-teste-manual.md` em aparelhos reais, com o Sergio, antes de publicar
- [ ] T031 Depois de publicar, com o ok do Sergio: roteiro §3 (limite na produção) e §4 com o app 1.2.0

---

## Phase 8: User Story 6 - Menu do app desktop (Priority: P3) · separada e opcional

**Goal**: "Entrar numa sala…" aceita código e link novo. Release própria; o site não espera por ela.

**Independent Test**: roteiro §4, última linha, e `TELAO_ENDERECO=http://localhost:3000 npm start` em `desktop/`.

- [ ] T032 [US6] Em `tests/unit/desktop/link-sala.test.js`: `caminhoDaSala` aceita o link novo e o código em todas as escritas da US1 e devolve `/sala/K7M4PQ`; recusa id de 22 caracteres, outra origem, código com caractere proibido e texto qualquer; e, para uma lista de textos, dá o mesmo resultado que `interpretarEntrada` do site
- [ ] T033 [US6] Em `desktop/src/logica/link-sala.js`, cópia do formato do código e aceitação do código sozinho; `ehDoSite` não muda (depende de T032)
- [ ] T034 [US6] Em `desktop/src/textos.js`, os textos de contracts/ui.md "App desktop 1.3.0"; valem no menu, na bandeja e na janela, sem mudar os nomes das chaves. Conferir se cabem em `desktop/src/entrar-link/entrar-link.html`
- [ ] T035 [US6] Versão 1.3.0 em `desktop/package.json` e `desktop/package-lock.json`; no `README.md`, a 1.3.0 entre as que vão depois do site. Tag `desktop-v1.3.0` só com ok próprio do Sergio e o site novo no ar

---

## Dependencies & Execution Order

```text
Phase 1 → Phase 2 (US4) → Phase 3 (US2) → Phase 4 (US1) → Phase 5 (US3) → Phase 6 (US5) → Phase 7 → publicar o site
                                                                                                        └→ Phase 8 (US6)
```

- **A Phase 2 vem antes da 3 por segurança**: nenhum commit deixa código curto sem limite.
- `app.js`, `estilos.css` e `servidor.js` são tocados em várias fases: uma pessoa por vez nesses arquivos.
- A Phase 8 pode ser escrita a qualquer momento depois da 1, mas só é publicada depois do site.

## Parallel Example

```text
Phase 1:  T001, T003
US4:      T004, T005; depois T007, T008
US2:      T011, T012, T013, T014
```

## Implementation Strategy

1. Phases 1 a 5 formam a menor entrega publicável: limite, código, tela inicial e erros **vão juntos**.
2. Phases 6 e 7 antes de publicar.
3. Phase 8 em seguida, com release própria.

## Notes

- Commits sem atribuição ao Claude. Sem push sem o ok do Sergio.
- Publicar reinicia o servidor e acaba com as salas abertas: escolher um horário sem ninguém.
- Fora do escopo: reconexão automática e tolerância a quedas.
