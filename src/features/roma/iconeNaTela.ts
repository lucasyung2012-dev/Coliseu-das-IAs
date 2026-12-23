/**
 * O ÍCONE BEM EM CIMA DE QUEM ELE FALA (23/12/2026, bug do Lucas no iPhone em pé: o ícone ficava alto demais, longe
 * da pessoa). A gente da cidade é um desenho em pé que INCLINA PARA TRÁS junto com a câmera (Mundo3D: a rotação
 * `-(elevação × INCLINA)` em volta do eixo de lado, depois o giro). O ícone ia num ponto RETO acima do pé, alto
 * demais (2,4 contra um desenho de uns 1,6) e sem a inclinação: na tela caía bem acima da cabeça. Agora ele vai no
 * topo do desenho de verdade, inclinado do mesmo jeito.
 */

/** O quanto o que é em pé inclina para trás, acompanhando a câmera (1 = de frente para a câmera). */
export const INCLINA = 0.75;

/** O espacinho entre o topo da cabeça e o ícone (quadradinhos). */
export const FOLGA_DO_ICONE = 0.12;

/** A altura de um desenho de gente quando o 3D ainda não contou a dele (quadradinhos). */
export const ALTO_DA_GENTE = 1.5;

/**
 * Do pé até um ponto a `alto` quadradinhos de altura NO desenho em pé inclinado (o mesmo que girar (0, alto, 0)
 * por Euler(-elev × INCLINA, giro, 0, 'YXZ')). `elev` é a inclinação da câmera e `giro` o giro dela (radianos).
 */
export function topoInclinado(alto: number, elev: number, giro: number, inclina = INCLINA): { dx: number; dy: number; dz: number } {
  const t = elev * inclina;
  const atras = alto * Math.sin(t);
  return { dx: -atras * Math.sin(giro), dy: alto * Math.cos(t), dz: -atras * Math.cos(giro) };
}
