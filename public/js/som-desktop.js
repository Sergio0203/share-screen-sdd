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
  let contexto = null;
  let processador = null;
  let ativo = false;

  function receber(pcm) {
    if (!ativo || !processador) return;
    const { esquerdo, direito } = pcm16ParaCanais(pcm);
    processador.port.postMessage({ esquerdo, direito }, [esquerdo.buffer, direito.buffer]);
  }

  function desmontar() {
    processador?.disconnect();
    contexto?.close().catch(() => {});
    processador = null;
    contexto = null;
  }

  // Depois do getDisplayMedia sem som: devolve a faixa de som do app, ou null.
  async function iniciar() {
    ativo = true;
    const temSom = await ponte.somDaTela(receber).catch(() => false);
    if (!temSom || !ativo) return null;
    try {
      contexto = criarContexto();
      await contexto.audioWorklet.addModule(ENDERECO_DO_PROCESSADOR);
      await contexto.resume();
      if (!ativo) return null;
      processador = contexto.criarProcessador();
      // Só para a faixa: nada toca no computador de quem compartilha.
      const destino = contexto.criarDestino();
      processador.connect(destino);
      return destino.stream.getAudioTracks()[0] ?? null;
    } catch {
      // A captura já começou no app: sem a faixa, o compartilhamento ficaria mudo sem aviso.
      ativo = false;
      ponte.somFalhou?.();
      desmontar();
      return null;
    }
  }

  function parar() {
    ativo = false;
    ponte.pararSomDaTela();
    desmontar();
  }

  return { iniciar, parar };
}
