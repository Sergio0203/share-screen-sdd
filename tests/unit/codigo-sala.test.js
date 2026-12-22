import { test } from "node:test";
import assert from "node:assert/strict";
import {
  codigoValido,
  formatarCodigo,
  interpretarEntrada,
  lerCodigo,
  motivoDaResposta,
  soletrarCodigo,
} from "../../public/js/codigo-sala.js";

const SITE = "https://telao.exemplo.com";
const LINK_ANTIGO = "AbCdEfGhIjKlMnOpQr_-12";

test("codigoValido aceita só a forma canônica", () => {
  assert.equal(codigoValido("K7M4PQ"), true);
  for (const valor of [
    "k7m4pq",
    "K7M-4PQ",
    "K7M4P",
    "K7M4PQR",
    "K7M4P0",
    "K7M4PO",
    "K7M4P1",
    "K7M4PA",
    "K7M4PQ\n",
    LINK_ANTIGO,
    "",
    undefined,
    null,
    123456,
  ]) {
    assert.equal(codigoValido(valor), false, String(valor));
  }
});

test("lerCodigo ignora maiúsculas, espaços, traços e marcas invisíveis", () => {
  for (const texto of [
    "K7M4PQ",
    "k7m-4pq",
    "K7M 4PQ",
    "  k7m4pq  ",
    "K7M–4PQ",
    "K7M—4PQ",
    "\u200eK7M\u200b-4PQ\u200e",
    "K7M\u00a04PQ\n",
  ]) {
    assert.equal(lerCodigo(texto), "K7M4PQ", JSON.stringify(texto));
  }
});

test("lerCodigo devolve null para o que não é código", () => {
  for (const texto of ["", "K7M", "K7M-4P0", "K7M-4PQR", LINK_ANTIGO, undefined, null, 123456]) {
    assert.equal(lerCodigo(texto), null, String(texto));
  }
});

test("formatarCodigo e soletrarCodigo", () => {
  assert.equal(formatarCodigo("K7M4PQ"), "K7M-4PQ");
  assert.equal(soletrarCodigo("K7M4PQ"), "K 7 M 4 P Q");
});

test("interpretarEntrada lê o código em qualquer escrita", () => {
  for (const texto of ["K7M4PQ", "k7m-4pq", "K7M 4PQ", " k7m4pq "]) {
    assert.deepEqual(interpretarEntrada(texto, SITE), { codigo: "K7M4PQ" }, texto);
  }
});

test("interpretarEntrada lê o link de uma sala do site", () => {
  for (const texto of [
    `${SITE}/sala/K7M4PQ`,
    `  ${SITE}/sala/K7M4PQ  `,
    "http://telao.exemplo.com/sala/K7M4PQ",
    "telao.exemplo.com/sala/K7M4PQ",
    `${SITE}/sala/K7M4PQ/`,
    `${SITE}/sala/K7M4PQ?x=1#y`,
    `${SITE}/sala/k7m-4pq`,
    "HTTPS://TELAO.EXEMPLO.COM/sala/K7M4PQ",
  ]) {
    assert.deepEqual(interpretarEntrada(texto, SITE), { codigo: "K7M4PQ" }, texto);
  }
  for (const texto of ["http://localhost:3000/sala/K7M4PQ", "localhost:3000/sala/K7M4PQ"]) {
    assert.deepEqual(interpretarEntrada(texto, "http://localhost:3000"), { codigo: "K7M4PQ" });
  }
});

test("interpretarEntrada recusa links que não são de uma sala do site", () => {
  for (const texto of [
    "https://exemplo.com/sala/K7M4PQ",
    "https://outro.telao.exemplo.com/sala/K7M4PQ",
    "https://telao.exemplo.com:8080/sala/K7M4PQ",
    `${SITE}/`,
    `${SITE}/sala/`,
    `${SITE}/sala/K7M4PQ/extra`,
    `${SITE}/sala/K7M4P0`,
    "https://",
    "K7M/4PQ",
  ]) {
    assert.deepEqual(interpretarEntrada(texto, SITE), { erro: "link" }, texto);
  }
});

test("interpretarEntrada: link antigo é de uma sala que não existe mais", () => {
  assert.deepEqual(interpretarEntrada(`${SITE}/sala/${LINK_ANTIGO}`, SITE), {
    erro: "inexistente",
  });
});

test("interpretarEntrada diz o que há de errado no código", () => {
  for (const texto of ["", "   ", "\u200b", "-"]) {
    assert.deepEqual(interpretarEntrada(texto, SITE), { erro: "vazio" }, JSON.stringify(texto));
  }
  for (const texto of ["K7M", "K7M-4PQR"]) {
    assert.deepEqual(interpretarEntrada(texto, SITE), { erro: "tamanho" }, texto);
  }
  // Caractere proibido vem antes do tamanho: é a pista mais útil.
  for (const texto of ["K7M-4P0", "K7M-4PO", "OLA", "K7M4PQ!", "K7M4PÇ"]) {
    assert.deepEqual(interpretarEntrada(texto, SITE), { erro: "caracteres" }, texto);
  }
});

test("motivoDaResposta diz por que não dá para entrar", () => {
  assert.equal(motivoDaResposta({ status: 200, cheia: false }), null);
  assert.equal(motivoDaResposta({ status: 200, cheia: true }), "cheia");
  assert.equal(motivoDaResposta({ status: 404 }), "inexistente");
  assert.equal(motivoDaResposta({ status: 429 }), "muitas");
  // 0: sem resposta (sem internet, por exemplo).
  for (const status of [0, 500, 502, 503]) {
    assert.equal(motivoDaResposta({ status }), "falha", String(status));
  }
});
