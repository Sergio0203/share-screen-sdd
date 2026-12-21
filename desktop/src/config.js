// Configuração do app desktop (specs/011-app-desktop/research.md §3, §7 e §15).
import { opacidadeDosRecados } from "./logica/recados.js";
import { regraDoSomWindows } from "./logica/som-windows.js";

// O app abre o site implantado; em desenvolvimento, TELAO_ENDERECO aponta para outro (ex.:
// http://localhost:3000).
export const ENDERECO_SITE = (
  process.env.TELAO_ENDERECO || "https://share.sergiocesarjr.com.br"
).replace(/\/+$/, "");

export const ATALHO_MICROFONE = "CommandOrControl+Shift+M";

// PONTO ÚNICO DE AJUSTE do som do computador no Windows (research §15; regras em
// logica/som-windows.js). Padrão: som por processo, "como o Discord", a partir do Windows 10 2004.
// Para testar outro modo sem gerar outro instalador, abra o app com TELAO_SOM_WINDOWS=loopback
// (plano B) ou TELAO_SOM_WINDOWS=nenhum (sem som, com o aviso).
export const SOM_DO_COMPUTADOR_WINDOWS = Object.freeze(
  regraDoSomWindows(process.env.TELAO_SOM_WINDOWS),
);

// PONTO ÚNICO DE AJUSTE da proteção dos recados sobre a tela no Windows (T12; research §2). Em
// alguns Windows 10 a janela protegida aparece na captura (electron#47834), e uma opacidade menor
// que 1 na criação é o contorno citado, com relatos divergentes. Padrão: sem contorno (o teste antes
// de transmitir impede o vazamento). Para testar sem gerar outro instalador, abra o app com
// TELAO_RECADOS_OPACIDADE=0.99.
export const OPACIDADE_DOS_RECADOS = opacidadeDosRecados(process.env.TELAO_RECADOS_OPACIDADE);
