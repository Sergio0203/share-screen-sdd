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

test("o seletor do sistema é usado só no Linux com Wayland", () => {
  assert.equal(usarSeletorDoSistema({ plataforma: "linux", tipoSessao: "wayland" }), true);
  assert.equal(usarSeletorDoSistema({ plataforma: "linux", tipoSessao: "x11" }), false);
  assert.equal(usarSeletorDoSistema({ plataforma: "linux", tipoSessao: undefined }), false);
  assert.equal(usarSeletorDoSistema({ plataforma: "win32", tipoSessao: "wayland" }), false);
});

test("o seletor do sistema compartilha a fonte única que o portal devolveu", () => {
  const tela = { id: "screen:1:0" };
  assert.deepEqual(respostaDoSeletorDoSistema([tela]), { usar: "fonte", fonte: tela });
});

test("seletor do sistema sem fonte não compartilha nada", () => {
  assert.deepEqual(respostaDoSeletorDoSistema([]), { usar: "cancelar" });
});

test("várias fontes sem o portal (XWayland) abrem o seletor do Telão", () => {
  assert.deepEqual(respostaDoSeletorDoSistema([{ id: "screen:0:0" }, { id: "screen:1:0" }]), {
    usar: "seletorDoTelao",
  });
});
