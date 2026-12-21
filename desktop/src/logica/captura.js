// Regras do pedido de captura de tela (FR-007 a FR-009; research §4 e §5; data-model.md "Escolha
// no seletor").

// O som do computador só existe no Windows, e só onde o ajuste de config.js
// (SOM_DO_COMPUTADOR_WINDOWS, resultado do T012) diz que as vozes da sala ficam de fora.
export function podeCompartilharSom({ plataforma, versaoSistema, regra }) {
  if (plataforma !== "win32" || regra?.permitido !== true) return false;
  if (!regra.buildMinimo) return true;
  const build = Number(String(versaoSistema).split(".")[2]);
  return Number.isInteger(build) && build >= regra.buildMinimo;
}

// O que responder ao pedido de captura, a partir da escolha no seletor (null = cancelou).
export function respostaDaCaptura({ plataforma, somPermitido, escolha }) {
  if (!escolha) return { cancelar: true };
  return {
    id: escolha.id,
    comSom: plataforma === "win32" && somPermitido === true && escolha.comSom === true,
  };
}

// No Wayland um app não lista as janelas dos outros: a escolha é do seletor do sistema.
export function usarSeletorDoSistema({ plataforma, tipoSessao }) {
  return plataforma === "linux" && tipoSessao === "wayland";
}

// O que fazer com o que o seletor do sistema devolveu. Pelo portal (PipeWire) vem uma fonte só, a
// escolhida. Mais de uma quer dizer que o app roda no XWayland e recebeu as telas do X11 sem
// perguntar: aí quem escolhe é o seletor do Telão, nunca "a primeira".
export function respostaDoSeletorDoSistema(fontes) {
  if (fontes.length === 0) return { usar: "cancelar" };
  if (fontes.length === 1) return { usar: "fonte", fonte: fontes[0] };
  return { usar: "seletorDoTelao" };
}
