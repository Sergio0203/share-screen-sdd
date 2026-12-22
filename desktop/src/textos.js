// Todos os textos do app desktop, em pt-BR (specs/011-app-desktop/contracts/ui-desktop.md).
// O site tem os próprios textos em public/js/textos.js; aqui só o que o app acrescenta.

export const TEXTOS = Object.freeze({
  nomeApp: "Telão",

  // Janela principal e erro ao abrir o site (FR-005)
  erroAbrirSite: "Não foi possível abrir o Telão. Verifique sua internet e tente de novo.",
  tentarDeNovo: "Tentar de novo",
  recarregar: "Recarregar",
  sair: "Sair",

  // Entrar numa sala… (FR-004; T14: aceita também o código)
  entrarPeloLink: "Entrar numa sala…",
  tituloEntrarPeloLink: "Entrar numa sala…",
  coleOLink: "Código ou link da sala",
  entrar: "Entrar",
  cancelar: "Cancelar",
  linkInvalido: "Isso não é um código nem um link de sala do Telão. Confira e tente de novo.",

  // Seletor (FR-006 a FR-009)
  tituloSeletor: "Escolha o que compartilhar",
  grupoTelas: "Telas",
  grupoJanelas: "Janelas",
  telaInteira: "Tela inteira",
  telaNumero: (numero) => `Tela ${numero}`,
  compartilhar: "Compartilhar",
  compartilharSom: "Compartilhar o som do computador",
  avisoWindowsSemSom:
    "Neste computador, o som não pode ir junto com a tela sem repetir as vozes da sala. Só a imagem será compartilhada.",
  avisoLinuxSemSom: "No Linux, o som do computador não vai junto com a tela.",
  somNaoCaptado: "Não foi possível levar o som junto. Só a imagem está sendo compartilhada.",
  avisoWayland:
    "No seu sistema, a escolha da tela é feita pela janela do próprio Linux, e o som do computador não vai junto com a tela.",
  entendi: "Entendi",

  // Bandeja (FR-013, FR-014)
  abrirTelao: "Abrir o Telão",
  ligarMicrofone: "Ligar microfone",
  desligarMicrofone: "Desligar microfone",
  dicaBandejaFora: "Telão",
  dicaBandejaLigado: "Telão · microfone ligado",
  dicaBandejaDesligado: "Telão · microfone desligado",
  avisoBandeja: "O Telão continua aberto na bandeja. Para sair, use 'Sair' no ícone.",

  // Recados sobre a tela de quem transmite (T12): menu Telão e bandeja
  recadosSobreATela: "Mostrar recados sobre a minha tela",

  // Atalho (FR-010 a FR-012)
  microfoneLigado: "Microfone ligado",
  microfoneDesligado: "Microfone desligado",
  atalhoIndisponivel:
    "Não foi possível ativar o atalho Ctrl+Shift+M. Ele pode estar em uso por outro programa. O microfone continua funcionando pelo botão da sala.",
  avisoAtalhoWayland:
    "No seu sistema, o atalho Ctrl+Shift+M pode não funcionar com o Telão em segundo plano. O microfone continua funcionando pelo botão da sala.",
  ok: "OK",

  // Versão nova no .deb e em desenvolvimento (FR-020)
  versaoNova: "Há uma versão nova do Telão.",
  baixar: "Baixar",
  agoraNao: "Agora não",

  // Atualização baixada no Windows e no .AppImage (FR-020)
  atualizacaoPronta: "Há uma versão nova do Telão pronta para instalar.",
  atualizacaoDetalhe: "Ela será instalada quando você sair do Telão.",
  reiniciarAgora: "Reiniciar agora",
  depois: "Depois",
});
