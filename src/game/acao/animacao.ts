/**
 * A LUTA VIVA (20/12/2026, "a luta parece parada, os golpes não têm impacto"): as contas pequenas da animação,
 * separadas da tela para dar para testar.
 */

/**
 * A PAUSA NO ACERTO (hit-stop, 20/12/2026): quanto o tempo para quando um golpe pega, em ms. Golpe normal 50,
 * golpe forte (14 ou mais) 85 (mais peso); apanhar dá uma pausinha de 45 só quando dói (8 ou mais).
 */
export function pausaDoAcerto(tipo: string, valor: number): number {
  if (tipo === 'dano') return valor >= 8 ? 45 : 0;
  if (tipo !== 'acerto') return 0;
  return valor >= 14 ? 85 : Math.round(40 + Math.min(10, valor));
}

/** O quadro da respiração parada (0 ou 1), uns 0,6 s cada. */
export const respiraQuadro = (t: number, fase = 0) => Math.floor((t + fase) * 1.7) % 2;
/** Pisca os olhos? (um quadro curto de vez em quando, às vezes duas piscadas seguidas, sem ritmo de relógio). */
export const piscando = (t: number, fase = 0) => {
  const a = (t + fase) % 4.3;
  const b = (t + fase * 1.7) % 6.1;
  return a < 0.11 || (b > 3 && b < 3.1) || (b > 3.22 && b < 3.32);
};
