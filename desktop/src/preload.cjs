// Ponte entre o site e o app (specs/011-app-desktop/contracts/ponte-desktop.md).
// CommonJS porque o preload roda isolado (sandbox). Só expõe a ponte nas páginas do site, cuja
// origem chega por argumento (janela.js); na página local de erro não expõe nada.
const { contextBridge, ipcRenderer } = require("electron");

const PREFIXO_SITE = "--telao-site=";
const argumento = process.argv.find((item) => item.startsWith(PREFIXO_SITE));

function origemDoSite() {
  try {
    return new URL(argumento.slice(PREFIXO_SITE.length)).origin;
  } catch {
    return null;
  }
}

if (argumento && location.origin === origemDoSite()) {
  // Só a última função registrada é chamada: o site registra uma por sala.
  let alternarMicrofone = null;
  ipcRenderer.on("telao:alternar-microfone", () => alternarMicrofone?.());
  // Som da tela captado no Windows (research §15): PCM do processo principal para o site.
  let receberSom = null;
  ipcRenderer.on("telao:som-pcm", (_evento, pcm) => receberSom?.(pcm));

  contextBridge.exposeInMainWorld(
    "telaoDesktop",
    Object.freeze({
      informarSala: (naSala) => ipcRenderer.send("telao:sala", naSala === true),
      informarMicrofone: (ligado) => ipcRenderer.send("telao:microfone", ligado === true),
      aoPedirAlternarMicrofone: (funcao) => {
        alternarMicrofone = typeof funcao === "function" ? funcao : null;
      },
      somDaTela: (aoReceber) => {
        receberSom = typeof aoReceber === "function" ? aoReceber : null;
        return ipcRenderer.invoke("telao:som-iniciar");
      },
      pararSomDaTela: () => {
        receberSom = null;
        ipcRenderer.send("telao:som-parar");
      },
    }),
  );
}
