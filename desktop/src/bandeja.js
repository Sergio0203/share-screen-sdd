// Ícone na bandeja do sistema (FR-013; research §6): três estados, dica e menu vindos de
// estadoDaBandeja. Sem bandeja (GNOME puro), não cria nada e fechar a janela fecha o app.
import { app, Menu, nativeImage, Tray } from "electron";
import { caminhoDoRecurso } from "./caminhos.js";
import { abrirEntrarPeloLink } from "./entrar-link.js";
import { estadoDaBandeja, temBandeja } from "./logica/bandeja.js";
import { TEM_RECADOS_NA_TELA } from "./recados-na-tela.js";

// Guardado no módulo: um Tray sem referência some quando o coletor de lixo passa.
let bandeja = null;

export function mostrarJanela(janela) {
  if (janela.isMinimized()) janela.restore();
  janela.show();
  janela.focus();
}

export function configurarBandeja(janelaPrincipal, estadoSala, preferencias) {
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
    alternarRecados: () => preferencias.alternarRecados(),
    sair: () => app.quit(),
  };

  function aplicar(estado) {
    const { icone, dica, menu } = estadoDaBandeja({
      ...estado,
      recados: TEM_RECADOS_NA_TELA ? preferencias.recadosLigados() : null,
    });
    const imagem = nativeImage.createFromPath(caminhoDoRecurso(icone));
    if (bandeja) bandeja.setImage(imagem);
    else bandeja = new Tray(imagem);
    bandeja.setToolTip(dica);
    bandeja.setContextMenu(
      Menu.buildFromTemplate(
        menu.map((item) => {
          if (item.separador) return { type: "separator" };
          const comum = { label: item.texto, click: () => executar[item.acao]() };
          if (item.marcado === undefined) return comum;
          return { ...comum, type: "checkbox", checked: item.marcado };
        }),
      ),
    );
  }

  aplicar(estadoSala.atual());
  estadoSala.aoMudar(aplicar);
  preferencias.aoMudarRecados(() => aplicar(estadoSala.atual()));
  // No Windows o clique abre a janela; no Linux (AppIndicator) o clique abre o menu.
  bandeja.on("click", () => mostrarJanela(janelaPrincipal));
  app.on("will-quit", () => bandeja?.destroy());
  return { temBandeja: true };
}
