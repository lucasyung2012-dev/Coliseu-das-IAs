/**
 * Que luta a história usa: a LUTA DE AÇÃO (nova, padrão desde 28/11/2026) ou a CLÁSSICA (a antiga, por botões).
 * Fica lembrado neste aparelho. Os chefões ainda usam a clássica no duelo, até cada um ganhar a versão de ação.
 */
const CHAVE = 'coliseu.luta.modo';
let ligada: boolean | null = null;

export function lutaAcaoLigada(): boolean {
  if (ligada === null) {
    try {
      ligada = localStorage.getItem(CHAVE) !== 'classica';
    } catch {
      ligada = true;
    }
  }
  return ligada;
}

export function ligarLutaAcao(sim: boolean) {
  ligada = sim;
  try {
    localStorage.setItem(CHAVE, sim ? 'acao' : 'classica');
  } catch {
    /* vale só agora */
  }
}
