# Roteiro de teste manual: correções da auditoria (T15)

Só o que os testes automáticos não alcançam. **Nada daqui foi executado**: todos os passos estão como "não testado" até
alguém preencher a última coluna (✅, ❌ ou observação, com o sistema e a versão). O que continuar "não testado" no
lançamento entra assim nas notas da versão.

Precisa de: o app gerado desta versão, um amigo num navegador comum e uma sala nova.

## 1. Som no Windows (10 e 11)

Compartilhe uma tela com "Compartilhar o som" marcado e uma música tocando fora do Telão.

| # | Passo | Resultado esperado | Resultado |
|---|---|---|---|
| 1.1 | Compartilhar e esperar 1 minuto. | O amigo ouve a música. Nenhum aviso de som aparece. | não testado |
| 1.2 | Parar o compartilhamento e começar outro logo em seguida, três vezes. | O som volta em todas. Nenhum aviso de falha. | não testado |
| 1.3 | Começar e parar o mais rápido possível, várias vezes; depois compartilhar normalmente. | Nenhum aviso de falha, e o último compartilhamento tem som. | não testado |
| 1.4 | Durante o compartilhamento, desconectar o fone ou trocar a saída de som do Windows. Anotar o que acontece: o som continua, cai com aviso ou fica mudo sem aviso. | Continua, ou cai com **um** aviso só; a imagem segue nos dois casos. **Não confirmado** que o Windows informe a queda neste modo de captura. Mudo e sem aviso é defeito a registrar. | não testado |
| 1.5 | Se em 1.4 o som caiu: parar e compartilhar de novo. | O som volta. | não testado |

Se falhar: `desktop/src/logica/controle-som.js` (1.1, 1.4, 1.5) e `public/js/som-desktop.js` (1.2, 1.3).

## 2. Linux em sessão Wayland (GNOME e KDE)

Antes: `echo $XDG_SESSION_TYPE` mostra `wayland` e `echo $WAYLAND_DISPLAY` não vem vazio.

| # | Passo | Resultado esperado | Resultado |
|---|---|---|---|
| 2.1 | "Compartilhar tela". | O seletor do sistema oferece telas **e** janelas. | não testado |
| 2.2 | Escolher uma tela. Repetir escolhendo uma janela. | O amigo vê só o que foi escolhido. O seletor abre uma vez só, e o do Telão não aparece. | não testado |
| 2.3 | Cancelar o seletor do sistema. | Nada é compartilhado e nenhum outro seletor abre. | não testado |
| 2.4 | Fechar o app e abrir com `telao --ozone-platform=x11`. "Compartilhar tela". | Ainda abre o seletor do sistema, com o mesmo resultado de 2.2. | não testado |
| 2.5 | Fechar o app e abrir com `env -u WAYLAND_DISPLAY telao --ozone-platform=x11`, com **um** monitor. "Compartilhar tela". | Abre o seletor do Telão. Nada é compartilhado antes de a pessoa escolher. | não testado |
| 2.6 | O mesmo de 2.5, com **dois** monitores. | Igual a 2.5. | não testado |
| 2.7 | Numa sessão X11 comum: compartilhar uma tela, com o amigo escrevendo um recado. | Seletor do Telão, e o recado aparece sobre a tela, como antes. | não testado |

Em 2.5 e 2.6 a imagem pode sair preta: sem o seletor do sistema, o Wayland não entrega a tela a programas X11. O que se
confere é que nada vai ao ar sem escolha.

Se falhar: `desktop/src/logica/captura.js` e `desktop/src/captura.js`.

## 3. Aviso de mídia depois de uma queda curta (qualquer sistema, no navegador)

A falha de uma trilha não é fácil de provocar à mão. Uma forma é bloquear o UDP e o TCP do servidor de mídia no firewall
do computador que assiste, mantendo o site aberto.

| # | Passo | Resultado esperado | Resultado |
|---|---|---|---|
| 3.1 | Com o amigo transmitindo, provocar a falha até aparecer o aviso no lugar da tela; desfazer o bloqueio. | A tela volta e o aviso some sozinho. **Não confirmado** que o servidor atenda ao novo pedido da mesma trilha. | não testado |
| 3.2 | Com o aviso na tela, o amigo para de transmitir e começa de novo. | O aviso antigo não aparece na transmissão nova. | não testado |

Se falhar: `public/js/falhas-midia.js` e `public/js/midia.js`.
