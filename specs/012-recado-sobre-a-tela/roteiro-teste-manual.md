# Roteiro de teste manual: recado sobre a tela de quem transmite (012)

O que não dá para testar sem Windows e Linux de verdade. Cada passo diz o que fazer, o esperado e, se
falhar, onde ajustar. Os caminhos são relativos à raiz do repositório.

Precisa de: o app 1.2.0 (instalador do workflow **desktop** ou `npm start` em `desktop/`), o site e o
servidor novos no ar (ou locais, com `TELAO_ENDERECO`) e um amigo num navegador, em outro computador.

Anote o resultado de cada passo (✅, ❌ ou observação). Os passos **[decide]** vêm antes de publicar a
release. "Recado do amigo" quer dizer: o amigo põe o cursor sobre a imagem, aperta `/` e escreve.

O app registra no terminal quando não vai mostrar recados: `Recados sobre a tela: não serão mostrados.
Motivo: …`. Para ver, abrir o `telao.exe` pelo Prompt de Comando. Motivos: `controle` (a captura não mostrou a
janela de controle), `marca` (a janela protegida vazou ou ficou preta), `vazio` (a parte transparente não
ficou transparente), `janela` (não abriu ou a proteção não foi confirmada), `prazo` (passou de 1,5 s).

## 1. Windows 10 22H2

### 1.1 O recado não vaza [decide]

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| **[decide]** Compartilhar a tela inteira e pedir um recado do amigo. | Uma marca verde e rosa pisca no canto do monitor antes de a transmissão começar. O recado aparece na tela real e o amigo vê **um só**, sem cópia nem mancha preta. | Sem recado na tela real, ver o motivo no terminal. Motivo `marca` é o defeito electron#47834: abrir com `set TELAO_RECADOS_OPACIDADE=0.99` e repetir. Se resolver, fixar o valor em `OPACIDADE_DOS_RECADOS` (`desktop/src/config.js`). Se não, este Windows fica sem recados sobre a tela, e a decisão volta ao Sergio. |
| **[decide]** O mesmo, compartilhando uma janela. | O amigo vê um recado só. | Idem. Vazar com o teste aprovado quer dizer que a transmissão usa outro método de captura: desligar para janelas em `precisaDeTeste` (`desktop/src/logica/teste-da-janela.js`). |
| **[decide]** Medir o tempo entre escolher no seletor e a transmissão começar, e entre a primeira letra do amigo e o recado na tela real. Usar também o computador mais fraco disponível. | O teste leva menos de 1 s; o recado aparece em até 1 s. | Motivo `prazo`: `PRAZO_MS` em `desktop/src/teste-da-janela.js`. Motivo `controle` em computador lento: aumentar `COMPOSICAO_MS`. |
| Gravar a tela com outro programa (OBS, Barra de Jogos) com recado visível. | O recado não sai na gravação. | Mesma proteção; anotar. |
| Ligar o HDR no monitor, se houver, e compartilhar. | Funciona. Se o teste reprovar, os recados ficam só no Telão. | Motivo `controle`, `marca` ou `vazio` sem vazamento: `TOLERANCIA_POR_CANAL` em `desktop/src/logica/teste-da-janela.js`. Nunca aumentar a ponto de aceitar a cor da marca. |

### 1.2 Não atrapalha (US1)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Com um recado bem no meio de um editor maximizado, clicar, rolar, arrastar e digitar em cima dele. | Tudo vai para o editor. O cursor de texto continua piscando nele. | `setIgnoreMouseEvents`, `focusable` em `desktop/src/janela-dos-recados.js` |
| Alt+Tab, Win+Tab e barra de tarefas com um recado visível. | A janela dos recados não aparece. | `type: "toolbar"` e `skipTaskbar` no mesmo arquivo |
| Jogo em "janela sem bordas". Pedir vários recados seguidos. | O recado aparece por cima e o jogo continua em foco. Anotar **engasgos** quando um recado aparece ou some: a janela é criada na hora. | Se o engasgo for perceptível, manter a janela aberta por alguns segundos depois do último recado, em `revisar` (`desktop/src/logica/controle-recados.js`). Isso muda o FR-010: falar com o Sergio. |
| Jogo em tela cheia exclusiva. | O recado pode não aparecer; o jogo não minimiza nem trava. | Limite conhecido (notas da versão) |
| 5 recados se movendo ao mesmo tempo, com um jogo aberto, por 1 min. | Sem travamento no jogo, na voz e na transmissão. | Tamanho da janela; research §3, plano B |
| Win+L e um pedido de administrador com recado visível. | O recado não aparece por cima; volta depois, se ainda valer. | — |
| Telão minimizado, e depois fechado para a bandeja. | Os recados continuam aparecendo e deslizando. | `backgroundThrottling` em `desktop/src/janela.js` |
| Escrever um recado pelo próprio Telão. | Não se repete na sua tela real. | `public/js/recados-tela-real.js` |
| Compartilhar de novo com um recado na tela. | O recado some antes de o seletor abrir, e a janela dos recados não está entre as janelas do seletor. | `recados.limpar()` em `desktop/src/captura.js` |

### 1.3 No lugar certo (SC-002)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Escalas de 100, 125, 150 e 200%: o amigo aponta os quatro cantos e o centro. | O canto do recado fica no ponto, com até 1% de diferença. Nas bordas, o texto fica inteiro na tela. | `areaAtual` em `desktop/src/recados-na-tela.js`; posição em `desktop/src/recados/recados.css` |
| Dois monitores com escalas diferentes: compartilhar cada um. | Recados (e a marca do teste) só no monitor transmitido, no tamanho certo. | `monitorDaTela` (`desktop/src/logica/area-recados.js`); `moverJanela` (`desktop/src/janela-dos-recados.js`) |
| Com um recado visível, mudar a resolução; depois, desligar o monitor transmitido. | O recado se ajusta; sem o monitor, some. | Eventos `display-*` em `desktop/src/recados-na-tela.js` |

### 1.4 Janela transmitida (US3)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Compartilhar uma janela menor que a tela e pedir recados nos cantos e no centro. | No mesmo ponto da janela, com até 1%, sem sair dela. | `limitesVisiveis` em `desktop/src/janelas-windows.js` |
| Com um recado visível: arrastar, redimensionar, maximizar, levar a outro monitor. | Em até 0,5 s depois de parar, o recado está no ponto. | `INTERVALO_JANELA_MS` em `desktop/src/logica/controle-recados.js`; `screenToDipRect` |
| Clicar em outra janela, cobrindo ou não a transmitida; voltar. Depois minimizar e restaurar. | O recado some e volta, se ainda valer. | `emUso` e `minimizada` em `desktop/src/janelas-windows.js` |
| Abrir uma caixa de diálogo do programa (ex.: Salvar como). | O recado continua. | `GA_ROOTOWNER` em `desktop/src/janelas-windows.js` |
| Compartilhar um app da Microsoft Store e um jogo com inicializador. | O recado segue a janela. Se não aparecer, anotar o programa. | `estadoDaJanela` |
| Fechar a janela transmitida. | O recado some em até 1 s. | — |

### 1.5 Nada preso (US2)

Com um recado na tela, provocar cada fim:

| Fim | Prazo | Se falhar, ajustar em |
|---|---|---|
| Parar de compartilhar | 1 s | `informarRecadosAoApp` em `public/js/app.js` |
| Sair da sala; Ctrl+R; menu Sair; fechar a janela fora de sala | 1 s | `ligarFins` em `desktop/src/recados-na-tela.js` |
| Trocar a tela ou janela transmitida | na hora | `desktop/src/captura.js` |
| Encerrar o Telão pelo Gerenciador de Tarefas | na hora | — |
| Desligar a internet **no roteador** (o computador continua conectado a ele) | 3 s | Reenvio em `src/servidor.js`; `SILENCIO_MAXIMO_MS` em `desktop/src/logica/controle-recados.js` |
| Escolher "Reiniciar agora" ao atualizar | na hora | `closed` da janela principal |

### 1.6 A opção (US4)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Abrir o menu Telão e o da bandeja. | "Mostrar recados sobre a minha tela" marcado nos dois. | `desktop/src/janela.js`, `desktop/src/bandeja.js` |
| Desmarcar pela bandeja com um recado visível. | Some em até 1 s; o amigo continua vendo os recados; o menu Telão também fica desmarcado. | `desktop/src/preferencias.js` |
| Fechar e abrir o app; compartilhar; marcar no meio da transmissão. | Abre desmarcado; ao marcar, os recados passam a aparecer. | Idem |

## 2. Windows 11 e Windows anterior à versão 2004

| Passo | Resultado esperado |
|---|---|
| Windows 11 (22H2 ou mais novo): 1.1 inteiro, um passo de cada seção seguinte. | Igual ao Windows 10. |
| Windows 11 21H2 (22000), se houver: 1.1. | A electron#47834 também foi relatada nele. |
| Windows 10 1909: compartilhar e pedir um recado. | Sem opção nos menus, sem marca de teste, recado só no Telão. |

## 3. Linux com X11

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Tela inteira, com outro programa na frente (repetir 1.2, 1.3 e 1.5 no essencial). | O recado aparece e o clique passa. O amigo pode ver o recado em dobro. | `desktop/src/janela-dos-recados.js` |
| Compartilhar uma **janela**. | Recados só dentro do Telão; a opção continua no menu. Sem marca de teste. | `precisaDeTeste` |
| Desligar o compositor (ex.: Xfce: Ajustes do gerenciador de janelas → Compositor) e compartilhar. | Nada preto na tela; motivo `vazio` ou `controle` no terminal; a transmissão segue. | `avaliarTeste` |
| **Jogo que suspende o compositor** (KDE e Xfce costumam fazer isso em tela cheia): compartilhar primeiro, abrir o jogo em tela cheia depois e pedir um recado. | O recado aparece sobre o jogo. | Se a tela ficar **preta** enquanto há recado: desmarcar a opção resolve na hora. Plano B: limitar a janela à área dos recados (research §3). |
| Duas telas; várias áreas de trabalho. | Só na tela transmitida; o recado aparece em qualquer área de trabalho. | `monitorDaTela` |

## 4. Wayland, XWayland, navegador e app antigo

| Passo | Resultado esperado |
|---|---|
| Sessão Wayland; depois o app com `--ozone-platform=x11`. | Sem opção nos menus e sem recado sobre a tela; o resto igual à 1.1.0. |
| Transmitir pelo navegador. | Nada muda e não há aviso novo. |
| App 1.1.0 com o site novo. | Como antes, sem erro. |

## 5. O que o GitHub já informa

O job `informar-protecao` do workflow **desktop** instala o app no `windows-2022` e no `windows-latest`,
roda o teste da janela com e sem o contorno e escreve o resultado no resumo da execução. É só um indício:
não substitui a seção 1.1. Para repetir num computador:

```bat
set TELAO_TESTE_DA_JANELA=%TEMP%\teste.json
telao.exe
type %TEMP%\teste.json
```
