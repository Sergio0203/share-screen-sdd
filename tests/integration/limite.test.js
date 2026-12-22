// Limite de tentativas erradas (T14): o mesmo para a consulta HTTP e para o `entrar` do WebSocket.
// Cada "pessoa" é um endereço no cabeçalho que o proxy escreveria.
import { test } from "node:test";
import assert from "node:assert/strict";
import { conectarCliente, subirServidor } from "./auxiliares.js";

const MAXIMO = 3;
const ANA = "203.0.113.1";
const BRUNO = "203.0.113.2";
const INEXISTENTE = "BBBBBB";
const AVISO = { erro: "Muitas tentativas. Espere alguns minutos e tente de novo." };

async function comServidor(executar, opcoes = {}) {
  const servidor = await subirServidor({ maximoTentativas: MAXIMO, ...opcoes });
  const clientes = [];
  const criarSala = () =>
    fetch(`${servidor.url}/api/salas`, { method: "POST" }).then((resposta) => resposta.json());
  const consultar = (id, endereco) =>
    fetch(`${servidor.url}/api/salas/${id}`, { headers: { "X-Forwarded-For": endereco } });
  const entrar = async (idSala, endereco, dados = {}) => {
    const cliente = await conectarCliente(servidor.urlWs, {
      headers: { "X-Forwarded-For": endereco },
    });
    clientes.push(cliente);
    cliente.enviar({ tipo: "entrar", idSala, nome: "Ana", ...dados });
    return { cliente, resposta: await cliente.proxima() };
  };
  const esgotar = async (endereco) => {
    for (let i = 0; i < MAXIMO; i++) await consultar(INEXISTENTE, endereco);
  };
  try {
    await executar({ criarSala, consultar, entrar, esgotar });
  } finally {
    // Uma conexão ainda aberta impediria o servidor de fechar.
    for (const { ws } of clientes) ws.terminate();
    await servidor.fechar();
  }
}

test("HTTP: depois do limite, 429 sem dizer se a sala existe", () =>
  comServidor(async ({ criarSala, consultar }) => {
    const { id } = await criarSala();
    for (let i = 0; i < MAXIMO; i++) {
      assert.equal((await consultar(INEXISTENTE, ANA)).status, 404);
    }
    const respostas = [await consultar(INEXISTENTE, ANA), await consultar(id, ANA)];
    for (const resposta of respostas) {
      assert.equal(resposta.status, 429);
      assert.deepEqual(await resposta.json(), AVISO);
    }
  }));

test("WebSocket: depois do limite, muitas-tentativas e a conexão fecha", () =>
  comServidor(async ({ criarSala, entrar }) => {
    const { id, chave } = await criarSala();
    for (let i = 0; i < MAXIMO; i++) {
      assert.equal((await entrar(INEXISTENTE, ANA)).resposta.codigo, "sala-inexistente");
    }
    for (const [idSala, dados] of [
      [INEXISTENTE, {}],
      [id, {}],
      [id, { chave }],
      [id, { nome: "" }],
    ]) {
      const { cliente, resposta } = await entrar(idSala, ANA, dados);
      assert.deepEqual(resposta, { tipo: "erro", codigo: "muitas-tentativas" });
      await cliente.fechada;
    }
  }));

test("os erros dos dois caminhos se somam", () =>
  comServidor(async ({ criarSala, consultar, entrar }) => {
    const { id } = await criarSala();
    await consultar(INEXISTENTE, ANA);
    await entrar(INEXISTENTE, ANA);
    await consultar(INEXISTENTE, ANA);
    assert.equal((await consultar(id, ANA)).status, 429);
    assert.equal((await entrar(id, ANA)).resposta.codigo, "muitas-tentativas");
  }));

test("tentativas ao mesmo tempo não passam do limite", () =>
  comServidor(async ({ consultar }) => {
    const respostas = await Promise.all(
      Array.from({ length: 20 }, () => consultar(INEXISTENTE, ANA)),
    );
    assert.equal(respostas.filter(({ status }) => status === 404).length, MAXIMO);
  }));

test("outro endereço continua entrando", () =>
  comServidor(async ({ criarSala, consultar, entrar, esgotar }) => {
    const { id } = await criarSala();
    await esgotar(ANA);
    assert.equal((await consultar(id, BRUNO)).status, 200);
    assert.equal((await entrar(id, BRUNO)).resposta.tipo, "entrou");
  }));

test("forjar o cabeçalho não contorna o limite nem bloqueia outra pessoa", () =>
  comServidor(async ({ criarSala, consultar }) => {
    const { id } = await criarSala();
    // O proxy acrescenta o endereço verdadeiro no fim do que recebeu.
    for (let i = 0; i < MAXIMO; i++) await consultar(INEXISTENTE, `${BRUNO}, ${ANA}`);
    assert.equal((await consultar(id, `198.51.100.9, ${ANA}`)).status, 429);
    assert.equal((await consultar(id, BRUNO)).status, 200);
  }));

test("consultar salas que existem nunca conta, nem cheias", () =>
  comServidor(
    async ({ criarSala, consultar, entrar }) => {
      const { id } = await criarSala();
      const { cliente } = await entrar(id, ANA);
      assert.equal((await entrar(id, ANA)).resposta.codigo, "sala-cheia");
      for (let i = 0; i < 100; i++) {
        assert.deepEqual(await (await consultar(id, ANA)).json(), { cheia: true });
      }
    },
    { capacidade: 1 },
  ));

test("nome inválido numa sala que existe não conta", () =>
  comServidor(async ({ criarSala, consultar, entrar }) => {
    const { id } = await criarSala();
    for (let i = 0; i < MAXIMO + 1; i++) {
      assert.equal((await entrar(id, ANA, { nome: "" })).resposta.codigo, "nome-invalido");
    }
    assert.equal((await consultar(id, ANA)).status, 200);
  }));

test("formato inválido não conta e recebe a mesma resposta no limite", () =>
  comServidor(async ({ criarSala, consultar, entrar, esgotar }) => {
    const { id } = await criarSala();
    // "abc", o código fora da forma canônica e o link de antes da T14.
    for (const malEscrito of ["abc", "bbb-bbb", "A".repeat(22), "A".repeat(22)]) {
      assert.equal((await consultar(malEscrito, ANA)).status, 404);
      assert.equal((await entrar("../x", ANA)).resposta.codigo, "sala-inexistente");
    }
    assert.equal((await consultar(id, ANA)).status, 200);
    await esgotar(ANA);
    assert.equal((await consultar("abc", ANA)).status, 404);
    assert.equal((await entrar("../x", ANA)).resposta.codigo, "sala-inexistente");
  }));

test("quem já está na sala não é afetado", () =>
  comServidor(async ({ criarSala, entrar, esgotar }) => {
    const { id } = await criarSala();
    const { cliente: ana } = await entrar(id, ANA);
    await esgotar(ANA);
    await entrar(id, BRUNO, { nome: "Bruno" });
    assert.equal((await ana.esperarLista((lista) => lista.length === 2)).length, 2);
    ana.enviar({ tipo: "microfone", ligado: true });
    await ana.esperarLista((lista) => lista.some(({ microfone }) => microfone));
  }));

test("depois do prazo, dá para entrar de novo", () =>
  comServidor(
    async ({ criarSala, consultar, esgotar }) => {
      const { id } = await criarSala();
      await esgotar(ANA);
      assert.equal((await consultar(id, ANA)).status, 429);
      await new Promise((resolver) => setTimeout(resolver, 700));
      assert.equal((await consultar(id, ANA)).status, 200);
    },
    { prazoTentativasMs: 500 },
  ));

test("nada é escrito no log ao errar nem ao atingir o limite", async (contexto) => {
  const metodos = ["log", "info", "warn", "error"].map(
    (nome) => contexto.mock.method(console, nome, () => {}).mock,
  );
  await comServidor(async ({ consultar, entrar, esgotar }) => {
    await esgotar(ANA);
    await consultar(INEXISTENTE, ANA);
    await entrar(INEXISTENTE, ANA);
  });
  for (const metodo of metodos) assert.equal(metodo.callCount(), 0);
});
