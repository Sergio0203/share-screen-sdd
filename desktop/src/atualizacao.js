// Atualização automática do app no Windows e no .AppImage (FR-020; research §16). Procura ao abrir
// e a cada 4 horas, baixa em segundo plano e instala ao sair. Com o download pronto, pergunta
// "Reiniciar agora" / "Depois", mas nunca com a pessoa numa sala: aí espera ela sair.
import { app, dialog } from "electron";
import electronUpdater from "electron-updater";
import { deveAvisarAtualizacao } from "./logica/atualizacao.js";
import { TEXTOS } from "./textos.js";

const INTERVALO = 4 * 60 * 60 * 1000;

export function configurarAtualizacao(janela, estadoSala) {
  const { autoUpdater } = electronUpdater;
  // Os padrões, explícitos: baixa sozinho, instala ao sair, nunca volta para uma versão mais antiga.
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowDowngrade = false;
  autoUpdater.allowPrerelease = false;

  let versaoPronta = null;
  let versaoPerguntada = null;
  let perguntando = false;

  async function talvezPerguntar() {
    if (perguntando || janela.isDestroyed()) return;
    const { naSala } = estadoSala.atual();
    if (!deveAvisarAtualizacao({ versaoPronta, versaoPerguntada, naSala })) return;
    versaoPerguntada = versaoPronta;
    perguntando = true;
    try {
      const { response } = await dialog.showMessageBox(janela, {
        type: "info",
        title: TEXTOS.nomeApp,
        message: TEXTOS.atualizacaoPronta,
        detail: TEXTOS.atualizacaoDetalhe,
        buttons: [TEXTOS.reiniciarAgora, TEXTOS.depois],
        defaultId: 0,
        cancelId: 1,
        noLink: true,
      });
      // Se a pessoa entrou numa sala com a pergunta aberta, não interrompe: instala ao sair.
      if (response === 0 && !estadoSala.atual().naSala) autoUpdater.quitAndInstall(true, true);
    } finally {
      perguntando = false;
    }
  }

  autoUpdater.on("update-downloaded", (info) => {
    versaoPronta = typeof info?.version === "string" ? info.version : null;
    talvezPerguntar();
  });
  // Sem internet, release incompleta ou falha no download: só no log, nunca para a pessoa.
  autoUpdater.on("error", (erro) => console.warn("Atualização:", erro?.message ?? erro));
  estadoSala.aoMudar(() => talvezPerguntar());

  const procurar = () => autoUpdater.checkForUpdates().catch(() => {});
  procurar();
  const intervalo = setInterval(procurar, INTERVALO);
  app.on("will-quit", () => clearInterval(intervalo));
}
