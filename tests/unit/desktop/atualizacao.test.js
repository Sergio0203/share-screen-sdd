import { test } from "node:test";
import assert from "node:assert/strict";
import {
  deveAvisarAtualizacao,
  modoDeAtualizacao,
} from "../../../desktop/src/logica/atualizacao.js";

test("Windows empacotado e AppImage se atualizam sozinhos", () => {
  assert.equal(modoDeAtualizacao({ plataforma: "win32", empacotado: true }), "automatica");
  assert.equal(
    modoDeAtualizacao({
      plataforma: "linux",
      empacotado: true,
      appImage: "/home/ana/Telao-1.1.0-Linux.AppImage",
    }),
    "automatica",
  );
});

test(".deb, outros sistemas e desenvolvimento ficam só no aviso", () => {
  assert.equal(modoDeAtualizacao({ plataforma: "linux", empacotado: true }), "aviso");
  assert.equal(modoDeAtualizacao({ plataforma: "linux", empacotado: true, appImage: "" }), "aviso");
  assert.equal(modoDeAtualizacao({ plataforma: "darwin", empacotado: true }), "aviso");
  assert.equal(modoDeAtualizacao({ plataforma: "win32", empacotado: false }), "aviso");
  assert.equal(
    modoDeAtualizacao({ plataforma: "linux", empacotado: false, appImage: "/tmp/x.AppImage" }),
    "aviso",
  );
});

test("pergunta com a versão baixada e a pessoa fora de uma sala", () => {
  assert.equal(
    deveAvisarAtualizacao({ versaoPronta: "1.1.1", versaoPerguntada: null, naSala: false }),
    true,
  );
});

test("numa sala, não pergunta: espera a pessoa sair", () => {
  assert.equal(
    deveAvisarAtualizacao({ versaoPronta: "1.1.1", versaoPerguntada: null, naSala: true }),
    false,
  );
});

test("pergunta uma vez por versão", () => {
  assert.equal(
    deveAvisarAtualizacao({ versaoPronta: "1.1.1", versaoPerguntada: "1.1.1", naSala: false }),
    false,
  );
  assert.equal(
    deveAvisarAtualizacao({ versaoPronta: "1.1.2", versaoPerguntada: "1.1.1", naSala: false }),
    true,
  );
});

test("sem versão baixada, não pergunta", () => {
  for (const versaoPronta of [null, undefined, ""]) {
    assert.equal(
      deveAvisarAtualizacao({ versaoPronta, versaoPerguntada: null, naSala: false }),
      false,
    );
  }
});
