import { test } from "node:test";
import assert from "node:assert/strict";
import {
  podeCompartilharSom,
  respostaDaCaptura,
  respostaDoSeletorDoSistema,
  usarSeletorDoSistema,
} from "../../../desktop/src/logica/captura.js";

// As duas saídas da decisão D1 (research §4): a regra recebe o ajuste de config.js.
const SOM_LIBERADO = { permitido: true, audio: "loopback", buildMinimo: 0 };
const SOM_BLOQUEADO = { permitido: false, audio: "loopback", buildMinimo: 0 };

test("no Linux o som nunca é permitido", () => {
  assert.equal(
    podeCompartilharSom({ plataforma: "linux", versaoSistema: "6.8.0", regra: SOM_LIBERADO }),
    false,
  );
});

test("no Windows o som segue o ajuste de config.js (resultado do T012)", () => {
  assert.equal(
    podeCompartilharSom({ plataforma: "win32", versaoSistema: "10.0.22631", regra: SOM_LIBERADO }),
    true,
  );
  assert.equal(
    podeCompartilharSom({ plataforma: "win32", versaoSistema: "10.0.22631", regra: SOM_BLOQUEADO }),
    false,
  );
});

test("no Windows o som pode exigir um build mínimo", () => {
  const regra = { ...SOM_LIBERADO, buildMinimo: 22000 };
  assert.equal(
    podeCompartilharSom({ plataforma: "win32", versaoSistema: "10.0.19045", regra }),
    false,
  );
  assert.equal(
    podeCompartilharSom({ plataforma: "win32", versaoSistema: "10.0.22631", regra }),
    true,
  );
  assert.equal(
    podeCompartilharSom({ plataforma: "win32", versaoSistema: "estranho", regra }),
    false,
  );
});

test("cancelar a escolha não compartilha nada", () => {
  assert.deepEqual(respostaDaCaptura({ plataforma: "win32", somPermitido: true, escolha: null }), {
    cancelar: true,
  });
});

test("com som só no Windows, quando permitido e marcado", () => {
  const comSom = { id: "screen:0:0", comSom: true };
  const semSom = { id: "screen:0:0", comSom: false };
  assert.deepEqual(
    respostaDaCaptura({ plataforma: "win32", somPermitido: true, escolha: comSom }),
    {
      id: "screen:0:0",
      comSom: true,
    },
  );
  assert.deepEqual(
    respostaDaCaptura({ plataforma: "win32", somPermitido: true, escolha: semSom }),
    {
      id: "screen:0:0",
      comSom: false,
    },
  );
  assert.deepEqual(
    respostaDaCaptura({ plataforma: "win32", somPermitido: false, escolha: comSom }),
    {
      id: "screen:0:0",
      comSom: false,
    },
  );
  assert.deepEqual(
    respostaDaCaptura({ plataforma: "linux", somPermitido: true, escolha: comSom }),
    {
      id: "screen:0:0",
      comSom: false,
    },
  );
});

// ---------- Linux: portal do Wayland ou X11 (T15 research §3) ----------

const usarSistema = (ambiente, plataforma = "linux") =>
  usarSeletorDoSistema({ plataforma, ambiente });

test("o seletor do sistema é usado só onde o Chromium usa o portal do Wayland", () => {
  const wayland = { XDG_SESSION_TYPE: "wayland", WAYLAND_DISPLAY: "wayland-0" };
  assert.equal(usarSistema(wayland), true);
  // No XWayland também há DISPLAY, e o portal continua valendo.
  assert.equal(usarSistema({ ...wayland, DISPLAY: ":0" }), true);
  assert.equal(usarSistema(wayland, "win32"), false);
  assert.equal(usarSistema({ XDG_SESSION_TYPE: "x11", DISPLAY: ":0" }), false);
  assert.equal(usarSistema({}), false);
});

test("sessão Wayland sem WAYLAND_DISPLAY captura pelo X11: a escolha é no seletor do Telão", () => {
  assert.equal(usarSistema({ XDG_SESSION_TYPE: "wayland", DISPLAY: ":0" }), false);
});

test("a fonte que o portal devolveu é compartilhada, seja tela ou janela", () => {
  // Pedindo telas e janelas, o Electron devolve as duas como "window"; o ":s" é a marca do portal.
  for (const id of ["window:1:0:s", "screen:1:0:s"]) {
    assert.deepEqual(respostaDoSeletorDoSistema([{ id }]), { usar: "fonte", fonte: { id } });
  }
});

test("seletor do sistema sem fonte não compartilha nada", () => {
  assert.deepEqual(respostaDoSeletorDoSistema([]), { usar: "cancelar" });
});

test("fonte que ninguém escolheu abre o seletor do Telão, mesmo com um monitor só", () => {
  const casos = [
    ["screen:65:0"],
    ["window:44040195:0"],
    ["screen:65:0", "screen:66:0"],
    ["screen:65:0", "window:44040195:0"],
  ];
  for (const ids of casos) {
    const fontes = ids.map((id) => ({ id }));
    assert.deepEqual(respostaDoSeletorDoSistema(fontes), { usar: "seletorDoTelao" }, String(ids));
  }
});
