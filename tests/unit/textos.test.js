import { test } from "node:test";
import assert from "node:assert/strict";
import { TEXTOS } from "../../public/js/textos.js";

// Textos da T13 que dependem de nome ou quantidade (specs/013-controle-do-espectador/contracts/ui.md).

test("o aviso de transmissão no ar diz quem transmite, ou quantas pessoas", () => {
  assert.equal(TEXTOS.transmitindoAgora(["Ana"]), "Ana está transmitindo a tela.");
  assert.equal(TEXTOS.transmitindoAgora(["Ana", "Bruno"]), "2 pessoas estão transmitindo a tela.");
  assert.equal(
    TEXTOS.transmitindoAgora(["Ana", "Bruno", "Carla"]),
    "3 pessoas estão transmitindo a tela.",
  );
});

test("os rótulos do som da voz trazem o nome da pessoa", () => {
  assert.equal(TEXTOS.somDaVoz("Ana"), "Som da voz de Ana");
  assert.equal(TEXTOS.somDaVozSilenciado("Ana"), "Som da voz de Ana (silenciado)");
  assert.equal(TEXTOS.volumeDaVoz("Ana"), "Volume da voz de Ana");
  assert.equal(TEXTOS.silenciarVoz("Ana"), "Silenciar a voz de Ana");
  assert.equal(TEXTOS.ouvirVoz("Ana"), "Voltar a ouvir a voz de Ana");
});

test("o volume é anunciado em porcentagem", () => {
  assert.equal(TEXTOS.porcentagem(30), "30%");
});
