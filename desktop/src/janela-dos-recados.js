// Cria a janela transparente que fica por cima da tela de quem transmite (T12; research §1): sem
// foco, sem cliques, fora da barra de tarefas e, no Windows, fora da captura.
import { BrowserWindow } from "electron";
import { caminhoEmSrc } from "./caminhos.js";
import { OPACIDADE_DOS_RECADOS } from "./config.js";
import { protegidaDaCaptura } from "./janelas-windows.js";
import { TEXTOS } from "./textos.js";

const NO_WINDOWS = process.platform === "win32";

// `desenho`: "" para os recados; "controle" ou "marca" para o teste da janela, que usa esta mesma
// função para conferir exatamente a janela que vai aparecer. `protegida: false` é só do controle.
export function criarJanelaDosRecados(area, { desenho = "", protegida = true } = {}) {
  const janela = new BrowserWindow({
    ...area,
    title: TEXTOS.nomeApp,
    show: false,
    transparent: true,
    backgroundColor: "#00000000",
    frame: false,
    // Sem foco; no Linux, também fora do gerenciador de janelas e por cima das outras.
    focusable: false,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    hasShadow: false,
    // Fora do Alt+Tab.
    ...(NO_WINDOWS && { type: "toolbar" }),
    ...(NO_WINDOWS && OPACIDADE_DOS_RECADOS !== null && { opacity: OPACIDADE_DOS_RECADOS }),
    webPreferences: {
      preload: caminhoEmSrc("recados", "preload-recados.cjs"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });
  janela.setIgnoreMouseEvents(true);
  janela.setAlwaysOnTop(true, "screen-saver");
  // Antes de aparecer: a primeira composição já sai protegida. Não existe no Linux.
  if (protegida && process.platform !== "linux") janela.setContentProtection(true);

  const desenhada = new Promise((resolver) => {
    janela.webContents.ipc.once("telao:recados-pronta", () => resolver(true));
    janela.webContents.once("render-process-gone", () => resolver(false));
    janela.once("closed", () => resolver(false));
  });
  // Verdadeira só com a página desenhada e, no Windows, com a proteção confirmada pelo sistema.
  const pronta = desenhada.then(
    (desenhou) => desenhou && (!NO_WINDOWS || !protegida || protegidaDaCaptura(janela)),
  );

  // Aparece vazia e só depois carrega, para a página avisar com a janela já na tela.
  janela.showInactive();
  moverJanela(janela, area);
  janela
    .loadFile(caminhoEmSrc("recados", "recados.html"), { hash: desenho })
    // Destruída no meio da abertura: esperado.
    .catch(() => {});
  return { janela, pronta };
}

export function moverJanela(janela, area) {
  // A segunda vez corrige o tamanho ao passar entre monitores com escalas diferentes (research §8).
  for (let vez = 0; vez < 2; vez++) {
    const atual = janela.getBounds();
    if (["x", "y", "width", "height"].every((campo) => atual[campo] === area[campo])) return;
    janela.setBounds(area);
  }
}
