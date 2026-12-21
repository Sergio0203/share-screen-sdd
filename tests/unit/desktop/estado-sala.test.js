import { test } from "node:test";
import assert from "node:assert/strict";
import { criarEstadoSala } from "../../../desktop/src/logica/estado-sala.js";

const FORA = { naSala: false, microfone: false };

test("começa fora de sala, com o microfone desligado", () => {
  assert.deepEqual(criarEstadoSala().atual(), FORA);
});

test("entrar numa sala começa com o microfone desligado e segue o que o site informa", () => {
  const estado = criarEstadoSala();
  estado.informarSala(true);
  assert.deepEqual(estado.atual(), { naSala: true, microfone: false });
  estado.informarMicrofone(true);
  assert.deepEqual(estado.atual(), { naSala: true, microfone: true });
});

test("o microfone fora de sala é ignorado", () => {
  const estado = criarEstadoSala();
  estado.informarMicrofone(true);
  assert.deepEqual(estado.atual(), FORA);
});

test("sair da sala ou carregar outra página volta ao estado inicial", () => {
  const estado = criarEstadoSala();
  estado.informarSala(true);
  estado.informarMicrofone(true);
  estado.informarSala(false);
  assert.deepEqual(estado.atual(), FORA);

  estado.informarSala(true);
  estado.informarMicrofone(true);
  estado.reiniciar();
  assert.deepEqual(estado.atual(), FORA);
});

test("valores que não são booleanos são ignorados", () => {
  const estado = criarEstadoSala();
  estado.informarSala("sim");
  estado.informarSala(1);
  assert.deepEqual(estado.atual(), FORA);
  estado.informarSala(true);
  estado.informarMicrofone("ligado");
  assert.deepEqual(estado.atual(), { naSala: true, microfone: false });
});

test("os ouvintes são chamados só quando o estado muda", () => {
  const estado = criarEstadoSala();
  const recebidos = [];
  estado.aoMudar((novo) => recebidos.push(novo));

  estado.informarSala(true);
  estado.informarSala(true);
  estado.informarMicrofone(false);
  estado.informarMicrofone(true);
  estado.informarMicrofone(true);
  estado.reiniciar();
  estado.reiniciar();

  assert.deepEqual(recebidos, [
    { naSala: true, microfone: false },
    { naSala: true, microfone: true },
    FORA,
  ]);
});
