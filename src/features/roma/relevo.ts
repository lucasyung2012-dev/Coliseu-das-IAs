/**
 * O RELEVO DE ROMA EM 3D (teste, 04/12/2026): a altura do chão em cada ponto e onde a câmera vira para a
 * diagonal. No teste, só o morro do Observatório, em DEGRAUS com paredes de rocha (como no desenho que o
 * Lucas aprovou): do Fórum lá embaixo até o Observatório lá em cima. A caminhada continua a mesma (o mapa do
 * jogo é plano); o morro é só o que se vê, e o gladiador sobe junto.
 */

const suave = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** O morro: um retângulo do mapa (x de 62 a 132) com três degraus subindo para o norte. */
export const MORRO = { x0: 62, x1: 132 };
/** Onde começa cada degrau (indo para o norte, y diminui) e a altura de cada um. */
export const DEGRAUS = [44, 35, 26];
export const ALTURA_DO_DEGRAU = 2.4;
/** O quanto a subida de um degrau ocupa (em quadradinhos): curtinha, é uma parede de rocha. */
const RAMPA = 0.5;

export function alturaDoChao(x: number, y: number): number {
  if (x < MORRO.x0 || x > MORRO.x1) return 0;
  let h = 0;
  for (const yb of DEGRAUS) h += ALTURA_DO_DEGRAU * suave(yb, yb - RAMPA, y);
  return h;
}

/** O quanto a câmera gira para a diagonal aqui (0 = de frente, 1 = diagonal inteira). */
export function quantoDiagonal(x: number, y: number): number {
  return suave(47, 40, y) * suave(MORRO.x0 - 4, MORRO.x0 + 4, x) * suave(MORRO.x1 + 4, MORRO.x1 - 4, x);
}
