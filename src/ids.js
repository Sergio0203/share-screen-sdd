import crypto from "node:crypto";
import { ALFABETO_CODIGO, TAMANHO_CODIGO } from "../public/js/codigo-sala.js";

const FORMATO_SEGREDO = /^[A-Za-z0-9_-]{22}$/;

// 128 bits aleatórios em base64url (22 caracteres): chaves de participante e de anfitrião, ids
// públicos e ids de recado.
export function gerarSegredo() {
  return crypto.randomBytes(16).toString("base64url");
}

export function idValido(texto) {
  return typeof texto === "string" && FORMATO_SEGREDO.test(texto);
}

// Sem vogais, o que sobra de palavrão são as siglas.
const SIGLAS_EVITADAS = /FDP|PQP|VSF|VTNC|KRL|CRL|PNC/;

// Código da sala (T14): curto, para ser ditado. Só é seguro com o limite de tentativas do servidor
// (limite-tentativas.js). `crypto.randomInt` é imprevisível e não favorece nenhum caractere.
export function gerarCodigoSala({ sortear = crypto.randomInt } = {}) {
  let codigo;
  do {
    codigo = Array.from(
      { length: TAMANHO_CODIGO },
      () => ALFABETO_CODIGO[sortear(ALFABETO_CODIGO.length)],
    ).join("");
  } while (SIGLAS_EVITADAS.test(codigo));
  return codigo;
}

// Comparação em tempo constante, para não revelar o token pelo tempo de resposta.
export function segredosIguais(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) return false;
  return crypto.timingSafeEqual(bufferA, bufferB);
}
