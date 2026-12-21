# Quickstart: T11 · App desktop para Windows e Linux

Roteiro para validar a feature. A lógica pura tem testes automáticos; as partes nativas (seletor
real, som do computador, bandeja, atalho, notificações, instaladores) são conferidas à mão aqui.

## Pré-requisitos

- Node.js 22+.
- Para o roteiro manual: um Windows 10/11 64 bits e um Linux 64 bits (ideal: um Ubuntu com X11 e
  uma sessão Wayland, ex.: Ubuntu "Wayland" ou Fedora); um segundo computador com navegador para
  ser "o amigo".

## 1. Testes automáticos

```bash
npm test
```

Inclui `tests/unit/desktop/*.test.js` (lógica do app, research §10) e
`tests/unit/ponte-desktop.test.js`; não precisa instalar o Electron. Todos os testes da T01–T10
continuam passando (SC-008).

## 2. Rodar o app em desenvolvimento

```bash
cd desktop && npm install
```

```bash
npm start
```

Abre o site implantado. Para usar o servidor local (com `npm start` na raiz e o LiveKit de
desenvolvimento, ver README):

```bash
TELAO_ENDERECO=http://localhost:3000 npm start
```

## 3. Gerar os instaladores localmente (opcional)

```bash
cd desktop && npx electron-builder --publish never
```

No Windows sai o `.exe`; no Linux, o `.AppImage` e o `.deb`, em `desktop/dist/`.

## 4. Roteiro manual

Marque cada item em Windows (W), Linux X11 (X) e Linux Wayland (L).

### US1 · Instalar e usar (W, X)

1. Na página da release, ler as notas: dizem qual arquivo baixar e explicam o aviso de "editor
   desconhecido" (FR-019).
2. W: executar o `.exe`; aparece o aviso do SmartScreen; seguir as notas; o Telão aparece no menu
   Iniciar e na área de trabalho e abre na página inicial. X: instalar o `.deb` (aparece no menu)
   e rodar o `.AppImage`. Tempo total ≤ 3 min (SC-001).
3. Criar uma sala no app; o amigo entra pelo navegador; voz, câmera e recados funcionam nos dois
   sentidos, e o compartilhamento do amigo aparece no app com qualidade, destaque e tela cheia
   (SC-002; compartilhar pelo app é a US2).
4. Abrir a mesma sala no app e no navegador do mesmo computador → aparecem como duas pessoas.
5. Menu **Telão → Entrar pelo link…**: colar o link de outra sala → tela de nome dela; colar
   `https://exemplo.com` → mensagem de link inválido.
6. Desligar a internet e abrir o app → mensagem de erro com "Tentar de novo"; religar e clicar →
   o site abre.
7. Publicar uma mudança visível no site; reabrir o app → mudança aparece (SC-003).
8. Abrir o app de novo com ele aberto → só a janela existente vem para a frente.
9. Clicar num link externo do site → abre no navegador padrão.
10. Com uma release mais nova que a versão instalada: no `.deb` (e no 1.0.0), caixa "Há uma
   versão nova do Telão." e "Baixar" abre a página da release; no Windows e no `.AppImage`
   (1.1.0 em diante), a versão nova é baixada e o app pergunta "Reiniciar agora" ou "Depois", só
   fora de uma sala (roteiro manual, seção 6).

### US2 · Seletor e som (W, X, L)

1. W/X: "Compartilhar tela" → em até 2 s o seletor mostra "Telas" e "Janelas" com miniaturas e
   nomes, sem a janela do Telão (SC-004). Janela minimizada aparece com ícone.
2. Escolher uma janela → o amigo vê em até 5 s; fechar a janela compartilhada → o
   compartilhamento para.
3. Cancelar o seletor e fechá-lo no X → nada é compartilhado, sem mensagem.
4. **W, som** (Windows 10 2004+ e Windows 11, research §15): com um vídeo tocando, outro programa
   tocando música e o amigo falando, compartilhar a **janela** do vídeo com "Compartilhar o som do
   computador" marcado → o amigo ouve só o vídeo, sem a música e sem a própria voz; compartilhar a
   **tela inteira** → ouve o vídeo e a música, sem a própria voz (SC-005). Desmarcado → só imagem.
   Windows anterior (ou `TELAO_SOM_WINDOWS=nenhum`) → sem a caixa, com `avisoWindowsSemSom`.
   Detalhes em [roteiro-teste-manual.md](roteiro-teste-manual.md) §1.2.
5. X: o seletor mostra o aviso de que o som não vai junto; o amigo não recebe som da tela.
6. L: na primeira vez, o aviso único do Wayland (escolha da tela e som) → "Entendi" → seletor do
   próprio sistema; escolher → compartilha só a imagem; da segunda vez, sem aviso. Cancelar o
   seletor do sistema → nada, sem erro. Anotar se o seletor do sistema oferece janelas além de
   telas (o app pede só `screen`, research §5) e se abre uma vez só.

### US3 · Atalho (W, X, L)

1. Numa sala com microfone ligado, deixar outro programa em tela cheia (ex.: um jogo) e apertar
   `Ctrl+Shift+M` → em até 1 s o microfone desliga; notificação "Microfone desligado"; o amigo vê
   o estado em até 3 s (SC-006). Apertar de novo → liga.
2. Fora de sala → o atalho não faz nada.
3. Com outro programa registrando `Ctrl+Shift+M` como atalho global (ex.: Discord com atalho
   global configurado) aberto antes → ao abrir o Telão, aviso `atalhoIndisponivel` (uma vez a cada
   abertura); o botão do microfone continua funcionando.
4. L: na primeira abertura, aviso `avisoAtalhoWayland` (uma vez só, mesmo que o atalho funcione);
   conferir se o sistema pede para autorizar o atalho e se ele funciona com o Telão em segundo
   plano; anotar o resultado por ambiente (GNOME, KDE).

### US4 · Bandeja (W, X; L conforme o ambiente)

1. Ícone na bandeja muda entre fora de sala, microfone ligado e microfone desligado.
2. Menu: "Abrir o Telão", "Entrar pelo link…", "Ligar/Desligar microfone" (só numa sala), "Sair".
3. Numa sala, fechar a janela → app continua na bandeja, a voz continua, aviso na primeira vez.
   Fora de sala, fechar → app fecha.
4. "Sair" numa sala → o amigo vê a pessoa sair em até 3 s; o app fecha.
5. GNOME sem extensão de bandeja (ex.: Fedora): sem ícone; fechar a janela fecha o app.

### Navegador (SC-008)

1. Repetir US1 passo 3 só com navegadores: nada mudou, nenhum texto novo.

## 5. Release

1. Subir a versão em `desktop/package.json` e criar a tag `desktop-vX.Y.Z`.
2. O workflow "desktop" cria a release com os três arquivos e as notas em pt-BR (SC-007).
