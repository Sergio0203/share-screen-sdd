## Telão para Windows e Linux

O app abre o Telão numa janela própria e acrescenta o que o navegador não dá: escolher a tela ou a
janela com miniaturas, um atalho para ligar e desligar o microfone com o app em segundo plano
(`Ctrl+Shift+M`) e um ícone na bandeja do sistema. O app é opcional: o site continua funcionando
no navegador, sem instalar nada.

### Qual arquivo baixar

| Seu sistema                            | Arquivo                           |
| -------------------------------------- | --------------------------------- |
| Windows 10 ou 11 (64 bits)             | `Telao-…-Windows-instalador.exe`  |
| Ubuntu, Debian, Linux Mint e parecidos | `Telao-…-Linux-Debian-Ubuntu.deb` |
| Outros Linux (64 bits)                 | `Telao-…-Linux.AppImage`          |

### Windows

- Ao abrir o instalador, o Windows pode mostrar "O Windows protegeu o computador" e "Editor
  desconhecido". Isso é esperado: o app não tem um certificado pago. Clique em **Mais
  informações** e depois em **Executar assim mesmo**.
- O som do computador (jogo, vídeo) só vai junto com a tela onde o Windows permite tirar dele as
  vozes da sala. Onde não permite, vai só a imagem, e a janela de escolha avisa.

### Linux

- O som do computador não vai junto com a tela.
- Em sistemas com Wayland (ex.: Ubuntu e Fedora mais recentes), a escolha da tela é feita pela
  janela do próprio Linux, e o atalho `Ctrl+Shift+M` pode não funcionar com o Telão em segundo
  plano (o sistema pode pedir para você autorizar o atalho). O botão do microfone na sala sempre
  funciona.
- **`.deb`**: abra o arquivo pela central de programas ou use `sudo apt install ./<arquivo>.deb`.
  O Telão aparece no menu de aplicativos.
- **`.AppImage`**: antes de abrir, dê permissão de execução: botão direito no arquivo →
  Propriedades → "Permitir executar como programa" (ou `chmod +x <arquivo>.AppImage`).

### Bom saber

- O app e o navegador contam como duas pessoas diferentes na sala: use um ou outro.
- Quando o site é atualizado, o app mostra a versão nova sozinho ao abrir. Quando sai uma versão
  nova do próprio app, ele avisa e traz você de volta a esta página.
