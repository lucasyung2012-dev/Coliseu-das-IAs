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

function marmore(c: Ctx, X: number, Y: number, x: number, y: number) {
  // lajes de 2 × 2, cada uma num tom; o brilho do polido no canto de cima
  const base = escolhe(['#e6dfcf', '#e1d9c7', '#ebe4d4', '#ded6c4'], sorte(x >> 1, y >> 1, 3));
  r(c, X, Y, PX, PX, base);
  if (x % 2 === 0) r(c, X, Y, 1, PX, '#bdb39f');
  if (y % 2 === 0) {
    r(c, X, Y, PX, 1, '#bdb39f');
    r(c, X + 1, Y + 1, PX - 2, 1, tom(base, 0.35));
  }
  // O MOSAICO EM VOLTA DA FONTE: um anel fino de pedra escura e, nele, as três estrelas
  const dx = x + 0.5 - 100;
  const dy = y + 0.5 - 65;
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) return;
  for (let j = 0; j < PX; j++) {
    for (let i = 0; i < PX; i++) {
      const px = dx + (i - 7.5) / PX;
      const py = dy + (j - 7.5) / PX;
      const d = Math.hypot(px, py);
      if (d > 2.9 && d < 3.02) r(c, X + i, Y + j, 1, 1, '#8a7c66');
      for (let k = 0; k < 3; k++) {
        const ang = (-Math.PI / 2) + (k * 2 * Math.PI) / 3;
        const sx = px - Math.cos(ang) * 3.45;
        const sy = py - Math.sin(ang) * 3.45;
        // uma estrela de quatro pontas pequena
        if ((Math.abs(sx) < 0.06 && Math.abs(sy) < 0.32) || (Math.abs(sy) < 0.06 && Math.abs(sx) < 0.32) || Math.abs(sx) + Math.abs(sy) < 0.14) r(c, X + i, Y + j, 1, 1, '#b8862a');
      }
    }
  }
}

function degrau(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  // o degrau da praça: pedra clara em cima e a face que desce para a rua com sombra
  r(c, X, Y, PX, PX, '#d6cdb8');
  r(c, X, Y, PX, 1, '#ebe3d2');
  const rua = (dx: number, dy: number) => ladrilho(ro, 'rua', x + dx, y + dy) !== RUA.MARMORE && ladrilho(ro, 'rua', x + dx, y + dy) !== RUA.DEGRAU && ladrilho(ro, 'rua', x + dx, y + dy) !== RUA.FONTE;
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
  if (sorte(x, y, 60) < 0.3) r(c, X + 5, Y + 9, 3, 2, '#6a7a8a'); // uma poça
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
  const fora = (dx: number, dy: number) => ladrilho(ro, 'rua', x + dx, y + dy) !== RUA.GRAMA && ladrilho(ro, 'rua', x + dx, y + dy) !== RUA.ARVORE;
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
    if (t === RUA.PEDRA || t === RUA.MARMORE || t === RUA.GRAMA || t === RUA.TERRA || t === RUA.MADEIRA || t === RUA.DEGRAU) conta.set(t, (conta.get(t) ?? 0) + 1);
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
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.MARMORE:
      return marmore(c, X, Y, x, y);
    case RUA.DEGRAU:
      return degrau(c, ro, X, Y, x, y);
    case RUA.TERRA:
      return terra(c, X, Y, x, y);
    case RUA.GRAMA:
      grama(c, X, Y, x, y);
      return bordaDoJardim(c, ro, X, Y, x, y);
    case RUA.MADEIRA:
      return madeira(c, X, Y, x, y);
    case RUA.MURO:
      return muro(c, X, Y, x, y, !SEM_FACE.has(ladrilho(ro, 'rua', x, y + 1)));
    case RUA.BUEIRO:
      return bueiro(c, X, Y, x, y);
    case RUA.PAREDE:
      return r(c, X, Y, PX, PX, '#2a2420');
    case RUA.MOVEL: {
      const m = ro.moveis.find((k) => k.x === x && k.y === y);
      if (!m) return chaoRua(c, ro, chaoEmVolta(ro, x, y), X, Y, x, y);
      madeira(c, X, Y, x, y);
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
  const ardosia = p.jeito === 'salao';
  for (let y = 0; y < h; y += 4) {
    for (let x = -((y / 4) % 2) * 3; x < w; x += 6) {
      const cor = tom(p.telhado, (sorte(x, y, p.x) - 0.5) * 0.22);
      r(c, Math.max(0, x), y, Math.min(6, w - x), 4, cor);
      r(c, Math.max(0, x), y + 3, Math.min(6, w - x), 1, tom(p.telhado, -0.35));
      if (!ardosia) r(c, Math.max(0, x) + 1, y, 1, 3, tom(p.telhado, 0.25));
    }
  }
  r(c, 0, 0, w, 2, tom(p.telhado, -0.45)); // a cumeeira lá atrás
  r(c, 0, h - 2, w, 2, tom(p.telhado, -0.5)); // a beirada que faz sombra na parede
  // musgo e uma telha quebrada aqui e ali
  for (let k = 0; k < 3; k++) if (sorte(p.x, p.y, k) < 0.5) r(c, Math.floor(sorte(p.x, k, 1) * (w - 4)), Math.floor(sorte(p.y, k, 2) * (h - 6)) + 2, 3, 2, ardosia ? '#4a5a5a' : '#5a6a38');
}

function janela(c: Ctx, x: number, y: number, p: Predio, k: number) {
  const tapada = p.jeito === 'vazio' || (p.jeito === 'remendado' && k === 1);
  r(c, x - 1, y - 1, 8, 10, tom(p.parede, -0.3));
  r(c, x, y, 6, 8, tapada ? '#6a4a2a' : '#1e1a22');
  if (tapada) {
    r(c, x, y + 2, 6, 1, '#3a2410');
    r(c, x, y + 5, 6, 1, '#3a2410');
    return;
  }
  r(c, x + 2, y + 1, 2, 2, '#3a3448'); // um reflexo fraco
  // as venezianas de madeira, abertas
  r(c, x - 3, y, 2, 8, '#5a3a1e');
  r(c, x + 7, y, 2, 8, '#5a3a1e');
  if (p.jeito === 'flores') {
    r(c, x - 1, y + 8, 8, 3, '#7a4a28');
    for (let f = 0; f < 4; f++) r(c, x + f * 2, y + 6 + (f % 2), 2, 2, escolhe(['#e85a6a', '#f4d04a', '#e88ac0', '#f0f0f0'], sorte(p.x + k, f, 4)));
  }
  if (p.jeito === 'tecelao') r(c, x - 1, y + 8, 8, 6, escolhe(['#3a6ab4', '#c84a3a', '#e8b83a', '#4a9a5a'], sorte(p.x, k, 9))); // um pano secando
  if (p.jeito === 'padeiro' && k === 0) {
    r(c, x + 1, y + 5, 2, 2, '#d89a4a');
    r(c, x + 3, y + 5, 3, 2, '#c8823a');
  }
}

function porta(c: Ctx, x: number, y: number, p: Predio, aberta: boolean) {
  const alta = p.tipo === 'grande' ? 26 : 22;
  r(c, x - 1, y - alta - 1, PX + 2, alta + 1, tom(p.parede, -0.4));
  r(c, x + 1, y - alta, PX - 2, alta, aberta ? '#140e0a' : '#5a3418');
  if (!aberta) {
    for (let k = 0; k < 3; k++) r(c, x + 3 + k * 4, y - alta, 1, alta, '#3a2010');
    r(c, x + 11, y - alta / 2, 2, 2, '#c8a040');
  } else {
    r(c, x + 1, y - 6, PX - 2, 6, 'rgba(255,200,120,0.25)'); // a luz que escapa de dentro
  }
  if (p.jeito === 'vazio') {
    // tábuas pregadas em X: ninguém entra aqui
    for (let k = 0; k < alta - 2; k++) {
      r(c, x + 2 + Math.floor((k * 11) / alta), y - alta + 1 + k, 2, 1, '#8a6a40');
      r(c, x + 12 - Math.floor((k * 11) / alta), y - alta + 1 + k, 2, 1, '#8a6a40');
    }
  }
}

/** Pinta um prédio fechado (telhado e fachada). O canvas tem w × (h + alto) quadradinhos. */
export function pintarPredio(c: Ctx, p: Predio) {
  const w = p.w * PX;
  const total = (p.h + p.alto) * PX;
  const fachadaY = total - FACHADA * PX;
  c.clearRect(0, 0, w, total);
  if (p.jeito === 'salao') return pintarSalao(c, p, w, total, fachadaY);
  telhas(c, p, w, fachadaY);
  // a fachada: reboco com manchas, tijolos aparecendo onde caiu o reboco e a barra suja embaixo
  r(c, 0, fachadaY, w, FACHADA * PX, p.parede);
  for (let k = 0; k < 12; k++) r(c, Math.floor(sorte(p.x, k, 3) * (w - 3)), fachadaY + 3 + Math.floor(sorte(p.y, k, 5) * 22), 3, 2, tom(p.parede, -0.08));
  const tijolos = Math.floor(sorte(p.x, p.y, 7) * (w - 16));
  for (let k = 0; k < 3; k++) r(c, tijolos + (k % 2) * 3, fachadaY + 6 + k * 3, 9, 2, '#a05a3a');
  r(c, 0, total - 4, w, 4, tom(p.parede, -0.3));
  r(c, 0, fachadaY, w, 2, 'rgba(0,0,0,0.35)');
  // janelas (fugindo da porta) e a porta
  const portaX = (p.porta !== undefined ? p.porta - p.x : Math.floor(p.w / 2)) * PX;
  let k = 0;
  for (let jx = 6; jx < w - 10; jx += 22) {
    if (Math.abs(jx + 3 - (portaX + 8)) < 16) continue;
    janela(c, jx, fachadaY + 6, p, k++);
  }
  porta(c, portaX, total - 2, p, p.tipo === 'pequeno');
  // o que só este prédio tem
  if (p.jeito === 'sapateiro') {
    for (let b = 0; b < 2; b++) {
      r(c, portaX + 18 + b * 5, fachadaY + 4, 1, 6, '#3a2a1a');
      r(c, portaX + 16 + b * 5, fachadaY + 10, 4, 6, '#6a3a1a');
      r(c, portaX + 16 + b * 5, fachadaY + 14, 6, 2, '#4a2410');
    }
  }
  if (p.jeito === 'taverna') {
    // a placa do caneco torto pendurada e a lanterna acesa
    r(c, portaX + 17, fachadaY + 2, 10, 1, '#3a2410');
    r(c, portaX + 18, fachadaY + 3, 1, 3, '#3a2410');
    r(c, portaX + 17, fachadaY + 6, 10, 9, '#8a5a2a');
    r(c, portaX + 19, fachadaY + 8, 5, 5, '#e0d0a0');
    r(c, portaX + 24, fachadaY + 9, 2, 3, '#e0d0a0');
    r(c, portaX - 7, fachadaY + 4, 4, 6, '#f2c14e');
    r(c, portaX - 8, fachadaY + 3, 6, 1, '#3a2a1a');
  }
  if (p.jeito === 'padeiro' || p.jeito === 'taverna') {
    // a chaminé
    const cx = w - 18;
    r(c, cx, 2, 8, 12, '#8a5a44');
    r(c, cx - 1, 1, 10, 3, '#6a4030');
    r(c, cx + 2, 1, 4, 2, '#1a1410');
  }
  if (p.jeito === 'pombal') {
    const cx = Math.floor(w / 2) - 8;
    r(c, cx, 4, 16, 12, '#c8a878');
    r(c, cx - 2, 2, 20, 3, '#6a4a2a');
    for (let k2 = 0; k2 < 3; k2++) r(c, cx + 2 + k2 * 5, 9, 3, 3, '#1a1410');
    for (let k2 = 0; k2 < 4; k2++) r(c, cx - 6 + k2 * 9, 18 + (k2 % 2) * 3, 3, 2, '#f0f0f0'); // os pombos
  }
  if (p.jeito === 'remendado') {
    r(c, 8, 10, 20, 4, '#9a7a4a');
    r(c, 8, 10, 20, 1, '#b89a64');
    r(c, w - 30, 22, 16, 4, '#8a6a3e');
  }
  if (p.jeito === 'flores') {
    // a trepadeira subindo pela parede
    for (let k2 = 0; k2 < 14; k2++) r(c, 2 + (k2 % 3), fachadaY + 30 - k2 * 2, 2, 2, k2 % 4 === 0 ? '#e85a6a' : '#4a7a2a');
  }
}

function pintarSalao(c: Ctx, p: Predio, w: number, total: number, fachadaY: number) {
  // O SALÃO DAS VOZES: telhado de ardósia, frontão triangular com as três estrelas apagadas,
  // colunas de mármore na frente e a escadaria.
  telhas(c, p, w, fachadaY - 10);
  const meio = w / 2;
  for (let k = 0; k < 18; k++) r(c, meio - k * (w / 2 / 18) - 2, fachadaY - 10 - (18 - k) + 4, k * (w / 18) + 4, 2, k % 5 === 0 ? '#c8c0b0' : '#ddd6c6');
  for (let s = -1; s <= 1; s++) r(c, meio + s * 12 - 2, fachadaY - 14, 4, 4, '#7a7a80'); // as estrelas apagadas
  r(c, 0, fachadaY - 10, w, 10, '#d8d0c0');
  r(c, 0, fachadaY - 10, w, 2, '#f0eadc');
  r(c, 0, fachadaY - 2, w, 2, '#a8a090');
  r(c, 0, fachadaY, w, FACHADA * PX, '#3a3430'); // a sombra entre as colunas
  const portaX = ((p.porta ?? p.x) - p.x) * PX;
  r(c, portaX - 4, fachadaY + 2, 24, 26, '#1a1410');
  r(c, portaX, fachadaY + 22, 16, 6, 'rgba(255,210,140,0.2)');
  for (let k = 0; k < 6; k++) {
    const cx = 6 + k * Math.floor((w - 20) / 5);
    r(c, cx, fachadaY, 8, FACHADA * PX - 6, '#ece4d4');
    r(c, cx + 2, fachadaY, 1, FACHADA * PX - 6, '#c8c0b0');
    r(c, cx + 5, fachadaY, 1, FACHADA * PX - 6, '#c8c0b0');
    r(c, cx - 1, fachadaY, 10, 3, '#f8f2e6');
    if (k === 4) r(c, cx + 3, fachadaY + 8, 1, 7, '#8a8070'); // uma rachadura numa coluna só
  }
  for (let k = 0; k < 3; k++) r(c, 0, total - 6 + k * 2, w, 2, k % 2 ? '#cfc6b4' : '#e2dac8'); // os degraus
}

/** O prédio pequeno com o telhado tirado: só as paredes, para ver dentro. */
export function pintarPredioAberto(c: Ctx, p: Predio) {
  const w = p.w * PX;
  const total = (p.h + p.alto) * PX;
  c.clearRect(0, 0, w, total);
  const y0 = p.alto * PX; // a linha da parede de trás
  const cor = tom(p.parede, -0.15);
  // a parede de trás, vista por dentro: prateleiras com canecos e garrafas (a taverna)
  r(c, 0, y0 - 10, w, PX + 10, cor);
  r(c, 0, y0 - 12, w, 3, tom(p.parede, 0.15));
  if (p.jeito === 'taverna') {
    r(c, 18, y0 - 2, w - 36, 2, '#5a3418');
    for (let k = 0; k < 9; k++) r(c, 20 + k * 9, y0 - 8, 3, 6, escolhe(['#4a6a3a', '#8a3a2a', '#c8c0a0', '#6a4a8a'], sorte(k, 1, 3)));
  }
  // as paredes dos lados e a mureta da frente (com o vão da porta)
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
      return { w: 2, h: 2, dx: 0, dy: -1 };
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
      // a banca de frutas: toldo listrado e caixas de figo, uva e romã
      r(c, 0, 0, W, 8, '#e8d8b0');
      for (let k = 0; k < W; k += 8) r(c, k, 0, 4, 8, '#c84a3a');
      r(c, 0, 8, W, 2, 'rgba(0,0,0,0.3)');
      r(c, 2, 8, 2, H - 8, '#5a3a1e');
      r(c, W - 4, 8, 2, H - 8, '#5a3a1e');
      r(c, 2, 16, W - 4, 10, '#7a4a24');
      for (let k = 0; k < 9; k++) r(c, 5 + k * 4, 14 + (k % 2) * 2, 3, 3, escolhe(['#6a2a6a', '#c8304a', '#5a7a2a', '#e0a030'], Math.floor(k / 3) / 3));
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
      // o banco de pedra com pés de leão (gasto no meio, de tanta gente sentada)
      r(c, 2, H - 4, W - 4, 4, 'rgba(0,0,0,0.25)');
      r(c, 3, 18, 6, 12, '#a89e88');
      r(c, W - 9, 18, 6, 12, '#a89e88');
      r(c, 4, 26, 2, 3, '#7a705e');
      r(c, W - 8, 26, 2, 3, '#7a705e');
      r(c, 1, 12, W - 2, 7, '#d8cfbc');
      r(c, 1, 12, W - 2, 2, '#ece4d2');
      r(c, W / 2 - 6, 14, 12, 2, '#c8bea8');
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

export function pintarSala(c: Ctx, sala: SalaRoma) {
  const W = sala.w * PX;
  const H = sala.h * PX;
  c.clearRect(0, 0, W, H);
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? SALA.NADA : sala.grade[y * sala.w + x]!);
  for (let y = 0; y < sala.h; y++) {
    for (let x = 0; x < sala.w; x++) {
      const X = x * PX;
      const Y = y * PX;
      const v = t(x, y);
      if (v === SALA.PAREDE) {
        // a parede de cima é alta, com um friso; as dos lados só o topo
        if (y < 2) {
          r(c, X, Y, PX, PX, y === 0 ? '#3a3430' : '#d8cfbe');
          if (y === 1) {
            r(c, X, Y + 2, PX, 2, '#a89a7a');
            if (x % 3 === 1) r(c, X + 6, Y + 6, 4, 6, '#b8ac94'); // os nichos com lugar de lamparina
            if (x % 6 === 4) r(c, X + 7, Y + 7, 2, 3, '#f2c14e');
            r(c, X, Y + 14, PX, 2, '#9a8e76');
          }
        } else r(c, X, Y, PX, PX, '#3a3430');
        continue;
      }
      if (v === SALA.NADA) continue;
      // o piso: mármore em xadrez gasto e o tapete vermelho do meio
      r(c, X, Y, PX, PX, (x + y) % 2 ? '#cfc6b4' : '#bdb29e');
      if (v === SALA.TAPETE || (v === SALA.MOVEL && x >= 6 && x <= 10 && y >= 3)) {
        r(c, X, Y, PX, PX, '#8a2a2a');
        if (x === 6) r(c, X, Y, 2, PX, '#d8a840');
        if (x === 10) r(c, X + 14, Y, 2, PX, '#d8a840');
        // o desenho tecido no tapete: um losango dourado a cada quadradinho
        r(c, X + 7, Y + 4, 2, 2, '#b8862a');
        r(c, X + 5, Y + 6, 2, 2, '#b8862a');
        r(c, X + 9, Y + 6, 2, 2, '#b8862a');
        r(c, X + 7, Y + 8, 2, 2, '#b8862a');
      }
      if (v === SALA.SAIDA) {
        r(c, X, Y, PX, PX, '#1a1410');
        r(c, X + 2, Y + 8, 12, 8, 'rgba(255,230,170,0.5)');
      }
    }
  }
  for (const m of sala.moveis) {
    const X = m.x * PX;
    const Y = m.y * PX;
    if (m.tipo === 'mesa-longa') {
      r(c, X, Y + 2, PX, 12, '#6a3e1e');
      r(c, X, Y + 2, PX, 3, '#8a5a30');
      if (m.x === 8) r(c, X + 4, Y + 4, 8, 5, '#e8dcc0'); // um pergaminho aberto
    } else if (m.tipo === 'estante') {
      r(c, X, Y - 6, PX, 22, '#4a2a14');
      for (let k = 0; k < 3; k++) for (let l = 0; l < 4; l++) r(c, X + 1 + l * 4, Y - 4 + k * 7, 3, 5, escolhe(['#8a3a2a', '#3a5a8a', '#6a6a2a', '#c8b890'], sorte(m.x + l, k, 5)));
    } else if (m.tipo === 'tribuna') {
      r(c, X - 2, Y + 2, PX + 4, 14, '#e4dccc');
      r(c, X - 2, Y + 2, PX + 4, 2, '#f8f2e6');
      r(c, X + 3, Y + 6, 10, 2, '#a89a7a');
    } else if (m.tipo === 'busto') {
      r(c, X + 3, Y + 6, 10, 10, '#d8d0c0');
      r(c, X + 4, Y - 4, 8, 10, '#ece4d4');
      r(c, X + 5, Y - 2, 6, 4, '#c8c0b0');
    } else {
      r(c, X + 1, Y + 4, 14, 11, '#6a3e1e');
      r(c, X + 1, Y + 4, 14, 3, '#8a5a30');
      r(c, X + 6, Y + 8, 4, 4, '#c8a040');
      r(c, X + 7, Y + 9, 2, 2, '#1a1410'); // a fechadura em forma de olho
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
          r(c, X, Y, M, M, '#e4ddcc');
          if (x % 2 === 0) r(c, X, Y, 1, M, '#c8bfac');
          if (y % 2 === 0) r(c, X, Y, M, 1, '#c8bfac');
          break;
        case RUA.DEGRAU:
          r(c, X, Y, M, M, '#c4baa4');
          r(c, X, Y + M - 2, M, 2, '#9a907a');
          break;
        case RUA.TERRA:
          r(c, X, Y, M, M, '#7a5e3e');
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
        default:
          r(c, X, Y, M, M, '#6e6a62');
      }
      // o contorno da rua: uma linha escura onde ela encosta num jardim, na praça ou num muro
      if (v === RUA.PEDRA) {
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
  // a fonte, as árvores e as colunas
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
      r(c, X, Y + 1, M * 2, M - 2, '#d8cfbc');
    }
  }
  // os prédios: a sombra, o telhado com a cor dele, a cumeeira e o contorno
  for (const p of ro.predios) {
    const X = p.x * M;
    const Y = topoDe(p) * M;
    const w = p.w * M;
    const h = (baseDe(p) - topoDe(p)) * M;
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
