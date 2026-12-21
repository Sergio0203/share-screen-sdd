// Recados sobre a tela de quem transmite (T12): onde há suporte e a validação do que o site manda
// (specs/012-recado-sobre-a-tela/data-model.md, research §2 e §3).

// Windows 10 versão 2004: a partir dele uma janela pode ficar fora da captura.
const BUILD_MINIMO_DO_WINDOWS = 19041;

// A sala tem até 6 pessoas, e cada uma escreve um recado por vez.
const RECADOS_NO_MAXIMO = 6;
const ID_NO_MAXIMO = 64;
const NOME_NO_MAXIMO = 200;
// O limite de 100 caracteres é do servidor; este é só uma defesa (um emoji composto ocupa várias
// unidades de texto).
const TEXTO_NO_MAXIMO = 2000;

export function suportaRecadosNaTela({ plataforma, versaoSistema, ambiente }) {
  if (plataforma === "win32") {
    const build = Number(String(versaoSistema ?? "").split(".")[2]);
    return build >= BUILD_MINIMO_DO_WINDOWS;
  }
  if (plataforma !== "linux") return false;
  // Só uma sessão X11 de verdade: o XWayland tem DISPLAY, mas também WAYLAND_DISPLAY.
  return (
    Boolean(ambiente.DISPLAY) &&
    !ambiente.WAYLAND_DISPLAY &&
    ambiente.XDG_SESSION_TYPE !== "wayland"
  );
}

// null = a pessoa não está transmitindo; undefined = mensagem inválida, a ignorar.
export function validarRecados(entrada) {
  if (entrada === null) return null;
  if (!Array.isArray(entrada) || entrada.length > RECADOS_NO_MAXIMO) return undefined;
  const ids = new Set();
  const validos = [];
  for (const item of entrada) {
    if (!recadoValido(item) || ids.has(item.id)) continue;
    ids.add(item.id);
    const { id, nome, texto, x, y, apagando } = item;
    validos.push({ id, nome, texto, x, y, apagando });
  }
  return validos;
}

function recadoValido(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    textoEntre(item.id, ID_NO_MAXIMO) &&
    textoEntre(item.nome, NOME_NO_MAXIMO) &&
    textoEntre(item.texto, TEXTO_NO_MAXIMO) &&
    item.texto.trim() !== "" &&
    fracao(item.x) &&
    fracao(item.y) &&
    typeof item.apagando === "boolean"
  );
}

const textoEntre = (valor, maximo) =>
  typeof valor === "string" && valor.length >= 1 && valor.length <= maximo;

const fracao = (valor) => Number.isFinite(valor) && valor >= 0 && valor <= 1;

// Contorno da proteção no Windows (config.js): número entre 0 e 1, ou null para não usar.
export function opacidadeDosRecados(variavel) {
  const valor = Number(variavel);
  return valor > 0 && valor < 1 ? valor : null;
}
