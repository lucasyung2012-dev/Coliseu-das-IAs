/**
 * A CÂMERA INCLINADA DE ROMA (refeita em 04/12/2026, depois do vídeo do Lucas no iPhone).
 *
 * Só o CHÃO deita, com um transform 3D de um nível (o iPhone se perdia com várias camadas 3D umas dentro
 * das outras). Tudo o que é em pé (prédios, árvores, gente, o "!") continua desenhado reto, só que
 * ANDA e ENCOLHE para o lugar certo pela mesma conta que o navegador faz com o chão. Assim nada
 * deita, nada some e fica igual no iPhone, no iPad, com a tela deitada ou em pé.
 *
 * Tudo em quadradinhos do mapa: a tela mostra `W` × `H` quadradinhos a partir da câmera.
 */

/** O quanto o chão deita (em graus). */
export const ANGULO = 30;
/** O quanto o telhado (desenhado visto de cima) encolhe quando deita para trás: o cosseno do ângulo. */
export const DEITAR_TELHADO = Math.cos((ANGULO * Math.PI) / 180);
/** Onde fica a linha do gladiador na tela (0 = em cima, 1 = embaixo): mais para baixo, como câmera de jogo. */
export const LINHA_DO_HEROI = 0.6;
/**
 * Onde ficaria o horizonte (0 = em cima). Negativo = acima da tela: sem céu, como no Undertale, só
 * a profundidade (o fundo um pouco menor, o perto um pouco maior).
 */
export const HORIZONTE = -1.1;
/** Os personagens um pouco maiores na câmera inclinada (o Lucas: o pilar gigante e o gladiador de 2 cm). */
export const ESCALA_GENTE = 1.3;
/** Até onde o chão é desenhado para o fundo, em alturas de tela. Mais longe, só o céu e a névoa. */
export const LONGE = 1.7;

export interface Inclinacao {
  /** A câmera (canto de cima à esquerda do que a tela mostraria reta), em quadradinhos. */
  cam: [number, number];
  W: number;
  H: number;
  /** O ponto que não mexe (a linha do gladiador, no meio da largura), na tela. */
  ou: number;
  ov: number;
  /** A distância do olho, em quadradinhos. */
  P: number;
  sen: number;
  cos: number;
  /** Do gladiador para o fundo (negativo) e para a frente (positivo), o chão que aparece. */
  yLonge: number;
  yPerto: number;
  /** Meia largura do chão que aparece lá no fundo. */
  meiaLarguraLonge: number;
  /** Onde o chão termina lá no fundo, na tela (0 a 1, de cima para baixo). */
  fimDoChao: number;
}

export function criarInclinacao(cam: [number, number], W: number, H: number): Inclinacao {
  const a = (ANGULO * Math.PI) / 180;
  const sen = Math.sin(a);
  const cos = Math.cos(a);
  const ou = W / 2;
  const ov = H * LINHA_DO_HEROI;
  const P = (ov - H * HORIZONTE) * Math.tan(a);
  // com o horizonte acima da tela, o chão vai até um pouco acima da beirada de cima
  const alvo = -0.08 * H;
  const yLonge = H * HORIZONTE < alvo ? ((alvo - ov) * P) / (cos * P + (alvo - ov) * sen) - 1 : -LONGE * H;
  const embaixo = H - ov;
  const yPerto = (embaixo * P) / (P * cos + embaixo * sen) + 1.5;
  const sLonge = P / (P - yLonge * sen);
  return { cam, W, H, ou, ov, P, sen, cos, yLonge, yPerto, meiaLarguraLonge: W / 2 / sLonge + 2, fimDoChao: (ov + yLonge * cos * sLonge) / H };
}

/** Um ponto do chão (em quadradinhos do mapa) → onde ele aparece na tela (em quadradinhos) e o quanto encolhe. */
export function projetar(k: Inclinacao, x: number, y: number): { u: number; v: number; s: number } {
  const X = x - k.cam[0] - k.ou;
  const Y = y - k.cam[1] - k.ov;
  const s = k.P / (k.P - Y * k.sen);
  return { u: k.ou + X * s, v: k.ov + Y * k.cos * s, s };
}

/** O retângulo do mapa que pode aparecer (o chão é um trapézio: estreito perto, largo no fundo). */
export function caixaVisivel(k: Inclinacao): [number, number, number, number] {
  const cx = k.cam[0] + k.ou;
  const cy = k.cam[1] + k.ov;
  return [cx - k.meiaLarguraLonge, cy + k.yLonge, cx + k.meiaLarguraLonge, cy + k.yPerto];
}

/** Lá no fundo, as coisas aparecem aos poucos (na névoa), em vez de pularem na tela. */
export function nevoa(k: Inclinacao, y: number): number {
  const Y = y - k.cam[1] - k.ov;
  return Math.max(0, Math.min(1, (Y - k.yLonge) / (-k.yLonge * 0.18)));
}

/** O transform do chão em CSS, igual à conta de `projetar` (a origem é a linha do gladiador). */
export function estiloDoChao(k: Inclinacao, pixelsPorQuadradinho: number) {
  return {
    transformOrigin: `50% ${(k.ov / k.H) * 100}%`,
    transform: `perspective(${k.P * pixelsPorQuadradinho}px) rotateX(${ANGULO}deg)`,
  };
}
