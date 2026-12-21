import { test } from "node:test";
import assert from "node:assert/strict";
import { recadosParaATelaReal } from "../../public/js/recados-tela-real.js";

const EU = "eu";
const recado = (dados = {}) => ({
  id: "r1",
  autor: "bia",
  nome: "Bia",
  alvo: EU,
  x: 0.2,
  y: 0.7,
  texto: "oi",
  apagando: false,
  ...dados,
});

test("quem não está compartilhando não tem recado na tela real", () => {
  assert.equal(recadosParaATelaReal([recado()], EU, false), null);
  assert.equal(recadosParaATelaReal([], EU, false), null);
});

test("compartilhando sem recados, a lista é vazia", () => {
  assert.deepEqual(recadosParaATelaReal([], EU, true), []);
});

test("leva só os campos do contrato, na ordem do servidor", () => {
  const lista = [recado(), recado({ id: "r2", autor: "caio", nome: "Caio", apagando: true })];
  assert.deepEqual(recadosParaATelaReal(lista, EU, true), [
    { id: "r1", nome: "Bia", texto: "oi", x: 0.2, y: 0.7, apagando: false },
    { id: "r2", nome: "Caio", texto: "oi", x: 0.2, y: 0.7, apagando: true },
  ]);
});

test("ficam de fora o próprio recado, o de outra transmissão e o que só tem espaços", () => {
  const lista = [
    recado({ autor: EU }),
    recado({ alvo: "caio" }),
    recado({ texto: "" }),
    recado({ texto: " \n " }),
  ];
  assert.deepEqual(recadosParaATelaReal(lista, EU, true), []);
});
