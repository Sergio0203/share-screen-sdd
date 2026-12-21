// Fila do som do app desktop (som-desktop-processador.js), separada para ser testada sem áudio.
// Junta um pouco antes de tocar (e de novo depois de cada falta), para não picotar, e descarta o
// mais antigo acima do teto, para o atraso não crescer. Valores em quadros a 48 kHz.
export const QUADROS_PARA_COMECAR = 1920; // ~40 ms
export const QUADROS_NO_MAXIMO = 5760; // ~120 ms

export function criarFilaDeSom({
  paraComecar = QUADROS_PARA_COMECAR,
  noMaximo = QUADROS_NO_MAXIMO,
} = {}) {
  const pedacos = [];
  let naFila = 0;
  // Quanto do primeiro pedaço já foi tocado.
  let inicio = 0;
  let tocando = false;

  const disponivel = () => naFila - inicio;

  function descartarPrimeiro() {
    naFila -= pedacos.shift().esquerdo.length;
    inicio = 0;
  }

  return {
    disponivel,
    tocando: () => tocando,
    empilhar(esquerdo, direito) {
      if (esquerdo.length === 0) return;
      pedacos.push({ esquerdo, direito });
      naFila += esquerdo.length;
      while (disponivel() > noMaximo && pedacos.length > 1) descartarPrimeiro();
    },
    // Preenche as saídas (um bloco do AudioWorklet); o que faltar vira silêncio.
    tocar(saidaEsquerda, saidaDireita) {
      let escrito = 0;
      if (!tocando && disponivel() >= paraComecar) tocando = true;
      while (tocando && escrito < saidaEsquerda.length && pedacos.length > 0) {
        const pedaco = pedacos[0];
        const quantos = Math.min(saidaEsquerda.length - escrito, pedaco.esquerdo.length - inicio);
        saidaEsquerda.set(pedaco.esquerdo.subarray(inicio, inicio + quantos), escrito);
        saidaDireita.set(pedaco.direito.subarray(inicio, inicio + quantos), escrito);
        escrito += quantos;
        inicio += quantos;
        if (inicio === pedaco.esquerdo.length) descartarPrimeiro();
      }
      // Faltou dado no meio do bloco: volta a juntar antes de tocar de novo.
      if (tocando && escrito < saidaEsquerda.length) tocando = false;
      saidaEsquerda.fill(0, escrito);
      saidaDireita.fill(0, escrito);
    },
  };
}
