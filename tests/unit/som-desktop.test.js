import { test } from "node:test";
import assert from "node:assert/strict";
import { criarSomDoDesktop, pcm16ParaCanais } from "../../public/js/som-desktop.js";

function pcm(...amostras) {
  return new Int16Array(amostras).buffer;
}

test("PCM intercalado vira um canal esquerdo e um direito entre -1 e 1", () => {
  const { esquerdo, direito } = pcm16ParaCanais(pcm(0, 32767, -32768, 16384));
  assert.deepEqual([...esquerdo], [0, -1]);
  assert.equal(direito.length, 2);
  assert.ok(Math.abs(direito[0] - 32767 / 32768) < 1e-9);
  assert.equal(direito[1], 0.5);
});

test("PCM vazio ou com quadro incompleto não quebra", () => {
  assert.equal(pcm16ParaCanais(new ArrayBuffer(0)).esquerdo.length, 0);
  // 3 amostras = 1 quadro completo + meia amostra de outro: só o quadro completo conta.
  const { esquerdo, direito } = pcm16ParaCanais(pcm(100, 200, 300));
  assert.equal(esquerdo.length, 1);
  assert.equal(direito.length, 1);
});

// Áudio falso: o contexto guarda o que foi ligado e o que o processador recebeu.
function audioFalso() {
  const registro = { modulos: [], mensagens: [], fechado: false, ligado: null };
  const trilha = { kind: "audio" };
  const criarContexto = () => ({
    audioWorklet: { addModule: async (url) => registro.modulos.push(url) },
    resume: async () => {},
    close: async () => {
      registro.fechado = true;
    },
    criarProcessador: () => ({
      port: { postMessage: (mensagem) => registro.mensagens.push(mensagem) },
      connect: (destino) => {
        registro.ligado = destino;
      },
      disconnect() {},
    }),
    criarDestino: () => ({ stream: { getAudioTracks: () => [trilha] } }),
  });
  return { registro, trilha, criarContexto };
}

test("sem som pendente no app, não há faixa extra", async () => {
  const { registro, criarContexto } = audioFalso();
  const som = criarSomDoDesktop(
    { somDaTela: async () => false, pararSomDaTela() {} },
    { criarContexto },
  );
  assert.equal(await som.iniciar(), null);
  assert.deepEqual(registro.modulos, []);
});

test("com som, a faixa sai do destino e o PCM do app chega ao processador", async () => {
  const { registro, trilha, criarContexto } = audioFalso();
  let receber = null;
  const ponte = {
    somDaTela: async (funcao) => {
      receber = funcao;
      return true;
    },
    pararSomDaTela() {},
  };
  const som = criarSomDoDesktop(ponte, { criarContexto });
  assert.equal(await som.iniciar(), trilha);
  assert.deepEqual(registro.modulos, ["/js/som-desktop-processador.js"]);
  assert.ok(registro.ligado);

  receber(pcm(16384, -16384));
  assert.equal(registro.mensagens.length, 1);
  assert.deepEqual([...registro.mensagens[0].esquerdo], [0.5]);
  assert.deepEqual([...registro.mensagens[0].direito], [-0.5]);
});

test("parar avisa o app, fecha o áudio e ignora o PCM que ainda chegar", async () => {
  const { registro, criarContexto } = audioFalso();
  let receber = null;
  let parado = 0;
  const ponte = {
    somDaTela: async (funcao) => {
      receber = funcao;
      return true;
    },
    pararSomDaTela: () => parado++,
  };
  const som = criarSomDoDesktop(ponte, { criarContexto });
  await som.iniciar();
  som.parar();
  assert.equal(parado, 1);
  assert.equal(registro.fechado, true);
  receber(pcm(1, 2));
  assert.equal(registro.mensagens.length, 0);
});

test("parar sem ter começado só avisa o app", () => {
  let parado = 0;
  const som = criarSomDoDesktop(
    { somDaTela: async () => false, pararSomDaTela: () => parado++ },
    { criarContexto: () => assert.fail("não deveria criar áudio") },
  );
  som.parar();
  assert.equal(parado, 1);
});

test("se o áudio da página falhar, o app é avisado e nada fica montado", async () => {
  const { registro, criarContexto } = audioFalso();
  const avisos = [];
  const ponte = {
    somDaTela: async () => true,
    pararSomDaTela: () => avisos.push("parar"),
    somFalhou: () => avisos.push("falhou"),
  };
  const som = criarSomDoDesktop(ponte, {
    criarContexto: () => ({
      ...criarContexto(),
      audioWorklet: {
        addModule: async () => {
          throw new Error("sem worklet");
        },
      },
    }),
  });
  assert.equal(await som.iniciar(), null);
  assert.deepEqual(avisos, ["falhou"]);
  assert.equal(registro.ligado, null);
});
