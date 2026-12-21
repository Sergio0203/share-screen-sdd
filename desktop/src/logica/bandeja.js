// Ícone, dica e menu da bandeja a partir do estado da sala (contracts/ui-desktop.md "Bandeja"), e
// se o sistema tem bandeja (research §6).
import { TEXTOS } from "../textos.js";

const SEPARADOR = Object.freeze({ separador: true });

export function estadoDaBandeja({ naSala, microfone }) {
  const menu = [
    { acao: "abrir", texto: TEXTOS.abrirTelao },
    { acao: "entrarPeloLink", texto: TEXTOS.entrarPeloLink },
  ];
  // O texto é o da ação, como no botão do site.
  if (naSala && microfone)
    menu.push({ acao: "desligarMicrofone", texto: TEXTOS.desligarMicrofone });
  if (naSala && !microfone) menu.push({ acao: "ligarMicrofone", texto: TEXTOS.ligarMicrofone });
  menu.push(SEPARADOR, { acao: "sair", texto: TEXTOS.sair });

  if (!naSala) return { icone: "bandeja-fora.png", dica: TEXTOS.dicaBandejaFora, menu };
  if (microfone) {
    return { icone: "bandeja-microfone-ligado.png", dica: TEXTOS.dicaBandejaLigado, menu };
  }
  return { icone: "bandeja-microfone-desligado.png", dica: TEXTOS.dicaBandejaDesligado, menu };
}

// O Electron não diz se a área de notificação existe. O GNOME puro (sem a extensão de
// AppIndicator, ex.: Fedora Workstation) não tem; o Ubuntu ("ubuntu:GNOME"), KDE, Cinnamon e XFCE
// têm. Ponto de ajuste se algum ambiente se comportar diferente (roteiro-teste-manual.md).
export function temBandeja({ plataforma, ambiente }) {
  if (plataforma !== "linux") return true;
  return (ambiente ?? "").trim().toUpperCase() !== "GNOME";
}
