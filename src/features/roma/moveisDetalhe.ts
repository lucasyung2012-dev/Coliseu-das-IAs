import { CHEFOES_LUDUS, type ChefeLudus, type TipoMovel } from '@/game/roma/romaNova';

/**
 * OS MÓVEIS PRÓPRIOS DE CADA CASA (05/12/2026, o Lucas: "todos os interiores tem que ser diferentes"):
 * as casas que usavam os mesmos barris, mesas e bancos ganharam coisas só delas. Cada desenho cabe
 * num quadradinho de 16 × 16 (as coisas altas sobem um pouco, como um armário encostado na parede).
 */
type Ctx = CanvasRenderingContext2D;
const PX = 16;
function r(c: Ctx, x: number, y: number, w: number, h: number, cor: string) {
  c.fillStyle = cor;
  c.fillRect(x, y, w, h);
}
export function sorteDetalhe(x: number, y: number, k = 0): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const pernas = (c: Ctx, X: number, Y: number, cor = '#2a1a0e') => { r(c, X + 1, Y + 12, 2, 4, cor); r(c, X + 13, Y + 12, 2, 4, cor); };

/** O pedestal de mármore com o troféu em cima (cada chefão deixou uma coisa). */
const base = (c: Ctx, X: number, Y: number) => { r(c, X + 3, Y + 9, 10, 6, '#d8ccb0'); r(c, X + 2, Y + 8, 12, 2, '#ece2c8'); r(c, X + 5, Y + 11, 6, 2, '#c8a040'); };
type Desenho = (c: Ctx, X: number, Y: number) => void;
const TROFEU: Record<ChefeLudus, Desenho> = {
  'almirante-ferrugem': (c, X, Y) => { r(c, X + 6, Y - 2, 4, 10, '#8a5a3a'); r(c, X + 4, Y - 3, 8, 3, '#a06a40'); for (let k = 0; k < 4; k++) r(c, X + 6, Y + k * 2, 4, 1, '#5a3a24'); r(c, X + 9, Y + 2, 1, 2, '#c87a3a'); },
  'cacador-sombras': (c, X, Y) => { r(c, X + 7, Y - 4, 2, 2, '#4a4440'); r(c, X + 5, Y - 2, 6, 2, '#3a3430'); r(c, X + 5, Y, 6, 7, '#2a2a30'); r(c, X + 6, Y + 1, 4, 5, '#4a4a58'); r(c, X + 5, Y + 7, 6, 1, '#3a3430'); },
  'feitor-tambor': (c, X, Y) => { r(c, X + 3, Y + 4, 6, 2, '#a07a4a'); r(c, X + 2, Y + 3, 2, 4, '#c8a060'); r(c, X + 9, Y + 5, 5, 2, '#a07a4a'); r(c, X + 12, Y + 4, 2, 4, '#c8a060'); r(c, X + 9, Y + 4, 1, 1, '#e8d8b0'); },
  'leao-mecanico': (c, X, Y) => { r(c, X + 6, Y - 3, 4, 3, '#c8902a'); r(c, X + 5, Y, 6, 4, '#b8862a'); r(c, X + 6, Y + 4, 4, 2, '#a8781e'); r(c, X + 7, Y + 6, 2, 2, '#e0b050'); r(c, X + 6, Y - 2, 1, 6, '#e0b050'); },
  'pretor-de-aco': (c, X, Y) => { r(c, X + 3, Y - 1, 10, 9, '#9a9aa8'); r(c, X + 4, Y, 8, 7, '#b8b8c4'); r(c, X + 6, Y + 2, 5, 4, '#7a7a88'); r(c, X + 7, Y + 3, 3, 2, '#5a5a68'); },
  'guardiao-aqueduto': (c, X, Y) => { r(c, X + 4, Y + 2, 8, 6, '#8a9aa0'); r(c, X + 5, Y + 1, 6, 2, '#a0b0b8'); r(c, X + 6, Y + 3, 2, 1, '#d0e8f0'); r(c, X + 9, Y + 7, 1, 2, '#6ab0e0'); r(c, X + 5, Y + 8, 1, 1, '#6ab0e0'); },
  'sibila-corrompida': (c, X, Y) => { r(c, X + 4, Y + 1, 8, 7, '#e8e0e8'); r(c, X + 6, Y + 2, 4, 5, '#6a1a1a'); r(c, X + 7, Y + 3, 2, 2, '#3a0a0a'); r(c, X + 5, Y + 2, 1, 1, '#ffffff'); },
  'almirante-aco': (c, X, Y) => { r(c, X + 2, Y + 3, 10, 4, '#5a5a62'); r(c, X + 11, Y + 2, 3, 6, '#7a7a82'); r(c, X + 3, Y + 7, 3, 2, '#4a3020'); r(c, X + 8, Y + 7, 3, 2, '#4a3020'); r(c, X + 4, Y + 1, 3, 2, '#8a6a3a'); r(c, X + 5, Y, 1, 1, '#c8b080'); },
  'gigante-sombras': (c, X, Y) => { r(c, X + 4, Y - 2, 8, 10, '#5a4a3a'); r(c, X + 5, Y - 1, 6, 8, '#a8c0d0'); for (let k = 0; k < 6; k++) r(c, X + 5 + k, Y + (k % 3) * 2 + k, 1, 1, '#2a2a30'); },
  'censor-tita': (c, X, Y) => { r(c, X + 3, Y, 10, 8, '#6a6a7a'); r(c, X + 4, Y + 1, 8, 6, '#8a8a9a'); r(c, X + 7, Y + 2, 3, 1, '#2a2a30'); r(c, X + 9, Y + 3, 1, 1, '#2a2a30'); r(c, X + 8, Y + 4, 1, 1, '#2a2a30'); r(c, X + 8, Y + 6, 1, 1, '#2a2a30'); },
  fornalha: (c, X, Y) => { r(c, X + 3, Y, 10, 8, '#4a3a34'); for (let k = 0; k < 4; k++) r(c, X + 4 + k * 2, Y + 1, 1, 6, '#2a2020'); r(c, X + 3, Y + 6, 10, 2, '#c85a2a'); r(c, X + 5, Y + 7, 2, 1, '#f0a040'); },
  eclipse: (c, X, Y) => { r(c, X + 3, Y - 1, 10, 10, '#f0c050'); r(c, X + 4, Y, 8, 8, '#2a2420'); r(c, X + 5, Y + 1, 2, 2, '#4a4038'); },
  arquivista: (c, X, Y) => { r(c, X + 2, Y + 2, 12, 5, '#e8dcc0'); r(c, X + 1, Y + 1, 2, 7, '#c8b890'); r(c, X + 13, Y + 1, 2, 7, '#c8b890'); r(c, X + 6, Y + 3, 4, 3, '#a42a2a'); r(c, X + 8, Y + 3, 1, 3, '#e8dcc0'); },
  cobrador: (c, X, Y) => { r(c, X + 7, Y - 2, 2, 10, '#8a6a3a'); r(c, X + 3, Y - 2, 10, 1, '#c8a040'); r(c, X + 2, Y + 2, 5, 2, '#c8a040'); r(c, X + 3, Y - 1, 1, 3, '#8a6a3a'); r(c, X + 6, Y - 1, 1, 3, '#8a6a3a'); },
  leviata: (c, X, Y) => { r(c, X + 3, Y, 10, 8, '#b8642a'); r(c, X + 4, Y + 1, 8, 6, '#d8843a'); for (let k = 0; k < 3; k++) r(c, X + 4 + k * 3, Y + 3 + (k % 2), 2, 1, '#8a4a1a'); r(c, X + 5, Y + 1, 2, 1, '#f0b060'); },
  nucleo: (c, X, Y) => { r(c, X + 4, Y, 8, 8, '#5a5a62'); r(c, X + 3, Y + 2, 10, 4, '#5a5a62'); r(c, X + 6, Y - 1, 4, 10, '#5a5a62'); r(c, X + 6, Y + 2, 4, 4, '#3a3a42'); r(c, X + 7, Y + 3, 2, 2, '#7ab8e0'); },
};
function trofeus(): Partial<Record<TipoMovel, Desenho>> {
  const o: Partial<Record<TipoMovel, Desenho>> = {};
  for (const id of CHEFOES_LUDUS) o[`trofeu-${id}`] = (c, X, Y) => { base(c, X, Y); TROFEU[id](c, X, Y); };
  return o;
}
/** O mosaico de cada luta: a moldura dourada e um desenho de pedrinhas nas cores do chefão. */
const CORES_DO_MOSAICO: Record<ChefeLudus, [string, string, string]> = {
  'almirante-ferrugem': ['#3a6a9a', '#a06a40', '#e8dcc0'],
  'cacador-sombras': ['#2a2a3a', '#f0d060', '#5a5a6a'],
  'feitor-tambor': ['#6a3a2a', '#c8a060', '#3a6a9a'],
  'leao-mecanico': ['#c8902a', '#e8c860', '#6a4a2a'],
  'pretor-de-aco': ['#9a9aa8', '#a43a2a', '#e8dcc0'],
  'guardiao-aqueduto': ['#6ab0e0', '#8a9aa0', '#e8f0f0'],
  'sibila-corrompida': ['#6a1a1a', '#e8e0e8', '#a43a5a'],
  'almirante-aco': ['#5a5a62', '#3a6a9a', '#e8dcc0'],
  'gigante-sombras': ['#1a1a2a', '#a8c0d0', '#4a3a5a'],
  'censor-tita': ['#6a6a7a', '#a43a2a', '#e8dcc0'],
  fornalha: ['#4a3a34', '#c85a2a', '#f0a040'],
  eclipse: ['#2a2420', '#f0c050', '#4a4038'],
  arquivista: ['#3a3040', '#e8dcc0', '#a42a2a'],
  cobrador: ['#3a4a3a', '#c8a040', '#e8dcc0'],
  leviata: ['#1a4a6a', '#d8843a', '#6ab0e0'],
  nucleo: ['#1a1a24', '#7ab8e0', '#5a5a62'],
};
function mosaicos(): Partial<Record<TipoMovel, Desenho>> {
  const o: Partial<Record<TipoMovel, Desenho>> = {};
  CHEFOES_LUDUS.forEach((id, k) => {
    const [fundo, figura, luz] = CORES_DO_MOSAICO[id];
    o[`mosaico-${id}`] = (c, X, Y) => {
      r(c, X, Y, PX, PX, '#c8a040');
      r(c, X + 1, Y + 1, 14, 14, '#e8dcc0');
      r(c, X + 2, Y + 2, 12, 12, fundo);
      // a figura do chefão (cada um com um desenho) e a figurinha do gladiador na frente
      for (let j = 0; j < 9; j++) if ((k * 7 + j * 5) % 3 !== 0) r(c, X + 4 + (j % 3) * 2, Y + 3 + Math.floor(j / 3) * 2, 2, 2, figura);
      r(c, X + 6, Y + 3, 2, 1, luz);
      r(c, X + 4, Y + 10, 2, 3, '#a43a2a');
      r(c, X + 10, Y + 10, 2, 3, '#f2c14e');
      for (let j = 0; j < 6; j++) r(c, X + 2 + j * 2, Y + 13, 1, 1, '#4a3a2a'); // as pedrinhas da borda
    };
  });
  return o;
}

export const MOVEIS_DETALHE: Partial<Record<TipoMovel, (c: Ctx, X: number, Y: number) => void>> = {
  // ---- a loja de vinhos da Fúlvia
  'barris-vinho': (c, X, Y) => {
    // dois barris deitados num cavalete, um em cima do outro, com a torneirinha
    r(c, X + 1, Y + 13, 14, 3, '#4a2a14');
    for (const [dy, cor] of [[6, '#7a3a2a'], [-3, '#8a4430']] as [number, string][]) {
      r(c, X + 1, Y + dy, 14, 8, cor); r(c, X + 4, Y + dy, 1, 8, '#3a3a3a'); r(c, X + 11, Y + dy, 1, 8, '#3a3a3a');
      r(c, X + 6, Y + dy + 2, 4, 4, '#5a2418'); r(c, X + 7, Y + dy + 3, 2, 2, '#c8a040');
    }
  },
  'anforas-pontudas': (c, X, Y) => {
    // as ânforas de vinho de ponta, encostadas no suporte de madeira
    r(c, X, Y + 6, PX, 2, '#6a4424');
    for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y - 2, 4, 2, '#8a3a2a'); r(c, X + k * 5, Y, 5, 10, '#b8603a'); r(c, X + 1 + k * 5, Y + 10, 3, 3, '#a85030'); r(c, X + 2 + k * 5, Y + 13, 1, 2, '#a85030'); r(c, X + 1 + k * 5, Y + 1, 1, 7, '#d88a5a'); }
  },
  'balcao-degustacao': (c, X, Y) => {
    r(c, X, Y + 4, PX, 11, '#6a3a24'); r(c, X, Y + 3, PX, 2, '#8a5034');
    for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y, 3, 3, '#e8dcc0'); r(c, X + 3 + k * 5, Y + 1, 1, 1, '#8a2a3a'); } // as tacinhas com vinho
    r(c, X + 2, Y + 8, 12, 2, '#4a2414');
  },
  'prensa-uva': (c, X, Y) => {
    // a prensa: a tina de madeira, o parafuso e a trave para girar
    r(c, X + 2, Y + 6, 12, 9, '#7a5030'); r(c, X + 2, Y + 6, 12, 2, '#5a3018'); r(c, X + 3, Y + 7, 10, 2, '#6a2a3a');
    r(c, X + 7, Y - 6, 2, 13, '#8a8a90'); for (let k = 0; k < 4; k++) r(c, X + 6, Y - 5 + k * 3, 4, 1, '#6a6a70');
    r(c, X + 1, Y - 7, 14, 2, '#6a4424');
  },
  'cesto-uvas': (c, X, Y) => {
    r(c, X + 2, Y + 7, 12, 8, '#a8844a'); for (let k = 0; k < 3; k++) r(c, X + 2, Y + 9 + k * 2, 12, 1, '#8a6a34');
    for (let k = 0; k < 9; k++) r(c, X + 3 + (k % 5) * 2, Y + 3 + Math.floor(k / 5) * 2 + (k % 2), 2, 2, k % 3 ? '#5a2a5a' : '#7a3a7a');
    r(c, X + 11, Y + 2, 3, 2, '#4a7a34');
  },
  'mesa-tacas': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#7a4a2a'); r(c, X, Y + 5, PX, 2, '#9a6a3a'); pernas(c, X, Y);
    r(c, X + 3, Y + 1, 3, 5, '#a85030'); r(c, X + 4, Y, 1, 1, '#8a3a2a'); // a jarra
    r(c, X + 9, Y + 3, 2, 2, '#e8dcc0'); r(c, X + 12, Y + 3, 2, 2, '#e8dcc0');
  },
  // ---- a Taverna do Caneco Torto
  'barris-taverna': (c, X, Y) => {
    r(c, X + 2, Y + 1, 12, 14, '#6a4020'); r(c, X + 2, Y + 3, 12, 1, '#3a3a3a'); r(c, X + 2, Y + 11, 12, 1, '#3a3a3a');
    r(c, X + 3, Y + 1, 10, 2, '#8a5a30'); r(c, X + 6, Y + 6, 4, 3, '#c8a040'); r(c, X + 7, Y + 7, 2, 1, '#4a2a10'); // a marca do caneco torto
  },
  'balcao-canecos': (c, X, Y) => {
    r(c, X, Y + 3, PX, 12, '#5a3418'); r(c, X, Y + 2, PX, 2, '#7a4a24');
    for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y - 3 + (k % 2), 4, 5, '#a8a090'); r(c, X + 1 + k * 5, Y - 3 + (k % 2), 4, 1, '#f0e8d0'); r(c, X + 5 + k * 5, Y - 1 + (k % 2), 1, 2, '#a8a090'); }
  },
  'lareira-taverna': (c, X, Y) => {
    r(c, X, Y - 8, PX, 23, '#7a6a5a'); r(c, X + 2, Y + 2, 12, 12, '#1a1008');
    r(c, X + 4, Y + 8, 8, 6, '#c8501a'); r(c, X + 6, Y + 9, 4, 5, '#f2a03a'); r(c, X + 3, Y + 13, 10, 2, '#4a3020');
    r(c, X + 7, Y - 2, 2, 4, '#4a4a50'); r(c, X + 5, Y + 2, 6, 4, '#3a3a40'); // o caldeirão pendurado
  },
  'mesa-taverna': (c, X, Y) => {
    // a mesa redonda gasta, com dois canecos, os dados e uma vela
    for (let yy = 0; yy < 7; yy++) { const meia = Math.round(Math.sqrt(12 - (yy - 3) * (yy - 3)) * 2); r(c, X + 8 - meia, Y + 4 + yy, meia * 2, 1, yy < 2 ? '#8a5a30' : '#6a4020'); }
    r(c, X + 7, Y + 11, 2, 5, '#3a2010');
    r(c, X + 3, Y + 2, 3, 4, '#a8a090'); r(c, X + 11, Y + 3, 3, 4, '#a8a090'); r(c, X + 8, Y + 6, 2, 2, '#f0e8d0'); r(c, X + 7, Y + 1, 1, 4, '#f0ece0'); r(c, X + 7, Y, 1, 1, '#f8d060');
  },
  'banco-canto': (c, X, Y) => {
    r(c, X, Y + 6, PX, 5, '#6a4020'); r(c, X, Y + 6, PX, 1, '#8a5a30'); r(c, X + 1, Y - 2, 14, 8, '#5a3418'); // o encosto
    r(c, X + 3, Y + 4, 6, 3, '#8a3a2a'); // a almofada velha
    pernas(c, X, Y);
  },
  // ---- a casa das redes da Nona
  'redes-parede': (c, X, Y) => {
    r(c, X, Y - 10, PX, 2, '#6a4424');
    for (let k = 0; k < 5; k++) for (let f = 0; f < 6; f++) r(c, X + 1 + k * 3 + (f % 2), Y - 8 + f * 4, 2, 1, '#c8b890');
    for (let k = 0; k < 6; k++) r(c, X + 1 + k * 3, Y - 8, 1, 22, '#a89870');
    r(c, X + 6, Y + 4, 3, 3, '#e8e0c8'); // a página presa nos nós
  },
  boias: (c, X, Y) => {
    for (let k = 0; k < 4; k++) { r(c, X + 2 + (k % 2) * 6, Y + 1 + Math.floor(k / 2) * 7, 6, 5, k % 3 ? '#c8a060' : '#c84a3a'); r(c, X + 4 + (k % 2) * 6, Y + 3 + Math.floor(k / 2) * 7, 2, 1, '#6a4a2a'); }
    r(c, X + 1, Y + 13, 14, 2, '#8a7a5a');
  },
  'bastidor-rede': (c, X, Y) => {
    // o bastidor de remendar rede, com a agulha de madeira
    r(c, X + 1, Y - 4, 2, 19, '#6a4424'); r(c, X + 13, Y - 4, 2, 19, '#6a4424'); r(c, X + 1, Y - 4, 14, 2, '#6a4424');
    for (let k = 0; k < 4; k++) for (let f = 0; f < 4; f++) r(c, X + 4 + k * 3, Y - 1 + f * 3, 1, 1, '#c8b890');
    for (let k = 0; k < 4; k++) r(c, X + 3, Y - 1 + k * 3, 10, 1, 'rgba(200,184,144,0.7)');
    r(c, X + 9, Y + 9, 4, 1, '#a8743a');
  },
  'cesto-redes': (c, X, Y) => {
    r(c, X + 2, Y + 6, 12, 9, '#8a6a3a'); for (let k = 0; k < 3; k++) r(c, X + 2, Y + 8 + k * 2, 12, 1, '#6a4a24');
    r(c, X + 3, Y + 3, 10, 4, '#c8b890'); r(c, X + 5, Y + 2, 2, 2, '#c84a3a');
  },
  'caixa-iscas': (c, X, Y) => {
    r(c, X + 1, Y + 7, 14, 8, '#6a5a44'); r(c, X + 1, Y + 7, 14, 2, '#8a7a5a');
    for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 10, 2, 1, '#c8c0b0'); r(c, X + 12, Y + 4, 1, 4, '#a8a8b0'); r(c, X + 11, Y + 8, 3, 1, '#a8a8b0');
  },
  // ---- o forno da Túlia
  'forno-redondo': (c, X, Y) => {
    // o forno redondo de barro (ocupa este quadradinho e o da direita, que é o 'forno-redondo-fim')
    for (let yy = 0; yy < 22; yy++) { const meia = Math.round(Math.sqrt(Math.max(0, 22 * 22 - (22 - yy) * (22 - yy))) * 0.62); r(c, X + 16 - meia, Y - 6 + yy, meia * 2, 1, yy % 4 ? '#b8683a' : '#a85a30'); }
    r(c, X + 10, Y + 4, 12, 10, '#1a0e08'); r(c, X + 12, Y + 8, 8, 6, '#e8762a'); r(c, X + 14, Y + 10, 4, 4, '#f8c050');
    r(c, X + 4, Y + 14, 24, 2, '#7a4a2a');
  },
  'forno-redondo-fim': () => {},
  'tabuleiro-paes': (c, X, Y) => {
    r(c, X + 1, Y - 6, 2, 21, '#6a4424'); r(c, X + 13, Y - 6, 2, 21, '#6a4424');
    for (let f = 0; f < 4; f++) { r(c, X + 1, Y - 4 + f * 5, 14, 1, '#8a6a3a'); for (let k = 0; k < 3; k++) r(c, X + 3 + k * 4, Y - 7 + f * 5, 3, 3, f % 2 ? '#c88a4a' : '#d8a060'); }
  },
  'mesa-sova': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#8a6440'); r(c, X, Y + 5, PX, 2, '#e8dcc0'); pernas(c, X, Y);
    r(c, X + 3, Y + 2, 7, 4, '#e8d0a0'); r(c, X + 11, Y + 3, 4, 1, '#a8743a'); // a massa e o rolo
  },
  'pa-forno': (c, X, Y) => {
    r(c, X + 7, Y - 8, 2, 20, '#8a6440'); r(c, X + 4, Y + 10, 8, 5, '#a87a4a');
    r(c, X + 6, Y + 11, 1, 1, '#f2c14e'); r(c, X + 8, Y + 12, 1, 1, '#f2c14e'); r(c, X + 9, Y + 11, 1, 1, '#f2c14e'); // as três estrelas entalhadas
  },
  'cesto-paes': (c, X, Y) => {
    r(c, X + 1, Y + 8, 14, 7, '#a8844a'); for (let k = 0; k < 4; k++) r(c, X + 2 + k * 3, Y + 5 + (k % 2), 3, 4, '#c88a4a');
  },
  // ---- o templo de Jano
  'estatua-jano': (c, X, Y) => {
    // Jano, com as duas caras: uma para cada lado
    r(c, X + 2, Y + 7, 12, 9, '#c8c0b0'); r(c, X + 1, Y + 6, 14, 2, '#e4dcc8');
    r(c, X + 5, Y - 2, 6, 9, '#ece4d4'); r(c, X + 3, Y - 9, 10, 7, '#ece4d4');
    r(c, X + 3, Y - 7, 2, 1, '#6a6458'); r(c, X + 11, Y - 7, 2, 1, '#6a6458'); r(c, X + 7, Y - 9, 2, 7, '#d8d0c0');
    r(c, X + 2, Y - 5, 1, 2, '#d8d0c0'); r(c, X + 13, Y - 5, 1, 2, '#d8d0c0');
  },
  'portas-jano': (c, X, Y) => {
    // as portas da guerra, de bronze: fechadas quer dizer paz
    r(c, X + 1, Y - 10, 14, 25, '#5a4a34'); r(c, X + 2, Y - 9, 6, 23, '#a8803a'); r(c, X + 8, Y - 9, 6, 23, '#a8803a');
    r(c, X + 7, Y - 2, 2, 4, '#4a3a20'); for (let k = 0; k < 3; k++) { r(c, X + 4, Y - 6 + k * 7, 2, 2, '#e8c060'); r(c, X + 10, Y - 6 + k * 7, 2, 2, '#e8c060'); }
  },
  'altar-jano': (c, X, Y) => {
    r(c, X + 2, Y + 5, 12, 10, '#d8d0bc'); r(c, X + 1, Y + 4, 14, 2, '#ece4d2');
    r(c, X + 3, Y + 1, 2, 4, '#f0ece0'); r(c, X + 3, Y - 1, 2, 2, '#f8d060'); r(c, X + 11, Y + 1, 2, 4, '#f0ece0'); r(c, X + 11, Y - 1, 2, 2, '#f8d060'); // uma vela para cada cara
  },
  'tigela-moedas': (c, X, Y) => {
    r(c, X + 4, Y + 11, 8, 4, '#8a6a3a'); r(c, X + 2, Y + 8, 12, 4, '#a87a4a'); for (let k = 0; k < 4; k++) r(c, X + 4 + k * 2, Y + 7 + (k % 2), 2, 2, '#d8b040');
  },
  tocheiro: (c, X, Y) => {
    r(c, X + 5, Y + 13, 6, 3, '#5a4a3a'); r(c, X + 7, Y - 2, 2, 15, '#6a5a44'); r(c, X + 5, Y - 4, 6, 3, '#4a3a2a');
    r(c, X + 6, Y - 9, 4, 5, '#f2a03a'); r(c, X + 7, Y - 11, 2, 2, '#f8e070');
  },
  // ---- o estaleiro
  'casco-barco': (c, X, Y) => {
    // o barco pela metade, com as costelas de madeira (ocupa este quadradinho e o da direita)
    r(c, X + 2, Y + 12, 28, 3, '#5a3a1e');
    for (let k = 0; k < 7; k++) { const h = 10 - Math.abs(k - 3) * 2; r(c, X + 4 + k * 4, Y + 12 - h, 2, h, '#8a6440'); }
    r(c, X + 2, Y + 10, 28, 2, '#a87a4a'); r(c, X + 12, Y + 8, 8, 3, '#3a2410'); // o compartimento escondido
  },
  'casco-barco-fim': () => {},
  'tabuas-curvas': (c, X, Y) => {
    for (let k = 0; k < 4; k++) for (let i = 0; i < 14; i++) r(c, X + 1 + i, Y + 2 + k * 3 + Math.round(Math.sin(i / 4) * 1.5), 1, 2, k % 2 ? '#a87a4a' : '#8a6440');
  },
  'serrote-parede': (c, X, Y) => {
    r(c, X, Y - 8, PX, 1, '#3a2a1a');
    r(c, X + 2, Y - 6, 10, 4, '#a8a8b0'); for (let k = 0; k < 5; k++) r(c, X + 2 + k * 2, Y - 2, 1, 1, '#a8a8b0'); r(c, X + 12, Y - 6, 3, 4, '#6a4424');
    r(c, X + 3, Y + 2, 2, 8, '#6a4424'); r(c, X + 2, Y + 1, 4, 2, '#8a8a90'); // o martelo
    r(c, X + 9, Y + 2, 1, 9, '#8a8a90'); r(c, X + 8, Y + 9, 3, 3, '#6a4424'); // o formão
  },
  'rolos-corda': (c, X, Y) => {
    for (let k = 0; k < 2; k++) for (let a = 0; a < 18; a++) { const t = (a / 18) * Math.PI * 2; r(c, X + 8 + Math.round(Math.cos(t) * 6), Y + 5 + k * 6 + Math.round(Math.sin(t) * 3), 2, 2, k ? '#a89060' : '#c8b080'); }
  },
  'balde-piche': (c, X, Y) => {
    r(c, X + 4, Y + 6, 8, 9, '#4a4a50'); r(c, X + 4, Y + 6, 8, 2, '#1a1410'); r(c, X + 9, Y + 1, 1, 7, '#8a6440'); r(c, X + 8, Y, 3, 2, '#2a2420');
  },
  'remos-novos': (c, X, Y) => {
    for (let k = 0; k < 3; k++) { r(c, X + 3 + k * 4, Y - 8, 2, 18, '#c8a070'); r(c, X + 2 + k * 4, Y + 8, 4, 7, '#a87a4a'); }
  },
  // ---- o hórreo de Óstia
  'sacos-grao': (c, X, Y) => {
    for (let k = 0; k < 3; k++) { const x0 = X + (k === 2 ? 4 : k * 8); const y0 = Y + (k === 2 ? -1 : 6); r(c, x0, y0, 8, 9, '#d8c890'); r(c, x0 + 2, y0 - 1, 4, 2, '#c8b880'); r(c, x0 + 2, y0 + 4, 4, 2, '#8a3a2a'); }
  },
  'anforas-trigo': (c, X, Y) => {
    for (let k = 0; k < 2; k++) { r(c, X + 2 + k * 7, Y + 1, 4, 2, '#a8683a'); r(c, X + 1 + k * 7, Y + 3, 6, 10, '#c88050'); r(c, X + 3 + k * 7, Y + 13, 2, 2, '#a8683a'); r(c, X + 2 + k * 7, Y + 6, 4, 2, '#e8d8a0'); }
  },
  modius: (c, X, Y) => {
    // o módio: o balde de medir grão, com as tiras de ferro e o grão até a boca
    r(c, X + 3, Y + 5, 10, 10, '#8a6440'); r(c, X + 3, Y + 7, 10, 1, '#4a4a50'); r(c, X + 3, Y + 12, 10, 1, '#4a4a50');
    r(c, X + 4, Y + 4, 8, 2, '#e8d8a0'); r(c, X + 12, Y + 2, 3, 1, '#a8a8b0');
  },
  'mesa-escrivao': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#6a5a44'); r(c, X, Y + 5, PX, 2, '#8a7a5a'); pernas(c, X, Y);
    r(c, X + 2, Y + 2, 8, 5, '#d8c8a0'); for (let k = 0; k < 3; k++) r(c, X + 3, Y + 3 + k, 6, 1, '#5a4a3a'); r(c, X + 11, Y + 1, 3, 4, '#a8a8b0'); // a tabuinha de cera e o selo
  },
  // ---- a taberna do peixe de Óstia
  'balcao-peixe': (c, X, Y) => {
    r(c, X, Y + 4, PX, 11, '#5a6a6a'); r(c, X, Y + 3, PX, 2, '#7a8a8a');
    for (let k = 0; k < 2; k++) { r(c, X + 2 + k * 7, Y + 1, 6, 3, '#9ab0b8'); r(c, X + 7 + k * 7, Y + 1, 1, 3, '#7a9098'); r(c, X + 3 + k * 7, Y + 2, 1, 1, '#1a1a1a'); }
  },
  'peixes-pendurados': (c, X, Y) => {
    r(c, X, Y - 10, PX, 1, '#6a4424');
    for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 4, Y - 9, 1, 3, '#c8b890'); r(c, X + 1 + k * 4, Y - 6, 3, 8, k % 2 ? '#8aa0a8' : '#a8b8c0'); r(c, X + 1 + k * 4, Y + 2, 3, 2, '#6a8088'); }
  },
  'mapa-mar': (c, X, Y) => {
    // o mapa do mar riscado a carvão na parede: Óstia, o farol e a seta para longe
    r(c, X, Y - 10, PX, 14, '#c8b898'); r(c, X, Y - 10, PX, 1, '#a89878');
    r(c, X + 1, Y - 3, 5, 6, '#8a7a5a'); r(c, X + 5, Y - 6, 1, 3, '#3a3a3a'); r(c, X + 6, Y - 5, 8, 1, '#3a3a3a'); r(c, X + 13, Y - 6, 1, 3, '#3a3a3a');
    r(c, X + 6, Y + 6, 4, 9, '#5a4a3a'); // o banquinho embaixo
  },
  'caldeirao-sopa': (c, X, Y) => {
    r(c, X + 3, Y + 12, 10, 3, '#c8501a'); r(c, X + 2, Y + 4, 12, 9, '#3a3a40'); r(c, X + 3, Y + 4, 10, 2, '#c8b080');
    for (let k = 0; k < 3; k++) r(c, X + 4 + k * 3, Y - 2 - k * 2, 3, 3, `rgba(230,230,240,${0.4 - k * 0.1})`);
  },
  'mesa-peixe': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#6a5a44'); r(c, X, Y + 5, PX, 2, '#8a7a5a'); pernas(c, X, Y);
    r(c, X + 2, Y + 3, 8, 3, '#e8e0d0'); r(c, X + 3, Y + 3, 5, 2, '#a8b8c0'); r(c, X + 11, Y + 2, 3, 4, '#c88050'); // o prato com peixe e a jarra
  },
  // ---- a casa do faroleiro
  'oleo-farol': (c, X, Y) => {
    for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y + 4 - (k % 2) * 2, 4, 11, '#8a6a3a'); r(c, X + 1 + k * 5, Y + 4 - (k % 2) * 2, 4, 2, '#e8c040'); }
  },
  'cama-faroleiro': (c, X, Y) => {
    r(c, X, Y + 5, PX, 8, '#5a4a3a'); r(c, X + 1, Y + 5, 14, 4, '#3a5a8a'); r(c, X + 1, Y + 4, 4, 3, '#e8e0d0'); pernas(c, X, Y);
  },
  'lanterna-reserva': (c, X, Y) => {
    r(c, X + 4, Y + 2, 8, 12, '#5a5048'); r(c, X + 5, Y + 4, 6, 8, '#f8d070'); r(c, X + 7, Y - 1, 2, 3, '#5a5048'); r(c, X + 2, Y, 12, 16, 'rgba(248,208,112,0.15)');
  },
  'diario-farol': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#4a3a2a'); r(c, X, Y + 5, PX, 2, '#6a5a44'); pernas(c, X, Y);
    r(c, X + 3, Y + 2, 9, 5, '#e8dcc0'); r(c, X + 7, Y + 2, 1, 5, '#a89878'); r(c, X + 12, Y, 1, 5, '#f0e8d8');
  },
  // (16/12) a luneta dos mirantes: o pé de pedra e o tubo de bronze apontado para cima
  'luneta-mirante': (c, X, Y) => {
    r(c, X + 4, Y + 13, 8, 3, '#8a8478'); r(c, X + 6, Y + 6, 4, 8, '#a8a294'); r(c, X + 5, Y + 5, 6, 2, '#a8803a');
    for (let k = 0; k < 6; k++) r(c, X + 2 + k * 2, Y + 6 - k, 4, 3, k === 5 ? '#d8b860' : '#a8803a');
    r(c, X + 1, Y + 7, 2, 2, '#3a3028');
  },
  'luneta-farol': (c, X, Y) => {
    r(c, X + 7, Y + 6, 2, 9, '#5a4a3a'); r(c, X + 4, Y + 14, 8, 2, '#5a4a3a'); for (let k = 0; k < 5; k++) r(c, X + 3 + k * 2, Y + 4 - k, 4, 3, '#a8803a');
  },

  // ---- o farol
  'escada-caracol': (c, X, Y) => {
    // os degraus de pedra girando em volta do pilar do meio, subindo para fora do quadradinho
    r(c, X + 6, Y - 10, 4, 26, '#9a9284');
    for (let k = 0; k < 7; k++) { const d = k % 4; r(c, X + (d < 2 ? 1 : 9), Y + 12 - k * 3.6, 6, 3, k % 2 ? '#d8d0bc' : '#c4bca8'); r(c, X + (d < 2 ? 1 : 9), Y + 14 - k * 3.6, 6, 1, '#7a7266'); }
  },
  'braseiro-farol': (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 6, '#5a4a3a'); r(c, X + 1, Y + 7, 14, 2, '#3a3a3e'); r(c, X + 3, Y + 14, 2, 2, '#3a3a3e'); r(c, X + 11, Y + 14, 2, 2, '#3a3a3e');
    r(c, X + 4, Y + 3, 8, 5, '#e87a2a'); r(c, X + 6, Y, 4, 4, '#f8c040'); r(c, X + 7, Y - 2, 2, 2, '#fff0a0');
  },
  'espelho-farol': (c, X, Y) => {
    r(c, X + 2, Y - 4, 12, 16, '#8a6a2a'); r(c, X + 3, Y - 3, 10, 14, '#d8a848'); r(c, X + 5, Y - 1, 3, 8, '#f8e0a0'); r(c, X + 7, Y + 12, 2, 4, '#5a4a3a');
  },
  'roldana-farol': (c, X, Y) => {
    // a roldana que sobe a lenha pelo meio da torre: a corda, o cesto pendurado e a manivela
    r(c, X + 7, Y - 8, 2, 14, '#c8b080'); r(c, X + 4, Y - 10, 8, 3, '#5a4a3a'); r(c, X + 3, Y + 4, 10, 7, '#8a6a3a'); r(c, X + 4, Y + 5, 8, 2, '#7a5432');
    r(c, X + 1, Y + 12, 14, 3, '#5a4a3a'); r(c, X + 12, Y + 9, 2, 4, '#3a3a3e');
  },
  'lenha-farol': (c, X, Y) => {
    for (let k = 0; k < 4; k++) for (let j = 0; j < 3 - (k % 2); j++) { r(c, X + 1 + j * 5 + (k % 2) * 2, Y + 12 - k * 3, 4, 3, '#7a5432'); r(c, X + 2 + j * 5 + (k % 2) * 2, Y + 13 - k * 3, 2, 1, '#c8a070'); }
  },

  // ======== os detalhes a mais dos interiores que estavam vazios ========
  // ---- o Templo da Concórdia
  'pomba-pedestal': (c, X, Y) => {
    r(c, X + 4, Y + 6, 8, 10, '#d8d0bc'); r(c, X + 3, Y + 5, 10, 2, '#ece4d2');
    r(c, X + 4, Y + 1, 7, 4, '#f4f0e8'); r(c, X + 10, Y, 3, 3, '#f4f0e8'); r(c, X + 12, Y + 1, 2, 1, '#e8a040'); r(c, X + 2, Y + 2, 3, 2, '#e4e0d8');
  },
  'oferendas-concordia': (c, X, Y) => {
    r(c, X + 1, Y + 8, 14, 7, '#c8b898'); r(c, X + 1, Y + 8, 14, 1, '#e4dcc8');
    r(c, X + 2, Y + 4, 4, 4, '#c8a040'); r(c, X + 7, Y + 5, 3, 3, '#8a3a2a'); r(c, X + 11, Y + 3, 3, 5, '#e8dcc0'); r(c, X + 12, Y + 1, 1, 2, '#4a7a34');
  },
  'banco-marmore': (c, X, Y) => {
    r(c, X, Y + 6, PX, 4, '#e8e0d0'); r(c, X, Y + 6, PX, 1, '#f8f4ec'); r(c, X + 1, Y + 10, 3, 6, '#d0c8b8'); r(c, X + 12, Y + 10, 3, 6, '#d0c8b8');
  },
  'vaso-oliveira': (c, X, Y) => {
    r(c, X + 4, Y + 9, 8, 7, '#b8683a'); r(c, X + 3, Y + 8, 10, 2, '#a85a30'); r(c, X + 7, Y + 1, 2, 8, '#6a5a3a');
    for (let k = 0; k < 7; k++) r(c, X + 2 + ((k * 5) % 12), Y - 4 + ((k * 3) % 7), 3, 2, k % 2 ? '#7a8a5a' : '#9aa870');
  },
  // ---- a Basílica Júlia
  'tribuna-juiz': (c, X, Y) => {
    r(c, X, Y + 4, PX, 11, '#d8cfbc'); r(c, X, Y + 3, PX, 2, '#ece4d4'); r(c, X, Y + 9, PX, 1, '#b8ae9a');
    r(c, X + 4, Y - 6, 8, 10, '#6a3a2a'); r(c, X + 5, Y - 8, 6, 3, '#8a4a3a'); r(c, X + 6, Y - 3, 4, 2, '#c8a040'); // a cadeira do juiz
  },
  'arquivo-processos': (c, X, Y) => {
    r(c, X, Y - 6, PX, 21, '#6a5440'); for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) { r(c, X + 1 + k * 4, Y - 5 + f * 5, 3, 4, '#3a2a1a'); r(c, X + 2 + k * 4, Y - 4 + f * 5, 2, 2, (k + f) % 3 ? '#e8dcc0' : '#c8b890'); }
  },
  'banco-espera-basilica': (c, X, Y) => {
    r(c, X, Y + 7, PX, 3, '#c8bea8'); r(c, X, Y + 7, PX, 1, '#e0d8c4'); r(c, X + 2, Y + 10, 2, 6, '#a89e88'); r(c, X + 12, Y + 10, 2, 6, '#a89e88');
    r(c, X + 3, Y + 4, 5, 3, '#e8dcc0'); // um rolo esquecido
  },
  'tabuas-leis': (c, X, Y) => {
    for (let k = 0; k < 2; k++) { r(c, X + 1 + k * 7, Y - 4, 6, 18, '#8a8070'); r(c, X + 2 + k * 7, Y - 3, 4, 16, '#b8ae9a'); for (let f = 0; f < 6; f++) r(c, X + 2 + k * 7, Y - 1 + f * 2, 4, 1, '#6a6050'); }
  },
  // ---- o Castelo d'Água
  'cano-chumbo': (c, X, Y) => {
    r(c, X + 2, Y - 8, 4, 24, '#7a7a84'); r(c, X + 10, Y - 4, 4, 20, '#6a6a74'); r(c, X + 2, Y + 4, 12, 3, '#7a7a84'); r(c, X + 3, Y - 8, 1, 24, '#9a9aa4');
    r(c, X + 6, Y + 10, 3, 4, 'rgba(120,180,220,0.7)');
  },
  'balde-agua': (c, X, Y) => {
    r(c, X + 4, Y + 6, 8, 9, '#8a6440'); r(c, X + 4, Y + 8, 8, 1, '#4a4a50'); r(c, X + 4, Y + 6, 8, 2, '#4a8ac8'); r(c, X + 5, Y + 1, 6, 1, '#6a6a70'); r(c, X + 4, Y + 1, 1, 5, '#6a6a70'); r(c, X + 11, Y + 1, 1, 5, '#6a6a70');
  },
  'medidor-agua': (c, X, Y) => {
    // a régua de bronze que mostra quanta água cada bairro recebe
    r(c, X + 5, Y - 8, 6, 23, '#a8803a'); for (let k = 0; k < 7; k++) r(c, X + 6, Y - 6 + k * 3, k % 2 ? 2 : 4, 1, '#4a3a20');
    r(c, X + 6, Y + 4, 4, 11, 'rgba(74,138,200,0.6)');
  },
  'ferramentas-aguadeiro': (c, X, Y) => {
    r(c, X + 1, Y + 10, 14, 5, '#5a4a3a'); r(c, X + 2, Y + 2, 2, 9, '#8a8a90'); r(c, X + 1, Y + 1, 4, 2, '#8a8a90');
    r(c, X + 7, Y + 4, 6, 6, '#6a6a74'); r(c, X + 8, Y + 5, 4, 4, '#3a3a40'); // a chave da comporta
  },
  // ---- o Templo de Apolo (lá em cima)
  'louros-pendurados': (c, X, Y) => {
    r(c, X, Y - 8, PX, 1, '#c8a040');
    for (let a = 0; a < 18; a++) { const t = (a / 18) * Math.PI; r(c, X + 8 + Math.round(Math.cos(t) * 6), Y - 6 + Math.round(Math.sin(t) * 8), 3, 2, a % 2 ? '#6a8a3a' : '#8aaa4a'); }
    r(c, X + 7, Y + 3, 2, 3, '#c8a040');
  },
  'disco-sol': (c, X, Y) => {
    r(c, X + 7, Y + 6, 2, 10, '#c8a040'); r(c, X + 4, Y + 14, 8, 2, '#a8803a');
    for (let yy = -5; yy <= 5; yy++) { const meia = Math.round(Math.sqrt(25 - yy * yy)); r(c, X + 8 - meia, Y + yy, meia * 2, 1, '#f2c14e'); }
    for (let a = 0; a < 8; a++) { const t = (a / 8) * Math.PI * 2; r(c, X + 8 + Math.round(Math.cos(t) * 7) - 1, Y + Math.round(Math.sin(t) * 7) - 1, 2, 2, '#e8a030'); }
  },
  'banco-templo': (c, X, Y) => {
    r(c, X, Y + 7, PX, 4, '#f0e8d8'); r(c, X, Y + 7, PX, 1, '#fffaf0'); r(c, X + 1, Y + 11, 2, 5, '#d8cfbc'); r(c, X + 13, Y + 11, 2, 5, '#d8cfbc'); r(c, X + 5, Y + 9, 6, 1, '#d8b048');
  },
  'cesto-louro': (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 7, '#c8a060'); for (let k = 0; k < 8; k++) r(c, X + 2 + k * 1.5, Y + 4 + (k % 3), 2, 4, k % 2 ? '#6a8a3a' : '#8aaa4a');
  },
  // ---- a casa do pescador
  'varal-peixe-seco': (c, X, Y) => {
    r(c, X + 1, Y - 6, 1, 20, '#6a4424'); r(c, X + 14, Y - 6, 1, 20, '#6a4424'); r(c, X + 1, Y - 6, 14, 1, '#a89870');
    for (let k = 0; k < 3; k++) { r(c, X + 3 + k * 4, Y - 5, 3, 7, '#b8a888'); r(c, X + 3 + k * 4, Y + 2, 3, 2, '#8a7a5a'); }
  },
  'cama-pescador': (c, X, Y) => {
    r(c, X, Y + 6, PX, 8, '#6a5a44'); r(c, X + 1, Y + 6, 14, 3, '#8a9a8a'); r(c, X + 1, Y + 5, 4, 3, '#d8d0c0'); r(c, X + 8, Y + 7, 6, 2, '#5a6a8a');
  },
  'lampiao-pescador': (c, X, Y) => {
    r(c, X + 5, Y + 4, 6, 9, '#5a5a50'); r(c, X + 6, Y + 6, 4, 5, '#f8c050'); r(c, X + 7, Y + 1, 2, 3, '#5a5a50'); r(c, X + 4, Y + 13, 8, 2, '#4a4a40');
  },
  // ---- o pergaminheiro
  'rolos-pergaminho': (c, X, Y) => {
    for (let k = 0; k < 5; k++) { r(c, X + 1 + (k % 3) * 5, Y + 9 - Math.floor(k / 3) * 4, 4, 4, '#e8d8b0'); r(c, X + 2 + (k % 3) * 5, Y + 10 - Math.floor(k / 3) * 4, 2, 2, '#c8b890'); }
  },
  'tina-cal': (c, X, Y) => {
    r(c, X + 2, Y + 6, 12, 9, '#8a7a6a'); r(c, X + 3, Y + 6, 10, 3, '#e8e8e0'); r(c, X + 5, Y + 3, 6, 4, '#d8c8a0'); // a pele de molho na cal
  },
  'facas-raspar': (c, X, Y) => {
    r(c, X, Y - 6, PX, 1, '#3a2a1a');
    for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y - 5, 2, 4, '#6a4424'); r(c, X + 1 + k * 5, Y - 1, 4, 3 + k, '#b8b8c0'); }
  },
  // ---- o Mercado dos Bois
  'sino-leilao': (c, X, Y) => {
    r(c, X + 3, Y - 8, 2, 23, '#6a4424'); r(c, X + 3, Y - 8, 10, 2, '#6a4424');
    r(c, X + 8, Y - 6, 6, 6, '#c8a040'); r(c, X + 7, Y - 1, 8, 2, '#a8803a'); r(c, X + 10, Y + 1, 2, 2, '#6a5a2a');
  },
  'cocho-boi': (c, X, Y) => {
    r(c, X, Y + 6, PX, 9, '#8a7a6a'); r(c, X + 1, Y + 7, 14, 3, '#4a6a8a'); r(c, X + 1, Y + 7, 14, 1, '#6a8aaa');
  },
  'placa-precos': (c, X, Y) => {
    r(c, X + 7, Y + 4, 2, 12, '#6a4424'); r(c, X + 1, Y - 6, 14, 11, '#3a3a34'); for (let k = 0; k < 4; k++) r(c, X + 3, Y - 4 + k * 2, 6 + (k % 2) * 3, 1, '#e8e4d8');
  },
  // ---- a casa do Aquário (o encarregado das águas)
  'nivel-agua': (c, X, Y) => {
    r(c, X + 2, Y - 2, 12, 16, '#5a4a3a'); r(c, X + 3, Y - 1, 10, 14, '#c8d8e0'); r(c, X + 3, Y + 6, 10, 7, '#4a8ac8'); for (let k = 0; k < 5; k++) r(c, X + 3, Y + k * 3, 3, 1, '#3a3a3a');
  },
  'bacia-amostras': (c, X, Y) => {
    r(c, X + 1, Y + 9, 14, 6, '#a8a090'); for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y + 4, 3, 6, 'rgba(160,200,230,0.7)'); r(c, X + 2 + k * 5, Y + 3, 3, 1, '#8a6440'); }
  },
  // ---- a casa da Lumen
  'telescopio-pequeno': (c, X, Y) => {
    r(c, X + 4, Y + 14, 8, 2, '#5a4a6a'); r(c, X + 5, Y + 6, 1, 9, '#5a4a6a'); r(c, X + 10, Y + 6, 1, 9, '#5a4a6a');
    for (let k = 0; k < 5; k++) r(c, X + 3 + k * 2, Y + 6 - k * 2, 4, 3, '#8a8ab0');
  },
  'bau-lumen': (c, X, Y) => {
    r(c, X + 1, Y + 6, 14, 9, '#4a3a6a'); r(c, X + 1, Y + 6, 14, 3, '#5a4a7a'); for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 11, 1, 1, '#f8e070');
  },
  'mesa-chas': (c, X, Y) => {
    r(c, X + 2, Y + 7, 12, 5, '#6a5a7a'); r(c, X + 3, Y + 12, 2, 4, '#3a2a4a'); r(c, X + 11, Y + 12, 2, 4, '#3a2a4a');
    r(c, X + 4, Y + 3, 4, 4, '#c8c0e0'); r(c, X + 9, Y + 4, 3, 3, '#e8e0f0'); r(c, X + 5, Y, 2, 3, 'rgba(230,230,240,0.4)');
  },
  // ---- a cocheira dos Verdes
  'bandeira-verde': (c, X, Y) => {
    r(c, X + 2, Y - 8, 1, 22, '#6a4424'); r(c, X + 3, Y - 8, 11, 8, '#3a8a3a'); r(c, X + 3, Y - 8, 11, 1, '#5aaa5a'); r(c, X + 7, Y - 6, 3, 3, '#e8e0c0');
  },
  'escova-cavalo': (c, X, Y) => {
    r(c, X + 1, Y + 10, 14, 5, '#6a5a44'); r(c, X + 3, Y + 6, 6, 4, '#8a6440'); for (let k = 0; k < 5; k++) r(c, X + 3 + k, Y + 10, 1, 2, '#3a2a1a');
    r(c, X + 10, Y + 5, 4, 6, '#c8b080'); // o pente
  },
  'trofeu-verde': (c, X, Y) => {
    r(c, X + 4, Y + 11, 8, 4, '#5a4a3a'); r(c, X + 7, Y + 7, 2, 4, '#c8a040'); r(c, X + 4, Y + 1, 8, 6, '#e8bc40'); r(c, X + 2, Y + 2, 2, 3, '#c8a040'); r(c, X + 12, Y + 2, 2, 3, '#c8a040'); r(c, X + 6, Y + 3, 4, 2, '#3a8a3a');
  },
  // ---- os mapas do céu da Urânia
  'pilha-mapas': (c, X, Y) => {
    for (let k = 0; k < 4; k++) { r(c, X + 1 + (k % 2), Y + 12 - k * 3, 13, 3, k % 2 ? '#1e2a4a' : '#e8dcc0'); }
    r(c, X + 3, Y + 1, 1, 1, '#f8e070'); r(c, X + 9, Y + 2, 1, 1, '#f8e070');
  },
  'banco-desenhista': (c, X, Y) => {
    r(c, X + 4, Y + 6, 8, 3, '#3a3a5a'); r(c, X + 5, Y + 9, 1, 7, '#2a2a3a'); r(c, X + 10, Y + 9, 1, 7, '#2a2a3a'); r(c, X + 4, Y + 13, 8, 1, '#2a2a3a');
  },
  'tinteiro-azul': (c, X, Y) => {
    r(c, X + 3, Y + 9, 10, 6, '#3a3a5a'); r(c, X + 5, Y + 6, 3, 4, '#2a4a9a'); r(c, X + 9, Y + 7, 3, 3, '#c8a040'); r(c, X + 6, Y, 1, 7, '#f0e8d8');
  },
  // ---- a escola de música
  'partituras-parede': (c, X, Y) => {
    for (let k = 0; k < 2; k++) { r(c, X + 1 + k * 7, Y - 6, 6, 10, '#e8dcc0'); for (let f = 0; f < 4; f++) r(c, X + 2 + k * 7, Y - 4 + f * 2, 4, 1, '#5a4a3a'); r(c, X + 3 + k * 7, Y - 3, 1, 1, '#1a1a1a'); }
  },
  'bancos-alunos': (c, X, Y) => {
    for (let k = 0; k < 2; k++) { r(c, X + 1 + k * 8, Y + 8, 6, 3, '#8a6440'); r(c, X + 2 + k * 8, Y + 11, 1, 5, '#5a3a1e'); r(c, X + 5 + k * 8, Y + 11, 1, 5, '#5a3a1e'); }
  },
  cimbalos: (c, X, Y) => {
    r(c, X + 7, Y + 4, 2, 12, '#6a4424'); r(c, X + 2, Y + 3, 12, 2, '#d8b040'); r(c, X + 4, Y + 2, 8, 1, '#f2c14e');
    r(c, X + 3, Y + 9, 4, 2, '#c8a040'); r(c, X + 9, Y + 9, 4, 2, '#c8a040');
  },
  // ---- o moinho
  'engrenagem-moinho': (c, X, Y) => {
    for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; r(c, X + 8 + Math.round(Math.cos(t) * 7) - 1, Y + 2 + Math.round(Math.sin(t) * 7) - 1, 3, 3, '#8a6440'); }
    r(c, X + 7, Y - 4, 2, 12, '#6a4424'); r(c, X + 2, Y + 1, 12, 2, '#6a4424'); r(c, X + 6, Y + 1, 4, 3, '#4a3020'); r(c, X + 7, Y + 9, 2, 7, '#5a3a1e');
  },
  'pedra-afiar-mo': (c, X, Y) => {
    r(c, X + 2, Y + 9, 12, 6, '#8a8a84'); r(c, X + 2, Y + 9, 12, 1, '#aaaaa4'); r(c, X + 6, Y + 5, 3, 5, '#6a4424'); r(c, X + 5, Y + 4, 6, 2, '#a8a8b0'); // o picão de picar a mó
  },
  'cesto-trigo': (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 7, '#a8844a'); for (let k = 0; k < 6; k++) { r(c, X + 3 + k * 2, Y + 1 + (k % 2), 1, 8, '#c8a860'); r(c, X + 2 + k * 2, Y + (k % 2), 3, 2, '#e8c870'); }
  },
  // ---- as Termas de Agripa
  'jarros-perfume': (c, X, Y) => {
    for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y + 7 - (k % 2) * 2, 4, 8, ['#c8a0d0', '#a0c8b0', '#e8c890'][k]!); r(c, X + 2 + k * 5, Y + 5 - (k % 2) * 2, 2, 2, '#8a6440'); }
  },
  'toalhas-termas': (c, X, Y) => {
    r(c, X + 1, Y + 6, 14, 9, '#8a6440'); for (let k = 0; k < 3; k++) r(c, X + 2, Y + 2 + k * 4, 12, 3, k % 2 ? '#e8e4dc' : '#c8d8e0');
  },
  'mosaico-golfinho': (c, X, Y) => {
    r(c, X, Y - 6, PX, 14, '#e4e0d4'); r(c, X, Y - 6, PX, 1, '#3a7a9a');
    r(c, X + 3, Y - 2, 9, 4, '#3a7a9a'); r(c, X + 11, Y - 4, 2, 3, '#3a7a9a'); r(c, X + 2, Y + 1, 3, 2, '#3a7a9a'); r(c, X + 5, Y - 1, 1, 1, '#ffffff');
    for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 5, 3, 1, '#3a7a9a');
  },
  // ---- os copistas
  'estante-copias': (c, X, Y) => {
    r(c, X, Y - 4, PX, 19, '#7a5030'); for (let f = 0; f < 3; f++) { r(c, X + 1, Y + 1 + f * 5, 14, 1, '#4a2a14'); for (let k = 0; k < 4; k++) r(c, X + 2 + k * 3, Y - 3 + f * 5, 3, 4, '#e8dcc0'); r(c, X + 2, Y - 2 + f * 5, 12, 1, '#a42a2a'); }
  },
  'lamparina-copista': (c, X, Y) => {
    r(c, X + 6, Y + 8, 4, 8, '#6a4424'); r(c, X + 4, Y + 6, 8, 3, '#b8683a'); r(c, X + 10, Y + 5, 2, 2, '#f8d060'); r(c, X + 6, Y + 2, 10, 10, 'rgba(248,208,96,0.15)');
  },
  // ---- a ínsula dos varais
  'varal-dentro': (c, X, Y) => {
    r(c, X, Y - 6, PX, 1, '#a89870'); for (let k = 0; k < 3; k++) r(c, X + 1 + k * 5, Y - 5, 4, 7 + (k % 2) * 2, ['#c84a3a', '#e8e0c8', '#4a6aa8'][k]!);
    r(c, X + 4, Y + 8, 8, 7, '#a8844a'); // o cesto embaixo
  },
  bercinho: (c, X, Y) => {
    r(c, X + 2, Y + 7, 12, 6, '#a87a4a'); r(c, X + 3, Y + 7, 10, 3, '#e8dcc8'); r(c, X + 4, Y + 6, 3, 2, '#f0e8d8');
    for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) r(c, X + 2 + i, Y + 13 + k + Math.round(Math.sin(i / 4)), 1, 1, '#6a4424');
  },
  // ---- a oficina dos canos
  'pilha-canos': (c, X, Y) => {
    for (let k = 0; k < 6; k++) { const x0 = X + 1 + (k % 3) * 5 + (k >= 3 ? 2 : 0); const y0 = Y + (k >= 3 ? 5 : 10); r(c, x0, y0, 4, 4, '#7a7a84'); r(c, x0 + 1, y0 + 1, 2, 2, '#2a2a30'); }
  },
  'ferramentas-encanador': (c, X, Y) => {
    r(c, X, Y - 6, PX, 1, '#3a2a1a'); r(c, X + 2, Y - 5, 3, 10, '#8a8a90'); r(c, X + 1, Y + 4, 5, 2, '#6a4424');
    r(c, X + 8, Y - 5, 2, 12, '#6a4424'); r(c, X + 7, Y - 5, 5, 3, '#8a8a90'); r(c, X + 12, Y - 4, 2, 8, '#c8a040');
  },
  // ---- as lentes do Pólio
  'cristais-brutos': (c, X, Y) => {
    r(c, X + 1, Y + 11, 14, 4, '#6a5a44'); for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 3, Y + 6 - (k % 2) * 2, 3, 6 + (k % 2) * 2, 'rgba(200,230,250,0.8)'); r(c, X + 2 + k * 3, Y + 6 - (k % 2) * 2, 1, 3, '#ffffff'); }
  },
  'lupa-pe': (c, X, Y) => {
    r(c, X + 7, Y + 4, 2, 11, '#a8803a'); r(c, X + 4, Y + 14, 8, 2, '#5a4a3a');
    for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; r(c, X + 8 + Math.round(Math.cos(t) * 5), Y - 1 + Math.round(Math.sin(t) * 5), 2, 2, '#c8a040'); }
    r(c, X + 5, Y - 4, 7, 7, 'rgba(200,230,250,0.6)');
  },
  // ---- as lamparinas
  'lamparina-pendurada': (c, X, Y) => {
    r(c, X + 7, Y - 8, 1, 10, '#6a6a70'); r(c, X + 3, Y + 2, 10, 4, '#b8683a'); r(c, X + 12, Y + 1, 2, 2, '#f8d060'); r(c, X + 2, Y - 2, 14, 12, 'rgba(248,208,96,0.12)');
    r(c, X + 4, Y + 9, 8, 6, '#8a6440'); // a caixa embaixo
  },
  'cesto-pavios': (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 7, '#a8844a'); for (let k = 0; k < 6; k++) r(c, X + 3 + k * 2, Y + 3 + (k % 3), 1, 6, '#f0e8d0');
  },
  'molde-lamparina': (c, X, Y) => {
    r(c, X + 1, Y + 6, 14, 9, '#8a7a6a'); r(c, X + 1, Y + 6, 14, 2, '#a89a8a'); r(c, X + 3, Y + 9, 7, 3, '#5a4a3a'); r(c, X + 10, Y + 10, 3, 1, '#5a4a3a');
  },

  // ======== a segunda leva: mais uma ou duas coisas em cada casa pequena ========
  'mapa-rotas-pombo': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 11, '#e8dcc0'); r(c, X + 1, Y + 1, 14, 1, '#8a6440'); for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 4 + (k % 2) * 3, 2, 1, '#a42a2a'); r(c, X + 4, Y + 5, 8, 1, '#5a4a3a'); r(c, X + 11, Y + 8, 2, 2, '#f0f0f0'); },
  'cesto-penas': (c, X, Y) => { r(c, X + 2, Y + 9, 12, 6, '#a8844a'); for (let k = 0; k < 5; k++) r(c, X + 3 + k * 2, Y + 4 + (k % 2), 2, 5, k % 2 ? '#e8e8e8' : '#a8a8b0'); },
  'jarros-agua-flor': (c, X, Y) => { for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y + 8, 4, 7, '#b8683a'); r(c, X + 2 + k * 5, Y + 2, 1, 6, '#4a7a34'); r(c, X + 1 + k * 5, Y + 1, 3, 3, ['#e85a7a', '#f2c14e', '#a868d0'][k]!); } },
  'cesto-petalas': (c, X, Y) => { r(c, X + 2, Y + 9, 12, 6, '#c8a060'); for (let k = 0; k < 7; k++) r(c, X + 3 + (k * 3) % 10, Y + 6 + (k % 3), 2, 2, k % 2 ? '#e85a7a' : '#f4a0b0'); },
  // 07/12: os das casas com planta (os que abrem de perto e os da casa romana)
  'caixa-imagens': (c, X, Y) => { r(c, X + 1, Y + 2, 14, 13, '#5a3a24'); r(c, X + 2, Y + 3, 9, 8, '#1a2a22'); r(c, X + 3, Y + 4, 7, 6, '#6ab08a'); r(c, X + 12, Y + 4, 2, 2, '#d8a838'); r(c, X + 12, Y + 8, 2, 2, '#d8a838'); r(c, X + 3, Y, 1, 2, '#d8a838'); r(c, X + 10, Y, 1, 2, '#d8a838'); },
  'comoda': (c, X, Y) => { r(c, X + 1, Y + 3, 14, 12, '#7a4e2a'); r(c, X + 1, Y + 3, 14, 1, '#9a6a3c'); for (let k = 0; k < 3; k++) { r(c, X + 2, Y + 5 + k * 3, 12, 2, '#8a5a32'); r(c, X + 7, Y + 5 + k * 3, 2, 1, '#e0b050'); } r(c, X + 2, Y + 15, 2, 1, '#3a2410'); r(c, X + 12, Y + 15, 2, 1, '#3a2410'); },
  'mesa-xadrez': (c, X, Y) => { r(c, X + 1, Y + 5, 14, 5, '#7a5a3a'); r(c, X + 2, Y + 10, 2, 5, '#5a3a1e'); r(c, X + 12, Y + 10, 2, 5, '#5a3a1e'); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) r(c, X + 2 + i * 2, Y + 6 + j * 2, 2, 2, (i + j) % 2 ? '#3a2414' : '#e8d8b0'); },
  'armario-comida': (c, X, Y) => { r(c, X + 2, Y + 1, 12, 15, '#9a7a52'); r(c, X + 3, Y + 3, 4, 12, '#86663e'); r(c, X + 9, Y + 3, 4, 12, '#86663e'); r(c, X + 4, Y + 4, 2, 1, '#5a4026'); r(c, X + 10, Y + 4, 2, 1, '#5a4026'); r(c, X + 7, Y + 8, 1, 2, '#e0b050'); r(c, X + 8, Y + 8, 1, 2, '#e0b050'); r(c, X + 9, Y - 1, 3, 2, '#b8683a'); },
  'despensa': (c, X, Y) => { r(c, X + 2, Y, 12, 16, '#8a6a44'); r(c, X + 3, Y + 3, 5, 12, '#7a5a36'); r(c, X + 9, Y + 3, 4, 12, '#7a5a36'); r(c, X + 7, Y + 8, 1, 2, '#e0b050'); r(c, X + 9, Y + 8, 1, 2, '#e0b050'); r(c, X + 3, Y, 3, 2, '#b8683a'); r(c, X + 8, Y, 2, 2, '#d8c8a0'); r(c, X + 11, Y, 2, 2, '#6a8a3a'); },
  'impluvio': (c, X, Y) => { r(c, X, Y + 4, 16, 12, '#c8bca8'); r(c, X + 2, Y + 6, 12, 8, '#3a7ab0'); r(c, X + 3, Y + 7, 5, 1, '#8ac0e8'); r(c, X + 9, Y + 11, 3, 1, '#8ac0e8'); },
  'larario': (c, X, Y) => { r(c, X + 3, Y + 1, 10, 13, '#d8c8a8'); r(c, X + 2, Y + 1, 12, 2, '#a83a2a'); r(c, X + 5, Y + 4, 6, 6, '#5a3a2a'); r(c, X + 7, Y + 6, 2, 3, '#f2c14e'); r(c, X + 7, Y + 5, 2, 1, '#ff8a3a'); r(c, X + 4, Y + 11, 8, 2, '#8a6440'); },
  'leito-mesa': (c, X, Y) => { r(c, X, Y + 7, 16, 6, '#7a4e2a'); r(c, X, Y + 6, 16, 3, '#a83a3a'); r(c, X, Y + 3, 3, 6, '#a83a3a'); r(c, X + 4, Y + 5, 4, 2, '#e8c860'); r(c, X + 1, Y + 13, 2, 3, '#4a2e18'); r(c, X + 13, Y + 13, 2, 3, '#4a2e18'); },
  'retrato-livia': (c, X, Y) => { r(c, X + 3, Y + 1, 10, 12, '#a8803a'); r(c, X + 4, Y + 2, 8, 10, '#d8c8a8'); r(c, X + 6, Y + 4, 4, 4, '#e8b890'); r(c, X + 5, Y + 3, 6, 2, '#6a3a1e'); r(c, X + 5, Y + 8, 6, 4, '#3a6a9a'); },
  'bau-livia': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 9, '#7a4a2a'); r(c, X + 1, Y + 6, 14, 3, '#8a5a3a'); r(c, X + 7, Y + 9, 2, 3, '#c8a040'); r(c, X + 2, Y + 4, 6, 2, '#e8dcc0'); },
  'ceu-augure': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 12, '#8ab0d0'); r(c, X + 1, Y + 1, 14, 1, '#5a4a3a'); r(c, X + 8, Y + 1, 1, 12, '#ffffff'); r(c, X + 1, Y + 7, 14, 1, '#ffffff'); r(c, X + 3, Y + 3, 3, 1, '#2a2a2a'); r(c, X + 4, Y + 2, 1, 1, '#2a2a2a'); r(c, X + 11, Y + 9, 3, 1, '#2a2a2a'); },
  'banco-augure': (c, X, Y) => { r(c, X + 1, Y + 7, 14, 3, '#8a7a6a'); r(c, X + 2, Y + 10, 2, 6, '#6a5a4a'); r(c, X + 12, Y + 10, 2, 6, '#6a5a4a'); r(c, X + 5, Y + 3, 6, 4, '#e8e0d0'); r(c, X + 6, Y + 2, 4, 1, '#a42a2a'); },
  'pendulo-sibila': (c, X, Y) => { r(c, X + 2, Y + 1, 12, 2, '#8a6440'); r(c, X + 8, Y + 3, 1, 8, '#c8a040'); r(c, X + 6, Y + 10, 5, 4, '#e8bc40'); r(c, X + 3, Y + 14, 10, 1, '#5a4a3a'); },
  'engrenagens-caixa': (c, X, Y) => { r(c, X + 1, Y + 8, 14, 7, '#6a5440'); for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 4, Y + 4 + (k % 2), 4, 4, '#c8a040'); r(c, X + 3 + k * 4, Y + 5 + (k % 2), 2, 2, '#6a5440'); } },
  'escada-pintor': (c, X, Y) => { r(c, X + 4, Y, 2, 16, '#8a6440'); r(c, X + 11, Y, 2, 16, '#8a6440'); for (let k = 0; k < 5; k++) r(c, X + 4, Y + 2 + k * 3, 9, 1, '#a87a4a'); r(c, X + 6, Y + 5, 3, 1, '#c84a3a'); r(c, X + 9, Y + 11, 2, 1, '#3a7a9a'); },
  'baldes-cal': (c, X, Y) => { for (let k = 0; k < 2; k++) { r(c, X + 1 + k * 7, Y + 7, 6, 8, '#8a6440'); r(c, X + 1 + k * 7, Y + 7, 6, 2, k ? '#e8e8e0' : '#c86a3a'); } r(c, X + 5, Y + 2, 1, 6, '#6a4424'); },
  'esbocos-chao': (c, X, Y) => { r(c, X + 1, Y + 9, 8, 6, '#e8dcc0'); r(c, X + 7, Y + 8, 8, 6, '#ece4d0'); r(c, X + 3, Y + 11, 4, 1, '#5a4a3a'); r(c, X + 9, Y + 10, 3, 2, '#a85a3a'); r(c, X + 12, Y + 12, 2, 1, '#4a7a34'); },
  'panelas-penduradas': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#4a3a2a'); for (let k = 0; k < 3; k++) { r(c, X + 3 + k * 4, Y + 2, 1, 3, '#4a3a2a'); r(c, X + 1 + k * 4, Y + 5 + (k % 2) * 2, 5, 5, k === 1 ? '#c8783a' : '#8a5a3a'); } },
  'cesto-legumes': (c, X, Y) => { r(c, X + 2, Y + 9, 12, 6, '#a8844a'); r(c, X + 3, Y + 6, 3, 3, '#e86a2a'); r(c, X + 7, Y + 5, 3, 4, '#6a9a3a'); r(c, X + 11, Y + 6, 2, 3, '#a83a5a'); r(c, X + 8, Y + 3, 1, 2, '#4a7a34'); },
  'escudo-guarda': (c, X, Y) => { r(c, X + 4, Y + 1, 8, 13, '#a83a2a'); r(c, X + 5, Y + 2, 6, 11, '#c84a3a'); r(c, X + 7, Y + 6, 2, 3, '#e8bc40'); r(c, X + 4, Y + 1, 8, 1, '#e8bc40'); r(c, X + 4, Y + 13, 8, 1, '#e8bc40'); },
  'balde-agua-guarda': (c, X, Y) => { r(c, X + 3, Y + 7, 7, 8, '#7a5a3a'); r(c, X + 3, Y + 7, 7, 2, '#4a8ac8'); r(c, X + 10, Y + 4, 4, 2, '#8a8a90'); r(c, X + 11, Y + 6, 2, 9, '#8a8a90'); },
  'sementes-saquinhos': (c, X, Y) => { r(c, X + 1, Y + 9, 14, 2, '#6a4424'); for (let k = 0; k < 4; k++) { r(c, X + 1 + k * 4, Y + 4, 3, 5, '#d8c8a0'); r(c, X + 1 + k * 4, Y + 3, 3, 1, ['#6a9a3a', '#c84a3a', '#f2c14e', '#8a5a3a'][k]!); } r(c, X + 2, Y + 11, 1, 5, '#6a4424'); r(c, X + 13, Y + 11, 1, 5, '#6a4424'); },
  'carrinho-terra': (c, X, Y) => { r(c, X + 2, Y + 6, 10, 6, '#8a6440'); r(c, X + 3, Y + 5, 8, 3, '#5a3a20'); r(c, X + 4, Y + 12, 4, 4, '#4a3a2a'); r(c, X + 12, Y + 8, 3, 1, '#6a4424'); },
  'velas-penduradas': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#6a4424'); for (let k = 0; k < 5; k++) r(c, X + 2 + k * 3, Y + 2, 2, 8 + (k % 2) * 3, '#f0e4c0'); },
  'tacho-cera': (c, X, Y) => { r(c, X + 3, Y + 12, 10, 3, '#5a5a5a'); r(c, X + 2, Y + 6, 12, 6, '#4a4a50'); r(c, X + 3, Y + 6, 10, 2, '#f0d890'); r(c, X + 5, Y + 13, 6, 2, '#e86a2a'); },
  'pes-barro-parede': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#6a4424'); r(c, X + 2, Y + 3, 4, 7, '#c8906a'); r(c, X + 2, Y + 9, 5, 2, '#c8906a'); r(c, X + 9, Y + 3, 5, 5, '#d0987a'); r(c, X + 10, Y + 8, 3, 3, '#d0987a'); },
  'forno-pequeno-barro': (c, X, Y) => { r(c, X + 2, Y + 5, 12, 10, '#a8683a'); r(c, X + 3, Y + 4, 10, 2, '#b8784a'); r(c, X + 6, Y + 9, 4, 5, '#2a1a0e'); r(c, X + 7, Y + 11, 2, 2, '#e86a2a'); },
  'espelho-termas': (c, X, Y) => { r(c, X + 4, Y + 1, 8, 10, '#a8803a'); r(c, X + 5, Y + 2, 6, 8, '#c8d8e0'); r(c, X + 6, Y + 3, 2, 3, '#ffffff'); r(c, X + 2, Y + 11, 12, 4, '#e8e0d0'); },
  'unguentos-termas': (c, X, Y) => { r(c, X + 1, Y + 9, 14, 6, '#e0d8c8'); for (let k = 0; k < 4; k++) r(c, X + 2 + k * 3, Y + 4 + (k % 2), 2, 5, ['#e8c890', '#a0c8b0', '#c8a0d0', '#f0e0a0'][k]!); },
  'sandalias-banho': (c, X, Y) => { for (let k = 0; k < 2; k++) { r(c, X + 2 + k * 6, Y + 8, 4, 7, '#a87a4a'); r(c, X + 2 + k * 6, Y + 9, 4, 1, '#5a3a1e'); } r(c, X + 13, Y + 6, 2, 9, '#c8d8e0'); },
  'capacete-auriga': (c, X, Y) => { r(c, X + 1, Y + 10, 14, 2, '#6a4424'); r(c, X + 4, Y + 4, 8, 6, '#c8a040'); r(c, X + 5, Y + 3, 6, 2, '#e8bc40'); r(c, X + 7, Y, 2, 3, '#c84a3a'); },
  'botas-auriga': (c, X, Y) => { for (let k = 0; k < 2; k++) { r(c, X + 2 + k * 6, Y + 5, 4, 9, '#7a4a2a'); r(c, X + 2 + k * 6, Y + 13, 6, 2, '#5a3a1e'); r(c, X + 2 + k * 6, Y + 7, 4, 1, '#c8a040'); } },
  'pao-pedra': (c, X, Y) => { r(c, X + 2, Y + 8, 12, 7, '#a8a090'); r(c, X + 2, Y + 8, 12, 1, '#c8c0b0'); r(c, X + 4, Y + 3, 8, 5, '#b8b0a0'); r(c, X + 5, Y + 4, 6, 1, '#8a8274'); },
  'lamparina-tumba': (c, X, Y) => { r(c, X + 4, Y + 10, 8, 5, '#8a8274'); r(c, X + 5, Y + 7, 6, 3, '#b8683a'); r(c, X + 10, Y + 6, 2, 2, '#f8d060'); },
  'lanterna-fossor': (c, X, Y) => { r(c, X + 7, Y + 1, 2, 3, '#4a4a40'); r(c, X + 5, Y + 4, 6, 8, '#4a4a40'); r(c, X + 6, Y + 5, 4, 6, '#f8c050'); r(c, X + 4, Y + 12, 8, 2, '#3a3a30'); },
  'picareta-fossor': (c, X, Y) => { r(c, X + 7, Y + 3, 2, 12, '#6a4424'); r(c, X + 2, Y + 3, 12, 2, '#8a8a90'); r(c, X + 1, Y + 4, 2, 2, '#8a8a90'); r(c, X + 13, Y + 4, 2, 2, '#8a8a90'); },
  'alvo-palha': (c, X, Y) => { for (let yy = -6; yy <= 6; yy++) { const m = Math.round(Math.sqrt(36 - yy * yy)); r(c, X + 8 - m, Y + 7 + yy, m * 2, 1, Math.abs(yy) < 2 ? '#c84a3a' : Math.abs(yy) < 4 ? '#f0e8d0' : '#c8a860'); } r(c, X + 10, Y + 5, 4, 1, '#6a4424'); },
  'penas-flecha': (c, X, Y) => { r(c, X + 2, Y + 9, 12, 6, '#8a6440'); for (let k = 0; k < 5; k++) r(c, X + 3 + k * 2, Y + 5 + (k % 2), 2, 4, k % 2 ? '#e8e8e8' : '#3a3a3a'); },
  'jarros-fuligem': (c, X, Y) => { for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y + 6, 4, 9, '#2a2a2a'); r(c, X + 1 + k * 5, Y + 5, 4, 1, '#5a5a5a'); } },
  'penas-escrever': (c, X, Y) => { r(c, X + 4, Y + 9, 8, 6, '#6a5440'); for (let k = 0; k < 4; k++) r(c, X + 5 + k * 2, Y + 1 + (k % 2), 1, 9, '#f0f0f0'); r(c, X + 6, Y + 10, 4, 2, '#1a1a2a'); },
  'redes-votivas': (c, X, Y) => { r(c, X + 1, Y + 2, 14, 12, 'rgba(160,140,100,0.5)'); for (let k = 0; k < 5; k++) { r(c, X + 1 + k * 3, Y + 2, 1, 12, '#a89870'); r(c, X + 1, Y + 2 + k * 3, 14, 1, '#a89870'); } r(c, X + 6, Y + 7, 4, 3, '#3a7a9a'); },
  'lampada-portuno': (c, X, Y) => { r(c, X + 7, Y + 4, 2, 11, '#a8803a'); r(c, X + 4, Y + 14, 8, 2, '#8a6a3a'); r(c, X + 4, Y + 2, 8, 3, '#c8a040'); r(c, X + 6, Y - 1, 4, 3, '#f8d060'); },
  'boia-cortica': (c, X, Y) => { for (let yy = -5; yy <= 5; yy++) { const m = Math.round(Math.sqrt(25 - yy * yy)); r(c, X + 8 - m, Y + 9 + yy, m * 2, 1, Math.abs(yy) < 2 ? 'rgba(0,0,0,0)' : '#c8784a'); } r(c, X + 6, Y + 8, 4, 2, '#5a3a20'); },
  'lanterna-barco': (c, X, Y) => { r(c, X + 1, Y + 2, 14, 1, '#6a4424'); r(c, X + 7, Y + 3, 1, 3, '#4a4a40'); r(c, X + 5, Y + 6, 6, 7, '#4a4a40'); r(c, X + 6, Y + 7, 4, 5, '#f8a040'); },
  'frascos-remedio': (c, X, Y) => { r(c, X + 1, Y + 10, 14, 2, '#6a4424'); r(c, X + 1, Y + 4, 14, 1, '#6a4424'); for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 3, Y + 6, 2, 4, ['#6a9a5a', '#a85a5a', '#5a7aa8', '#c8a050'][k]!); r(c, X + 2 + k * 3, Y + 1, 2, 3, '#d8d0c0'); } },
  'bacia-curas': (c, X, Y) => { r(c, X + 2, Y + 9, 12, 6, '#d8d0c0'); r(c, X + 3, Y + 9, 10, 2, '#9ac8b8'); r(c, X + 5, Y + 6, 6, 3, '#e8e4dc'); },
  // ======== a terceira leva ========
  'rosas-secando': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#6a4424'); for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 4, Y + 2, 1, 6, '#4a6a34'); r(c, X + 1 + k * 4, Y + 8, 3, 3, k % 2 ? '#a83a4a' : '#c85a6a'); } },
  'pilao-perfume': (c, X, Y) => { r(c, X + 4, Y + 8, 8, 7, '#e0d8c8'); r(c, X + 5, Y + 8, 6, 2, '#c85a8a'); r(c, X + 9, Y + 2, 2, 7, '#a89a8a'); },
  'moedas-cunho': (c, X, Y) => { r(c, X + 1, Y + 9, 14, 6, '#5a4a3a'); r(c, X + 3, Y + 3, 4, 6, '#6a6a74'); for (let k = 0; k < 4; k++) r(c, X + 8 + (k % 2) * 3, Y + 5 + Math.floor(k / 2) * 2, 2, 2, '#c87a3a'); },
  'carvao-bronze': (c, X, Y) => { r(c, X + 2, Y + 9, 12, 6, '#5a4a3a'); for (let k = 0; k < 6; k++) r(c, X + 3 + (k % 3) * 3, Y + 6 + Math.floor(k / 3) * 2, 3, 2, k === 4 ? '#e86a2a' : '#2a2a2a'); },
  'sabao-cinza': (c, X, Y) => { r(c, X + 1, Y + 10, 14, 2, '#6a4424'); for (let k = 0; k < 3; k++) r(c, X + 2 + k * 5, Y + 6, 4, 4, ['#d8d0b8', '#c8c0a8', '#e8e0c8'][k]!); r(c, X + 3, Y + 12, 1, 4, '#6a4424'); r(c, X + 12, Y + 12, 1, 4, '#6a4424'); },
  'varal-lencois': (c, X, Y) => { r(c, X + 1, Y, 1, 16, '#6a4424'); r(c, X + 14, Y, 1, 16, '#6a4424'); r(c, X + 1, Y + 1, 14, 1, '#a89870'); r(c, X + 2, Y + 2, 6, 10, '#f0ece4'); r(c, X + 8, Y + 2, 6, 8, '#d8e4ec'); },
  'sandalias-parede': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#6a4424'); for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y + 3, 3, 8, '#a87a4a'); r(c, X + 2 + k * 5, Y + 5, 3, 1, '#5a3a1e'); r(c, X + 2 + k * 5, Y + 8, 3, 1, '#5a3a1e'); } },
  'banco-couro': (c, X, Y) => { r(c, X + 1, Y + 7, 14, 3, '#7a5a3a'); r(c, X + 2, Y + 10, 2, 6, '#5a3a1e'); r(c, X + 12, Y + 10, 2, 6, '#5a3a1e'); r(c, X + 4, Y + 4, 8, 3, '#a8784a'); },
  'ferraduras-parede': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#3a2a1a'); for (let k = 0; k < 3; k++) { const x = X + 2 + k * 5; r(c, x, Y + 3, 1, 6, '#6a6a74'); r(c, x + 3, Y + 3, 1, 6, '#6a6a74'); r(c, x, Y + 8, 4, 1, '#6a6a74'); } },
  'carvao-ferraria': (c, X, Y) => { r(c, X + 2, Y + 7, 12, 8, '#4a3a2a'); r(c, X + 3, Y + 5, 10, 3, '#1a1a1a'); r(c, X + 5, Y + 4, 3, 2, '#2a2a2a'); r(c, X + 9, Y + 6, 2, 1, '#e86a2a'); },
  'paes-prateleira': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 1, '#6a4424'); r(c, X + 1, Y + 12, 14, 1, '#6a4424'); for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y + 2, 4, 4, '#c8883a'); r(c, X + 2 + k * 5, Y + 8, 4, 4, '#b8783a'); r(c, X + 3 + k * 5, Y + 3, 2, 1, '#e8a85a'); } },
  'lenha-padaria': (c, X, Y) => { for (let k = 0; k < 6; k++) { r(c, X + 2 + (k % 3) * 4, Y + 11 - Math.floor(k / 3) * 4, 4, 4, '#8a5a30'); r(c, X + 3 + (k % 3) * 4, Y + 12 - Math.floor(k / 3) * 4, 2, 2, '#c8a070'); } },
  'lampadas-barro': (c, X, Y) => { r(c, X + 1, Y + 8, 14, 1, '#6a4424'); for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y + 5, 4, 3, '#b8683a'); r(c, X + 5 + k * 5, Y + 5, 1, 1, '#a85a30'); } r(c, X + 1, Y + 13, 14, 1, '#6a4424'); r(c, X + 4, Y + 10, 8, 3, '#c8784a'); },
  'jarra-agua-oleiro': (c, X, Y) => { r(c, X + 4, Y + 5, 8, 10, '#a85a30'); r(c, X + 5, Y + 3, 6, 2, '#b8683a'); r(c, X + 5, Y + 4, 6, 1, '#4a8ac8'); r(c, X + 12, Y + 7, 2, 4, '#a85a30'); },
  'tesouras-parede': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#3a2a1a'); r(c, X + 3, Y + 2, 2, 8, '#b8b8c0'); r(c, X + 6, Y + 2, 2, 8, '#b8b8c0'); r(c, X + 3, Y + 9, 5, 2, '#6a4424'); r(c, X + 10, Y + 2, 3, 10, '#d8d0c0'); r(c, X + 10, Y + 2, 3, 2, '#6a4424'); },
  'toalhas-barbeiro': (c, X, Y) => { r(c, X + 2, Y + 7, 12, 8, '#8a6440'); r(c, X + 3, Y + 4, 10, 3, '#f0ece4'); r(c, X + 3, Y + 1, 10, 3, '#e4e8f0'); },
  'rolos-fio': (c, X, Y) => { r(c, X + 1, Y + 11, 14, 1, '#6a4424'); for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y + 5, 4, 6, '#c87a3a'); r(c, X + 3 + k * 5, Y + 7, 2, 2, '#4a3020'); } },
  'caixa-ferramentas-fio': (c, X, Y) => { r(c, X + 1, Y + 8, 14, 7, '#6a5440'); r(c, X + 3, Y + 4, 2, 5, '#8a8a90'); r(c, X + 7, Y + 5, 5, 3, '#c87a3a'); r(c, X + 7, Y + 2, 1, 6, '#6a4424'); },
  'panos-remendo': (c, X, Y) => { r(c, X + 2, Y + 2, 12, 11, '#a89a7a'); r(c, X + 3, Y + 3, 4, 4, '#c84a3a'); r(c, X + 8, Y + 5, 5, 3, '#4a6aa8'); r(c, X + 4, Y + 8, 6, 4, '#6a9a4a'); },
  'balde-goteira': (c, X, Y) => { r(c, X + 4, Y + 8, 8, 7, '#6a5a4a'); r(c, X + 4, Y + 8, 8, 2, '#4a8ac8'); r(c, X + 7, Y + 2, 2, 2, '#6aaad8'); r(c, X + 8, Y + 5, 1, 1, '#6aaad8'); },
  'raizes-penduradas': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#6a4424'); for (let k = 0; k < 5; k++) { r(c, X + 2 + k * 3, Y + 2, 1, 3, '#a89870'); r(c, X + 1 + k * 3, Y + 5, 3, 6 + (k % 2) * 2, k % 2 ? '#a87a4a' : '#c8a070'); } },
  'cesto-cogumelos': (c, X, Y) => { r(c, X + 2, Y + 9, 12, 6, '#a8844a'); for (let k = 0; k < 4; k++) { r(c, X + 3 + k * 3, Y + 5, 3, 2, '#c8a080'); r(c, X + 4 + k * 3, Y + 7, 1, 2, '#e8dcc8'); } },
  'serrotes-parede': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#3a2a1a'); r(c, X + 2, Y + 3, 10, 3, '#b8b8c0'); for (let k = 0; k < 5; k++) r(c, X + 2 + k * 2, Y + 6, 1, 1, '#8a8a90'); r(c, X + 12, Y + 3, 3, 3, '#6a4424'); r(c, X + 3, Y + 9, 2, 6, '#6a4424'); r(c, X + 2, Y + 8, 4, 2, '#8a8a90'); },
  'cola-quente': (c, X, Y) => { r(c, X + 3, Y + 12, 10, 3, '#5a5a5a'); r(c, X + 4, Y + 6, 8, 6, '#3a3a40'); r(c, X + 5, Y + 6, 6, 2, '#a8783a'); r(c, X + 8, Y + 1, 1, 6, '#6a4424'); r(c, X + 6, Y + 13, 4, 1, '#e86a2a'); },
  'quadrinhos-coliseu': (c, X, Y) => { for (let k = 0; k < 2; k++) { r(c, X + 1 + k * 7, Y + 3, 6, 6, '#8a6440'); r(c, X + 2 + k * 7, Y + 4, 4, 4, k ? '#e8b060' : '#8ab0d0'); } r(c, X + 3, Y + 5, 1, 2, '#e8e0d0'); r(c, X + 10, Y + 5, 2, 2, '#c84a3a'); },
  'caixa-lembrancas': (c, X, Y) => { r(c, X + 2, Y + 8, 12, 7, '#a87a4a'); for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 5, 2, 3, ['#c84a3a', '#e8bc40', '#4a6aa8', '#6a9a4a'][k]!); },
  'tabela-corridas': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 12, '#3a3a34'); for (let k = 0; k < 4; k++) { r(c, X + 2, Y + 3 + k * 2, 2, 1, ['#3a8a3a', '#3a6ac8', '#c84a3a', '#e8e0d0'][k]!); r(c, X + 5, Y + 3 + k * 2, 3 + k * 2, 1, '#e8e4d8'); } },
  'dados-ossos': (c, X, Y) => { r(c, X + 3, Y + 9, 10, 6, '#6a4424'); r(c, X + 4, Y + 6, 3, 3, '#f0e8d8'); r(c, X + 9, Y + 7, 3, 3, '#f0e8d8'); r(c, X + 5, Y + 7, 1, 1, '#1a1a1a'); r(c, X + 10, Y + 8, 1, 1, '#1a1a1a'); },
  'trombeta-parede': (c, X, Y) => { r(c, X + 1, Y + 6, 10, 2, '#c8a040'); r(c, X + 11, Y + 3, 4, 8, '#e8bc40'); r(c, X + 2, Y + 8, 2, 2, '#a8803a'); r(c, X + 4, Y + 10, 6, 3, '#a42a2a'); },
  'rolos-anuncios': (c, X, Y) => { r(c, X + 2, Y + 9, 12, 6, '#8a6440'); for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 4 + (k % 2), 2, 6, '#e8dcc0'); r(c, X + 3, Y + 6, 11, 1, '#a42a2a'); },
  'tecidos-coloridos': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#6a4424'); for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 2, 3, 10 - (k % 2) * 2, ['#c84a8a', '#4a8ac8', '#e8bc40', '#6aaa5a'][k]!); },
  'agulhas-almofada': (c, X, Y) => { r(c, X + 3, Y + 8, 10, 7, '#c8a060'); r(c, X + 5, Y + 6, 6, 3, '#c84a3a'); r(c, X + 6, Y + 3, 1, 4, '#d8d8e0'); r(c, X + 9, Y + 2, 1, 5, '#d8d8e0'); },
  'guirlanda-parede': (c, X, Y) => { for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; r(c, X + 7 + Math.round(Math.cos(t) * 5), Y + 7 + Math.round(Math.sin(t) * 5), 3, 2, a % 3 ? '#4a7a3a' : '#e8e0f0'); } r(c, X + 7, Y + 12, 2, 3, '#7a3a8a'); },
  'velas-mortos': (c, X, Y) => { r(c, X + 2, Y + 12, 12, 3, '#8a8274'); for (let k = 0; k < 3; k++) { r(c, X + 3 + k * 4, Y + 5 + (k % 2) * 2, 2, 7 - (k % 2) * 2, '#f0e4c0'); r(c, X + 3 + k * 4, Y + 3 + (k % 2) * 2, 2, 2, '#f8c050'); } },
  'chaves-quartos': (c, X, Y) => { r(c, X + 1, Y + 2, 14, 9, '#6a4424'); for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 3, Y + 3, 1, 1, '#c8a040'); r(c, X + 2 + k * 3, Y + 4, 2, 4, k === 2 ? '#3a2a1a' : '#c8a040'); } },
  'malas-viajantes': (c, X, Y) => { r(c, X + 1, Y + 8, 9, 7, '#7a4a2a'); r(c, X + 7, Y + 4, 8, 5, '#5a6a3a'); r(c, X + 4, Y + 7, 3, 1, '#c8a040'); r(c, X + 10, Y + 3, 2, 1, '#3a2a1a'); },
  'pratos-barro': (c, X, Y) => { r(c, X + 1, Y + 9, 14, 1, '#6a4424'); for (let k = 0; k < 4; k++) r(c, X + 2 + k * 3, Y + 3, 3, 6, '#b8683a'); r(c, X + 2, Y + 11, 12, 4, '#c8784a'); },
  'pao-cesto-refeitorio': (c, X, Y) => { r(c, X + 2, Y + 9, 12, 6, '#a8844a'); for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 6 - (k % 2), 3, 3, '#c8883a'); },
  'escudo-brutus': (c, X, Y) => { r(c, X + 3, Y + 1, 10, 13, '#6a2a2a'); r(c, X + 4, Y + 2, 8, 11, '#8a3a2a'); r(c, X + 7, Y + 2, 2, 11, '#c8a040'); r(c, X + 4, Y + 7, 8, 1, '#c8a040'); },
  'armadura-brutus': (c, X, Y) => { r(c, X + 7, Y + 12, 2, 4, '#5a4a3a'); r(c, X + 4, Y + 3, 8, 9, '#8a8a94'); r(c, X + 5, Y - 2, 6, 5, '#9a9aa4'); r(c, X + 7, Y - 5, 2, 3, '#a42a2a'); r(c, X + 5, Y + 6, 6, 1, '#6a6a74'); },
  'sementes-aves': (c, X, Y) => { r(c, X + 2, Y + 8, 12, 7, '#d8c8a0'); r(c, X + 3, Y + 6, 10, 3, '#c8a860'); for (let k = 0; k < 5; k++) r(c, X + 4 + k * 2, Y + 7, 1, 1, '#6a4424'); },
  'ninho-palha': (c, X, Y) => { r(c, X + 2, Y + 9, 12, 5, '#c8a060'); r(c, X + 4, Y + 8, 8, 3, '#8a6a3a'); r(c, X + 5, Y + 7, 2, 2, '#f0ece4'); r(c, X + 8, Y + 7, 2, 2, '#e8e0f0'); },
  'chicotes-bigas': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#3a2a1a'); for (let k = 0; k < 3; k++) { r(c, X + 3 + k * 4, Y + 2, 1, 5, '#6a4424'); for (let i = 0; i < 6; i++) r(c, X + 3 + k * 4 + Math.round(Math.sin(i) * 1), Y + 7 + i, 1, 1, '#3a2a1a'); } },
  'graxa-rodas': (c, X, Y) => { r(c, X + 4, Y + 7, 8, 8, '#4a4a40'); r(c, X + 4, Y + 7, 8, 2, '#1a1a14'); r(c, X + 11, Y + 3, 1, 6, '#6a4424'); },
  'escudo-azul': (c, X, Y) => { for (let yy = -6; yy <= 6; yy++) { const m = Math.round(Math.sqrt(36 - yy * yy)); r(c, X + 8 - m, Y + 7 + yy, m * 2, 1, Math.abs(yy) < 2 ? '#e8e0d0' : '#2a5aa8'); } },
  'canecas-azuis': (c, X, Y) => { r(c, X + 1, Y + 10, 14, 5, '#5a4a3a'); for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 4, Y + 5, 3, 5, '#3a6ac8'); r(c, X + 5 + k * 4, Y + 6, 1, 2, '#3a6ac8'); } },
  'serpentes-bronze': (c, X, Y) => { r(c, X + 7, Y + 2, 2, 13, '#8a6440'); for (let i = 0; i < 10; i++) r(c, X + 6 + Math.round(Math.sin(i * 0.9) * 3), Y + 3 + i, 2, 1, '#c8a040'); r(c, X + 4, Y + 14, 8, 2, '#a8a090'); },
  'ex-voto-cura': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#6a4424'); r(c, X + 2, Y + 3, 3, 8, '#c8906a'); r(c, X + 7, Y + 3, 4, 4, '#c8906a'); r(c, X + 12, Y + 3, 2, 6, '#c8906a'); r(c, X + 7, Y + 8, 4, 3, '#d0987a'); },
  'bacia-sagrada': (c, X, Y) => { r(c, X + 6, Y + 10, 4, 5, '#d8d0c0'); r(c, X + 2, Y + 6, 12, 4, '#e8e0d0'); r(c, X + 3, Y + 6, 10, 2, '#6aaad8'); },
  'quadro-vinhos': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 11, '#2a2a24'); for (let k = 0; k < 4; k++) { r(c, X + 3, Y + 3 + k * 2, 6, 1, '#e8e4d8'); r(c, X + 11, Y + 3 + k * 2, 2, 1, '#e8bc40'); } },
  'barril-pequeno-tras': (c, X, Y) => { r(c, X + 3, Y + 5, 10, 10, '#8a5a30'); r(c, X + 3, Y + 7, 10, 1, '#4a4a50'); r(c, X + 3, Y + 12, 10, 1, '#4a4a50'); r(c, X + 7, Y + 9, 2, 2, '#4a2a14'); },
  'gato-taberna': (c, X, Y) => { r(c, X + 2, Y + 10, 12, 4, '#7a5a3a'); r(c, X + 3, Y + 8, 9, 4, '#c8883a'); r(c, X + 11, Y + 6, 4, 4, '#c8883a'); r(c, X + 11, Y + 5, 1, 1, '#c8883a'); r(c, X + 14, Y + 5, 1, 1, '#c8883a'); r(c, X + 1, Y + 10, 3, 1, '#c8883a'); r(c, X + 12, Y + 8, 1, 1, '#2a1a0e'); },
  // ---- as Termas: o vestiário
  'nichos-roupa': (c, X, Y) => { r(c, X + 1, Y - 2, 14, 16, '#d8d0c0'); for (let k = 0; k < 4; k++) { r(c, X + 2 + (k % 2) * 7, Y + (k >> 1) * 7, 5, 5, '#5a4a3a'); r(c, X + 2 + (k % 2) * 7, Y + 3 + (k >> 1) * 7, 5, 2, ['#f0ece0', '#a43a3a', '#4a7a9a', '#c8a040'][k] as string); } },
  'banco-vestiario': (c, X, Y) => { r(c, X + 1, Y + 7, 14, 4, '#e8e2d4'); r(c, X + 2, Y + 11, 2, 4, '#b8b0a0'); r(c, X + 12, Y + 11, 2, 4, '#b8b0a0'); r(c, X + 5, Y + 5, 6, 2, '#f0ece0'); },
  'cesto-esquecidos': (c, X, Y) => { r(c, X + 3, Y + 7, 10, 8, '#a8844a'); r(c, X + 3, Y + 7, 10, 1, '#6a4a2a'); r(c, X + 4, Y + 4, 5, 4, '#f4f0e8'); r(c, X + 9, Y + 5, 3, 3, '#8a5a34'); r(c, X + 6, Y + 3, 3, 2, '#e8dcc0'); },
  'ganchos-toalha': (c, X, Y) => { r(c, X + 1, Y + 2, 14, 1, '#5a4a3a'); for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y + 3, 1, 2, '#3a2a1a'); r(c, X + 1 + k * 5, Y + 5, 4, 8, k === 1 ? '#d8e4ec' : '#f0ece0'); } },
  'sandalias-fila': (c, X, Y) => { for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y + 9, 4, 6, '#8a5a34'); r(c, X + 2 + k * 5, Y + 10, 2, 1, '#5a3a1e'); } },
  'espelho-vestiario': (c, X, Y) => { r(c, X + 7, Y + 9, 2, 6, '#6a4a2a'); r(c, X + 3, Y + 1, 10, 9, '#8a6a2a'); r(c, X + 4, Y + 2, 8, 7, '#d8b860'); r(c, X + 5, Y + 3, 2, 3, '#f4e4a0'); },
  // ---- os óleos da Flávia
  'prateleira-vidrinhos': (c, X, Y) => { r(c, X + 1, Y - 2, 14, 16, '#6a4a2a'); for (let k = 0; k < 3; k++) { r(c, X + 1, Y + 3 + k * 5, 14, 1, '#4a2a14'); for (let j = 0; j < 4; j++) r(c, X + 2 + j * 3, Y + k * 5, 2, 3, ['#c84a6a', '#e0b040', '#5a8ac8', '#8ac86a', '#b86ac8'][(j + k) % 5] as string); } },
  'jarras-flavia': (c, X, Y) => { for (let k = 0; k < 2; k++) { r(c, X + 2 + k * 7, Y + 5, 5, 10, '#c87a4a'); r(c, X + 3 + k * 7, Y + 3, 3, 2, '#a85a2a'); r(c, X + 3 + k * 7, Y + 8, 3, 2, k ? '#e0b040' : '#9a5a7a'); } },
  'alambique-flavia': (c, X, Y) => { r(c, X + 2, Y + 8, 7, 7, '#b8743a'); r(c, X + 4, Y + 4, 3, 4, '#c8843a'); r(c, X + 6, Y + 4, 7, 1, '#c8843a'); r(c, X + 12, Y + 4, 1, 7, '#c8843a'); r(c, X + 11, Y + 11, 3, 4, '#a8d8e8'); r(c, X + 3, Y + 15, 5, 1, '#e05a1a'); },
  'ramos-secando': (c, X, Y) => { r(c, X + 1, Y + 2, 14, 1, '#5a4a3a'); for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 4, Y + 3, 1, 6, '#4a7a3a'); r(c, X + 1 + k * 4, Y + 8, 3, 3, k % 2 ? '#c83a4a' : '#b86ac8'); } },
  'frascos-cores': (c, X, Y) => { r(c, X + 1, Y + 12, 14, 3, '#6a4a2a'); for (let k = 0; k < 5; k++) r(c, X + 2 + k * 3, Y + 7 - (k % 2) * 2, 2, 5 + (k % 2) * 2, ['#c84a6a', '#e0b040', '#5a8ac8', '#8ac86a', '#b86ac8'][k] as string); },
  'pote-mirra': (c, X, Y) => { r(c, X + 4, Y + 6, 8, 9, '#e8dcc0'); r(c, X + 5, Y + 4, 6, 2, '#c8b890'); r(c, X + 6, Y + 1, 1, 3, 'rgba(240,240,250,0.6)'); r(c, X + 9, Y + 0, 1, 3, 'rgba(240,240,250,0.5)'); },
  // ---- a massagem do Tício
  'maca-ticio': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 5, '#8a6440'); r(c, X + 1, Y + 5, 14, 2, '#f0ece0'); r(c, X + 2, Y + 11, 2, 4, '#5a3a1e'); r(c, X + 12, Y + 11, 2, 4, '#5a3a1e'); },
  'braseiro-pedras': (c, X, Y) => { r(c, X + 3, Y + 9, 10, 6, '#5a5a5e'); r(c, X + 4, Y + 7, 8, 3, '#e05a1a'); for (let k = 0; k < 3; k++) r(c, X + 4 + k * 3, Y + 6, 2, 2, '#3a3a3e'); },
  'pedras-quentes': (c, X, Y) => { r(c, X + 2, Y + 4, 12, 9, '#c8b890'); for (let k = 0; k < 4; k++) r(c, X + 3 + (k % 2) * 5, Y + 5 + (k >> 1) * 4, 4, 3, '#3a3a3e'); },
  'toalhas-mornas': (c, X, Y) => { for (let k = 0; k < 3; k++) r(c, X + 3, Y + 12 - k * 3, 10, 3, k % 2 ? '#d8e4ec' : '#f0ece0'); r(c, X + 6, Y + 1, 1, 3, 'rgba(240,240,250,0.6)'); },
  // ---- a taberna do vapor
  'anforas-vapor': (c, X, Y) => { for (let k = 0; k < 2; k++) { r(c, X + 2 + k * 7, Y + 2, 5, 12, '#b8643a'); r(c, X + 3 + k * 7, Y, 3, 2, '#985030'); r(c, X + 3 + k * 7, Y + 14, 3, 2, '#985030'); } },
  'balcao-vapor': (c, X, Y) => { r(c, X, Y + 5, 16, 10, '#7a5a3a'); r(c, X, Y + 4, 16, 2, '#e8e2d4'); r(c, X + 3, Y + 1, 4, 4, '#c87a4a'); r(c, X + 10, Y + 2, 3, 3, '#5a5a62'); },
  'mesa-dados-vapor': (c, X, Y) => { r(c, X + 1, Y + 5, 14, 6, '#8a6440'); r(c, X + 2, Y + 11, 2, 4, '#5a3a1e'); r(c, X + 12, Y + 11, 2, 4, '#5a3a1e'); r(c, X + 4, Y + 6, 3, 3, '#f0ece0'); r(c, X + 9, Y + 7, 3, 3, '#f0ece0'); r(c, X + 5, Y + 7, 1, 1, '#1a1410'); r(c, X + 10, Y + 8, 1, 1, '#1a1410'); },
  'lousa-vapor': (c, X, Y) => { r(c, X + 2, Y + 1, 12, 10, '#2a2a24'); for (let k = 0; k < 3; k++) r(c, X + 4, Y + 3 + k * 3, 8 - k * 2, 1, '#e8e4d8'); },
  'barrilete-vapor': (c, X, Y) => { r(c, X + 3, Y + 6, 10, 9, '#7a4a2a'); r(c, X + 3, Y + 8, 10, 1, '#3a3a3a'); r(c, X + 3, Y + 12, 10, 1, '#3a3a3a'); r(c, X + 7, Y + 10, 2, 2, '#c8a040'); },
  // ---- o Tabulário da Lei
  'armario-leis': (c, X, Y) => { r(c, X, Y - 4, 16, 18, '#5a4a3a'); r(c, X + 1, Y - 3, 14, 16, '#3a2a1a'); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { r(c, X + 2 + j * 4, Y - 2 + k * 4, 3, 3, '#c8a868'); r(c, X + 3 + j * 4, Y - 1 + k * 4, 1, 1, '#5a4a3a'); } },
  'tabuas-bronze': (c, X, Y) => { r(c, X + 2, Y - 2, 12, 15, '#9a6a2a'); r(c, X + 3, Y - 1, 10, 13, '#c8943a'); for (let k = 0; k < 5; k++) r(c, X + 4, Y + 1 + k * 2, 8 - (k % 2) * 3, 1, '#6a4a1e'); },
  'mesa-registro': (c, X, Y) => { r(c, X, Y + 5, 16, 6, '#6a4a2a'); pernas(c, X, Y); r(c, X + 2, Y + 3, 6, 3, '#e8dcc0'); r(c, X + 10, Y + 2, 2, 4, '#1a1410'); r(c, X + 11, Y, 1, 3, '#e8e4d8'); },
  'balanca-lei': (c, X, Y) => { r(c, X + 7, Y + 2, 2, 12, '#8a8a92'); r(c, X + 2, Y + 3, 12, 1, '#8a8a92'); r(c, X + 1, Y + 7, 5, 2, '#c8a040'); r(c, X + 10, Y + 6, 5, 2, '#c8a040'); r(c, X + 4, Y + 14, 8, 2, '#5a5a64'); },
  'gaveta-lacrada': (c, X, Y) => { r(c, X + 1, Y + 4, 14, 11, '#8a6a2a'); r(c, X + 2, Y + 5, 12, 9, '#b8843a'); for (let k = 0; k < 3; k++) r(c, X + 3 + k * 4, Y + 8, 2, 3, '#3a3a3e'); },
  // ---- a casa do escrivão
  'estante-tabuinhas': (c, X, Y) => { r(c, X + 1, Y - 3, 14, 17, '#6a4a2a'); for (let k = 0; k < 4; k++) { r(c, X + 1, Y + k * 4, 14, 1, '#4a2a14'); for (let j = 0; j < 3; j++) r(c, X + 2 + j * 4, Y - 2 + k * 4, 3, 2, '#e0c888'); } },
  'cama-escrivao': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 7, '#7a5a3a'); r(c, X + 2, Y + 5, 12, 5, '#a8a0b0'); r(c, X + 2, Y + 5, 4, 3, '#e8e4dc'); pernas(c, X, Y); },
  'mesa-cera': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 5, '#7a5a3a'); pernas(c, X, Y); for (let k = 0; k < 3; k++) r(c, X + 2 + k * 4, Y + 3, 3, 4, '#c8a868'); r(c, X + 13, Y + 1, 1, 5, '#2a1a0e'); },
  'lampiao-escrivao': (c, X, Y) => { r(c, X + 7, Y + 5, 2, 10, '#5a4a3a'); r(c, X + 5, Y + 2, 6, 4, '#8a6a3a'); r(c, X + 6, Y + 3, 4, 2, '#f0c040'); r(c, X + 4, Y + 14, 8, 2, '#3a2a1a'); },
  // ---- a oficina das engrenagens
  'parede-engrenagens': (c, X, Y) => { r(c, X, Y - 3, 16, 14, '#6a5a4a'); for (const [cx, cy, rr] of [[5, 2, 4], [11, 6, 3], [12, -1, 2]] as const) { r(c, X + cx - rr - 1, Y + cy - rr, rr * 2 + 2, rr * 2, '#a8742a'); r(c, X + cx - rr, Y + cy - rr - 1, rr * 2, rr * 2 + 2, '#a8742a'); r(c, X + cx - 1, Y + cy - 1, 2, 2, '#3a2a1a'); } },
  'torno-pe': (c, X, Y) => { r(c, X + 2, Y + 4, 12, 3, '#5a5a5e'); r(c, X + 3, Y + 7, 2, 8, '#3a3a3e'); r(c, X + 11, Y + 7, 2, 8, '#3a3a3e'); r(c, X + 6, Y + 9, 5, 5, '#8a6a3a'); r(c, X + 7, Y + 2, 3, 3, '#c8943a'); },
  'bancada-engrenagens': (c, X, Y) => { r(c, X, Y + 5, 16, 6, '#7a5a3a'); pernas(c, X, Y); for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 2 + (k % 2), 3, 3, '#c8943a'); r(c, X + 12, Y + 1, 3, 1, '#8a8a92'); },
  'caixa-dentes': (c, X, Y) => { r(c, X + 2, Y + 7, 12, 8, '#6a4a2a'); r(c, X + 2, Y + 7, 12, 1, '#3a2a1a'); for (let k = 0; k < 5; k++) r(c, X + 3 + k * 2, Y + 5 + (k % 2), 2, 2, '#c8943a'); },
  // ---- a fundição
  'fornalha-bronze': (c, X, Y) => { r(c, X + 1, Y - 2, 14, 17, '#4a3a34'); r(c, X + 3, Y + 5, 10, 7, '#1a1410'); r(c, X + 4, Y + 7, 8, 5, '#e05a1a'); r(c, X + 6, Y + 8, 4, 3, '#f0b040'); r(c, X + 5, Y - 5, 6, 4, '#3a2a24'); },
  'moldes-areia': (c, X, Y) => { r(c, X + 1, Y + 5, 14, 9, '#c8a870'); for (let k = 0; k < 3; k++) r(c, X + 2 + k * 5, Y + 7, 3, 5, '#8a6a44'); },
  'cadinho-bronze': (c, X, Y) => { r(c, X + 3, Y + 7, 10, 8, '#3a3a3e'); r(c, X + 4, Y + 6, 8, 3, '#f0a030'); r(c, X + 6, Y + 6, 3, 1, '#f8e070'); r(c, X + 1, Y + 9, 2, 2, '#5a5a5e'); r(c, X + 13, Y + 9, 2, 2, '#5a5a5e'); },
  'barras-bronze': (c, X, Y) => { for (let k = 0; k < 3; k++) for (let j = 0; j < 3 - k; j++) r(c, X + 2 + j * 4 + k * 2, Y + 12 - k * 3, 4, 3, k % 2 ? '#b8843a' : '#c8943a'); },
  // ---- os relógios de água
  'clepsidra-grande': (c, X, Y) => { r(c, X + 4, Y - 4, 8, 7, '#a8d0dc'); r(c, X + 4, Y - 4, 8, 2, '#6aa0c0'); r(c, X + 7, Y + 3, 2, 3, '#8a8a92'); r(c, X + 3, Y + 6, 10, 9, '#a8d0dc'); r(c, X + 3, Y + 10, 10, 5, '#4a8aa8'); r(c, X + 13, Y + 6, 1, 9, '#5a4a3a'); for (let k = 0; k < 4; k++) r(c, X + 14, Y + 7 + k * 2, 1, 1, '#1a1410'); },
  'relogios-parede': (c, X, Y) => { for (let k = 0; k < 2; k++) { r(c, X + 1 + k * 8, Y - 1 + k * 3, 7, 7, '#e8e0cc'); r(c, X + 2 + k * 8, Y + k * 3, 5, 5, '#f8f4ec'); r(c, X + 4 + k * 8, Y + 1 + k * 3, 1, 3, '#1a1410'); } },
  'mesa-relojoeiro': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 5, '#5a6a6a'); pernas(c, X, Y); r(c, X + 3, Y + 3, 4, 4, '#a8d0dc'); r(c, X + 9, Y + 4, 2, 2, '#c8a040'); r(c, X + 12, Y + 3, 2, 3, '#8a8a92'); },
  'jarra-gotas': (c, X, Y) => { r(c, X + 5, Y + 4, 6, 11, '#3a6a7a'); r(c, X + 6, Y + 2, 4, 2, '#2a5a6a'); r(c, X + 6, Y + 6, 2, 3, '#a8d0dc'); },
  // ---- os bonecos de corda
  'boneco-corda': (c, X, Y) => { r(c, X + 5, Y + 4, 6, 8, '#c8a040'); r(c, X + 6, Y, 4, 4, '#d8b050'); r(c, X + 7, Y + 1, 1, 1, '#1a1410'); r(c, X + 9, Y + 1, 1, 1, '#1a1410'); r(c, X + 5, Y + 12, 2, 3, '#8a6a2a'); r(c, X + 9, Y + 12, 2, 3, '#8a6a2a'); r(c, X + 11, Y + 6, 3, 1, '#8a8a92'); r(c, X + 13, Y + 5, 1, 3, '#8a8a92'); },
  'passaro-mecanico': (c, X, Y) => { r(c, X + 7, Y - 2, 1, 6, '#5a4a3a'); r(c, X + 3, Y + 4, 10, 6, '#c8c8d0'); r(c, X + 4, Y + 5, 8, 4, '#a8a8b0'); r(c, X + 11, Y + 3, 3, 3, '#a8a8b0'); r(c, X + 14, Y + 4, 2, 1, '#c8a040'); r(c, X + 12, Y + 4, 1, 1, '#1a1410'); },
  'mesa-molas': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 5, '#8a6440'); pernas(c, X, Y); for (let k = 0; k < 3; k++) r(c, X + 3 + k * 4, Y + 2, 2, 4, '#a8a8b0'); r(c, X + 6, Y + 3, 3, 3, '#c8603a'); },
  'caixa-musica': (c, X, Y) => { r(c, X + 3, Y + 8, 10, 7, '#8a4a5a'); r(c, X + 3, Y + 6, 10, 3, '#a85a6a'); r(c, X + 12, Y + 9, 3, 1, '#c8a040'); r(c, X + 6, Y + 3, 1, 2, '#1a1410'); r(c, X + 9, Y + 2, 1, 2, '#1a1410'); },
  // ---- o ferro-velho
  'pilha-sucata': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 9, '#6a6a68'); r(c, X + 3, Y + 2, 9, 5, '#5a5a5e'); r(c, X + 5, Y - 1, 5, 4, '#8a6a3a'); r(c, X + 2, Y + 9, 6, 2, '#8a8a92'); r(c, X + 10, Y + 8, 3, 3, '#2a2a2e'); },
  'balanca-ferro': (c, X, Y) => { r(c, X + 3, Y + 10, 10, 5, '#3a3a3e'); r(c, X + 7, Y + 2, 2, 8, '#5a5a5e'); r(c, X + 3, Y + 2, 10, 2, '#5a5a5e'); r(c, X + 2, Y + 4, 3, 3, '#8a8a92'); },
  'caixa-parafusos': (c, X, Y) => { r(c, X + 2, Y + 7, 12, 8, '#7a5a34'); for (let k = 0; k < 6; k++) r(c, X + 3 + (k % 3) * 4, Y + 5 + Math.floor(k / 3) * 2, 2, 2, '#a8a8b0'); },
  // ---- a oficina lacrada
  'maquina-coberta': (c, X, Y) => { r(c, X, Y - 2, 16, 16, '#c8c0b0'); r(c, X + 2, Y - 4, 12, 3, '#d8d0c0'); for (let k = 0; k < 4; k++) r(c, X + 2 + k * 4, Y, 1, 13, '#a8a090'); r(c, X + 1, Y + 13, 3, 2, '#3a3a3e'); },
  'selo-lei-parede': (c, X, Y) => { r(c, X + 3, Y, 10, 10, '#a42a2a'); r(c, X + 4, Y + 1, 8, 8, '#c43a3a'); r(c, X + 7, Y + 2, 2, 6, '#e8c040'); r(c, X + 5, Y + 3, 6, 1, '#e8c040'); },
  'bracos-metal': (c, X, Y) => { r(c, X + 1, Y + 10, 14, 4, '#5a5a5e'); r(c, X + 3, Y + 4, 2, 7, '#8a8a92'); r(c, X + 3, Y + 3, 6, 2, '#8a8a92'); r(c, X + 9, Y + 3, 2, 4, '#8a8a92'); r(c, X + 11, Y + 6, 3, 2, '#a8a8b0'); },
  'olho-vermelho': (c, X, Y) => { r(c, X + 2, Y + 8, 12, 6, '#c8c0b0'); r(c, X + 5, Y + 6, 6, 6, '#3a1a1a'); r(c, X + 6, Y + 7, 4, 4, '#8a2020'); r(c, X + 7, Y + 8, 2, 2, '#e04040'); },
  // ---- a Via Ápia maior: o posto da Porta
  'registro-saidas': (c, X, Y) => { r(c, X + 1, Y - 2, 14, 16, '#5a4a3a'); for (let k = 0; k < 4; k++) { r(c, X + 2, Y + k * 4 - 1, 12, 3, '#e8dcc0'); r(c, X + 3, Y + k * 4, 7, 1, '#5a4a3a'); } },
  'lancas-posto': (c, X, Y) => { for (let k = 0; k < 3; k++) { r(c, X + 3 + k * 4, Y - 3, 1, 17, '#6a4a2a'); r(c, X + 2 + k * 4, Y - 5, 3, 3, '#a8a8b0'); } r(c, X + 1, Y + 12, 14, 2, '#3a2a1a'); },
  'mesa-selos': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 5, '#6a4a2a'); pernas(c, X, Y); r(c, X + 3, Y + 3, 3, 3, '#a42a2a'); r(c, X + 8, Y + 3, 3, 3, '#a42a2a'); r(c, X + 12, Y + 2, 2, 4, '#8a6a3a'); },
  'catre-guarda': (c, X, Y) => { r(c, X + 1, Y + 7, 14, 6, '#5a4a3a'); r(c, X + 2, Y + 6, 12, 4, '#7a6a5a'); r(c, X + 11, Y + 3, 4, 4, '#a8a8b0'); pernas(c, X, Y); },
  // ---- a pousada da última milha
  'camas-viajantes': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 7, '#7a5a3a'); r(c, X + 2, Y + 5, 12, 5, '#c8a878'); r(c, X + 2, Y + 5, 4, 3, '#f0ece0'); r(c, X + 8, Y + 3, 5, 3, '#8a5a3a'); pernas(c, X, Y); },
  bauleiros: (c, X, Y) => { r(c, X + 2, Y + 7, 12, 8, '#6a4424'); r(c, X + 2, Y + 7, 12, 2, '#8a6440'); r(c, X + 7, Y + 9, 2, 3, '#c8a040'); r(c, X + 4, Y + 2, 8, 5, '#8a5a3a'); },
  'mesa-pousada': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 5, '#8a6440'); pernas(c, X, Y); r(c, X + 3, Y + 3, 4, 3, '#b8643a'); r(c, X + 9, Y + 4, 4, 2, '#e8dcc0'); },
  // ---- o túmulo dos gladiadores
  'elmos-votivos': (c, X, Y) => { r(c, X + 1, Y + 9, 14, 6, '#8a7a64'); for (let k = 0; k < 2; k++) { r(c, X + 2 + k * 7, Y + 3, 5, 6, '#a8a8b0'); r(c, X + 3 + k * 7, Y + 5, 3, 1, '#2a2a2e'); r(c, X + 3 + k * 7, Y + 1, 3, 2, '#a42a2a'); } },
  'lapide-sem-nome': (c, X, Y) => { r(c, X + 2, Y - 3, 12, 17, '#c8c0ac'); r(c, X + 3, Y - 4, 10, 2, '#c8c0ac'); r(c, X + 4, Y + 10, 8, 1, '#8a7a64'); r(c, X + 7, Y + 12, 3, 3, '#c83a4a'); },
  'coroa-ferro': (c, X, Y) => { r(c, X + 3, Y + 10, 10, 5, '#7a6a5a'); r(c, X + 4, Y + 4, 8, 2, '#5a5a5e'); r(c, X + 4, Y + 6, 2, 3, '#5a5a5e'); r(c, X + 10, Y + 6, 2, 3, '#5a5a5e'); r(c, X + 7, Y + 2, 2, 3, '#5a5a5e'); },
  'tocheiro-tumba': (c, X, Y) => { r(c, X + 7, Y + 4, 2, 11, '#5a5a5e'); r(c, X + 5, Y + 2, 6, 3, '#3a3a3e'); r(c, X + 6, Y - 1, 4, 3, '#f0a030'); r(c, X + 7, Y - 3, 2, 2, '#f8d060'); },
  // ---- o lapidário
  'lapides-prontas': (c, X, Y) => { for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y + 2 + k, 4, 12 - k, '#d8d4cc'); r(c, X + 2 + k * 5, Y + 5 + k, 2, 1, '#6a6a6a'); } },
  'cinzel-parede': (c, X, Y) => { r(c, X + 1, Y + 2, 14, 1, '#5a4a3a'); for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 3, Y + 3, 1, 7, '#8a8a92'); r(c, X + 2 + k * 3, Y + 9, 2, 3, '#6a4a2a'); } },
  'pedra-meio-gravada': (c, X, Y) => { r(c, X + 2, Y + 4, 12, 11, '#d8d4cc'); r(c, X + 4, Y + 7, 2, 4, '#5a5a5a'); r(c, X + 7, Y + 7, 3, 1, '#5a5a5a'); r(c, X + 7, Y + 7, 1, 4, '#5a5a5a'); r(c, X + 11, Y + 6, 3, 1, '#8a8a92'); },
  // ---- a casa das carpideiras
  'veus-pretos': (c, X, Y) => { r(c, X + 1, Y + 1, 14, 1, '#3a2a1a'); for (let k = 0; k < 3; k++) r(c, X + 2 + k * 5, Y + 2, 4, 10 + (k % 2) * 2, '#2a2430'); },
  'jarros-lagrimas': (c, X, Y) => { r(c, X + 1, Y + 12, 14, 2, '#5a4a3a'); for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 3, Y + 6, 2, 6, '#a8c8d8'); r(c, X + 2 + k * 3, Y + 5, 2, 1, '#6a8a9a'); } },
  'banco-choro': (c, X, Y) => { r(c, X + 1, Y + 8, 14, 4, '#3a3440'); r(c, X + 2, Y + 12, 2, 3, '#2a2430'); r(c, X + 12, Y + 12, 2, 3, '#2a2430'); r(c, X + 5, Y + 6, 6, 2, '#e8e0f0'); },
  // ---- o Campo de Marte do Norte: o Panteão
  'nicho-deus': (c, X, Y) => { r(c, X + 2, Y - 2, 12, 16, '#c8c0b0'); r(c, X + 4, Y, 8, 12, '#7a7068'); r(c, X + 6, Y + 2, 4, 3, '#e8e2d4'); r(c, X + 5, Y + 5, 6, 7, '#e8e2d4'); r(c, X + 1, Y + 13, 14, 2, '#a8a094'); },
  'luz-oculo': (c, X, Y) => { r(c, X, Y + 2, PX, 12, 'rgba(255,240,190,0.35)'); r(c, X + 2, Y + 4, 12, 8, 'rgba(255,246,210,0.45)'); r(c, X + 5, Y + 6, 6, 4, 'rgba(255,252,230,0.6)'); },
  'banco-panteao': (c, X, Y) => { r(c, X, Y + 8, PX, 4, '#d8d0c0'); r(c, X + 1, Y + 12, 3, 3, '#a8a094'); r(c, X + 12, Y + 12, 3, 3, '#a8a094'); },
  'pedestal-vazio': (c, X, Y) => { r(c, X + 3, Y + 4, 10, 11, '#d8d0c0'); r(c, X + 2, Y + 3, 12, 2, '#e8e2d4'); r(c, X + 5, Y + 2, 6, 1, '#8a8478'); r(c, X + 5, Y + 8, 6, 3, '#8a8478'); },
  // ---- a escola de retórica fechada
  'tribuna-orador': (c, X, Y) => { r(c, X + 1, Y + 2, 14, 13, '#6a4a2a'); r(c, X, Y + 1, PX, 2, '#8a6440'); r(c, X + 3, Y + 6, 10, 1, 'rgba(232,224,204,0.5)'); r(c, X + 3, Y + 9, 7, 1, 'rgba(232,224,204,0.5)'); },
  'bustos-oradores': (c, X, Y) => { for (let k = 0; k < 2; k++) { r(c, X + 1 + k * 8, Y + 8, 6, 7, '#8a8478'); r(c, X + 2 + k * 8, Y + 1, 4, 5, '#d8d4cc'); r(c, X + 1 + k * 8, Y + 6, 6, 2, '#c8c4bc'); } },
  'bancos-alunos-ret': (c, X, Y) => { for (let k = 0; k < 2; k++) { r(c, X, Y + 4 + k * 6, PX, 3, '#8a6440'); r(c, X + 1, Y + 7 + k * 6, 2, 2, '#5a3a1e'); r(c, X + 13, Y + 7 + k * 6, 2, 2, '#5a3a1e'); } },
  'clepsidra-discurso': (c, X, Y) => { r(c, X + 4, Y, 8, 6, '#a8c8d8'); r(c, X + 7, Y + 6, 2, 3, '#6a8a9a'); r(c, X + 4, Y + 9, 8, 5, '#a8c8d8'); r(c, X + 4, Y + 12, 8, 2, '#4a7a9a'); r(c, X + 3, Y + 14, 10, 2, '#6a4a2a'); },
  // ---- a casa dos atores
  figurinos: (c, X, Y) => { r(c, X + 1, Y - 1, 14, 1, '#5a3a1e'); const cores = ['#9a2a2a', '#c8a040', '#3a5a8a']; for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y, 1, 2, '#8a8a92'); r(c, X + 1 + k * 5, Y + 2, 4, 11, cores[k]!); } },
  'espelho-camarim': (c, X, Y) => { r(c, X + 3, Y - 2, 10, 12, '#c8a040'); r(c, X + 4, Y - 1, 8, 10, '#c8d8e0'); r(c, X + 5, Y, 2, 6, '#e8f0f4'); r(c, X + 1, Y + 10, 14, 3, '#6a4a2a'); r(c, X + 3, Y + 9, 3, 1, '#e8a0a0'); },
  'bau-pecas': (c, X, Y) => { r(c, X + 1, Y + 5, 14, 10, '#7a3a2a'); r(c, X + 1, Y + 4, 14, 3, '#9a4a34'); r(c, X + 7, Y + 7, 2, 3, '#c8a040'); r(c, X + 3, Y + 2, 9, 3, '#e8e0cc'); },
  // ---- a loja de máscaras
  'mascaras-parede': (c, X, Y) => { const cores = ['#e8c8a0', '#c8d8e8', '#e8e4dc']; for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y + 1 + (k % 2) * 4, 4, 5, cores[k]!); if (k < 2) { r(c, X + 1 + k * 5, Y + 2 + (k % 2) * 4, 1, 1, '#2a2a2a'); r(c, X + 3 + k * 5, Y + 2 + (k % 2) * 4, 1, 1, '#2a2a2a'); } } },
  'mesa-mascaras': (c, X, Y) => { r(c, X, Y + 6, PX, 3, '#8a6440'); pernas(c, X, Y); r(c, X + 2, Y + 2, 5, 5, '#e8c8a0'); r(c, X + 9, Y + 3, 5, 4, '#f0f0ec'); r(c, X + 10, Y + 1, 1, 3, '#c83a3a'); r(c, X + 12, Y + 1, 1, 3, '#3a5a8a'); },
  // ---- o encadernador
  'prensa-livros': (c, X, Y) => { r(c, X + 2, Y, 2, 15, '#5a3a1e'); r(c, X + 12, Y, 2, 15, '#5a3a1e'); r(c, X + 1, Y, 14, 2, '#6a4a2a'); r(c, X + 7, Y + 2, 2, 5, '#8a8a92'); r(c, X + 4, Y + 7, 8, 2, '#6a4a2a'); r(c, X + 4, Y + 9, 8, 4, '#e8e0cc'); r(c, X + 2, Y + 13, 12, 2, '#6a4a2a'); },
  'livros-queimados': (c, X, Y) => { for (let k = 0; k < 4; k++) { r(c, X + 2, Y + 12 - k * 3, 12 - (k % 2) * 3, 3, k % 2 ? '#d8c8a0' : '#8a5a3a'); r(c, X + 10 - (k % 2) * 3, Y + 12 - k * 3, 4, 3, '#2a2420'); } },
  'mesa-costura': (c, X, Y) => { r(c, X, Y + 6, PX, 3, '#7a5a3a'); pernas(c, X, Y); r(c, X + 2, Y + 3, 7, 3, '#e8e0cc'); r(c, X + 5, Y + 3, 1, 3, '#8a3a2a'); r(c, X + 11, Y + 3, 2, 3, '#c83a3a'); r(c, X + 13, Y + 2, 1, 1, '#a8a8b0'); },
  'cola-couro': (c, X, Y) => { r(c, X + 2, Y + 8, 6, 7, '#6a5a4a'); r(c, X + 3, Y + 7, 4, 2, '#c8b060'); r(c, X + 4, Y + 3, 1, 5, '#5a3a1e'); r(c, X + 9, Y + 6, 6, 9, '#8a5a3a'); r(c, X + 10, Y + 8, 4, 1, '#6a3a1e'); },
  // ---- os livros salvos do fogo
  'estante-salvos': (c, X, Y) => { r(c, X + 1, Y - 2, 14, 17, '#4a3020'); for (let k = 0; k < 3; k++) { r(c, X + 2, Y + 3 + k * 5, 12, 1, '#2a1a0e'); for (let j = 0; j < 4; j++) r(c, X + 2 + j * 3, Y - 1 + k * 5, 2, 4, j % 2 ? '#d8c8a0' : '#3a2a20'); } },
  'caixa-cinzas': (c, X, Y) => { r(c, X + 2, Y + 6, 12, 9, '#6a5a4a'); r(c, X + 3, Y + 5, 10, 3, '#8a8478'); r(c, X + 4, Y + 4, 3, 2, '#5a5450'); r(c, X + 9, Y + 4, 2, 2, '#e8a040'); },
  'lista-perdidos': (c, X, Y) => { r(c, X + 2, Y + 4, 12, 3, '#6a4a2a'); r(c, X + 3, Y + 7, 2, 8, '#5a3a1e'); r(c, X + 11, Y + 7, 2, 8, '#5a3a1e'); r(c, X + 3, Y - 2, 10, 7, '#e8e0cc'); for (let k = 0; k < 3; k++) r(c, X + 4, Y - 1 + k * 2, 7 - k, 1, '#5a4a3a'); r(c, X + 11, Y + 2, 1, 1, '#c8a040'); },
  // ---- a casa da bibliotecária
  catalogo: (c, X, Y) => { r(c, X + 1, Y - 1, 14, 16, '#7a5a3a'); for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { r(c, X + 2 + j * 4, Y + k * 5, 3, 4, '#9a7a54'); r(c, X + 3 + j * 4, Y + 2 + k * 5, 1, 1, '#c8a040'); } },
  'cama-bibliotecaria': (c, X, Y) => { r(c, X, Y + 6, PX, 7, '#5a4a3a'); r(c, X + 1, Y + 5, 14, 4, '#4a6a8a'); r(c, X + 1, Y + 4, 4, 3, '#e8e4dc'); r(c, X + 9, Y + 4, 4, 2, '#8a3a2a'); },
  'mesa-chave-biblioteca': (c, X, Y) => { r(c, X, Y + 6, PX, 3, '#6a4a2a'); pernas(c, X, Y); r(c, X + 3, Y - 2, 1, 4, '#5a3a1e'); r(c, X + 2, Y + 2, 3, 3, '#c8a040'); r(c, X + 9, Y - 2, 1, 4, '#5a3a1e'); r(c, X + 8, Y + 2, 3, 3, '#4a4440'); r(c, X + 12, Y + 3, 3, 3, '#e8e0cc'); },
  'vaso-papiro': (c, X, Y) => { r(c, X + 4, Y + 8, 8, 7, '#8a5a3a'); r(c, X + 5, Y + 7, 6, 2, '#a86a40'); for (let k = 0; k < 5; k++) { r(c, X + 4 + k * 2, Y + (k % 2) * 2, 1, 7, '#6a8a3a'); r(c, X + 3 + k * 2, Y - 1 + (k % 2) * 2, 3, 2, '#8aa84a'); } },
  // ---- o quarto do Cassius: cama arrumada, a estante vazia que vai encher de troféus pequenos, o escudo
  'cama-cassius': (c, X, Y) => { r(c, X, Y + 1, PX, 14, '#5a3a1e'); r(c, X + 1, Y + 2, 14, 12, '#c8b48a'); r(c, X + 2, Y + 3, 6, 4, '#ece4d0'); r(c, X + 1, Y + 8, 14, 6, '#8a2a2a'); r(c, X + 1, Y + 8, 14, 1, '#a83a3a'); r(c, X + 1, Y + 11, 14, 1, '#c8a040'); },
  'estante-cassius': (c, X, Y) => { r(c, X + 1, Y - 3, 14, 18, '#6a4424'); for (let k = 0; k < 3; k++) r(c, X + 2, Y + 2 + k * 5, 12, 1, '#3a2010'); r(c, X + 3, Y - 1, 2, 3, '#c8a040'); r(c, X + 10, Y + 4, 3, 2, '#8a8a92'); },
  'suporte-escudo': (c, X, Y) => { r(c, X + 7, Y + 4, 2, 11, '#4a2a14'); r(c, X + 4, Y + 14, 8, 2, '#4a2a14'); r(c, X + 2, Y - 3, 12, 12, '#a43a2a'); r(c, X + 3, Y - 2, 10, 10, '#c84a34'); r(c, X + 6, Y + 1, 4, 4, '#c8a040'); r(c, X + 2, Y - 3, 12, 1, '#c8a040'); },
  'bau-cassius': (c, X, Y) => { r(c, X + 1, Y + 5, 14, 10, '#6a3a1e'); r(c, X + 1, Y + 5, 14, 3, '#8a5030'); r(c, X + 1, Y + 8, 14, 1, '#3a1a0a'); r(c, X + 2, Y + 10, 5, 2, '#4a2a14'); r(c, X + 9, Y + 10, 5, 2, '#4a2a14'); r(c, X + 7, Y + 9, 2, 2, '#c8a040'); },
  'bacia-cassius': (c, X, Y) => { r(c, X + 3, Y + 8, 10, 7, '#7a5434'); r(c, X + 2, Y + 6, 12, 3, '#b8b0a0'); r(c, X + 4, Y + 6, 8, 1, '#6a9ac8'); r(c, X + 11, Y + 1, 3, 5, '#ece4d0'); },
  // ---- o quarto do Octavius: a rede (agora de verdade), a mesa com os mapas dos trajetos, os remos
  'cama-octavius': (c, X, Y) => { r(c, X, Y + 3, PX, 12, '#4a3020'); r(c, X + 1, Y + 4, 14, 10, '#a89878'); r(c, X + 2, Y + 5, 5, 4, '#e0d8c4'); r(c, X + 1, Y + 9, 14, 5, '#3a5a7a'); for (let k = 0; k < 4; k++) r(c, X + 2 + k * 4, Y + 11, 2, 1, '#6a8aa8'); },
  'rede-octavius': (c, X, Y) => { r(c, X, Y - 2, 2, 17, '#5a3a1e'); r(c, X + 14, Y - 2, 2, 17, '#5a3a1e'); for (let k = 0; k < 12; k++) r(c, X + 2 + k, Y + 4 + Math.round(Math.sin((k / 11) * Math.PI) * 5), 1, 3, k % 2 ? '#c8a860' : '#a88a48'); },
  'mesa-mapas-octavius': (c, X, Y) => { r(c, X - 1, Y + 5, PX + 2, 3, '#6a4424'); pernas(c, X, Y); r(c, X, Y + 1, 9, 5, '#e8dcc0'); r(c, X + 1, Y + 3, 7, 1, '#3a5a8a'); r(c, X + 4, Y + 2, 1, 3, '#a43a2a'); r(c, X + 9, Y + 2, 6, 4, '#d8c8a0'); r(c, X + 12, Y - 1, 1, 4, '#3a2010'); },
  'remos-octavius': (c, X, Y) => { for (const dx of [3, 9]) { r(c, X + dx, Y - 4, 2, 14, '#8a6a3a'); r(c, X + dx - 1, Y + 9, 4, 6, '#a07a44'); } r(c, X + 1, Y + 1, 14, 1, '#5a3a1e'); },
  'bau-octavius': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 9, '#3a4a5a'); r(c, X + 1, Y + 6, 14, 2, '#5a6a7a'); r(c, X + 2, Y + 9, 12, 1, '#2a3440'); r(c, X + 7, Y + 8, 2, 3, '#a8a8b0'); r(c, X + 3, Y + 4, 6, 2, '#c8b080'); },
  // ---- o quarto do Helios: cama perto da janela do leste, a luneta, o mapa das estrelas na parede
  'cama-helios': (c, X, Y) => { r(c, X, Y + 2, PX, 13, '#6a4a2a'); r(c, X + 1, Y + 3, 14, 11, '#d8c898'); r(c, X + 9, Y + 4, 5, 4, '#f0e8d0'); r(c, X + 1, Y + 9, 14, 5, '#d8a030'); r(c, X + 4, Y + 10, 3, 3, '#f0d060'); },
  'luneta-helios': (c, X, Y) => { r(c, X + 4, Y + 8, 1, 7, '#4a3020'); r(c, X + 11, Y + 8, 1, 7, '#4a3020'); r(c, X + 7, Y + 7, 2, 8, '#4a3020'); for (let k = 0; k < 8; k++) r(c, X + 3 + k, Y + 7 - k, 4, 3, k > 5 ? '#e0c060' : '#b08a30'); },
  'ceu-helios': (c, X, Y) => { r(c, X, Y - 2, PX, 12, '#1a2240'); r(c, X, Y - 2, PX, 1, '#c8a040'); r(c, X, Y + 9, PX, 1, '#c8a040'); for (const [a, b] of [[2, 1], [5, 4], [9, 0], [12, 5], [7, 7], [3, 6]] as [number, number][]) r(c, X + a, Y + b, 1, 1, '#f0e8a0'); r(c, X + 10, Y + 2, 2, 2, '#f0d060'); },
  'bau-helios': (c, X, Y) => { r(c, X + 1, Y + 6, 14, 9, '#8a5a2a'); r(c, X + 1, Y + 6, 14, 2, '#a87038'); r(c, X + 5, Y + 9, 6, 4, '#d8a030'); r(c, X + 7, Y + 10, 2, 2, '#f0d060'); },
  'vaso-girassol': (c, X, Y) => { r(c, X + 4, Y + 9, 8, 6, '#a85a34'); r(c, X + 7, Y + 1, 2, 8, '#4a7a34'); r(c, X + 4, Y + 4, 3, 2, '#5a8a3a'); r(c, X + 4, Y - 4, 8, 6, '#e8b830'); r(c, X + 6, Y - 2, 4, 2, '#6a3a1a'); },
  // ---- o salão escuro: tochas de parede, os guardas de treino feitos de pano preto, a venda
  'tocha-salao': (c, X, Y) => { r(c, X + 7, Y + 2, 2, 13, '#3a2a1a'); r(c, X + 5, Y + 1, 6, 2, '#5a4a3a'); r(c, X + 6, Y - 3, 4, 4, '#e88a20'); r(c, X + 7, Y - 5, 2, 3, '#f0d060'); },
  'guarda-sombra': (c, X, Y) => { r(c, X + 7, Y + 10, 2, 5, '#3a2a1a'); r(c, X + 4, Y + 14, 8, 2, '#3a2a1a'); r(c, X + 4, Y, 8, 10, '#1a1820'); r(c, X + 5, Y - 4, 6, 5, '#24222a'); r(c, X + 6, Y - 2, 1, 1, '#a42a2a'); r(c, X + 9, Y - 2, 1, 1, '#a42a2a'); r(c, X + 1, Y + 2, 3, 2, '#1a1820'); r(c, X + 12, Y + 2, 3, 2, '#1a1820'); },
  'venda-olhos': (c, X, Y) => { r(c, X + 2, Y + 8, 12, 7, '#4a3a2a'); r(c, X + 2, Y + 7, 12, 2, '#6a5a4a'); r(c, X + 3, Y + 5, 10, 2, '#1a1a1a'); r(c, X + 12, Y + 6, 2, 4, '#1a1a1a'); },
  // ---- mais coisas na casa do Brutus
  'braco-bronze': (c, X, Y) => { r(c, X + 3, Y + 11, 10, 4, '#6a4424'); r(c, X + 5, Y + 2, 7, 9, '#b8862a'); r(c, X + 6, Y + 3, 2, 7, '#e0b050'); r(c, X + 10, Y - 2, 4, 5, '#a8781e'); for (let k = 0; k < 3; k++) r(c, X + 5, Y + 4 + k * 3, 7, 1, '#7a5418'); },
  'anotacoes-brutus': (c, X, Y) => { r(c, X, Y + 6, PX, 3, '#5a3a1e'); pernas(c, X, Y); r(c, X + 1, Y + 2, 6, 4, '#e8dcc0'); r(c, X + 8, Y + 1, 6, 5, '#d8c8a0'); for (let k = 0; k < 2; k++) { r(c, X + 2, Y + 3 + k * 2, 4, 1, '#3a2a1a'); r(c, X + 9, Y + 2 + k * 2, 4, 1, '#3a2a1a'); } r(c, X + 13, Y - 1, 1, 4, '#2a1a0a'); },
  // ---- o Salão dos Troféus: o troféu de cada chefão vencido, em cima do pedestal
  ...trofeus(),
  // ---- a Sala das Batalhas: o mosaico de cada luta no chão (e o pano dos que faltam)
  'mosaico-pano': (c, X, Y) => { r(c, X, Y, PX, PX, '#5a4a6a'); r(c, X + 1, Y + 1, 14, 14, '#8a7a9a'); for (let k = 0; k < 3; k++) r(c, X + 3 + k * 4, Y + 1, 1, 14, '#6a5a7a'); r(c, X + 1, Y + 7, 14, 1, '#9a8aaa'); },
  ...mosaicos(),
};

/** Os da fileira de trás descem um pouco (a faixa da parede cobre o que sobe acima do quadrado). */
const DESCE: Partial<Record<TipoMovel, number>> = {'cano-chumbo': 8, 'louros-pendurados': 8, 'varal-peixe-seco': 6, 'sino-leilao': 6, 'bandeira-verde': 8, 'partituras-parede': 6, 'engrenagem-moinho': 4, 'mosaico-golfinho': 6, 'cinzel-parede': 6, 'veus-pretos': 6, 'relogios-parede': 6, 'selo-lei-parede': 6, 'ganchos-toalha': 6, 'ramos-secando': 6, 'lousa-vapor': 6, 'estante-copias': 4, 'varal-dentro': 6, 'tribuna-juiz': 8, 'arquivo-processos': 6, 'disco-sol': 4, 'nivel-agua': 2, 'nicho-deus': 4, 'mascaras-parede': 6, figurinos: 4, 'espelho-camarim': 4};
for (const [tipo, d] of Object.entries(DESCE) as [TipoMovel, number][]) {
  const f = MOVEIS_DETALHE[tipo];
  if (f) MOVEIS_DETALHE[tipo] = (c, X, Y) => f(c, X, Y + d);
}
