import { test } from "node:test";
import assert from "node:assert/strict";
import { caminhoDaSala, ehDoSite } from "../../../desktop/src/logica/link-sala.js";

const SITE = "https://share.sergiocesarjr.com.br";
const ID = "AbCdEfGhIjKlMnOpQr_-12";

test("aceita o link de uma sala do site e devolve só o caminho", () => {
  assert.equal(caminhoDaSala(`${SITE}/sala/${ID}`, SITE), `/sala/${ID}`);
  assert.equal(caminhoDaSala(`  ${SITE}/sala/${ID}  `, SITE), `/sala/${ID}`);
  assert.equal(caminhoDaSala(`${SITE}/sala/${ID}/`, SITE), `/sala/${ID}`);
  assert.equal(caminhoDaSala(`${SITE}/sala/${ID}?x=1#y`, SITE), `/sala/${ID}`);
});

test("recusa links de outra origem", () => {
  assert.equal(caminhoDaSala(`https://exemplo.com/sala/${ID}`, SITE), null);
  assert.equal(caminhoDaSala(`http://share.sergiocesarjr.com.br/sala/${ID}`, SITE), null);
  assert.equal(caminhoDaSala(`https://outro.sergiocesarjr.com.br/sala/${ID}`, SITE), null);
});

test("recusa ids e caminhos fora do formato de sala", () => {
  for (const caminho of [
    `/sala/${ID.slice(1)}`,
    `/sala/${ID}x`,
    `/sala/${ID.slice(1)}!`,
    "/",
    "/sala/",
    `/sala/${ID}/extra`,
  ]) {
    assert.equal(caminhoDaSala(`${SITE}${caminho}`, SITE), null, caminho);
  }
});

test("recusa texto vazio, que não é URL ou que não é texto", () => {
  for (const texto of ["", "   ", "oi, entra aí", ID, null, undefined, 42]) {
    assert.equal(caminhoDaSala(texto, SITE), null);
  }
});

test("ehDoSite aceita qualquer caminho da mesma origem e recusa o resto", () => {
  assert.equal(ehDoSite(`${SITE}/`, SITE), true);
  assert.equal(ehDoSite(`${SITE}/sala/${ID}`, SITE), true);
  assert.equal(ehDoSite("https://livekit.io", SITE), false);
  assert.equal(ehDoSite("http://share.sergiocesarjr.com.br/", SITE), false);
  assert.equal(ehDoSite("file:///C:/erro.html", SITE), false);
  assert.equal(ehDoSite("não é url", SITE), false);
  assert.equal(ehDoSite(undefined, SITE), false);
});
