// Ponte com o app desktop (specs/011-app-desktop/contracts/ponte-desktop.md). Dentro do app, o
// preload expõe window.telaoDesktop; no navegador ele não existe e estas funções não fazem nada.
export function criarPonteDesktop(ponte = globalThis.telaoDesktop) {
  if (!ponte) {
    return {
      entrouNaSala() {},
      saiuDaSala() {},
      microfoneMudou() {},
      aoPedirAlternarMicrofone() {},
    };
  }
  return {
    entrouNaSala: () => ponte.informarSala(true),
    saiuDaSala: () => ponte.informarSala(false),
    microfoneMudou: (ligado) => ponte.informarMicrofone(ligado),
    aoPedirAlternarMicrofone: (funcao) => ponte.aoPedirAlternarMicrofone(funcao),
  };
}
