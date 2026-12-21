// Página de erro ao abrir o site (FR-005). Não tem preload: o processo principal passa o endereço
// do site e os textos pela query (contracts/ui-desktop.md).
const parametros = new URLSearchParams(location.search);
const site = parametros.get("site") ?? "";
const botao = document.getElementById("tentar-de-novo");

document.getElementById("texto").textContent = parametros.get("texto") ?? "";
botao.textContent = parametros.get("botao") ?? "";
botao.focus();

// Só volta para um endereço de site de verdade (ou o servidor local em desenvolvimento).
const enderecoAceito = /^(https:\/\/|http:\/\/localhost[:/]|http:\/\/127\.0\.0\.1[:/])/;

botao.addEventListener("click", () => {
  if (enderecoAceito.test(site + "/")) location.href = site;
});
