// Consultas ao Windows sobre janelas (T12; research §2): user32 pelo koffi, que já vai no pacote por
// causa do som. Só é carregado no Windows.
const WDA_EXCLUDEFROMCAPTURE = 0x11;

let funcoes = null;

function carregar() {
  funcoes ??= import("koffi").then((modulo) => {
    const koffi = modulo.default ?? modulo;
    const user32 = koffi.load("user32.dll");
    return {
      GetWindowDisplayAffinity: user32.func(
        "bool __stdcall GetWindowDisplayAffinity(uintptr_t hWnd, _Out_ uint32_t *pdwAffinity)",
      ),
    };
  });
  return funcoes;
}

// Verdadeiro só se o sistema confirma que a janela está fora da captura. Na dúvida, falso.
export async function protegidaDaCaptura(janela) {
  try {
    const { GetWindowDisplayAffinity } = await carregar();
    if (janela.isDestroyed()) return false;
    const afinidade = [0];
    const hwnd = janela.getNativeWindowHandle().readBigUInt64LE();
    return GetWindowDisplayAffinity(hwnd, afinidade) && afinidade[0] === WDA_EXCLUDEFROMCAPTURE;
  } catch (erro) {
    console.error("Recados sobre a tela: a proteção da janela não pôde ser lida:", erro);
    return false;
  }
}
