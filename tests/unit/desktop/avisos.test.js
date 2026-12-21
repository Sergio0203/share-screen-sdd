import { test } from "node:test";
import assert from "node:assert/strict";
import {
  lerPreferencias,
  avisoPendente,
  marcarAviso,
  mudarRecados,
} from "../../../desktop/src/logica/avisos.js";

const PADRAO = {
  avisoBandejaMostrado: false,
  avisoWaylandMostrado: false,
  avisoAtalhoWaylandMostrado: false,
  recadosSobreATela: true,
};

test("preferências ausentes ou inválidas viram o padrão", () => {
  for (const texto of [undefined, null, "", "não é json", "[]", "null", "42", '"texto"']) {
    assert.deepEqual(lerPreferencias(texto), PADRAO);
  }
});

test("campos faltando ou com tipo errado ficam com o padrão", () => {
  assert.deepEqual(lerPreferencias('{"avisoBandejaMostrado": "sim"}'), PADRAO);
  assert.deepEqual(lerPreferencias('{"avisoWaylandMostrado": 1, "outro": true}'), PADRAO);
});

test("valores true válidos são preservados", () => {
  assert.deepEqual(
    lerPreferencias('{"avisoBandejaMostrado": true, "avisoAtalhoWaylandMostrado": true}'),
    {
      ...PADRAO,
      avisoBandejaMostrado: true,
      avisoAtalhoWaylandMostrado: true,
    },
  );
});

test("avisoPendente vale só enquanto o aviso não foi mostrado", () => {
  assert.equal(avisoPendente(PADRAO, "bandeja"), true);
  assert.equal(avisoPendente(PADRAO, "wayland"), true);
  assert.equal(avisoPendente(PADRAO, "atalhoWayland"), true);
  const todosMostrados = {
    avisoBandejaMostrado: true,
    avisoWaylandMostrado: true,
    avisoAtalhoWaylandMostrado: true,
  };
  assert.equal(avisoPendente(todosMostrados, "bandeja"), false);
  assert.equal(avisoPendente(todosMostrados, "wayland"), false);
  assert.equal(avisoPendente(todosMostrados, "atalhoWayland"), false);
});

test("marcarAviso devolve preferências novas sem alterar as originais", () => {
  const original = { ...PADRAO };
  const marcadas = marcarAviso(original, "wayland");
  assert.deepEqual(marcadas, { ...PADRAO, avisoWaylandMostrado: true });
  assert.deepEqual(original, PADRAO);
  assert.equal(marcarAviso(PADRAO, "bandeja").avisoBandejaMostrado, true);
  assert.equal(marcarAviso(PADRAO, "atalhoWayland").avisoAtalhoWaylandMostrado, true);
});

test("os recados sobre a tela vêm ligados; só um false guardado desliga (T12)", () => {
  assert.equal(lerPreferencias('{"recadosSobreATela": false}').recadosSobreATela, false);
  for (const valor of ["true", "null", "0", '"false"', "[]"])
    assert.equal(lerPreferencias(`{"recadosSobreATela": ${valor}}`).recadosSobreATela, true, valor);
});

test("mudar os recados e marcar avisos não mexem um no outro", () => {
  const original = { ...PADRAO, avisoBandejaMostrado: true };
  const desligadas = mudarRecados(original, false);
  assert.deepEqual(desligadas, { ...original, recadosSobreATela: false });
  assert.equal(original.recadosSobreATela, true);
  assert.equal(marcarAviso(desligadas, "wayland").recadosSobreATela, false);
  assert.equal(mudarRecados(desligadas, true).recadosSobreATela, true);
});
