// Preload do seletor: recebe as fontes do processo principal e devolve a escolha.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld(
  "telaoSeletor",
  Object.freeze({
    aoReceberFontes(funcao) {
      ipcRenderer.on("telao:seletor-fontes", (_evento, dados) => funcao(dados));
    },
    escolher: ({ id, comSom }) =>
      ipcRenderer.send("telao:seletor-escolha", { id: String(id), comSom: comSom === true }),
    cancelar: () => ipcRenderer.send("telao:seletor-escolha", null),
  }),
);
