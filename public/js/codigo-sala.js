// Código da sala (T14), usado pelo navegador e pelo servidor: specs/014-entrar-por-codigo/
// data-model.md "Código da sala". Sem vogais (não forma palavras) nem L, 0 e 1 (confundem).

export const ALFABETO_CODIGO = "BCDFGHJKMNPQRSTVWXYZ23456789";
export const TAMANHO_CODIGO = 6;

const FORMATO_ID_ANTIGO = /^[A-Za-z0-9_-]{22}$/;
// Espaços, qualquer tipo de traço e marcas invisíveis que vêm junto ao copiar de um bate-papo.
const IGNORADOS = /[\s\p{Pd}\p{Cf}]/gu;

const soDoAlfabeto = (texto) => [...texto].every((letra) => ALFABETO_CODIGO.includes(letra));
const normalizar = (texto) => texto.replace(IGNORADOS, "").toUpperCase();

// Só a forma canônica ("K7M4PQ"), que é o id da sala.
export function codigoValido(valor) {
  return typeof valor === "string" && valor.length === TAMANHO_CODIGO && soDoAlfabeto(valor);
}

// Lê um código escrito de qualquer jeito ("k7m-4pq", "K7M 4PQ"); null se não for um código.
export function lerCodigo(texto) {
  if (typeof texto !== "string") return null;
  const codigo = normalizar(texto);
  return codigoValido(codigo) ? codigo : null;
}

export function formatarCodigo(codigo) {
  return `${codigo.slice(0, 3)}-${codigo.slice(3)}`;
}

// Para o leitor de tela dizer letra por letra.
export function soletrarCodigo(codigo) {
  return [...codigo].join(" ");
}

// O que a pessoa pôs no campo: código ou link. Devolve { codigo } ou { erro }, com "vazio", "link",
// "inexistente", "caracteres" ou "tamanho".
export function interpretarEntrada(texto, enderecoSite) {
  if (texto.includes("/")) return interpretarLink(texto.trim(), enderecoSite);
  const codigo = normalizar(texto);
  if (codigo === "") return { erro: "vazio" };
  if (!soDoAlfabeto(codigo)) return { erro: "caracteres" };
  if (codigo.length !== TAMANHO_CODIGO) return { erro: "tamanho" };
  return { codigo };
}

// Resposta da consulta à sala (contracts/http.md): null se dá para entrar, senão o motivo.
// `status` 0 é não ter tido resposta.
export function motivoDaResposta({ status, cheia }) {
  if (status === 200) return cheia ? "cheia" : null;
  if (status === 404) return "inexistente";
  if (status === 429) return "muitas";
  return "falha";
}

function interpretarLink(texto, enderecoSite) {
  const url = lerUrl(/^https?:\/\//i.test(texto) ? texto : `https://${texto}`);
  // Compara o `host`, e não a origem: o link pode vir com http:// ou sem protocolo.
  if (url === null || url.host !== new URL(enderecoSite).host) return { erro: "link" };
  const trecho = url.pathname.match(/^\/sala\/([^/]+)\/?$/)?.[1] ?? "";
  const codigo = lerCodigo(trecho);
  if (codigo !== null) return { codigo };
  // Links de antes da T14: as salas deles acabaram quando o servidor reiniciou.
  return { erro: FORMATO_ID_ANTIGO.test(trecho) ? "inexistente" : "link" };
}

function lerUrl(texto) {
  try {
    return new URL(texto);
  } catch {
    return null;
  }
}
