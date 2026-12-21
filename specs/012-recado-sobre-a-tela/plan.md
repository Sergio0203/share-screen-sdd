# Implementation Plan: T12 · Recado sobre a tela de quem transmite

**Branch**: `012-recado-sobre-a-tela` | **Date**: 2026-12-21 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/012-recado-sobre-a-tela/spec.md`

## Summary

No app desktop, os recados que os outros escrevem sobre a transmissão da pessoa aparecem também na tela
real dela. O site filtra e repassa a lista pela ponte da T11. O app valida, calcula a área e mostra os
recados numa janela transparente, sem foco, que deixa os cliques passarem.

A janela existe só enquanto há recado e é destruída em seguida (research §1), o que resolve "nada preso" e
"nada por cima sem recado". No Windows, um teste de captura antes de cada transmissão, com um
controle que precisa aparecer na captura, e a leitura da proteção a cada janela garantem que o recado não
vaza; na dúvida, não há recado sobre a tela (§2). O servidor reenvia a lista a cada
segundo enquanto há recados; 2,5 s de silêncio apagam tudo (§7). Nenhuma dependência nova.

## Technical Context

**Language/Version**: JavaScript (módulos ES; preloads em CommonJS), Node.js 22+, Electron 45.8.2

**Primary Dependencies**: nenhuma nova. `koffi` 3.4.1, já no pacote do Windows (T11)

**Storage**: um campo novo em `preferencias.json` (`recadosSobreATela`)

**Testing**: `node:test` pelo `npm test` da raiz, sem Electron; `roteiro-teste-manual.md` para o que
depende do sistema

**Target Platform**: Windows 10 2004+ e 11 (64 bits), tela inteira e janela; Linux com X11, só tela inteira. Windows anterior e Wayland: como hoje

**Project Type**: app desktop + pequenas mudanças no site e no servidor

**Performance Goals**: recado na tela real em até 1 s (SC-001); movimento com atraso de até 0,5 s; sumir em
até 1 s, ou 3 s na queda de conexão (FR-009); acompanhar a janela em até 0,5 s (FR-008)

**Constraints**: nenhum recado na captura do Windows (FR-004); nunca tomar foco, cliques ou teclas
(FR-005); navegador sem mudança (FR-015); textos em pt-BR

**Scale/Scope**: até 5 recados ao mesmo tempo; 1 janela local, 4 módulos de regra e 3 de sistema em
`desktop/`; 1 módulo e 2 chamadas no site; cerca de 15 linhas no servidor

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio / regra | Verificação | Status |
|---|---|---|
| I. Simplicidade | Sem dependência nova. Uma janela descartável em vez de estados de esconder e mostrar; um ponto de limpeza; posição por CSS em vez de copiar regras do site. O teste de captura é a parte extra, exigida pelo FR-004 (Complexity Tracking) | ✅ (justificado) |
| II. Código legível | Funções nomeadas em pt-BR; regra separada do Electron, como na T11 | ✅ |
| III. Testes da lógica principal | Validação, área, teste, controle, preferência, filtro e renovação têm teste automático escrito antes | ✅ |
| IV. Erros claros em pt-BR | Nenhuma ação da pessoa falha: sem suporte, o recado continua no Telão. Limites nas notas da versão | ✅ |
| V. Interface em pt-BR | Um texto novo, em `textos.js` | ✅ |
| "MUST NOT precisar instalar software" | O recurso é um extra do app opcional; o navegador continua completo | ✅ |
| Escala de amigos | Reenvio de 1 s só enquanto há recado, em salas de até 6 | ✅ |

**Re-check pós-design**: ✅ sem violações novas.

**Mudanças em código de tarefas anteriores**:

- T07/T08 (`src/salas.js`, `src/servidor.js`): reenvio da lista enquanto há recados.
- T11 (`captura.js`, `janela.js`, `bandeja.js`, `preferencias.js`, `preload.cjs`, `principal.js` e a lógica
  de avisos e bandeja): ligação do recurso e da opção. `som-windows.js` não é tocado, para não colidir com
  a correção do som em outra branch.

## Project Structure

### Documentation (this feature)

```text
specs/012-recado-sobre-a-tela/
├── plan.md  research.md  data-model.md  quickstart.md  tasks.md
├── contracts/
│   ├── ponte-recados.md       # site → app, canais internos, reenvio do servidor
│   └── ui-recados.md          # opção, aparência, notas da versão
├── checklists/requirements.md
└── roteiro-teste-manual.md    # criado nas tasks
```

### Source Code (repository root)

```text
desktop/src/
├── principal.js               # também o diagnóstico TELAO_TESTE_DA_JANELA, usado no CI
├── config.js                  # OPACIDADE_DOS_RECADOS, o contorno do #47834 num ponto só
├── recados-na-tela.js         # NOVO: liga eventos do Electron ao controle
├── janela-dos-recados.js      # NOVO: cria a janela; usada pelos recados e pelo teste
├── teste-da-janela.js         # NOVO: teste de captura antes de transmitir (§2)
├── janelas-windows.js         # NOVO: user32/dwmapi pelo koffi (proteção; US3: posição e foco)
├── recados/                   # NOVO: recados.html, recados.css, recados.js, preload-recados.cjs
├── logica/
│   ├── recados.js             # NOVO: suporte por sistema, validação
│   ├── area-recados.js        # NOVO: área da tela e da janela
│   ├── teste-da-janela.js     # NOVO: cor média e avaliação
│   ├── controle-recados.js    # NOVO: estados, prazo de silêncio, limpeza
│   └── avisos.js  bandeja.js  # preferência e item do menu
└── captura.js  janela.js  bandeja.js  preferencias.js  preload.cjs  principal.js  textos.js

public/js/
├── recados-tela-real.js       # NOVO: filtro
└── ponte-desktop.js  app.js   # informarRecados

src/salas.js  src/servidor.js  # reenvio a cada 1 s enquanto há recados

tests/unit/desktop/            # recados, area-recados, teste-da-janela, controle-recados, estilo-recados
tests/unit/recados-tela-real.test.js
tests/integration/websocket.test.js
```

**Structure Decision**: a da T11: regras puras em `desktop/src/logica/`, sem `electron`, testadas pela
raiz; módulos de sistema finos ao lado.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Teste de captura antes de cada transmissão, com controle positivo | FR-004 exige garantia, e o defeito [#47834](https://github.com/electron/electron/issues/47834), aberto, foi confirmado nesta combinação de opções no Windows 10 22H2. No X11, o mesmo teste evita tapar a tela de preto sem compositor | Confiar no `setContentProtection`, ou só ler o estado: há relatos de captura errada com a proteção ligada. Sem o controle, uma captura que não mostrasse janela nenhuma passaria por sucesso |
| Mudança no servidor (reenvio de 1 s) | Os 3 s do FR-009 numa queda silenciosa | Só no cliente, o navegador não percebe a queda a tempo |

## Ordem de publicação

O site e o servidor vão ao ar **antes** da release `desktop-v1.2.0`: o 1.1.0 ignora a novidade, e o 1.2.0 com
o servidor antigo não teria o reenvio de 1 s. É o contrário da T11, em que o site oferecia um arquivo da
release (botão "Baixar o app") e por isso a release vinha antes. O README explica quando vale cada ordem.

## A confirmar em máquina real

Só um Windows 10 22H2 real mostra se a 45.8.2 tem o defeito da proteção. Se tiver, o teste da janela reprova e
não há recado sobre a tela, sem vazar. O contorno a experimentar fica num ponto só
(`OPACIDADE_DOS_RECADOS`, em `desktop/src/config.js`, trocável por variável de ambiente). Se não resolver, a
decisão volta ao Sergio.
