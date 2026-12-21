// O que fazer quando a pessoa fecha a janela principal (FR-014): numa sala, com bandeja, a janela
// só se esconde e a pessoa continua na sala; nos demais casos o app fecha.
export function acaoAoFecharJanela({ naSala, temBandeja, saindo }) {
  if (saindo || !temBandeja || !naSala) return "fechar";
  return "esconder";
}
