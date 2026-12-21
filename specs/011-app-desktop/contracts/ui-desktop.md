# Contrato: textos e telas do app desktop

Todos os textos do app ficam em `desktop/src/textos.js` (mesmo papel de `public/js/textos.js`), em
pt-BR (FR-021). O site não ganha texto novo. O nome do app vem sempre de `TEXTOS.nomeApp`
(`Telão`), nunca escrito à mão, inclusive nos títulos das janelas e das notificações. A chave de
cada texto aparece entre colchetes.

## Janela principal

- Título: `Telão` [`nomeApp`]. Abre maximizável, tamanho inicial 1280×800, mínimo 900×600.
- Menu da janela (barra de menus), um menu só, **Telão** [`nomeApp`]:
  - `Entrar pelo link…` [`entrarPeloLink`] (abre a janela "Entrar pelo link…")
  - `Recarregar` [`recarregar`] (`Ctrl+R`)
  - `Sair` [`sair`] (`Ctrl+Q`)

## Erro ao abrir o site (FR-005)

Página local `desktop/src/erro/erro.html`, sem preload próprio (a janela principal só tem um
preload, o da ponte, que não age nesta página). O processo principal a carrega com o endereço do
site na query (`erro.html?site=<endereço codificado>`) e os textos também na query
(`&texto=…&botao=…`, vindos de `TEXTOS`):

- Texto [`erroAbrirSite`]: `Não foi possível abrir o Telão. Verifique sua internet e tente de novo.`
- Botão [`tentarDeNovo`]: `Tentar de novo` — o script da própria página faz
  `location.href = site` (só se `site` começar com `https://`, ou, em desenvolvimento,
  `http://localhost` ou `http://127.0.0.1`).

## Seletor (FR-006 a FR-008)

Janela modal local `desktop/src/seletor/seletor.html`:

- Título [`tituloSeletor`]: `Escolha o que compartilhar`
- Grupos [`grupoTelas`, `grupoJanelas`]: `Telas` e `Janelas` (o grupo vazio não aparece). Cada
  item: miniatura (ou ícone da janela, se não houver miniatura) e nome. Nome de tela: `Tela
  inteira` [`telaInteira`] quando há uma só, `Tela 1`, `Tela 2`… [`telaNumero(n)`] quando há
  várias.
- Windows 10 versão 2004 (build 19041) ou mais novo (`podeCompartilharSom`, research §15): caixa de
  marcar `Compartilhar o som do computador` [`compartilharSom`], marcada. Da janela vai só o som do
  programa; da tela, o som do computador sem o Telão.
- Windows anterior: sem a caixa; aviso [`avisoWindowsSemSom`] `Neste computador,
  o som não pode ir junto com a tela sem repetir as vozes da sala. Só a imagem será
  compartilhada.`
- Linux (X11): aviso [`avisoLinuxSemSom`] `No Linux, o som do computador não vai junto com a tela.`
- Botões: `Compartilhar` [`compartilhar`] (desabilitado até escolher um item) e `Cancelar`
  [`cancelar`]. `Esc` cancela; duplo clique num item compartilha.

## Wayland (FR-009)

Caixa de mensagem (título [`nomeApp`]) antes do seletor do sistema, só na primeira vez (guardado
em `avisoWaylandMostrado`); substitui o aviso de som, porque no Wayland o seletor do Telão não abre:

- [`avisoWayland`] `No seu sistema, a escolha da tela é feita pela janela do próprio Linux, e o som
  do computador não vai junto com a tela.` — botão [`entendi`] `Entendi`.

## Entrar pelo link… (FR-004)

Janela local `desktop/src/entrar-link/entrar-link.html`:

- Título [`tituloEntrarPeloLink`]: `Entrar pelo link…`
- Rótulo do campo [`coleOLink`]: `Cole o link da sala`
- Botões: `Entrar` [`entrar`] e `Cancelar` [`cancelar`]
- Erro (abaixo do campo) [`linkInvalido`]: `Esse link não é de uma sala do Telão. Confira o link e
  tente de novo.`

## Bandeja (FR-013)

| Estado | Ícone | Dica |
|---|---|---|
| fora de sala | `bandeja-fora.png` | [`dicaBandejaFora`] `Telão` |
| numa sala, microfone ligado | `bandeja-microfone-ligado.png` | [`dicaBandejaLigado`] `Telão · microfone ligado` |
| numa sala, microfone desligado | `bandeja-microfone-desligado.png` | [`dicaBandejaDesligado`] `Telão · microfone desligado` |

Menu: `Abrir o Telão` [`abrirTelao`], `Entrar pelo link…` [`entrarPeloLink`], `Ligar microfone`
[`ligarMicrofone`] / `Desligar microfone` [`desligarMicrofone`] (só numa sala; o texto é o da
ação, como no botão do site), separador, `Sair` [`sair`].

## Avisos do sistema (notificações)

Título sempre [`nomeApp`].

- Atalho (FR-012): `Microfone ligado` [`microfoneLigado`] / `Microfone desligado`
  [`microfoneDesligado`].
- Primeira vez que a janela é fechada numa sala (FR-014) [`avisoBandeja`]: `O Telão continua
  aberto na bandeja. Para sair, use 'Sair' no ícone.`
- Som que não pôde ser captado (FR-007a) [`somNaoCaptado`]: `Não foi possível levar o som junto.
  Só a imagem está sendo compartilhada.`

## Caixas de mensagem

Título sempre [`nomeApp`].

- Atalho indisponível (FR-011), uma vez a cada abertura [`atalhoIndisponivel`]: `Não foi possível
  ativar o atalho Ctrl+Shift+M. Ele pode estar em uso por outro programa. O microfone continua
  funcionando pelo botão da sala.` — botão [`ok`] `OK`.
- Atalho no Wayland (FR-011a), uma vez (guardado em `avisoAtalhoWaylandMostrado`), seja qual for o
  resultado do registro [`avisoAtalhoWayland`]: `No seu sistema, o atalho Ctrl+Shift+M pode não
  funcionar com o Telão em segundo plano. O microfone continua funcionando pelo botão da sala.` —
  botão [`ok`] `OK`.
- Versão nova no `.deb` e em desenvolvimento (FR-020) [`versaoNova`]: `Há uma versão nova do
  Telão.` — botões [`baixar`] `Baixar` e [`agoraNao`] `Agora não`.
- Atualização baixada no Windows e no AppImage (FR-020), só fora de sala [`atualizacaoPronta`]:
  `Há uma versão nova do Telão pronta para instalar.` com o detalhe [`atualizacaoDetalhe`]
  `Ela será instalada quando você sair do Telão.` — botões [`reiniciarAgora`] `Reiniciar agora` e
  [`depois`] `Depois`.

## Site: botão "Baixar o app" (FR-022)

- Na tela inicial, abaixo do nome e de "Criar sala": link com ícone `baixar` e o texto
  [`baixarApp` em `public/js/textos.js`] `Baixar o app`, estilo secundário (sem fundo, texto
  suave). Abre `https://github.com/Sergio0203/share-screen-sdd/releases/latest` numa aba nova,
  `rel="noopener"`. Só em computador com Windows ou Linux (`deveMostrarBaixarApp`).
