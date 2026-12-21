import { test } from "node:test";
import assert from "node:assert/strict";
import { areaDaJanela, monitorDaTela } from "../../../desktop/src/logica/area-recados.js";

const PRINCIPAL = { id: 1, bounds: { x: 0, y: 0, width: 1920, height: 1080 }, scaleFactor: 1 };
const ESQUERDO = {
  id: 2528732444,
  bounds: { x: -1280, y: 40, width: 1280, height: 720 },
  scaleFactor: 1.5,
};

test("a tela transmitida é o monitor com o mesmo id, em qualquer posição e escala", () => {
  const monitores = [PRINCIPAL, ESQUERDO];
  assert.equal(monitorDaTela({ displayId: "1", monitores }), PRINCIPAL);
  assert.equal(monitorDaTela({ displayId: "2528732444", monitores }), ESQUERDO);
});

test("sem correspondência, vale o único monitor; com vários, nenhum", () => {
  for (const displayId of ["", undefined, "99"]) {
    assert.equal(monitorDaTela({ displayId, monitores: [PRINCIPAL] }), PRINCIPAL);
    assert.equal(monitorDaTela({ displayId, monitores: [PRINCIPAL, ESQUERDO] }), null);
    assert.equal(monitorDaTela({ displayId, monitores: [] }), null);
  }
});

test("a janela transmitida só tem área enquanto está em uso e à mostra", () => {
  const limites = { x: 10, y: 20, width: 800, height: 600 };
  const emUso = { existe: true, minimizada: false, emUso: true, limites };
  assert.deepEqual(areaDaJanela(emUso), limites);
  const semArea = {
    "não existe": { existe: false },
    minimizada: { minimizada: true },
    "outra em uso": { emUso: false },
    "sem limites": { limites: null },
    "largura zero": { limites: { ...limites, width: 0 } },
    "altura zero": { limites: { ...limites, height: 0 } },
  };
  for (const [nome, mudanca] of Object.entries(semArea))
    assert.equal(areaDaJanela({ ...emUso, ...mudanca }), null, nome);
});
