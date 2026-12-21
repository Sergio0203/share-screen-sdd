// Quando a janela dos recados existe (T12; research §1 e §7, data-model "Controle dos recados"):
// se, e só se, há recado para mostrar. Não conhece o Electron: recebe quem cria a janela.
import { validarRecados } from "./recados.js";

// O servidor renova a lista a cada segundo; passado este silêncio, a conexão ou o site caiu.
const SILENCIO_MAXIMO_MS = 2500;
// De quanto em quanto tempo se pergunta onde está a janela transmitida, só enquanto há recado (US3).
const INTERVALO_JANELA_MS = 100;

// criarJanela(area) → { pronta: Promise<boolean>, mostrar(recados), mover(area), destruir() }.
// `pronta` só é verdadeira com a janela desenhada e, onde é exigida, com a proteção confirmada.
export function criarControleDosRecados({
  criarJanela,
  areaAtual,
  ligado,
  agendar = setTimeout,
  cancelar = clearTimeout,
}) {
  let fonte = null;
  let aprovada = false;
  let recados = [];
  let janela = null;
  let areaDaJanela = null;
  let confirmada = false;
  // Última lista enviada à janela atual.
  let mostrados = null;
  let prazoDeSilencio = null;
  let proximaConsulta = null;

  // Compara o que deveria estar na tela com o que está.
  function revisar() {
    const podeMostrar = recados.length > 0 && fonte !== null && aprovada && ligado();
    acompanharJanela(podeMostrar && fonte.id.startsWith("window:"));
    const area = podeMostrar ? areaAtual(fonte) : null;
    if (area === null) {
      fecharJanela();
      return;
    }
    if (janela === null) abrirJanela(area);
    else if (!mesmaArea(area, areaDaJanela)) janela.mover(area);
    areaDaJanela = area;
    mostrarNovos();
  }

  function mostrarNovos() {
    if (!confirmada || mostrados === recados) return;
    mostrados = recados;
    janela.mostrar(recados);
  }

  function acompanharJanela(precisa) {
    if (!precisa) {
      if (proximaConsulta !== null) cancelar(proximaConsulta);
      proximaConsulta = null;
    } else if (proximaConsulta === null) {
      proximaConsulta = agendar(() => {
        proximaConsulta = null;
        revisar();
      }, INTERVALO_JANELA_MS);
    }
  }

  async function abrirJanela(area) {
    const nova = criarJanela(area);
    janela = nova;
    const confirmou = await nova.pronta;
    // Fechada enquanto abria: a resposta não vale mais.
    if (janela !== nova) return;
    if (!confirmou) {
      reprovar();
      return;
    }
    confirmada = true;
    mostrarNovos();
  }

  function fecharJanela() {
    const antiga = janela;
    janela = null;
    areaDaJanela = null;
    confirmada = false;
    mostrados = null;
    antiga?.destruir();
  }

  function guardarRecados(lista) {
    recados = lista;
    if (prazoDeSilencio !== null) cancelar(prazoDeSilencio);
    prazoDeSilencio = null;
    if (lista.length === 0) return;
    prazoDeSilencio = agendar(() => {
      guardarRecados([]);
      revisar();
    }, SILENCIO_MAXIMO_MS);
  }

  // Sem recados sobre a tela até a próxima escolha no seletor.
  function reprovar() {
    aprovada = false;
    revisar();
  }

  return {
    revisar,
    reprovar,
    definirFonte(nova, passouNoTeste) {
      fonte = nova;
      aprovada = passouNoTeste;
      revisar();
    },
    // null (a página não está transmitindo) apaga, mas NÃO esquece a fonte: entre a escolha no
    // seletor e a página se considerar transmitindo, um recado para outra pessoa manda null.
    receber(entrada) {
      const lista = validarRecados(entrada);
      if (lista === undefined) return;
      guardarRecados(lista ?? []);
      revisar();
    },
    limpar() {
      fonte = null;
      aprovada = false;
      guardarRecados([]);
      revisar();
    },
  };
}

const mesmaArea = (a, b) =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
