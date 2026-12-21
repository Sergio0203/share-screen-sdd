import { test } from "node:test";
import assert from "node:assert/strict";
import { criarVolumes, mudancaDeVolumePermitida, somPara } from "../../public/js/volumes.js";

function novosVolumes(gravado) {
  const gravacoes = [];
  const volumes = criarVolumes({ ler: () => gravado, salvar: (texto) => gravacoes.push(texto) });
  return { volumes, gravacoes };
}

test("quem nunca foi ajustado fica em 100, sem silêncio", () => {
  const { volumes, gravacoes } = novosVolumes();
  assert.deepEqual(volumes.de("transmissao", "Ana"), { volume: 100, mudo: false });
  assert.deepEqual(gravacoes, []);
});

test("transmissão e voz do mesmo nome, e nomes diferentes, são independentes", () => {
  const { volumes } = novosVolumes();
  volumes.mudarVolume("transmissao", "Ana", 30);
  volumes.mudarVolume("voz", "__proto__", 40);
  volumes.alternarMudo("voz", "Bruno");
  assert.deepEqual(volumes.de("transmissao", "Ana"), { volume: 30, mudo: false });
  assert.deepEqual(volumes.de("voz", "Ana"), { volume: 100, mudo: false });
  assert.deepEqual(volumes.de("voz", "__proto__"), { volume: 40, mudo: false });
  assert.deepEqual(volumes.de("voz", "constructor"), { volume: 100, mudo: false });
  assert.deepEqual(volumes.de("voz", "Bruno"), { volume: 100, mudo: true });
  assert.deepEqual(volumes.de("transmissao", "Bruno"), { volume: 100, mudo: false });
});

test("durante o arraste o volume vale na hora, mas não é gravado", () => {
  const { volumes, gravacoes } = novosVolumes();
  volumes.experimentar("transmissao", "Ana", 45);
  assert.deepEqual(volumes.de("transmissao", "Ana"), { volume: 45, mudo: false });
  assert.deepEqual(gravacoes, []);
});

test("arrastar até 0 e soltar silencia; desfazer volta ao volume de antes do arraste", () => {
  const { volumes, gravacoes } = novosVolumes();
  volumes.mudarVolume("transmissao", "Ana", 60);
  volumes.experimentar("transmissao", "Ana", 5);
  volumes.experimentar("transmissao", "Ana", 0);
  assert.equal(volumes.de("transmissao", "Ana").mudo, true);
  volumes.mudarVolume("transmissao", "Ana", 0);
  assert.deepEqual(volumes.de("transmissao", "Ana"), { volume: 60, mudo: true });
  volumes.alternarMudo("transmissao", "Ana");
  assert.deepEqual(volumes.de("transmissao", "Ana"), { volume: 60, mudo: false });
  assert.equal(gravacoes.at(-1), '{"transmissao":[["Ana",60]],"voz":[]}');
});

test("mudar o volume de quem está silenciado desfaz o silêncio", () => {
  const { volumes } = novosVolumes();
  volumes.alternarMudo("voz", "Ana");
  volumes.experimentar("voz", "Ana", 20);
  assert.deepEqual(volumes.de("voz", "Ana"), { volume: 20, mudo: false });
  volumes.mudarVolume("voz", "Ana", 25);
  assert.deepEqual(volumes.de("voz", "Ana"), { volume: 25, mudo: false });
});

test("voltar a 100 tira o que estava gravado, e o silêncio nunca é gravado", () => {
  const { volumes, gravacoes } = novosVolumes();
  volumes.mudarVolume("transmissao", "Ana", 30);
  assert.equal(gravacoes.at(-1), '{"transmissao":[["Ana",30]],"voz":[]}');
  volumes.alternarMudo("transmissao", "Ana");
  volumes.mudarVolume("transmissao", "Ana", 100);
  assert.equal(gravacoes.at(-1), '{"transmissao":[],"voz":[]}');
});

test("o volume gravado volta; itens inválidos são ignorados sem perder os outros", () => {
  const { volumes } = novosVolumes(
    JSON.stringify({
      transmissao: [["Ana", 30], ["", 40], ["Bia", 0], ["Caio", 101], ["Davi", "50"], null, 7],
      voz: "texto",
      outro: [["Ana", 10]],
    }),
  );
  assert.equal(volumes.de("transmissao", "Ana").volume, 30);
  for (const nome of ["", "Bia", "Caio", "Davi"])
    assert.equal(volumes.de("transmissao", nome).volume, 100);
  assert.equal(volumes.de("voz", "Ana").volume, 100);
});

test("gravação ausente ou ilegível começa tudo em 100", () => {
  for (const gravado of [undefined, null, "", "{", "null", "[]", "3"])
    assert.equal(novosVolumes(gravado).volumes.de("voz", "Ana").volume, 100);
});

test("sem onde gravar, o volume vale enquanto a página está aberta", () => {
  const volumes = criarVolumes({ ler: () => undefined, salvar() {} });
  volumes.mudarVolume("voz", "Ana", 35);
  assert.equal(volumes.de("voz", "Ana").volume, 35);
});

test("aparelho que aceita o volume: pode ajustar", async () => {
  const permitida = await mudancaDeVolumePermitida({
    criarAudio: () => ({ volume: 1 }),
    esperar: async () => {},
  });
  assert.equal(permitida, true);
});

test("iPhone, que só desfaz o volume depois: não pode ajustar", async () => {
  const audio = { volume: 1 };
  const permitida = await mudancaDeVolumePermitida({
    criarAudio: () => audio,
    esperar: async () => {
      assert.equal(audio.volume, 0.5);
      audio.volume = 1;
    },
  });
  assert.equal(permitida, false);
});

// ---------- Som aplicado a cada <audio> ----------

const ana = { id: "a", nome: "Ana" };

function volumesDaAna() {
  const { volumes } = novosVolumes();
  volumes.mudarVolume("transmissao", "Ana", 30);
  volumes.mudarVolume("voz", "Ana", 80);
  return volumes;
}

test("a voz e a transmissão aberta usam cada uma o seu volume, de 0 a 1", () => {
  const volumes = volumesDaAna();
  assert.deepEqual(somPara({ tipo: "voz", pessoa: ana, idAberta: null, volumes }), {
    volume: 0.8,
    mudo: false,
  });
  assert.deepEqual(somPara({ tipo: "transmissao", pessoa: ana, idAberta: "a", volumes }), {
    volume: 0.3,
    mudo: false,
  });
});

test("silenciar a transmissão não silencia a voz da mesma pessoa, e vice-versa", () => {
  const volumes = volumesDaAna();
  volumes.alternarMudo("transmissao", "Ana");
  assert.equal(somPara({ tipo: "transmissao", pessoa: ana, idAberta: "a", volumes }).mudo, true);
  assert.equal(somPara({ tipo: "voz", pessoa: ana, idAberta: "a", volumes }).mudo, false);
  volumes.alternarMudo("transmissao", "Ana");
  volumes.alternarMudo("voz", "Ana");
  assert.equal(somPara({ tipo: "transmissao", pessoa: ana, idAberta: "a", volumes }).mudo, false);
  assert.equal(somPara({ tipo: "voz", pessoa: ana, idAberta: "a", volumes }).mudo, true);
});

test("transmissão que não é a aberta nunca toca", () => {
  const volumes = volumesDaAna();
  for (const idAberta of [null, "b"])
    assert.deepEqual(somPara({ tipo: "transmissao", pessoa: ana, idAberta, volumes }), {
      volume: 1,
      mudo: true,
    });
});

test("pessoa que ainda não está na lista: a voz toca, a transmissão não", () => {
  const { volumes } = novosVolumes();
  const pessoa = undefined;
  assert.deepEqual(somPara({ tipo: "voz", pessoa, idAberta: null, volumes }), {
    volume: 1,
    mudo: false,
  });
  assert.equal(somPara({ tipo: "transmissao", pessoa, idAberta: undefined, volumes }).mudo, true);
});
