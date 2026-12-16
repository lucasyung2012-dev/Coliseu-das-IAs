/**
 * AS LUNETAS DOS MIRANTES (16/12/2026, o Lucas: "quero uma luneta de verdade, que você anda até ela e usa, e dá
 * para chegar perto com o zoom"). Antes, no alto do farol e no terraço do Observatório, aparecia um botão em cima
 * da tela. Agora cada mirante tem a sua luneta em pé no lugar (em pixel e em 3D), com o botão OLHAR de quando se
 * chega perto. O que se vê depende de onde a luneta está: o lado para onde ela aponta, a altura e até onde dá para
 * virar.
 *
 * - FAROL (a sala do fogo, no alto da torre): o porto e o mar embaixo, e Roma lá longe, rio acima. Dá a volta
 *   inteira (a torre é aberta para todos os lados) e o zoom vai mais longe (a cidade fica longe).
 * - OBSERVATÓRIO (o telescópio escondido do Terraço do Céu, na beira do morro): a cidade inteira lá embaixo, do
 *   Coliseu ao rio. É o telescópio dos astrônomos que a Lei não sabe que existe (observatorio.ts).
 * - AQUEDUTO (o mirante do Castelo da Água): o aqueduto chegando dos montes, arco depois de arco, e a Baixada.
 *
 * De noite, as três estrelas em fila em cima do Coliseu (a constelação OS TRÊS, do mapa do céu) aparecem no céu.
 * Todas as falas são RASCUNHO para o Lucas reescrever.
 */

export type IdMirante = 'farol' | 'observatorio' | 'aqueduto';

export interface DadosDoMirante {
  /** O nome que aparece embaixo da tela. */
  nome: string;
  /** Para onde a luneta aponta quando se chega (radianos; 0 = olhando para o sul, pi/2 = para o leste). */
  giro: number;
  /** Até onde dá para virar para cada lado (radianos, a partir do giro); Infinity = a volta inteira. */
  vira: number;
  /** Quanto dá para olhar para baixo e para cima (radianos, negativo é para baixo). */
  inclMin: number;
  inclMax: number;
  /** A inclinação de quando se chega. */
  incl: number;
  /** O zoom mais forte da luneta (vezes). */
  zoomMax: number;
}

export const MIRANTES: Record<IdMirante, DadosDoMirante> = {
  farol: { nome: 'LUNETA DO FAROL', giro: 2.25, vira: Infinity, inclMin: -0.8, inclMax: 0.35, incl: -0.12, zoomMax: 10 },
  observatorio: { nome: 'TELESCÓPIO DO TERRAÇO DO CÉU', giro: -0.55, vira: 1.45, inclMin: -0.75, inclMax: 0.4, incl: -0.2, zoomMax: 8 },
  aqueduto: { nome: 'LUNETA DO CASTELO DA ÁGUA', giro: 1.0, vira: 1.9, inclMin: -0.7, inclMax: 0.35, incl: -0.2, zoomMax: 8 },
};

export const ehMirante = (v: unknown): v is IdMirante => v === 'farol' || v === 'observatorio' || v === 'aqueduto';

/** O campo de visão sem zoom (graus): o olho de quem está lá em cima, olhando em volta. */
export const CAMPO_DO_OLHO = 42;

/** O campo de visão (graus) com o zoom `z` (1 = o olho; mais = mais perto). */
export const campoDoZoom = (z: number) => CAMPO_DO_OLHO / Math.max(1, z);

/** O zoom fica entre 1 (o olho) e o máximo da luneta. */
export const limitarZoom = (z: number, max: number) => Math.max(1, Math.min(max, Number.isFinite(z) ? z : 1));

/**
 * A partir de que zoom se está olhando PELA LUNETA (aparece o círculo da lente). Abaixo disso é o olho, olhando
 * em volta lá de cima.
 */
export const ZOOM_DA_LENTE = 1.5;

/** O quanto a moldura da lente aparece (0 a 1) com o zoom `z`: vai aparecendo entre 1,2 e o ZOOM_DA_LENTE. */
export function lenteVisivel(z: number) {
  const t = (z - 1.2) / (ZOOM_DA_LENTE - 1.2);
  return Math.max(0, Math.min(1, t));
}

/** Um passo dos botões + e - (e de cada estalo da rodinha do mouse). */
export const PASSO_DO_ZOOM = 1.5;

/**
 * A pinça com dois dedos: a distância entre os dedos agora e no começo dá o zoom novo (afastar os dedos aproxima).
 */
export function zoomDaPinca(zoomNoComeco: number, distComeco: number, distAgora: number, max: number) {
  if (distComeco <= 0) return limitarZoom(zoomNoComeco, max);
  return limitarZoom((zoomNoComeco * distAgora) / distComeco, max);
}

/**
 * O arrasto do dedo vira giro e inclinação, do tamanho do que aparece na tela: arrastar a tela inteira de um lado
 * ao outro vira o campo de visão inteiro (com zoom forte, o mesmo arrasto vira bem menos: dá para mirar). O mundo
 * vai junto com o dedo (arrastar para a direita vira a luneta para a esquerda; o giro cresce virando para a
 * esquerda), e arrastar para baixo olha para cima.
 */
export function arrastoDaLuneta(dx: number, dy: number, largura: number, altura: number, z: number) {
  const vert = (campoDoZoom(z) * Math.PI) / 180;
  const horiz = 2 * Math.atan(Math.tan(vert / 2) * (Math.max(1, largura) / Math.max(1, altura)));
  return { giro: (dx / Math.max(1, largura)) * horiz, incl: (dy / Math.max(1, altura)) * vert };
}

/** O giro fica dentro do que a luneta vira (a partir do giro de quando se chega). */
export function limitarGiro(g: number, d: DadosDoMirante) {
  if (!Number.isFinite(d.vira)) return g;
  return Math.max(d.giro - d.vira, Math.min(d.giro + d.vira, g));
}
