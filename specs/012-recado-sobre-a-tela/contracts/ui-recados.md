# Contrato: textos e aparência dos recados sobre a tela

## Opção (FR-011)

Item de marcar `Mostrar recados sobre a minha tela` [`recadosSobreATela` em `desktop/src/textos.js`]:

- no menu **Telão** da janela, depois de `Recarregar`;
- no menu da bandeja, antes do separador de `Sair`, dentro ou fora de sala.

Marcado por padrão. Mudar em um lugar atualiza o outro, vale na hora e é lembrado. Não aparece onde não há
suporte (Windows anterior ao 10 2004, Linux com Wayland).

## Recado sobre a tela

Página local `desktop/src/recados/recados.html`, `lang="pt-BR"`, CSP
`default-src 'none'; script-src 'self'; style-src 'self'`.

- Mesma aparência do recado do site (`.recado` em `public/estilos.css`): caixa escura, nome em vermelho
  claro, texto ao lado, canto da caixa no ponto apontado, empurrada para dentro na borda.
- `nome` e `texto` só por `textContent`.
- Um recado novo nasce no lugar; depois desliza em 100 ms. `apagando`: opacidade a 0 em 1 s; se volta a
  falso, opacidade 1 na hora. Com movimento reduzido, não desliza; o fade continua.
- Fundo transparente, sem título, sem barra de rolagem, sem texto além dos recados.

## Marca do teste

Duas janelas sobrepostas, a maior de 96×48, no canto superior esquerdo da área de trabalho do monitor
transmitido, sem texto, por no máximo 1,5 s, a cada compartilhamento e antes de a transmissão começar
(research §2; exceção do FR-010). Não aceitam clique nem foco.

## Sem mensagens de erro

Se o teste ou a proteção falhar, os recados continuam no Telão e só o log do app registra. A spec trata o
caso como "funciona como hoje", e nenhuma ação da pessoa foi impedida.

## Notas da versão (FR-014)

Texto final, em `desktop/NOTAS-DA-VERSAO.md`:

> **Recados sobre a sua tela**
>
> - Ao compartilhar a tela pelo app, os recados que os amigos escrevem aparecem também por cima da sua tela, no
>   lugar que eles apontaram. Cliques e teclas continuam indo para o programa que você está usando.
> - Para desligar, desmarque "Mostrar recados sobre a minha tela" no menu Telão ou no ícone do Telão perto do
>   relógio. Os amigos continuam vendo os recados normalmente.
> - Funciona no Windows 10 versão 2004 ou mais novo, no Windows 11 e no Linux com X11. No Linux com Wayland, os
>   recados ficam só dentro do Telão.
> - No Linux com X11, os recados aparecem sobre a tela só quando você compartilha a tela inteira. Ao compartilhar
>   uma janela, eles ficam só dentro do Telão.
> - No Linux com X11, quem assiste pode ver cada recado em dobro. Desligar a opção evita isso.
> - Em jogos em tela cheia exclusiva, o recado pode não aparecer por cima do jogo. Se acontecer, experimente
>   usar o jogo em "janela sem bordas".

O README resume o mesmo e a ordem de publicação.
