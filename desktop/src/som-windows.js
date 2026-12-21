// Som do computador no Windows "como o Discord" (FR-007, FR-007a; research §15): captura de som
// por processo do WASAPI pelo módulo loopback-capture, com o PID dono da janela vindo de
// GetWindowThreadProcessId (koffi). O PCM vai para a página, que o publica como o som da tela
// (public/js/som-desktop.js). Só é carregado no Windows.
import { app, ipcMain, Notification } from "electron";
import { alvoDoSom, criarSomPendente, hwndDaFonte } from "./logica/som-windows.js";
import { TEXTOS } from "./textos.js";

let nativos = null;

// Os módulos nativos são opcionais (optionalDependencies) e só existem no pacote do Windows.
function carregarNativos() {
  nativos ??= Promise.all([import("loopback-capture"), import("koffi")]).then(
    ([moduloCaptura, moduloFfi]) => {
      const koffi = moduloFfi.default ?? moduloFfi;
      const user32 = koffi.load("user32.dll");
      // HWND como inteiro do tamanho de um ponteiro: o id do desktopCapturer já traz o número.
      const GetWindowThreadProcessId = user32.func(
        "uint32_t __stdcall GetWindowThreadProcessId(uintptr_t hWnd, _Out_ uint32_t *lpdwProcessId)",
      );
      return {
        LoopbackCapture: (moduloCaptura.default ?? moduloCaptura).LoopbackCapture,
        pidDaJanela(hwnd) {
          const saida = [0];
          return GetWindowThreadProcessId(hwnd, saida) ? saida[0] : null;
        },
      };
    },
  );
  return nativos;
}

// FR-007a: a imagem segue; a pessoa fica sabendo que o som não foi.
function avisarSemSom(erro) {
  console.error("Som do compartilhamento indisponível:", erro);
  if (!Notification.isSupported()) return;
  new Notification({ title: TEXTOS.nomeApp, body: TEXTOS.somNaoCaptado }).show();
}

export function configurarSomWindows(janelaPrincipal) {
  // Alvo escolhido no seletor, à espera de a página pedir o som (telao:som-iniciar).
  const pendente = criarSomPendente();
  let captura = null;

  function parar() {
    pendente.descartar();
    if (!captura) return;
    try {
      captura.stop();
    } catch (erro) {
      console.error("Erro ao parar a captura do som:", erro);
    }
    captura = null;
  }

  const daJanela = (evento) => evento.senderFrame === janelaPrincipal.webContents.mainFrame;

  function enviar(pcm) {
    if (!janelaPrincipal.isDestroyed()) janelaPrincipal.webContents.send("telao:som-pcm", pcm);
  }

  ipcMain.handle("telao:som-iniciar", async (evento) => {
    if (!daJanela(evento)) return false;
    const alvo = pendente.retirar();
    if (!alvo) return false;
    try {
      const { LoopbackCapture } = await carregarNativos();
      captura = new LoopbackCapture();
      if (alvo.modo === "incluir") captura.start(alvo.pid, enviar);
      else captura.startSystemAudio(enviar, alvo.pid);
      return true;
    } catch (erro) {
      captura = null;
      avisarSemSom(erro);
      return false;
    }
  });
  ipcMain.on("telao:som-parar", (evento) => {
    if (daJanela(evento)) parar();
  });
  // A página não conseguiu montar a faixa de som: para a captura e avisa (FR-007a).
  ipcMain.on("telao:som-falhou", (evento) => {
    if (!daJanela(evento)) return;
    parar();
    avisarSemSom(new Error("A página não montou a faixa de som"));
  });

  // Outra página, janela fechada ou app saindo: nada de captura sobrando.
  janelaPrincipal.webContents.on("did-navigate", parar);
  janelaPrincipal.on("closed", parar);
  app.on("will-quit", parar);

  // Chamado pelo tratador da captura com a fonte escolhida e "Compartilhar o som" marcado.
  async function prepararSom(idFonte) {
    parar();
    try {
      const { pidDaJanela } = await carregarNativos();
      const hwnd = hwndDaFonte(idFonte);
      const alvo = alvoDoSom({
        idFonte,
        pidDoApp: process.pid,
        pidDaJanela: hwnd ? pidDaJanela(hwnd) : null,
      });
      if (!alvo) throw new Error(`Sem processo para o som de ${idFonte}`);
      pendente.guardar(alvo);
    } catch (erro) {
      avisarSemSom(erro);
    }
  }

  return { prepararSom, descartarPendente: () => pendente.descartar() };
}
