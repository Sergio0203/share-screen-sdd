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
- O som vai junto com a imagem, como no Discord, a partir do Windows 10 versão 2004:
  - compartilhando uma **janela**, vai só o som daquele programa;
  - compartilhando a **tela inteira**, vai o som do computador, menos as vozes da sala.

  Ninguém ouve a própria voz de volta. Em Windows mais antigos vai só a imagem, e a janela de
  escolha avisa. Alguns programas tocam o som por outro processo (por exemplo, apps da Microsoft
  Store). Nesse caso, compartilhe a tela inteira para o som ir junto.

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
- Quando o site é atualizado, o app mostra a versão nova sozinho ao abrir.
- **O app se atualiza sozinho** (a partir da versão 1.1.0) no Windows e no `.AppImage`. Ele baixa
  a versão nova em segundo plano e pergunta se pode reiniciar. Se você estiver numa sala, ele
  espera você sair; se escolher "Depois", a versão nova é instalada quando você fechar o Telão.
- No **`.deb`**, o app avisa que há uma versão nova e traz você de volta a esta página para baixar.
- Quem tem a versão 1.0.0 recebe uma vez o aviso "Há uma versão nova do Telão." e instala a 1.1.0
  por cima. Daí em diante, as próximas chegam sozinhas.
- Se o Telão foi instalado "para todos os usuários" no Windows, a atualização pode pedir a
  permissão de administrador ao instalar.
