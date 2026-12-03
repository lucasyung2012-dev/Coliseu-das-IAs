import { BAIXO, CIMA, FACHADA, LARGURA, ALTURA, PEDACO, RUA, SALA, baseDe, ladrilho, topoDe, type Andar, type Enfeite, type Predio, type Roma, type SalaRoma } from '@/game/roma/romaNova';

/**
 * O DESENHO DA ROMA NOVA (03/12/2026): tudo pintado à mão, pixel por pixel, num canvas (o mapa é
 * grande demais para ser feito de peças soltas). Cada quadradinho tem 16 × 16 pixels. Nenhum pedaço
 * de chão é igual ao do lado: cada pedra, tábua e telha muda um pouco (o sorteio é fixo, então o
 * desenho é sempre o mesmo). Cada prédio e cada enfeite tem o seu desenho.
 */
export const PX = 16;
type Ctx = CanvasRenderingContext2D;

/** Um sorteio fixo (o mesmo x, y e k dão sempre o mesmo número, de 0 a 1). */
export function sorte(x: number, y: number, k = 0): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const escolhe = <T,>(lista: readonly T[], v: number): T => lista[Math.floor(v * lista.length) % lista.length]!;

function r(c: Ctx, x: number, y: number, w: number, h: number, cor: string) {
  c.fillStyle = cor;
  c.fillRect(x, y, w, h);
}
/** Clareia ou escurece uma cor #rrggbb. */
export function tom(cor: string, k: number): string {
  const n = parseInt(cor.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// ------------------------------------------------------------------ o chão da rua

function pedra(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O CALÇAMENTO ROMANO: pedras de basalto irregulares, de tamanhos diferentes, com os cantos gastos
  r(c, X, Y, PX, PX, '#4e483e');
  const alturas = sorte(x, y, 1) < 0.5 ? [5, 6, 5] : [6, 5, 5];
  let py = 0;
  alturas.forEach((h, f) => {
    let px = -Math.floor(sorte(x, y + f, 2) * 4) - ((x + y + f) % 2) * 2;
    let k = 0;
    while (px < PX) {
      const w = 3 + Math.floor(sorte(x * 7 + k, y * 5 + f, 3) * 4);
      const cor = escolhe(['#7a7466', '#837c6c', '#6e695c', '#8a8372', '#77705f', '#807a6b'], sorte(x * 3 + k, y * 11 + f, 4));
      const x0 = Math.max(0, px + 1);
      const x1 = Math.min(PX, px + w);
      if (x1 > x0) {
        r(c, X + x0, Y + py + 1, x1 - x0, h - 1, cor);
        r(c, X + x0, Y + py + 1, x1 - x0, 1, tom(cor, 0.16));
        r(c, X + x0, Y + py + h - 1, x1 - x0, 1, tom(cor, -0.18));
        // os cantos gastos (arredondados)
        if (px + 1 >= 0) r(c, X + x0, Y + py + 1, 1, 1, '#4e483e');
        if (px + w <= PX) r(c, X + x1 - 1, Y + py + h - 1, 1, 1, '#4e483e');
      }
      px += w;
      k++;
    }
    py += h;
  });
}

function marmore(c: Ctx, X: number, Y: number, x: number, y: number, ro?: Roma) {
  // lajes de 2 × 2, cada uma num tom; o brilho do polido no canto de cima
  const base = escolhe(['#ddd4c0', '#d8cfba', '#e2d9c6', '#d4cab6'], sorte(x >> 1, y >> 1, 3));
  r(c, X, Y, PX, PX, base);
  if (x % 2 === 0) r(c, X, Y, 1, PX, '#b4aa94');
  if (y % 2 === 0) {
    r(c, X, Y, PX, 1, '#b4aa94');
    r(c, X + 1, Y + 1, PX - 2, 1, tom(base, 0.3));
  }
  // A FAIXA DA BORDA: uma tira de mármore vermelho que contorna a praça por dentro, junto do degrau
  if (ro) {
    const degrau = (dx: number, dy: number) => ladrilho(ro, 'rua', x + dx, y + dy) === RUA.DEGRAU;
    const faixa = '#a8786a';
    if (degrau(0, -1)) r(c, X, Y + 3, PX, 2, faixa);
    if (degrau(0, 1)) r(c, X, Y + 11, PX, 2, faixa);
    if (degrau(-1, 0)) r(c, X + 3, Y, 2, PX, faixa);
    if (degrau(1, 0)) r(c, X + 11, Y, 2, PX, faixa);
  }
  // O MOSAICO DO OLHO em volta da estátua do Censor: a amêndoa do olho em pedra escura, a íris em
  // volta da estátua e os cílios. De perto parece só um desenho; do telhado, é um olho olhando o céu.
  const dx = x + 0.5 - OLHO[0];
  const dy = y + 0.5 - OLHO[1];
  if (Math.abs(dx) > 9 || Math.abs(dy) > 5) return;
  for (let j = 0; j < PX; j++) {
    for (let i = 0; i < PX; i++) {
      const px = dx + (i - 7.5) / PX;
      const py = dy + (j - 7.5) / PX;
      const borda = 3.6 * (1 - (px / 8) ** 2);
      const d = Math.hypot(px, py);
      if (Math.abs(px) < 8 && Math.abs(Math.abs(py) - borda) < 0.04) r(c, X + i, Y + j, 1, 1, '#a49882');
      else if (d > 2.6 && d < 3.05 && Math.abs(py) < borda) r(c, X + i, Y + j, 1, 1, (Math.floor(Math.atan2(py, px) * 8) & 1) ? '#d6cab2' : '#cdbfa4');
    }
  }
}

/** O centro do olho no chão da praça (é onde fica a estátua do Censor). */
const OLHO: [number, number] = [93, 69];

function basalto(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A VIA SACRA: lajes grandes de basalto, cada uma de um comprimento (de um a três quadradinhos), com
  // as juntas tortas, os cantos gastos e os sulcos que as rodas cavaram em séculos
  const junta = (k: number) => k <= 113 || sorte(k, y, 1) < 0.45;
  let inicio = x;
  while (!junta(inicio) && inicio > x - 3) inicio--;
  const cor = escolhe(['#5a5850', '#55534a', '#615e55', '#4f4d46', '#5c5a52'], sorte(inicio, y, 8));
  r(c, X, Y, PX, PX, cor);
  const fundo = '#34322d';
  const torto = Math.floor(sorte(inicio, y, 2) * 3) - 1;
  r(c, X, Y, PX, 1, fundo); // a junta de cima
  r(c, X, Y + 1, PX, 1, tom(cor, 0.14)); // o brilho da beirada
  if (junta(x)) {
    r(c, X, Y, 1, 8, fundo);
    r(c, X + 1 + torto, Y + 8, 1, 8, fundo);
    r(c, X + 1, Y + 1, 1, 2, fundo); // o canto gasto
  }
  if (junta(x + 1)) r(c, X + 14, Y + 13, 2, 3, tom(cor, -0.15));
  // os sulcos das rodas, contínuos ao longo da rua
  if (y === 66 || y === 69) {
    r(c, X, Y + 7, PX, 2, tom(cor, -0.18));
    r(c, X, Y + 9, PX, 1, tom(cor, 0.08));
  }
}

function escadaria(c: Ctx, X: number, Y: number, y: number) {
  // A ESCADA QUE DESCE PARA O PORÃO: cada degrau mais escuro que o de cima, até sumir no escuro
  const fundo = y === 76 ? 1 : 0;
  for (let k = 0; k < 4; k++) {
    const t = fundo * 4 + k;
    r(c, X, Y + k * 4, PX, 4, tom('#a89c84', -0.12 * t));
    r(c, X, Y + k * 4, PX, 1, tom('#c8bca4', -0.12 * t));
  }
  if (fundo) r(c, X, Y + 8, PX, 8, 'rgba(8,6,4,0.6)');
}

function mureta(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  // a grade baixa de mármore em volta da escada: o corrimão em cima e os balaústres
  marmore(c, X, Y, x, y);
  const lado = ladrilho(ro, 'rua', x, y + 1) === RUA.MURETA;
  if (lado) {
    r(c, X + 5, Y, 6, PX, '#f2ece0');
    r(c, X + 5, Y, 1, PX, '#fffaf0');
    r(c, X + 10, Y, 1, PX, '#b8ae98');
  } else {
    r(c, X, Y + 4, PX, 4, '#f2ece0');
    r(c, X, Y + 4, PX, 1, '#fffaf0');
    for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 8, 2, 6, '#e0d8c8');
    r(c, X, Y + 14, PX, 2, '#9a907c');
  }
}

function degrau(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  // o degrau da praça: pedra clara em cima e a face que desce para a rua com sombra
  r(c, X, Y, PX, PX, '#d6cdb8');
  r(c, X, Y, PX, 1, '#ebe3d2');
  const PRACA = new Set<number>([RUA.MARMORE, RUA.DEGRAU, RUA.FONTE, RUA.COLUNA, RUA.ARVORE, RUA.BANCO, RUA.BANCA, RUA.MURETA, RUA.ESCADARIA]);
  const rua = (dx: number, dy: number) => !PRACA.has(ladrilho(ro, 'rua', x + dx, y + dy));
  if (rua(0, 1)) {
    r(c, X, Y + 9, PX, 7, '#a89e88');
    r(c, X, Y + 9, PX, 1, '#f2ebdc');
    r(c, X, Y + 15, PX, 1, '#6e6656');
  }
  if (rua(0, -1)) r(c, X, Y, PX, 3, '#bfb5a0');
  if (rua(-1, 0)) r(c, X, Y, 3, PX, '#b8ae98');
  if (rua(1, 0)) r(c, X + 13, Y, 3, PX, '#9e947e');
}

function terra(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#80623f');
  for (let k = 0; k < 9; k++) r(c, X + Math.floor(sorte(x, y, k) * 15), Y + Math.floor(sorte(x, y, k + 20) * 15), 1 + (k % 2), 1, escolhe(['#6e5232', '#957450', '#5e4428'], sorte(x, y, k + 40)));
}

function grama(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#5a843a');
  for (let k = 0; k < 14; k++) {
    const gx = X + Math.floor(sorte(x, y, k) * 15);
    const gy = Y + Math.floor(sorte(x, y, k + 30) * 14);
    r(c, gx, gy, 1, 2, escolhe(['#77a64a', '#4a6e2c', '#86b456'], sorte(x, y, k + 60)));
  }
  const flor = sorte(x, y, 99);
  if (flor < 0.12) r(c, X + 4 + Math.floor(flor * 50), Y + 6, 2, 2, escolhe(['#f4e7a0', '#f0f0f0', '#e88aa0'], sorte(x, y, 98)));
}

/** A borda de pedra do jardim (o meio-fio), só nos lados que dão para a rua. */
function bordaDoJardim(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  const RUAS = new Set<number>([RUA.PEDRA, RUA.MARMORE, RUA.DEGRAU, RUA.BASALTO, RUA.TERRA]);
  const fora = (dx: number, dy: number) => RUAS.has(ladrilho(ro, 'rua', x + dx, y + dy));
  const meioFio = '#b4aa94';
  if (fora(0, -1)) {
    r(c, X, Y, PX, 3, meioFio);
    r(c, X, Y, PX, 1, '#d4cab4');
  }
  if (fora(0, 1)) {
    r(c, X, Y + 12, PX, 4, meioFio);
    r(c, X, Y + 15, PX, 1, '#6a6252');
  }
  if (fora(-1, 0)) r(c, X, Y, 3, PX, meioFio);
  if (fora(1, 0)) r(c, X + 13, Y, 3, PX, tom(meioFio, -0.12));
}

/** Onde a rua encosta no degrau da praça: o meio-fio de pedra clara e a sarjeta (a praça e a rua se encontram). */
function meioFioDaPraca(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  const praca = (dx: number, dy: number) => ladrilho(ro, 'rua', x + dx, y + dy) === RUA.DEGRAU;
  const meio = '#b8ae98';
  const sarjeta = '#3e3a32';
  if (praca(0, 1)) {
    r(c, X, Y + 11, PX, 2, sarjeta);
    r(c, X, Y + 13, PX, 3, meio);
    r(c, X, Y + 13, PX, 1, '#d8cfba');
  }
  if (praca(0, -1)) {
    r(c, X, Y, PX, 3, meio);
    r(c, X, Y + 3, PX, 2, sarjeta);
  }
  if (praca(-1, 0)) {
    r(c, X, Y, 3, PX, meio);
    r(c, X + 3, Y, 2, PX, sarjeta);
  }
  if (praca(1, 0)) {
    r(c, X + 11, Y, 2, PX, sarjeta);
    r(c, X + 13, Y, 3, PX, tom(meio, -0.1));
  }
}

/** A CERCA VIVA: folhas fechadas, o alto aparado e a frente mais escura (só se entra pelo portão). */
function sebe(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  chaoRua(c, ro, RUA.GRAMA, X, Y, x, y);
  r(c, X, Y, PX, PX, '#2e5a26');
  for (let k = 0; k < 10; k++) r(c, X + Math.floor(sorte(x, y, k) * 13), Y + Math.floor(sorte(x, y, k + 20) * 10), 3, 2, escolhe(['#3a6c2e', '#24481e', '#447a34'], sorte(x, y, k + 40)));
  r(c, X, Y, PX, 2, '#5a8a3e');
  if (ladrilho(ro, 'rua', x, y + 1) !== RUA.SEBE) {
    r(c, X, Y + 11, PX, 5, '#1e3a1a');
    r(c, X, Y + 11, PX, 1, '#2a4a22');
    if (sorte(x, y, 77) < 0.25) r(c, X + 4 + Math.floor(sorte(x, y, 78) * 8), Y + 5, 2, 2, escolhe(['#f0f0f0', '#e88aa0'], sorte(x, y, 79)));
  }
}

/** Junto da parede (ou do muro), a rua fica na sombra: mais escura, com musgo e a sarjeta por onde a água da chuva escorre. */
function sombraDaParede(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  const acima = ladrilho(ro, 'rua', x, y - 1);
  if (acima !== RUA.PAREDE && acima !== RUA.MURO) return;
  c.fillStyle = 'rgba(20,14,8,0.32)';
  c.fillRect(X, Y, PX, 5);
  c.fillStyle = 'rgba(20,14,8,0.15)';
  c.fillRect(X, Y + 5, PX, 4);
  r(c, X, Y + 9, PX, 2, '#3e3a32'); // a sarjeta
  r(c, X, Y + 9, PX, 1, '#4c5a5a');
  if (sorte(x, y, 90) < 0.5) r(c, X + Math.floor(sorte(x, y, 91) * 12), Y + 2, 3, 2, '#55663a'); // musgo na sombra
}

function madeira(c: Ctx, X: number, Y: number, x: number, y: number) {
  for (let k = 0; k < 4; k++) {
    const cor = escolhe(['#8a5a34', '#7e5030', '#94623a'], sorte(x, y, k));
    r(c, X, Y + k * 4, PX, 4, cor);
    r(c, X, Y + k * 4 + 3, PX, 1, '#4e2e18');
    r(c, X + ((x * 5 + k * 7) % 14), Y + k * 4, 1, 3, '#4e2e18');
    r(c, X + ((x * 3 + k * 5) % 12) + 2, Y + k * 4 + 1, 1, 1, '#2a1a0e');
  }
}

function muro(c: Ctx, X: number, Y: number, x: number, y: number, frente: boolean) {
  // o muro de Roma: blocos grandes de tufo, com a face aparecendo se a rua está embaixo
  r(c, X, Y, PX, PX, '#7a6c58');
  for (let f = 0; f < 2; f++) for (let k = 0; k < 2; k++) {
    const bx = X + k * 8 + (f % 2) * 4 - 4;
    const cor = escolhe(['#8a7a62', '#7e6e58', '#948468'], sorte(x, y, f * 2 + k));
    r(c, Math.max(X, bx + 1), Y + f * 8 + 1, 7, 6, cor);
  }
  r(c, X, Y, PX, 2, '#a89878');
  if (frente) {
    r(c, X, Y + 9, PX, 7, '#5a4e40');
    r(c, X, Y + 9, PX, 1, '#3a3228');
    for (let k = 0; k < 3; k++) r(c, X + k * 6 + (x % 2) * 3, Y + 10, 1, 6, '#463c30');
  }
}

function bueiro(c: Ctx, X: number, Y: number, x: number, y: number) {
  pedra(c, X, Y, x, y);
  r(c, X + 2, Y + 2, 12, 12, '#3a3a3e');
  r(c, X + 3, Y + 3, 10, 10, '#16161a');
  for (let k = 0; k < 4; k++) r(c, X + 4 + k * 2 + (k > 1 ? 1 : 0), Y + 3, 1, 10, '#4a4a52');
  r(c, X + 2, Y + 2, 12, 1, '#6a6a72');
}

function fora(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A ROMA QUE AINDA NÃO FOI FEITA: uma planta azul, com as linhas do desenho da cidade por vir
  r(c, X, Y, PX, PX, '#141a26');
  if (x % 4 === 0) r(c, X, Y, 1, PX, '#1c2638');
  if (y % 4 === 0) r(c, X, Y, PX, 1, '#1c2638');
  const v = sorte(x >> 2, y >> 2, 5);
  if (v < 0.35 && x % 4 === 1 && y % 4 === 1) {
    // o contorno de uma casa que ainda vai existir
    c.strokeStyle = '#2a3a58';
    c.lineWidth = 1;
    c.strokeRect(X + 0.5, Y + 0.5, PX * 2 - 1, PX * 2 - 1);
  }
}

/** O chão que fica embaixo de uma coisa (o mais comum em volta). */
function chaoEmVolta(ro: Roma, x: number, y: number): number {
  const conta = new Map<number, number>();
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]] as const) {
    const t = ladrilho(ro, 'rua', x + dx, y + dy);
    if (t === RUA.PEDRA || t === RUA.MARMORE || t === RUA.GRAMA || t === RUA.TERRA || t === RUA.MADEIRA || t === RUA.DEGRAU || t === RUA.BASALTO) conta.set(t, (conta.get(t) ?? 0) + 1);
  }
  let melhor: number = RUA.PEDRA;
  let n = 0;
  for (const [t, k] of conta) if (k > n) [melhor, n] = [t, k];
  return melhor;
}

const SEM_FACE = new Set<number>([RUA.MURO, RUA.FORA, RUA.ENTULHO]);

function chaoRua(c: Ctx, ro: Roma, t: number, X: number, Y: number, x: number, y: number) {
  switch (t) {
    case RUA.FORA:
      return fora(c, X, Y, x, y);
    case RUA.PEDRA:
      pedra(c, X, Y, x, y);
      sombraDaParede(c, ro, X, Y, x, y);
      return meioFioDaPraca(c, ro, X, Y, x, y);
    case RUA.SEBE:
      return sebe(c, ro, X, Y, x, y);
    case RUA.MARMORE:
      return marmore(c, X, Y, x, y, ro);
    case RUA.DEGRAU:
      return degrau(c, ro, X, Y, x, y);
    case RUA.TERRA:
      return terra(c, X, Y, x, y);
    case RUA.GRAMA:
      grama(c, X, Y, x, y);
      return bordaDoJardim(c, ro, X, Y, x, y);
    case RUA.MADEIRA:
      // o chão de dentro: tábuas na loja de vinhos, mármore nos templos e na Basílica
      return ro.predios.some((p) => p.tipo === 'pequeno' && p.jeito !== 'vinhos' && x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) ? marmore(c, X, Y, x, y) : madeira(c, X, Y, x, y);
    case RUA.BASALTO:
      return basalto(c, X, Y, x, y);
    case RUA.ESCADARIA:
      return escadaria(c, X, Y, y);
    case RUA.MURETA:
      return mureta(c, ro, X, Y, x, y);
    case RUA.MURO:
      return muro(c, X, Y, x, y, !SEM_FACE.has(ladrilho(ro, 'rua', x, y + 1)));
    case RUA.BUEIRO:
      return bueiro(c, X, Y, x, y);
    case RUA.PAREDE:
      // embaixo de um prédio (só aparece onde o desenho dele é vazado, como em volta do templo redondo)
      chaoRua(c, ro, chaoEmVolta(ro, x, y), X, Y, x, y);
      c.fillStyle = 'rgba(20,14,8,0.4)';
      return c.fillRect(X, Y, PX, PX);
    case RUA.MOVEL: {
      const m = ro.moveis.find((k) => k.x === x && k.y === y);
      if (!m) return chaoRua(c, ro, chaoEmVolta(ro, x, y), X, Y, x, y);
      if (m.tipo === 'coluna-interna' || m.tipo === 'altar' || m.tipo === 'estatua-maos' || m.tipo === 'mesa-cambio') marmore(c, X, Y, x, y);
      else madeira(c, X, Y, x, y);
      return movelDaCasa(c, m.tipo, X, Y);
    }
    default:
      // embaixo da fonte, da árvore, da coluna, da placa, da banca e do entulho: o chão de volta
      return chaoRua(c, ro, chaoEmVolta(ro, x, y), X, Y, x, y);
  }
}

function movelDaCasa(c: Ctx, tipo: Roma['moveis'][number]['tipo'], X: number, Y: number) {
  if (tipo === 'barril') {
    r(c, X + 3, Y + 1, 10, 14, '#6a4020');
    r(c, X + 3, Y + 3, 10, 1, '#3a3a3a');
    r(c, X + 3, Y + 11, 10, 1, '#3a3a3a');
    r(c, X + 4, Y + 1, 8, 2, '#8a5a30');
    r(c, X + 5, Y + 2, 6, 1, '#4a2a10');
  } else if (tipo === 'balcao') {
    r(c, X, Y + 2, PX, 12, '#5a3418');
    r(c, X, Y + 2, PX, 3, '#8a5a30');
    r(c, X + 3, Y + 1, 3, 3, '#c8c0a0'); // um caneco
    r(c, X + 10, Y + 1, 2, 3, '#4a6a3a'); // uma garrafa
  } else if (tipo === 'mesa') {
    r(c, X + 1, Y + 3, 14, 9, '#7a4a24');
    r(c, X + 1, Y + 3, 14, 2, '#9a6a3a');
    r(c, X + 2, Y + 12, 2, 3, '#4a2a10');
    r(c, X + 12, Y + 12, 2, 3, '#4a2a10');
    r(c, X + 5, Y + 5, 3, 2, '#c8c0a0'); // canecos e um prato de azeitonas
    r(c, X + 9, Y + 5, 4, 3, '#d8d0b8');
    r(c, X + 10, Y + 6, 1, 1, '#3a4a20');
    r(c, X + 11, Y + 6, 1, 1, '#3a4a20');
  } else if (tipo === 'mesa-cambio') {
    // a mesa do cambista: pano verde, pilhas de moedas de cores diferentes e a balança
    r(c, X, Y + 3, PX, 10, '#5a3418');
    r(c, X, Y + 3, PX, 8, '#2e5a3a');
    r(c, X, Y + 3, PX, 1, '#4a7a52');
    for (let k = 0; k < 4; k++) r(c, X + 2 + k * 3, Y + 6 - (k % 2), 2, 3 + (k % 2), escolhe(['#d8b040', '#c0c0c8', '#b87a40'], k / 3));
    r(c, X + 13, Y + 4, 1, 5, '#8a7a4a');
    r(c, X + 11, Y + 4, 5, 1, '#8a7a4a');
  } else if (tipo === 'coluna-interna') {
    // a coluna vista de cima, de dentro: a base quadrada e o fuste redondo
    r(c, X + 1, Y + 1, 14, 14, '#bdb29e');
    r(c, X + 3, Y + 3, 10, 10, '#ece4d4');
    r(c, X + 4, Y + 4, 8, 8, '#f6f0e4');
    r(c, X + 5, Y + 11, 7, 2, '#c8bea8');
  } else if (tipo === 'altar') {
    // o altar de pedra com a chama pequena e as cinzas
    r(c, X + 1, Y + 4, 14, 11, '#d8cfbc');
    r(c, X + 1, Y + 4, 14, 2, '#ece4d2');
    r(c, X + 2, Y + 12, 12, 1, '#a89e88');
    r(c, X + 5, Y + 6, 6, 4, '#6a6258');
    r(c, X + 6, Y + 3, 4, 4, '#f2a03a');
    r(c, X + 7, Y + 1, 2, 3, '#f8e070');
  } else if (tipo === 'estatua-maos') {
    // A CONCÓRDIA: a estátua de duas pessoas de mãos dadas (de bronze, verde de tempo)
    r(c, X - 1, Y + 10, 18, 6, '#c8bea8');
    r(c, X + 2, Y - 10, 5, 20, '#5f8a76');
    r(c, X + 9, Y - 10, 5, 20, '#527a68');
    r(c, X + 3, Y - 14, 4, 4, '#6f9a86');
    r(c, X + 9, Y - 14, 4, 4, '#628a78');
    r(c, X + 6, Y - 4, 4, 2, '#8ab09c'); // as mãos dadas, polidas de tanta gente tocar
  } else {
    r(c, X + 1, Y + 6, 14, 4, '#7a4a24');
    r(c, X + 1, Y + 6, 14, 1, '#9a6a3a');
    r(c, X + 2, Y + 10, 2, 4, '#4a2a10');
    r(c, X + 12, Y + 10, 2, 4, '#4a2a10');
  }
}

// ------------------------------------------------------------------ os telhados e por baixo

function tabua(c: Ctx, X: number, Y: number, x: number, y: number) {
  // a tábua sobre o beco: duas tábuas compridas, com corda dos lados e a sombra lá embaixo
  r(c, X, Y + 1, PX, 14, 'rgba(0,0,0,0.25)');
  for (let k = 0; k < 2; k++) {
    const cor = escolhe(['#a07040', '#946436'], sorte(x, y, k));
    r(c, X + 1 + k * 7, Y, 7, PX, cor);
    r(c, X + 1 + k * 7, Y, 1, PX, tom(cor, 0.2));
    r(c, X + 7 + k * 7, Y, 1, PX, '#5a3818');
  }
  if (y % 2 === 0) r(c, X, Y + 6, PX, 1, '#d8c8a0');
}

function rocha(c: Ctx, X: number, Y: number, x: number, y: number, parede: boolean) {
  r(c, X, Y, PX, PX, '#191513');
  for (let k = 0; k < 5; k++) r(c, X + Math.floor(sorte(x, y, k) * 14), Y + Math.floor(sorte(x, y, k + 9) * 14), 2, 2, '#241f1b');
  if (parede) {
    // a parede do túnel: tijolos romanos finos e compridos, úmidos embaixo
    for (let f = 0; f < 4; f++) {
      for (let k = -1; k < 3; k++) {
        const bx = X + k * 7 + (f % 2) * 3;
        const cor = escolhe(['#5a4030', '#4e3628', '#644838'], sorte(x * 3 + k, y * 4 + f, 2));
        const x0 = Math.max(X, bx);
        const x1 = Math.min(X + PX, bx + 6);
        if (x1 > x0) r(c, x0, Y + f * 4, x1 - x0, 3, cor);
      }
    }
    r(c, X, Y + 13, PX, 3, '#2e3a30');
    if (sorte(x, y, 44) < 0.3) r(c, X + 6, Y + 12, 1, 4, '#3a5a48'); // uma gota escorrendo
  }
}

function tunel(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#3a3530');
  for (let k = 0; k < 4; k++) r(c, X + Math.floor(sorte(x, y, k) * 12), Y + Math.floor(sorte(x, y, k + 9) * 12), 4, 3, escolhe(['#433d36', '#34302a'], sorte(x, y, k + 3)));
  if (sorte(x, y, 70) < 0.12) r(c, X + 3, Y + 7, 7, 3, '#2a3c3e'); // poça
}

function canal(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#1c342e');
  r(c, X, Y, PX, 2, '#4a443a'); // a beirada
  for (let k = 0; k < 3; k++) r(c, X + ((x * 7 + y * 3 + k * 5) % 13), Y + 5 + k * 4, 3, 1, "#2e5248");
}

// ------------------------------------------------------------------ os pedaços

/** Pinta um pedaço (16 × 16 quadradinhos) de um andar. No andar dos telhados, só as tábuas (o resto é o desenho dos prédios). */
export function pintarPedaco(c: Ctx, ro: Roma, andar: 'rua' | 'telhado' | 'baixo', px: number, py: number) {
  c.clearRect(0, 0, PEDACO * PX, PEDACO * PX);
  for (let j = 0; j < PEDACO; j++) {
    for (let i = 0; i < PEDACO; i++) {
      const x = px * PEDACO + i;
      const y = py * PEDACO + j;
      if (x >= LARGURA || y >= ALTURA) continue;
      const X = i * PX;
      const Y = j * PX;
      const t = ladrilho(ro, andar, x, y);
      if (andar === 'rua') chaoRua(c, ro, t, X, Y, x, y);
      else if (andar === 'telhado') {
        if (t === CIMA.TABUA) tabua(c, X, Y, x, y);
      } else if (t === BAIXO.TUNEL) tunel(c, X, Y, x, y);
      else if (t === BAIXO.CANAL) canal(c, X, Y, x, y);
      else rocha(c, X, Y, x, y, ladrilho(ro, 'baixo', x, y + 1) !== BAIXO.ROCHA);
    }
  }
}

// ------------------------------------------------------------------ os prédios

function telhas(c: Ctx, p: Predio, w: number, h: number) {
  // o bronze do templo é de chapas com rebite (verde de tempo); o resto, telha de barro
  const bronze = p.jeito === 'concordia' || p.jeito === 'vesta';
  for (let y = 0; y < h; y += 4) {
    for (let x = -((y / 4) % 2) * 3; x < w; x += 6) {
      const cor = tom(p.telhado, (sorte(x, y, p.x) - 0.5) * (bronze ? 0.12 : 0.22));
      r(c, Math.max(0, x), y, Math.min(6, w - x), 4, cor);
      r(c, Math.max(0, x), y + 3, Math.min(6, w - x), 1, tom(p.telhado, -0.35));
      if (!bronze) r(c, Math.max(0, x) + 1, y, 1, 3, tom(p.telhado, 0.25));
      else if (sorte(x, y, 3) < 0.3) r(c, Math.max(0, x) + 2, y + 1, 1, 1, '#9ac0aa');
    }
  }
  r(c, 0, 0, w, 2, tom(p.telhado, -0.45)); // a cumeeira lá atrás
  r(c, 0, h - 2, w, 2, tom(p.telhado, -0.5)); // a beirada que faz sombra na parede
  for (let k = 0; k < 3; k++) if (sorte(p.x, p.y, k) < 0.5) r(c, Math.floor(sorte(p.x, k, 1) * (w - 4)), Math.floor(sorte(p.y, k, 2) * (h - 6)) + 2, 3, 2, bronze ? '#3e6a58' : '#5a6a38');
}

function janela(c: Ctx, x: number, y: number, p: Predio, k: number) {
  const tapada = p.jeito === 'livreiro';
  r(c, x - 1, y - 1, 8, 10, tom(p.parede, -0.3));
  r(c, x, y, 6, 8, tapada ? '#6a4a2a' : '#1e1a22');
  if (tapada) {
    // a livraria fechada: tábuas pregadas por cima das venezianas
    r(c, x - 2, y + 2, 10, 2, '#8a6a40');
    r(c, x - 2, y + 5, 10, 2, '#7a5a34');
    return;
  }
  r(c, x + 2, y + 1, 2, 2, '#3a3448');
  r(c, x - 3, y, 2, 8, '#5a3a1e');
  r(c, x + 7, y, 2, 8, '#5a3a1e');
  if (p.jeito === 'tecelao') r(c, x - 1, y + 8, 8, 6, escolhe(['#3a6ab4', '#c84a3a', '#e8b83a', '#4a9a5a'], sorte(p.x, k, 9)));
  if (p.jeito === 'perfumista') for (let f = 0; f < 3; f++) r(c, x + f * 2, y + 5, 1, 3, escolhe(['#c060c0', '#60a0e0', '#e0a040', '#e06080'], sorte(p.x + k, f, 4)));
  if (p.jeito === 'escriba') r(c, x + 1, y + 4, 4, 3, '#e8dcc0'); // alguém copiando na janela
}

function porta(c: Ctx, x: number, y: number, p: Predio, aberta: boolean) {
  const alta = 22;
  r(c, x - 1, y - alta - 1, PX + 2, alta + 1, tom(p.parede, -0.4));
  r(c, x + 1, y - alta, PX - 2, alta, aberta ? '#140e0a' : '#5a3418');
  if (!aberta) {
    for (let k = 0; k < 3; k++) r(c, x + 3 + k * 4, y - alta, 1, alta, '#3a2010');
    r(c, x + 11, y - alta / 2, 2, 2, '#c8a040');
  } else r(c, x + 1, y - 6, PX - 2, 6, 'rgba(255,200,120,0.25)');
  if (p.tipo === 'casa' && p.jeito !== 'livreiro') {
    // trancada: a barra de ferro atravessada e o cadeado
    r(c, x - 1, y - 12, PX + 2, 2, '#3a3a40');
    r(c, x - 1, y - 12, PX + 2, 1, '#6a6a72');
    r(c, x + 6, y - 11, 4, 4, '#8a7a3a');
  }
  if (p.jeito === 'livreiro') {
    for (let k = 0; k < alta - 2; k++) {
      r(c, x + 2 + Math.floor((k * 11) / alta), y - alta + 1 + k, 2, 1, '#8a6a40');
      r(c, x + 12 - Math.floor((k * 11) / alta), y - alta + 1 + k, 2, 1, '#8a6a40');
    }
    r(c, x + 4, y - 15, 8, 7, '#f0e8d0'); // o aviso
    r(c, x + 5, y - 13, 6, 1, '#4a3a2a');
    r(c, x + 5, y - 11, 4, 1, '#4a3a2a');
    r(c, x + 7, y - 9, 2, 2, '#b83a2a'); // o selo do Censor
  }
}

/** A porta em que dá para entrar: a soleira de pedra e a lanterna de bronze do lado (de noite, acesa). */
function soleira(c: Ctx, portaX: number, total: number) {
  r(c, portaX - 2, total - 3, PX + 4, 3, '#cfc6b4');
  r(c, portaX - 2, total - 3, PX + 4, 1, '#ece4d2');
  const lx = portaX + PX + 3;
  r(c, lx + 1, total - 26, 4, 1, '#3a2a1a');
  r(c, lx + 2, total - 25, 1, 2, '#3a2a1a');
  r(c, lx, total - 23, 5, 7, '#4a3a20');
  r(c, lx + 1, total - 22, 3, 5, '#f2c14e');
}

/** As paredes do lado: as beiradas da fachada e do telhado ficam mais escuras (o prédio ganha volume). */
function lados(c: Ctx, w: number, total: number, cor: string) {
  r(c, 0, 0, 2, total, tom(cor, -0.35));
  r(c, w - 3, 0, 3, total, tom(cor, -0.45));
}

/** Pinta um prédio fechado (telhado e fachada). O canvas tem w × (h + alto) quadradinhos. */
export function pintarPredio(c: Ctx, p: Predio) {
  const w = p.w * PX;
  const total = (p.h + p.alto) * PX;
  const fachadaY = total - FACHADA * PX;
  c.clearRect(0, 0, w, total);
  if (p.jeito === 'senado') return pintarCuria(c, p, w, total);
  if (p.jeito === 'concordia') return pintarConcordia(c, p, w, total);
  if (p.jeito === 'basilica') return pintarBasilica(c, p, w, total, fachadaY);
  if (p.jeito === 'vesta') return pintarVesta(c, p, w, total);
  telhas(c, p, w, fachadaY);
  // a fachada: reboco com manchas, tijolos aparecendo onde caiu o reboco e a barra suja embaixo
  r(c, 0, fachadaY, w, FACHADA * PX, p.parede);
  for (let k = 0; k < 12; k++) r(c, Math.floor(sorte(p.x, k, 3) * (w - 3)), fachadaY + 3 + Math.floor(sorte(p.y, k, 5) * 22), 3, 2, tom(p.parede, -0.08));
  if (p.jeito !== 'perfumista' && p.jeito !== 'escriba') {
    const tijolos = Math.floor(sorte(p.x, p.y, 7) * (w - 16));
    for (let k = 0; k < 3; k++) r(c, tijolos + (k % 2) * 3, fachadaY + 6 + k * 3, 9, 2, '#a05a3a');
  }
  r(c, 0, total - 4, w, 4, tom(p.parede, -0.3));
  r(c, 0, fachadaY, w, 2, 'rgba(0,0,0,0.35)');
  const portaX = (p.porta !== undefined ? p.porta - p.x : Math.floor(p.w / 2)) * PX;
  let k = 0;
  for (let jx = 6; jx < w - 10; jx += 22) {
    if (Math.abs(jx + 3 - (portaX + 8)) < 16) continue;
    janela(c, jx, fachadaY + 6, p, k++);
  }
  porta(c, portaX, total - 2, p, p.tipo === 'pequeno');
  if (p.tipo !== 'casa') soleira(c, portaX, total);
  jeitoDaLoja(c, p, w, total, fachadaY, portaX);
  c.globalAlpha = 0.6;
  lados(c, w, fachadaY, p.telhado);
  lados(c, w, total, p.parede);
  c.globalAlpha = 1;
}

/** O que só cada loja tem na frente. */
function jeitoDaLoja(c: Ctx, p: Predio, w: number, total: number, fachadaY: number, portaX: number) {
  const chamine = (cx: number, brasa: boolean) => {
    r(c, cx, 2, 8, 12, '#7a5040');
    r(c, cx - 1, 1, 10, 3, '#5a3a2c');
    r(c, cx + 2, 1, 4, 2, brasa ? '#e8762a' : '#1a1410');
  };
  switch (p.jeito) {
    case 'lamparinas':
      // AS LAMPARINAS: uma fileira de lanternas penduradas numa vara, cada uma de um feitio
      r(c, 2, fachadaY + 1, w - 4, 1, '#3a2a1a');
      for (let k = 0; k < 5; k++) {
        const lx = 6 + k * Math.floor((w - 14) / 4);
        r(c, lx + 2, fachadaY + 2, 1, 2 + (k % 2) * 2, '#3a2a1a');
        const ly = fachadaY + 4 + (k % 2) * 2;
        r(c, lx, ly, 5, 6, '#2a2420');
        r(c, lx + 1, ly + 1, 3, 4, escolhe(['#f2c14e', '#f0a040', '#f8e080'], k / 3));
        if (k % 2) r(c, lx - 1, ly, 7, 1, '#5a4030');
      }
      break;
    case 'livreiro':
      // o escrito apagado com tinta: ainda dá para ler LIVROS por baixo
      r(c, 8, fachadaY + 3, w - 16, 3, '#2a2420');
      r(c, 10, fachadaY + 4, w - 20, 1, '#5a5040');
      break;
    case 'perfumista': {
      // o toldo roxo listrado e um vaso de jasmim do lado da porta
      for (let k = 0; k < w; k += 6) r(c, k, fachadaY, 3, 6, '#7a3a8a');
      for (let k = 3; k < w; k += 6) r(c, k, fachadaY, 3, 6, '#e8d8f0');
      r(c, 0, fachadaY + 6, w, 1, 'rgba(0,0,0,0.35)');
      r(c, portaX + 19, total - 10, 6, 7, '#a0603a');
      for (let k = 0; k < 5; k++) r(c, portaX + 18 + (k % 3) * 3, total - 15 + Math.floor(k / 3) * 3, 2, 2, k % 2 ? '#f4f4f0' : '#4a7a2a');
      break;
    }
    case 'vinhos':
      // ânforas encostadas e o ramo de folhas pendurado em cima da porta (o sinal de vinho)
      for (let k = 0; k < 3; k++) {
        const ax = 4 + k * 7;
        r(c, ax + 1, total - 18, 4, 2, '#a85a32');
        r(c, ax, total - 16, 6, 10, '#b8683a');
        r(c, ax + 2, total - 6, 2, 3, '#8a4a28');
        r(c, ax + 1, total - 15, 1, 6, '#d08a52');
      }
      r(c, portaX + 4, fachadaY - 2, 8, 6, '#3e6a2a');
      r(c, portaX + 6, fachadaY + 3, 4, 3, '#5a8a3a');
      r(c, portaX + 7, fachadaY + 6, 2, 3, '#6a2a5a'); // um cacho de uva
      break;
    case 'bronze': {
      // a fundição: fuligem na parede, a chaminé com brasa e um Censor de bronze pela metade na porta
      for (let k = 0; k < 6; k++) r(c, Math.floor(sorte(p.x, k, 30) * (w - 8)), fachadaY + 2, 8, 6 + (k % 3) * 3, 'rgba(30,24,20,0.35)');
      chamine(w - 18, true);
      const sx = portaX + 20;
      r(c, sx, total - 22, 9, 18, '#a8743a');
      r(c, sx + 1, total - 22, 2, 18, '#c8944a');
      r(c, sx + 2, total - 26, 5, 4, '#2a2420'); // sem cabeça
      r(c, sx - 1, total - 4, 11, 3, '#5a4a40');
      break;
    }
    case 'escriba':
      // pilhas de pergaminho na porta e o tinteiro pintado na placa
      for (let k = 0; k < 4; k++) r(c, portaX - 14 + (k % 2) * 4, total - 6 - Math.floor(k / 2) * 4, 7, 4, k % 2 ? '#e8dcc0' : '#d8c8a0');
      r(c, portaX + 20, fachadaY + 3, 12, 9, '#5a3418');
      r(c, portaX + 24, fachadaY + 6, 4, 4, '#1a1a2a');
      r(c, portaX + 27, fachadaY + 3, 1, 4, '#f0f0f0'); // a pena
      break;
    case 'tinturaria':
      // as tinas de cor na frente e os panos tingidos pendurados no alto
      for (let k = 0; k < 3; k++) {
        const tx = 4 + k * 12 + (k > 0 && Math.abs(4 + k * 12 - portaX) < 16 ? 20 : 0);
        if (tx > w - 12) continue;
        r(c, tx, total - 9, 10, 7, '#6a4a2a');
        r(c, tx + 1, total - 9, 8, 3, escolhe(['#3a4aa4', '#a42a4a', '#d8a020'], k / 3));
      }
      r(c, 2, fachadaY + 2, w - 4, 1, '#d8c8a0');
      for (let k = 0; k < 6; k++) r(c, 4 + k * Math.floor((w - 12) / 5), fachadaY + 3, 6, 10, escolhe(['#3a4aa4', '#a42a4a', '#d8a020', '#2a7a5a', '#7a3a8a'], sorte(p.x, k, 40)));
      break;
    case 'oleiro':
      // vasos e ânforas na calçada e o forno com fumaça
      for (let k = 0; k < 5; k++) {
        const vx = 3 + k * 9 + (Math.abs(3 + k * 9 - portaX) < 18 ? 24 : 0);
        if (vx > w - 8) continue;
        const alto = 6 + (k % 3) * 3;
        r(c, vx, total - alto - 2, 6, alto, escolhe(['#b8683a', '#a85a32', '#c8784a'], k / 5));
        r(c, vx + 1, total - alto - 3, 4, 1, '#8a4a28');
      }
      chamine(8, false);
      break;
    case 'barbeiro':
      // a cadeira na porta e a navalha pintada na placa
      r(c, portaX + 20, total - 14, 10, 3, '#7a4a24');
      r(c, portaX + 28, total - 24, 2, 12, '#5a3418');
      r(c, portaX + 21, total - 11, 2, 8, '#4a2a10');
      r(c, portaX + 27, total - 11, 2, 8, '#4a2a10');
      r(c, portaX - 16, fachadaY + 3, 12, 8, '#e8d8b0');
      r(c, portaX - 14, fachadaY + 6, 8, 2, '#a8b0b8');
      r(c, portaX - 7, fachadaY + 5, 2, 4, '#5a3418');
      break;
  }
}

/** Um frontão (o triângulo em cima das colunas), com um desenho no meio. */
function frontao(c: Ctx, x0: number, w: number, base: number, altura: number, cor: string, desenho: (cx: number, cy: number) => void) {
  for (let k = 0; k < altura; k++) {
    const meia = Math.round((w / 2) * (1 - k / altura));
    r(c, x0 + w / 2 - meia, base - k - 1, meia * 2, 1, k === 0 ? tom(cor, -0.2) : cor);
    r(c, x0 + w / 2 - meia, base - k - 1, 2, 1, tom(cor, 0.25));
    r(c, x0 + w / 2 + meia - 2, base - k - 1, 2, 1, tom(cor, 0.25));
  }
  desenho(x0 + w / 2, base - altura / 3);
}

function colunata(c: Ctx, x0: number, x1: number, topo: number, base: number, n: number, cor: string, pular: number | null = null) {
  for (let k = 0; k < n; k++) {
    const cx = Math.round(x0 + ((x1 - x0 - 8) * k) / (n - 1));
    if (pular !== null && Math.abs(cx + 4 - pular) < 6) continue;
    r(c, cx, topo + 3, 8, base - topo - 5, cor);
    r(c, cx + 2, topo + 3, 1, base - topo - 5, tom(cor, -0.15));
    r(c, cx + 5, topo + 3, 1, base - topo - 5, tom(cor, -0.15));
    r(c, cx + 1, topo + 3, 1, base - topo - 5, tom(cor, 0.4));
    r(c, cx - 1, topo, 10, 3, tom(cor, 0.2));
    r(c, cx - 1, base - 3, 10, 3, tom(cor, -0.1));
  }
}

function pintarCuria(c: Ctx, p: Predio, w: number, total: number) {
  // A CÚRIA DO SENADO: um caixote alto de tijolo com reboco imitando mármore em baixo, a porta de bronze
  // enorme, três janelas lá no alto e o frontão simples. A fachada é alta: o prédio mais sério do Fórum.
  const fachada = total - 5 * PX;
  telhas(c, p, w, fachada - 14);
  frontao(c, 0, w, fachada, 14, '#c88a64', (cx, cy) => {
    r(c, cx - 4, cy - 2, 8, 4, '#e8dcc8');
    r(c, cx - 1, cy - 1, 2, 2, '#3a2a20'); // o olho do Censor, posto por cima do que tinha antes
  });
  r(c, 0, fachada, w, total - fachada, p.parede);
  // os tijolos aparecendo no alto, onde o reboco caiu
  for (let y = fachada + 2; y < fachada + 40; y += 4) for (let x = (y % 8) * 1.5; x < w; x += 12) if (sorte(x, y, 21) < 0.35) r(c, x, y, 10, 3, tom(p.parede, -0.12 + sorte(x, y, 22) * 0.1));
  r(c, 0, fachada, w, 3, tom(p.parede, 0.25));
  // as três janelas altas
  for (let k = 0; k < 3; k++) {
    const jx = Math.round(w / 2 - 54 + k * 46);
    r(c, jx - 1, fachada + 8, 18, 22, tom(p.parede, -0.35));
    r(c, jx, fachada + 9, 16, 20, '#1e1a22');
    r(c, jx + 7, fachada + 9, 2, 20, tom(p.parede, -0.35));
    r(c, jx, fachada + 18, 16, 1, tom(p.parede, -0.35));
  }
  // o reboco imitando mármore na parte de baixo e a barra
  r(c, 0, total - 36, w, 32, '#e0d6c4');
  for (let k = 0; k < w; k += 24) r(c, k, total - 36, 1, 32, '#c4b8a0');
  r(c, 0, total - 36, w, 2, '#f4ecdc');
  r(c, 0, total - 4, w, 4, '#a89c84');
  // a porta de bronze, com os pregos em fileira
  const px = ((p.porta ?? p.x) - p.x) * PX;
  r(c, px - 6, total - 40, PX + 12, 38, '#5a4a3a');
  r(c, px - 4, total - 38, PX + 8, 36, '#7a5a2a');
  r(c, px + 7, total - 38, 2, 36, '#4a3418');
  for (let y = total - 34; y < total - 4; y += 5) for (let x = px - 2; x < px + PX + 2; x += 4) if (Math.abs(x - px - 7) > 2) r(c, x, y, 1, 1, '#d8b060');
  r(c, px - 8, total - 4, PX + 16, 4, '#d8cfbc'); // o degrau
  soleira(c, px + 6, total);
  c.globalAlpha = 0.5;
  lados(c, w, total, p.parede);
  c.globalAlpha = 1;
}

function pintarConcordia(c: Ctx, p: Predio, w: number, total: number) {
  // O TEMPLO DA CONCÓRDIA: o telhado de bronze verde, o frontão com as duas mãos e seis colunas na
  // frente, com a sombra da cela atrás. A porta fica no meio das colunas.
  const base = total - 2 * PX;
  telhas(c, p, w, base - 26);
  frontao(c, 0, w, base - 12, 14, '#ece4d4', (cx, cy) => {
    r(c, cx - 7, cy, 5, 3, '#8ab09c');
    r(c, cx + 2, cy, 5, 3, '#8ab09c');
    r(c, cx - 2, cy + 1, 4, 2, '#b8d8c4');
  });
  r(c, 0, base - 12, w, 10, '#ece4d4');
  r(c, 0, base - 12, w, 2, '#fbf6ec');
  for (let k = 4; k < w; k += 10) r(c, k, base - 8, 6, 3, '#d4cab6'); // o friso
  r(c, 0, base - 2, w, 2, '#c8bea8');
  r(c, 0, base, w, 2 * PX, '#2e2824'); // a sombra da cela
  const portaX = ((p.porta ?? p.x) - p.x) * PX;
  r(c, portaX, base + 6, PX, 2 * PX - 10, '#140e0a');
  r(c, portaX + 1, total - 10, PX - 2, 4, 'rgba(255,200,120,0.25)');
  colunata(c, 2, w - 2, base, total - 4, 6, '#f2ece0', portaX + 8);
  for (let k = 0; k < 2; k++) r(c, 0, total - 4 + k * 2, w, 2, k ? '#cfc6b4' : '#e2dac8');
  soleira(c, portaX, total);
}

function pintarBasilica(c: Ctx, p: Predio, w: number, total: number, fachadaY: number) {
  // A BASÍLICA JÚLIA: comprida, o telhado em duas águas e a fachada de duas fileiras de arcos (a de
  // cima com gente olhando, a de baixo aberta para a praça). O canto da direita tem a escada do telhado.
  telhas(c, p, w, fachadaY - 8);
  r(c, 0, fachadaY - 8, w, 8, '#d8cfbc');
  r(c, 0, fachadaY - 8, w, 2, '#ece4d4');
  r(c, 0, fachadaY, w, FACHADA * PX, p.parede);
  const portaX = ((p.porta ?? p.x) - p.x) * PX;
  for (let fila = 0; fila < 2; fila++) {
    const y = fachadaY - 6 + fila * 18;
    for (let x = 2; x < w - 14; x += 16) {
      const porta = fila === 1 && x - 2 === portaX;
      r(c, x, y + 3, 12, 12, porta ? '#140e0a' : '#2a2420');
      r(c, x + 2, y + 1, 8, 2, porta ? '#140e0a' : '#2a2420');
      r(c, x - 1, y + 2, 1, 13, tom(p.parede, -0.2));
      if (fila === 0 && sorte(x, p.y, 3) < 0.25) r(c, x + 4, y + 7, 4, 6, escolhe(['#c8784a', '#6a8ab4', '#b8a070'], sorte(x, 1, 4))); // alguém olhando a praça
      if (fila === 1 && !porta) r(c, x + 1, y + 13, 10, 2, '#4a3e34');
      if (porta) r(c, x + 1, y + 11, 10, 4, 'rgba(255,200,120,0.3)');
    }
    r(c, 0, y + 15, w, 2, tom(p.parede, 0.2));
  }
  r(c, 0, total - 2, w, 2, '#bdb29e');
  soleira(c, portaX, total);
  c.globalAlpha = 0.5;
  lados(c, w, total, p.parede);
  c.globalAlpha = 1;
}

function pintarVesta(c: Ctx, p: Predio, w: number, total: number) {
  // O TEMPLO DE VESTA: redondo, com o telhado em cone, colunas em volta e a fumaça do fogo que nunca
  // apaga saindo pelo buraco de cima.
  const cx = w / 2;
  const raio = w / 2 - 4;
  const base = total - 2 * PX;
  const topo = base - 4 * PX;
  // o corpo redondo (linha por linha, para ficar em pixel)
  for (let y = base - 6; y < total - 4; y++) {
    const t = (y - (base - 6)) / (total - 4 - (base - 6));
    const meia = Math.round(raio * Math.sqrt(Math.max(0, 1 - (1 - t) ** 2 * 0.04)));
    r(c, cx - meia, y, meia * 2, 1, '#2e2824');
  }
  for (let k = -3; k <= 3; k++) {
    const x = Math.round(cx + Math.sin((k / 3.4) * (Math.PI / 2)) * raio) - 3;
    const claro = 0.45 - Math.abs(k) * 0.08;
    r(c, x, base - 4, 6, total - base, tom('#e8e0cc', claro - 0.2));
    r(c, x + 1, base - 4, 1, total - base, '#fffaf0');
  }
  // a porta, entre as colunas do meio
  r(c, cx - 5, base + 6, 10, total - base - 10, '#140e0a');
  r(c, cx - 3, total - 10, 6, 4, 'rgba(255,170,80,0.55)');
  // o cone do telhado
  for (let y = topo; y < base - 4; y++) {
    const t = (y - topo) / (base - 4 - topo);
    const meia = Math.round(4 + (raio + 2 - 4) * t);
    r(c, cx - meia, y, meia * 2, 1, tom(p.telhado, (y % 4 === 0 ? -0.2 : 0) + (0.2 - t * 0.3)));
    r(c, cx - meia, y, 2, 1, tom(p.telhado, -0.35));
  }
  r(c, cx - 4, topo - 2, 8, 3, '#4a4038');
  // a fumaça
  for (let k = 0; k < 6; k++) r(c, cx - 3 + Math.round(Math.sin(k * 1.3) * 3), topo - 6 - k * 5, 6 - (k >> 1), 4, `rgba(220,220,220,${0.55 - k * 0.08})`);
  for (let k = 0; k < 2; k++) r(c, 2, total - 4 + k * 2, w - 4, 2, k ? '#cfc6b4' : '#e2dac8');
}

/** O prédio pequeno com o telhado tirado: só as paredes, para ver dentro (cada um do seu jeito). */
export function pintarPredioAberto(c: Ctx, p: Predio) {
  const w = p.w * PX;
  const total = (p.h + p.alto) * PX;
  c.clearRect(0, 0, w, total);
  const y0 = p.alto * PX;
  const cor = tom(p.parede, -0.15);
  r(c, 0, y0 - 10, w, PX + 10, cor);
  r(c, 0, y0 - 12, w, 3, tom(p.parede, 0.15));
  if (p.jeito === 'vinhos') {
    // as prateleiras com ânforas e jarras
    r(c, 14, y0 - 2, w - 28, 2, '#5a3418');
    for (let k = 0; k < 8; k++) r(c, 16 + k * 12, y0 - 9, 5, 7, escolhe(['#b8683a', '#a85a32', '#6a2a3a', '#c8c0a0'], sorte(k, 2, 3)));
  } else if (p.jeito === 'concordia') {
    // a parede da cela, com os nichos dos deuses e as oferendas
    for (let k = 0; k < 4; k++) {
      const nx = 12 + k * Math.floor((w - 30) / 3);
      r(c, nx, y0 - 8, 10, 12, tom(p.parede, -0.35));
      r(c, nx + 3, y0 - 6, 4, 8, '#d8cfbc');
    }
  } else if (p.jeito === 'basilica') {
    // a parede do fundo com as portas das lojinhas e os avisos de câmbio
    for (let x = 8; x < w - 16; x += 24) {
      r(c, x, y0 - 8, 12, 12, '#2a2420');
      r(c, x + 14, y0 - 6, 6, 5, '#e8dcc0');
    }
  }
  r(c, 0, y0, 4, p.h * PX, cor);
  r(c, w - 4, y0, 4, p.h * PX, cor);
  r(c, 0, y0, 4, 2, tom(p.parede, 0.15));
  r(c, w - 4, y0, 4, 2, tom(p.parede, 0.15));
  const frente = total - PX + 6;
  const portaX = ((p.porta ?? p.x) - p.x) * PX;
  r(c, 0, frente, portaX, 10, cor);
  r(c, portaX + PX, frente, w - portaX - PX, 10, cor);
  r(c, 0, frente, portaX, 2, tom(p.parede, 0.15));
  r(c, portaX + PX, frente, w - portaX - PX, 2, tom(p.parede, 0.15));
  if (p.jeito === 'concordia' || p.jeito === 'basilica') {
    // as bases das colunas da frente continuam lá, mesmo sem o telhado
    for (let x = 6; x < w - 8; x += p.jeito === 'basilica' ? 16 : 26) if (Math.abs(x + 4 - portaX - 8) > 10) r(c, x, frente - 2, 8, 12, '#f2ece0');
  }
}

// ------------------------------------------------------------------ os enfeites

/** O tamanho do desenho de cada enfeite (em quadradinhos) e quanto ele sobe e vai para a esquerda da base. */
export function caixaDoEnfeite(e: Enfeite): { w: number; h: number; dx: number; dy: number } {
  switch (e.tipo) {
    case 'pinheiro':
      return { w: 4, h: 5, dx: -1.5, dy: -4 };
    case 'cipreste':
      return { w: 1, h: 4, dx: 0, dy: -3 };
    case 'coluna':
      return { w: 1, h: 4, dx: 0, dy: -3 };
    case 'fonte':
      return { w: 2, h: 3, dx: 0, dy: -1 };
    case 'placa':
      return { w: 1, h: 2, dx: 0, dy: -1 };
    case 'entulho':
      return { w: 4, h: 2, dx: -1, dy: -1 };
    case 'banca':
      return { w: 3, h: 2, dx: 0, dy: -1 };
    case 'barris':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'lampiao':
      return { w: 1, h: 3, dx: 0, dy: -2 };
    case 'varal':
      return { w: (e.ate ?? e.x + 1) - e.x, h: 2, dx: 0, dy: -1 };
    case 'banco':
      return { w: 3, h: 2, dx: 0, dy: -1 };
    case 'vaso':
      return { w: 1, h: 2, dx: 0, dy: -1 };
    case 'cartaz':
      return { w: 1, h: 1, dx: 0, dy: 0 };
    case 'portao':
      return { w: 5, h: 2, dx: 0, dy: -1 };
    case 'estatua-censor':
      return { w: 2, h: 6, dx: 0, dy: -5 };
    case 'palanque':
      return { w: 5, h: 6, dx: 0, dy: -1 };
    case 'arco-pilar':
      return { w: 3, h: 6, dx: 0, dy: -5 };
    case 'arco-viga':
      return { w: 3, h: (e.ate ?? e.y) - e.y + 1, dx: 0, dy: -5 };
    case 'carroca':
      return { w: 3, h: 2, dx: 0, dy: -1 };
    case 'barricada':
      return { w: 1, h: (e.ate ?? e.y + 10) - e.y + 2, dx: 0, dy: -1 };
  }
}

export function pintarEnfeite(c: Ctx, e: Enfeite) {
  const { w, h } = caixaDoEnfeite(e);
  const W = w * PX;
  const H = h * PX;
  c.clearRect(0, 0, W, H);
  const s = (k: number) => sorte(e.x, e.y, k);
  switch (e.tipo) {
    case 'pinheiro': {
      // o pinheiro-manso de Roma: tronco fino e torto, copa larga e chata como um guarda-chuva
      r(c, W / 2 - 14, H - 5, 28, 5, 'rgba(0,0,0,0.25)');
      for (let k = 0; k < 40; k++) r(c, W / 2 - 1 + Math.round(Math.sin(k / 9) * 3), H - 4 - k, 4, 1, k % 7 === 0 ? '#3a2414' : '#5a3a22');
      for (let k = 0; k < 70; k++) {
        const ang = s(k) * Math.PI * 2;
        const raio = Math.sqrt(s(k + 100)) * 1;
        const x = W / 2 + Math.cos(ang) * raio * 30;
        const y = 16 + Math.sin(ang) * raio * 11;
        r(c, Math.round(x - 3), Math.round(y - 2), 6, 4, y < 14 ? '#5a8a3a' : escolhe(['#2e5a26', '#3a6a2c', '#24481e'], s(k + 200)));
      }
      break;
    }
    case 'cipreste': {
      r(c, 3, H - 4, 10, 4, 'rgba(0,0,0,0.25)');
      r(c, 7, H - 8, 2, 6, '#4a2e1a');
      for (let y = 2; y < H - 8; y++) {
        const largura = Math.max(2, Math.round(Math.sin((y / (H - 8)) * Math.PI * 0.9 + 0.2) * 6));
        r(c, 8 - largura, y, largura * 2, 1, y % 3 === 0 ? '#2a4a24' : '#1e3a1c');
        if (y % 4 === 1) r(c, 8 - largura + 1, y, 2, 1, '#3e6a32');
      }
      break;
    }
    case 'coluna': {
      r(c, 1, H - 4, 15, 4, 'rgba(0,0,0,0.25)');
      r(c, 1, H - 6, 14, 4, '#d0c8b6');
      r(c, 3, 8, 10, H - 14, '#ece4d4');
      for (let k = 0; k < 3; k++) r(c, 4 + k * 3, 8, 1, H - 14, '#cbc2ae');
      r(c, 1, 3, 14, 5, '#f4eee2');
      r(c, 0, 2, 16, 2, '#d8d0c0');
      if (e.id === 'col-3') r(c, 6, 18, 2, 10, '#8a8070'); // esta perdeu um pedaço
      if (e.id === 'col-2') for (let k = 0; k < 6; k++) r(c, 3 + (k % 2) * 6, 20 + k * 4, 3, 2, '#4a7a2a'); // e nesta sobe uma hera
      break;
    }
    case 'fonte': {
      // a fonte do peixe: bacia de pedra, água com brilhos e o peixe de bronze cuspindo água
      r(c, 2, 14, W - 4, H - 16, '#8a8272');
      r(c, 4, 16, W - 8, H - 22, '#3a6a8a');
      for (let k = 0; k < 6; k++) r(c, 6 + Math.floor(s(k) * (W - 14)), 18 + Math.floor(s(k + 9) * (H - 26)), 3, 1, '#8ac0d8');
      r(c, 2, 14, W - 4, 2, '#aaa292');
      r(c, W / 2 - 3, 4, 6, 14, '#7a6a3a');
      r(c, W / 2 - 5, 2, 10, 6, '#a88a3a');
      r(c, W / 2 + 4, 4, 2, 2, '#1a1410');
      r(c, W / 2 + 6, 5, 6, 1, '#b8e0f0');
      r(c, W / 2 + 11, 6, 1, 10, '#b8e0f0');
      break;
    }
    case 'placa': {
      r(c, 7, 8, 2, H - 8, '#5a3a1e');
      r(c, 1, 3, 14, 10, '#c8a060');
      r(c, 1, 3, 14, 1, '#e0c080');
      for (let k = 0; k < 4; k++) r(c, 2 + k * 3, 6, 2, 4, k % 2 ? '#c03a2a' : '#f0e0c0'); // listras de aviso
      break;
    }
    case 'entulho': {
      r(c, 0, H - 6, W, 6, 'rgba(0,0,0,0.3)');
      for (let k = 0; k < 16; k++) r(c, Math.floor(s(k) * (W - 8)), 8 + Math.floor(s(k + 30) * (H - 14)), 5 + Math.floor(s(k + 60) * 5), 4, escolhe(['#8a8272', '#6e6656', '#a09682', '#7a5a3a'], s(k + 90)));
      r(c, 10, 6, 34, 3, '#8a6a40'); // uma tábua atravessada
      r(c, W - 18, 4, 12, 12, '#5a3a1e');
      r(c, W - 14, 8, 4, 4, '#3a2410'); // a roda de uma carroça
      break;
    }
    case 'banca': {
      // AS BANCAS: cada uma vende uma coisa, com o toldo da sua cor
      const tipos: Record<string, { toldo: string; coisas: string[] }> = {
        'banca-frutas': { toldo: '#c84a3a', coisas: ['#6a2a6a', '#c8304a', '#5a7a2a', '#e0a030'] },
        'banca-peixe': { toldo: '#3a6ab4', coisas: ['#b8c0c8', '#8a96a4', '#d0d8e0'] },
        'banca-panos': { toldo: '#4a8a4a', coisas: ['#c84a3a', '#3a6ab4', '#e8b83a', '#f0ece0'] },
        'banca-ervas': { toldo: '#8a9a3a', coisas: ['#4a7a34', '#6a8a3a', '#a8b85a'] },
        'banca-amuletos': { toldo: '#7a3a8a', coisas: ['#d8b040', '#c0c0c8', '#e06080', '#60a0e0'] },
      };
      const b = tipos[e.id] ?? tipos['banca-frutas']!;
      r(c, 0, 0, W, 8, '#e8d8b0');
      for (let k = 0; k < W; k += 8) r(c, k, 0, 4, 8, b.toldo);
      r(c, 0, 8, W, 2, 'rgba(0,0,0,0.3)');
      r(c, 2, 8, 2, H - 8, '#5a3a1e');
      r(c, W - 4, 8, 2, H - 8, '#5a3a1e');
      r(c, 2, 16, W - 4, 10, '#7a4a24');
      r(c, 2, 16, W - 4, 2, '#9a6a3a');
      for (let k = 0; k < 10; k++) r(c, 5 + k * 4, 13 + (k % 2) * 2, 3, 3 + (e.id === 'banca-panos' ? 4 : 0), escolhe(b.coisas, s(k + 7)));
      break;
    }
    case 'barris': {
      for (let k = 0; k < 2; k++) {
        r(c, 2 + k * 15, 6, 12, 20, '#7a4a24');
        r(c, 2 + k * 15, 9, 12, 1, '#3a3a3a');
        r(c, 2 + k * 15, 21, 12, 1, '#3a3a3a');
        r(c, 3 + k * 15, 6, 10, 3, '#9a6a3a');
      }
      break;
    }
    case 'lampiao': {
      r(c, 7, 10, 2, H - 10, '#3a3a3e');
      r(c, 4, H - 3, 8, 3, '#4a4a4e');
      r(c, 4, 2, 8, 9, '#2a2a2e');
      r(c, 5, 3, 6, 7, '#f2c14e');
      r(c, 3, 1, 10, 2, '#2a2a2e');
      break;
    }
    case 'banco': {
      // O BANCO DE MÁRMORE: comprido, com encosto, pés de leão e o assento gasto no meio de tanta gente
      // sentada. Fica bem à vista: é onde dá para sentar e esperar a hora passar.
      r(c, 2, H - 5, W - 4, 5, 'rgba(0,0,0,0.3)');
      r(c, 2, 2, W - 4, 9, '#cfc6b2'); // o encosto
      r(c, 2, 2, W - 4, 2, '#ece4d2');
      for (let k = 8; k < W - 8; k += 10) r(c, k, 5, 6, 4, '#bcb29c'); // o desenho do encosto
      r(c, 0, 11, W, 9, '#e0d8c6'); // o assento
      r(c, 0, 11, W, 2, '#f6f0e4');
      r(c, W / 2 - 8, 14, 16, 2, '#cbc1ab');
      for (const px of [3, W - 11]) {
        r(c, px, 20, 8, 9, '#b4aa94');
        r(c, px + 1, 26, 2, 3, '#8a806c');
        r(c, px + 5, 26, 2, 3, '#8a806c');
        r(c, px, 20, 8, 2, '#cfc6b2');
      }
      r(c, 0, 19, W, 1, '#9a907c');
      break;
    }
    case 'vaso': {
      // o vaso grande de pedra: cada um com a sua planta
      const planta = escolhe(['lavanda', 'buxo', 'flor'], s(1));
      r(c, 2, H - 4, 12, 4, 'rgba(0,0,0,0.3)');
      r(c, 3, 16, 10, 12, '#c8bea8');
      r(c, 2, 15, 12, 3, '#e0d8c6');
      r(c, 5, 28, 6, 2, '#a89e88');
      if (planta === 'buxo') {
        r(c, 2, 4, 12, 12, '#3a6a2c');
        r(c, 4, 3, 8, 2, '#4a7a34');
      } else {
        for (let k = 0; k < 9; k++) r(c, 3 + (k % 5) * 2, 4 + Math.floor(k / 5) * 4 + (k % 2) * 2, 2, 8, '#4a7a34');
        for (let k = 0; k < 6; k++) r(c, 3 + k * 2, 3 + (k % 3) * 2, 2, 2, planta === 'lavanda' ? '#8a6ac0' : escolhe(['#e85a6a', '#f4d04a', '#f0f0f0'], s(k + 3)));
      }
      break;
    }
    case 'cartaz': {
      // o cartaz colado no muro (cada um de um jeito, com o olho do Censor)
      r(c, 2, 1, 12, 11, escolhe(['#e8dcc0', '#d8c8a0', '#e0d0b8'], s(1)));
      r(c, 2, 1, 12, 1, '#f4ecd8');
      r(c, 5, 3, 6, 3, '#3a2a20');
      r(c, 7, 4, 2, 1, '#e8dcc0');
      r(c, 4, 8, 8, 1, '#7a6a5a');
      r(c, 4, 10, 6, 1, '#7a6a5a');
      if (s(2) < 0.5) r(c, 11, 1, 3, 3, 'rgba(0,0,0,0.25)'); // o canto descolando
      break;
    }
    case 'portao': {
      // O PORTÃO DO JARDIM: dois pilares de pedra e um arco de madeira coberto de trepadeira e flores
      for (const px of [0, W - 16]) {
        r(c, px + 2, 6, 12, H - 6, '#c8bea8');
        r(c, px + 2, 6, 12, 2, '#e0d8c6');
        r(c, px + 3, H - 8, 10, 6, '#a89e88');
      }
      r(c, 4, 4, W - 8, 4, '#7a4a24');
      r(c, 4, 4, W - 8, 1, '#9a6a3a');
      for (let k = 0; k < 26; k++) {
        const vx = Math.floor(s(k) * (W - 10)) + 4;
        r(c, vx, 2 + Math.floor(s(k + 30) * 8), 3, 3, escolhe(['#3a6a2c', '#4a7a34', '#2e5a26'], s(k + 60)));
      }
      for (let k = 0; k < 8; k++) r(c, 8 + k * 9, 3 + (k % 2) * 4, 2, 2, escolhe(['#e85a6a', '#f0f0f0', '#f4d04a'], s(k + 90)));
      break;
    }
    case 'varal': {
      // O VARAL: uma corda de parede a parede com roupa colorida (fica na frente de quem passa embaixo)
      r(c, 0, 4, W, 1, '#d8c8a0');
      for (let k = 0; k < W / 7; k++) {
        const cor = escolhe(['#3a6ab4', '#e8b83a', '#c84a3a', '#f0ece0', '#4a9a5a', '#a05ab4'], s(k));
        const alta = 8 + Math.floor(s(k + 20) * 8);
        r(c, 2 + k * 7, 5, 5, alta, cor);
        r(c, 2 + k * 7, 5, 5, 1, tom(cor, -0.3));
      }
      break;
    }
    case 'estatua-censor': {
      // A ESTÁTUA DO CENSOR: o pedestal alto com a inscrição, o manto de mármore caindo reto e a mão
      // estendida como quem manda parar. O rosto é liso, sem boca. Só um olho no meio da testa.
      r(c, 1, H - 4, W - 2, 4, 'rgba(0,0,0,0.3)');
      r(c, 2, H - 26, W - 4, 22, '#cfc6b4');
      r(c, 2, H - 26, W - 4, 2, '#e8e0d0');
      r(c, 0, H - 6, W, 4, '#b8ae98');
      r(c, 0, H - 28, W, 3, '#e0d8c6');
      for (let k = 0; k < 5; k++) r(c, 6 + k * 4, H - 18, 3, 1, '#6a5e4a'); // a inscrição
      for (let k = 0; k < 4; k++) r(c, 8 + k * 4, H - 14, 3, 1, '#6a5e4a');
      // o corpo
      r(c, 9, 22, 14, H - 50, '#ece6da');
      for (let k = 0; k < 4; k++) r(c, 11 + k * 3, 28, 1, H - 58, '#d0c8b8'); // as dobras do manto
      r(c, 8, 22, 16, 6, '#f6f2ea');
      r(c, 22, 26, 9, 4, '#ece6da'); // o braço estendido
      r(c, 28, 22, 4, 6, '#f6f2ea'); // a mão aberta
      r(c, 11, 8, 10, 14, '#f2ede2');
      r(c, 12, 9, 8, 2, '#ffffff');
      r(c, 15, 13, 3, 2, '#3a3a44'); // o olho
      r(c, 16, 13, 1, 1, '#8ab0d8');
      break;
    }
    case 'palanque': {
      // O PALANQUE DAS PROCLAMAÇÕES: tábuas grossas, o púlpito com a Lei aberta e as faixas com o olho
      r(c, 0, PX, W, H - PX, '#6a4224');
      for (let y = PX; y < H - 18; y += 5) {
        r(c, 0, y, W, 4, escolhe(['#8a5a30', '#7e5030', '#94623a'], sorte(e.x, y, 2)));
        r(c, 0, y + 4, W, 1, '#4a2a14');
      }
      r(c, 0, H - 18, W, 16, '#5a3418');
      for (let k = 0; k < W; k += 16) r(c, k, H - 18, 2, 16, '#3a2010');
      r(c, 0, H - 18, W, 2, '#a87444');
      r(c, 0, H - 2, W, 2, 'rgba(0,0,0,0.35)');
      // as faixas vermelhas penduradas na frente, cada uma com o olho
      for (const fx of [10, W - 22]) {
        r(c, fx, H - 18, 12, 14, '#a42a2a');
        r(c, fx, H - 6, 4, 3, '#a42a2a');
        r(c, fx + 8, H - 6, 4, 3, '#a42a2a');
        r(c, fx + 3, H - 13, 6, 3, '#f2c14e');
        r(c, fx + 5, H - 12, 2, 1, '#1a1410');
      }
      // o púlpito no fundo do palanque, com a Lei aberta
      r(c, W / 2 - 9, 4, 18, 18, '#4a2a14');
      r(c, W / 2 - 11, 2, 22, 4, '#7a4a24');
      r(c, W / 2 - 8, 1, 16, 4, '#f0e8d0');
      r(c, W / 2, 1, 1, 4, '#a89a7a');
      break;
    }
    case 'arco-pilar': {
      // O PÉ DO ARCO: blocos de travertino, o relevo do povo em fila e o capitel
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.3)');
      r(c, 2, 8, W - 4, H - 10, '#d8ccb0');
      for (let y = 12; y < H - 4; y += 8) {
        r(c, 2, y, W - 4, 1, '#b8aa8c');
        r(c, 2 + ((y / 8) % 2) * 20, y, 1, 8, '#b8aa8c');
      }
      r(c, 2, 8, 3, H - 10, '#ece2c8');
      r(c, W - 6, 8, 4, H - 10, '#b4a688');
      // o relevo: gente em fila, todos iguais, olhando para o mesmo lado
      for (let k = 0; k < 6; k++) {
        r(c, 8 + k * 6, 40, 3, 3, '#b0a284');
        r(c, 8 + k * 6, 43, 3, 7, '#b0a284');
      }
      r(c, 0, 2, W, 6, '#ece2c8');
      r(c, 0, 0, W, 2, '#c8bca0');
      break;
    }
    case 'arco-viga': {
      // A PARTE DE CIMA DO ARCO, por cima da Via Sacra: o ático de pedra com as letras de bronze novas
      r(c, 0, 0, W, H, '#d4c8ac');
      r(c, 0, 0, 3, H, '#ece2c8');
      r(c, W - 4, 0, 4, H, '#b0a284');
      for (let y = 6; y < H - 6; y += 10) r(c, 3, y, W - 7, 1, '#bcae90');
      // a inscrição, em pé (corre ao longo do arco)
      for (let y = 14; y < H - 14; y += 5) r(c, 18, y, 12, 3, sorte(e.x, y, 3) < 0.15 ? '#a8986c' : '#c8962a');
      // as marcas das letras antigas, arrancadas
      for (let y = 16; y < H - 16; y += 9) r(c, 34, y, 6, 3, '#c0b294');
      r(c, 0, H - 6, W, 6, '#a89a7c');
      r(c, 0, H - 2, W, 2, 'rgba(0,0,0,0.35)');
      break;
    }
    case 'carroca': {
      // A CARROÇA QUEBRADA: tombada para um lado, com uma cabeça de Censor de bronze amarrada em cima
      r(c, 0, H - 5, W, 5, 'rgba(0,0,0,0.25)');
      r(c, 2, 10, W - 6, 14, '#7a4a24');
      for (let k = 0; k < 4; k++) r(c, 2, 11 + k * 3, W - 6, 1, '#5a3418');
      r(c, 2, 10, W - 6, 2, '#9a6a3a');
      r(c, W - 6, 18, 6, 2, '#5a3418'); // o cabo
      r(c, 4, H - 10, 9, 9, '#3a2410'); // a roda
      r(c, 6, H - 8, 5, 5, '#6a4a2a');
      r(c, W - 14, H - 6, 9, 4, '#3a2410'); // a outra roda, caída
      r(c, 16, 0, 12, 12, '#a8743a');
      r(c, 18, 2, 8, 3, '#c8944a');
      r(c, 21, 5, 2, 2, '#2a2420');
      r(c, 14, 6, 16, 1, '#d8c8a0'); // a corda
      break;
    }
    case 'barricada': {
      // A BARRICADA: tábuas pregadas atravessando a rua, com uma faixa de aviso
      r(c, 0, 0, W, H, 'rgba(0,0,0,0)');
      r(c, 3, 4, 10, H - 6, '#8a6a40');
      for (let y = 6; y < H - 4; y += 7) {
        r(c, 1, y, 14, 3, escolhe(['#9a7a4a', '#8a6a40', '#a8844e'], sorte(e.x, y, 5)));
        r(c, 1, y + 3, 14, 1, '#4a3418');
      }
      for (let y = 20; y < H - 10; y += 40) {
        r(c, 0, y, W, 6, '#f0e0c0');
        r(c, 0, y + 2, W, 2, '#c03a2a');
      }
      r(c, 2, H - 3, 12, 3, 'rgba(0,0,0,0.3)');
      break;
    }
  }
}

// ------------------------------------------------------------------ as subidas

/** A escada que sobe para o telhado: de pedra (encostada na parede) ou de mão (de madeira, amarrada). */
export function pintarSubida(c: Ctx, tipo: 'escada' | 'escadaMao', altura: number) {
  const H = altura * PX;
  c.clearRect(0, 0, PX, H);
  if (tipo === 'escada') {
    r(c, 0, 0, PX, H, 'rgba(0,0,0,0.18)');
    for (let k = 0; k < altura * 3; k++) {
      const y = H - (k + 1) * 5;
      r(c, 1, y, 14, 5, k % 2 ? '#a89a82' : '#b4a68c');
      r(c, 1, y, 14, 1, '#cfc2a6');
      r(c, 1, y + 4, 14, 1, '#7a6e5a');
    }
    r(c, 0, 0, 1, H, '#6a5e4a');
  } else {
    r(c, 3, 0, 2, H, '#8a5a2e');
    r(c, 11, 0, 2, H, '#8a5a2e');
    for (let y = 4; y < H - 2; y += 6) r(c, 3, y, 10, 2, '#a8743e');
    r(c, 2, 3, 12, 1, '#d8c8a0'); // a corda que amarra em cima
  }
}

// ------------------------------------------------------------------ as salas

export function pintarSala(c: Ctx, sala: SalaRoma, saidas: { x: number; y: number }[] = []) {
  const W = sala.w * PX;
  const H = sala.h * PX;
  c.clearRect(0, 0, W, H);
  const porao = sala.estilo === 'porao';
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? SALA.NADA : sala.grade[y * sala.w + x]!);
  for (let y = 0; y < sala.h; y++) {
    for (let x = 0; x < sala.w; x++) {
      const X = x * PX;
      const Y = y * PX;
      const v = t(x, y);
      if (v === SALA.PAREDE) {
        if (y < 2 && x > 0 && x < sala.w - 1) {
          if (porao) {
            // a abóbada de tijolo do porão, úmida embaixo
            r(c, X, Y, PX, PX, y === 0 ? '#1a1412' : '#5a3e2e');
            if (y === 1) {
              for (let f = 0; f < 4; f++) for (let k = -1; k < 3; k++) {
                const bx = X + k * 7 + (f % 2) * 3;
                const x0 = Math.max(X, bx);
                const x1 = Math.min(X + PX, bx + 6);
                if (x1 > x0) r(c, x0, Y + f * 4, x1 - x0, 3, escolhe(['#6a4a36', '#5e402e', '#74523c'], sorte(x * 3 + k, f, 2)));
              }
              r(c, X, Y + 13, PX, 3, '#2e3a30');
            }
          } else {
            // a parede alta da Cúria: o friso, os nichos e as faixas de mármore colorido
            r(c, X, Y, PX, PX, y === 0 ? '#3a3430' : '#d8cfbe');
            if (y === 1) {
              r(c, X, Y + 2, PX, 2, '#a89a7a');
              r(c, X, Y + 8, PX, 3, x % 2 ? '#8a4a4a' : '#4a6a5a');
              r(c, X, Y + 14, PX, 2, '#9a8e76');
            }
          }
        } else r(c, X, Y, PX, PX, porao ? '#1a1412' : '#3a3430');
        continue;
      }
      if (v === SALA.NADA) continue;
      if (porao) {
        // o chão de terra batida e lajes velhas, com poças
        r(c, X, Y, PX, PX, '#4a4036');
        for (let k = 0; k < 4; k++) r(c, X + Math.floor(sorte(x, y, k) * 12), Y + Math.floor(sorte(x, y, k + 9) * 12), 4, 3, escolhe(['#544a3e', '#40382e'], sorte(x, y, k + 3)));
      } else {
        r(c, X, Y, PX, PX, (x + y) % 2 ? '#cfc6b4' : '#bdb29e');
        if (v === SALA.TAPETE || (v === SALA.MOVEL && x >= 8 && x <= 10 && y >= 3)) {
          r(c, X, Y, PX, PX, '#8a2a2a');
          if (x === 8) r(c, X, Y, 2, PX, '#d8a840');
          if (x === 10) r(c, X + 14, Y, 2, PX, '#d8a840');
          r(c, X + 7, Y + 4, 2, 2, '#b8862a');
          r(c, X + 5, Y + 6, 2, 2, '#b8862a');
          r(c, X + 9, Y + 6, 2, 2, '#b8862a');
          r(c, X + 7, Y + 8, 2, 2, '#b8862a');
        }
      }
      if (v === SALA.SAIDA) {
        r(c, X, Y, PX, PX, '#1a1410');
        r(c, X + 2, Y + 8, 12, 8, 'rgba(255,230,170,0.5)');
      }
    }
  }
  // a escada que sobe de volta para a rua (no porão)
  for (const g of saidas) {
    const X = g.x * PX;
    const Y = g.y * PX;
    for (let k = 0; k < 6; k++) r(c, X - 4, Y + 4 + k * 4, PX + 8, 4, tom('#a89c84', 0.05 * k - 0.1));
    r(c, X - 4, Y + 24, PX + 8, 4, 'rgba(255,230,170,0.35)');
  }
  for (const m of sala.moveis) {
    const X = m.x * PX;
    const Y = m.y * PX;
    switch (m.tipo) {
      case 'bancada':
        // a bancada dos senadores: três degraus de mármore com almofadas (todas sem ninguém)
        r(c, X, Y + 1, PX, 14, '#d8cfbc');
        r(c, X, Y + 1, PX, 3, '#ece4d4');
        r(c, X, Y + 8, PX, 2, '#bcb29e');
        r(c, X + 3, Y + 4, 10, 3, sorte(m.x, m.y, 1) < 0.2 ? '#6a2a2a' : '#8a3a3a');
        break;
      case 'cadeira-censor':
        r(c, X - 2, Y - 10, PX + 4, 24, '#3a3438');
        r(c, X, Y - 8, PX, 6, '#4a444a');
        r(c, X + 6, Y - 6, 4, 2, '#c8a040');
        r(c, X - 2, Y + 4, 4, 10, '#2a2428');
        r(c, X + PX - 2, Y + 4, 4, 10, '#2a2428');
        break;
      case 'altar':
        r(c, X + 1, Y + 6, 14, 9, '#d8cfbc');
        r(c, X + 1, Y + 6, 14, 2, '#ece4d2');
        r(c, X + 3, Y - 10, 10, 16, '#e8e0d0'); // a Vitória coberta com um pano
        r(c, X + 2, Y - 2, 12, 8, '#d0c6b2');
        r(c, X + 12, Y - 12, 2, 6, '#c8a040'); // a ponta da pena aparecendo
        break;
      case 'busto':
        r(c, X + 3, Y + 6, 10, 10, '#d8d0c0');
        r(c, X + 4, Y - 4, 8, 10, '#ece4d4');
        r(c, X + 5, Y - 2, 6, 4, '#c8c0b0');
        break;
      case 'caixotes':
        // caixotes pregados, cada um de um jeito, com livros aparecendo pelas frestas
        r(c, X + 1, Y + 1, 14, 14, escolhe(['#7a5a34', '#6e5030', '#86643a'], sorte(m.x, m.y, 4)));
        r(c, X + 1, Y + 1, 14, 2, '#9a7a4a');
        r(c, X + 1, Y + 7, 14, 1, '#4a3418');
        r(c, X + 2 + Math.floor(sorte(m.x, m.y, 5) * 8), Y + 4, 4, 2, escolhe(['#8a3a2a', '#3a5a8a', '#c8b890'], sorte(m.x, m.y, 6)));
        r(c, X + 4, Y + 10, 8, 2, '#c8b890'); // RECOLHIDO
        break;
      case 'tijolos':
        // o túnel tapado com tijolos novos (claros no meio da parede velha)
        r(c, X, Y, PX, PX, '#2a1e18');
        for (let f = 0; f < 4; f++) for (let k = -1; k < 3; k++) {
          const bx = X + k * 7 + (f % 2) * 3;
          const x0 = Math.max(X, bx);
          const x1 = Math.min(X + PX, bx + 6);
          if (x1 > x0) r(c, x0, Y + f * 4, x1 - x0, 3, escolhe(['#b07050', '#a86848', '#b87858'], sorte(m.y + k, f, 3)));
        }
        break;
      case 'tocha':
        r(c, X + 7, Y + 6, 2, 8, '#4a2a14');
        r(c, X + 5, Y + 2, 6, 5, '#f2a03a');
        r(c, X + 6, Y, 4, 3, '#f8e070');
        break;
    }
  }
}

// ------------------------------------------------------------------ o minimapa

/** Quantos pixels cada quadradinho tem no minimapa (bem mais detalhado que um pixel por quadradinho). */
export const MINI = 6;

/**
 * O MINIMAPA DE ROMA (03/12/2026, o Lucas: "detalhado como o do GTA"): as ruas com contorno, a praça
 * com as lajes, os jardins com a borda, cada telhado com a sua cor e a cumeeira, as árvores, a fonte e os
 * desenhos das portas, das escadas e dos bueiros. Pintado uma vez só para cada andar.
 */
export function pintarMinimapa(c: Ctx, ro: Roma, andar: 'rua' | 'baixo') {
  const M = MINI;
  c.clearRect(0, 0, LARGURA * M, ALTURA * M);
  const t = (x: number, y: number) => ladrilho(ro, andar, x, y);
  for (let y = 0; y < ALTURA; y++) {
    for (let x = 0; x < LARGURA; x++) {
      const X = x * M;
      const Y = y * M;
      const v = t(x, y);
      if (andar === 'baixo') {
        if (v === BAIXO.ROCHA) {
          r(c, X, Y, M, M, '#0e1014');
          continue;
        }
        r(c, X, Y, M, M, v === BAIXO.CANAL ? '#1e4a44' : '#4a443a');
        if (t(x, y - 1) === BAIXO.ROCHA) r(c, X, Y, M, 1, '#8a7a5a');
        if (t(x, y + 1) === BAIXO.ROCHA) r(c, X, Y + M - 1, M, 1, '#8a7a5a');
        if (t(x - 1, y) === BAIXO.ROCHA) r(c, X, Y, 1, M, '#8a7a5a');
        if (t(x + 1, y) === BAIXO.ROCHA) r(c, X + M - 1, Y, 1, M, '#8a7a5a');
        continue;
      }
      switch (v) {
        case RUA.FORA:
          r(c, X, Y, M, M, '#121826');
          if (x % 4 === 0) r(c, X, Y, 1, M, '#1a2436');
          if (y % 4 === 0) r(c, X, Y, M, 1, '#1a2436');
          break;
        case RUA.PEDRA:
        case RUA.BUEIRO:
          r(c, X, Y, M, M, '#6e6a62');
          if ((x + y) % 3 === 0) r(c, X + 2, Y + 2, 1, 1, '#7c776d');
          break;
        case RUA.MARMORE:
        case RUA.FONTE:
        case RUA.COLUNA:
        case RUA.BANCA:
        case RUA.BANCO:
          r(c, X, Y, M, M, '#e4ddcc');
          if (x % 2 === 0) r(c, X, Y, 1, M, '#c8bfac');
          if (y % 2 === 0) r(c, X, Y, M, 1, '#c8bfac');
          break;
        case RUA.BASALTO:
          r(c, X, Y, M, M, '#55534a');
          if (y === 66 || y === 69) r(c, X, Y + 2, M, 1, '#3e3c36');
          if (x % 2 === 0) r(c, X, Y, 1, M, '#45433c');
          break;
        case RUA.ESCADARIA:
          r(c, X, Y, M, M, '#1a1410');
          r(c, X, Y + (y % 2) * 3, M, 1, '#6a6050');
          break;
        case RUA.MURETA:
          r(c, X, Y, M, M, '#f4eee2');
          break;
        case RUA.DEGRAU:
          r(c, X, Y, M, M, '#c4baa4');
          r(c, X, Y + M - 2, M, 2, '#9a907a');
          break;
        case RUA.TERRA:
          r(c, X, Y, M, M, '#7a5e3e');
          break;
        case RUA.SEBE:
          r(c, X, Y, M, M, '#24481e');
          r(c, X, Y, M, 1, '#3e6a2e');
          break;
        case RUA.GRAMA:
        case RUA.ARVORE:
          r(c, X, Y, M, M, '#4e7a32');
          if ((x * 3 + y) % 4 === 0) r(c, X + 1, Y + 3, 1, 1, '#68984a');
          break;
        case RUA.MURO:
        case RUA.ENTULHO:
          r(c, X, Y, M, M, '#3e3628');
          r(c, X, Y, M, 1, '#5e5444');
          break;
        case RUA.MADEIRA:
        case RUA.MOVEL:
          r(c, X, Y, M, M, '#7a5030');
          break;
        case RUA.PLACA:
          r(c, X, Y, M, M, '#6e6a62');
          break;
        default:
          r(c, X, Y, M, M, '#6e6a62');
      }
      // o contorno da rua: uma linha escura onde ela encosta num jardim, na praça ou num muro
        if (v === RUA.PEDRA || v === RUA.BASALTO) {
        const borda = (k: number) => k === RUA.GRAMA || k === RUA.DEGRAU || k === RUA.MURO;
        if (borda(t(x, y - 1))) r(c, X, Y, M, 1, '#4a463e');
        if (borda(t(x, y + 1))) r(c, X, Y + M - 1, M, 1, '#4a463e');
        if (borda(t(x - 1, y))) r(c, X, Y, 1, M, '#4a463e');
        if (borda(t(x + 1, y))) r(c, X + M - 1, Y, 1, M, '#4a463e');
      }
    }
  }
  if (andar === 'baixo') {
    for (const g of ro.passagens) if (g.tipo === 'bueiro') iconeBueiro(c, g.b.x * M, g.b.y * M);
    return;
  }
  // o olho desenhado no chão da praça (do minimapa, dá para ver a forma inteira)
  for (let k = 0; k <= 160; k++) {
    const px = -8 + (16 * k) / 160;
    const borda = 3.6 * (1 - (px / 8) ** 2);
    for (const sy of [-1, 1]) r(c, Math.round((OLHO[0] + px) * M), Math.round((OLHO[1] + sy * borda) * M), 1, 1, '#9a8e78');
  }
  for (let k = 0; k < 64; k++) {
    const a = (k / 64) * Math.PI * 2;
    r(c, Math.round((OLHO[0] + Math.cos(a) * 2.6) * M), Math.round((OLHO[1] + Math.sin(a) * 2.6) * M), 1, 1, '#b08a4a');
  }
  // a fonte, as árvores, as colunas e as coisas grandes da praça e da rua
  for (const e of ro.enfeites) {
    const X = e.x * M;
    const Y = e.y * M;
    if (e.tipo === 'fonte') {
      r(c, X + 1, Y + 1, M * 2 - 2, M * 2 - 2, '#8a8272');
      r(c, X + 2, Y + 2, M * 2 - 4, M * 2 - 4, '#3a7ab0');
      r(c, X + M - 1, Y + M - 1, 2, 2, '#c8a040');
    } else if (e.tipo === 'pinheiro' || e.tipo === 'cipreste') {
      const raio = e.tipo === 'pinheiro' ? M * 1.4 : M * 0.7;
      c.fillStyle = 'rgba(0,0,0,0.35)';
      c.beginPath();
      c.arc(X + M / 2 + 1, Y + M / 2 + 1, raio, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = e.tipo === 'pinheiro' ? '#2e5a26' : '#1e3a1c';
      c.beginPath();
      c.arc(X + M / 2, Y + M / 2, raio, 0, Math.PI * 2);
      c.fill();
      r(c, X + M / 2 - 1, Y + M / 2 - 2, 2, 1, '#5a8a3a');
    } else if (e.tipo === 'coluna' || e.tipo === 'lampiao') {
      r(c, X + 1, Y + 1, M - 2, M - 2, e.tipo === 'coluna' ? '#f4eee2' : '#f2c14e');
    } else if (e.tipo === 'banca') {
      for (let k = 0; k < 3; k++) r(c, X + k * M, Y, M, M - 1, k % 2 ? '#e8d8b0' : '#c84a3a');
    } else if (e.tipo === 'banco') {
      // o banco: bem visível no minimapa (é onde dá para esperar)
      r(c, X - 1, Y, M * 3 + 2, M, '#1a1410');
      r(c, X, Y + 1, M * 3, M - 2, '#f2c14e');
      r(c, X, Y + 1, M * 3, 1, '#fff4c0');
    } else if (e.tipo === 'vaso') {
      r(c, X + 1, Y + 1, M - 2, M - 2, '#3a6a2c');
    } else if (e.tipo === 'estatua-censor') {
      r(c, X, Y - M, M * 2, M * 2, '#f4eee2');
      r(c, X + 2, Y - M + 2, M * 2 - 4, M * 2 - 4, '#c8a040');
      r(c, X + M - 1, Y - 1, 2, 2, '#1a1410');
    } else if (e.tipo === 'palanque') {
      r(c, X, Y, M * 5, M * 5, '#7a4a24');
      for (let k = 2; k < M * 5; k += 4) r(c, X, Y + k, M * 5, 1, '#5a3418');
      r(c, X + M * 2, Y + 1, M, M - 1, '#a42a2a');
    } else if (e.tipo === 'arco-pilar') {
      r(c, X, Y - M, M * 3, M * 2, '#d8ccb0');
      r(c, X, Y - M, M * 3, 1, '#ece2c8');
    } else if (e.tipo === 'arco-viga') {
      r(c, X, Y + M, M * 3, ((e.ate ?? e.y) - e.y - 1) * M, 'rgba(216,204,176,0.55)');
    } else if (e.tipo === 'carroca') {
      r(c, X, Y, M * 3, M, '#7a4a24');
      r(c, X + M, Y + 1, M, M - 2, '#c8944a');
    } else if (e.tipo === 'barricada' || e.tipo === 'entulho') {
      r(c, X - (e.tipo === 'entulho' ? M : 0), Y, e.tipo === 'entulho' ? M * 4 : M, e.tipo === 'entulho' ? M * 2 : M * 11, '#8a6a40');
    } else if (e.tipo === 'placa') {
      r(c, X + 1, Y + 1, M - 2, M - 2, '#f0e0c0');
      r(c, X + 2, Y + 2, M - 4, M - 4, '#c03a2a');
    }
  }
  // os prédios: a sombra, o telhado com a cor dele, a cumeeira e o contorno
  for (const p of ro.predios) {
    const X = p.x * M;
    const Y = topoDe(p) * M;
    const w = p.w * M;
    const h = (baseDe(p) - topoDe(p)) * M;
    if (p.jeito === 'vesta') {
      for (const [cor, d] of [['rgba(0,0,0,0.35)', 3], [p.telhado, 0]] as const) {
        c.fillStyle = cor;
        c.beginPath();
        c.arc(X + w / 2 + d, Y + h / 2 + d, w / 2, 0, Math.PI * 2);
        c.fill();
      }
      r(c, X + w / 2 - 2, Y + h / 2 - 2, 4, 4, '#e8762a'); // o fogo
      continue;
    }
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.fillRect(X + 3, Y + 3, w, h);
    r(c, X, Y, w, h, p.telhado);
    for (let k = 3; k < h - 2; k += 3) r(c, X + 1, Y + k, w - 2, 1, tom(p.telhado, -0.18));
    r(c, X + 1, Y + Math.floor(h / 2) - 1, w - 2, 2, tom(p.telhado, 0.25)); // a cumeeira
    r(c, X, Y, w, 1, tom(p.telhado, -0.5));
    r(c, X, Y + h - 1, w, 1, tom(p.telhado, -0.5));
    r(c, X, Y, 1, h, tom(p.telhado, -0.5));
    r(c, X + w - 1, Y, 1, h, tom(p.telhado, -0.5));
    if (p.tipo !== 'casa' && p.porta !== undefined) iconePorta(c, p.porta * M, baseDe(p) * M - M, p.tipo === 'grande');
  }
  for (const g of ro.passagens) {
    if (g.tipo === 'bueiro') iconeBueiro(c, g.a.x * M, g.a.y * M);
    else iconeEscada(c, g.a.x * M, (g.a.y - 1) * M);
  }
}

function iconePorta(c: Ctx, X: number, Y: number, grande: boolean) {
  // um arco dourado (o prédio grande ganha uma estrela em cima)
  r(c, X - 1, Y - 2, 8, 9, '#1a1410');
  r(c, X, Y - 1, 6, 7, '#f2c14e');
  r(c, X + 1, Y + 1, 4, 5, '#5a3418');
  if (grande) r(c, X + 2, Y - 4, 2, 2, '#fff4c0');
}
function iconeEscada(c: Ctx, X: number, Y: number) {
  r(c, X, Y, 6, 10, '#1a1410');
  r(c, X + 1, Y, 1, 10, '#e8d8b0');
  r(c, X + 4, Y, 1, 10, '#e8d8b0');
  for (let k = 1; k < 10; k += 3) r(c, X + 1, Y + k, 4, 1, '#e8d8b0');
}
function iconeBueiro(c: Ctx, X: number, Y: number) {
  c.fillStyle = '#e8d8b0';
  c.beginPath();
  c.arc(X + 3, Y + 3, 4, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1a1410';
  c.beginPath();
  c.arc(X + 3, Y + 3, 3, 0, Math.PI * 2);
  c.fill();
  r(c, X + 1, Y + 3, 5, 1, '#e8d8b0');
  r(c, X + 3, Y + 1, 1, 5, '#e8d8b0');
}

/** O minimapa de uma sala própria: o chão, as paredes, os móveis e a saída. */
export function pintarMiniSala(c: Ctx, sala: SalaRoma) {
  const M = MINI;
  c.clearRect(0, 0, sala.w * M, sala.h * M);
  for (let y = 0; y < sala.h; y++)
    for (let x = 0; x < sala.w; x++) {
      const v = sala.grade[y * sala.w + x]!;
      r(c, x * M, y * M, M, M, v === SALA.PAREDE ? '#2a2420' : v === SALA.TAPETE ? '#8a2a2a' : v === SALA.MOVEL ? '#6a3e1e' : v === SALA.SAIDA ? '#f2c14e' : v === SALA.NADA ? '#0e0c0a' : '#cfc6b4');
    }
}

/** O andar em que dá para ver o desenho (para o nome que aparece ao trocar). */
export const NOME_DO_ANDAR: Record<'rua' | 'telhado' | 'baixo', string> = {
  rua: 'AS RUAS',
  telhado: 'OS TELHADOS',
  baixo: 'POR BAIXO DE ROMA',
};
export type { Andar };
