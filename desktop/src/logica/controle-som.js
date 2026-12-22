// Captura do som do computador no Windows, sem o Electron (T15 research §2). Existe no máximo uma, e
// ela termina quando mandam parar, quando outra começa ou quando cai. Cada início tem a própria
// sessão: parar ou começar outra a invalida, mesmo que ela ainda esteja carregando.

// Depois de ligada, a captura cai sem lançar erro: só `lastError` conta (README do loopback-capture
// 5.0.0). De quanto em quanto tempo ele é lido.
const INTERVALO_DO_VIGIA_MS = 1000;

// criarCaptura() → Promise de um LoopbackCapture. `avisarQueda(erro)` é chamado no máximo uma vez por
// início, quando o som não ligou ou caiu; nunca por ter sido parado.
export function criarControleDoSom({
  criarCaptura,
  enviar,
  avisarQueda,
  agendar = setTimeout,
  cancelar = clearTimeout,
}) {
  // { captura, vigia } do início que vale agora, ou null.
  let atual = null;

  // `alvo`: { modo: "incluir" | "excluir", pid } (som-windows.js) ou null. true = o som vai chegar.
  async function iniciar(alvo) {
    parar();
    if (!alvo) return false;
    const sessao = { captura: null, vigia: null };
    atual = sessao;
    const enviarDaSessao = (pcm) => {
      if (atual === sessao) enviar(pcm);
    };
    try {
      const captura = await criarCaptura();
      if (atual !== sessao) return false;
      if (alvo.modo === "incluir") captura.start(alvo.pid, enviarDaSessao);
      else captura.startSystemAudio(enviarDaSessao, alvo.pid);
      sessao.captura = captura;
    } catch (erro) {
      if (atual !== sessao) return false;
      atual = null;
      avisarQueda(erro);
      return false;
    }
    vigiar(sessao);
    return true;
  }

  function vigiar(sessao) {
    sessao.vigia = agendar(() => {
      // Lido antes do stop(), que o apaga.
      const erro = sessao.captura.lastError;
      if (erro === null) {
        vigiar(sessao);
        return;
      }
      parar();
      avisarQueda(new Error(erro));
    }, INTERVALO_DO_VIGIA_MS);
  }

  // Devolve se havia som ligado ou começando.
  function parar() {
    if (atual === null) return false;
    const { captura, vigia } = atual;
    atual = null;
    if (vigia !== null) cancelar(vigia);
    try {
      captura?.stop();
    } catch (erro) {
      // Uma captura que caiu lança aqui o erro da queda, mas já está encerrada.
      console.error("Erro ao parar a captura do som:", erro);
    }
    return true;
  }

  return { iniciar, parar };
}
