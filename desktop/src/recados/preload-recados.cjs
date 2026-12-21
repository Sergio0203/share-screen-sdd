// Preload da janela dos recados: recebe a lista já validada e avisa quando a página está desenhada.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld(
  "telaoRecados",
  Object.freeze({
    pronta: () => ipcRenderer.send("telao:recados-pronta"),
    aoMostrar(funcao) {
      ipcRenderer.on("telao:recados-mostrar", (_evento, recados) => funcao(recados));
    },
  }),
);
