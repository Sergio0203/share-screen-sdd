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

Janela de 96×48 sobre o canto da área de conteúdo do Telão, metade pintada e metade transparente, sem
texto, por menos de 1 s e uma vez por abertura do app (research §2).

## Sem mensagens de erro

Se o teste ou a proteção falhar, os recados continuam no Telão e só o log do app registra. A spec trata o
caso como "funciona como hoje", e nenhuma ação da pessoa foi impedida.

## Notas da versão e README (FR-014)

Devem dizer, em pt-BR: os recados aparecem sobre a tela de quem transmite pelo app e onde desligar; vale
no Windows 10 versão 2004 ou mais novo e no Linux com X11, não no Wayland; no X11, quem assiste pode ver o
recado em dobro, e desligar a opção evita isso; **no X11, só ao transmitir a tela inteira** (enquanto o
ponto em aberto do plan não for decidido); em jogos em tela cheia exclusiva pode não aparecer, e o modo
"janela sem bordas" resolve.
