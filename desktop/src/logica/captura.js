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
