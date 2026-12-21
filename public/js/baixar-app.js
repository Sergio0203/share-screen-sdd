// Botão "Baixar o app" da tela inicial (FR-022; specs/011-app-desktop/research.md §16).

export const ENDERECO_DOWNLOADS = "https://github.com/Sergio0203/share-screen-sdd/releases/latest";

// Só em computador com Windows ou Linux, fora do app. O Android também traz "Linux" no user agent,
// e o ChromeOS ("CrOS") traz "X11", mas o app não instala em nenhum dos dois.
export function deveMostrarBaixarApp({ userAgent, userAgentData, noApp }) {
  if (noApp) return false;
  if (typeof userAgent !== "string") return false;
  if (userAgentData?.mobile === true) return false;
  if (/Electron\//.test(userAgent)) return false;
  if (/Android|iPhone|iPad|iPod|Mobile|CrOS/i.test(userAgent)) return false;
  return /Windows NT/.test(userAgent) || /Linux|X11/.test(userAgent);
}
