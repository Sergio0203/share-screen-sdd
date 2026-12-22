// "Entrar numa sala…" no processo principal: código ou link (T11 FR-004, research §9; T14).
import { BrowserWindow, ipcMain } from "electron";
import { caminhoEmSrc } from "./caminhos.js";
import { ENDERECO_SITE } from "./config.js";
import { caminhoDaSala } from "./logica/link-sala.js";
import { TEXTOS } from "./textos.js";
import { manterTitulo } from "./titulo.js";

let janelaAberta = null;

export function abrirEntrarPeloLink(janelaPrincipal) {
  if (janelaAberta) {
    janelaAberta.focus();
    return;
  }
  janelaPrincipal.show();
  const textos = {
    coleOLink: TEXTOS.coleOLink,
    entrar: TEXTOS.entrar,
    cancelar: TEXTOS.cancelar,
    linkInvalido: TEXTOS.linkInvalido,
  };
  const janela = new BrowserWindow({
    parent: janelaPrincipal,
    modal: true,
    width: 520,
    height: 250,
    resizable: false,
    minimizable: false,
    maximizable: false,
    title: TEXTOS.tituloEntrarPeloLink,
    backgroundColor: "#0a0a0a",
    autoHideMenuBar: true,
    webPreferences: {
      preload: caminhoEmSrc("entrar-link", "preload-entrar-link.cjs"),
      additionalArguments: [`--telao-textos=${JSON.stringify(textos)}`],
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  janela.setMenu(null);
  manterTitulo(janela, TEXTOS.tituloEntrarPeloLink);
  janelaAberta = janela;
  janela.on("closed", () => {
    if (janelaAberta === janela) janelaAberta = null;
  });

  const entrar = (evento, texto) => {
    if (evento.sender !== janela.webContents) return false;
    const caminho = caminhoDaSala(texto, ENDERECO_SITE);
    if (!caminho) return false;
    janelaPrincipal.loadURL(ENDERECO_SITE + caminho);
    janelaPrincipal.show();
    janela.close();
    return true;
  };
  const cancelar = (evento) => {
    if (evento.sender === janela.webContents) janela.close();
  };
  ipcMain.handle("telao:entrar-link", entrar);
  ipcMain.on("telao:entrar-link-cancelar", cancelar);
  janela.on("closed", () => {
    ipcMain.removeHandler("telao:entrar-link");
    ipcMain.removeListener("telao:entrar-link-cancelar", cancelar);
  });

  janela.loadFile(caminhoEmSrc("entrar-link", "entrar-link.html"));
}
