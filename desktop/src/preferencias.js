// Lê e grava <pasta de dados do app>/preferencias.json (data-model.md "Preferências").
import { app } from "electron";
import { readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { avisoPendente, lerPreferencias, marcarAviso, mudarRecados } from "./logica/avisos.js";

export function carregarPreferencias() {
  const caminho = path.join(app.getPath("userData"), "preferencias.json");
  let preferencias = lerPreferencias(lerTexto(caminho));
  const ouvintesDosRecados = [];

  // Falha ao gravar não atrapalha ninguém: no pior caso o aviso aparece de novo, ou a opção dos
  // recados volta ao que era na próxima abertura.
  function mudar(novas) {
    preferencias = novas;
    writeFile(caminho, JSON.stringify(preferencias, null, 2)).catch(() => {});
  }

  return {
    atual: () => preferencias,
    avisoPendente: (qual) => avisoPendente(preferencias, qual),
    marcarAviso: (qual) => mudar(marcarAviso(preferencias, qual)),
    // "Mostrar recados sobre a minha tela" (T12): a mesma opção no menu da janela e na bandeja.
    recadosLigados: () => preferencias.recadosSobreATela,
    alternarRecados() {
      mudar(mudarRecados(preferencias, !preferencias.recadosSobreATela));
      for (const ouvinte of ouvintesDosRecados) ouvinte();
    },
    aoMudarRecados: (ouvinte) => ouvintesDosRecados.push(ouvinte),
  };
}

function lerTexto(caminho) {
  try {
    return readFileSync(caminho, "utf8");
  } catch {
    return null;
  }
}
