// Ponto de entrada do app desktop (specs/011-app-desktop/plan.md).
import { app } from "electron";
import { configurarAtalho } from "./atalho.js";
import { configurarCaptura } from "./captura.js";
import { acompanharSala, criarJanelaPrincipal } from "./janela.js";
import { criarEstadoSala } from "./logica/estado-sala.js";
import { carregarPreferencias } from "./preferencias.js";
import { verificarVersaoNova } from "./versao.js";

// Textos internos do Chromium em pt-BR e Wayland nativo quando houver (research §5, §13). O portal
// de atalhos globais do Wayland (GlobalShortcutsPortal) já vem ligado no Electron 45: nada a
// ligar aqui (research §7).
app.commandLine.appendSwitch("lang", "pt-BR");
app.commandLine.appendSwitch("ozone-platform-hint", "auto");

if (process.platform === "win32") app.setAppUserModelId("br.com.sergiocesarjr.telao");

// Uma instância só (FR-016): a segunda sai e a primeira vem para a frente.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let janelaPrincipal = null;

  app.on("second-instance", () => {
    if (!janelaPrincipal) return;
    if (janelaPrincipal.isMinimized()) janelaPrincipal.restore();
    janelaPrincipal.show();
    janelaPrincipal.focus();
  });

  app.whenReady().then(() => {
    const preferencias = carregarPreferencias();
    janelaPrincipal = criarJanelaPrincipal();
    configurarCaptura(janelaPrincipal, preferencias);
    const estadoSala = criarEstadoSala();
    acompanharSala(janelaPrincipal, estadoSala);
    configurarAtalho(janelaPrincipal, estadoSala, preferencias);
    verificarVersaoNova(janelaPrincipal);
  });

  app.on("window-all-closed", () => app.quit());
}
