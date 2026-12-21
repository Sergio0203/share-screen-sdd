# Contrato de Interface (versão T13)

Altera [T05](../../005-compartilhar-tela/contracts/ui.md) e [T09](../../009-melhorias-visuais/contracts/ui.md).
O que não está aqui continua igual.

## Textos novos (`public/js/textos.js`)

| Chave | Texto |
|---|---|
| `transmitindoAgora(nomes)` | um nome: `Ana está transmitindo a tela.`; mais: `2 pessoas estão transmitindo a tela.` |
| `fecharTransmissao` | `Fechar transmissão` |
| `volumeTransmissao` | `Volume da transmissão` |
| `silenciarTransmissao` / `ouvirTransmissao` | `Silenciar transmissão` / `Voltar a ouvir a transmissão` |
| `somDaVoz(nome)` | `Som da voz de Ana` |
| `somDaVozSilenciado(nome)` | `Som da voz de Ana (silenciado)` |
| `volumeDaVoz(nome)` | `Volume da voz de Ana` |
| `silenciarVoz(nome)` / `ouvirVoz(nome)` | `Silenciar a voz de Ana` / `Voltar a ouvir a voz de Ana` |
| `porcentagem(n)` / `silenciado` | `30%` / `silenciado` |

`Ver a tela de <nome>` e ` · sem som` já existem. `Ativar som` continua só para o bloqueio do navegador; por isso
os rótulos novos não usam essa expressão.

## Ícones novos (`public/js/icones.js`, Lucide)

`som-desligado` ("volume-x") e `fechar` ("x"). `som` já existe.

## Transmissão no ar, nada em destaque

| Elemento | Comportamento |
|---|---|
| Aviso | `transmitindoAgora` |
| Um botão por transmissão | ícone `monitor` e texto visível `Ver a tela de Ana`, com ` · sem som` quando for o caso; estilo principal. Abre e leva o foco a "Fechar transmissão" |
| Região de status escondida | mesmo texto do aviso, só quando muda; vazia com algo em destaque ou nada no ar |
| Sala larga | câmeras e lista na largura toda, como quando ninguém transmite, com o aviso acima |

Com algo em destaque, as miniaturas continuam como na T09.

## Controles sobre a transmissão

Canto superior direito da imagem, nesta ordem. Só ícone, com dica abaixo, no estilo de "Tela cheia".

| Controle | Quando aparece | Comportamento |
|---|---|---|
| Silenciar | de outra pessoa, com som | ícone `som` ↔ `som-desligado`; o rótulo muda |
| Volume | idem, e o aparelho permite | 0 a 100, passo 5; `aria-valuetext` com `porcentagem` ou `silenciado` |
| Fechar transmissão | de outra pessoa, inclusive com falha de imagem | fecha, sai da tela cheia, leva o foco ao "Ver a tela de X" dela |
| Tela cheia | como hoje | como hoje |

Alvos de pelo menos 2,5 rem; 2,75 rem com ponteiro impreciso (toque). Cabe em 320 px de largura.

**Tela cheia**: escondidos e sem reagir; aparecem por 3 s ao mexer o mouse, tocar na imagem ou usar um controle, e
enquanto houver foco por teclado ou mouse em cima. Transição só de opacidade.

## Voz na lista de participantes

| Elemento | Comportamento |
|---|---|
| Botão de som, no fim da linha | em cada pessoa menos a própria; ícone `som` ↔ `som-desligado` (este em `--vermelho-claro`); rótulo `somDaVoz` ou `somDaVozSilenciado`; `aria-expanded` e `aria-controls` |
| Painel, segunda linha do item | recolhido no início; silenciar e volume, como acima; mais de um pode ficar aberto |

O microfone desligado da pessoa continua no começo da linha, com o ícone de microfone.

## Teclado

Tab percorre os controles na ordem da tela; Enter e Espaço acionam; setas mudam o volume. Sem atalhos novos. `/` e
Esc como na T08. Com o campo de recado aberto, arrastar o volume funciona e a próxima letra volta ao campo.
