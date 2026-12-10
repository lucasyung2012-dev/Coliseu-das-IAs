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

/**
 * Metade da largura do rio (05/12/2026, o Lucas: "o rio tá gordo no meio e fino em cima"): a MESMA largura
 * do começo ao fim. Só em volta da Ilha ele se abre, como um rio de verdade abre em volta de uma ilha
 * (o LAGO_DA_ILHA, um oval), e logo depois volta a ter a largura de sempre.
 */
export const LARGURA_DO_RIO = 8.5;
export function larguraDoRio(_y: number): number {
  return LARGURA_DO_RIO;
}

/** Onde o rio se abre em volta da Ilha (um oval com a Ilha no meio). */
export const LAGO_DA_ILHA = { x: 73.5, y: 144, rx: 23, ry: 29 };
export const noLagoDaIlha = (x: number, y: number) => ((x - LAGO_DA_ILHA.x) / LAGO_DA_ILHA.rx) ** 2 + ((y - LAGO_DA_ILHA.y) / LAGO_DA_ILHA.ry) ** 2 <= 1;

export const noRio = (x: number, y: number) =>
  Math.abs(x + 0.5 - meioDoRio(y + 0.5)) <= larguraDoRio(y + 0.5) || noLagoDaIlha(x + 0.5, y + 0.5);

/** A linha da praia: abaixo dela é mar. */
export const costa = (x: number) => 202 + x * 0.17 + 2 * Math.sin(x / 11);

/** Óstia, na boca do rio, do lado oeste (a Margem Velha), e o farol numa pedra no mar. */
export const OSTIA = { x0: 4, x1: 40, y: 0 };
// o farol fica na ponta oeste, bem para dentro do mar (de longe, a torre não tapa a praia nem o cais)
export const FAROL = { x: 12, y: 0 };
OSTIA.y = Math.round(costa(22) - 7);
FAROL.y = Math.round(costa(FAROL.x) + 16);

/**
 * A bacia do porto de Óstia (10/12/2026, caça aos bugs): entre os píeres é água, mesmo onde a linha da costa
 * ainda daria areia (antes aparecia uma faixa de areia embaixo do cais que não deixava pisar).
 */
export const BACIA_DO_PORTO = { x0: 33, x1: 49, y0: 209, y1: 218 };
export const naBaciaDoPorto = (x: number, y: number) =>
  Math.floor(x) >= BACIA_DO_PORTO.x0 && Math.floor(x) <= BACIA_DO_PORTO.x1 && Math.floor(y) >= BACIA_DO_PORTO.y0 && Math.floor(y) <= BACIA_DO_PORTO.y1;
