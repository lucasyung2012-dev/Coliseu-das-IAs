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
  if (sorte(x, y, 90) < 0.16) r(c, X + Math.floor(sorte(x, y, 91) * 14), Y + Math.floor(sorte(x, y, 92) * 14), 2, 1, '#62723e'); // musgo entre as pedras
  if (sorte(x, y, 93) < 0.05) {
    const cx = X + 3 + Math.floor(sorte(x, y, 94) * 9);
    r(c, cx, Y + 3, 1, 3, '#33302a');
    r(c, cx + 1, Y + 6, 1, 3, '#33302a');
  }
  if (sorte(x, y, 95) < 0.006) r(c, X + 6, Y + 7, 2, 1, '#c8a040'); // uma moeda perdida (rara)
}

function marmore(c: Ctx, X: number, Y: number, x: number, y: number) {
  const base = escolhe(['#e6dfcf', '#e1d9c7', '#ebe4d4'], sorte(x >> 1, y >> 1, 3));
  r(c, X, Y, PX, PX, base);
  if (x % 2 === 0) r(c, X, Y, 1, PX, '#b6ac98');
  if (y % 2 === 0) r(c, X, Y, PX, 1, '#b6ac98');
  // os veios do mármore: uma linha torta que atravessa a laje
  const v = sorte(x >> 1, y >> 1, 7);
  if (v < 0.6) {
    let vy = Math.floor(sorte(x, y, 8) * 12) + 2;
    for (let k = 0; k < PX; k += 2) {
      r(c, X + k, Y + vy, 2, 1, '#cbbfa8');
      vy += sorte(x, y, 20 + k) < 0.5 ? 1 : -1;
      vy = Math.max(1, Math.min(14, vy));
    }
  }
  if (sorte(x, y, 9) < 0.05) r(c, X + 6, Y + 7, 3, 2, '#d0c4ac'); // uma mancha gasta de tanto pisar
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
    if (t === RUA.PEDRA || t === RUA.MARMORE || t === RUA.GRAMA || t === RUA.TERRA || t === RUA.MADEIRA) conta.set(t, (conta.get(t) ?? 0) + 1);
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
      return pedra(c, X, Y, x, y);
    case RUA.MARMORE:
      return marmore(c, X, Y, x, y);
    case RUA.TERRA:
      return terra(c, X, Y, x, y);
    case RUA.GRAMA:
      return grama(c, X, Y, x, y);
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
      if (sorte(x, y, 1) < 0.15) r(c, X + 4, Y + 5, 6, 1, '#a89e88');
      if (v === SALA.TAPETE || (v === SALA.MOVEL && x >= 6 && x <= 10 && y >= 3)) {
        r(c, X, Y, PX, PX, '#8a2a2a');
        if (x === 6) r(c, X, Y, 2, PX, '#d8a840');
        if (x === 10) r(c, X + 14, Y, 2, PX, '#d8a840');
        if (sorte(x, y, 2) < 0.3) r(c, X + 5, Y + 6, 4, 3, '#7a2222');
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

const COR_MINI: Record<number, string> = {
  [RUA.FORA]: '#121722',
  [RUA.PEDRA]: '#8a8270',
  [RUA.MARMORE]: '#e2dac8',
  [RUA.TERRA]: '#80623f',
  [RUA.GRAMA]: '#5a843a',
  [RUA.MADEIRA]: '#8a5a34',
  [RUA.MURO]: '#4e4436',
  [RUA.FONTE]: '#3a6a8a',
  [RUA.ARVORE]: '#2e5a26',
  [RUA.COLUNA]: '#ece4d4',
  [RUA.BUEIRO]: '#26262a',
  [RUA.ENTULHO]: '#7a5a3a',
};

/** O minimapa inteiro de Roma: um pixel por quadradinho. */
export function pintarMinimapa(c: Ctx, ro: Roma) {
  const img = c.createImageData(LARGURA, ALTURA);
  for (let y = 0; y < ALTURA; y++) {
    for (let x = 0; x < LARGURA; x++) {
      const cor = COR_MINI[ladrilho(ro, 'rua', x, y)] ?? '#8a8270';
      const n = parseInt(cor.slice(1), 16);
      const i = (y * LARGURA + x) * 4;
      img.data[i] = (n >> 16) & 255;
      img.data[i + 1] = (n >> 8) & 255;
      img.data[i + 2] = n & 255;
      img.data[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  for (const p of ro.predios) {
    c.fillStyle = p.telhado;
    c.fillRect(p.x, topoDe(p), p.w, baseDe(p) - topoDe(p));
  }
}

/** O andar em que dá para ver o desenho (para o nome que aparece ao trocar). */
export const NOME_DO_ANDAR: Record<'rua' | 'telhado' | 'baixo', string> = {
  rua: 'AS RUAS',
  telhado: 'OS TELHADOS',
  baixo: 'POR BAIXO DE ROMA',
};
export type { Andar };
