import { test } from "node:test";
import assert from "node:assert/strict";
import { acaoDoAtalho, avisosDoAtalho } from "../../../desktop/src/logica/atalho.js";

const NADA_MOSTRADO = {
  avisoBandejaMostrado: false,
  avisoWaylandMostrado: false,
  avisoAtalhoWaylandMostrado: false,
};

test("o atalho alterna o microfone só numa sala", () => {
  assert.equal(acaoDoAtalho({ naSala: true }), "alternar");
  assert.equal(acaoDoAtalho({ naSala: false }), "nada");
});

test("atalho que não pôde ser ativado gera o aviso de atalho indisponível", () => {
  assert.deepEqual(
    avisosDoAtalho({ registrado: false, wayland: false, preferencias: NADA_MOSTRADO }),
    ["atalhoIndisponivel"],
  );
});

test("no Wayland, o aviso do atalho aparece na primeira vez, registrado ou não", () => {
  assert.deepEqual(
    avisosDoAtalho({ registrado: true, wayland: true, preferencias: NADA_MOSTRADO }),
    ["atalhoWayland"],
  );
  assert.deepEqual(
    avisosDoAtalho({ registrado: false, wayland: true, preferencias: NADA_MOSTRADO }),
    ["atalhoIndisponivel", "atalhoWayland"],
  );
});

test("no Wayland, o aviso do atalho não se repete depois de mostrado", () => {
  const jaMostrado = { ...NADA_MOSTRADO, avisoAtalhoWaylandMostrado: true };
  assert.deepEqual(
    avisosDoAtalho({ registrado: true, wayland: true, preferencias: jaMostrado }),
    [],
  );
});

test("fora do Wayland e com o atalho ativo, nenhum aviso", () => {
  assert.deepEqual(
    avisosDoAtalho({ registrado: true, wayland: false, preferencias: NADA_MOSTRADO }),
    [],
  );
});
