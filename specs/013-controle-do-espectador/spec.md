# Feature Specification: T13 · Controle do espectador

**Feature Branch**: `013-controle-do-espectador`

**Created**: 2026-12-21

**Status**: Draft

**Input**: User description: "ta faltando o controle de som da stream do espectador, o espectador poder
controlar o som do que ele esta ouvindo, a gnt tbm tem que implementar o som do espectador fechar a
stream, atualmente ele ta sendo obrigado a assistir a stream". Entendimento: quem assiste passa a (A)
ajustar e silenciar o som da transmissão só para si e (B) fechar a transmissão, continuando na sala, e
voltar a assistir quando quiser. No clarify, o pedido cresceu: (C) volume da voz de cada pessoa, e nenhuma
transmissão abre sozinha.

## Como é hoje

Conferido no código em 2026-12-21 (`public/js/destaque.js`, `midia-estado.js`, `midia.js`,
`area-tela.js`, `app.js`):

- Havendo ao menos uma transmissão, uma está **sempre** em destaque: a que a pessoa escolheu ou, sem
  escolha, a que começou por último. Não há como ficar sem nenhuma.
- A pessoa recebe a imagem e o som **só da transmissão em destaque**. As outras são botões com o nome de
  quem transmite, sem imagem e sem som. Quem tem uma em destaque nunca ouve as outras.
- O som da transmissão e as vozes tocam sempre no volume máximo. Não há volume nem silenciar; resta o
  volume do computador, que muda tudo junto.
- Quem transmite vê a própria tela como as outras (T07) e nunca ouve o próprio som. Com ela em destaque,
  também não vê nem ouve a transmissão de outra pessoa.
- Transmissão sem som mostra "· sem som" junto do nome. Se o navegador bloqueia o som até um clique,
  aparece o botão "Ativar som" na barra do rodapé, que não é visível em tela cheia.
- Em tela cheia aparecem só a imagem, o nome e os recados; nenhum botão.

## Clarifications

### Session 2026-12-21

- Q: Além do som da transmissão, entra um volume para a voz de cada pessoa da sala? → A: Sim, transmissão e
  vozes.
- Q: Quando alguém começa a transmitir, a transmissão continua abrindo sozinha para todos? → A: Não; aparece
  um botão "Ver a tela de <nome>" e cada pessoa escolhe se quer assistir.
- Q: Depois que a pessoa fecha a transmissão, o que acontece com as próximas? → A: Nenhuma abre até a pessoa
  clicar para ver.
- Q: Como o volume da transmissão é lembrado? → A: Um por amigo, guardado pelo nome no navegador; o silenciar
  não é lembrado ao recarregar.

## User Scenarios & Testing *(mandatory)*

Nesta spec, **transmissão** é o compartilhamento de tela da T05, com o som dele quando houver;
**transmissão no ar** é a que alguém está fazendo; **aberta** é a que a pessoa escolheu ver e está em
destaque para ela; **quem assiste** é quem tem aberta a transmissão de outra pessoa.

### User Story 1 - Assistir só se quiser, e fechar quando quiser (Priority: P1)

Ana começa a transmitir. Na sala de Bruno aparece "Ana está transmitindo a tela." com o botão "Ver a tela de
Ana"; nada abre sozinho. Bruno clica e assiste. Depois quer só conversar: clica em "Fechar transmissão". A
imagem e o som somem só para ele, que continua na sala com vozes, câmeras e lista, e o aviso com o botão
volta. Quando quiser, ele clica de novo.

**Why this priority**: é a queixa mais forte do pedido ("obrigado a assistir") e alivia quem tem internet
fraca, porque a transmissão só é baixada por quem quer ver.

**Independent Test**: com três pessoas, Ana transmite com som. Bruno e Carla veem o aviso e nenhuma imagem.
Os dois abrem. Bruno fecha: a imagem e o som param para ele, a voz de Ana continua e Carla segue assistindo.
Bruno abre de novo e volta a ver e ouvir.

**Acceptance Scenarios**:

1. **Given** ninguém transmitindo, **When** Ana começa a transmitir, **Then** em até 3 s os outros veem "Ana
   está transmitindo a tela." e o botão "Ver a tela de Ana", sem imagem nem som da transmissão.
2. **Given** uma transmissão no ar, **When** alguém entra na sala ou recarrega a página, **Then** vê o mesmo
   aviso e o mesmo botão, e nada abre sozinho.
3. **Given** o aviso, **When** a pessoa clica em "Ver a tela de Ana", **Then** em até 2 s vê a imagem em
   destaque e ouve o som dela.
4. **Given** a transmissão de outra pessoa aberta, **When** a pessoa clica em "Fechar transmissão", **Then**
   em até 1 s a imagem e o som param para ela, o aviso e o botão voltam, e vozes, câmeras, lista e o próprio
   microfone e câmera continuam como estavam.
5. **Given** a transmissão não está aberta (nunca foi ou foi fechada), **When** se mede o que a página recebe,
   **Then** a imagem e o som dela não estão sendo baixados; ao fechar, isso vale em até 3 s.
6. **Given** a pessoa fechou, **When** os outros olham a sala, **Then** nada mudou para eles, e ninguém é
   avisado.
7. **Given** a transmissão fechada, **When** alguém entra, sai, fala, liga a câmera, escreve um recado ou
   começa outra transmissão, **Then** nada abre sozinho; a transmissão nova só ganha seu botão.
8. **Given** as transmissões de Ana (aberta) e de Bruno no ar, **When** a pessoa fecha a de Ana ou a de Ana
   acaba, **Then** a de Bruno não abre no lugar; os botões das que estão no ar aparecem.
9. **Given** a de Ana aberta, **When** a pessoa clica no botão da de Bruno, **Then** a de Bruno abre e a de
   Ana vira botão, como hoje (T05).
10. **Given** a pessoa assistia à de Ana, **When** Ana para e começa outra, **Then** a nova não abre sozinha.
11. **Given** só uma transmissão no ar, não aberta, **When** ela acaba, **Then** o aviso e o botão somem.

---

### User Story 2 - Ajustar e silenciar o som da transmissão (Priority: P1)

O jogo do amigo está alto e cobre as vozes. A pessoa baixa o volume da transmissão ali mesmo, ou a silencia
com um clique, e continua ouvindo os amigos no volume de sempre. Só ela percebe a diferença.

**Why this priority**: é a outra metade do pedido. Hoje a única saída é baixar o volume do computador, que
abaixa as vozes também.

**Independent Test**: Ana transmite com som e fala ao microfone. Bruno, assistindo, baixa o volume da
transmissão: só o som do jogo baixa. Silencia: só o jogo some. Carla ouve tudo igual. Bruno recarrega a
página e reabre: o volume da transmissão de Ana é o que ele deixou.

**Acceptance Scenarios**:

1. **Given** uma transmissão com som aberta, **When** a pessoa move o controle "Volume da transmissão",
   **Then** o som dela muda enquanto a pessoa move, de 0 a 100%, e nenhuma voz muda.
2. **Given** uma transmissão com som aberta, **When** a pessoa clica em "Silenciar transmissão", **Then** o
   som para na hora, a imagem e as vozes continuam, e o botão mostra que está silenciada.
3. **Given** a transmissão silenciada, **When** a pessoa clica no botão de novo ou aumenta o volume, **Then**
   o som volta: no volume anterior ao silêncio, ou no que ela acabou de escolher.
4. **Given** a pessoa mudou o volume ou silenciou, **When** os outros assistem à mesma transmissão, **Then**
   ouvem como antes.
5. **Given** a pessoa deixou a transmissão de Ana em 30%, **When** abre outra transmissão de Ana, depois de
   recarregar a página ou outro dia no mesmo navegador, **Then** ela começa em 30%.
6. **Given** a de Ana em 30%, **When** a pessoa abre a de Bruno, que nunca ajustou, **Then** a de Bruno toca em
   100%, e a de Ana volta em 30% quando ela a abrir de novo.
7. **Given** a transmissão silenciada, **When** a pessoa a fecha e reabre, **Then** continua silenciada;
   **When** recarrega a página ou sai e volta à sala, **Then** a transmissão tem som ao ser aberta, no volume
   lembrado.
8. **Given** uma transmissão sem som aberta, **When** a pessoa olha o destaque, **Then** vê "· sem som" junto
   do nome, como hoje, e nenhum controle de som.
9. **Given** um aparelho que não deixa a página mudar o volume (iPhone e iPad), **When** a pessoa assiste,
   **Then** vê só o botão de silenciar, que funciona, e ajusta o volume pelos botões do aparelho.
10. **Given** o navegador bloqueou o som até um clique, **When** a pessoa usa um controle de som, **Then** o
    bloqueio também é desfeito, como no botão "Ativar som".

---

### User Story 3 - Ajustar a voz de cada pessoa (Priority: P2)

Bruno fala muito alto e Carla mal se ouve. Na lista da sala, a pessoa clica no ícone de som ao lado de
"Bruno", baixa a voz dele para 50% e pronto. Só ela ouve assim, e da próxima vez que Bruno entrar a voz dele
já vem em 50%.

**Why this priority**: entrou no clarify; usa as mesmas regras da US2, mas a queixa original é o som da
transmissão.

**Independent Test**: Bruno e Carla falam. Ana baixa a voz de Bruno: só ela percebe, só a voz de Bruno muda, e
o som da transmissão dele não muda. Silencia Bruno: o ícone ao lado do nome mostra isso. Recarrega: Bruno
volta com som, no volume deixado.

**Acceptance Scenarios**:

1. **Given** a lista da sala, **When** a pessoa clica no ícone de som de Bruno ("Som da voz de Bruno"),
   **Then** abrem ali o volume da voz dele e o botão de silenciar; clicar de novo os recolhe.
2. **Given** o controle aberto, **When** a pessoa move o volume ou silencia, **Then** só a voz de Bruno muda,
   só para ela, e o som da transmissão dele não muda.
3. **Given** Bruno silenciado pela pessoa, **When** ela olha a lista com o controle recolhido, **Then** o
   ícone de som de Bruno mostra que ele está silenciado, sem se confundir com o microfone desligado dele.
4. **Given** a voz de Bruno em 50%, **When** Bruno sai e volta, ou a pessoa recarrega ou entra em outra sala
   com ele, **Then** a voz dele continua em 50%; o silêncio só dura até a pessoa recarregar ou sair.
5. **Given** a pessoa está movendo o volume, **When** a lista muda (alguém entra, sai ou liga o microfone),
   **Then** o ajuste não é interrompido.
6. **Given** a própria pessoa na lista, **When** ela olha seu nome, **Then** não há controle de som.
7. **Given** um iPhone ou iPad, **When** a pessoa abre o controle de Bruno, **Then** vê só o silenciar.

---

### User Story 4 - Usar os controles em tela cheia, pelo teclado e no celular (Priority: P2)

Em tela cheia, a pessoa mexe o mouse (ou toca na tela) e os controles da transmissão aparecem sobre a imagem;
parada por um instante, eles somem para não atrapalhar. Quem usa teclado ou leitor de tela alcança os mesmos
controles, com nome e estado anunciados.

**Why this priority**: tela cheia é o jeito natural de assistir a um jogo; ter de sair dela para baixar o som
incomoda. Mas as outras histórias já têm valor fora dela.

**Independent Test**: em tela cheia, mexer o mouse, baixar o volume, silenciar e fechar, sem usar Esc. Repetir
só com o teclado. No celular, usar todos os controles com o dedo.

**Acceptance Scenarios**:

1. **Given** a transmissão em tela cheia, **When** a pessoa mexe o mouse, toca na imagem ou leva o foco do
   teclado a um controle, **Then** os controles de som e de fechar aparecem na hora.
2. **Given** os controles visíveis em tela cheia, **When** passam 3 s sem mouse, toque ou foco do teclado
   neles, **Then** eles somem e resta a imagem com o nome e os recados.
3. **Given** a tela cheia, **When** a pessoa clica em "Fechar transmissão", **Then** a tela cheia termina e a
   sala aparece com a transmissão fechada.
4. **Given** os controles escondidos em tela cheia, **When** a pessoa toca no lugar onde um deles fica,
   **Then** o toque só os mostra; nada é silenciado nem fechado por engano.
5. **Given** o teclado, **When** a pessoa usa Tab, Enter, Espaço e as setas, **Then** consegue abrir, silenciar,
   mudar volumes e fechar, e o foco vai de "Fechar transmissão" para "Ver a tela de <nome>" e vice-versa, sem
   se perder.
6. **Given** um leitor de tela, **When** o foco chega a um controle, **Then** são anunciados o nome, o estado
   (silenciado ou não) e o volume em porcentagem; e, quando alguém começa a transmitir sem que haja uma
   transmissão aberta, o aviso é lido.
7. **Given** o foco num controle e o mouse sobre a imagem, **When** a pessoa aperta `/`, **Then** o campo de
   recado abre como sempre.
8. **Given** o campo de recado aberto, **When** a pessoa arrasta o volume com o mouse, **Then** o volume muda, o
   campo continua aberto e a próxima letra digitada vai para o recado (T08).

---

### Edge Cases

- **Recados com a transmissão não aberta**: a pessoa não vê os recados dela, e `/` não faz nada. Se estava
  escrevendo ao fechar, o recado some para todos, como ao trocar o destaque (T07). Os recados dos outros e os
  que aparecem sobre a tela real de quem transmite (T12) não mudam.
- **Quem transmite**: a própria tela continua aparecendo sozinha para ela, como hoje, quando não há outra
  aberta; ninguém a obriga a assistir a outra pessoa, nada é baixado e é ali que ela vê os recados. Nela não
  aparecem nem som nem "Fechar transmissão". Ao assistir a outra pessoa, tem os mesmos controles que todos; ao
  fechar, volta a ver a própria tela.
- **Começar a transmitir assistindo a alguém**: a que está aberta continua aberta e a própria vira botão.
- **Recarregar a página ou sair e voltar**: nada fica aberto; a pessoa escolhe de novo.
- **Servidor de mídia cai e volta** (T10): a aberta volta, a fechada continua fechada; volumes e silêncios
  continuam.
- **Quem transmite recarrega a página ou perde a conexão e transmite de novo**: é uma transmissão nova, e quem
  assistia precisa abri-la.
- **Duas pessoas com o mesmo nome**: dividem os mesmos volumes e silêncios, porque a sala não tem contas e o
  nome é o que se repete entre uma entrada e outra. Quem muda de nome começa em 100%.
- **Volume em 0%**: vale como silenciado; desfazer o silêncio volta ao último volume audível.
- **O navegador não deixa guardar dados**: tudo funciona, mas os volumes só são lembrados até recarregar.
- **O som começa ou deixa de existir no meio da transmissão**: os controles de som aparecem ou somem junto com
  a marca "· sem som".
- **Pessoa com o microfone desligado**: o volume da voz dela pode ser ajustado mesmo assim e vale quando ela
  ligar.
- **Imagem que não pôde ser recebida** (T05 FR-014): "Fechar transmissão" continua disponível.
- **Ninguém abre a transmissão**: ela continua no ar para quem transmite. Quem transmite não é avisado de
  quantos assistem.
- **iPhone, que não tem tela cheia na página**: os controles ficam sobre a imagem, na sala.

## Requirements *(mandatory)*

### Functional Requirements

**Abrir e fechar**

- **FR-001**: Nenhuma transmissão de outra pessoa MUST abrir sozinha: nem quando começa, nem quando a pessoa
  entra ou recarrega, nem quando a que estava aberta é fechada ou acaba. Só o clique da pessoa abre. **Altera
  a T05 FR-003, FR-009, FR-018 e SC-001.**
- **FR-002**: Sem nada em destaque e com alguma transmissão no ar, a sala MUST mostrar, em até 3 s do começo
  dela, o aviso "<nome> está transmitindo a tela." (ou "<N> pessoas estão transmitindo a tela.") e, para cada
  uma, um botão visível "Ver a tela de <nome>", com a marca "· sem som" quando for o caso. Usar o botão MUST
  abrir a transmissão em até 2 s.
- **FR-003**: Quem assiste MUST ter, sobre a imagem, o botão "Fechar transmissão". Usá-lo MUST parar a imagem e
  o som só para essa pessoa em até 1 s, sem mudar nada para os outros nem nas vozes, câmeras, lista, microfone
  e câmera dela.
- **FR-004**: Imagem e som de uma transmissão não aberta MUST NOT ser baixados, e não só ser escondidos; ao
  fechar, isso MUST valer em até 3 s.
- **FR-005**: A própria tela de quem transmite MUST continuar aparecendo sozinha para ela quando não houver
  outra aberta (T07 FR-010), sem os controles desta spec.
- **FR-006**: Os outros MUST NOT ser avisados de que alguém abriu, fechou, silenciou ou mudou um volume.

**Som da transmissão**

- **FR-007**: Com som na transmissão aberta, quem assiste MUST ter um controle de volume de 0 a 100% e um botão
  que silencia e desfaz o silêncio. Os dois MUST valer só para essa pessoa e só para o som da transmissão, nunca
  para as vozes, e fazer efeito em até 0,5 s.
- **FR-008**: Só o som da transmissão aberta MUST tocar (T05 FR-019, sem mudança). Sem som na transmissão, os
  controles de som MUST NOT aparecer, e a marca "· sem som" continua.

**Som das vozes**

- **FR-009**: Cada outra pessoa da lista MUST ter um botão de som que abre e recolhe o volume da voz dela, de 0 a
  100%, e o silenciar, com efeito só para quem mexe e só naquela voz, em até 0,5 s. O botão MUST mostrar, mesmo
  recolhido, quando a voz está silenciada, de forma diferente do indicador de microfone desligado.
- **FR-010**: Mudanças na lista MUST NOT interromper um ajuste em andamento, tirar o foco nem recolher o
  controle aberto.

**Regras comuns do som**

- **FR-011**: O volume da transmissão e o da voz MUST ser separados e de cada pessoa, identificada pelo nome,
  começar em 100% e ser lembrados neste navegador entre transmissões, salas e visitas.
- **FR-012**: O silêncio MUST valer até ser desfeito ou até a página ser recarregada ou a sala deixada; MUST NOT
  ser lembrado depois disso. Mudar o volume para mais de 0% MUST desfazê-lo.
- **FR-013**: Onde o aparelho não deixa a página mudar o volume, o controle de volume MUST NOT aparecer, e
  silenciar MUST funcionar.
- **FR-014**: Se o navegador bloqueou o som até um clique, usar um controle de som MUST também liberá-lo; o botão
  "Ativar som" continua como hoje.

**Alcance dos controles**

- **FR-015**: Em tela cheia, os controles da transmissão MUST aparecer ao mexer o mouse, tocar na imagem ou
  focá-los pelo teclado, e sumir após 3 s sem uso. Escondidos, MUST NOT reagir a clique ou toque. Fechar em tela
  cheia MUST sair dela. Os volumes das vozes ficam só na lista.
- **FR-016**: Os controles MUST funcionar com mouse, toque e teclado, ter nome e estado para leitores de tela e
  caber sem rolagem horizontal a partir de 320 px de largura. Ao abrir e fechar pelo botão, o foco do teclado
  MUST ir para o controle que desfaz a ação.
- **FR-017**: A tecla `/`, o Esc e o comportamento do campo de recado (T07, T08) MUST continuar iguais, e nenhum
  atalho novo MUST ser criado.
- **FR-018**: Com a transmissão não aberta, a pessoa MUST NOT ver nem poder escrever recados nela. Recados dos
  outros e recados sobre a tela real (T12) MUST NOT mudar.
- **FR-019**: O app desktop já instalado MUST ganhar tudo isto ao abrir o site, sem versão nova.
- **FR-020**: Todos os textos MUST estar em pt-BR.

### Key Entities

- **Transmissão** (compartilhamento da T05): não muda. Cada início conta como uma transmissão diferente.
- **Transmissão aberta**: no máximo uma por pessoa, escolhida por ela; dura até fechar, trocar, a transmissão
  acabar ou a página recarregar. Não é mostrada aos outros.
- **Volume**: de 0 a 100%, um para a transmissão e outro para a voz de cada nome; guardado no navegador de quem
  ouve e nunca enviado à sala.
- **Silêncio**: ligado ou não, também separado para transmissão e voz de cada nome; vale até recarregar ou sair.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Quem quer assistir abre a transmissão com 1 clique, e quem assiste a fecha com 1 clique.
- **SC-002**: Em 100% dos testes, nenhuma transmissão de outra pessoa abre sem clique.
- **SC-003**: Em 100% dos testes, a página não recebe dados de uma transmissão nunca aberta e, 3 s depois de
  fechar, deixa de receber os da que estava aberta; as vozes continuam sem corte.
- **SC-004**: Em 100% dos testes, mudar um volume, silenciar ou fechar não altera o que os outros veem e ouvem,
  nem nenhum outro som para quem mexeu.
- **SC-005**: Os volumes escolhidos para uma pessoa são os mesmos depois de recarregar a página e numa sala nova,
  no mesmo navegador.
- **SC-006**: Abrir, fechar, silenciar e mudar volumes podem ser feitos só com o teclado e só com o toque; os da
  transmissão, sem sair da tela cheia.
- **SC-007**: No iPhone, abrir, fechar e silenciar (transmissão e vozes) funcionam em 100% dos testes.
- **SC-008**: Os critérios da T05, T07, T08, T10 e T12 continuam passando, exceto os que esta spec altera: abrir
  sozinha (FR-001) e "sem outros elementos por cima" em tela cheia (T05 US2, cenário 2), que ganha os controles
  por até 3 s após o uso.

## Assumptions

- Depende da T03 (voz e lista), da T05 (transmissão e destaque), da T07/T08 (recados) e da T10 (mídia pelo
  servidor).
- **Altera a T03 e a T05**, que deixavam volume por pessoa e por compartilhamento para depois.
- As regras de volume das vozes são as mesmas que o Sergio escolheu para a transmissão (por nome, lembrado,
  silêncio não lembrado). Os dois volumes são separados porque a queixa é o jogo cobrir a voz.
- "A pessoa escolhe" vale para as transmissões dos outros. A própria tela continua aparecendo para quem
  transmite, porque é ela quem decidiu transmitir e é ali que vê os recados (T07).
- A sala não tem contas, e a identificação de cada pessoa muda a cada entrada; por isso os volumes usam o nome.
- Nada muda em `desktop/` nem no que a sala guarda ou envia.
- Ficam para outra tarefa: volume acima de 100%, fechar ou esconder câmeras, opção de abrir transmissões
  sozinhas, fechar a própria tela, mostrar quantos assistem, ver duas transmissões ao mesmo tempo e atalhos de
  teclado para som.
