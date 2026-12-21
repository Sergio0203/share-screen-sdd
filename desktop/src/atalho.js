// Atalho global Ctrl+Shift+M: liga e desliga o microfone com o Telão em segundo plano
// (FR-010 a FR-012; research §7). O site faz o resto, como se fosse o clique no botão.
import { app, dialog, globalShortcut, Notification } from "electron";
import { ATALHO_MICROFONE } from "./config.js";
import { acaoDoAtalho, avisosDoAtalho } from "./logica/atalho.js";
import { TEXTOS } from "./textos.js";

// Tempo em que uma mudança do microfone ainda é resposta ao atalho e ganha notificação.
const JANELA_DA_NOTIFICACAO_MS = 3000;

const TEXTO_DO_AVISO = {
  atalhoIndisponivel: TEXTOS.atalhoIndisponivel,
  atalhoWayland: TEXTOS.avisoAtalhoWayland,
};

export function configurarAtalho(janelaPrincipal, estadoSala, preferencias) {
  let ultimoPedido = 0;

  const registrado = globalShortcut.register(ATALHO_MICROFONE, () => {
    if (acaoDoAtalho(estadoSala.atual()) !== "alternar") return;
    ultimoPedido = Date.now();
    janelaPrincipal.webContents.send("telao:alternar-microfone");
  });

  // FR-012: com o app em segundo plano, a notificação confirma o que o atalho fez.
  let microfoneAntes = estadoSala.atual().microfone;
  estadoSala.aoMudar((atual) => {
    const mudouMicrofone = atual.naSala && atual.microfone !== microfoneAntes;
    microfoneAntes = atual.microfone;
    if (!mudouMicrofone) return;
    if (Date.now() - ultimoPedido > JANELA_DA_NOTIFICACAO_MS) return;
    ultimoPedido = 0;
    if (!Notification.isSupported()) return;
    new Notification({
      title: TEXTOS.nomeApp,
      body: atual.microfone ? TEXTOS.microfoneLigado : TEXTOS.microfoneDesligado,
    }).show();
  });

  app.on("will-quit", () => globalShortcut.unregisterAll());

  mostrarAvisos(
    janelaPrincipal,
    preferencias,
    avisosDoAtalho({
      registrado,
      wayland: process.env.XDG_SESSION_TYPE === "wayland",
      preferencias: preferencias.atual(),
    }),
  );
}

// FR-011 e FR-011a: um aviso de cada vez, com título "Telão" e botão "OK".
async function mostrarAvisos(janela, preferencias, avisos) {
  for (const aviso of avisos) {
    await dialog.showMessageBox(janela, {
      type: "info",
      title: TEXTOS.nomeApp,
      message: TEXTO_DO_AVISO[aviso],
      buttons: [TEXTOS.ok],
    });
    if (aviso === "atalhoWayland") preferencias.marcarAviso("atalhoWayland");
  }
}
