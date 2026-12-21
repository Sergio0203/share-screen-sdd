import { test } from "node:test";
import assert from "node:assert/strict";
import { podeCompartilharSom } from "../../../desktop/src/logica/captura.js";
import {
  alvoDoSom,
  criarSomPendente,
  hwndDaFonte,
  regraDoSomWindows,
} from "../../../desktop/src/logica/som-windows.js";

const PADRAO = { permitido: true, modo: "processo", buildMinimo: 19041 };

test("sem variável, o som vai por processo a partir do Windows 10 2004", () => {
  assert.deepEqual(regraDoSomWindows(undefined), PADRAO);
  assert.deepEqual(regraDoSomWindows("processo"), PADRAO);
});

test("a variável escolhe o plano B ou desliga o som", () => {
  assert.deepEqual(regraDoSomWindows("loopback"), { ...PADRAO, modo: "loopback" });
  assert.deepEqual(regraDoSomWindows("nenhum"), {
    permitido: false,
    modo: "nenhum",
    buildMinimo: 0,
  });
});

test("valor desconhecido na variável fica no padrão", () => {
  assert.deepEqual(regraDoSomWindows("loopbackWithMute"), PADRAO);
  assert.deepEqual(regraDoSomWindows(""), PADRAO);
});

test("a regra padrão só oferece o som a partir do build 19041", () => {
  const regra = regraDoSomWindows(undefined);
  const pode = (versaoSistema) =>
    podeCompartilharSom({ plataforma: "win32", versaoSistema, regra });
  assert.equal(pode("10.0.19041"), true);
  assert.equal(pode("10.0.19045"), true);
  assert.equal(pode("10.0.22631"), true);
  assert.equal(pode("10.0.18363"), false);
  assert.equal(pode("6.3.9600"), false);
  assert.equal(podeCompartilharSom({ plataforma: "linux", versaoSistema: "6.8.0", regra }), false);
});

test("o HWND sai do id da janela do desktopCapturer", () => {
  assert.equal(hwndDaFonte("window:132456:0"), 132456);
  assert.equal(hwndDaFonte("window:65800:1"), 65800);
});

test("ids que não são de janela não têm HWND", () => {
  for (const id of ["screen:0:0", "window:abc:0", "window::0", "", undefined, "window:0:0"]) {
    assert.equal(hwndDaFonte(id), null, String(id));
  }
});

test("tela inteira: o som do computador sem a árvore do Telão", () => {
  assert.deepEqual(alvoDoSom({ idFonte: "screen:1:0", pidDoApp: 4100, pidDaJanela: null }), {
    modo: "excluir",
    pid: 4100,
  });
});

test("janela: só o som do programa dono dela", () => {
  assert.deepEqual(alvoDoSom({ idFonte: "window:132456:0", pidDoApp: 4100, pidDaJanela: 7720 }), {
    modo: "incluir",
    pid: 7720,
  });
});

test("janela sem PID, ou do próprio Telão, ou fonte desconhecida: sem alvo", () => {
  for (const pidDaJanela of [null, 0, -1, 1.5, undefined, 4100]) {
    assert.equal(alvoDoSom({ idFonte: "window:1:0", pidDoApp: 4100, pidDaJanela }), null);
  }
  assert.equal(alvoDoSom({ idFonte: "tab:1", pidDoApp: 4100, pidDaJanela: 7720 }), null);
});

test("o som pendente é entregue uma vez só", () => {
  const pendente = criarSomPendente();
  const alvo = { modo: "incluir", pid: 7720 };
  pendente.guardar(alvo);
  assert.equal(pendente.retirar(), alvo);
  assert.equal(pendente.retirar(), null);
});

test("um pedido novo descarta o som que o anterior deixou e a página nunca pediu", () => {
  const pendente = criarSomPendente();
  // 1º pedido: som marcado, mas o getDisplayMedia falhou depois do seletor (ex.: NotReadableError).
  pendente.guardar({ modo: "excluir", pid: 4100 });
  // 2º pedido: o tratador começa descartando; a pessoa desmarcou o som, nada é guardado.
  pendente.descartar();
  assert.equal(pendente.retirar(), null);
});
