// Antes de cada transmissão, confere de verdade se a janela dos recados fica fora da captura (no
// Windows) e se não tapa a tela (no X11 sem compositor). Regras em logica/teste-da-janela.js
// (T12; research §2).
import { app, desktopCapturer, screen } from "electron";
import { writeFileSync } from "node:fs";
import os from "node:os";
import { setTimeout as esperar } from "node:timers/promises";
import { OPACIDADE_DOS_RECADOS } from "./config.js";
import { criarJanelaDosRecados } from "./janela-dos-recados.js";
import { avaliarTeste, corMedia, regiaoNaCaptura } from "./logica/teste-da-janela.js";

const PRAZO_MS = 1500;
// Folga para o sistema compor as duas janelas depois de desenhadas.
const COMPOSICAO_MS = 100;

// Posições a partir do canto do controle, em DIP. As regiões lidas ficam longe das bordas.
const CONTROLE = { x: 0, y: 0, width: 96, height: 48 };
const PROTEGIDA = { x: 16, y: 8, width: 64, height: 32 };
const REGIOES = {
  controle: { x: 4, y: 14, width: 8, height: 20 },
  marca: { x: 22, y: 14, width: 20, height: 20 },
  vazio: { x: 54, y: 14, width: 20, height: 20 },
};

// monitor: Display do Electron. Devolve { passou, motivo }; nunca lança.
export async function testarJanela(monitor) {
  const canto = monitor.workArea;
  const abertas = [];
  const abrir = (area, opcoes) => {
    const nova = criarJanelaDosRecados(deslocar(area, canto), opcoes);
    abertas.push(nova.janela);
    return nova.pronta;
  };
  const prazo = new AbortController();
  try {
    return await Promise.race([
      conferir(monitor, canto, abrir),
      esperar(PRAZO_MS, { passou: false, motivo: "prazo" }, { signal: prazo.signal }),
    ]);
  } catch (erro) {
    console.error("Recados sobre a tela: o teste da janela falhou:", erro);
    return { passou: false, motivo: "erro" };
  } finally {
    prazo.abort();
    for (const janela of abertas) if (!janela.isDestroyed()) janela.destroy();
  }
}

async function conferir(monitor, canto, abrir) {
  const prontas = await Promise.all([
    abrir(CONTROLE, { desenho: "controle", protegida: false }),
    abrir(PROTEGIDA, { desenho: "marca" }),
  ]);
  if (!prontas.every(Boolean)) return { passou: false, motivo: "janela" };
  await esperar(COMPOSICAO_MS);
  const cores = await lerCores(monitor, canto);
  return avaliarTeste({ ...cores, exigeExclusao: process.platform !== "linux" });
}

// A captura traz TODOS os monitores: fica só na memória deste processo, nunca em arquivo, log ou IPC.
// Só as três regiões são lidas, e nada além das cores médias sai daqui.
async function lerCores(monitor, canto) {
  let fontes = null;
  try {
    fontes = await desktopCapturer.getSources({
      types: ["screen"],
      thumbnailSize: {
        width: Math.round(monitor.size.width * monitor.scaleFactor),
        height: Math.round(monitor.size.height * monitor.scaleFactor),
      },
    });
    const fonte =
      fontes.find(({ display_id }) => display_id === String(monitor.id)) ??
      (fontes.length === 1 ? fontes[0] : null);
    const lerCor = (regiao) => {
      if (fonte === null || fonte.thumbnail.isEmpty()) return null;
      const recorte = fonte.thumbnail.crop(
        regiaoNaCaptura({
          regiao: deslocar(regiao, canto),
          monitor: monitor.bounds,
          larguraDaCaptura: fonte.thumbnail.getSize().width,
        }),
      );
      return corMedia(recorte.toBitmap());
    };
    return {
      controle: lerCor(REGIOES.controle),
      marca: lerCor(REGIOES.marca),
      vazio: lerCor(REGIOES.vazio),
    };
  } finally {
    fontes = null;
  }
}

const deslocar = (area, canto) => ({ ...area, x: area.x + canto.x, y: area.y + canto.y });

// Diagnóstico: com TELAO_TESTE_DA_JANELA=<arquivo>, o app só roda o teste no monitor principal, grava
// o resultado (nunca a imagem) e sai. Usado pelo .github/workflows/desktop.yml e pelo roteiro manual.
export async function relatarTeste(arquivo) {
  await app.whenReady();
  // Sem isto, o app sairia ao fechar as janelas do teste, antes de gravar.
  app.on("window-all-closed", () => {});
  const inicio = Date.now();
  const resultado = await testarJanela(screen.getPrimaryDisplay());
  const relato = {
    sistema: `${process.platform} ${os.release()}`,
    opacidade: OPACIDADE_DOS_RECADOS,
    ...resultado,
    ms: Date.now() - inicio,
  };
  writeFileSync(arquivo, JSON.stringify(relato));
  app.exit(0);
}
