import { test } from "node:test";
import assert from "node:assert/strict";
import { agruparFontes } from "../../../desktop/src/logica/fontes.js";
import { TEXTOS } from "../../../desktop/src/textos.js";

function fonte(id, name, { thumbnailVazia = false, icone = null } = {}) {
  return { id, name, thumbnailVazia, miniatura: `data:${id}`, icone };
}

test("separa telas e janelas, na ordem recebida", () => {
  const { telas, janelas } = agruparFontes(
    [
      fonte("window:2:0", "Jogo"),
      fonte("screen:0:0", "Entire screen"),
      fonte("window:5:0", "Navegador"),
    ],
    "window:99:0",
  );
  assert.deepEqual(
    telas.map((item) => item.id),
    ["screen:0:0"],
  );
  assert.deepEqual(
    janelas.map((item) => item.nome),
    ["Jogo", "Navegador"],
  );
});

test("uma tela só se chama 'Tela inteira'; várias são numeradas", () => {
  const uma = agruparFontes([fonte("screen:0:0", "Screen 1")], null);
  assert.equal(uma.telas[0].nome, TEXTOS.telaInteira);

  const varias = agruparFontes(
    [fonte("screen:0:0", "Screen 1"), fonte("screen:1:0", "Screen 2")],
    null,
  );
  assert.deepEqual(
    varias.telas.map((item) => item.nome),
    [TEXTOS.telaNumero(1), TEXTOS.telaNumero(2)],
  );
});

test("a janela do próprio Telão e janelas sem nome ficam de fora", () => {
  const { janelas } = agruparFontes(
    [fonte("window:1:0", "Telão"), fonte("window:2:0", ""), fonte("window:3:0", "Editor")],
    "window:1:0",
  );
  assert.deepEqual(
    janelas.map((item) => item.id),
    ["window:3:0"],
  );
});

test("janela minimizada fica sem miniatura e mantém o ícone", () => {
  const { janelas } = agruparFontes(
    [fonte("window:7:0", "Planilha", { thumbnailVazia: true, icone: "data:icone" })],
    null,
  );
  assert.deepEqual(janelas[0], {
    id: "window:7:0",
    nome: "Planilha",
    miniatura: null,
    icone: "data:icone",
  });
});

test("sem janelas, o grupo de janelas vem vazio", () => {
  const { telas, janelas } = agruparFontes([fonte("screen:0:0", "Screen 1")], null);
  assert.equal(telas.length, 1);
  assert.deepEqual(janelas, []);
});
