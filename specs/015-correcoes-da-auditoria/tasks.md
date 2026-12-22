# Tasks: T15 · Correções da auditoria

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md)

**Tests**: em cada história, o teste vem antes e deve falhar primeiro. `[P]`: arquivos diferentes, pode ser em paralelo.

## US1 - Aviso de mídia (research §1)

- [X] T001 [P] [US1] Testes em `tests/unit/falhas-midia.test.js` e `tests/unit/midia.test.js`: por fonte; chegada, fim da publicação, saída, nova tentativa, reconexão e encerramento; falha sem publicação
- [X] T002 [US1] Criar `public/js/falhas-midia.js` e usá-lo em `public/js/midia.js` (`idsComFalha(fonte)`, `aoMudarFalhas`)
- [X] T003 [US1] Trocar `pessoasSemMidia` em `public/js/app.js` pela falha de cada fonte; texto do som da transmissão em `public/js/textos.js`

## US2 - Som do Windows (research §2)

- [X] T004 [P] [US2] Testes em `tests/unit/desktop/controle-som.test.js`: queda, `stop()` que lança, aviso único, sem temporizador sobrando, parar durante o início, parar e iniciar de novo
- [X] T005 [US2] Criar `desktop/src/logica/controle-som.js` e usá-lo em `desktop/src/som-windows.js`
- [X] T006 [P] [US2] Testes em `tests/unit/som-desktop.test.js`: parar durante `somDaTela` e `addModule`, e reiniciar em cada caso
- [X] T007 [US2] Uma sessão por início em `public/js/som-desktop.js`

## US3 - Linux (research §3)

- [X] T008 [US3] Testes em `tests/unit/desktop/captura.test.js`: ambiente e id da fonte, com um e vários monitores
- [X] T009 [US3] Ajustar `desktop/src/logica/captura.js` e `desktop/src/captura.js` (tipos e comentários)
- [X] T010 [US3] Corrigir `specs/011-app-desktop/research.md` §5 e o roteiro manual da T11 (seção 4)

## US4 - Recado no limite (research §4)

- [X] T011 [US4] Teste em `tests/unit/area-tela.test.js`, com página falsa: digitar e colar no limite, colar sem texto, Enter
- [X] T012 [US4] Renovar o prazo em `public/js/area-tela.js`

## US5 - Publicação (research §5)

- [X] T013 [P] [US5] Job `testes` em `.github/workflows/build.yml` e `.github/workflows/desktop.yml`
- [X] T014 [P] [US5] Tolerância, ping e fechamento em `tests/integration/websocket.test.js` e `auxiliares.js`; repetir a carga que falhava

## Verificação

- [X] T015 `npm test` e `npm run format:check`
- [X] T016 Conferir o recado no limite num navegador de verdade (Chromium, teclado; a colagem fica só no teste automático)
- [X] T017 Criar `roteiro-teste-manual.md` para Windows e Linux Wayland

## Pendentes: afirmações não confirmadas e testes em aparelho

- [ ] T018 **Manual**: som do Windows, parar e recomeçar (roteiro §1)
- [ ] T019 **Manual, não confirmado**: a queda do dispositivo preenche `lastError` na captura por processo (roteiro §1)
- [ ] T020 **Manual, não confirmado**: portal com telas e janelas, sem segundo seletor; sessão sem portal (roteiro §2)
- [ ] T021 **Manual, não confirmado**: depois de uma queda curta, o servidor de mídia responde ao novo pedido de uma trilha que tinha falhado (roteiro §3)
