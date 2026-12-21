// Regras do teste que confere, antes de cada transmissão, se a janela dos recados fica fora da
// captura (T12; research §2, data-model "Teste da janela"). Na dúvida, reprova.

// As mesmas cores de recados/recados.css.
export const COR_DO_CONTROLE = Object.freeze({ r: 0, g: 160, b: 80 });
export const COR_DA_MARCA = Object.freeze({ r: 220, g: 0, b: 120 });
const TOLERANCIA_POR_CANAL = 60;

// Só com suporte e com uma fonte que pode ter área: no Linux com X11, só a tela inteira.
export function precisaDeTeste({ suporta, plataforma, fonteId }) {
  if (!suporta) return false;
  const id = String(fonteId);
  return id.startsWith("screen:") || (plataforma === "win32" && id.startsWith("window:"));
}

// Média de um bitmap BGRA (NativeImage.toBitmap), ou null se não há o que ler.
export function corMedia(bitmap) {
  const pixels = bitmap.length / 4;
  if (pixels < 1 || !Number.isInteger(pixels)) return null;
  let [r, g, b] = [0, 0, 0];
  for (let i = 0; i < bitmap.length; i += 4) {
    b += bitmap[i];
    g += bitmap[i + 1];
    r += bitmap[i + 2];
  }
  return { r: r / pixels, g: g / pixels, b: b / pixels };
}

// `controle`: janela sem proteção, que prova que a captura enxerga janelas como estas. `marca` e
// `vazio`: metades pintada e transparente da janela protegida, que fica por cima do controle.
export function avaliarTeste({ controle, marca, vazio, exigeExclusao }) {
  const reprovado = (motivo) => ({ passou: false, motivo });
  if (!parecida(controle, COR_DO_CONTROLE)) return reprovado("controle");
  if (!parecida(marca, exigeExclusao ? COR_DO_CONTROLE : COR_DA_MARCA)) return reprovado("marca");
  if (!parecida(vazio, COR_DO_CONTROLE)) return reprovado("vazio");
  return { passou: true, motivo: null };
}

function parecida(cor, esperada) {
  if (cor === null) return false;
  return ["r", "g", "b"].every(
    (canal) => Math.abs(cor[canal] - esperada[canal]) <= TOLERANCIA_POR_CANAL,
  );
}

// De uma região da tela (DIP) para os pixels da imagem capturada daquele monitor.
export function regiaoNaCaptura({ regiao, monitor, larguraDaCaptura }) {
  const escala = larguraDaCaptura / monitor.width;
  return {
    x: Math.round((regiao.x - monitor.x) * escala),
    y: Math.round((regiao.y - monitor.y) * escala),
    width: Math.round(regiao.width * escala),
    height: Math.round(regiao.height * escala),
  };
}
