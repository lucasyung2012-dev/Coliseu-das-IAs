/*
 * O MINIMAPA QUE GIRA COM A CÂMERA (17/12/2026, o Lucas: "eu viro a câmera, só que o minimapa não vira junto.
 * Então, eu vou pra baixo, só que eu tenho que ir pra cima ... como se fosse no GTA").
 *
 * A câmera da Roma 3D tem um giro (radianos, o `giroVisto` do Mundo3D): no giro 0 ela fica embaixo dele (no
 * mapa) olhando para cima; girando, dá a volta. O "para cima" do joystick é sempre a frente da câmera
 * (camera3d.ts, entradaRelativa). Então o minimapa gira junto: a frente da câmera fica sempre para cima, e o
 * norte vira um "N" pequeno que anda pela borda.
 *
 * Tudo em coordenadas do mapa: x para a direita, y para baixo (o y do mapa é o z do 3D). Os ângulos de CSS
 * (rotate) giram no sentido do relógio, como na tela.
 */

/** A frente da câmera no mapa (para onde "para cima" no joystick leva), um vetor de tamanho 1. */
export function frenteDaCamera(giro: number) {
  return { x: -Math.sin(giro), y: -Math.cos(giro) };
}

/**
 * Um ponto do mapa (dx, dy: em relação a ele) visto no minimapa girado: a frente da câmera vira "para cima".
 * É o mesmo que o CSS faz com rotate(giro).
 */
export function girarNoMinimapa(dx: number, dy: number, giro: number) {
  const c = Math.cos(giro);
  const s = Math.sin(giro);
  return { x: dx * c - dy * s, y: dx * s + dy * c };
}

/** O giro (graus, CSS) da camada do mapa: o mapa inteiro gira junto com a câmera. */
export function giroDoMapa(giro: number) {
  return (giro * 180) / Math.PI;
}

/** O giro (graus, CSS) dos ícones e dos nomes que ficam por cima do mapa girado: o contrário, para ficarem em pé. */
export function giroDoRotulo(giro: number) {
  return -giroDoMapa(giro);
}

/**
 * Onde um rumo (vx, vy, já na tela do minimapa) bate na borda de uma caixa com meia largura `ml` e meia altura
 * `ma`, a partir do meio. Volta em frações de 0 a 1 (left, top), para pôr com porcentagem.
 */
export function naBorda(vx: number, vy: number, ml: number, ma: number) {
  const k = Math.max(Math.abs(vx) / ml, Math.abs(vy) / ma) || 1;
  return { x: 0.5 + vx / k, y: 0.5 + vy / k };
}

/** A proporção do minimapa (largura sobre altura): 34 por 23 quadradinhos. */
export const ASPECTO_DO_MINIMAPA = 34 / 23;

/**
 * O "N" do norte, na borda do minimapa: o norte do mapa (para cima, y negativo) girado junto. Volta onde ele
 * fica (frações da largura e da altura, de 0 a 1) e o ângulo do norte (graus, 0 = para cima).
 */
export function marcaDoNorte(giro: number, aspecto = ASPECTO_DO_MINIMAPA, ml = 0.42, ma = 0.36) {
  const n = girarNoMinimapa(0, -1, giro);
  return { ...naBorda(n.x / aspecto, n.y, ml, ma), angulo: giroDoMapa(giro) };
}

/**
 * Para onde fica a marca do destino que está fora do minimapa: a seta na borda, já girada com a câmera.
 * dx, dy: a marca em relação a ele, no mapa. Volta frações (left, top) e o ângulo da seta (graus, 0 = para cima).
 */
export function setaNaBorda(dx: number, dy: number, giro: number, aspecto = ASPECTO_DO_MINIMAPA, ml = 0.44, ma = 0.4) {
  const v = girarNoMinimapa(dx, dy, giro);
  return { ...naBorda(v.x / aspecto, v.y, ml, ma), angulo: (Math.atan2(v.y, v.x) * 180) / Math.PI + 90 };
}

/**
 * No mapa grande (que fica com o norte para cima): o ângulo (graus, CSS, 0 = para cima) do cone que mostra
 * para onde a câmera está olhando. É a frente da câmera.
 */
export function anguloDaVista(giro: number) {
  return -giroDoMapa(giro);
}

/**
 * O tamanho (em quadradinhos) que a janela do minimapa precisa para uma sala inteira caber em qualquer giro:
 * a diagonal da sala, com uma folga, na altura do minimapa (34 por 23).
 */
export function janelaDaSalaGirando(w: number, h: number) {
  const JH = Math.hypot(w, h) + 1;
  return { JW: JH * ASPECTO_DO_MINIMAPA, JH };
}

/** Se um ponto (dx, dy, em quadradinhos, a partir do meio) fica dentro do minimapa em qualquer giro. */
export function cabeGirando(dx: number, dy: number, JH: number, folga = 0.42) {
  return Math.hypot(dx, dy) < JH * folga;
}
