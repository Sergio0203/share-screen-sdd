// Onde os recados aparecem na tela real (T12; research §8): regras sem Electron.

// Monitor transmitido. Se o sistema não disse qual é, vale o único; com vários, nenhum, porque o
// monitor errado é pior que nenhum.
export function monitorDaTela({ displayId, monitores }) {
  const achado = monitores.find(({ id }) => String(id) === displayId);
  if (achado) return achado;
  return monitores.length === 1 ? monitores[0] : null;
}
