import { test } from "node:test";
import assert from "node:assert/strict";
import { avisoDeSomSemChegar } from "../../public/js/falhas-midia.js";
import { TEXTOS } from "../../public/js/textos.js";

const ANA = { id: "a", nome: "Ana", microfone: true, tela: { inicio: 1, som: true } };
const BRUNO = { id: "b", nome: "Bruno", microfone: false, tela: null };
const aviso = (opcoes) =>
  avisoDeSomSemChegar([ANA, BRUNO], { semVoz: [], semSomDaTela: [], idAberta: null, ...opcoes });

test("sem falha de som não há aviso", () => {
  assert.equal(aviso({ idAberta: "a" }), null);
});

test("a voz que não chega é avisada só enquanto o microfone está ligado", () => {
  assert.equal(aviso({ semVoz: ["a"] }), TEXTOS.naoFoiPossivelOuvir("Ana"));
  assert.equal(aviso({ semVoz: ["b"] }), null);
});

test("o som da transmissão tem aviso próprio, só para a que está aberta", () => {
  const texto = TEXTOS.naoFoiPossivelOuvirTransmissao("Ana");
  assert.equal(aviso({ semSomDaTela: ["a"], idAberta: "a" }), texto);
  assert.equal(aviso({ semSomDaTela: ["a"] }), null);
});

test("quem saiu da lista não gera aviso", () => {
  assert.equal(aviso({ semVoz: ["z"], semSomDaTela: ["z"], idAberta: "z" }), null);
});
