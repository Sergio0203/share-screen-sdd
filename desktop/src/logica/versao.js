// Versão nova do app (FR-020; specs/011-app-desktop/contracts/distribuicao.md).

const FORMATO_TAG = /^desktop-v(\d+)\.(\d+)\.(\d+)$/;
const FORMATO_VERSAO = /^(\d+)\.(\d+)\.(\d+)$/;

function numeros(texto, formato) {
  const encontrado = typeof texto === "string" ? texto.match(formato) : null;
  return encontrado ? encontrado.slice(1).map(Number) : null;
}

// true só se a tag é "desktop-vX.Y.Z" e X.Y.Z é maior que a versão instalada.
export function versaoMaisNova(instalada, tag) {
  const publicada = numeros(tag, FORMATO_TAG);
  const atual = numeros(instalada, FORMATO_VERSAO);
  if (!publicada || !atual) return false;
  for (let i = 0; i < 3; i++) {
    if (publicada[i] !== atual[i]) return publicada[i] > atual[i];
  }
  return false;
}
