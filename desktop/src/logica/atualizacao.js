// Regras da atualização do app (FR-020; research §16). Sem Electron, para testar com node --test.

// "automatica": o electron-updater baixa e instala (Windows empacotado e .AppImage).
// "aviso": só a caixa "Há uma versão nova do Telão." com "Baixar" (.deb e desenvolvimento). O .deb
// pediria a senha do sistema para instalar, então fica no aviso. Um modo só por vez: nunca os dois
// avisos juntos.
export function modoDeAtualizacao({ plataforma, empacotado, appImage }) {
  if (!empacotado) return "aviso";
  if (plataforma === "win32") return "automatica";
  if (plataforma === "linux" && typeof appImage === "string" && appImage.length > 0) {
    return "automatica";
  }
  return "aviso";
}

// Pergunta "Reiniciar agora" / "Depois" só com uma versão baixada, fora de uma sala e uma vez por
// versão. Numa sala, espera: a pergunta volta quando a pessoa sai (FR-020).
export function deveAvisarAtualizacao({ versaoPronta, versaoPerguntada, naSala }) {
  if (typeof versaoPronta !== "string" || versaoPronta.length === 0) return false;
  if (naSala) return false;
  return versaoPronta !== versaoPerguntada;
}
