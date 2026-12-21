// Links de sala e links externos (specs/011-app-desktop/data-model.md "Link de sala", FR-004,
// FR-017).

// Mesmo formato dos ids de sala do servidor (src/ids.js): 22 caracteres base64url.
const CAMINHO_DE_SALA = /^\/sala\/([A-Za-z0-9_-]{22})\/?$/;

function lerUrl(texto) {
  if (typeof texto !== "string") return null;
  try {
    return new URL(texto.trim());
  } catch {
    return null;
  }
}

// Devolve "/sala/<id>" se o texto colado for o link de uma sala do próprio site; senão null.
export function caminhoDaSala(texto, enderecoSite) {
  const url = lerUrl(texto);
  if (!url || !ehDoSite(url.href, enderecoSite)) return null;
  const encontrado = url.pathname.match(CAMINHO_DE_SALA);
  return encontrado ? `/sala/${encontrado[1]}` : null;
}

export function ehDoSite(endereco, enderecoSite) {
  const url = lerUrl(endereco);
  const site = lerUrl(enderecoSite);
  return url !== null && site !== null && url.origin === site.origin;
}
