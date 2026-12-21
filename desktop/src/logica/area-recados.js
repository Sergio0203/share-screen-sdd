// Onde os recados aparecem na tela real (T12; research §8): regras sem Electron.

// Monitor transmitido. Se o sistema não disse qual é, vale o único; com vários, nenhum, porque o
// monitor errado é pior que nenhum.
export function monitorDaTela({ displayId, monitores }) {
  const achado = monitores.find(({ id }) => String(id) === displayId);
  if (achado) return achado;
  return monitores.length === 1 ? monitores[0] : null;
}

// Janela transmitida (US3, só no Windows): os limites dela, só enquanto é a janela em uso. Recebe o
// estado lido do sistema (janelas-windows.js), com os limites já em DIP.
export function areaDaJanela({ existe, minimizada, emUso, limites }) {
  if (!existe || minimizada || !emUso || limites === null) return null;
  return limites.width > 0 && limites.height > 0 ? limites : null;
}
