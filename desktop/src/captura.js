// Pedido de captura de tela do site (getDisplayMedia) atendido pelo app: seletor do Telão, som do
// computador no Windows onde permitido e seletor do sistema no Wayland (research §4, §5).
// Sem este tratador o Electron recusaria todo compartilhamento.
import { BrowserWindow, desktopCapturer, dialog, ipcMain, session } from "electron";
import os from "node:os";
import { caminhoEmSrc } from "./caminhos.js";
import { ENDERECO_SITE, SOM_DO_COMPUTADOR_WINDOWS } from "./config.js";
import {
  podeCompartilharSom,
  respostaDaCaptura,
  respostaDoSeletorDoSistema,
  usarSeletorDoSistema,
} from "./logica/captura.js";
import { agruparFontes } from "./logica/fontes.js";
import { ehDoSite } from "./logica/link-sala.js";
import { TEXTOS } from "./textos.js";
import { manterTitulo } from "./titulo.js";

const TAMANHO_MINIATURA = { width: 320, height: 180 };

// somWindows: o som por processo (som-windows.js), só no Windows; null nos demais. recados: os
// recados sobre a tela real (recados-na-tela.js, T12).
export function configurarCaptura(janelaPrincipal, preferencias, { somWindows, recados }) {
  let seletorAberto = false;

  session.defaultSession.setDisplayMediaRequestHandler(async (pedido, callback) => {
    // O som que um pedido anterior deixou pendente não vale para este (escolha nova no seletor).
    somWindows?.descartarPendente();
    // Só o site pede captura; um segundo pedido com o seletor aberto é recusado.
    if (!ehDoSite(pedido.securityOrigin, ENDERECO_SITE) || seletorAberto) {
      callback(null);
      return;
    }
    seletorAberto = true;
    // Escolha nova: os recados da transmissão anterior saem da tela e não aparecem no seletor.
    recados.limpar();
    try {
      const sistema = usarSeletorDoSistema({
        plataforma: process.platform,
        ambiente: process.env,
      });
      callback(
        sistema
          ? await capturarPeloSeletorDoSistema(janelaPrincipal, pedido, preferencias, recados)
          : await capturarPeloSeletorDoTelao(janelaPrincipal, pedido, { somWindows, recados }),
      );
    } catch {
      // Cancelado no seletor do sistema ou falha ao listar as fontes: o site recebe AbortError e
      // trata como cancelamento (T05), sem mensagem.
      callback(null);
    } finally {
      seletorAberto = false;
    }
  });
}

// Wayland (FR-009): aviso único na primeira vez e o seletor do próprio sistema, só com a imagem.
async function capturarPeloSeletorDoSistema(janelaPrincipal, pedido, preferencias, recados) {
  if (preferencias.avisoPendente("wayland")) {
    await dialog.showMessageBox(janelaPrincipal, {
      type: "info",
      title: TEXTOS.nomeApp,
      message: TEXTOS.avisoWayland,
      buttons: [TEXTOS.entendi],
      noLink: true,
    });
    preferencias.marcarAviso("wayland");
  }
  // Os dois tipos juntos: só assim o seletor do sistema oferece telas e janelas. Ele abre uma vez e
  // devolve uma fonte só, sempre com id de janela, mesmo que seja uma tela (T15 research §3).
  const resposta = respostaDoSeletorDoSistema(
    await desktopCapturer.getSources({ types: ["screen", "window"] }),
  );
  if (resposta.usar === "fonte") return { video: resposta.fonte };
  // Fontes que não vieram do portal: ninguém escolheu ainda.
  if (resposta.usar === "seletorDoTelao")
    return capturarPeloSeletorDoTelao(janelaPrincipal, pedido, { somWindows: null, recados });
  return null;
}

async function capturarPeloSeletorDoTelao(janelaPrincipal, pedido, { somWindows, recados }) {
  const fontes = await desktopCapturer.getSources({
    types: ["screen", "window"],
    thumbnailSize: TAMANHO_MINIATURA,
    fetchWindowIcons: true,
  });
  const convertidas = fontes.map((fonte) => ({
    id: fonte.id,
    name: fonte.name,
    thumbnailVazia: fonte.thumbnail.isEmpty(),
    miniatura: fonte.thumbnail.isEmpty() ? null : fonte.thumbnail.toDataURL(),
    icone: fonte.appIcon && !fonte.appIcon.isEmpty() ? fonte.appIcon.toDataURL() : null,
  }));
  const grupos = agruparFontes(convertidas, janelaPrincipal.getMediaSourceId());
  const somPermitido = podeCompartilharSom({
    plataforma: process.platform,
    versaoSistema: os.release(),
    regra: SOM_DO_COMPUTADOR_WINDOWS,
  });

  const escolha = await abrirSeletor(janelaPrincipal, {
    textos: TEXTOS_DO_SELETOR,
    plataforma: process.platform,
    somPermitido,
    ...grupos,
  });
  const resposta = respostaDaCaptura({ plataforma: process.platform, somPermitido, escolha });
  if (resposta.cancelar) return null;

  const fonte = fontes.find((item) => item.id === resposta.id);
  if (!fonte) return null;
  // Antes de responder: o teste da janela dos recados roda enquanto ninguém assiste (T12). Se ele
  // falhar, a transmissão segue, só sem recados sobre a tela.
  await recados.prepararFonte(fonte);
  // O som vai só se o site pediu som (ele pede: T05) e a pessoa deixou marcado.
  if (!resposta.comSom || !pedido.audioRequested) return { video: fonte };
  // Plano B (research §15): o loopback do Electron; com o restrictOwnAudio do site, ele deixa o
  // Telão de fora onde o Chromium suporta.
  if (SOM_DO_COMPUTADOR_WINDOWS.modo === "loopback") return { video: fonte, audio: "loopback" };
  // Padrão: só a imagem aqui; o som por processo fica pendente e a página o pede pela ponte.
  await somWindows?.prepararSom(fonte.id);
  return { video: fonte };
}

const TEXTOS_DO_SELETOR = Object.freeze({
  tituloSeletor: TEXTOS.tituloSeletor,
  grupoTelas: TEXTOS.grupoTelas,
  grupoJanelas: TEXTOS.grupoJanelas,
  compartilharSom: TEXTOS.compartilharSom,
  avisoWindowsSemSom: TEXTOS.avisoWindowsSemSom,
  avisoLinuxSemSom: TEXTOS.avisoLinuxSemSom,
  compartilhar: TEXTOS.compartilhar,
  cancelar: TEXTOS.cancelar,
});

// Abre o seletor como janela modal e espera a escolha ({ id, comSom }) ou o cancelamento (null).
function abrirSeletor(janelaPrincipal, dados) {
  return new Promise((resolver) => {
    const janela = new BrowserWindow({
      parent: janelaPrincipal,
      modal: true,
      width: 860,
      height: 620,
      minWidth: 560,
      minHeight: 420,
      minimizable: false,
      title: TEXTOS.tituloSeletor,
      backgroundColor: "#0a0a0a",
      autoHideMenuBar: true,
      show: false,
      webPreferences: {
        preload: caminhoEmSrc("seletor", "preload-seletor.cjs"),
        contextIsolation: true,
        sandbox: true,
        nodeIntegration: false,
      },
    });
    janela.setMenu(null);
    manterTitulo(janela, TEXTOS.tituloSeletor);

    let respondido = false;
    const responder = (escolha) => {
      if (respondido) return;
      respondido = true;
      ipcMain.removeListener("telao:seletor-escolha", aoEscolher);
      resolver(escolha);
      if (!janela.isDestroyed()) janela.close();
    };
    const aoEscolher = (evento, escolha) => {
      if (evento.sender === janela.webContents) responder(escolha);
    };
    ipcMain.on("telao:seletor-escolha", aoEscolher);
    // Fechar a janela do seletor é o mesmo que cancelar.
    janela.on("closed", () => responder(null));

    janela.webContents.once("did-finish-load", () => {
      janela.webContents.send("telao:seletor-fontes", dados);
      janela.show();
    });
    janela.loadFile(caminhoEmSrc("seletor", "seletor.html"));
  });
}
