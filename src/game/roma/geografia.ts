/**
 * O RIO E O MAR NO MAPA NOVO (05/12/2026). O Tibre entra pelo norte, desce pelo oeste fazendo curvas, abre
 * bem largo em volta da Ilha (a ilha fica solta no meio da água) e depois vira para sudoeste até o mar. A
 * costa corta o canto de baixo à esquerda. Usado para montar o mapa (o rio é desenhado no chão) e para o que
 * se vê em 3D fora do mapa.
 */

/** A linha do meio do rio em cada altura. */
export function meioDoRio(y: number): number {
  if (y <= 112) return 58.5 - 6 * Math.sin((112 - y) / 18);
  if (y <= 176) return 73.5;
  const t = y - 176;
  return 73.5 - t * 0.45 - 3 * Math.sin(t / 9);
}

/** Metade da largura do rio em cada altura. */
export function larguraDoRio(y: number): number {
  if (y <= 112) return 8 + 1.5 * Math.sin(y / 11);
  if (y <= 176) return 23;
  return Math.max(13, 23 - (y - 176) * 0.3);
}

export const noRio = (x: number, y: number) => Math.abs(x + 0.5 - meioDoRio(y + 0.5)) <= larguraDoRio(y + 0.5);

/** A linha da praia: abaixo dela é mar. */
export const costa = (x: number) => 202 + x * 0.17 + 2 * Math.sin(x / 11);

/** Óstia, na boca do rio, do lado oeste (a Margem Velha), e o farol numa pedra no mar. */
export const OSTIA = { x0: 4, x1: 40, y: 0 };
export const FAROL = { x: 22, y: 0 };
OSTIA.y = Math.round(costa(22) - 7);
FAROL.y = Math.round(costa(FAROL.x) + 9);
