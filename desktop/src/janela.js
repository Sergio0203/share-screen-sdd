// Janela principal: abre o site implantado (specs/011-app-desktop/research.md §3).
import { BrowserWindow } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ENDERECO_SITE } from "./config.js";
import { TEXTOS } from "./textos.js";

export const PASTA_SRC = path.dirname(fileURLToPath(import.meta.url));
export const CAMINHO_ICONE = path.join(PASTA_SRC, "..", "recursos", "icone.png");

export function criarJanelaPrincipal() {
  const janela = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: TEXTOS.nomeApp,
    icon: CAMINHO_ICONE,
    backgroundColor: "#0a0a0a",
    autoHideMenuBar: false,
    webPreferences: {
      // Único preload da janela: a ponte com o site (contracts/ponte-desktop.md). Ele só age nas
      // páginas do site, cuja origem recebe por argumento.
      preload: path.join(PASTA_SRC, "preload.cjs"),
      additionalArguments: [`--telao-site=${ENDERECO_SITE}`],
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  janela.loadURL(ENDERECO_SITE);
  return janela;
}
