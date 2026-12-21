import { test } from "node:test";
import assert from "node:assert/strict";
import { acaoAoFecharJanela } from "../../../desktop/src/logica/janela.js";

test("saindo pelo menu ou pela bandeja, a janela fecha", () => {
  assert.equal(acaoAoFecharJanela({ naSala: true, temBandeja: true, saindo: true }), "fechar");
});

test("sem bandeja, fechar a janela fecha o app", () => {
  assert.equal(acaoAoFecharJanela({ naSala: true, temBandeja: false, saindo: false }), "fechar");
});

test("fora de sala, fechar a janela fecha o app", () => {
  assert.equal(acaoAoFecharJanela({ naSala: false, temBandeja: true, saindo: false }), "fechar");
});

test("numa sala com bandeja, fechar a janela só a esconde", () => {
  assert.equal(acaoAoFecharJanela({ naSala: true, temBandeja: true, saindo: false }), "esconder");
});
