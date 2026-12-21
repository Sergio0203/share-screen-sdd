// Janela principal: abre o site implantado, mostra o erro sem internet, manda links externos
// para o navegador e tem o menu "Telão" (research §3, §9; contracts/ui-desktop.md).
import { app, BrowserWindow, ipcMain, Menu, Notification, shell } from "electron";
import { caminhoDoRecurso, caminhoEmSrc } from "./caminhos.js";
import { ENDERECO_SITE } from "./config.js";
import { abrirEntrarPeloLink } from "./entrar-link.js";
import { deveMostrarErro, enderecoDaPaginaDeErro, erroHttpDoSite } from "./logica/carregamento.js";
import { acaoAoFecharJanela } from "./logica/janela.js";
import { ehDoSite } from "./logica/link-sala.js";
import { TEM_RECADOS_NA_TELA } from "./recados-na-tela.js";
import { TEXTOS } from "./textos.js";
import { manterTitulo } from "./titulo.js";

export function criarJanelaPrincipal(preferencias) {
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
      // Escondida na bandeja, a pessoa continua na sala: a página não pode ser freada.
      backgroundThrottling: false,
      // O som da tela no Windows passa por um AudioContext (research §15), que não pode nascer
      // suspenso.
      autoplayPolicy: "no-user-gesture-required",
    },
  });
  manterTitulo(janela, TEXTOS.nomeApp);
  mostrarErroSemInternet(janela);
  abrirLinksExternosNoNavegador(janela);
  Menu.setApplicationMenu(criarMenu(janela, preferencias));
  janela.loadURL(ENDERECO_SITE);
  return janela;
}

// A ponte do site (preload.cjs) informa a sala e o microfone. Só vale o que vem do frame principal
// da janela principal. Uma navegação que de fato aconteceu no frame principal (recarregar, outro
// endereço) volta a "fora de sala"; did-start-navigation não serve, porque dispara também quando o
// will-navigate cancela (ex.: arrastar um link para a janela) e a pessoa continua na sala.
export function acompanharSala(janela, estadoSala) {
  const daJanela = (evento) => evento.senderFrame === janela.webContents.mainFrame;
  ipcMain.on("telao:sala", (evento, naSala) => {
    if (daJanela(evento)) estadoSala.informarSala(naSala);
  });
  ipcMain.on("telao:microfone", (evento, ligado) => {
    if (daJanela(evento)) estadoSala.informarMicrofone(ligado);
  });
  // did-navigate é só do frame principal e não dispara na mesma página (did-navigate-in-page).
  janela.webContents.on("did-navigate", () => estadoSala.reiniciar());
}

// FR-014 e FR-015: numa sala, com bandeja, fechar a janela só a esconde (a pessoa continua na
// sala); "Sair" (menu ou bandeja) e os demais casos fecham de verdade: a página encerra e os outros
// veem a pessoa sair.
export function controlarFechamento(janela, { estadoSala, temBandeja, preferencias }) {
  let saindo = false;
  app.on("before-quit", () => {
    saindo = true;
  });
  janela.on("close", (evento) => {
    const { naSala } = estadoSala.atual();
    if (acaoAoFecharJanela({ naSala, temBandeja, saindo }) !== "esconder") return;
    evento.preventDefault();
    janela.hide();
    if (!preferencias.avisoPendente("bandeja")) return;
    preferencias.marcarAviso("bandeja");
    if (Notification.isSupported()) {
      new Notification({ title: TEXTOS.nomeApp, body: TEXTOS.avisoBandeja }).show();
    }
  });
}

function estaNaPaginaDeErro(janela) {
  return janela.webContents.getURL().startsWith("file:");
}

// FR-005: sem internet ou com o site fora do ar, a página local de erro com "Tentar de novo".
function mostrarErroSemInternet(janela) {
  const mostrarErro = () =>
    janela.loadFile(caminhoEmSrc("erro", "erro.html"), {
      search: enderecoDaPaginaDeErro({
        enderecoSite: ENDERECO_SITE,
        texto: TEXTOS.erroAbrirSite,
        botao: TEXTOS.tentarDeNovo,
      }),
    });
  janela.webContents.on("did-fail-load", (_evento, codigo, _descricao, _url, framePrincipal) => {
    if (deveMostrarErro({ codigo, framePrincipal })) mostrarErro();
  });
  // Site fora do ar atrás do proxy: a resposta 5xx não é falha de carregamento.
  janela.webContents.on("did-navigate", (_evento, url, codigoHttp) => {
    if (erroHttpDoSite({ url, codigoHttp, enderecoSite: ENDERECO_SITE })) mostrarErro();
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

function criarMenu(janela, preferencias) {
  const menu = Menu.buildFromTemplate([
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
        {
          id: "recados",
          type: "checkbox",
          label: TEXTOS.recadosSobreATela,
          checked: preferencias.recadosLigados(),
          visible: TEM_RECADOS_NA_TELA,
          click: () => preferencias.alternarRecados(),
        },
        { type: "separator" },
        { label: TEXTOS.sair, accelerator: "CmdOrCtrl+Q", click: () => app.quit() },
      ],
    },
  ]);
  // A opção também muda pela bandeja.
  const opcao = menu.getMenuItemById("recados");
  preferencias.aoMudarRecados(() => (opcao.checked = preferencias.recadosLigados()));
  return menu;
}
