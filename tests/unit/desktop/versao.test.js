import { test } from "node:test";
import assert from "node:assert/strict";
import { versaoMaisNova } from "../../../desktop/src/logica/versao.js";

test("avisa quando a release é mais nova que a versão instalada", () => {
  assert.equal(versaoMaisNova("1.0.0", "desktop-v1.0.1"), true);
  assert.equal(versaoMaisNova("1.0.0", "desktop-v1.1.0"), true);
  assert.equal(versaoMaisNova("1.9.0", "desktop-v1.10.0"), true);
  assert.equal(versaoMaisNova("1.0.0", "desktop-v2.0.0"), true);
});

test("não avisa para a mesma versão ou uma menor", () => {
  assert.equal(versaoMaisNova("1.2.0", "desktop-v1.2.0"), false);
  assert.equal(versaoMaisNova("1.2.0", "desktop-v1.1.9"), false);
  assert.equal(versaoMaisNova("2.0.0", "desktop-v1.99.99"), false);
});

test("ignora tags fora do formato desktop-vX.Y.Z", () => {
  for (const tag of ["v1.2.0", "desktop-v1.2", "desktop-v1.2.0-beta.1", null, undefined, 3]) {
    assert.equal(versaoMaisNova("1.0.0", tag), false, String(tag));
  }
});
