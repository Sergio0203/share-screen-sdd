// Ponto de entrada do app desktop (specs/011-app-desktop/plan.md).
import { app } from "electron";
import { configurarAtalho } from "./atalho.js";
import { configurarAtualizacao } from "./atualizacao.js";
import { configurarBandeja, mostrarJanela } from "./bandeja.js";
import { configurarCaptura } from "./captura.js";
import { acompanharSala, controlarFechamento, criarJanelaPrincipal } from "./janela.js";
import { modoDeAtualizacao } from "./logica/atualizacao.js";
import { criarEstadoSala } from "./logica/estado-sala.js";
import { carregarPreferencias } from "./preferencias.js";
import { configurarRecadosNaTela } from "./recados-na-tela.js";
import { configurarSomWindows } from "./som-windows.js";
import { relatarTeste } from "./teste-da-janela.js";
import { verificarVersaoNova } from "./versao.js";

// Textos internos do Chromium em pt-BR e Wayland nativo quando houver (research §5, §13). O portal
// de atalhos globais do Wayland (GlobalShortcutsPortal) já vem ligado no Electron 45: nada a
// ligar aqui (research §7).
app.commandLine.appendSwitch("lang", "pt-BR");
app.commandLine.appendSwitch("ozone-platform-hint", "auto");

if (process.platform === "win32") app.setAppUserModelId("br.com.sergiocesarjr.telao");

if (process.env.TELAO_TESTE_DA_JANELA) {
  // Só o diagnóstico dos recados sobre a tela (T12), sem abrir o Telão.
  relatarTeste(process.env.TELAO_TESTE_DA_JANELA);
} else if (!app.requestSingleInstanceLock()) {
  // Uma instância só (FR-016): a segunda sai e a primeira vem para a frente.
  app.quit();
} else {
  let janelaPrincipal = null;

  app.on("second-instance", () => {
    if (janelaPrincipal) mostrarJanela(janelaPrincipal);
  });

  app.whenReady().then(() => {
    const preferencias = carregarPreferencias();
    janelaPrincipal = criarJanelaPrincipal(preferencias);
    const somWindows = process.platform === "win32" ? configurarSomWindows(janelaPrincipal) : null;
    const recados = configurarRecadosNaTela(janelaPrincipal, {
      ligado: preferencias.recadosLigados,
    });
    preferencias.aoMudarRecados(() => recados.revisar());
    configurarCaptura(janelaPrincipal, preferencias, { somWindows, recados });
    const estadoSala = criarEstadoSala();
    acompanharSala(janelaPrincipal, estadoSala);
    configurarAtalho(janelaPrincipal, estadoSala, preferencias);
    const { temBandeja } = configurarBandeja(janelaPrincipal, estadoSala, preferencias);
    controlarFechamento(janelaPrincipal, { estadoSala, temBandeja, preferencias });
    // Um aviso só por formato (FR-020): atualização automática no Windows e no .AppImage, aviso
    // com "Baixar" no .deb e em desenvolvimento (research §16).
    const modo = modoDeAtualizacao({
      plataforma: process.platform,
      empacotado: app.isPackaged,
      appImage: process.env.APPIMAGE,
    });
    if (modo === "automatica") configurarAtualizacao(janelaPrincipal, estadoSala);
    else verificarVersaoNova(janelaPrincipal);
  });

  // Escondida na bandeja a janela não está fechada, então isto só acontece ao fechar de verdade.
  app.on("window-all-closed", () => app.quit());
}
