// Consultas ao Windows sobre janelas (T12; research §2 e §4): user32 e dwmapi pelo koffi, que já vai
// no pacote por causa do som. Só é carregado no Windows. As declarações são conferidas no pacote pelo
// .github/workflows/desktop.yml.
const WDA_EXCLUDEFROMCAPTURE = 0x11;
const DWMWA_EXTENDED_FRAME_BOUNDS = 9;
const GA_ROOTOWNER = 3;
const BYTES_DO_RECT = 16;

const NAO_EXISTE = Object.freeze({
  existe: false,
  minimizada: false,
  emUso: false,
  limites: null,
});

let carregamento = null;
let funcoes = null;

// Precisa terminar antes de estadoDaJanela, que é consultada a toda hora e não espera.
export function carregarFuncoesDeJanela() {
  carregamento ??= import("koffi").then((modulo) => {
    const koffi = modulo.default ?? modulo;
    const user32 = koffi.load("user32.dll");
    const dwmapi = koffi.load("dwmapi.dll");
    koffi.struct("RECT", { left: "int32_t", top: "int32_t", right: "int32_t", bottom: "int32_t" });
    // BOOL é um inteiro de 32 bits, verdadeiro se diferente de zero. Não declarar como `bool`: o koffi
    // olharia só o bit mais baixo, e um verdadeiro par viraria falso.
    funcoes = {
      GetWindowDisplayAffinity: user32.func(
        "int32_t __stdcall GetWindowDisplayAffinity(uintptr_t hWnd, _Out_ uint32_t *pdwAffinity)",
      ),
      IsWindow: user32.func("int32_t __stdcall IsWindow(uintptr_t hWnd)"),
      IsIconic: user32.func("int32_t __stdcall IsIconic(uintptr_t hWnd)"),
      GetForegroundWindow: user32.func("uintptr_t __stdcall GetForegroundWindow()"),
      GetAncestor: user32.func("uintptr_t __stdcall GetAncestor(uintptr_t hWnd, uint32_t gaFlags)"),
      DwmGetWindowAttribute: dwmapi.func(
        "int32_t __stdcall DwmGetWindowAttribute(uintptr_t hwnd, uint32_t dwAttribute, _Out_ RECT *pvAttribute, uint32_t cbAttribute)",
      ),
    };
  });
  return carregamento;
}

// Verdadeiro só se o sistema confirma que a janela está fora da captura. Na dúvida, falso.
export async function protegidaDaCaptura(janela) {
  try {
    await carregarFuncoesDeJanela();
    if (janela.isDestroyed()) return false;
    const afinidade = [0];
    const hwnd = janela.getNativeWindowHandle().readBigUInt64LE();
    return (
      funcoes.GetWindowDisplayAffinity(hwnd, afinidade) !== 0 &&
      afinidade[0] === WDA_EXCLUDEFROMCAPTURE
    );
  } catch (erro) {
    console.error("Recados sobre a tela: a proteção da janela não pôde ser lida:", erro);
    return false;
  }
}

// Janela transmitida: se existe, está minimizada, é a janela em uso, e os limites visíveis em pixels
// físicos (os mesmos que a captura usa). Uma caixa de diálogo do programa conta como ele.
export function estadoDaJanela(hwnd) {
  if (funcoes === null || hwnd === null) return NAO_EXISTE;
  try {
    if (funcoes.IsWindow(hwnd) === 0) return NAO_EXISTE;
    const donaDe = (janela) => Number(funcoes.GetAncestor(janela, GA_ROOTOWNER));
    const naFrente = Number(funcoes.GetForegroundWindow());
    return {
      existe: true,
      minimizada: funcoes.IsIconic(hwnd) !== 0,
      emUso: naFrente !== 0 && donaDe(naFrente) === donaDe(hwnd),
      limites: limitesVisiveis(hwnd),
    };
  } catch (erro) {
    console.error("Recados sobre a tela: a janela transmitida não pôde ser lida:", erro);
    return NAO_EXISTE;
  }
}

function limitesVisiveis(hwnd) {
  const retangulo = {};
  const resultado = funcoes.DwmGetWindowAttribute(
    hwnd,
    DWMWA_EXTENDED_FRAME_BOUNDS,
    retangulo,
    BYTES_DO_RECT,
  );
  if (resultado !== 0) return null;
  const { left, top, right, bottom } = retangulo;
  return { x: left, y: top, width: right - left, height: bottom - top };
}
