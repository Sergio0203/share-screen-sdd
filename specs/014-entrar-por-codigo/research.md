# Research: T14 · Entrar por código

Conferido em 2026-12-21 no código, no Traefik v3.5.3 (fonte da versão em uso) e, só com leitura, na produção.

## 1. O código: 6 caracteres de 28

- **Decision**: alfabeto `BCDFGHJKMNPQRSTVWXYZ23456789` (20 letras e 8 números). Cada caractere vem de
  `crypto.randomInt(28)`. Sorteia de novo se o código for de sala viva ou contiver uma sigla de
  `/FDP|PQP|VSF|VTNC|KRL|CRL|PNC/`.
- **Rationale**: sem I, L, O, 0 e 1 não há confusão ao ler; sem vogais quase não se formam palavras, sem lista de
  palavrões. Sobram as siglas, uma linha de código (cerca de 0,1% dos sorteios). `randomInt` já é criptográfico e sem
  viés, ao contrário de `byte % 28`.
- **Letras não usadas digitadas**: avisar, e não trocar por palpite (`0` por `O`): nenhuma das duas existe no código.
- **Alternatives considered**: 31 caracteres, com A, E e U (888 milhões em vez de 482 milhões): 1,8 vez mais
  combinações, mas exigiria lista de palavrões. Só números: 1 milhão de combinações, pouco.

## 2. Seis caracteres bastam?

28⁶ = 481.890.304 códigos (28,8 bits; antes, 128). Limite do §3: 20 erros por 10 min = 2.880 por dia por endereço.

| Quem tenta | Salas abertas o dia todo | Chance de acertar alguma em um dia | Em média |
|---|---|---|---|
| **sem limite**, 1.000 por segundo | 10 | praticamente certa | 13 horas |
| 1 endereço, com limite | 2 | 0,001% | 229 anos |
| 1 endereço, com limite | 10 | 0,006% | 46 anos |
| 1.000 endereços, com limite | 2 | 1,2% | 84 dias |
| 1.000 endereços, com limite | 10 | 5,8% | 17 dias |

- **Conclusão**: bastam para este uso, **só com o limite**. Quem tem uma rede de milhares de computadores ainda acerta
  uma sala qualquer em semanas, sem escolher qual, e aparece na lista de quem está nela. As salas aqui são poucas e
  duram horas, então a chance real é bem menor que a da tabela.
- **Se um dia não bastar**: 7 caracteres multiplicam tudo por 28; é uma constante, mais o formato exibido.
- **Limite somando todos os endereços**: rejeitado. Um atacante fecharia a porta para todo mundo.

## 3. Limite de tentativas

- **Decision**: `src/limite-tentativas.js`, um `Map` endereço → quantidade de erros. O primeiro erro abre um prazo de 10
  min; no fim dele a entrada é apagada. Com 20 erros, `bloqueado(endereco)` é verdadeiro até lá. O mesmo objeto serve a
  `GET /api/salas/<código>` e ao `entrar` do WebSocket.
- **Ordem**: formato inválido → "não existe", sem contar (não pode acertar nada); bloqueado → recusa **antes** de olhar
  a sala; sala inexistente → conta 1. Conferir antes é o que impede descobrir uma sala depois do limite.
- **Por que 20**: seis amigos numa rede recarregando depois de um reinício gastam 6. Quem digita errado gasta 1 por
  vez, porque a tela inicial consulta por HTTP e só abre o WebSocket se a sala existe.
- **Prazo fixo, e não renovado a cada tentativa**: quem espera sabe que acaba; insistir não piora.
- **Custo aceito**: na mesma rede de quem esgotou o limite, os outros também esperam até 10 min para entrar ou
  recarregar. Isentar quem tem chave da sala não funcionaria: o servidor esquece a chave de quem sai.
- **Alternatives considered**: `express-rate-limit` e afins (dependência, e não cobre WebSocket); limite no Traefik
  (contaria também os acertos, e não distingue `entrar` das outras mensagens).

## 4. Endereço verdadeiro de quem tenta

- **Fatos na produção**: o Traefik publica a 443 em modo `host`, então vê o endereço real (nas últimas 3.000 linhas do
  registro dele, 2.832 eram de endereços públicos, contados sem ler nenhum). Não há `forwardedHeaders.trustedIPs` nem
  `insecure`; nesse caso ele **apaga** todo `X-Forwarded-*` recebido (`forwarded_header.go`, `ServeHTTP`) e o proxy
  acrescenta o endereço da conexão. O serviço do app não publica porta: só se chega a ele pelo Traefik.
- **Decision**: `src/endereco.js`, `enderecoDoCliente(requisicao)`:
  1. a conexão vem de endereço privado ou local (`net.BlockList`) e há `X-Forwarded-For` → o **último** item, se for um
     endereço válido;
  2. senão → o endereço da própria conexão.
- **Rationale**: o último item é o que o nosso proxy escreveu; os anteriores podem ser forjados. Exigir origem privada
  impede que alguém ligado direto ao app invente o cabeçalho. No WebSocket vale o cabeçalho do pedido de `upgrade`.
- **IPv6**: o site não tem endereço IPv6 publicado (sem registro AAAA). Se um dia tiver, agrupar por /64, porque cada
  casa recebe bilhões de endereços.
- **Outra implantação do repositório (`docker-compose.yml`, com Caddy)**: lá a camada 4 repassa a conexão ao próprio
  Caddy por `127.0.0.1`; pela configuração, todos chegam com esse endereço e **dividem o mesmo limite**. Continua
  seguro contra chute, mas um engraçadinho bloqueia a entrada de todos. Não é o que está no ar. Corrigir pede o
  protocolo PROXY no `Caddyfile`; fica anotado no README.
- **Privacidade**: o endereço só entra no `Map` quando há erro, some em até 10 min e nunca vai para o log do app. (O
  Traefik já registra acessos com endereço e caminho, e isso não muda.)

## 5. Um módulo para site e servidor

- **Decision**: `public/js/codigo-sala.js`, sem DOM, usado pelos dois, como `nome.js` já é: alfabeto, `codigoValido`,
  `lerCodigo`, `formatarCodigo`, `interpretarEntrada`. O sorteio fica em `src/ids.js`.
- `idValido` e `gerarSegredo` **não mudam** e continuam para chaves e ids públicos. Só três usos passam a tratar do
  código: `criar()` em `salas.js`, a consulta HTTP e o `entrar` em `servidor.js`.
- O servidor só aceita a forma exata (`K7M4PQ`); quem tolera variações é a página. Assim há uma só chave por sala no
  `Map`, no LiveKit e no `localStorage`.
- `/sala/k7m-4pq` na barra de endereço: a página lê com `lerCodigo` e troca o endereço pelo canônico com
  `history.replaceState`.

## 6. Entrar pela tela inicial

- **Decision**: conferir na página → `GET /api/salas/<código>` → `pushState` e `mostrarTelaSala`, como "Criar sala".
- **Rationale**: consultar antes mantém a pessoa na tela inicial, com os campos intactos, em todos os erros. Abrir o
  WebSocket direto trocaria a tela antes de saber se deu certo.
- Sala que enche ou acaba nesse meio-tempo cai nas telas de erro que já existem.
- **Mensagem junto do campo**: um `<p role="alert">` por campo, ligado por `aria-describedby`, com `aria-invalid` no
  campo. O nome passa a usar o mesmo recurso, na tela inicial e na de nome, em vez do aviso no topo. O aviso no topo
  continua para falha ao criar a sala e confirmações.
- **Sem formatar enquanto a pessoa digita**: pôr o traço sozinho move o cursor e atrapalha colar um link.

## 7. Código que volta a ser sorteado

- Com 10.000 salas criadas, a chance de algum código ter se repetido é de 10%. Precisa ser inofensivo.
- **Anfitrião**: já é. O papel compara a chave de 128 bits da sala nova, que a chave antiga não tem; quem chega com ela
  entra como participante comum. Um teste passa a garantir isso, com o sorteio injetado (`gerarCodigo`).
- **Confusão**: hoje uma chave velha em `sala:<id>` faz a página pular a tela de nome. **Decision**: apagar
  `sala:<id>` quando o servidor disser que a sala não existe. Resta quem nunca voltou à sala antiga: entra na nova com
  o nome lembrado, sem papel especial. Aceito.
- **Mídia**: o nome da sala no LiveKit também se repete, mas a permissão antiga vale 30 s e só para um id público que
  não está na sala nova; o aviso da T10 (`participant_joined`) tira o intruso.

## 8. Links antigos

- As salas ficam num `Map`, sem gravação: publicar esta versão reinicia o servidor e acaba com todas. **Não há o que
  manter compatível.** Um id de 22 caracteres falha em `codigoValido` e recebe "não existe", sem contar tentativa; a
  página mostra "Esta sala não existe ou já foi encerrada."

## 9. Copiar ao criar

- **Decision** (clarify): copiar `K7M-4PQ`. `copiarAoCriar` já recebe uma promessa de texto; passa a receber a do
  código. `copiarLink` vira `copiarTexto`, porque serve aos dois botões.
- **Consequência**: quem recebe só o código precisa saber o endereço do Telão. "Copiar link" cobre esse caso.

## 10. App desktop

- **Fato**: `CAMINHO_DE_SALA` em `desktop/src/logica/link-sala.js` exige `{22}`. O app 1.2.0 **recusa** todo link novo no
  menu, com "Esse link não é de uma sala do Telão.". O site não consegue corrigir: a conferência é do app.
- A tela inicial nova chega ao app 1.2.0 sozinha, porque a janela carrega o site.
- **Decision** (clarify): fase própria, versão 1.3.0. O menu vira "Entrar numa sala…" e aceita código ou link. O
  instalador só leva `desktop/`, então o app tem a própria cópia do formato, como hoje, e um teste compara as duas.
- **Ordem**: site antes da release. O app 1.3.0 só entende o formato novo.
