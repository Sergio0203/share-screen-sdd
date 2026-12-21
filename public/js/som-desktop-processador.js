// Processador do AudioWorklet do som do app desktop (som-desktop.js): toca, na faixa, o PCM que
// chega pela porta. Fila curta para pouco atraso; sem dado, silêncio.

// ~0,25 s a 48 kHz: acima disso, descarta o mais antigo para o atraso não crescer.
const MAXIMO_NA_FILA = 12000;

class ProcessadorDoSom extends AudioWorkletProcessor {
  constructor() {
    super();
    this.fila = [];
    this.naFila = 0;
    // Posição já tocada do primeiro pedaço da fila.
    this.inicio = 0;
    this.port.onmessage = ({ data }) => {
      this.fila.push(data);
      this.naFila += data.esquerdo.length;
      while (this.naFila - this.inicio > MAXIMO_NA_FILA && this.fila.length > 1) {
        this.naFila -= this.fila.shift().esquerdo.length;
        this.inicio = 0;
      }
    };
  }

  process(_entradas, saidas) {
    const [esquerdo, direito = esquerdo] = saidas[0];
    let escrito = 0;
    while (escrito < esquerdo.length && this.fila.length > 0) {
      const pedaco = this.fila[0];
      const quantos = Math.min(esquerdo.length - escrito, pedaco.esquerdo.length - this.inicio);
      esquerdo.set(pedaco.esquerdo.subarray(this.inicio, this.inicio + quantos), escrito);
      direito.set(pedaco.direito.subarray(this.inicio, this.inicio + quantos), escrito);
      escrito += quantos;
      this.inicio += quantos;
      if (this.inicio === pedaco.esquerdo.length) {
        this.fila.shift();
        this.naFila -= pedaco.esquerdo.length;
        this.inicio = 0;
      }
    }
    esquerdo.fill(0, escrito);
    if (direito !== esquerdo) direito.fill(0, escrito);
    return true;
  }
}

registerProcessor("telao-som", ProcessadorDoSom);
