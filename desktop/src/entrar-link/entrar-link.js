// Janela "Entrar numa sala…" (FR-004). Quem valida o código ou o link é o processo principal
// (desktop/src/entrar-link.js); aqui só o formulário.
const { textos, entrar, cancelar } = window.telaoLink;
const campo = document.getElementById("link");
const erro = document.getElementById("erro");

document.getElementById("rotulo").textContent = textos.coleOLink;
document.getElementById("entrar").textContent = textos.entrar;
document.getElementById("cancelar").textContent = textos.cancelar;
campo.focus();

campo.addEventListener("input", () => (erro.textContent = ""));

document.getElementById("formulario").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const aceito = await entrar(campo.value);
  if (!aceito) {
    erro.textContent = textos.linkInvalido;
    campo.select();
  }
});

document.getElementById("cancelar").addEventListener("click", () => cancelar());
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") cancelar();
});
