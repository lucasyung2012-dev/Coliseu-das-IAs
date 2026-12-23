import type { MovelEsgoto } from '@/game/roma/esgoto';
import { BAIXO } from '@/game/roma/romaNova';

/**
 * OS DETALHES DO ESGOTO (05/12/2026, o Lucas: "detalhar mais os esgotos"):
 * - as coisas grandes de cada sala (mesas, estantes, caixotes, colunas);
 * - o que fica pendurado nas paredes das galerias (lamparinas, canos pingando, correntes, nichos, raízes),
 *   cada galeria com o seu jeito;
 * - o que fica jogado no chão (ratos, cacos, ossinhos, folhas).
 * Tudo desenhado em pixel, quadradinho de 16.
 */

type Ctx = CanvasRenderingContext2D;
const PX = 16;
function r(c: Ctx, x: number, y: number, w: number, h: number, cor: string) {
  c.fillStyle = cor;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function sorte(x: number, y: number, k = 0): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

// ------------------------------------------------------------------ as coisas grandes das salas
export const MOVEL_DO_ESGOTO: Record<MovelEsgoto, (c: Ctx, X: number, Y: number, x: number, y: number) => void> = {
  'estante-salvos': (c, X, Y, x) => {
    r(c, X, Y - 10, PX, 26, '#5a3e26');
    r(c, X, Y - 10, PX, 2, '#7a5a3a');
    for (let f = 0; f < 4; f++) {
      r(c, X + 1, Y - 3 + f * 6, 14, 1, '#3a2614');
      for (let k = 0; k < 4; k++) {
        const cor = ['#8a2a2a', '#2a5a8a', '#c8a040', '#3a6a3a', '#e8dcc0'][(k + f + x) % 5]!;
        r(c, X + 1 + k * 4 - (f % 2), Y - 8 + f * 6, 3, 5, cor);
        r(c, X + 1 + k * 4 - (f % 2), Y - 7 + f * 6, 3, 1, '#e8dcb8'); // o pano em volta
      }
    }
    r(c, X + 6, Y - 6, 3, 1, '#f0c850'); // três estrelas bordadas
  },
  'mesa-copista-esgoto': (c, X, Y) => {
    r(c, X, Y + 4, PX, 7, '#6a4a2e');
    r(c, X + 1, Y + 11, 2, 5, '#4a3020');
    r(c, X + 13, Y + 11, 2, 5, '#4a3020');
    r(c, X + 2, Y + 2, 7, 5, '#e8dcb8');
    r(c, X + 3, Y + 3, 5, 1, '#5a4a3a');
    r(c, X + 3, Y + 5, 4, 1, '#5a4a3a');
    r(c, X + 11, Y + 2, 3, 3, '#1a1a2a'); // o tinteiro
    r(c, X + 12, Y - 3, 1, 5, '#f0f0f0'); // a pena
    r(c, X + 10, Y - 2, 4, 3, 'rgba(248,208,96,0.25)');
  },
  'prensa-livros': (c, X, Y) => {
    r(c, X + 2, Y + 10, 12, 6, '#5a3e26');
    r(c, X + 2, Y - 4, 2, 14, '#5a3e26');
    r(c, X + 12, Y - 4, 2, 14, '#5a3e26');
    r(c, X + 2, Y - 5, 12, 3, '#6a4a2e');
    r(c, X + 7, Y - 2, 2, 6, '#8a8a90'); // o parafuso
    r(c, X + 4, Y + 4, 8, 3, '#7a5a3a');
    r(c, X + 4, Y + 7, 8, 3, '#e8dcc0'); // os papéis apertados
  },
  'braseiro-esgoto': (c, X, Y) => {
    r(c, X + 3, Y + 12, 2, 4, '#3a3a3a');
    r(c, X + 11, Y + 12, 2, 4, '#3a3a3a');
    r(c, X + 2, Y + 8, 12, 4, '#4a4a50');
    r(c, X + 3, Y + 6, 10, 3, '#e86a2a');
    r(c, X + 5, Y + 3, 3, 4, '#f8a040');
    r(c, X + 9, Y + 4, 2, 3, '#f8c050');
    r(c, X - 4, Y - 4, 24, 20, 'rgba(248,160,64,0.10)');
  },
  'banco-esgoto': (c, X, Y) => {
    r(c, X, Y + 7, PX, 3, '#7a5a3a');
    r(c, X, Y + 7, PX, 1, '#9a7a52');
    r(c, X + 2, Y + 10, 2, 6, '#4a3020');
    r(c, X + 12, Y + 10, 2, 6, '#4a3020');
  },
  'caixotes-estrela': (c, X, Y, x) => {
    r(c, X + 1, Y + 4, 14, 12, '#8a6a3a');
    r(c, X + 1, Y + 4, 14, 1, '#a8885a');
    r(c, X + 1, Y + 9, 14, 1, '#6a4a2a');
    for (const [dx, dy] of [[4, 6], [7, 5], [10, 6]] as const) r(c, X + dx, Y + dy, 2, 2, '#f0c850');
    if (x % 2) {
      r(c, X + 3, Y - 6, 10, 10, '#7a5a30');
      r(c, X + 3, Y - 6, 10, 1, '#9a7a4a');
      r(c, X + 6, Y - 2, 4, 1, '#f0c850');
    }
  },
  'barril-agua-esgoto': (c, X, Y) => {
    r(c, X + 2, Y + 2, 12, 14, '#7a5030');
    r(c, X + 2, Y + 5, 12, 1, '#4a4a50');
    r(c, X + 2, Y + 12, 12, 1, '#4a4a50');
    r(c, X + 3, Y + 1, 10, 3, '#3a7aa8');
    r(c, X + 5, Y - 1, 6, 2, '#b8683a'); // a caneca em cima
  },
  'remos-esgoto': (c, X, Y) => {
    r(c, X + 3, Y - 10, 2, 26, '#8a6a3a');
    r(c, X + 10, Y - 8, 2, 24, '#7a5a30');
    r(c, X + 2, Y + 10, 4, 6, '#9a7a4a');
    r(c, X + 9, Y + 11, 4, 5, '#8a6a3a');
    r(c, X + 6, Y - 2, 4, 4, '#c8a860'); // a corda enrolada
  },
  'estante-caida': (c, X, Y, x) => {
    r(c, X - 1, Y + 6, PX + 2, 7, '#5a4a32');
    r(c, X, Y + 5, PX, 2, '#6a5a3e');
    for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 8, 3, 4, (k + x) % 2 ? '#a88a5a' : '#8a7048');
    r(c, X + 4, Y + 13, 6, 3, 'rgba(60,110,120,0.55)'); // a água em volta
  },
  'tabuas-cera': (c, X, Y, x) => {
    for (let k = 0; k < 5; k++) {
      r(c, X + 2 + ((k + x) % 2), Y + 12 - k * 3, 12, 3, k % 2 ? '#a88a5a' : '#8a7048');
      r(c, X + 3 + ((k + x) % 2), Y + 13 - k * 3, 10, 1, '#c8b070');
    }
    r(c, X + 5, Y + 1, 6, 1, '#3a2a1a'); // NÃO, riscado
  },
  'urna-votos': (c, X, Y) => {
    r(c, X + 3, Y + 4, 10, 12, '#6a6a5a');
    r(c, X + 2, Y + 3, 12, 2, '#8a8a7a');
    r(c, X + 6, Y + 3, 4, 1, '#1a1a1a'); // a fenda
    r(c, X + 5, Y + 8, 6, 3, '#c8a040'); // a placa de bronze
    r(c, X + 1, Y + 14, 3, 2, '#a88a5a'); // uma tábua que caiu
  },
  'cadeira-senado': (c, X, Y) => {
    r(c, X + 3, Y - 2, 10, 8, '#e0d8c4'); // o encosto, rachado
    r(c, X + 7, Y - 2, 1, 6, '#8a8274');
    r(c, X + 2, Y + 6, 12, 4, '#d0c8b4');
    r(c, X + 2, Y + 10, 3, 6, '#b8b0a0');
    r(c, X + 11, Y + 10, 3, 6, '#b8b0a0');
    r(c, X + 4, Y + 7, 8, 2, '#8a2a3a'); // a almofada roxa, manchada
  },
  'coluna-eco': (c, X, Y) => {
    r(c, X + 3, Y + 13, 10, 3, '#a89878');
    r(c, X + 4, Y - 12, 8, 25, '#c8b890');
    for (let k = 0; k < 3; k++) r(c, X + 5 + k * 2, Y - 11, 1, 23, '#a89878');
    r(c, X + 2, Y - 14, 12, 3, '#d8c8a0');
    r(c, X + 4, Y + 6, 3, 4, '#4a6a3a'); // musgo
  },
  'anfora-eco': (c, X, Y) => {
    r(c, X + 4, Y + 3, 8, 10, '#a85a30');
    r(c, X + 5, Y + 13, 6, 2, '#8a4a28');
    r(c, X + 6, Y, 4, 3, '#b8683a');
    r(c, X + 3, Y + 4, 2, 4, '#8a4a28');
    r(c, X + 11, Y + 4, 2, 4, '#8a4a28');
    r(c, X + 6, Y + 6, 4, 2, '#3a6a8a'); // a faixa azul, igual ao mosaico
  },
  'carrinho-carne': (c, X, Y) => {
    r(c, X + 1, Y + 3, 14, 8, '#6a4a2e');
    r(c, X + 1, Y + 3, 14, 1, '#8a6a4a');
    r(c, X + 3, Y + 1, 5, 3, '#a83a3a');
    r(c, X + 8, Y, 4, 4, '#c84a4a');
    r(c, X + 9, Y + 1, 2, 1, '#e8dcc0'); // o osso
    r(c, X + 2, Y + 11, 4, 4, '#3a2a1a');
    r(c, X + 10, Y + 11, 4, 4, '#3a2a1a');
  },
  'ossos-feras': (c, X, Y) => {
    r(c, X + 2, Y + 10, 9, 2, '#e8dcc0');
    r(c, X + 1, Y + 9, 2, 4, '#e8dcc0');
    r(c, X + 10, Y + 9, 2, 4, '#e8dcc0');
    r(c, X + 6, Y + 4, 6, 5, '#d8ccb0'); // o crânio de um leão
    r(c, X + 7, Y + 6, 1, 1, '#2a2420');
    r(c, X + 10, Y + 6, 1, 1, '#2a2420');
    r(c, X + 8, Y + 9, 3, 1, '#e8e0d0');
  },
  'balde-feras': (c, X, Y) => {
    r(c, X + 4, Y + 6, 8, 9, '#6a5a4a');
    r(c, X + 4, Y + 8, 8, 1, '#3a3a40');
    r(c, X + 4, Y + 6, 8, 2, '#4a8ac8');
    r(c, X + 4, Y + 2, 8, 1, '#5a5a60');
  },
  'pilha-cranios': (c, X, Y, x) => {
    for (let f = 0; f < 3; f++)
      for (let k = 0; k < 3 - f; k++) {
        const cx = X + 2 + k * 4 + f * 2;
        const cy = Y + 11 - f * 4 - (x % 2);
        r(c, cx, cy, 4, 4, '#e8dcc0');
        r(c, cx + 1, cy + 1, 1, 1, '#2a2420');
        r(c, cx + 2, cy + 1, 1, 1, '#2a2420');
      }
  },
  'altar-ossos': (c, X, Y) => {
    r(c, X, Y + 6, PX, 10, '#8a7e66');
    r(c, X, Y + 6, PX, 2, '#a89a80');
    for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 10, 3, 2, '#e8dcc0');
    r(c, X + 5, Y + 1, 6, 5, '#e8dcc0');
    r(c, X + 6, Y + 2, 1, 1, '#2a2420');
    r(c, X + 9, Y + 2, 1, 1, '#2a2420');
    r(c, X + 2, Y + 3, 2, 3, '#f0e4c0'); // as velas
    r(c, X + 12, Y + 3, 2, 3, '#f0e4c0');
    r(c, X + 2, Y + 1, 2, 2, '#f8c050');
    r(c, X + 12, Y + 1, 2, 2, '#f8c050');
  },
  'saco-raiz': (c, X, Y) => {
    r(c, X + 7, Y - 12, 2, 12, '#7a5a34'); // a raiz que desce do teto
    r(c, X + 4, Y - 1, 8, 1, '#c8b070');
    r(c, X + 3, Y, 10, 11, '#c8b890');
    r(c, X + 4, Y + 1, 2, 9, '#a89870');
    r(c, X + 6, Y + 13, 4, 2, 'rgba(0,0,0,0.25)');
  },
  'cogumelos-raiz': (c, X, Y) => {
    for (const [dx, dy, t] of [[2, 8, 4], [7, 5, 5], [11, 9, 3]] as const) {
      r(c, X + dx + 1, Y + dy + 3, 2, 5, '#e8e0c8');
      r(c, X + dx, Y + dy, t, 3, '#c86a3a');
      r(c, X + dx + 1, Y + dy, 1, 1, '#f0e0c0');
    }
  },
  'caixote-raiz': (c, X, Y) => {
    r(c, X + 1, Y + 4, 14, 12, '#6a5030');
    r(c, X + 1, Y + 4, 14, 1, '#8a7050');
    r(c, X + 1, Y + 10, 14, 1, '#4a3020');
    r(c, X + 3, Y - 2, 1, 7, '#7a5a34'); // a raiz por cima
    r(c, X + 3, Y + 4, 10, 1, '#7a5a34');
  },
  'coluna-cisterna': (c, X, Y) => {
    r(c, X + 2, Y + 12, 12, 4, '#7a7a74');
    r(c, X + 4, Y - 12, 8, 24, '#9a9a90');
    r(c, X + 5, Y - 12, 2, 24, '#b0b0a8');
    r(c, X + 2, Y - 14, 12, 3, '#a8a8a0');
    r(c, X + 4, Y + 4, 8, 2, 'rgba(60,110,150,0.5)'); // a marca de onde a água já chegou
  },
  'anfora-cisterna': (c, X, Y) => {
    r(c, X + 4, Y + 2, 8, 11, '#9a6a4a');
    r(c, X + 6, Y - 1, 4, 3, '#aa7a5a');
    r(c, X + 5, Y + 13, 6, 2, '#7a4a30');
    r(c, X + 5, Y + 6, 6, 1, '#4a8ac8');
  },
  'ossada-jacare': (c, X, Y) => {
    for (let k = 0; k < 6; k++) r(c, X + 1 + k * 2, Y + 8, 1, 5, '#e8dcc0'); // as costelas
    r(c, X + 1, Y + 10, 13, 1, '#d8ccb0');
    r(c, X + 11, Y + 5, 5, 4, '#d8ccb0'); // a cabeça comprida
    r(c, X + 12, Y + 6, 1, 1, '#2a2420');
    for (let k = 0; k < 3; k++) r(c, X + 12 + k, Y + 9, 1, 1, '#f0f0f0');
  },
  'cascas-ovo': (c, X, Y) => {
    r(c, X + 2, Y + 10, 12, 5, '#5a4a2a'); // o ninho
    for (const [dx, dy] of [[3, 7], [8, 8], [11, 6]] as const) {
      r(c, X + dx, Y + dy, 3, 4, '#e8e4d0');
      r(c, X + dx, Y + dy, 3, 1, '#a8a490');
    }
  },
};

// ------------------------------------------------------------------ as paredes das galerias
/**
 * O que fica preso na parede (o quadradinho de rocha logo acima de um chão), escolhido pelo chão que está
 * embaixo: cada galeria tem o seu jeito.
 */
/**
 * (20/12/2026) Tem lamparina pendurada nesta parede (o mesmo sorteio do desenho de baixo)? A luz do esgoto
 * (luz3d.ts) acende um halo em cada uma.
 */
export function temLamparinaNaParede(x: number, y: number, chao: number) {
  const s = sorte(x, y, 31);
  if (chao === BAIXO.CALCADA || chao === BAIXO.PASSARELA) return s < 0.08;
  if (chao === BAIXO.TIJOLO || chao === BAIXO.POCA) return s < 0.07;
  return false;
}

export function enfeiteDeParede(c: Ctx, X: number, Y: number, x: number, y: number, chao: number) {
  const s = sorte(x, y, 31);
  if (chao === BAIXO.CALCADA || chao === BAIXO.PASSARELA) {
    // a Cloaca: lamparinas de bronze, canos de chumbo pingando, argolas de amarrar barco, marcas de giz
    if (s < 0.08) {
      r(c, X + 6, Y + 6, 4, 2, '#8a6a3a');
      r(c, X + 5, Y + 8, 6, 3, '#a8803a');
      r(c, X + 10, Y + 7, 2, 2, '#f8c050');
      r(c, X + 7, Y + 2, 6, 6, 'rgba(248,192,80,0.18)');
    } else if (s < 0.16) {
      r(c, X + 4, Y + 6, 5, 4, '#6a6a74');
      r(c, X + 5, Y + 7, 3, 2, '#2a2a30');
      r(c, X + 6, Y + 10, 1, 3, '#6aaad8');
      r(c, X + 6, Y + 14, 1, 1, '#6aaad8');
    } else if (s < 0.21) {
      r(c, X + 6, Y + 8, 4, 1, '#5a5a60');
      r(c, X + 5, Y + 9, 1, 3, '#5a5a60');
      r(c, X + 10, Y + 9, 1, 3, '#5a5a60');
      r(c, X + 6, Y + 12, 4, 1, '#5a5a60');
    } else if (s < 0.27) {
      r(c, X + 3, Y + 5, 6, 1, '#d8d8d0');
      r(c, X + 8, Y + 4, 1, 3, '#d8d8d0');
      r(c, X + 3, Y + 9, 1, 3, '#d8d8d0');
      r(c, X + 5, Y + 9, 1, 3, '#d8d8d0');
      r(c, X + 7, Y + 9, 1, 3, '#d8d8d0'); // risquinhos contando os dias
      r(c, X + 2, Y + 10, 7, 1, '#d8d8d0');
    } else if (s < 0.36) {
      r(c, X + 1, Y + 10, 6, 3, '#3a5a3a');
      r(c, X + 9, Y + 11, 5, 2, '#2e4a30'); // musgo
    }
    return;
  }
  if (chao === BAIXO.TIJOLO || chao === BAIXO.POCA) {
    // as galerias de tijolo dos bairros: teias, nichos com lamparina, rachaduras com raiz, ânforas velhas
    if (s < 0.07) {
      r(c, X + 4, Y + 4, 8, 9, '#2a1e18');
      r(c, X + 5, Y + 9, 6, 2, '#b8683a');
      r(c, X + 10, Y + 8, 2, 2, '#f8c050');
    } else if (s < 0.15) {
      for (let k = 0; k < 6; k++) r(c, X + k * 2, Y + k, 1, 1, 'rgba(230,230,230,0.6)');
      for (let k = 0; k < 6; k++) r(c, X + 2 + k * 2, Y, 1, 1 + k, 'rgba(230,230,230,0.35)');
    } else if (s < 0.21) {
      r(c, X + 7, Y, 1, 5, '#1a1410');
      r(c, X + 8, Y + 5, 1, 4, '#1a1410');
      r(c, X + 6, Y + 9, 1, 4, '#1a1410');
      r(c, X + 9, Y + 7, 3, 1, '#6a5030');
    } else if (s < 0.25) {
      r(c, X + 5, Y + 3, 6, 4, '#c8b890'); // uma placa com o nome do bairro, apagada
      r(c, X + 6, Y + 4, 4, 1, '#5a4a3a');
    }
    return;
  }
  if (chao === BAIXO.TUNEL) {
    // os túneis de terra: escoras de madeira
    if (s < 0.22) {
      r(c, X + 2, Y, 3, PX, '#6a4a2a');
      r(c, X + 11, Y, 3, PX, '#6a4a2a');
      r(c, X, Y + 1, PX, 3, '#7a5a34');
      r(c, X + 3, Y + 4, 1, 1, '#2a1a0e');
    } else if (s < 0.27) {
      r(c, X + 7, Y + 2, 1, 8, '#4a4a40');
      r(c, X + 5, Y + 10, 5, 4, '#4a4a40');
      r(c, X + 6, Y + 11, 3, 2, '#f8a040');
    }
    return;
  }
  if (chao === BAIXO.OSSOS) {
    // a Cripta Velha: nichos com crânios em fila
    if (s < 0.6) {
      r(c, X + 2, Y + 3, 12, 9, '#2a2420');
      r(c, X + 4, Y + 6, 4, 4, '#e8dcc0');
      r(c, X + 9, Y + 6, 4, 4, '#d8ccb0');
      r(c, X + 5, Y + 7, 1, 1, '#2a2420');
      r(c, X + 10, Y + 7, 1, 1, '#2a2420');
      r(c, X + 2, Y + 12, 12, 1, '#e8dcc0');
    }
    return;
  }
  if (chao === BAIXO.RAIZ) {
    if (s < 0.5) for (let k = 0; k < 3; k++) r(c, X + 2 + k * 5 + Math.floor(sorte(x, y, k) * 2), Y + Math.floor(sorte(x, y, k + 3) * 4), 2, 12, '#7a5a34');
    return;
  }
  if (chao === BAIXO.LAJE) {
    // as salas de laje: tochas e panos com três estrelas
    if (s < 0.14) {
      r(c, X + 7, Y + 7, 2, 6, '#4a3020');
      r(c, X + 6, Y + 3, 4, 4, '#e8702a');
      r(c, X + 7, Y + 2, 2, 2, '#f8c050');
    } else if (s < 0.24) {
      r(c, X + 3, Y + 1, 10, 12, '#5a2a5a');
      r(c, X + 3, Y + 12, 10, 1, '#3a1a3a');
      for (const dx of [4, 7, 10]) r(c, X + dx, Y + 5, 2, 2, '#f0c850');
    }
  }
}

// ------------------------------------------------------------------ o que fica jogado no chão
export function sujeiraDoChao(c: Ctx, X: number, Y: number, x: number, y: number, chao: number) {
  if (chao === BAIXO.LODO) {
    // o lodo do ninho: bolhas e ossos afundados
    const s = sorte(x, y, 91);
    if (s < 0.3) { r(c, X + 4 + Math.floor(sorte(x, y, 92) * 8), Y + 5, 3, 3, '#5a8a2e'); r(c, X + 5 + Math.floor(sorte(x, y, 92) * 8), Y + 5, 1, 1, '#9aca5e'); }
    else if (s < 0.4) { r(c, X + 3, Y + 8, 9, 2, '#c8bc98'); r(c, X + 2, Y + 7, 2, 4, '#c8bc98'); }
    else if (s < 0.45) { r(c, X + 6, Y + 6, 5, 4, '#b8ac88'); r(c, X + 7, Y + 7, 1, 1, '#2a2420'); }
    return;
  }
  if (chao === BAIXO.POCA) {
    // água rasa: tábuas de cera e papéis boiando
    const s = sorte(x, y, 93);
    if (s < 0.08) { r(c, X + 3, Y + 6, 8, 4, '#a88a5a'); r(c, X + 4, Y + 7, 6, 1, '#c8b070'); }
    else if (s < 0.12) { r(c, X + 7, Y + 4, 5, 6, '#e8dcc0'); r(c, X + 8, Y + 6, 3, 1, '#8a7a6a'); }
    else if (s < 0.2) r(c, X + 2, Y + 11, 10, 1, 'rgba(200,230,230,0.35)');
    return;
  }
  if (chao !== BAIXO.TIJOLO && chao !== BAIXO.TUNEL && chao !== BAIXO.CALCADA && chao !== BAIXO.OSSOS && chao !== BAIXO.RAIZ) return;
  const s = sorte(x, y, 57);
  if (s < 0.025) {
    // um rato
    r(c, X + 5, Y + 9, 6, 3, '#5a4e48');
    r(c, X + 10, Y + 8, 2, 2, '#5a4e48');
    r(c, X + 11, Y + 8, 1, 1, '#1a1a1a');
    r(c, X + 2, Y + 11, 3, 1, '#8a6a6a');
  } else if (s < 0.05) {
    // cacos de ânfora
    r(c, X + 3, Y + 9, 4, 3, '#a85a30');
    r(c, X + 9, Y + 11, 3, 2, '#b8683a');
  } else if (s < 0.07) {
    // ossinhos
    r(c, X + 4, Y + 10, 6, 1, '#d8ccb0');
    r(c, X + 3, Y + 9, 1, 3, '#d8ccb0');
    r(c, X + 10, Y + 9, 1, 3, '#d8ccb0');
  } else if (s < 0.085 && chao !== BAIXO.OSSOS) {
    // uma moeda esquecida
    r(c, X + 7, Y + 8, 2, 2, '#e8bc40');
  }
}
