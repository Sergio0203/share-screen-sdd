// Espelho do estado que o site informa pela ponte (data-model.md "Estado na sala"). A bandeja e o
// atalho leem daqui.
const FORA_DE_SALA = Object.freeze({ naSala: false, microfone: false });

export function criarEstadoSala() {
  let estado = FORA_DE_SALA;
  const ouvintes = [];

  function mudar(novo) {
    if (novo.naSala === estado.naSala && novo.microfone === estado.microfone) return;
    estado = Object.freeze(novo);
    for (const ouvinte of ouvintes) ouvinte(estado);
  }

  return {
    atual: () => estado,
    aoMudar: (ouvinte) => ouvintes.push(ouvinte),
    informarSala(naSala) {
      if (typeof naSala !== "boolean") return;
      // Entrar começa com o microfone desligado, como na sala (T03).
      mudar(naSala ? { naSala: true, microfone: estado.naSala && estado.microfone } : FORA_DE_SALA);
    },
    informarMicrofone(ligado) {
      if (typeof ligado !== "boolean" || !estado.naSala) return;
      mudar({ naSala: true, microfone: ligado });
    },
    // Outra página carregou na janela: até o site informar de novo, está fora de sala.
    reiniciar: () => mudar(FORA_DE_SALA),
  };
}
