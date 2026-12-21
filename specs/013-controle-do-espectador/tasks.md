---

description: "Task list for T13 · Controle do espectador"
---

# Tasks: T13 · Controle do espectador

**Input**: Design documents from `/specs/013-controle-do-espectador/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui.md, quickstart.md

**Tests**: Incluídos (constituição, Princípio III). Em cada fase, os testes vêm antes da implementação e devem falhar
primeiro. O que depende de DOM, tela cheia ou aparelho fica no `roteiro-teste-manual.md`.

**Organization**: por user story. US1 e US2 formam a primeira entrega.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: história a que a tarefa pertence

**Regras gerais**: decisões em [research.md](research.md) ("research §N"), regras em [data-model.md](data-model.md),
textos e rótulos em [contracts/ui.md](contracts/ui.md). Texto visível só em `public/js/textos.js`. Nenhuma dependência
nova. **Não tocar em `src/` nem em `desktop/`.** Após cada fase, `npm test` e `npm run format:check` passam.

### Constantes

```text
CHAVE_VOLUMES = "volumes"     PASSO_DO_VOLUME = 5     ESPERA_TESTE_VOLUME_MS = 50     CONTROLES_VISIVEIS_MS = 3000
Tipos de som: "transmissao", "voz"
```

---

## Phase 1: Setup

- [ ] T001 [P] Adicionar `som-desligado` e `fechar` à lista de `tests/unit/icones.test.js` e a `public/js/icones.js` (Lucide "volume-x": o mesmo corpo de `som` com `linha(22, 9, 16, 15)` e `linha(16, 9, 22, 15)`; Lucide "x": `caminho("M18 6 6 18")` e `caminho("m6 6 12 12")`)
- [ ] T002 [P] Criar `tests/unit/textos.test.js` para `transmitindoAgora` (um nome; dois ou mais, com a contagem) e os rótulos com nome, e adicionar a `public/js/textos.js` os textos de contracts/ui.md "Textos novos"

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: a mídia passa a perguntar que som cada pessoa tem

**⚠️ CRITICAL**: nenhuma história começa antes desta fase

- [ ] T003 Testes em `tests/unit/midia.test.js`: ao receber voz e som da tela, cada `<audio>` recebe o `volume` e o `muted` de `somDe(identidade, tipo)` **antes** do `play()`, com `tipo` `"voz"` ou `"transmissao"`; `atualizarSons()` reaplica a todos os elementos existentes, sem criar outros nem mexer em vídeo; sem `somDe`, volume 1 e sem silêncio; pessoa que sai e volta com a mesma identidade recebe o som atual, não o antigo
- [ ] T004 Implementar em `public/js/midia.js` a opção `somDe = () => ({ volume: 1, mudo: false })`, aplicada em `tocar`, e a função exposta `atualizarSons()` (research §3). Conexão, envio e assinaturas não mudam (depende de T003)

**Checkpoint**: `npm test` passa; nada mudou para quem usa.

---

## Phase 3: User Story 1 - Assistir só se quiser, e fechar quando quiser (Priority: P1) 🎯 MVP

**Goal**: nenhuma transmissão de outra pessoa abre sem clique; fechar para imagem, som e download.

**Independent Test**: quickstart §2, passos 1, 2, 4 e 5.

### Tests for User Story 1 ⚠️

> Escrever primeiro e ver falhar.

- [ ] T005 [P] [US1] Em `tests/unit/destaque.test.js`, trocar os quatro testes da regra antiga (outra pessoa vai para o destaque; com dois, o mais recente; escolha que parou volta para a mais recente; miniaturas sem escolha) pela tabela "Destaque" do data-model: só os outros transmitindo e sem escolha → `null` e todas em `miniaturas`, da mais recente à mais antiga; escolha que parou → a própria, se houver, ou `null`; própria e outra mais recente, sem escolha → a própria; escolha válida vence a própria. Os demais testes ficam como estão
- [ ] T006 [P] [US1] Em `tests/unit/midia.test.js`, testar que `assistindo` de "b" para `null` chama `setSubscribed(false)` na imagem e no som da tela de "b", mantém voz e câmera assinadas, e que nova publicação de tela de "b" com `assistindo: null` não é assinada

### Implementation for User Story 1

- [ ] T007 [US1] Em `public/js/destaque.js`, `destaque = escolhido ?? propria ?? null`, atualizando os comentários que citam a T05 FR-018 (depende de T005)
- [ ] T008 [US1] Em `public/js/area-tela.js`: sem destaque e com miniaturas, mostrar o aviso `transmitindoAgora` antes delas, com a classe `convite` nas miniaturas e o texto visível `verTelaDe(nome)` mais `marcaSemSom` se for o caso; incluir em `div.destaque` um grupo `.controles-tela` com "Fechar transmissão" (só quando `!propria`, inclusive com falha de imagem) e o "Tela cheia" atual; novo callback `aoFechar()`. Refazer as miniaturas só quando id, nome, som, `propria` ou o modo convite mudarem (research §6)
- [ ] T009 [US1] Em `public/js/area-tela.js`, foco (FR-016): depois de abrir pelo botão, focar "Fechar transmissão" (ou "Tela cheia", na própria); depois de fechar, focar o botão da transmissão fechada (depende de T008)
- [ ] T010 [US1] Em `public/js/app.js`: `aoFechar` põe `escolha = null` e chama `atualizarTela()`; guardar o id em destaque e passar `somDe` a `criarMidia`, devolvendo `mudo: true` para o som de toda transmissão que não é a aberta (data-model "Som aplicado"); em `atualizarTela`, chamar `midia.atualizarSons()` antes de enviar `assistindo`; criar na sala a região `role="status"` permanente e escondida, escrita só quando o texto do aviso muda. Atualizar os comentários de `escolha` (depende de T004, T007 e T008)
- [ ] T011 [US1] Em `public/estilos.css`: `.controles-tela` no canto superior direito, com "Tela cheia" dentro e dica abaixo; aviso e miniaturas `convite` em estilo principal; classe para texto só de leitor de tela; colunas da sala largas por `:has(div.destaque)` em vez de `#area-tela[hidden]` (research §9), mantendo o palco com aviso acima das câmeras

**Checkpoint**: entregável sozinha. Quickstart passos 1, 2, 4 e 5; recados e própria tela como antes.

---

## Phase 4: User Story 2 - Ajustar e silenciar o som da transmissão (Priority: P1)

**Goal**: volume e silêncio da transmissão, só para quem assiste, lembrado por nome.

**Independent Test**: quickstart §2, passos 3 e 6 (parte da transmissão).

### Tests for User Story 2 ⚠️

- [ ] T012 [P] [US2] Criar `tests/unit/volumes.test.js` para `criarVolumes({ ler, salvar })`, conforme o data-model "Volumes". Padrão 100 sem silêncio; `transmissao` e `voz` do mesmo nome são independentes; nomes diferentes também, inclusive `__proto__`; `experimentar` vale em `de` e não chama `salvar`; arrastar 60 → 5 → 0 e soltar em 0 → `mudo`, e `alternarMudo` volta a 60; soltar acima de 0 grava e desfaz o silêncio; voltar a 100 tira o par gravado; silêncio nunca é gravado; formato gravado `{"transmissao":[["Ana",30]],"voz":[]}`; leitura de texto ausente, JSON inválido, tipo errado, nome vazio e número fora de 1 a 100 ignora só o item ruim; `salvar` que não guarda nada não impede o uso
- [ ] T013 [US2] No mesmo arquivo, `mudancaDeVolumePermitida({ criarAudio, esperar })`: áudio que mantém 0.5 → `true`; áudio que volta a 1 **só depois** da espera (iPhone) → `false`

### Implementation for User Story 2

- [ ] T014 [US2] Implementar `public/js/volumes.js` (depende de T012 e T013)
- [ ] T015 [P] [US2] Criar `public/js/controle-de-som.js`: `criarControleDeSom({ aoExperimentar, aoMudar, aoAlternarMudo })` → `{ elemento, atualizar({ volume, mudo, ajustavel, rotulos }) }`, com botão e `range` (0 a 100, passo 5) conforme contracts/ui.md: `input` → `aoExperimentar`, `change` → `aoMudar`; valor 0 quando `mudo`; `aria-valuetext`; `range` escondido quando `!ajustavel`; elementos nunca recriados
- [ ] T016 [US2] Em `public/js/area-tela.js`, pôr o controle em `.controles-tela`, antes de "Fechar transmissão", só com transmissão de outra pessoa e com som; receber o estado do som em `atualizar` e os três callbacks; no `mousedown` que protege o campo de recado, liberar **só** `input[type=range]` (research §8; depende de T008 e T015)
- [ ] T017 [US2] Em `public/js/app.js`: criar os volumes ao entrar na sala, com `lerArmazenado` e `salvarArmazenado`; rodar `mudancaDeVolumePermitida` uma vez por página; usar `volumes.de("transmissao", nome)` em `somDe` (0–100 → 0–1); a cada mudança, `midia.atualizarSons()` e `atualizarTela()`; ao soltar o volume ou alternar o silêncio com "Ativar som" visível, chamar `midia.ativarSom()` (FR-014; depende de T010, T014 e T016)
- [ ] T018 [US2] Em `public/estilos.css`, estilo do `range` (a regra geral de `input` tem borda e preenchimento a desfazer), foco visível e alvos de 2,5 rem, ou 2,75 rem em `@media (pointer: coarse)`; caber em 320 px

**Checkpoint**: US1 e US2 completas: é o pedido original. Pode ir para revisão e publicação.

---

## Phase 5: User Story 3 - Ajustar a voz de cada pessoa (Priority: P2)

**Goal**: volume e silêncio por voz, na lista.

**Independent Test**: quickstart §2, passo 6; arrastar enquanto outra pessoa liga e desliga o microfone.

- [ ] T019 [US3] Em `tests/unit/volumes.test.js`, testar `somPara({ tipo, pessoa, idAberta, volumes })`, a tabela "Som aplicado" do data-model inteira, com pessoa ausente da lista e volume convertido para 0–1; extrair essa função pura de `app.js` para `public/js/volumes.js` e usá-la em `somDe`, incluindo `voz`
- [ ] T020 [US3] Em `public/js/app.js`, `mostrarLista`: refazer só os dados da pessoa, num elemento próprio dentro do `li`; criar uma vez por item, exceto o próprio, o botão de som (`aria-expanded`, `aria-controls`) e o painel com `criarControleDeSom`; atualizar rótulos e ícone a cada lista e a cada mudança, sem recriar nem recolher (FR-009, FR-010; depende de T019)
- [ ] T021 [US3] Em `public/estilos.css`, botão no fim da linha, `som-desligado` em `--vermelho-claro`, painel na segunda linha do item, nome longo com reticências em 20 rem e em 320 px

**Checkpoint**: US3 completa; a lista se comporta como antes para quem não abre o painel.

---

## Phase 6: User Story 4 - Tela cheia, teclado e celular (Priority: P2)

**Goal**: controles alcançáveis em tela cheia, sem atrapalhar a imagem.

**Independent Test**: quickstart §2, passos 7 e 8; roteiro §1 (tela cheia, teclado, leitor de tela) e §2.

- [ ] T022 [US4] Em `public/js/area-tela.js`, a classe `mostrando-controles` por 3000 ms, renovada por `pointermove` com `pointerType` diferente de `touch`, por `click` na imagem e por `input` ou `click` nos controles; limpar o prazo ao sair da tela cheia. O toque revela no `click`, nunca no `pointerdown` (research §7)
- [ ] T023 [US4] Em `public/estilos.css`, em `div.destaque:fullscreen`, `.controles-tela` com opacidade 0 e `pointer-events: none`, visível com `mostrando-controles`, com `:has(:focus-visible)` e, em `@media (hover: hover)`, com `:hover`; só opacidade na transição

**Checkpoint**: as quatro histórias completas.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T024 [P] Atualizar o `README.md`: ninguém assiste sem clicar em "Ver a tela de X"; como fechar; volume e silêncio da transmissão e de cada voz, lembrados por nome; no iPhone, só silenciar
- [ ] T025 Rodar `npm test` e `npm run format:check`; com LiveKit local e três perfis, fazer o quickstart §2 inteiro e anotar o resultado no `roteiro-teste-manual.md`
- [ ] T026 Executar o resto de `roteiro-teste-manual.md` em aparelhos reais; os itens **[decide]** antes de publicar

---

## Dependencies & Execution Order

```text
Phase 1 → Phase 2 → Phase 3 (US1, MVP) → Phase 4 (US2) → Phase 5 (US3)
                                                       → Phase 6 (US4)
                                             Phases 5 e 6 → Phase 7
```

- US2 usa o grupo de controles e o `somDe` da US1. US3 usa `volumes.js` e `controle-de-som.js` da US2. US4 revela os
  controles da US1 e da US2; não depende da US3.
- `app.js`, `area-tela.js` e `estilos.css` são tocados em várias fases: uma pessoa por vez nesses arquivos.
- T026 precisa do site no ar, ou acessível por `https`, e de um iPhone.

## Parallel Example

```text
Phase 1:  T001, T002
US1:      T005, T006
US2:      T012 + T013 (mesmo arquivo, uma pessoa) com T015
```

## Implementation Strategy

1. Phases 1 a 3: MVP. Já resolve "obrigado a assistir".
2. Phase 4: completa o pedido original. **Publicar US1 e US2 juntas, no mínimo.**
3. Phases 5 e 6, em qualquer ordem; depois a 7.
4. Só o site é publicado; o app desktop não precisa de release.

## Notes

- Commits sem atribuição ao Claude. Sem push sem o ok do Sergio.
- Se o roteiro confirmar o problema de qualidade no Firefox (research §2), abrir tarefa própria: mexe em quem transmite.
