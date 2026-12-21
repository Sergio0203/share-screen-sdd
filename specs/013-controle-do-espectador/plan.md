# Implementation Plan: T13 · Controle do espectador

**Branch**: `013-controle-do-espectador` | **Date**: 2026-12-21 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/013-controle-do-espectador/spec.md`

## Summary

Nenhuma transmissão de outra pessoa abre sem clique: o destaque passa a ser a escolhida, ou a própria, ou nenhuma
(research §1). Fechar é desfazer a escolha; o que já existe (`assistindo: null` e `setSubscribed(false)`) para o
download (§2). Volume e silêncio vão nos `<audio>` que a mídia já cria, por uma função que diz o som de cada pessoa
(§3), com um módulo puro que lembra os volumes por nome (§5). Um componente de som serve à transmissão e à lista
(§6). Só `public/` muda: sem servidor, sem `desktop/`, sem dependência nova.

## Technical Context

**Language/Version**: JavaScript (módulos ES) no navegador; Node.js 22+ para testes

**Primary Dependencies**: nenhuma nova. `livekit-client` 2.24.1, já fixado

**Storage**: `localStorage`, chave nova `volumes`

**Testing**: `node:test` pelo `npm test`; DOM, tela cheia e aparelhos no `roteiro-teste-manual.md`

**Target Platform**: Chrome, Edge, Firefox e Safari atuais; iPhone, iPad e Android para assistir; app desktop
instalado (abre o mesmo site)

**Project Type**: aplicação web

**Performance Goals**: abrir em até 2 s; som e imagem param em até 1 s; download para em até 3 s; volume em até 0,5 s

**Constraints**: vozes sem corte; teclado, toque e leitor de tela; 320 px de largura; recados e T12 sem mudança

**Scale/Scope**: salas de até 6; 2 módulos novos e 7 arquivos alterados em `public/`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio / regra | Verificação | Status |
|---|---|---|
| I. Simplicidade | Sem dependência, mensagem ou estado de "fechada". Um componente de som para dois lugares; `range` nativo | ✅ |
| II. Código legível | Regra em `volumes.js` e `destaque.js`; DOM em `controle-de-som.js` e `area-tela.js` | ✅ |
| III. Testes da lógica principal | Destaque, volumes, som aplicado e fim da assinatura testados antes; só DOM e estilo ficam no roteiro | ✅ |
| IV. Erros claros em pt-BR | Nenhuma falha nova; sem armazenamento, o volume só não é lembrado (spec, Edge Cases) | ✅ |
| V. Interface em pt-BR | Textos novos só em `textos.js` | ✅ |
| Não instalar software | Só o site | ✅ |

**Re-check pós-design**: ✅ sem violações. Complexity Tracking não se aplica.

**Mudanças em tarefas anteriores**:

- T05 e T07 (`destaque.js`): a transmissão dos outros não vai sozinha para o destaque. Quatro testes de
  `destaque.test.js` descrevem a regra antiga e mudam por decisão do Sergio.
- T09 (`app.js`, `estilos.css`): itens da lista deixam de ser refeitos por inteiro; duas colunas só com destaque.
- T10 (`midia.js`): opção `somDe` e função `atualizarSons`; conexão, envio e assinaturas não mudam.

## Project Structure

### Documentation (this feature)

```text
specs/013-controle-do-espectador/
├── spec.md  plan.md  research.md  data-model.md  quickstart.md  tasks.md
├── contracts/ui.md
├── checklists/requirements.md
└── roteiro-teste-manual.md    # criado nas tasks
```

### Source Code (repository root)

```text
public/
├── estilos.css               # controles, tela cheia, aviso, painel da voz, colunas
└── js/
    ├── volumes.js            # NOVO: volumes e silêncios por nome; teste do aparelho
    ├── controle-de-som.js    # NOVO: silenciar + volume (DOM)
    ├── destaque.js           # escolhida, própria ou nenhuma
    ├── midia.js              # somDe, atualizarSons
    ├── area-tela.js          # aviso, controles, foco, tela cheia
    ├── app.js                # liga tudo; painel da voz na lista
    └── textos.js  icones.js

tests/unit/
├── volumes.test.js           # NOVO
└── destaque.test.js  midia.test.js  icones.test.js  textos.test.js (NOVO)

README.md                     # como assistir, fechar e ajustar o som
```

**Structure Decision**: a do projeto: regra pura em módulos sem DOM, testada; DOM em módulos de área.

## Riscos

| Risco | Tratamento |
|---|---|
| Amigos não perceberem que alguém transmite, já que nada abre | Aviso com botão principal no alto da sala; conferir no roteiro com o Sergio |
| Abrir demorar mais de 2 s porque o envio estava pausado (research §2) | Item **[decide]** do roteiro, com jogo e com tela parada |
| Firefox voltar à qualidade antiga ao retomar o envio (research §2) | Roteiro; se confirmar, tarefa própria |
| Silenciar no iPhone com som ao vivo | Documentado como suportado, não testado aqui; item **[decide]** |

## Publicação

Só o site, sem ordem especial. O app desktop ganha tudo ao abrir ou recarregar.
