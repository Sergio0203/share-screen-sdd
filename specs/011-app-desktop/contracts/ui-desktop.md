# Contrato: textos e telas do app desktop

Todos os textos do app ficam em `desktop/src/textos.js` (mesmo papel de `public/js/textos.js`), em
pt-BR (FR-021). O site não ganha texto novo.

## Janela principal

- Título: `Telão`. Abre maximizável, tamanho inicial 1280×800, mínimo 900×600.
- Menu da janela (barra de menus), um menu só, **Telão**:
  - `Entrar pelo link…` (abre a janela "Entrar pelo link")
  - `Recarregar` (`Ctrl+R`)
  - `Sair` (`Ctrl+Q`)

## Erro ao abrir o site (FR-005)

Página local `desktop/src/erro/erro.html`:

- Texto: `Não foi possível abrir o Telão. Verifique sua internet e tente de novo.`
- Botão: `Tentar de novo` (carrega o site de novo).

## Seletor (FR-006 a FR-008)

Janela modal local `desktop/src/seletor/seletor.html`:

- Título: `Escolha o que compartilhar`
- Grupos: `Telas` e `Janelas` (o grupo vazio não aparece). Cada item: miniatura (ou ícone da
  janela, se não houver miniatura) e nome. Nome de tela: `Tela inteira` quando há uma só,
  `Tela 1`, `Tela 2`… quando há várias.
- Windows: caixa de marcar `Compartilhar o som do computador`, marcada.
- Linux (X11): aviso `No Linux, o som do computador não vai junto com a tela.`
- Botões: `Compartilhar` (desabilitado até escolher um item) e `Cancelar`. `Esc` cancela; duplo
  clique num item compartilha.

## Wayland (FR-009)

Caixa de mensagem antes do seletor do sistema, só na primeira vez:

- `No seu sistema, a escolha da tela é feita pela janela do próprio Linux.` — botão `Entendi`.

## Entrar pelo link (FR-004)

Janela local `desktop/src/entrar-link/entrar-link.html`:

- Título: `Entrar pelo link`
- Rótulo do campo: `Cole o link da sala`
- Botões: `Entrar` e `Cancelar`
- Erro (abaixo do campo): `Esse link não é de uma sala do Telão. Confira o link e tente de novo.`

## Bandeja (FR-013)

| Estado | Ícone | Dica |
|---|---|---|
| fora de sala | `bandeja-fora.png` | `Telão` |
| numa sala, microfone ligado | `bandeja-microfone-ligado.png` | `Telão · microfone ligado` |
| numa sala, microfone desligado | `bandeja-microfone-desligado.png` | `Telão · microfone desligado` |

Menu: `Abrir o Telão`, `Entrar pelo link…`, `Ligar microfone`/`Desligar microfone` (só numa sala;
o texto é o da ação, como no botão do site), separador, `Sair`.

## Avisos do sistema (notificações)

- Atalho (FR-012): `Microfone ligado` / `Microfone desligado` (título `Telão`).
- Primeira vez que a janela é fechada numa sala (FR-014): `O Telão continua aberto na bandeja.
  Para sair, use 'Sair' no ícone.`

## Caixas de mensagem

- Atalho ocupado (FR-011), uma vez por abertura: `O atalho Ctrl+Shift+M já está em uso por outro
  programa. O microfone continua funcionando pelo botão da sala.` — botão `OK`.
- Versão nova (FR-020): `Há uma versão nova do Telão.` — botões `Baixar` e `Agora não`.
