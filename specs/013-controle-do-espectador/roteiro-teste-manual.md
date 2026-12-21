# Roteiro de teste manual: controle do espectador (013)

O que os testes automáticos não alcançam. Leva uns 20 minutos. Precisa de três pessoas (ou perfis de navegador):
**Ana** transmite uma aba com som pelo Chrome, com o microfone ligado; **Bruno** e **Carla** assistem. Anote ✅, ❌ ou
observação. Os itens **[decide]** vêm antes de publicar.

## 1. Computador

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| **[decide]** Ana começa a transmitir. | Bruno e Carla **notam** o aviso "Ana está transmitindo a tela." e o botão. Nada abre. | Destaque visual do aviso em `public/estilos.css` |
| **[decide]** Bruno clica em "Ver a tela de Ana", com um jogo em movimento e, depois, com uma tela parada. Medir. | Imagem e som em até 2 s, nos dois casos. | Retomada do envio (research §2) |
| Bruno baixa o volume, arrasta até zero e desfaz o silêncio. | Só o som da aba muda. Volta ao volume de antes do arraste. Carla não nota nada. | `public/js/volumes.js` |
| **[decide]** Bruno fecha, com `chrome://webrtc-internals` aberto. | Imagem e som somem na hora. Em até 3 s, os `inbound-rtp` da tela e do som dela param de crescer; a voz de Ana segue sem corte. | `escolha` em `app.js`; `reaplicarAssinaturas` em `midia.js` |
| Com a transmissão fechada: Carla escreve um recado, alguém entra, alguém liga a câmera, Ana para e transmite de novo. | Nada abre para Bruno, e ele não vê o recado. | `public/js/destaque.js` |
| Carla também transmite. Bruno abre a de Ana e a fecha. | A de Carla não abre no lugar; aparecem os dois botões. | idem |
| Bruno transmite, abre a de Ana e a fecha. | Na própria tela não há som nem fechar; ao fechar a de Ana, volta a própria. | `area-tela.js` |
| Bruno abre o som da voz de Ana na lista e arrasta o volume enquanto Carla liga e desliga o microfone. | O arraste não é interrompido; só a voz de Ana muda. | Itens da lista em `app.js` |
| Bruno silencia a voz de Ana e recolhe o painel. | O ícone mostra o silêncio e não se confunde com microfone desligado. | contracts/ui.md |
| Bruno recarrega a página e abre a transmissão. | Volumes lembrados; silêncios desfeitos. | `volumes.js` |
| Tela cheia: mexer o mouse, baixar o volume, parar 3 s, mexer e fechar. | Os controles aparecem, somem e voltam; fechar sai da tela cheia. | research §7 |
| Só com o teclado, dentro e fora da tela cheia: abrir, silenciar, mudar o volume, fechar. | Tudo alcançável; o foco não se perde ao abrir e fechar. | idem |
| Com um leitor de tela (NVDA ou VoiceOver), Ana começa a transmitir; percorrer os controles. | O aviso é lido; nomes, estado e porcentagem são anunciados uma vez. | contracts/ui.md |
| `/` sobre a imagem, escrever, arrastar o volume, continuar escrevendo. Depois, fechar com o campo aberto. | O volume muda e a escrita continua no recado; ao fechar, o recado some para todos. | research §8 |
| Desligar e religar o servidor de mídia com a transmissão aberta e um volume baixo; repetir com ela fechada. | Aberta volta no mesmo volume; fechada continua fechada. | `somDe` em `midia.js` |
| Ana no **Firefox**: transmitir sem ninguém assistindo, trocar a qualidade e só então Bruno abrir. | A imagem chega na qualidade nova. | research §2; se falhar, tarefa própria |
| Bruno no Firefox e no Safari: abrir, volume, silenciar, fechar. | Igual ao Chrome. | — |

## 2. Celular

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| **[decide]** iPhone: abrir, silenciar, desfazer e fechar; o mesmo com a voz de Ana. | Silenciar funciona nos dois. **Não** há controle de volume, e os botões do aparelho ajustam o som. | research §4 |
| iPad: o mesmo, com tela cheia se houver. | Igual ao iPhone. | idem |
| Android: volume, silenciar, fechar e tela cheia. | Em tela cheia, o primeiro toque só mostra os controles, mesmo bem em cima de um deles. | research §7 |
| Aparelho estreito (320 px), em pé. | Os controles cabem, sem rolagem lateral, na imagem e na lista. | `estilos.css` |

## 3. App desktop (sem versão nova)

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| Abrir o app 1.2.0 já instalado e repetir abrir, volume, silenciar, fechar e tela cheia. | Tudo aparece e funciona. | — |
| Transmitir pelo app e pedir um recado de quem está assistindo. | O recado aparece sobre a tela real, como antes. | T12 |

## 4. O que já foi visto no navegador (2026-12-21)

Feito com o LiveKit local (`v1.13.11`, `--dev`) e o Chromium do Playwright sem janela, com um script que clicava, arrastava
e lia o estado da página. Ana, Bruno e Carla eram três perfis separados. **Não foi uma transmissão de verdade**: a
tela era uma imagem gerada com um tom contínuo e o microfone, o de teste do navegador. Ninguém ouviu o som; o que se
conferiu foi o volume e o silêncio de cada `<audio>` e os bytes recebidos.

| Situação | Visto |
|---|---|
| Ana transmite | ✅ Aviso e botão para os dois; nada abre; só a voz toca |
| Abrir | ✅ Imagem e som em 0,1 s e 0,5 s, com imagem em movimento |
| Volume da transmissão: arrastar, setas, zero, desfazer | ✅ Só ela muda, só para Bruno; volta ao volume de antes; grava só ao soltar |
| Fechar | ✅ Imagem e som somem na hora; só a voz continua chegando, medido 3 s depois; Carla continua assistindo |
| Fechada: alguém liga câmera e microfone, Ana para e transmite de novo | ✅ Nada abre |
| Duas transmissões: trocar e fechar | ✅ Os dois sons nunca tocam juntos; a outra não abre no lugar |
| Quem transmite abre a de Ana e fecha | ✅ Volta à própria, sem som nem fechar |
| Recarregar | ✅ Nada abre; volume da transmissão lembrado |
| Arrastar a voz de Ana enquanto Carla entra, liga o microfone e sai | ✅ Arraste, foco e painel mantidos; sem sobras na lista |
| Recado: escrever, arrastar o volume, silenciar, continuar; Esc; fechar com o campo aberto | ✅ |
| Tela cheia: mouse, 3 s, mouse em cima, Tab, Enter em fechar | ✅ Depois de corrigir o foco, que se perdia ao entrar em tela cheia |
| Toque simulado em tela cheia, em cima de "Fechar" | ✅ O primeiro só mostra os controles; o segundo fecha |
| 320 px, com e sem volume, painel de voz aberto | ✅ Sem rolagem lateral; a dica do `/` cobre parte de um nome longo, sem relação com a T13 |
| iPhone **simulado** (volume que volta sozinho a 1) | ✅ Sem controle de volume; silenciar a transmissão funciona |
| LiveKit reiniciado | ✅ Aberta volta no mesmo volume desde o primeiro instante; fechada continua fechada e muda |
| "Ativar som" visível e mexer no volume | ✅ O botão some; o bloqueio foi forçado pelo script, não pelo navegador |

**Achado, anterior à T13**: apertar Esc no recado e abrir outro logo em seguida (o script fez isso em milissegundos)
fecha o campo novo sozinho. Acontece igual na versão sem a T13; com meio segundo de intervalo, não. Tarefa própria.

**Falta** (T026): notar o aviso; jogo e tela parada de verdade; ouvir os sons; Firefox, Safari e Edge; leitor de tela;
iPhone, iPad e Android reais; app desktop; e o caso da Ana no Firefox.
