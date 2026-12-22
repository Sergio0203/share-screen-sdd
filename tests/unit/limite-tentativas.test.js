import { test } from "node:test";
import assert from "node:assert/strict";
import { criarLimiteTentativas } from "../../src/limite-tentativas.js";

const ANA = "203.0.113.1";
const BRUNO = "203.0.113.2";

function novoLimite(opcoes) {
  const agendados = [];
  const limite = criarLimiteTentativas({
    agendar: (callback, ms) => agendados.push({ callback, ms }),
    ...opcoes,
  });
  return { limite, agendados };
}

function errar(limite, endereco, vezes) {
  for (let i = 0; i < vezes; i++) limite.contarErro(endereco);
}

test("o 20º erro bloqueia; o 19º ainda não", () => {
  const { limite } = novoLimite();
  errar(limite, ANA, 19);
  assert.equal(limite.bloqueado(ANA), false);
  limite.contarErro(ANA);
  assert.equal(limite.bloqueado(ANA), true);
});

test("cada endereço tem a própria conta", () => {
  const { limite } = novoLimite({ maximo: 2 });
  errar(limite, ANA, 5);
  assert.equal(limite.bloqueado(ANA), true);
  assert.equal(limite.bloqueado(BRUNO), false);
});

test("o prazo de 10 minutos começa no primeiro erro e não é renovado", () => {
  const { limite, agendados } = novoLimite({ maximo: 2 });
  errar(limite, ANA, 5);
  assert.deepEqual(
    agendados.map(({ ms }) => ms),
    [600_000],
  );
});

test("no fim do prazo o endereço é esquecido e pode tentar de novo", () => {
  const { limite, agendados } = novoLimite({ maximo: 2 });
  errar(limite, ANA, 2);
  agendados[0].callback();
  assert.equal(limite.bloqueado(ANA), false);
  // Conta nova, com prazo novo: um erro só não bloqueia.
  limite.contarErro(ANA);
  assert.equal(limite.bloqueado(ANA), false);
  assert.equal(agendados.length, 2);
});

test("perguntar se está bloqueado não guarda nada sobre o endereço", () => {
  const { limite, agendados } = novoLimite({ maximo: 1 });
  for (let i = 0; i < 50; i++) limite.bloqueado(ANA);
  assert.equal(agendados.length, 0);
  assert.equal(limite.bloqueado(ANA), false);
});
