// Janela principal: abre o site implantado, mostra o erro sem internet, manda links externos
// para o navegador e tem o menu "Telão" (research §3, §9; contracts/ui-desktop.md).
import { app, BrowserWindow, ipcMain, Menu, shell } from "electron";
import { caminhoDoRecurso, caminhoEmSrc } from "./caminhos.js";
import { ENDERECO_SITE } from "./config.js";
import { abrirEntrarPeloLink } from "./entrar-link.js";
import { deveMostrarErro, enderecoDaPaginaDeErro } from "./logica/carregamento.js";
import { ehDoSite } from "./logica/link-sala.js";
import { TEXTOS } from "./textos.js";
import { manterTitulo } from "./titulo.js";

export function criarJanelaPrincipal() {
  const janela = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: TEXTOS.nomeApp,
    icon: caminhoDoRecurso("icone.png"),
    backgroundColor: "#0a0a0a",
    autoHideMenuBar: false,
    webPreferences: {
      // Único preload da janela: a ponte com o site (contracts/ponte-desktop.md). Ele só age nas
      // páginas do site, cuja origem recebe por argumento.
      preload: caminhoEmSrc("preload.cjs"),
      additionalArguments: [`--telao-site=${ENDERECO_SITE}`],
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  manterTitulo(janela, TEXTOS.nomeApp);
  mostrarErroSemInternet(janela);
  abrirLinksExternosNoNavegador(janela);
  Menu.setApplicationMenu(criarMenu(janela));
  janela.loadURL(ENDERECO_SITE);
  return janela;
}

// A ponte do site (preload.cjs) informa a sala e o microfone. Só vale o que vem do frame principal
// da janela principal; uma navegação nova (recarregar, outro endereço) volta a "fora de sala".
export function acompanharSala(janela, estadoSala) {
  const daJanela = (evento) => evento.senderFrame === janela.webContents.mainFrame;
  ipcMain.on("telao:sala", (evento, naSala) => {
    if (daJanela(evento)) estadoSala.informarSala(naSala);
  });
  ipcMain.on("telao:microfone", (evento, ligado) => {
    if (daJanela(evento)) estadoSala.informarMicrofone(ligado);
  });
  janela.webContents.on("did-start-navigation", (detalhes) => {
    if (detalhes.isMainFrame && !detalhes.isSameDocument) estadoSala.reiniciar();
  });
}

function estaNaPaginaDeErro(janela) {
  return janela.webContents.getURL().startsWith("file:");
}

// FR-005: sem internet ou com o site fora do ar, a página local de erro com "Tentar de novo".
function mostrarErroSemInternet(janela) {
  janela.webContents.on("did-fail-load", (_evento, codigo, _descricao, _url, framePrincipal) => {
    if (!deveMostrarErro({ codigo, framePrincipal })) return;
    janela.loadFile(caminhoEmSrc("erro", "erro.html"), {
      search: enderecoDaPaginaDeErro({
        enderecoSite: ENDERECO_SITE,
        texto: TEXTOS.erroAbrirSite,
        botao: TEXTOS.tentarDeNovo,
      }),
    });
  });
}

// FR-017: o que não é do site abre no navegador padrão. O "Tentar de novo" da página de erro
// navega para o site e por isso é permitido.
function abrirLinksExternosNoNavegador(janela) {
  const abrirFora = (endereco) => {
    if (/^https?:\/\//.test(endereco)) shell.openExternal(endereco);
  };
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (!ehDoSite(url, ENDERECO_SITE)) abrirFora(url);
    return { action: "deny" };
  });
  janela.webContents.on("will-navigate", (evento, url) => {
    if (ehDoSite(url, ENDERECO_SITE)) return;
    evento.preventDefault();
    abrirFora(url);
  });
}

function criarMenu(janela) {
  return Menu.buildFromTemplate([
    {
      label: TEXTOS.nomeApp,
      submenu: [
        { label: TEXTOS.entrarPeloLink, click: () => abrirEntrarPeloLink(janela) },
        {
          label: TEXTOS.recarregar,
          accelerator: "CmdOrCtrl+R",
          click: () => {
            if (estaNaPaginaDeErro(janela)) janela.loadURL(ENDERECO_SITE);
            else janela.webContents.reload();
          },
        },
        { type: "separator" },
        { label: TEXTOS.sair, accelerator: "CmdOrCtrl+Q", click: () => app.quit() },
      ],
    },
  ]);
}
