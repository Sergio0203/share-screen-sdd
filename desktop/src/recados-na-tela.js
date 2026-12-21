// Recados dos outros por cima da tela real de quem transmite (T12;
// specs/012-recado-sobre-a-tela/plan.md): liga o controle (logica/controle-recados.js) ao Electron.
import { ipcMain, screen } from "electron";
import os from "node:os";
import { criarJanelaDosRecados, moverJanela } from "./janela-dos-recados.js";
import { carregarFuncoesDeJanela, estadoDaJanela } from "./janelas-windows.js";
import { areaDaJanela, monitorDaTela } from "./logica/area-recados.js";
import { criarControleDosRecados } from "./logica/controle-recados.js";
import { suportaRecadosNaTela } from "./logica/recados.js";
import { hwndDaFonte } from "./logica/som-windows.js";
import { precisaDeTeste } from "./logica/teste-da-janela.js";
import { testarJanela } from "./teste-da-janela.js";

// Windows antigo, Wayland e macOS: os recados continuam só dentro do Telão.
export const TEM_RECADOS_NA_TELA = suportaRecadosNaTela({
  plataforma: process.platform,
  versaoSistema: os.release(),
  ambiente: process.env,
});

const SEM_RECADOS = Object.freeze({ limpar() {}, revisar() {}, async prepararFonte() {} });

export function configurarRecadosNaTela(janelaPrincipal, { ligado }) {
  if (!TEM_RECADOS_NA_TELA) return SEM_RECADOS;

  const controle = criarControleDosRecados({ criarJanela: abrirJanela, areaAtual, ligado });

  function abrirJanela(area) {
    const { janela, pronta } = criarJanelaDosRecados(area);
    let destruida = false;
    // Caiu ou foi fechada por fora: sem recados sobre a tela até a próxima transmissão.
    const aoCair = () => {
      if (!destruida) controle.reprovar();
    };
    janela.webContents.on("render-process-gone", aoCair);
    janela.on("closed", aoCair);
    return {
      pronta,
      mostrar: (recados) => janela.webContents.send("telao:recados-mostrar", recados),
      mover: (nova) => moverJanela(janela, nova),
      destruir() {
        destruida = true;
        if (!janela.isDestroyed()) janela.destroy();
      },
    };
  }

  ligarFins(janelaPrincipal, controle);
  for (const evento of ["display-metrics-changed", "display-added", "display-removed"])
    screen.on(evento, () => controle.revisar());

  return {
    limpar: controle.limpar,
    revisar: controle.revisar,
    // Depois da escolha no seletor e antes de a transmissão começar: ninguém assiste ainda. Roda
    // mesmo com a opção desligada, para ela poder ser ligada no meio da transmissão.
    // Nunca lança: uma falha dos recados não pode impedir o compartilhamento.
    async prepararFonte(fonte) {
      try {
        await testarFonte({ id: fonte.id, displayId: fonte.display_id });
      } catch (erro) {
        console.error("Recados sobre a tela: não serão mostrados. Erro:", erro);
        controle.limpar();
      }
    },
  };

  async function testarFonte(fonte) {
    const testavel = precisaDeTeste({
      suporta: TEM_RECADOS_NA_TELA,
      plataforma: process.platform,
      fonteId: fonte.id,
    });
    if (!testavel) return;
    if (!ehTela(fonte)) await carregarFuncoesDeJanela().catch(() => {});
    const monitor = ehTela(fonte)
      ? monitorTransmitido(fonte)
      : monitorDaJanela(fonte, janelaPrincipal);
    if (monitor === null) return;
    const { passou, motivo } = await testarJanela(monitor);
    if (!passou) console.error("Recados sobre a tela: não serão mostrados. Motivo:", motivo);
    controle.definirFonte(fonte, passou);
  }
}

// Todos os fins do FR-009 (research §7). null, do site, só apaga; os outros esquecem a fonte.
function ligarFins(janelaPrincipal, controle) {
  const { webContents } = janelaPrincipal;
  const doSite = (evento) =>
    !janelaPrincipal.isDestroyed() && evento.senderFrame === webContents.mainFrame;
  ipcMain.on("telao:recados", (evento, recados) => {
    if (doSite(evento)) controle.receber(recados);
  });
  ipcMain.on("telao:sala", (evento, naSala) => {
    if (doSite(evento) && naSala !== true) controle.limpar();
  });
  webContents.on("did-navigate", () => controle.limpar());
  webContents.on("render-process-gone", () => controle.limpar());
  janelaPrincipal.on("closed", () => controle.limpar());
}

const ehTela = (fonte) => fonte.id.startsWith("screen:");

const monitorTransmitido = ({ displayId }) =>
  monitorDaTela({ displayId, monitores: screen.getAllDisplays() });

// Estado da janela transmitida, com os limites em DIP (só no Windows).
function lerJanela(fonte) {
  const estado = estadoDaJanela(hwndDaFonte(fonte.id));
  if (estado.limites === null) return estado;
  return { ...estado, limites: screen.screenToDipRect(null, estado.limites) };
}

// Onde testar com uma janela transmitida: no monitor dela ou, sem saber, no do Telão.
function monitorDaJanela(fonte, janelaPrincipal) {
  const { minimizada, limites } = lerJanela(fonte);
  const conhecida = limites !== null && !minimizada;
  return screen.getDisplayMatching(conhecida ? limites : janelaPrincipal.getBounds());
}

// Área em DIP, ou null quando não há onde mostrar.
function areaAtual(fonte) {
  return ehTela(fonte)
    ? (monitorTransmitido(fonte)?.bounds ?? null)
    : areaDaJanela(lerJanela(fonte));
}
