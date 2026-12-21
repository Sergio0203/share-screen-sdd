// Recados que o app desktop mostra sobre a tela real de quem transmite (T12;
// specs/012-recado-sobre-a-tela/contracts/ponte-recados.md): os dos outros sobre a transmissão da
// própria pessoa, na ordem do servidor. null = a pessoa não está compartilhando.
export function recadosParaATelaReal(lista, idProprio, compartilhando) {
  if (!compartilhando) return null;
  return lista
    .filter(
      ({ alvo, autor, texto }) => alvo === idProprio && autor !== idProprio && texto.trim() !== "",
    )
    .map(({ id, nome, texto, x, y, apagando }) => ({ id, nome, texto, x, y, apagando }));
}
