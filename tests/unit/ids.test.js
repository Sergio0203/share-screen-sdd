import { test } from "node:test";
import assert from "node:assert/strict";
import { ALFABETO_CODIGO, codigoValido } from "../../public/js/codigo-sala.js";
import { gerarCodigoSala, gerarSegredo, idValido, segredosIguais } from "../../src/ids.js";

const FORMATO = /^[A-Za-z0-9_-]{22}$/;

test("gerarSegredo devolve 22 caracteres base64url", () => {
  assert.match(gerarSegredo(), FORMATO);
});

test("10.000 segredos gerados não se repetem", () => {
  const gerados = new Set();
  for (let i = 0; i < 10_000; i++) gerados.add(gerarSegredo());
  assert.equal(gerados.size, 10_000);
});

test("idValido aceita só o formato de 22 caracteres base64url", () => {
  assert.equal(idValido(gerarSegredo()), true);
  assert.equal(idValido("curto"), false);
  assert.equal(idValido("a".repeat(23)), false);
  assert.equal(idValido("a".repeat(21) + "!"), false);
  assert.equal(idValido(undefined), false);
  assert.equal(idValido(123), false);
});

test("segredosIguais compara corretamente", () => {
  const segredo = gerarSegredo();
  assert.equal(segredosIguais(segredo, segredo), true);
  assert.equal(segredosIguais(segredo, gerarSegredo()), false);
  assert.equal(segredosIguais(segredo, segredo + "a"), false);
  assert.equal(segredosIguais(segredo, undefined), false);
  assert.equal(segredosIguais(undefined, undefined), false);
});

// ---------- Código da sala (T14) ----------

test("10.000 códigos: todos no formato, sem siglas de palavrão e usando o alfabeto todo", () => {
  const usados = new Set();
  for (let i = 0; i < 10_000; i++) {
    const codigo = gerarCodigoSala();
    assert.ok(codigoValido(codigo), codigo);
    assert.doesNotMatch(codigo, /FDP|PQP|VSF|VTNC|KRL|CRL|PNC/);
    for (const letra of codigo) usados.add(letra);
  }
  assert.equal(usados.size, ALFABETO_CODIGO.length);
});

test("código com sigla de palavrão é descartado e outro é sorteado", () => {
  const sorteios = [..."7FDP89", ..."K7M4PQ"].map((letra) => ALFABETO_CODIGO.indexOf(letra));
  const limites = new Set();
  const sortear = (limite) => {
    limites.add(limite);
    return sorteios.shift();
  };
  assert.equal(gerarCodigoSala({ sortear }), "K7M4PQ");
  assert.equal(sorteios.length, 0);
  assert.deepEqual([...limites], [28]);
});
