import { test } from "node:test";
import assert from "node:assert/strict";
import { enderecoDoCliente } from "../../src/endereco.js";

const PROXY = "10.0.1.2";

function requisicao(remoteAddress, encaminhado) {
  const headers = encaminhado === undefined ? {} : { "x-forwarded-for": encaminhado };
  return { headers, socket: { remoteAddress } };
}

test("atrás do proxy, vale o endereço que ele escreveu", () => {
  assert.equal(enderecoDoCliente(requisicao(PROXY, "203.0.113.5")), "203.0.113.5");
});

test("só o último item vale: os anteriores podem ter sido forjados", () => {
  assert.equal(enderecoDoCliente(requisicao(PROXY, "1.2.3.4, 5.6.7.8")), "5.6.7.8");
  assert.equal(enderecoDoCliente(requisicao(PROXY, "lixo,1.2.3.4 ,5.6.7.8 ")), "5.6.7.8");
});

test("quem se liga direto de um endereço público não escolhe o próprio endereço", () => {
  assert.equal(enderecoDoCliente(requisicao("198.51.100.7", "1.2.3.4")), "198.51.100.7");
  assert.equal(enderecoDoCliente(requisicao("::ffff:198.51.100.7", "1.2.3.4")), "198.51.100.7");
  assert.equal(enderecoDoCliente(requisicao("2001:db8::7", "1.2.3.4")), "2001:db8::7");
});

test("sem cabeçalho, ou com um inválido, vale o endereço da conexão", () => {
  for (const encaminhado of [undefined, "", "  ", "lixo", "1.2.3.4, lixo", "1.2.3.4,"]) {
    assert.equal(enderecoDoCliente(requisicao(PROXY, encaminhado)), PROXY, encaminhado);
  }
});

test("IPv4 escrito como IPv6 é o mesmo endereço", () => {
  assert.equal(enderecoDoCliente(requisicao("::ffff:10.0.1.2", "203.0.113.5")), "203.0.113.5");
  assert.equal(enderecoDoCliente(requisicao(PROXY, "::ffff:203.0.113.5")), "203.0.113.5");
  assert.equal(enderecoDoCliente(requisicao("::ffff:10.0.1.2")), PROXY);
});

test("aceita IPv6 no cabeçalho", () => {
  assert.equal(enderecoDoCliente(requisicao(PROXY, "2001:db8::1")), "2001:db8::1");
});

test("toda faixa privada ou local conta como o proxy; fora delas, não", () => {
  for (const privado of [
    "10.255.0.1",
    "172.16.0.1",
    "172.31.255.1",
    "192.168.1.1",
    "127.0.0.1",
    "::1",
    "fd00::1",
  ]) {
    assert.equal(enderecoDoCliente(requisicao(privado, "203.0.113.5")), "203.0.113.5", privado);
  }
  for (const publico of ["172.32.0.1", "192.169.0.1", "11.0.0.1", "2001:db8::1"]) {
    assert.equal(enderecoDoCliente(requisicao(publico, "203.0.113.5")), publico);
  }
});

test("conexão que já caiu, sem endereço, não derruba o servidor", () => {
  assert.equal(enderecoDoCliente(requisicao(undefined)), "");
});
