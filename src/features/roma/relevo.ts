/**
 * O RELEVO DE ROMA EM 3D (teste, 04/12/2026): a altura do chão em cada ponto e onde a câmera vira para a
 * diagonal. No teste, só o morro do Observatório, em DEGRAUS com paredes de rocha (como no desenho que o
 * Lucas aprovou): do Fórum lá embaixo até o Observatório lá em cima. A caminhada continua a mesma (o mapa do
 * jogo é plano); o morro é só o que se vê, e o gladiador sobe junto.
 */

import { BLOCOS } from '@/game/roma/blocos';

const suave = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * O MORRO DO OBSERVATÓRIO (refeito em 05/12/2026, o Lucas: "ele tá meio que em blocos... você não sobe numa
 * rampa, você teleporta pra cima"). Agora é como no mapa: lá em cima, um platô inteiro (os jardins e o
 * Observatório); a frente do morro é rocha (ninguém passa); e o único caminho é a ESCADARIA de pedra do lado
 * oeste (x 67 a 70), que sobe do Campo de Marte devagar, como uma rampa de verdade.
 */
// (mapa novo: o Observatório foi para o nordeste; as medidas de antes andam junto com o bairro)
const [OX, OY] = BLOCOS.find((b) => b.id === 'observatorio')!.d;
export const MORRO = { x0: 67 + OX, x1: 130 + OX };
/** A altura do platô lá em cima (o ponto mais alto de Roma). */
export const ALTURA_DO_MORRO = 6;
/** A escadaria: as colunas dela e onde começa (embaixo) e termina (em cima). */
export const ESCADARIA = { x0: 66.8 + OX, x1: 71.5 + OX, baixo: 42.6 + OY, cima: 37.4 + OY };
/** A frente de rocha do morro: de onde começa (embaixo) até a beirada do platô. */
export const ENCOSTA = { baixo: 44 + OY, cima: 38.5 + OY };

const entre = (v: number) => Math.max(0, Math.min(1, v));

export function alturaDoChao(x: number, y: number): number {
  if (y > ENCOSTA.baixo || x < ESCADARIA.x0 || x > MORRO.x1) return 0;
  if (x <= ESCADARIA.x1) return ALTURA_DO_MORRO * entre((ESCADARIA.baixo - y) / (ESCADARIA.baixo - ESCADARIA.cima));
  return ALTURA_DO_MORRO * entre((ENCOSTA.baixo - y) / (ENCOSTA.baixo - ENCOSTA.cima));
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
/** Uma zona medida no mapa de antes, levada junto com o bairro dela. */
const zona = (id: string, bloco: string, x0: number, x1: number, y0: number, y1: number, lado: -1 | 1): ZonaDaCurva => {
  const [dx, dy] = BLOCOS.find((b) => b.id === bloco)!.d;
  return { id, x0: x0 + dx, x1: x1 + dx, y0: y0 + dy, y1: y1 + dy, lado };
};
export const ZONAS_DA_CURVA: ZonaDaCurva[] = [
  zona('morro-observatorio', 'observatorio', 67, 130, 0, 44, -1),
  // o Palatino (o morro dos palácios), o Coliseu e o Circo Máximo: lugares grandes, que pedem a curva
  zona('palatino', 'sul', 96, 128, 89, 110, 1),
  zona('coliseu', 'leste', 160, 198, 70, 100, -1),
  zona('circo', 'sul', 70, 156, 112, 138, 1),
  zona('baixada', 'baixada', 128, 198, 2, 53, 1),
  // a beira do Tibre: a câmera vai para o leste e mostra o rio, a ilha e a Margem Velha do outro lado
  { id: 'beira-do-tibre', x0: 30, x1: 114, y0: 108, y1: 180, lado: 1 },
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
export const ZONA_DO_MIRANTE = { x0: 71 + OX, x1: 128 + OX, y0: 0, y1: 37 + OY };
export const noMirante = (x: number, y: number) => x >= ZONA_DO_MIRANTE.x0 && x <= ZONA_DO_MIRANTE.x1 && y >= ZONA_DO_MIRANTE.y0 && y <= ZONA_DO_MIRANTE.y1;
