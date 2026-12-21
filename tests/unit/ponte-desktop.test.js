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

test("no navegador, o som da tela responde que não há som", async () => {
  const ponte = criarPonteDesktop(undefined);
  assert.equal(await ponte.somDaTela(() => {}), false);
  ponte.pararSomDaTela();
  ponte.somFalhou();
});

test("dentro do app, o som da tela repassa a função e a parada", async () => {
  const chamadas = [];
  const funcao = () => {};
  const ponte = criarPonteDesktop({
    informarSala() {},
    informarMicrofone() {},
    aoPedirAlternarMicrofone() {},
    somDaTela: async (recebida) => {
      chamadas.push(["som", recebida]);
      return true;
    },
    pararSomDaTela: () => chamadas.push(["parar"]),
  });
  assert.equal(await ponte.somDaTela(funcao), true);
  ponte.pararSomDaTela();
  assert.deepEqual(chamadas, [["som", funcao], ["parar"]]);
});

test("fora do Windows a ponte do app não tem som: o site recebe que não há som", async () => {
  const ponte = criarPonteDesktop({
    informarSala() {},
    informarMicrofone() {},
    aoPedirAlternarMicrofone() {},
  });
  assert.equal(await ponte.somDaTela(() => {}), false);
  ponte.pararSomDaTela();
  ponte.somFalhou();
});

test("dentro do app no Windows, a falha da faixa chega ao app", () => {
  let falhas = 0;
  const ponte = criarPonteDesktop({ somFalhou: () => falhas++ });
  ponte.somFalhou();
  assert.equal(falhas, 1);
});

test("os recados sobre a tela só vão ao app que tem a função (T12)", () => {
  const recados = [{ id: "a", nome: "Bia", texto: "oi", x: 0, y: 1, apagando: false }];
  criarPonteDesktop(undefined).informarRecados(recados);
  criarPonteDesktop({ informarSala() {} }).informarRecados(recados);

  const chamadas = [];
  const ponte = criarPonteDesktop({ informarRecados: (lista) => chamadas.push(lista) });
  ponte.informarRecados(null);
  ponte.informarRecados(recados);
  assert.deepEqual(chamadas, [null, recados]);
});
