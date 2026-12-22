# Implementation Plan: T15 · Correções da auditoria

**Branch**: `015-correcoes-da-auditoria` | **Date**: 2026-12-21 | **Spec**: [spec.md](spec.md)

## Summary

Cinco correções sem dependência nova. As falhas de mídia passam a ser guardadas por trilha (research §1). A captura de
som do Windows ganha um controle testável, com vigia e início cancelável, e o lado da página passa a ter uma sessão por
início (§2). No Linux, o ambiente e o id da fonte dizem se a escolha foi feita no portal (§3). O campo do recado reenvia
o texto quando o limite barra a tecla (§4). Os dois workflows ganham um job de testes (§5).

## Technical Context

**Language/Version**: JavaScript (módulos ES), Node.js 22 | **Primary Dependencies**: as atuais (`livekit-client` 2.24.1,
`loopback-capture` 5.0.0, Electron 45.8.2) | **Storage**: nenhum | **Testing**: `node:test`; Windows e Wayland no
[roteiro-teste-manual.md](roteiro-teste-manual.md) | **Target Platform**: navegadores atuais, Windows 10 2004+ e Linux |
**Project Type**: web com app desktop opcional | **Constraints**: o site novo precisa funcionar com o app 1.2.0 instalado

## Constitution Check

| Princípio / regra | Verificação | Status |
|---|---|---|
| I. Simplicidade | Dois módulos novos e pequenos, para poder testar; nenhuma dependência | ✅ |
| II. Código legível | Estado da captura e das falhas em módulos com uma função só | ✅ |
| III. Testes | Testes antes de cada correção; CI barra a publicação | ✅ |
| IV/V. Mensagens em pt-BR | Um texto novo, para o som da transmissão | ✅ |
| VI. Suposições comprovadas | Provas em research.md, por versão; o resto "não confirmado", com tarefa | ✅ |
| VII. Todo estado tem fim | Tabela abaixo; queda, volta e cancelamento no início testados | ✅ |

## Como termina cada estado

| Estado | Termina quando |
|---|---|
| Falha de uma trilha | a mídia chega, deixa de ser publicada, é pedida de novo ou dispensada; a pessoa sai; a mídia volta; a sala é encerrada |
| Captura de som (app) | parar, novo início, queda, falha na página, navegação, queda da página, janela fechada, app saindo |
| Vigia da captura (1 s) | junto com a captura, sempre |
| Áudio da página | parar, novo início ou falha ao montar; um início antigo só mexe no próprio áudio |
| Prazo do recado | 8 s sem escrever (servidor), como na T08 |

## Project Structure

```text
public/js/falhas-midia.js            # NOVO: falhas por trilha e aviso de som
public/js/midia.js  app.js  textos.js  som-desktop.js  area-tela.js
desktop/src/logica/controle-som.js   # NOVO: captura, vigia e cancelamento, sem Electron
desktop/src/logica/captura.js  desktop/src/captura.js  desktop/src/som-windows.js
.github/workflows/build.yml  desktop.yml
tests/unit/falhas-midia.test.js  area-tela.test.js  desktop/controle-som.test.js   # NOVOS
```
