// Links de sala e links externos (specs/011-app-desktop/data-model.md "Link de sala", FR-004,
// FR-017) e código da sala (specs/014-entrar-por-codigo/data-model.md).

// Mesma regra do site (public/js/codigo-sala.js), que não vai no instalador; um teste compara as
// duas. Sem vogais nem L, 0 e 1; espaços, traços e marcas invisíveis não importam.
const CODIGO = /^[BCDFGHJKMNPQRSTVWXYZ23456789]{6}$/;
const IGNORADOS = /[\s\p{Pd}\p{Cf}]/gu;
const CAMINHO_DE_SALA = /^\/sala\/([^/]+)\/?$/;

function lerCodigo(texto) {
  const codigo = texto.replace(IGNORADOS, "").toUpperCase();
  return CODIGO.test(codigo) ? codigo : null;
}

function lerUrl(texto) {
  if (typeof texto !== "string") return null;
  try {
    return new URL(texto.trim());
  } catch {
    return null;
  }
}

// Devolve "/sala/<código>" se o texto for o código ou o link de uma sala do próprio site; senão
// null.
export function caminhoDaSala(texto, enderecoSite) {
  if (typeof texto !== "string") return null;
  const codigo = texto.includes("/") ? codigoDoLink(texto.trim(), enderecoSite) : lerCodigo(texto);
  return codigo && `/sala/${codigo}`;
}

function codigoDoLink(texto, enderecoSite) {
  const url = lerUrl(/^https?:\/\//i.test(texto) ? texto : `https://${texto}`);
  // Compara o `host`, e não a origem: o link pode vir com http:// ou sem protocolo. Quem abre a sala
  // usa sempre o endereço do próprio site.
  if (url === null || url.host !== new URL(enderecoSite).host) return null;
  return lerCodigo(url.pathname.match(CAMINHO_DE_SALA)?.[1] ?? "");
}

export function ehDoSite(endereco, enderecoSite) {
  const url = lerUrl(endereco);
  const site = lerUrl(enderecoSite);
  return url !== null && site !== null && url.origin === site.origin;
}
