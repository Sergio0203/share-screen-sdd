// Lógica de cópia do código e do link da sala para a área de transferência (ver specs/001-criar-sala/research.md §5).
// As dependências do navegador são injetáveis para permitir testes sem navegador.

// Deve ser chamada SINCRONAMENTE dentro do handler do clique: os navegadores só permitem escrever
// na área de transferência durante o gesto do usuário. Com ClipboardItem, a escrita começa já,
// recebendo o texto como promessa que resolve quando o servidor responder.
// Devolve Promise<boolean>: true se copiou; false se bloqueado ou indisponível. Nunca rejeita.
export async function copiarAoCriar(
  promessaTexto,
  { clipboard = globalThis.navigator?.clipboard, ClipboardItemCls = globalThis.ClipboardItem } = {},
) {
  try {
    if (!clipboard) return false;
    if (ClipboardItemCls && clipboard.write) {
      const promessaBlob = promessaTexto.then((texto) => new Blob([texto], { type: "text/plain" }));
      await clipboard.write([new ClipboardItemCls({ "text/plain": promessaBlob })]);
      return true;
    }
    if (!clipboard.writeText) return false;
    await clipboard.writeText(await promessaTexto);
    return true;
  } catch {
    return false;
  }
}

// Cópia acionada pelo botões "Copiar código" e "Copiar link". Devolve Promise<boolean>; nunca rejeita.
export async function copiarTexto(texto, { clipboard = globalThis.navigator?.clipboard } = {}) {
  try {
    if (!clipboard?.writeText) return false;
    await clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}
