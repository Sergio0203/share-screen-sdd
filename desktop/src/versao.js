// Aviso de versão nova do app (FR-020; contracts/distribuicao.md). O repositório só publica
// releases do app desktop (research §11), então a "mais recente" é sempre do app.
import { app, dialog, shell } from "electron";
import { versaoMaisNova } from "./logica/versao.js";
import { TEXTOS } from "./textos.js";

const ENDERECO_RELEASE = "https://api.github.com/repos/Sergio0203/share-screen-sdd/releases/latest";

export async function verificarVersaoNova(janelaPrincipal) {
  let release = null;
  try {
    const resposta = await fetch(ENDERECO_RELEASE, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(5000),
    });
    if (resposta.status !== 200) return;
    release = await resposta.json();
  } catch {
    // Sem internet, limite da API ou resposta estranha: não é motivo para avisar ninguém.
    return;
  }
  if (!versaoMaisNova(app.getVersion(), release?.tag_name)) return;
  if (typeof release.html_url !== "string" || !release.html_url.startsWith("https://")) return;

  const { response } = await dialog.showMessageBox(janelaPrincipal, {
    type: "info",
    title: TEXTOS.nomeApp,
    message: TEXTOS.versaoNova,
    buttons: [TEXTOS.baixar, TEXTOS.agoraNao],
    defaultId: 0,
    cancelId: 1,
    noLink: true,
  });
  if (response === 0) shell.openExternal(release.html_url);
}
