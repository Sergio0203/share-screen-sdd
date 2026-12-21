// Seletor "Escolha o que compartilhar" (FR-006 a FR-008; contracts/ui-desktop.md). Recebe do
// processo principal as fontes já agrupadas, os textos e se o som pode ir junto.
const seletor = window.telaoSeletor;
const botaoCompartilhar = document.getElementById("compartilhar");
const caixaSom = document.getElementById("compartilhar-som");
let escolhida = null;
let somPermitido = false;

seletor.aoReceberFontes(({ textos, plataforma, somPermitido: permitido, telas, janelas }) => {
  somPermitido = permitido;
  document.getElementById("titulo").textContent = textos.tituloSeletor;
  document.getElementById("titulo-telas").textContent = textos.grupoTelas;
  document.getElementById("titulo-janelas").textContent = textos.grupoJanelas;
  document.getElementById("texto-som").textContent = textos.compartilharSom;
  document.getElementById("cancelar").textContent = textos.cancelar;
  botaoCompartilhar.textContent = textos.compartilhar;

  // Som: caixa só no Windows onde é permitido; senão um aviso (FR-007, FR-008).
  document.getElementById("opcao-som").hidden = !permitido;
  const aviso = document.getElementById("aviso-som");
  const textoAviso =
    plataforma === "win32" ? (permitido ? "" : textos.avisoWindowsSemSom) : textos.avisoLinuxSemSom;
  aviso.textContent = textoAviso;
  aviso.hidden = textoAviso === "";

  mostrarGrupo("telas", telas);
  mostrarGrupo("janelas", janelas);
  document.querySelector(".fonte")?.focus();
});

function mostrarGrupo(grupo, itens) {
  document.getElementById(`grupo-${grupo}`).hidden = itens.length === 0;
  const lista = document.getElementById(`lista-${grupo}`);
  lista.replaceChildren(...itens.map(criarCartao));
}

function criarCartao(item) {
  const cartao = document.createElement("button");
  cartao.type = "button";
  cartao.className = "fonte";
  cartao.setAttribute("aria-pressed", "false");
  cartao.dataset.id = item.id;

  const previa = document.createElement("span");
  previa.className = "previa";
  const imagem = item.miniatura ?? item.icone;
  if (imagem) {
    const img = document.createElement("img");
    img.src = imagem;
    img.alt = "";
    if (!item.miniatura) img.className = "icone";
    previa.append(img);
  }
  const nome = document.createElement("span");
  nome.className = "nome";
  nome.textContent = item.nome;
  nome.title = item.nome;

  cartao.append(previa, nome);
  cartao.addEventListener("click", () => selecionar(cartao));
  cartao.addEventListener("dblclick", () => {
    selecionar(cartao);
    compartilhar();
  });
  return cartao;
}

function selecionar(cartao) {
  for (const outro of document.querySelectorAll(".fonte")) {
    outro.setAttribute("aria-pressed", String(outro === cartao));
  }
  escolhida = cartao.dataset.id;
  botaoCompartilhar.disabled = false;
}

function compartilhar() {
  if (!escolhida) return;
  seletor.escolher({ id: escolhida, comSom: somPermitido && caixaSom.checked });
}

botaoCompartilhar.addEventListener("click", compartilhar);
document.getElementById("cancelar").addEventListener("click", () => seletor.cancelar());

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") seletor.cancelar();
  // Setas andam entre os cartões, na ordem da tela.
  if (evento.key === "ArrowRight" || evento.key === "ArrowLeft") {
    const cartoes = [...document.querySelectorAll(".fonte")];
    const atual = cartoes.indexOf(document.activeElement);
    if (atual === -1) return;
    const passo = evento.key === "ArrowRight" ? 1 : -1;
    cartoes[(atual + passo + cartoes.length) % cartoes.length].focus();
    evento.preventDefault();
  }
});
