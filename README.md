# Compartilhar tela

App web para compartilhar a tela entre amigos. Informe seu nome, crie uma sala sem cadastro e passe
o código dela (como `K7M-4PQ`, já copiado): na tela inicial, o amigo digita o nome e o código e entra.
Quem preferir manda o link, que também pode ser colado no campo do código. Todos veem quem está na
sala (até 6 pessoas).
O código tem 6 letras e números, sem vogais nem L, 0 e 1. Para ninguém entrar chutando, o servidor
para de responder por alguns minutos a quem procura 20 salas inexistentes em 10 minutos.
Na sala, cada pessoa liga e desliga o próprio microfone e a própria câmera: todos ouvem quem está
com o microfone ligado, veem o vídeo de quem está com a câmera ligada e veem na lista o estado de
cada um.

Qualquer pessoa pode compartilhar a tela inteira ou a janela de um app (com o som, quando o
navegador permitir). Ninguém é obrigado a assistir: os outros recebem um aviso e a transmissão só abre
para quem clica em "Ver a tela de Ana". Quem assiste pode pôr em tela cheia, trocar para a de outra
pessoa e fechar quando quiser; fechada, ela deixa de ser baixada.
O som também é de cada um: quem ouve ajusta ou silencia a transmissão (nos controles sobre a imagem) e a
voz de cada pessoa (na lista de participantes), sem mudar nada para os outros. Os volumes ficam
lembrados no navegador pelo nome da pessoa; os silêncios, não. No iPhone e no iPad só dá para
silenciar: o volume é o dos botões do aparelho.
Antes ou durante o compartilhamento, dá para escolher a qualidade: 720p · 30 fps, 1080p · 30 fps
ou 1080p · 60 fps (a escolha fica lembrada no navegador).
Para apontar algo na tela compartilhada, aperte `/` com o mouse sobre a imagem e escreva um recado
de até 100 caracteres: ele aparece ao vivo para todos, com o seu nome, e acompanha o seu cursor
enquanto estiver na tela. 8 s depois que você para de digitar, ele some aos poucos (voltar a digitar
antes disso o mantém; Esc apaga na hora). Cada pessoa tem um recado por vez. Quem compartilha também vê a própria
tela na sala e pode escrever sobre ela.
Compartilhar exige Chrome, Edge ou Firefox de computador; pelo celular, dá para assistir.

Voz, câmera e tela passam por um servidor de mídia ([LiveKit](https://livekit.io), código aberto),
que repassa para os outros: cada pessoa envia uma cópia só de cada coisa, por maior que seja a sala.
Se o servidor de mídia cair, a sala continua (lista e recados) e a mídia volta sozinha quando ele
voltar.

Microfone, câmera e compartilhamento só funcionam quando o app é aberto por `https://` ou em
`http://localhost`.

## Pré-requisitos

- Node.js 22 ou mais recente
- Docker (para o servidor de mídia)

## Como rodar

```bash
npm install

# Terminal 1: servidor de mídia de desenvolvimento (chave "devkey", segredo "secret")
docker run --rm -p 7880:7880 -p 7881:7881 -p 7882:7882/udp \
  livekit/livekit-server:v1.13.11 --dev --bind 0.0.0.0 --node-ip 127.0.0.1

# Terminal 2: o app
npm start          # http://localhost:3000 (mude a porta com PORT=4000 npm start)
```

Sem as variáveis `LIVEKIT_URL`, `LIVEKIT_API_URL`, `LIVEKIT_API_KEY` e `LIVEKIT_API_SECRET`, o app
usa esse servidor de desenvolvimento.

## Implantação

Num servidor Linux com Docker e um domínio próprio:

1. DNS: o domínio (ex.: `telao.exemplo.com`) e `turn.` + domínio (ex.: `turn.telao.exemplo.com`)
   apontando para o servidor.
2. Portas liberadas: 80/tcp e 443/tcp (site e certificado), 7881/tcp e 7882/udp (mídia).
3. Copie `.env.exemplo` para `.env` e preencha `DOMINIO`, `LIVEKIT_API_KEY` e `LIVEKIT_API_SECRET`
   (gere o segredo com `openssl rand -base64 32`). O `.env` não vai para o repositório.
4. `docker compose up -d`.

O Caddy obtém o certificado HTTPS sozinho e divide a porta 443 entre o site e o servidor de mídia,
para a voz e o vídeo funcionarem também em redes que só liberam navegação (empresa, faculdade). Cada
sala cheia (6 pessoas, tela em 1080p e 6 câmeras) usa cerca de 60 Mbit/s de saída no servidor.

O limite de tentativas de código é por endereço de internet, lido do último item de
`X-Forwarded-For`, e só quando quem se liga ao app está numa rede privada (o proxy). Atrás de outro
proxy, confira que ele escreve ali o endereço de quem acessa. Com o `docker-compose.yml` daqui, o
Caddy recebe tudo por `127.0.0.1`, então todos dividem o mesmo limite: se alguém o esgota, ninguém
entra em salas por até 10 minutos (quem já está numa sala continua).

## App desktop (Windows e Linux)

Opcional: quem usa o navegador não perde nada. O app abre o site já implantado (e por isso se
atualiza junto com ele) e acrescenta o que o navegador não dá:

- seletor próprio de tela ou janela, com miniaturas, e o som no Windows como no Discord: da
  janela, só o som daquele programa; da tela inteira, o som do computador sem as vozes da sala;
- ícone na bandeja do sistema, com o estado do microfone; fechar a janela numa sala mantém você
  na sala;
- atalho `Ctrl+Shift+M` para ligar e desligar o microfone com o app em segundo plano;
- os recados (tecla `/`) que os outros escrevem sobre a sua transmissão aparecem também por cima da
  sua tela de verdade, no lugar apontado, sem tomar cliques nem teclas. Para desligar, desmarque
  "Mostrar recados sobre a minha tela" no menu Telão ou no ícone da bandeja.

Para baixar, use a página de
[versões do GitHub](https://github.com/Sergio0203/share-screen-sdd/releases): instalador `.exe`
no Windows, `.AppImage` ou `.deb` no Linux. No site, a tela inicial mostra "Baixar o app" a quem
está num computador com Windows ou Linux.

A partir da versão 1.1.0, o app se atualiza sozinho no Windows e no `.AppImage`
(`electron-updater`): procura ao abrir e a cada 4 horas, baixa em segundo plano e instala ao sair,
sem nunca interromper quem está numa sala. No `.deb`, que pediria a senha do sistema, ele só avisa
e leva à página de downloads.

Limitações:

- Windows: sem certificado de assinatura, o instalador mostra o aviso de editor desconhecido
  ("Mais informações" → "Executar assim mesmo"). O som vai junto a partir do Windows 10
  versão 2004; antes dele, só a imagem.
- Linux: não há som do computador.
- Linux com Wayland: a escolha da tela passa pelo seletor do próprio sistema, e o atalho pode não
  funcionar com o app em segundo plano.
- Recados sobre a tela: a partir do Windows 10 versão 2004 e no Linux com X11; não no Wayland.
  - No Windows, antes de cada transmissão o app confere se o recado fica fora da imagem; se não
    tiver certeza, os recados continuam só dentro do Telão.
  - No Linux com X11, só ao compartilhar a tela inteira (com uma janela, ficam só dentro do Telão), e
    quem assiste pode ver cada recado em dobro.
  - Em jogos em tela cheia exclusiva, o recado pode não aparecer; "janela sem bordas" pode ajudar.
- O app e o navegador, abertos na mesma sala, contam como duas pessoas.

Para rodar em desenvolvimento (o site precisa estar no ar no endereço escolhido):

```bash
cd desktop && npm install && npm start
TELAO_ENDERECO=http://localhost:3000 npm start   # usa o site local
```

Para publicar uma versão, suba `version` em `desktop/package.json`, faça o commit e crie a tag
`desktop-vX.Y.Z` com o mesmo número: o workflow `.github/workflows/desktop.yml` gera os
instaladores e os metadados da atualização (`latest.yml`, `latest-linux.yml`, `.blockmap`) e
publica a versão no GitHub (rascunho primeiro, "latest" só com todos os arquivos).

O que publicar primeiro depende de quem precisa de quem:

- **a release antes do site**, quando o site oferece algo que só existe nela (como na 1.1.0: o botão
  "Baixar o app" leva a `releases/latest`);
- **o site e o servidor antes da release**, quando o app novo depende deles. É o caso da **1.2.0**: os
  recados sobre a tela vêm do site, e o servidor os renova a cada segundo. O app 1.1.0 ignora a
  novidade, então o site pode ir ao ar antes sem problema. É também o caso da **1.3.0**: "Entrar
  numa sala…" (menu e bandeja) aceita o código e o link curto. Com o site novo no ar, o app 1.2.0
  recusa os links em "Entrar pelo link…", mas entra normalmente pela tela inicial.

## Desenvolvimento

```bash
npm test             # testes unitários e de integração
npm run format       # formata o código com Prettier
npm run format:check # verifica a formatação
```

As especificações de cada funcionalidade ficam em `specs/`, e os princípios do projeto em
`.specify/memory/constitution.md`.
