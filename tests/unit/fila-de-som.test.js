import { test } from "node:test";
import assert from "node:assert/strict";
import {
  QUADROS_NO_MAXIMO,
  QUADROS_PARA_COMECAR,
  criarFilaDeSom,
} from "../../public/js/fila-de-som.js";

const BLOCO = 128;
const pedaco = (quadros, valor) => new Float32Array(quadros).fill(valor);

function tocarBloco(fila) {
  const esquerdo = new Float32Array(BLOCO).fill(9);
  const direito = new Float32Array(BLOCO).fill(9);
  fila.tocar(esquerdo, direito);
  return { esquerdo, direito };
}

test("os limites são ~40 ms para começar e ~120 ms no máximo, a 48 kHz", () => {
  assert.equal(QUADROS_PARA_COMECAR, 48000 * 0.04);
  assert.equal(QUADROS_NO_MAXIMO, 48000 * 0.12);
});

test("junta ~40 ms antes de tocar: até lá, silêncio", () => {
  const fila = criarFilaDeSom();
  fila.empilhar(pedaco(480, 0.5), pedaco(480, -0.5));
  const { esquerdo } = tocarBloco(fila);
  assert.ok(esquerdo.every((amostra) => amostra === 0));
  assert.equal(fila.tocando(), false);
  assert.equal(fila.disponivel(), 480);
});

test("com ~40 ms juntos, toca na ordem, esquerdo e direito", () => {
  const fila = criarFilaDeSom();
  for (let i = 0; i < 4; i++) fila.empilhar(pedaco(480, 0.5), pedaco(480, -0.5));
  const { esquerdo, direito } = tocarBloco(fila);
  assert.equal(fila.tocando(), true);
  assert.ok(esquerdo.every((amostra) => amostra === 0.5));
  assert.ok(direito.every((amostra) => amostra === -0.5));
  assert.equal(fila.disponivel(), 1920 - BLOCO);
});

test("um bloco atravessa pedaços", () => {
  const fila = criarFilaDeSom({ paraComecar: 1 });
  fila.empilhar(pedaco(100, 0.1), pedaco(100, 0.1));
  fila.empilhar(pedaco(100, 0.2), pedaco(100, 0.2));
  const { esquerdo } = tocarBloco(fila);
  assert.equal(esquerdo[99], Math.fround(0.1));
  assert.equal(esquerdo[100], Math.fround(0.2));
  assert.equal(fila.disponivel(), 200 - BLOCO);
});

test("depois de uma falta, volta a juntar ~40 ms antes de tocar de novo", () => {
  const fila = criarFilaDeSom();
  fila.empilhar(pedaco(1920, 0.5), pedaco(1920, 0.5));
  for (let i = 0; i < 15; i++) tocarBloco(fila);
  // 1920 = 15 blocos de 128: a fila acabou exatamente, e o próximo bloco é falta.
  const { esquerdo } = tocarBloco(fila);
  assert.ok(esquerdo.every((amostra) => amostra === 0));
  assert.equal(fila.tocando(), false);
  fila.empilhar(pedaco(480, 0.3), pedaco(480, 0.3));
  assert.ok(tocarBloco(fila).esquerdo.every((amostra) => amostra === 0));
});

test("acima de ~120 ms, descarta o mais antigo", () => {
  const fila = criarFilaDeSom();
  for (let i = 0; i < 20; i++) fila.empilhar(pedaco(480, i), pedaco(480, i));
  assert.ok(fila.disponivel() <= QUADROS_NO_MAXIMO);
  const { esquerdo } = tocarBloco(fila);
  // Os mais antigos foram embora: o primeiro tocado é de um pedaço recente.
  assert.equal(esquerdo[0], 20 - QUADROS_NO_MAXIMO / 480);
});

test("pedaço vazio é ignorado", () => {
  const fila = criarFilaDeSom();
  fila.empilhar(new Float32Array(0), new Float32Array(0));
  assert.equal(fila.disponivel(), 0);
});
