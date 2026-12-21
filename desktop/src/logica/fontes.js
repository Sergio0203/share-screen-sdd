// Agrupa as fontes de compartilhamento para o seletor (FR-006; data-model.md "Fonte de
// compartilhamento"). A entrada já vem convertida pelo processo principal (miniaturas em data URL).
import { TEXTOS } from "../textos.js";

export function agruparFontes(fontes, idPropria) {
  const visiveis = fontes.filter((fonte) => fonte.id !== idPropria);
  const telas = visiveis.filter((fonte) => fonte.id.startsWith("screen:"));
  const janelas = visiveis.filter(
    (fonte) => fonte.id.startsWith("window:") && fonte.name.trim() !== "",
  );

  // O sistema dá nomes de tela em inglês ("Entire screen", "Screen 1"): o app usa os próprios.
  const nomeDaTela = (indice) =>
    telas.length === 1 ? TEXTOS.telaInteira : TEXTOS.telaNumero(indice + 1);

  return {
    telas: telas.map((fonte, indice) => item(fonte, nomeDaTela(indice))),
    janelas: janelas.map((fonte) => item(fonte, fonte.name)),
  };
}

function item(fonte, nome) {
  return {
    id: fonte.id,
    nome,
    miniatura: fonte.thumbnailVazia ? null : fonte.miniatura,
    icone: fonte.icone ?? null,
  };
}
