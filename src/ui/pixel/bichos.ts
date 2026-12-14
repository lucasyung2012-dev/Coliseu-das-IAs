import { desenhar, type Passo } from './desenho';
import type { Visual } from './gente';

/**
 * OS BICHOS DA CIDADE (14/12/2026, os bairros a 10: "gente com rotina, bichos, bancas"). As ovelhas do pastor
 * no Célio, os patos do lago do Jardim, o gato do Beco das Bancas, as gaivotas do cais e a cabra da Ilha andam
 * pela rua como as pessoas (com rota e pausa), só que são desenhados pequenos, embaixo do mesmo quadro de
 * 18 × 28 da gente (assim o resto do jogo não precisa saber que é bicho).
 *
 * As cores vêm do Visual de sempre: `pele` é o corpo, `corCabelo` a cabeça (ou a lã), `corDetalhe` o bico, as
 * patas e o rabo. O `rosto` muda um detalhe (sardas = manchas, rugas = lã velha, cicatriz = orelha rasgada).
 */
export type Bicho = 'ovelha' | 'pato' | 'gato' | 'gaivota' | 'cabra';
export const BICHOS: readonly Bicho[] = ['ovelha', 'pato', 'gato', 'gaivota', 'cabra'];
export const ehBicho = (corpo: string): corpo is Bicho => (BICHOS as readonly string[]).includes(corpo);

const tom = (cor: string, k: number) => {
  const n = parseInt(cor.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`;
};

/** O desenho do bicho (o pé sempre na linha 23, igual à gente). */
export function montarBicho(v: Visual): { grade: string[]; paleta: Record<string, string> } {
  const p: Passo[] = [];
  const pe = 23;
  const manchas = v.rosto === 'sardas';
  switch (v.corpo as Bicho) {
    case 'ovelha': {
      // o corpo de lã, redondo, a cabeça escura na frente e as quatro patinhas
      p.push(['D', 4, pe - 2, 1, 2], ['D', 6, pe - 2, 1, 2], ['D', 10, pe - 2, 1, 2], ['D', 12, pe - 2, 1, 2]);
      p.push(['P', 3, pe - 8, 11, 6], ['P', 4, pe - 9, 9, 1], ['p', 4, pe - 3, 9, 1]);
      for (let k = 0; k < 5; k++) p.push(['w', 4 + k * 2, pe - 8 + (k % 2), 1, 1]);
      if (v.rosto === 'rugas') p.push(['p', 5, pe - 6, 1, 1], ['p', 9, pe - 7, 1, 1], ['p', 11, pe - 5, 1, 1]);
      p.push(['H', 0, pe - 9, 4, 4], ['H', 1, pe - 10, 2, 1], ['E', 1, pe - 8, 1, 1], ['H', 3, pe - 10, 2, 1]);
      p.push(['P', 14, pe - 7, 1, 2]);
      break;
    }
    case 'cabra': {
      // mais alta e magra, com os chifres para trás e a barbicha
      p.push(['D', 4, pe - 4, 1, 4], ['D', 6, pe - 4, 1, 4], ['D', 10, pe - 4, 1, 4], ['D', 12, pe - 4, 1, 4]);
      p.push(['P', 4, pe - 9, 9, 5], ['p', 4, pe - 5, 9, 1]);
      if (manchas) p.push(['H', 7, pe - 8, 2, 2], ['H', 10, pe - 7, 2, 2]);
      p.push(['P', 1, pe - 13, 4, 4], ['P', 3, pe - 10, 2, 2], ['E', 2, pe - 12, 1, 1], ['H', 1, pe - 9, 1, 2]);
      p.push(['d', 3, pe - 15, 1, 2], ['d', 4, pe - 16, 2, 1]);
      p.push(['P', 13, pe - 10, 1, 2]);
      break;
    }
    case 'pato': {
      // o corpo deitado, o pescoço e a cabeça (verde no macho), o bico laranja
      p.push(['D', 6, pe - 1, 2, 1], ['D', 9, pe - 1, 2, 1]);
      p.push(['P', 4, pe - 6, 9, 5], ['p', 6, pe - 5, 5, 2], ['P', 12, pe - 7, 2, 2]);
      p.push(['H', 2, pe - 10, 3, 5], ['H', 2, pe - 11, 3, 1], ['E', 3, pe - 10, 1, 1], ['D', 0, pe - 9, 2, 1]);
      if (manchas) p.push(['W', 2, pe - 6, 3, 1]);
      break;
    }
    case 'gaivota': {
      // branca, a asa cinza, o bico amarelo e as perninhas
      p.push(['D', 7, pe - 2, 1, 2], ['D', 9, pe - 2, 1, 2]);
      p.push(['P', 4, pe - 7, 9, 5], ['H', 6, pe - 7, 7, 3], ['p', 12, pe - 6, 3, 2]);
      p.push(['P', 2, pe - 10, 4, 4], ['E', 3, pe - 9, 1, 1], ['D', 0, pe - 8, 2, 1]);
      break;
    }
    case 'gato': {
      // sentado de lado, o rabo levantado, as orelhas em ponta
      p.push(['P', 5, pe - 7, 7, 7], ['p', 5, pe - 1, 7, 1], ['P', 3, pe - 12, 6, 5]);
      p.push(['P', 3, pe - 13, 1, 1], ['P', 7, pe - 13, 1, 1]);
      if (v.rosto === 'cicatriz') p.push(['K', 7, pe - 13, 1, 1]);
      p.push(['E', 4, pe - 10, 1, 1], ['E', 6, pe - 10, 1, 1], ['D', 5, pe - 9, 1, 1]);
      if (manchas) p.push(['H', 7, pe - 6, 3, 3], ['H', 4, pe - 12, 2, 1]);
      p.push(['P', 12, pe - 9, 1, 7], ['P', 13, pe - 10, 1, 2]);
      break;
    }
  }
  const paleta: Record<string, string> = {
    K: '#140c22',
    E: '#140c22',
    P: v.pele,
    p: tom(v.pele, -0.22),
    w: tom(v.pele, 0.4),
    W: '#f0ece0',
    H: v.corCabelo,
    D: v.corDetalhe,
    d: tom(v.corDetalhe, -0.25),
  };
  return { grade: desenhar(18, 28, p), paleta };
}
