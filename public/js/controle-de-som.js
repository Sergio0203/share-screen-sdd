import { TEXTOS } from "./textos.js";
import { criarIcone } from "./icones.js";

const PASSO_DO_VOLUME = 5;

// Silenciar + volume, usado sobre a transmissão e na voz de cada pessoa (T13 research §6). Os
// elementos são criados uma vez só: recriá-los soltaria o arraste e tiraria o foco.
// `aoExperimentar(volume)` é chamado a cada passo do arraste e `aoMudar(volume)`, ao soltar.
export function criarControleDeSom({ aoExperimentar, aoMudar, aoAlternarMudo }) {
  const botao = document.createElement("button");
  botao.className = "controle";
  botao.addEventListener("click", () => aoAlternarMudo());

  const volume = document.createElement("input");
  Object.assign(volume, { type: "range", min: 0, max: 100, step: PASSO_DO_VOLUME });
  volume.className = "volume";
  volume.addEventListener("input", () => aoExperimentar(Number(volume.value)));
  volume.addEventListener("change", () => aoMudar(Number(volume.value)));

  const elemento = document.createElement("div");
  elemento.className = "controle-de-som";
  elemento.append(botao, volume);

  // `rotulos`: { silenciar, ouvir, volume }. `ajustavel` falso (iPhone): só silenciar.
  function atualizar({ volume: valor, mudo, ajustavel, rotulos }) {
    trocarIcone(botao, mudo ? "som-desligado" : "som");
    botao.setAttribute("aria-label", mudo ? rotulos.ouvir : rotulos.silenciar);
    const mostrado = mudo ? 0 : valor;
    volume.value = mostrado;
    volume.hidden = !ajustavel;
    volume.style.setProperty("--preenchido", `${mostrado}%`);
    volume.setAttribute("aria-label", rotulos.volume);
    volume.setAttribute("aria-valuetext", mudo ? TEXTOS.silenciado : TEXTOS.porcentagem(valor));
  }

  return { elemento, atualizar };
}

// Só troca quando muda: um ícone trocado entre apertar e soltar o mouse pode perder o clique.
export function trocarIcone(botao, nome) {
  if (botao.dataset.icone === nome) return;
  botao.dataset.icone = nome;
  botao.replaceChildren(criarIcone(nome));
}
