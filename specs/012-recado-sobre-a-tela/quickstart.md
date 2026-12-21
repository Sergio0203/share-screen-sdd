# Quickstart: T12 · Recado sobre a tela de quem transmite

## 1. Testes automáticos

```bash
npm test
```

Não precisa do Electron. Cobre validação, área, teste da janela, controle e limpeza (com janela falsa),
preferência, menus, filtro do site, ponte e renovação no servidor.

## 2. Rodar em desenvolvimento

Site local (ver README para o LiveKit) e, em outro terminal, o app:

```bash
cd desktop && npm install
```

```bash
cd desktop && TELAO_ENDERECO=http://localhost:3000 npm start
```

O recurso só age no Windows 10 2004 ou mais novo (tela inteira e janela) e no Linux com X11 (só tela inteira).
No macOS, só dá para conferir que nada mudou.

## 3. Cenário básico (US1 e US2)

1. No app, criar uma sala e compartilhar a tela inteira. No navegador de outro computador, entrar.
2. No app, abrir outro programa maximizado por cima do Telão.
3. No navegador, pôr o cursor sobre um detalhe, apertar `/`, escrever e mover o mouse.
   **Esperado**: em até 1 s o recado aparece sobre o mesmo detalhe na tela real e desliza junto. Cliques e
   teclas vão para o programa. No Windows, o navegador mostra um recado só.
4. Parar de escrever. **Esperado**: some após 8 s, com 1 s de fade.
5. Com um recado na tela, parar de compartilhar. **Esperado**: some em até 1 s.
6. Repetir desligando a internet. **Esperado**: some em até 3 s.

7. No Linux com X11, compartilhar uma janela. **Esperado**: recados só dentro do Telão; a opção continua no menu.

## 4. Roteiro completo

`roteiro-teste-manual.md`, criado nas tasks, cobre cada limite da spec em Windows 10, Windows 11, X11 e
Wayland.
