# Contrato de Interface (versão T14)

Altera [T01](../../001-criar-sala/contracts/ui.md), [T02](../../002-entrar-sala-link/contracts/ui.md),
[T09](../../009-melhorias-visuais/contracts/ui.md) e [T11](../../011-app-desktop/contracts/ui-desktop.md). O que não está
aqui continua igual.

## Textos (`public/js/textos.js`)

| Chave | Texto |
|---|---|
| `ouEntre` | `ou entre numa sala` |
| `codigoDaSala` | `Código da sala` |
| `exemploCodigo` | `Ex.: K7M-4PQ` |
| `entrar` / `entrando` | `Entrar` / `Entrando…` |
| `copiarCodigo` / `codigoCopiado` | `Copiar código` / `Código copiado!` |
| `erroCopiarCodigo` | `Não foi possível copiar o código. Selecione o código acima e copie manualmente.` |
| `codigoVazio` | `Digite o código da sala ou cole o link.` |
| `codigoTamanho` | `O código tem 6 letras e números, como K7M-4PQ. Confira o que você digitou.` |
| `codigoCaracteres` | `O código não usa A, E, I, O, U, L, 0 nem 1, e só tem letras e números. Confira e tente de novo.` |
| `linkDeOutroLugar` | `Esse link não é de uma sala do Telão. Confira o link ou digite o código.` |
| `codigoInexistente` | `Não encontramos essa sala. Confira o código ou peça um novo: a sala acaba depois que todos saem.` |
| `erroEntrar` | `Não foi possível entrar na sala. Verifique sua conexão e tente de novo.` |
| `muitasTentativas` | `Muitas tentativas erradas. Espere alguns minutos e tente de novo.` |

Sala cheia na tela inicial usa `salaCheiaTexto`, que já existe.

## Tela inicial

| Ordem | Elemento | Comportamento |
|---|---|---|
| 1 | `Seu nome` | como hoje. Enter: código vazio → "Criar sala"; preenchido → "Entrar" |
| 2 | `Criar sala` | como hoje, principal |
| 3 | `ou entre numa sala` | divisória com o texto no meio de uma linha |
| 4 | `Código da sala` | rótulo visível; exemplo como `placeholder`. Enter → "Entrar" |
| 5 | `Entrar` | secundário; ao acionar, ícone girando e `Entrando…`, com os dois botões desabilitados |
| 6 | `Baixar o app` | como hoje |

Campo de código: `type="text"`, `autocapitalize="characters"`, `autocomplete="off"`, `autocorrect="off"`,
`spellcheck="false"`, `enterkeyhint="go"`, letra de pelo menos 16 px (menor, o iPhone aumenta a página). Sem limite de
caracteres, porque aceita link, e sem mudar o texto enquanto a pessoa digita.

### Mensagens junto do campo

Um `<p role="alert">` logo abaixo de cada campo, sempre na página e vazio, ligado por `aria-describedby`. Com erro: texto,
borda vermelha e `aria-invalid="true"` no campo, e foco nele. Some quando o texto do campo muda.

| Origem | Texto | Campo |
|---|---|---|
| nome vazio ou longo | `nomeVazio`, `nomeLongo` | nome |
| `vazio`, `tamanho`, `caracteres`, `link` (`interpretarEntrada`) | `codigoVazio`, `codigoTamanho`, `codigoCaracteres`, `linkDeOutroLugar` | código |
| `inexistente` ou 404 | `codigoInexistente` | código |
| 200 com `cheia: true` | `salaCheiaTexto` | código |
| 429 | `muitasTentativas` | código |
| sem resposta ou outro status | `erroEntrar` | código |

O nome é conferido antes do código. A tela de nome do link usa o mesmo aviso junto do campo.

## Sala: topo

| Elemento | Comportamento |
|---|---|
| Código | `K7M-4PQ` grande, letras de largura fixa, um clique seleciona tudo; leitor de tela ouve `Código da sala: K 7 M 4 P Q` |
| `Copiar código` | ao lado; copia `K7M-4PQ`; ganha `destaque` se a cópia ao criar for bloqueada |
| Link e `Copiar link` | abaixo, menores; copia `<site>/sala/K7M4PQ` |

Ao criar: `K7M-4PQ` copiado e "Código copiado!".

## Páginas de `/sala/<código>`

- Endereço com minúsculas ou traço é trocado pelo canônico.
- 429 ou `muitas-tentativas`: `muitasTentativas` e "Tentar de novo".
- Código ou link antigo sem sala: `salaInexistente` e "Criar nova sala", como hoje.

## App desktop 1.3.0 (`desktop/src/textos.js`)

Valem no menu Telão, na bandeja e na janela. Os nomes das chaves não mudam.

| Chave | Antes | Agora |
|---|---|---|
| `entrarPeloLink`, `tituloEntrarPeloLink` | `Entrar pelo link…` | `Entrar numa sala…` |
| `coleOLink` | `Cole o link da sala` | `Código ou link da sala` |
| `linkInvalido` | `Esse link não é de uma sala do Telão. Confira o link e tente de novo.` | `Isso não é um código nem um link de sala do Telão. Confira e tente de novo.` |

Sala que não existe: quem avisa é o site, na janela principal.
