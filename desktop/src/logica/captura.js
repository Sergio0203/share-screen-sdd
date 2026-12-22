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

// No Wayland um app não lista as janelas dos outros: a escolha é do seletor do sistema (portal). As
// duas variáveis são as que o Chromium confere para usar o portal; sem uma delas, ele captura pelo
// X11 e não pergunta nada à pessoa (T15 research §3).
export function usarSeletorDoSistema({ plataforma, ambiente }) {
  return (
    plataforma === "linux" &&
    String(ambiente.XDG_SESSION_TYPE).startsWith("wayland") &&
    ambiente.WAYLAND_DISPLAY !== undefined
  );
}

// O Chromium termina em ":s" o id de uma fonte escolhida no portal (T15 research §3).
const escolhidaNoPortal = ({ id }) => id.endsWith(":s");

// O que fazer com o que o seletor do sistema devolveu: só vale a fonte que a pessoa escolheu nele.
// Qualquer outra lista veio sem perguntar, mesmo com uma tela só, e aí quem escolhe é o seletor do
// Telão.
export function respostaDoSeletorDoSistema(fontes) {
  if (fontes.length === 0) return { usar: "cancelar" };
  if (fontes.length === 1 && escolhidaNoPortal(fontes[0])) {
    return { usar: "fonte", fonte: fontes[0] };
  }
  return { usar: "seletorDoTelao" };
}
