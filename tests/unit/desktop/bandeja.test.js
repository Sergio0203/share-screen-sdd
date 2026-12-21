import { test } from "node:test";
import assert from "node:assert/strict";
import { estadoDaBandeja, temBandeja } from "../../../desktop/src/logica/bandeja.js";
import { TEXTOS } from "../../../desktop/src/textos.js";

const acoes = (menu) => menu.map((item) => (item.separador ? "separador" : item.acao));

test("fora de sala: ícone de fora, dica com o nome e menu sem microfone", () => {
  const estado = estadoDaBandeja({ naSala: false, microfone: false });
  assert.equal(estado.icone, "bandeja-fora.png");
  assert.equal(estado.dica, TEXTOS.dicaBandejaFora);
  assert.deepEqual(acoes(estado.menu), ["abrir", "entrarPeloLink", "separador", "sair"]);
  assert.deepEqual(
    estado.menu.filter((item) => !item.separador).map((item) => item.texto),
    [TEXTOS.abrirTelao, TEXTOS.entrarPeloLink, TEXTOS.sair],
  );
});

test("numa sala com o microfone ligado: o menu oferece desligar", () => {
  const estado = estadoDaBandeja({ naSala: true, microfone: true });
  assert.equal(estado.icone, "bandeja-microfone-ligado.png");
  assert.equal(estado.dica, TEXTOS.dicaBandejaLigado);
  assert.deepEqual(acoes(estado.menu), [
    "abrir",
    "entrarPeloLink",
    "desligarMicrofone",
    "separador",
    "sair",
  ]);
  assert.equal(estado.menu[2].texto, TEXTOS.desligarMicrofone);
});

test("numa sala com o microfone desligado: o menu oferece ligar", () => {
  const estado = estadoDaBandeja({ naSala: true, microfone: false });
  assert.equal(estado.icone, "bandeja-microfone-desligado.png");
  assert.equal(estado.dica, TEXTOS.dicaBandejaDesligado);
  assert.deepEqual(acoes(estado.menu), [
    "abrir",
    "entrarPeloLink",
    "ligarMicrofone",
    "separador",
    "sair",
  ]);
  assert.equal(estado.menu[2].texto, TEXTOS.ligarMicrofone);
});

test("o Windows sempre tem bandeja", () => {
  assert.equal(temBandeja({ plataforma: "win32", ambiente: undefined }), true);
});

test("no Linux, só o GNOME puro fica sem bandeja", () => {
  assert.equal(temBandeja({ plataforma: "linux", ambiente: "GNOME" }), false);
  for (const ambiente of ["ubuntu:GNOME", "KDE", "X-Cinnamon", "XFCE", "", undefined]) {
    assert.equal(temBandeja({ plataforma: "linux", ambiente }), true, String(ambiente));
  }
});

test("com suporte, a opção dos recados sobre a tela vem antes de Sair, dentro e fora de sala", () => {
  for (const estado of [
    { naSala: false, microfone: false },
    { naSala: true, microfone: true },
  ]) {
    const semOpcao = estadoDaBandeja({ ...estado, recados: null }).menu;
    assert.deepEqual(semOpcao, estadoDaBandeja(estado).menu);
    for (const recados of [true, false]) {
      const { menu } = estadoDaBandeja({ ...estado, recados });
      assert.deepEqual(menu, [
        ...semOpcao.slice(0, -2),
        { acao: "alternarRecados", texto: TEXTOS.recadosSobreATela, marcado: recados },
        ...semOpcao.slice(-2),
      ]);
    }
  }
});
