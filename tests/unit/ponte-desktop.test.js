import { test } from "node:test";
import assert from "node:assert/strict";
import { criarPonteDesktop } from "../../public/js/ponte-desktop.js";

test("no navegador (sem ponte) nada acontece e nada quebra", () => {
  const ponte = criarPonteDesktop(undefined);
  ponte.entrouNaSala();
  ponte.saiuDaSala();
  ponte.microfoneMudou(true);
  ponte.aoPedirAlternarMicrofone(() => {});
});

test("sem argumento, usa globalThis.telaoDesktop, que não existe no navegador", () => {
  assert.equal(globalThis.telaoDesktop, undefined);
  criarPonteDesktop().entrouNaSala();
});

test("dentro do app, cada chamada do site chega ao app com o valor certo", () => {
  const chamadas = [];
  const funcao = () => {};
  const ponte = criarPonteDesktop({
    informarSala: (naSala) => chamadas.push(["sala", naSala]),
    informarMicrofone: (ligado) => chamadas.push(["microfone", ligado]),
    aoPedirAlternarMicrofone: (recebida) => chamadas.push(["alternar", recebida]),
  });

  ponte.entrouNaSala();
  ponte.microfoneMudou(true);
  ponte.microfoneMudou(false);
  ponte.aoPedirAlternarMicrofone(funcao);
  ponte.saiuDaSala();

  assert.deepEqual(chamadas, [
    ["sala", true],
    ["microfone", true],
    ["microfone", false],
    ["alternar", funcao],
    ["sala", false],
  ]);
});
