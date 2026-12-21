import { test } from "node:test";
import assert from "node:assert/strict";
import { criarControleDosRecados } from "../../../desktop/src/logica/controle-recados.js";

const TELA = { id: "screen:1:0", displayId: "1" };
const JANELA = { id: "window:42:0", displayId: "" };
const AREA = { x: 0, y: 0, width: 1920, height: 1080 };
const recado = (dados = {}) => ({
  id: "r1",
  nome: "Bia",
  texto: "oi",
  x: 0.5,
  y: 0.5,
  apagando: false,
  ...dados,
});

// Deixa correr as promessas pendentes (a confirmação da janela).
const respirar = () => new Promise((resolver) => setImmediate(resolver));

function montar() {
  const cena = {
    agora: 0,
    timers: new Map(),
    janelas: [],
    area: AREA,
    ligado: true,
    confirma: true,
    consultas: 0,
  };
  let proximo = 1;
  const agendar = (funcao, ms) => {
    cena.timers.set(proximo, { funcao, quando: cena.agora + ms });
    return proximo++;
  };
  cena.passar = (ms) => {
    const fim = cena.agora + ms;
    for (;;) {
      const [id, timer] = [...cena.timers].sort(([, a], [, b]) => a.quando - b.quando)[0] ?? [];
      if (!timer || timer.quando > fim) break;
      cena.timers.delete(id);
      cena.agora = timer.quando;
      timer.funcao();
    }
    cena.agora = fim;
  };
  cena.controle = criarControleDosRecados({
    criarJanela(area) {
      const janela = { area, mostrados: [], destruida: false };
      janela.pronta = new Promise((resolver) => (janela.confirmar = resolver));
      if (cena.confirma !== null) janela.confirmar(cena.confirma);
      janela.mostrar = (lista) => {
        assert.equal(janela.destruida, false, "mostrou numa janela destruída");
        janela.mostrados.push(lista);
      };
      janela.mover = (nova) => (janela.area = nova);
      janela.destruir = () => (janela.destruida = true);
      cena.janelas.push(janela);
      return janela;
    },
    areaAtual() {
      cena.consultas++;
      return cena.area;
    },
    ligado: () => cena.ligado,
    agendar,
    cancelar: (id) => cena.timers.delete(id),
  });
  cena.abertas = () => cena.janelas.filter((janela) => !janela.destruida);
  return cena;
}

async function comRecadoNaTela() {
  const cena = montar();
  cena.controle.definirFonte(TELA, true);
  cena.controle.receber([recado()]);
  await respirar();
  assert.equal(cena.abertas().length, 1);
  return cena;
}

// ---------- Aparecer ----------

test("abre a janela na área transmitida e só depois de confirmada recebe os recados", async () => {
  const cena = montar();
  cena.confirma = null;
  cena.controle.definirFonte(TELA, true);
  cena.controle.receber([recado()]);
  const [janela] = cena.janelas;
  assert.deepEqual(janela.area, AREA);
  await respirar();
  assert.deepEqual(janela.mostrados, []);

  cena.controle.receber([recado({ texto: "oi!" })]);
  janela.confirmar(true);
  await respirar();
  assert.deepEqual(janela.mostrados, [[recado({ texto: "oi!" })]]);
});

test("sem recado, fonte aprovada, opção ligada ou área, não abre nada", async () => {
  const casos = {
    "sem recado": (c) => (c.controle.definirFonte(TELA, true), c.controle.receber([])),
    "sem fonte": (c) => c.controle.receber([recado()]),
    "fonte reprovada": (c) => (
      c.controle.definirFonte(TELA, false),
      c.controle.receber([recado()])
    ),
    desligado: (c) => (
      (c.ligado = false),
      c.controle.definirFonte(TELA, true),
      c.controle.receber([recado()])
    ),
    "sem área": (c) => (
      (c.area = null),
      c.controle.definirFonte(TELA, true),
      c.controle.receber([recado()])
    ),
  };
  for (const [nome, preparar] of Object.entries(casos)) {
    const cena = montar();
    preparar(cena);
    await respirar();
    assert.equal(cena.janelas.length, 0, nome);
  }
});

test("sem a proteção confirmada, a janela sai vazia e a transmissão fica sem recados", async () => {
  const cena = montar();
  cena.confirma = false;
  cena.controle.definirFonte(TELA, true);
  cena.controle.receber([recado()]);
  await respirar();
  assert.equal(cena.abertas().length, 0);
  assert.deepEqual(cena.janelas[0].mostrados, []);
  cena.controle.receber([recado({ texto: "de novo" })]);
  assert.equal(cena.janelas.length, 1);

  // Uma escolha nova no seletor recomeça.
  cena.confirma = true;
  cena.controle.limpar();
  cena.controle.definirFonte(TELA, true);
  cena.controle.receber([recado()]);
  assert.equal(cena.abertas().length, 1);
});

test("recados novos vão para a mesma janela e uma área nova a move", async () => {
  const cena = await comRecadoNaTela();
  const lista = [recado({ x: 0.8 }), recado({ id: "r2" })];
  cena.controle.receber(lista);
  assert.equal(cena.janelas.length, 1);
  assert.deepEqual(cena.janelas[0].mostrados.at(-1), lista);

  cena.area = { x: 0, y: 0, width: 1280, height: 720 };
  cena.controle.revisar();
  assert.equal(cena.janelas.length, 1);
  assert.deepEqual(cena.janelas[0].area, cena.area);
});

test("ligar a opção no meio da transmissão mostra o recado que ainda vale", async () => {
  const cena = montar();
  cena.ligado = false;
  cena.controle.definirFonte(TELA, true);
  cena.controle.receber([recado()]);
  cena.ligado = true;
  cena.controle.revisar();
  await respirar();
  assert.deepEqual(cena.janelas[0].mostrados, [[recado()]]);
});

// ---------- Sumir ----------

test("a janela é destruída na hora em cada fim", async () => {
  const fins = {
    "lista vazia": (c) => c.controle.receber([]),
    null: (c) => c.controle.receber(null),
    "opção desligada": (c) => ((c.ligado = false), c.controle.revisar()),
    "sem área": (c) => ((c.area = null), c.controle.revisar()),
    "janela caiu": (c) => c.controle.reprovar(),
    limpar: (c) => c.controle.limpar(),
  };
  for (const [nome, terminar] of Object.entries(fins)) {
    const cena = await comRecadoNaTela();
    terminar(cena);
    assert.equal(cena.abertas().length, 0, nome);
  }
});

test("2,5 s sem mensagem apagam; a mensagem seguinte mostra de novo", async () => {
  const cena = await comRecadoNaTela();
  cena.passar(2499);
  assert.equal(cena.abertas().length, 1);
  cena.passar(1);
  assert.equal(cena.abertas().length, 0);
  cena.controle.receber([recado()]);
  await respirar();
  assert.equal(cena.abertas().length, 1);
  assert.deepEqual(cena.janelas[1].mostrados, [[recado()]]);
});

test("a renovação de cada segundo mantém o recado; mensagem inválida não renova", async () => {
  const cena = await comRecadoNaTela();
  for (let segundo = 0; segundo < 8; segundo++) {
    cena.passar(1000);
    cena.controle.receber([recado()]);
  }
  assert.equal(cena.janelas.length, 1);
  assert.equal(cena.abertas().length, 1);
  cena.passar(1500);
  cena.controle.receber("lixo");
  cena.passar(1000);
  assert.equal(cena.abertas().length, 0);
});

test("limpar durante a abertura não deixa a janela aparecer depois", async () => {
  const cena = montar();
  cena.confirma = null;
  cena.controle.definirFonte(TELA, true);
  cena.controle.receber([recado()]);
  cena.controle.limpar();
  cena.janelas[0].confirmar(true);
  await respirar();
  assert.equal(cena.janelas[0].destruida, true);
  assert.deepEqual(cena.janelas[0].mostrados, []);
});

test("uma confirmação negativa que chega tarde não reprova a transmissão nova", async () => {
  const cena = montar();
  cena.confirma = null;
  cena.controle.definirFonte(TELA, true);
  cena.controle.receber([recado()]);
  cena.controle.limpar();
  cena.controle.definirFonte(TELA, true);
  cena.controle.receber([recado()]);
  cena.janelas[0].confirmar(false);
  cena.janelas[1].confirmar(true);
  await respirar();
  assert.deepEqual(cena.janelas[1].mostrados, [[recado()]]);
});

test("limpar esquece a fonte, pode repetir e não deixa timer", async () => {
  const cena = await comRecadoNaTela();
  cena.controle.limpar();
  cena.controle.limpar();
  assert.equal(cena.timers.size, 0);
  cena.controle.receber([recado()]);
  assert.equal(cena.abertas().length, 0);
});

test("null não esquece a fonte escolhida antes de o site se considerar transmitindo", async () => {
  const cena = montar();
  // A escolheu a fonte no seletor. B também compartilha e C escreve sobre a tela de B: a página de
  // A, que ainda não se considera transmitindo, manda null.
  cena.controle.definirFonte(TELA, true);
  cena.controle.receber(null);
  // A transmissão de A começa e C escreve sobre a tela dela.
  cena.controle.receber([]);
  cena.controle.receber([recado()]);
  await respirar();
  assert.deepEqual(cena.janelas[0].mostrados, [[recado()]]);
});

test("sem recado, nenhum timer fica rodando", async () => {
  const cena = await comRecadoNaTela();
  cena.controle.receber([]);
  assert.equal(cena.timers.size, 0);
  cena.controle.receber(null);
  assert.equal(cena.timers.size, 0);
});

// ---------- Acompanhar a janela transmitida (US3) ----------

async function comRecadoNaJanela() {
  const cena = montar();
  cena.controle.definirFonte(JANELA, true);
  cena.controle.receber([recado()]);
  await respirar();
  return cena;
}

test("com uma janela transmitida, a área é consultada a cada 100 ms e o recado a segue", async () => {
  const cena = await comRecadoNaJanela();
  const antes = cena.consultas;
  cena.passar(1000);
  assert.equal(cena.consultas - antes, 10);

  cena.area = { x: 300, y: 200, width: 640, height: 480 };
  cena.passar(100);
  assert.equal(cena.janelas.length, 1);
  assert.deepEqual(cena.janelas[0].area, cena.area);
  // Seguir a janela não redesenha os recados.
  assert.equal(cena.janelas[0].mostrados.length, 1);
});

test("mensagens frequentes não atrasam a consulta nem a multiplicam", async () => {
  const cena = await comRecadoNaJanela();
  const antes = cena.consultas;
  for (let vez = 0; vez < 20; vez++) {
    cena.passar(50);
    cena.controle.receber([recado({ x: vez / 20 })]);
  }
  // 20 mensagens e 10 consultas em 1 s.
  assert.equal(cena.consultas - antes, 30);
});

test("fora de uso, o recado sai; se ela volta enquanto ele vale, aparece no lugar novo", async () => {
  const cena = await comRecadoNaJanela();
  cena.area = null;
  cena.passar(100);
  assert.equal(cena.abertas().length, 0);
  cena.passar(500);
  cena.area = { x: 5, y: 5, width: 100, height: 100 };
  cena.passar(100);
  await respirar();
  assert.equal(cena.abertas().length, 1);
  assert.deepEqual(cena.janelas[1].area, cena.area);
  assert.deepEqual(cena.janelas[1].mostrados, [[recado()]]);
});

test("sem recado, desligada, reprovada, depois de limpar ou com a tela inteira, não consulta", async () => {
  const paradas = {
    "sem recado": (c) => c.controle.receber([]),
    null: (c) => c.controle.receber(null),
    desligada: (c) => ((c.ligado = false), c.controle.revisar()),
    reprovada: (c) => c.controle.reprovar(),
    limpar: (c) => c.controle.limpar(),
    "tela inteira": (c) => c.controle.definirFonte(TELA, true),
  };
  for (const [nome, parar] of Object.entries(paradas)) {
    const cena = await comRecadoNaJanela();
    parar(cena);
    const antes = cena.consultas;
    cena.passar(1000);
    assert.equal(cena.consultas, antes, nome);
  }
});
