// Decide qual compartilhamento de tela fica em destaque para cada pessoa e quais viram miniaturas
// (ver specs/005-compartilhar-tela/data-model.md e FR-017 da spec).
// T07 altera a FR-004 da T05: a própria tela entra como as outras (marcada com `propria`), para que
// quem compartilha possa apontar recados sobre ela.
// T13 altera a FR-018 da T05: a transmissão de outra pessoa só abre com um clique, então o destaque
// pode ser null com transmissões no ar (specs/013-controle-do-espectador/research.md §1).
// `escolha` é o id que a pessoa escolheu clicando em "Ver a tela de X", ou null.
export function escolherDestaque(lista, idVoce, escolha) {
  const compartilhamentos = lista
    .filter(({ tela }) => tela !== null && tela !== undefined)
    .map(({ id, nome, tela }) => ({
      id,
      nome,
      som: tela.som,
      inicio: tela.inicio,
      propria: id === idVoce,
    }))
    .sort((a, b) => b.inicio - a.inicio);

  const escolhido = compartilhamentos.find(({ id }) => id === escolha);
  const propria = compartilhamentos.find((item) => item.propria);
  const destaque = escolhido ?? propria ?? null;
  const miniaturas = compartilhamentos.filter((item) => item !== destaque);
  return { destaque, miniaturas };
}
