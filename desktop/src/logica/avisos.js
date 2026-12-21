// Avisos de "primeira vez" e a opção dos recados sobre a tela, guardados em preferencias.json
// (specs/011-app-desktop/data-model.md "Preferências"; T12). Funções puras: quem lê e grava o arquivo é desktop/src/preferencias.js.

const CAMPO_DO_AVISO = Object.freeze({
  bandeja: "avisoBandejaMostrado",
  wayland: "avisoWaylandMostrado",
  atalhoWayland: "avisoAtalhoWaylandMostrado",
});

// Arquivo ausente, JSON inválido ou campo de tipo errado: vale o padrão (aviso ainda não mostrado).
export function lerPreferencias(texto) {
  let dados = null;
  try {
    dados = JSON.parse(texto);
  } catch {
    dados = null;
  }
  const valido = dados !== null && typeof dados === "object" && !Array.isArray(dados);
  const preferencias = {};
  for (const campo of Object.values(CAMPO_DO_AVISO)) {
    preferencias[campo] = valido && dados[campo] === true;
  }
  // T12: ligado por padrão; só um false guardado desliga.
  preferencias.recadosSobreATela = !(valido && dados.recadosSobreATela === false);
  return preferencias;
}

export function avisoPendente(preferencias, qual) {
  return preferencias[CAMPO_DO_AVISO[qual]] !== true;
}

export function marcarAviso(preferencias, qual) {
  return { ...preferencias, [CAMPO_DO_AVISO[qual]]: true };
}

export function mudarRecados(preferencias, ligado) {
  return { ...preferencias, recadosSobreATela: ligado };
}
