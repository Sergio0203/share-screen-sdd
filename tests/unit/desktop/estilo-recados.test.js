import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COR_DA_MARCA, COR_DO_CONTROLE } from "../../../desktop/src/logica/teste-da-janela.js";

const ler = (caminho) => readFileSync(new URL(`../../../${caminho}`, import.meta.url), "utf8");
const site = ler("public/estilos.css");
const app = ler("desktop/src/recados/recados.css");

// Transições da primeira regra com exatamente este seletor.
function transicoes(css, seletor) {
  const corpo = css.split(`\n${seletor} {`)[1].split("}")[0];
  return /transition:([^;]+);/.exec(corpo)[1].replace(/\s+/g, " ").trim();
}

test("o deslize e o fade na tela real têm os tempos do site", () => {
  for (const seletor of [".recado", ".recado.apagando"])
    assert.equal(transicoes(app, seletor), transicoes(site, seletor), seletor);
});

test("as cores do teste da janela são as que o app procura na captura", () => {
  for (const { r, g, b } of [COR_DO_CONTROLE, COR_DA_MARCA])
    assert.ok(app.includes(`rgb(${r} ${g} ${b})`), `rgb(${r} ${g} ${b})`);
});
