# Feature Specification: T11 · App desktop para Windows e Linux

**Feature Branch**: `011-app-desktop`

**Created**: 2026-12-21

**Status**: Draft

**Input**: User description: "App desktop para Windows e Linux. O app abre a versão web já implantada
do Compartilhar tela (o servidor continua na VPS e o app não embute servidor), então se atualiza
junto com o site. Ele acrescenta só o que o navegador não dá: (1) seletor próprio de tela ou janela,
com miniaturas, e captura do som do sistema no Windows; (2) ícone na bandeja do sistema; (3) atalho
global para ligar e desligar o microfone com o app em segundo plano. Quem usa o navegador não perde
nada. A distribuição é por instaladores gerados no GitHub Actions: .exe (instalador) no Windows,
.AppImage e .deb no Linux. Limitações conhecidas que a spec deve assumir e comunicar ao usuário em
pt-BR: no Linux não há som do sistema e, no Wayland, a escolha da tela passa pelo seletor do próprio
sistema; no Windows, sem certificado, o SmartScreen avisa 'editor desconhecido' na instalação."

## Clarifications

### Session 2026-12-21

- Q: Como a pessoa entra na sala de um amigo pelo app, já que o link abre no navegador? → A: Colando
  o link no app, pela opção "Entrar pelo link…" (menu da janela e da bandeja); o site não muda e os
  links continuam abrindo no navegador.
- Q: O que acontece ao fechar a janela do app estando numa sala? → A: O app fica na bandeja e a
  pessoa segue na sala; fora de sala, fechar a janela fecha o app; sair de vez é pelo "Sair" do ícone.
- Q: O atalho global do microfone pode ser trocado? → A: Não; é fixo em `Ctrl+Shift+M`. Se outro
  programa já usa o atalho, o app avisa e o botão da sala continua funcionando.
- Q: O que o app faz quando sai uma versão nova do próprio app? → A: Ao abrir, avisa "Há uma versão
  nova do Telão." com um botão que leva à página de downloads; a pessoa baixa e instala. O app não se
  atualiza sozinho. *(Substituída pela sessão "atualização automática e botão no site", abaixo.)*
- Q: Onde fica a página de downloads? → A: Na página de versões (releases) do repositório do
  projeto, com os instaladores e as instruções em pt-BR; o site não ganha página nova. *(Ajustada
  pela sessão "atualização automática e botão no site": o site ganha um botão que leva a ela.)*

### Session 2026-12-21 (revisão do /speckit-analyze)

- Q: E se o Windows não permitir tirar o som do próprio Telão da captura do som do computador? →
  A: Nesse computador a opção "Compartilhar o som do computador" não aparece, a imagem vai sozinha
  e o seletor mostra um aviso em pt-BR; FR-007 e SC-005 valem onde o sistema permitir. *(Substituída
  pela sessão "como o Discord", abaixo.)*
- Q: A mesma pessoa no app e no navegador, na mesma sala, conta como quem? → A: Como duas pessoas
  diferentes: o app tem armazenamento próprio, separado do navegador.
- Q: E o atalho global no Linux com Wayland, que pode não funcionar em segundo plano? → A: Na
  primeira vez, o app avisa que o atalho pode não funcionar em segundo plano; se o atalho não puder
  ser ativado, vale o aviso do FR-011, com texto que não afirma a causa.

### Session 2026-12-21 (som do Windows "como o Discord")

- Q: O som do computador no Windows deve funcionar sempre, sem eco, como no Discord? → A: Sim.
  Ao compartilhar uma janela, vai só o som daquele programa (e dos processos que ele abriu); ao
  compartilhar a tela inteira, vai o som do computador sem o som do próprio Telão (as vozes da
  sala). Só no Windows anterior ao 10 versão 2004 a opção some e vale o aviso de antes. Substitui
  a resposta "FR-007 e SC-005 valem onde o sistema permitir"; o Linux não muda.

### Session 2026-12-21 (atualização automática e botão no site)

- Q: O app deve se atualizar sozinho? → A: Sim (pedido do Sergio). Ele procura versão nova ao abrir
  e a cada poucas horas, baixa em segundo plano e instala ao sair; quando o download termina,
  pergunta "Reiniciar agora" ou "Depois". Nunca reinicia nem interrompe quem está numa sala: nesse
  caso a pergunta espera a pessoa sair. Falha ou falta de internet não mostra erro. No `.deb`, que
  pediria senha para instalar, continua o aviso com "Baixar". Substitui a resposta "O app não se
  atualiza sozinho".
- Q: O site oferece o app? → A: Sim (pedido do Sergio, "Get Desktop App"): um botão secundário
  "Baixar o app" na tela inicial, só em computador com Windows ou Linux (não no celular, no macOS
  nem dentro do app), que abre a página de downloads numa aba nova. O site continua completo sem o
  app.

## User Scenarios & Testing *(mandatory)*

Hoje o Telão funciona só no navegador (T01–T10). O navegador tem três limitações para quem usa o
app todo dia: a escolha do que compartilhar é a janela genérica do navegador, o som do computador
nem sempre vai junto, e o microfone só pode ser ligado ou desligado com a aba do Telão em foco (o
que atrapalha quem está jogando em tela cheia). O app desktop é uma janela própria que abre o mesmo
site já implantado e acrescenta só essas três coisas. Tudo o mais (salas, voz, câmera, tela,
recados, textos, tempos) é exatamente o do site, porque é o próprio site. Quem continua no
navegador não perde nada.

### User Story 1 - Instalar o app e usar o Telão numa janela própria (Priority: P1)

Uma pessoa baixa o instalador do Telão para o seu sistema (Windows ou Linux), instala e abre o app.
Abre uma janela com o Telão, igual ao site: ela cria uma sala ou entra na sala de um amigo, conversa
por voz, liga a câmera, compartilha a tela e escreve recados, como no navegador. Quando o site é
atualizado, o app mostra a versão nova sem precisar reinstalar.

**Why this priority**: é a base de tudo: sem um app que instala e abre o Telão, as outras histórias
não têm onde existir.

**Independent Test**: num Windows e num Linux sem nada do Telão instalado, baixar o instalador da
página de downloads (página de versões do repositório), instalar, abrir o app, criar uma sala e, de um navegador em outro computador,
entrar pelo link; conversar por voz, ligar a câmera, mandar recados e assistir ao
compartilhamento de quem está no navegador (compartilhar a própria tela pelo app depende da US2,
porque o app não tem o seletor genérico do navegador).
Publicar uma mudança visível no site e reabrir o app: a mudança aparece sem reinstalar.

**Acceptance Scenarios**:

1. **Given** um computador com Windows, **When** a pessoa baixa e executa o instalador `.exe`,
   **Then** o Telão é instalado, aparece no menu Iniciar e na área de trabalho, e abre na página
   inicial do site.
2. **Given** um computador com Linux, **When** a pessoa baixa o `.AppImage` (e o executa) ou o
   `.deb` (e o instala), **Then** o Telão abre na página inicial do site; com o `.deb`, ele aparece
   no menu de aplicativos.
3. **Given** o app aberto, **When** a pessoa cria uma sala, entra numa sala, usa voz, câmera,
   recados e assiste ao compartilhamento dos outros (destaque, qualidade, tela cheia), **Then** tudo
   funciona como no site (T01–T10), com os mesmos textos e tempos, inclusive com pessoas que estão
   no navegador. Compartilhar a própria tela pelo app é a US2.
4. **Given** um amigo mandou o link de uma sala, **When** a pessoa escolhe "Entrar pelo link…" (no
   menu da janela ou da bandeja), cola o link e confirma, **Then** ela vai para a tela de nome
   daquela sala, como no navegador (T02); se o texto colado não for um link de sala do Telão, ela
   vê "Esse link não é de uma sala do Telão. Confira o link e tente de novo."
5. **Given** o site foi atualizado no servidor, **When** a pessoa abre o app de novo (ou recarrega a
   página), **Then** ela vê a versão nova do site, sem baixar nem instalar nada.
6. **Given** o computador sem internet ou o site fora do ar, **When** a pessoa abre o app, **Then**
   ela vê "Não foi possível abrir o Telão. Verifique sua internet e tente de novo." com um botão
   "Tentar de novo".
7. **Given** a instalação no Windows, **When** o sistema mostra o aviso de "editor desconhecido",
   **Then** a página de downloads já explicou antes, em pt-BR, que o aviso é esperado e como
   continuar a instalação.
8. **Given** o app instalado pelo `.exe` (Windows) ou aberto pelo `.AppImage` e uma versão mais
   nova publicada, **When** a pessoa usa o app fora de uma sala, **Then** a versão nova é baixada
   em segundo plano e o app pergunta "Há uma versão nova do Telão pronta para instalar." com
   "Reiniciar agora" (instala e abre de novo) e "Depois" (instala ao sair do app).
9. **Given** o mesmo cenário com a pessoa **numa sala**, **When** o download termina, **Then** nada
   aparece nem é interrompido; a pergunta aparece quando ela sai da sala.
10. **Given** o app instalado pelo `.deb` e uma versão mais nova, **When** a pessoa abre o app,
   **Then** vê "Há uma versão nova do Telão." com "Baixar" (abre a página de downloads) e "Agora
   não", como antes.
11. **Given** a tela inicial do site num navegador de computador com Windows ou Linux, **When** a
   pessoa clica em "Baixar o app", **Then** a página de downloads abre numa aba nova; no celular,
   no macOS e dentro do app o botão não aparece.

---

### User Story 2 - Escolher a tela ou janela com miniaturas e levar o som do computador (Priority: P1)

Na sala, a pessoa clica em "Compartilhar tela" no app. Em vez da janela genérica do navegador, abre
o seletor do Telão, com miniaturas de cada tela e de cada janela aberta, com o nome de cada uma. Ela
escolhe uma e o compartilhamento começa como no site. No Windows, o som vai junto com a imagem,
como no Discord: da janela, só o som daquele programa; da tela inteira, o som do computador sem as
vozes da sala.

**Why this priority**: é o principal motivo para instalar o app: escolher com clareza o que vai
aparecer para os amigos e compartilhar o som do jogo, que o navegador nem sempre permite.

**Independent Test**: no app em Windows, com duas janelas abertas e um vídeo tocando, clicar em
"Compartilhar tela"; conferir as miniaturas e os nomes; escolher a tela inteira; do outro lado,
ver a tela e ouvir o som do vídeo, sem ouvir a própria voz de volta. Repetir escolhendo a janela
do vídeo: vai só o som dela. No Linux, repetir e conferir o aviso de que o som não vai junto.

**Acceptance Scenarios**:

1. **Given** a pessoa na sala, no app, **When** clica em "Compartilhar tela", **Then** em até 2 s
   abre o seletor "Escolha o que compartilhar", com as abas (ou grupos) "Telas" e "Janelas", cada
   item com miniatura e nome.
2. **Given** o seletor aberto, **When** a pessoa escolhe um item e confirma em "Compartilhar",
   **Then** o compartilhamento começa como no site (T05/T06): os outros veem em até 5 s, na
   qualidade escolhida.
3. **Given** o seletor aberto, **When** a pessoa clica em "Cancelar" ou fecha o seletor, **Then**
   nada é compartilhado e nenhuma mensagem de erro aparece (como T05).
4. **Given** o app no Windows 10 versão 2004 ou mais novo, **When** a pessoa escolhe uma
   **janela** com "Compartilhar o som do computador" marcado (marcado por padrão), **Then** quem
   assiste ouve só o som daquele programa junto com a imagem, e ninguém ouve a própria voz de volta.
4a. **Given** o mesmo Windows, **When** a pessoa escolhe uma **tela inteira** com a opção marcada,
   **Then** quem assiste ouve o som do computador sem o som do próprio Telão (as vozes da sala), e
   ninguém ouve a própria voz de volta.
5. **Given** o app num Windows anterior ao 10 versão 2004, **When** o
   seletor é exibido, **Then** a opção "Compartilhar o som do computador" não aparece, o seletor
   mostra "Neste computador, o som não pode ir junto com a tela sem repetir as vozes da sala. Só a
   imagem será compartilhada." e o compartilhamento segue só com a imagem.
6. **Given** o app no Linux (X11), **When** o seletor é exibido, **Then** ele mostra o aviso "No
   Linux, o som do computador não vai junto com a tela." e o compartilhamento segue só com a imagem.
7. **Given** o app no Linux com Wayland, **When** a pessoa clica em "Compartilhar tela", **Then** a
   escolha é feita pelo seletor do próprio sistema; antes dele, na primeira vez, o app mostra "No
   seu sistema, a escolha da tela é feita pela janela do próprio Linux, e o som do computador não
   vai junto com a tela." e depois o compartilhamento segue como no site, só com a imagem.
8. **Given** uma janela compartilhada, **When** ela é fechada, **Then** o compartilhamento para como
   quando a pessoa clica em "Parar de compartilhar" (T05).

---

### User Story 3 - Ligar e desligar o microfone com o app em segundo plano (Priority: P2)

A pessoa está jogando em tela cheia, com o Telão atrás. Ela aperta o atalho do microfone e o
microfone desliga; aperta de novo e liga. Ela sabe o estado pelo aviso rápido e pelo ícone da
bandeja, sem precisar voltar ao app.

**Why this priority**: muito útil para quem joga, mas o app já tem valor sem isso.

**Independent Test**: no app, entrar numa sala com o microfone ligado; abrir outro programa em tela
cheia; apertar o atalho e conferir que os outros deixam de ouvir e o ícone da sala mostra
"microfone desligado"; apertar de novo e conferir que voltam a ouvir.

**Acceptance Scenarios**:

1. **Given** a pessoa numa sala com o microfone ligado e o app em segundo plano, **When** aperta o
   atalho do microfone (`Ctrl+Shift+M`), **Then** em até 1 s o microfone desliga e todos na
   sala veem o estado "microfone desligado" em até 3 s (T03).
2. **Given** o microfone desligado, **When** a pessoa aperta o atalho, **Then** o microfone liga
   (com as mesmas regras e mensagens do botão "Ligar microfone" do site).
3. **Given** o atalho foi usado, **When** o estado muda, **Then** o ícone da bandeja muda para
   indicar microfone ligado ou desligado e aparece um aviso curto do sistema "Microfone ligado" ou
   "Microfone desligado".
4. **Given** a pessoa fora de uma sala, **When** aperta o atalho, **Then** nada acontece.
5. **Given** o atalho não pode ser ativado (ex.: outro programa já usa o mesmo atalho), **When** o
   app abre, **Then** o app avisa uma vez a cada abertura "Não foi possível ativar o atalho
   Ctrl+Shift+M. Ele pode estar em uso por outro programa. O microfone continua funcionando pelo
   botão da sala." e o resto do app funciona normalmente.
6. **Given** o app no Linux com Wayland, **When** ele abre pela primeira vez, **Then** mostra uma
   vez "No seu sistema, o atalho Ctrl+Shift+M pode não funcionar com o Telão em segundo plano. O
   microfone continua funcionando pelo botão da sala." (independentemente de o atalho ter sido
   ativado).

---

### User Story 4 - Ícone na bandeja do sistema (Priority: P3)

O Telão fica na bandeja do sistema enquanto está aberto. Pelo ícone, a pessoa vê se está numa sala
e se o microfone está ligado, reabre a janela, liga e desliga o microfone e sai do app.

**Why this priority**: conforto; dá acesso rápido ao app e completa o atalho do microfone.

**Independent Test**: com o app aberto numa sala, fechar a janela; conferir que o ícone continua na
bandeja, que a voz continua, e que o menu do ícone abre a janela, alterna o microfone e sai.

**Acceptance Scenarios**:

1. **Given** o app aberto, **When** a pessoa olha a bandeja do sistema, **Then** vê o ícone do
   Telão; o ícone tem uma variação para "numa sala, microfone ligado", "numa sala, microfone
   desligado" e "fora de sala".
2. **Given** o ícone da bandeja, **When** a pessoa clica nele, **Then** a janela do Telão aparece em
   primeiro plano.
3. **Given** o menu do ícone, **When** a pessoa o abre, **Then** vê "Abrir o Telão", "Entrar
   pelo link…", "Ligar microfone"/"Desligar microfone" (só numa sala) e "Sair".
4. **Given** a pessoa numa sala, **When** fecha a janela do app, **Then** o app continua aberto na
   bandeja, ela continua na sala com voz e compartilhamento, e na primeira vez aparece o aviso "O
   Telão continua aberto na bandeja. Para sair, use 'Sair' no ícone."
5. **Given** a pessoa clica em "Sair", **When** está numa sala, **Then** ela sai da sala (os outros
   a veem sair em até 3 s, T02) e o app fecha.

---

### Edge Cases

- **Sistema sem bandeja** (alguns ambientes Linux): o app funciona sem o ícone; fechar a janela
  fecha o app e a pessoa sai da sala.
- **Pessoa no navegador e no app ao mesmo tempo na mesma sala**: o app e o navegador contam como
  duas pessoas diferentes na sala (o app tem armazenamento próprio, sem os dados guardados pelo
  navegador); a regra de "aberta em outra aba" da T02 vale só entre abas do mesmo navegador.
- **Seletor sem janelas** (só a tela aberta): o seletor mostra só a aba "Telas".
- **Janela minimizada no seletor**: aparece com o nome e uma miniatura vazia ou com o ícone dela.
- **Permissão do sistema para gravar a tela negada** (ex.: Linux com Wayland quando a pessoa cancela
  o seletor do sistema): mesmo comportamento do cancelamento (T05), sem erro.
- **Site atualizado com a pessoa dentro de uma sala**: a versão nova só aparece quando a pessoa
  recarrega ou reabre o app; nada é recarregado no meio da conversa.
- **Som que não pôde ser captado** (ex.: o programa da janela toca o som por outro processo, que
  não é dele, ou a captura falha): a imagem é compartilhada mesmo assim e o app avisa "Não foi
  possível levar o som junto. Só a imagem está sendo compartilhada." (FR-007a).
- **Link externo dentro do site**: abre no navegador padrão, não dentro do app.
- **Abrir o app duas vezes**: a segunda tentativa só traz a janela já aberta para a frente.
- **Página de downloads**: cada instalador tem no nome o sistema a que se destina, e o texto da
  página diz em pt-BR qual baixar (Windows: `.exe`; Debian/Ubuntu: `.deb`; outros Linux: `.AppImage`).
- **Sem internet para verificar a versão nova**: o app não mostra aviso nem erro sobre isso.
- **"Entrar pelo link…" já estando numa sala**: a pessoa sai da sala atual e vai para a outra, como
  ao abrir outro link no navegador.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O app MUST abrir o site já implantado do Telão numa janela própria; MUST NOT conter
  servidor próprio nem cópia das telas do site, de modo que toda atualização do site chegue ao app
  sem reinstalar.
- **FR-002**: Dentro do app, todos os comportamentos de T01 a T10 MUST valer com os mesmos textos e
  tempos, e pessoas no app e no navegador MUST conseguir usar a mesma sala juntas.
- **FR-003**: Quem usa o navegador MUST continuar com tudo o que tem hoje; o site MUST NOT exigir o
  app nem mostrar recursos do app a quem está no navegador. A única mudança visível permitida é o
  botão "Baixar o app" do FR-022.
- **FR-004**: O app MUST ter a opção "Entrar pelo link…" (no menu da janela e no menu da bandeja),
  que pede para colar o link de uma sala e leva à tela de nome daquela sala; um texto que não seja
  link de sala do Telão MUST mostrar "Esse link não é de uma sala do Telão. Confira o link e tente
  de novo." Os links de sala MUST continuar abrindo no navegador quando clicados fora do app.
- **FR-005**: Se o site não abrir (sem internet, site fora do ar), o app MUST mostrar "Não foi
  possível abrir o Telão. Verifique sua internet e tente de novo." com o botão "Tentar de novo".
- **FR-006**: Ao compartilhar pelo app, o app MUST mostrar o seletor próprio "Escolha o que
  compartilhar", com as telas e as janelas abertas, cada uma com miniatura e nome, e os botões
  "Compartilhar" e "Cancelar"; cancelar MUST NOT compartilhar nada nem mostrar erro.
- **FR-007**: No Windows 10 versão 2004 (build 19041) ou mais novo, o seletor MUST ter a opção
  "Compartilhar o som do computador", marcada por padrão. Marcada, ao compartilhar uma **janela**,
  MUST ir só o som do programa dono dela (e dos processos que ele abriu); ao compartilhar uma
  **tela inteira**, MUST ir o som do computador sem o som do próprio Telão. Em nenhum caso a voz das
  outras pessoas da sala MUST voltar para elas, nem quem compartilha MUST ouvir o próprio som de
  volta. No Windows anterior a essa versão, a opção MUST NOT aparecer, o seletor MUST mostrar "Neste computador, o som não pode ir junto com a
  tela sem repetir as vozes da sala. Só a imagem será compartilhada." e só a imagem MUST ir.
- **FR-007a**: Se o som escolhido não puder ser captado, o compartilhamento MUST seguir só com a
  imagem e o app MUST avisar "Não foi possível levar o som junto. Só a imagem está sendo
  compartilhada." (notificação do sistema).
- **FR-008**: No Linux (X11), o seletor MUST avisar "No Linux, o som do computador não vai junto com a
  tela." e compartilhar só a imagem.
- **FR-009**: No Linux com Wayland, a escolha MUST ser feita pelo seletor do próprio sistema, só
  com a imagem; o app MUST mostrar antes, na primeira vez, "No seu sistema, a escolha da tela é
  feita pela janela do próprio Linux, e o som do computador não vai junto com a tela."
- **FR-010**: O app MUST oferecer um atalho global fixo, `Ctrl+Shift+M` (não configurável), que liga e desliga o
  microfone numa sala, mesmo com o app em segundo plano ou outro programa em tela cheia; o efeito
  MUST ser o mesmo dos botões "Ligar microfone"/"Desligar microfone", com as mesmas mensagens de
  erro; fora de uma sala, o atalho MUST NOT fazer nada.
- **FR-011**: Se o atalho não puder ser ativado, o app MUST avisar uma vez a cada abertura "Não foi
  possível ativar o atalho Ctrl+Shift+M. Ele pode estar em uso por outro programa. O microfone
  continua funcionando pelo botão da sala."
- **FR-011a**: No Linux com Wayland, o app MUST avisar uma vez (na primeira abertura, guardado entre
  aberturas), independentemente de o atalho ter sido ativado, "No seu sistema, o atalho
  Ctrl+Shift+M pode não funcionar com o Telão em segundo plano. O microfone continua funcionando
  pelo botão da sala."
- **FR-012**: A cada troca de estado do microfone pelo atalho, o app MUST mostrar um aviso curto do
  sistema "Microfone ligado" ou "Microfone desligado".
- **FR-013**: Enquanto aberto, o app MUST mostrar um ícone na bandeja do sistema, com variações para
  "fora de sala", "microfone ligado" e "microfone desligado", e um menu com "Abrir o Telão",
  "Entrar pelo link…", "Ligar microfone"/"Desligar microfone" (só numa sala) e "Sair".
- **FR-014**: Fechar a janela numa sala MUST manter o app aberto na bandeja e a pessoa na sala; na
  primeira vez, o app MUST avisar "O Telão continua aberto na bandeja. Para sair, use 'Sair' no
  ícone." Fora de uma sala, fechar a janela MUST fechar o app. Onde não houver bandeja, fechar a
  janela MUST fechar o app.
- **FR-015**: "Sair" MUST tirar a pessoa da sala e fechar o app.
- **FR-016**: Só uma instância do app MUST rodar por vez; abrir de novo MUST trazer a janela
  existente para a frente.
- **FR-017**: Links que levam para fora do site do Telão MUST abrir no navegador padrão.
- **FR-018**: Os instaladores MUST ser gerados automaticamente a cada nova versão do app, a partir
  do repositório: `.exe` (instalador) para Windows e `.AppImage` e `.deb` para Linux, e publicados
  na página de versões (releases) do repositório do projeto, que é a página de downloads; o site
  MUST NOT ganhar página nova para isso.
- **FR-019**: A página de downloads (página de versões do repositório) MUST explicar em pt-BR, antes do download, as limitações
  conhecidas: no Windows, o aviso de "editor desconhecido" na instalação e como continuar, e que
  o som vai junto no Windows 10 versão 2004 ou mais novo (da janela, só o som do programa; da tela,
  sem as vozes da sala); no Linux,
  que o som do computador não vai junto e que, no Wayland, a escolha da tela é feita pela janela do
  próprio Linux e o atalho Ctrl+Shift+M pode não funcionar com o Telão em segundo plano.
- **FR-020**: No Windows (instalado pelo `.exe`) e no `.AppImage`, o app MUST procurar versão nova
  ao abrir e a cada 4 horas, baixá-la em segundo plano e instalá-la ao sair. Com o download pronto
  e a pessoa fora de uma sala, o app MUST perguntar "Há uma versão nova do Telão pronta para
  instalar." com "Reiniciar agora" (instala e reabre) e "Depois" (instala ao sair), uma vez por
  versão. Com a pessoa numa sala, o app MUST NOT perguntar, reiniciar nem interromper nada: a
  pergunta espera a pessoa sair da sala. O download MUST vir só por HTTPS, MUST ter o conteúdo
  conferido (sha512) e MUST NOT instalar versão mais antiga que a instalada. No `.deb`, o app MUST
  mostrar, ao abrir, "Há uma versão nova do Telão." com "Baixar" (abre a página de downloads) e
  "Agora não". Em nenhum formato a falta de internet ou uma falha na verificação, no download ou na
  instalação MUST gerar aviso ou atrapalhar o app, e MUST aparecer um aviso só (nunca o da
  atualização automática e o de "Baixar" juntos).
- **FR-022**: A tela inicial do site MUST ter um botão secundário "Baixar o app", com ícone, menos
  destacado que "Criar sala", que abre a página de downloads numa aba nova. Ele MUST aparecer só
  em navegador de computador com Windows ou Linux e MUST NOT aparecer no celular (inclusive
  Android), no macOS, no ChromeOS nem dentro do app.
- **FR-021**: Todo texto do app (janela de erro, seletor, menu da bandeja, avisos) MUST estar em
  pt-BR, e erros MUST seguir o Princípio IV da constituição.

### Key Entities

- **App desktop**: janela própria que abre o site do Telão e acrescenta seletor, som do computador
  (Windows), atalho do microfone e ícone na bandeja; não guarda dados das salas.
- **Fonte de compartilhamento**: uma tela ou janela aberta no computador, com nome e miniatura,
  mostrada no seletor.
- **Instalador**: arquivo de instalação para um sistema (`.exe`, `.AppImage`, `.deb`), ligado a uma
  versão do app.
- **Estado do microfone no app**: fora de sala, ligado ou desligado; é o mesmo estado mostrado na
  sala e refletido no ícone da bandeja.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Uma pessoa sem experiência técnica instala e abre o app em até 3 minutos no Windows e
  no Linux, seguindo só a página de downloads.
- **SC-002**: Todos os critérios de aceite de T01 a T10 passam no app no Windows e no Linux, com os
  mesmos tempos do navegador, inclusive em salas mistas (app + navegador).
- **SC-003**: Uma mudança publicada no site aparece no app na próxima abertura em 100% dos casos,
  sem reinstalar.
- **SC-004**: O seletor abre em até 2 s e mostra 100% das telas e janelas visíveis abertas.
- **SC-005**: No Windows 10 versão 2004 ou mais novo, compartilhando com o som (janela ou tela
  inteira), quem assiste ouve o som em 100% dos testes, ninguém ouve a própria voz de volta e quem
  compartilha não ouve eco do som compartilhado; compartilhando uma janela, os outros sons do
  computador não vão junto; no Windows anterior, 100% dos compartilhamentos saem só com a imagem e
  com o aviso do FR-007.
- **SC-006**: O atalho muda o microfone em até 1 s em 100% das tentativas com o app em segundo
  plano, inclusive com um jogo em tela cheia.
- **SC-007**: A cada nova versão do app, os três instaladores ficam disponíveis para download sem
  passos manuais de montagem.
- **SC-008**: Quem só usa o navegador não perde nada: os critérios de T01 a T10 continuam passando
  no navegador, e a única novidade é o botão "Baixar o app" (FR-022) no computador com Windows ou
  Linux.
- **SC-009**: Com uma versão nova publicada, o app do Windows e o `.AppImage` passam a abrir a
  versão nova depois de "Reiniciar agora" ou da próxima saída, sem passos manuais, em 100% dos
  testes; ninguém numa sala é interrompido.

## Assumptions

- O app é opcional: o Telão continua sendo um site e ninguém precisa instalar nada para usá-lo
  (restrição da constituição). O app é um atalho mais confortável para quem quiser.
- O app depende do site estar no ar; sem internet não há o que fazer (FR-005).
- Sistemas suportados: Windows 10 e 11 (64 bits) e distribuições Linux de 64 bits atuais (o `.deb`
  para Debian/Ubuntu e derivadas; o `.AppImage` para as demais). macOS fica fora desta task.
- Os instaladores não são assinados com certificado pago; o aviso de "editor desconhecido" no
  Windows é aceito e explicado na página de downloads.
- No Linux não há som do computador no compartilhamento; no Wayland, a escolha da tela é do
  sistema e o atalho global pode não funcionar com o app em segundo plano. São limitações aceitas e
  comunicadas (FR-008, FR-009, FR-011a, FR-019).
- No Windows, o som vai junto como no Discord a partir do Windows 10 versão 2004, que é quando o
  sistema passou a deixar captar o som por programa; antes disso vai só a imagem, com aviso
  (FR-007). Um programa que toca o som por outro processo, que não é dele, pode ficar sem som ao
  compartilhar a janela (FR-007a); a tela inteira leva o som dele.
- O app e o navegador têm armazenamentos separados: a mesma pessoa no app e no navegador conta
  como duas pessoas na sala.
- As telas vêm do site (sempre atuais). O próprio app se atualiza sozinho no Windows e no
  `.AppImage` (FR-020); no `.deb` a instalação pediria a senha do sistema, então ele só avisa e a
  pessoa baixa. Sem certificado de assinatura, a confiança na atualização é a mesma do download
  manual: a conta do GitHub do projeto. O 1.0.0 já instalado não tem o atualizador e mostra o aviso
  antigo uma vez; a partir do 1.1.0 vale o FR-020.
- O atalho é fixo em `Ctrl+Shift+M`; mudar o atalho fica fora desta task.
- A página de downloads é a página de versões (releases) do repositório, que é público.
- O app não grava nem guarda nada das salas; a privacidade é a mesma do site.
