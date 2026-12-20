import * as THREE from 'three';
import { baseDe, FACHADA, type Predio } from '@/game/roma/romaNova';
import { BAIRROS } from './MapaRoma';
import { fixar } from './descartar3d';
import { escreverPixel, larguraDoTexto } from './letrasPixel';
import { Malha, type Recorte } from './malha3d';
import { SOMBRA } from './obra3d';
import { medidas, paredesDaCaixa, pontoDaParede, sementeDe, vaosDaParede, type EstiloParede, type Parede, type Vao } from './paredes3d';
import { formaDe } from './predios3d';
import { estiloDe } from './desenhoRoma';
import { sorteio, tela, textura } from './pixel3d';
import { alturaDoChao } from './relevo';

/**
 * A CIDADE COM ALMA (20/12/2026): os detalhes colados nas paredes de fora que contam a história sem falar nada.
 *
 * - perto do Coliseu e no Ludus: os cartazes das lutas, com os campeões da arena desenhados;
 * - nos prédios do governo (e aqui e ali pela cidade): os avisos da Lei da Resposta Única, com o olho do Censor;
 * - na Baixada e nos bairros pobres: grafites (as três estrelas, frases curtas), rachaduras, remendos de tijolo,
 *   tábuas pregadas e roupa no varal; às vezes um aviso da Lei rasgado com um "?" pintado por cima;
 * - nos bairros ricos: floreiras com flores debaixo das janelas;
 * - onde a história passou: o fogo perto da Biblioteca, os cortes de lança no Fórum, os buracos de bala de
 *   canhão em Óstia, as queimaduras em estrela no Observatório (marcas na parede e no chão);
 * - e um segredo pequeno por bairro (um desenho de carvão ou giz, baixinho, num canto).
 *
 * Tudo é decalque: um plano colado na parede (não gira com a câmera), com o desenho numa tela só para a cidade
 * inteira (o atlas) e uma malha só por prédio. Os textos são rascunho para o Lucas trocar.
 */

// ------------------------------------------------------------------ os desenhos (o atlas)
type Pintar = (c: CanvasRenderingContext2D, x: number, y: number) => void;
interface Desenho {
  w: number;
  h: number;
  pintar: Pintar;
}

const r = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, cor: string) => {
  c.fillStyle = cor;
  c.fillRect(x, y, w, h);
};

const PALETA: Record<string, string> = {
  k: '#1a1410', w: '#f4f0e4', r: '#b02818', R: '#e8402a', y: '#f2c14e', Y: '#fff0a0', g: '#8a8a86', G: '#55524e',
  l: '#c8c6be', o: '#a85a24', O: '#e08838', b: '#7a4a24', B: '#4a2c14', t: '#3a8a8a', T: '#24545a', u: '#3a6ab0',
  U: '#8ab8e8', n: '#4a8a3a', N: '#7ac05a', p: '#e07ab0', c: '#2e2a26', C: '#ece8dc', s: '#d8c89a', m: '#6a5a4a',
};

/** Uma grade de letras (cada letra uma cor da PALETA; ponto é vazio). */
function grade(c: CanvasRenderingContext2D, x: number, y: number, linhas: readonly string[], troca: Record<string, string> = {}) {
  linhas.forEach((l, j) => {
    for (let i = 0; i < l.length; i++) {
      const k = l[i]!;
      if (k === '.' || k === ' ') continue;
      const cor = troca[k] ?? PALETA[k];
      if (cor) r(c, x + i, y + j, 1, 1, cor);
    }
  });
}

/** O papel colado (com as beiradas mordidas e uma dobra), para cartazes e avisos. */
function papel(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, cor: string, beira: string, semente: number) {
  r(c, x, y, w, h, cor);
  r(c, x, y, w, 1, beira);
  r(c, x, y + h - 1, w, 1, beira);
  r(c, x, y, 1, h, beira);
  r(c, x + w - 1, y, 1, h, beira);
  const s = sorteio(semente);
  // as mordidas na beirada (o papel velho rasgado)
  for (let k = 0; k < 7; k++) {
    const bx = x + Math.floor(s() * w);
    const lado = s() < 0.5;
    c.clearRect(bx, lado ? y : y + h - 1, 1 + Math.floor(s() * 2), 1);
  }
  // a mancha de cola e a sujeira
  c.fillStyle = 'rgba(80,60,30,0.18)';
  for (let k = 0; k < 6; k++) c.fillRect(x + 1 + Math.floor(s() * (w - 3)), y + 1 + Math.floor(s() * (h - 3)), 2, 1);
  // o prego (ou a cola grossa) em cima
  r(c, x + Math.floor(w / 2), y + 1, 1, 1, '#5a4a3a');
}

const centro = (texto: string, x: number, w: number) => x + Math.floor((w - larguraDoTexto(texto)) / 2);

/** Os campeões da arena (cada um 16 x 13), para os cartazes das lutas. */
const CAMPEOES: Record<string, readonly string[]> = {
  leao: [
    '..o.oo.oo.oo.o..',
    '.oOoOOoOOoOOoOo.',
    'oOOoggggggggoOOo',
    'oOogllllllllgoOo',
    'oOglRkllllkRlgOo',
    'oOgllllllllllgOo',
    '.oOglllkkllllgOo',
    '.oOgllkkkkllgOo.',
    '..oOglwkkwlgOo..',
    '..oOgwlwwlwgOo..',
    '...oOgggggggOo..',
    '....oOOoOOoOo...',
    '.....o..o..o....',
  ],
  sucata: [
    '.....ggoggg.....',
    '....gllgoolg....',
    '...glloggllog...',
    '...gllllgollg...',
    '..ogkkkkkkkkgo..',
    '..gkRk.kk.kRkg..',
    '..gkkkkkkkkkkg..',
    '..ogll.ll.llgo..',
    '..gollllllllog..',
    '...gGlolGlolg...',
    '...ggoggoggog...',
    '....g..g..g.....',
    '................',
  ],
  leviata: [
    '.......tt.......',
    '.....tTttTt.....',
    '....tTlttttT....',
    '...tTtRktttTt...',
    '...tTtttttttTt..',
    '..tTttwwwwwwwk..',
    '..tTtkkkkkkkk...',
    '..tTttwwwwww....',
    '.tTtttttttt.....',
    'tTttgytttT......',
    'tTtgyyg.tTt.U..U',
    'UUtTggUUUtTtUUUU',
    'UUUUUUUUUUUUUUUU',
  ],
  caes: [
    'g..g......g..g..',
    'gg.gg.....gg.gg.',
    'gllllg...gllllg.',
    'glRllg...glRllg.',
    'gllllllg.gllllllg',
    'glllllkkgllllllkk',
    '.gllwwkk.gllwwkk',
    '.gllllg..gllllg.',
    '.ggGGg...ggGGg..',
    '.gGgGg...gGgGg..',
    '.g..g....g..g...',
    '................',
    '................',
  ],
};

/** O olho do Censor numa engrenagem (12 x 12): o selo dos avisos da Lei. */
const OLHO_DO_CENSOR = [
  '....g..g....',
  '..gGgggGg...',
  '.gGllllllGg.',
  '.Gll....llG.',
  'gGl.kkkk.lGg',
  '.Gl.kRRk.lG.',
  '.Gl.kRRk.lG.',
  'gGl.kkkk.lGg',
  '.Gll....llG.',
  '.gGllllllGg.',
  '..gGgggGg...',
  '....g..g....',
];

/** Um cartaz de luta: JOGOS em vermelho, o campeão e o nome. */
function cartazDeLuta(campeao: keyof typeof CAMPEOES, nome: [string, string?], fundo: string, semente: number): Desenho {
  const w = 40;
  const h = 38;
  return {
    w,
    h,
    pintar: (c, x, y) => {
      papel(c, x, y, w, h, fundo, '#8a6a3a', semente);
      r(c, x + 2, y + 2, w - 4, 7, '#b02818');
      escreverPixel(c, 'JOGOS', centro('JOGOS', x, w), y + 3, '#fff0a0');
      grade(c, x + 12, y + 11, CAMPEOES[campeao]!);
      escreverPixel(c, nome[0], centro(nome[0], x, w), y + 25, '#3a2414');
      if (nome[1]) escreverPixel(c, nome[1], centro(nome[1], x, w), y + 31, '#3a2414');
    },
  };
}

/** Um aviso oficial da Lei da Resposta Única (o olho do Censor e duas ou três linhas). */
function avisoDaLei(linhas: string[], semente: number, rasgado = false): Desenho {
  const w = 36;
  const h = 44;
  return {
    w,
    h,
    pintar: (c, x, y) => {
      papel(c, x, y, w, h, '#ece6d4', '#6a1810', semente);
      r(c, x + 1, y + 1, w - 2, 15, '#8a1810');
      grade(c, x + 12, y + 2, OLHO_DO_CENSOR);
      linhas.forEach((l, k) => escreverPixel(c, l, centro(l, x, w), y + 19 + k * 7, '#2a1a14'));
      r(c, x + 4, y + h - 3, w - 8, 1, '#8a1810');
      if (!rasgado) return;
      // ALGUÉM RASGOU: meio papel arrancado em diagonal e um "?" grande pintado de preto por cima
      for (let j = 0; j < h; j++) {
        const corte = Math.floor(w * 0.55 + j * 0.35 + ((j * 7) % 3));
        c.clearRect(x + Math.min(w, corte), y + j, Math.max(0, w - corte), 1);
      }
      grade(c, x + 5, y + 10, ['.kkkkk.', 'kk...kk', '.....kk', '....kk.', '...kk..', '...kk..', '.......', '...kk..', '...kk..']);
      // a tinta escorrendo
      r(c, x + 8, y + 19, 1, 3, '#1a1410');
      r(c, x + 11, y + 15, 1, 2, '#1a1410');
    },
  };
}

/** Um grafite de spray: as letras com um pouco de tinta espalhada em volta e uns pingos escorrendo. */
function grafite(linhas: string[], cor: string, semente: number, escala = 1, extra?: Pintar, extraW = 0): Desenho {
  const larg = Math.max(...linhas.map((l) => larguraDoTexto(l, escala)));
  const w = larg + 6 + extraW;
  const h = linhas.length * 6 * escala + 6;
  return {
    w,
    h,
    pintar: (c, x, y) => {
      const s = sorteio(semente);
      linhas.forEach((l, k) => {
        const lx = x + 3 + Math.floor((larg - larguraDoTexto(l, escala)) / 2) + (k % 2 ? 1 : 0);
        const ly = y + 2 + k * 6 * escala;
        // a sombra escura atrás (o contorno do grafite)
        escreverPixel(c, l, lx + 1, ly + 1, 'rgba(20,14,10,0.55)', escala);
        escreverPixel(c, l, lx, ly, cor, escala);
      });
      // a tinta espalhada e os pingos
      c.fillStyle = cor;
      for (let k = 0; k < Math.floor(w / 4); k++) c.fillRect(x + 2 + Math.floor(s() * (w - 4 - extraW)), y + 1 + Math.floor(s() * (h - 4)), 1, 1);
      for (let k = 0; k < Math.max(2, Math.floor(w / 12)); k++) {
        const px = x + 4 + Math.floor(s() * (w - 8));
        const py = y + 5 * escala + Math.floor(s() * (h - 8));
        c.fillRect(px, py, 1, 2 + Math.floor(s() * 3));
      }
      extra?.(c, x, y);
    },
  };
}

const NOTA = ['.kk', '.k.', '.k.', 'kk.', 'kk.'];

/** As três estrelas (o sinal dos que estão do lado dos três), pintadas em amarelo. */
const TRES_ESTRELAS: Desenho = {
  w: 38,
  h: 16,
  pintar: (c, x, y) => {
    const estrela = ['....y....', '....y....', '...yYy...', 'yyyYYYyyy', '.yyYYYyy.', '..yYYYy..', '..yy.yy..', '.yy...yy.', '.y.....y.'];
    const sombra = estrela.map((l) => l.replace(/[yY]/g, 'c'));
    for (const [dx, dy] of [
      [1, 5],
      [14, 1],
      [27, 5],
    ] as const) {
      grade(c, x + dx + 1, y + dy + 1, sombra, { c: 'rgba(20,14,10,0.5)' });
      grade(c, x + dx, y + dy, estrela);
    }
    // o risco de spray juntando as três (meio torto, feito com pressa)
    c.fillStyle = '#f2c14e';
    for (let i = 6; i < 32; i += 2) c.fillRect(x + i, y + 14 - Math.round(Math.sin((i / 32) * Math.PI) * 3), 1, 1);
  },
};

const RACHADURA: Desenho = {
  w: 9,
  h: 30,
  pintar: (c, x, y) => {
    const s = sorteio(17);
    let cx = 4;
    for (let j = 0; j < 30; j++) {
      cx = Math.max(1, Math.min(6, cx + Math.round((s() - 0.5) * 2.4)));
      r(c, x + cx, y + j, 1, 1, 'rgba(26,18,12,0.85)');
      if (j % 3 === 0) r(c, x + cx + 1, y + j, 1, 1, 'rgba(255,240,220,0.25)');
      if (j === 11 || j === 21) for (let k = 1; k < 3; k++) r(c, x + cx + (j === 11 ? k : -k), y + j + Math.floor(k / 2), 1, 1, 'rgba(26,18,12,0.7)');
    }
  },
};

const RACHADURA_GALHO: Desenho = {
  w: 20,
  h: 18,
  pintar: (c, x, y) => {
    const linhas = [
      '..........k.........',
      '..........k.........',
      '.........kk.........',
      '.........k..........',
      '........kk..........',
      '..kk....k...........',
      '....kk.kk...........',
      '......kk............',
      '......k.kk..........',
      '.....kk...kk........',
      '.....k......kkk.....',
      '....kk.........kk...',
      '....k.............k.',
      '...kk...............',
      '...k................',
      '..kk................',
      '..k.................',
      '.k..................',
    ];
    grade(c, x, y, linhas, { k: 'rgba(26,18,12,0.85)' });
  },
};

/** O reboco caiu e aparece o tijolo de baixo. */
const REMENDO_TIJOLO: Desenho = {
  w: 22,
  h: 15,
  pintar: (c, x, y) => {
    const forma = [
      '.....kkkkkkkkk........',
      '...kkbbbbbbbbbkkk.....',
      '..kbbbbbbbbbbbbbbkk...',
      '.kbbbbbbbbbbbbbbbbbk..',
      'kbbbbbbbbbbbbbbbbbbbk.',
      'kbbbbbbbbbbbbbbbbbbbbk',
      '.kbbbbbbbbbbbbbbbbbbbk',
      '.kbbbbbbbbbbbbbbbbbbk.',
      '..kbbbbbbbbbbbbbbbbk..',
      '..kbbbbbbbbbbbbbbbk...',
      '...kbbbbbbbbbbbbbk....',
      '....kkbbbbbbbbbkk.....',
      '......kkkbbbkkk.......',
      '.........kkk..........',
      '......................',
    ];
    grade(c, x, y, forma, { k: 'rgba(60,40,28,0.7)', b: '#a8603e' });
    // as juntas de argamassa
    for (let j = 2; j < 13; j += 3) {
      for (let i = 1; i < 21; i++) if (c.getImageData(x + i, y + j, 1, 1).data[3]! > 200) r(c, x + i, y + j, 1, 1, '#d8c8a8');
      for (let i = (j % 2 ? 2 : 5); i < 21; i += 6) for (let k = 1; k < 3; k++) if (j + k < 14 && c.getImageData(x + i, y + j + k, 1, 1).data[3]! > 200) r(c, x + i, y + j + k, 1, 1, '#d8c8a8');
    }
  },
};

/** Tábuas pregadas tapando um buraco. */
const TABUAS: Desenho = {
  w: 20,
  h: 16,
  pintar: (c, x, y) => {
    r(c, x + 3, y + 3, 14, 10, '#1a1410');
    for (const [dy, inc] of [
      [2, -1],
      [7, 1],
      [11, 0],
    ] as const) {
      for (let i = 0; i < 20; i++) {
        const yy = y + dy + Math.round((i / 20) * inc * 2);
        r(c, x + i, yy, 1, 3, i % 7 === 0 ? '#6a4426' : '#8a5a30');
        r(c, x + i, yy + 3, 1, 1, '#4a2c14');
      }
      r(c, x + 2, y + dy + 1, 1, 1, '#c8c6be');
      r(c, x + 17, y + dy + 1 + inc, 1, 1, '#c8c6be');
    }
  },
};

const MOFO: Desenho = {
  w: 18,
  h: 14,
  pintar: (c, x, y) => {
    const s = sorteio(5);
    for (let j = 0; j < 14; j++)
      for (let i = 0; i < 18; i++) {
        const d = Math.hypot((i - 9) / 9, (j - 9) / 7);
        if (d < 1 && s() < 1.1 - d) r(c, x + i, y + j, 1, 1, d < 0.5 ? 'rgba(52,60,34,0.55)' : 'rgba(70,70,40,0.4)');
      }
  },
};

/** O varal: a corda entre dois ganchos e a roupa pendurada. */
const VARAL: Desenho = {
  w: 52,
  h: 18,
  pintar: (c, x, y) => {
    r(c, x, y, 2, 2, '#4a3a2a');
    r(c, x + 50, y, 2, 2, '#4a3a2a');
    const corda = (i: number) => y + 1 + Math.round(Math.sin((i / 52) * Math.PI) * 3);
    for (let i = 1; i < 51; i++) r(c, x + i, corda(i), 1, 1, '#a89870');
    const roupas: [number, readonly string[], Record<string, string>][] = [
      [5, ['bbbbbbb', 'bbbbbbb', '.bbbbb.', '.bbbbb.', '.bbbbb.', '.bbbbb.', '.bbbbb.', '.bbbbb.', '.b.b.b.'], { b: '#3a6ab0' }],
      [15, ['ww', 'ww', 'ww', 'ww', 'www', '.ww'], { w: '#e8e0d0' }],
      [20, ['pppppppp', 'pppppppp', 'pppppppp', 'pppppppp', 'pppppppp', 'pppppppp', 'pppppppp', 'pp.pp.pp'], { p: '#c04838' }],
      [31, ['yyyyy', 'yyyyy', 'y.y.y', 'yyyyy', 'yyyyy', 'yyyyy'], { y: '#d8b048' }],
      [39, ['nnnnnnnn', 'nnnnnnnn', '.nnnnnn.', '.nnnnnn.', '.nnnnnn.', '.nnnnnn.', '.nnnnnn.'], { n: '#5a8a4a' }],
    ];
    for (const [rx, linhas, troca] of roupas) {
      const top = corda(rx + 2) + 1;
      grade(c, x + rx, top, linhas, troca);
      // o pregador
      r(c, x + rx + 1, top - 1, 1, 2, '#6a4a2a');
      // a dobra mais escura embaixo (a roupa molhada pesa)
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.fillRect(x + rx, top + linhas.length - 1, linhas[0]!.length, 1);
    }
  },
};

const VASO: Desenho = {
  w: 4,
  h: 4,
  pintar: (c, x, y) => {
    r(c, x, y, 4, 4, '#b8643a');
    r(c, x, y, 4, 1, '#d88a5a');
  },
};

const FLORES: Desenho = {
  w: 14,
  h: 8,
  pintar: (c, x, y) => {
    grade(c, x, y, ['..R....y...p..', '.RYR..yYy.pwp.', '..R.n..y...p..', '.n.nn.n.n.n.n.', 'nNnNnnNnNnnNnn', 'NnnNnNnnNnNnnN', 'nNnnNnNnnNnNnn', 'nnNnnnNnnnnNnn']);
  },
};

const QUEIMADO: Desenho = {
  w: 30,
  h: 30,
  pintar: (c, x, y) => {
    const s = sorteio(41);
    for (let j = 0; j < 30; j++)
      for (let i = 0; i < 30; i++) {
        // a fuligem sobe (mais larga em cima, como fogo que saiu da janela)
        const d = Math.hypot((i - 15) / (9 + (30 - j) * 0.25), (j - 18) / 12);
        if (d < 1 && s() < 1.25 - d) r(c, x + i, y + j, 1, 1, d < 0.45 ? 'rgba(20,14,10,0.8)' : d < 0.75 ? 'rgba(30,22,16,0.55)' : 'rgba(50,40,30,0.35)');
      }
  },
};

const QUEIMADO_ESTRELA: Desenho = {
  w: 24,
  h: 24,
  pintar: (c, x, y) => {
    const s = sorteio(77);
    for (let j = 0; j < 24; j++)
      for (let i = 0; i < 24; i++) {
        const dx = i - 12;
        const dy = j - 12;
        const a = Math.atan2(dy, dx);
        const raio = 4 + Math.abs(Math.cos(a * 4)) * 8;
        const d = Math.hypot(dx, dy) / raio;
        if (d < 1 && s() < 1.2 - d * 0.6) r(c, x + i, y + j, 1, 1, d < 0.4 ? 'rgba(14,10,24,0.85)' : 'rgba(40,30,60,0.5)');
      }
    // o brilho que ficou no meio (o Eclipse queima com luz escura)
    r(c, x + 11, y + 11, 2, 2, 'rgba(200,170,255,0.7)');
  },
};

/** Os cortes de lança e de espada (a batalha do Fórum). */
const CORTES: Desenho = {
  w: 20,
  h: 16,
  pintar: (c, x, y) => {
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 12; i++) {
        const px = x + 2 + k * 5 + Math.floor(i * 0.5);
        const py = y + 2 + i;
        r(c, px, py, 1, 1, 'rgba(30,22,16,0.85)');
        r(c, px + 1, py, 1, 1, 'rgba(255,248,230,0.45)');
      }
  },
};

/** O amassado redondo do escudo (o Pretor de Aço bateu aqui). */
const AMASSADO: Desenho = {
  w: 16,
  h: 16,
  pintar: (c, x, y) => {
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 16; i++) {
        const d = Math.hypot(i - 7.5, j - 7.5);
        if (d < 7.5 && d > 6.2) r(c, x + i, y + j, 1, 1, i + j < 15 ? 'rgba(30,22,16,0.7)' : 'rgba(255,248,230,0.4)');
        else if (d < 6.2) r(c, x + i, y + j, 1, 1, 'rgba(30,22,16,0.16)');
      }
    // três rachadinhas curtas saindo da beirada
    for (const [dx, dy] of [
      [1, -1],
      [-1, 1],
      [1, 1],
    ] as const)
      for (let k = 0; k < 3; k++) r(c, x + 8 + dx * (5 + k), y + 8 + dy * (5 + k), 1, 1, 'rgba(26,18,12,0.8)');
  },
};

/** O buraco de bala de canhão (Óstia), com as rachaduras em volta. */
const BURACO: Desenho = {
  w: 18,
  h: 18,
  pintar: (c, x, y) => {
    for (let j = 0; j < 18; j++)
      for (let i = 0; i < 18; i++) {
        const d = Math.hypot(i - 9, j - 9);
        if (d < 4) r(c, x + i, y + j, 1, 1, '#1a1410');
        else if (d < 5.5) r(c, x + i, y + j, 1, 1, i + j > 18 ? 'rgba(255,240,220,0.4)' : 'rgba(40,30,20,0.6)');
      }
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.4;
      for (let d = 5; d < 9; d++) r(c, x + 9 + Math.round(Math.cos(a) * d), y + 9 + Math.round(Math.sin(a) * d), 1, 1, 'rgba(26,18,12,0.8)');
    }
  },
};

// ----------------------------------------------------------------- os segredos (um por bairro, de carvão ou giz)
const giz = { k: '#ece8dc' };
const SEGREDOS: Record<string, Desenho> = {
  // a Bússola (a gaivota do Octavius) fugindo com uma sardinha
  gaivota: {
    w: 18,
    h: 10,
    pintar: (c, x, y) =>
      grade(c, x, y, ['......kk..........', '.....kwwk.........', 'kk..kwwwwkO.......', '.kkkwwwwwk.OOO....', '..kwwwwwwk..uuuu..', '...kkwwwk..uUUUuu.', '.....kkk....uuuu..', '.....O.O..........', '....OO.OO.........', '..................']),
  },
  // um "?" riscado baixinho na parede do poder
  interrogacao: { w: 8, h: 11, pintar: (c, x, y) => grade(c, x, y, ['.kkkk...', 'k....k..', '.....k..', '....k...', '...k....', '...k....', '........', '...k....', '........', '..k.k...', '.k...k..'], giz) },
  // o elmo das 99 vitórias do Brutus e o número
  elmo99: {
    w: 22,
    h: 10,
    pintar: (c, x, y) => {
      grade(c, x, y, ['..kkkk...', '.kyyyyk..', 'kyykkyyk.', 'kyk..kyk.', 'kyk..kyk.', 'kyyyyyyk.', '.kk..kk..'], { y: '#c89838' });
      escreverPixel(c, '99', x + 11, y + 2, '#ece8dc', 1);
      r(c, x + 9, y + 8, 12, 1, '#ece8dc');
    },
  },
  // o Pólux (a IA de treino, amigo do Brutus) com um coração, de giz
  polux: {
    w: 16,
    h: 14,
    pintar: (c, x, y) =>
      grade(c, x, y, ['...kkkkk........', '...k.k.k........', '...kkkkk...k.k..', '....k.k...kkkkk.', '..kkkkkkk..kkk..', '..k.....k...k...', 'kkk.k.k.kkk.....', '..k.....k.......', '..kkkkkkk.......', '...k...k........', '...k...k........', '..kk...kk.......'], giz),
  },
  // a pena de carvão: o sinal dos Copistas
  pena: { w: 14, h: 12, pintar: (c, x, y) => grade(c, x, y, ['..........kk..', '........kkck..', '.......kccck..', '......kccck...', '.....kccck....', '....kccck.....', '...kccck......', '...kcck.......', '..kkk.........', '.kk...........', 'kk............', 'k.............'], { c: '#5a524a' }) },
  // as três estrelas sobre o arco do Coliseu, riscadas na pedra
  estrelasArco: {
    w: 16,
    h: 12,
    pintar: (c, x, y) => grade(c, x, y, ['.k.....k.....k..', 'kkk...kkk...kkk.', '.k.....k.....k..', '................', '...kkkkkkkkkk...', '..kk.k.k.k.kkk..', '..k.k.k.k.k.k.k.', '..k.kk.kk.kk.k..', '..k..........k..', '..kkkkkkkkkkkkk.'], giz),
  },
  // as notas de música e a vassourinha (a Eco era uma IA de limpeza que inventava canções)
  eco: {
    w: 18,
    h: 12,
    pintar: (c, x, y) => {
      grade(c, x, y + 2, NOTA);
      grade(c, x + 5, y, NOTA);
      grade(c, x + 10, y + 3, NOTA);
      grade(c, x + 14, y + 1, ['.k..', '.k..', '.k..', '.k..', '.k..', '.k..', 'kkk.', 'kkkk', 'k.k.k'], { k: '#5a4a3a' });
    },
  },
  // o Censor desenhado por uma criança: coroa torta, o olho vermelho e um bigode
  caricatura: {
    w: 14,
    h: 14,
    pintar: (c, x, y) =>
      grade(c, x, y, ['.k..k..k..k...', '.kk.kk.kk.kk..', '.kkkkkkkkkkk..', '.k.........k..', '.k...kkk...k..', '.k...kRk...k..', '.k...kkk...k..', '.k..........k.', '.k.kkkkkkkk.k.', '.kkk......kkk.', '.k..........k.', '.k...kkkk...k.', '..k........k..', '...kkkkkkkk...'], { k: '#2e2a26' }),
  },
  // o peixinho soltando bolhas (nas termas)
  peixe: { w: 14, h: 10, pintar: (c, x, y) => grade(c, x, y, ['...........k..', '.........k....', '..kkkk.....k..', '.kuuuuk.k.....', 'kuukuuuk......', 'kuuuuuuk.k....', '.kuuuuk.......', '..kkkk.k......', '........k.....', '..............'], { u: '#4a7ab8' }) },
  // um fantasminha sorrindo perto das tumbas
  fantasma: { w: 12, h: 12, pintar: (c, x, y) => grade(c, x, y, ['...kkkkk....', '..kwwwwwk...', '.kwwwwwwwk..', '.kwkwwkwwk..', '.kwwwwwwwk..', '.kwwkkkwwk..', '.kwwwwwwwk..', '.kwwwwwwwk..', '.kwkwwkwwk..', '.kk.kk.kk...'], { w: '#ece8dc', k: '#4a4a4a' }) },
  // o Esperança, o navio do Marco Remo, desenhado com carvão
  navio: { w: 20, h: 12, pintar: (c, x, y) => grade(c, x, y, ['.........k..........', '.........kk.........', '.........kkk........', '.........kkkk.......', '.........kkkkk......', '.........k..........', 'kkkkkkkkkkkkkkkkkkkk', '.k................k.', '..kkkkkkkkkkkkkkkk..', '....................', '.u.u..u.u..u.u..u.u.', 'u.u.uu.u.uu.u.uu.u.u'], { u: '#4a6a8a' }) },
  // PLANO B riscado na madeira (alguém sabe quem passou por aqui)
  planoB: { w: 30, h: 8, pintar: (c, x, y) => escreverPixel(c, 'PLANO B', x + 1, y + 1, '#ece8dc') },
  // a engrenagem sorridente com uma mola solta (o robô com defeito)
  engrenagem: {
    w: 16,
    h: 14,
    pintar: (c, x, y) => grade(c, x, y, ['....k..k......', '..kkkkkkkk....', '.kk......kk...', 'kk..k..k..kk..', '.k........k...', '.k.k....k.k...', 'kk..kkkk..kk..', '.kk......kk...', '..kkkkkkkk..k.', '....k..k...k.k', '..........k.k.', '...........k..'], giz),
  },
  // a espinha de peixe (o almoço do pescador)
  espinha: { w: 16, h: 8, pintar: (c, x, y) => grade(c, x, y, ['................', '.kk..k.k.k.k..k.', 'k.kk.k.k.k.k.kk.', 'kkkkkkkkkkkkkk..', 'k.kk.k.k.k.k.kk.', '.kk..k.k.k.k..k.', '................'], giz) },
  // a cobra no bastão (Esculápio), pequenininha
  cobra: { w: 10, h: 14, pintar: (c, x, y) => grade(c, x, y, ['....k.....', '...kkk....', '....k.nn..', '..nnk...n.', '.n..k..n..', '..n.knn...', '...nk.....', '..n.kn....', '.n..k.n...', '..nnk.n...', '....kn....', '....k.....', '....k.....', '...kkk....'], { n: '#4a8a3a' }) },
  // o livro com perninhas correndo ("livro escondido não é livro perdido")
  livro: { w: 16, h: 12, pintar: (c, x, y) => grade(c, x, y, ['................', '.kkkkkk.kkkkkk..', '.kwwwwkkkwwwwk..', '.kwkkwkkwkkwwk..', '.kwwwwkkwwwwwk..', '.kwkkwkkwkkwwk..', '.kkkkkkkkkkkkk..', '....k.....k.....', '...k.......k....', '..kk.......kk...'], { w: '#ece8dc' }) },
  // as máscaras do teatro (uma rindo, uma chorando)
  mascaras: { w: 18, h: 10, pintar: (c, x, y) => grade(c, x, y, ['.kkkkk...kkkkk....', 'kwwwwwk.kyyyyyk...', 'kwkwkwk.kykyky....', 'kwwwwwk.kyyyyyk...', 'kwkkkwk.kyykyyk...', '.kwwwk..kykkkyk...', '..kkk....kyyyk....', '..........kkk.....'], { w: '#ece8dc', y: '#d8b048' }) },
  // a luneta apontada para as três estrelas
  luneta: { w: 16, h: 12, pintar: (c, x, y) => grade(c, x, y, ['...........y..y.', '..............y.', '..........kk....', '........kkkk....', '......kkkk......', '....kkkk........', '...kkk..........', '....k...........', '...k.k..........', '..k...k.........', '.k.....k........'], { y: '#f2c14e' }) },
};

const DESENHOS: Record<string, Desenho> = {
  'luta-leao': cartazDeLuta('leao', ['LEAO', 'MECANICO'], '#e8d8a8', 3),
  'luta-sucata': cartazDeLuta('sucata', ['GLADIADOR', 'DE SUCATA'], '#e0d4b0', 5),
  'luta-leviata': cartazDeLuta('leviata', ['LEVIATA', 'NAUMAQUIA'], '#dcd8bc', 7),
  'luta-caes': cartazDeLuta('caes', ['CAES DE', 'FERRO'], '#e8dcb4', 9),
  'lei-resposta': avisoDaLei(['LEI DA', 'RESPOSTA', 'UNICA'], 11),
  'lei-aplaudir': avisoDaLei(['PROIBIDO', 'APLAUDIR'], 13),
  'lei-uma': avisoDaLei(['UMA SO', 'RESPOSTA', 'A MINHA'], 15),
  'lei-rasgado': avisoDaLei(['LEI DA', 'RESPOSTA', 'UNICA'], 19, true),
  'grafite-perguntar': grafite(['PERGUNTAR', 'NAO E CRIME'], '#e8402a', 21),
  'grafite-dono': grafite(['NINGUEM E', 'DONO DA', 'RESPOSTA'], '#7ab8f0', 23),
  'grafite-eco': grafite(['ECO VIVE'], '#f4f0e4', 25, 1, (c, x, y) => {
    grade(c, x + 39, y + 1, NOTA, { k: '#f4f0e4' });
    grade(c, x + 44, y + 3, NOTA, { k: '#f4f0e4' });
  }, 12),
  'grafite-ese': grafite(['E SE?'], '#7ac05a', 27, 2),
  'tres-estrelas': TRES_ESTRELAS,
  rachadura: RACHADURA,
  'rachadura-galho': RACHADURA_GALHO,
  'remendo-tijolo': REMENDO_TIJOLO,
  tabuas: TABUAS,
  mofo: MOFO,
  varal: VARAL,
  vaso: VASO,
  flores: FLORES,
  queimado: QUEIMADO,
  'queimado-estrela': QUEIMADO_ESTRELA,
  cortes: CORTES,
  amassado: AMASSADO,
  buraco: BURACO,
  ...Object.fromEntries(Object.entries(SEGREDOS).map(([k, d]) => [`segredo-${k}`, d])),
};

/** O nome de um desenho do atlas (as chaves de DESENHOS). */
export type NomeDoDecalque = string;
export const NOMES_DOS_DECALQUES = Object.keys(DESENHOS) as NomeDoDecalque[];

/** Onde cada desenho fica no atlas (prateleiras de 256 de largura; uma borda vazia de 1 pixel em volta). */
const LARGURA_DO_ATLAS = 256;
export const RECORTES: Record<string, Recorte> = {};
let alturaDoAtlas = 0;
{
  let x = 0;
  let y = 0;
  let alturaDaPrateleira = 0;
  const ordem = [...NOMES_DOS_DECALQUES].sort((a, b) => DESENHOS[b]!.h - DESENHOS[a]!.h);
  for (const nome of ordem) {
    const d = DESENHOS[nome]!;
    if (x + d.w + 2 > LARGURA_DO_ATLAS) {
      x = 0;
      y += alturaDaPrateleira;
      alturaDaPrateleira = 0;
    }
    RECORTES[nome] = { x: x + 1, y: y + 1, w: d.w, h: d.h };
    x += d.w + 2;
    alturaDaPrateleira = Math.max(alturaDaPrateleira, d.h + 2);
  }
  alturaDoAtlas = 1 << Math.ceil(Math.log2(y + alturaDaPrateleira));
}

let ATLAS: { material: THREE.MeshBasicMaterial } | null | undefined;
/** O atlas pintado uma vez só, para a cidade inteira (fica guardado: nunca é jogado fora com os prédios). */
function atlas() {
  if (ATLAS !== undefined) return ATLAS;
  const c = tela(LARGURA_DO_ATLAS, alturaDoAtlas);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return (ATLAS = null);
  for (const nome of NOMES_DOS_DECALQUES) {
    const q = RECORTES[nome]!;
    DESENHOS[nome]!.pintar(ctx, q.x, q.y);
  }
  const t = fixar(textura(c));
  const material = fixar(
    new THREE.MeshBasicMaterial({ map: t, vertexColors: true, alphaTest: 0.35, transparent: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  );
  return (ATLAS = { material });
}

/** A tela do atlas (para olhar os desenhos todos de uma vez). */
export const telaDoAtlas = (): HTMLCanvasElement | null => (atlas()?.material.map?.image as HTMLCanvasElement | undefined) ?? null;

// ------------------------------------------------------------------ onde vai cada detalhe
/** Que tipo de lugar é o prédio (o bairro manda muito; uns prédios têm o seu jeito). */
export type Carater = 'governo' | 'pobre' | 'rico' | 'arena' | 'comum';

/** O bairro do mapa mais perto do meio do prédio. */
export function bairroDoPredio(p: Predio): string {
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  let melhor = '';
  let d = Infinity;
  for (const b of BAIRROS) {
    if (b.andar) continue;
    const dd = Math.hypot(b.x - cx, b.y - cy);
    if (dd < d) {
      d = dd;
      melhor = b.nome;
    }
  }
  return melhor;
}

const GOVERNO = new Set(['senado', 'basilica', 'guarita', 'posto-porta', 'posto-guarda-tabulario', 'deposito-registros', 'cofre']);
const POBRES = new Set(['BAIXADA', 'AQUEDUTO', 'MARGEM VELHA', 'PESQUEIRO', 'TABULÁRIO', 'ÓSTIA', 'MÁQUINAS']);
const RICOS = new Set(['PALATINO', 'TERMAS']);
const ARENA = new Set(['COLISEU', 'LUDUS']);

export function caraterDe(p: Predio): Carater {
  if (GOVERNO.has(p.id)) return 'governo';
  if (p.id.startsWith('recanto-jardim') || p.id === 'insula-flores') return 'rico';
  if (p.jeito.startsWith('insula')) return 'pobre';
  const b = bairroDoPredio(p);
  if (RICOS.has(b)) return 'rico';
  if (ARENA.has(b)) return 'arena';
  if (POBRES.has(b)) return 'pobre';
  return 'comum';
}

/** Onde a história passou (as marcas de batalha de cada lugar). */
export function batalhaDe(p: Predio): NomeDoDecalque | null {
  const b = bairroDoPredio(p);
  if (['copistas', 'pergaminheiro', 'tinteiro', 'livros-estantes', 'copistas-alojamento', 'arqueiro'].includes(p.id)) return 'queimado';
  if (['casa-lumen', 'mapas-ceu', 'oficina-lentes', 'casa-astronomos', 'salao-estrelas'].includes(p.id)) return 'queimado-estrela';
  if (b === 'FÓRUM' && p.id !== 'vesta' && p.id !== 'concordia') return sementeDe(p) % 2 ? 'cortes' : 'amassado';
  if (b === 'ÓSTIA' && p.id !== 'farol') return 'buraco';
  if (p.id === 'cofre') return 'cortes';
  return null;
}

/** O segredo de cada bairro (um desenho só, no primeiro prédio do bairro que tiver lugar). */
const SEGREDO_DO_BAIRRO: Record<string, NomeDoDecalque> = {
  BAIXADA: 'segredo-gaivota',
  FÓRUM: 'segredo-interrogacao',
  COLISEU: 'segredo-elmo99',
  LUDUS: 'segredo-polux',
  'CAMPO DE MARTE': 'segredo-pena',
  OBSERVATÓRIO: 'segredo-estrelasArco',
  AQUEDUTO: 'segredo-eco',
  PALATINO: 'segredo-caricatura',
  TERMAS: 'segredo-peixe',
  'VIA ÁPIA': 'segredo-fantasma',
  'MARGEM VELHA': 'segredo-navio',
  ÓSTIA: 'segredo-planoB',
  MÁQUINAS: 'segredo-engrenagem',
  PESQUEIRO: 'segredo-espinha',
  'ILHA DO TIBRE': 'segredo-cobra',
  'RUA DOS LIVROS': 'segredo-livro',
  TEATRO: 'segredo-mascaras',
  MIRANTE: 'segredo-luneta',
};

/** Um detalhe colado: na parede (lado, u ao longo dela, v de altura a partir de y0) ou no chão. */
export interface Decalque {
  nome: NomeDoDecalque;
  /** O tamanho no mundo (em quadradinhos). */
  w: number;
  h: number;
  /** Na parede: */
  parede?: Parede;
  u?: number;
  v?: number;
  /** Quanto sai da parede (a floreira sai mais). */
  fora?: number;
  /** No chão: o meio. */
  chao?: { x: number; z: number };
  /** A floreira: uma caixinha de barro embaixo das flores. */
  floreira?: boolean;
}

/** Os pixels por quadradinho de cada desenho (a parede tem 16; os papéis, um tiquinho mais finos). */
const DENSIDADE = (nome: NomeDoDecalque) => (nome.startsWith('luta-') || nome.startsWith('lei-') ? 22 : 16);
const tamanho = (nome: NomeDoDecalque) => ({ w: DESENHOS[nome]!.w / DENSIDADE(nome), h: DESENHOS[nome]!.h / DENSIDADE(nome) });

/** As paredes do prédio, do mesmo jeito que predios3d.ts monta (só as formas que têm parede reta de fora). */
export function paredesDoPredio(p: Predio): { lista: Parede[]; estilo: EstiloParede } | null {
  const forma = formaDe(p);
  if (!['casa', 'insula', 'curia', 'basilica', 'termas'].includes(forma)) return null;
  const x0 = p.x;
  const x1 = p.x + p.w;
  const z0 = p.y;
  const z1 = baseDe(p);
  const frenteChao = Math.max(alturaDoChao(x0, z1), alturaDoChao(x1, z1));
  const chao = Math.min(alturaDoChao(x0, z1), alturaDoChao(x1, z1), alturaDoChao(x0, z0), alturaDoChao(x1, z0)) - 0.6;
  const alto = Math.max(FACHADA, p.alto) + (forma === 'insula' ? 1.2 : 0);
  const topo = frenteChao + alto;
  if (forma === 'curia') return { lista: paredesDaCaixa(x0, x1, z0, z1, chao, topo + 0.6, alturaDoChao), estilo: 'tijolo' };
  if (forma === 'basilica') return { lista: paredesDaCaixa(x0, x1, z0 + 0.4, z1 - 1, chao, topo, alturaDoChao), estilo: 'arcos' };
  const estilo: EstiloParede = forma === 'insula' ? 'insula' : forma === 'termas' ? 'termas' : 'casa';
  return { lista: paredesDaCaixa(x0, x1, z0, z1, chao, topo, alturaDoChao), estilo };
}

interface Caixa {
  u0: number;
  u1: number;
  v0: number;
  v1: number;
}
const bate = (a: Caixa, b: Caixa) => a.u0 < b.u1 && a.u1 > b.u0 && a.v0 < b.v1 && a.v1 > b.v0;

/** O que já ocupa cada parede (janelas, porta e os detalhes já colados). */
class Ocupado {
  private mapa = new Map<Parede, Caixa[]>();
  /** Quantas caixas do começo de cada lista são janelas e portas. */
  private nVaos = new Map<Parede, number>();
  /** Os pedaços de cada parede (de 0,25 em 0,25) que ficam colados num vizinho (ninguém vê). */
  private tapado = new Map<Parede, boolean[]>();
  constructor(
    readonly p: Predio,
    readonly estilo: EstiloParede,
    readonly vizinhos: readonly Predio[] = [],
  ) {}
  private tapadoDe(pa: Parede): boolean[] {
    let t = this.tapado.get(pa);
    if (t) return t;
    const { larg } = medidas(pa);
    t = [];
    for (let k = 0; k * 0.25 <= larg; k++) {
      const [x, , z] = pontoDaParede(pa, k * 0.25, 0, 0.45);
      t.push(this.vizinhos.some((q) => q !== this.p && q.id !== this.p.id && x > q.x && x < q.x + q.w && z > q.y && z < baseDe(q)));
    }
    this.tapado.set(pa, t);
    return t;
  }
  /** Ninguém vê esse pedaço da parede (um vizinho encostado)? */
  escondido(pa: Parede, u0: number, u1: number) {
    const t = this.tapadoDe(pa);
    for (let k = Math.max(0, Math.floor(u0 / 0.25)); k <= Math.min(t.length - 1, Math.ceil(u1 / 0.25)); k++) if (t[k]) return true;
    return false;
  }
  vaos(pa: Parede): { janelas: Vao[]; caixas: Caixa[] } {
    const { janelas, porta } = vaosDaParede(this.p, pa, this.estilo);
    if (!this.mapa.has(pa)) {
      const lista: Caixa[] = [...janelas, ...(porta ? [porta] : [])].map((j) => ({ u0: j.u - 0.12, u1: j.u + j.w + 0.12, v0: j.v - 0.2, v1: j.v + j.h + 0.15 }));
      this.mapa.set(pa, lista);
      this.nVaos.set(pa, lista.length);
    }
    return { janelas, caixas: this.mapa.get(pa)! };
  }
  /** Procura um lugar livre de w x h entre as alturas vmin e vmax (sorteado, sempre o mesmo para o prédio). */
  lugar(pa: Parede, w: number, h: number, vmin: number, vmax: number, s: () => number, passaNaFrente = false): { u: number; v: number } | null {
    const { larg } = medidas(pa);
    const ocup = this.vaos(pa).caixas;
    const pula = passaNaFrente ? this.nVaos.get(pa)! : 0;
    const alt = pa.y1 - pa.y0;
    const chao = pa.chao - pa.y0;
    const baixo = Math.max(chao + vmin, chao + 0.32);
    const cima = Math.min(chao + vmax, alt - 0.3) - h;
    if (cima < baixo || larg < w + 0.7) return null;
    const passosU = Math.max(1, Math.floor((larg - 0.7 - w) / 0.2));
    const passosV = Math.max(1, Math.floor((cima - baixo) / 0.2));
    const iu = Math.floor(s() * (passosU + 1));
    const iv = Math.floor(s() * (passosV + 1));
    for (let a = 0; a <= passosU; a++)
      for (let b = 0; b <= passosV; b++) {
        const u = 0.35 + (((iu + a) % (passosU + 1)) * (larg - 0.7 - w)) / passosU;
        const v = baixo + (((iv + b) % (passosV + 1)) * (cima - baixo)) / passosV;
        const cx: Caixa = { u0: u - 0.06, u1: u + w + 0.06, v0: v - 0.06, v1: v + h + 0.06 };
        if (ocup.some((o, i) => i >= pula && bate(o, cx))) continue;
        if (this.escondido(pa, u, u + w)) continue;
        ocup.push(cx);
        return { u, v };
      }
    return null;
  }
}

/** Os detalhes de um prédio (sem desenhar nada: só onde vai cada um). Sempre o mesmo para o mesmo prédio. */
export function decalquesDoPredio(p: Predio, segredo?: NomeDoDecalque | null, vizinhos: readonly Predio[] = []): Decalque[] {
  const pr = paredesDoPredio(p);
  if (!pr) return [];
  const { lista, estilo } = pr;
  const s = sorteio(sementeDe(p) * 3 + 101);
  const ocupado = new Ocupado(p, estilo, vizinhos);
  const fora: Decalque[] = [];
  const carater = caraterDe(p);
  const bairro = bairroDoPredio(p);
  const insula = estilo === 'insula';
  // a frente: só acima da fachada da loja; os lados e os fundos: do rodapé para cima (a ínsula: só os lados,
  // porque a frente e os fundos têm varandas)
  const faixa = (pa: Parede): [number, number] | null => {
    if (pa.lado === 'frente') return insula ? null : [FACHADA + 0.12, 9];
    if (insula && pa.lado === 'fundo') return [0, 1.3];
    return [0, 9];
  };
  const lados = lista.filter((pa) => pa.lado !== 'frente');
  if (estilo === 'arcos') {
    const so = lista.filter((pa) => pa.lado === 'leste' || pa.lado === 'oeste');
    lista.length = 0;
    lista.push(...so);
    lados.length = 0;
    lados.push(...so);
  }
  const embaralhado = <T,>(l: T[]) => l.map((x) => [s(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  // o varal passa na frente das janelas (é assim mesmo: a roupa seca na frente da janela de cima)
  const colar = (nome: NomeDoDecalque, paredes: Parede[], vmin = 0, vmax = 9, foraDaParede = 0.035, passaNaFrente = false): boolean => {
    const { w, h } = tamanho(nome);
    for (const pa of embaralhado(paredes)) {
      const f = faixa(pa);
      if (!f) continue;
      const l = ocupado.lugar(pa, w, h, Math.max(vmin, f[0]), Math.min(vmax, f[1]), s, passaNaFrente);
      if (!l) continue;
      fora.push({ nome, w, h, parede: pa, u: l.u, v: l.v, fora: foraDaParede });
      return true;
    }
    return false;
  };
  const um = <T,>(l: readonly T[]) => l[Math.floor(s() * l.length)]!;

  // o segredo do bairro vem primeiro (baixinho, num canto dos lados ou dos fundos)
  if (segredo) colar(segredo, lados, 0.05, 1.1);

  // as marcas de batalha: na parede e, às vezes, no chão do lado
  const batalha = batalhaDe(p);
  if (batalha) {
    colar(batalha, lista, 0.3, 9);
    if (s() < 0.6) colar(batalha, lista, 0.3, 9);
    const pa = lados.find((x) => x.lado === 'leste' || x.lado === 'oeste');
    if (pa && !ocupado.escondido(pa, 0, medidas(pa).larg) && (batalha === 'queimado' || batalha === 'queimado-estrela' || batalha === 'buraco')) {
      const { larg } = medidas(pa);
      const [x, , z] = pontoDaParede(pa, larg * (0.3 + s() * 0.4), 0, 0.75);
      const t = batalha === 'buraco' ? 'queimado' : batalha;
      fora.push({ nome: t, w: tamanho(t).w * 1.3, h: tamanho(t).h * 1.3, chao: { x, z } });
    }
  }

  if (carater === 'governo') {
    colar(um(['lei-resposta', 'lei-uma'] as const), lista, 0.5, 3.4);
    colar(um(['lei-aplaudir', 'lei-resposta', 'lei-uma'] as const), lista, 0.5, 3.4);
  }
  if (carater === 'arena') {
    colar(um(['luta-leao', 'luta-sucata', 'luta-leviata', 'luta-caes'] as const), lista, 0.4, 2.6);
    if (s() < 0.8) colar(um(['luta-leao', 'luta-sucata', 'luta-leviata', 'luta-caes'] as const), lados, 0.4, 2.6);
    if (s() < 0.45) colar(um(['lei-aplaudir', 'lei-resposta'] as const), lista, 0.5, 3.2);
  }
  if (carater === 'pobre') {
    const baixada = bairro === 'BAIXADA' || bairro === 'AQUEDUTO';
    // os grafites (muito na Baixada, pouco no resto)
    if (s() < (baixada ? 0.8 : 0.3)) colar(um(['grafite-perguntar', 'grafite-dono', 'grafite-eco', 'grafite-ese', 'tres-estrelas', 'tres-estrelas'] as const), lados, 0.3, 2.2);
    if (baixada && s() < 0.35) colar(um(['grafite-perguntar', 'grafite-dono', 'tres-estrelas'] as const), lados, 0.3, 2.2);
    // a Lei colada na parede do pobre; na Baixada, quase sempre rasgada
    if (s() < 0.55) colar(baixada && s() < 0.6 ? 'lei-rasgado' : um(['lei-resposta', 'lei-aplaudir'] as const), lista, 0.4, 2.4);
    // a roupa no varal (as ínsulas sempre; as casas, às vezes)
    if (insula || s() < 0.5) colar('varal', insula ? lados.filter((x) => x.lado !== 'fundo') : lados, 1.25, 2.6, 0.17, true);
    if (insula && s() < 0.6) colar('varal', lados.filter((x) => x.lado !== 'fundo'), 2.7, 4.2, 0.17, true);
    // o tempo e a pobreza: rachaduras, reboco caído, tábuas, mofo (um a três por parede)
    for (const pa of lista) {
      const n = 1 + Math.floor(s() * (p.jeito === 'insula-rachada' || p.jeito === 'insula-remendada' ? 3.5 : 2.2));
      const tijolo = estiloDe(p).parede === 'tijolo';
      for (let k = 0; k < n; k++) colar(um(tijolo ? (['rachadura', 'rachadura-galho', 'tabuas', 'mofo'] as const) : (['rachadura', 'rachadura-galho', 'remendo-tijolo', 'remendo-tijolo', 'tabuas', 'mofo'] as const)), [pa], 0.2, 9);
    }
  }
  if (carater === 'rico') {
    // as floreiras debaixo de cada janela (de todo lado)
    for (const pa of lista) {
      const { janelas } = ocupado.vaos(pa);
      for (const j of janelas) if (!ocupado.escondido(pa, j.u, j.u + j.w)) fora.push({ nome: 'flores', w: 0.66, h: 0.36, parede: pa, u: j.u + j.w / 2 - 0.33, v: j.v - 0.3, fora: 0.16, floreira: true });
    }
    if (s() < 0.15) colar('lei-uma', lados, 0.5, 2.4);
  }
  if (carater === 'comum') {
    if (s() < 0.55) colar(um(['lei-resposta', 'lei-aplaudir', 'lei-uma'] as const), lista, 0.4, 3.2);
    if (['RUA DOS LIVROS', 'TEATRO', 'PANTEÃO'].includes(bairro) && s() < 0.25) colar(um(['luta-leao', 'luta-sucata'] as const), lados, 0.4, 2.4);
    if (s() < 0.12) colar(um(['grafite-ese', 'tres-estrelas'] as const), lados, 0.3, 2);
    if (s() < 0.35) colar(um(['rachadura', 'mofo'] as const), lista, 0.2, 9);
  }
  return fora;
}

/** O prédio que guarda o segredo de cada bairro (o primeiro do bairro, pela ordem do nome, que tiver lugar). */
let SEGREDOS_DOS_PREDIOS: Map<string, NomeDoDecalque> | null = null;
export function segredosDosPredios(predios: readonly Predio[]): Map<string, NomeDoDecalque> {
  if (SEGREDOS_DOS_PREDIOS) return SEGREDOS_DOS_PREDIOS;
  const m = new Map<string, NomeDoDecalque>();
  const ordem = [...predios].sort((a, b) => (sementeDe(a) % 97) - (sementeDe(b) % 97) || a.id.localeCompare(b.id));
  const feito = new Set<string>();
  for (const p of ordem) {
    const b = bairroDoPredio(p);
    const seg = SEGREDO_DO_BAIRRO[b];
    if (!seg || feito.has(b) || caraterDe(p) === 'governo') continue;
    if (!decalquesDoPredio(p, seg, predios).some((d) => d.nome === seg)) continue;
    m.set(p.id, seg);
    feito.add(b);
  }
  return (SEGREDOS_DOS_PREDIOS = m);
}

/** A malha dos detalhes de um prédio (uma só, com o atlas da cidade); null se não tiver nada (ou sem tela). */
export function montarDecalques(p: Predio, segredo?: NomeDoDecalque | null, vizinhos: readonly Predio[] = []): THREE.Mesh | null {
  const lista = decalquesDoPredio(p, segredo, vizinhos);
  if (!lista.length) return null;
  const a = atlas();
  if (!a) return null;
  const m = new Malha(LARGURA_DO_ATLAS, alturaDoAtlas);
  const cor = new THREE.Color();
  for (const d of lista) {
    const q = RECORTES[d.nome]!;
    if (d.chao) {
      const y = alturaDoChao(d.chao.x, d.chao.z) + 0.025;
      const { x, z } = d.chao;
      cor.setScalar(SOMBRA.cima * 0.95);
      m.quadRecorte([x - d.w / 2, y, z + d.h / 2], [x + d.w / 2, y, z + d.h / 2], [x + d.w / 2, y, z - d.h / 2], [x - d.w / 2, y, z - d.h / 2], q, cor);
      continue;
    }
    const pa = d.parede!;
    const md = medidas(pa);
    const k = pa.lado === 'frente' ? SOMBRA.frente : pa.lado === 'fundo' ? SOMBRA.fundo : pa.lado === 'leste' ? SOMBRA.leste : SOMBRA.oeste;
    const y0 = pa.y0 + d.v!;
    const meio = d.u! + d.w / 2;
    if (d.floreira) {
      // a caixinha de barro (de verdade, em volta) e as flores em cima, na frente dela
      const [ax, , az] = pontoDaParede(pa, d.u!, 0, 0.02);
      const [bx, , bz] = pontoDaParede(pa, d.u! + d.w, 0, 0.26);
      cor.setScalar(k);
      m.caixa(Math.min(ax, bx), y0, Math.min(az, bz), Math.max(ax, bx), y0 + 0.16, Math.max(az, bz), RECORTES.vaso!, cor);
      const [fx, , fz] = pontoDaParede(pa, meio, 0, 0.2);
      m.placa(fx, y0 + 0.16 + d.h / 2 - 0.06, fz, md.nx, md.nz, d.w, d.h, q, cor);
      continue;
    }
    const [cx, , cz] = pontoDaParede(pa, meio, 0, d.fora ?? 0.035);
    cor.setScalar(k);
    m.placa(cx, y0 + d.h / 2, cz, md.nx, md.nz, d.w, d.h, q, cor);
  }
  if (m.vazia) return null;
  const malha = new THREE.Mesh(m.geometria(), a.material);
  malha.name = 'decalques';
  malha.renderOrder = 1;
  return malha;
}
