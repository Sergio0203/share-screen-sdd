import { test } from "node:test";
import assert from "node:assert/strict";
import {
  deveMostrarErro,
  enderecoDaPaginaDeErro,
} from "../../../desktop/src/logica/carregamento.js";

test("erro de rede no frame principal mostra a página de erro", () => {
  for (const codigo of [-106, -105, -102, -118, -7]) {
    assert.equal(deveMostrarErro({ codigo, framePrincipal: true }), true, String(codigo));
  }
});

test("navegação cancelada e erros fora do frame principal não mostram erro", () => {
  assert.equal(deveMostrarErro({ codigo: -3, framePrincipal: true }), false);
  assert.equal(deveMostrarErro({ codigo: -106, framePrincipal: false }), false);
  assert.equal(deveMostrarErro({ codigo: -3, framePrincipal: false }), false);
});

test("a página de erro recebe site, texto e botão codificados na query", () => {
  const busca = enderecoDaPaginaDeErro({
    enderecoSite: "https://share.sergiocesarjr.com.br",
    texto: "Não foi possível abrir o Telão. Verifique sua internet & tente de novo.",
    botao: "Tentar de novo",
  });
  const parametros = new URLSearchParams(busca);
  assert.equal(parametros.get("site"), "https://share.sergiocesarjr.com.br");
  assert.equal(
    parametros.get("texto"),
    "Não foi possível abrir o Telão. Verifique sua internet & tente de novo.",
  );
  assert.equal(parametros.get("botao"), "Tentar de novo");
  assert.ok(!busca.includes(" "));
});
