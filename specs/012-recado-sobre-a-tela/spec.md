# Feature Specification: T12 · Recado sobre a tela de quem transmite

**Feature Branch**: `012-recado-sobre-a-tela`

**Created**: 2026-12-21

**Status**: Draft

**Input**: User description: "finalmente podemos trabalhar de os recadinhos poderem sobrepor a tela de
quem ta transmitindo". Entendimento: hoje o recado (tecla `/`) aparece sobre a imagem da tela dentro
do Telão, e quem transmite só o vê se estiver olhando a janela do Telão. No app desktop, o recado
passa a aparecer também por cima da tela real de quem transmite, no lugar apontado, enquanto a pessoa
usa outro programa ou joga.

## Clarifications

### Session 2026-12-21

- Q: O recado passa a aparecer por cima da tela real de quem transmite pelo app, no lugar apontado, e o
  navegador fica como hoje? → A: Sim, o entendimento está certo.
- Q: Vale para tela inteira e janela, ou só tela inteira primeiro? → A: As duas; a tela inteira fica
  pronta primeiro (US1) e a janela depois (US3).
- Q: Já vem ligado, e onde se desliga? → A: Ligado; desliga em "Mostrar recados sobre a minha tela", no
  menu do Telão e no ícone da bandeja, inclusive no meio da transmissão, e o app lembra a escolha.
- Q: Quem transmite só vê ou também escreve direto sobre a tela real? → A: Só vê; para escrever, volta
  à janela do Telão, como hoje.
- Q: O Linux, que não garante esconder o recado da transmissão, fica fora? → A: Não: entra o Linux com
  X11, aceitando que quem assiste possa ver o recado em dobro. O Linux com Wayland fica fora.
- Q: No Linux com X11, o app não consegue saber onde está a janela transmitida sem uma peça frágil. Como
  fica? → A: No X11, os recados aparecem sobre a tela só ao transmitir a **tela inteira**. Ao transmitir uma
  janela, ficam só dentro do Telão, como hoje; a opção do menu continua aparecendo.

## User Scenarios & Testing *(mandatory)*

Os recados (T07, T08) existem para apontar um lugar da tela de quem transmite. Só que quem transmite
costuma estar no jogo ou em outro programa, com o Telão atrás, e é justamente quem não vê o recado.
Com o app desktop (T11), o recado pode aparecer onde a pessoa está olhando: na própria tela dela.

Nada muda para quem escreve nem para quem assiste (a exceção é o recado em dobro no Linux com X11,
FR-004a). Tudo o que a T07 e a T08 definem (texto, limite de 100 caracteres, texto puro, nome,
movimento, tempos) continua valendo, inclusive no recado sobre a tela real.

Nesta spec, **quem transmite** é quem compartilha a tela pelo app; **tela real** é o que essa pessoa
vê no monitor dela, fora do Telão; **recado sobre a tela** é o recado desenhado na tela real.

### User Story 1 - Ver os recados por cima da tela que estou transmitindo (Priority: P1)

Uma pessoa transmite a tela inteira pelo app e está jogando, com o Telão atrás do jogo. Um amigo põe
o cursor sobre o mini-mapa na imagem, aperta `/` e escreve "vai por aqui". O recado aparece por cima
do jogo, sobre o mini-mapa de verdade, com o nome do amigo, e desliza junto com o cursor dele. A
pessoa continua jogando sem interrupção: o clique e o teclado vão para o jogo. O recado some sozinho.

**Why this priority**: é o pedido inteiro no caso mais simples, em que a tela transmitida e a tela
real são a mesma coisa. Sozinha, já entrega o valor.

**Independent Test**: no app, num Windows compatível, transmitir a tela inteira e abrir outro programa
maximizado. De outro computador, escrever um recado sobre um detalhe da imagem e mover o cursor. Na
tela real, o recado aparece sobre o mesmo detalhe e acompanha o movimento, enquanto quem transmite
clica e digita no programa de baixo sem perceber diferença. Quem assiste vê o recado uma vez só.
Repetir no Linux com X11, onde quem assiste pode ver o recado em dobro.

**Acceptance Scenarios**:

1. **Given** uma pessoa transmitindo a tela inteira com outro programa na frente do Telão, **When**
   alguém escreve um recado sobre a imagem, **Then** em até 1 s o recado aparece por cima desse
   programa, com o nome de quem escreveu, sobre o mesmo ponto que foi apontado na imagem.
2. **Given** um recado sobre a tela, **When** quem escreve move o cursor, continua digitando, para de
   digitar ou aperta Esc, **Then** o recado sobre a tela acompanha, muda, some aos poucos ou é apagado
   como na T08, com os mesmos tempos.
3. **Given** um recado sobre a tela, **When** quem transmite clica, rola ou arrasta bem em cima dele,
   **Then** a ação vai para o programa de baixo, como se o recado não estivesse ali.
4. **Given** quem transmite digitando ou jogando, **When** um recado aparece, muda, se move ou some,
   **Then** o programa em uso continua em foco e recebe todas as teclas, e um programa em tela cheia
   continua em tela cheia.
5. **Given** um recado sobre a tela no Windows, **When** alguém assiste à transmissão, **Then** vê o
   recado uma vez só, o desenhado pelo site, e nunca uma segunda cópia nem uma mancha no lugar dela.
5a. **Given** um recado sobre a tela no Linux com X11, **When** alguém assiste à transmissão, **Then**
   vê o recado desenhado pelo site e pode ver também a cópia que está na tela real.
6. **Given** a janela do Telão minimizada ou só na bandeja, **When** chega um recado, **Then** ele
   aparece sobre a tela do mesmo jeito.
7. **Given** recados de várias pessoas ao mesmo tempo, **When** aparecem sobre a tela, **Then** todos
   aparecem, cada um com seu nome e seu movimento, e o de tecla mais recente fica por cima (T08).
8. **Given** um recado apontado perto da borda, **When** aparece sobre a tela, **Then** o texto inteiro
   fica dentro da tela e o ponto indicado continua o mesmo (T07 FR-007).

---

### User Story 2 - Nada fica preso na tela (Priority: P1)

Quando a pessoa para de transmitir, sai da sala, perde a conexão ou fecha o app, os recados saem da
tela real na hora. Ela nunca precisa reiniciar o computador nem procurar como tirar um recado dali.

**Why this priority**: um recado preso por cima de tudo, sem poder clicar nele para fechar, estragaria
o uso do computador. Sem essa garantia, a US1 não pode ser entregue.

**Independent Test**: com um recado sobre a tela, provocar cada um dos fins (parar de compartilhar,
sair da sala, desligar a internet, recarregar a página, sair do app, encerrar o app à força) e
conferir que o recado some no prazo e que nada mais aparece depois.

**Acceptance Scenarios**:

1. **Given** um recado sobre a tela, **When** quem transmite para de compartilhar, sai da sala,
   recarrega a página ou sai do app, **Then** o recado some da tela em até 1 s.
2. **Given** um recado sobre a tela, **When** a conexão de quem transmite com a sala cai, **Then** o
   recado some em até 3 s.
3. **Given** um recado sobre a tela, **When** o app fecha de forma inesperada, **Then** nada do app
   continua na tela.
4. **Given** nenhum recado visível, **When** a pessoa usa o computador transmitindo, **Then** não há
   nada do Telão por cima da tela dela.

---

### User Story 3 - Ver os recados sobre a janela que estou transmitindo, no Windows (Priority: P2)

No Windows, a pessoa transmite só a janela do jogo, para que os amigos ouçam só o som dele (T11). Os recados
aparecem sobre essa janela, no lugar apontado, mesmo que ela mude de lugar ou de tamanho.

**Why this priority**: transmitir a janela é o jeito de mandar só o som do jogo, então é um uso comum;
mas acompanhar uma janela que se move depende de a US1 já funcionar.

**Independent Test**: no Windows, transmitir uma janela que não ocupa a tela toda; escrever um recado sobre um
detalhe dela; conferir que ele aparece sobre o detalhe na janela real. Com o recado visível, mover,
redimensionar, passar para outro monitor, cobrir e minimizar a janela.

**Acceptance Scenarios**:

1. **Given** uma janela transmitida no Windows, **When** alguém escreve um recado sobre a imagem, **Then** ele
   aparece sobre o mesmo ponto da janela real, com o texto inteiro dentro da área dela.
2. **Given** um recado sobre a janela, **When** ela é movida, redimensionada, maximizada ou levada a
   outro monitor, **Then** em até 0,5 s depois de ela parar o recado está de novo sobre o mesmo ponto.
3. **Given** a janela transmitida minimizada, **When** há recados, **Then** nenhum aparece sobre a
   tela; se ela voltar enquanto o recado ainda vale, ele aparece no lugar certo.
4. **Given** a pessoa trabalhando em outra janela, que cobre ou não a transmitida, **When** há recados,
   **Then** nenhum aparece sobre a tela até ela voltar para a janela transmitida.
5. **Given** a janela transmitida é fechada, **When** a transmissão para (T11), **Then** os recados
   somem em até 1 s.
6. **Given** uma janela transmitida no Linux com X11, **When** alguém escreve um recado, **Then** ele
   aparece só dentro do Telão, como hoje, e nada aparece sobre a tela; a opção da US4 continua no menu.

---

### User Story 4 - Desligar os recados sobre a minha tela (Priority: P2)

A pessoa vai gravar um vídeo ou quer se concentrar e não quer nada por cima da tela. Ela desmarca
"Mostrar recados sobre a minha tela" no menu do Telão ou no ícone da bandeja. Os amigos continuam
escrevendo e vendo os recados como antes; só a tela dela fica limpa.

**Why this priority**: outras pessoas passam a poder escrever sobre a tela de alguém; quem transmite
precisa ter a palavra final. O recurso já tem valor antes disso, por ser uma sala de amigos.

**Independent Test**: com um recado sobre a tela, desmarcar a opção pela bandeja: o recado some e os
novos não aparecem na tela real, mas continuam no Telão de todos. Fechar e abrir o app: a opção
continua desmarcada. Marcar de novo durante a transmissão: os recados voltam.

**Acceptance Scenarios**:

1. **Given** o app instalado e a opção nunca alterada, **When** a pessoa transmite, **Then** os recados
   aparecem sobre a tela dela.
2. **Given** a opção marcada, **When** a pessoa a desmarca, com ou sem recado visível, **Then** em até
   1 s não há recado sobre a tela, e nenhum outro aparece ali até ela marcar de novo.
3. **Given** a opção desmarcada, **When** alguém escreve um recado, **Then** quem assiste e a janela do
   Telão de quem transmite mostram o recado como sempre (T07, T08).
4. **Given** a pessoa mudou a opção, **When** fecha e abre o app, **Then** a escolha continua valendo.

---

### Edge Cases

- **Mais de um monitor**: os recados aparecem só no monitor transmitido (ou, no Windows, sobre a janela
  transmitida, esteja onde estiver); os outros monitores ficam limpos.
- **Escala do sistema diferente de 100%**, inclusive monitores com escalas diferentes: o recado
  continua no ponto apontado, com texto de tamanho legível.
- **Resolução muda ou o monitor é desligado durante a transmissão**: o recado se ajusta à tela nova;
  se a tela transmitida não existe mais, ele some.
- **Jogo em tela cheia exclusiva** (modo em que o jogo toma o monitor só para ele): o recado pode não
  aparecer por cima do jogo. O jogo não é afetado e o recado continua no Telão. A página de downloads
  explica e sugere o modo "janela sem bordas" do jogo.
- **Telas protegidas do sistema** (bloqueio, senha de administrador): o recado não aparece por cima.
- **O Windows não deixa tirar o recado da captura** (versão antiga ou falha): nesse computador não há
  recados sobre a tela, porque quem assiste veria uma área preta ou uma cópia; o resto funciona como hoje.
- **Janela transmitida no Linux com X11**: os recados ficam só dentro do Telão. Se a pessoa trocar para a
  tela inteira, passam a aparecer sobre ela.
- **Recado em dobro no Linux com X11**: a cópia que vai na imagem chega com o atraso da transmissão, então
  pode aparecer um pouco atrás da outra enquanto o recado se move, e some junto com o recado da tela real.
- **Quem transmite também está vendo o Telão**: vê o recado na imagem dentro do Telão, como hoje, e
  sobre a tela real. Se a janela do Telão estiver dentro da tela transmitida, quem assiste a vê com
  os recados que o site desenha nela, como já acontece hoje.
- **Quem transmite escreve um recado pelo Telão** (T07 US4): os outros o veem como hoje; ele não é
  repetido sobre a própria tela real de quem o escreveu.
- **Quem transmite está com outro compartilhamento em destaque**: os recados escritos sobre a tela
  dela aparecem na tela real do mesmo jeito.
- **Várias pessoas transmitindo**: cada uma vê sobre a própria tela só os recados escritos sobre a
  transmissão dela.
- **Trocar a tela ou janela transmitida**: os recados da transmissão anterior somem; os novos
  aparecem sobre a nova.
- **Gravação ou captura feita por outro programa no computador de quem transmite**: no Windows, os
  recados sobre a tela não saem na gravação, pela mesma razão que não saem na transmissão; no Linux com
  X11, podem sair.
- **App antigo (até a 1.1.0) com o site novo, ou o contrário**: tudo funciona como hoje, sem recado
  sobre a tela e sem erro.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Enquanto uma pessoa transmite pelo app num caso atendido (FR-013: tela inteira ou janela no
  Windows; só tela inteira no Linux com X11), cada recado
  escrito por outra pessoa sobre essa transmissão MUST aparecer também por cima da tela real, na frente
  do programa em uso, em até 1 s, com o nome de quem escreveu, mesmo com o Telão atrás, minimizado ou
  na bandeja.
- **FR-002**: O recado sobre a tela MUST apontar para o mesmo ponto apontado na imagem, em qualquer
  monitor, resolução e escala do sistema, com o texto inteiro dentro da tela transmitida ou, no Windows, da
  janela transmitida.
- **FR-003**: O recado sobre a tela MUST seguir a T07 e a T08: texto puro, atualização ao vivo,
  movimento contínuo com atraso de no máximo 0,5 s, 8 s após a última tecla mais 1 s de fade, Esc de
  quem escreveu, vários recados ao mesmo tempo e o mais recente por cima.
- **FR-004**: No Windows, quem assiste MUST ver cada recado uma vez só: o recado sobre a tela MUST NOT
  aparecer na imagem transmitida, nem como cópia, nem como área preta ou borrada. Se isso não puder ser
  garantido num computador com Windows, o recado MUST NOT aparecer sobre a tela nele.
- **FR-004a**: No Linux com X11, a cópia do recado MAY aparecer na imagem transmitida (recado em dobro);
  essa limitação é aceita e MUST ser comunicada (FR-014).
- **FR-005**: O recado sobre a tela MUST NOT receber cliques, rolagem nem teclas, MUST NOT tirar o foco
  do programa em uso nem fazê-lo sair da tela cheia, e MUST NOT aparecer na barra de tarefas nem na
  troca de janelas.
- **FR-006**: Quem transmite só **vê** os recados sobre a tela real. Escrever continua sendo na janela
  do Telão (T07 US4), e a tecla `/` em outros programas MUST continuar sendo deles.
- **FR-007**: Ao transmitir a tela inteira, os recados MUST aparecer só no monitor transmitido.
- **FR-008**: Ao transmitir uma janela no Windows, os recados MUST aparecer sobre ela, acompanhando-a em até
  0,5 s quando é movida, redimensionada ou muda de monitor, e só enquanto ela é a janela em uso. Com ela
  minimizada ou com outra janela em uso, MUST NOT aparecer nenhum recado sobre a tela. No Linux com X11, ao
  transmitir uma janela, os recados MUST continuar só dentro do Telão.
- **FR-009**: Os recados sobre a tela MUST sumir em até 1 s quando a pessoa para de compartilhar, troca
  o que compartilha, sai da sala, recarrega a página ou sai do app, e em até 3 s quando a conexão com
  a sala cai. Se o app fechar de forma inesperada, nada MUST continuar na tela.
- **FR-010**: Sem recado visível, MUST NOT haver nada do Telão por cima da tela real. Única exceção: uma
  marca pequena, sem texto, no canto do monitor, por no máximo 1,5 s, entre a escolha do que compartilhar e o
  começo da transmissão, para o app conferir o FR-004. Ela MUST NOT aparecer na transmissão.
- **FR-011**: O app MUST ter a opção "Mostrar recados sobre a minha tela", marcada por padrão, no menu
  "Telão" da janela e no menu do ícone da bandeja. Mudá-la MUST valer em até 1 s, inclusive durante a
  transmissão, e a escolha MUST ser lembrada nas próximas aberturas.
- **FR-012**: A opção desmarcada MUST NOT mudar nada para as outras pessoas nem na janela do Telão de
  quem transmite.
- **FR-013**: O recurso MUST funcionar no app no Windows 10 versão 2004 ou mais novo, no Windows 11 e no
  Linux com X11; neste, só ao transmitir a tela inteira. A opção do FR-011 MUST aparecer nesses sistemas,
  inclusive no X11 ao transmitir uma janela. No Windows anterior e no Linux com Wayland, os recados MUST
  continuar só dentro do Telão, como hoje, e a opção do FR-011 MUST NOT aparecer.
- **FR-014**: A página de downloads MUST explicar em pt-BR: que os recados aparecem sobre a tela de quem
  transmite pelo app e como desligar; que isso vale no Windows 10 versão 2004 ou mais novo e no Linux com
  X11, e não no Linux com Wayland; que, no Linux com X11, quem assiste pode ver o recado em dobro, e que
  desligar a opção evita isso; que, no Linux com X11, os recados aparecem sobre a tela só ao compartilhar a
  tela inteira, e com uma janela ficam só dentro do Telão; e que, em jogos em tela cheia exclusiva, o recado
  pode não aparecer, sugerindo usar o jogo em "janela sem bordas".
- **FR-015**: Quem transmite pelo navegador MUST continuar exatamente como hoje, e o site MUST NOT
  mostrar a essa pessoa nenhuma opção nem aviso sobre este recurso.
- **FR-016**: Mostrar recados sobre a tela MUST NOT interromper nem piorar de forma perceptível a
  transmissão, a voz, as câmeras ou o programa em uso.
- **FR-017**: Todos os textos novos MUST estar em pt-BR.

### Key Entities

- **Recado** (T07, T08): não muda. Passa a ser mostrado em mais um lugar, a tela real de quem transmite.
- **Área transmitida**: o monitor ou a janela que a pessoa escolheu no seletor (T11); define onde os
  recados aparecem na tela real.
- **Preferência "Mostrar recados sobre a minha tela"**: marcada ou desmarcada, guardada no computador da
  pessoa; não é enviada à sala.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% dos testes nos casos atendidos (FR-013), com um programa comum ou um jogo em janela sem
  bordas na frente, o recado aparece sobre a tela real em até 1 s.
- **SC-002**: O ponto indicado na tela real difere do apontado na imagem em no máximo 1% da largura e
  da altura da área transmitida, com escalas de 100%, 125%, 150% e 200% e com um ou dois monitores: tela
  inteira no Windows e no Linux com X11, janela no Windows.
- **SC-003**: Em 100% dos testes no Windows, quem assiste vê cada recado uma vez só, sem área preta ou
  borrada.
- **SC-004**: Em 100% dos testes, cliques e teclas feitos com recados na tela chegam ao programa de
  baixo, e nenhum recado tira o foco nem a tela cheia dele.
- **SC-005**: Em 100% dos fins do FR-009, nada do Telão resta sobre a tela depois do prazo.
- **SC-006**: Quem transmite lê um recado e reage a ele sem sair do programa em uso em 100% dos testes
  da US1.
- **SC-007**: Uma pessoa desliga os recados sobre a tela em até 10 s, sem ajuda, a partir do ícone da
  bandeja.
- **SC-008**: Os critérios da T07 e da T08 continuam passando no navegador e no app, sem mudança para
  quem escreve nem para quem assiste, exceto a cópia do FR-004a.
- **SC-009**: Com 5 recados se movendo ao mesmo tempo sobre a tela, quem transmite não percebe
  travamento no programa em uso, na transmissão nem na voz.

## Assumptions

- Depende da T07 e da T08 (recados), da T05 (compartilhamento) e da T11 (app desktop e seletor).
- **Altera a T07**, que assumia "não há nada desenhado por cima do jogo ou da tela real de quem
  compartilha": isso continua verdade só no navegador, no Linux com Wayland e no Windows anterior ao 10
  versão 2004.
- O navegador não consegue desenhar fora da própria página; por isso o recurso só existe no app. O app
  continua opcional (constituição) e o Telão no navegador continua completo.
- O Windows 10 versão 2004 é o primeiro que permite deixar o recado fora da imagem transmitida. É a
  mesma versão mínima do som da T11.
- No Linux não há forma garantida de deixar o recado fora da captura. No X11 o recado em dobro é aceito
  por decisão do Sergio (Clarifications). No Wayland, além disso, um programa não pode escolher onde fica
  nem ficar por cima dos outros; por isso ele fica fora desta versão.
- Quem pode escrever sobre a tela são as pessoas da sala, as mesmas que já podem escrever recados hoje;
  não há permissão nem bloqueio por pessoa.
- Ficam para tarefas futuras: escrever direto sobre a tela real, atalho global para ligar e desligar os
  recados, seguir a janela transmitida no X11, desenhar ou apontar sem texto, mudar cor, tamanho ou posição
  dos recados, evitar o recado em dobro no X11, e Linux com Wayland.
