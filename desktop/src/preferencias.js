// Lê e grava <pasta de dados do app>/preferencias.json (data-model.md "Preferências").
import { app } from "electron";
import { readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { avisoPendente, lerPreferencias, marcarAviso } from "./logica/avisos.js";

export function carregarPreferencias() {
  const caminho = path.join(app.getPath("userData"), "preferencias.json");
  let preferencias = lerPreferencias(lerTexto(caminho));

  return {
    atual: () => preferencias,
    avisoPendente: (qual) => avisoPendente(preferencias, qual),
    marcarAviso(qual) {
      preferencias = marcarAviso(preferencias, qual);
      // Falha ao gravar não atrapalha ninguém: no pior caso o aviso aparece de novo.
      writeFile(caminho, JSON.stringify(preferencias, null, 2)).catch(() => {});
    },
  };
}

function lerTexto(caminho) {
  try {
    return readFileSync(caminho, "utf8");
  } catch {
    return null;
  }
}
