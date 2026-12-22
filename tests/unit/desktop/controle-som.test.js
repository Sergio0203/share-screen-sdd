import { test } from "node:test";
import assert from "node:assert/strict";
import { criarControleDoSom } from "../../../desktop/src/logica/controle-som.js";

const JANELA = { modo: "incluir", pid: 7720 };
const TELA = { modo: "excluir", pid: 4100 };

// Captura falsa com a forma do loopback-capture 5.0.0: `lastError` some depois do stop(), que pode
// lançar o erro da queda.
class CapturaFalsa {
  constructor(registro) {
    this.registro = registro;
    this.ligada = false;
    this.erro = null;
  }
  get lastError() {
    return this.erro;
  }
  start(pid, enviar) {
    this.ligar("incluir", pid, enviar);
  }
  startSystemAudio(enviar, pid) {
    this.ligar("excluir", pid, enviar);
  }
  ligar(modo, pid, enviar) {
    if (this.registro.falharAoLigar) throw new Error("sem dispositivo");
    Object.assign(this, { ligada: true, modo, pid, enviar });
  }
  cair() {
    this.erro = "AUDCLNT_E_DEVICE_INVALIDATED";
  }
  stop() {
    this.ligada = false;
    this.registro.paradas.push(this);
    const erro = this.erro;
    this.erro = null;
    if (erro) throw new Error(erro);
  }
}

// `carregar`: o que atrasa a criação da captura (no app, os módulos nativos).
function preparar({ carregar = async () => {} } = {}) {
  const registro = { capturas: [], paradas: [], falharAoLigar: false };
  const enviados = [];
  const avisos = [];
  const temporizadores = new Map();
  let proximoId = 1;
  const controle = criarControleDoSom({
    async criarCaptura() {
      await carregar();
      const captura = new CapturaFalsa(registro);
      registro.capturas.push(captura);
      return captura;
    },
    enviar: (pcm) => enviados.push(pcm),
    avisarQueda: (erro) => avisos.push(String(erro.message ?? erro)),
    agendar: (callback, ms) => {
      temporizadores.set(proximoId, { callback, ms });
      return proximoId++;
    },
    cancelar: (id) => temporizadores.delete(id),
  });
  // Faz passar uma volta do vigia e devolve quanto ele esperou.
  function passarVigia() {
    const [[id, { callback, ms }]] = temporizadores;
    temporizadores.delete(id);
    callback();
    return ms;
  }
  return { controle, registro, enviados, avisos, temporizadores, passarVigia };
}

// Espera controlada pelo teste.
function porta() {
  let abrir;
  const aberta = new Promise((resolver) => (abrir = resolver));
  return { aberta, abrir };
}

test("janela capta só o programa; tela, tudo menos o Telão", async () => {
  const { controle, registro, enviados } = preparar();
  assert.equal(await controle.iniciar(JANELA), true);
  assert.deepEqual([registro.capturas[0].modo, registro.capturas[0].pid], ["incluir", 7720]);
  registro.capturas[0].enviar("pcm");
  assert.deepEqual(enviados, ["pcm"]);
  assert.equal(await controle.iniciar(TELA), true);
  assert.deepEqual([registro.capturas[1].modo, registro.capturas[1].pid], ["excluir", 4100]);
});

test("sem alvo não há som, nem captura, nem aviso", async () => {
  const { controle, registro, avisos, temporizadores } = preparar();
  assert.equal(await controle.iniciar(null), false);
  assert.deepEqual([registro.capturas.length, avisos.length, temporizadores.size], [0, 0, 0]);
});

test("saudável, a captura segue e o vigia continua olhando", async () => {
  const { controle, registro, avisos, temporizadores, passarVigia } = preparar();
  await controle.iniciar(TELA);
  for (let i = 0; i < 5; i++) passarVigia();
  assert.equal(registro.capturas[0].ligada, true);
  assert.equal(temporizadores.size, 1);
  assert.deepEqual(avisos, []);
});

test("a queda é percebida em até 3 s, encerra a captura e avisa uma vez, sem sobrar vigia", async () => {
  const { controle, registro, avisos, temporizadores, passarVigia } = preparar();
  await controle.iniciar(TELA);
  passarVigia();
  registro.capturas[0].cair();
  assert.ok(passarVigia() <= 3000);
  assert.equal(registro.capturas[0].ligada, false, "encerrada, mesmo com o stop() lançando");
  assert.deepEqual(avisos, ["AUDCLNT_E_DEVICE_INVALIDATED"]);
  assert.equal(temporizadores.size, 0);
  // A página ainda manda parar quando a pessoa encerra o compartilhamento.
  assert.equal(controle.parar(), false, "já não havia nada ligado");
  assert.equal(registro.paradas.length, 1);
  assert.equal(avisos.length, 1);
});

test("depois da queda dá para começar de novo", async () => {
  const { controle, registro, passarVigia } = preparar();
  await controle.iniciar(TELA);
  registro.capturas[0].cair();
  passarVigia();
  assert.equal(await controle.iniciar(TELA), true);
  assert.equal(registro.capturas[1].ligada, true);
});

test("parar encerra a captura e o vigia, sem aviso", async () => {
  const { controle, registro, avisos, temporizadores } = preparar();
  await controle.iniciar(TELA);
  assert.equal(controle.parar(), true);
  assert.equal(registro.capturas[0].ligada, false);
  assert.deepEqual([avisos.length, temporizadores.size], [0, 0]);
});

test("parar uma captura que já caiu não lança nem avisa", async () => {
  const { controle, registro, avisos } = preparar();
  await controle.iniciar(TELA);
  registro.capturas[0].cair();
  controle.parar();
  assert.equal(registro.capturas[0].ligada, false);
  assert.deepEqual(avisos, []);
});

test("não conseguir ligar avisa uma vez e não deixa vigia", async () => {
  const { controle, registro, avisos, temporizadores } = preparar();
  registro.falharAoLigar = true;
  assert.equal(await controle.iniciar(TELA), false);
  assert.deepEqual(avisos, ["sem dispositivo"]);
  assert.equal(temporizadores.size, 0);
  assert.equal(controle.parar(), false);
});

test("parar enquanto o módulo carrega: nada é ligado, sem aviso", async () => {
  const carga = porta();
  const { controle, registro, avisos, temporizadores } = preparar({ carregar: () => carga.aberta });
  const inicio = controle.iniciar(TELA);
  controle.parar();
  carga.abrir();
  assert.equal(await inicio, false);
  assert.ok(registro.capturas.every(({ ligada }) => !ligada));
  assert.deepEqual([avisos.length, temporizadores.size], [0, 0]);
});

test("parar e iniciar de novo durante a carga: só a captura nova fica ligada", async () => {
  const cargas = [porta(), porta()];
  let vez = 0;
  const { controle, registro, avisos, temporizadores } = preparar({
    carregar: () => cargas[vez++].aberta,
  });
  const antigo = controle.iniciar(TELA);
  controle.parar();
  const novo = controle.iniciar(JANELA);
  // O novo termina primeiro; o antigo chega depois e não pode mexer nele.
  cargas[1].abrir();
  assert.equal(await novo, true);
  cargas[0].abrir();
  assert.equal(await antigo, false);
  const ligadas = registro.capturas.filter(({ ligada }) => ligada);
  assert.deepEqual(
    ligadas.map(({ pid }) => pid),
    [7720],
  );
  assert.deepEqual([avisos.length, temporizadores.size], [0, 1]);
});

test("um início antigo que falha depois não avisa nem derruba o novo", async () => {
  const cargas = [porta(), porta()];
  let vez = 0;
  const { controle, registro, avisos } = preparar({
    async carregar() {
      const minha = vez++;
      await cargas[minha].aberta;
      if (minha === 0) throw new Error("módulo não carregou");
    },
  });
  const antigo = controle.iniciar(TELA);
  const novo = controle.iniciar(JANELA);
  cargas[1].abrir();
  await novo;
  cargas[0].abrir();
  assert.equal(await antigo, false);
  assert.equal(registro.capturas[0].ligada, true);
  assert.deepEqual(avisos, []);
});

test("começar outra captura encerra a anterior, e o som atrasado dela é ignorado", async () => {
  const { controle, registro, enviados } = preparar();
  await controle.iniciar(TELA);
  await controle.iniciar(JANELA);
  assert.equal(registro.capturas[0].ligada, false);
  registro.capturas[0].enviar("antigo");
  registro.capturas[1].enviar("novo");
  assert.deepEqual(enviados, ["novo"]);
});
