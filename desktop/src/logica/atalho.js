// Atalho global do microfone (FR-010, FR-011, FR-011a; research §7).
import { avisoPendente } from "./avisos.js";

export function acaoDoAtalho({ naSala }) {
  return naSala ? "alternar" : "nada";
}

// Avisos a mostrar ao abrir o app, na ordem: atalho indisponível (a cada abertura) e, no Wayland,
// o aviso de que o atalho pode não funcionar em segundo plano (uma vez só).
export function avisosDoAtalho({ registrado, wayland, preferencias }) {
  const avisos = [];
  if (!registrado) avisos.push("atalhoIndisponivel");
  if (wayland && avisoPendente(preferencias, "atalhoWayland")) avisos.push("atalhoWayland");
  return avisos;
}
