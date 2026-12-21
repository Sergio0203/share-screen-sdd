// O título de cada janela é sempre o do app (TEXTOS), não o <title> da página carregada.
export function manterTitulo(janela, titulo) {
  janela.setTitle(titulo);
  janela.on("page-title-updated", (evento) => evento.preventDefault());
}
