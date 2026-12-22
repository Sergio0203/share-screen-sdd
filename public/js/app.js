import { TEXTOS } from "./textos.js";
import {
  formatarCodigo,
  interpretarEntrada,
  lerCodigo,
  motivoDaResposta,
  soletrarCodigo,
} from "./codigo-sala.js";
import { copiarAoCriar, copiarTexto } from "./copiar.js";
import { NOME_MAXIMO, motivoNomeInvalido, normalizarNome } from "./nome.js";
import { rotularParticipantes, souAnfitriao } from "./participantes.js";
import { quadrosDeVideo } from "./quadros.js";
import { mostrarQuadros } from "./area-videos.js";
import { escolherDestaque } from "./destaque.js";
import { criarAreaTela } from "./area-tela.js";
import { avisoDeSomSemChegar } from "./falhas-midia.js";
import { criarMidia } from "./midia.js";
import { FONTES } from "./midia-estado.js";
import { criarControleDeSom, trocarIcone } from "./controle-de-som.js";
import { criarVolumes, mudancaDeVolumePermitida, somPara } from "./volumes.js";
import { Room } from "./livekit-client.js";
import { QUALIDADES, descreverQualidadeAtiva, qualidadePorId } from "./qualidades.js";
import { classificarErroCaptura, classificarErroCompartilhamento } from "./midia-regras.js";
import { criarIcone } from "./icones.js";
import { criarPonteDesktop } from "./ponte-desktop.js";
import { recadosParaATelaReal } from "./recados-tela-real.js";
import { ENDERECO_DOWNLOADS, deveMostrarBaixarApp } from "./baixar-app.js";
import { criarSomDoDesktop } from "./som-desktop.js";
import {
  animarEntrada,
  ordenarFilhos,
  reiniciarAnimacao,
  removerComAnimacao,
} from "./entrada-saida.js";

const DURACAO_CONFIRMACAO_MS = 2500;
// No app desktop avisa a sala e o microfone ao app; no navegador não faz nada (T11).
const ponteDesktop = criarPonteDesktop();
const somDoDesktop = criarSomDoDesktop(ponteDesktop);
const CHAVE_NOME = "nomeExibicao";
const CHAVE_QUALIDADE = "qualidadeCompartilhamento";
const CHAVE_VOLUMES = "volumes";
// Uma verificação por página: no iPhone, só dá para silenciar (T13 research §4).
const volumeAjustavel = mudancaDeVolumePermitida();

const telaInicio = document.getElementById("tela-inicio");
const telaSala = document.getElementById("tela-sala");
const areaMensagem = document.getElementById("mensagem");

let temporizadorMensagem = null;
let textoMensagemAtual = "";
let conexaoAtual = null;
let midiaAtual = null;

// ---------- Mensagens ----------

// Aviso flutuante no topo (T09 research §9): as mensagens temporárias são confirmações (sucesso);
// as demais são erros e avisos. O tipo aparece no ícone e na borda, não só na cor.
function mostrarMensagem(texto, { temporaria = false } = {}) {
  // Cancelar o temporizador anterior evita que uma confirmação repetida suma antes da hora.
  clearTimeout(temporizadorMensagem);
  textoMensagemAtual = texto;
  areaMensagem.dataset.tipo = temporaria ? "sucesso" : "erro";
  areaMensagem.replaceChildren(
    criarIcone(temporaria ? "sucesso" : "alerta"),
    criarElemento("span", { textContent: texto }),
  );
  areaMensagem.classList.add("visivel");
  if (temporaria) temporizadorMensagem = setTimeout(limparMensagem, DURACAO_CONFIRMACAO_MS);
}

// O conteúdo fica até o fim do fade de saída; escondido, ele sai da leitura do leitor de tela.
function limparMensagem() {
  clearTimeout(temporizadorMensagem);
  textoMensagemAtual = "";
  areaMensagem.classList.remove("visivel");
}

// Apaga a mensagem só se ela ainda for a mesma (outra mais recente não deve sumir).
function limparMensagemSeFor(texto) {
  if (texto && textoMensagemAtual === texto) limparMensagem();
}

// Mensagens por tipo de erro (classificarErroCaptura) e textos do botão de cada dispositivo.
const MICROFONE = {
  icones: { desligado: "microfone-desligado", ligado: "microfone" },
  ligar: TEXTOS.ligarMicrofone,
  desligar: TEXTOS.desligarMicrofone,
  ligando: TEXTOS.ligandoMicrofone,
  desconectado: TEXTOS.microfoneDesconectado,
  erros: {
    permissao: TEXTOS.erroPermissaoMicrofone,
    semDispositivo: TEXTOS.semMicrofone,
    falha: TEXTOS.erroLigarMicrofone,
  },
};

// Compartilhar a tela usa o mesmo botão: "ligar" é escolher o que compartilhar. Parar pelo
// navegador é normal, por isso não há mensagem de "desconectado".
const TELA = {
  icones: { desligado: "monitor", ligado: "monitor-parar" },
  ligar: TEXTOS.compartilharTela,
  desligar: TEXTOS.pararCompartilhamento,
  ligando: TEXTOS.escolhendoCompartilhamento,
  desconectado: null,
  // Cancelar a escolha não é erro: nenhuma mensagem (FR-011).
  erros: {
    cancelado: null,
    permissao: TEXTOS.erroPermissaoTela,
    falha: TEXTOS.erroCompartilhar,
  },
  classificarErro: (erro) => classificarErroCompartilhamento(erro?.name, erro?.message),
};

const CAMERA = {
  icones: { desligado: "camera-desligada", ligado: "camera" },
  ligar: TEXTOS.ligarCamera,
  desligar: TEXTOS.desligarCamera,
  ligando: TEXTOS.ligandoCamera,
  desconectado: TEXTOS.cameraDesconectada,
  erros: {
    permissao: TEXTOS.erroPermissaoCamera,
    semDispositivo: TEXTOS.semCamera,
    falha: TEXTOS.erroLigarCamera,
  },
};

// Por que não deu para entrar pela página inicial (T14 contracts/ui.md).
const ERROS_AO_ENTRAR = {
  vazio: TEXTOS.codigoVazio,
  tamanho: TEXTOS.codigoTamanho,
  caracteres: TEXTOS.codigoCaracteres,
  link: TEXTOS.linkDeOutroLugar,
  inexistente: TEXTOS.codigoInexistente,
  cheia: TEXTOS.salaCheiaTexto,
  muitas: TEXTOS.muitasTentativas,
  falha: TEXTOS.erroEntrar,
};

// ---------- Utilidades ----------

function criarElemento(tag, propriedades = {}, filhos = []) {
  const elemento = document.createElement(tag);
  Object.assign(elemento, propriedades);
  elemento.append(...filhos);
  return elemento;
}

// localStorage pode estar indisponível (ex.: bloqueado pelo navegador): nesse caso o app funciona,
// só não lembra o nome nem a chave ao recarregar.
// Botão com texto e ícone (T09 contracts/ui.md "Outros botões"). O texto fica num <span> próprio
// para poder ser trocado sem perder o ícone.
function criarBotaoComTexto(texto, icone, { classe = "", iconeDepois = false } = {}) {
  const rotulo = criarElemento("span", { className: "texto-botao", textContent: texto });
  const filhos = iconeDepois ? [rotulo, criarIcone(icone)] : [criarIcone(icone), rotulo];
  return criarElemento("button", { className: classe }, filhos);
}

function trocarTextoBotao(botao, texto) {
  botao.querySelector(".texto-botao").textContent = texto;
}

// Ação em andamento: ícone girando antes do texto (FR-009).
function marcarCarregando(botao, carregando) {
  botao.classList.toggle("carregando", carregando);
  botao.querySelector(".icone-carregando")?.remove();
  if (carregando) botao.prepend(criarIconeCarregando());
}

function criarIconeCarregando() {
  const icone = criarIcone("carregando");
  icone.classList.add("icone-carregando");
  return icone;
}

function lerArmazenado(chave) {
  try {
    return localStorage.getItem(chave) ?? undefined;
  } catch {
    return undefined;
  }
}

function salvarArmazenado(chave, valor) {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    // Ver comentário em lerArmazenado.
  }
}

// A sala acabou, e o código dela pode voltar a ser sorteado: a chave antiga só confundiria (T14).
function esquecerSala(idSala) {
  try {
    localStorage.removeItem(chaveDaSala(idSala));
  } catch {
    // Ver comentário em lerArmazenado.
  }
}

function chaveDaSala(idSala) {
  return `sala:${idSala}`;
}

function idDaSalaNoCaminho() {
  const encontrado = location.pathname.match(/^\/sala\/([^/]+)$/);
  return encontrado ? encontrado[1] : null;
}

function irPara(caminho) {
  history.pushState(null, "", caminho);
  renderizar();
}

// Mostra os elementos na área da sala (usada por todas as telas de /sala/<id>).
function mostrarNaSala(...elementos) {
  telaInicio.hidden = true;
  telaInicio.replaceChildren();
  telaSala.classList.remove("sala");
  telaSala.replaceChildren(...elementos);
  telaSala.hidden = false;
  reiniciarAnimacao(telaSala);
}

// ---------- Campos da página inicial e da tela de nome ----------

// Mensagem de erro logo abaixo do campo (T14 contracts/ui.md "Mensagens junto do campo"). O elemento
// fica sempre na página, vazio, para o leitor de tela anunciar quando o texto chega.
function criarErroDoCampo(campo) {
  const elemento = criarElemento("p", { id: `erro-${campo.id}`, className: "erro-campo" });
  elemento.setAttribute("role", "alert");
  campo.setAttribute("aria-describedby", elemento.id);
  function limpar() {
    elemento.textContent = "";
    campo.removeAttribute("aria-invalid");
  }
  campo.addEventListener("input", limpar);
  return {
    elemento,
    limpar,
    mostrar(texto) {
      elemento.textContent = texto;
      campo.setAttribute("aria-invalid", "true");
      campo.focus();
    },
  };
}

// Segurar o Enter não repete a ação.
function aoApertarEnter(campo, acao) {
  campo.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" && !evento.repeat) acao();
  });
}

function criarCampoNome(aoConfirmar) {
  const campo = criarElemento("input", {
    id: "campo-nome",
    maxLength: NOME_MAXIMO,
    autocomplete: "nickname",
    value: lerArmazenado(CHAVE_NOME) ?? "",
  });
  aoApertarEnter(campo, aoConfirmar);
  const rotulo = criarElemento("label", { htmlFor: "campo-nome", textContent: TEXTOS.seuNome });
  return { campo, rotulo, erro: criarErroDoCampo(campo) };
}

// Valida o campo; se o nome for inválido, avisa e devolve null. Se for válido, lembra o nome.
function lerNomeDoCampo({ campo, erro }) {
  erro.limpar();
  const motivo = motivoNomeInvalido(campo.value);
  if (motivo !== null) {
    erro.mostrar(motivo === "longo" ? TEXTOS.nomeLongo : TEXTOS.nomeVazio);
    return null;
  }
  const nome = normalizarNome(campo.value);
  salvarArmazenado(CHAVE_NOME, nome);
  return nome;
}

// Aceita o código ou o link inteiro, por isso sem limite de tamanho (T14). O teclado do celular não
// pode corrigir nem sugerir palavras.
function criarCampoCodigo(aoConfirmar) {
  const campo = criarElemento("input", {
    id: "campo-codigo",
    type: "text",
    placeholder: TEXTOS.exemploCodigo,
    autocomplete: "off",
    spellcheck: false,
    enterKeyHint: "go",
  });
  campo.setAttribute("autocapitalize", "characters");
  campo.setAttribute("autocorrect", "off");
  aoApertarEnter(campo, aoConfirmar);
  const rotulo = criarElemento("label", {
    htmlFor: "campo-codigo",
    textContent: TEXTOS.codigoDaSala,
  });
  return { campo, rotulo, erro: criarErroDoCampo(campo) };
}

// ---------- Roteamento ----------

function renderizar() {
  encerrarConexao();
  limparMensagem();
  usarEnderecoCanonico();
  const idSala = idDaSalaNoCaminho();
  if (idSala) abrirSala(idSala);
  else mostrarTelaInicio();
}

// "/sala/k7m-4pq", digitado à mão, é a mesma sala de "/sala/K7M4PQ" (T14).
function usarEnderecoCanonico() {
  const codigo = lerCodigo(idDaSalaNoCaminho());
  if (codigo !== null) history.replaceState(null, "", `/sala/${codigo}`);
}

function abrirSala(idSala) {
  const nome = lerArmazenado(CHAVE_NOME);
  // Já entrou nesta sala neste navegador: volta direto, com o mesmo nome (FR-007).
  if (lerArmazenado(chaveDaSala(idSala)) && nome) mostrarTelaSala(idSala, nome);
  else verificarSala(idSala);
}

// Antes de pedir o nome, confere se a sala existe (contracts/http.md).
async function verificarSala(idSala) {
  const motivo = motivoDaResposta(await consultarSala(idSala));
  if (idDaSalaNoCaminho() !== idSala) return; // a pessoa já navegou para outra tela

  if (motivo === null) mostrarTelaNome(idSala);
  else if (motivo === "inexistente") mostrarSalaInexistente(idSala);
  else if (motivo === "cheia") mostrarSalaCheia(idSala);
  else if (motivo === "muitas") mostrarMuitasTentativas(idSala);
  else mostrarErroComNovaTentativa(TEXTOS.erroVerificarSala, () => verificarSala(idSala));
}

// ---------- Página inicial ----------

// "Baixar o app" (FR-022): só em computador com Windows ou Linux, fora do app.
function mostrarBaixarApp() {
  return deveMostrarBaixarApp({
    userAgent: navigator.userAgent,
    userAgentData: navigator.userAgentData,
    noApp: Boolean(globalThis.telaoDesktop),
  });
}

function criarLinkBaixarApp() {
  return criarElemento(
    "a",
    { className: "baixar-app", href: ENDERECO_DOWNLOADS, target: "_blank", rel: "noopener" },
    [criarIcone("baixar"), criarElemento("span", { textContent: TEXTOS.baixarApp })],
  );
}

function mostrarTelaInicio() {
  telaSala.hidden = true;
  telaSala.replaceChildren();

  const botaoCriar = criarBotaoComTexto(TEXTOS.criarSala, "seta-direita", {
    classe: "principal",
    iconeDepois: true,
  });
  const botaoEntrar = criarBotaoComTexto(TEXTOS.entrar, "seta-direita", { iconeDepois: true });
  // Quem já pôs um código quer entrar, mesmo apertando Enter no nome (T14 FR-008).
  const nome = criarCampoNome(() =>
    (codigo.campo.value.trim() === "" ? botaoCriar : botaoEntrar).click(),
  );
  const codigo = criarCampoCodigo(() => botaoEntrar.click());

  // Uma ação por vez: com os dois botões desabilitados, nem clique nem Enter repetem.
  function marcarOcupado(botao, ocupado, texto) {
    botaoCriar.disabled = ocupado;
    botaoEntrar.disabled = ocupado;
    trocarTextoBotao(botao, texto);
    marcarCarregando(botao, ocupado);
  }
  const inicio = {
    nome,
    codigo,
    marcarCriando: (ocupado) =>
      marcarOcupado(botaoCriar, ocupado, ocupado ? TEXTOS.criandoSala : TEXTOS.criarSala),
    marcarEntrando: (ocupado) =>
      marcarOcupado(botaoEntrar, ocupado, ocupado ? TEXTOS.entrando : TEXTOS.entrar),
    // A pessoa pode ter usado "voltar" ou "avançar" enquanto o servidor respondia. O endereço muda na
    // hora; esta tela só sai da página quando a próxima aparece.
    aindaAberta: () => nome.campo.isConnected && idDaSalaNoCaminho() === null,
  };
  botaoCriar.addEventListener("click", () => criarSala(inicio));
  botaoEntrar.addEventListener("click", () => entrarPorCodigo(inicio));

  const frase = criarElemento("p", {
    className: "frase-apresentacao",
    textContent: TEXTOS.fraseApresentacao,
  });
  telaInicio.replaceChildren(
    frase,
    nome.rotulo,
    criarElemento("div", { className: "linha-campo" }, [nome.campo, botaoCriar]),
    nome.erro.elemento,
    criarElemento("p", { className: "divisoria", textContent: TEXTOS.ouEntre }),
    codigo.rotulo,
    criarElemento("div", { className: "linha-campo" }, [codigo.campo, botaoEntrar]),
    codigo.erro.elemento,
  );
  if (mostrarBaixarApp()) telaInicio.append(criarLinkBaixarApp());
  telaInicio.hidden = false;
  reiniciarAnimacao(telaInicio);
}

// Entra direto, sem a tela de nome (T14 research §6). A sala é consultada antes: em qualquer erro a
// pessoa continua na página inicial, com o que digitou.
async function entrarPorCodigo(inicio) {
  const { campo, erro } = inicio.codigo;
  erro.limpar();
  const nome = lerNomeDoCampo(inicio.nome);
  if (nome === null) return;
  const entrada = interpretarEntrada(campo.value, location.origin);
  if (entrada.erro) {
    erro.mostrar(ERROS_AO_ENTRAR[entrada.erro]);
    return;
  }

  inicio.marcarEntrando(true);
  limparMensagem();
  const motivo = motivoDaResposta(await consultarSala(entrada.codigo));
  if (!inicio.aindaAberta()) return;
  if (motivo === null) {
    history.pushState(null, "", `/sala/${entrada.codigo}`);
    mostrarTelaSala(entrada.codigo, nome);
    return;
  }
  inicio.marcarEntrando(false);
  if (motivo === "inexistente") esquecerSala(entrada.codigo);
  erro.mostrar(ERROS_AO_ENTRAR[motivo]);
}

// Devolve { status, cheia }; status 0 se não houve resposta que dê para ler.
async function consultarSala(idSala) {
  try {
    const resposta = await fetch(`/api/salas/${encodeURIComponent(idSala)}`);
    const { cheia } = resposta.ok ? await resposta.json() : {};
    return { status: resposta.status, cheia };
  } catch {
    return { status: 0 };
  }
}

function criarSala(inicio) {
  // Validação síncrona: a cópia automática precisa começar ainda dentro do gesto do clique.
  inicio.codigo.erro.limpar();
  const nome = lerNomeDoCampo(inicio.nome);
  if (nome === null) return;

  // Desabilitar já no clique impede que cliques repetidos criem várias salas.
  inicio.marcarCriando(true);
  limparMensagem();

  const promessaSala = fetch("/api/salas", { method: "POST" }).then((resposta) => {
    if (resposta.status !== 201) throw new Error(`Status inesperado: ${resposta.status}`);
    return resposta.json();
  });
  const promessaCodigo = promessaSala.then((sala) => formatarCodigo(sala.id));
  promessaCodigo.catch(() => {}); // a falha é tratada abaixo, em promessaSala

  // Precisa ser chamada ainda dentro do gesto do clique (ver copiar.js).
  const promessaCopia = copiarAoCriar(promessaCodigo);

  promessaSala.then(
    (sala) => {
      if (!inicio.aindaAberta()) return;
      salvarArmazenado(chaveDaSala(sala.id), sala.chave);
      history.pushState(null, "", `/sala/${sala.id}`);
      const tela = mostrarTelaSala(sala.id, nome);
      promessaCopia.then((copiou) => {
        if (copiou) mostrarMensagem(TEXTOS.codigoCopiado, { temporaria: true });
        else tela.destacarBotaoCopiar();
      });
    },
    () => {
      if (!inicio.aindaAberta()) return;
      inicio.marcarCriando(false);
      mostrarMensagem(TEXTOS.erroCriar);
    },
  );
}

// ---------- Tela de nome ----------

function mostrarTelaNome(idSala) {
  const botao = criarBotaoComTexto(TEXTOS.entrarNaSala, "seta-direita", {
    classe: "principal",
    iconeDepois: true,
  });
  const campoNome = criarCampoNome(() => botao.click());
  botao.addEventListener("click", () => {
    const nome = lerNomeDoCampo(campoNome);
    if (nome === null) return;
    limparMensagem();
    mostrarTelaSala(idSala, nome);
  });

  const titulo = criarElemento("h1", { textContent: TEXTOS.tituloEntrar });
  const linha = criarElemento("div", { className: "linha-campo" }, [campoNome.campo, botao]);
  mostrarNaSala(titulo, campoNome.rotulo, linha, campoNome.erro.elemento);
  campoNome.campo.focus();
}

// ---------- Tela da sala ----------

function mostrarTelaSala(idSala, nome) {
  ponteDesktop.entrouNaSala();
  const link = `${location.origin}/sala/${idSala}`;

  const titulo = criarElemento("h1", { textContent: TEXTOS.tituloSala });
  const avisoAnfitriao = criarElemento("p", {
    className: "anfitriao",
    textContent: TEXTOS.voceEAnfitriao,
    hidden: true,
  });
  const { linha: linhaCodigo, botao: botaoCopiarCodigo } = criarLinhaCodigo(idSala);
  const campoLink = criarElemento("input", { value: link, readOnly: true });
  campoLink.setAttribute("aria-label", TEXTOS.rotuloLink);
  campoLink.addEventListener("focus", () => campoLink.select());

  const botaoCopiar = criarBotaoComTexto(TEXTOS.copiarLink, "copiar");
  botaoCopiar.addEventListener("click", async () => {
    if (await copiarTexto(link)) {
      mostrarMensagem(TEXTOS.linkCopiado, { temporaria: true });
    } else {
      mostrarMensagem(TEXTOS.erroCopiar);
      campoLink.select();
    }
  });

  const textoTituloLista = criarElemento("span", { textContent: TEXTOS.tituloLista(0) });
  const tituloLista = criarElemento("h2", { className: "titulo-lista" }, [
    criarIcone("usuarios"),
    textoTituloLista,
  ]);
  const lista = criarElemento("ul", { id: "lista-participantes" });
  const areaVideos = criarElemento("section", { id: "area-videos", hidden: true });
  const anuncioTransmissoes = criarElemento("p", { className: "so-leitor-de-tela" });
  anuncioTransmissoes.setAttribute("role", "status");
  const areaTela = criarAreaTela({
    aoEscolher(id) {
      escolha = id;
      atualizarTela();
    },
    aoFechar() {
      escolha = null;
      atualizarTela();
    },
    aoExperimentarVolume: (volume) => mudarSomDaTransmissao("experimentar", volume),
    aoMudarVolume: (volume) => mudarSomDaTransmissao("mudarVolume", volume),
    aoAlternarMudo: () => mudarSomDaTransmissao("alternarMudo"),
    // Recados (T07, contracts/websocket.md): o texto inteiro vai a cada alteração do campo.
    aoEscreverRecado: (dados) => enviarRecado({ acao: "escrever", ...dados }),
    aoApagarRecado: () => enviarRecado({ acao: "apagar" }),
    // T08: posição do cursor de quem escreve (já limitada a uma a cada 50 ms em area-tela.js).
    aoMoverRecado: ({ x, y }) => enviarRecado({ acao: "mover", x, y }),
  });

  // Com a conexão fechada, o recado não sai: a pessoa fica sabendo (FR-012).
  function enviarRecado(dados) {
    const enviado = sala.enviar({ tipo: "recado", ...dados });
    if (!enviado) mostrarMensagem(TEXTOS.erroEnviarRecado);
    return enviado;
  }

  // A última lista recebida, o próprio id e o aviso de som que não chega, se houver um.
  let ultimaLista = [];
  let idProprio = null;
  let avisoSemSom = null;
  // Transmissão que a pessoa escolheu ver (null = nenhuma de outra pessoa, T13 FR-001), a que está em
  // destaque agora (a escolhida ou a própria) e o último `assistindo` enviado ao servidor.
  let escolha = null;
  let idEmDestaque = null;
  let assistindoEnviado = null;
  let compartilhando = false;
  let ultimosRecados = [];
  const volumes = criarVolumes({
    ler: () => lerArmazenado(CHAVE_VOLUMES),
    salvar: (texto) => salvarArmazenado(CHAVE_VOLUMES, texto),
  });
  // Até a verificação responder, só o botão de silenciar aparece.
  let ajustavel = false;
  volumeAjustavel.then((permitida) => {
    ajustavel = permitida;
    atualizarTela();
    atualizarSonsDasVozes();
  });

  // Avisa de quem, ou de qual transmissão, não dá para ouvir; some quando a causa passa (T15).
  function atualizarAvisoSemSom() {
    const aviso = avisoDeSomSemChegar(ultimaLista, {
      semVoz: midia.idsComFalha(FONTES.microfone),
      semSomDaTela: midia.idsComFalha(FONTES.somTela),
      idAberta: idEmDestaque,
    });
    if (aviso) mostrarMensagem(aviso);
    else limparMensagemSeFor(avisoSemSom);
    avisoSemSom = aviso;
  }

  function atualizarVideos() {
    const semCamera = midia.idsComFalha(FONTES.camera);
    mostrarQuadros(areaVideos, quadrosDeVideo(ultimaLista, idProprio, semCamera), midia);
    atualizarTela();
  }

  // Calcula o destaque, mostra a área da tela e avisa o servidor quando o destaque muda: a lista
  // volta com o próprio `assistindo`, e a mídia passa a receber só aquela tela (T10 research §6).
  function atualizarTela() {
    // A escolha vale enquanto aquela transmissão existir; se a pessoa começar outra, é novo clique.
    const escolhaAindaCompartilha = ultimaLista.some((p) => p.id === escolha && p.tela);
    if (!escolhaAindaCompartilha) escolha = null;
    // Só o compartilhamento em destaque é recebido por esta pessoa, então só o som dele toca (FR-019).
    const estado = escolherDestaque(ultimaLista, idProprio, escolha);
    idEmDestaque = estado.destaque?.id ?? null;
    // O som da que foi fechada para aqui, sem esperar a volta do servidor (T13 research §2).
    midia.atualizarSons();
    const ativa = midia.qualidadeAtiva();
    const qualidade = ativa && descreverQualidadeAtiva(ativa.qualidade, ativa);
    areaTela.atualizar(
      { ...estado, compartilhando, qualidade },
      {
        telaDe: midia.telaDe,
        idsComFalha: midia.idsComFalha(FONTES.tela),
        som: { ...volumes.de("transmissao", estado.destaque?.nome), ajustavel },
      },
    );
    anunciarTransmissoes(estado);
    if (idProprio !== null && idEmDestaque !== assistindoEnviado) {
      assistindoEnviado = idEmDestaque;
      sala.enviar({ tipo: "assistindo", id: idEmDestaque });
    }
    // O destaque pode ter mudado: os recados desenhados são os do compartilhamento em destaque.
    areaTela.mostrarRecados(ultimosRecados, idProprio);
  }

  // Leitor de tela: a região fica sempre na página e só o texto muda; criada junto com o texto, ela
  // nem sempre é lida (T13 research §9).
  function anunciarTransmissoes({ destaque, miniaturas }) {
    const haConvite = destaque === null && miniaturas.length > 0;
    const texto = haConvite ? TEXTOS.transmitindoAgora(miniaturas.map(({ nome }) => nome)) : "";
    if (anuncioTransmissoes.textContent !== texto) anuncioTransmissoes.textContent = texto;
  }

  // Som que esta pessoa quer para cada voz e transmissão.
  function somDe(identidade, tipo) {
    const pessoa = ultimaLista.find(({ id }) => id === identidade);
    return somPara({ tipo, pessoa, idAberta: idEmDestaque, volumes });
  }

  // `acao`: função de volumes.js. Só muda o que esta pessoa ouve; ninguém é avisado.
  function mudarSom(acao, tipo, nome, volume) {
    volumes[acao](tipo, nome, volume);
    midia.atualizarSons();
    // Mexer no som é um clique na página: aproveita para liberar o som bloqueado (T13 FR-014).
    if (acao !== "experimentar" && !botaoSom.hidden) midia.ativarSom();
  }

  function mudarSomDaTransmissao(acao, volume) {
    const pessoa = ultimaLista.find(({ id }) => id === idEmDestaque);
    if (!pessoa) return;
    mudarSom(acao, "transmissao", pessoa.nome, volume);
    atualizarTela();
  }

  // Pedido de ação que a pessoa precisa notar: fica com texto visível, mesmo na barra (research §4).
  const botaoSom = criarBotaoComTexto(TEXTOS.ativarSom, "som", { classe: "principal ativar-som" });
  botaoSom.hidden = true;
  const midia = criarMidia({
    criarSala: (opcoes) => new Room(opcoes),
    pedirPermissao: () => sala.enviar({ tipo: "pedir-midia" }),
    somExtraDaTela: () => somDoDesktop.iniciar(),
    aoPararTela: () => somDoDesktop.parar(),
    somDe,
    aoMudarEstadoMidia: mostrarEstadoMidia,
    aoMudarSomBloqueado: (bloqueado) => (botaoSom.hidden = !bloqueado),
    aoMudarFalhas() {
      atualizarVideos();
      atualizarAvisoSemSom();
    },
    aoMicrofoneEncerrado: () => microfone.marcarDesconectado(),
    aoCameraEncerrada: () => camera.marcarDesconectado(),
    aoChegarVideo: () => atualizarVideos(),
    aoTelaEncerrada: () => tela.marcarDesconectado(),
  });
  midiaAtual = midia;
  botaoSom.addEventListener("click", () => midia.ativarSom());

  const microfone = criarBotaoDispositivo(MICROFONE, {
    classe: "microfone",
    ligar: () => midia.ligarMicrofone(),
    desligar: () => midia.desligarMicrofone(),
    aoMudar: (ligado) => {
      sala.enviar({ tipo: "microfone", ligado });
      ponteDesktop.microfoneMudou(ligado);
    },
  });
  // O atalho e a bandeja do app fazem exatamente o que o clique faz.
  ponteDesktop.aoPedirAlternarMicrofone(() => microfone.botao.click());
  const camera = criarBotaoDispositivo(CAMERA, {
    classe: "camera",
    ligar: () => midia.ligarCamera(),
    desligar: () => midia.desligarCamera(),
    aoMudar: (ligada) => {
      sala.enviar({ tipo: "camera", ligada });
      // Ao desligar, a própria prévia já foi descartada: o quadro mostra o avatar (T09 FR-017).
      atualizarVideos();
    },
  });

  // Celulares e alguns navegadores não permitem compartilhar: o botão fica indisponível, com a
  // explicação ao lado, e a pessoa continua assistindo (FR-010).
  const podeCompartilhar = typeof navigator.mediaDevices?.getDisplayMedia === "function";
  const avisoSemSuporte = criarElemento("p", {
    className: "sem-suporte",
    textContent: TEXTOS.semSuporteCompartilhar,
    hidden: podeCompartilhar,
  });
  const { controle: controleQualidade, seletor: seletorQualidade } = criarSeletorQualidade({
    visivel: podeCompartilhar,
  });
  seletorQualidade.addEventListener("change", async () => {
    const escolhida = qualidadePorId(seletorQualidade.value);
    if (!compartilhando) {
      salvarArmazenado(CHAVE_QUALIDADE, escolhida.id);
      return;
    }
    // Desabilitado durante a troca: trocas seguidas não se atropelam, vale a última aplicada.
    seletorQualidade.disabled = true;
    try {
      await midia.mudarQualidade(escolhida);
      salvarArmazenado(CHAVE_QUALIDADE, escolhida.id);
    } catch {
      mostrarMensagem(TEXTOS.erroQualidade);
      seletorQualidade.value = midia.qualidadeAtiva()?.qualidade.id ?? seletorQualidade.value;
    }
    seletorQualidade.disabled = false;
    atualizarTela();
  });
  // Sem o servidor de mídia, nada liga; o que está ligado ainda desliga (T10 contracts/ui.md).
  function mostrarEstadoMidia(estado) {
    for (const controle of [microfone, camera, tela])
      controle.bloquearLigar(estado !== "conectada");
    // Entre as tentativas ("conectando") a mensagem continua: só some quando a mídia volta.
    if (estado === "indisponivel") mostrarMensagem(TEXTOS.midiaIndisponivel);
    if (estado === "conectada") limparMensagemSeFor(TEXTOS.midiaIndisponivel);
  }

  // T12: dentro do app, os recados dos outros aparecem também sobre a tela real de quem transmite.
  // Direto no evento, sem timer: a página pode estar escondida na bandeja.
  const informarRecadosAoApp = () =>
    ponteDesktop.informarRecados(recadosParaATelaReal(ultimosRecados, idProprio, compartilhando));

  const tela = criarBotaoDispositivo(TELA, {
    classe: "compartilhar",
    ligar: async () => {
      const resultado = await midia.compartilharTela(qualidadePorId(seletorQualidade.value));
      salvarArmazenado(CHAVE_QUALIDADE, seletorQualidade.value);
      return resultado;
    },
    desligar: () => midia.pararCompartilhamento(),
    aoMudar: (ligado, resultado) => {
      compartilhando = ligado;
      sala.enviar(
        ligado
          ? { tipo: "tela", compartilhando: true, som: resultado.som }
          : { tipo: "tela", compartilhando: false },
      );
      informarRecadosAoApp();
      atualizarTela();
    },
  });

  const linhaLink = criarElemento("div", { className: "linha-link" }, [campoLink, botaoCopiar]);
  // Os botões de mídia e o "Ativar som" ficam numa barra fixa no rodapé, sempre visível (T09).
  const barraControles = criarElemento("nav", { className: "barra-controles" }, [
    microfone.botao,
    camera.botao,
    tela.botao,
    controleQualidade,
    botaoSom,
  ]);
  barraControles.setAttribute("aria-label", TEXTOS.tituloSala);
  if (!podeCompartilhar) tela.desabilitar();
  // Até a primeira conexão com o servidor de mídia (normalmente < 1 s), nada liga.
  mostrarEstadoMidia("conectando");

  // Áreas da sala (T09 contracts/ui.md "Sala — áreas"): topo, palco com a tela compartilhada e, ao
  // lado (ou abaixo, em janelas estreitas), câmeras e participantes.
  const topo = criarElemento("div", { className: "sala-topo" }, [
    titulo,
    avisoAnfitriao,
    linhaCodigo,
    linhaLink,
    avisoSemSuporte,
  ]);
  const palco = criarElemento("div", { className: "sala-palco" }, [areaTela.elemento]);
  const lateral = criarElemento("aside", { className: "sala-lateral" }, [
    areaVideos,
    tituloLista,
    lista,
  ]);
  mostrarNaSala(topo, palco, lateral, barraControles, anuncioTransmissoes);
  telaSala.classList.add("sala");

  // Itens da lista por id: { li, dados, som }. Só quem entra ou sai é animado (T09 research §5), e só
  // `dados` é refeito a cada lista: o controle de som fica, com o foco e o arraste (T13 FR-010).
  const itensLista = new Map();

  function criarItem(id, ehVoce) {
    const dados = criarElemento("div", { className: "dados-participante" });
    const li = criarElemento("li", {}, [dados]);
    const som = ehVoce ? null : criarSomDaVoz(id);
    if (som) li.append(som.botao, som.painel);
    animarEntrada(li);
    return { li, dados, som };
  }

  // Botão no fim da linha que abre silenciar e volume da voz numa segunda linha (T13 US3).
  function criarSomDaVoz(id) {
    // O último nome recebido: soltar o volume de quem acabou de sair ainda o grava.
    let nomeAtual = "";
    const mudar = (acao, volume) => {
      mudarSom(acao, "voz", nomeAtual, volume);
      atualizarSonsDasVozes();
    };
    const controle = criarControleDeSom({
      aoExperimentar: (volume) => mudar("experimentar", volume),
      aoMudar: (volume) => mudar("mudarVolume", volume),
      aoAlternarMudo: () => mudar("alternarMudo"),
    });
    const painel = criarElemento(
      "div",
      { id: `som-${id}`, className: "painel-som", hidden: true },
      [controle.elemento],
    );
    const botao = criarElemento("button", { className: "botao-som-voz" });
    botao.setAttribute("aria-controls", painel.id);
    botao.setAttribute("aria-expanded", "false");
    botao.addEventListener("click", () => {
      painel.hidden = !painel.hidden;
      botao.setAttribute("aria-expanded", String(!painel.hidden));
    });
    function atualizar(nome) {
      nomeAtual = nome;
      const { volume, mudo } = volumes.de("voz", nome);
      const rotulo = mudo ? TEXTOS.somDaVozSilenciado(nome) : TEXTOS.somDaVoz(nome);
      trocarIcone(botao, mudo ? "som-desligado" : "som");
      botao.classList.toggle("silenciado", mudo);
      botao.setAttribute("aria-label", rotulo);
      botao.title = rotulo;
      controle.atualizar({
        volume,
        mudo,
        ajustavel,
        rotulos: {
          silenciar: TEXTOS.silenciarVoz(nome),
          ouvir: TEXTOS.ouvirVoz(nome),
          volume: TEXTOS.volumeDaVoz(nome),
        },
      });
    }
    return { botao, painel, atualizar };
  }

  function atualizarSonsDasVozes() {
    for (const { id, nome } of ultimaLista) itensLista.get(id)?.som?.atualizar(nome);
  }

  function mostrarLista(participantes, idVoce) {
    const desejados = rotularParticipantes(participantes, idVoce).map((item, indice) => {
      if (!itensLista.has(item.id)) itensLista.set(item.id, criarItem(item.id, item.ehVoce));
      const { li, dados } = itensLista.get(item.id);
      li.classList.toggle("voce", item.ehVoce);
      const marcas = [];
      if (item.ehAnfitriao) marcas.push(criarMarca("coroa", "marca-anfitriao"));
      if (participantes[indice].tela) marcas.push(criarMarca("monitor", "marca-tela"));
      dados.replaceChildren(
        criarIndicador(
          item.microfoneLigado ? "microfone" : "microfone-desligado",
          item.microfoneLigado,
          { classe: "indicador-microfone", rotulo: item.rotuloMicrofone },
        ),
        criarIndicador(item.cameraLigada ? "camera" : "camera-desligada", item.cameraLigada, {
          classe: "indicador-camera",
          rotulo: item.rotuloCamera,
        }),
        criarElemento("span", { className: "nome-participante", textContent: item.texto }),
        ...marcas,
      );
      return li;
    });
    const presentes = new Set(participantes.map(({ id }) => id));
    for (const [id, { li }] of itensLista) {
      if (presentes.has(id)) continue;
      itensLista.delete(id);
      removerComAnimacao(li);
    }
    ordenarFilhos(lista, desejados);
  }

  const sala = conectar(idSala, nome, {
    aoReceberLista(participantes, idVoce) {
      textoTituloLista.textContent = TEXTOS.tituloLista(participantes.length);
      mostrarLista(participantes, idVoce);
      avisoAnfitriao.hidden = !souAnfitriao(participantes, idVoce);
      // Antes da mídia: ela pode pedir para redesenhar a tela (aoChegarVideo) com a lista nova.
      ultimaLista = participantes;
      idProprio = idVoce;
      atualizarSonsDasVozes();
      midia.atualizarParticipantes(participantes, idVoce);
      atualizarVideos();
      atualizarAvisoSemSom();
    },
    // Permissão para o servidor de mídia: chega ao entrar e a cada pedido (T10).
    aoReceberMidia: ({ url, token }) => midia.conectar(url, token).catch(() => {}),
    aoReceberRecados(lista) {
      ultimosRecados = lista;
      areaTela.mostrarRecados(lista, idProprio);
      informarRecadosAoApp();
    },
  });

  return {
    destacarBotaoCopiar: () => botaoCopiarCodigo.classList.add("destaque"),
  };
}

// Código da sala em destaque, com "Copiar código" (T14 contracts/ui.md "Sala: topo"). O leitor de
// tela ouve o código letra por letra.
function criarLinhaCodigo(idSala) {
  const codigo = formatarCodigo(idSala);
  const visivel = criarElemento("span", { className: "codigo-sala", textContent: codigo });
  visivel.setAttribute("aria-hidden", "true");
  const falado = criarElemento("span", {
    className: "so-leitor-de-tela",
    textContent: `${TEXTOS.codigoDaSala}: ${soletrarCodigo(idSala)}`,
  });
  const botao = criarBotaoComTexto(TEXTOS.copiarCodigo, "copiar");
  botao.addEventListener("click", async () => {
    if (await copiarTexto(codigo)) {
      mostrarMensagem(TEXTOS.codigoCopiado, { temporaria: true });
    } else {
      mostrarMensagem(TEXTOS.erroCopiarCodigo);
      getSelection().selectAllChildren(visivel);
    }
  });
  const linha = criarElemento("div", { className: "linha-codigo-sala" }, [
    criarElemento("p", {}, [visivel, falado]),
    botao,
  ]);
  return { linha, botao };
}

// Escolha da qualidade do compartilhamento (T06). Começa na última qualidade usada neste
// navegador (ou na padrão); some junto com o botão quando o navegador não permite compartilhar.
// T09 research §4: o <select> fica transparente sobre o ícone, então o clique abre o menu nativo e a
// lógica da T06 não muda; o nome aparece na dica do invólucro e no `aria-label` do <select>.
function criarSeletorQualidade({ visivel }) {
  const seletor = criarElemento(
    "select",
    { className: "qualidade" },
    QUALIDADES.map(({ id, nome }) => criarElemento("option", { value: id, textContent: nome })),
  );
  seletor.setAttribute("aria-label", TEXTOS.qualidadeDoCompartilhamento);
  seletor.value = qualidadePorId(lerArmazenado(CHAVE_QUALIDADE)).id;
  const controle = criarElemento(
    "div",
    { className: "controle controle-qualidade", hidden: !visivel },
    [criarIcone("qualidade"), seletor],
  );
  controle.dataset.dica = TEXTOS.qualidadeDoCompartilhamento;
  return { controle, seletor };
}

// Botão que liga e desliga um dispositivo (microfone, câmera ou compartilhamento de tela). Começa
// sempre desligado, e a permissão só é pedida no primeiro clique. `aoMudar(ligado, resultado)` só é
// chamado quando o dispositivo de fato liga ou desliga (`resultado` é o que `ligar` devolveu).
// Falhas só geram mensagem para a própria pessoa; a sala continua funcionando. Ver FR-001 a FR-012
// da T03 e da T04 e FR-010 a FR-012 da T05.
// T09: só ícone; o nome do estado atual fica no `aria-label`, que também é a dica (research §4).
function criarBotaoDispositivo(textos, { classe, ligar, desligar, aoMudar }) {
  const botao = criarElemento("button", { className: `controle ${classe}` });
  let ligado = false;
  let mensagemDeErro = null;
  let indisponivel = false;
  // Servidor de mídia fora do ar (T10): não liga, mas o que está ligado ainda pode ser desligado.
  let ligarBloqueado = false;

  function mostrarErro(texto) {
    mensagemDeErro = texto;
    mostrarMensagem(texto);
  }

  function mostrarEstado() {
    botao.disabled = indisponivel || (ligarBloqueado && !ligado);
    botao.classList.remove("carregando");
    botao.replaceChildren(criarIcone(ligado ? textos.icones.ligado : textos.icones.desligado));
    botao.setAttribute("aria-label", ligado ? textos.desligar : textos.ligar);
    botao.setAttribute("aria-pressed", String(ligado));
  }

  botao.addEventListener("click", async () => {
    if (ligado) {
      // Primeiro para o envio, depois avisa os outros: nenhuma imagem ou som sai no intervalo.
      desligar();
      ligado = false;
      aoMudar(false);
      mostrarEstado();
      return;
    }
    // Desabilitado enquanto o navegador pergunta: cliques repetidos não abrem outro pedido.
    botao.disabled = true;
    botao.classList.add("carregando");
    botao.replaceChildren(criarIconeCarregando());
    botao.setAttribute("aria-label", textos.ligando);
    try {
      const resultado = await ligar();
      ligado = true;
      aoMudar(true, resultado);
      limparMensagemSeFor(mensagemDeErro);
    } catch (erro) {
      const classificar = textos.classificarErro ?? ((e) => classificarErroCaptura(e?.name));
      const mensagem = textos.erros[classificar(erro)];
      if (mensagem) mostrarErro(mensagem);
    }
    mostrarEstado();
  });

  mostrarEstado();
  return {
    botao,
    // Dispositivo indisponível neste navegador: o botão fica desabilitado para sempre.
    desabilitar() {
      indisponivel = true;
      mostrarEstado();
    },
    bloquearLigar(bloquear) {
      ligarBloqueado = bloquear;
      // Enquanto o navegador pergunta, o botão já está desabilitado e volta ao estado no fim.
      if (!botao.classList.contains("carregando")) mostrarEstado();
    },
    // O dispositivo parou sozinho (desconectado ou permissão retirada durante o uso).
    marcarDesconectado() {
      if (!ligado) return;
      ligado = false;
      aoMudar(false);
      mostrarEstado();
      if (textos.desconectado) mostrarErro(textos.desconectado);
    },
  };
}

// Ícone ao lado do nome, com o estado em texto para leitores de tela e ao passar o mouse.
function criarIndicador(icone, ligado, { classe, rotulo }) {
  const indicador = criarElemento(
    "span",
    { className: ligado ? `${classe} ligado` : classe, title: rotulo },
    [criarIcone(icone)],
  );
  indicador.setAttribute("role", "img");
  indicador.setAttribute("aria-label", rotulo);
  return indicador;
}

// Marca decorativa depois do nome (anfitrião, compartilhando): o texto do item já diz o anfitrião
// e a miniatura já anuncia quem compartilha.
function criarMarca(icone, classe) {
  const marca = criarIcone(icone);
  marca.classList.add(classe);
  return marca;
}

// ---------- Telas de erro ----------

function mostrarSalaInexistente(idSala) {
  esquecerSala(idSala);
  const aviso = criarElemento("p", { textContent: TEXTOS.salaInexistente });
  const botao = criarBotaoComTexto(TEXTOS.criarNovaSala, "recarregar", { classe: "principal" });
  botao.addEventListener("click", () => irPara("/"));
  mostrarNaSala(aviso, botao);
}

function mostrarSalaCheia(idSala) {
  const titulo = criarElemento("h1", { textContent: TEXTOS.salaCheiaTitulo });
  const texto = criarElemento("p", { textContent: TEXTOS.salaCheiaTexto });
  const botao = criarBotaoComTexto(TEXTOS.tentarDeNovo, "recarregar", { classe: "principal" });
  botao.addEventListener("click", () => {
    limparMensagem();
    abrirSala(idSala);
  });
  mostrarNaSala(titulo, texto, botao);
}

// Muitas salas inexistentes procuradas deste endereço de internet (T14).
function mostrarMuitasTentativas(idSala) {
  mostrarErroComNovaTentativa(TEXTOS.muitasTentativas, () => abrirSala(idSala));
}

function mostrarErroComNovaTentativa(texto, tentarDeNovo) {
  const aviso = criarElemento("p", { textContent: texto });
  const botao = criarBotaoComTexto(TEXTOS.tentarDeNovo, "recarregar", { classe: "principal" });
  botao.addEventListener("click", tentarDeNovo);
  mostrarNaSala(aviso, botao);
}

function mostrarAviso(texto) {
  mostrarNaSala(criarElemento("p", { textContent: texto }));
}

// ---------- Conexão com a sala (contracts/websocket.md) ----------

function conectar(idSala, nome, { aoReceberLista, aoReceberMidia, aoReceberRecados }) {
  const protocolo = location.protocol === "https:" ? "wss:" : "ws:";
  const conexao = new WebSocket(`${protocolo}//${location.host}/ws`);
  conexaoAtual = conexao;
  let recusada = false;
  let idVoce = null;

  conexao.addEventListener("open", () => {
    const chave = lerArmazenado(chaveDaSala(idSala));
    conexao.send(JSON.stringify({ tipo: "entrar", idSala, nome, chave }));
  });

  conexao.addEventListener("message", (evento) => {
    const mensagem = JSON.parse(evento.data);
    if (mensagem.tipo === "entrou") {
      idVoce = mensagem.voce;
      salvarArmazenado(chaveDaSala(idSala), mensagem.chave);
    } else if (mensagem.tipo === "participantes") {
      aoReceberLista(mensagem.lista, idVoce);
    } else if (mensagem.tipo === "midia") {
      aoReceberMidia(mensagem);
    } else if (mensagem.tipo === "recados") {
      aoReceberRecados(mensagem.lista);
    } else if (mensagem.tipo === "erro") {
      recusada = true;
      encerrarMidia();
      tratarErro(idSala, mensagem.codigo);
    }
  });

  conexao.addEventListener("close", () => {
    if (conexaoAtual !== conexao) return;
    // Fora da sala, voz e vídeo também acabam e microfone e câmera são liberados.
    encerrarMidia();
    // Só avisa se for uma queda inesperada da conexão ainda em uso.
    if (!recusada) mostrarMensagem(TEXTOS.conexaoPerdida);
  });

  return {
    // Devolve se a mensagem saiu: com a conexão fechada, quem chamou pode avisar a pessoa (T07).
    enviar(mensagem) {
      if (conexao.readyState !== WebSocket.OPEN) return false;
      conexao.send(JSON.stringify(mensagem));
      return true;
    },
  };
}

function tratarErro(idSala, codigo) {
  if (codigo === "sala-inexistente") {
    mostrarSalaInexistente(idSala);
  } else if (codigo === "sala-cheia") {
    mostrarSalaCheia(idSala);
  } else if (codigo === "muitas-tentativas") {
    mostrarMuitasTentativas(idSala);
  } else if (codigo === "nome-invalido") {
    mostrarTelaNome(idSala);
    mostrarMensagem(TEXTOS.nomeVazio);
  } else if (codigo === "aberta-em-outra-aba") {
    mostrarAviso(TEXTOS.abertaEmOutraAba);
  } else {
    mostrarMensagem(TEXTOS.conexaoPerdida);
  }
}

function encerrarConexao() {
  encerrarMidia();
  const conexao = conexaoAtual;
  conexaoAtual = null;
  conexao?.close();
}

function encerrarMidia() {
  midiaAtual?.encerrar();
  midiaAtual = null;
  ponteDesktop.saiuDaSala();
}

// Ao recarregar ou fechar a aba, o fechamento da conexão é esperado: não mostrar erro.
window.addEventListener("pagehide", () => {
  conexaoAtual = null;
  encerrarMidia();
});
window.addEventListener("popstate", renderizar);

renderizar();
