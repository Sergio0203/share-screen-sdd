# Feature Specification: T14 · Entrar por código

**Feature Branch**: `014-entrar-por-codigo`

**Created**: 2026-12-21

**Status**: Draft

**Input**: User description: "precisamos melhorar a UX disso, o botao de entrar com o link deve ficar na tela
principal logo no começo perto de criar sala, e acho melhor implementarmos as sessoes por codigo, em vez do cara
colocar o link ele cola so um codigo, o que acha?" Já aprovado pelo Sergio: a tela inicial ganha "ou entre numa
sala"; a sala ganha um código de 6 letras e números, mostrado como `K7M-4PQ`; o campo aceita também o link; o link
continua como segunda opção, mais curto; e o servidor limita quem tenta muitos códigos.

## Como é hoje

Conferido em 2026-12-21 no código (`src/ids.js`, `src/servidor.js`, `src/salas.js`, `public/js/app.js`,
`desktop/src/logica/link-sala.js`) e, só com leitura, na configuração de produção:

- A tela inicial só tem o nome e "Criar sala". Para entrar numa sala é preciso abrir o link dela; não há onde
  colá-lo no site. No app desktop, o caminho é o menu "Entrar pelo link…".
- O endereço da sala termina em 22 letras e números embaralhados, impossíveis de ditar. Ao criar a sala, o link é
  copiado sozinho; dentro dela há o link e "Copiar link".
- Quem abre o link vê a tela de nome, mesmo com o nome já lembrado, exceto se já entrou naquela sala naquele
  navegador: aí volta direto.
- Nada limita quantos endereços de sala alguém pode tentar. Hoje isso é seguro só porque o endereço é longo.
- As salas vivem na memória do servidor: acabam 1 minuto depois de esvaziar, e todas acabam quando ele reinicia.
- O app desktop instalado (1.2.0) só aceita no menu links com exatamente 22 caracteres.

## Clarifications

### Session 2026-12-21

- Q: O que o Telão copia sozinho ao criar a sala (hoje, o link)? → A: Só o código.
- Q: O menu "Entrar pelo link…" do app instalado vai recusar os links novos; o que fazer com ele? → A: Corrigir agora,
  em fase separada: passa a aceitar código e link, numa versão nova do app, publicada depois do site.

## User Scenarios & Testing *(mandatory)*

Nesta spec, **código** são os 6 caracteres que identificam uma sala, e **tentativa errada** é procurar uma sala com
um código bem escrito que não é de nenhuma sala aberta.

### User Story 1 - Entrar pela tela inicial com o código (Priority: P1)

Ana dita "K7M 4PQ" na ligação. Bruno abre o Telão, vê seu nome já preenchido e, logo abaixo de "Criar sala", o
campo "ou entre numa sala". Digita `k7m4pq`, aperta Enter e está na sala, sem outra tela no meio.

**Why this priority**: é o pedido. Hoje quem abre o site sem o link não tem como entrar numa sala.

**Independent Test**: com uma sala aberta, abrir a tela inicial em outro navegador, preencher nome e código e
entrar. Repetir com minúsculas, com espaço, sem traço e colando o link inteiro.

**Acceptance Scenarios**:

1. **Given** a tela inicial, **When** a pessoa a abre, **Then** vê, sem rolar, o nome, "Criar sala" e, logo abaixo,
   "ou entre numa sala" com o campo de código e o botão "Entrar".
2. **Given** nome e código de uma sala com vaga, **When** a pessoa aciona "Entrar", **Then** entra direto, com
   aquele nome, sem ver a tela de nome.
3. **Given** a sala `K7M-4PQ`, **When** a pessoa digita `K7M4PQ`, `k7m-4pq`, `K7M 4PQ` ou ` k7m4pq `, **Then** entra
   na mesma sala.
4. **Given** o link de uma sala, **When** a pessoa cola o link inteiro no campo e aciona "Entrar", **Then** entra.
5. **Given** o campo de código, **When** a pessoa aperta Enter, **Then** é como acionar "Entrar".
6. **Given** o campo de nome, **When** a pessoa aperta Enter, **Then** cria uma sala se o campo de código estiver
   vazio, como hoje, e entra na sala se ele estiver preenchido.
7. **Given** o nome vazio e um código preenchido, **When** a pessoa aciona "Entrar", **Then** o aviso aparece junto
   do nome, o foco vai para ele e o código continua no campo.
8. **Given** o link de uma sala, **When** a pessoa o abre no navegador, **Then** vê a tela de nome, como hoje.
9. **Given** a pessoa acionou "Entrar", **When** a resposta demora, **Then** vê que está entrando, e novos cliques não
   repetem a ação.

---

### User Story 2 - Passar o código adiante (Priority: P1)

Ana cria a sala: o código já foi copiado, e ela vê `K7M-4PQ` em letras grandes no alto. Cola no grupo, dita na ligação
ou usa "Copiar código" mais tarde. Quem
preferir o link ainda o encontra ali, agora curto.

**Why this priority**: sem ver o código na sala, ninguém tem o que digitar. US1 e US2 só valem juntas.

**Independent Test**: criar uma sala, ler o código na tela, copiar código e link pelos botões e entrar com cada um,
em outro navegador.

**Acceptance Scenarios**:

1. **Given** uma sala nova, **When** ela é criada, **Then** tem um código de 6 letras e números, sem vogais e sem os
   que se confundem, diferente do de toda sala aberta.
2. **Given** a tela inicial, **When** a pessoa cria uma sala, **Then** `K7M-4PQ` é copiado sozinho e aparece "Código
   copiado!"; se o navegador bloquear a cópia, "Copiar código" ganha destaque.
3. **Given** qualquer pessoa na sala, **When** olha o alto da página, **Then** vê o código em destaque, como
   `K7M-4PQ`, com "Copiar código" e, com menos destaque, o link e "Copiar link".
4. **Given** a sala, **When** a pessoa usa "Copiar código", **Then** `K7M-4PQ` vai para a área de transferência e
   aparece "Código copiado!".
5. **Given** a sala `K7M-4PQ`, **When** a pessoa usa "Copiar link", **Then** é copiado o endereço do site terminado
   em `/sala/K7M4PQ`.
6. **Given** o navegador bloqueia a cópia, **When** a pessoa usa um dos botões, **Then** é avisada, e o código e o
   link continuam na tela para copiar à mão.

---

### User Story 3 - Entender o que deu errado (Priority: P1)

Bruno digita o código com uma letra trocada. Logo abaixo do campo aparece que a sala não foi encontrada. O que ele
digitou continua ali, e ele corrige só a letra.

**Why this priority**: digitar um código à mão traz erros que o link não trazia.

**Independent Test**: na tela inicial, provocar cada situação da tabela e conferir o texto, o lugar e o que ficou nos
campos.

**Acceptance Scenarios**:

1. **Given** a tela inicial, **When** ocorre uma situação da tabela, **Then** a mensagem aparece junto do campo, o nome
   e o código digitados continuam nos campos, e o foco vai para o campo a corrigir.

   | Situação | A mensagem diz |
   |---|---|
   | campo vazio | para digitar o código ou colar o link |
   | caracteres a mais ou a menos | que o código tem 6 letras e números, com um exemplo |
   | letra ou número que o código nunca usa | quais são, para conferir |
   | link de outro site, ou que não é de sala | que o link não é de uma sala do Telão |
   | sala que não existe ou acabou | que não foi encontrada, e para conferir ou pedir um código novo |
   | sala com 6 pessoas | que está cheia, e para tentar quando alguém sair |
   | sem internet ou site fora do ar | para verificar a conexão e tentar de novo |
   | muitas tentativas erradas | para esperar alguns minutos |

2. **Given** uma mensagem junto do campo, **When** a pessoa muda o texto dele, **Then** a mensagem some.
3. **Given** um link antigo, de antes desta mudança, **When** a pessoa o abre ou o cola no campo, **Then** é avisada de
   que a sala não existe mais.
4. **Given** código mal escrito, vazio ou link de outro site, **When** a pessoa aciona "Entrar", **Then** a mensagem
   aparece na hora, e isso não conta como tentativa errada.

---

### User Story 4 - Ninguém entra chutando códigos (Priority: P1)

Um desconhecido faz um programa que testa códigos sem parar. Depois de poucas tentativas erradas, o Telão para de
responder a ele por alguns minutos, e a conta de quanto tempo ele levaria deixa de valer a pena. Bruno, que errou o
código duas vezes, não percebe nada.

**Why this priority**: o código curto só é seguro com o limite. As duas coisas vão ao ar juntas.

**Independent Test**: de um mesmo endereço de internet, procurar códigos inexistentes até o limite, pela consulta e
pela entrada direta, e conferir que a próxima é recusada mesmo com um código certo; esperar o prazo e entrar.

**Acceptance Scenarios**:

1. **Given** 20 tentativas erradas do mesmo endereço de internet em 10 minutos, somados todos os caminhos de entrada,
   **When** esse endereço procura outra sala, **Then** é recusado sem saber se ela existe, até os 10 minutos acabarem.
2. **Given** um endereço no limite, **When** alguém de outro endereço entra numa sala, **Then** nada muda para ele.
3. **Given** um endereço no limite, **When** alguém dele já está numa sala, **Then** continua nela normalmente.
4. **Given** seis amigos na mesma rede, **When** entram com o código certo, mesmo muitas vezes, **Then** nenhuma conta.
5. **Given** quem tenta forja a informação do próprio endereço, **When** continua errando, **Then** o limite vale do
   mesmo jeito, no site publicado.

---

### User Story 5 - Usar no celular, no teclado e com leitor de tela (Priority: P2)

No celular, o teclado não corrige nem sublinha o código, e colar funciona. Com leitor de tela, o código é lido letra
por letra, e os erros são anunciados.

**Why this priority**: boa parte dos amigos entra pelo celular; mas as outras histórias já valem sem este cuidado.

**Independent Test**: entrar por um iPhone e um Android, digitando e colando; repetir só com o teclado e com um leitor
de tela; conferir em 320 px de largura.

**Acceptance Scenarios**:

1. **Given** um celular, **When** a pessoa toca no campo de código, **Then** o teclado abre com letras maiúsculas, sem
   corretor nem sugestão, a página não aumenta sozinha e a tecla de confirmar entra na sala.
2. **Given** só o teclado, **When** a pessoa usa Tab e Enter, **Then** percorre nome, "Criar sala", código e "Entrar",
   nessa ordem, e aciona tudo.
3. **Given** um leitor de tela, **When** o foco chega a um campo ou aparece um erro, **Then** o rótulo e o erro são
   lidos; na sala, o código é lido caractere por caractere.
4. **Given** 320 px de largura, **When** a pessoa vê a tela inicial e a sala, **Then** tudo cabe sem rolagem lateral.

---

### User Story 6 - Entrar por código no menu do app desktop (Priority: P3)

No app, Bruno abre "Entrar numa sala…", no menu ou na bandeja, digita o código ou cola o link e entra.

**Why this priority**: a tela inicial já resolve dentro do app. Sem isto, porém, o menu do app instalado recusa todos os
links novos. Vai numa versão nova do app, depois do site, e não atrasa a publicação dele.

**Independent Test**: no app novo, entrar pelo menu com o código e com o link; no app 1.2.0, entrar pela tela inicial.

**Acceptance Scenarios**:

1. **Given** o app novo, **When** a pessoa usa "Entrar numa sala…" com um código, em qualquer escrita da US1, ou com o
   link, **Then** a sala abre na janela principal, como ao abrir um link.
2. **Given** o app novo, **When** o texto não é código nem link de sala do Telão, **Then** a janela avisa e mantém o
   texto.
3. **Given** o app 1.2.0, **When** a pessoa cola um link novo no menu "Entrar pelo link…", **Then** ele é recusado
   (limitação conhecida até atualizar), e a tela inicial funciona.

---

### Edge Cases

- **Um código antigo volta a ser sorteado**: quem foi anfitrião da sala antiga entra na nova como qualquer pessoa, sem
  papel de anfitrião. Ao descobrir que uma sala acabou, o navegador esquece o que guardava dela.
- **Servidor reinicia**: todas as salas acabam, como hoje, inclusive as de link longo. Quem recarrega vê que a sala não
  existe mais; cada pessoa gasta uma tentativa, bem abaixo do limite.
- **Várias pessoas na mesma rede e uma delas esgota o limite**: as outras dessa rede também esperam para entrar. É o
  preço de não identificar ninguém; quem já está na sala não é afetado.
- **Sala enche ou acaba entre "Entrar" e a entrada**: aparece a tela de sala cheia ou de sala inexistente, como hoje.
- **Endereço da sala digitado à mão com minúsculas ou traço** (`/sala/k7m-4pq`): abre a mesma sala.
- **Limite atingido ao abrir um link**: a página diz para esperar e oferece "Tentar de novo".
- **Sala criada e já aberta em outra aba com a mesma pessoa**: como hoje (T02).

## Requirements *(mandatory)*

### Functional Requirements

**Código**

- **FR-001**: Cada sala MUST ter um código de 6 caracteres, sorteado de forma imprevisível e uniforme, diferente do de
  toda sala aberta. **Altera a T01**, que pedia um endereço longo.
- **FR-002**: O código MUST usar só letras maiúsculas e números, sem vogais, L, 0 e 1, e MUST NOT conter as siglas de
  palavrão mais conhecidas.
- **FR-003**: O código MUST aparecer sempre como dois grupos de três com traço (`K7M-4PQ`). Ao ler o que a pessoa
  digita, maiúsculas, minúsculas, espaços e traços MUST NOT importar.
- **FR-004**: Só o endereço da sala encurta. As chaves secretas que dão o papel de anfitrião e a vaga de cada pessoa
  MUST continuar tão longas quanto hoje, e saber o código MUST NOT dar papel de anfitrião.

**Tela inicial**

- **FR-005**: A tela inicial MUST mostrar, nesta ordem, nome, "Criar sala", "ou entre numa sala", campo de código e
  "Entrar". "Baixar o app" continua por último.
- **FR-006**: Com nome e código válidos, "Entrar" MUST levar direto à sala, sem a tela de nome, e lembrar o nome.
- **FR-007**: O campo MUST aceitar também o link inteiro de uma sala do próprio site.
- **FR-008**: Enter no código MUST acionar "Entrar". Enter no nome MUST criar a sala com o código vazio e entrar com ele
  preenchido.
- **FR-009**: Quem abre o link MUST continuar vendo a tela de nome ou, se já entrou naquela sala, voltando direto.

**Sala**

- **FR-010**: Todos na sala MUST ver o código em destaque com "Copiar código" e, como segunda opção, o link curto com
  "Copiar link".

- **FR-022**: Ao criar a sala, o código (`K7M-4PQ`) MUST ser copiado sozinho, com confirmação; bloqueada a cópia, "Copiar
  código" MUST ganhar destaque. **Altera a T01**, que copiava o link.

**Erros**

- **FR-011**: Cada situação da tabela da US3 MUST ter mensagem própria, junto do campo a corrigir, sem apagar o que foi
  digitado e com o foco nesse campo.
- **FR-012**: O que dá para conferir sem o servidor (vazio, tamanho, caracteres, link de outro site) MUST ser avisado na
  hora, sem contar como tentativa.
- **FR-013**: Links longos antigos MUST levar ao aviso de que a sala não existe. Não há compatibilidade a manter.

**Limite de tentativas**

- **FR-014**: Depois de 20 tentativas erradas do mesmo endereço de internet em 10 minutos, o servidor MUST recusar
  qualquer procura de sala dele até o fim desse prazo, sem revelar se a sala existe.
- **FR-015**: O limite MUST somar todos os caminhos que revelam se uma sala existe. Só tentativas erradas contam;
  entrar numa sala que existe, mesmo cheia, MUST NOT contar.
- **FR-016**: O endereço usado MUST ser o verdadeiro no site publicado, e MUST NOT poder ser trocado por informação
  enviada por quem tenta.
- **FR-017**: O endereço MUST ficar só na memória, só para quem errou e no máximo até o fim do prazo, e MUST NOT ser
  registrado nem mostrado.
- **FR-018**: O código curto MUST NOT ir ao ar sem o limite.

**Alcance**

- **FR-019**: Os campos MUST ter rótulo, erro associado e uso completo por teclado, toque e leitor de tela, sem corretor
  no código, e caber em 320 px de largura.
- **FR-020**: O app desktop já instalado MUST ganhar a tela inicial e a sala novas ao abrir o site, sem versão nova.
- **FR-023**: Na próxima versão do app desktop, o menu MUST aceitar código e link novo. O site MUST NOT depender dela, e
  "Entrar pelo link…" do app 1.2.0 deixa de funcionar com as salas novas até o app atualizar. **Altera a T11 FR-004.**
- **FR-021**: Todos os textos MUST estar em pt-BR.

### Key Entities

- **Sala**: passa a ser identificada pelo código, único entre as salas abertas; ele pode voltar a ser sorteado depois
  que a sala acaba. O resto não muda.
- **Código**: 6 caracteres de um conjunto de 28; é o que vai no link curto.
- **Tentativas de um endereço**: quantas erradas e até quando valem; some no fim do prazo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Quem já usou o Telão entra numa sala a partir da tela inicial em até 10 s, digitando só o código.
- **SC-002**: Em 100% dos testes, as variações de escrita da US1 e o link colado levam à sala certa.
- **SC-003**: Em 100% dos testes, cada situação da tabela da US3 mostra sua mensagem com os campos preservados.
- **SC-004**: Com 10 salas abertas o dia todo, quem tenta sem parar de um endereço tem no máximo 0,01% de chance por dia
  de acertar alguma.
- **SC-005**: Em 100% dos testes, a tentativa seguinte ao limite é recusada, por qualquer caminho e mesmo com o código
  certo, e 100 entradas certas seguidas não acionam o limite.
- **SC-006**: Em 100% dos testes, uma chave antiga não dá papel de anfitrião numa sala nova de mesmo código.
- **SC-007**: Entrar por código funciona num iPhone e num Android reais, digitando e colando.
- **SC-008**: Os critérios das specs anteriores continuam passando, exceto o endereço da sala e
  o que é copiado ao criar (T01) e o menu do app 1.2.0 (T11 FR-004).

## Assumptions

- Depende da T01 e da T02 (criar e entrar), da T09 (visual), da T10 (mídia) e da T11 (app desktop).
- O risco que o código aceita: um estranho com sorte entra e aparece na lista. Não há como expulsar alguém; a saída é
  criar outra sala. Para um grupo de amigos, basta. Não bastaria sem o limite, nem para salas com assunto sigiloso.
- Vogais ficam de fora porque é o jeito mais simples de quase não formar palavras.
- O nome continua obrigatório e lembrado, como na T02.
- Fora do escopo: reconexão automática e tolerância a quedas (o Sergio preferiu não fazer agora), senha de sala, código
  escolhido pela pessoa, expulsar alguém, QR code e lista de salas recentes.
