// Configuração do app desktop (specs/011-app-desktop/research.md §3, §4 e §7).

// O app abre o site implantado; em desenvolvimento, TELAO_ENDERECO aponta para outro (ex.:
// http://localhost:3000).
export const ENDERECO_SITE = (
  process.env.TELAO_ENDERECO || "https://share.sergiocesarjr.com.br"
).replace(/\/+$/, "");

export const ATALHO_MICROFONE = "CommandOrControl+Shift+M";

// PONTO ÚNICO DE AJUSTE do som do computador no Windows (research §4, decisão D1).
// O Electron só aceita "loopback" e "loopbackWithMute", e a documentação não garante que o som
// do próprio app (as vozes da sala) fique de fora. Até o teste no Windows 10 e 11 confirmar que o
// amigo não ouve a própria voz, o som fica desligado: o seletor não mostra a opção e avisa.
// Depois do teste: `permitido: true` (e, se só valer a partir de um build, `buildMinimo`).
// Para testar sem gerar outro instalador: TELAO_SOM_WINDOWS=loopback ao abrir o app.
const somPorVariavel = process.env.TELAO_SOM_WINDOWS;
export const SOM_DO_COMPUTADOR_WINDOWS = Object.freeze(
  somPorVariavel === "loopback" || somPorVariavel === "loopbackWithMute"
    ? { permitido: true, audio: somPorVariavel, buildMinimo: 0 }
    : { permitido: false, audio: "loopback", buildMinimo: 0 },
);
