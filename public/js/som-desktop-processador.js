// Processador do AudioWorklet do som do app desktop (som-desktop.js): toca, na faixa, o PCM que
// chega pela porta, pela fila de fila-de-som.js.
import { criarFilaDeSom } from "./fila-de-som.js";

class ProcessadorDoSom extends AudioWorkletProcessor {
  constructor() {
    super();
    this.fila = criarFilaDeSom();
    this.port.onmessage = ({ data }) => this.fila.empilhar(data.esquerdo, data.direito);
  }

  process(_entradas, saidas) {
    const [esquerdo, direito] = saidas[0];
    // Com uma saída só, o direito é descartado num canal temporário.
    this.fila.tocar(esquerdo, direito ?? new Float32Array(esquerdo.length));
    return true;
  }
}

registerProcessor("telao-som", ProcessadorDoSom);
