---

description: "Task list for T12 · Recado sobre a tela de quem transmite"
---

# Tasks: T12 · Recado sobre a tela de quem transmite

**Input**: Design documents from `/specs/012-recado-sobre-a-tela/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (ponte-recados.md,
ui-recados.md), quickstart.md

**Tests**: Incluídos (constituição, Princípio III). Em cada fase, os testes vêm antes da implementação e
devem falhar primeiro. Rodam com `npm test` na raiz, sem Electron. O que depende do sistema fica no
`roteiro-teste-manual.md`.

**Organization**: por user story. US1 e US2 formam o MVP e saem juntas.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: história a que a tarefa pertence

**Regras gerais**: decisões em [research.md](research.md) ("research §N"), campos e estados em
[data-model.md](data-model.md). Módulos de `desktop/src/logica/` não importam `electron`. Texto do app só em
`desktop/src/textos.js`. Nenhuma dependência nova. **Não tocar em `desktop/src/som-windows.js`** (outra
branch pode estar corrigindo o som). Após cada fase, `npm test` e `npm run format:check` passam na raiz.

### Constantes

```text
SILENCIO_MAXIMO_MS = 2500     INTERVALO_JANELA_MS = 100     build mínima do Windows = 19041
Reenvio do servidor: intervaloPingMs (1000)     Janela do teste: 96×48
WDA_EXCLUDEFROMCAPTURE = 0x11     DWMWA_EXTENDED_FRAME_BOUNDS = 9     GA_ROOTOWNER = 3
Canais: telao:recados, telao:recados-pronta, telao:recados-mostrar
```

---

## Phase 1: Setup

**Purpose**: versão e texto novos

- [X] T001 [P] Subir `version` para `1.2.0` em `desktop/package.json` e `desktop/package-lock.json` (`npm version 1.2.0 --no-git-tag-version` dentro de `desktop/`)
- [X] T002 [P] Adicionar `recadosSobreATela: "Mostrar recados sobre a minha tela"` a `desktop/src/textos.js`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: levar os recados do servidor até o processo principal do app, validados

**⚠️ CRITICAL**: nenhuma história começa antes desta fase

### Tests

- [X] T003 [P] Testes em `tests/unit/desktop/recados.test.js` para `desktop/src/logica/recados.js`. `suportaRecadosNaTela({ plataforma, versaoSistema, ambiente })`: `win32` com build 19041 e 22631 → `true`, 18363 e versão ilegível → `false`; `linux` com `DISPLAY` e `XDG_SESSION_TYPE` `x11`, `tty` ou ausente → `true`; `linux` com `XDG_SESSION_TYPE=wayland`, com `WAYLAND_DISPLAY` (XWayland) ou sem `DISPLAY` → `false`; `darwin` → `false`. `validarRecados(entrada)`: `null` → `null`; não lista ou mais de 6 itens → `undefined`; descarta item com `id` fora de 1 a 64 caracteres ou repetido, `nome` fora de 1 a 200 unidades, `texto` fora de 1 a 2000 unidades ou só espaços, `x`/`y` não finitos ou fora de 0 a 1, `apagando` não boolean; mantém a ordem e só os seis campos do contrato; `<b>oi</b>` passa intacto
- [X] T004 [P] Testes em `tests/unit/recados-tela-real.test.js` para `recadosParaATelaReal(lista, idProprio, compartilhando)`: não compartilhando → `null`; compartilhando sem recados → `[]`; exclui recado próprio, recado sobre a tela de outra pessoa e texto só com espaços; mantém a ordem; devolve só `id`, `nome`, `texto`, `x`, `y`, `apagando`
- [X] T005 [P] Testes em `tests/unit/ponte-desktop.test.js`: `informarRecados` sem ponte e com ponte antiga (sem a função) não faz nada; com a ponte nova repassa `null` e a lista
- [X] T006 [P] Testes em `tests/integration/websocket.test.js`, com `intervaloPingMs` curto: com um recado ativo, todos da sala recebem a mesma mensagem `recados` de novo a cada intervalo, sem ninguém mexer; sem recados, e depois que o último some, nada é reenviado; outra sala não recebe nada. **Adaptar os testes que supõem que a próxima lista é diferente** ("o recado começa a apagar depois do prazo e some depois do fade", "escrever durante o fade traz o recado de volta" e os outros que leem "o próximo `recados`" depois de uma mudança): `esperarRecados(cliente, condicao)` descarta as listas até a condição valer, como o `esperarLista`; as verificações de conteúdo e de tempo ficam iguais, e nenhuma é removida

### Implementation

- [X] T007 [P] Implementar `desktop/src/logica/recados.js` (`suportaRecadosNaTela`, `validarRecados`) conforme data-model "Recado repassado" e research §3
- [X] T008 [P] Criar `public/js/recados-tela-real.js` com `recadosParaATelaReal`
- [X] T009 [P] Adicionar `informarRecados` a `public/js/ponte-desktop.js` (nos dois ramos; `ponte.informarRecados?.(lista)`) e a `desktop/src/preload.cjs` (`ipcRenderer.send("telao:recados", recados)`, em todos os sistemas)
- [X] T010 Em `src/salas.js`, expor `salasComRecados()` (ids das salas com recado ativo); em `src/servidor.js`, chamar `enviarRecados` para cada uma no intervalo `verificacao` que já existe (research §7)
- [X] T011 Em `public/js/app.js`, chamar `ponteDesktop.informarRecados(recadosParaATelaReal(...))` em `aoReceberRecados` e no `aoMudar` do botão `tela`, direto no evento, sem timer nem `requestAnimationFrame` (depende de T008 e T009)

**Checkpoint**: `npm test` passa; no navegador nada mudou; o app 1.1.0 com este site funciona como antes.

---

## Phase 3: User Stories 1 e 2 - Ver os recados sobre a tela, sem nada preso (Priority: P1) 🎯 MVP

**Goal**: ao transmitir a tela inteira, os recados dos outros aparecem na tela real, sem atrapalhar, sem ir
na captura do Windows, e somem em todos os fins do FR-009.

**Independent Test**: quickstart §3, no Windows e no X11.

### Tests for User Stories 1 and 2 ⚠️

> Escrever primeiro e ver falhar.

- [X] T012 [P] [US1] Testes em `tests/unit/desktop/area-recados.test.js` para `areaDaTela({ displayId, monitores })`: acha o monitor certo entre dois, inclusive com `x` negativo e escalas diferentes; `displayId` vazio ou desconhecido com um monitor → ele; com dois → `null`; sem monitores → `null`
- [X] T013 [P] [US1] Testes em `tests/unit/desktop/teste-da-janela.test.js` para `corMedia(bitmapBGRA)`, `avaliarTeste({ controle, marca, vazio, exigeExclusao })` e `precisaDeTeste({ suporta, plataforma, fonteId })`, cobrindo as tabelas "Teste da janela" do data-model: só passa no Windows com as três ≈ A, e no X11 com marca ≈ B e o resto ≈ A; **na dúvida, reprova**: controle ausente da captura, marca visível, meio visível ou preta no Windows, marca invisível no X11, vazio preto, cor inesperada, leitura `null`, bitmap vazio. `precisaDeTeste`: tela em Windows e X11 e janela só no Windows; nunca sem suporte
- [X] T014 [P] [US2] Testes em `tests/unit/desktop/controle-recados.test.js` para `criarControleDosRecados`, com janela, área e relógio falsos. Aparecer: só abre janela com recado, fonte aprovada, opção ligada e área; abre vazia e só recebe recados depois de confirmada; não confirmada → destruída e fonte reprovada; recados novos vão para a mesma janela; área nova move a janela. Sumir: lista vazia, `null`, opção desligada, área `null` e `limpar()` destroem na hora; 2500 ms sem mensagem destroem, e a mensagem seguinte mostra de novo; mensagens a cada 1000 ms mantêm; mensagem inválida não renova o prazo; `limpar()` durante a abertura não deixa a janela aparecer; `limpar()` duas vezes não quebra; depois de `limpar()`, recados sem fonte nova não abrem nada; nenhum timer sobra. **`null` não esquece a fonte**: A já escolheu a fonte, B também compartilha, C escreve sobre a tela de B e a página de A manda `null` antes de `compartilhando` virar verdadeiro; em seguida, os recados de A têm de aparecer
- [X] T015 [P] [US1] Teste em `tests/unit/desktop/estilo-recados.test.js`: lê `public/estilos.css` e `desktop/src/recados/recados.css` e confere que a duração do deslize e a do fade de `.recado` são iguais nos dois

### Implementation for User Stories 1 and 2

- [X] T016 [P] [US1] Implementar `areaDaTela` em `desktop/src/logica/area-recados.js`
- [X] T017 [P] [US1] Implementar `corMedia` e `avaliarTeste` em `desktop/src/logica/teste-da-janela.js`
- [X] T018 [P] [US2] Implementar `desktop/src/logica/controle-recados.js` conforme os estados do data-model
- [X] T019 [P] [US1] Criar `desktop/src/janelas-windows.js`: carrega `koffi` sob demanda, só no Windows, e expõe `protegidaDaCaptura(handle)` com `GetWindowDisplayAffinity` igual a `0x11`; qualquer falha de carga ou leitura → `false`, com registro no log
- [X] T020 [P] [US1] Criar a página em `desktop/src/recados/`: `recados.html` (`lang="pt-BR"`, CSP `default-src 'none'; script-src 'self'; style-src 'self'`), `preload-recados.cjs` (`window.telaoRecados = { pronta, aoMostrar }`), `recados.css` (aparência do site, posição por `translate` com `--x` e `--y`, research §5; fundo transparente; movimento reduzido) e `recados.js`: reaproveita o elemento de cada `id`, `nome` e `texto` só por `textContent`, ordem da lista = ordem de desenho, recado novo nasce no lugar sem deslizar, classe `apagando`; chama `pronta()` depois de dois `requestAnimationFrame`; aberta com `#controle` ou `#marca`, pinta o desenho do teste da janela (T022; data-model "Teste da janela")
- [X] T021 [US1] Criar `desktop/src/recados-na-tela.js`: `criarJanelaDosRecados(area, { protegida, ancora })` com as opções do research §1, lendo o contorno `OPACIDADE_DOS_RECADOS` de `desktop/src/config.js` (único ponto, research §2), e `configurarRecadosNaTela(janelaPrincipal, { ligado })` (`ligado: () => true` até a T037), que liga o controle ao Electron: `telao:recados` só do frame principal da janela principal; `telao:recados-pronta` só do `webContents` da janela atual, seguida de `protegidaDaCaptura` no Windows; `setBounds` repetido uma vez se `getBounds` diferir; `display-metrics-changed`, `display-added` e `display-removed` → `revisar()`. Fonte `window:…` ainda não tem área. Sem suporte, devolve um objeto inerte (depende de T007, T016, T018 a T020)
- [X] T022 [US1] Criar `desktop/src/teste-da-janela.js`: `testarJanela({ monitor })` abre o controle e a protegida (mesma função de criação) no canto do monitor da fonte, espera as duas páginas prontas, confere a proteção no Windows, captura esse monitor uma vez com `desktopCapturer`, lê só as três regiões e avalia. **A captura traz todos os monitores: só na memória, nunca em arquivo, log ou IPC; soltar a referência e destruir as janelas sempre, em `finally`.** Erro ou mais de 1500 ms → reprovado. Repete a cada compartilhamento, sem guardar resultado (research §2; depende de T017 e T021)
- [X] T023 [US1] Em `desktop/src/captura.js`: no início de cada pedido, `limpar()`; depois da escolha no seletor e **antes** de responder ao pedido, se `precisaDeTeste`, aguardar `testarJanela` (mesmo com a opção desligada, para ela poder ser ligada no meio) e chamar `definirFonte({ id, displayId: fonte.display_id }, aprovada)`. Falha no teste não impede o compartilhamento. No seletor do sistema (Wayland), nada muda (depende de T021 e T022)
- [X] T024 [US2] Em `desktop/src/recados-na-tela.js`, ligar todos os fins a `limpar()` (tabela do research §7): `telao:sala` com `false`, `did-navigate`, `render-process-gone` da página do site, `closed` da janela principal; `render-process-gone` da janela dos recados destrói só ela
- [X] T025 [US1] Em `desktop/src/principal.js`, criar os recados na tela antes de `configurarCaptura` e passá-los a ela, sem mudar instância única, bandeja, atualização nem `window-all-closed`
- [X] T026 [P] [US1] Em `.github/workflows/desktop.yml`, no passo que carrega os módulos no `telao.exe`, declarar também todas as funções de `janelas-windows.js`, inclusive as da US3: `GetWindowDisplayAffinity`, `IsWindow`, `IsIconic`, `GetForegroundWindow` e `GetAncestor` (user32) e `DwmGetWindowAttribute` (dwmapi); nos dois sistemas, conferir que `src/recados/recados.html` está no `app.asar`. A conferência de que o Linux não leva o `koffi` continua igual

**Checkpoint**: MVP. `npm test` passa; quickstart §3 no Windows e no X11, com tela inteira.

---

## Phase 4: User Story 3 - Recados sobre a janela transmitida (Priority: P2)

**Goal**: no Windows, os recados acompanham a janela transmitida e só aparecem com ela em uso.

**Independent Test**: no Windows, transmitir uma janela menor que a tela; mover, redimensionar, trocar de
monitor, cobrir e minimizar com um recado visível.

**Linux com X11**: sem tarefa. Por decisão do Sergio, com uma janela os recados ficam só no Telão (spec,
FR-008); a T031 garante que não há área nesse caso.

- [ ] T027 [P] [US3] Testes em `tests/unit/desktop/area-recados.test.js` para `areaDaJanela({ existe, minimizada, emUso, limites })`: `limites` só com tudo favorável; não existe, minimizada, fora de uso, largura ou altura zero, ou `limites` `null` → `null`
- [ ] T028 [P] [US3] Testes em `tests/unit/desktop/controle-recados.test.js` para a consulta periódica: com fonte `window:…` e recado, `revisar()` a cada 100 ms, mesmo com a área `null`; com `screen:…`, sem recado ou depois de `limpar()`, nenhuma consulta; a janela sai de uso → destruída; volta com o recado ainda valendo → mostrada na área nova
- [ ] T029 [US3] Implementar `areaDaJanela` em `desktop/src/logica/area-recados.js` e a consulta periódica em `desktop/src/logica/controle-recados.js`
- [ ] T030 [US3] Em `desktop/src/janelas-windows.js`, adicionar `estadoDaJanela(hwnd)` → `{ existe, minimizada, emUso, limites }` com `IsWindow`, `IsIconic`, `GetForegroundWindow` + `GetAncestor(GA_ROOTOWNER)` e `DwmGetWindowAttribute(DWMWA_EXTENDED_FRAME_BOUNDS)`; `limites` em pixels físicos; falha → `existe: false`
- [ ] T031 [US3] Em `desktop/src/recados-na-tela.js`, usar `hwndDaFonte` (`logica/som-windows.js`, só importar), `estadoDaJanela` e `screen.screenToDipRect(null, …)` para a área de fontes `window:…` no Windows; no Linux, `null` (depende de T029 e T030)

**Checkpoint**: US3 no Windows. A tela inteira continua igual nos dois sistemas.

---

## Phase 5: User Story 4 - Desligar os recados sobre a minha tela (Priority: P2)

**Goal**: opção marcada por padrão, no menu Telão e na bandeja, com efeito imediato e lembrada.

**Independent Test**: desmarcar pela bandeja com um recado na tela; reabrir o app; marcar de novo durante a
transmissão.

- [ ] T032 [P] [US4] Testes em `tests/unit/desktop/avisos.test.js`: `lerPreferencias` devolve `recadosSobreATela: true` para arquivo ausente, inválido, campo ausente ou de outro tipo, e `false` só para `false`; `mudarRecados(preferencias, ligado)` devolve objeto novo sem mudar os avisos; `marcarAviso` preserva o campo
- [ ] T033 [P] [US4] Testes em `tests/unit/desktop/bandeja.test.js`: com `recados: true` ou `false`, o menu tem o item `{ acao: "alternarRecados", texto, marcado }` antes do separador, dentro e fora de sala; com `recados: null` (sem suporte), o menu é igual ao de hoje
- [ ] T034 [US4] Implementar em `desktop/src/logica/avisos.js` e `desktop/src/logica/bandeja.js`
- [ ] T035 [US4] Em `desktop/src/preferencias.js`, adicionar `recadosLigados()`, `alternarRecados()` (grava) e `aoMudarRecados(ouvinte)`
- [ ] T036 [US4] Item de marcar em `desktop/src/janela.js` (menu Telão, depois de Recarregar) e em `desktop/src/bandeja.js`, os dois atualizados por `aoMudarRecados`; sem suporte, não aparece (contracts/ui-recados.md)
- [ ] T037 [US4] Em `desktop/src/principal.js`, passar `recadosLigados` como `ligado` e chamar `revisar()` em `aoMudarRecados`

**Checkpoint**: US4 completa; o app sem bandeja (GNOME puro) tem a opção no menu da janela.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T038 [P] Criar `specs/012-recado-sobre-a-tela/roteiro-teste-manual.md` no formato do da T11 (passo, esperado, onde ajustar), nesta ordem. **Windows 10 22H2**: **[decide]** o teste da janela passa e o amigo vê um recado só, em tela inteira e em janela (se falhar, abrir com `TELAO_RECADOS_OPACIDADE=0.99`, research §2); **[decide]** tempo até o recado aparecer, até 1 s; cliques, rolagem, arrastar e digitar por baixo; Alt+Tab e barra de tarefas sem a janela; jogo sem bordas; jogo em tela cheia exclusiva; escalas de 100, 125, 150 e 200%; dois monitores com escalas diferentes; mudar a resolução e desligar o monitor com recado na tela; bloqueio e pedido de administrador; US3 inteira, com o ponto dentro de 1%; US4; cada linha da tabela de limpeza do research §7, inclusive encerrar o app à força e queda silenciosa da internet; Telão minimizado e na bandeja; seletor sem a janela dos recados; fechar o app e atualizar da 1.1.0; 5 recados se movendo com um jogo aberto; engasgos do jogo quando um recado aparece (a janela é criada na hora) e quando some; HDR ligado. **Windows 11**: repetir o essencial. **Windows anterior à 2004**: sem opção e sem recado. **X11**: tela inteira, recado em dobro, sem compositor (não pode ficar preto), jogo que suspende o compositor depois do teste (pode abrir preto; plano B no research §3), tela cheia, duas telas, várias áreas de trabalho, janela transmitida sem recado sobre a tela. **Wayland e XWayland**: sem opção e sem recado. **Navegador e app 1.1.0**: nada muda
- [ ] T039 [P] Atualizar `desktop/NOTAS-DA-VERSAO.md` com o texto final de contracts/ui-recados.md "Notas da versão" (FR-014)
- [ ] T040 [P] Atualizar a seção "App desktop" do `README.md`: o recurso, a opção, as limitações e quando vale cada ordem de publicação: release antes do site quando o site oferece algo que só existe na release (T11); site e servidor antes da release quando o app novo depende deles (T12)
- [ ] T041 Rodar `npm test` e `npm run format:check` na raiz e abrir o app em desenvolvimento no sistema disponível, conferindo que cria sala, compartilha e fecha sem erro
- [ ] T043 [P] Informativo, em `.github/workflows/desktop.yml`: job separado que instala o app empacotado em `windows-2022` (build 20348, anterior à 22621, onde a #47834 pode aparecer) e `windows-latest`, roda o teste da janela com e sem o contorno e mostra o resultado; nunca reprova o build nem segura a publicação
- [ ] T042 Executar o `roteiro-teste-manual.md` em Windows e Linux reais e anotar os resultados; os itens **[decide]** antes de publicar a release

---

## Dependencies & Execution Order

```text
Phase 1 → Phase 2 → Phase 3 (US1 + US2, MVP) → Phase 4 (US3)
                                             → Phase 5 (US4)
                                    Phases 4 e 5 → Phase 6
```

- US3 e US4 dependem do MVP e não uma da outra. As duas mexem em `controle-recados` ou `principal.js` em
  trechos diferentes; em paralelo, combinar a integração.
- Dentro de cada fase: testes, regra pura, módulo de sistema, ligação.
- T042 precisa dos instaladores e do site novo no ar (ou local). É o que confirma o FR-004.

## Parallel Example: User Stories 1 and 2

```text
Testes:         T012, T013, T014, T015
Implementação:  T016, T017, T018, T019, T020 → T021 → T022 → T023; T024 e T025 depois de T021
```

## Implementation Strategy

1. Phases 1 e 2: os recados chegam ao app; nada visível muda.
2. Phase 3 inteira: MVP. Não publicar a US1 sem a US2.
3. US3 e US4; depois a Phase 6. Não há Windows aqui: a implementação segue até o fim, e o que depende de
   máquina real fica no roteiro, com onde ajustar.
4. **Antes de publicar**, conferir no Windows 10 22H2 os itens [decide] do teste da janela. Se a proteção não
   funcionar lá, o app não mostra recados sobre a tela, sem vazar; a decisão volta ao Sergio.
5. Publicar o site e o servidor; depois a tag `desktop-v1.2.0`.

## Notes

- Commits sem atribuição ao Claude. Sem push sem o ok do Sergio.
- Seguir a janela no X11 é tarefa futura (spec, Assumptions).
