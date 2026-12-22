import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { criarAreaTela } from "../../public/js/area-tela.js";

// Página falsa, só com o necessário para abrir o campo do recado e escrever nele.
class ElementoFalso {
  constructor(tag) {
    Object.assign(this, { tagName: tag.toUpperCase(), children: [], ouvintes: {}, pai: null });
    Object.assign(this, { dataset: {}, atributos: {}, hidden: false, isConnected: true });
    this.style = { setProperty() {} };
    this.classList = { add() {}, remove() {}, toggle() {} };
    this.value = "";
  }
  setAttribute(nome, valor) {
    this.atributos[nome] = valor;
  }
  addEventListener(tipo, ouvinte) {
    (this.ouvintes[tipo] ??= []).push(ouvinte);
  }
  removeEventListener() {}
  // Devolve true se alguém cancelou o evento.
  disparar(tipo, dados = {}) {
    let cancelado = false;
    const evento = { target: this, preventDefault: () => (cancelado = true), ...dados };
    for (const ouvinte of this.ouvintes[tipo] ?? []) ouvinte(evento);
    return cancelado;
  }
  append(...filhos) {
    for (const filho of filhos) this.insertBefore(filho, null);
  }
  insertBefore(filho, antes) {
    filho.remove?.();
    filho.pai = this;
    this.children.splice(antes ? this.children.indexOf(antes) : this.children.length, 0, filho);
  }
  replaceChildren(...filhos) {
    for (const filho of [...this.children]) filho.remove();
    this.append(...filhos);
  }
  remove() {
    if (this.pai) this.pai.children = this.pai.children.filter((filho) => filho !== this);
    this.pai = null;
  }
  contains(outro) {
    return outro === this || this.children.some((filho) => filho.contains(outro));
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 1600, height: 900 };
  }
  focus() {}
  setSelectionRange(inicio, fim) {
    Object.assign(this, { selectionStart: inicio, selectionEnd: fim });
  }
  setRangeText(texto, inicio, fim) {
    this.value = this.value.slice(0, inicio) + texto + this.value.slice(fim);
    this.setSelectionRange(inicio + texto.length, inicio + texto.length);
  }
  get todos() {
    return [this, ...this.children.flatMap((filho) => filho.todos)];
  }
}

const NOMES = ["document", "ResizeObserver"];
const originais = {};
beforeEach(() => {
  for (const nome of NOMES) originais[nome] = globalThis[nome];
  const pagina = new ElementoFalso("document");
  globalThis.document = Object.assign(pagina, {
    createElement: (tag) => new ElementoFalso(tag),
    createElementNS: (_espaco, tag) => new ElementoFalso(tag),
    fullscreenElement: null,
    fullscreenEnabled: false,
  });
  globalThis.ResizeObserver = class {
    observe() {}
  };
});
let fecharCampo = () => {};
afterEach(() => {
  // O campo que não enviou nada tem um prazo próprio: Esc o encerra, como no uso.
  fecharCampo();
  for (const nome of NOMES) globalThis[nome] = originais[nome];
});

const CHEIO = "a".repeat(100);

// Assistindo à tela de "b", com o campo do recado aberto por `/` e `texto` já escrito e enviado.
function campoAbertoCom(texto) {
  const escritos = [];
  const area = criarAreaTela({
    aoEscreverRecado: (dados) => escritos.push(dados.texto),
    aoApagarRecado() {},
  });
  const video = Object.assign(new ElementoFalso("video"), { videoWidth: 1600, videoHeight: 900 });
  area.atualizar(
    {
      destaque: { id: "b", nome: "Bruno", som: false, propria: false },
      miniaturas: [],
      compartilhando: false,
    },
    { telaDe: () => ({ video }), idsComFalha: [], som: {} },
  );
  const destaque = area.elemento.todos.find(({ className }) => className === "destaque");
  destaque.disparar("pointermove", { clientX: 800, clientY: 450, pointerType: "touch" });
  document.disparar("keydown", { key: "/", target: destaque });
  const entrada = area.elemento.todos.find(({ className }) => className === "campo-recado");
  fecharCampo = () => entrada.disparar("keydown", { key: "Escape" });
  if (texto) {
    entrada.value = texto;
    entrada.setSelectionRange(texto.length, texto.length);
    entrada.disparar("input");
    assert.deepEqual(escritos.splice(0), [texto]);
  }
  return { entrada, escritos };
}

const digitar = (entrada, data, inputType = "insertText") =>
  entrada.disparar("beforeinput", { inputType, data });
const colar = (entrada, texto, inputType = "insertFromPaste") =>
  entrada.disparar("beforeinput", { inputType, dataTransfer: { getData: () => texto } });

test("com 100 caracteres, cada tecla é barrada e renova o recado com o mesmo texto", () => {
  const { entrada, escritos } = campoAbertoCom(CHEIO);
  assert.equal(digitar(entrada, "b"), true, "a tecla não entra");
  assert.equal(digitar(entrada, "c"), true);
  assert.equal(entrada.value, CHEIO);
  assert.deepEqual(escritos, [CHEIO, CHEIO]);
});

test("colar quando não cabe nada também renova, sem mudar o texto", () => {
  const { entrada, escritos } = campoAbertoCom(CHEIO);
  assert.equal(colar(entrada, "mais texto"), true);
  assert.equal(colar(entrada, "arrastado", "insertFromDrop"), true);
  assert.equal(entrada.value, CHEIO);
  assert.deepEqual(escritos, [CHEIO, CHEIO]);
});

test("colar a parte que cabe envia uma vez só, com o texto novo", () => {
  const { entrada, escritos } = campoAbertoCom("a".repeat(98));
  colar(entrada, "bcd");
  assert.deepEqual(escritos, ["a".repeat(98) + "bc"]);
});

test("colar sem texto e Enter não contam como escrever", () => {
  const { entrada, escritos } = campoAbertoCom(CHEIO);
  colar(entrada, "");
  digitar(entrada, null, "insertLineBreak");
  assert.deepEqual(escritos, []);
});

test("abaixo do limite, a tecla entra e o envio fica por conta do input", () => {
  const { entrada, escritos } = campoAbertoCom("oi");
  assert.equal(digitar(entrada, "!"), false);
  assert.deepEqual(escritos, []);
});
