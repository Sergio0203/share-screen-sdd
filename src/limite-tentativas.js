import { agendarSemSegurarProcesso } from "./salas.js";

// Limite de tentativas erradas por endereço (T14, specs/014-entrar-por-codigo/research.md §3): é o
// que torna seguro um código de sala curto. O primeiro erro abre um prazo; no fim dele o endereço é
// esquecido. Endereços só ficam aqui, em memória: nunca vão para o log.
export function criarLimiteTentativas({
  maximo = 20,
  prazoMs = 600_000,
  agendar = agendarSemSegurarProcesso,
} = {}) {
  const errosPorEndereco = new Map();

  return {
    bloqueado: (endereco) => (errosPorEndereco.get(endereco) ?? 0) >= maximo,
    contarErro(endereco) {
      const erros = errosPorEndereco.get(endereco) ?? 0;
      if (erros === 0) agendar(() => errosPorEndereco.delete(endereco), prazoMs);
      errosPorEndereco.set(endereco, erros + 1);
    },
  };
}
