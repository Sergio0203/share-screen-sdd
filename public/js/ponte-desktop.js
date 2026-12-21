// Ponte com o app desktop (specs/011-app-desktop/contracts/ponte-desktop.md). Dentro do app, o
// preload expõe window.telaoDesktop; no navegador ele não existe e estas funções não fazem nada.
export function criarPonteDesktop(ponte = globalThis.telaoDesktop) {
  if (!ponte) {
    return {
      entrouNaSala() {},
      saiuDaSala() {},
      microfoneMudou() {},
      aoPedirAlternarMicrofone() {},
      somDaTela: async () => false,
      pararSomDaTela() {},
      somFalhou() {},
      informarRecados() {},
    };
  }
  return {
    entrouNaSala: () => ponte.informarSala(true),
    saiuDaSala: () => ponte.informarSala(false),
    microfoneMudou: (ligado) => ponte.informarMicrofone(ligado),
    aoPedirAlternarMicrofone: (funcao) => ponte.aoPedirAlternarMicrofone(funcao),
    // Som da tela captado pelo app no Windows (research §15): true = o PCM vai chegar em aoReceber.
    somDaTela: async (aoReceber) => (await ponte.somDaTela?.(aoReceber)) === true,
    pararSomDaTela: () => ponte.pararSomDaTela?.(),
    // A faixa não pôde ser montada: o app para a captura e mostra o aviso (FR-007a).
    somFalhou: () => ponte.somFalhou?.(),
    // Recados sobre a tela real de quem transmite (T12). O app até a 1.1.0 não tem a função.
    informarRecados: (lista) => ponte.informarRecados?.(lista),
  };
}
