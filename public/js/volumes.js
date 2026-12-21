// Volume e silêncio que esta pessoa escolheu para cada transmissão e cada voz (T13). Sem DOM e sem
// `localStorage` direto, para ser testável. Ver specs/013-controle-do-espectador/data-model.md.
// A chave é o nome: o id público de cada pessoa é novo a cada entrada na sala.

const TIPOS = ["transmissao", "voz"];
const VOLUME_PADRAO = 100;
const ESPERA_TESTE_VOLUME_MS = 50;

// `ler()` devolve o texto gravado (ou nada) e `salvar(texto)` o grava. Só os volumes diferentes de
// 100 são gravados; os silêncios valem enquanto a pessoa está na sala.
export function criarVolumes({ ler, salvar }) {
  const gravados = lerGravados(ler());
  const silenciados = new Map(TIPOS.map((tipo) => [tipo, new Set()]));
  // Volume durante o arraste: vale para o som, mas só o valor ao soltar é gravado.
  const emArraste = new Map(TIPOS.map((tipo) => [tipo, new Map()]));

  function de(tipo, nome) {
    const arraste = emArraste.get(tipo).get(nome);
    const volume = gravados.get(tipo).get(nome) ?? VOLUME_PADRAO;
    if (arraste === undefined) return { volume, mudo: silenciados.get(tipo).has(nome) };
    return arraste === 0 ? { volume, mudo: true } : { volume: arraste, mudo: false };
  }

  function experimentar(tipo, nome, volume) {
    emArraste.get(tipo).set(nome, volume);
  }

  // Soltar em 0 silencia sem gravar: ao desfazer, volta o volume de antes do arraste.
  function mudarVolume(tipo, nome, volume) {
    emArraste.get(tipo).delete(nome);
    if (volume === 0) {
      silenciados.get(tipo).add(nome);
      return;
    }
    silenciados.get(tipo).delete(nome);
    if (volume === VOLUME_PADRAO) gravados.get(tipo).delete(nome);
    else gravados.get(tipo).set(nome, volume);
    salvar(JSON.stringify(Object.fromEntries(TIPOS.map((t) => [t, [...gravados.get(t)]]))));
  }

  function alternarMudo(tipo, nome) {
    const { mudo } = de(tipo, nome);
    emArraste.get(tipo).delete(nome);
    if (mudo) silenciados.get(tipo).delete(nome);
    else silenciados.get(tipo).add(nome);
  }

  return { de, experimentar, mudarVolume, alternarMudo };
}

// O texto pode ter sido mexido ou vir de outra versão: só o item ruim é ignorado.
function lerGravados(texto) {
  let dados = null;
  try {
    dados = JSON.parse(texto);
  } catch {
    // Nada gravado ou ilegível: tudo começa em 100.
  }
  return new Map(
    TIPOS.map((tipo) => {
      const pares = Array.isArray(dados?.[tipo]) ? dados[tipo] : [];
      return [tipo, new Map(pares.filter(ehParValido))];
    }),
  );
}

function ehParValido(par) {
  if (!Array.isArray(par)) return false;
  const [nome, volume] = par;
  return (
    typeof nome === "string" &&
    nome !== "" &&
    Number.isInteger(volume) &&
    volume >= 1 &&
    volume <= VOLUME_PADRAO
  );
}

// Som de um <audio>, como a mídia o espera (volume de 0 a 1). `pessoa` é a da lista, se já chegou, e
// `idAberta`, a transmissão em destaque: as outras ficam mudas, mesmo que o som delas ainda chegue.
export function somPara({ tipo, pessoa, idAberta, volumes }) {
  if (tipo === "transmissao" && (!pessoa || pessoa.id !== idAberta)) {
    return { volume: 1, mudo: true };
  }
  if (!pessoa) return { volume: 1, mudo: false };
  const { volume, mudo } = volumes.de(tipo, pessoa.nome);
  return { volume: volume / 100, mudo };
}

// O iPhone não deixa a página mudar o volume: o valor parece aceito e volta sozinho logo depois, por
// isso a espera (research §4). Silenciar funciona em todos.
export async function mudancaDeVolumePermitida({
  criarAudio = () => document.createElement("audio"),
  esperar = () => new Promise((resolver) => setTimeout(resolver, ESPERA_TESTE_VOLUME_MS)),
} = {}) {
  const audio = criarAudio();
  audio.volume = 0.5;
  await esperar();
  return audio.volume === 0.5;
}
