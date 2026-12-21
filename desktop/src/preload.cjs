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
  const ponte = {
    informarSala: (naSala) => ipcRenderer.send("telao:sala", naSala === true),
    informarMicrofone: (ligado) => ipcRenderer.send("telao:microfone", ligado === true),
    aoPedirAlternarMicrofone: (funcao) => {
      alternarMicrofone = typeof funcao === "function" ? funcao : null;
    },
    // Recados sobre a tela real (T12): o processo principal valida e, sem suporte, ignora.
    informarRecados: (recados) => ipcRenderer.send("telao:recados", recados),
  };

  // Som da tela captado no Windows (research §15): PCM do processo principal para o site. Só
  // existe no Windows; nos demais o site recebe "sem som" (ponte-desktop.js).
  if (process.platform === "win32") {
    let receberSom = null;
    ipcRenderer.on("telao:som-pcm", (_evento, pcm) => receberSom?.(pcm));
    Object.assign(ponte, {
      somDaTela: (aoReceber) => {
        receberSom = typeof aoReceber === "function" ? aoReceber : null;
        return ipcRenderer.invoke("telao:som-iniciar");
      },
      pararSomDaTela: () => {
        receberSom = null;
        ipcRenderer.send("telao:som-parar");
      },
      // A captura começou, mas o site não conseguiu montar a faixa (FR-007a).
      somFalhou: () => {
        receberSom = null;
        ipcRenderer.send("telao:som-falhou");
      },
    });
  }

  contextBridge.exposeInMainWorld("telaoDesktop", Object.freeze(ponte));
}
