// Caminhos dos arquivos do app (páginas locais, preloads e ícones).
import path from "node:path";
import { fileURLToPath } from "node:url";

const PASTA_SRC = path.dirname(fileURLToPath(import.meta.url));
const PASTA_RECURSOS = path.join(PASTA_SRC, "..", "recursos");

export const caminhoEmSrc = (...partes) => path.join(PASTA_SRC, ...partes);
export const caminhoDoRecurso = (nome) => path.join(PASTA_RECURSOS, nome);
