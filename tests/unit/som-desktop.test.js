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

// ---------- Parar antes de o início terminar (T15 research §2) ----------

// Espera controlada pelo teste.
function porta() {
  let abrir;
  const aberta = new Promise((resolver) => (abrir = resolver));
  return { aberta, abrir };
}

// App e áudio falsos, com cada espera do início nas mãos do teste. `ligada` imita o app: a captura
// liga quando o início termina e desliga quando a página manda parar ou diz que falhou.
function cenarioComEsperas() {
  const app = { ligada: false, avisos: 0, inicios: [], receptores: [] };
  const contextos = [];
  const ponte = {
    async somDaTela(receber) {
      const espera = porta();
      app.inicios.push(espera);
      app.receptores.push(receber);
      await espera.aberta;
      app.ligada = true;
      return true;
    },
    pararSomDaTela: () => (app.ligada = false),
    somFalhou() {
      app.ligada = false;
      app.avisos++;
    },
  };
  const criarContexto = () => {
    const { registro, trilha, criarContexto: criar } = audioFalso();
    const modulo = porta();
    contextos.push({ registro, trilha, modulo });
    return { ...criar(), audioWorklet: { addModule: () => modulo.aberta } };
  };
  return { app, contextos, som: criarSomDoDesktop(ponte, { criarContexto }) };
}

const proximaVolta = () => new Promise((resolver) => setImmediate(resolver));

test("parar enquanto o app liga a captura: ela é desligada quando liga, sem aviso", async () => {
  const { app, contextos, som } = cenarioComEsperas();
  const inicio = som.iniciar();
  som.parar();
  app.inicios[0].abrir();
  assert.equal(await inicio, null);
  assert.equal(app.ligada, false);
  assert.equal(app.avisos, 0);
  assert.equal(contextos.length, 0);
});

test("parar enquanto o áudio da página carrega: tudo desligado, sem aviso falso", async () => {
  const { app, contextos, som } = cenarioComEsperas();
  const inicio = som.iniciar();
  app.inicios[0].abrir();
  await proximaVolta();
  som.parar();
  contextos[0].modulo.abrir();
  assert.equal(await inicio, null);
  assert.equal(app.ligada, false);
  assert.equal(app.avisos, 0);
  assert.equal(contextos[0].registro.fechado, true);
  assert.equal(contextos[0].registro.ligado, null);
});

test("parar e iniciar de novo enquanto o app liga: o início antigo não desliga o som novo", async () => {
  const { app, contextos, som } = cenarioComEsperas();
  const antigo = som.iniciar();
  som.parar();
  const novo = som.iniciar();
  app.inicios[1].abrir();
  await proximaVolta();
  app.inicios[0].abrir();
  assert.equal(await antigo, null);
  contextos[0].modulo.abrir();
  assert.equal(await novo, contextos[0].trilha);
  assert.equal(app.ligada, true);
  assert.equal(app.avisos, 0);
  // Só o som do início que vale chega ao processador.
  app.receptores[0](pcm(1, 1));
  app.receptores[1](pcm(16384, 16384));
  assert.equal(contextos[0].registro.mensagens.length, 1);
});

test("parar e iniciar de novo enquanto o áudio carrega: cada início fecha só o próprio", async () => {
  const { app, contextos, som } = cenarioComEsperas();
  const antigo = som.iniciar();
  app.inicios[0].abrir();
  await proximaVolta();
  som.parar();
  const novo = som.iniciar();
  app.inicios[1].abrir();
  await proximaVolta();
  contextos[1].modulo.abrir();
  assert.equal(await novo, contextos[1].trilha);
  contextos[0].modulo.abrir();
  assert.equal(await antigo, null);
  assert.equal(app.ligada, true);
  assert.equal(app.avisos, 0);
  assert.deepEqual(
    contextos.map(({ registro }) => registro.fechado),
    [true, false],
  );
});
