// Erro ao abrir o site (FR-005; specs/011-app-desktop/contracts/ui-desktop.md).

// -3 (ERR_ABORTED) é uma navegação cancelada por outra, não falta de internet.
const NAVEGACAO_CANCELADA = -3;

export function deveMostrarErro({ codigo, framePrincipal }) {
  return framePrincipal === true && codigo !== NAVEGACAO_CANCELADA;
}

// A página de erro não tem preload: recebe tudo o que mostra pela query.
export function enderecoDaPaginaDeErro({ enderecoSite, texto, botao }) {
  return new URLSearchParams({ site: enderecoSite, texto, botao }).toString();
}
