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
/** O quanto a subida de um degrau ocupa (em quadradinhos): uma rampa de rocha curta e íngreme. */
export const RAMPA = 2;

export function alturaDoChao(x: number, y: number): number {
  if (x < MORRO.x0 || x > MORRO.x1) return 0;
  let h = 0;
  // em linha reta (não suave): o chão e a rocha da rampa ficam no mesmo plano
  for (const yb of DEGRAUS) h += ALTURA_DO_DEGRAU * Math.max(0, Math.min(1, (yb - y) / RAMPA));
  return h;
}

/**
 * OS LUGARES ONDE A CÂMERA PODE FAZER A CURVA (o Lucas, 05/12/2026: "quando você tá nesses lugares que dá
 * pra ficar na curva, senão fica de frente"). Cada um tem o lado preferido: -1 = a câmera fica a oeste
 * (mostra o leste), 1 = a leste (mostra o oeste). Óstia e o rio entram aqui quando o mapa novo chegar.
 */
export interface ZonaDaCurva {
  id: string;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  lado: -1 | 1;
}
export const ZONAS_DA_CURVA: ZonaDaCurva[] = [
  { id: 'morro-observatorio', x0: MORRO.x0, x1: MORRO.x1, y0: 0, y1: 44, lado: -1 },
  // a beira do Tibre: a câmera vai para o leste e mostra o rio e a Margem Velha do outro lado
  { id: 'beira-do-tibre', x0: 12, x1: 58, y0: 62, y1: 124, lado: 1 },
];

/** A zona aqui (ou nenhuma) e o quanto já se está dentro dela (0 a 1, suave na beirada). */
export function zonaDaCurva(x: number, y: number): { zona: ZonaDaCurva; peso: number } | null {
  for (const z of ZONAS_DA_CURVA) {
    const peso = suave(z.y1 + 3, z.y1 - 4, y) * suave(z.y0 - 4, z.y0 + 3, y) * suave(z.x0 - 4, z.x0 + 4, x) * suave(z.x1 + 4, z.x1 - 4, x);
    if (peso > 0) return { zona: z, peso };
  }
  return null;
}

/** O quanto a câmera pode girar aqui (0 = de frente, 1 = curva inteira). */
export function quantoDiagonal(x: number, y: number): number {
  return zonaDaCurva(x, y)?.peso ?? 0;
}

/** Onde aparece o botão do mirante (o terraço do Observatório, lá no alto). */
export const ZONA_DO_MIRANTE = { x0: 70, x1: 125, y0: 0, y1: 16 };
export const noMirante = (x: number, y: number) => x >= ZONA_DO_MIRANTE.x0 && x <= ZONA_DO_MIRANTE.x1 && y >= ZONA_DO_MIRANTE.y0 && y <= ZONA_DO_MIRANTE.y1;
