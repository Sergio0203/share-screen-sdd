// Ícone na bandeja do sistema (FR-013; research §6): três estados, dica e menu vindos de
// estadoDaBandeja. Sem bandeja (GNOME puro), não cria nada e fechar a janela fecha o app.
import { app, Menu, nativeImage, Tray } from "electron";
import { caminhoDoRecurso } from "./caminhos.js";
import { abrirEntrarPeloLink } from "./entrar-link.js";
import { estadoDaBandeja, temBandeja } from "./logica/bandeja.js";

// Guardado no módulo: um Tray sem referência some quando o coletor de lixo passa.
let bandeja = null;

export function mostrarJanela(janela) {
  if (janela.isMinimized()) janela.restore();
  janela.show();
  janela.focus();
}

export function configurarBandeja(janelaPrincipal, estadoSala) {
  const existe = temBandeja({
    plataforma: process.platform,
    ambiente: process.env.XDG_CURRENT_DESKTOP,
  });
  if (!existe) return { temBandeja: false };

  const executar = {
    abrir: () => mostrarJanela(janelaPrincipal),
    entrarPeloLink: () => {
      mostrarJanela(janelaPrincipal);
      abrirEntrarPeloLink(janelaPrincipal);
    },
    ligarMicrofone: () => janelaPrincipal.webContents.send("telao:alternar-microfone"),
    desligarMicrofone: () => janelaPrincipal.webContents.send("telao:alternar-microfone"),
    sair: () => app.quit(),
  };

  function aplicar(estado) {
    const { icone, dica, menu } = estadoDaBandeja(estado);
    const imagem = nativeImage.createFromPath(caminhoDoRecurso(icone));
    if (bandeja) bandeja.setImage(imagem);
    else bandeja = new Tray(imagem);
    bandeja.setToolTip(dica);
    bandeja.setContextMenu(
      Menu.buildFromTemplate(
        menu.map((item) =>
          item.separador
            ? { type: "separator" }
            : { label: item.texto, click: () => executar[item.acao]() },
        ),
      ),
    );
  }

  aplicar(estadoSala.atual());
  estadoSala.aoMudar(aplicar);
  // No Windows o clique abre a janela; no Linux (AppIndicator) o clique abre o menu.
  bandeja.on("click", () => mostrarJanela(janelaPrincipal));
  app.on("will-quit", () => bandeja?.destroy());
  return { temBandeja: true };
}
