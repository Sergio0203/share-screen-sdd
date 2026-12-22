import { test } from "node:test";
import assert from "node:assert/strict";
import { caminhoDaSala, ehDoSite } from "../../../desktop/src/logica/link-sala.js";
import { interpretarEntrada } from "../../../public/js/codigo-sala.js";

const SITE = "https://share.sergiocesarjr.com.br";
const CODIGO = "K7M4PQ";
const ID_ANTIGO = "AbCdEfGhIjKlMnOpQr_-12";

const ACEITOS = [
  // Código, em qualquer escrita
  "K7M4PQ",
  "K7M-4PQ",
  "k7m-4pq",
  "K7M 4PQ",
  "  k7m4pq  ",
  "K7M–4PQ",
  "\u200eK7M-4PQ",
  // Link
  `${SITE}/sala/${CODIGO}`,
  `  ${SITE}/sala/${CODIGO}  `,
  `${SITE}/sala/${CODIGO}/`,
  `${SITE}/sala/${CODIGO}?x=1#y`,
  `${SITE}/sala/k7m-4pq`,
  `http://share.sergiocesarjr.com.br/sala/${CODIGO}`,
  `share.sergiocesarjr.com.br/sala/${CODIGO}`,
];

const RECUSADOS = [
  "",
  "   ",
  "oi, entra aí",
  "K7M-4P",
  "K7M-4PQR",
  "K7M-4P0",
  "K7M/4PQ",
  ID_ANTIGO,
  `https://exemplo.com/sala/${CODIGO}`,
  `https://outro.sergiocesarjr.com.br/sala/${CODIGO}`,
  `${SITE}/`,
  `${SITE}/sala/`,
  `${SITE}/sala/${CODIGO}/extra`,
  `${SITE}/sala/${CODIGO}!`,
  // Salas de antes da T14: acabaram todas.
  `${SITE}/sala/${ID_ANTIGO}`,
];

test("aceita o código em qualquer escrita e o link de uma sala do site", () => {
  for (const texto of ACEITOS) {
    assert.equal(caminhoDaSala(texto, SITE), `/sala/${CODIGO}`, JSON.stringify(texto));
  }
});

test("recusa outro site, código mal escrito, id antigo e qualquer outro texto", () => {
  for (const texto of [...RECUSADOS, null, undefined, 42]) {
    assert.equal(caminhoDaSala(texto, SITE), null, JSON.stringify(texto));
  }
});

// O instalador só leva a pasta desktop/, então o app tem a própria cópia da regra.
test("o app e o site aceitam as mesmas entradas", () => {
  for (const texto of [...ACEITOS, ...RECUSADOS]) {
    const { codigo } = interpretarEntrada(texto, SITE);
    const esperado = codigo ? `/sala/${codigo}` : null;
    assert.equal(caminhoDaSala(texto, SITE), esperado, JSON.stringify(texto));
  }
});

test("ehDoSite aceita qualquer caminho da mesma origem e recusa o resto", () => {
  assert.equal(ehDoSite(`${SITE}/`, SITE), true);
  assert.equal(ehDoSite(`${SITE}/sala/${CODIGO}`, SITE), true);
  assert.equal(ehDoSite("https://livekit.io", SITE), false);
  assert.equal(ehDoSite("http://share.sergiocesarjr.com.br/", SITE), false);
  assert.equal(ehDoSite("file:///C:/erro.html", SITE), false);
  assert.equal(ehDoSite("não é url", SITE), false);
  assert.equal(ehDoSite(undefined, SITE), false);
});
