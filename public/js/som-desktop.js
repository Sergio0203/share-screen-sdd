// Som da tela vindo do app desktop no Windows (specs/011-app-desktop/research.md §15). O app capta
// o som por processo e manda PCM pela ponte; aqui ele vira uma faixa de áudio comum, publicada como
// o som da tela. No navegador a ponte responde que não há som e nada é criado.

const TAXA = 48000;
const ESCALA = 32768;
export const ENDERECO_DO_PROCESSADOR = "/js/som-desktop-processador.js";

// PCM de 16 bits, estéreo, intercalado (esquerdo, direito, …) → dois canais de -1 a 1.
export function pcm16ParaCanais(pcm) {
  const bytes = ArrayBuffer.isView(pcm)
    ? new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength)
    : new DataView(pcm);
  const quadros = Math.floor(bytes.byteLength / 4);
  const esquerdo = new Float32Array(quadros);
  const direito = new Float32Array(quadros);
  for (let i = 0; i < quadros; i++) {
    esquerdo[i] = bytes.getInt16(i * 4, true) / ESCALA;
    direito[i] = bytes.getInt16(i * 4 + 2, true) / ESCALA;
  }
  return { esquerdo, direito };
}

function criarContextoReal() {
  const contexto = new AudioContext({ sampleRate: TAXA });
  return {
    audioWorklet: contexto.audioWorklet,
    resume: () => contexto.resume(),
    close: () => contexto.close(),
    criarProcessador: () =>
      new AudioWorkletNode(contexto, "telao-som", {
        numberOfInputs: 0,
        outputChannelCount: [2],
      }),
    criarDestino: () => contexto.createMediaStreamDestination(),
  };
}

export function criarSomDoDesktop(ponte, { criarContexto = criarContextoReal } = {}) {
  // { contexto, processador } do início que vale agora, ou null. Parar ou começar de novo troca a
  // sessão: um início antigo que ainda está esperando só mexe na dele (T15 research §2).
  let atual = null;

  function receber(sessao, pcm) {
    if (atual !== sessao || !sessao.processador) return;
    const { esquerdo, direito } = pcm16ParaCanais(pcm);
    sessao.processador.port.postMessage({ esquerdo, direito }, [esquerdo.buffer, direito.buffer]);
  }

  function encerrarSessao() {
    atual?.processador?.disconnect();
    atual?.contexto?.close().catch(() => {});
    atual = null;
  }

  // Depois do getDisplayMedia sem som: devolve a faixa de som do app, ou null.
  async function iniciar() {
    encerrarSessao();
    const sessao = { contexto: null, processador: null };
    atual = sessao;
    const temSom = await ponte.somDaTela((pcm) => receber(sessao, pcm)).catch(() => false);
    if (atual !== sessao) {
      // A captura ligou depois de a pessoa parar. Com outro início em andamento, parar agora
      // desligaria o som dele.
      if (temSom && atual === null) ponte.pararSomDaTela();
      return null;
    }
    if (!temSom) return null;
    try {
      const contexto = criarContexto();
      sessao.contexto = contexto;
      await contexto.audioWorklet.addModule(ENDERECO_DO_PROCESSADOR);
      if (atual !== sessao) return null;
      await contexto.resume();
      if (atual !== sessao) return null;
      sessao.processador = contexto.criarProcessador();
      // Só para a faixa: nada toca no computador de quem compartilha.
      const destino = contexto.criarDestino();
      sessao.processador.connect(destino);
      return destino.stream.getAudioTracks()[0] ?? null;
    } catch {
      // Fechar o áudio no meio também pode dar erro aqui; aí não é falha, foi a pessoa que parou.
      if (atual !== sessao) return null;
      // A captura já começou no app: sem a faixa, o compartilhamento ficaria mudo sem aviso.
      encerrarSessao();
      ponte.somFalhou?.();
      return null;
    }
  }

  function parar() {
    encerrarSessao();
    ponte.pararSomDaTela();
  }

  return { iniciar, parar };
}
