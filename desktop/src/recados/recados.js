// Página da janela dos recados (T12): desenha a lista que o app manda. A posição e os tempos são CSS.
const desenhados = new Map();

function criarRecado() {
  const elemento = document.createElement("div");
  elemento.className = "recado";
  const nome = document.createElement("span");
  nome.className = "nome-recado";
  const texto = document.createElement("span");
  elemento.append(nome, texto);
  return { elemento, nome, texto };
}

function mostrar(recados) {
  const ids = new Set(recados.map(({ id }) => id));
  for (const [id, { elemento }] of desenhados) {
    if (ids.has(id)) continue;
    elemento.remove();
    desenhados.delete(id);
  }
  recados.forEach(({ id, nome, texto, x, y, apagando }, ordem) => {
    const recado = desenhados.get(id) ?? criarRecado();
    recado.nome.textContent = nome;
    recado.texto.textContent = texto;
    recado.elemento.style.setProperty("--x", x);
    recado.elemento.style.setProperty("--y", y);
    // O último da lista fica por cima. Reordenar os elementos cortaria o deslize no meio.
    recado.elemento.style.zIndex = ordem;
    recado.elemento.classList.toggle("apagando", apagando);
    if (desenhados.has(id)) return;
    // Já posicionado: um recado novo nasce no lugar, sem deslizar.
    desenhados.set(id, recado);
    document.body.append(recado.elemento);
  });
}

// Teste da janela: a página pinta só as cores que o app procura na captura.
if (location.hash === "#controle") document.body.className = "controle";
if (location.hash === "#marca") document.body.className = "marca";

window.telaoRecados.aoMostrar(mostrar);
// Dois quadros: o primeiro já foi composto, com a proteção da janela valendo.
requestAnimationFrame(() => requestAnimationFrame(() => window.telaoRecados.pronta()));
