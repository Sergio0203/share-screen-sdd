// Regras do som do computador no Windows "como o Discord" (FR-007; research §15).

// Windows 10 versão 2004: a partir dele o sistema capta o som por processo.
const BUILD_DO_SOM_POR_PROCESSO = 19041;

// PONTO ÚNICO DE AJUSTE, lido de TELAO_SOM_WINDOWS (config.js):
// - ausente ou "processo": som por processo (janela = só o programa; tela = tudo menos o Telão);
// - "loopback": plano B, o loopback do Electron (que, com o restrictOwnAudio do site, deixa o
//   Telão de fora onde o Chromium suporta; na janela vai o computador todo);
// - "nenhum": sem som, com o aviso de antes.
export function regraDoSomWindows(variavel) {
  if (variavel === "nenhum") return { permitido: false, modo: "nenhum", buildMinimo: 0 };
  const modo = variavel === "loopback" ? "loopback" : "processo";
  return { permitido: true, modo, buildMinimo: BUILD_DO_SOM_POR_PROCESSO };
}

// O desktopCapturer identifica janelas como "window:<HWND>:<n>".
export function hwndDaFonte(idFonte) {
  const achado = /^window:(\d+):/.exec(idFonte ?? "");
  const hwnd = achado ? Number(achado[1]) : 0;
  return Number.isSafeInteger(hwnd) && hwnd > 0 ? hwnd : null;
}

const pidValido = (pid) => Number.isSafeInteger(pid) && pid > 0;

// De quem é o som: da tela, tudo menos a árvore de processos do Telão (as vozes da sala tocam
// num processo filho dele); da janela, só a árvore do programa dono dela.
export function alvoDoSom({ idFonte, pidDoApp, pidDaJanela }) {
  if (String(idFonte).startsWith("screen:")) return { modo: "excluir", pid: pidDoApp };
  if (!String(idFonte).startsWith("window:")) return null;
  if (!pidValido(pidDaJanela) || pidDaJanela === pidDoApp) return null;
  return { modo: "incluir", pid: pidDaJanela };
}

// Alvo do som escolhido no seletor, à espera de a página pedir o som. Cada pedido de captura
// começa descartando o anterior: se o compartilhamento anterior falhou depois do seletor e a
// página nunca pediu o som, ele não pode valer para o próximo (em que a pessoa pode ter
// desmarcado "Compartilhar o som do computador").
export function criarSomPendente() {
  let alvo = null;
  return {
    guardar(novo) {
      alvo = novo;
    },
    descartar() {
      alvo = null;
    },
    // Entrega o alvo uma vez só.
    retirar() {
      const entregue = alvo;
      alvo = null;
      return entregue;
    },
  };
}
