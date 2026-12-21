import { test } from "node:test";
import assert from "node:assert/strict";
import {
  avaliarTeste,
  corMedia,
  COR_DA_MARCA,
  COR_DO_CONTROLE,
  precisaDeTeste,
  regiaoNaCaptura,
} from "../../../desktop/src/logica/teste-da-janela.js";

const PRETO = { r: 0, g: 0, b: 0 };
const CINZA = { r: 128, g: 128, b: 128 };
const A = COR_DO_CONTROLE;
const B = COR_DA_MARCA;
const meio = (um, outro) => ({
  r: (um.r + outro.r) / 2,
  g: (um.g + outro.g) / 2,
  b: (um.b + outro.b) / 2,
});
const noWindows = (cores) =>
  avaliarTeste({ controle: A, marca: A, vazio: A, exigeExclusao: true, ...cores });
const noX11 = (cores) =>
  avaliarTeste({ controle: A, marca: B, vazio: A, exigeExclusao: false, ...cores });

test("a cor média lê o bitmap BGRA; vazio ou incompleto não tem cor", () => {
  assert.deepEqual(corMedia(Buffer.from([10, 20, 30, 255, 30, 40, 50, 255])), {
    r: 40,
    g: 30,
    b: 20,
  });
  assert.equal(corMedia(Buffer.alloc(0)), null);
  assert.equal(corMedia(Buffer.alloc(3)), null);
});

test("no Windows, passa só com o controle na captura e a protegida fora dela", () => {
  assert.deepEqual(noWindows({}), { passou: true, motivo: null });
  const parecida = { r: A.r + 40, g: A.g - 40, b: A.b + 40 };
  assert.equal(noWindows({ controle: parecida, marca: parecida, vazio: parecida }).passou, true);
});

test("no Windows, qualquer dúvida reprova e diz qual parte falhou", () => {
  // Captura que não mostra janelas como estas: nada fica provado.
  for (const controle of [PRETO, CINZA, B, null])
    assert.deepEqual(noWindows({ controle }), { passou: false, motivo: "controle" });
  // Marca na captura, inteira ou pela metade, ou área preta no lugar dela.
  for (const marca of [B, meio(A, B), PRETO, CINZA, null])
    assert.deepEqual(noWindows({ marca }), { passou: false, motivo: "marca" });
  for (const vazio of [PRETO, meio(A, PRETO), B, null])
    assert.deepEqual(noWindows({ vazio }), { passou: false, motivo: "vazio" });
});

test("no X11, a marca tem de aparecer e a parte transparente não pode tapar o fundo", () => {
  assert.deepEqual(noX11({}), { passou: true, motivo: null });
  assert.deepEqual(noX11({ marca: A }), { passou: false, motivo: "marca" });
  assert.deepEqual(noX11({ vazio: PRETO }), { passou: false, motivo: "vazio" });
  assert.deepEqual(noX11({ controle: PRETO }), { passou: false, motivo: "controle" });
  assert.deepEqual(noX11({ marca: null }), { passou: false, motivo: "marca" });
});

test("o teste só roda com suporte e com uma fonte que pode ter área", () => {
  const precisa = (plataforma, fonteId, suporta = true) =>
    precisaDeTeste({ suporta, plataforma, fonteId });
  assert.equal(precisa("win32", "screen:0:0"), true);
  assert.equal(precisa("win32", "window:123:0"), true);
  assert.equal(precisa("linux", "screen:0:0"), true);
  assert.equal(precisa("linux", "window:123:0"), false);
  assert.equal(precisa("win32", "outra"), false);
  assert.equal(precisa("win32", undefined), false);
  assert.equal(precisa("win32", "screen:0:0", false), false);
  assert.equal(precisa("darwin", "screen:0:0", false), false);
});

test("a região lida acompanha a posição do monitor e a escala da captura", () => {
  const monitor = { x: -1280, y: 40, width: 1280, height: 720 };
  const regiao = { x: -1270, y: 50, width: 20, height: 10 };
  assert.deepEqual(regiaoNaCaptura({ regiao, monitor, larguraDaCaptura: 1920 }), {
    x: 15,
    y: 15,
    width: 30,
    height: 15,
  });
});
