import { TEXTOS } from "./textos.js";

// Mídias dos outros que não chegaram, uma por trilha publicada (T15 research §1). Guardar pelo id da
// trilha, e não só pela pessoa, deixa a câmera em paz quando é a tela que falha. Toda falha tem fim:
// a mídia chega, é retirada, dispensada ou pedida de novo, a pessoa sai ou a conexão volta.
export function criarFalhasDeMidia(aoMudar) {
  // Id da trilha → { identidade, fonte }.
  const falhas = new Map();

  function apagar(deveSair) {
    const antes = falhas.size;
    for (const [idTrilha, falha] of falhas) if (deveSair(falha, idTrilha)) falhas.delete(idTrilha);
    if (falhas.size !== antes) aoMudar();
  }

  return {
    registrar(idTrilha, identidade, fonte) {
      if (falhas.has(idTrilha)) return;
      falhas.set(idTrilha, { identidade, fonte });
      aoMudar();
    },
    resolver: (idTrilha) => apagar((_falha, id) => id === idTrilha),
    chegou: (identidade, fonte) =>
      apagar((falha) => falha.identidade === identidade && falha.fonte === fonte),
    saiu: (identidade) => apagar((falha) => falha.identidade === identidade),
    // Apaga todas e devolve os ids das trilhas que tinham falhado.
    limpar() {
      const idsDasTrilhas = new Set(falhas.keys());
      apagar(() => true);
      return idsDasTrilhas;
    },
    idsDe: (fonte) => [
      ...new Set(
        [...falhas.values()].filter((f) => f.fonte === fonte).map(({ identidade }) => identidade),
      ),
    ],
  };
}

// O que dizer do som que não chega, ou null. A voz só importa com o microfone ligado, e o som de uma
// transmissão, só na que está aberta.
export function avisoDeSomSemChegar(lista, { semVoz, semSomDaTela, idAberta }) {
  const pessoaSemVoz = lista.find(({ id, microfone }) => microfone && semVoz.includes(id));
  if (pessoaSemVoz) return TEXTOS.naoFoiPossivelOuvir(pessoaSemVoz.nome);
  const aberta = lista.find(({ id, tela }) => id === idAberta && tela && semSomDaTela.includes(id));
  return aberta ? TEXTOS.naoFoiPossivelOuvirTransmissao(aberta.nome) : null;
}
