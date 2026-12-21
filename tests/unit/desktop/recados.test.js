import { test } from "node:test";
import assert from "node:assert/strict";
import {
  opacidadeDosRecados,
  suportaRecadosNaTela,
  validarRecados,
} from "../../../desktop/src/logica/recados.js";

const noWindows = (versaoSistema) =>
  suportaRecadosNaTela({ plataforma: "win32", versaoSistema, ambiente: {} });
const noLinux = (ambiente) =>
  suportaRecadosNaTela({ plataforma: "linux", versaoSistema: "6.8.0", ambiente });

test("no Windows, só a partir do 10 versão 2004 (build 19041)", () => {
  for (const versao of ["10.0.19041", "10.0.19045", "10.0.22631"])
    assert.equal(noWindows(versao), true, versao);
  for (const versao of ["10.0.18363", "6.1.7601", "", undefined, "abc", "10.0"])
    assert.equal(noWindows(versao), false, String(versao));
});

test("no Linux, só numa sessão X11 de verdade", () => {
  assert.equal(noLinux({ DISPLAY: ":0", XDG_SESSION_TYPE: "x11" }), true);
  assert.equal(noLinux({ DISPLAY: ":0", XDG_SESSION_TYPE: "tty" }), true);
  assert.equal(noLinux({ DISPLAY: ":0" }), true);
  assert.equal(noLinux({ DISPLAY: ":0", XDG_SESSION_TYPE: "wayland" }), false);
  assert.equal(noLinux({ DISPLAY: ":0", WAYLAND_DISPLAY: "wayland-0" }), false);
  assert.equal(noLinux({ XDG_SESSION_TYPE: "x11" }), false);
});

test("nos outros sistemas, não", () => {
  const macos = { plataforma: "darwin", versaoSistema: "25.2.0", ambiente: { DISPLAY: ":0" } };
  assert.equal(suportaRecadosNaTela(macos), false);
});

const recado = (dados = {}) => ({
  id: "r1",
  nome: "Bia",
  texto: "oi",
  x: 0.5,
  y: 0.5,
  apagando: false,
  ...dados,
});

test("null passa como null; o que não é lista, ou é longo demais, é ignorado", () => {
  assert.equal(validarRecados(null), null);
  for (const entrada of [undefined, "oi", 3, {}, { length: 1 }])
    assert.equal(validarRecados(entrada), undefined);
  const lista = (quantidade) =>
    Array.from({ length: quantidade }, (_, indice) => recado({ id: `r${indice}` }));
  assert.equal(validarRecados(lista(6)).length, 6);
  assert.equal(validarRecados(lista(7)), undefined);
});

test("recados válidos ficam na ordem, só com os campos do contrato e o texto intacto", () => {
  const entrada = [
    recado({ autor: "x", texto: "<b>oi</b>" }),
    recado({ id: "r2", x: 0, y: 1, apagando: true }),
  ];
  assert.deepEqual(validarRecados(entrada), [
    recado({ texto: "<b>oi</b>" }),
    recado({ id: "r2", x: 0, y: 1, apagando: true }),
  ]);
});

test("cada item com campo inválido é descartado, sem derrubar os outros", () => {
  const invalidos = [
    null,
    "oi",
    recado({ id: "" }),
    recado({ id: "a".repeat(65) }),
    recado({ id: 5 }),
    recado({ nome: "" }),
    recado({ nome: "a".repeat(201) }),
    recado({ nome: null }),
    recado({ texto: "" }),
    recado({ texto: " \n" }),
    recado({ texto: "a".repeat(2001) }),
    recado({ texto: {} }),
    recado({ x: -0.01 }),
    recado({ x: 1.01 }),
    recado({ x: NaN }),
    recado({ y: "0.5" }),
    recado({ y: Infinity }),
    recado({ apagando: 1 }),
    recado({ apagando: undefined }),
  ];
  const valido = recado({ id: "valido" });
  for (const invalido of invalidos)
    assert.deepEqual(validarRecados([invalido, valido]), [valido], JSON.stringify(invalido));
});

test("um id repetido vale só na primeira vez", () => {
  assert.deepEqual(validarRecados([recado(), recado({ texto: "de novo" })]), [recado()]);
});

test("o contorno da opacidade só vale entre 0 e 1; ausente ou inválido, não há contorno", () => {
  assert.equal(opacidadeDosRecados("0.99"), 0.99);
  for (const valor of [undefined, "", "0", "1", "2", "-1", "abc"])
    assert.equal(opacidadeDosRecados(valor), null, String(valor));
});
