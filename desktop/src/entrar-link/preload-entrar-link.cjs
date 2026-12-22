// Preload da janela "Entrar numa sala…": textos (por argumento) e duas ações para o processo
// principal.
const { contextBridge, ipcRenderer } = require("electron");

const PREFIXO_TEXTOS = "--telao-textos=";
const argumento = process.argv.find((item) => item.startsWith(PREFIXO_TEXTOS));
const textos = JSON.parse(argumento ? argumento.slice(PREFIXO_TEXTOS.length) : "{}");

contextBridge.exposeInMainWorld(
  "telaoLink",
  Object.freeze({
    textos: Object.freeze(textos),
    entrar: (texto) => ipcRenderer.invoke("telao:entrar-link", String(texto)),
    cancelar: () => ipcRenderer.send("telao:entrar-link-cancelar"),
  }),
);
