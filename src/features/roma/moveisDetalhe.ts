import type { TipoMovel } from '@/game/roma/romaNova';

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
  'luneta-farol': (c, X, Y) => {
    r(c, X + 7, Y + 6, 2, 9, '#5a4a3a'); r(c, X + 4, Y + 14, 8, 2, '#5a4a3a'); for (let k = 0; k < 5; k++) r(c, X + 3 + k * 2, Y + 4 - k, 4, 3, '#a8803a');
  },
};
