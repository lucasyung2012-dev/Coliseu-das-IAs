import { pisoDe, type Piso } from '@/game/roma/interiores';
import { BAIXO, CIMA, FACHADA, LARGURA, ALTURA, PEDACO, RUA, SALA, baseDe, ladrilho, topoDe, type TipoMovel, type Andar, type Enfeite, type Obstaculo, type Predio, type Roma, type SalaRoma } from '@/game/roma/romaNova';
import { costa as costaDoMar, naBaciaDoPorto } from '@/game/roma/geografia';
import { MOVEIS_DETALHE } from './moveisDetalhe';
import { MOVEL_DO_ESGOTO, enfeiteDeParede, sujeiraDoChao } from './esgotoDetalhe';
import { MOVEIS_ESGOTO } from '@/game/roma/esgoto';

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

function seixo(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A RUA DE CIMA DA SUBURA: pedrinhas redondas do rio, enfileiradas e apertadas na terra
  r(c, X, Y, PX, PX, '#5e5446');
  for (let f = 0; f < 4; f++)
    for (let k = -1; k < 4; k++) {
      const px = k * 4 + (f % 2) * 2;
      const cor = escolhe(['#9a8e78', '#8a806c', '#a89c84', '#7e7462'], sorte(x * 4 + k, y * 4 + f, 5));
      const x0 = Math.max(0, px);
      const x1 = Math.min(PX, px + 3);
      if (x1 <= x0) continue;
      r(c, X + x0, Y + f * 4 + 1, x1 - x0, 2, cor);
      r(c, X + x0, Y + f * 4, Math.min(x1 - x0, 2), 1, tom(cor, 0.12));
      r(c, X + x0, Y + f * 4 + 3, x1 - x0, 1, tom(cor, -0.25));
    }
}

function lajota(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A RUA GRANDE DA SUBURA: lajes claras de travertino, duas por quadradinho, gastas no meio da rua, e a
  // canaleta de água que corre bem no meio (na linha 40)
  const cor = escolhe(['#b4aa94', '#aca28c', '#bab09a', '#a89e88'], sorte(x, y, 31));
  r(c, X, Y, PX, PX, cor);
  const corte = 6 + ((x + y) % 2) * 4;
  r(c, X, Y, PX, 1, tom(cor, -0.3));
  r(c, X, Y, 1, corte, tom(cor, -0.3));
  r(c, X + ((x * 7) % 9) + 3, Y + corte, 1, PX - corte, tom(cor, -0.3));
  r(c, X, Y + corte, PX, 1, tom(cor, -0.22));
  r(c, X + 1, Y + 1, PX - 2, 1, tom(cor, 0.15));
  if (y === 39 || y === 40) r(c, X + 3, Y + 4, 10, 6, tom(cor, 0.08)); // gasta de tanto passar gente
  if (y === 41) {
    r(c, X, Y + 6, PX, 4, '#4a4a44');
    r(c, X, Y + 7, PX, 2, '#4c6a72');
    r(c, X, Y + 7, PX, 1, '#6a8a92');
  }
}

function tijolo(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A RUA DE BAIXO DA SUBURA: tijolos deitados em espinha de peixe (o desenho continua de um
  // quadradinho para o outro)
  r(c, X, Y, PX, PX, '#5a3426');
  for (let py = 0; py < PX; py++)
    for (let px = 0; px < PX; px++) {
      const gx = x * PX + px;
      const gy = y * PX + py;
      const k = Math.floor((gx + gy) / 4);
      const deitado = k % 2 === 0;
      const a = deitado ? (gx - gy + 1000) % 8 : (gy - gx + 1000) % 8;
      if (a === 0) continue;
      const cor = ['#a85a3a', '#9a5034', '#b4664a', '#8e4a30'][Math.floor(sorte(k, Math.floor((deitado ? gx - gy : gy - gx) / 8), 9) * 4)]!;
      c.fillStyle = cor;
      c.fillRect(X + px, Y + py, 1, 1);
    }
}

function ladeira(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O ARGILETO: a rua que sobe para a Subura. Pedra comum, e a cada dois quadradinhos um degrauzinho de
  // pedra atravessado (para as mulas não escorregarem)
  pedra(c, X, Y, x, y);
  if (y % 2 === 0) {
    r(c, X, Y + 11, PX, 4, '#a89c84');
    r(c, X, Y + 11, PX, 1, '#c8bca4');
    r(c, X, Y + 15, PX, 1, '#3a342c');
    if (x % 2) r(c, X + 15, Y + 11, 1, 4, '#7a705e');
  }
}

function caco(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O CANTO DO ALTAR: chão de caco de telha moída (vermelho) com pedrinhas brancas em losango
  r(c, X, Y, PX, PX, '#a65a40');
  r(c, X, Y, PX, 1, '#944e36');
  for (let k = 0; k < 4; k++) {
    const cx = X + 4 + (k % 2) * 8;
    const cy = Y + 4 + Math.floor(k / 2) * 8;
    r(c, cx - 1, cy, 3, 1, '#ece4d2');
    r(c, cx, cy - 1, 1, 3, '#ece4d2');
  }
  if ((x + y) % 2) r(c, X + 7, Y + 7, 2, 2, '#e8d8b0');
}

function travertino(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A PRAÇA DO COLISEU: lajes grandes de travertino (dois por dois quadradinhos), cor de mel, cheias de
  // furinhos, com a junta larga e uma ou outra laje rachada
  const lx = Math.floor(x / 2);
  const ly = Math.floor(y / 2);
  const cor = escolhe(['#d8c8a0', '#d0c098', '#e0d0a8', '#ccbc94', '#d4c49c'], sorte(lx, ly, 41));
  r(c, X, Y, PX, PX, cor);
  if (x % 2 === 0) r(c, X, Y, 2, PX, tom(cor, -0.28));
  if (y % 2 === 0) r(c, X, Y, PX, 2, tom(cor, -0.28));
  if (x % 2 === 0 && y % 2 === 0) r(c, X + 2, Y + 2, PX - 2, 1, tom(cor, 0.12));
  for (let k = 0; k < 5; k++) r(c, X + 2 + Math.floor(sorte(x, y, k + 50) * 12), Y + 3 + Math.floor(sorte(x, y, k + 60) * 11), 2, 1, tom(cor, -0.18));
  if (sorte(lx, ly, 43) < 0.08 && x % 2 === 1) for (let k = 0; k < 8; k++) r(c, X + k * 2 - 2, Y + 4 + k, 2, 1, tom(cor, -0.35));
}

function subida(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A ESCADARIA DO PALATINO: degraus largos de mármore, um por quadradinho, com a borda clara na frente,
  // a sombra embaixo e o nome raspado de um imperador em alguns
  const cor = escolhe(['#e4dccb', '#ddd4c2', '#e8e0d0'], sorte(0, y, 71));
  r(c, X, Y, PX, PX, cor);
  r(c, X, Y + PX - 4, PX, 2, tom(cor, 0.12));
  r(c, X, Y + PX - 2, PX, 2, tom(cor, -0.3));
  if (x % 4 === 0) r(c, X, Y, 1, PX - 2, tom(cor, -0.12));
  if (sorte(x, y, 72) < 0.18) for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 6, 2, 1, tom(cor, -0.22));
}

function arquibancada(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A ARQUIBANCADA DO CIRCO: degraus largos de pedra (um por linha), com a borda clara onde se senta,
  // os números dos lugares riscados e, de vez em quando, uma almofada esquecida
  const cor = y % 2 ? '#c8bca4' : '#bcb098';
  r(c, X, Y, PX, PX, cor);
  r(c, X, Y, PX, 3, tom(cor, 0.18));
  r(c, X, Y + PX - 2, PX, 2, tom(cor, -0.3));
  if (x % 3 === 0) r(c, X, Y + 3, 1, PX - 5, tom(cor, -0.15));
  if (x % 6 === 1) { r(c, X + 5, Y + 7, 1, 3, tom(cor, -0.35)); r(c, X + 7, Y + 7, 2, 1, tom(cor, -0.35)); r(c, X + 8, Y + 8, 1, 2, tom(cor, -0.35)); }
  if (sorte(x, y, 150) < 0.05) r(c, X + 3, Y + 4, 8, 4, escolhe(['#3a7a3a', '#3a5a9a', '#a42a2a'], sorte(x, y, 151)));
}

function pista(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A PISTA DO CIRCO: areia amarela fofa, com os dois sulcos das rodas correndo de ponta a ponta
  // (marcas que sete anos de rodo não apagaram) e umas ferraduras perdidas
  r(c, X, Y, PX, PX, '#e0c488');
  for (let k = 0; k < 7; k++) r(c, X + Math.floor(sorte(x, y, k + 160) * 15), Y + Math.floor(sorte(x, y, k + 170) * 15), 1, 1, escolhe(['#c8a868', '#f0d8a0', '#b89858'], sorte(x, y, k + 180)));
  if (y === 130 || y === 133) { r(c, X, Y + 4, PX, 1, '#b89858'); r(c, X, Y + 11, PX, 1, '#b89858'); }
  if (y === 131 || y === 134) r(c, X, Y + 8, PX, 1, '#c8a868');
  if (sorte(x, y, 190) < 0.025) { r(c, X + 5, Y + 6, 5, 1, '#6a6a72'); r(c, X + 5, Y + 6, 1, 4, '#6a6a72'); r(c, X + 9, Y + 6, 1, 4, '#6a6a72'); }
}

function espinha(c: Ctx, X: number, Y: number, x: number, _y: number) {
  // A ESPINHA: o muro baixo de mármore no meio da pista, com a borda de cima clara e a água do
  // canalzinho (os bichos bebiam ali) correndo por cima
  r(c, X, Y, PX, PX, '#2a2420');
  r(c, X, Y + 2, PX, PX - 4, '#ece4d4');
  r(c, X, Y + 2, PX, 2, '#fbf6ec');
  r(c, X, Y + 6, PX, 3, '#4a8ac0');
  r(c, X + ((x * 5) % 12), Y + 7, 3, 1, '#8ac0e8');
  r(c, X, Y + PX - 4, PX, 2, '#c8bea8');
  if (x % 4 === 0) r(c, X, Y + 2, 1, PX - 4, '#d4cab6');
}

function calcada(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A RUA DAS COCHEIRAS: blocos retangulares de tufo rosado, deitados, com esterco de cavalo aqui e ali
  r(c, X, Y, PX, PX, '#c89a88');
  const off = (y % 2) * 8;
  r(c, X, Y + PX - 1, PX, 1, '#a07a6a');
  r(c, X + ((off + 4) % PX), Y, 1, PX - 1, '#a07a6a');
  r(c, X + ((off + 12) % PX), Y, 1, PX - 1, '#a07a6a');
  for (let k = 0; k < 3; k++) r(c, X + Math.floor(sorte(x, y, k + 200) * 14), Y + Math.floor(sorte(x, y, k + 210) * 13), 2, 1, '#d8b0a0');
  if (sorte(x, y, 220) < 0.04) r(c, X + 6, Y + 7, 4, 3, '#6a4a2a');
}

function apia(c: Ctx, X: number, Y: number, x: number, y: number, ro: Roma) {
  // A VIA ÁPIA: lajes pretas de basalto em polígonos tortos, encaixadas, gastas e lisas no meio; nas
  // duas beiras, o meio-fio alto de pedra clara
  r(c, X, Y, PX, PX, '#3a3a40');
  const k = sorte(Math.floor(x / 1), y, 230);
  r(c, X + 1, Y + 1, 7 + Math.floor(k * 4), 6, '#4a4a52');
  r(c, X + 9, Y + 2, 6, 6 + Math.floor(k * 3), '#44444c');
  r(c, X + 2, Y + 9, 6, 6, '#48484e');
  r(c, X + 10, Y + 11, 5, 4, '#4e4e56');
  r(c, X + 3, Y + 2, 3, 1, '#6a6a72');
  r(c, X + 11, Y + 3, 2, 1, '#6a6a72');
  if (ladrilho(ro, 'rua', x, y - 1) !== RUA.APIA) { r(c, X, Y, PX, 3, '#c8c0ac'); r(c, X, Y + 3, PX, 1, '#2a2a30'); }
  if (ladrilho(ro, 'rua', x, y + 1) !== RUA.APIA) { r(c, X, Y + PX - 3, PX, 3, '#b8b09c'); r(c, X, Y + PX - 4, PX, 1, '#2a2a30'); }
}

function saibro(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O SAIBRO DO CAMPO DE MARTE: terra vermelha batida e fina, com marcas de sandália e de roda de carrinho
  r(c, X, Y, PX, PX, '#b8674a');
  for (let k = 0; k < 10; k++) r(c, X + Math.floor(sorte(x, y, k + 300) * 15), Y + Math.floor(sorte(x, y, k + 310) * 15), 1, 1, escolhe(['#a85a3e', '#c8785a', '#9a4e34'], sorte(x, y, k + 320)));
  if (sorte(x, y, 330) < 0.12) { r(c, X + 4, Y + 5, 2, 3, '#9a4e34'); r(c, X + 9, Y + 9, 2, 3, '#9a4e34'); }
  if (y % 4 === 1) r(c, X, Y + 11, PX, 1, '#a85e42');
}

function linhaHora(c: Ctx, X: number, Y: number, x: number, y: number, ro: Roma) {
  // AS LINHAS DO RELÓGIO DE SOL: a grama com a faixa de bronze cravada, e os números das horas em
  // pedrinhas (a de cima corre de lado; a do meio desce do obelisco)
  grama(c, X, Y, x, y);
  const deLado = ladrilho(ro, 'rua', x - 1, y) === RUA.LINHA_HORA || ladrilho(ro, 'rua', x + 1, y) === RUA.LINHA_HORA;
  if (deLado) r(c, X, Y + 6, PX, 4, '#c8a040');
  else r(c, X + 6, Y, 4, PX, '#c8a040');
  r(c, deLado ? X : X + 6, deLado ? Y + 6 : Y, deLado ? PX : 1, deLado ? 1 : PX, '#e8c860');
  if (deLado && x % 3 === 0) r(c, X + 6, Y + 2, 4, 2, '#f0ece0');
}

function escadaMonte(c: Ctx, X: number, Y: number, x: number, y: number, ro: Roma) {
  // A ESCADARIA DO OBSERVATÓRIO: degraus estreitos de pedra bruta e cinza, cada um de um tamanho, com o
  // corrimão de ferro na beira de quem sobe
  const cor = escolhe(['#8a867c', '#7e7a70', '#96928a'], sorte(x, y, 380));
  r(c, X, Y, PX, PX, cor);
  r(c, X, Y + PX - 5, PX, 2, tom(cor, 0.15));
  r(c, X, Y + PX - 3, PX, 3, tom(cor, -0.35));
  if (sorte(x, y, 381) < 0.3) r(c, X + 3 + Math.floor(sorte(x, y, 382) * 8), Y + 4, 3, 2, tom(cor, -0.2));
  if (ladrilho(ro, 'rua', x - 1, y) !== RUA.ESCADA_MONTE && ladrilho(ro, 'rua', x - 1, y) !== RUA.SAIBRO) { r(c, X, Y, 2, PX, '#3a3a40'); r(c, X, Y + 6, 2, 2, '#5a5a62'); }
}

function terraco(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O TERRAÇO DO OBSERVATÓRIO: lajes grandes de pedra clara azulada, com estrelas gravadas e as linhas
  // finas que ligam umas às outras (as constelações)
  r(c, X, Y, PX, PX, '#cfd0cc');
  if (x % 2 === 0) r(c, X, Y, 1, PX, '#b4b6b2');
  if (y % 2 === 0) r(c, X, Y, PX, 1, '#b4b6b2');
  if (sorte(x, y, 390) < 0.35) {
    const sx = Math.floor(sorte(x, y, 391) * 11) + 2;
    const sy = Math.floor(sorte(x, y, 392) * 11) + 2;
    r(c, X + sx, Y + sy, 2, 2, '#6a7a9a');
    if (sorte(x, y, 393) < 0.5) r(c, X + sx + 2, Y + sy + 1, Math.min(6, PX - sx - 2), 1, '#9aa4b8');
  }
}

function cascalho(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O CASCALHO DO PALATINO: pedrinhas brancas e cinza bem miúdas, com o rastro de vassoura do jardineiro
  r(c, X, Y, PX, PX, '#dcd6c8');
  for (let k = 0; k < 14; k++) r(c, X + Math.floor(sorte(x, y, k + 80) * 15), Y + Math.floor(sorte(x, y, k + 95) * 15), 1, 1, escolhe(['#b8b2a4', '#f0ece2', '#a8a294', '#c8c2b4'], sorte(x, y, k + 110)));
  if (y % 3 === 0) r(c, X, Y + 7, PX, 1, '#ccc6b8');
}

/** A ÁGUA DAS TERMAS: azul clara e parada, o mosaico do fundo aparecendo e a borda de mármore. */
function piscina(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  c.fillStyle = '#4a9ab8';
  c.fillRect(X, Y, PX, PX);
  c.fillStyle = '#5aaac8';
  for (let k = 0; k < 4; k++) if ((x * 3 + y * 5 + k) % 3 === 0) c.fillRect(X + (k % 2) * 8 + 2, Y + Math.floor(k / 2) * 8 + 2, 4, 4);
  c.fillStyle = 'rgba(220,240,250,0.55)';
  if ((x * 7 + y * 3) % 5 === 0) c.fillRect(X + 3, Y + 5, 6, 1);
  if ((x * 3 + y * 7) % 6 === 0) c.fillRect(X + 8, Y + 11, 5, 1);
  c.fillStyle = '#e8e2d4';
  if (ladrilho(ro, 'rua', x, y - 1) !== RUA.PISCINA) { c.fillRect(X, Y, PX, 3); c.fillStyle = '#2a6a88'; c.fillRect(X, Y + 3, PX, 2); c.fillStyle = '#e8e2d4'; }
  if (ladrilho(ro, 'rua', x - 1, y) !== RUA.PISCINA) c.fillRect(X, Y, 2, PX);
  if (ladrilho(ro, 'rua', x + 1, y) !== RUA.PISCINA) c.fillRect(X + PX - 2, Y, 2, PX);
  if (ladrilho(ro, 'rua', x, y + 1) !== RUA.PISCINA) c.fillRect(X, Y + PX - 2, PX, 2);
}

function mosaico(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A PRAÇA DE APOLO: mosaico de pedrinhas azuis com um sol dourado a cada dois por dois quadradinhos
  r(c, X, Y, PX, PX, '#2e4a7a');
  for (let k = 0; k < 6; k++) r(c, X + Math.floor(sorte(x, y, k + 130) * 14), Y + Math.floor(sorte(x, y, k + 140) * 14), 2, 2, '#3a5a8e');
  // o sol: o miolo e oito raios, no meio de cada bloco de dois por dois (cada quadradinho pinta o seu pedaço)
  const lx = (x % 2) * PX;
  const ly = (y % 2) * PX;
  const rb = (bx: number, by: number, w: number, h: number, cor: string) => {
    const x0 = Math.max(bx, lx);
    const y0 = Math.max(by, ly);
    const x1 = Math.min(bx + w, lx + PX);
    const y1 = Math.min(by + h, ly + PX);
    if (x1 > x0 && y1 > y0) r(c, X + x0 - lx, Y + y0 - ly, x1 - x0, y1 - y0, cor);
  };
  rb(12, 12, 8, 8, '#d8a830');
  rb(14, 14, 4, 4, '#f4d060');
  for (const [dx, dy] of [[15, 7], [15, 23], [7, 15], [23, 15], [9, 9], [21, 9], [9, 21], [21, 21]] as [number, number][]) rb(dx, dy, 2, 2, '#c89a28');
  r(c, X, Y, PX, 1, 'rgba(0,0,0,0.12)');
}

function areia(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O PÁTIO DO LUDUS: areia batida, marcada de pés, com uns riscos de treino e pedrinhas
  r(c, X, Y, PX, PX, '#d8bc84');
  for (let k = 0; k < 7; k++) r(c, X + Math.floor(sorte(x, y, k) * 14), Y + Math.floor(sorte(x, y, k + 9) * 14), 2, 2, escolhe(['#c8aa72', '#e4cc98', '#bea068'], sorte(x, y, k + 18)));
  if (sorte(x, y, 30) < 0.25) {
    r(c, X + 4, Y + 5, 3, 4, '#c2a26c'); // pegada
    r(c, X + 9, Y + 9, 3, 4, '#c2a26c');
  }
  if ((x + y * 3) % 11 === 0) r(c, X + 2, Y + 8, 12, 1, '#b8985e'); // risco de espada na areia
}

function pisado(c: Ctx, X: number, Y: number, x: number, y: number) {
  // OS CORREDORES DO LUDUS E O CAMINHO DA ÁPIA: terra socada e escura, com cascalho e capim nas beiradas
  r(c, X, Y, PX, PX, '#7a6448');
  for (let k = 0; k < 6; k++) r(c, X + Math.floor(sorte(x, y, k + 3) * 14), Y + Math.floor(sorte(x, y, k + 13) * 14), 2, 2, escolhe(['#8e7656', '#6a5640', '#9a8a70'], sorte(x, y, k + 23)));
  if (sorte(x, y, 33) < 0.18) {
    r(c, X + 3, Y + 12, 1, 3, '#6a7a3a');
    r(c, X + 5, Y + 11, 1, 4, '#5a6a30');
  }
}

/** A TRILHA DO MORRO: terra clara e batida, pedras soltas, capim no meio e nas beiradas (não é rua: é trilha). */
function trilha(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#9a8260');
  for (let k = 0; k < 5; k++) r(c, X + Math.floor(sorte(x, y, k + 601) * 14), Y + Math.floor(sorte(x, y, k + 611) * 14), 2, 1 + Math.floor(sorte(x, y, k + 621) * 2), escolhe(['#a89070', '#86704f', '#b8a888'], sorte(x, y, k + 631)));
  if (sorte(x, y, 641) < 0.3) { r(c, X + 4 + Math.floor(sorte(x, y, 642) * 6), Y + 3 + Math.floor(sorte(x, y, 643) * 8), 3, 2, '#8a8478'); r(c, X + 5 + Math.floor(sorte(x, y, 642) * 6), Y + 3 + Math.floor(sorte(x, y, 643) * 8), 1, 1, '#b0aaa0'); }
  if (sorte(x, y, 644) < 0.35) { r(c, X + 6, Y + 6, 1, 3, '#6a8a3a'); r(c, X + 8, Y + 5, 1, 4, '#5a7a30'); }
  // a beirada vira capim
  const verde = '#6a8a42';
  if (ladrilho(ro, 'rua', x - 1, y) === RUA.FORA || ladrilho(ro, 'rua', x - 1, y) === RUA.ARVORE) for (let k = 0; k < 4; k++) r(c, X, Y + k * 4 + Math.floor(sorte(x, y, 650 + k) * 3), 2 + Math.floor(sorte(x, y, 655 + k) * 2), 2, verde);
  if (ladrilho(ro, 'rua', x + 1, y) === RUA.FORA || ladrilho(ro, 'rua', x + 1, y) === RUA.ARVORE) for (let k = 0; k < 4; k++) r(c, X + PX - 3, Y + k * 4 + Math.floor(sorte(x, y, 660 + k) * 3), 3, 2, verde);
}

/** O LAGO DO BOSQUE: água parada, verde-escura, com o reflexo do céu, folhas boiando e a margem de lama. */
function lago(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#3e6a5a');
  if (sorte(x, y, 701) < 0.35) r(c, X + Math.floor(sorte(x, y, 702) * 10), Y + Math.floor(sorte(x, y, 703) * 12), 5, 1, '#6a9a88');
  if (sorte(x, y, 704) < 0.18) r(c, X + Math.floor(sorte(x, y, 705) * 12), Y + Math.floor(sorte(x, y, 706) * 12), 2, 2, '#7a8a3a');
  if (sorte(x, y, 707) < 0.1) { r(c, X + 5, Y + 6, 4, 3, '#4a8a4a'); r(c, X + 6, Y + 7, 2, 1, '#e8e0f0'); }
  const lama = '#6a5a40';
  if (ladrilho(ro, 'rua', x, y - 1) !== RUA.LAGO) { r(c, X, Y, PX, 2, lama); r(c, X, Y + 2, PX, 1, '#2e5244'); }
  if (ladrilho(ro, 'rua', x - 1, y) !== RUA.LAGO) r(c, X, Y, 2, PX, lama);
  if (ladrilho(ro, 'rua', x + 1, y) !== RUA.LAGO) r(c, X + PX - 2, Y, 2, PX, lama);
  if (ladrilho(ro, 'rua', x, y + 1) !== RUA.LAGO) r(c, X, Y + PX - 2, PX, 2, '#7a6a4a');
}

function alcapao(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O ALÇAPÃO DO PÁTIO: tampa de madeira grossa com argola de ferro, na areia (desce para o túnel)
  areia(c, X, Y, x, y);
  r(c, X + 1, Y + 1, 14, 14, '#4a3018');
  for (let k = 0; k < 3; k++) r(c, X + 2, Y + 2 + k * 4, 12, 3, k % 2 ? '#6a4424' : '#7a5030');
  r(c, X + 1, Y + 7, 14, 2, '#3a3a40');
  r(c, X + 6, Y + 9, 4, 4, '#5a5a62');
  r(c, X + 7, Y + 10, 2, 2, '#4a3018');
}

function escadaria(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  // A ESCADA QUE DESCE (07/12/2026, o Lucas: "a escada está deitada e mal detalhada"): um poço de pedra com
  // os degraus descendo para o norte, cada um mais escuro, as paredes dos lados ficando mais altas quanto
  // mais fundo, e lá embaixo a boca escura do porão. Cada quadradinho sabe onde está no retângulo da escada.
  const e = (dx: number, dy: number) => ladrilho(ro, 'rua', x + dx, y + dy) === RUA.ESCADARIA;
  let sul = 0;
  while (e(0, sul + 1)) sul++;
  let norte = 0;
  while (e(0, -norte - 1)) norte++;
  const linhas = (norte + sul + 1) * PX; // o comprimento da escada em pixels
  const deBaixo = sul * PX; // quantos pixels da escada ficam ao sul deste quadradinho
  const esq = !e(-1, 0);
  const dir = !e(1, 0);
  const passo = 5;
  for (let py = 0; py < PX; py++) {
    // p: a distância (em pixels) desde a beirada do sul da escada; f: quanto já desceu (0 a 1)
    const p = deBaixo + (PX - 1 - py);
    const f = Math.min(1, p / linhas);
    const k = p % passo;
    const base = tom('#bcae92', -0.62 * f);
    // o piso do degrau; a quina da frente (sul) clara e gasta; a sombra do degrau de cima no fundo
    const cor = k === 0 ? tom('#e2d6bc', -0.6 * f) : k === passo - 1 ? tom('#6e6350', -0.62 * f) : base;
    r(c, X, Y + py, PX, 1, cor);
    // as paredes dos lados: blocos de pedra, mais largas quanto mais fundo (a parede cresce descendo)
    const larg = Math.round(2 + f * 4);
    const fiada = Math.floor(p / 4) % 2;
    if (esq) {
      r(c, X, Y + py, larg, 1, tom('#7a6e5a', -0.55 * f));
      r(c, X + larg, Y + py, 1, 1, tom('#4a4236', -0.5 * f));
      if ((p % 4) === 0) r(c, X, Y + py, larg, 1, tom('#5e5546', -0.55 * f));
      else if (fiada && larg > 3) r(c, X + 2, Y + py, 1, 1, tom('#5e5546', -0.55 * f));
    }
    if (dir) {
      r(c, X + PX - larg, Y + py, larg, 1, tom('#6e6352', -0.58 * f));
      r(c, X + PX - larg - 1, Y + py, 1, 1, tom('#3e372d', -0.5 * f));
      if ((p % 4) === 0) r(c, X + PX - larg, Y + py, larg, 1, tom('#544c3f', -0.58 * f));
      else if (!fiada && larg > 3) r(c, X + PX - 3, Y + py, 1, 1, tom('#544c3f', -0.58 * f));
    }
  }
  // as emendas das pedras dos degraus (uma ou outra, para não ficar listrado demais)
  for (let py = 0; py < PX; py++) {
    const p = deBaixo + (PX - 1 - py);
    if (p % passo !== 2) continue;
    const f = Math.min(1, p / linhas);
    const ex = 4 + Math.floor(sorte(x * 7 + Math.floor(p / passo), y * 3) * 8);
    r(c, X + ex, Y + py - 1, 1, 3, tom('#8a7e66', -0.6 * f));
  }
  // lá no fundo (a fileira do norte): a parede da frente e a boca escura do porão, em arco
  if (norte === 0) {
    r(c, X, Y, PX, 5, '#3a332a');
    r(c, X, Y + 5, PX, 1, '#241f19');
    for (let bx = (x % 2) * 4; bx < PX; bx += 8) r(c, X + bx, Y, 1, 5, '#2c261f');
    r(c, X, Y + 2, PX, 1, '#2c261f');
    const meio = esq === dir;
    if (meio) {
      r(c, X + 3, Y + 1, PX - 6, 6, '#0c0a08');
      r(c, X + 4, Y, PX - 8, 1, '#0c0a08');
      r(c, X + 2, Y + 1, 1, 6, '#5a5040');
      r(c, X + PX - 3, Y + 1, 1, 6, '#5a5040');
    }
  }
  // a beirada do sul (onde começa a descer): a quina de mármore do chão da praça
  if (sul === 0) {
    r(c, X, Y + PX - 2, PX, 2, '#efe7d6');
    r(c, X, Y + PX - 3, PX, 1, '#8a7e68');
  }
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

/**
 * O MAR E A AREIA ONDE NÃO SE ANDA (16/12/2026, o Lucas: "o minimapa fica escuro, parece de dentro de casa"): em
 * Óstia, o mar em volta do farol e do molhe vinha pintado com a planta azul da Roma por fazer, e o minimapa do
 * molhe ficava quase todo escuro. Agora o mar é mar (com a espuma) e a beira é areia, igual ao que se vê em 3D.
 */
export function aguaDeFora(x: number, y: number): 'mar' | 'praia' | null {
  const c = costaDoMar(x);
  if (y > c + 1.5 || naBaciaDoPorto(x, y)) return 'mar';
  if (y > c - 2.5) return 'praia';
  return null;
}

function fora(c: Ctx, X: number, Y: number, x: number, y: number) {
  const agua = aguaDeFora(x, y);
  if (agua) {
    const s = (k: number) => sorte(x, y, 700 + k);
    r(c, X, Y, PX, PX, agua === 'mar' ? escolhe(['#3a6c98', '#356690', '#3f72a0'], s(0)) : escolhe(['#e4d2a0', '#dcc894', '#e8d8aa'], s(0)));
    if (agua === 'mar' && s(1) < 0.5) r(c, X + Math.floor(s(2) * 11), Y + Math.floor(s(3) * 14), 4, 1, '#9cc4e0');
    if (agua === 'praia' && aguaDeFora(x, y + 1) === 'mar') r(c, X, Y + PX - 3, PX, 2, '#f4f0e4');
    return;
  }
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

function tufo(c: Ctx, X: number, Y: number, x: number, y: number, ro: Roma) {
  // A RUA DO AQUEDUTO: blocos de tufo cinza-esverdeado, porosos, com musgo nas frestas; na beira de baixo
  // corre a canaleta de água limpa que vem do castelo
  const cor = escolhe(['#8e8c80', '#86847a', '#96948a'], sorte(x, y, 420));
  r(c, X, Y, PX, PX, cor);
  const meio = (x + y) % 2 ? 6 : 10;
  r(c, X, Y + 7, PX, 1, tom(cor, -0.22));
  r(c, X + meio, Y, 1, 7, tom(cor, -0.22));
  r(c, X + ((meio + 7) % 15), Y + 8, 1, 8, tom(cor, -0.22));
  for (let k = 0; k < 5; k++) r(c, X + Math.floor(sorte(x, y, k + 421) * 15), Y + Math.floor(sorte(x, y, k + 426) * 15), 1, 1, tom(cor, -0.3));
  if (sorte(x, y, 431) < 0.3) r(c, X + meio - 1, Y + 6, 3, 2, '#5a7a44');
  if (ladrilho(ro, 'rua', x, y + 1) !== RUA.TUFO && ladrilho(ro, 'rua', x, y + 1) !== RUA.DEGRAU_TUFO && y > 12) {
    r(c, X, Y + 10, PX, 6, '#5e5c54');
    r(c, X, Y + 11, PX, 4, '#3e7aa0');
    r(c, X + ((x * 5) % 12), Y + 12, 3, 1, '#a8d4ec');
    r(c, X, Y + 10, PX, 1, '#a8a69a');
  }
}

function degrauTufo(c: Ctx, X: number, Y: number, x: number, y: number) {
  // OS DEGRAUS DE TUFO: um degrau por quadradinho, gasto no meio (de tanto balde), com musgo nos cantos
  r(c, X, Y, PX, PX, '#8a887c');
  r(c, X, Y + PX - 4, PX, 4, '#5e5c54');
  r(c, X, Y + PX - 5, PX, 1, '#a6a498');
  r(c, X + 4, Y + 3, 8, 6, '#7c7a6e');
  if (x % 2 === 0) r(c, X, Y + 1, 3, 3, '#5a7a44');
  else r(c, X + 13, Y + 2, 3, 3, '#5a7a44');
  if (sorte(x, y, 433) < 0.4) r(c, X + 6, Y + 5, 2, 1, '#6a685e');
}

function brejo(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O BREJO EMBAIXO DOS ARCOS: barro escuro e mole, poças que refletem o céu e tufos de capim
  r(c, X, Y, PX, PX, '#4e4432');
  for (let k = 0; k < 6; k++) r(c, X + Math.floor(sorte(x, y, k + 440) * 14), Y + Math.floor(sorte(x, y, k + 446) * 14), 2, 1, '#5e5440');
  if (sorte(x, y, 452) < 0.35) {
    const px = Math.floor(sorte(x, y, 453) * 6) + 1;
    const py = Math.floor(sorte(x, y, 454) * 6) + 2;
    r(c, X + px, Y + py, 9, 5, '#2e4a5a');
    r(c, X + px + 1, Y + py + 1, 7, 3, '#3e6a7e');
    r(c, X + px + 2, Y + py + 1, 3, 1, '#8ab8cc');
  }
  if (sorte(x, y, 455) < 0.4) { const gx = X + Math.floor(sorte(x, y, 456) * 12); r(c, gx, Y + 9, 1, 4, '#5a7a34'); r(c, gx + 2, Y + 8, 1, 5, '#6a8a3a'); r(c, gx + 1, Y + 10, 1, 3, '#4a6a2a'); }
}

function rio(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O TIBRE: água barrenta, verde-amarronzada, com as linhas da correnteza descendo e um brilho aqui e ali
  r(c, X, Y, PX, PX, '#4e5e42');
  for (let k = 0; k < 3; k++) {
    const lx = Math.floor(sorte(x, y >> 1, k + 480) * 14);
    r(c, X + lx, Y + ((k * 5 + y * 3) % 14), 1, 4, '#5e7050');
  }
  if (sorte(x, y, 484) < 0.25) r(c, X + Math.floor(sorte(x, y, 485) * 12), Y + Math.floor(sorte(x, y, 486) * 12), 3, 1, '#9aaa80');
  if (sorte(x, y, 487) < 0.12) r(c, X + 3, Y + 9, 2, 2, '#6a5a3a');
}

/** A beira do rio: a pedra do lado de quem está em terra, com a linha de limo. */
function beiraDoRio(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number, cor: string) {
  if (ladrilho(ro, 'rua', x - 1, y) === RUA.RIO) { r(c, X, Y, 3, PX, cor); r(c, X, Y, 1, PX, '#3a4a30'); }
  if (ladrilho(ro, 'rua', x + 1, y) === RUA.RIO) { r(c, X + PX - 3, Y, 3, PX, cor); r(c, X + PX - 1, Y, 1, PX, '#3a4a30'); }
  if (ladrilho(ro, 'rua', x, y + 1) === RUA.RIO) { r(c, X, Y + PX - 3, PX, 3, tom(cor, -0.2)); r(c, X, Y + PX - 1, PX, 1, '#3a4a30'); }
  if (ladrilho(ro, 'rua', x, y - 1) === RUA.RIO) r(c, X, Y, PX, 2, tom(cor, 0.1));
}

function cais(c: Ctx, X: number, Y: number, x: number, y: number, ro: Roma) {
  // O CAIS DO PORTO: lajes grandes e quadradas de travertino amarelado, duas por duas, e na beira do rio as
  // argolas de ferro de amarrar barco
  const cor = escolhe(['#d8c8a0', '#d0c098', '#ddd0aa'], sorte(x >> 1, y >> 1, 490));
  r(c, X, Y, PX, PX, cor);
  if (x % 2 === 0) r(c, X, Y, 1, PX, tom(cor, -0.2));
  if (y % 2 === 0) r(c, X, Y, PX, 1, tom(cor, -0.2));
  for (let k = 0; k < 4; k++) r(c, X + Math.floor(sorte(x, y, k + 491) * 15), Y + Math.floor(sorte(x, y, k + 495) * 15), 1, 1, tom(cor, -0.12));
  beiraDoRio(c, ro, X, Y, x, y, '#b8a880');
  if (ladrilho(ro, 'rua', x - 1, y) === RUA.RIO && y % 4 === 0) { r(c, X + 2, Y + 5, 4, 1, '#3a3a40'); r(c, X + 2, Y + 9, 4, 1, '#3a3a40'); r(c, X + 5, Y + 5, 1, 5, '#3a3a40'); }
}

function ponte(c: Ctx, X: number, Y: number, x: number, y: number, ro: Roma) {
  // AS PONTES: o tabuleiro de pedra cinza-rosada em fiadas, gasto no meio, e a mureta alta dos lados
  r(c, X, Y, PX, PX, '#a8988a');
  r(c, X, Y + (x % 2 ? 4 : 10), PX, 1, '#8a7c70');
  r(c, X + (y % 2 ? 7 : 3), Y, 1, PX, '#8a7c70');
  r(c, X + 4, Y + 5, 8, 6, '#b4a496');
  if (ladrilho(ro, 'rua', x, y - 1) === RUA.RIO) { r(c, X, Y, PX, 5, '#c8b8a8'); r(c, X, Y + 5, PX, 1, '#6a5c50'); }
  if (ladrilho(ro, 'rua', x, y + 1) === RUA.RIO) { r(c, X, Y + PX - 5, PX, 5, '#8a7c70'); r(c, X, Y + PX - 5, PX, 1, '#c8b8a8'); }
}

function ilha(c: Ctx, X: number, Y: number, x: number, y: number, ro: Roma) {
  // O CHÃO DA ILHA: pedras compridas e estreitas assentadas no comprido, como as tábuas do convés de um
  // navio, com as "cavilhas" de pedra escura
  r(c, X, Y, PX, PX, '#cfc6b0');
  for (let k = 0; k < 4; k++) r(c, X + k * 4, Y, 1, PX, '#b2a990');
  r(c, X + ((x * 3 + y) % 4) * 4, Y + ((y * 7) % 12) + 2, 4, 1, '#b2a990');
  if ((x + y * 2) % 5 === 0) r(c, X + 2 + ((y % 3) * 4), Y + 7, 2, 2, '#6a6250');
  beiraDoRio(c, ro, X, Y, x, y, '#a89e86');
}

function trastevere(c: Ctx, X: number, Y: number, x: number, y: number, ro: Roma) {
  // O TRASTEVERE: terra batida avermelhada com paralelepípedos soltos, uns faltando, e mato nas frestas
  r(c, X, Y, PX, PX, '#a07a58');
  for (let k = 0; k < 3; k++) {
    if (sorte(x, y, k + 500) < 0.6) {
      const px = Math.floor(sorte(x, y, k + 503) * 11);
      const py = Math.floor(sorte(x, y, k + 506) * 11);
      r(c, X + px, Y + py, 5, 4, '#8a8478'); r(c, X + px, Y + py, 5, 1, '#a8a294'); r(c, X + px, Y + py + 3, 5, 1, '#6a6458');
    }
  }
  if (sorte(x, y, 509) < 0.2) { r(c, X + 2, Y + 12, 1, 3, '#5a7a34'); r(c, X + 4, Y + 11, 1, 4, '#6a8a3a'); }
  beiraDoRio(c, ro, X, Y, x, y, '#8a7058');
}

function margem(c: Ctx, X: number, Y: number, x: number, y: number, ro: Roma) {
  // A MARGEM VELHA: lajes velhas de tamanhos diferentes, tortas e meio afundadas, com musgo e capim nas
  // juntas (ninguém conserta a rua daqui há cem anos)
  r(c, X, Y, PX, PX, '#6e7a4e');
  const cores = ['#a49a84', '#9a907a', '#aea690', '#8e8672'];
  const corta = 4 + Math.floor(sorte(x, y, 900) * 8);
  const ca = escolhe(cores, sorte(x, y, 901));
  const cb = escolhe(cores, sorte(x, y, 902));
  r(c, X + 1, Y + 1, corta - 1, PX - 2, ca);
  r(c, X + corta + 1, Y + 1, PX - corta - 2, PX - 2, cb);
  r(c, X + 1, Y + PX - 2, corta - 1, 1, tom(ca, -0.25));
  r(c, X + corta + 1, Y + PX - 2, PX - corta - 2, 1, tom(cb, -0.25));
  if (sorte(x, y, 903) < 0.35) r(c, X + Math.floor(sorte(x, y, 904) * 12), Y + Math.floor(sorte(x, y, 905) * 12), 3, 2, '#5a7a3a');
  if (sorte(x, y, 906) < 0.18) { r(c, X + corta, Y + 3, 1, 3, '#6a9a3a'); r(c, X + corta + 1, Y + 2, 1, 2, '#7aaa44'); }
  beiraDoRio(c, ro, X, Y, x, y, '#7a7660');
}

function praia(c: Ctx, X: number, Y: number, x: number, y: number) {
  // A PRAIA DE ÓSTIA: areia fina e clara, mais escura e molhada perto do mar, com conchinhas, as marcas
  // onduladas que a onda deixa e de vez em quando uma pegada
  const molhada = y >= Math.floor(costaDoMar(x));
  const base = molhada ? '#c8b486' : '#e6d4a4';
  r(c, X, Y, PX, PX, base);
  for (let k = 0; k < 6; k++) r(c, X + Math.floor(sorte(x, y, k + 910) * 15), Y + Math.floor(sorte(x, y, k + 916) * 15), 1, 1, tom(base, sorte(x, y, k + 922) < 0.5 ? -0.12 : 0.08));
  // as marcas da onda
  for (let k = 0; k < 2; k++) { const yy = Y + 4 + k * 7 + ((x * 3) % 3); for (let i = 0; i < PX; i += 4) r(c, X + i, yy + ((i >> 2) % 2), 3, 1, tom(base, -0.08)); }
  if (sorte(x, y, 930) < 0.12) { r(c, X + 5, Y + 6, 3, 2, '#f4ece0'); r(c, X + 6, Y + 5, 1, 1, '#e0a890'); }
  if (sorte(x, y, 931) < 0.06) { r(c, X + 9, Y + 9, 2, 3, tom(base, -0.18)); r(c, X + 12, Y + 5, 2, 3, tom(base, -0.18)); }
  // a espuma só na última fileira de areia, onde a água chega (a praia entra um pouco no mar)
  if (y === Math.floor(costaDoMar(x) + 2.4)) { r(c, X, Y + PX - 3, PX, 1, '#f4f0e4'); r(c, X, Y + PX - 2, PX, 2, '#9ab4b0'); }
}

function ostiaChao(c: Ctx, X: number, Y: number, x: number, y: number) {
  // AS RUAS DE ÓSTIA: mosaico de pedrinhas pretas e brancas. Branco em volta, e a cada pedaço um desenho
  // preto: onda, golfinho, âncora ou estrela
  r(c, X, Y, PX, PX, '#ece6d6');
  for (let i = 0; i < PX; i += 2) { r(c, X + i, Y, 1, PX, '#e2dccc'); r(c, X, Y + i, PX, 1, '#e2dccc'); }
  r(c, X, Y, PX, 1, '#2a2a2e');
  const d = (x + y * 3) % 4;
  const p = '#26262a';
  if (d === 0) { for (let i = 0; i < 14; i += 4) { r(c, X + 1 + i, Y + 8, 2, 1, p); r(c, X + 3 + i, Y + 7, 2, 1, p); } } // a onda
  else if (d === 1) { r(c, X + 4, Y + 7, 7, 2, p); r(c, X + 10, Y + 5, 2, 2, p); r(c, X + 3, Y + 5, 2, 2, p); r(c, X + 7, Y + 5, 2, 2, p); } // o golfinho
  else if (d === 2) { r(c, X + 7, Y + 3, 2, 9, p); r(c, X + 4, Y + 5, 8, 1, p); r(c, X + 4, Y + 11, 8, 1, p); r(c, X + 3, Y + 10, 1, 1, p); r(c, X + 12, Y + 10, 1, 1, p); } // a âncora
  else { r(c, X + 7, Y + 4, 2, 8, p); r(c, X + 4, Y + 7, 8, 2, p); } // a estrela
}

function molhe(c: Ctx, X: number, Y: number, x: number, y: number) {
  // O MOLHE: blocos grandes de pedra escura, sempre molhados, com alga verde e cracas brancas nas beiras
  const cor = escolhe(['#6a6a68', '#62625e', '#72706a'], sorte(x >> 1, y >> 1, 940));
  r(c, X, Y, PX, PX, cor);
  if (x % 2 === 0) r(c, X, Y, 1, PX, '#3e3e3c');
  if (y % 2 === 0) r(c, X, Y, PX, 1, '#3e3e3c');
  r(c, X + 2, Y + 2, 5, 1, tom(cor, 0.15));
  if (sorte(x, y, 941) < 0.4) r(c, X + Math.floor(sorte(x, y, 942) * 12), Y + 12, 4, 3, '#3e6a3a');
  if (sorte(x, y, 943) < 0.3) for (let k = 0; k < 3; k++) r(c, X + 3 + k * 4, Y + 10 + (k % 2), 1, 1, '#e8e4d8');
}

/** O chão que fica embaixo de uma coisa (o mais comum em volta). */
function chaoEmVolta(ro: Roma, x: number, y: number): number {
  const conta = new Map<number, number>();
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]] as const) {
    const t = ladrilho(ro, 'rua', x + dx, y + dy);
    if (t === RUA.PEDRA || t === RUA.MARMORE || t === RUA.GRAMA || t === RUA.TERRA || t === RUA.MADEIRA || t === RUA.DEGRAU || t === RUA.BASALTO || t === RUA.SEIXO || t === RUA.LAJOTA || t === RUA.TIJOLO || t === RUA.LADEIRA || t === RUA.CACO || t === RUA.TRAVERTINO || t === RUA.AREIA || t === RUA.PISADO || t === RUA.CASCALHO || t === RUA.MOSAICO || t === RUA.ARQUIBANCADA || t === RUA.PISTA || t === RUA.CALCADA || t === RUA.APIA || t === RUA.SAIBRO || t === RUA.TERRACO || t === RUA.TUFO || t === RUA.BREJO || t === RUA.CAIS || t === RUA.ILHA || t === RUA.TRASTEVERE || t === RUA.MARGEM || t === RUA.PRAIA || t === RUA.OSTIA || t === RUA.MOLHE) conta.set(t, (conta.get(t) ?? 0) + 1);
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
      // o chão de dentro: cada prédio com o seu
      return pisoDentro(c, pisoDe(ro, x, y), X, Y, x, y);
    case RUA.BASALTO:
      return basalto(c, X, Y, x, y);
    case RUA.SEIXO:
      seixo(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.LAJOTA:
      lajota(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.TIJOLO:
      tijolo(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.LADEIRA:
      ladeira(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.CACO:
      caco(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.TRAVERTINO:
      travertino(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.AREIA:
      areia(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.PISADO:
      pisado(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.ALCAPAO:
      return alcapao(c, X, Y, x, y);
    case RUA.SUBIDA:
      return subida(c, X, Y, x, y);
    case RUA.CASCALHO:
      cascalho(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.MOSAICO:
      mosaico(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.ARQUIBANCADA:
      return arquibancada(c, X, Y, x, y);
    case RUA.PISTA:
      return pista(c, X, Y, x, y);
    case RUA.ESPINHA:
      return espinha(c, X, Y, x, y);
    case RUA.CALCADA:
      calcada(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.APIA:
      apia(c, X, Y, x, y, ro);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.SAIBRO:
      saibro(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.LINHA_HORA:
      return linhaHora(c, X, Y, x, y, ro);
    case RUA.ESCADA_MONTE:
      return escadaMonte(c, X, Y, x, y, ro);
    case RUA.TERRACO:
      terraco(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.TUFO:
      tufo(c, X, Y, x, y, ro);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.DEGRAU_TUFO:
      return degrauTufo(c, X, Y, x, y);
    case RUA.BREJO:
      brejo(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.RIO:
      return rio(c, X, Y, x, y);
    case RUA.PISCINA:
      return piscina(c, ro, X, Y, x, y);
    case RUA.TRILHA:
      return trilha(c, ro, X, Y, x, y);
    case RUA.LAGO:
      return lago(c, ro, X, Y, x, y);
    case RUA.CAIS:
      cais(c, X, Y, x, y, ro);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.PONTE:
      return ponte(c, X, Y, x, y, ro);
    case RUA.ILHA:
      ilha(c, X, Y, x, y, ro);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.TRASTEVERE:
      trastevere(c, X, Y, x, y, ro);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.MARGEM:
      margem(c, X, Y, x, y, ro);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.PRAIA:
      praia(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.OSTIA:
      ostiaChao(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.MOLHE:
      molhe(c, X, Y, x, y);
      return sombraDaParede(c, ro, X, Y, x, y);
    case RUA.ESCADARIA:
      return escadaria(c, ro, X, Y, x, y);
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
      pisoDentro(c, pisoDe(ro, x, y), X, Y, x, y);
      if (semMoveis) return;
      return movelDaCasa(c, m.tipo, X, Y);
    }
    default:
      // embaixo da fonte, da árvore, da coluna, da placa, da banca e do entulho: o chão de volta
      return chaoRua(c, ro, chaoEmVolta(ro, x, y), X, Y, x, y);
  }
}

/** O chão de dentro de um prédio (o tipo e as cores de cada um). */
function pisoDentro(c: Ctx, piso: Piso | undefined, X: number, Y: number, x: number, y: number) {
  if (!piso) return madeira(c, X, Y, x, y);
  const { cor, cor2 } = piso;
  switch (piso.tipo) {
    case 'marmore':
      return marmore(c, X, Y, x, y);
    case 'tabuas':
      r(c, X, Y, PX, PX, cor);
      for (let k = 0; k < 4; k++) {
        r(c, X, Y + k * 4 + 3, PX, 1, cor2);
        r(c, X + ((x * 5 + k * 7 + y * 3) % 14) + 1, Y + k * 4, 1, 3, cor2);
      }
      r(c, X, Y, PX, 1, tom(cor, 0.12));
      return;
    case 'ladrilho':
      // ladrilhos quadrados de barro, quatro por quadradinho, com o rejunte claro
      r(c, X, Y, PX, PX, cor2);
      for (let k = 0; k < 4; k++) r(c, X + (k % 2) * 8 + 1, Y + Math.floor(k / 2) * 8 + 1, 7, 7, (k + x + y) % 3 ? cor : tom(cor, -0.08));
      return;
    case 'mosaico': {
      // mosaico de pedrinhas: o fundo claro e uma borda de ondas na cor da casa
      r(c, X, Y, PX, PX, cor);
      for (let py = 0; py < PX; py += 2) for (let px = (py / 2) % 2; px < PX; px += 2) r(c, X + px, Y + py, 1, 1, tom(cor, -0.06));
      r(c, X + 4, Y + 4, 8, 8, tom(cor2, 0.25));
      r(c, X + 6, Y + 6, 4, 4, cor2);
      return;
    }
    case 'terra':
      // terra batida, alisada a vassoura (riscos paralelos) com uma mancha da cor do ofício
      r(c, X, Y, PX, PX, cor);
      for (let k = 0; k < 4; k++) r(c, X, Y + 2 + k * 4, PX, 1, tom(cor, -0.12));
      if ((x * 3 + y) % 5 === 0) r(c, X + 5, Y + 6, 4, 3, cor2);
      return;
    case 'pedra':
      r(c, X, Y, PX, PX, cor2);
      r(c, X + 1, Y + 1, 14, 6, cor);
      r(c, X + 1 + ((x + y) % 2) * 4, Y + 9, 10, 6, cor);
      r(c, X + 1, Y + 1, 14, 1, tom(cor, 0.15));
      return;
    case 'xadrez':
      r(c, X, Y, PX, PX, (x + y) % 2 ? cor : cor2);
      r(c, X, Y, PX, 1, 'rgba(0,0,0,0.12)');
      return;
    case 'palha':
      // palha espalhada no chão, em tufos deitados
      r(c, X, Y, PX, PX, tom(cor, -0.25));
      for (let k = 0; k < 6; k++) r(c, X + ((k * 5 + x * 3) % 12), Y + k * 2 + 2, 5, 1, k % 2 ? cor : cor2);
      return;
    case 'grama': {
      // 09/12: a grama de verdade do jardim: manchas de dois verdes, tufos em pé e, de vez em quando, uma florzinha
      r(c, X, Y, PX, PX, cor);
      for (let k = 0; k < 5; k++) r(c, X + Math.floor(sorte(x * 7 + k, y, 610) * 13), Y + Math.floor(sorte(x, y * 5 + k, 611) * 13), 3, 2, cor2);
      for (let k = 0; k < 7; k++) {
        const tx = X + Math.floor(sorte(x + k * 3, y, 612) * 15);
        const ty = Y + 1 + Math.floor(sorte(x, y + k * 3, 613) * 13);
        r(c, tx, ty, 1, 2, tom(cor, 0.16));
        r(c, tx + 1, ty + 1, 1, 1, tom(cor2, -0.12));
      }
      if (sorte(x, y, 614) < 0.22) {
        const fx = X + 3 + Math.floor(sorte(x, y, 615) * 9);
        const fy = Y + 3 + Math.floor(sorte(y, x, 616) * 9);
        const flor = escolhe(['#f0e8d8', '#e8c840', '#d86a8a', '#a8b8e8'], sorte(x, y, 617));
        r(c, fx - 1, fy, 3, 1, flor);
        r(c, fx, fy - 1, 1, 3, flor);
        r(c, fx, fy, 1, 1, '#e8a830');
      }
      return;
    }
    case 'caminho': {
      // 09/12: o caminho do jardim: pedras chatas e irregulares deitadas na terra, com grama nas frestas
      r(c, X, Y, PX, PX, cor2);
      for (let k = 0; k < 4; k++) r(c, X + Math.floor(sorte(x, y * 3 + k, 620) * 14), Y + Math.floor(sorte(x * 3 + k, y, 621) * 14), 2, 1, '#5a7a3a');
      const pedras: [number, number, number, number][] = (x + y) % 2 ? [[1, 1, 8, 6], [10, 2, 5, 5], [2, 8, 5, 7], [8, 9, 7, 6]] : [[1, 1, 6, 7], [8, 1, 7, 5], [1, 9, 8, 6], [10, 7, 5, 8]];
      for (const [px, py, pw, ph] of pedras) {
        const t = (sorte(x * 5 + px, y * 7 + py, 622) - 0.5) * 0.12;
        r(c, X + px, Y + py, pw, ph, tom(cor, t));
        r(c, X + px, Y + py, pw, 1, tom(cor, t + 0.14));
        r(c, X + px, Y + py + ph - 1, pw, 1, tom(cor, t - 0.2));
      }
      return;
    }
  }
}

/**
 * OS MÓVEIS DE DENTRO DE CADA PRÉDIO (05/12/2026). Cada um desenhado em 16 × 16 (alguns sobem um
 * pouco acima do quadradinho, como a estante e o forno).
 */
/** O elevador em 2D: a moldura de bronze, a cabine escura com as grades, o mostrador e as engrenagens em cima. */
function desenharElevador(c: Ctx, X: number, Y: number, quebrado: boolean) {
  r(c, X, Y - 10, PX, 25, '#5a4022');
  r(c, X + 1, Y - 9, 14, 23, '#c8963a');
  r(c, X + 3, Y - 2, 10, 16, '#2a1e16');
  r(c, X + 3, Y + 12, 10, 2, '#7a5a34');
  for (let k = 0; k < 4; k++) r(c, X + 4 + k * 3, Y - 2, 1, 14, '#e0b050');
  r(c, X + 3, Y + 4, 10, 1, '#a07028');
  // o mostrador (meia-lua) e o ponteiro
  r(c, X + 5, Y - 7, 6, 4, '#f0e4c4');
  r(c, X + 5, Y - 8, 6, 1, '#f0c860');
  r(c, quebrado ? X + 6 : X + 9, Y - 6, 1, 2, '#1a1410');
  // as engrenagens lá em cima
  r(c, X + 2, Y - 14, 6, 5, '#d8a838');
  r(c, X + 4, Y - 12, 2, 1, '#5a4022');
  r(c, X + 9, Y - 13, 4, 4, '#f0c860');
  r(c, X + 10, Y - 12, 2, 2, '#9a6a24');
  if (quebrado) {
    // a placa pendurada: FORA DE SERVIÇO
    r(c, X + 2, Y + 2, 12, 6, '#c8a070');
    r(c, X + 2, Y + 2, 12, 1, '#5a3a1e');
    r(c, X + 4, Y + 4, 8, 1, '#8a1a14');
    r(c, X + 5, Y + 6, 6, 1, '#3a2414');
  }
}

const MOVEIS: Partial<Record<TipoMovel, (c: Ctx, X: number, Y: number) => void>> = {
  ...MOVEIS_DETALHE,
  // ---- 08/12: os do chão, de pisar por cima
  tapete: (c, X, Y) => {
    r(c, X + 1, Y + 1, 14, 14, '#8a2a2a'); r(c, X + 3, Y + 3, 10, 10, '#c8963a'); r(c, X + 5, Y + 5, 6, 6, '#8a2a2a');
  },
  'tapete-azul': (c, X, Y) => {
    r(c, X + 1, Y + 1, 14, 14, '#2a4a7a'); r(c, X + 3, Y + 3, 10, 10, '#e0d4b0'); r(c, X + 6, Y + 6, 4, 4, '#2a4a7a');
  },
  esteira: (c, X, Y) => {
    r(c, X + 1, Y + 2, 14, 12, '#c8b070');
    for (let k = 0; k < 4; k++) r(c, X + 1, Y + 3 + k * 3, 14, 1, '#a08a50');
  },
  // ---- a Ilha do Tibre: o templo de Portuno
  'ancora-votiva': (c, X, Y) => {
    r(c, X + 7, Y + 2, 2, 11, '#6a6a72'); r(c, X + 4, Y + 3, 8, 2, '#6a6a72');
    r(c, X + 2, Y + 11, 12, 2, '#6a6a72'); r(c, X + 2, Y + 9, 2, 3, '#6a6a72'); r(c, X + 12, Y + 9, 2, 3, '#6a6a72');
    r(c, X + 6, Y, 4, 3, '#8a8a92'); r(c, X + 3, Y + 14, 10, 2, '#c8b890');
  },
  'altar-portuno': (c, X, Y) => {
    r(c, X + 1, Y + 5, 14, 10, '#ece4d0'); r(c, X, Y + 3, PX, 3, '#d8ccb4');
    r(c, X + 3, Y + 8, 10, 4, '#2e5a7a'); r(c, X + 5, Y + 9, 2, 2, '#e8e0cc'); r(c, X + 9, Y + 9, 2, 2, '#e8e0cc');
    r(c, X + 6, Y, 4, 3, '#e8762a');
  },
  'chave-portuno': (c, X, Y) => {
    r(c, X + 2, Y + 11, 12, 5, '#c8bca0');
    r(c, X + 6, Y + 1, 4, 4, '#c8a040'); r(c, X + 7, Y + 2, 2, 2, '#ece4d0'); r(c, X + 7, Y + 5, 2, 6, '#c8a040'); r(c, X + 9, Y + 8, 3, 1, '#c8a040'); r(c, X + 9, Y + 10, 2, 1, '#c8a040');
  },
  // ---- a casa do barqueiro
  'remos-parede': (c, X, Y) => {
    for (let k = 0; k < 2; k++) { r(c, X + 3 + k * 7, Y, 2, 11, '#8a6440'); r(c, X + 2 + k * 7, Y + 10, 4, 6, '#6a4424'); }
    r(c, X, Y + 3, PX, 1, '#5a3a1e');
  },
  'rede-cama': (c, X, Y) => {
    r(c, X, Y + 4, 1, 10, '#6a4424'); r(c, X + 15, Y + 4, 1, 10, '#6a4424');
    for (let k = 0; k < 6; k++) r(c, X + 1, Y + 6 + k, 14, 1, k % 2 ? '#c8b890' : '#a89870');
    for (let k = 0; k < 4; k++) r(c, X + 2 + k * 4, Y + 6, 1, 6, '#8a7a5a');
  },
  'mesa-barqueiro': (c, X, Y) => {
    r(c, X, Y + 5, PX, 4, '#7a5a3a'); r(c, X + 1, Y + 9, 2, 7, '#5a3a1e'); r(c, X + 13, Y + 9, 2, 7, '#5a3a1e');
    r(c, X + 2, Y + 2, 11, 4, '#e8dcb8'); r(c, X + 4, Y + 3, 6, 1, '#3e7aa0'); r(c, X + 9, Y + 3, 1, 2, '#1a1410');
  },
  // ---- o mercado dos bois
  'cercado-boi': (c, X, Y) => {
    r(c, X, Y + 4, PX, 2, '#8a6440'); r(c, X, Y + 10, PX, 2, '#8a6440'); r(c, X + 1, Y + 2, 2, 14, '#6a4424'); r(c, X + 13, Y + 2, 2, 14, '#6a4424');
    r(c, X + 4, Y + 6, 8, 4, '#8a5a3a'); r(c, X + 4, Y + 5, 2, 2, '#e8e0cc'); r(c, X + 10, Y + 5, 2, 2, '#e8e0cc');
  },
  'feno-mercado': (c, X, Y) => {
    r(c, X + 1, Y + 4, 14, 11, '#d8c060'); r(c, X + 1, Y + 4, 14, 2, '#e8d478');
    for (let k = 0; k < 6; k++) r(c, X + 2 + k * 2, Y + 6 + (k % 3) * 3, 3, 1, '#a88c3a');
    r(c, X + 1, Y + 9, 14, 1, '#8a6a2a');
  },
  'balanca-grande': (c, X, Y) => {
    r(c, X + 7, Y + 2, 2, 13, '#5a3a1e'); r(c, X + 1, Y + 3, 14, 2, '#8a6440');
    r(c, X + 1, Y + 5, 1, 4, '#3a3a40'); r(c, X + 14, Y + 5, 1, 4, '#3a3a40');
    r(c, X, Y + 9, 4, 2, '#c8a040'); r(c, X + 12, Y + 9, 4, 2, '#c8a040'); r(c, X + 13, Y + 7, 2, 2, '#8a6a3a');
    r(c, X + 4, Y + 14, 8, 2, '#5a3a1e');
  },
  // ---- o templo de Esculápio
  'cobra-bastao': (c, X, Y) => {
    r(c, X + 3, Y + 12, 10, 4, '#d8d0bc'); r(c, X + 7, Y - 4, 2, 16, '#8a6440');
    for (let k = 0; k < 6; k++) r(c, X + (k % 2 ? 9 : 5), Y - 2 + k * 2, 2, 2, '#4a7a5a');
    r(c, X + 8, Y - 5, 3, 2, '#5a8a6a'); r(c, X + 10, Y - 5, 1, 1, '#1a1410');
  },
  'oferenda-barro': (c, X, Y) => {
    r(c, X, Y + 9, PX, 2, '#8a6440');
    r(c, X + 1, Y + 4, 3, 5, '#c87a50'); r(c, X + 5, Y + 6, 4, 3, '#c87a50'); r(c, X + 6, Y + 5, 2, 1, '#e8a070'); r(c, X + 11, Y + 3, 3, 6, '#c87a50'); r(c, X + 11, Y + 3, 3, 2, '#e8a070');
    r(c, X + 1, Y + 11, 2, 5, '#5a4024'); r(c, X + 13, Y + 11, 2, 5, '#5a4024');
  },
  'leito-cura': (c, X, Y) => {
    r(c, X + 1, Y + 2, 14, 12, '#ece6d6'); r(c, X + 2, Y + 3, 4, 3, '#f8f4ec'); r(c, X + 2, Y + 7, 12, 6, '#6a9a7a');
    r(c, X + 1, Y + 14, 2, 2, '#8a7a5a'); r(c, X + 13, Y + 14, 2, 2, '#8a7a5a');
  },
  // ---- a casa das curas
  'ervas-secas': (c, X, Y) => {
    r(c, X, Y + 1, PX, 1, '#6a4424');
    for (let k = 0; k < 4; k++) { r(c, X + 1 + k * 4, Y + 2, 1, 3, '#8a7a5a'); r(c, X + k * 4, Y + 5, 3, 7, escolhe(['#5a8a3a', '#7a9a4a', '#8a6a9a', '#a8a040'], k / 4)); }
  },
  'cama-doente': (c, X, Y) => {
    r(c, X, Y + 6, PX, 7, '#6a5a3a'); r(c, X + 1, Y + 6, 14, 3, '#d8d0b8'); r(c, X + 1, Y + 5, 4, 3, '#f0ece0');
    r(c, X + 6, Y + 7, 8, 2, '#8a9a6a'); r(c, X + 1, Y + 13, 2, 3, '#3a2a1a'); r(c, X + 13, Y + 13, 2, 3, '#3a2a1a');
  },
  'pilao-ervas': (c, X, Y) => {
    r(c, X + 3, Y + 8, 10, 7, '#8a8478'); r(c, X + 4, Y + 8, 8, 2, '#5a8a3a'); r(c, X + 2, Y + 7, 12, 2, '#a8a294');
    r(c, X + 9, Y + 1, 2, 8, '#8a6440'); r(c, X + 8, Y, 4, 2, '#6a4424');
  },
  // ---- a taberna do Trastevere
  'tonel-trastevere': (c, X, Y) => {
    r(c, X + 1, Y + 2, 14, 13, '#8a5a34'); r(c, X + 1, Y + 4, 14, 1, '#4a4a50'); r(c, X + 1, Y + 12, 14, 1, '#4a4a50');
    r(c, X + 3, Y + 2, 1, 13, '#a87a4a'); r(c, X + 7, Y + 7, 3, 3, '#5a3a1e'); r(c, X + 8, Y + 10, 1, 2, '#7a2a3a');
  },
  'balcao-trastevere': (c, X, Y) => {
    r(c, X, Y + 5, PX, 11, '#b05a3a'); r(c, X, Y + 4, PX, 2, '#e4c89a');
    for (let k = 0; k < 3; k++) r(c, X + 2 + k * 5, Y + 1, 3, 4, '#c87a50');
    r(c, X + 2, Y + 9, 12, 1, '#8a4028');
  },
  'mesa-jogo-dados': (c, X, Y) => {
    r(c, X + 1, Y + 5, 14, 5, '#7a5a3a'); r(c, X + 2, Y + 10, 2, 6, '#5a3a1e'); r(c, X + 12, Y + 10, 2, 6, '#5a3a1e');
    r(c, X + 4, Y + 6, 3, 3, '#f0ece0'); r(c, X + 5, Y + 7, 1, 1, '#1a1410'); r(c, X + 9, Y + 6, 3, 3, '#f0ece0'); r(c, X + 10, Y + 7, 1, 1, '#f2c14e');
  },
  // ---- a casa do pescador
  'cesto-peixe': (c, X, Y) => {
    r(c, X + 2, Y + 6, 12, 9, '#a8844e'); for (let k = 0; k < 3; k++) r(c, X + 2, Y + 8 + k * 3, 12, 1, '#7a5a34');
    r(c, X + 3, Y + 4, 4, 3, '#9ab0b8'); r(c, X + 8, Y + 3, 5, 3, '#8aa0a8'); r(c, X + 12, Y + 4, 1, 1, '#1a1410');
  },
  anzois: (c, X, Y) => {
    r(c, X, Y + 2, PX, 1, '#6a4424');
    for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 4, Y + 3, 1, 6 + (k % 2) * 3, '#c8c0a8'); r(c, X + 2 + k * 4, Y + 9 + (k % 2) * 3, 2, 1, '#8a8a92'); r(c, X + 3 + k * 4, Y + 8 + (k % 2) * 3, 1, 1, '#8a8a92'); }
  },
  'barco-quebrado': (c, X, Y) => {
    r(c, X, Y + 7, PX, 6, '#7a5a3a'); r(c, X + 1, Y + 13, 14, 2, '#5a3a1e'); r(c, X, Y + 7, PX, 1, '#a87a4a');
    r(c, X + 7, Y + 7, 2, 8, '#2a1a10'); r(c, X + 2, Y + 9, 4, 1, '#e8e0cc');
  },
  // ---- o Aqueduto: os canos de chumbo do Plúmbio
  'forno-chumbo': (c, X, Y) => {
    r(c, X + 1, Y + 2, 14, 13, '#6a5a4a'); r(c, X + 1, Y + 2, 14, 2, '#8a7a6a');
    r(c, X + 4, Y + 7, 8, 6, '#1a1008'); r(c, X + 5, Y + 9, 6, 4, '#e8762a'); r(c, X + 6, Y + 10, 4, 2, '#f8c040');
    r(c, X + 5, Y - 4, 6, 6, '#5a4a3a');
  },
  'canos-parede': (c, X, Y) => {
    r(c, X, Y, PX, 2, '#6a4424'); r(c, X, Y + 8, PX, 2, '#6a4424');
    for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y + 2, 4, 6, '#7a7a82'); r(c, X + 2 + k * 5, Y + 2, 1, 6, '#a8a8b0'); }
    for (let k = 0; k < 2; k++) { r(c, X + 3 + k * 6, Y + 10, 5, 5, '#6a6a72'); r(c, X + 4 + k * 6, Y + 11, 3, 3, '#3a3a40'); }
  },
  'bancada-canos': (c, X, Y) => {
    r(c, X, Y + 6, PX, 4, '#8a6a40'); r(c, X + 1, Y + 10, 2, 6, '#5a4024'); r(c, X + 13, Y + 10, 2, 6, '#5a4024');
    r(c, X + 2, Y + 3, 12, 3, '#8a8a92'); r(c, X + 2, Y + 3, 12, 1, '#b8b8c0');
    r(c, X + 11, Y + 1, 2, 5, '#5a3a1e'); r(c, X + 10, Y, 4, 2, '#4a4a50');
  },
  // ---- a casa do aquário Caio
  'mapa-canos': (c, X, Y) => {
    r(c, X, Y, PX, 14, '#e8dcb8'); r(c, X, Y + 13, PX, 1, '#8a6a40');
    r(c, X + 2, Y + 3, 12, 1, '#3e7aa0'); r(c, X + 7, Y + 3, 1, 9, '#3e7aa0'); r(c, X + 3, Y + 8, 5, 1, '#3e7aa0');
    r(c, X + 10, Y + 6, 1, 6, '#5a5a62'); r(c, X + 6, Y + 2, 3, 3, '#2e6a86');
  },
  'cama-aquario': (c, X, Y) => {
    r(c, X, Y + 6, PX, 7, '#5a4a3a'); r(c, X + 1, Y + 6, 14, 3, '#4a8a9a');
    r(c, X + 1, Y + 5, 4, 3, '#e2dccc'); r(c, X + 6, Y + 8, 8, 1, '#3a6a7a');
    r(c, X + 1, Y + 13, 2, 3, '#3a2a1a'); r(c, X + 13, Y + 13, 2, 3, '#3a2a1a');
  },
  'jarras-amostra': (c, X, Y) => {
    r(c, X, Y + 9, PX, 2, '#6a4424');
    for (let k = 0; k < 4; k++) { r(c, X + 1 + k * 4, Y + 3, 3, 6, 'rgba(180,220,240,0.6)'); r(c, X + 1 + k * 4, Y + 5 + (k % 3), 3, 4 - (k % 3), '#4a8ab0'); r(c, X + 1 + k * 4, Y + 2, 3, 1, '#8a6a40'); }
    r(c, X + 1, Y + 11, 2, 5, '#5a4024'); r(c, X + 13, Y + 11, 2, 5, '#5a4024');
  },
  // ---- o moinho da Ceres
  'mo-pedra': (c, X, Y) => {
    r(c, X + 1, Y + 4, 14, 11, '#8a8478'); r(c, X + 2, Y + 3, 12, 2, '#a8a294');
    r(c, X + 6, Y + 7, 4, 4, '#4a4440'); r(c, X + 7, Y + 2, 2, 6, '#6a4424');
    r(c, X + 2, Y + 13, 12, 2, '#f0ead8');
  },
  'sacos-moinho': (c, X, Y) => {
    for (let k = 0; k < 2; k++) { r(c, X + 1 + k * 7, Y + 5, 7, 10, '#d8c8a0'); r(c, X + 2 + k * 7, Y + 4, 5, 2, '#b8a478'); r(c, X + 3 + k * 7, Y + 9, 3, 2, '#a8743a'); }
    r(c, X + 4, Y, 7, 6, '#e4d4b0'); r(c, X + 5, Y - 1, 5, 2, '#b8a478');
  },
  'peneira-grande': (c, X, Y) => {
    r(c, X + 1, Y + 3, 14, 10, '#8a6a40'); r(c, X + 2, Y + 4, 12, 8, '#c8b88a');
    for (let k = 0; k < 6; k++) r(c, X + 3 + k * 2, Y + 4, 1, 8, '#a8986a');
    r(c, X + 3, Y + 13, 10, 2, '#f4eedc');
  },
  // ---- o Castelo da Água
  'tanque-divisor': (c, X, Y) => {
    r(c, X, Y + 1, PX, 15, '#c8c0ac'); r(c, X + 1, Y + 3, 14, 11, '#2e6a86');
    r(c, X + 2, Y + 4, 12, 9, '#3e86a8'); r(c, X + 3 + (X % 5), Y + 6, 4, 1, '#a8d4ec'); r(c, X + 8, Y + 10, 3, 1, '#a8d4ec');
    r(c, X, Y + 1, PX, 2, '#e4ded0');
  },
  'roda-comporta': (c, X, Y) => {
    r(c, X + 7, Y + 8, 2, 8, '#5a5a62');
    for (let a = 0; a < 16; a++) r(c, Math.round(X + 8 + Math.cos((a / 16) * Math.PI * 2) * 6) - 1, Math.round(Y + 7 + Math.sin((a / 16) * Math.PI * 2) * 6) - 1, 2, 2, '#8a4a28');
    r(c, X + 2, Y + 6, 12, 2, '#6a3a1e'); r(c, X + 7, Y + 1, 2, 12, '#6a3a1e'); r(c, X + 7, Y + 6, 2, 2, '#c8a040');
  },
  'canos-saida': (c, X, Y) => {
    for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y + 2, 4, 13, '#6a6a72'); r(c, X + 2 + k * 5, Y + 2, 1, 13, '#9a9aa2'); r(c, X + 1 + k * 5, Y + 1, 4, 2, ['#3e7aa0', '#c8a040', '#a84a3a'][k]!); }
  },
  // ---- a loja das lamparinas
  'estante-lamparinas': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#5a3418');
    for (let f = 0; f < 2; f++) {
      r(c, X + 1, Y + 7 + f * 7, 14, 1, '#3a2010');
      for (let k = 0; k < 3; k++) {
        r(c, X + 2 + k * 5, Y + 3 + f * 7, 4, 4, '#a85a32');
        r(c, X + 3 + k * 5, Y + 2 + f * 7, 1, 2, '#f2c14e');
      }
    }
  },
  'mesa-pavio': (c, X, Y) => {
    r(c, X + 1, Y + 4, 14, 8, '#7a4a24');
    r(c, X + 1, Y + 4, 14, 2, '#9a6a3a');
    for (let k = 0; k < 5; k++) r(c, X + 3 + k * 2, Y + 6, 1, 4, '#f0e8d0');
    r(c, X + 2, Y + 12, 2, 3, '#4a2a10');
    r(c, X + 12, Y + 12, 2, 3, '#4a2a10');
  },
  'jarra-oleo': (c, X, Y) => {
    r(c, X + 4, Y + 3, 8, 11, '#b8a040');
    r(c, X + 5, Y + 1, 6, 2, '#8a7a30');
    r(c, X + 5, Y + 4, 2, 8, '#d8c060');
    r(c, X + 3, Y + 14, 10, 2, 'rgba(0,0,0,0.3)');
  },
  // ---- a perfumaria
  'prateleira-frascos': (c, X, Y) => {
    r(c, X, Y, PX, 14, '#e0d0c0');
    for (let f = 0; f < 3; f++) {
      r(c, X, Y + 4 + f * 5, PX, 1, '#8a6a5a');
      for (let k = 0; k < 4; k++) r(c, X + 2 + k * 4, Y + 1 + f * 5, 2, 3, escolhe(['#c060c0', '#60a0e0', '#e0a040', '#e06080', '#60c0a0'], sorte(X + k, f, 5)));
    }
  },
  alambique: (c, X, Y) => {
    r(c, X + 2, Y + 6, 9, 8, '#b8743a');
    r(c, X + 4, Y + 2, 5, 4, '#c8844a');
    r(c, X + 9, Y + 3, 6, 1, '#b8743a');
    r(c, X + 14, Y + 3, 1, 8, '#b8743a');
    r(c, X + 12, Y + 11, 4, 4, '#a8d8f0');
    r(c, X + 3, Y + 14, 7, 2, '#e8762a');
  },
  'cesto-flores': (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 7, '#a87a40');
    r(c, X + 2, Y + 10, 12, 1, '#7a5428');
    for (let k = 0; k < 6; k++) r(c, X + 2 + k * 2, Y + 4 + (k % 2) * 2, 2, 3, escolhe(['#e06080', '#f4f4f0', '#f0d040', '#c060c0'], k / 6));
  },
  // ---- a fundição de bronze
  'forno-fundicao': (c, X, Y) => {
    r(c, X, Y - 6, PX, 21, '#5a4a40');
    r(c, X + 2, Y - 4, 12, 4, '#3a302a');
    r(c, X + 3, Y + 4, 10, 8, '#1a1410');
    r(c, X + 4, Y + 7, 8, 5, '#e8762a');
    r(c, X + 6, Y + 8, 4, 3, '#f8c040');
  },
  'molde-censor': (c, X, Y) => {
    r(c, X + 2, Y + 1, 12, 14, '#8a7a6a');
    r(c, X + 5, Y + 2, 6, 5, '#3a302a');
    r(c, X + 4, Y + 7, 8, 7, '#3a302a');
    r(c, X + 7, Y + 4, 2, 1, '#c8a040');
  },
  cadinho: (c, X, Y) => {
    r(c, X + 3, Y + 6, 10, 8, '#4a4a50');
    r(c, X + 4, Y + 6, 8, 3, '#f8a030');
    r(c, X + 1, Y + 8, 2, 2, '#4a4a50');
    r(c, X + 13, Y + 8, 2, 2, '#4a4a50');
  },
  lingotes: (c, X, Y) => {
    for (let k = 0; k < 3; k++) r(c, X + 2 + (k % 2) * 3, Y + 12 - k * 4, 10, 3, k % 2 ? '#b8743a' : '#c88a4a');
  },
  // ---- os escribas
  'mesa-copista': (c, X, Y) => {
    r(c, X + 1, Y + 5, 14, 7, '#c8a878');
    r(c, X + 1, Y + 5, 14, 1, '#e0c898');
    r(c, X + 3, Y + 6, 7, 5, '#f0e8d0');
    for (let k = 0; k < 3; k++) r(c, X + 4, Y + 7 + k, 5, 1, '#4a3a2a');
    r(c, X + 12, Y + 6, 2, 2, '#1a1a2a');
    r(c, X + 2, Y + 12, 2, 3, '#7a5a34');
    r(c, X + 12, Y + 12, 2, 3, '#7a5a34');
  },
  'pilha-rolos': (c, X, Y) => {
    for (let k = 0; k < 6; k++) r(c, X + 2 + (k % 3) * 4, Y + 12 - Math.floor(k / 3) * 4, 4, 4, k % 2 ? '#e8dcc0' : '#d8c8a0');
  },
  // ---- a tinturaria
  'tina-azul': (c, X, Y) => tina(c, X, Y, '#3a4aa4'),
  'tina-vermelha': (c, X, Y) => tina(c, X, Y, '#a42a4a'),
  'tina-amarela': (c, X, Y) => tina(c, X, Y, '#d8a020'),
  'panos-secando': (c, X, Y) => {
    r(c, X + 1, Y, 1, 15, '#5a3a1e');
    r(c, X + 14, Y, 1, 15, '#5a3a1e');
    r(c, X + 1, Y + 1, 14, 1, '#d8c8a0');
    for (let k = 0; k < 3; k++) r(c, X + 2 + k * 4, Y + 2, 4, 9, escolhe(['#3a4aa4', '#a42a4a', '#d8a020'], k / 3));
  },
  // ---- o Templo de Vesta
  'fogo-sagrado': (c, X, Y) => {
    r(c, X - 2, Y + 6, 20, 9, '#d8cfbc');
    r(c, X - 2, Y + 6, 20, 2, '#ece4d2');
    r(c, X + 2, Y + 3, 12, 4, '#6a6258');
    r(c, X + 4, Y - 4, 8, 8, '#f2a03a');
    r(c, X + 5, Y - 8, 6, 6, '#f8c040');
    r(c, X + 7, Y - 11, 2, 4, '#f8e070');
  },
  'jarro-sagrado': (c, X, Y) => {
    r(c, X + 4, Y + 4, 8, 10, '#e8e0cc');
    r(c, X + 6, Y + 1, 4, 3, '#d8cfbc');
    r(c, X + 4, Y + 8, 8, 1, '#c8a040');
  },
  'banquinho-vestal': (c, X, Y) => {
    r(c, X + 3, Y + 7, 10, 3, '#ece4d4');
    r(c, X + 4, Y + 10, 2, 5, '#c8bea8');
    r(c, X + 10, Y + 10, 2, 5, '#c8bea8');
    r(c, X + 5, Y + 6, 6, 1, '#a42a2a');
  },
  // ---- 08/12: o elevador de verdade (gaiola de bronze, engrenagens em cima, mostrador com ponteiro)
  elevador: (c, X, Y) => desenharElevador(c, X, Y, false),
  'elevador-quebrado': (c, X, Y) => desenharElevador(c, X, Y, true),
  // ---- a Ínsula dos Pombos
  'escada-interna': (c, X, Y) => {
    for (let k = 0; k < 5; k++) r(c, X + 1, Y + 1 + k * 3, 14, 3, tom('#8a6a44', k * 0.05 - 0.1));
    for (let k = 0; k < 5; k++) r(c, X + 1, Y + 3 + k * 3, 14, 1, '#4a3020');
    r(c, X, Y, 1, PX, '#3a2414');
  },
  'gaiola-pombos': (c, X, Y) => {
    r(c, X + 2, Y + 3, 12, 11, '#6a4a2a');
    for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 3, 1, 11, '#a8844e');
    r(c, X + 5, Y + 8, 5, 3, '#8a8a94');
    r(c, X + 9, Y + 7, 2, 2, '#6a6a74');
  },
  'cama-palha': (c, X, Y) => {
    r(c, X + 1, Y + 3, 14, 11, '#c8b070');
    for (let k = 0; k < 5; k++) r(c, X + 2 + k * 3, Y + 4 + (k % 2) * 3, 3, 1, '#a8904a');
    r(c, X + 2, Y + 4, 5, 3, '#8a6a5a');
  },
  'nichos-cartas': (c, X, Y) => {
    r(c, X, Y + 1, PX, 14, '#7a5a34');
    for (let k = 0; k < 6; k++) {
      r(c, X + 1 + (k % 3) * 5, Y + 2 + Math.floor(k / 3) * 7, 4, 6, '#3a2414');
      if (k % 2) r(c, X + 2 + (k % 3) * 5, Y + 4 + Math.floor(k / 3) * 7, 2, 2, '#f0e8d0');
    }
  },
  // ---- a lavanderia
  'tanque-lavar': (c, X, Y) => {
    r(c, X, Y + 3, PX, 12, '#8a8a8a');
    r(c, X + 1, Y + 4, 14, 8, '#6a8a9a');
    for (let k = 0; k < 4; k++) r(c, X + 2 + k * 3, Y + 5 + (k % 2), 3, 2, '#f4f4f0');
  },
  'prensa-roupa': (c, X, Y) => {
    r(c, X + 1, Y + 1, 2, 14, '#5a3a1e');
    r(c, X + 13, Y + 1, 2, 14, '#5a3a1e');
    r(c, X + 1, Y + 2, 14, 2, '#7a5030');
    r(c, X + 7, Y + 4, 2, 4, '#3a3a3a');
    r(c, X + 3, Y + 8, 10, 6, '#e8e0cc');
    r(c, X + 3, Y + 10, 10, 1, '#c8c0a8');
  },
  'cesto-roupa': (c, X, Y) => {
    r(c, X + 2, Y + 6, 12, 9, '#a87a40');
    r(c, X + 2, Y + 9, 12, 1, '#7a5428');
    r(c, X + 3, Y + 3, 5, 4, '#c84a3a');
    r(c, X + 8, Y + 4, 5, 3, '#3a6ab4');
  },
  // ---- a sapataria
  'banco-sapateiro': (c, X, Y) => {
    r(c, X + 1, Y + 6, 14, 5, '#7a4a24');
    r(c, X + 2, Y + 11, 2, 4, '#4a2a10');
    r(c, X + 12, Y + 11, 2, 4, '#4a2a10');
    r(c, X + 3, Y + 4, 4, 2, '#c88a4a');
    r(c, X + 9, Y + 3, 1, 3, '#8a8a90');
    r(c, X + 11, Y + 5, 3, 1, '#3a3a40');
  },
  'forma-sandalias': (c, X, Y) => {
    r(c, X, Y + 1, PX, 14, '#6a4020');
    for (let k = 0; k < 4; k++) r(c, X + 1 + (k % 2) * 8, Y + 2 + Math.floor(k / 2) * 7, 6, 5, escolhe(['#c84a3a', '#3a6ab4', '#e8b83a', '#4a9a5a'], sorte(X, k, 3)));
  },
  'couro-rolos': (c, X, Y) => {
    for (let k = 0; k < 3; k++) r(c, X + 1, Y + 4 + k * 4, 14, 3, escolhe(['#8a5a34', '#a8743a', '#6a4020'], k / 3));
    r(c, X + 1, Y + 4, 2, 11, '#4a2a14');
  },
  // ---- a ferraria
  forja: (c, X, Y) => {
    r(c, X, Y - 4, PX, 19, '#5a4a42');
    r(c, X + 2, Y + 4, 12, 7, '#2a2420');
    r(c, X + 3, Y + 6, 10, 4, '#e8762a');
    r(c, X + 5, Y + 7, 6, 2, '#f8c040');
    r(c, X + 1, Y - 3, 14, 3, '#3a302a');
  },
  bigorna: (c, X, Y) => {
    r(c, X + 5, Y + 9, 6, 6, '#5a3a1e');
    r(c, X + 2, Y + 5, 13, 4, '#3a3a40');
    r(c, X + 2, Y + 5, 13, 1, '#6a6a72');
    r(c, X + 13, Y + 6, 3, 2, '#3a3a40');
  },
  'ferramentas-parede': (c, X, Y) => {
    r(c, X, Y, PX, 14, '#4a3a32');
    r(c, X + 2, Y + 2, 1, 10, '#8a8a90');
    r(c, X + 1, Y + 2, 3, 2, '#3a3a40');
    r(c, X + 6, Y + 2, 2, 8, '#7a5a34');
    r(c, X + 5, Y + 9, 4, 3, '#3a3a40');
    r(c, X + 11, Y + 3, 3, 3, '#3a3a40');
    r(c, X + 12, Y + 6, 1, 6, '#7a5a34');
  },
  'balde-tempera': (c, X, Y) => {
    r(c, X + 3, Y + 6, 10, 9, '#5a3a1e');
    r(c, X + 4, Y + 6, 8, 2, '#4a6a7a');
    r(c, X + 6, Y + 2, 4, 3, 'rgba(240,240,240,0.5)');
  },
  // ---- a Ínsula das Flores
  'escada-flores': (c, X, Y) => {
    for (let k = 0; k < 5; k++) r(c, X + 1, Y + 1 + k * 3, 14, 3, tom('#c8b090', k * 0.04 - 0.08));
    for (let k = 0; k < 5; k++) r(c, X + 11, Y + k * 3, 3, 2, escolhe(['#e06080', '#f0d040', '#f4f4f0'], k / 5));
  },
  'mesa-flores': (c, X, Y) => {
    r(c, X + 1, Y + 6, 14, 6, '#8a5a34');
    r(c, X + 2, Y + 12, 2, 3, '#5a3418');
    r(c, X + 12, Y + 12, 2, 3, '#5a3418');
    for (let k = 0; k < 4; k++) {
      r(c, X + 2 + k * 3, Y + 4, 2, 3, '#a0603a');
      r(c, X + 2 + k * 3, Y + 2, 2, 2, escolhe(['#3a6a2c', '#4a7a34'], k / 4));
    }
  },
  'vaso-grande': (c, X, Y) => {
    r(c, X + 3, Y + 8, 10, 7, '#a0603a');
    r(c, X + 2, Y + 7, 12, 2, '#b8704a');
    r(c, X + 2, Y, 12, 8, '#3a6a2c');
    for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 1 + (k % 2) * 3, 2, 2, '#e06080');
  },
  'cama-florida': (c, X, Y) => {
    r(c, X + 1, Y + 1, 14, 14, '#6a4020');
    r(c, X + 2, Y + 2, 12, 12, '#f0e0e8');
    for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 8 + (k % 2) * 2, 2, 2, '#e06080');
    r(c, X + 3, Y + 2, 10, 4, '#f8f4f0');
  },
  // ---- a padaria
  'forno-pao': (c, X, Y) => {
    r(c, X, Y - 4, PX, 19, '#b06a40');
    r(c, X + 2, Y - 2, 12, 10, '#c88a5a');
    r(c, X + 4, Y + 2, 8, 6, '#1a1410');
    r(c, X + 5, Y + 5, 6, 3, '#e8762a');
    r(c, X + 2, Y + 10, 12, 4, '#8a5030');
  },
  'mo-grao': (c, X, Y) => {
    r(c, X + 2, Y + 4, 12, 11, '#8a8272');
    r(c, X + 4, Y + 1, 8, 6, '#a09682');
    r(c, X + 7, Y + 2, 2, 2, '#3a342c');
    r(c, X + 12, Y + 3, 4, 2, '#7a5a34');
    r(c, X + 3, Y + 13, 10, 2, '#f0e8d8');
  },
  'mesa-massa': (c, X, Y) => {
    r(c, X + 1, Y + 4, 14, 8, '#c8a878');
    r(c, X + 3, Y + 5, 6, 4, '#f0e0c0');
    r(c, X + 10, Y + 6, 4, 3, '#e8d0a8');
    r(c, X + 2, Y + 12, 2, 3, '#7a5a34');
    r(c, X + 12, Y + 12, 2, 3, '#7a5a34');
  },
  'sacos-farinha': (c, X, Y) => {
    for (let k = 0; k < 3; k++) {
      r(c, X + 1 + k * 5, Y + 5 + (k % 2) * 2, 5, 9, '#e8e0cc');
      r(c, X + 2 + k * 5, Y + 4 + (k % 2) * 2, 3, 2, '#c8bea8');
    }
  },
  // ---- o oleiro
  'prateleira-vasos': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#6a4a2a');
    for (let f = 0; f < 2; f++) {
      r(c, X, Y + 7 + f * 7, PX, 1, '#3a2414');
      for (let k = 0; k < 3; k++) r(c, X + 1 + k * 5, Y + 2 + f * 7, 4, 5, escolhe(['#b8683a', '#a85a32', '#c8784a'], sorte(X + k, f, 2)));
    }
  },
  'roda-oleiro': (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 3, '#7a5030');
    r(c, X + 7, Y + 11, 2, 4, '#4a2a10');
    r(c, X + 4, Y + 2, 8, 6, '#b8683a');
    r(c, X + 5, Y + 1, 6, 1, '#a85a32');
    r(c, X + 6, Y + 3, 1, 4, '#d08a52');
  },
  'monte-argila': (c, X, Y) => {
    r(c, X + 1, Y + 8, 14, 7, '#9a6a44');
    r(c, X + 3, Y + 5, 10, 4, '#a87a50');
    r(c, X + 5, Y + 3, 6, 3, '#b8885a');
  },
  'vasos-secando': (c, X, Y) => {
    for (let k = 0; k < 3; k++) {
      r(c, X + 1 + k * 5, Y + 6 + (k % 2) * 2, 4, 8 - (k % 2) * 2, '#c8a07a');
      r(c, X + 2 + k * 5, Y + 5 + (k % 2) * 2, 2, 1, '#a8805a');
    }
  },
  // ---- a barbearia
  'espelho-bronze': (c, X, Y) => {
    r(c, X + 3, Y, 10, 13, '#5a3a1e');
    r(c, X + 4, Y + 1, 8, 11, '#c8944a');
    r(c, X + 5, Y + 2, 3, 6, '#e8c070');
  },
  'cadeira-barbeiro': (c, X, Y) => {
    r(c, X + 3, Y + 1, 10, 8, '#7a4a24');
    r(c, X + 2, Y + 8, 12, 4, '#9a6a3a');
    r(c, X + 3, Y + 12, 2, 3, '#4a2a10');
    r(c, X + 11, Y + 12, 2, 3, '#4a2a10');
    r(c, X + 4, Y + 2, 8, 2, '#a42a2a');
  },
  'bacia-barbeiro': (c, X, Y) => {
    r(c, X + 3, Y + 8, 10, 7, '#5a3418');
    r(c, X + 2, Y + 5, 12, 4, '#a8a8b0');
    r(c, X + 3, Y + 6, 10, 2, '#8ac0d8');
    r(c, X + 12, Y + 2, 1, 4, '#c8c8d0');
  },
  'banco-espera': (c, X, Y) => {
    r(c, X, Y + 6, PX, 4, '#8a5a34');
    r(c, X + 1, Y + 10, 2, 5, '#5a3418');
    r(c, X + 13, Y + 10, 2, 5, '#5a3418');
    r(c, X + 4, Y + 4, 6, 2, '#e8dcc0'); // o rolo de recados
  },
  // ---- os banhos
  piscina: (c, X, Y) => {
    r(c, X, Y, PX, PX, '#3a7a9a');
    r(c, X, Y, PX, 2, '#2a5a7a');
    for (let k = 0; k < 2; k++) r(c, X + 2 + k * 7, Y + 5 + k * 4, 5, 1, '#8ac0d8');
    r(c, X + 4, Y - 2, 6, 3, 'rgba(240,240,240,0.35)');
  },
  'banco-banho': (c, X, Y) => {
    r(c, X, Y + 5, PX, 6, '#c8d8e0');
    r(c, X, Y + 5, PX, 1, '#e8f0f4');
    r(c, X + 2, Y + 11, 12, 4, '#9aaab4');
  },
  'pilha-toalhas': (c, X, Y) => {
    for (let k = 0; k < 4; k++) r(c, X + 3, Y + 12 - k * 3, 10, 3, k % 2 ? '#f0ece0' : '#c8d8e0');
  },
  braseiro: (c, X, Y) => {
    r(c, X + 3, Y + 7, 10, 6, '#5a5a62');
    r(c, X + 4, Y + 13, 2, 2, '#3a3a40');
    r(c, X + 10, Y + 13, 2, 2, '#3a3a40');
    r(c, X + 4, Y + 6, 8, 2, '#e8762a');
    r(c, X + 6, Y + 4, 4, 2, '#f8c040');
  },
  // ---- a Ínsula Remendada
  beliche: (c, X, Y) => {
    r(c, X + 1, Y, 2, 15, '#5a3a1e');
    r(c, X + 13, Y, 2, 15, '#5a3a1e');
    r(c, X + 1, Y + 2, 14, 4, '#c8b890');
    r(c, X + 1, Y + 9, 14, 4, '#b8a070');
    r(c, X + 3, Y + 3, 4, 2, '#8a3a2a');
    r(c, X + 9, Y + 10, 4, 2, '#3a5a8a');
  },
  fogareiro: (c, X, Y) => {
    r(c, X + 2, Y + 6, 12, 9, '#8a6a4a');
    r(c, X + 4, Y + 9, 8, 4, '#1a1410');
    r(c, X + 5, Y + 10, 6, 2, '#e8762a');
    r(c, X + 4, Y + 3, 8, 3, '#5a5a62');
  },
  'bau-remendado': (c, X, Y) => {
    r(c, X + 1, Y + 4, 14, 11, '#6a4a2a');
    r(c, X + 1, Y + 4, 5, 11, '#8a6a40');
    r(c, X + 10, Y + 4, 5, 11, '#5a3a20');
    r(c, X + 1, Y + 7, 14, 1, '#3a3a40');
    r(c, X + 7, Y + 8, 2, 2, '#c8a040');
  },
  'escada-remendada': (c, X, Y) => {
    for (let k = 0; k < 5; k++) r(c, X + 1, Y + 1 + k * 3, 14, 3, escolhe(['#8a6a44', '#6e5a44', '#a07a50'], k / 5));
    r(c, X + 5, Y + 7, 3, 2, '#2a1e14'); // um degrau quebrado
  },
  // ---- o tecelão
  tear: (c, X, Y) => {
    r(c, X + 1, Y - 4, 2, 19, '#5a3a1e');
    r(c, X + 13, Y - 4, 2, 19, '#5a3a1e');
    r(c, X + 1, Y - 4, 14, 2, '#7a5030');
    for (let k = 0; k < 6; k++) r(c, X + 3 + k * 2, Y - 2, 1, 14, '#e8dcc0');
    r(c, X + 3, Y + 4, 10, 6, '#3a6ab4');
    r(c, X + 3, Y + 6, 10, 1, '#c84a3a');
  },
  novelos: (c, X, Y) => {
    r(c, X + 2, Y + 9, 12, 6, '#a87a40');
    for (let k = 0; k < 4; k++) r(c, X + 2 + k * 3, Y + 6 + (k % 2) * 2, 4, 4, escolhe(['#c84a3a', '#3a6ab4', '#e8b83a', '#4a9a5a'], k / 4));
  },
  roca: (c, X, Y) => {
    r(c, X + 7, Y + 2, 2, 13, '#7a5030');
    r(c, X + 4, Y + 3, 8, 6, '#e8dcc0');
    r(c, X + 3, Y + 13, 10, 2, '#5a3a1e');
  },
  // ---- o pombal
  'ninhos-pombo': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#c8b090');
    for (let k = 0; k < 4; k++) {
      r(c, X + 1 + (k % 2) * 8, Y + 1 + Math.floor(k / 2) * 7, 6, 5, '#3a2a20');
      if (k !== 2) r(c, X + 2 + (k % 2) * 8, Y + 3 + Math.floor(k / 2) * 7, 4, 3, '#8a8a94');
    }
  },
  'mesa-bilhetes': (c, X, Y) => {
    r(c, X + 1, Y + 5, 14, 7, '#7a5a34');
    for (let k = 0; k < 5; k++) r(c, X + 2 + k * 3, Y + 6, 2, 3, '#f0e8d0');
    r(c, X + 2, Y + 12, 2, 3, '#4a2a10');
    r(c, X + 12, Y + 12, 2, 3, '#4a2a10');
  },
  'saco-milho': (c, X, Y) => {
    r(c, X + 3, Y + 4, 10, 11, '#c8a870');
    r(c, X + 4, Y + 2, 8, 3, '#e8c840');
    r(c, X + 2, Y + 14, 3, 1, '#e8c840');
  },
  // ---- a comida de rua do Prisco
  fogao: (c, X, Y) => {
    r(c, X, Y + 1, PX, 14, '#8a7a6a');
    r(c, X + 2, Y + 3, 5, 5, '#3a3a40');
    r(c, X + 9, Y + 3, 5, 5, '#3a3a40');
    r(c, X + 2, Y + 10, 12, 4, '#1a1410');
    r(c, X + 4, Y + 11, 8, 2, '#e8762a');
  },
  'anforas-vinho': (c, X, Y) => {
    for (let k = 0; k < 2; k++) {
      r(c, X + 2 + k * 7, Y + 3, 5, 11, '#8a3a32');
      r(c, X + 3 + k * 7, Y + 1, 3, 2, '#6a2a22');
    }
  },
  'balcao-potes': (c, X, Y) => {
    r(c, X, Y + 3, PX, 12, '#c8b8a0');
    r(c, X, Y + 3, PX, 2, '#e0d4c0');
    r(c, X + 3, Y + 4, 10, 4, '#6a4a2a');
    r(c, X + 4, Y + 4, 8, 2, '#d8b040');
  },
  'pilha-lenha': (c, X, Y) => {
    for (let k = 0; k < 6; k++) r(c, X + 2 + (k % 3) * 4, Y + 12 - Math.floor(k / 3) * 4, 4, 4, '#7a5030');
    for (let k = 0; k < 6; k++) r(c, X + 3 + (k % 3) * 4, Y + 13 - Math.floor(k / 3) * 4, 2, 2, '#c89a5a');
  },
  // ---- a ervanária
  'ervas-penduradas': (c, X, Y) => {
    r(c, X, Y + 1, PX, 1, '#5a3a1e');
    for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 2, 3, 8 + (k % 2) * 3, escolhe(['#4a7a34', '#6a8a3a', '#a8b85a', '#7a5a8a'], k / 4));
  },
  'potes-ervas': (c, X, Y) => {
    r(c, X, Y + 1, PX, 14, '#6a4a2a');
    for (let k = 0; k < 6; k++) r(c, X + 1 + (k % 3) * 5, Y + 2 + Math.floor(k / 3) * 7, 4, 5, escolhe(['#c8b890', '#8ab09c', '#c89a8a'], k / 6));
  },
  pilao: (c, X, Y) => {
    r(c, X + 4, Y + 7, 8, 8, '#8a8272');
    r(c, X + 5, Y + 7, 6, 2, '#4a7a34');
    r(c, X + 9, Y + 1, 2, 8, '#a09682');
  },
  'cesto-ervas': (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 7, '#a87a40');
    for (let k = 0; k < 5; k++) r(c, X + 2 + k * 2, Y + 3 + (k % 2) * 2, 2, 6, '#4a7a34');
  },
  // ---- a Ínsula dos Varais
  'tanque-agua': (c, X, Y) => {
    r(c, X + 1, Y + 3, 14, 12, '#a09682');
    r(c, X + 2, Y + 4, 12, 7, '#4a7a9a');
    r(c, X + 4, Y + 6, 4, 1, '#8ac0d8');
  },
  'cama-crianca': (c, X, Y) => {
    r(c, X + 2, Y + 3, 12, 11, '#7a5030');
    r(c, X + 3, Y + 4, 10, 9, '#e8d8b0');
    r(c, X + 4, Y + 5, 5, 3, '#f8f4f0');
    r(c, X + 4, Y + 9, 8, 3, '#c84a3a');
  },
  'mesa-familia': (c, X, Y) => {
    r(c, X, Y + 4, PX, 8, '#8a5a34');
    for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 5, 3, 2, '#d8d0b8');
    r(c, X + 6, Y + 8, 4, 2, '#c8a050');
    r(c, X + 1, Y + 12, 2, 3, '#5a3418');
    r(c, X + 13, Y + 12, 2, 3, '#5a3418');
  },
  'cesto-brinquedos': (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 7, '#a87a40');
    r(c, X + 3, Y + 4, 4, 5, '#8a5a34');
    r(c, X + 3, Y + 3, 2, 2, '#8a5a34');
    r(c, X + 8, Y + 5, 4, 4, '#c84a3a');
  },
  // ---- a carpintaria
  'tabuas-empilhadas': (c, X, Y) => {
    for (let k = 0; k < 4; k++) r(c, X + 1, Y + 3 + k * 3, 14, 3, escolhe(['#b08048', '#a07040', '#c09058'], k / 4));
    for (let k = 0; k < 4; k++) r(c, X + 1, Y + 5 + k * 3, 14, 1, '#6a4a2a');
  },
  'bancada-serra': (c, X, Y) => {
    r(c, X, Y + 4, PX, 7, '#9a6a3a');
    r(c, X, Y + 4, PX, 1, '#b8884a');
    r(c, X + 4, Y + 2, 8, 2, '#a8a8b0');
    r(c, X + 2, Y + 11, 2, 4, '#5a3418');
    r(c, X + 12, Y + 11, 2, 4, '#5a3418');
  },
  'banco-porta-velha': (c, X, Y) => {
    r(c, X, Y + 5, PX, 6, '#5a3418');
    for (let k = 0; k < 3; k++) r(c, X + 3 + k * 4, Y + 5, 1, 6, '#3a2010');
    r(c, X + 12, Y + 7, 2, 2, '#c8a040');
    r(c, X + 1, Y + 11, 2, 4, '#3a2010');
    r(c, X + 13, Y + 11, 2, 4, '#3a2010');
  },
  serragem: (c, X, Y) => {
    r(c, X + 2, Y + 9, 12, 5, '#d8b878');
    r(c, X + 4, Y + 7, 8, 3, '#e0c88a');
  },
  // ---- o estábulo
  'baia-mula': (c, X, Y) => {
    r(c, X, Y + 9, PX, 2, '#7a5a3a');
    r(c, X, Y + 13, PX, 2, '#7a5a3a');
    r(c, X + 3, Y - 2, 10, 11, '#6a5a4a');
    r(c, X + 4, Y - 5, 2, 4, '#5a4a3a');
    r(c, X + 10, Y - 5, 2, 4, '#5a4a3a');
    r(c, X + 5, Y + 1, 1, 1, '#1a1410');
    r(c, X + 10, Y + 1, 1, 1, '#1a1410');
    r(c, X + 6, Y + 5, 4, 3, '#8a7a6a');
  },
  feno: (c, X, Y) => {
    r(c, X + 1, Y + 4, 14, 11, '#d8b848');
    for (let k = 0; k < 5; k++) r(c, X + 2 + k * 3, Y + 3 + (k % 2), 1, 4, '#c8a838');
  },
  cocho: (c, X, Y) => {
    r(c, X, Y + 6, PX, 8, '#6a4a2a');
    r(c, X + 1, Y + 7, 14, 3, '#4a6a7a');
  },
  sela: (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 2, '#5a3a1e');
    r(c, X + 4, Y + 4, 8, 5, '#8a4a28');
    r(c, X + 5, Y + 4, 6, 1, '#a85a32');
    r(c, X + 7, Y + 9, 2, 5, '#5a3a1e');
  },  // ---- Lembranças dos Jogos
  'prateleira-miniaturas': (c, X, Y) => {
    // bonequinhos de barro dos três em fila na prateleira: escudo, rede e sol
    r(c, X, Y + 6, PX, 2, '#6a4424');
    r(c, X, Y + 13, PX, 2, '#6a4424');
    for (let k = 0; k < 4; k++) {
      r(c, X + 1 + k * 4, Y + 1, 2, 5, '#b8683a');
      r(c, X + 1 + k * 4, Y, 2, 2, '#e0a878');
      r(c, X + 1 + k * 4, Y + 8, 2, 5, '#a85a32');
      r(c, X + 1 + k * 4, Y + 7, 2, 2, '#e0a878');
    }
    r(c, X + 3, Y + 3, 1, 2, '#c8a040');
    r(c, X + 7, Y + 10, 2, 1, '#e8e0cc');
    r(c, X + 11, Y + 9, 2, 2, '#f2c14e');
  },
  'mesa-pintura': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#8a5a34');
    r(c, X, Y + 5, PX, 1, '#a8744a');
    for (let k = 0; k < 4; k++) r(c, X + 1 + k * 3, Y + 7, 2, 2, ['#c84a3a', '#3a6ab4', '#f2c14e', '#4a8a4a'][k]!);
    r(c, X + 13, Y + 2, 1, 6, '#5a3418'); // o pincel em pé no copo
    r(c, X + 12, Y + 7, 3, 3, '#c8c0a0');
    r(c, X + 1, Y + 12, 2, 3, '#5a3418');
    r(c, X + 13, Y + 12, 2, 3, '#5a3418');
  },
  'cesto-estrelas': (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 7, '#a87a40');
    for (let k = 0; k < 3; k++) {
      const sx = X + 3 + k * 4;
      r(c, sx, Y + 5, 3, 1, '#f2c14e');
      r(c, sx + 1, Y + 4, 1, 3, '#f2c14e');
    }
    r(c, X + 2, Y + 10, 12, 1, '#8a5a2a');
  },
  // ---- as Apostas do Tércio
  'lousa-apostas': (c, X, Y) => {
    r(c, X, Y, PX, 13, '#5a3a1e');
    r(c, X + 1, Y + 1, 14, 11, '#2e3a2e');
    for (let k = 0; k < 4; k++) r(c, X + 2, Y + 2 + k * 3, 5 + ((k * 3) % 6), 1, '#d8d8d0');
    for (let k = 0; k < 4; k++) r(c, X + 11, Y + 2 + k * 3, 2, 1, '#e8b840');
    r(c, X + 3, Y + 13, 2, 3, '#3a2410');
  },
  'mesa-apostas': (c, X, Y) => {
    r(c, X, Y + 4, PX, 8, '#5a3418');
    r(c, X, Y + 4, PX, 6, '#6a2a2a');
    r(c, X + 2, Y + 6, 3, 2, '#e8e0cc'); // os dados
    r(c, X + 3, Y + 6, 1, 1, '#1a1410');
    r(c, X + 6, Y + 7, 3, 2, '#e8e0cc');
    for (let k = 0; k < 3; k++) r(c, X + 11, Y + 8 - k, 3, 1, '#d8b040');
    r(c, X + 1, Y + 12, 2, 3, '#3a2010');
    r(c, X + 13, Y + 12, 2, 3, '#3a2010');
  },
  cofrinho: (c, X, Y) => {
    r(c, X + 3, Y + 6, 10, 9, '#a8743a');
    r(c, X + 4, Y + 5, 8, 2, '#c8944a');
    r(c, X + 6, Y + 6, 4, 1, '#2a1a0a'); // a fenda
    r(c, X + 3, Y + 10, 10, 1, '#6a4a2a');
    r(c, X + 7, Y + 11, 2, 2, '#4a4a50'); // o cadeado
  },
  // ---- a Casa do Arauto
  pulpito: (c, X, Y) => {
    r(c, X + 3, Y + 5, 10, 10, '#7a3a2a');
    r(c, X + 2, Y + 3, 12, 3, '#9a4a3a');
    r(c, X + 4, Y + 1, 8, 3, '#f0e8d0');
    r(c, X + 8, Y + 1, 1, 3, '#a89a7a');
    r(c, X + 5, Y + 8, 6, 2, '#c8a040');
  },
  'cortina-ensaio': (c, X, Y) => {
    r(c, X, Y, PX, 2, '#5a3418');
    for (let k = 0; k < 4; k++) r(c, X + k * 4, Y + 2, 3, 13, k % 2 ? '#8a2a3a' : '#a43a4a');
    r(c, X + 3, Y + 2, 1, 13, '#6a1a2a');
    r(c, X + 11, Y + 2, 1, 13, '#6a1a2a');
  },
  'cama-arauto': (c, X, Y) => {
    r(c, X + 1, Y + 2, 14, 12, '#6a4424');
    r(c, X + 2, Y + 3, 12, 10, '#e8dcc0');
    r(c, X + 3, Y + 4, 5, 3, '#f8f4ea');
    r(c, X + 2, Y + 8, 12, 5, '#8a3a4a');
    r(c, X + 11, Y + 9, 2, 2, '#c8a040'); // a corneta em cima da coberta
  },
  // ---- Almofadas e Toldos da Víbia
  'pilha-almofadas': (c, X, Y) => {
    const cores = ['#c86a4a', '#e8c890', '#4a7aa4', '#8a3a6a', '#6a9a4a'];
    for (let k = 0; k < 5; k++) {
      r(c, X + 1 + (k % 2), Y + 13 - k * 3, 13, 3, cores[k]!);
      r(c, X + 1 + (k % 2), Y + 13 - k * 3, 13, 1, tom(cores[k]!, 0.2));
    }
    r(c, X + 7, Y + 1, 2, 1, '#f0d890'); // a borla
  },
  'toldos-enrolados': (c, X, Y) => {
    const cores = ['#c84a3a', '#e8d8b0', '#3a6ab4', '#d8a020'];
    for (let k = 0; k < 4; k++) {
      r(c, X + 1, Y + 2 + k * 3, 14, 3, cores[k]!);
      r(c, X + 1, Y + 4 + k * 3, 14, 1, tom(cores[k]!, -0.3));
      r(c, X + 13, Y + 2 + k * 3, 2, 3, tom(cores[k]!, -0.15));
    }
    r(c, X + 4, Y + 12, 4, 2, '#7a6a5a'); // o remendo
  },
  // ---- a Hospedaria dos Lutadores
  'cama-hospedaria': (c, X, Y) => {
    r(c, X + 1, Y + 1, 14, 14, '#7a5030');
    r(c, X + 2, Y + 2, 12, 12, '#c8b890');
    r(c, X + 3, Y + 3, 4, 3, '#e8e0cc');
    r(c, X + 2, Y + 7, 12, 7, escolhe(['#6a7a4a', '#7a4a3a', '#4a5a7a', '#8a6a3a'], (X * 7 + Y) % 97 / 97));
    r(c, X + 2, Y + 7, 12, 1, 'rgba(255,255,255,0.2)');
  },
  'livro-hospedes': (c, X, Y) => {
    r(c, X + 1, Y + 5, 14, 9, '#5a3418');
    r(c, X + 2, Y + 3, 12, 7, '#f0e8d0');
    r(c, X + 8, Y + 3, 1, 7, '#c8b890');
    for (let k = 0; k < 3; k++) r(c, X + 3, Y + 4 + k * 2, 4, 1, '#4a3a2a');
    r(c, X + 10, Y + 4, 3, 4, '#7a4a2a'); // a marca de mão
    r(c, X + 13, Y + 1, 1, 5, '#e8e0cc'); // a pena
  },
  'bau-viajante': (c, X, Y) => {
    r(c, X + 1, Y + 4, 14, 11, '#6a4a2a');
    r(c, X + 1, Y + 4, 14, 3, '#8a6a3a');
    r(c, X + 3, Y + 4, 1, 11, '#3a2a1a');
    r(c, X + 12, Y + 4, 1, 11, '#3a2a1a');
    r(c, X + 5, Y + 9, 6, 3, '#c8b890'); // as etiquetas das cidades
    r(c, X + 6, Y + 10, 4, 1, '#8a3a2a');
  },
  // ---- a Cozinha do Ludus
  caldeirao: (c, X, Y) => {
    r(c, X + 2, Y + 4, 12, 10, '#2a2a2e');
    r(c, X + 1, Y + 4, 14, 2, '#4a4a50');
    r(c, X + 3, Y + 5, 10, 2, '#c8b078'); // o mingau
    r(c, X + 4, Y + 14, 8, 2, '#e8762a');
    r(c, X + 6, Y + 14, 4, 1, '#f2c14e');
    r(c, X + 11, Y, 1, 6, '#7a5030'); // a colher grande
  },
  'mesa-comprida': (c, X, Y) => {
    r(c, X, Y + 4, PX, 8, '#7a5030');
    r(c, X, Y + 4, PX, 1, '#9a6a3a');
    r(c, X + 2, Y + 6, 4, 3, '#a87a4a'); // as tigelas de madeira
    r(c, X + 3, Y + 6, 2, 1, '#c8b078');
    r(c, X + 10, Y + 6, 4, 3, '#a87a4a');
    r(c, X + 11, Y + 6, 2, 1, '#c8b078');
    r(c, X + 7, Y + 12, 2, 3, '#4a2a10');
  },
  'banco-comprido': (c, X, Y) => {
    r(c, X, Y + 6, PX, 4, '#6a4424');
    r(c, X, Y + 6, PX, 1, '#8a5a30');
    r(c, X + 1, Y + 10, 2, 5, '#4a2a10');
    r(c, X + 13, Y + 10, 2, 5, '#4a2a10');
  },
  // ---- a Enfermaria da Gala
  maca: (c, X, Y) => {
    r(c, X + 2, Y + 1, 12, 14, '#8a6a4a');
    r(c, X + 3, Y + 2, 10, 12, '#f0ece0');
    r(c, X + 4, Y + 3, 8, 3, '#ffffff');
    r(c, X + 3, Y + 9, 10, 1, '#8aa48a');
    r(c, X + 3, Y + 11, 10, 1, '#8aa48a');
  },
  'prateleira-unguentos': (c, X, Y) => {
    r(c, X, Y + 5, PX, 2, '#7a5a3a');
    r(c, X, Y + 12, PX, 2, '#7a5a3a');
    for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 1, 3, 4, ['#8aa48a', '#e8e0cc', '#a85a32', '#6a7aa4'][k]!);
    for (let k = 0; k < 3; k++) r(c, X + 2 + k * 5, Y + 8, k === 2 ? 4 : 3, 4, ['#c8b078', '#5a8a5a', '#f0d890'][k]!);
    r(c, X + 12, Y + 8, 1, 1, '#1a1410');
  },
  // ---- a Armaria do Ludus
  'suporte-armas': (c, X, Y) => {
    r(c, X, Y + 13, PX, 2, '#5a3418');
    r(c, X, Y + 2, PX, 2, '#5a3418');
    r(c, X + 2, Y, 1, 13, '#b8b8c0'); // o gládio
    r(c, X + 1, Y + 9, 3, 1, '#8a6a3a');
    r(c, X + 6, Y - 3, 1, 16, '#7a5a34'); // o tridente
    r(c, X + 5, Y - 3, 3, 1, '#a8a8b0');
    r(c, X + 5, Y - 4, 1, 2, '#a8a8b0');
    r(c, X + 7, Y - 4, 1, 2, '#a8a8b0');
    r(c, X + 11, Y - 4, 1, 17, '#6a4a2a'); // a lança
    r(c, X + 10, Y - 6, 3, 3, '#b8b8c0');
  },
  'escudos-parede': (c, X, Y) => {
    r(c, X + 1, Y, 14, 14, '#8a2a2a');
    r(c, X + 2, Y + 1, 12, 12, '#a43a2a');
    r(c, X + 7, Y + 1, 2, 12, '#c8a040');
    r(c, X + 2, Y + 6, 12, 2, '#c8a040');
    r(c, X + 6, Y + 5, 4, 4, '#d8b860');
  },
  'manequim-armadura': (c, X, Y) => {
    r(c, X + 7, Y + 8, 2, 8, '#6a4a2a');
    r(c, X + 3, Y - 2, 10, 10, '#8a8a92');
    r(c, X + 4, Y - 1, 8, 2, '#a8a8b0');
    for (let k = 0; k < 3; k++) r(c, X + 4, Y + 2 + k * 2, 8, 1, '#5a5a62');
    r(c, X + 5, Y - 6, 6, 5, '#9a9aa2'); // o elmo
    r(c, X + 6, Y - 4, 4, 1, '#1a1410');
    r(c, X + 7, Y - 8, 2, 3, '#a42a2a'); // a crina
  },
  // ---- a Casa do Brutus
  'cama-grande': (c, X, Y) => {
    r(c, X, Y + 1, PX, 14, '#5a3418');
    r(c, X + 1, Y + 2, 14, 12, '#a88a5a');
    r(c, X + 2, Y + 3, 5, 4, '#d8c8a0');
    r(c, X + 1, Y + 8, 14, 6, '#7a3a2a');
    r(c, X + 1, Y + 8, 14, 1, '#9a4a3a');
  },
  'bau-brutus': (c, X, Y) => {
    r(c, X + 1, Y + 4, 14, 11, '#4a2a14');
    r(c, X + 1, Y + 4, 14, 3, '#6a4020');
    r(c, X + 1, Y + 7, 14, 1, '#2a1a0a');
    r(c, X + 6, Y + 8, 4, 4, '#c8a040'); // a fivela
    for (let k = 0; k < 9; k++) r(c, X + 2 + k, Y + 13, 1, 1, '#c8a040'); // noventa e nove pregos, de longe parecem nove
  },
  'estatua-polux': (c, X, Y) => {
    r(c, X + 3, Y + 10, 10, 5, '#b8ae98');
    r(c, X + 5, Y - 4, 6, 14, '#e0d8c8');
    r(c, X + 6, Y - 8, 4, 5, '#ece6da');
    r(c, X + 4, Y - 2, 2, 8, '#d0c8b8');
    r(c, X + 10, Y - 2, 3, 2, '#d0c8b8'); // a mão estendida
    r(c, X + 12, Y - 4, 2, 2, '#e06080'); // a flor
    r(c, X + 12, Y - 2, 1, 2, '#4a7a34');
  },
  'mesa-mapa': (c, X, Y) => {
    r(c, X - 2, Y + 3, PX + 4, 10, '#6a4424');
    r(c, X - 1, Y + 4, PX + 2, 7, '#e8dcc0');
    r(c, X + 2, Y + 6, 10, 1, '#8a6a4a'); // as ruas de Roma
    r(c, X + 6, Y + 5, 1, 5, '#8a6a4a');
    r(c, X + 9, Y + 6, 3, 3, '#a43a2a'); // o Coliseu marcado
    for (let k = 0; k < 3; k++) r(c, X + 1 + k * 3, Y + 9, 2, 1, '#3a3a6a');
    r(c, X, Y + 13, 2, 3, '#3a2010');
    r(c, X + 14, Y + 13, 2, 3, '#3a2010');
  },
  'pesos-pedra': (c, X, Y) => {
    r(c, X + 1, Y + 8, 7, 7, '#7a7468');
    r(c, X + 2, Y + 8, 5, 2, '#9a9488');
    r(c, X + 9, Y + 10, 6, 5, '#6a645a');
    r(c, X + 10, Y + 10, 4, 1, '#8a8478');
    r(c, X + 4, Y + 3, 8, 6, '#8a8478');
    r(c, X + 7, Y + 1, 2, 3, '#5a3418'); // a alça de corda
  },
  // ---- a Forja do Ludus
  'forja-grande': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#5a4a40');
    r(c, X + 1, Y + 1, 14, 3, '#6a5a50');
    r(c, X + 2, Y + 5, 12, 7, '#1a1410');
    r(c, X + 3, Y + 8, 10, 4, '#e8762a');
    r(c, X + 5, Y + 9, 6, 2, '#f8d060');
    r(c, X + 6, Y - 6, 4, 6, '#4a3e36'); // a chaminé
  },
  amolador: (c, X, Y) => {
    r(c, X + 2, Y + 10, 12, 3, '#6a4424');
    r(c, X + 3, Y + 2, 9, 9, '#8a8478');
    r(c, X + 4, Y + 3, 7, 7, '#a8a294');
    r(c, X + 7, Y + 6, 1, 1, '#3a3430');
    r(c, X + 12, Y + 5, 3, 1, '#5a3418'); // a manivela
    r(c, X + 2, Y + 13, 2, 3, '#4a2a10');
    r(c, X + 12, Y + 13, 2, 3, '#4a2a10');
  },
  'armaduras-penduradas': (c, X, Y) => {
    r(c, X, Y, PX, 1, '#3a2a1a');
    for (let k = 0; k < 2; k++) {
      r(c, X + 1 + k * 8, Y + 1, 6, 8, k ? '#8a7a5a' : '#8a8a92');
      r(c, X + 2 + k * 8, Y + 2, 4, 1, 'rgba(255,255,255,0.3)');
      r(c, X + 3 + k * 8, Y + 5, 2, 2, '#4a4a50'); // o amassado
    }
    r(c, X + 2, Y + 11, 5, 4, '#9a9aa2'); // um elmo no chão
    r(c, X + 10, Y + 11, 5, 4, '#7a5a34'); // uma caneleira de couro
  },
  // ---- o Salão dos Troféus
  pedestal: (c, X, Y) => {
    // o pedestal ainda vazio, com um pano em cima (o troféu de um chefão que ainda não foi vencido)
    r(c, X + 3, Y + 9, 10, 6, '#d8ccb0');
    r(c, X + 2, Y + 8, 12, 2, '#ece2c8');
    r(c, X + 3, Y + 1, 10, 8, '#8a7a9a');
    r(c, X + 4, Y, 8, 2, '#9a8aaa');
    r(c, X + 2, Y + 6, 2, 4, '#7a6a8a');
    r(c, X + 12, Y + 6, 2, 4, '#7a6a8a');
    r(c, X + 6, Y + 2, 1, 6, '#6a5a7a'); // as dobras do pano
    r(c, X + 9, Y + 3, 1, 5, '#6a5a7a');
  },
  estandarte: (c, X, Y) => {
    r(c, X + 7, Y - 8, 2, 23, '#6a4424');
    r(c, X + 2, Y - 8, 12, 2, '#c8a040');
    r(c, X + 2, Y - 6, 12, 14, '#8a2a2a');
    r(c, X + 2, Y - 6, 12, 14, '#a43a2a');
    r(c, X + 4, Y - 3, 8, 1, '#e8dcc0'); // a costura
    r(c, X + 6, Y + 1, 4, 4, '#c8a040');
    r(c, X + 2, Y + 8, 3, 3, '#a43a2a');
    r(c, X + 11, Y + 8, 3, 3, '#a43a2a');
  },
  // ---- o Monte Palatino (Lote 5): os áugures
  'gaiola-galinhas': (c, X, Y) => {
    r(c, X + 1, Y + 4, 14, 11, '#7a5a34');
    r(c, X + 2, Y + 5, 12, 9, '#3a2a1a');
    for (let k = 0; k < 4; k++) r(c, X + 2 + k * 4, Y + 4, 1, 11, '#a8844a');
    r(c, X + 4, Y + 9, 4, 4, '#f0ead8'); r(c, X + 5, Y + 8, 1, 1, '#c83a2a'); // a galinha sagrada
    r(c, X + 10, Y + 10, 3, 3, '#e8d8b0');
    r(c, X + 3, Y + 13, 10, 1, '#e8c860'); // o milho que ela comeu (ou não)
  },
  'mesa-augurio': (c, X, Y) => {
    r(c, X, Y + 4, PX, 8, '#6a4424');
    r(c, X, Y + 4, PX, 2, '#8a6a3a');
    r(c, X + 2, Y + 6, 5, 4, '#e8dcc0'); r(c, X + 3, Y + 7, 3, 1, '#5a4a3a'); // o rolo dos sinais
    r(c, X + 9, Y + 5, 2, 2, '#f8f0e0'); r(c, X + 12, Y + 6, 1, 3, '#3a3a3a'); // a pena e o carvão
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  lituo: (c, X, Y) => {
    r(c, X + 7, Y - 2, 2, 16, '#c8a040');
    r(c, X + 7, Y - 4, 5, 2, '#c8a040'); r(c, X + 11, Y - 3, 2, 3, '#c8a040'); r(c, X + 9, Y, 3, 1, '#c8a040'); // o cajado curvo
    r(c, X + 5, Y + 13, 6, 3, '#6a4424');
  },
  // ---- o Templo de Apolo
  'estatua-apolo': (c, X, Y) => {
    r(c, X + 2, Y + 11, 12, 5, '#d8ccb0');
    r(c, X + 6, Y - 10, 5, 5, '#e8c860'); // a cabeça dourada
    r(c, X + 5, Y - 11, 7, 2, '#a8c070'); // a coroa de louro
    r(c, X + 5, Y - 5, 7, 11, '#f0e6d0');
    r(c, X + 3, Y - 4, 2, 7, '#f0e6d0');
    r(c, X + 12, Y - 4, 3, 5, '#c8a040'); // a lira
    r(c, X + 6, Y + 6, 2, 5, '#e0d6c0'); r(c, X + 9, Y + 6, 2, 5, '#e0d6c0');
  },
  'tripe-oraculo': (c, X, Y) => {
    r(c, X + 3, Y + 4, 10, 3, '#b8743a');
    r(c, X + 4, Y + 7, 1, 8, '#8a5a2a'); r(c, X + 11, Y + 7, 1, 8, '#8a5a2a'); r(c, X + 7, Y + 7, 2, 8, '#8a5a2a');
    r(c, X + 5, Y + 1, 2, 3, 'rgba(230,230,240,0.5)'); r(c, X + 9, Y - 1, 2, 4, 'rgba(230,230,240,0.4)'); // a fumaça
  },
  'lira-dourada': (c, X, Y) => {
    r(c, X + 3, Y + 1, 2, 12, '#e8c860'); r(c, X + 11, Y + 1, 2, 12, '#e8c860');
    r(c, X + 3, Y + 12, 10, 3, '#c8a040'); r(c, X + 2, Y, 12, 2, '#c8a040');
    for (let k = 0; k < 4; k++) r(c, X + 6 + k, Y + 2, 1, 10, '#f8f0d0');
  },
  incensario: (c, X, Y) => {
    r(c, X + 5, Y + 7, 6, 5, '#8a6a3a');
    r(c, X + 4, Y + 6, 8, 2, '#b8944a');
    r(c, X + 7, Y + 12, 2, 3, '#6a4a2a'); r(c, X + 5, Y + 14, 6, 2, '#6a4a2a');
    r(c, X + 7, Y + 3, 2, 3, 'rgba(220,210,230,0.55)'); r(c, X + 6, Y, 2, 3, 'rgba(220,210,230,0.35)');
  },
  // ---- a casa da Sibila (os relógios)
  'relogio-agua': (c, X, Y) => {
    r(c, X + 4, Y, 8, 6, '#b8743a'); r(c, X + 5, Y + 1, 6, 3, '#4a8ac0');
    r(c, X + 7, Y + 6, 2, 3, '#4a8ac0'); // o fio de água
    r(c, X + 3, Y + 9, 10, 6, '#c8844a'); r(c, X + 4, Y + 11, 8, 3, '#4a8ac0');
    for (let k = 0; k < 3; k++) r(c, X + 13, Y + 9 + k * 2, 2, 1, '#3a2a1a'); // as marcas das horas
  },
  'mesa-engrenagens': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#6a4424');
    r(c, X + 2, Y + 3, 5, 5, '#b8944a'); r(c, X + 4, Y + 5, 1, 1, '#3a2a1a');
    r(c, X + 8, Y + 4, 4, 4, '#a8843a'); r(c, X + 13, Y + 5, 2, 2, '#c8a040');
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  'clepsidra-quebrada': (c, X, Y) => {
    r(c, X + 3, Y + 8, 10, 6, '#c8844a');
    r(c, X + 7, Y + 8, 1, 6, '#3a2a1a'); // a rachadura
    r(c, X + 1, Y + 14, 14, 2, 'rgba(74,138,192,0.6)'); // a poça
    r(c, X + 11, Y + 4, 3, 3, '#b8743a'); // um caco
  },
  // ---- o viveiro
  poleiro: (c, X, Y) => {
    r(c, X + 7, Y + 2, 2, 13, '#6a4424'); r(c, X + 2, Y + 3, 12, 2, '#7a5a34');
    r(c, X + 2, Y, 3, 3, '#3a8a5a'); r(c, X + 3, Y, 1, 1, '#e8c860'); // um papagaio
    r(c, X + 11, Y, 3, 3, '#c83a2a'); // outro
    r(c, X + 4, Y + 14, 8, 2, '#5a3418');
  },
  'gaiola-grande': (c, X, Y) => {
    r(c, X + 2, Y - 2, 12, 2, '#a8844a');
    for (let k = 0; k < 5; k++) r(c, X + 2 + k * 3, Y, 1, 14, '#a8844a');
    r(c, X + 2, Y + 14, 13, 2, '#7a5a34');
    r(c, X + 5, Y + 5, 3, 3, '#4a8ac0'); r(c, X + 9, Y + 9, 3, 2, '#e8c860');
  },
  'bebedouro-aves': (c, X, Y) => {
    r(c, X + 6, Y + 8, 4, 7, '#d8ccb0');
    r(c, X + 2, Y + 5, 12, 4, '#e8dcc0'); r(c, X + 3, Y + 6, 10, 2, '#4a8ac0');
    r(c, X + 11, Y + 3, 3, 3, '#8a6a4a'); // um pardal bebendo
  },
  // ---- a escola de música
  harpa: (c, X, Y) => {
    r(c, X + 3, Y - 4, 2, 19, '#8a5a2a'); r(c, X + 3, Y - 4, 10, 2, '#8a5a2a'); r(c, X + 11, Y - 2, 2, 17, '#a86a32');
    for (let k = 0; k < 5; k++) r(c, X + 5 + k * 1.2, Y - 2, 1, 15, '#f0e8d0');
    r(c, X + 2, Y + 14, 12, 2, '#5a3418');
  },
  'estante-flautas': (c, X, Y) => {
    r(c, X, Y + 2, PX, 13, '#6a4424');
    for (let k = 0; k < 6; k++) r(c, X + 1 + k * 2.5, Y + 3, 1, 8 - (k % 3) * 2, '#e8d8a8'); // flautas de tamanhos diferentes
    r(c, X, Y + 11, PX, 1, '#3a2010');
  },
  'tambores-musica': (c, X, Y) => {
    r(c, X + 1, Y + 7, 7, 8, '#a8442a'); r(c, X + 1, Y + 6, 7, 2, '#e8dcc0');
    r(c, X + 9, Y + 9, 6, 6, '#7a4a24'); r(c, X + 9, Y + 8, 6, 2, '#e8dcc0');
    r(c, X + 2, Y + 10, 5, 1, '#e8c860');
  },
  // ---- a casa dos afrescos
  afresco: (c, X, Y) => {
    r(c, X, Y, PX, 14, '#c8442a');
    r(c, X + 1, Y + 1, 14, 12, '#a83a2a');
    r(c, X + 3, Y + 4, 4, 7, '#e8c890'); r(c, X + 4, Y + 2, 2, 2, '#e8c890'); // uma figura
    r(c, X + 9, Y + 6, 5, 5, '#3a8a5a'); // uma árvore pintada
    r(c, X + 1, Y + 12, 14, 1, '#1a1410');
  },
  diva: (c, X, Y) => {
    r(c, X, Y + 7, PX, 6, '#8a5a2a');
    r(c, X, Y + 6, PX, 3, '#c8442a'); r(c, X, Y + 3, 3, 6, '#a83a2a');
    r(c, X + 4, Y + 5, 4, 2, '#e8c860'); // a almofada
    r(c, X + 1, Y + 13, 2, 3, '#4a2a10'); r(c, X + 13, Y + 13, 2, 3, '#4a2a10');
  },
  'potes-tinta': (c, X, Y) => {
    const cores = ['#c8442a', '#e8c860', '#3a6aa8', '#3a8a5a'];
    for (let k = 0; k < 4; k++) { r(c, X + 1 + k * 4 - (k > 1 ? 7 : 0) + (k > 1 ? 4 : 0), Y + (k > 1 ? 10 : 4), 3, 4, '#8a6a4a'); r(c, X + 1 + k * 4 - (k > 1 ? 7 : 0) + (k > 1 ? 4 : 0), Y + (k > 1 ? 10 : 4), 3, 1, cores[k]!); }
    r(c, X + 12, Y + 2, 1, 10, '#6a4424'); r(c, X + 12, Y + 1, 1, 2, '#c8442a'); // o pincel
  },
  // ---- a cozinha do palácio
  grelha: (c, X, Y) => {
    r(c, X, Y + 6, PX, 9, '#5a4a40');
    r(c, X + 1, Y + 9, 14, 4, '#e8762a'); r(c, X + 3, Y + 10, 10, 2, '#f8d060');
    for (let k = 0; k < 7; k++) r(c, X + 1 + k * 2, Y + 6, 1, 3, '#2a2420');
    r(c, X + 3, Y + 4, 5, 2, '#8a4a2a'); r(c, X + 9, Y + 4, 4, 2, '#a8642a'); // a carne assando
  },
  'mesa-banquete': (c, X, Y) => {
    r(c, X - 2, Y + 4, PX + 4, 8, '#7a4a24'); r(c, X - 2, Y + 4, PX + 4, 2, '#9a6a3a');
    r(c, X, Y + 2, 5, 3, '#c8a040'); r(c, X + 1, Y + 1, 3, 1, '#8a4a2a'); // a travessa
    r(c, X + 7, Y + 2, 3, 3, '#7a2a6a'); // as uvas
    r(c, X + 11, Y + 1, 2, 4, '#c8a040'); // a taça
    r(c, X - 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 15, Y + 12, 2, 4, '#3a2010');
  },
  'anforas-garum': (c, X, Y) => {
    for (let k = 0; k < 3; k++) {
      r(c, X + 1 + k * 5, Y + 3, 4, 10, '#b8643a'); r(c, X + 2 + k * 5, Y + 1, 2, 2, '#8a4a2a');
      r(c, X + 2 + k * 5, Y + 13, 2, 2, '#8a4a2a'); r(c, X + 1 + k * 5, Y + 6, 4, 1, '#e8dcc0'); // o rótulo
    }
  },
  // ---- a guarita
  'suporte-lancas': (c, X, Y) => {
    r(c, X + 1, Y + 12, 14, 3, '#5a3418'); r(c, X + 1, Y + 3, 14, 1, '#5a3418');
    for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 4, Y - 6, 1, 18, '#8a6a3a'); r(c, X + 1 + k * 4, Y - 8, 3, 2, '#b8b8c0'); }
  },
  catre: (c, X, Y) => {
    r(c, X, Y + 6, PX, 7, '#6a4424'); r(c, X + 1, Y + 6, 14, 3, '#8a7a5a');
    r(c, X + 1, Y + 5, 4, 3, '#a89a7a'); // o travesseiro duro
    r(c, X + 1, Y + 13, 2, 3, '#3a2010'); r(c, X + 13, Y + 13, 2, 3, '#3a2010');
  },
  'mesa-dados': (c, X, Y) => {
    r(c, X + 1, Y + 5, 14, 7, '#7a5a34'); r(c, X + 1, Y + 5, 14, 2, '#9a7a4a');
    r(c, X + 4, Y + 7, 2, 2, '#f0ead8'); r(c, X + 8, Y + 8, 2, 2, '#f0ead8'); r(c, X + 5, Y + 7, 1, 1, '#1a1410');
    r(c, X + 11, Y + 7, 2, 2, '#c8a040'); // as moedas da aposta
    r(c, X + 2, Y + 12, 2, 4, '#3a2010'); r(c, X + 12, Y + 12, 2, 4, '#3a2010');
  },
  // ---- o jardineiro
  'regador-mudas': (c, X, Y) => {
    r(c, X + 4, Y + 7, 7, 7, '#7a8a8a'); r(c, X + 5, Y + 4, 4, 3, '#7a8a8a');
    r(c, X + 11, Y + 6, 4, 1, '#7a8a8a'); r(c, X + 14, Y + 5, 2, 2, '#9aaaaa'); // o bico
    r(c, X + 5, Y + 8, 2, 4, '#9aaaaa');
  },
  'ferramentas-jardim': (c, X, Y) => {
    r(c, X, Y, PX, 1, '#3a2a1a');
    r(c, X + 2, Y + 1, 1, 12, '#8a6a3a'); r(c, X + 1, Y + 12, 3, 3, '#7a7a80'); // a pá
    r(c, X + 7, Y + 1, 1, 12, '#8a6a3a'); r(c, X + 5, Y + 12, 5, 1, '#7a7a80'); // o ancinho
    r(c, X + 12, Y + 1, 1, 9, '#8a6a3a'); r(c, X + 11, Y + 9, 3, 2, '#7a7a80'); // a tesoura de poda
  },
  'vasos-mudas': (c, X, Y) => {
    for (let k = 0; k < 3; k++) {
      r(c, X + 1 + k * 5, Y + 9, 4, 6, '#b8643a'); r(c, X + 1 + k * 5, Y + 9, 4, 1, '#8a4a2a');
      r(c, X + 2 + k * 5, Y + 5 + k, 2, 4 - k, '#4a8a3a'); r(c, X + 1 + k * 5, Y + 5 + k, 1, 2, '#6aaa4a');
    }
  },
  // ---- a loja das velas
  'prateleira-velas': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#6a4424');
    for (let f = 0; f < 2; f++) {
      r(c, X + 1, Y + 7 + f * 7, 14, 1, '#3a2010');
      for (let k = 0; k < 4; k++) r(c, X + 2 + k * 3.5, Y + 2 + f * 7 + (k % 2), 2, 5 - (k % 2), '#f0e8d0');
    }
    r(c, X + 2, Y + 1, 1, 1, '#f8d060');
  },
  'cesto-oferendas': (c, X, Y) => {
    r(c, X + 2, Y + 8, 12, 7, '#b8944a'); r(c, X + 2, Y + 10, 12, 1, '#8a6a2a');
    r(c, X + 4, Y + 5, 3, 3, '#c83a2a'); r(c, X + 8, Y + 6, 3, 3, '#e8c860'); r(c, X + 11, Y + 5, 2, 3, '#7a2a6a'); // frutas e um bolo de mel
  },
  // ---- os ex-votos
  'prateleira-exvotos': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#d8ccb0');
    r(c, X, Y + 7, PX, 1, '#8a7a5a');
    r(c, X + 2, Y + 2, 3, 4, '#c8a888'); r(c, X + 3, Y + 1, 1, 1, '#c8a888'); // uma mão de barro
    r(c, X + 7, Y + 2, 2, 5, '#c8a888'); // uma perna
    r(c, X + 11, Y + 3, 3, 3, '#c8a888'); r(c, X + 12, Y + 4, 1, 1, '#3a2a1a'); // um olho
    r(c, X + 3, Y + 9, 4, 4, '#c8a888'); // um coração
    r(c, X + 9, Y + 9, 5, 3, '#c8a888'); // um pé
  },
  'mesa-barro': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#6a4424'); r(c, X, Y + 5, PX, 2, '#8a6a3a');
    r(c, X + 2, Y + 3, 5, 3, '#a8784a'); // o barro mole
    r(c, X + 9, Y + 4, 2, 2, '#c8a888'); r(c, X + 12, Y + 3, 2, 3, '#c8a888');
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  // ---- as termas do Palatino
  'banheira-marmore': (c, X, Y) => {
    r(c, X - 2, Y + 4, PX + 4, 11, '#f0ead8'); r(c, X - 1, Y + 5, PX + 2, 7, '#5a9ad0');
    r(c, X + 1, Y + 6, 5, 1, '#8ac0e8'); r(c, X + 9, Y + 8, 4, 1, '#8ac0e8');
    r(c, X - 2, Y + 4, PX + 4, 1, '#d8ccb0');
  },
  'estatua-ninfa': (c, X, Y) => {
    r(c, X + 3, Y + 11, 10, 5, '#d8ccb0');
    r(c, X + 6, Y - 6, 4, 4, '#f0e6d0'); r(c, X + 5, Y - 2, 6, 13, '#f0e6d0');
    r(c, X + 10, Y + 1, 4, 3, '#e0d6c0'); // o jarro
    r(c, X + 13, Y + 4, 1, 7, '#8ac0e8'); // a água caindo
  },
  // ---- a cocheira dos Verdes
  'baia-corrida': (c, X, Y) => {
    r(c, X, Y + 2, PX, 13, '#5a3a1e');
    r(c, X + 1, Y + 3, 14, 7, '#2a1e14');
    r(c, X + 4, Y + 3, 7, 8, '#7a4a24'); // o cavalo de corrida
    r(c, X + 5, Y + 5, 1, 1, '#1a1410');
    r(c, X + 9, Y + 2, 2, 5, '#2a1a0a');
    r(c, X, Y + 10, PX, 2, '#7a5a34');
    r(c, X + 2, Y + 12, 12, 3, '#c8b070');
  },
  arreios: (c, X, Y) => {
    r(c, X, Y, PX, 1, '#3a2a1a');
    r(c, X + 2, Y + 1, 2, 9, '#6a4424'); r(c, X + 2, Y + 9, 6, 2, '#6a4424');
    r(c, X + 10, Y + 1, 1, 12, '#8a6a3a'); r(c, X + 8, Y + 12, 5, 3, '#8a8a92'); // o freio
    r(c, X + 5, Y + 3, 3, 3, '#3a7a3a'); // a fita verde
  },
  'balde-aveia': (c, X, Y) => {
    r(c, X + 3, Y + 6, 10, 9, '#7a5a34');
    r(c, X + 3, Y + 8, 10, 1, '#5a5a62');
    r(c, X + 4, Y + 5, 8, 2, '#d8c088');
    r(c, X + 2, Y + 4, 12, 1, '#5a5a62');
  },
  // ---- a oficina de bigas
  'biga-quebrada': (c, X, Y) => {
    r(c, X + 1, Y + 4, 12, 7, '#8a5a2a');
    r(c, X + 1, Y + 4, 12, 2, '#a8743a');
    r(c, X + 12, Y + 7, 4, 2, '#6a4424'); // o timão
    r(c, X + 2, Y + 9, 6, 6, '#5a3a1e'); r(c, X + 4, Y + 11, 2, 2, '#8a8a92'); // a roda que ficou
    r(c, X + 10, Y + 13, 5, 2, '#5a3a1e'); // a roda caída
  },
  'rodas-empilhadas': (c, X, Y) => {
    for (let k = 0; k < 3; k++) {
      r(c, X + 2 + k * 2, Y + 2 + k * 4, 10, 3, '#6a4424');
      r(c, X + 6 + k * 2, Y + 3 + k * 4, 2, 1, '#8a8a92');
    }
    r(c, X + 1, Y + 14, 14, 2, 'rgba(0,0,0,0.25)');
  },
  'bancada-raios': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#6a4424'); r(c, X, Y + 5, PX, 2, '#8a6a3a');
    for (let k = 0; k < 5; k++) r(c, X + 1 + k * 3, Y + 3, 2, 3, '#c8a868');
    r(c, X + 12, Y + 2, 3, 2, '#8a8a92'); // a plaina
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  // ---- a taberna dos Azuis
  'bandeirolas-azuis': (c, X, Y) => {
    r(c, X, Y + 1, PX, 1, '#3a2a1a');
    for (let k = 0; k < 4; k++) { r(c, X + 1 + k * 4, Y + 2, 3, 4, k % 2 ? '#f0ece0' : '#3a5a9a'); r(c, X + 2 + k * 4, Y + 6, 1, 1, k % 2 ? '#f0ece0' : '#3a5a9a'); }
    r(c, X + 3, Y + 9, 10, 6, '#3a5a9a'); r(c, X + 6, Y + 10, 4, 4, '#f0ece0'); // o escudo pintado dos Azuis
  },
  'barril-azul': (c, X, Y) => {
    r(c, X + 3, Y + 1, 10, 14, '#3a5a9a');
    r(c, X + 3, Y + 3, 10, 1, '#2a2a30'); r(c, X + 3, Y + 11, 10, 1, '#2a2a30');
    r(c, X + 4, Y + 1, 8, 2, '#5a7aba');
    r(c, X + 7, Y + 6, 2, 3, '#f0ece0');
  },
  'mesa-torcida': (c, X, Y) => {
    r(c, X + 1, Y + 5, 14, 7, '#7a5a34'); r(c, X + 1, Y + 5, 14, 2, '#9a7a4a');
    for (let k = 0; k < 4; k++) r(c, X + 3 + k * 2, Y + 8, 1, 2, '#3a5a9a'); // os riscos das vitórias
    r(c, X + 11, Y + 3, 3, 4, '#b8643a'); // a caneca
    r(c, X + 2, Y + 12, 2, 4, '#3a2010'); r(c, X + 12, Y + 12, 2, 4, '#3a2010');
  },
  // ---- a casa do auriga
  'cama-auriga': (c, X, Y) => {
    r(c, X, Y + 5, PX, 8, '#6a4424'); r(c, X + 1, Y + 5, 14, 4, '#3a8a3a');
    r(c, X + 1, Y + 4, 4, 3, '#f0ece0');
    r(c, X + 1, Y + 13, 2, 3, '#3a2010'); r(c, X + 13, Y + 13, 2, 3, '#3a2010');
  },
  'chicote-parede': (c, X, Y) => {
    r(c, X + 7, Y + 1, 2, 2, '#8a8a92');
    r(c, X + 7, Y + 3, 2, 6, '#5a3a1e');
    for (let k = 0; k < 6; k++) r(c, X + 8 - k, Y + 9 + k, 1, 1, '#3a2a1a');
    r(c, X + 2, Y + 14, 2, 1, '#3a2a1a');
  },
  'coroa-palmas': (c, X, Y) => {
    r(c, X + 4, Y + 10, 8, 5, '#d8ccb0');
    r(c, X + 3, Y + 9, 10, 2, '#ece2c8');
    for (let k = 0; k < 5; k++) { r(c, X + 4 + k, Y + 8 - k, 1, 2, '#8a9a4a'); r(c, X + 11 - k, Y + 8 - k, 1, 2, '#8a9a4a'); }
    r(c, X + 6, Y + 2, 4, 3, '#c8a040');
  },
  // ---- o columbário
  'nichos-urnas': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#d8ccb4');
    for (let f = 0; f < 3; f++) for (let k = 0; k < 3; k++) {
      r(c, X + 1 + k * 5, Y + 1 + f * 5, 4, 4, '#2a2420');
      r(c, X + 2 + k * 5, Y + 2 + f * 5, 2, 3, escolhe(['#b8643a', '#c8b890', '#8a6a4a', '#7a8a8a'], sorte(X + k, f, 245)));
    }
  },
  'lamparina-votiva': (c, X, Y) => {
    r(c, X + 6, Y + 8, 4, 7, '#d8ccb4');
    r(c, X + 4, Y + 6, 8, 3, '#b8743a');
    r(c, X + 10, Y + 5, 2, 2, '#f8d060');
    r(c, X + 10, Y + 3, 2, 2, 'rgba(248,208,96,0.5)');
  },
  // ---- o túmulo do padeiro
  'relevo-padeiro': (c, X, Y) => {
    r(c, X, Y, PX, 14, '#c8b890');
    r(c, X, Y + 13, PX, 1, '#8a7a5a');
    r(c, X + 2, Y + 3, 3, 7, '#8a7a5a'); r(c, X + 2, Y + 1, 3, 2, '#8a7a5a'); // o padeiro
    r(c, X + 6, Y + 6, 6, 4, '#8a7a5a'); // a masseira
    r(c, X + 12, Y + 3, 3, 3, '#6a5a3a'); // a boca do forno
  },
  'urna-pao': (c, X, Y) => {
    r(c, X + 4, Y + 4, 8, 10, '#b8a888');
    r(c, X + 3, Y + 3, 10, 2, '#d8c8a8');
    r(c, X + 5, Y + 7, 6, 3, '#c8904a'); // o pão esculpido
    r(c, X + 6, Y + 8, 1, 1, '#a8703a'); r(c, X + 9, Y + 8, 1, 1, '#a8703a');
  },
  'cesta-oferenda': (c, X, Y) => {
    r(c, X + 2, Y + 9, 12, 6, '#a8843a');
    r(c, X + 4, Y + 6, 4, 4, '#c8904a'); r(c, X + 8, Y + 7, 4, 3, '#d8a050'); // pães de verdade, frescos
    r(c, X + 2, Y + 11, 12, 1, '#7a5a2a');
  },
  // ---- a casa do coveiro
  'pas-coveiro': (c, X, Y) => {
    r(c, X, Y, PX, 1, '#3a2a1a');
    for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y + 1, 1, 10, '#6a4424'); r(c, X + 1 + k * 5, Y + 11, 3, 4, '#7a7a80'); }
  },
  'catre-coveiro': (c, X, Y) => {
    r(c, X, Y + 6, PX, 7, '#5a4030'); r(c, X + 1, Y + 6, 14, 3, '#6a6a5a');
    r(c, X + 11, Y + 4, 4, 3, '#4a4038'); // a lanterna do lado
    r(c, X + 1, Y + 13, 2, 3, '#3a2010'); r(c, X + 13, Y + 13, 2, 3, '#3a2010');
  },
  'mapa-galerias': (c, X, Y) => {
    r(c, X, Y + 4, PX, 8, '#5a4030'); r(c, X + 1, Y + 4, 14, 6, '#e0d4b8');
    r(c, X + 2, Y + 6, 10, 1, '#2a2420'); r(c, X + 5, Y + 5, 1, 4, '#2a2420'); r(c, X + 10, Y + 6, 1, 3, '#2a2420');
    r(c, X + 12, Y + 7, 2, 1, '#3a6aa8'); // o peixinho
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  // ---- as flores para os mortos
  'coroas-flores': (c, X, Y) => {
    r(c, X, Y, PX, 1, '#3a2a1a');
    for (const [cx, cy] of [[4, 5], [11, 5], [8, 11]] as [number, number][]) for (let a = 0; a < 8; a++) r(c, X + Math.round(cx + Math.cos((a / 8) * Math.PI * 2) * 3), Y + Math.round(cy + Math.sin((a / 8) * Math.PI * 2) * 3), 1, 1, a % 2 ? '#4a7a34' : '#e8e0f0');
  },
  'balde-rosas': (c, X, Y) => {
    r(c, X + 3, Y + 8, 10, 7, '#7a7a80');
    for (let k = 0; k < 5; k++) { r(c, X + 4 + k * 2, Y + 4 + (k % 2), 1, 5, '#4a7a34'); r(c, X + 3 + k * 2, Y + 2 + (k % 2), 3, 3, k % 2 ? '#e8e0f0' : '#c83a4a'); }
  },
  'mesa-coroas': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#6a4424'); r(c, X, Y + 5, PX, 2, '#8a6a3a');
    for (let a = 0; a < 10; a++) r(c, X + Math.round(8 + Math.cos((a / 10) * Math.PI * 2) * 5), Y + Math.round(4 + Math.sin((a / 10) * Math.PI * 2) * 2), 2, 1, '#4a7a34');
    r(c, X + 12, Y + 3, 3, 2, '#f0ece0'); // o cartão
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  // ---- os copistas
  'mesa-copiar': (c, X, Y) => {
    r(c, X, Y + 4, PX, 8, '#7a5030'); r(c, X, Y + 4, PX, 2, '#9a7048');
    r(c, X + 2, Y + 5, 6, 5, '#f0e8d0'); r(c, X + 9, Y + 5, 5, 5, '#e8dcc0'); // o original e a cópia
    for (let k = 0; k < 3; k++) { r(c, X + 3, Y + 6 + k, 4, 1, '#4a3a2a'); r(c, X + 10, Y + 6 + k, 3, 1, '#4a3a2a'); }
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  'potes-tinta-preta': (c, X, Y) => {
    for (let k = 0; k < 4; k++) { r(c, X + 1 + k * 4, Y + 8 + (k % 2), 3, 5, '#5a4a3a'); r(c, X + 1 + k * 4, Y + 8 + (k % 2), 3, 1, '#1a1a24'); }
    r(c, X + 6, Y + 2, 1, 7, '#f0e8d8'); // a pena dentro de um
  },
  'rolos-copiados': (c, X, Y) => {
    for (let k = 0; k < 5; k++) { r(c, X + 1 + (k % 3) * 5, Y + 8 - Math.floor(k / 3) * 4, 4, 4, '#e8dcc0'); r(c, X + 2 + (k % 3) * 5, Y + 9 - Math.floor(k / 3) * 4, 2, 2, '#a42a2a'); }
  },
  // ---- a Biblioteca
  'estante-queimada': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#2a1e18');
    for (let f = 0; f < 3; f++) { r(c, X, Y + 4 + f * 5, PX, 1, '#1a1410'); r(c, X + 2 + f * 3, Y + 1 + f * 5, 4, 3, '#3a2a20'); }
    r(c, X + 10, Y + 6, 3, 3, '#4a3a2a'); // um livro que sobrou, chamuscado
    r(c, X + 2, Y + 13, 12, 2, '#5a5a5a'); // a cinza
  },
  'estante-obra': (c, X, Y) => {
    r(c, X, Y, 2, 15, '#d8b884');
    r(c, X + PX - 2, Y, 2, 15, '#d8b884');
    for (let f = 0; f < 3; f++) r(c, X, Y + 4 + f * 5, PX, 1, '#b8945c');
    r(c, X + 3, Y + 10, 2, 4, '#6a3a2a');
    r(c, X + 5, Y + 10, 2, 4, '#3a4a5a');
    r(c, X + 2, Y + 15, 12, 1, '#e8d4a8');
  },
  cinzas: (c, X, Y) => {
    r(c, X + 2, Y + 10, 12, 5, '#5e5a56');
    r(c, X + 4, Y + 8, 8, 3, '#77726c');
    r(c, X + 6, Y + 6, 4, 2, '#8e8982');
    r(c, X + 4, Y + 12, 2, 1, '#1a1410');
    r(c, X + 10, Y + 9, 1, 1, '#d0581c');
  },
  'viga-queimada': (c, X, Y) => {
    for (let k = 0; k < 14; k++) r(c, X + 1 + k, Y + 11 - Math.floor(k / 3), 2, 3, k % 4 === 3 ? '#0e0a08' : '#1c1612');
    r(c, X + 13, Y + 7, 2, 2, '#e0621e');
    r(c, X + 2, Y + 14, 12, 1, '#6e6862');
  },
  'estante-nova': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#a8743a');
    for (let f = 0; f < 3; f++) {
      r(c, X, Y + 4 + f * 5, PX, 1, '#6a4424');
      for (let k = 0; k < 4; k++) if (sorte(X + k, f, 360) < 0.6 - f * 0.15) r(c, X + 1 + k * 4, Y + 1 + f * 5, 3, 3, escolhe(['#e8dcc0', '#a42a2a', '#3a5a8a', '#c8a040'], sorte(X, k + f, 361)));
    }
  },
  'escada-biblioteca': (c, X, Y) => {
    r(c, X + 3, Y - 6, 2, 21, '#8a5a2a'); r(c, X + 11, Y - 6, 2, 21, '#8a5a2a');
    for (let k = 0; k < 6; k++) r(c, X + 3, Y - 4 + k * 3, 10, 1, '#a8743a');
  },
  // ---- 06/12: os quatro que eram trancados
  'estante-hermes': (c, X, Y) => {
    r(c, X, Y - 2, PX, 17, '#5a4434'); r(c, X + 1, Y - 1, 14, 15, '#2e241c');
    for (let f = 0; f < 3; f++) {
      r(c, X + 1, Y + 4 + f * 5, 14, 1, '#7a5a40');
      // quase vazia: a Lei levou os livros, sobrou um aqui e outro ali (e marcas de fuligem)
      for (let k = 0; k < 4; k++) if (sorte(X + k, f, 370) < 0.3) r(c, X + 2 + k * 3, Y + 1 + f * 5, 2, 3, escolhe(['#a42a2a', '#3a5a8a', '#c8a040'], sorte(X, k + f, 371)));
    }
    r(c, X + 9, Y - 1, 5, 3, '#1a1410');
  },
  'balcao-hermes': (c, X, Y) => {
    r(c, X, Y + 4, PX, 11, '#6e5a4a'); r(c, X, Y + 4, PX, 2, '#8a7058');
    r(c, X + 2, Y + 1, 8, 4, '#f0e8d0'); r(c, X + 6, Y + 1, 1, 4, '#b8a888'); // o livro aberto
    r(c, X + 11, Y + 1, 3, 3, '#2a2a3a'); r(c, X + 12, Y - 2, 1, 3, '#e8e0d0'); // o tinteiro e a pena
  },
  'caixote-livros': (c, X, Y) => {
    r(c, X + 1, Y + 5, 14, 10, '#8a6a3a'); r(c, X + 1, Y + 5, 14, 2, '#a88450');
    r(c, X + 3, Y + 2, 3, 4, '#3a5a8a'); r(c, X + 7, Y + 3, 3, 3, '#a42a2a'); r(c, X + 11, Y + 1, 2, 5, '#c8a040');
    r(c, X + 2, Y + 10, 12, 1, '#5a4224'); // a tábua pregada de lado
  },
  'livros-chao': (c, X, Y) => {
    r(c, X + 1, Y + 11, 6, 2, '#a42a2a'); r(c, X + 8, Y + 12, 5, 2, '#3a5a8a'); r(c, X + 4, Y + 13, 7, 2, '#e8dcc0');
    r(c, X + 10, Y + 9, 4, 2, '#3a3a3a'); r(c, X + 2, Y + 9, 3, 1, '#5a5a5a'); // os queimados
  },
  'cama-abandonada': (c, X, Y) => {
    r(c, X, Y + 7, PX, 7, '#5a4a3a'); r(c, X + 1, Y + 5, 14, 4, '#8a8070'); // o colchão de palha afundado
    r(c, X + 1, Y + 4, 4, 3, '#a89a80'); r(c, X + 7, Y + 6, 6, 2, '#6a6050');
    r(c, X + 1, Y + 14, 2, 2, '#2e241c'); r(c, X + 13, Y + 14, 2, 2, '#2e241c');
  },
  'berco-vazio': (c, X, Y) => {
    r(c, X + 2, Y + 6, 12, 7, '#7a5a3a'); r(c, X + 3, Y + 7, 10, 4, '#4a3a2a');
    for (let k = 0; k < 4; k++) r(c, X + 3 + k * 3, Y + 4, 1, 4, '#8a6a44');
    r(c, X + 2, Y + 13, 12, 2, '#5a4224'); // o pé de balanço
    r(c, X + 9, Y + 8, 3, 2, '#c8a0a0'); // o paninho esquecido
  },
  'cortina-rasgada': (c, X, Y) => {
    r(c, X, Y - 4, PX, 1, '#4a3a2a');
    r(c, X + 1, Y - 3, 6, 15, '#6a3a3a'); r(c, X + 9, Y - 3, 6, 9, '#6a3a3a'); r(c, X + 10, Y + 6, 3, 4, '#6a3a3a');
    r(c, X + 3, Y + 2, 1, 6, '#4a2424'); r(c, X + 12, Y - 1, 1, 4, '#4a2424');
  },
  'mesa-pratos': (c, X, Y) => {
    r(c, X, Y + 5, PX, 6, '#6a4a2a'); r(c, X, Y + 5, PX, 1, '#8a6a40');
    for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 3, 3, 2, '#c8b8a0'); // os quatro pratos
    r(c, X + 7, Y + 1, 2, 3, '#8a5a3a'); // a jarra
    r(c, X + 1, Y + 11, 2, 5, '#3a2a1a'); r(c, X + 13, Y + 11, 2, 5, '#3a2a1a');
  },
  'escora-viga': (c, X, Y) => {
    r(c, X + 1, Y - 8, 3, 23, '#7a5a34'); r(c, X + 12, Y - 8, 3, 23, '#7a5a34');
    for (let k = 0; k < 8; k++) r(c, X + 3 + k, Y - 6 + k * 2, 2, 2, '#8a6a40'); // a viga em diagonal
    r(c, X, Y + 14, PX, 2, '#5a4224');
  },
  'beliche-rachado': (c, X, Y) => {
    r(c, X + 1, Y - 6, 2, 21, '#6a4a2a'); r(c, X + 13, Y - 6, 2, 21, '#6a4a2a');
    r(c, X + 1, Y - 2, 14, 3, '#9a8a70'); r(c, X + 1, Y + 8, 14, 3, '#9a8a70');
    r(c, X + 7, Y - 2, 1, 3, '#3a2a1a'); // a tábua rachada de cima
  },
  'balde-rachada': (c, X, Y) => {
    r(c, X + 4, Y + 8, 8, 7, '#6a6a6a'); r(c, X + 4, Y + 8, 8, 2, '#8a8a8a'); r(c, X + 5, Y + 9, 6, 1, '#4a6a8a');
    r(c, X + 7, Y + 1, 2, 2, '#6a8aa8'); r(c, X + 7, Y + 5, 1, 1, '#6a8aa8'); // a gota caindo
  },
  'reboco-caido': (c, X, Y) => {
    r(c, X + 1, Y + 11, 5, 3, '#c4a888'); r(c, X + 6, Y + 12, 6, 3, '#b49878'); r(c, X + 11, Y + 10, 4, 3, '#c4a888');
    r(c, X + 4, Y + 9, 3, 2, '#d8c0a0'); r(c, X + 8, Y + 14, 2, 1, '#8a7058');
  },
  'lousa-lino': (c, X, Y) => {
    r(c, X - 1, Y - 6, 18, 14, '#7a5a3a'); r(c, X, Y - 5, PX, 12, '#2e3a2e');
    // "Por que o céu é azul?" em riscos de giz, e a resposta das crianças embaixo
    r(c, X + 2, Y - 3, 9, 1, '#e8e8d8'); r(c, X + 12, Y - 4, 2, 3, '#e8e8d8');
    r(c, X + 2, Y, 5, 1, '#c8c8b8'); r(c, X + 8, Y, 4, 1, '#c8c8b8'); r(c, X + 2, Y + 3, 7, 1, '#c8c8b8');
    r(c, X + 2, Y + 8, 2, 7, '#5a4224'); r(c, X + 12, Y + 8, 2, 7, '#5a4224');
  },
  'bancos-escola': (c, X, Y) => {
    r(c, X, Y + 4, PX, 3, '#8a6a40'); r(c, X + 1, Y + 7, 2, 4, '#5a4224'); r(c, X + 13, Y + 7, 2, 4, '#5a4224');
    r(c, X + 3, Y + 2, 4, 2, '#c8b890'); r(c, X + 10, Y + 2, 3, 2, '#c8b890'); // as tabuinhas de cera
    r(c, X, Y + 11, PX, 2, '#7a5a34'); r(c, X + 1, Y + 13, 2, 3, '#5a4224'); r(c, X + 13, Y + 13, 2, 3, '#5a4224');
  },
  'mesa-mestre': (c, X, Y) => {
    r(c, X, Y + 5, PX, 8, '#7a5a3a'); r(c, X, Y + 5, PX, 2, '#9a7a50');
    r(c, X + 2, Y + 2, 5, 3, '#e8dcc0'); r(c, X + 9, Y + 1, 4, 4, '#3a5a8a'); // um rolo e o globo do céu
    r(c, X + 10, Y + 2, 2, 1, '#c8a040');
  },
  'abaco-escola': (c, X, Y) => {
    r(c, X + 1, Y + 1, 14, 12, '#6a4a2a'); r(c, X + 2, Y + 2, 12, 10, '#3a2a1a');
    for (let f = 0; f < 4; f++) {
      r(c, X + 2, Y + 3 + f * 2, 12, 1, '#8a8070');
      for (let k = 0; k < 3; k++) r(c, X + 3 + ((k * 3 + f * 2) % 9), Y + 3 + f * 2, 2, 1, escolhe(['#c84a3a', '#e8c040', '#4a8ac8'], k));
    }
    r(c, X + 2, Y + 13, 2, 3, '#5a4224'); r(c, X + 12, Y + 13, 2, 3, '#5a4224');
  },
  'mesa-leitura': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#8a5a2a'); r(c, X, Y + 5, PX, 2, '#a8743a');
    r(c, X + 3, Y + 3, 10, 4, '#f0e8d0'); r(c, X + 7, Y + 3, 2, 4, '#c8b890');
    r(c, X + 13, Y + 2, 2, 3, '#f8d060'); // a lamparina
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  andaime: (c, X, Y) => {
    r(c, X + 1, Y - 10, 2, 25, '#6a4424'); r(c, X + 13, Y - 10, 2, 25, '#6a4424');
    for (let k = 0; k < 4; k++) r(c, X, Y - 8 + k * 6, PX, 2, '#8a6a3a');
    r(c, X + 5, Y + 11, 6, 4, '#c8bca4'); // um bloco de pedra esperando
  },
  'busto-poeta': (c, X, Y) => {
    r(c, X + 3, Y + 6, 10, 10, '#d8d0c0');
    r(c, X + 4, Y - 4, 8, 10, '#ece4d4');
    r(c, X + 3, Y - 5, 10, 2, '#8aa060'); // a coroa de louro
    r(c, X + 2, Y + 2, 2, 4, '#3a3a3a'); // a marca de fumaça no ombro
  },
  // ---- a Biblioteca igual às cenas dos atos (salão, estantes, porta e escada)
  'estante-alta': (c, X, Y) => {
    // a estante escura até o teto, cheia de livros coloridos (como na cena das estantes)
    r(c, X, Y - 12, PX, 27, '#3a2414'); r(c, X + 1, Y - 11, 14, 25, '#5a3a20');
    for (let f = 0; f < 4; f++) {
      r(c, X + 1, Y - 5 + f * 6, 14, 1, '#2a1a0e');
      for (let k = 0; k < 6; k++) {
        const alto = 3 + Math.floor(sorte(X + k, f, 370) * 3);
        r(c, X + 2 + k * 2, Y - 5 + f * 6 - alto, 2, alto, escolhe(['#c83a3a', '#3a6ab0', '#3a9a4a', '#e0b030', '#8a4ab0', '#e8dcc0'], sorte(X, k + f * 7, 371)));
      }
    }
    r(c, X + 1, Y + 11, 14, 4, '#4a2e18'); r(c, X + 7, Y + 12, 2, 2, '#c8a040'); // as portinhas de baixo
  },
  'estante-escada': (c, X, Y) => {
    MOVEIS['estante-alta']!(c, X, Y);
    r(c, X + 10, Y - 14, 1, 29, '#a8743a'); r(c, X + 14, Y - 14, 1, 29, '#a8743a');
    for (let k = 0; k < 7; k++) r(c, X + 10, Y - 12 + k * 4, 5, 1, '#c8945a');
  },
  'janela-arco': (c, X, Y) => {
    // a janela em arco com a luz alaranjada do fim de tarde (como no salão), baixa o bastante para a parede não esconder
    r(c, X, Y - 2, PX, 18, '#4a4252');
    r(c, X + 3, Y + 1, 10, 12, '#e8762a'); r(c, X + 4, Y - 1, 8, 2, '#e8762a'); r(c, X + 6, Y - 2, 4, 1, '#e8762a');
    r(c, X + 3, Y + 7, 10, 6, '#c85a1e'); r(c, X + 4, Y + 9, 3, 4, '#5a2a1a'); r(c, X + 9, Y + 8, 3, 5, '#5a2a1a'); // os telhados lá fora
    r(c, X + 7, Y - 1, 2, 14, '#2a2030'); r(c, X + 3, Y + 6, 10, 1, '#2a2030');
    r(c, X + 2, Y + 13, 12, 2, '#d8d0c0'); // o peitoril
  },

  'coluna-salao': (c, X, Y) => {
    r(c, X + 2, Y - 14, 12, 3, '#ece4d4'); r(c, X + 1, Y - 12, 14, 2, '#d8d0c0'); // o capitel
    r(c, X + 4, Y - 10, 8, 22, '#e8e0d0'); r(c, X + 5, Y - 10, 1, 22, '#f8f4ec'); r(c, X + 10, Y - 10, 1, 22, '#c8c0b0');
    r(c, X + 7, Y - 10, 1, 22, '#d8d0c0');
    r(c, X + 2, Y + 12, 12, 3, '#d8d0c0'); r(c, X + 1, Y + 14, 14, 2, '#bcb4a4'); // a base
  },
  'estandarte-livro': (c, X, Y) => {
    // o estandarte vermelho com o livro dourado
    r(c, X + 3, Y - 12, 10, 2, '#c8a040'); r(c, X + 4, Y - 10, 8, 20, '#a42a3a'); r(c, X + 5, Y - 10, 1, 20, '#c83a4a');
    r(c, X + 4, Y + 10, 3, 2, '#a42a3a'); r(c, X + 9, Y + 10, 3, 2, '#a42a3a'); // a ponta recortada
    r(c, X + 6, Y - 4, 4, 5, '#f2c14e'); r(c, X + 7, Y - 4, 1, 5, '#a42a3a'); r(c, X + 4, Y + 6, 8, 1, '#c8a040');
  },
  'estatua-guardiao': (c, X, Y) => {
    // a estátua de bronze do salão, de braço erguido com o livro aberto, em cima do pedestal
    r(c, X + 1, Y + 6, 14, 10, '#c8c0b0'); r(c, X, Y + 5, PX, 2, '#ece4d4'); r(c, X + 5, Y + 9, 6, 2, '#8a6a3a'); // o pedestal e a placa
    r(c, X + 4, Y - 6, 8, 11, '#a8783a'); r(c, X + 5, Y - 5, 6, 1, '#c8944a'); // o corpo
    r(c, X + 6, Y - 2, 4, 3, '#6a4a20'); r(c, X + 7, Y - 1, 2, 1, '#f2c14e'); // a fechadura do peito
    r(c, X + 5, Y - 13, 6, 6, '#b8884a'); r(c, X + 6, Y - 11, 1, 1, '#2a1a0e'); r(c, X + 9, Y - 11, 1, 1, '#2a1a0e'); // a cabeça e os olhos
    r(c, X + 7, Y - 16, 1, 3, '#a8783a'); r(c, X + 7, Y - 17, 1, 1, '#f2c14e'); // a antena
    r(c, X + 2, Y - 5, 2, 8, '#8a6030'); // o braço de baixo
    r(c, X + 12, Y - 12, 2, 8, '#8a6030'); r(c, X + 11, Y - 16, 5, 3, '#e8dcb0'); r(c, X + 13, Y - 16, 1, 3, '#a8783a'); // o braço erguido e o livro
    r(c, X + 5, Y + 1, 2, 4, '#8a6030'); r(c, X + 9, Y + 1, 2, 4, '#8a6030'); // as pernas
    r(c, X + 3, Y - 3, 1, 2, '#4a8a6a'); r(c, X + 10, Y + 2, 1, 2, '#4a8a6a'); // o verdinho do bronze velho
  },
  'escada-pedra': (c, X, Y) => {
    // a escada de pedra que sobe para o andar de cima, com a tocha na parede
    for (let k = 0; k < 6; k++) { r(c, X, Y - 12 + k * 4, PX, 4, k % 2 ? '#6a6272' : '#7a7282'); r(c, X, Y - 12 + k * 4, PX, 1, '#9a92a2'); }
    r(c, X, Y + 12, PX, 3, '#5a5262');
    r(c, X + 13, Y - 16, 2, 4, '#5a3a1e'); r(c, X + 12, Y - 19, 4, 3, '#f8a030'); r(c, X + 13, Y - 20, 2, 1, '#ffe080');
  },
  'mesa-vela': (c, X, Y) => {
    // a mesa de leitura com o livro aberto e a vela (como embaixo da janela das estantes)
    r(c, X, Y + 5, PX, 7, '#5a3a20'); r(c, X, Y + 5, PX, 2, '#7a5030');
    r(c, X + 2, Y + 3, 9, 4, '#f0e8d0'); r(c, X + 6, Y + 3, 1, 4, '#c8b890');
    r(c, X + 12, Y, 2, 5, '#f0ece0'); r(c, X + 12, Y - 2, 2, 2, '#f8d060');
    r(c, X + 1, Y + 12, 2, 4, '#2a1a0e'); r(c, X + 13, Y + 12, 2, 4, '#2a1a0e');
  },
  // ---- o pergaminheiro
  'peles-esticadas': (c, X, Y) => {
    r(c, X + 1, Y, 14, 2, '#6a4424'); r(c, X + 1, Y, 2, 15, '#6a4424'); r(c, X + 13, Y, 2, 15, '#6a4424');
    r(c, X + 3, Y + 2, 10, 11, '#e8d8b0');
    r(c, X + 5, Y + 5, 6, 1, '#c8b890');
  },
  'mesa-raspar': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#6a4424'); r(c, X, Y + 5, PX, 2, '#8a6a3a');
    r(c, X + 2, Y + 3, 9, 4, '#e8d8b0'); r(c, X + 4, Y + 4, 4, 1, '#a89878'); // a palavra antiga aparecendo
    r(c, X + 12, Y + 3, 3, 2, '#8a8a92'); // a faca de raspar
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  // ---- as termas de Agripa
  'tanque-frio': (c, X, Y) => {
    r(c, X - 1, Y + 3, PX + 2, 12, '#e4e0d4'); r(c, X, Y + 4, PX, 8, '#3a7a9a');
    r(c, X + 2, Y + 6, 4, 1, '#7ab0d0'); r(c, X + 9, Y + 9, 5, 1, '#7ab0d0');
  },
  'banco-suor': (c, X, Y) => {
    r(c, X, Y + 7, PX, 5, '#c8bca4'); r(c, X, Y + 7, PX, 1, '#e0d6c0');
    r(c, X + 2, Y + 12, 3, 3, '#a89a84'); r(c, X + 11, Y + 12, 3, 3, '#a89a84');
    for (let k = 0; k < 3; k++) r(c, X + 3 + k * 4, Y + 2 - k, 3, 3, `rgba(240,240,250,${0.45 - k * 0.1})`);
  },
  estrigil: (c, X, Y) => {
    r(c, X + 4, Y + 8, 8, 6, '#d8ccb0');
    r(c, X + 5, Y + 4, 2, 6, '#b8843a'); r(c, X + 5, Y + 3, 6, 2, '#b8843a'); r(c, X + 10, Y + 4, 2, 4, '#b8843a');
    r(c, X + 2, Y + 12, 4, 3, '#c8a840'); // o frasco de óleo
  },
  // ---- o arqueiro
  'arcos-parede': (c, X, Y) => {
    r(c, X, Y, PX, 1, '#3a2a1a');
    for (let k = 0; k < 3; k++) {
      for (let y = 0; y < 12; y++) r(c, X + 2 + k * 5 + Math.round(Math.sin((y / 11) * Math.PI) * 2), Y + 1 + y, 1, 1, '#6a4424');
      r(c, X + 2 + k * 5, Y + 1, 1, 12, '#e8e0c8');
    }
  },
  aljavas: (c, X, Y) => {
    for (let k = 0; k < 2; k++) {
      r(c, X + 2 + k * 7, Y + 4, 5, 11, '#7a4a24');
      for (let f = 0; f < 3; f++) r(c, X + 2 + k * 7 + f * 2, Y + 1, 1, 4, f % 2 ? '#e8e0c8' : '#a42a2a');
    }
  },
  'mesa-flechas': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#7a5a34'); r(c, X, Y + 5, PX, 2, '#9a7a4a');
    for (let k = 0; k < 4; k++) r(c, X + 2, Y + 3 + k, 12, 1, '#c8a868');
    r(c, X + 12, Y + 2, 3, 3, '#e8e0c8'); // as penas
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  // ---- o tinteiro
  'caldeirao-tinta': (c, X, Y) => {
    r(c, X + 2, Y + 6, 12, 8, '#2a2a30'); r(c, X + 1, Y + 5, 14, 2, '#3a3a42');
    r(c, X + 3, Y + 6, 10, 2, '#0e0e14');
    r(c, X + 4, Y + 14, 8, 2, '#e8762a');
    r(c, X + 6, Y + 1, 4, 4, 'rgba(60,60,70,0.45)');
  },
  'prateleira-tinteiros': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#5a4a3a');
    for (let f = 0; f < 3; f++) { r(c, X, Y + 4 + f * 5, PX, 1, '#3a2a1a'); for (let k = 0; k < 4; k++) { r(c, X + 1 + k * 4, Y + 1 + f * 5, 3, 3, '#7a7a8a'); r(c, X + 2 + k * 4, Y + 1 + f * 5, 1, 1, '#1a1a24'); } }
  },
  'pilao-fuligem': (c, X, Y) => {
    r(c, X + 3, Y + 8, 10, 7, '#6a6a72'); r(c, X + 4, Y + 8, 8, 2, '#1a1a24');
    r(c, X + 9, Y + 1, 3, 9, '#6a4424');
    r(c, X + 1, Y + 14, 14, 2, 'rgba(20,20,30,0.4)');
  },
  // ---- as lentes do Pólio
  'roda-polir': (c, X, Y) => {
    r(c, X + 1, Y + 9, 14, 6, '#6a4424');
    r(c, X + 3, Y + 4, 10, 6, '#8a8a92'); r(c, X + 4, Y + 5, 8, 4, '#a8a8b0');
    r(c, X + 7, Y + 2, 2, 3, '#5a3a1e');
    r(c, X + 6, Y + 6, 4, 1, 'rgba(168,208,232,0.8)');
  },
  'lentes-prateleira': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#6a5440');
    for (let f = 0; f < 3; f++) { r(c, X, Y + 4 + f * 5, PX, 1, '#3a2a1a'); for (let k = 0; k < 3; k++) { r(c, X + 1 + k * 5, Y + 1 + f * 5, 4, 3, 'rgba(168,208,232,0.75)'); r(c, X + 2 + k * 5, Y + 1 + f * 5, 1, 1, '#f8fcff'); } }
  },
  'bancada-lentes': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#7a5a34'); r(c, X, Y + 5, PX, 2, '#9a7a4a');
    r(c, X + 2, Y + 3, 4, 3, 'rgba(168,208,232,0.8)'); r(c, X + 8, Y + 4, 5, 2, '#e8dcb0'); // a areia fina
    r(c, X + 1, Y + 12, 2, 4, '#3a2010'); r(c, X + 13, Y + 12, 2, 4, '#3a2010');
  },
  // ---- o Observatório
  'telescopio-grande': (c, X, Y) => {
    r(c, X + 2, Y + 12, 12, 4, '#5a4a3a');
    r(c, X + 6, Y + 4, 4, 9, '#6a5a4a');
    for (let k = 0; k < 8; k++) r(c, X - 2 + k * 2, Y + 4 - k, 6, 4, k % 3 === 0 ? '#c8a040' : '#b8843a');
    r(c, X + 12, Y - 5, 5, 5, '#2a2440'); // a boca, apontada para o céu
  },
  'globo-celeste': (c, X, Y) => {
    r(c, X + 6, Y + 10, 4, 5, '#6a4424'); r(c, X + 3, Y + 14, 10, 2, '#6a4424');
    r(c, X + 2, Y + 1, 12, 10, '#1e2a4a');
    for (let k = 0; k < 6; k++) r(c, X + 3 + Math.floor(sorte(X, k, 410) * 10), Y + 2 + Math.floor(sorte(k, X, 411) * 8), 1, 1, '#f8e070');
    r(c, X + 1, Y + 5, 14, 1, '#c8a040');
  },
  'mesa-calculos': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#5a4a6a'); r(c, X, Y + 5, PX, 2, '#7a6a8a');
    r(c, X + 2, Y + 3, 8, 4, '#f0e8d0');
    for (let k = 0; k < 3; k++) r(c, X + 3, Y + 4 + k, 6, 1, k % 2 ? '#3a3a6a' : '#6a3a3a');
    r(c, X + 11, Y + 3, 3, 3, '#c8a040'); // o astrolábio
    r(c, X + 1, Y + 12, 2, 4, '#2a2030'); r(c, X + 13, Y + 12, 2, 4, '#2a2030');
  },
  'ampulheta-grande': (c, X, Y) => {
    r(c, X + 3, Y + 1, 10, 2, '#6a4424'); r(c, X + 3, Y + 13, 10, 2, '#6a4424');
    r(c, X + 4, Y + 3, 8, 4, 'rgba(200,220,240,0.5)'); r(c, X + 7, Y + 7, 2, 2, 'rgba(200,220,240,0.5)'); r(c, X + 4, Y + 9, 8, 4, 'rgba(200,220,240,0.5)');
    r(c, X + 5, Y + 5, 6, 2, '#e8c870'); r(c, X + 7, Y + 7, 2, 3, '#e8c870'); r(c, X + 5, Y + 11, 6, 2, '#e8c870');
  },
  'escada-cupula': (c, X, Y) => {
    for (let k = 0; k < 7; k++) r(c, X + 2 + (k % 2) * 4, Y + 13 - k * 3, 10, 2, '#8a8a92');
    r(c, X + 1, Y - 8, 1, 23, '#5a5a62'); r(c, X + 14, Y - 8, 1, 23, '#5a5a62');
  },
  // ---- o Arquivo das Catacumbas igual à cena dos atos
  'arquivo-gaveteiro': (c, X, Y) => {
    // o gaveteiro de latão até o teto, com as gavetinhas e as etiquetas
    r(c, X, Y - 14, PX, 29, '#6a4a20'); r(c, X + 1, Y - 13, 14, 27, '#8a6a30');
    for (let f = 0; f < 9; f++) for (let k = 0; k < 4; k++) { r(c, X + 2 + k * 3, Y - 12 + f * 3, 2, 2, '#c8a050'); r(c, X + 2 + k * 3, Y - 12 + f * 3, 2, 1, '#e8c070'); }
    r(c, X + 4, Y - 3, 3, 1, '#f0e8d0'); // uma gaveta aberta com papel
  },
  'escada-arquivo': (c, X, Y) => {
    MOVEIS['arquivo-gaveteiro']!(c, X, Y);
    r(c, X + 2, Y - 16, 2, 32, '#8a5a2a'); r(c, X + 11, Y - 16, 2, 32, '#8a5a2a');
    for (let k = 0; k < 8; k++) r(c, X + 2, Y - 14 + k * 4, 11, 1, '#a8743a');
  },
  'maquina-olho': (c, X, Y) => {
    // a máquina do Arquivo: a caixa de latão, os dois canos para cima, a engrenagem e o olho roxo que brilha
    r(c, X + 2, Y - 30, 2, 16, '#a8843a'); r(c, X + 12, Y - 30, 2, 16, '#a8843a');
    r(c, X - 4, Y - 16, 24, 30, '#8a6a30'); r(c, X - 3, Y - 15, 22, 2, '#c8a050');
    for (let yy = -8; yy <= 8; yy++) { const meia = Math.round(Math.sqrt(64 - yy * yy)); r(c, X + 8 - meia, Y - 4 + yy, meia * 2, 1, Math.abs(yy) > 6 ? '#c8a050' : '#5a2a8a'); }
    for (let yy = -5; yy <= 5; yy++) { const meia = Math.round(Math.sqrt(25 - yy * yy)); r(c, X + 8 - meia, Y - 4 + yy, meia * 2, 1, '#8a4ad8'); }
    r(c, X + 6, Y - 6, 4, 4, '#d8b0ff'); r(c, X + 7, Y - 5, 2, 2, '#ffffff');
    r(c, X - 8, Y - 18, 32, 30, 'rgba(138,74,216,0.12)'); // o brilho roxo
    for (let a = 0; a < 12; a++) { const t = (a / 12) * Math.PI * 2; r(c, X - 2 + Math.round(Math.cos(t) * 5), Y - 10 + Math.round(Math.sin(t) * 5), 2, 2, '#c8a050'); }
    r(c, X - 2, Y + 8, 20, 4, '#5a4020'); r(c, X + 1, Y + 9, 2, 2, '#e8762a'); r(c, X + 5, Y + 9, 2, 2, '#4ac86a'); r(c, X + 9, Y + 9, 2, 2, '#e8c040'); // as luzinhas
  },
  // ---- o Oráculo igual à cena dos atos
  'painel-sol': (c, X, Y) => {
    // o painel do Sol, de pedrinhas, na moldura dourada (dois quadradinhos: só o primeiro desenha)
    if (Math.round(X / PX) % 2 !== 1) return;
    r(c, X - 2, Y - 22, 36, 32, '#c8a040'); r(c, X, Y - 20, 32, 28, '#1e2a4a');
    for (let k = 0; k < 10; k++) r(c, X + 1 + Math.floor(sorte(k, 3, 450) * 30), Y - 19 + Math.floor(sorte(k, 4, 451) * 26), 1, 1, '#8aa0d0');
    for (let a = 0; a < 12; a++) { const t = (a / 12) * Math.PI * 2; for (let d = 8; d < 13; d++) r(c, X + 16 + Math.round(Math.cos(t) * d), Y - 6 + Math.round(Math.sin(t) * d), 1, 1, '#e8bc40'); }
    for (let yy = -6; yy <= 6; yy++) { const meia = Math.round(Math.sqrt(36 - yy * yy)); r(c, X + 16 - meia, Y - 6 + yy, meia * 2, 1, (yy + 6) % 3 ? '#f2c14e' : '#f8e070'); }
  },
  'painel-lua': (c, X, Y) => {
    // o painel pequeno com a lua crescente
    r(c, X, Y - 16, PX, 16, '#c8a040'); r(c, X + 1, Y - 15, 14, 14, '#1e2a4a');
    for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) if (xx * xx + yy * yy <= 25 && (xx - 3) * (xx - 3) + (yy + 1) * (yy + 1) > 16) r(c, X + 7 + xx, Y - 8 + yy, 1, 1, '#e8dcb8');
    r(c, X + 12, Y - 13, 1, 1, '#f8f0c8'); r(c, X + 3, Y - 4, 1, 1, '#f8f0c8');
  },
  'lampada-bronze': (c, X, Y) => {
    // a lâmpada de bronze pendurada pela corrente (leva a luz de uma para a outra)
    for (let k = 0; k < 8; k++) r(c, X + 7, Y - 30 + k * 3, 2, 2, '#8a7a5a');
    r(c, X + 4, Y - 6, 8, 2, '#8a6a2a');
    for (let yy = 0; yy < 10; yy++) { const meia = Math.round(Math.sqrt(25 - (yy - 5) * (yy - 5)) + 1); r(c, X + 8 - meia, Y - 4 + yy, meia * 2, 1, yy < 4 ? '#e8bc70' : '#c8903a'); }
    r(c, X + 5, Y - 2, 2, 2, '#fff0c0');
    r(c, X + 7, Y + 8, 2, 8, 'rgba(255,240,192,0.25)'); // a luz que desce
  },
  'nicho-anfora': (c, X, Y) => {
    // o nicho em arco na parede, com a ânfora de barro
    r(c, X + 2, Y - 12, 12, 26, '#1a1210'); r(c, X + 4, Y - 14, 8, 2, '#1a1210');
    r(c, X + 5, Y - 2, 6, 12, '#a85a2a'); r(c, X + 6, Y - 4, 4, 2, '#8a4a20'); r(c, X + 5, Y + 2, 6, 1, '#d8a040');
  },
  'coluna-escura': (c, X, Y) => {
    r(c, X + 2, Y - 18, 12, 3, '#5a4a4a'); r(c, X + 4, Y - 15, 8, 28, '#4a3c3c'); r(c, X + 5, Y - 15, 1, 28, '#6a5a5a');
    r(c, X + 2, Y + 13, 12, 3, '#5a4a4a');
  },
  'tripe-fumaca': (c, X, Y) => {
    // o tripé de madeira com a bacia, a fumaça subindo e as velas em volta
    r(c, X + 3, Y - 2, 2, 18, '#6a4424'); r(c, X + 11, Y - 2, 2, 18, '#6a4424'); r(c, X + 7, Y, 2, 16, '#5a3a1e');
    r(c, X + 1, Y - 4, 14, 4, '#8a6a3a'); r(c, X + 2, Y - 5, 12, 1, '#c8a040'); r(c, X + 10, Y - 6, 3, 2, '#4a7a34');
    for (let k = 0; k < 5; k++) r(c, X + 3 + ((k * 5) % 9), Y - 12 - k * 5, 6, 5, `rgba(200,200,210,${0.45 - k * 0.07})`);
  },
  'velas-chao': (c, X, Y) => {
    // as velas acesas no chão
    for (const [dx, dy] of [[2, 6], [7, 9], [12, 5], [10, 12]] as const) { r(c, X + dx, Y + dy, 2, 5, '#f0ece0'); r(c, X + dx, Y + dy - 2, 2, 2, '#f8d060'); }
    r(c, X, Y + 2, PX, 14, 'rgba(248,208,96,0.12)');
  },
  // ---- a Forja do Ludus igual à cena dos atos
  'forno-pedra': (c, X, Y) => {
    // o forno de pedra com a chaminé e o fogo aceso (dois quadradinhos: só o primeiro desenha)
    if (Math.round(X / PX) % 2 !== 1) return;
    r(c, X + 8, Y - 30, 16, 14, '#5a5048'); r(c, X + 10, Y - 30, 12, 2, '#6a6058'); // a chaminé
    for (let yy = 0; yy < 30; yy++) { const meia = Math.round(14 + Math.min(yy, 14) * 0.6); r(c, X + 16 - meia, Y - 16 + yy, meia * 2, 1, yy % 5 === 0 ? '#5a5048' : '#7a7068'); }
    r(c, X + 6, Y - 2, 20, 16, '#1a0e08');
    r(c, X + 8, Y + 4, 16, 10, '#c8501a'); r(c, X + 10, Y + 6, 12, 8, '#f2a03a'); r(c, X + 13, Y + 8, 6, 6, '#f8e070'); // o fogo
    r(c, X + 4, Y + 14, 24, 2, '#4a4038');
    r(c, X + 2, Y - 6, 28, 22, 'rgba(242,140,58,0.12)'); // o brilho do fogo
  },
  'escudo-redondo': (c, X, Y) => {
    // o escudo redondo pendurado, vermelho com o centro de bronze
    for (let yy = -6; yy <= 6; yy++) { const meia = Math.round(Math.sqrt(36 - yy * yy)); r(c, X + 8 - meia, Y + 2 + yy, meia * 2, 1, Math.abs(yy) > 4 ? '#c8a040' : '#a42a2a'); }
    r(c, X + 6, Y, 4, 4, '#c8a040'); r(c, X + 7, Y + 1, 2, 2, '#8a6a2a');
  },
  'porta-arco-forja': (c, X, Y) => {
    // o portão em arco que dá para o pátio (escuro lá dentro)
    r(c, X + 1, Y - 10, 14, 26, '#3a2a20');
    r(c, X + 3, Y - 6, 10, 21, '#0e0a08'); r(c, X + 4, Y - 8, 8, 2, '#0e0a08'); r(c, X + 6, Y - 9, 4, 1, '#0e0a08');
    r(c, X + 5, Y + 2, 6, 13, '#1a2030');
  },
  // ---- o Cofre do Cobrador igual à cena dos atos
  'porta-cofre': (c, X, Y) => {
    // a porta redonda do cofre, de ouro, com os raios, os pinos e o olho no meio (ocupa três quadradinhos:
    // só o do meio desenha)
    if (Math.round(X / PX) % 3 !== 2) return;
    const cx = X + 8;
    const cy = Y - 4;
    for (let yy = -22; yy <= 22; yy++) {
      const meia = Math.round(Math.sqrt(22 * 22 - yy * yy));
      r(c, cx - meia, cy + yy, meia * 2, 1, Math.abs(yy) > 19 || meia > 20 ? '#8a6a1a' : '#d8a830');
    }
    for (let yy = -15; yy <= 15; yy++) { const meia = Math.round(Math.sqrt(15 * 15 - yy * yy)); r(c, cx - meia, cy + yy, meia * 2, 1, '#e8bc40'); }
    for (let k = 0; k < 8; k++) { const t = (k / 8) * Math.PI * 2; for (let d = 6; d < 20; d += 2) r(c, cx + Math.round(Math.cos(t) * d) - 1, cy + Math.round(Math.sin(t) * d) - 1, 2, 2, '#a8801a'); }
    for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2; r(c, cx + Math.round(Math.cos(t) * 19) - 1, cy + Math.round(Math.sin(t) * 19) - 1, 3, 3, '#6a4a10'); }
    r(c, cx - 6, cy - 4, 12, 8, '#f0e8d0'); r(c, cx - 3, cy - 3, 6, 6, '#3a2a1a'); r(c, cx - 1, cy - 1, 2, 2, '#f0e8d0'); // o olho
    r(c, cx + 20, cy - 4, 4, 8, '#8a6a1a'); // a dobradiça
  },
  abaco: (c, X, Y) => {
    // o ábaco pendurado na parede, com as contas vermelhas e brancas
    r(c, X, Y - 6, PX, 14, '#3a2414'); r(c, X + 1, Y - 5, 14, 12, '#2a1a0e');
    for (let f = 0; f < 4; f++) { r(c, X + 1, Y - 3 + f * 3, 14, 1, '#8a7a5a'); for (let k = 0; k < 5; k++) r(c, X + 2 + ((k + f * 2) % 7) * 2, Y - 4 + f * 3, 2, 2, k % 2 ? '#e8dcc0' : '#c83a3a'); }
    r(c, X + 2, Y + 8, 12, 7, '#4a3020'); // a caixa embaixo
  },
  'engrenagens-parede': (c, X, Y) => {
    // as engrenagens de latão na parede (a máquina que conta sozinha)
    const roda = (cx: number, cy: number, raio: number, cor: string) => {
      for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; r(c, cx + Math.round(Math.cos(t) * raio) - 1, cy + Math.round(Math.sin(t) * raio) - 1, 3, 3, cor); }
      r(c, cx - raio + 2, cy - 1, raio * 2 - 3, 2, cor); r(c, cx - 1, cy - raio + 2, 2, raio * 2 - 3, cor); r(c, cx - 1, cy - 1, 3, 3, '#3a2a1a');
    };
    roda(X + 6, Y - 2, 6, '#c8a040'); roda(X + 12, Y + 6, 4, '#a8843a'); roda(X + 4, Y + 10, 3, '#d8b050');
  },
  'balanca-ouro': (c, X, Y) => {
    // a mesa com a balança de dois pratos e os livros de contas
    r(c, X - 2, Y + 6, PX + 4, 6, '#4a2a14'); r(c, X - 2, Y + 6, PX + 4, 2, '#6a4020'); r(c, X, Y + 12, 2, 4, '#2a1a0a'); r(c, X + 14, Y + 12, 2, 4, '#2a1a0a');
    r(c, X + 7, Y - 8, 2, 14, '#c8a040'); r(c, X + 1, Y - 8, 14, 1, '#c8a040');
    r(c, X + 1, Y - 7, 1, 6, '#8a7a4a'); r(c, X + 14, Y - 7, 1, 4, '#8a7a4a');
    r(c, X - 1, Y - 1, 5, 2, '#d8b040'); r(c, X + 12, Y - 3, 5, 2, '#d8b040'); r(c, X + 13, Y - 4, 3, 1, '#f2c14e'); // o prato que pesa mais
    r(c, X + 4, Y + 3, 8, 3, '#e8dcc0'); r(c, X + 4, Y + 3, 8, 1, '#8a3a2a');
  },
  'pilha-ouro': (c, X, Y) => {
    // o monte de moedas de ouro no chão
    for (let k = 0; k < 6; k++) r(c, X + 1 + k, Y + 14 - k * 2, 14 - k * 2, 2, k % 2 ? '#e8bc40' : '#d8a830');
    r(c, X + 6, Y + 3, 4, 1, '#f8e070'); r(c, X + 3, Y + 9, 2, 1, '#f8e070'); r(c, X + 11, Y + 11, 2, 1, '#f8e070');
    r(c, X - 2, Y + 14, 2, 1, '#d8a830'); r(c, X + 17, Y + 13, 2, 1, '#d8a830'); // moedas que rolaram
  },
  'estante-contas': (c, X, Y) => {
    // a estante dos livros de contas, todos iguais, com o ano na lombada
    r(c, X, Y - 12, PX, 27, '#3a2414'); r(c, X + 1, Y - 11, 14, 25, '#4a3020');
    for (let f = 0; f < 4; f++) {
      r(c, X + 1, Y - 5 + f * 6, 14, 1, '#2a1a0e');
      for (let k = 0; k < 6; k++) { r(c, X + 2 + k * 2, Y - 10 + f * 6, 2, 5, escolhe(['#3a6a3a', '#2a4a7a', '#8a2a2a'], sorte(X + f, 0, 430))); r(c, X + 2 + k * 2, Y - 8 + f * 6, 2, 1, '#c8a040'); }
    }
  },
  // ---- o Observatório igual à cena dos atos (as cartas na parede, o planetário, o telescópio dourado)
  'carta-constelacao': (c, X, Y0) => {
    // pendurado na parede do fundo: desenhado mais embaixo, para a parede não esconder
    const Y = Y0 + 9;
    // a carta de pergaminho pendurada na parede de tijolo azul, com uma constelação ligada por linhas
    r(c, X, Y0 - 3, PX, 19, '#2a3458'); for (let f = 0; f < 4; f++) r(c, X, Y0 + f * 5, PX, 1, '#222a48');
    r(c, X + 2, Y - 9, 12, 15, '#e8dcb8'); r(c, X + 2, Y - 9, 12, 1, '#c8b890'); r(c, X + 2, Y + 5, 12, 1, '#a89870');
    const k0 = sorte(X, Y, 420) < 0.5;
    const pts: [number, number][] = k0 ? [[4, -6], [7, -3], [10, -5], [9, 1], [5, 2]] : [[4, -2], [6, -7], [9, -4], [11, -8], [8, 2]];
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i]!; const [c2, d] = pts[i + 1]!; for (let t = 0; t <= 4; t++) r(c, X + Math.round(a + (c2 - a) * t / 4), Y + Math.round(b + (d - b) * t / 4), 1, 1, '#3a4a7a'); }
    for (const [a, b] of pts) r(c, X + a - 1, Y + b - 1, 2, 2, '#1e2a4a');
  },
  'astrolabio-parede': (c, X, Y0) => {
    // pendurado na parede do fundo: desenhado mais embaixo, para a parede não esconder
    const Y = Y0 + 9;
    // o mapa redondo do céu, com a cruz e o anel de latão (o da esquerda na cena)
    r(c, X, Y0 - 3, PX, 19, '#2a3458'); for (let f = 0; f < 4; f++) r(c, X, Y0 + f * 5, PX, 1, '#222a48');
    for (let a = 0; a < 24; a++) r(c, X + 8 + Math.round(Math.cos(a / 24 * Math.PI * 2) * 7) - 1, Y - 2 + Math.round(Math.sin(a / 24 * Math.PI * 2) * 7) - 1, 2, 2, '#c8a040');
    r(c, X + 3, Y - 7, 10, 10, '#e8dcb8'); r(c, X + 2, Y - 5, 12, 6, '#e8dcb8');
    r(c, X + 7, Y - 8, 2, 12, '#3a4a7a'); r(c, X + 2, Y - 3, 12, 2, '#3a4a7a'); r(c, X + 6, Y - 4, 4, 4, '#c8a040');
  },
  'estante-astro': (c, X, Y) => {
    // a estante baixa com os livros grossos, os potes e a vela em cima
    r(c, X, Y - 4, PX, 19, '#3a2414'); r(c, X + 1, Y - 3, 14, 17, '#5a3a20');
    for (let f = 0; f < 3; f++) {
      r(c, X + 1, Y + 1 + f * 5, 14, 1, '#2a1a0e');
      for (let k = 0; k < 4; k++) r(c, X + 2 + k * 3, Y - 3 + f * 5, 2, 4, escolhe(['#e8dcc0', '#3a4a7a', '#c8a040', '#8a3a3a', '#d8d0c0'], sorte(X + k, f, 421)));
    }
    r(c, X + 12, Y - 9, 2, 5, '#f0ece0'); r(c, X + 12, Y - 11, 2, 2, '#f8d060');
  },
  'janela-noite': (c, X, Y) => {
    // a janela com o céu de noite e as estrelas (o canto de cima da cena)
    r(c, X, Y - 2, PX, 18, '#2a3458');
    r(c, X + 2, Y, 12, 13, '#0e1430'); r(c, X + 7, Y, 2, 13, '#c8a040'); r(c, X + 2, Y + 6, 12, 1, '#c8a040');
    for (let k = 0; k < 6; k++) r(c, X + 3 + Math.floor(sorte(X, k, 422) * 10), Y + 1 + Math.floor(sorte(k, X, 423) * 11), 1, 1, '#f8f0c8');
    r(c, X + 1, Y + 13, 14, 2, '#c8a040');
  },

  planetario: (c, X, Y) => {
    // o planetário de latão: os anéis gravados no chão em volta, o pé e as órbitas com o Sol no meio
    for (let a = 0; a < 48; a++) {
      const t = a / 48 * Math.PI * 2;
      r(c, X + 8 + Math.round(Math.cos(t) * 28), Y + 12 + Math.round(Math.sin(t) * 7), 2, 2, '#c8a040');
      if (a % 2 === 0) r(c, X + 8 + Math.round(Math.cos(t) * 18), Y + 12 + Math.round(Math.sin(t) * 4), 2, 1, '#a8843a');
    }
    r(c, X + 7, Y - 2, 2, 15, '#8a6a3a'); r(c, X + 4, Y + 12, 8, 3, '#8a6a3a');
    for (let a = 0; a < 30; a++) { const t = a / 30 * Math.PI * 2; r(c, X + 8 + Math.round(Math.cos(t) * 12), Y - 6 + Math.round(Math.sin(t) * 3), 1, 1, '#d8b050'); }
    for (let a = 0; a < 20; a++) { const t = a / 20 * Math.PI * 2; r(c, X + 8 + Math.round(Math.cos(t) * 7), Y - 6 + Math.round(Math.sin(t) * 2), 1, 1, '#d8b050'); }
    r(c, X + 6, Y - 8, 4, 4, '#f8c040'); r(c, X + 7, Y - 9, 2, 1, '#ffe080'); // o Sol
    r(c, X - 4, Y - 7, 3, 3, '#6a9ac8'); r(c, X + 18, Y - 6, 2, 2, '#c85a3a'); r(c, X + 13, Y - 8, 2, 2, '#e8dcb0'); // os planetas
  },
  'telescopio-dourado': (c, X, Y) => {
    // o telescópio grande de latão em cima das engrenagens, apontado para a fresta da cúpula
    r(c, X + 1, Y + 8, 14, 8, '#5a4a3a'); r(c, X + 1, Y + 8, 14, 2, '#7a6a5a');
    for (let a = 0; a < 16; a++) r(c, X + 10 + Math.round(Math.cos(a / 16 * Math.PI * 2) * 4), Y + 6 + Math.round(Math.sin(a / 16 * Math.PI * 2) * 4), 2, 2, '#b8843a');
    r(c, X + 10, Y + 6, 2, 2, '#5a4a3a');
    for (let k = 0; k < 12; k++) r(c, X - 8 + k * 2, Y + 6 - k * 2, 5, 5, k % 4 === 0 ? '#e8c060' : '#c8a040');
    r(c, X - 10, Y + 6, 4, 6, '#8a6a3a'); // a ocular
    r(c, X + 14, Y - 20, 6, 6, '#e8c060'); r(c, X + 15, Y - 19, 4, 4, '#1e2a4a'); // a boca
  },
  castical: (c, X, Y) => {
    // o castiçal alto de pé, com a vela acesa
    r(c, X + 4, Y + 13, 8, 3, '#8a6a3a'); r(c, X + 7, Y - 4, 2, 17, '#c8a040'); r(c, X + 5, Y - 5, 6, 2, '#c8a040');
    r(c, X + 7, Y - 10, 2, 5, '#f0ece0'); r(c, X + 7, Y - 13, 2, 3, '#f8d060'); r(c, X + 4, Y - 15, 8, 8, 'rgba(248,208,96,0.18)');
  },
  'mesa-astronomo': (c, X, Y) => {
    // a mesinha com as velas, a pena e o papel dos cálculos
    r(c, X + 1, Y + 5, 14, 7, '#4a2e18'); r(c, X + 1, Y + 5, 14, 2, '#6a4424');
    r(c, X + 3, Y + 3, 6, 4, '#e8dcb8'); r(c, X + 4, Y + 4, 4, 1, '#3a4a7a');
    for (let k = 0; k < 2; k++) { r(c, X + 10 + k * 3, Y - 1 + k, 2, 5, '#f0ece0'); r(c, X + 10 + k * 3, Y - 3 + k, 2, 2, '#f8d060'); }
    r(c, X + 2, Y + 12, 2, 4, '#2a1a0e'); r(c, X + 12, Y + 12, 2, 4, '#2a1a0e');
  },
  // ---- a casa da Lumen
  'cama-lumen': (c, X, Y) => {
    r(c, X, Y + 6, PX, 7, '#5a4a6a'); r(c, X + 1, Y + 6, 14, 3, '#7a6a9a');
    r(c, X + 1, Y + 5, 4, 3, '#e4dccc');
    for (let k = 0; k < 3; k++) r(c, X + 6 + k * 3, Y + 7, 1, 1, '#f8e070');
    r(c, X + 1, Y + 13, 2, 3, '#2a2030'); r(c, X + 13, Y + 13, 2, 3, '#2a2030');
  },
  'estante-cadernos': (c, X, Y) => {
    r(c, X, Y, PX, 15, '#5a4a6a');
    for (let f = 0; f < 3; f++) { r(c, X, Y + 4 + f * 5, PX, 1, '#2a2030'); for (let k = 0; k < 5; k++) r(c, X + 1 + k * 3, Y + 1 + f * 5, 2, 3, escolhe(['#e4dccc', '#3a4a7a', '#c8c0e0'], sorte(X + k, f, 412))); }
  },
  'lampada-azul': (c, X, Y) => {
    r(c, X + 4, Y + 10, 8, 5, '#5a4a6a');
    r(c, X + 6, Y + 6, 4, 4, '#6ab0ff'); r(c, X + 7, Y + 4, 2, 2, '#c8e4ff');
    r(c, X + 3, Y + 3, 10, 10, 'rgba(106,176,255,0.18)');
  },
  // ---- os mapas do céu
  'mapa-estrelas': (c, X, Y) => {
    r(c, X, Y, PX, 14, '#1e2a4a'); r(c, X, Y + 13, PX, 1, '#c8a040');
    for (let k = 0; k < 7; k++) r(c, X + 1 + Math.floor(sorte(X, k, 413) * 13), Y + 1 + Math.floor(sorte(k, X, 414) * 11), 1, 1, '#f8e070');
    r(c, X + 4, Y + 5, 5, 1, '#6a7a9a'); r(c, X + 8, Y + 5, 1, 4, '#6a7a9a');
  },
  compassos: (c, X, Y) => {
    r(c, X, Y, PX, 1, '#3a2a1a');
    for (let k = 0; k < 3; k++) { r(c, X + 2 + k * 5, Y + 1, 2, 2, '#c8a040'); r(c, X + 2 + k * 5, Y + 3, 1, 9 - k, '#c8a040'); r(c, X + 3 + k * 5, Y + 3, 1, 9 - k, '#c8a040'); }
  },
  'mesa-desenho-ceu': (c, X, Y) => {
    r(c, X, Y + 5, PX, 7, '#3a3a5a'); r(c, X, Y + 5, PX, 2, '#5a5a7a');
    r(c, X + 2, Y + 3, 11, 5, '#1e2a4a');
    r(c, X + 4, Y + 4, 1, 1, '#f8e070'); r(c, X + 6, Y + 5, 1, 1, '#f8e070'); r(c, X + 8, Y + 4, 1, 1, '#f8e070'); // as três estrelas
    r(c, X + 1, Y + 12, 2, 4, '#1a1a2a'); r(c, X + 13, Y + 12, 2, 4, '#1a1a2a');
  },
  'jarros-oleo': (c, X, Y) => {
    r(c, X + 1, Y + 6, 5, 8, '#c8a840'); r(c, X + 2, Y + 4, 3, 2, '#8a7a30');
    r(c, X + 7, Y + 8, 4, 6, '#b8a040'); r(c, X + 8, Y + 6, 2, 2, '#8a7a30');
    r(c, X + 12, Y + 9, 3, 5, '#d8c060');
    r(c, X + 2, Y + 7, 1, 5, '#e8d880');
  },
};

function tina(c: Ctx, X: number, Y: number, cor: string) {
  r(c, X + 1, Y + 3, 14, 12, '#6a4a2a');
  r(c, X + 1, Y + 6, 14, 1, '#3a3a3a');
  r(c, X + 2, Y + 3, 12, 4, cor);
  r(c, X + 4, Y + 4, 3, 1, tom(cor, 0.3));
}

export function movelDaCasa(c: Ctx, tipo: TipoMovel, X: number, Y: number) {
  const proprio = MOVEIS[tipo];
  if (proprio) return proprio(c, X, Y);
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
  } else if (tipo === 'estante') {
    // a estante da Lívia: livros de todas as cores, apertados (10/12/2026, o Lucas: estante sem cortina)
    r(c, X, Y, PX, 15, '#5a3418');
    for (let f = 0; f < 2; f++) {
      r(c, X + 1, Y + 7 + f * 7, 14, 1, '#3a2010');
      for (let k = 0; k < 5; k++) r(c, X + 2 + k * 3, Y + 2 + f * 7, 2, 5 - (k % 2), escolhe(['#8a3a2a', '#3a5a8a', '#c8b890', '#4a7a3a', '#a8743a'], sorte(X + k, f, 6)));
    }
  } else if (tipo === 'cama') {
    // a cama: palha, um lençol remendado e o travesseiro
    r(c, X + 1, Y + 1, 14, 14, '#6a4020');
    r(c, X + 2, Y + 2, 12, 12, '#d8c8a0');
    r(c, X + 3, Y + 2, 10, 4, '#f0e8d4');
    r(c, X + 4, Y + 9, 4, 3, '#a85a4a');
  } else if (tipo === 'escrivaninha') {
    // a escrivaninha: a lamparina, o tinteiro e uma carta pela metade
    r(c, X + 1, Y + 4, 14, 8, '#7a4a24');
    r(c, X + 1, Y + 4, 14, 2, '#9a6a3a');
    r(c, X + 2, Y + 12, 2, 3, '#4a2a10');
    r(c, X + 12, Y + 12, 2, 3, '#4a2a10');
    r(c, X + 3, Y + 5, 6, 4, '#f0e8d0');
    r(c, X + 4, Y + 6, 4, 1, '#4a3a2a');
    r(c, X + 11, Y + 3, 3, 3, '#1a1a2a');
    r(c, X + 12, Y + 1, 2, 2, '#f2c14e');
  } else if (tipo === 'mesa-oficina') {
    // a bancada do Fio: ferramentas, engrenagens de madeira e um cano pela metade
    r(c, X, Y + 3, PX, 10, '#6a4a2a');
    r(c, X, Y + 3, PX, 2, '#8a6a40');
    r(c, X + 2, Y + 13, 2, 2, '#3a2410');
    r(c, X + 12, Y + 13, 2, 2, '#3a2410');
    r(c, X + 2, Y + 5, 5, 5, '#a8743a');
    r(c, X + 4, Y + 7, 1, 1, '#3a2410');
    r(c, X + 9, Y + 6, 6, 2, '#8a8a90');
    r(c, X + 10, Y + 9, 2, 2, '#c8a040');
  } else if (tipo === 'canos') {
    // os canos que tocam: cada um de um tamanho, amarrados com corda
    for (let k = 0; k < 4; k++) {
      const alto = 8 + ((k * 5 + Y / PX) % 4) * 3;
      r(c, X + 1 + k * 4, Y + 14 - alto, 3, alto, escolhe(['#9a7a4a', '#a88a50', '#8a6a3a'], k / 4));
      r(c, X + 1 + k * 4, Y + 14 - alto, 3, 1, '#2a1e14');
    }
    r(c, X, Y + 9, PX, 1, '#d8c8a0');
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

function canalAlto(c: Ctx, X: number, Y: number, x: number, y: number) {
  // EM CIMA DO AQUEDUTO: a beira de tufo dos dois lados e a água correndo no meio, com reflexo
  r(c, X, Y, PX, PX, '#8a8478');
  for (let k = 0; k < 3; k++) r(c, X + Math.floor(sorte(x, y, k) * 14), Y + (k % 2 ? 13 : 1), 2, 1, '#6e695e');
  r(c, X, Y + 3, PX, 10, '#5a564c');
  r(c, X, Y + 4, PX, 8, '#3a6a8a');
  r(c, X + ((x * 5) % 12), Y + 6, 4, 1, '#7ab0cc');
  r(c, X + ((x * 7 + 6) % 12), Y + 9, 3, 1, '#5a90b0');
  r(c, X, Y + 13, PX, 1, '#6e695e');
  if (x % 3 === 0) r(c, X + 7, Y, 1, 3, '#6e695e');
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
    if (sorte(x, y, 720) < 0.06) {
      // uma tocha presa na parede
      r(c, X + 7, Y + 8, 2, 5, '#4a3020');
      r(c, X + 6, Y + 7, 4, 1, '#2a2a2a');
      r(c, X + 6, Y + 3, 4, 4, '#e8702a');
      r(c, X + 7, Y + 2, 2, 3, '#f8c84a');
      r(c, X + 7, Y + 5, 2, 1, '#fff0b0');
    }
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


// ------------------------------------------------------------------ o esgoto novo (05/12/2026): cada galeria com o seu chão
/** A calçada da Cloaca: blocos grandes de pedra cortada, cinza-amarelados, molhados na beira da água. */
function calcadaEsgoto(c: Ctx, ro: Roma, X: number, Y: number, x: number, y: number) {
  const cor = escolhe(['#77705f', '#6f6858', '#7d7564'], sorte(x >> 1, y, 600));
  r(c, X, Y, PX, PX, cor);
  r(c, X, Y + PX - 1, PX, 1, '#4a463c');
  if ((x + y) % 2 === 0) r(c, X + PX - 1, Y, 1, PX, '#4a463c');
  r(c, X + 1, Y + 1, PX - 3, 1, tom(cor, 0.12));
  const agua = (v: number) => v === BAIXO.CANAL || v === BAIXO.CISTERNA;
  if (agua(ladrilho(ro, 'baixo', x, y + 1))) { r(c, X, Y + PX - 3, PX, 3, '#4e5a4a'); r(c, X, Y + PX - 1, PX, 1, '#2e4a40'); }
  if (agua(ladrilho(ro, 'baixo', x, y - 1))) r(c, X, Y, PX, 2, '#5a6650');
  if (agua(ladrilho(ro, 'baixo', x + 1, y))) r(c, X + PX - 2, Y, 2, PX, '#4e5a4a');
  if (agua(ladrilho(ro, 'baixo', x - 1, y))) r(c, X, Y, 2, PX, '#4e5a4a');
  if (sorte(x, y, 601) < 0.1) r(c, X + 4, Y + 6, 5, 2, '#2e3a36');
}
/** O tijolo das galerias dos bairros, em espinha de peixe, escuro de umidade. */
function tijoloEsgoto(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#4a3428');
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 2; i++) {
      const deitado = (i + j + x + y) % 2 === 0;
      const cor = escolhe(['#6a4434', '#5e3c2e', '#734a38'], sorte(x * 4 + i, y * 4 + j, 610));
      if (deitado) r(c, X + i * 8 + 1, Y + j * 4 + 1, 6, 2, cor);
      else r(c, X + i * 8 + 3, Y + j * 4, 2, 3, cor);
    }
  if (sorte(x, y, 612) < 0.15) r(c, X + 2, Y + 11, 4, 3, '#3a5a3a'); // musgo
}
/** Água rasa: dá para andar, com o reflexo e as rodinhas da água pingando. */
function pocaEsgoto(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#3a3530');
  r(c, X + 1, Y + 2, PX - 2, PX - 4, '#2c4a4e');
  r(c, X + 3, Y + 4, 6, 1, '#5a8a8e');
  if (sorte(x, y, 620) < 0.5) { r(c, X + 8, Y + 9, 4, 1, '#4a7a7e'); r(c, X + 9, Y + 8, 2, 3, '#4a7a7e'); }
}
/** As lajes do Salão das Três Estrelas: claras, bem varridas, com estrelinhas douradas pintadas aqui e ali. */
function lajeEsgoto(c: Ctx, X: number, Y: number, x: number, y: number) {
  const cor = escolhe(['#b8a888', '#b0a080', '#c0b090'], sorte(x >> 1, y >> 1, 630));
  r(c, X, Y, PX, PX, cor);
  if (x % 2 === 0) r(c, X, Y, 1, PX, '#8a7c62');
  if (y % 2 === 0) r(c, X, Y, PX, 1, '#8a7c62');
  if (sorte(x, y, 631) < 0.08) {
    r(c, X + 7, Y + 5, 1, 5, '#d8a830');
    r(c, X + 5, Y + 7, 5, 1, '#d8a830');
    r(c, X + 6, Y + 6, 3, 3, '#f0c850');
  }
}
/** O chão do ossuário: terra, com ossos e um crânio aqui e ali. */
function ossosEsgoto(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#4a4036');
  for (let k = 0; k < 3; k++) {
    const ox = X + Math.floor(sorte(x, y, 640 + k) * 11);
    const oy = Y + Math.floor(sorte(x, y, 650 + k) * 12);
    r(c, ox, oy, 4, 1, '#d8ccb0');
    r(c, ox - 1, oy - 1, 1, 3, '#d8ccb0');
    r(c, ox + 4, oy - 1, 1, 3, '#d8ccb0');
  }
  if (sorte(x, y, 660) < 0.12) { r(c, X + 5, Y + 4, 5, 4, '#e8dcc0'); r(c, X + 6, Y + 5, 1, 1, '#2a2420'); r(c, X + 8, Y + 5, 1, 1, '#2a2420'); r(c, X + 6, Y + 8, 3, 1, '#c8bc9e'); }
}
/** A água da cisterna velha: funda, limpa, azul, com a luz que entra pela pedra do sol. */
function cisternaEsgoto(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#1e4a6a');
  r(c, X + ((x * 5 + y * 3) % 10), Y + ((x + y * 7) % 12), 5, 1, '#3e7aa0');
  if (sorte(x, y, 670) < 0.1) r(c, X + 6, Y + 6, 2, 2, '#c8a040'); // uma moeda no fundo
}
/** A galeria das raízes: terra, com as raízes do pinheiro descendo do teto. */
function raizEsgoto(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#4a3a2a');
  for (let k = 0; k < 2; k++) {
    let rx = X + Math.floor(sorte(x, y, 680 + k) * 14);
    for (let j = 0; j < PX; j += 2) {
      r(c, rx, Y + j, 1, 2, '#7a5a34');
      rx += sorte(x, y + j, 690 + k) < 0.5 ? -1 : 1;
      rx = Math.max(X, Math.min(X + PX - 1, rx));
    }
  }
  if (sorte(x, y, 699) < 0.2) r(c, X + 3, Y + 9, 2, 2, '#5a8a3a');
}
/** A grade de ferro: as barras grossas, com ferrugem. */
function gradeEsgoto(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#141210');
  for (let i = 1; i < PX; i += 4) { r(c, X + i, Y, 2, PX, '#5a5a62'); r(c, X + i, Y, 1, PX, '#8a8a92'); }
  r(c, X, Y + 3, PX, 2, '#4a4a52');
  r(c, X, Y + 11, PX, 2, '#4a4a52');
  if (sorte(x, y, 700) < 0.4) r(c, X + 5, Y + 7, 2, 3, '#8a4a2a');
}
/** O lodo do ninho: verde, grosso, com bolhas. */
function lodoEsgoto(c: Ctx, X: number, Y: number, x: number, y: number) {
  r(c, X, Y, PX, PX, '#3a5a1e');
  r(c, X + ((x * 3 + y * 5) % 11), Y + ((x * 7 + y) % 12), 4, 2, '#5a7a2a');
  if (sorte(x, y, 710) < 0.3) { r(c, X + 6, Y + 5, 3, 3, '#7a9a3a'); r(c, X + 7, Y + 5, 1, 1, '#b8d06a'); }
}
/** A tábua por cima da água. */
function passarelaEsgoto(c: Ctx, X: number, Y: number, x: number, y: number) {
  canal(c, X, Y, x, y);
  r(c, X + 2, Y, PX - 4, PX, '#7a5a3a');
  for (let j = 0; j < PX; j += 4) r(c, X + 2, Y + j, PX - 4, 1, '#5a3e26');
  r(c, X + 2, Y, 1, PX, '#9a7a52');
}
/** O mosaico velho da Sala do Eco: anéis de pedrinhas em volta de um peixe dourado no meio. */
const MEIO_ECO: [number, number] = [132, 178.5];
function mosaicoEsgoto(c: Ctx, X: number, Y: number, x: number, y: number) {
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const dx = x + (i * 4 + 2) / PX - MEIO_ECO[0];
      const dy = y + (j * 4 + 2) / PX - MEIO_ECO[1];
      const d = Math.hypot(dx, dy);
      // as ondas em volta (anéis), com um zigue-zague nos anéis de fora
      const anel = Math.floor(d * 1.6 + (d > 3.5 ? Math.sin(Math.atan2(dy, dx) * 12) * 0.35 : 0));
      const cor = d < 1.9 ? '#2e5a7a' : ['#3a6a8a', '#e0d0a8', '#8a4a3a', '#e0d0a8', '#3a6a8a', '#c8b890'][anel % 6]!;
      r(c, X + i * 4, Y + j * 4, 4, 4, cor);
      r(c, X + i * 4 + 3, Y + j * 4 + 3, 1, 1, '#5a5048');
    }
  // o peixe dourado, no meio (ocupa os quadradinhos em volta do centro)
  const ox = (MEIO_ECO[0] - x) * PX;
  const oy = (MEIO_ECO[1] - y) * PX;
  if (Math.abs(ox) < PX * 2 && Math.abs(oy) < PX * 2) {
    const fx = X + ox - 12;
    const fy = Y + oy - 5;
    r(c, fx + 4, fy + 2, 14, 7, '#e8b830');
    r(c, fx + 2, fy + 3, 2, 5, '#e8b830');
    r(c, fx + 6, fy + 1, 9, 1, '#f2c14e');
    r(c, fx + 18, fy + 3, 2, 5, '#e8b830');
    r(c, fx + 20, fy + 1, 4, 3, '#c89820'); // o rabo
    r(c, fx + 20, fy + 7, 4, 3, '#c89820');
    r(c, fx + 7, fy + 4, 2, 2, '#1a1a1a'); // o olho
    for (let k = 0; k < 3; k++) r(c, fx + 10 + k * 3, fy + 4, 1, 3, '#c89820'); // as escamas
  }
}

// ------------------------------------------------------------------ os pedaços


/** O que se vê em cada sala do esgoto (desenhado no chão, no lugar da coisa de olhar). */
const DESENHO_DO_ESGOTO: Record<string, (c: Ctx, X: number, Y: number) => void> = {
  'mesa-mapas': (c, X, Y) => {
    r(c, X - 6, Y + 2, PX + 12, 10, '#6a4a2e');
    r(c, X - 5, Y + 3, PX + 10, 7, '#e8dcb8');
    for (let k = 0; k < 5; k++) r(c, X - 3 + k * 5, Y + 4 + (k % 3), 4, 1, '#8a6a4a');
    r(c, X + 1, Y + 5, 9, 1, '#c83a2a');
    r(c, X - 5, Y + 12, 2, 4, '#4a3020');
    r(c, X + PX + 3, Y + 12, 2, 4, '#4a3020');
  },
  'livros-salvos': (c, X, Y) => {
    r(c, X - 8, Y - 2, PX + 16, 14, '#5a3e26');
    for (let f = 0; f < 3; f++)
      for (let k = 0; k < 10; k++) r(c, X - 7 + k * 3, Y - 1 + f * 4, 2, 3, ['#8a2a2a', '#2a5a8a', '#c8a040', '#3a6a3a', '#e8dcc0'][(k + f * 2) % 5]!);
  },
  'camas-palha': (c, X, Y) => {
    for (let k = 0; k < 3; k++) {
      r(c, X - 12 + k * 10, Y + 2, 8, 12, '#c8a860');
      r(c, X - 11 + k * 10, Y + 3, 6, 3, '#e0d0a0');
      r(c, X - 10 + k * 10, Y + 10, 3, 2, '#8a6a4a');
    }
  },
  'parede-estrelas': (c, X, Y) => {
    for (const [dx, dy] of [[0, 0], [8, -4], [16, 0]] as const) {
      r(c, X + dx + 2, Y + dy, 2, 8, '#f0c850');
      r(c, X + dx, Y + dy + 3, 6, 2, '#f0c850');
      r(c, X + dx + 1, Y + dy + 2, 4, 4, '#ffe080');
    }
  },
  'arquivo-afogado': (c, X, Y) => {
    for (let k = 0; k < 4; k++) r(c, X - 4 + k * 5, Y + 6 - k, 6, 5, k % 2 ? '#a88a5a' : '#8a7048');
    r(c, X + 2, Y + 8, 4, 1, '#3a2a1a');
  },
  'jaulas-feras': (c, X, Y) => {
    r(c, X + 2, Y + 4, 6, 4, '#8a7a5a');
    r(c, X + 3, Y + 5, 1, 1, '#2a2420');
  },
  'ossuario': (c, X, Y) => {
    for (let k = 0; k < 3; k++) {
      r(c, X - 6 + k * 8, Y + 2, 6, 5, '#e8dcc0');
      r(c, X - 5 + k * 8, Y + 3, 1, 1, '#2a2420');
      r(c, X - 3 + k * 8, Y + 3, 1, 1, '#2a2420');
    }
  },
  'raizes-campo': (c, X, Y) => {
    for (let k = 0; k < 3; k++) {
      r(c, X + k * 5, Y, 1, 6, '#7a5a34');
      r(c, X - 1 + k * 5, Y + 6, 4, 5, '#c8b890');
      r(c, X + k * 5, Y + 7, 2, 1, '#8a6a4a');
    }
  },
  'cisterna-velha': (c, X, Y) => {
    r(c, X + 3, Y + 4, 10, 4, '#a89878');
    for (let k = 0; k < 4; k++) r(c, X + 4 + k * 2, Y + 5, 1, 2, '#3a3020');
  },
  'ninho-jacare': (c, X, Y) => {
    r(c, X + 2, Y + 6, 12, 6, '#5a4a2a');
    r(c, X + 4, Y + 4, 2, 6, '#b8b8c0');
    r(c, X + 5, Y + 2, 1, 2, '#e8e8f0');
    r(c, X + 9, Y + 8, 4, 2, '#d8ccb0');
  },
  'tunel-contrabando': (c, X, Y) => {
    for (let k = 0; k < 2; k++) {
      r(c, X - 2 + k * 9, Y + 4, 8, 8, '#8a6a3a');
      r(c, X - 1 + k * 9, Y + 5, 6, 1, '#6a4a2a');
      r(c, X + 1 + k * 9, Y + 7, 2, 2, '#f0c850');
    }
  },
  'sala-eco': (c, X, Y) => {
    // os riscos no chão: "fale baixo"
    for (let k = 0; k < 7; k++) r(c, X + 1 + k * 2, Y + 6 + (k % 2), 1, 3, '#2a2420');
    r(c, X + 1, Y + 11, 13, 1, '#2a2420');
  },
  'tunel-tapado': (c, X, Y) => {
    for (let k = 0; k < 3; k++) r(c, X + 2, Y + 2 + k * 4, 12, 3, k % 2 ? '#b8683a' : '#a85a30');
  },
};
const ESTRELA_DE_GIZ = (c: Ctx, X: number, Y: number) => {
  for (const [dx, dy] of [[0, 0], [5, -2], [10, 0]] as const) {
    r(c, X + dx + 2, Y + dy, 1, 4, '#e8e8e0');
    r(c, X + dx + 1, Y + dy + 1, 3, 1, '#e8e8e0');
  }
  r(c, X + 3, Y + 6, 8, 1, '#e8e8e0');
  r(c, X + 9, Y + 5, 1, 3, '#e8e8e0');
};

/** Os desenhos das salas do esgoto que caem neste pedaço. */
function desenhosDoEsgoto(c: Ctx, ro: Roma, px: number, py: number) {
  // o que fica na parede e no chão
  for (let j = 0; j < PEDACO; j++)
    for (let i = 0; i < PEDACO; i++) {
      const x = px * PEDACO + i;
      const y = py * PEDACO + j;
      if (x >= LARGURA || y >= ALTURA) continue;
      const t = ladrilho(ro, 'baixo', x, y);
      if (t === BAIXO.ROCHA) {
        const baixo = ladrilho(ro, 'baixo', x, y + 1);
        if (baixo !== BAIXO.ROCHA && baixo !== BAIXO.MOVEL) enfeiteDeParede(c, i * PX, j * PX, x, y, baixo);
      } else sujeiraDoChao(c, i * PX, j * PX, x, y, t);
    }
  // as coisas grandes das salas (de cima para baixo, para a de baixo ficar na frente)
  for (const m of MOVEIS_ESGOTO) {
    const i = m.x - px * PEDACO;
    const j = m.y - py * PEDACO;
    if (i < -1 || j < -1 || i > PEDACO || j > PEDACO + 1) continue;
    MOVEL_DO_ESGOTO[m.tipo](c, i * PX, j * PX, m.x, m.y);
  }
  for (const k of ro.coisas) {
    if (k.andar !== 'baixo') continue;
    const i = k.x - px * PEDACO;
    const j = k.y - py * PEDACO;
    if (i < -2 || j < -2 || i > PEDACO + 1 || j > PEDACO + 1) continue;
    const d = k.id.startsWith('giz-estrela') ? ESTRELA_DE_GIZ : DESENHO_DO_ESGOTO[k.id];
    d?.(c, i * PX, j * PX);
  }
}

/** O chão de um quadradinho do esgoto. */
function chaoBaixo(c: Ctx, ro: Roma, t: number, X: number, Y: number, x: number, y: number) {
  if (t === BAIXO.TUNEL) tunel(c, X, Y, x, y);
  else if (t === BAIXO.CANAL) canal(c, X, Y, x, y);
  else if (t === BAIXO.CALCADA) calcadaEsgoto(c, ro, X, Y, x, y);
  else if (t === BAIXO.TIJOLO) tijoloEsgoto(c, X, Y, x, y);
  else if (t === BAIXO.POCA) pocaEsgoto(c, X, Y, x, y);
  else if (t === BAIXO.LAJE) lajeEsgoto(c, X, Y, x, y);
  else if (t === BAIXO.OSSOS) ossosEsgoto(c, X, Y, x, y);
  else if (t === BAIXO.CISTERNA) cisternaEsgoto(c, X, Y, x, y);
  else if (t === BAIXO.RAIZ) raizEsgoto(c, X, Y, x, y);
  else if (t === BAIXO.GRADE) gradeEsgoto(c, X, Y, x, y);
  else if (t === BAIXO.LODO) lodoEsgoto(c, X, Y, x, y);
  else if (t === BAIXO.PASSARELA) passarelaEsgoto(c, X, Y, x, y);
  else if (t === BAIXO.MOSAICO) mosaicoEsgoto(c, X, Y, x, y);
  else rocha(c, X, Y, x, y, (() => { const b = ladrilho(ro, 'baixo', x, y + 1); return b !== BAIXO.ROCHA; })());
}
/** O chão de baixo de uma coisa grande do esgoto: o mesmo chão da sala em volta. */
function chaoEmVoltaBaixo(ro: Roma, x: number, y: number): number {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-2, 0], [2, 0]] as const) {
    const v = ladrilho(ro, 'baixo', x + dx, y + dy);
    if (v !== BAIXO.ROCHA && v !== BAIXO.MOVEL && v !== BAIXO.CANAL && v !== BAIXO.GRADE && v !== BAIXO.LODO && v !== BAIXO.CISTERNA) return v;
  }
  return BAIXO.TUNEL;
}

/** Pinta um pedaço (16 × 16 quadradinhos) de um andar. No andar dos telhados, só as tábuas (o resto é o desenho dos prédios). */
/** No 3D os móveis de dentro das casas ficam em pé (o chão só leva o piso). */
let semMoveis = false;
export function pintarPedaco(c: Ctx, ro: Roma, andar: 'rua' | 'telhado' | 'baixo', px: number, py: number, moveisNoChao = true) {
  semMoveis = !moveisNoChao;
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
        else if (t === CIMA.CANAL) canalAlto(c, X, Y, x, y);
      } else chaoBaixo(c, ro, t === BAIXO.MOVEL ? chaoEmVoltaBaixo(ro, x, y) : t, X, Y, x, y);
    }
  }
  if (andar === 'baixo') desenhosDoEsgoto(c, ro, px, py);
}

// ------------------------------------------------------------------ os prédios

/**
 * O JEITO DE CADA PRÉDIO POR FORA (05/12/2026, o Lucas: "não reutilizar casas"): o telhado, a parede,
 * a janela e a porta. Nenhum prédio tem as quatro coisas iguais às de outro (um teste confere). Os
 * quatro grandes do Fórum (Cúria, Concórdia, Basílica e Vesta) têm desenho próprio inteiro.
 */
export type Teto = 'telha' | 'velha' | 'tabuas' | 'terraco' | 'listrada' | 'lajes';
export type Parede = 'reboco' | 'tijolo' | 'pedra' | 'enxaimel' | 'faixa' | 'cal';
export type Janela = 'veneziana' | 'arco' | 'grade' | 'pano' | 'redonda' | 'dupla' | 'tabuas';
export type Porta = 'tabuas' | 'arco' | 'dupla' | 'cortina' | 'ferro' | 'meia';
export interface Estilo {
  teto: Teto;
  parede: Parede;
  janela: Janela;
  porta: Porta;
}
export const ESTILOS: Partial<Record<Predio['jeito'], Estilo>> = {
  lamparinas: { teto: 'telha', parede: 'reboco', janela: 'veneziana', porta: 'tabuas' },
  livreiro: { teto: 'velha', parede: 'cal', janela: 'tabuas', porta: 'tabuas' },
  perfumista: { teto: 'listrada', parede: 'faixa', janela: 'arco', porta: 'arco' },
  vinhos: { teto: 'telha', parede: 'tijolo', janela: 'dupla', porta: 'dupla' },
  bronze: { teto: 'lajes', parede: 'tijolo', janela: 'grade', porta: 'ferro' },
  escriba: { teto: 'tabuas', parede: 'cal', janela: 'pano', porta: 'meia' },
  tinturaria: { teto: 'terraco', parede: 'faixa', janela: 'pano', porta: 'cortina' },
  'insula-pombos': { teto: 'velha', parede: 'reboco', janela: 'dupla', porta: 'tabuas' },
  lavanderia: { teto: 'terraco', parede: 'cal', janela: 'veneziana', porta: 'cortina' },
  'insula-rachada': { teto: 'velha', parede: 'tijolo', janela: 'veneziana', porta: 'tabuas' },
  sapataria: { teto: 'tabuas', parede: 'enxaimel', janela: 'veneziana', porta: 'meia' },
  taverna: { teto: 'telha', parede: 'enxaimel', janela: 'arco', porta: 'arco' },
  ferraria: { teto: 'lajes', parede: 'tijolo', janela: 'grade', porta: 'dupla' },
  'insula-flores': { teto: 'listrada', parede: 'cal', janela: 'dupla', porta: 'arco' },
  padaria: { teto: 'telha', parede: 'tijolo', janela: 'redonda', porta: 'meia' },
  oleiro: { teto: 'telha', parede: 'faixa', janela: 'veneziana', porta: 'dupla' },
  'casa-calpurnia': { teto: 'listrada', parede: 'reboco', janela: 'pano', porta: 'tabuas' },
  barbeiro: { teto: 'tabuas', parede: 'faixa', janela: 'dupla', porta: 'cortina' },
  cofre: { teto: 'lajes', parede: 'pedra', janela: 'grade', porta: 'ferro' },
  'oficina-fio': { teto: 'tabuas', parede: 'enxaimel', janela: 'redonda', porta: 'dupla' },
  banhos: { teto: 'terraco', parede: 'faixa', janela: 'redonda', porta: 'arco' },
  'insula-remendada': { teto: 'velha', parede: 'enxaimel', janela: 'dupla', porta: 'tabuas' },
  tecelao: { teto: 'telha', parede: 'cal', janela: 'veneziana', porta: 'cortina' },
  'insula-escura': { teto: 'velha', parede: 'pedra', janela: 'tabuas', porta: 'tabuas' },
  pombal: { teto: 'tabuas', parede: 'reboco', janela: 'redonda', porta: 'tabuas' },
  termopolio: { teto: 'telha', parede: 'faixa', janela: 'pano', porta: 'meia' },
  ervanaria: { teto: 'terraco', parede: 'reboco', janela: 'pano', porta: 'cortina' },
  escola: { teto: 'lajes', parede: 'cal', janela: 'arco', porta: 'dupla' },
  'insula-varais': { teto: 'listrada', parede: 'tijolo', janela: 'dupla', porta: 'tabuas' },
  carpintaria: { teto: 'tabuas', parede: 'tijolo', janela: 'veneziana', porta: 'dupla' },
  estabulo: { teto: 'tabuas', parede: 'pedra', janela: 'tabuas', porta: 'meia' },
  // o Coliseu e o Ludus
  lembrancas: { teto: 'listrada', parede: 'faixa', janela: 'dupla', porta: 'tabuas' },
  apostas: { teto: 'tabuas', parede: 'reboco', janela: 'grade', porta: 'meia' },
  'casa-arauto': { teto: 'telha', parede: 'cal', janela: 'arco', porta: 'cortina' },
  almofadas: { teto: 'listrada', parede: 'enxaimel', janela: 'pano', porta: 'cortina' },
  hospedaria: { teto: 'velha', parede: 'tijolo', janela: 'dupla', porta: 'arco' },
  refeitorio: { teto: 'telha', parede: 'pedra', janela: 'veneziana', porta: 'meia' },
  enfermaria: { teto: 'terraco', parede: 'cal', janela: 'redonda', porta: 'cortina' },
  armaria: { teto: 'lajes', parede: 'pedra', janela: 'tabuas', porta: 'ferro' },
  'sala-brutus': { teto: 'lajes', parede: 'reboco', janela: 'arco', porta: 'dupla' },
  'forja-ludus': { teto: 'lajes', parede: 'enxaimel', janela: 'grade', porta: 'ferro' },
  celas: { teto: 'velha', parede: 'pedra', janela: 'grade', porta: 'ferro' },
  trofeus: { teto: 'terraco', parede: 'tijolo', janela: 'arco', porta: 'dupla' },
  'quarto-cassius': { teto: 'telha', parede: 'reboco', janela: 'veneziana', porta: 'dupla' },
  'quarto-octavius': { teto: 'tabuas', parede: 'faixa', janela: 'redonda', porta: 'tabuas' },
  'quarto-helios': { teto: 'terraco', parede: 'faixa', janela: 'arco', porta: 'cortina' },
  'salao-escuro': { teto: 'lajes', parede: 'pedra', janela: 'tabuas', porta: 'dupla' },
  'sala-batalhas': { teto: 'lajes', parede: 'cal', janela: 'redonda', porta: 'dupla' },
  // o Monte Palatino
  augures: { teto: 'lajes', parede: 'cal', janela: 'redonda', porta: 'cortina' },
  'casa-sibila': { teto: 'lajes', parede: 'faixa', janela: 'redonda', porta: 'ferro' },
  viveiro: { teto: 'tabuas', parede: 'cal', janela: 'grade', porta: 'tabuas' },
  'escola-musica': { teto: 'telha', parede: 'faixa', janela: 'arco', porta: 'dupla' },
  afrescos: { teto: 'telha', parede: 'reboco', janela: 'arco', porta: 'arco' },
  'cozinha-palacio': { teto: 'lajes', parede: 'tijolo', janela: 'veneziana', porta: 'meia' },
  guarita: { teto: 'lajes', parede: 'pedra', janela: 'veneziana', porta: 'ferro' },
  jardineiro: { teto: 'velha', parede: 'enxaimel', janela: 'pano', porta: 'meia' },
  velas: { teto: 'listrada', parede: 'reboco', janela: 'redonda', porta: 'cortina' },
  'ex-votos': { teto: 'velha', parede: 'cal', janela: 'grade', porta: 'meia' },
  'termas-palatino': { teto: 'terraco', parede: 'pedra', janela: 'arco', porta: 'arco' },
  // a Via Ápia maior
  panteao: { teto: 'lajes', parede: 'pedra', janela: 'pano', porta: 'ferro' },
  'escola-retorica': { teto: 'listrada', parede: 'reboco', janela: 'grade', porta: 'arco' },
  'casa-atores': { teto: 'listrada', parede: 'enxaimel', janela: 'redonda', porta: 'arco' },
  'loja-mascaras': { teto: 'lajes', parede: 'faixa', janela: 'veneziana', porta: 'arco' },
  encadernador: { teto: 'tabuas', parede: 'tijolo', janela: 'pano', porta: 'cortina' },
  'livros-salvos': { teto: 'telha', parede: 'tijolo', janela: 'pano', porta: 'ferro' },
  'casa-bibliotecaria': { teto: 'tabuas', parede: 'tijolo', janela: 'arco', porta: 'arco' },
  'posto-porta': { teto: 'lajes', parede: 'pedra', janela: 'grade', porta: 'dupla' },
  'pousada-milha': { teto: 'tabuas', parede: 'reboco', janela: 'dupla', porta: 'cortina' },
  'tumba-gladiadores': { teto: 'terraco', parede: 'pedra', janela: 'tabuas', porta: 'meia' },
  lapidario: { teto: 'telha', parede: 'pedra', janela: 'grade', porta: 'tabuas' },
  'casa-carpideiras': { teto: 'velha', parede: 'cal', janela: 'pano', porta: 'cortina' },
  // o Bairro das Máquinas e o Tabulário
  tabulario: { teto: 'lajes', parede: 'pedra', janela: 'arco', porta: 'dupla' },
  'casa-escrivao': { teto: 'lajes', parede: 'tijolo', janela: 'redonda', porta: 'arco' },
  'oficina-engrenagens': { teto: 'tabuas', parede: 'tijolo', janela: 'grade', porta: 'ferro' },
  fundicao: { teto: 'velha', parede: 'tijolo', janela: 'tabuas', porta: 'dupla' },
  relojoeiro: { teto: 'telha', parede: 'faixa', janela: 'redonda', porta: 'meia' },
  'casa-automatos': { teto: 'listrada', parede: 'enxaimel', janela: 'redonda', porta: 'dupla' },
  'ferro-velho': { teto: 'velha', parede: 'pedra', janela: 'tabuas', porta: 'ferro' },
  'oficina-lacrada': { teto: 'telha', parede: 'tijolo', janela: 'veneziana', porta: 'ferro' },
  // as Termas
  'vestiario-termas': { teto: 'terraco', parede: 'cal', janela: 'arco', porta: 'cortina' },
  'oleos-flavia': { teto: 'listrada', parede: 'cal', janela: 'redonda', porta: 'cortina' },
  'massagem-ticio': { teto: 'telha', parede: 'reboco', janela: 'pano', porta: 'meia' },
  'taberna-vapor': { teto: 'velha', parede: 'tijolo', janela: 'dupla', porta: 'dupla' },
  // a Via Ápia
  columbario: { teto: 'lajes', parede: 'cal', janela: 'tabuas', porta: 'arco' },
  'tumba-padeiro': { teto: 'terraco', parede: 'reboco', janela: 'redonda', porta: 'meia' },
  'casa-fossor': { teto: 'velha', parede: 'pedra', janela: 'pano', porta: 'tabuas' },
  'flores-mortos': { teto: 'listrada', parede: 'reboco', janela: 'grade', porta: 'cortina' },
  // o Campo de Marte
  copistas: { teto: 'velha', parede: 'faixa', janela: 'veneziana', porta: 'cortina' },
  pergaminheiro: { teto: 'tabuas', parede: 'reboco', janela: 'tabuas', porta: 'arco' },
  'termas-agripa': { teto: 'lajes', parede: 'faixa', janela: 'arco', porta: 'dupla' },
  arqueiro: { teto: 'tabuas', parede: 'enxaimel', janela: 'veneziana', porta: 'tabuas' },
  tinteiro: { teto: 'velha', parede: 'tijolo', janela: 'pano', porta: 'meia' },
  // o Monte do Observatório
  'oficina-lentes': { teto: 'lajes', parede: 'tijolo', janela: 'redonda', porta: 'tabuas' },
  'casa-lumen': { teto: 'terraco', parede: 'enxaimel', janela: 'redonda', porta: 'cortina' },
  'mapas-ceu': { teto: 'telha', parede: 'pedra', janela: 'dupla', porta: 'arco' },
  // o Aqueduto
  'oficina-canos': { teto: 'lajes', parede: 'pedra', janela: 'grade', porta: 'meia' },
  'casa-aquario': { teto: 'telha', parede: 'cal', janela: 'redonda', porta: 'arco' },
  moinho: { teto: 'tabuas', parede: 'cal', janela: 'tabuas', porta: 'dupla' },
  // a Ilha do Tibre
  'templo-portuno': { teto: 'lajes', parede: 'cal', janela: 'arco', porta: 'arco' },
  'casa-barqueiro': { teto: 'tabuas', parede: 'enxaimel', janela: 'pano', porta: 'cortina' },
  'mercado-boi': { teto: 'velha', parede: 'tijolo', janela: 'veneziana', porta: 'ferro' },
  'templo-esculapio': { teto: 'telha', parede: 'cal', janela: 'arco', porta: 'ferro' },
  'casa-curas': { teto: 'terraco', parede: 'reboco', janela: 'veneziana', porta: 'cortina' },
  'taberna-trastevere': { teto: 'listrada', parede: 'tijolo', janela: 'tabuas', porta: 'meia' },
  'casa-pescador': { teto: 'velha', parede: 'enxaimel', janela: 'redonda', porta: 'tabuas' },
  // a Margem Velha e Óstia
  'casa-redes': { teto: 'tabuas', parede: 'enxaimel', janela: 'pano', porta: 'meia' },
  'forno-tulia': { teto: 'velha', parede: 'pedra', janela: 'arco', porta: 'meia' },
  'templo-jano': { teto: 'lajes', parede: 'cal', janela: 'grade', porta: 'dupla' },
  estaleiro: { teto: 'tabuas', parede: 'tijolo', janela: 'tabuas', porta: 'dupla' },
  horreo: { teto: 'telha', parede: 'tijolo', janela: 'grade', porta: 'ferro' },
  'taberna-peixe': { teto: 'listrada', parede: 'cal', janela: 'veneziana', porta: 'cortina' },
  corporacoes: { teto: 'terraco', parede: 'faixa', janela: 'dupla', porta: 'arco' },
  'casa-faroleiro': { teto: 'lajes', parede: 'pedra', janela: 'redonda', porta: 'ferro' },
  farol: { teto: 'lajes', parede: 'pedra', janela: 'redonda', porta: 'arco' },
};
const PADRAO: Estilo = { teto: 'telha', parede: 'reboco', janela: 'veneziana', porta: 'tabuas' };
export const estiloDe = (p: Predio): Estilo => (p.estilo as Estilo | undefined) ?? ESTILOS[p.jeito] ?? PADRAO;

/** O telhado de cada jeito (de telha nova, de telha velha com musgo, de tábua, o terraço, ...). */
function teto(c: Ctx, p: Predio, w: number, h: number, tipo: Teto) {
  switch (tipo) {
    case 'telha':
      return telhas(c, p, w, h);
    case 'velha': {
      // telha velha: as fileiras tortas, as que faltam (o buraco escuro) e o musgo nos cantos
      telhas(c, p, w, h);
      for (let k = 0; k < Math.floor(w / 18); k++) {
        const x = 6 + k * 18 + (k % 2) * 5;
        const y = 4 + ((k * 7) % Math.max(4, h - 12));
        r(c, x, y, 6, 4, '#2a1e18');
        r(c, x, y + 4, 6, 1, tom(p.telhado, -0.5));
      }
      for (let x = 0; x < w; x += 12) r(c, x + 2, h - 6, 5, 2, '#5a6a38');
      break;
    }
    case 'tabuas': {
      // telhado de tábua: tábuas compridas, pregos e umas pedras em cima para o vento não levar
      for (let y = 0; y < h; y += 5) {
        const cor = tom('#8a6a44', ((y / 5) % 3) * 0.05 - 0.05);
        r(c, 0, y, w, 5, cor);
        r(c, 0, y + 4, w, 1, tom(cor, -0.35));
        for (let x = 8 + ((y / 5) % 2) * 10; x < w; x += 20) r(c, x, y + 2, 1, 1, '#2a2420');
      }
      for (let k = 0; k < Math.floor(w / 30) + 1; k++) r(c, 10 + k * 30, Math.floor(h / 2) - 2, 6, 4, '#8a8272');
      r(c, 0, h - 2, w, 2, '#3a2a1a');
      break;
    }
    case 'terraco': {
      // o terraço: o teto chato de reboco com a mureta em volta, vasos e um varal (lá em cima mora gente)
      r(c, 0, 0, w, h, tom(p.parede, -0.1));
      for (let y = 6; y < h - 4; y += 8) r(c, 4, y, w - 8, 1, tom(p.parede, -0.18));
      r(c, 0, 0, w, 3, tom(p.parede, 0.1));
      r(c, 0, 0, 3, h, tom(p.parede, 0.05));
      r(c, w - 3, 0, 3, h, tom(p.parede, -0.2));
      r(c, 0, h - 4, w, 4, tom(p.parede, -0.25));
      for (let x = 8; x < w - 8; x += 22) {
        r(c, x, h - 12, 6, 6, '#a0603a');
        r(c, x - 1, h - 17, 8, 6, '#3a6a2c');
      }
      if (h > 20) {
        r(c, 6, 8, w - 12, 1, '#d8c8a0');
        for (let x = 10; x < w - 12; x += 9) r(c, x, 9, 5, 6, escolhe(['#f0ece0', '#c84a3a', '#3a6ab4'], sorte(p.x, x, 2)));
      }
      break;
    }
    case 'listrada': {
      // telha de duas cores, fileira sim fileira não
      for (let y = 0; y < h; y += 4) {
        const cor = (y / 4) % 2 ? p.telhado : tom(p.telhado, 0.18);
        for (let x = -((y / 4) % 2) * 3; x < w; x += 6) {
          r(c, Math.max(0, x), y, Math.min(6, w - x), 4, cor);
          r(c, Math.max(0, x), y + 3, Math.min(6, w - x), 1, tom(cor, -0.35));
        }
      }
      r(c, 0, 0, w, 2, tom(p.telhado, -0.45));
      r(c, 0, h - 2, w, 2, tom(p.telhado, -0.5));
      break;
    }
    case 'lajes': {
      // teto de lajes de pedra, pesado (a fundição, a ferraria, o cofre e a escola)
      for (let y = 0; y < h; y += 7) {
        for (let x = -((y / 7) % 2) * 8; x < w; x += 16) {
          const cor = escolhe(['#7a746a', '#6e685e', '#827c70'], sorte(p.x + x, y, 3));
          r(c, Math.max(0, x), y, Math.min(16, w - x), 7, cor);
          r(c, Math.max(0, x), y, Math.min(16, w - x), 1, tom(cor, 0.15));
          r(c, Math.max(0, x), y + 6, Math.min(16, w - x), 1, tom(cor, -0.3));
          r(c, Math.max(0, x), y, 1, 7, tom(cor, -0.3));
        }
      }
      r(c, 0, h - 2, w, 2, '#3a3632');
      break;
    }
  }
}

/** A fachada de cada jeito (reboco manchado, tijolo, pedra, madeira e reboco, faixa pintada, cal). */
function fachada(c: Ctx, p: Predio, w: number, y0: number, h: number, tipo: Parede) {
  switch (tipo) {
    case 'reboco':
      r(c, 0, y0, w, h, p.parede);
      for (let k = 0; k < 12; k++) r(c, Math.floor(sorte(p.x, k, 3) * (w - 3)), y0 + 3 + Math.floor(sorte(p.y, k, 5) * (h - 8)), 3, 2, tom(p.parede, -0.08));
      {
        const tij = Math.floor(sorte(p.x, p.y, 7) * (w - 16));
        for (let k = 0; k < 3; k++) r(c, tij + (k % 2) * 3, y0 + 6 + k * 3, 9, 2, '#a05a3a');
      }
      break;
    case 'tijolo':
      r(c, 0, y0, w, h, '#7a3e28');
      for (let y = y0; y < y0 + h; y += 3) for (let x = ((y - y0) / 3) % 2 ? -4 : 0; x < w; x += 8) r(c, Math.max(0, x), y, Math.min(7, w - x), 2, escolhe(['#a85a3a', '#9a5034', '#b4664a'], sorte(p.x + x, y, 4)));
      break;
    case 'pedra':
      r(c, 0, y0, w, h, tom(p.parede, -0.3));
      for (let y = y0; y < y0 + h; y += 6) for (let x = ((y - y0) / 6) % 2 ? -6 : 0; x < w; x += 12) r(c, Math.max(0, x) + 1, y + 1, Math.min(11, w - x - 1), 5, tom(p.parede, (sorte(x, y, 6) - 0.5) * 0.15));
      break;
    case 'enxaimel':
      // reboco claro com as vigas de madeira escura aparecendo (em pé, deitadas e em X)
      r(c, 0, y0, w, h, tom(p.parede, 0.1));
      r(c, 0, y0 + 2, w, 2, '#4a3020');
      r(c, 0, y0 + Math.floor(h / 2), w, 2, '#4a3020');
      for (let x = 0; x < w; x += 24) {
        r(c, x, y0, 2, h, '#4a3020');
        for (let k = 0; k < Math.floor(h / 2) - 4; k++) r(c, x + 3 + k, y0 + 4 + k, 2, 1, '#5a3a24');
      }
      break;
    case 'faixa': {
      // reboco com faixas pintadas (vermelho de Pompeia em baixo, ocre em cima) e o friso entre elas
      r(c, 0, y0, w, h, p.parede);
      r(c, 0, y0 + 2, w, 4, '#c8963a');
      r(c, 0, y0 + h - 12, w, 8, '#a83a2a');
      for (let x = 2; x < w; x += 8) r(c, x, y0 + 3, 3, 2, '#f0d890');
      break;
    }
    case 'cal':
      // caiado de branco, limpinho, com a barra de baixo pintada de azul-esverdeado
      r(c, 0, y0, w, h, '#f0ece2');
      r(c, 0, y0 + h - 10, w, 6, '#5a8a8a');
      r(c, 0, y0 + h - 10, w, 1, '#7aaaaa');
      break;
  }
}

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
  const jeito = estiloDe(p).janela;
  const moldura = tom(p.parede, -0.3);
  if (jeito === 'tabuas') {
    // tapada: tábuas pregadas por cima
    r(c, x - 1, y - 1, 8, 10, moldura);
    r(c, x, y, 6, 8, '#6a4a2a');
    r(c, x - 2, y + 2, 10, 2, '#8a6a40');
    r(c, x - 2, y + 5, 10, 2, '#7a5a34');
    return;
  }
  if (jeito === 'redonda') {
    // a janelinha redonda (o óculo)
    r(c, x, y, 6, 6, moldura);
    r(c, x - 1, y + 1, 8, 4, moldura);
    r(c, x + 1, y + 1, 4, 4, '#1e1a22');
    r(c, x, y + 2, 6, 2, '#1e1a22');
    r(c, x + 1, y + 1, 1, 1, '#3a3448');
  } else if (jeito === 'arco') {
    // a janela de arco, com a pedra de cima
    r(c, x - 1, y - 2, 8, 11, moldura);
    r(c, x, y, 6, 8, '#1e1a22');
    r(c, x + 1, y - 1, 4, 1, '#1e1a22');
    r(c, x + 2, y - 3, 2, 2, tom(p.parede, 0.15));
    r(c, x - 2, y + 8, 10, 2, tom(p.parede, 0.1));
  } else if (jeito === 'grade') {
    r(c, x - 1, y - 1, 8, 10, moldura);
    r(c, x, y, 6, 8, '#1e1a22');
    for (let g = 0; g < 3; g++) r(c, x + g * 2 + 1, y, 1, 8, '#4a4a50');
    r(c, x, y + 4, 6, 1, '#4a4a50');
  } else if (jeito === 'pano') {
    // sem veneziana: um pano pendurado, meio enrolado
    r(c, x - 1, y - 1, 8, 10, moldura);
    r(c, x, y, 6, 8, '#1e1a22');
    r(c, x, y, 6, 4, escolhe(['#c8784a', '#6a8ab4', '#b8a070', '#8a4a6a'], sorte(p.x, 3, 1)));
    r(c, x, y + 4, 6, 1, tom(escolhe(['#c8784a', '#6a8ab4', '#b8a070', '#8a4a6a'], sorte(p.x, 3, 1)), -0.3));
  } else if (jeito === 'dupla') {
    // duas folhas abertas para fora e o peitoril
    r(c, x - 1, y - 1, 8, 10, moldura);
    r(c, x, y, 6, 8, '#1e1a22');
    r(c, x + 2, y, 1, 8, moldura);
    r(c, x - 4, y, 3, 8, '#3a5a4a');
    r(c, x + 7, y, 3, 8, '#3a5a4a');
    r(c, x - 2, y + 8, 10, 2, tom(p.parede, -0.15));
  } else {
    r(c, x - 1, y - 1, 8, 10, moldura);
    r(c, x, y, 6, 8, '#1e1a22');
    r(c, x + 2, y + 1, 2, 2, '#3a3448');
    r(c, x - 3, y, 2, 8, '#5a3a1e');
    r(c, x + 7, y, 2, 8, '#5a3a1e');
  }
  if (p.jeito === 'tecelao') r(c, x - 1, y + 8, 8, 6, escolhe(['#3a6ab4', '#c84a3a', '#e8b83a', '#4a9a5a'], sorte(p.x, k, 9)));
  if (p.jeito === 'perfumista') for (let f = 0; f < 3; f++) r(c, x + f * 2, y + 5, 1, 3, escolhe(['#c060c0', '#60a0e0', '#e0a040', '#e06080'], sorte(p.x + k, f, 4)));
  if (p.jeito === 'escriba') r(c, x + 1, y + 4, 4, 3, '#e8dcc0'); // alguém copiando na janela
  if (p.jeito === 'insula-flores' || p.jeito === 'casa-calpurnia') {
    // o vaso de flor no peitoril
    r(c, x - 1, y + 7, 8, 3, '#a0603a');
    for (let f = 0; f < 4; f++) r(c, x + f * 2 - 1, y + 4 + (f % 2), 2, 3, escolhe(['#e06080', '#f0d040', '#f4f4f0', '#c84a3a'], sorte(p.x + k, f, 8)));
  }
  if (p.jeito === 'casa-calpurnia') r(c, x, y, 6, 3, '#8a2a3a'); // a cortina vermelha
}

function porta(c: Ctx, x: number, y: number, p: Predio, aberta: boolean) {
  const jeito = estiloDe(p).porta;
  const alta = 22;
  const batente = tom(p.parede, -0.4);
  r(c, x - 1, y - alta - 1, PX + 2, alta + 1, batente);
  if (jeito === 'arco') {
    r(c, x - 2, y - alta - 4, PX + 4, 4, batente);
    r(c, x + 2, y - alta - 2, PX - 4, 2, aberta ? '#140e0a' : '#5a3418');
    r(c, x + 6, y - alta - 5, 4, 2, tom(p.parede, 0.15)); // a pedra-chave
  }
  if (aberta) {
    r(c, x + 1, y - alta, PX - 2, alta, '#140e0a');
    r(c, x + 1, y - 6, PX - 2, 6, 'rgba(255,200,120,0.25)');
    if (jeito === 'cortina') {
      // a cortina presa de lado
      r(c, x + 1, y - alta, 4, alta, '#8a3a4a');
      r(c, x + 1, y - alta, 4, 2, '#5a2a30');
    }
    if (jeito === 'meia') r(c, x + 1, y - 10, PX - 2, 10, '#6a4020'); // a porta de baixo fechada, a de cima aberta
  } else {
    switch (jeito) {
      case 'dupla':
        r(c, x + 1, y - alta, PX - 2, alta, '#4a3a2a');
        r(c, x + 7, y - alta, 2, alta, '#2a1e14');
        r(c, x + 5, y - alta / 2, 1, 2, '#c8a040');
        r(c, x + 10, y - alta / 2, 1, 2, '#c8a040');
        break;
      case 'cortina':
        r(c, x + 1, y - alta, PX - 2, alta, '#8a3a4a');
        for (let k = 0; k < 3; k++) r(c, x + 3 + k * 4, y - alta, 1, alta, '#6a2a36');
        break;
      case 'ferro':
        r(c, x + 1, y - alta, PX - 2, alta, '#3a3a40');
        for (let k = 0; k < 4; k++) r(c, x + 1, y - alta + 3 + k * 5, PX - 2, 1, '#5a5a62');
        r(c, x + 11, y - alta / 2, 2, 3, '#8a8a90');
        break;
      case 'meia':
        r(c, x + 1, y - alta, PX - 2, alta, '#6a4020');
        r(c, x + 1, y - 11, PX - 2, 1, '#3a2010');
        r(c, x + 11, y - 7, 2, 2, '#c8a040');
        break;
      default:
        r(c, x + 1, y - alta, PX - 2, alta, '#5a3418');
        for (let k = 0; k < 3; k++) r(c, x + 3 + k * 4, y - alta, 1, alta, '#3a2010');
        r(c, x + 11, y - alta / 2, 2, 2, '#c8a040');
    }
  }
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

/** A porta em que dá para entrar: a soleira de pedra e, em algumas, a lanterna de bronze do lado. */
function soleira(c: Ctx, portaX: number, total: number, lanterna = true) {
  r(c, portaX - 2, total - 3, PX + 4, 3, '#cfc6b4');
  r(c, portaX - 2, total - 3, PX + 4, 1, '#ece4d2');
  if (!lanterna) return;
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

/**
 * (10/12/2026) AS PEÇAS DA FACHADA PARA O 3D (paredes3d.ts): os outros lados do prédio (os fundos, os lados e
 * o telhado) são pintados com as mesmas peças da frente, para cada prédio ter a mesma cara de todo lado.
 */
export const pecasDaFachada = {
  /** O telhado do jeito do prédio (telha, telha velha, tábua, terraço, listrada, lajes), em w x h. */
  teto: (c: Ctx, p: Predio, w: number, h: number) => teto(c, p, w, h, estiloDe(p).teto),
  /** A parede do jeito do prédio (reboco, tijolo, pedra, enxaimel, faixa, cal), em w x h. */
  parede: (c: Ctx, p: Predio, w: number, h: number) => fachada(c, p, w, 0, h, estiloDe(p).parede),
  /** Uma janela do jeito do prédio (6 x 8 por dentro, a moldura em volta), com o canto de cima em (x, y). */
  janela: (c: Ctx, x: number, y: number, p: Predio, k: number) => janela(c, x, y, p, k),
  /** A porta do jeito do prédio (PX de largura), com o pé em y. */
  porta: (c: Ctx, x: number, y: number, p: Predio) => porta(c, x, y, p, false),
};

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
  if (p.jeito === 'coliseu') return pintarColiseu(c, p, w, total);
  if (p.jeito === 'templo-apolo') return pintarApolo(c, p, w, total);
  if (p.jeito === 'biblioteca') return pintarBiblioteca(c, p, w, total);
  if (p.jeito === 'observatorio') return pintarObservatorio(c, p, w, total);
  if (p.jeito === 'castelo-agua') return pintarCasteloAgua(c, p, w, total);
  const estilo = estiloDe(p);
  teto(c, p, w, fachadaY, estilo.teto);
  // a fachada (cada prédio com a sua) e a barra suja embaixo
  fachada(c, p, w, fachadaY, FACHADA * PX, estilo.parede);
  r(c, 0, total - 4, w, 4, tom(p.parede, -0.3));
  r(c, 0, fachadaY, w, 2, 'rgba(0,0,0,0.35)');
  if (p.jeito.startsWith('insula') && !p.andavel) andarDeCima(c, p, w, fachadaY);
  const portaX = (p.porta !== undefined ? p.porta - p.x : Math.floor(p.w / 2)) * PX;
  let k = 0;
  for (let jx = 6; jx < w - 10; jx += 22) {
    if (Math.abs(jx + 3 - (portaX + 8)) < 16) continue;
    janela(c, jx, fachadaY + 6, p, k++);
  }
  porta(c, portaX, total - 2, p, p.tipo === 'pequeno');
  if (p.tipo !== 'casa' && p.tipo !== 'fundo') soleira(c, portaX, total, !!p.lanterna);
  jeitoDaLoja(c, p, w, total, fachadaY, portaX);
  c.globalAlpha = 0.6;
  lados(c, w, fachadaY, p.telhado);
  lados(c, w, total, p.parede);
  c.globalAlpha = 1;
}

/**
 * O ANDAR DE CIMA DA ÍNSULA (o prédio de aluguel da Subura): uma faixa de parede por cima da fachada,
 * com janelinhas e a sacada de madeira. As ínsulas são mais altas que as lojas (aqui mora muita gente).
 */
function andarDeCima(c: Ctx, p: Predio, w: number, fachadaY: number) {
  const y0 = fachadaY - PX - 4;
  r(c, 0, y0, w, PX + 4, tom(p.parede, -0.06));
  r(c, 0, y0, w, 2, tom(p.telhado, -0.5));
  for (let jx = 5; jx < w - 8; jx += 14) {
    r(c, jx - 1, y0 + 4, 7, 9, tom(p.parede, -0.3));
    r(c, jx, y0 + 5, 5, 7, '#1e1a22');
    if (p.jeito === 'insula-escura') r(c, jx - 1, y0 + 7, 7, 2, '#7a5a34');
    if (p.jeito === 'insula-flores') for (let f = 0; f < 3; f++) r(c, jx + f * 2 - 1, y0 + 11, 2, 2, escolhe(['#e06080', '#f0d040', '#f4f4f0'], sorte(jx, f, 2)));
  }
  // a sacada de madeira que corre a frente inteira
  r(c, 2, fachadaY - 4, w - 4, 2, '#6a4422');
  for (let k = 4; k < w - 4; k += 4) r(c, k, fachadaY - 3, 1, 3, '#5a3418');
  r(c, 0, fachadaY - 1, w, 1, 'rgba(0,0,0,0.35)');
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
    // ---------------- a Subura
    case 'insula-pombos':
      // os pombos na cumeeira e as manchas brancas que eles deixam na parede
      for (let k = 0; k < 7; k++) {
        const px = 4 + Math.floor(sorte(p.x, k, 11) * (w - 10));
        r(c, px, 1, 5, 3, '#8a8a94');
        r(c, px + 4, 0, 2, 2, '#6a6a74');
        r(c, px + 1, 4, 1, 1, '#e8a040');
      }
      for (let k = 0; k < 8; k++) r(c, Math.floor(sorte(p.x, k, 12) * (w - 3)), fachadaY + 2 + Math.floor(sorte(p.y, k, 13) * 10), 2, 3, '#f0ece4');
      break;
    case 'lavanderia':
      // as tinas com espuma na calçada e o vapor saindo da janela
      for (const tx of [4, w - 18]) {
        if (Math.abs(tx - portaX) < 18) continue;
        r(c, tx, total - 10, 14, 8, '#6a4a2a');
        r(c, tx + 1, total - 10, 12, 2, '#5a7a8a');
        for (let k = 0; k < 4; k++) r(c, tx + 2 + k * 3, total - 13 + (k % 2), 3, 3, '#f4f4f0');
      }
      for (let k = 0; k < 4; k++) r(c, 8 + k * 3, fachadaY - 4 - k * 4, 6 - k, 3, `rgba(240,240,240,${0.5 - k * 0.1})`);
      break;
    case 'insula-rachada': {
      // a rachadura que desce torta pela fachada inteira e a viga que escora a porta
      let cx = Math.floor(w * 0.6);
      for (let y = fachadaY + 2; y < total - 4; y += 2) {
        r(c, cx, y, 1, 2, '#3a2a20');
        cx += sorte(cx, y, 5) < 0.5 ? -1 : 1;
      }
      for (let k = 0; k < 20; k++) r(c, portaX + 18 - k, total - 3 - k, 3, 2, '#7a5a34');
      break;
    }
    case 'sapataria':
      // a tábua com as sandálias penduradas, cada par de uma cor (a Lei não falou nada de cor)
      r(c, portaX + 19, fachadaY + 4, w - portaX - 23, 1, '#3a2a1a');
      for (let k = 0; k < 4; k++) if (portaX + 21 + k * 6 < w - 6) r(c, portaX + 21 + k * 6, fachadaY + 5, 4, 7, escolhe(['#c84a3a', '#3a6ab4', '#e8b83a', '#4a9a5a', '#a8743a'], sorte(p.x, k, 14)));
      break;
    case 'taverna':
      // A PLACA DO CANECO TORTO pendurada num ferro e as ânforas de vinho do lado da porta
      r(c, portaX - 22, fachadaY + 1, 18, 1, '#2a2a2e');
      r(c, portaX - 20, fachadaY + 2, 1, 3, '#2a2a2e');
      r(c, portaX - 8, fachadaY + 2, 1, 3, '#2a2a2e');
      r(c, portaX - 22, fachadaY + 5, 16, 12, '#6a4020');
      r(c, portaX - 21, fachadaY + 6, 14, 10, '#8a5a30');
      for (let k = 0; k < 7; k++) r(c, portaX - 18 + Math.floor(k / 2), fachadaY + 8 + k, 6, 1, '#d8c8a0'); // o caneco, torto
      r(c, portaX - 11, fachadaY + 9, 2, 4, '#d8c8a0');
      for (let k = 0; k < 2; k++) {
        const ax = portaX + 26 + k * 8;
        r(c, ax, total - 16, 6, 12, '#b8683a');
        r(c, ax + 1, total - 18, 4, 2, '#a85a32');
      }
      break;
    case 'ferraria':
      // a fuligem, a chaminé com brasa, a bigorna na porta e as faíscas
      for (let k = 0; k < 6; k++) r(c, Math.floor(sorte(p.x, k, 30) * (w - 8)), fachadaY + 2, 8, 5 + (k % 3) * 3, 'rgba(30,24,20,0.35)');
      chamine(w - 18, true);
      r(c, portaX + 20, total - 10, 12, 4, '#3a3a40');
      r(c, portaX + 23, total - 6, 6, 4, '#2a2a30');
      r(c, portaX + 20, total - 10, 12, 1, '#6a6a72');
      for (let k = 0; k < 5; k++) r(c, portaX + 22 + Math.floor(sorte(p.x, k, 31) * 10), total - 16 - Math.floor(sorte(p.y, k, 32) * 8), 1, 1, '#f8c040');
      break;
    case 'insula-flores':
      // trepadeira subindo pela parede do lado
      for (let y = fachadaY - 18; y < total - 4; y += 3) r(c, 2 + Math.round(Math.sin(y / 5) * 2), y, 3, 2, y % 2 ? '#3a6a2c' : '#4a7a34');
      break;
    case 'padaria':
      // a chaminé do forno soltando fumaça e a cesta de pães na janela da frente
      chamine(6, true);
      for (let k = 0; k < 4; k++) r(c, 7 - k + Math.round(Math.sin(k) * 2), -2 - k * 4 + 4, 6, 3, `rgba(220,220,220,${0.45 - k * 0.1})`);
      r(c, portaX + 20, total - 12, 16, 8, '#a8743a');
      for (let k = 0; k < 4; k++) r(c, portaX + 21 + k * 4, total - 15, 4, 4, k % 2 ? '#d8a050' : '#c08a3a');
      break;
    case 'casa-calpurnia':
      // um banquinho na porta e uma vassoura encostada (a casa mais arrumada da rua)
      r(c, portaX - 14, total - 8, 10, 3, '#7a4a24');
      r(c, portaX - 13, total - 5, 2, 3, '#4a2a10');
      r(c, portaX - 7, total - 5, 2, 3, '#4a2a10');
      r(c, portaX + 24, total - 24, 1, 20, '#8a6a40');
      r(c, portaX + 22, total - 6, 5, 4, '#c8a860');
      break;
    case 'cofre': {
      // O COFRE DO COBRADOR: pedra em blocos (é o único prédio de pedra da Subura), a porta de ferro e o
      // olho do Censor pintado bem em cima dela
      r(c, portaX + 3, fachadaY - 8, 10, 6, '#e8dcc8');
      r(c, portaX + 6, fachadaY - 7, 4, 4, '#3a2a20');
      r(c, portaX + 7, fachadaY - 6, 2, 2, '#c8a040');
      break;
    }
    case 'oficina-fio':
      // os canos saindo pela parede, tortos, e a engrenagem de madeira pendurada como placa
      for (let k = 0; k < 4; k++) {
        const cx = w - 30 + k * 6;
        r(c, cx, fachadaY - 10 - k * 3, 3, 14 + k * 3, escolhe(['#9a7a4a', '#a88a50', '#8a6a3a'], k / 4));
        r(c, cx, fachadaY - 10 - k * 3, 3, 1, '#2a1e14');
      }
      r(c, portaX - 18, fachadaY + 4, 12, 12, '#a8743a');
      r(c, portaX - 15, fachadaY + 7, 6, 6, '#6a4a2a');
      for (const [dx, dy] of [[-2, 4], [12, 4], [4, -2], [4, 12]] as const) r(c, portaX - 18 + dx, fachadaY + 4 + dy, 2, 2, '#a8743a');
      break;
    case 'banhos':
      // a faixa de azulejo azul, o vapor saindo do telhado e as toalhas penduradas
      r(c, 0, fachadaY + 2, w, 4, '#3a7a9a');
      for (let k = 0; k < w; k += 6) r(c, k, fachadaY + 3, 3, 2, '#8ac0d8');
      for (let k = 0; k < 5; k++) r(c, 10 + k * 4, 10 - k * 3, 10 - k, 4, `rgba(240,240,240,${0.55 - k * 0.1})`);
      r(c, portaX + 20, total - 22, w - portaX - 26, 1, '#d8c8a0');
      for (let k = 0; k < 3; k++) if (portaX + 22 + k * 7 < w - 6) r(c, portaX + 22 + k * 7, total - 21, 5, 8, k % 2 ? '#f0ece0' : '#c8d8e0');
      break;
    case 'insula-remendada':
      // remendos de reboco de cores diferentes, cada um de uma época
      for (let k = 0; k < 6; k++) r(c, Math.floor(sorte(p.x, k, 40) * (w - 14)), fachadaY - 14 + Math.floor(sorte(p.y, k, 41) * 30), 10 + (k % 3) * 3, 6 + (k % 2) * 4, escolhe(['#d8b890', '#b8a080', '#e0d0b0', '#a89070'], sorte(k, 1, 42)));
      break;
    case 'insula-escura':
      // tábuas pregadas na porta e o escrito riscado na madeira
      r(c, portaX - 2, total - 20, PX + 4, 3, '#7a5a34');
      r(c, portaX - 2, total - 10, PX + 4, 3, '#7a5a34');
      r(c, portaX + 22, fachadaY + 8, 20, 1, '#e8dcc0');
      r(c, portaX + 22, fachadaY + 11, 14, 1, '#e8dcc0');
      break;
    case 'pombal':
      // a torrinha do pombal no telhado, com os buraquinhos
      r(c, w / 2 - 10, 2, 20, 16, '#c8b090');
      for (let k = 0; k < 3; k++) r(c, w / 2 - 7 + k * 6, 6, 3, 3, '#1e1a22');
      for (let k = 0; k < 3; k++) r(c, w / 2 - 7 + k * 6, 12, 3, 3, '#1e1a22');
      r(c, w / 2 - 12, 0, 24, 3, tom(p.telhado, -0.3));
      r(c, w / 2 + 3, 9, 4, 2, '#8a8a94');
      break;
    case 'termopolio':
      // O BALCÃO DE RUA: os potes enterrados no balcão de pedra e o fogareiro
      r(c, 4, total - 14, portaX - 8, 12, '#c8b8a0');
      r(c, 4, total - 14, portaX - 8, 2, '#e0d4c0');
      for (let k = 0; k < 3; k++) if (8 + k * 12 < portaX - 8) {
        r(c, 8 + k * 12, total - 15, 8, 3, '#6a4a2a');
        r(c, 9 + k * 12, total - 15, 6, 1, escolhe(['#a85a32', '#d8b040', '#6a2a3a'], k / 3));
      }
      r(c, portaX + 20, total - 18, 10, 2, '#e8762a');
      for (let k = 0; k < 3; k++) r(c, portaX + 22 + k, total - 24 - k * 4, 4, 3, `rgba(220,220,220,${0.4 - k * 0.1})`);
      break;
    case 'ervanaria':
      // maços de erva pendurados de cabeça para baixo e potinhos no peitoril
      r(c, 2, fachadaY + 2, w - 4, 1, '#5a3a1e');
      for (let k = 0; k < 7; k++) r(c, 4 + k * Math.floor((w - 12) / 6), fachadaY + 3, 4, 7 + (k % 3), escolhe(['#4a7a34', '#6a8a3a', '#a8b85a', '#7a5a8a'], sorte(p.x, k, 50)));
      break;
    case 'escola':
      // o aviso de fechada pregado na porta e a lousa velha encostada na parede
      r(c, portaX + 2, total - 20, 12, 8, '#f0e8d0');
      r(c, portaX + 4, total - 18, 8, 1, '#4a3a2a');
      r(c, portaX + 4, total - 16, 6, 1, '#4a3a2a');
      r(c, portaX + 6, total - 14, 3, 2, '#b83a2a');
      r(c, portaX + 22, total - 20, 22, 16, '#3a4a3a');
      r(c, portaX + 22, total - 20, 22, 2, '#7a5a34');
      r(c, portaX + 25, total - 15, 10, 1, '#d8d8d0');
      r(c, portaX + 37, total - 15, 2, 4, '#d8d8d0'); // o ponto de interrogação
      break;
    case 'insula-varais':
      // varais de uma janela para a outra, com roupa de todo mundo
      for (const vy of [fachadaY - 12, fachadaY + 3]) {
        r(c, 2, vy, w - 4, 1, '#d8c8a0');
        for (let k = 0; k < 8; k++) r(c, 4 + k * Math.floor((w - 12) / 7), vy + 1, 5, 6 + (k % 3), escolhe(['#c84a3a', '#3a6ab4', '#e8b83a', '#f0ece0', '#4a9a5a'], sorte(vy, k, 60)));
      }
      break;
    case 'carpintaria':
      // tábuas encostadas, um banco feito com a porta velha e serragem
      for (let k = 0; k < 4; k++) r(c, 4 + k * 4, total - 30 + k, 3, 28 - k, escolhe(['#a07040', '#946436', '#b08048'], k / 4));
      r(c, portaX + 20, total - 10, 20, 4, '#7a4a24');
      for (let k = 0; k < 3; k++) r(c, portaX + 22 + k * 6, total - 10, 1, 4, '#3a2010');
      for (let k = 0; k < 6; k++) r(c, portaX - 4 + Math.floor(sorte(p.x, k, 70) * 30), total - 3, 2, 1, '#d8b878');
      break;
    case 'estabulo':
      // a porta de baixo aberta com a mula olhando e o feno
      r(c, portaX + 4, total - 22, 8, 8, '#6a5a4a');
      r(c, portaX + 5, total - 26, 2, 5, '#5a4a3a');
      r(c, portaX + 9, total - 26, 2, 5, '#5a4a3a');
      r(c, portaX + 6, total - 18, 1, 1, '#1a1410');
      r(c, portaX + 9, total - 18, 1, 1, '#1a1410');
      for (let k = 0; k < 12; k++) r(c, portaX + 20 + Math.floor(sorte(p.x, k, 80) * 18), total - 12 + Math.floor(sorte(p.y, k, 81) * 9), 4, 2, k % 2 ? '#d8b848' : '#c8a838');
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
    case 'lembrancas':
      // as miniaturas penduradas no toldo e a placa com a máscara de gladiador
      r(c, 4, fachadaY - 2, w - 8, 3, '#a4523a');
      for (let k = 0; k < 6; k++) {
        const mx = 8 + k * 16;
        if (Math.abs(mx - portaX - 6) < 12) continue;
        r(c, mx + 2, fachadaY + 1, 1, 4, '#3a2a1a');
        r(c, mx, fachadaY + 5, 5, 7, ['#b8683a', '#c8a040', '#e8e0cc'][k % 3]!);
        r(c, mx + 1, fachadaY + 4, 3, 2, '#e0a878');
      }
      r(c, portaX - 2, fachadaY - 12, 20, 9, '#e8d8b8');
      r(c, portaX + 4, fachadaY - 11, 8, 7, '#8a8a92');
      r(c, portaX + 5, fachadaY - 9, 6, 1, '#1a1410');
      break;
    case 'apostas':
      // a lousa das apostas na parede, com os três nomes e as chances
      r(c, w - 34, fachadaY + 2, 28, 18, '#5a3a1e');
      r(c, w - 33, fachadaY + 3, 26, 16, '#2e3a2e');
      for (let k = 0; k < 4; k++) r(c, w - 31, fachadaY + 5 + k * 3, 12 + ((k * 7) % 8), 1, '#d8d8d0');
      for (let k = 0; k < 4; k++) r(c, w - 15, fachadaY + 5 + k * 3, 5, 1, k === 3 ? '#e84a3a' : '#e8b840');
      r(c, 4, total - 9, 6, 6, '#e8e0cc'); // um dado gigante de pedra na porta
      r(c, 6, total - 7, 2, 2, '#1a1410');
      break;
    case 'casa-arauto':
      // a corneta grande pendurada na fachada e o pano listrado de anunciar
      r(c, 6, fachadaY + 3, 22, 4, '#c8a040');
      r(c, 4, fachadaY + 1, 4, 8, '#e8c860');
      r(c, 26, fachadaY + 4, 4, 2, '#8a6a20');
      r(c, w - 26, fachadaY - 8, 20, 30, '#8a3a4a');
      for (let k = 0; k < 4; k++) r(c, w - 26, fachadaY - 6 + k * 7, 20, 2, '#e8d8b8');
      break;
    case 'almofadas':
      // almofadas empilhadas na porta e o toldo de amostra aberto
      r(c, 2, fachadaY - 4, w - 4, 6, '#c86a4a');
      for (let k = 0; k < w - 4; k += 8) r(c, 2 + k, fachadaY - 4, 4, 6, '#ecdcc0');
      for (let k = 0; k < 4; k++) r(c, w - 26 + (k % 2) * 2, total - 8 - k * 4, 18, 4, ['#4a7aa4', '#e8c890', '#8a3a6a', '#6a9a4a'][k]!);
      break;
    case 'hospedaria':
      // a placa com a cama e a espada, as botas na porta e a varanda com a roupa dos lutadores
      r(c, portaX - 24, fachadaY - 14, 20, 12, '#e8d8b8');
      r(c, portaX - 21, fachadaY - 8, 14, 4, '#7a4a32');
      r(c, portaX - 16, fachadaY - 13, 2, 9, '#a8a8b0');
      r(c, 4, fachadaY - 3, w - 8, 2, '#5a3418');
      for (let k = 0; k < 5; k++) r(c, 10 + k * 28, fachadaY - 1, 10, 8, ['#a43a2a', '#e8e0cc', '#5a6a8a', '#c8a040', '#6a7a4a'][k]!);
      for (let k = 0; k < 3; k++) r(c, portaX + 20 + k * 6, total - 7, 4, 5, '#5a3a1e');
      break;
    case 'refeitorio':
      // a chaminé com fumaça, o sino do almoço e os sacos de feijão
      chamine(w - 22, true);
      r(c, w - 20, 0, 6, 2, "rgba(220,220,220,0.4)");
      r(c, portaX + 20, fachadaY + 1, 1, 5, '#3a2a1a');
      r(c, portaX + 17, fachadaY + 6, 7, 6, '#c8a040');
      r(c, portaX + 20, fachadaY + 12, 1, 2, '#8a6a20');
      for (let k = 0; k < 3; k++) r(c, 4 + k * 8, total - 12, 7, 9, '#c8b078');
      break;
    case 'enfermaria':
      // o pano branco estendido na porta, as ervas secando e o cajado com a cobra pintado
      r(c, 4, fachadaY + 2, 10, 14, '#e8e0cc');
      r(c, 8, fachadaY + 3, 2, 12, '#6a4a2a');
      for (let k = 0; k < 4; k++) r(c, 6 + (k % 2) * 4, fachadaY + 4 + k * 3, 2, 2, '#4a8a4a');
      r(c, w - 14, fachadaY - 4, 1, 6, '#3a2a1a');
      for (let k = 0; k < 4; k++) r(c, w - 18 + k * 2, fachadaY + 2, 2, 6, '#6a8a3a');
      break;
    case 'armaria':
      // os escudos pendurados na fachada, cada um com uma pintura, e a grade de ferro
      for (let k = 0; k < 3; k++) {
        const sx = 4 + k * 12;
        if (Math.abs(sx - portaX) < 14) continue;
        r(c, sx, fachadaY + 2, 10, 12, ['#8a2a2a', '#3a5a8a', '#6a6a3a'][k]!);
        r(c, sx + 4, fachadaY + 3, 2, 10, '#c8a040');
      }
      r(c, w - 22, fachadaY - 10, 1, 30, '#a8a8b0'); // a lança encostada
      r(c, w - 23, fachadaY - 13, 3, 4, '#c8c8d0');
      break;
    case 'sala-brutus':
      // a porta com os noventa e nove riscos, o banco de pedra e a coroa de louros murcha
      for (let k = 0; k < 11; k++) r(c, portaX - 14 + k * 2, fachadaY + 4, 1, 6, '#3a2418');
      r(c, portaX - 15, fachadaY + 7, 22, 1, '#3a2418');
      r(c, w - 44, total - 10, 30, 6, '#a89c84');
      r(c, w - 44, total - 10, 30, 2, '#c8bca4');
      r(c, portaX + 3, fachadaY - 12, 10, 8, '#6a8a3a');
      r(c, portaX + 5, fachadaY - 10, 6, 4, tom(p.parede, -0.2));
      break;
    case 'forja-ludus':
      // as duas chaminés acesas, a bigorna na porta e o barril de água da têmpera
      chamine(10, true);
      chamine(26, true);
      r(c, portaX + 20, total - 10, 12, 4, '#3a3a40');
      r(c, portaX + 23, total - 6, 6, 4, '#2a2a30');
      r(c, 4, total - 12, 9, 10, '#5a3a1e');
      r(c, 5, total - 11, 7, 2, '#3a5a6a');
      break;
    case 'celas':
      // as janelinhas de grade, a placa e a corrente na porta
      for (let k = 0; k < 4; k++) {
        const jx = 10 + k * 36;
        if (Math.abs(jx - portaX) < 20) continue;
        r(c, jx, fachadaY + 4, 10, 6, '#1a1410');
        for (let f = 0; f < 3; f++) r(c, jx + 2 + f * 3, fachadaY + 4, 1, 6, '#6a6a72');
      }
      r(c, portaX - 2, fachadaY - 4, 20, 4, '#4a4a50');
      r(c, portaX + 14, total - 20, 2, 14, '#6a6a72');
      break;
    case 'trofeus':
      // o frontão com a coroa de louros de bronze e as duas tochas da entrada
      r(c, portaX - 8, fachadaY - 6, 32, 4, '#d8ccb0');
      r(c, portaX + 2, fachadaY - 14, 12, 8, '#c8a040');
      r(c, portaX + 5, fachadaY - 11, 6, 3, tom(p.telhado, -0.3));
      for (const tx of [portaX - 8, portaX + PX + 6]) {
        r(c, tx, total - 22, 3, 18, '#4a3a2a');
        r(c, tx - 1, total - 26, 5, 5, '#f2a03a');
      }
      break;
    case 'quarto-cassius':
      // O QUARTO DO CASSIUS: o escudo redondo pendurado do lado da porta, os rolos de pergaminho saindo da
      // janela e uma pilha de livros no degrau
      r(c, portaX - 22, fachadaY + 1, 16, 16, '#7a2a22');
      r(c, portaX - 20, fachadaY + 3, 12, 12, '#a43a2a');
      r(c, portaX - 16, fachadaY + 7, 4, 4, '#c8a040');
      r(c, portaX - 22, fachadaY + 1, 16, 1, '#c8a040');
      for (let k = 0; k < 4; k++) r(c, w - 34 + k * 5, fachadaY - 2, 4, 9, escolhe(['#e8dcb8', '#d8c8a0', '#f0e4c8'], k / 4));
      for (let k = 0; k < 3; k++) r(c, portaX + 20, total - 6 - k * 3, 10 - k * 2, 3, ['#6a3a2a', '#3a5a6a', '#8a6a2a'][k]!);
      break;
    case 'quarto-octavius':
      // O QUARTO DO OCTAVIUS: a rede de pesca estendida na parede, o remo cruzado com o tridente em cima da
      // porta e uma boia velha pendurada
      for (let y = 0; y < 16; y += 3) r(c, 6, fachadaY + y, 30, 1, '#c8b088');
      for (let x = 6; x < 37; x += 4) r(c, x, fachadaY, 1, 16, '#c8b088');
      for (let k = 0; k < 24; k++) r(c, portaX - 4 + k, fachadaY - 8 + Math.round(k * 0.3), 2, 2, '#8a6a40'); // o remo
      for (let k = 0; k < 24; k++) r(c, portaX - 4 + k, fachadaY - 1 - Math.round(k * 0.3), 1, 1, '#a8a8b0'); // o tridente
      r(c, portaX + 18, fachadaY - 10, 3, 3, '#a8a8b0'); r(c, portaX + 18, fachadaY - 12, 1, 2, '#a8a8b0'); r(c, portaX + 20, fachadaY - 12, 1, 2, '#a8a8b0');
      r(c, w - 24, fachadaY + 2, 12, 12, '#e8e0cc'); r(c, w - 21, fachadaY + 5, 6, 6, tom(p.parede, 0)); // a boia
      r(c, w - 24, fachadaY + 7, 12, 2, '#c03a2a');
      break;
    case 'quarto-helios':
      // O QUARTO DO HELIOS: o sol e a lua pintados na parede, a luneta de canos saindo da janela e três
      // estrelas de giz em cima da porta
      r(c, 8, fachadaY + 2, 12, 12, '#f2c14e'); r(c, 10, fachadaY + 4, 8, 8, '#f8d878');
      for (const [dx, dy] of [[-3, 6], [21, 6], [12, -3], [12, 15]] as const) r(c, 8 + dx, fachadaY + 2 + dy, 2, 2, '#f2c14e');
      r(c, 30, fachadaY + 2, 12, 12, '#d8dce8'); r(c, 34, fachadaY + 2, 10, 10, tom(p.parede, 0)); // a lua
      for (let k = 0; k < 3; k++) r(c, portaX + 2 + k * 6, fachadaY - 10, 2, 2, '#f0f0f0');
      r(c, w - 30, fachadaY - 4, 20, 4, '#b8843a'); r(c, w - 12, fachadaY - 5, 4, 6, '#8a6a2a'); // a luneta
      break;
    case 'salao-escuro':
      // O SALÃO ESCURO: parede de pedra sem janela, a porta preta e duas tochas apagadas
      r(c, portaX - 2, total - 30, PX + 4, 28, '#14121a');
      for (const tx of [portaX - 12, portaX + PX + 8]) {
        r(c, tx, total - 24, 3, 14, '#3a2a1a');
        r(c, tx - 1, total - 27, 5, 4, '#2a2420');
      }
      r(c, 6, fachadaY + 2, w - 12, 1, '#3a3640');
      break;
    case 'sala-batalhas':
      // A SALA DAS BATALHAS: o frontão com as espadas cruzadas e uma fileira de mosaicos (um quadradinho de
      // cor para cada chefão) em cima da porta
      r(c, portaX - 14, fachadaY - 10, PX + 28, 6, '#e8dcc8');
      for (let k = 0; k < 9; k++) r(c, portaX - 12 + k * 5, fachadaY - 9, 4, 4, ['#a43a2a', '#3a5a8a', '#c8a040', '#4a8a4a', '#6a3a8a', '#c86a2a', '#3a8a8a', '#8a2a4a', '#5a5a64'][k]!);
      for (let k = 0; k < 18; k++) {
        r(c, 10 + k, fachadaY + 2 + k * 0.7, 2, 2, '#b8b8c0');
        r(c, 28 - k, fachadaY + 2 + k * 0.7, 2, 2, '#b8b8c0');
      }
      r(c, 18, fachadaY + 14, 4, 4, '#c8a040');
      break;
    case 'augures':
      // OS ÁUGURES: o lituo (o cajado curvo) pintado em cima da porta e o poleiro das galinhas sagradas
      r(c, portaX + 6, fachadaY - 12, 2, 10, '#c8a040');
      r(c, portaX + 6, fachadaY - 14, 6, 2, '#c8a040');
      r(c, portaX + 10, fachadaY - 13, 2, 3, '#c8a040');
      r(c, 4, total - 14, 14, 2, '#6a4424');
      r(c, 6, total - 18, 4, 4, '#f0ead8');
      r(c, 12, total - 18, 4, 4, '#e8d8b0');
      r(c, 7, total - 19, 1, 1, '#c83a2a');
      break;
    case 'casa-sibila':
      // A CASA DA SIBILA: a meia-lua de bronze na porta e o relógio de sol pintado na parede
      r(c, portaX + 4, fachadaY - 8, 8, 4, '#c8a040');
      r(c, portaX + 6, fachadaY - 6, 4, 2, tom(p.parede, -0.1));
      r(c, w - 22, fachadaY + 6, 14, 10, '#ece8dc');
      for (let k = 0; k < 5; k++) r(c, w - 21 + k * 3, fachadaY + 7 + Math.abs(2 - k), 1, 6 - Math.abs(2 - k), '#5a5a6a');
      r(c, w - 16, fachadaY + 14, 4, 1, '#3a3a4a');
      break;
    case 'viveiro':
      // O VIVEIRO: a frente toda de treliça, com passarinhos coloridos e uma gaiola pendurada
      r(c, 4, fachadaY + 4, w - 8, 18, 'rgba(40,30,20,0.35)');
      for (let x = 6; x < w - 6; x += 5) r(c, x, fachadaY + 4, 1, 18, '#8a6a3a');
      for (let y = fachadaY + 8; y < fachadaY + 22; y += 5) r(c, 4, y, w - 8, 1, '#8a6a3a');
      for (let k = 0; k < 6; k++) r(c, 8 + k * Math.floor((w - 20) / 5), fachadaY + 6 + (k % 3) * 5, 3, 2, escolhe(['#c83a2a', '#3a8a5a', '#e8c860', '#4a8ac0'], sorte(k, 3, 7)));
      r(c, portaX + 22, fachadaY - 4, 1, 6, '#3a2a1a');
      r(c, portaX + 19, fachadaY + 2, 7, 8, '#a8844a');
      break;
    case 'escola-musica':
      // A ESCOLA DE MÚSICA: uma lira grande pintada em cima da porta e as notas (riscos) saindo da janela
      r(c, portaX + 2, fachadaY - 14, 2, 10, '#e8c860');
      r(c, portaX + 12, fachadaY - 14, 2, 10, '#e8c860');
      r(c, portaX + 2, fachadaY - 5, 12, 2, '#c8a040');
      for (let k = 0; k < 3; k++) r(c, portaX + 5 + k * 2, fachadaY - 13, 1, 8, '#f8f0d0');
      for (let k = 0; k < 4; k++) r(c, 12 + k * 6, fachadaY - 4 - k * 3, 2, 2, '#3a2a1a');
      break;
    case 'afrescos':
      // A CASA DOS AFRESCOS: a parede vermelha pompeiana com faixas pretas e figuras pintadas
      r(c, 0, fachadaY + 2, w, 2, '#1a1410');
      r(c, 0, total - 10, w, 3, '#1a1410');
      for (let k = 0; k < 3; k++) {
        const fx = 8 + k * Math.floor((w - 20) / 2);
        if (Math.abs(fx - portaX) < 18) continue;
        r(c, fx, fachadaY + 8, 10, 14, '#e8c890');
        r(c, fx + 1, fachadaY + 9, 8, 12, escolhe(['#3a8a5a', '#3a6aa8', '#e8c860'], k / 3));
        r(c, fx + 3, fachadaY + 11, 3, 6, '#e8c890');
      }
      break;
    case 'cozinha-palacio':
      // AS COZINHAS: chaminé fumando, os pernis pendurados na porta e as ânforas encostadas
      chamine(10, true);
      for (let k = 0; k < 3; k++) r(c, 6 + k * 4, fachadaY - 16 - k * 5, 5, 4, `rgba(200,200,200,${0.5 - k * 0.12})`);
      r(c, portaX - 2, fachadaY + 1, 20, 1, '#3a2a1a');
      for (let k = 0; k < 3; k++) r(c, portaX + 1 + k * 6, fachadaY + 2, 3, 6, '#9a4a2a');
      for (let k = 0; k < 3; k++) r(c, w - 20 + k * 5, total - 16, 4, 12, '#b8643a');
      break;
    case 'guarita':
      // A GUARITA: a parede de pedra, o escudo na porta e as duas lanças cruzadas
      for (let y = fachadaY + 4; y < total - 4; y += 6) for (let x = (y / 6) % 2 ? 0 : 6; x < w; x += 12) r(c, x, y, 1, 6, tom(p.parede, -0.25));
      r(c, portaX + 3, fachadaY - 10, 10, 9, '#8a2a2a');
      r(c, portaX + 7, fachadaY - 10, 2, 9, '#c8a040');
      for (let k = 0; k < 10; k++) { r(c, 4 + k, total - 6 - k * 2, 1, 2, '#8a6a3a'); r(c, 14 - k, total - 6 - k * 2, 1, 2, '#8a6a3a'); }
      break;
    case 'jardineiro':
      // A CASA DO JARDINEIRO: a parreira por cima da porta, as mudas na soleira e o carrinho de mão
      r(c, portaX - 6, fachadaY - 2, 28, 3, '#6a4424');
      for (let k = 0; k < 8; k++) r(c, portaX - 5 + k * 3, fachadaY + 1 + (k % 3), 2, 3, '#4a8a3a');
      r(c, portaX + 2, fachadaY + 3, 2, 2, '#7a2a6a');
      for (let k = 0; k < 3; k++) { r(c, 4 + k * 5, total - 10, 4, 6, '#b8643a'); r(c, 5 + k * 5, total - 14, 2, 4, '#4a8a3a'); }
      r(c, w - 22, total - 12, 14, 6, '#7a5a34');
      r(c, w - 10, total - 8, 4, 4, '#3a2a1a');
      break;
    case 'velas':
      // AS VELAS DA LUCINA: as velas acesas na janela e um maço de velas pendurado no gancho
      for (let k = 0; k < 4; k++) {
        r(c, 6 + k * 5, fachadaY + 10, 2, 6, '#f0e8d0');
        r(c, 6 + k * 5, fachadaY + 8, 2, 2, '#f8d060');
      }
      r(c, portaX + 20, fachadaY, 1, 4, '#3a2a1a');
      for (let k = 0; k < 4; k++) r(c, portaX + 18 + k, fachadaY + 4, 1, 10, '#f0e8d0');
      break;
    case 'ex-votos':
      // OS EX-VOTOS: a prateleira de fora com mãos, pés e olhos de barro, e a placa de "promessas"
      r(c, 4, fachadaY + 14, w - 8, 2, '#6a4424');
      for (let k = 0; k < 5; k++) {
        const ex = 6 + k * Math.floor((w - 16) / 4);
        if (Math.abs(ex - portaX - 6) < 12) continue;
        r(c, ex, fachadaY + 9, 4, 5, '#c8a888');
        if (k % 2) r(c, ex + 1, fachadaY + 11, 2, 1, '#3a2a1a');
      }
      r(c, portaX - 4, fachadaY - 8, 24, 6, '#e8dcc0');
      for (let k = 0; k < 5; k++) r(c, portaX - 2 + k * 4, fachadaY - 6, 3, 1, '#5a3a2a');
      break;
    case 'termas-palatino':
      // AS TERMAS DO PALÁCIO: o vapor saindo pelo telhado, a cúpula pequena e a escadinha de mármore
      r(c, w / 2 - 10, fachadaY - 14, 20, 8, tom(p.telhado, 0.2));
      r(c, w / 2 - 6, fachadaY - 18, 12, 4, tom(p.telhado, 0.3));
      for (let k = 0; k < 4; k++) r(c, w / 2 - 4 + Math.round(Math.sin(k) * 3), fachadaY - 24 - k * 5, 6 - k, 4, `rgba(240,240,250,${0.55 - k * 0.12})`);
      for (let k = 0; k < 2; k++) r(c, portaX - 6 - k * 2, total - 4 + k * 2, PX + 12 + k * 4, 2, k ? '#d8ccb0' : '#ece8dc');
      break;
    case 'panteao':
      // O PANTEÃO: o pórtico de oito colunas, o frontão com a inscrição e a cúpula atrás com o furo no alto
      for (let k = 0; k < 12; k++) r(c, w / 2 - 6 - k * 3, fachadaY - 6 - (11 - k) * 1.4, 12 + k * 6, 2, tom(p.parede, -0.04 - k * 0.01));
      r(c, 6, fachadaY - 6, w - 12, 4, tom(p.parede, -0.16));
      for (let k = 0; k < 16; k++) r(c, 14 + k * Math.floor((w - 32) / 15), fachadaY - 5, 2, 1, '#6a645a');
      for (let k = 0; k < 8; k++) { const cx = 8 + k * Math.floor((w - 22) / 7); r(c, cx, fachadaY - 2, 6, total - fachadaY - 2, tom(p.parede, 0.08)); r(c, cx + 1, fachadaY - 2, 1, total - fachadaY - 2, tom(p.parede, -0.12)); r(c, cx - 1, fachadaY - 3, 8, 2, tom(p.parede, -0.1)); }
      r(c, w / 2 - 3, fachadaY - 30, 6, 3, '#2a2a30');
      break;
    case 'escola-retorica':
      // A ESCOLA DE RETÓRICA: a tábua pregada na porta (FECHADA), os bustos dos oradores no beiral
      r(c, portaX - 3, fachadaY + 10, PX + 6, 4, '#6a4a2a'); r(c, portaX - 1, fachadaY + 11, PX + 2, 1, '#e8e0cc');
      for (let k = 0; k < 3; k++) { r(c, 6 + k * 10, fachadaY - 8, 5, 5, '#d8d4cc'); r(c, 5 + k * 10, fachadaY - 3, 7, 3, '#b8b4ac'); }
      break;
    case 'casa-atores':
      // A CASA DOS ATORES: a cortina vermelha na janela, o cartaz rasgado da última peça e uma coroa de palco
      r(c, 4, fachadaY + 4, 10, 12, '#9a2a2a'); r(c, 8, fachadaY + 4, 2, 12, '#6a1a1a');
      r(c, w - 16, fachadaY + 6, 11, 14, '#e8d8b0'); r(c, w - 14, fachadaY + 8, 7, 2, '#9a3a3a'); r(c, w - 14, fachadaY + 12, 5, 1, '#5a4a3a'); r(c, w - 8, fachadaY + 16, 3, 4, '#c8b48a');
      r(c, portaX + 4, fachadaY - 8, 8, 3, '#c8a040'); for (let k = 0; k < 3; k++) r(c, portaX + 4 + k * 3, fachadaY - 11, 2, 3, '#c8a040');
      break;
    case 'loja-mascaras':
      // A LOJA DE MÁSCARAS: as máscaras penduradas na frente, uma rindo, uma chorando, e a lisa no meio
      for (let k = 0; k < 3; k++) {
        const mx = 4 + k * 10;
        r(c, mx, fachadaY + 6, 8, 9, k === 1 ? '#e8e4dc' : k ? '#c8d8e8' : '#e8c8a0');
        if (k !== 1) { r(c, mx + 1, fachadaY + 8, 2, 2, '#2a2a2a'); r(c, mx + 5, fachadaY + 8, 2, 2, '#2a2a2a'); r(c, mx + 2, fachadaY + (k ? 13 : 11), 4, 1, '#2a2a2a'); r(c, mx + (k ? 1 : 2), fachadaY + 12, 1, 1, '#2a2a2a'); }
      }
      break;
    case 'encadernador':
      // O ENCADERNADOR: os livros abertos secando no parapeito, a placa com o livro costurado e o fio
      for (let k = 0; k < 4; k++) { r(c, 3 + k * 7, fachadaY + 14, 6, 3, '#e8e0cc'); r(c, 6 + k * 7, fachadaY + 14, 1, 3, '#8a3a2a'); r(c, 3 + k * 7, fachadaY + 13, 3, 1, '#2a2420'); }
      r(c, portaX - 1, fachadaY - 9, 16, 7, '#5a3a2a'); r(c, portaX + 3, fachadaY - 8, 8, 5, '#e8e0cc'); r(c, portaX + 7, fachadaY - 8, 1, 5, '#8a3a2a');
      break;
    case 'livros-salvos':
      // OS LIVROS SALVOS DO FOGO: a parede manchada de fuligem, os rolos empilhados na frente e a placa
      for (let k = 0; k < 6; k++) r(c, 2 + k * 6, fachadaY - 2 + (k % 3) * 2, 5, 6 + (k % 2) * 4, 'rgba(30,24,20,0.35)');
      for (let k = 0; k < 5; k++) { r(c, 4 + k * 4, total - 8 - (k % 2) * 3, 4, 3, '#d8c8a0'); r(c, 4 + k * 4, total - 8 - (k % 2) * 3, 1, 3, '#7a5a3a'); }
      r(c, portaX - 2, fachadaY - 9, 18, 6, '#3a2a1e'); r(c, portaX, fachadaY - 7, 14, 1, '#e8a040');
      break;
    case 'casa-bibliotecaria':
      // A CASA DA BIBLIOTECÁRIA: o vaso de papiro na porta, a corujinha de pedra e as chaves penduradas
      r(c, portaX - 8, total - 12, 6, 8, '#8a5a3a'); for (let k = 0; k < 4; k++) r(c, portaX - 9 + k * 2, total - 20 + (k % 2) * 2, 1, 8, '#6a8a3a');
      r(c, w - 10, fachadaY - 8, 6, 7, '#9a948c'); r(c, w - 9, fachadaY - 6, 1, 1, '#2a2a2a'); r(c, w - 6, fachadaY - 6, 1, 1, '#2a2a2a');
      for (let k = 0; k < 2; k++) { r(c, portaX + 14 + k * 4, fachadaY + 4, 1, 4, '#8a8a92'); r(c, portaX + 13 + k * 4, fachadaY + 8, 3, 2, k ? '#5a4a3a' : '#c8a040'); }
      break;
    case 'casa-redes':
      // A CASA DAS REDES DA NONA: a rede de pesca pendurada na frente, com as boias de cortiça, e o remo
      for (let k = 0; k < 7; k++) r(c, 3 + k * 4, fachadaY + 2, 1, 16, 'rgba(90,74,54,0.7)');
      for (let k = 0; k < 5; k++) r(c, 2, fachadaY + 4 + k * 3, 28, 1, 'rgba(90,74,54,0.7)');
      for (let k = 0; k < 4; k++) r(c, 4 + k * 7, fachadaY + 18, 3, 3, '#d8a040');
      r(c, w - 6, fachadaY - 2, 2, total - fachadaY - 2, '#7a5a34'); r(c, w - 7, total - 10, 4, 7, '#8a6440');
      break;
    case 'forno-tulia':
      // O FORNO DA TÚLIA: a boca do forno de tijolo do lado, com a fumaça, e os pães na tábua da janela
      r(c, 3, total - 18, 12, 15, '#a4502e'); r(c, 5, total - 13, 8, 8, '#2a1a10'); r(c, 6, total - 10, 6, 4, '#e07a2a');
      for (let k = 0; k < 3; k++) r(c, 6 + k * 2, fachadaY - 8 - k * 4, 3, 3, 'rgba(200,196,188,0.5)');
      r(c, w - 16, fachadaY + 14, 12, 2, '#7a5a34'); for (let k = 0; k < 3; k++) r(c, w - 15 + k * 4, fachadaY + 11, 3, 3, '#d8a050');
      break;
    case 'templo-jano':
      // O SANTUÁRIO DE JANO: as duas caras (uma olhando para cada lado) em cima da porta e as duas colunas
      r(c, portaX + 1, fachadaY - 12, 14, 9, '#d8d0bc');
      r(c, portaX + 2, fachadaY - 10, 1, 1, '#3a3a3a'); r(c, portaX + 1, fachadaY - 7, 3, 1, '#8a7a64');
      r(c, portaX + 13, fachadaY - 10, 1, 1, '#3a3a3a'); r(c, portaX + 12, fachadaY - 7, 3, 1, '#8a7a64');
      r(c, portaX + 7, fachadaY - 12, 2, 9, '#a89c84');
      for (const cx of [portaX - 5, portaX + PX + 2]) { r(c, cx, fachadaY, 4, total - fachadaY - 2, tom(p.parede, 0.06)); r(c, cx - 1, fachadaY - 1, 6, 2, tom(p.parede, -0.12)); }
      break;
    case 'estaleiro':
      // O ESTALEIRO DO TITO: o casco de barco pela metade na frente, as costelas de madeira, e o machado
      r(c, 3, total - 9, w / 2, 5, '#7a5a34'); for (let k = 0; k < 5; k++) r(c, 4 + k * 4, total - 18 + Math.abs(2 - k), 2, 10 - Math.abs(2 - k), '#8a6440');
      r(c, w - 10, fachadaY + 6, 1, 10, '#5a3a1e'); r(c, w - 12, fachadaY + 5, 5, 3, '#a8a8b0');
      break;
    case 'horreo':
      // O HÓRREO DO TRIGO: os sacos empilhados na frente, a balança grande e as janelinhas altas de ventilação
      for (let k = 0; k < 4; k++) { r(c, 4 + k * 6, total - 9, 6, 6, '#d8c8a0'); r(c, 6 + k * 6, total - 10, 2, 1, '#8a7a5a'); }
      for (let k = 0; k < 3; k++) { r(c, 7 + k * 6, total - 14, 6, 5, '#ccb890'); }
      for (let k = 0; k < 5; k++) r(c, 6 + k * Math.floor((w - 14) / 4), fachadaY - 6, 3, 2, '#3a2a1e');
      r(c, w - 12, fachadaY + 2, 1, 10, '#5a5a5a'); r(c, w - 16, fachadaY + 3, 9, 1, '#5a5a5a'); r(c, w - 17, fachadaY + 4, 3, 2, '#8a8a92'); r(c, w - 9, fachadaY + 4, 3, 2, '#8a8a92');
      break;
    case 'taberna-peixe':
      // A TABERNA DO PEIXE FRITO: o peixe de madeira pintado na placa, a frigideira pendurada e as mesinhas
      r(c, portaX - 2, fachadaY - 9, 18, 7, '#3a6a8a'); r(c, portaX + 2, fachadaY - 7, 9, 3, '#c8c8d0'); r(c, portaX + 11, fachadaY - 8, 3, 5, '#c8c8d0'); r(c, portaX + 3, fachadaY - 7, 1, 1, '#2a2a2a');
      r(c, w - 10, fachadaY + 4, 6, 6, '#3a3a3e'); r(c, w - 8, fachadaY + 1, 1, 3, '#3a3a3e');
      for (let k = 0; k < 2; k++) { r(c, 3 + k * 9, total - 9, 7, 2, '#8a6440'); r(c, 6 + k * 9, total - 7, 1, 4, '#5a3a1e'); }
      break;
    case 'farol':
      // O FAROL: a base de pedra grossa, a porta em arco com a argola de ferro e as pedras grandes do mar
      r(c, portaX - 3, fachadaY - 3, 14, 2, '#b8b0a0'); r(c, portaX + 8, fachadaY + 8, 2, 2, '#3a3a3e');
      for (let k = 0; k < 4; k++) r(c, 2 + k * 26, total - 5, 9, 4, '#8a8478');
      break;
    case 'casa-faroleiro':
      // A CASA DO FAROLEIRO: a lanterna grande na parede, o sino de nevoeiro e a luneta na janela
      r(c, portaX + 15, fachadaY + 2, 6, 8, '#3a3a3e'); r(c, portaX + 16, fachadaY + 3, 4, 6, '#f0c860'); r(c, portaX + 17, fachadaY, 2, 2, '#3a3a3e');
      r(c, 4, fachadaY - 6, 1, 5, '#5a3a1e'); r(c, 2, fachadaY - 1, 5, 5, '#c8a040'); r(c, 4, fachadaY + 4, 1, 1, '#8a6a2a');
      r(c, w - 12, fachadaY + 12, 8, 2, '#8a6a2a');
      break;
    case 'posto-porta':
      // O POSTO DA PORTA: o escudo com a águia da Lei pendurado, o banquinho do guarda e as lanças encostadas
      r(c, portaX + 3, fachadaY - 12, 10, 10, '#8a2a2a'); r(c, portaX + 5, fachadaY - 10, 6, 6, '#c8a040'); r(c, portaX + 7, fachadaY - 9, 2, 4, '#8a2a2a');
      for (let k = 0; k < 3; k++) { r(c, w - 10 + k * 3, fachadaY + 2, 1, total - fachadaY - 4, '#6a4a2a'); r(c, w - 11 + k * 3, fachadaY, 3, 3, '#a8a8b0'); }
      r(c, 6, total - 8, 10, 3, '#6a4a2a');
      break;
    case 'pousada-milha':
      // A POUSADA DA ÚLTIMA MILHA: a placa com a cama desenhada, as malas na porta e o cavalo amarrado
      r(c, portaX - 2, fachadaY - 10, 18, 8, '#8a6440'); r(c, portaX + 1, fachadaY - 7, 12, 3, '#e8e0cc'); r(c, portaX + 1, fachadaY - 8, 3, 2, '#e8e0cc');
      for (let k = 0; k < 2; k++) r(c, 4 + k * 8, total - 10, 7, 6, k ? '#6a4a2a' : '#8a5a3a');
      r(c, w - 6, total - 18, 2, 14, '#5a3a1e');
      break;
    case 'tumba-gladiadores':
      // O TÚMULO DOS GLADIADORES: as espadas cruzadas em cima da porta, os escudos gastos na parede e a
      // coroa de louro seca
      for (let k = 0; k < 10; k++) { r(c, portaX - 2 + k * 2, fachadaY - 2 - k * 1.2, 2, 2, '#a8a8b0'); r(c, portaX + 16 - k * 2, fachadaY - 2 - k * 1.2, 2, 2, '#a8a8b0'); }
      for (let k = 0; k < 3; k++) { r(c, 4 + k * 12, fachadaY + 8, 9, 10, '#7a3a2a'); r(c, 7 + k * 12, fachadaY + 11, 3, 4, '#c8a040'); }
      break;
    case 'lapidario':
      // O LAPIDÁRIO: as lápides prontas encostadas na frente, uma com o nome pela metade, e o pó de pedra
      for (let k = 0; k < 3; k++) { r(c, 4 + k * 9, total - 16, 7, 12, '#d8d4cc'); r(c, 5 + k * 9, total - 18, 5, 2, '#d8d4cc'); r(c, 5 + k * 9, total - 12, 5 - (k === 2 ? 3 : 0), 1, '#5a5a5a'); }
      r(c, 2, total - 4, w - 4, 2, 'rgba(230,226,218,0.6)');
      break;
    case 'casa-carpideiras':
      // A CASA DAS CARPIDEIRAS: os véus pretos secando no varal e a jarrinha das lágrimas na janela
      r(c, 2, fachadaY + 3, w - 4, 1, '#3a2a1a');
      for (let k = 0; k < 4; k++) r(c, 4 + k * 8, fachadaY + 4, 6, 9 + (k % 2) * 3, '#2a2430');
      r(c, w - 12, fachadaY + 15, 5, 7, '#a8c8d8');
      break;
    case 'tabulario': {
      // O TABULÁRIO DA LEI: o frontão triangular de pedra, as colunas na frente, a faixa com as letras
      // gravadas e o selo da Lei (a balança) em cima da porta
      for (let k = 0; k < 10; k++) r(c, w / 2 - 4 - k * 4, fachadaY - 4 - (9 - k) * 2, 8 + k * 8, 2, tom(p.parede, -0.05 - k * 0.01));
      r(c, 4, fachadaY - 4, w - 8, 3, tom(p.parede, -0.18));
      for (let k = 0; k < 14; k++) r(c, 10 + k * Math.floor((w - 24) / 13), fachadaY + 1, 3, 1, '#5a5a64');
      for (let k = 0; k < 6; k++) { const cx = 8 + k * Math.floor((w - 20) / 5); r(c, cx, fachadaY + 4, 6, total - fachadaY - 8, tom(p.parede, 0.06)); r(c, cx + 1, fachadaY + 4, 1, total - fachadaY - 8, tom(p.parede, -0.12)); r(c, cx - 1, fachadaY + 3, 8, 2, tom(p.parede, -0.1)); }
      r(c, portaX + 2, fachadaY - 12, 12, 1, '#8a8a92'); r(c, portaX + 7, fachadaY - 16, 2, 5, '#8a8a92');
      r(c, portaX + 1, fachadaY - 11, 4, 2, '#8a8a92'); r(c, portaX + 11, fachadaY - 11, 4, 2, '#8a8a92');
      break;
    }
    case 'casa-escrivao':
      // A CASA DO ESCRIVÃO: tabuinhas de cera penduradas na janela e uma pilha de rolos na porta
      for (let k = 0; k < 4; k++) { r(c, 6 + k * 6, fachadaY + 6, 1, 3, '#5a4a3a'); r(c, 4 + k * 6, fachadaY + 9, 5, 7, '#c8a868'); r(c, 5 + k * 6, fachadaY + 10, 3, 5, '#e8d498'); }
      for (let k = 0; k < 3; k++) r(c, w - 14, total - 6 - k * 3, 10, 3, k % 2 ? '#e8dcc0' : '#d8c8a0');
      break;
    case 'oficina-engrenagens':
      // A OFICINA DAS ENGRENAGENS: duas engrenagens de bronze presas na parede, uma grande e uma pequena,
      // encaixadas, e a fumacinha da forja pequena
      for (const [cx, cy, rr] of [[14, fachadaY + 12, 7], [25, fachadaY + 8, 4]] as const) {
        for (let a = 0; a < 12; a++) r(c, Math.round(cx + Math.cos((a / 12) * Math.PI * 2) * (rr + 1)) - 1, Math.round(cy + Math.sin((a / 12) * Math.PI * 2) * (rr + 1)) - 1, 3, 3, '#a8742a');
        r(c, cx - rr, cy - rr, rr * 2, rr * 2, '#c8943a');
        r(c, cx - 2, cy - 2, 4, 4, '#5a3a1e');
      }
      for (let k = 0; k < 3; k++) r(c, w - 14 + k, fachadaY - 12 - k * 5, 5 - k, 4, `rgba(90,90,96,${0.5 - k * 0.12})`);
      break;
    case 'fundicao':
      // A FUNDIÇÃO: a chaminé grossa soltando fumaça escura e a boca do forno brilhando ao lado da porta
      r(c, w - 16, fachadaY - 20, 10, 20, tom(p.parede, -0.2));
      for (let k = 0; k < 4; k++) r(c, w - 17 + k * 2, fachadaY - 26 - k * 6, 10 - k, 5, `rgba(50,46,46,${0.6 - k * 0.12})`);
      r(c, 6, total - 16, 12, 10, '#2a1a10'); r(c, 8, total - 13, 8, 6, '#e05a1a'); r(c, 10, total - 11, 4, 3, '#f0b040');
      break;
    case 'relojoeiro':
      // OS RELÓGIOS DE ÁGUA: o relógio grande na parede (o mostrador com o ponteiro) e a bica pingando na bacia
      r(c, 6, fachadaY + 2, 16, 16, '#e8e0cc'); r(c, 7, fachadaY + 3, 14, 14, '#3a6a7a'); r(c, 8, fachadaY + 4, 12, 12, '#f0ece0');
      r(c, 13, fachadaY + 6, 2, 5, '#1a1410'); r(c, 13, fachadaY + 10, 5, 2, '#1a1410');
      r(c, w - 10, fachadaY + 10, 2, 6, '#8a8a92'); r(c, w - 14, total - 8, 10, 4, '#9a9284'); r(c, w - 13, total - 8, 8, 2, '#6aa0c0');
      break;
    case 'casa-automatos':
      // OS BONECOS DE CORDA: um boneco de latão sentado na janela, com a chave nas costas, e um passarinho
      // de metal pendurado na porta
      r(c, 8, fachadaY + 8, 8, 10, '#c8a040'); r(c, 9, fachadaY + 4, 6, 5, '#d8b050'); r(c, 10, fachadaY + 6, 1, 1, '#1a1410'); r(c, 13, fachadaY + 6, 1, 1, '#1a1410');
      r(c, 16, fachadaY + 11, 3, 1, '#8a8a92'); r(c, 18, fachadaY + 10, 1, 3, '#8a8a92');
      r(c, portaX + 6, fachadaY - 6, 1, 4, '#5a4a3a'); r(c, portaX + 4, fachadaY - 2, 6, 3, '#a8a8b0'); r(c, portaX + 9, fachadaY - 3, 2, 2, '#a8a8b0');
      break;
    case 'ferro-velho':
      // O FERRO-VELHO: a pilha de sucata encostada na parede (uma roda, um capacete, canos) e a placa torta
      r(c, 2, total - 12, 18, 8, '#6a6a68'); r(c, 4, total - 18, 8, 8, '#5a5a5e'); r(c, 6, total - 16, 4, 4, '#2a2a2e');
      r(c, 12, total - 15, 6, 4, '#8a6a3a'); r(c, 3, total - 9, 16, 2, '#8a8a92');
      r(c, w - 22, fachadaY + 2, 16, 6, '#8a6440'); r(c, w - 20, fachadaY + 4, 12, 1, '#3a2a1a');
      break;
    case 'oficina-lacrada':
      // A OFICINA LACRADA: tábuas pregadas em X na porta, o selo da Lei de cera vermelha e as janelas tampadas
      for (let k = 0; k < 10; k++) { r(c, portaX + k * 1.6, total - 20 + k * 2, 3, 2, '#7a5a34'); r(c, portaX + 14 - k * 1.6, total - 20 + k * 2, 3, 2, '#7a5a34'); }
      r(c, portaX + 5, total - 13, 6, 6, '#a42a2a'); r(c, portaX + 7, total - 11, 2, 2, '#e8c040');
      for (let k = 0; k < 3; k++) r(c, 4, fachadaY + 6 + k * 4, 16, 2, '#6a4a2a');
      break;
    case 'vestiario-termas':
      // O VESTIÁRIO: a fileira de ganchos com toalhas brancas e sandálias na porta
      for (let k = 0; k < 6; k++) { r(c, 6 + k * 7, fachadaY + 6, 1, 2, '#5a4a3a'); r(c, 4 + k * 7, fachadaY + 8, 5, 8, k % 2 ? '#f0ece0' : '#d8e4ec'); }
      for (let k = 0; k < 3; k++) r(c, portaX + 20 + k * 6, total - 5, 4, 2, '#8a5a34');
      break;
    case 'oleos-flavia':
      // OS ÓLEOS DA FLÁVIA: frascos coloridos na prateleira da janela e um ramo de rosas pendurado
      r(c, 4, fachadaY + 14, 30, 2, '#6a4a2a');
      for (let k = 0; k < 6; k++) r(c, 6 + k * 5, fachadaY + 8 - (k % 2) * 2, 3, 6 + (k % 2) * 2, ['#c84a6a', '#e0b040', '#5a8ac8', '#8ac86a', '#b86ac8', '#e08a4a'][k] as string);
      for (let k = 0; k < 4; k++) r(c, w - 12 + (k % 2) * 3, fachadaY + 4 + k * 3, 3, 3, '#c83a4a');
      break;
    case 'massagem-ticio':
      // A MASSAGEM DO TÍCIO: a maca de madeira encostada, o pote de óleo e a placa com a mão
      r(c, w - 30, total - 14, 22, 4, '#8a6440'); r(c, w - 28, total - 10, 2, 6, '#6a4424'); r(c, w - 12, total - 10, 2, 6, '#6a4424');
      r(c, portaX + 2, fachadaY - 10, 12, 8, '#d8c8a0'); r(c, portaX + 5, fachadaY - 8, 6, 4, '#b07a54');
      r(c, 6, total - 12, 7, 8, '#c87a4a');
      break;
    case 'taberna-vapor':
      // A TABERNA DO VAPOR: a fumacinha saindo da chaminé, o balcão com jarras e o banco cheio de gente
      for (let k = 0; k < 4; k++) r(c, w - 16 + Math.round(Math.sin(k) * 3), fachadaY - 12 - k * 5, 6 - k, 4, `rgba(240,240,250,${0.55 - k * 0.12})`);
      r(c, 4, total - 14, 28, 4, '#6a4424');
      for (let k = 0; k < 4; k++) r(c, 6 + k * 7, total - 20, 4, 6, '#b8643a');
      break;
    case 'copistas':
      // OS COPISTAS: a placa com a pena e o tinteiro, e rolos secando no varal da janela
      r(c, portaX - 4, fachadaY - 9, 24, 7, '#e8dcc0');
      r(c, portaX + 2, fachadaY - 8, 1, 5, '#2a2420'); r(c, portaX + 3, fachadaY - 9, 3, 2, '#f8f0e0');
      r(c, portaX + 10, fachadaY - 6, 4, 3, '#2a2420');
      r(c, 4, fachadaY + 3, w - 8, 1, '#5a3a2a');
      for (let k = 0; k < 5; k++) { const rx = 6 + k * Math.floor((w - 14) / 4); if (Math.abs(rx - portaX - 6) < 12) continue; r(c, rx, fachadaY + 4, 3, 8, '#e8dcc0'); }
      break;
    case 'pergaminheiro':
      // O PERGAMINHEIRO: as peles esticadas em armações de madeira, secando na frente
      for (const fx of [4, w - 22]) {
        r(c, fx, total - 26, 18, 2, '#6a4424'); r(c, fx, total - 26, 2, 22, '#6a4424'); r(c, fx + 16, total - 26, 2, 22, '#6a4424');
        r(c, fx + 2, total - 24, 14, 14, '#e8d8b0');
        for (let k = 0; k < 4; k++) r(c, fx + 2 + k * 4, total - 25, 1, 2, '#3a2a1a');
      }
      break;
    case 'termas-agripa':
      // AS TERMAS DE AGRIPA: o frontão baixo com AGRIPA, o vapor e as duas ânforas de óleo na porta
      r(c, portaX - 12, fachadaY - 10, PX + 24, 8, '#ece8dc');
      for (let k = 0; k < 6; k++) r(c, portaX - 8 + k * 6, fachadaY - 8, 4, 3, '#5a6a7a');
      for (let k = 0; k < 4; k++) r(c, 10 + Math.round(Math.sin(k) * 3), fachadaY - 16 - k * 5, 6 - k, 4, `rgba(240,240,250,${0.5 - k * 0.1})`);
      for (const ax of [portaX - 10, portaX + PX + 4]) { r(c, ax, total - 14, 6, 10, '#c8a840'); r(c, ax + 1, total - 16, 4, 2, '#8a7a30'); }
      break;
    case 'arqueiro':
      // O ARQUEIRO: um arco grande pendurado na parede e o alvo pequeno pintado do lado da porta
      for (let k = 0; k < 14; k++) r(c, 8 + Math.round(Math.sin((k / 13) * Math.PI) * 6), fachadaY + 4 + k, 2, 1, '#6a4424');
      r(c, 9, fachadaY + 4, 1, 14, '#e8e0c8');
      for (let k = 0; k < 3; k++) r(c, w - 18 + k * 2, fachadaY + 6 + k * 2, 12 - k * 4, 12 - k * 4, k % 2 ? '#f0ece0' : '#a42a2a');
      break;
    case 'tinteiro':
      // O TINTEIRO: as manchas pretas na parede, o caldeirão fumando na porta e os potes de tinta na janela
      for (let k = 0; k < 6; k++) r(c, Math.floor(sorte(k, 3, 340) * (w - 10)) + 2, fachadaY + 4 + Math.floor(sorte(k, 4, 341) * 14), 4, 3, 'rgba(20,20,30,0.45)');
      r(c, w - 20, total - 12, 12, 8, '#2a2a30'); r(c, w - 19, total - 13, 10, 2, '#1a1a24');
      for (let k = 0; k < 3; k++) r(c, w - 16 + k, total - 18 - k * 4, 4, 3, `rgba(60,60,70,${0.5 - k * 0.12})`);
      for (let k = 0; k < 4; k++) r(c, 6 + k * 4, fachadaY + 12, 3, 4, '#1a1a24');
      break;
    case 'oficina-lentes':
      // AS LENTES DO PÓLIO: uma lente enorme pendurada como placa (brilhando) e a roda de polir na porta
      r(c, portaX + 6, fachadaY - 4, 1, 4, '#3a2a1a');
      for (let a = 0; a < 16; a++) r(c, Math.round(portaX + 6 + Math.cos((a / 16) * Math.PI * 2) * 6), Math.round(fachadaY - 12 + Math.sin((a / 16) * Math.PI * 2) * 6), 2, 2, '#8a6a3a');
      r(c, portaX + 2, fachadaY - 16, 9, 9, 'rgba(168,208,232,0.75)');
      r(c, portaX + 3, fachadaY - 15, 3, 2, '#f8fcff');
      r(c, 6, total - 14, 10, 10, '#7a7a80'); r(c, 9, total - 11, 4, 4, '#5a5a62');
      break;
    case 'oficina-canos':
      // O FAZEDOR DE CANOS: um cano de chumbo dobrado em S pendurado como placa, e o brilho do forno
      // pela grade da janela
      r(c, portaX - 14, fachadaY + 2, 10, 3, '#7a7a82'); r(c, portaX - 14, fachadaY + 2, 3, 10, '#7a7a82'); r(c, portaX - 14, fachadaY + 10, 10, 3, '#7a7a82');
      r(c, portaX - 13, fachadaY + 3, 8, 1, '#a8a8b0');
      r(c, w - 20, fachadaY + 8, 12, 10, 'rgba(232,118,42,0.35)');
      r(c, w - 16, total - 12, 12, 8, '#6a6a72'); r(c, w - 15, total - 11, 10, 1, '#9a9aa2');
      break;
    case 'casa-aquario':
      // A CASA DO AQUÁRIO: a gota azul pintada em cima da porta e a régua de medir água encostada na parede
      r(c, portaX + 6, fachadaY + 2, 4, 2, '#3e7aa0'); r(c, portaX + 5, fachadaY + 4, 6, 4, '#3e7aa0'); r(c, portaX + 6, fachadaY + 8, 4, 1, '#3e7aa0');
      r(c, portaX + 6, fachadaY + 4, 2, 2, '#a8d4ec');
      r(c, w - 10, fachadaY + 4, 3, total - fachadaY - 8, '#c8a868');
      for (let y = fachadaY + 6; y < total - 6; y += 4) r(c, w - 10, y, 3, 1, '#3a2a1a');
      break;
    case 'moinho':
      // O MOINHO: a mó de pedra pintada na placa, farinha branca grudada embaixo da parede e os sacos na porta
      for (let a = 0; a < 16; a++) r(c, Math.round(portaX + 8 + Math.cos((a / 16) * Math.PI * 2) * 6), Math.round(fachadaY + 6 + Math.sin((a / 16) * Math.PI * 2) * 4), 2, 2, '#8a8478');
      r(c, portaX + 7, fachadaY + 5, 3, 3, '#4a4440');
      for (let k = 0; k < 14; k++) r(c, Math.floor(sorte(k, 7, 460) * (w - 4)), total - 6 - Math.floor(sorte(7, k, 461) * 6), 3, 2, 'rgba(250,246,236,0.8)');
      r(c, portaX + PX + 2, total - 14, 8, 10, '#d8c8a0'); r(c, portaX + PX + 3, total - 15, 6, 2, '#b8a478');
      break;
    case 'templo-portuno':
      // O TEMPLO DE PORTUNO: duas colunas na frente da porta e a chave grande pintada no frontão
      for (const cx of [portaX - 10, portaX + PX + 4]) { r(c, cx, fachadaY + 2, 6, total - fachadaY - 6, '#f4ecd8'); r(c, cx + 4, fachadaY + 2, 2, total - fachadaY - 6, '#d8ccb4'); }
      r(c, portaX + 4, fachadaY - 10, 4, 4, '#c8a040'); r(c, portaX + 5, fachadaY - 6, 2, 5, '#c8a040'); r(c, portaX + 7, fachadaY - 3, 3, 1, '#c8a040');
      break;
    case 'casa-barqueiro':
      // A CASA DO BARQUEIRO: um remo cruzado pendurado em cima da porta e a corda enrolada no canto
      r(c, portaX - 6, fachadaY + 3, 28, 2, '#8a6440'); r(c, portaX + 16, fachadaY + 1, 6, 6, '#6a4424');
      for (let a = 0; a < 12; a++) r(c, Math.round(w - 12 + Math.cos((a / 12) * Math.PI * 2) * 5), Math.round(total - 10 + Math.sin((a / 12) * Math.PI * 2) * 3), 2, 2, '#c8b890');
      break;
    case 'mercado-boi':
      // O MERCADO DOS BOIS: a cabeça de boi pintada na placa, a cerca baixa e palha espalhada na frente
      r(c, portaX + 3, fachadaY + 2, 10, 8, '#8a5a3a'); r(c, portaX + 1, fachadaY + 1, 3, 2, '#e8e0cc'); r(c, portaX + 12, fachadaY + 1, 3, 2, '#e8e0cc'); r(c, portaX + 5, fachadaY + 7, 6, 2, '#c87a50');
      for (let x = 4; x < w - 4; x += 6) if (Math.abs(x - portaX - 8) > 14) r(c, x, total - 12, 2, 8, '#6a4424');
      r(c, 2, total - 10, w - 4, 2, '#8a6440');
      for (let k = 0; k < 16; k++) r(c, Math.floor(sorte(k, 9, 520) * (w - 6)), total - 3 - Math.floor(sorte(9, k, 521) * 3), 4, 1, '#d8c060');
      break;
    case 'templo-esculapio':
      // O TEMPLO DE ESCULÁPIO: quatro colunas brancas, a cobra verde enrolada no bastão pintada no frontão
      for (let k = 0; k < 4; k++) { const cx = 6 + k * Math.floor((w - 18) / 3); if (Math.abs(cx - portaX - 6) < 12) continue; r(c, cx, fachadaY + 2, 6, total - fachadaY - 6, '#faf6ec'); r(c, cx + 4, fachadaY + 2, 2, total - fachadaY - 6, '#ddd6c6'); }
      r(c, portaX + 7, fachadaY - 12, 2, 10, '#8a6440');
      for (let k = 0; k < 4; k++) r(c, portaX + (k % 2 ? 9 : 5), fachadaY - 11 + k * 2, 2, 2, '#4a7a5a');
      break;
    case 'casa-curas':
      // A CASA DAS CURAS: maços de ervas pendurados na janela e um vaso de arruda na porta
      for (let k = 0; k < 4; k++) { r(c, 6 + k * 4, fachadaY + 3, 1, 3, '#6a4424'); r(c, 5 + k * 4, fachadaY + 6, 3, 6, escolhe(['#5a8a3a', '#8a6a9a', '#a8a040', '#7a9a4a'], k / 4)); }
      r(c, portaX + PX + 2, total - 12, 8, 8, '#b06a3a'); r(c, portaX + PX + 3, total - 17, 6, 6, '#5a8a3a');
      break;
    case 'taberna-trastevere':
      // A TABERNA DO TRASTEVERE: o ramo de louro pendurado (sinal de vinho novo), o toldo listrado e o banco
      r(c, portaX - 4, fachadaY + 2, 24, 4, '#e4c89a'); for (let k = 0; k < 6; k++) r(c, portaX - 4 + k * 4, fachadaY + 2, 2, 4, '#9a4a2a');
      r(c, portaX + 18, fachadaY + 7, 6, 7, '#4a7a34'); r(c, portaX + 20, fachadaY + 6, 2, 2, '#6a4424');
      r(c, 4, total - 10, 16, 3, '#7a5a3a'); r(c, 5, total - 7, 2, 4, '#5a3a1e'); r(c, 17, total - 7, 2, 4, '#5a3a1e');
      break;
    case 'casa-pescador':
      // A CASA DO PESCADOR: peixes pendurados secando no varal da janela e uma rede jogada no telhadinho
      r(c, 4, fachadaY + 4, 24, 1, '#6a4424');
      for (let k = 0; k < 4; k++) { r(c, 6 + k * 6, fachadaY + 5, 3, 6, '#9ab0b8'); r(c, 6 + k * 6, fachadaY + 11, 3, 2, '#8aa0a8'); }
      for (let k = 0; k < 5; k++) r(c, w - 24 + k * 4, fachadaY - 6, 1, 6, '#b8a878');
      r(c, w - 24, fachadaY - 4, 18, 1, '#b8a878');
      break;
    case 'casa-lumen':
      // A CASA DO LUMEN: a lamparina azul na janela (a que nunca apaga) e as estrelas pintadas na porta
      r(c, 8, fachadaY + 8, 8, 8, '#1e1a30');
      r(c, 10, fachadaY + 10, 4, 4, '#6ab0ff');
      r(c, 9, fachadaY + 9, 6, 6, 'rgba(106,176,255,0.3)');
      for (let k = 0; k < 5; k++) r(c, portaX + 3 + Math.floor(sorte(k, 5, 400) * 10), total - 26 + Math.floor(sorte(5, k, 401) * 18), 1, 1, '#f8e070');
      break;
    case 'mapas-ceu':
      // OS MAPAS DO CÉU: um mapa azul-escuro cheio de estrelas pregado na parede e o compasso pendurado
      r(c, 6, fachadaY + 4, 22, 16, '#1e2a4a');
      for (let k = 0; k < 9; k++) r(c, 7 + Math.floor(sorte(k, 6, 402) * 20), fachadaY + 5 + Math.floor(sorte(6, k, 403) * 14), 1, 1, '#f8e070');
      r(c, 12, fachadaY + 8, 6, 1, '#8a9ab8'); r(c, 18, fachadaY + 8, 1, 5, '#8a9ab8');
      r(c, w - 16, fachadaY + 4, 1, 12, '#c8a040'); r(c, w - 12, fachadaY + 4, 1, 12, '#c8a040'); r(c, w - 16, fachadaY + 3, 5, 2, '#c8a040');
      break;
    case 'columbario':
      // O COLUMBÁRIO: a fachada cheia de nichinhos com urnas (parece um pombal) e a placa dos nomes
      for (let y = fachadaY + 4; y < total - 12; y += 7)
        for (let x = 4; x < w - 6; x += 8) {
          if (Math.abs(x - portaX - 4) < 14) continue;
          r(c, x, y, 6, 5, '#2a2420');
          r(c, x + 1, y + 1, 4, 4, escolhe(['#b8643a', '#c8b890', '#8a6a4a'], sorte(x, y, 240)));
        }
      r(c, portaX - 4, fachadaY - 8, 24, 6, '#ece4d4');
      for (let k = 0; k < 6; k++) r(c, portaX - 2 + k * 4, fachadaY - 6, 3, 1, '#5a4a3a');
      break;
    case 'tumba-padeiro':
      // O TÚMULO DO PADEIRO: as fileiras de buracos redondos (as bocas do forno, de pedra) e o friso
      // com os padeiros trabalhando
      for (let f = 0; f < 2; f++)
        for (let x = 6; x < w - 8; x += 10) {
          if (Math.abs(x - portaX - 4) < 14) continue;
          r(c, x, fachadaY + 4 + f * 9, 7, 6, '#3a3028');
          r(c, x + 1, fachadaY + 5 + f * 9, 5, 4, '#1a1410');
        }
      r(c, 0, fachadaY - 6, w, 5, '#c8b890');
      for (let k = 0; k < 8; k++) r(c, 4 + k * Math.floor((w - 10) / 7), fachadaY - 5, 3, 3, '#8a7a5a');
      break;
    case 'casa-fossor':
      // A CASA DO COVEIRO: a pá e a picareta encostadas, a lanterna apagada e um monte de terra
      r(c, 6, total - 22, 2, 18, '#6a4424'); r(c, 4, total - 8, 6, 4, '#7a7a80');
      r(c, 12, total - 20, 2, 16, '#6a4424'); r(c, 9, total - 21, 9, 2, '#7a7a80');
      r(c, w - 22, total - 8, 16, 6, '#6a5440'); r(c, w - 18, total - 11, 9, 3, '#7a6450');
      r(c, portaX + 18, fachadaY + 2, 1, 4, '#3a2a1a'); r(c, portaX + 16, fachadaY + 6, 5, 6, '#4a4038');
      break;
    case 'flores-mortos':
      // AS FLORES PARA OS MORTOS: as coroas penduradas na parede e os baldes de rosas na porta
      for (let k = 0; k < 3; k++) {
        const cx = 8 + k * Math.floor((w - 20) / 2);
        if (Math.abs(cx - portaX - 4) < 12) continue;
        for (let a = 0; a < 12; a++) r(c, Math.round(cx + Math.cos((a / 12) * Math.PI * 2) * 5), Math.round(fachadaY + 12 + Math.sin((a / 12) * Math.PI * 2) * 5), 2, 2, a % 3 ? '#4a7a34' : '#e8e0f0');
      }
      for (let k = 0; k < 2; k++) { r(c, portaX + 20 + k * 7, total - 10, 6, 6, '#7a7a80'); r(c, portaX + 20 + k * 7, total - 13, 6, 3, k ? '#e8e0f0' : '#c83a4a'); }
      break;
  }
}

/**
 * O COLISEU (Lote 4): visto meio de cima, como tudo em Roma. Em cima, a arquibancada em anéis (cada
 * setor de uma cor de pedra, com as escadinhas cortando), o camarote do Censor, a areia da arena no meio e
 * os mastros do toldo em volta. Embaixo, a parede curva de fora com os três andares de arcos e o sótão
 * com as janelinhas quadradas; no meio, a porta grande com as tochas.
 */
function pintarColiseu(c: Ctx, p: Predio, w: number, total: number) {
  const cx = w / 2;
  const rx = w / 2 - 4;
  // (medidas proporcionais à altura do desenho: o Coliseu cresceu, 05/12/2026)
  const cy = Math.round(total * 0.351);
  const ry = Math.round(total * 0.327);
  const faixa = total - 4 - (cy + ry); // a altura da parede de fora (no meio)
  const px = (x: number, y: number, cor: string) => r(c, x, y, 1, 1, cor);
  // o chão em volta (o pódio de travertino nas pontas, onde a parede curva não chega)
  r(c, 0, cy, w, total - cy, '#c8b890');
  for (let y = cy; y < total; y += 8) r(c, 0, y, w, 1, '#b4a47c');
  for (let x = 0; x < w; x += 16) r(c, x, cy, 1, total - cy, '#b4a47c');
  // a arquibancada: anéis, de fora para dentro
  const aneis: [number, string, string][] = [
    [1.0, '#b8a888', '#a0906e'], // o alto da parede (o sótão)
    [0.93, '#8a7a64', '#7a6a54'], // a galeria de cima (de madeira, dos pobres)
    [0.86, '#cfc2a4', '#bcae8e'], // o povo
    [0.74, '#ddd2b6', '#c8bca0'], // os cavaleiros
    [0.62, '#ece4d0', '#d8ceb8'], // os senadores (mármore)
    [0.53, '#8a7a64', '#6a5a44'], // a mureta do pódio
  ];
  for (let y = cy - ry; y <= cy + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const u = (x - cx) / rx;
      const v = (y - cy) / ry;
      const d = Math.sqrt(u * u + v * v);
      if (d > 1) continue;
      let cor = '';
      for (const [lim, a, b] of aneis) if (d <= lim) cor = Math.floor(d * 60) % 2 ? a : b;
      if (d <= 0.5) {
        // a areia da arena
        cor = (Math.floor(x / 3) + Math.floor(y / 3)) % 5 === 0 ? '#d0b078' : '#dcc08a';
      } else if (d > 0.53 && d < 0.93) {
        // as escadinhas que cortam a arquibancada, em raios
        const ang = Math.atan2(v, u);
        if (Math.abs(((ang * 12) / Math.PI) % 1) < 0.08) cor = '#a89a7c';
        // as fileiras de assento
        if (Math.floor(d * 90) % 3 === 0) cor = tom(cor, -0.12);
        // gente sentada aqui e ali (dia sem luta: pouca)
        if (sorte(Math.floor(x / 3), Math.floor(y / 3), 7) < 0.025) cor = escolhe(['#a43a2a', '#3a6ab4', '#e8e0cc', '#6a8a3a'], sorte(x, y, 8));
      }
      px(x, y, cor);
    }
  }
  // os riscos da areia (o rastelo do Sabino) e os alçapões do Hipogeu
  for (let k = -3; k <= 3; k++) r(c, cx - 70, cy + k * 12, 140, 1, '#cfb07a');
  for (const [ax, ay] of [[-40, 6], [0, -22], [44, 14]] as const) {
    r(c, cx + ax - 6, cy + ay - 4, 12, 8, '#6a4a2a');
    r(c, cx + ax - 6, cy + ay, 12, 1, '#3a2a1a');
  }
  // o camarote do Censor, no lado de cima, com o toldo roxo e as duas cadeiras
  r(c, cx - 22, cy - ry * 0.62 - 4, 44, 16, '#e8e0cc');
  r(c, cx - 22, cy - ry * 0.62 - 8, 44, 5, '#5a2a6a');
  for (let k = 0; k < 44; k += 6) r(c, cx - 22 + k, cy - ry * 0.62 - 3, 3, 2, '#5a2a6a');
  r(c, cx - 10, cy - ry * 0.62 + 2, 6, 7, '#3a3438');
  r(c, cx + 2, cy - ry * 0.62, 9, 9, '#5a2a6a'); // a cadeira maior, vazia
  // os mastros do toldo em volta, com as cordas indo para o meio
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2;
    const mx = Math.round(cx + Math.cos(a) * rx * 0.97);
    const my = Math.round(cy + Math.sin(a) * ry * 0.97);
    if (my > cy + ry * 0.7) continue; // os da frente ficam escondidos pela parede
    r(c, mx - 1, my - 10, 2, 11, '#6a4a2a');
    for (let s = 1; s < 8; s++) px(Math.round(mx + (cx - mx) * s * 0.03), Math.round(my - 10 + (cy - my) * s * 0.03), '#e8dcc0');
  }
  // a parede de fora, curva: três andares de arcos e o sótão
  const andar = Math.floor((faixa - 22) / 3);
  for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
    const u = (x - cx) / rx;
    if (Math.abs(u) > 1) continue;
    const yb = Math.round(cy + ry * Math.sqrt(1 - u * u));
    const sombra = Math.abs(u) ** 2 * 0.35;
    const ang = Math.asin(u);
    const fr = (((ang / Math.PI) * 40) % 1 + 1) % 1; // a posição dentro de cada arco
    const pilar = fr < 0.32;
    for (let ly = 0; ly < faixa; ly++) {
      const y = yb + ly - 6;
      if (y >= total - 4) break;
      let cor = tom(p.parede, -sombra);
      if (ly < 22) {
        // o sótão: parede lisa com janelinhas quadradas e as mísulas dos mastros
        if (ly < 2) cor = tom(p.parede, 0.18 - sombra);
        else if (ly >= 8 && ly < 14 && fr > 0.45 && fr < 0.7 && Math.floor(((ang / Math.PI) * 40)) % 2 === 0) cor = '#2a2420';
        else if (ly === 20 || ly === 21) cor = tom(p.parede, -0.25 - sombra);
      } else {
        const a = (ly - 22) % andar;
        const n = Math.floor((ly - 22) / andar);
        if (a < 3) cor = tom(p.parede, (a === 0 ? 0.15 : -0.18) - sombra); // a cornija entre os andares
        else if (!pilar) {
          const meio = (fr - 0.32) / 0.68;
          const curva = 7 * (1 - Math.sin(Math.PI * meio));
          if (a > 4 + curva) {
            cor = n === 2 && sorte(Math.floor((ang / Math.PI) * 40), 1, 3) < 0.15 ? '#3a2a20' : '#2a2420';
            if (a > andar - 5 && n < 2) cor = '#403630'; // o chão dentro do arco
            // as estátuas nos arcos do andar do meio
            if (n === 1 && meio > 0.35 && meio < 0.65 && a > andar - 14) cor = tom('#e8e0cc', -sombra);
          } else if (a > 2 + curva) cor = tom(p.parede, 0.12 - sombra); // a borda do arco
        } else if (fr > 0.12 && fr < 0.2) cor = tom(p.parede, 0.1 - sombra); // a meia coluna
      }
      px(x, y, cor);
    }
  }
  // a porta grande, no meio de baixo: o arco mais alto, o número e as tochas
  const portaX = ((p.porta ?? p.x) - p.x) * PX;
  r(c, portaX - 6, total - 44, PX + 12, 40, tom(p.parede, 0.05));
  r(c, portaX - 2, total - 38, PX + 4, 34, '#1a1410');
  r(c, portaX + 1, total - 42, PX - 2, 4, '#c8a040'); // o número da porta, de bronze
  r(c, portaX, total - 12, PX, 8, 'rgba(255,190,110,0.35)');
  for (const tx of [portaX - 14, portaX + PX + 10]) {
    r(c, tx, total - 26, 3, 20, '#4a3a2a');
    r(c, tx - 1, total - 30, 5, 5, '#f2a03a');
    r(c, tx, total - 32, 3, 3, '#f8e070');
  }
  // as faixas vermelhas dos Jogos penduradas no sótão, com o olho
  for (const fx of [cx - 120, cx - 60, cx + 52, cx + 112]) {
    const u = (fx - cx) / rx;
    const yb = Math.round(cy + ry * Math.sqrt(1 - u * u)) - 4;
    r(c, fx, yb, 10, 26, '#a42a2a');
    r(c, fx + 3, yb + 8, 4, 3, '#f2c14e');
    r(c, fx + 4, yb + 9, 2, 1, '#1a1410');
  }
  // a base: o degrau de travertino em toda a frente
  r(c, 0, total - 4, w, 4, '#b4a47c');
  r(c, 0, total - 4, w, 1, '#d8c8a0');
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

function pintarObservatorio(c: Ctx, p: Predio, w: number, total: number) {
  // O OBSERVATÓRIO: a torre redonda e alta no meio (a que se vê de toda Roma), com a cúpula azul de
  // fresta fechada no alto; os dois corpos baixos de cada lado, com janelinhas redondas; a porta de
  // bronze com o sol e a lua; e o sino pequeno pendurado na trava da fresta.
  const base = total - 2 * PX;
  const cx = w / 2;
  const tw = 52; // a largura da torre
  // os corpos baixos dos lados
  for (const [x0, x1] of [[0, cx - tw / 2], [cx + tw / 2, w]] as const) {
    r(c, x0, base - 34, x1 - x0, 34, '#e0dacc');
    r(c, x0, base - 38, x1 - x0, 4, tom(p.telhado, 0.1));
    r(c, x0, base - 34, x1 - x0, 2, '#f4f0e6');
    for (let k = x0 + 8; k < x1 - 8; k += 16) { r(c, k, base - 26, 8, 8, '#1e1a30'); r(c, k + 1, base - 25, 6, 6, '#2a3a5a'); r(c, k + 2, base - 24, 2, 2, '#8ab0e8'); }
  }
  // a torre
  r(c, cx - tw / 2, 30, tw, base - 30, '#e8e2d4');
  for (let k = 0; k < 4; k++) r(c, cx - tw / 2 + 6 + k * 12, 34, 2, base - 36, '#d4cebe');
  r(c, cx - tw / 2, 30, 3, base - 30, '#f8f4ea');
  r(c, cx + tw / 2 - 4, 30, 4, base - 30, '#c8c2b2');
  for (let y = 44; y < base - 10; y += 22) { r(c, cx - 4, y, 8, 12, '#1e1a30'); r(c, cx - 3, y + 1, 6, 10, '#2a3a5a'); }
  // a cúpula com a fresta
  const raio = tw / 2 + 4;
  for (let y = 0; y < raio - 4; y++) {
    const meia = Math.round(Math.sqrt(raio * raio - (raio - 4 - y) * (raio - 4 - y)));
    r(c, cx - meia, 2 + y, meia * 2, 1, tom(p.telhado, (y % 5 === 0 ? -0.15 : 0) + 0.2 - (y / raio) * 0.25));
  }
  r(c, cx - raio, raio - 2, raio * 2, 4, '#c8bea8');
  r(c, cx - 3, 3, 6, raio - 6, '#141020'); // a fresta, fechada
  r(c, cx - 1, 3, 2, raio - 6, '#2a2440');
  r(c, cx + 3, 10, 1, 4, '#3a2a1a'); r(c, cx + 2, 14, 3, 3, '#c8a040'); // o sino
  // o chão de baixo e a porta de bronze
  r(c, 0, base - 2, w, 2, '#c8bea8');
  r(c, 0, base, w, 2 * PX, '#e0dacc');
  r(c, 0, base, w, 2, '#f4f0e6');
  const portaX = ((p.porta ?? p.x) - p.x) * PX;
  r(c, portaX - 2, base + 2, PX + 4, 2 * PX - 4, '#8a6a3a');
  r(c, portaX, base + 4, PX, 2 * PX - 6, '#140e0a');
  r(c, portaX + 2, base + 6, 5, 5, '#e8c860'); r(c, portaX + 10, base + 6, 4, 5, '#c8c8d8'); // o sol e a lua
  for (let k = 0; k < 2; k++) r(c, 0, total - 4 + k * 2, w, 2, k ? '#cfc6b4' : '#e2dac8');
  soleira(c, portaX, total);
}

function pintarCasteloAgua(c: Ctx, p: Predio, w: number, total: number) {
  // O CASTELO DA ÁGUA: o prédio quadrado e grosso de pedra clara, manchado de verde onde a água escorre;
  // em cima, a boca do canal (chegando do leste, pelos arcos) despejando a água num arco aberto; o frontão
  // com a gota; na frente, as três bocas de leão (FONTES, TERMAS, CASAS) com as três cores dos canos, e a
  // das casas seca. A porta é um arco com grade de bronze.
  const base = total - 2 * PX;
  // o corpo
  r(c, 0, 26, w, base - 26, '#e4ded0');
  r(c, 0, 26, 3, base - 26, '#f4f0e6');
  r(c, w - 4, 26, 4, base - 26, '#c8c2b2');
  for (let y = 34; y < base; y += 10) r(c, 0, y, w, 1, '#d0c8b8');
  for (let y = 34; y < base; y += 20) for (let x = 14; x < w; x += 28) r(c, x, y, 1, 10, '#d0c8b8');
  for (let y = 44; y < base; y += 20) for (let x = 0; x < w; x += 28) r(c, x, y, 1, 10, '#d0c8b8');
  // o frontão com a gota
  for (let k = 0; k < 16; k++) r(c, w / 2 - 8 - k * 4, 10 + k, 16 + k * 8, 1, tom(p.telhado, k % 4 === 0 ? -0.15 : 0.05));
  r(c, 0, 25, w, 3, '#c8c0ac');
  r(c, w / 2 - 3, 13, 6, 3, '#e8f0ec'); r(c, w / 2 - 4, 16, 8, 5, '#e8f0ec'); r(c, w / 2 - 2, 17, 2, 2, '#a8d4ec');
  // a boca do canal no alto, do lado leste: a água despeja dentro de um arco aberto
  r(c, w - 34, 30, 28, 22, '#2a2420');
  for (let a = 0; a <= 14; a++) r(c, Math.round(w - 20 + Math.cos((a / 14) * Math.PI) * 14) - 1, Math.round(32 - Math.sin((a / 14) * Math.PI) * 8), 2, 2, '#c8c0ac');
  r(c, w - 30, 34, 20, base - 40, 'rgba(62,134,168,0.85)');
  for (let y = 36; y < base - 8; y += 6) r(c, w - 27 + ((y / 6) % 3) * 4, y, 2, 4, '#a8d4ec');
  // o verde de onde a água escorre
  for (let k = 0; k < 6; k++) { const mx = 8 + Math.floor(sorte(k, 3, 470) * (w - 60)); for (let y = 0; y < 18; y++) r(c, mx + Math.round(Math.sin(y / 3 + k) * 1.5), 30 + y * 2, 3, 2, `rgba(74,122,90,${0.45 - y * 0.02})`); }
  // as três bocas de leão, com as cores dos canos (a das casas, seca)
  const cores = ['#3e7aa0', '#c8a040', '#a84a3a'];
  for (let k = 0; k < 3; k++) {
    const bx = 12 + k * 22;
    r(c, bx, base - 34, 14, 12, '#c8a040'); r(c, bx + 2, base - 32, 10, 8, '#a8843a');
    r(c, bx + 3, base - 31, 2, 2, '#2a2420'); r(c, bx + 9, base - 31, 2, 2, '#2a2420'); r(c, bx + 5, base - 26, 4, 3, '#2a2420');
    r(c, bx + 1, base - 40, 12, 4, cores[k]!);
    if (k < 2) { r(c, bx + 6, base - 23, 2, 22, 'rgba(120,190,230,0.85)'); r(c, bx + 2, base - 2, 10, 2, '#a8d4ec'); }
  }
  // o chão e a porta em arco, com grade de bronze
  r(c, 0, base - 2, w, 2, '#c8c0ac');
  r(c, 0, base, w, 2 * PX, '#dcd4c2');
  r(c, 0, base, w, 2, '#f0eadc');
  const portaX = ((p.porta ?? p.x) - p.x) * PX;
  r(c, portaX - 3, base - 6, PX + 6, 2 * PX + 4, '#c8c0ac');
  r(c, portaX, base - 2, PX, 2 * PX - 2, '#140e0a');
  for (let k = 0; k < 4; k++) r(c, portaX + 2 + k * 4, base - 2, 1, 2 * PX - 4, '#a8843a');
  r(c, portaX, base + 8, PX, 1, '#a8843a');
  for (let k = 0; k < 2; k++) r(c, 0, total - 4 + k * 2, w, 2, k ? '#cfc6b4' : '#e2dac8');
  soleira(c, portaX, total);
}

function pintarBiblioteca(c: Ctx, p: Predio, w: number, total: number) {
  // A BIBLIOTECA: o prédio largo de mármore, a cúpula azul enorme (com o buraco de luz no topo), seis
  // colunas na frente e as marcas pretas do incêndio subindo pela parede. Na frente, a faixa REABRE.
  const base = total - 2 * PX;
  const cx = w / 2;
  // a cúpula
  const raio = w / 2 - 22;
  for (let y = 0; y < raio; y++) {
    const meia = Math.round(Math.sqrt(raio * raio - (raio - y) * (raio - y)));
    r(c, cx - meia, 6 + y, meia * 2, 1, tom(p.telhado, (y % 6 === 0 ? -0.15 : 0) + 0.15 - y / raio * 0.3));
  }
  for (let k = -2; k <= 2; k++) r(c, Math.round(cx + k * raio * 0.38), 10, 1, raio - 4, tom(p.telhado, -0.25));
  r(c, cx - 4, 4, 8, 4, '#1a1410'); // o buraco de luz
  r(c, cx - raio - 4, 6 + raio, raio * 2 + 8, 4, '#d8cfbc');
  // o corpo largo
  r(c, 0, 10 + raio, w, base - 10 - raio, '#ece4d0');
  r(c, 0, 10 + raio, w, 2, '#fbf6ec');
  for (let k = 4; k < w; k += 10) r(c, k, 14 + raio, 6, 3, '#d4cab6');
  // as marcas do fogo (preto subindo pela parede, das janelas de baixo); (23/12) a reaberta, do fim, já está limpa
  for (let k = 0; k < (p.reaberta ? 0 : 7); k++) {
    const fx = 10 + Math.floor(sorte(k, 1, 350) * (w - 30));
    for (let y = 0; y < 14; y++) r(c, fx + Math.round(Math.sin(y + k) * 2), base - 2 - y * 2, 8 - Math.floor(y / 3), 2, `rgba(30,24,20,${0.5 - y * 0.03})`);
  }
  r(c, 0, base - 2, w, 2, '#c8bea8');
  r(c, 0, base, w, 2 * PX, '#2e2824');
  const portaX = ((p.porta ?? p.x) - p.x) * PX;
  r(c, portaX - 2, base + 4, PX + 4, 2 * PX - 8, '#140e0a');
  r(c, portaX + 2, base + 10, PX - 4, 2 * PX - 16, 'rgba(255,220,150,0.25)');
  colunata(c, 4, w - 4, base, total - 4, 6, '#f2ece0', portaX + 8);
  // a faixa REABRE EM BREVE, amarrada nas colunas, e o andaime do lado direito (a reaberta, do fim, não tem mais)
  if (!p.reaberta) {
    r(c, 20, base + 6, w - 40, 6, '#e8dcc0');
    for (let k = 0; k < 10; k++) r(c, 26 + k * Math.floor((w - 54) / 9), base + 8, 3, 2, '#a42a2a');
    for (let k = 0; k < 4; k++) r(c, w - 18, base - 14 - k * 10, 14, 2, '#8a6a3a');
    r(c, w - 18, base - 46, 2, 46, '#6a4424'); r(c, w - 6, base - 46, 2, 46, '#6a4424');
  }
  for (let k = 0; k < 2; k++) r(c, 0, total - 4 + k * 2, w, 2, k ? '#cfc6b4' : '#e2dac8');
  soleira(c, portaX, total);
}

function pintarApolo(c: Ctx, p: Predio, w: number, total: number) {
  // O TEMPLO DE APOLO: o maior do monte, todo de mármore claro, o telhado dourado, o frontão com o
  // sol de raios, a carruagem do sol (quatro cavalos) em cima e oito colunas na frente. A porta fica
  // no meio, com a luz amarela lá dentro (a lira e o tripé da Sibila).
  const base = total - 2 * PX;
  telhas(c, p, w, base - 30);
  // a carruagem do sol em cima do telhado
  const cx = w / 2;
  r(c, cx - 14, 2, 28, 3, '#c8a040');
  for (let k = 0; k < 4; k++) {
    r(c, cx - 13 + k * 6, 5 - (k % 2), 5, 4, '#e8c860');
    r(c, cx - 12 + k * 6, 3 - (k % 2), 2, 2, '#e8c860');
  }
  r(c, cx + 9, 0, 5, 6, '#f8d860');
  frontao(c, 0, w, base - 14, 18, '#f4eee0', (fx, fy) => {
    r(c, fx - 3, fy - 2, 6, 6, '#e8c860');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      r(c, Math.round(fx + Math.cos(a) * 6) - 1, Math.round(fy + 1 + Math.sin(a) * 4), 2, 1, '#c8a040');
    }
  });
  r(c, 0, base - 14, w, 12, '#f4eee0');
  r(c, 0, base - 14, w, 2, '#fffaf0');
  for (let k = 3; k < w; k += 8) r(c, k, base - 9, 4, 4, k % 16 < 8 ? '#e8c860' : '#d8ceb8'); // o friso de ouro
  r(c, 0, base - 2, w, 2, '#d8ceb8');
  r(c, 0, base, w, 2 * PX, '#2a2420'); // a sombra da cela
  const portaX = ((p.porta ?? p.x) - p.x) * PX;
  r(c, portaX - 2, base + 4, PX + 4, 2 * PX - 8, '#140e0a');
  r(c, portaX + 2, base + 10, PX - 4, 2 * PX - 16, 'rgba(255,210,110,0.35)');
  r(c, portaX + 6, base + 12, 4, 8, '#e8c860'); // a estátua dourada lá dentro
  colunata(c, 2, w - 2, base, total - 4, 8, '#faf6ea', portaX + 8);
  for (let k = 0; k < 2; k++) r(c, 0, total - 4 + k * 2, w, 2, k ? '#d8cfbc' : '#ece6d6');
  // os dois loureiros em vaso, um de cada lado da escada
  for (const lx of [portaX - 20, portaX + PX + 8]) {
    r(c, lx, total - 8, 8, 6, '#b8643a');
    r(c, lx - 1, total - 18, 10, 10, '#4a7a34');
    r(c, lx + 2, total - 16, 3, 3, '#6a9a44');
  }
  soleira(c, portaX, total);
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

/** A parede do fundo, vista de dentro, de cada prédio aberto (o que fica pendurado ou pintado nela). */
const PAREDES_DE_DENTRO: Partial<Record<Predio['jeito'], (c: Ctx, w: number, y0: number, p: Predio) => void>> = {
  lamparinas: (c, w, y0) => {
    r(c, 6, y0 - 9, w - 12, 1, '#3a2a1a');
    for (let x = 10; x < w - 10; x += 12) r(c, x, y0 - 8, 4, 5, '#f2c14e');
  },
  perfumista: (c, w, y0) => {
    for (let x = 8; x < w - 8; x += 10) r(c, x, y0 - 8, 6, 6, '#c060c0');
    r(c, 4, y0 - 2, w - 8, 2, '#e8d8f0');
  },
  bronze: (c, w, y0) => {
    for (let k = 0; k < 6; k++) r(c, 6 + k * 12, y0 - 10, 10, 10, 'rgba(30,24,20,0.4)');
    r(c, w / 2 - 6, y0 - 8, 12, 6, '#a8743a');
  },
  escriba: (c, w, y0) => {
    for (let x = 6; x < w - 6; x += 8) r(c, x, y0 - 9, 6, 8, '#e8dcc0');
  },
  tinturaria: (c, w, y0) => {
    r(c, 4, y0 - 9, w - 8, 1, '#d8c8a0');
    for (let x = 6; x < w - 8; x += 7) r(c, x, y0 - 8, 5, 8, escolhe(['#3a4aa4', '#a42a4a', '#d8a020'], x / w));
  },
  vesta: (c, w, y0) => {
    r(c, w / 2 - 8, y0 - 10, 16, 10, '#d8cfbc');
    r(c, w / 2 - 2, y0 - 8, 4, 6, '#c8a040');
  },
  'insula-pombos': (c, w, y0) => {
    for (let x = 8; x < w - 8; x += 14) r(c, x, y0 - 6, 6, 3, '#f0ece4');
    r(c, w - 30, y0 - 9, 10, 6, '#8a8a94');
  },
  lavanderia: (c, w, y0) => {
    r(c, 4, y0 - 9, w - 8, 1, '#d8c8a0');
    for (let x = 6; x < w - 8; x += 9) r(c, x, y0 - 8, 6, 7, '#f4f4f0');
  },
  sapataria: (c, w, y0) => {
    for (let x = 6; x < w - 8; x += 8) r(c, x, y0 - 8, 5, 3, escolhe(['#8a5a34', '#a8743a', '#6a4020'], x / w));
  },
  ferraria: (c, w, y0) => {
    for (let x = 6; x < w - 8; x += 10) r(c, x, y0 - 9, 2, 8, '#6a6a72');
    r(c, 0, y0 - 10, w, 3, 'rgba(30,24,20,0.5)');
  },
  'insula-flores': (c, w, y0) => {
    for (let x = 4; x < w - 4; x += 3) r(c, x, y0 - 10 + ((x * 7) % 5), 2, 3, x % 2 ? '#3a6a2c' : '#e06080');
  },
  padaria: (c, w, y0) => {
    r(c, 6, y0 - 3, w - 12, 2, '#5a3418');
    for (let x = 8; x < w - 10; x += 8) r(c, x, y0 - 8, 6, 5, '#d8a050');
  },
  oleiro: (c, w, y0) => {
    for (let x = 6; x < w - 8; x += 10) r(c, x, y0 - 9, 8, 8, '#c8784a');
  },
  barbeiro: (c, _w, y0) => {
    r(c, 8, y0 - 9, 14, 8, '#e8d8b0');
    r(c, 10, y0 - 6, 10, 2, '#a8b0b8');
  },
  banhos: (c, w, y0) => {
    r(c, 0, y0 - 8, w, 4, '#3a7a9a');
    for (let x = 0; x < w; x += 6) r(c, x, y0 - 7, 3, 2, '#8ac0d8');
  },
  'insula-remendada': (c, _w, y0) => {
    for (let k = 0; k < 4; k++) r(c, 6 + k * 24, y0 - 10, 14, 8, escolhe(['#d8b890', '#b8a080', '#a89070'], k / 4));
  },
  tecelao: (c, w, y0) => {
    for (let x = 6; x < w - 6; x += 6) r(c, x, y0 - 9, 4, 8, escolhe(['#3a6ab4', '#c84a3a', '#e8b83a', '#4a9a5a'], x / w));
  },
  pombal: (c, w, y0) => {
    for (let x = 6; x < w - 6; x += 8) r(c, x, y0 - 8, 5, 5, '#3a2a20');
  },
  termopolio: (c, w, y0) => {
    r(c, 6, y0 - 9, 20, 8, '#3a4a3a');
    for (let k = 0; k < 3; k++) r(c, 8, y0 - 7 + k * 2, 14, 1, '#d8d8d0'); // o cardápio
    r(c, w - 24, y0 - 9, 4, 8, '#8a3a2a');
  },
  ervanaria: (c, w, y0) => {
    r(c, 4, y0 - 10, w - 8, 1, '#5a3a1e');
    for (let x = 6; x < w - 6; x += 5) r(c, x, y0 - 9, 3, 6, escolhe(['#4a7a34', '#6a8a3a', '#7a5a8a'], x / w));
  },
  'insula-varais': (c, w, y0) => {
    for (let x = 6; x < w - 10; x += 16) r(c, x, y0 - 9, 10, 7, '#e8e0cc');
    r(c, w - 20, y0 - 8, 8, 6, '#c84a3a'); // um desenho de criança
  },
  carpintaria: (c, w, y0) => {
    for (let x = 6; x < w - 8; x += 9) r(c, x, y0 - 10, 2, 9, '#7a5030');
    r(c, w / 2, y0 - 8, 12, 3, '#a8a8b0');
  },
  estabulo: (c, w, y0) => {
    r(c, 6, y0 - 9, 12, 2, '#5a3a1e');
    r(c, w - 22, y0 - 10, 10, 9, '#7a5a3a');
  },
  // o Coliseu e o Ludus
  lembrancas: (c, w, y0) => {
    for (let x = 8; x < w - 8; x += 10) r(c, x, y0 - 9, 6, 8, escolhe(['#c84a3a', '#3a6ab4', '#f2c14e'], sorte(x, 1, 3)));
  },
  apostas: (c, w, y0) => {
    r(c, 8, y0 - 10, w - 16, 9, '#2e3a2e');
    for (let k = 0; k < 6; k++) r(c, 10 + k * 12, y0 - 7, 8, 1, '#d8d8d0');
  },
  'casa-arauto': (c, w, y0) => {
    r(c, 10, y0 - 10, 18, 10, '#e8d8b8');
    r(c, w - 26, y0 - 8, 14, 4, '#c8a040');
  },
  almofadas: (c, w, y0) => {
    for (let x = 6; x < w - 6; x += 6) r(c, x, y0 - 10, 4, 12, escolhe(['#c86a4a', '#e8c890', '#4a7aa4', '#8a3a6a'], sorte(x, 2, 5)));
  },
  hospedaria: (c, w, y0) => {
    for (let x = 10; x < w - 10; x += 20) r(c, x, y0 - 8, 4, 4, '#5a3418');
    r(c, w / 2 - 10, y0 - 10, 20, 8, '#e8dcc0');
  },
  refeitorio: (c, w, y0) => {
    r(c, 6, y0 - 3, w - 12, 2, '#5a3418');
    for (let k = 0; k < 7; k++) r(c, 8 + k * 12, y0 - 9, 6, 6, '#a87a4a');
  },
  enfermaria: (c, w, y0) => {
    for (let x = 8; x < w - 8; x += 8) r(c, x, y0 - 9, 2, 8, '#6a8a3a');
  },
  armaria: (c, w, y0) => {
    for (let x = 8; x < w - 8; x += 9) r(c, x, y0 - 10, 1, 12, '#b8b8c0');
  },
  'sala-brutus': (c, w, y0) => {
    for (let k = 0; k < 20; k++) r(c, 10 + k * 3, y0 - 8, 1, 6, '#3a2418'); // os riscos dos dias
    r(c, w - 30, y0 - 10, 16, 10, '#6a8a3a');
  },
  'forja-ludus': (c, _w, y0) => {
    for (let k = 0; k < 6; k++) r(c, 8 + k * 14, y0 - 9, 8, 8, 'rgba(30,24,20,0.5)');
  },
  'quarto-cassius': (c, w, y0) => {
    for (let x = 8; x < w - 8; x += 7) r(c, x, y0 - 9, 5, 8, escolhe(['#6a3a2a', '#3a5a6a', '#8a6a2a', '#5a3a5a'], sorte(x, 3, 9)));
  },
  'quarto-octavius': (c, w, y0) => {
    for (let x = 6; x < w - 6; x += 4) r(c, x, y0 - 10, 1, 10, '#c8b088');
  },
  'quarto-helios': (c, w, y0) => {
    for (let x = 10; x < w - 10; x += 12) r(c, x, y0 - 9, 2, 2, '#f2c14e');
  },
  'salao-escuro': (c, w, y0) => {
    r(c, 4, y0 - 10, w - 8, 10, '#1a1820');
  },
  'sala-batalhas': (c, w, y0) => {
    for (let x = 10; x < w - 10; x += 8) r(c, x, y0 - 9, 6, 6, escolhe(['#a43a2a', '#3a5a8a', '#c8a040', '#4a8a4a'], sorte(x, 5, 11)));
  },
  trofeus: (c, w, y0) => {
    for (let x = 10; x < w - 10; x += 18) {
      r(c, x, y0 - 10, 10, 10, '#c8a040');
      r(c, x + 3, y0 - 7, 4, 4, '#e8dcc0');
    }
  },
};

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
  } else if (p.jeito === 'taverna') {
    // a parede da taverna: a prateleira de canecos, um presunto pendurado e a lousa das dívidas
    r(c, 10, y0 - 3, 40, 2, '#5a3418');
    for (let k = 0; k < 6; k++) r(c, 12 + k * 6, y0 - 8, 4, 5, k === 2 ? '#a8743a' : '#c8c0a0');
    r(c, w - 40, y0 - 9, 6, 9, '#8a3a2a');
    r(c, w - 39, y0 - 11, 1, 2, '#3a2a1a');
    r(c, w - 28, y0 - 9, 18, 11, '#3a4a3a');
    for (let k = 0; k < 4; k++) r(c, w - 26, y0 - 7 + k * 2, 6 + ((k * 5) % 9), 1, '#d8d8d0');
  } else if (p.jeito === 'casa-calpurnia') {
    // a parede da Casa do Relojoeiro: o mapa do céu dos netos pregado e uma lamparina
    r(c, w / 2 - 10, y0 - 9, 20, 12, '#e8dcc0');
    for (let k = 0; k < 6; k++) r(c, w / 2 - 8 + Math.floor(sorte(k, 3, 7) * 16), y0 - 7 + Math.floor(sorte(k, 4, 7) * 8), 1, 1, '#3a3a6a');
    r(c, w - 22, y0 - 6, 4, 4, '#f2c14e');
  } else if (p.jeito === 'oficina-fio') {
    // a parede do Fio: ferramentas penduradas, cada uma no seu contorno pintado
    for (let k = 0; k < 6; k++) {
      const fx = 10 + k * 12;
      r(c, fx, y0 - 9, 6, 10, tom(p.parede, -0.3));
      r(c, fx + 2, y0 - 8, 2, 8, escolhe(['#8a8a90', '#7a5a34', '#a8743a'], k / 6));
    }
  } else if (PAREDES_DE_DENTRO[p.jeito]) {
    PAREDES_DE_DENTRO[p.jeito]!(c, w, y0, p);
  } else if (p.jeito === 'basilica') {
    // a parede do fundo com as portas das lojinhas e os avisos de câmbio
    for (let x = 8; x < w - 16; x += 24) {
      r(c, x, y0 - 8, 12, 12, '#2a2420');
      r(c, x + 14, y0 - 6, 6, 5, '#e8dcc0');
    }
  }
  if (p.divisoria?.deitada) {
    // a parede deitada: uma faixa de parede baixa de um lado ao outro, aberta na passagem
    const d = p.divisoria;
    const yy = (d.x - p.y) * PX + y0;
    const vx = (d.vao - p.x) * PX;
    const ini = (d.de - p.x) * PX;
    const fim = (d.ate - p.x + 1) * PX;
    for (const [a, b] of [[ini, vx], [vx + PX, fim]] as const) {
      if (b <= a) continue;
      r(c, a, yy - 4, b - a, PX - 2, cor);
      r(c, a, yy - 4, b - a, 2, tom(p.parede, 0.15));
      r(c, a, yy + PX - 7, b - a, 1, tom(p.parede, -0.35));
    }
    r(c, vx + 1, yy + PX - 4, PX - 2, 2, '#5a3418'); // a soleira
  } else if (p.divisoria) {
    // a parede de dentro, entre os dois cômodos, com a passagem (e a soleira de madeira no chão)
    const d = p.divisoria;
    const dx = (d.x - p.x) * PX;
    const topo = (d.de - p.y) * PX + y0;
    const vaoY = (d.vao - p.y) * PX + y0;
    const fim = (d.ate - p.y + 1) * PX + y0;
    r(c, dx + 3, topo - 10, PX - 6, vaoY - topo + 10 - 6, cor);
    r(c, dx + 3, topo - 10, PX - 6, 2, tom(p.parede, 0.15));
    r(c, dx + 3, vaoY - 8, PX - 6, 2, tom(p.parede, -0.35));
    if (vaoY + PX < fim) {
      r(c, dx + 3, vaoY + PX - 4, PX - 6, fim - vaoY - PX + 4, cor);
      r(c, dx + 3, vaoY + PX - 4, PX - 6, 2, tom(p.parede, 0.15));
    }
    r(c, dx + 2, vaoY + PX - 3, PX - 4, 2, '#5a3418'); // a soleira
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
    case 'altar-esquina':
      return { w: 1, h: 2, dx: 0, dy: -1 };
    case 'lixo':
      return { w: 2, h: 1, dx: 0, dy: 0 };
    case 'meta':
      return { w: 2, h: 5, dx: 0, dy: -3 };
    case 'colosso':
      return { w: 3, h: 8, dx: 0, dy: -7 };
    case 'portao-ludus':
      return { w: 5, h: 2, dx: 0, dy: -1 };
    case 'boneco':
    case 'boneco-couro':
    case 'boneco-escudo':
      return { w: 1, h: 3, dx: 0, dy: -2 };
    case 'lancas':
      return { w: 1, h: 5, dx: 0, dy: -2 };
    case 'pedras-treino':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'lamina':
      return { w: 2, h: 4, dx: -0.5, dy: -3 };
    case 'poste':
      return { w: 1, h: 4, dx: 0, dy: -3 };
    case 'quadro':
      return { w: 2, h: 3, dx: -0.5, dy: -2 };
    case 'bandeira':
      return { w: 2, h: 6, dx: 0, dy: -5 };
    case 'pesos':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'bebedouro':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'tapume':
      return { w: 5, h: 3, dx: 0, dy: -2 };
    case 'loureiro':
      return { w: 2, h: 3, dx: -0.5, dy: -2 };
    case 'pergola':
      return { w: 5, h: 4, dx: 0, dy: -3 };
    case 'relogio-sol':
      return { w: 1, h: 2, dx: 0, dy: -1 };
    case 'tripe':
      return { w: 1, h: 3, dx: 0, dy: -2 };
    case 'camarote':
      return { w: 3, h: 4, dx: 0, dy: -3 };
    case 'metas-circo':
      return { w: 2, h: 3, dx: 0, dy: -2 };
    case 'ovos-voltas':
      return { w: 3, h: 3, dx: -1, dy: -2 };
    case 'obelisco':
      return { w: 1, h: 6, dx: 0, dy: -5 };
    case 'golfinhos':
      return { w: 3, h: 3, dx: -1, dy: -2 };
    case 'carceres':
      return { w: 1, h: 6, dx: 0, dy: -1 };
    case 'biga':
      return { w: 3, h: 2, dx: 0, dy: -1 };
    case 'marco':
      return { w: 1, h: 2, dx: 0, dy: -1 };
    case 'mausoleu':
      return { w: 3, h: 5, dx: 0, dy: -4 };
    case 'sarcofago':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'ara-paz':
      return { w: 3, h: 3, dx: 0, dy: -2 };
    case 'alvo':
      return { w: 1, h: 2, dx: 0, dy: -1 };
    case 'esfera-armilar':
      return { w: 2, h: 3, dx: 0, dy: -2 };
    case 'luneta-publica':
      return { w: 1, h: 2, dx: 0, dy: -1 };
    case 'arco-aqueduto':
      return { w: 4, h: 6, dx: 0, dy: -5 };
    case 'pilar-aqueduto':
      return { w: 1, h: 6, dx: 0, dy: -5 };
    case 'roda-agua':
      return { w: 2, h: 5, dx: 0, dy: -4 };
    case 'bica-aqueduto':
      return { w: 2, h: 3, dx: 0, dy: -2 };
    case 'junco':
      return { w: 1, h: 2, dx: 0, dy: -1 };
    case 'canos-empilhados':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'carrinho-farinha':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'cipo-agua':
      return { w: 1, h: 2, dx: 0, dy: -1 };
    case 'proa-ilha':
      return { w: 3, h: 2, dx: 0, dy: -1 };
    case 'estatua-cobra':
      return { w: 1, h: 3, dx: 0, dy: -2 };
    case 'boi-bronze':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'cabeco':
      return { w: 1, h: 1, dx: 0, dy: 0 };
    case 'rede-secando':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'anforas-cais':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'barco-rio':
      return { w: 3, h: 2, dx: 0, dy: -1 };
    case 'vapor':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'vapor-forte':
      return { w: 1, h: 1, dx: 0, dy: 0 };
    case 'engrenagem':
      return { w: 2, h: 3, dx: 0, dy: -2 };
    case 'sucata':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'poco':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'movel':
      return { w: e.w ?? 1, h: e.h ?? 1, dx: 0, dy: 0 };
    case 'guindaste':
      return { w: 3, h: 5, dx: 0, dy: -4 };
    case 'peca':
      return { w: e.w ?? 1, h: e.h ?? 1, dx: 0, dy: 0 };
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
        'banca-velas': { toldo: '#d8a020', coisas: ['#f0ece0', '#e8d8b0', '#f2c14e'] },
        'banca-sucata': { toldo: '#6a6a5a', coisas: ['#8a8a90', '#a8743a', '#5a5a62', '#7a5a34'] },
        'banca-figurinhas': { toldo: '#a42a2a', coisas: ['#e8dcc0', '#c8a040', '#3a6ab4', '#f2c14e'] },
        'banca-pao-doce': { toldo: '#d8a868', coisas: ['#c8944a', '#e8c070', '#8a5a2a', '#f0e0b0'] },
        // a Rua do Teatro e a feira dos livros usados (14/12/2026): as oferendas, os deuses de barro e os livros
        'banca-oferendas-panteao': { toldo: '#e8c040', coisas: ['#f0ece0', '#c84a6a', '#e8b040', '#8a5a2a'] },
        'banca-estatuetas-deuses': { toldo: '#8a3a2a', coisas: ['#c8784a', '#e8dcc0', '#3a6ab4', '#c8a040'] },
        'banca-livros-poemas': { toldo: '#7a3a6a', coisas: ['#e8dcc0', '#a42a2a', '#3a5a8a', '#d8c8a0'] },
        'banca-tabuinhas': { toldo: '#6a5a3a', coisas: ['#c8a050', '#e8c070', '#8a6a3a'] },
        'banca-livros-mapas': { toldo: '#3a6a5a', coisas: ['#e8d8b0', '#c8a870', '#4a7a9a', '#a87a40'] },
        'banca-livros-fabia': { toldo: '#a8743a', coisas: ['#5a3a2a', '#e8dcc0', '#7a4a4a', '#2a2420'] },
        'banca-livros-criancas': { toldo: '#d86a3a', coisas: ['#f2c14e', '#3a6ab4', '#c84a3a', '#5a8a3a'] },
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
    case 'altar-esquina': {
      // O ALTARZINHO DA ESQUINA: um nicho na parede com os deuses de barro, velas e flores murchas
      r(c, 1, H - 4, 14, 4, 'rgba(0,0,0,0.3)');
      r(c, 2, 4, 12, H - 6, '#c8b090');
      r(c, 2, 4, 12, 2, '#e0d0b0');
      r(c, 4, 8, 8, 10, '#3a2a20');
      r(c, 6, 10, 2, 6, '#b8683a');
      r(c, 9, 11, 2, 5, '#a85a32');
      r(c, 3, 20, 10, 2, '#a89a7a');
      for (let k = 0; k < 3; k++) {
        r(c, 3 + k * 4, 22, 2, 5, '#f0ece0');
        r(c, 3 + k * 4, 20, 2, 2, '#f2a03a');
      }
      r(c, 1, H - 6, 4, 3, '#8a6a7a'); // as flores murchas
      r(c, 11, H - 6, 3, 2, '#f0e8d0'); // o bilhete dobrado
      break;
    }
    case 'lixo': {
      // o monte de lixo do beco: cacos de ânfora, casca de fruta e um rato
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.25)');
      for (let k = 0; k < 10; k++) r(c, 2 + Math.floor(s(k) * (W - 8)), 3 + Math.floor(s(k + 20) * (H - 8)), 4 + Math.floor(s(k + 40) * 3), 3, escolhe(['#b8683a', '#7a5a3a', '#6a7a3a', '#8a8272'], s(k + 60)));
      r(c, W - 9, H - 6, 5, 3, '#5a5a62');
      r(c, W - 4, H - 5, 3, 1, '#5a5a62');
      break;
    }
    case 'meta': {
      // A FONTE CÔNICA DA PRAÇA: um cone alto de tijolo com a água escorrendo pelos lados até a bacia redonda
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.3)');
      r(c, 1, H - 18, W - 2, 14, '#a89c84');
      r(c, 1, H - 18, W - 2, 2, '#c8bca4');
      r(c, 3, H - 15, W - 6, 9, '#3a7ab0');
      r(c, 5, H - 13, 6, 1, '#8ac0e0');
      for (let y = 6; y < H - 14; y++) {
        const meia = Math.round(3 + ((y - 6) / (H - 20)) * 9);
        r(c, W / 2 - meia, y, meia * 2, 1, (y >> 2) % 2 ? '#b8683a' : '#a85a32');
        if (y % 3 === 0) r(c, W / 2 - meia + 2 + (y % 5), y, 1, 3, '#7ab0d8'); // a água escorrendo
      }
      r(c, W / 2 - 4, 2, 8, 5, '#c8a040'); // a bola de bronze lá em cima
      r(c, W / 2 - 2, 0, 4, 2, '#8ac0e0');
      break;
    }
    case 'colosso': {
      // O COLOSSO DO CENSOR: a cabeça enorme de bronze pronta, o resto ainda só o andaime de madeira
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.3)');
      r(c, 4, H - 14, W - 8, 12, '#a89c84'); // o pedestal
      r(c, 4, H - 14, W - 8, 2, '#c8bca4');
      for (const ax of [6, W / 2 - 1, W - 8]) r(c, ax, 30, 2, H - 44, '#7a5a34'); // o andaime
      for (let y = 40; y < H - 14; y += 14) {
        r(c, 4, y, W - 8, 2, '#8a6a40');
        for (let k = 0; k < W - 10; k += 6) r(c, 6 + k, y + 2, 1, 1, '#5a3a1e');
      }
      for (let y = 44; y < H - 18; y += 28) for (let k = 0; k < 14; k++) r(c, 8 + k * 2, y + k, 2, 1, '#6a4a2a'); // as escoras em X
      // a cabeça, em cima do andaime, olhando para o Coliseu
      r(c, 8, 4, W - 16, 30, '#a8743a');
      r(c, 10, 6, W - 20, 6, '#c8944a');
      r(c, 12, 18, 8, 4, '#3a2a1a');
      r(c, 14, 19, 3, 2, '#8ab0d8'); // o olho
      r(c, W - 18, 14, 4, 10, '#8a5a2a');
      r(c, 8, 30, W - 16, 4, '#7a5028');
      r(c, W - 10, 40, 3, 6, '#e8e8e0'); // a meia pendurada para secar
      break;
    }
    case 'portao-ludus': {
      // O PORTÃO DO LUDUS: dois pilares de pedra, a viga com o nome e a bandeirinha dos três no meio da viga
      // (baixo, para não tapar quem passa na rua de cima)
      for (const px of [0, W - PX]) {
        r(c, px + 1, 6, PX - 2, H - 6, '#9a8e78');
        r(c, px + 1, 6, PX - 2, 2, '#b8ac94');
        for (let y = 12; y < H; y += 7) r(c, px + 1, y, PX - 2, 1, '#7a6e5a');
      }
      r(c, 0, 2, W, 9, '#6a4424');
      r(c, 0, 2, W, 2, '#8a5a30');
      for (let k = 0; k < 5; k++) r(c, 18 + k * 6, 6, 4, 3, '#e8dcc0'); // LUDUS
      r(c, W / 2 + 14, 0, 18, 14, '#a42a2a');
      r(c, W / 2 + 16, 3, 3, 4, '#c8a040'); // o escudo
      r(c, W / 2 + 21, 4, 3, 3, '#e8dcc0'); // a rede
      r(c, W / 2 + 26, 4, 3, 3, '#f2c14e'); // o sol, bordado pela metade
      r(c, W / 2 + 28, 4, 1, 3, '#a42a2a');
      break;
    }
    case 'boneco': {
      // O BONECO DE TREINO: um poste com braço, o corpo de palha amarrado no couro e a cara simpática
      r(c, 2, H - 3, 12, 3, 'rgba(0,0,0,0.3)');
      r(c, 7, 10, 2, H - 12, '#6a4a2a');
      r(c, 3, 14, 10, 16, '#c8a858');
      for (let y = 16; y < 30; y += 4) r(c, 3, y, 10, 1, '#7a5a34'); // as amarras
      r(c, 0, 16, 16, 3, '#8a6a3a'); // os braços
      r(c, 4, 3, 8, 10, '#d8b868');
      r(c, 5, 6, 2, 2, '#1a1410');
      r(c, 9, 6, 2, 2, '#1a1410');
      r(c, 6, 10, 4, 1, '#7a3a2a'); // o sorriso
      r(c, 3, 22, 4, 3, '#7a5a34'); // um remendo
      break;
    }
    case 'boneco-couro': {
      // O BONECO DE COURO: um saco comprido de couro marrom recheado de areia, pendurado num poste, cheio
      // de costura e de amassado (não cai, só balança)
      r(c, 2, H - 3, 12, 3, 'rgba(0,0,0,0.3)');
      r(c, 7, 2, 2, H - 4, '#5a3a1e');
      r(c, 3, 2, 10, 2, '#5a3a1e');
      r(c, 4, 4, 1, 4, '#3a2a1a'); r(c, 11, 4, 1, 4, '#3a2a1a'); // as cordas
      r(c, 2, 8, 12, 26, '#8a5a32');
      r(c, 2, 8, 3, 26, '#a06a3a');
      for (let y = 12; y < 34; y += 5) r(c, 3, y, 10, 1, '#5a3418'); // as costuras
      r(c, 8, 16, 3, 3, '#6a4424'); r(c, 5, 25, 4, 2, '#6a4424'); // os amassados
      r(c, 3, 34, 10, 2, '#5a3418');
      break;
    }
    case 'boneco-escudo': {
      // O BONECO DE ESCUDO: madeira dura, um braço com o escudo redondo pregado (gira quando apanha) e um
      // elmo velho na cabeça
      r(c, 2, H - 3, 12, 3, 'rgba(0,0,0,0.3)');
      r(c, 7, 10, 2, H - 12, '#5a3a1e');
      r(c, 4, 14, 8, 14, '#9a7a4a');
      r(c, 4, 14, 2, 14, '#b89a6a');
      r(c, 5, 4, 6, 8, '#9a7a4a'); // a cabeça
      r(c, 4, 2, 8, 4, '#8a8a92'); r(c, 4, 2, 8, 1, '#b8b8c0'); // o elmo
      r(c, 6, 7, 1, 1, '#2a1a10'); r(c, 9, 7, 1, 1, '#2a1a10');
      r(c, 0, 13, 9, 11, '#7a2a22'); // o escudo, na frente do corpo
      r(c, 1, 14, 7, 9, '#a43a2a');
      r(c, 3, 17, 3, 3, '#c8a040'); // o umbo de bronze
      r(c, 0, 13, 9, 1, '#c8a040');
      break;
    }
    case 'lancas': {
      // A CERCA DE LANÇAS DE TREINO: um cavalete comprido com as lanças em pé, ponta de madeira (uma de
      // ferro, escondida no meio: a do Brutus)
      r(c, 1, H - 3, 14, 3, 'rgba(0,0,0,0.3)');
      r(c, 2, 18, 12, 2, '#5a3a1e');
      r(c, 2, H - 14, 12, 2, '#5a3a1e');
      r(c, 3, 18, 2, H - 21, '#6a4424'); r(c, 11, 18, 2, H - 21, '#6a4424');
      for (let k = 0; k < 6; k++) {
        const y0 = 4 + k * 8;
        r(c, 6, y0, 4, 1, '#8a6a40');
        r(c, 7, y0 + 1, 2, 9, '#a07a48');
        r(c, 7, y0 - 2, 2, 2, k === 3 ? '#c8c8d0' : '#d8b878'); // a ponta (a de ferro brilha)
      }
      break;
    }
    case 'pedras-treino': {
      // A PILHA DE PEDRAS DO MURO DE PEDRAS: pedras do tamanho de um pão, empilhadas num cesto de vime
      r(c, 2, H - 4, W - 4, 4, 'rgba(0,0,0,0.3)');
      r(c, 3, H - 14, W - 6, 11, '#8a6a3a');
      for (let x = 4; x < W - 4; x += 3) r(c, x, H - 14, 1, 11, '#6a4a24');
      const cores = ['#9a948a', '#7a746a', '#aaa49a', '#8a847a'];
      for (let k = 0; k < 9; k++) {
        const px = 4 + (k % 4) * 6 + (Math.floor(k / 4) % 2) * 3;
        const py = H - 20 - Math.floor(k / 4) * 5;
        r(c, px, py, 6, 5, cores[k % 4]!);
        r(c, px, py, 6, 1, '#c8c2b8');
      }
      break;
    }
    case 'lamina': {
      // O PÊNDULO DO CORREDOR DAS LÂMINAS: a trave lá em cima, a corda e a lâmina cega de madeira com a
      // borda pintada de vermelho (aqui parada no meio do balanço, meio de lado)
      r(c, 4, H - 3, W - 8, 3, 'rgba(0,0,0,0.25)');
      r(c, 0, 0, W, 4, '#5a3a1e');
      r(c, 0, 0, W, 1, '#7a5a34');
      r(c, 2, 4, 2, H - 4, '#4a3018'); r(c, W - 4, 4, 2, H - 4, '#4a3018'); // os dois pés da trave
      const lado = e.y % 2 ? 1 : -1;
      for (let k = 0; k < 28; k++) r(c, W / 2 + Math.round(lado * k * 0.18), 4 + k, 1, 1, '#c8b088'); // a corda
      const lx = W / 2 + lado * 5;
      r(c, lx - 7, 32, 14, 14, '#9a7a4a');
      r(c, lx - 7, 32, 14, 2, '#b89a6a');
      r(c, lx - 7, 44, 14, 2, '#c03a2a');
      r(c, lx - 1, 33, 2, 11, '#6a4a24');
      break;
    }
    case 'poste': {
      // O POSTE DO REVEZAMENTO: madeira alta com as três marcas (bronze, prata e ouro)
      r(c, 3, H - 3, 10, 3, 'rgba(0,0,0,0.3)');
      r(c, 5, 2, 6, H - 4, '#7a5a34');
      r(c, 5, 2, 2, H - 4, '#9a7a4a');
      r(c, 4, 0, 8, 3, '#5a3a1e');
      r(c, 4, 10, 8, 2, '#f2c14e'); // o ouro, lá em cima, sozinho
      r(c, 4, 34, 8, 2, '#c0c0c8');
      r(c, 4, 42, 8, 2, '#b87a40');
      r(c, 11, 36, 2, 12, '#e8dcc0'); // uma fita amarrada
      break;
    }
    case 'quadro': {
      // O QUADRO DO BRUTUS: tábua grande num cavalete, escrita de carvão
      r(c, 2, H - 3, W - 4, 3, 'rgba(0,0,0,0.3)');
      r(c, 4, 12, 2, H - 14, '#5a3a1e');
      r(c, W - 6, 12, 2, H - 14, '#5a3a1e');
      r(c, 0, 4, W, 26, '#5a3418');
      r(c, 2, 6, W - 4, 22, '#d8c8a0');
      for (let k = 0; k < 3; k++) r(c, 4, 9 + k * 4, 14 + ((k * 7) % 9), 2, '#2a2420');
      r(c, 4, 23, 10, 1, '#2a2420');
      r(c, 16, 22, 10, 3, '#a43a2a'); // "falhou"
      break;
    }
    case 'bandeira': {
      // A BANDEIRA DO LUDUS: o mastro alto e o pano vermelho gasto, balançando
      r(c, 2, H - 3, 10, 3, 'rgba(0,0,0,0.3)');
      r(c, 6, 2, 3, H - 4, '#8a7a5a');
      r(c, 5, 0, 5, 3, '#c8a040');
      const pano = e.id === 'bandeira-verdes' ? '#3a8a3a' : e.id === 'bandeira-azuis' ? '#3a5a9a' : '#a42a2a';
      for (let y = 4; y < 30; y++) r(c, 9, y, 18 + Math.round(Math.sin(y / 4) * 2), 1, y % 7 === 0 ? tom(pano, -0.2) : pano);
      r(c, 14, 12, 6, 6, '#c8a040');
      r(c, 22, 24, 3, 3, tom('#a42a2a', -0.3)); // o furo
      r(c, 3, H - 12, 9, 9, '#9a8e78'); // a base de pedra
      break;
    }
    case 'pesos': {
      // AS PEDRAS DE LEVANTAR: de todos os tamanhos, cada uma com o peso riscado
      r(c, 0, H - 3, W, 3, 'rgba(0,0,0,0.25)');
      r(c, 2, H - 14, 12, 11, '#7a7468');
      r(c, 3, H - 14, 10, 3, '#9a9488');
      r(c, 16, H - 10, 9, 7, '#6a645a');
      r(c, 17, H - 10, 7, 2, '#8a8478');
      r(c, 26, H - 8, 5, 5, '#8a8478');
      r(c, 6, H - 9, 4, 1, '#3a3430');
      r(c, 8, 4, 16, 3, '#6a4a2a'); // a barra de madeira com duas pedras
      r(c, 4, 2, 6, 8, '#7a7468');
      r(c, 22, 2, 6, 8, '#7a7468');
      break;
    }
    case 'bebedouro': {
      // O COCHO DE ÁGUA DO PÁTIO: pedra comprida, água e as três moedas no fundo
      r(c, 0, H - 3, W, 3, 'rgba(0,0,0,0.25)');
      r(c, 1, H - 18, W - 2, 15, '#9a8e78');
      r(c, 1, H - 18, W - 2, 2, '#b8ac94');
      r(c, 3, H - 15, W - 6, 8, '#3a6a8a');
      r(c, 5, H - 14, 10, 1, '#7ab0d8');
      for (let k = 0; k < 3; k++) r(c, 8 + k * 6, H - 10, 2, 2, '#d8b040');
      r(c, W - 8, H - 26, 3, 10, '#6a6a72'); // a bica
      break;
    }
    case 'tapume': {
      // O TAPUME DA VIA ÁPIA: tábuas pregadas, a placa EM OBRAS e uma fresta por onde aparece o cipreste
      r(c, 0, H - 3, W, 3, 'rgba(0,0,0,0.3)');
      for (let k = 0; k < W; k += 7) {
        const alto = 6 + Math.floor(s(k) * 6);
        r(c, k, alto, 6, H - alto - 3, escolhe(['#9a7a4a', '#8a6a40', '#a8844e'], s(k + 30)));
        r(c, k + 6, alto, 1, H - alto - 3, '#4a3418');
        r(c, k + 2, alto + 4, 2, 2, '#4a4a50');
      }
      r(c, 34, 16, 2, H - 20, '#1e3a1c'); // a fresta com o cipreste lá atrás
      r(c, 0, 22, W, 3, '#6a4a2a');
      r(c, W / 2 - 18, 10, 36, 12, '#f0e0c0');
      r(c, W / 2 - 18, 14, 36, 4, '#c03a2a');
      break;
    }
    case 'loureiro': {
      // O LOUREIRO DE APOLO: copa redonda e cheia, de folha verde-escura brilhante, com bolinhas pretas de baga
      r(c, 6, H - 4, W - 12, 4, 'rgba(0,0,0,0.25)');
      r(c, W / 2 - 2, H - 14, 4, 12, '#5a3a20');
      for (let y = 2; y < H - 12; y++) {
        const meia = Math.round(Math.sin(((y - 2) / (H - 14)) * Math.PI) * 13) + 2;
        r(c, W / 2 - meia, y, meia * 2, 1, y % 4 === 0 ? '#2e5a2a' : '#3a6e30');
        if (y % 3 === 1) r(c, W / 2 - meia + 2 + (y % 5), y, 3, 1, '#6aa04a');
      }
      for (let k = 0; k < 6; k++) r(c, 6 + Math.floor(s(k) * (W - 14)), 6 + Math.floor(s(k + 7) * (H - 22)), 2, 2, '#1a1410');
      break;
    }
    case 'pergola': {
      // A PÉRGOLA: duas colunas de mármore, as vigas de madeira por cima e a parreira caindo com cachos verdes
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.22)');
      for (const cx of [2, W - 14]) {
        r(c, cx, 12, 12, H - 14, '#ece4d4');
        r(c, cx + 3, 12, 1, H - 16, '#cbc2ae');
        r(c, cx + 8, 12, 1, H - 16, '#cbc2ae');
        r(c, cx - 1, H - 6, 14, 4, '#d0c8b6');
      }
      for (let k = 0; k < 4; k++) r(c, 0, 6 + k * 3, W, 2, '#6a4422');
      for (let k = 0; k < W; k += 3) {
        const desce = 4 + Math.floor(s(k + 40) * 14);
        r(c, k, 4, 3, desce, escolhe(['#3a6e30', '#4a7e38', '#2e5a2a'], s(k + 60)));
        if (s(k + 80) < 0.18) r(c, k, 4 + desce, 3, 4, '#9ac060');
      }
      break;
    }
    case 'relogio-sol': {
      // O RELÓGIO DE SOL: o bloco de pedra com o mostrador em meia-lua, as marcas das horas e o ponteiro
      r(c, 1, H - 4, 14, 4, 'rgba(0,0,0,0.25)');
      r(c, 3, 12, 10, H - 14, '#c8bca4');
      r(c, 3, 12, 10, 2, '#e0d6c0');
      r(c, 1, 6, 14, 7, '#e4dccb');
      for (let k = 0; k < 5; k++) r(c, 2 + k * 3, 7, 1, 2, '#6a5e4a');
      r(c, 7, 2, 2, 8, '#8a6a3a');
      r(c, 9, 9, 5, 1, 'rgba(40,30,20,0.45)'); // a sombra do ponteiro
      break;
    }
    case 'tripe': {
      // O TRIPÉ DE APOLO: três pés de bronze, a bacia e a chama alta balançando
      r(c, 2, H - 4, 12, 4, 'rgba(0,0,0,0.25)');
      r(c, 3, 22, 2, H - 24, '#a8782a');
      r(c, 11, 22, 2, H - 24, '#a8782a');
      r(c, 7, 22, 2, H - 26, '#8a6020');
      r(c, 1, 18, 14, 5, '#c8962a');
      r(c, 1, 18, 14, 1, '#f0c050');
      r(c, 4, 8, 8, 10, '#e8762a');
      r(c, 5, 4, 6, 8, '#f4b040');
      r(c, 6, 1, 3, 6, '#fff0a0');
      break;
    }
    case 'camarote': {
      // O CAMAROTE DO CENSOR: o toldo roxo listrado, as duas colunas e a cadeira vazia com almofada nova
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.25)');
      for (let k = 0; k * 6 < W; k++) r(c, k * 6, 4, 6, 8, k % 2 ? '#f0ece0' : '#5a2a6a');
      for (let k = 0; k * 6 < W; k++) r(c, k * 6 + 1, 12, 4, 3, k % 2 ? '#d8d4c8' : '#4a1a5a');
      r(c, W / 2 - 4, 0, 8, 4, '#c8a040'); // o olho dourado em cima
      r(c, W / 2 - 1, 1, 2, 2, '#1a1410');
      for (const cx of [2, W - 8]) { r(c, cx, 15, 6, H - 19, '#ece4d4'); r(c, cx + 2, 15, 1, H - 19, '#cbc2ae'); }
      r(c, 8, 20, W - 16, H - 24, '#d8cfbc');
      r(c, W / 2 - 7, 22, 14, 14, '#3a3438'); // a cadeira
      r(c, W / 2 - 5, 30, 10, 4, '#7a3a8a'); // a almofada
      break;
    }
    case 'metas-circo': {
      // AS METAS: três cones altos de bronze numa base redonda, onde as bigas fazem a curva
      r(c, 2, H - 14, W - 4, 10, '#d8cfbc');
      r(c, 2, H - 14, W - 4, 2, '#ece4d4');
      for (let k = 0; k < 3; k++) {
        const cx = 6 + k * 9;
        for (let y = 0; y < 22; y++) r(c, cx + 3 - Math.floor(y / 6), 8 + y, 2 + Math.floor(y / 3), 1, y % 5 === 0 ? '#e8c860' : '#b8843a');
        r(c, cx + 3, 6, 2, 3, '#e8c860');
      }
      break;
    }
    case 'ovos-voltas': {
      // OS OVOS DAS VOLTAS: a trave em duas colunas e os sete ovos de bronze; um deles virado
      for (const cx of [4, W - 8]) r(c, cx, 8, 4, H - 14, '#ece4d4');
      r(c, 2, 6, W - 4, 4, '#d8cfbc');
      for (let k = 0; k < 7; k++) {
        const ox = 7 + k * 5;
        if (k === 4) r(c, ox - 1, 13, 5, 3, '#c8a040');
        else { r(c, ox, 11, 3, 5, '#c8a040'); r(c, ox + 1, 10, 1, 1, '#e8c860'); }
      }
      r(c, 2, 16, W - 4, 2, '#d8cfbc');
      break;
    }
    case 'obelisco': {
      // O OBELISCO: a agulha de pedra vermelha, com os desenhos de bichos e de olhos, e a ponta dourada
      r(c, 1, H - 8, 14, 6, '#d8cfbc');
      for (let y = 6; y < H - 8; y++) {
        const meia = 3 + Math.floor((y - 6) / 28);
        r(c, 8 - meia, y, meia * 2, 1, '#b8664a');
        r(c, 8 - meia, y, 1, 1, '#d8866a');
      }
      r(c, 6, 0, 4, 6, '#e8c860');
      for (let k = 0; k < 8; k++) r(c, 6 + (k % 2), 12 + k * 9, 3, 2, '#7a3a2a'); // os desenhos
      r(c, 6, 40, 4, 2, '#1a1410'); r(c, 7, 40, 2, 1, '#e8e0c0'); // um olho
      break;
    }
    case 'golfinhos': {
      // OS GOLFINHOS DE BRONZE: sete golfinhos na trave, todos de nariz para cima (ninguém corre)
      for (const cx of [4, W - 8]) r(c, cx, 10, 4, H - 16, '#ece4d4');
      r(c, 2, 8, W - 4, 4, '#d8cfbc');
      for (let k = 0; k < 7; k++) {
        const gx = 7 + k * 5;
        r(c, gx, 3, 3, 6, '#5a8a7a');
        r(c, gx + 1, 1, 1, 2, '#7aaa9a');
        r(c, gx - 1, 7, 2, 2, '#4a7a6a');
      }
      break;
    }
    case 'carceres': {
      // OS PORTÕES DE LARGADA: cinco portinholas de grade, cada uma com a cor de uma facção, e a mesma
      // corrente atravessando todas
      r(c, 0, 0, W, H, '#d8cfbc');
      r(c, 0, 0, W, 4, '#ece4d4');
      const cores = ['#3a8a3a', '#3a5a9a', '#a42a2a', '#f0ece0', '#3a8a3a'];
      for (let k = 0; k < 5; k++) {
        const y0 = 6 + k * PX;
        r(c, 2, y0, W - 4, PX - 4, '#1a1410');
        for (let f = 0; f < 3; f++) r(c, 3 + f * 4, y0, 1, PX - 4, cores[k]!);
        r(c, 2, y0, W - 4, 2, cores[k]!);
      }
      for (let y = 6; y < H - 6; y += 3) r(c, 7, y, 2, 2, '#8a8a92');
      break;
    }
    case 'biga': {
      // A BIGA PARADA: o carrinho de duas rodas, sem cavalo, com o timão apoiado na areia
      r(c, 2, H - 4, W - 8, 4, 'rgba(0,0,0,0.25)');
      r(c, 6, 8, 16, 12, '#3a8a3a');
      r(c, 6, 8, 16, 3, '#5aaa5a');
      r(c, 8, 4, 12, 4, '#c8a040');
      r(c, 22, 18, W - 24, 2, '#6a4424'); // o timão
      r(c, 4, 16, 10, 10, '#5a3a1e'); r(c, 6, 18, 6, 6, '#7a5a34'); r(c, 8, 20, 2, 2, '#8a8a92');
      break;
    }
    case 'marco': {
      // O MARCO DA ESTRADA: a coluna curta e redonda com ROMA I gravado (e a pergunta riscada embaixo)
      r(c, 2, H - 4, 12, 4, 'rgba(0,0,0,0.25)');
      r(c, 4, 4, 8, H - 6, '#d8ccb0');
      r(c, 4, 4, 2, H - 6, '#ece2c8');
      r(c, 3, 2, 10, 3, '#c8bca0');
      r(c, 6, 9, 4, 1, '#5a4a3a'); r(c, 6, 12, 1, 3, '#5a4a3a'); r(c, 9, 12, 1, 3, '#5a4a3a');
      r(c, 5, 20, 6, 1, '#8a7a6a');
      break;
    }
    case 'mausoleu': {
      // O MAUSOLÉU REDONDO: a torre larga de pedra clara, o friso de caveiras de boi e guirlandas, e as
      // ameias que alguém pôs em cima depois
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.25)');
      r(c, 0, H - 14, W, 10, '#a89a84'); // a base quadrada
      r(c, 2, 10, W - 4, H - 24, '#e0d4bc');
      for (let x = 4; x < W - 4; x += 6) r(c, x, 10, 2, H - 24, '#d0c4ac');
      r(c, 2, 18, W - 4, 6, '#c8bca4');
      for (let k = 0; k < 6; k++) { r(c, 5 + k * 7, 19, 3, 3, '#f0e8d8'); r(c, 8 + k * 7, 21, 4, 1, '#6a8a4a'); }
      for (let x = 2; x < W - 4; x += 8) r(c, x, 4, 5, 6, '#b8aa90'); // as ameias
      r(c, W / 2 - 4, H - 22, 8, 8, '#2a2420'); // a portinha
      break;
    }
    case 'sarcofago': {
      // O SARCÓFAGO: a caixa de pedra com as crianças brincando esculpidas e a tampa com o telhadinho
      r(c, 1, H - 4, W - 2, 4, 'rgba(0,0,0,0.25)');
      r(c, 2, 10, W - 4, H - 13, '#d8ccb4');
      r(c, 1, 6, W - 2, 5, '#c8bca4');
      r(c, W / 2 - 4, 3, 8, 3, '#c8bca4');
      for (let k = 0; k < 4; k++) { r(c, 5 + k * 6, 14, 3, 7, '#b8aa90'); r(c, 5 + k * 6, 12, 3, 2, '#b8aa90'); }
      break;
    }
    case 'ara-paz': {
      // O ALTAR DA PAZ: o recinto de mármore branco, a procissão esculpida (gente pequena em fila) e as
      // guirlandas de folhas em cima
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.25)');
      r(c, 1, 8, W - 2, H - 11, '#f4f0e6');
      r(c, 1, 8, W - 2, 3, '#fbf8f0');
      for (let k = 0; k < 8; k++) { r(c, 4 + k * 5, 15, 3, 9, '#d8d0c0'); r(c, 4 + k * 5, 13, 3, 2, '#d8d0c0'); }
      r(c, 36, 19, 2, 5, '#d8d0c0'); // a criança puxando a toga
      for (let k = 0; k < W - 4; k += 4) r(c, 2 + k, 28 + (k % 8 ? 1 : 0), 3, 3, '#7a9a5a');
      r(c, W / 2 - 4, 2, 8, 6, '#ece6d8'); // o altar de cima
      r(c, W / 2 - 2, 0, 4, 2, '#e8762a');
      break;
    }
    case 'alvo': {
      // O ALVO DE PALHA: o fardo redondo num cavalete, os anéis pintados e os furinhos em volta do meio
      r(c, 2, H - 4, 12, 4, 'rgba(0,0,0,0.25)');
      r(c, 3, 14, 2, H - 16, '#6a4424'); r(c, 11, 14, 2, H - 16, '#6a4424');
      r(c, 1, 2, 14, 14, '#d8c088');
      r(c, 3, 4, 10, 10, '#a42a2a'); r(c, 5, 6, 6, 6, '#f0ece0'); r(c, 7, 8, 2, 2, '#a42a2a');
      for (let k = 0; k < 6; k++) r(c, 5 + Math.floor(sorte(e.x, k, 370) * 6), 6 + Math.floor(sorte(k, e.x, 371) * 6), 1, 1, '#3a2a1a');
      break;
    }
    case 'arco-aqueduto':
    case 'pilar-aqueduto': {
      // UM ARCO DO AQUEDUTO: o pilar grosso de pedra na esquerda, o arco redondo (vazado: dá para passar e
      // ver o brejo atrás) e, em cima, o canal coberto de lajes, com uma fresta onde a água brilha correndo
      const pedra = '#d4ccb8';
      const canal = 30;
      r(c, 0, 0, W, canal, pedra);
      r(c, 0, 0, W, 4, '#b8b09c');
      r(c, 0, 4, W, 6, '#2e6a86');
      for (let x = (e.x * 7) % 9; x < W; x += 9) r(c, x, 6, 4, 1, '#a8d4ec');
      r(c, 0, 10, W, 2, '#ece6d6');
      for (let x = 0; x < W; x += 16) r(c, x, 12, 1, canal - 12, '#bcb4a0');
      r(c, 0, canal - 2, W, 2, '#b0a894');
      // o pilar
      r(c, 0, canal, 15, H - canal, pedra);
      r(c, 0, canal, 3, H - canal, '#ece6d6');
      r(c, 12, canal, 3, H - canal, '#b0a894');
      for (let y = canal + 8; y < H - 4; y += 10) r(c, 0, y, 15, 1, '#bcb4a0');
      r(c, 0, H - 6, 16, 6, '#a89e88');
      for (let k = 0; k < 4; k++) r(c, 3 + Math.floor(s(k + 470) * 9), H - 20 - k * 12, 2, 4, 'rgba(74,122,90,0.55)');
      if (e.tipo === 'arco-aqueduto') {
        // o arco: pedra por cima da curva, vazado embaixo
        const cx = 15 + (W - 15) / 2;
        const raio = (W - 15) / 2;
        for (let y = canal; y < canal + raio; y++) {
          const dy = canal + raio - y;
          const meia = Math.sqrt(Math.max(0, raio * raio - dy * dy));
          r(c, 15, y, Math.max(0, Math.round(cx - meia) - 15), 1, pedra);
          r(c, Math.round(cx + meia), y, Math.max(0, W - Math.round(cx + meia)), 1, pedra);
        }
        for (let a = 0; a <= 12; a++) { const t = (a / 12) * Math.PI; r(c, Math.round(cx - Math.cos(t) * raio) - 2, Math.round(canal + raio - Math.sin(t) * raio) - 1, 4, 3, a % 2 ? '#c4bca8' : '#e2dccc'); }
      }
      break;
    }
    case 'roda-agua': {
      // A RODA DO MOINHO: a calha de madeira saindo do castelo, a água caindo nas pás e a roda girando
      const cx = W / 2;
      const cy = H - 30;
      r(c, 0, 4, W, 5, '#6a4424'); r(c, 0, 4, W, 1, '#8a6440'); r(c, 2, 6, W - 4, 2, '#3e86a8');
      r(c, cx + 6, 9, 5, cy - 18, 'rgba(120,190,230,0.85)');
      for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2; r(c, Math.round(cx + Math.cos(t) * 22) - 1, Math.round(cy + Math.sin(t) * 22) - 1, 3, 3, '#6a4424'); }
      for (let k = 0; k < 10; k++) {
        const t = (k / 10) * Math.PI * 2 + (e.x % 3) * 0.2;
        for (let d = 3; d < 22; d += 2) r(c, Math.round(cx + Math.cos(t) * d) - 1, Math.round(cy + Math.sin(t) * d) - 1, 2, 2, '#8a6440');
        r(c, Math.round(cx + Math.cos(t) * 25) - 3, Math.round(cy + Math.sin(t) * 25) - 3, 6, 6, '#5a3a1e');
      }
      r(c, cx - 4, cy - 4, 8, 8, '#4a4a50');
      r(c, 2, H - 6, W - 4, 6, 'rgba(62,134,168,0.7)'); r(c, 6, H - 5, 6, 1, '#a8d4ec'); r(c, 20, H - 4, 4, 1, '#a8d4ec');
      break;
    }
    case 'bica-aqueduto': {
      // A BICA: um cano rachado que vaza do canal e enche a bacia de pedra (os meninos bebem aqui)
      r(c, 2, H - 4, W - 4, 4, 'rgba(0,0,0,0.25)');
      r(c, 2, H - 18, W - 4, 14, '#a89e88'); r(c, 4, H - 16, W - 8, 8, '#2e6a86'); r(c, 6, H - 15, 8, 1, '#a8d4ec');
      r(c, 2, H - 18, W - 4, 2, '#c8c0ac');
      r(c, W / 2 - 2, 0, 4, 12, '#6a6a72'); r(c, W / 2 - 4, 10, 8, 3, '#5a5a62');
      r(c, W / 2 - 1, 13, 2, H - 29, 'rgba(120,190,230,0.9)');
      break;
    }
    case 'junco': {
      // UMA MOITA DE JUNCO: talos finos e retos, com as espigas marrons em cima
      for (let k = 0; k < 6; k++) { const jx = 2 + k * 2; r(c, jx, 6 + (k % 3) * 2, 1, H - 8 - (k % 3) * 2, k % 2 ? '#5a7a34' : '#6a8a3a'); if (k % 2 === 0) r(c, jx - 1, 4 + (k % 3) * 2, 3, 6, '#6a4424'); }
      r(c, 0, H - 3, W, 3, 'rgba(0,0,0,0.2)');
      break;
    }
    case 'canos-empilhados': {
      // OS CANOS EMPILHADOS: canos de chumbo deitados em pirâmide, cada boca mostrando o furo
      r(c, 0, H - 3, W, 3, 'rgba(0,0,0,0.25)');
      for (const [bx, by] of [[2, H - 10], [10, H - 10], [18, H - 10], [6, H - 17], [14, H - 17], [10, H - 24]] as const) { r(c, bx, by, 8, 7, '#7a7a82'); r(c, bx + 2, by + 2, 4, 3, '#3a3a40'); r(c, bx, by, 8, 1, '#a8a8b0'); }
      r(c, 26, H - 9, 6, 6, '#6a6a72');
      break;
    }
    case 'carrinho-farinha': {
      // O CARRINHO DE FARINHA: carrinho de mão de madeira com três sacos, um furado deixando um rastro branco
      r(c, 0, H - 3, W, 3, 'rgba(0,0,0,0.25)');
      r(c, 4, H - 14, 22, 8, '#8a6440'); r(c, 26, H - 12, 6, 2, '#6a4424');
      r(c, 4, H - 8, 7, 7, '#5a3a1e'); r(c, 6, H - 6, 3, 3, '#8a6440');
      for (let k = 0; k < 3; k++) { r(c, 5 + k * 7, H - 22, 7, 9, '#d8c8a0'); r(c, 6 + k * 7, H - 23, 5, 2, '#b8a478'); }
      r(c, 22, H - 4, 8, 2, 'rgba(250,246,236,0.9)');
      break;
    }
    case 'cipo-agua': {
      // O MARCO DA ÁGUA: a pedrinha que diz o número do trecho do aqueduto (e quem é o dono da água)
      r(c, 2, H - 3, 12, 3, 'rgba(0,0,0,0.25)');
      r(c, 4, 6, 8, H - 8, '#c8c0ac'); r(c, 4, 6, 2, H - 8, '#e4ded0'); r(c, 3, 4, 10, 3, '#b0a894');
      r(c, 6, 10, 1, 4, '#4a4440'); r(c, 9, 10, 1, 4, '#4a4440'); r(c, 6, 17, 4, 1, '#3e7aa0');
      break;
    }
    case 'proa-ilha': {
      // A PROA DA ILHA: a ponta de pedra em forma de proa de navio, com a cobra no bastão esculpida do lado
      for (let y = 0; y < H; y++) { const meia = Math.round((W / 2) * (1 - y / (H * 1.3))); r(c, W / 2 - meia, y, meia * 2, 1, y < 4 ? '#e4dccc' : '#cfc6b0'); }
      r(c, W / 2 - 1, 2, 2, H - 6, '#8a6440');
      for (let k = 0; k < 5; k++) r(c, W / 2 + (k % 2 ? 1 : -3), 3 + k * 4, 2, 2, '#4a7a5a');
      r(c, 2, 10, W - 4, 1, '#a89e86');
      break;
    }
    case 'estatua-cobra': {
      // A ESTÁTUA DA COBRA: num pedestal, a cobra verde-bronze enrolada no bastão, de cabeça erguida
      r(c, 1, H - 3, 14, 3, 'rgba(0,0,0,0.25)');
      r(c, 2, H - 12, 12, 10, '#d8d0bc'); r(c, 1, H - 13, 14, 2, '#ece6d6');
      r(c, 7, 6, 2, H - 18, '#7a5a34');
      for (let k = 0; k < 7; k++) r(c, k % 2 ? 9 : 4, 10 + k * 3, 3, 3, '#4a7a5a');
      r(c, 8, 3, 4, 3, '#5a8a6a'); r(c, 11, 4, 1, 1, '#f2c14e');
      break;
    }
    case 'boi-bronze': {
      // O BOI DE BRONZE: o boi grande e escuro num pedestal baixo, com o focinho brilhando de tanta mão
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.25)');
      r(c, 2, H - 8, W - 4, 6, '#a89e88');
      r(c, 4, 8, 20, 12, '#5a4a30'); r(c, 4, 8, 20, 2, '#7a6a48');
      r(c, 22, 6, 8, 8, '#5a4a30'); r(c, 26, 10, 4, 4, '#d8b860'); r(c, 22, 3, 2, 4, '#e8e0cc'); r(c, 28, 3, 2, 4, '#e8e0cc');
      r(c, 23, 4, 1, 2, '#c03a2a');
      for (const lx of [5, 10, 17, 21]) r(c, lx, 20, 3, H - 28, '#4a3a24');
      r(c, 2, 9, 2, 6, '#4a3a24');
      break;
    }
    case 'cabeco': {
      // O CABEÇO: o toco de pedra onde se amarra o barco, com a corda dando duas voltas
      r(c, 3, 12, 10, 3, 'rgba(0,0,0,0.25)');
      r(c, 4, 3, 8, 11, '#9a9284'); r(c, 3, 2, 10, 3, '#b8b0a0');
      r(c, 4, 7, 8, 1, '#c8b890'); r(c, 4, 9, 8, 1, '#c8b890'); r(c, 0, 8, 4, 1, '#c8b890');
      break;
    }
    case 'rede-secando': {
      // A REDE SECANDO: a rede de pesca esticada num cavalete de madeira, com as boias de cortiça
      r(c, 0, H - 3, W, 3, 'rgba(0,0,0,0.2)');
      r(c, 2, 4, 2, H - 6, '#6a4424'); r(c, W - 4, 4, 2, H - 6, '#6a4424'); r(c, 2, 4, W - 4, 2, '#6a4424');
      for (let k = 0; k < 7; k++) r(c, 5 + k * 3, 6, 1, H - 12, '#b8a878');
      for (let k = 0; k < 5; k++) r(c, 4, 9 + k * 4, W - 8, 1, '#b8a878');
      for (let k = 0; k < 4; k++) r(c, 6 + k * 6, H - 7, 3, 3, '#c87a3a');
      break;
    }
    case 'anforas-cais': {
      // AS ÂNFORAS DO CAIS: as jarras compridas de barro deitadas e de pé, esperando o barco
      r(c, 0, H - 3, W, 3, 'rgba(0,0,0,0.25)');
      for (let k = 0; k < 3; k++) { const ax = 2 + k * 10; r(c, ax + 2, 4, 4, 3, '#b8683a'); r(c, ax, 7, 8, 16, '#c87a4a'); r(c, ax + 1, 7, 2, 14, '#e09a6a'); r(c, ax + 3, 23, 2, 4, '#a85a2a'); }
      break;
    }
    case 'engrenagem': {
      // UMA ENGRENAGEM GRANDE DE BRONZE, EM PÉ NUM PEDESTAL: os dentes em volta, o furo do eixo e a pátina
      // verde do tempo
      const cx = W / 2;
      const cy = H / 2 - 4;
      const rr = Math.min(W, H) / 2 - 6;
      r(c, cx - 8, H - 8, 16, 6, '#9a9284'); r(c, cx - 10, H - 4, 20, 3, '#7a7468');
      for (let a = 0; a < 14; a++) r(c, Math.round(cx + Math.cos((a / 14) * Math.PI * 2) * (rr + 2)) - 2, Math.round(cy + Math.sin((a / 14) * Math.PI * 2) * (rr + 2)) - 2, 4, 4, '#9a6a2a');
      for (let y = -rr; y <= rr; y += 2) { const m = Math.round(Math.sqrt(rr * rr - y * y)); r(c, cx - m, cy + y, m * 2, 2, '#b8843a'); }
      r(c, cx - rr / 2, cy - rr / 2, 3, 3, '#6a9a7a'); r(c, cx + 2, cy + rr / 3, 4, 2, '#6a9a7a');
      r(c, cx - 3, cy - 3, 6, 6, '#3a2a1a');
      break;
    }
    case 'sucata': {
      // UM MONTE DE SUCATA: uma roda de biga, canos, um capacete amassado e uma chapa de armadura
      r(c, 2, H - 8, W - 4, 6, 'rgba(20,16,12,0.3)');
      r(c, 4, H - 14, W - 8, 8, '#6a6a68'); r(c, 6, H - 18, W - 14, 5, '#5a5a5e');
      for (let a = 0; a < 10; a++) r(c, Math.round(10 + Math.cos((a / 10) * Math.PI * 2) * 6), Math.round(H - 16 + Math.sin((a / 10) * Math.PI * 2) * 6), 2, 2, '#7a5a34');
      r(c, W - 16, H - 20, 8, 5, '#a8a8b0'); r(c, W - 15, H - 16, 6, 2, '#2a2a2e');
      r(c, 14, H - 10, W - 18, 2, '#8a8a92'); r(c, 16, H - 12, 3, 2, '#a85a2a');
      break;
    }
    case 'vapor': {
      // O VAPOR DO CALDÁRIO: fiapos brancos subindo da água quente, cada um num tamanho
      for (let k = 0; k < 5; k++) {
        const vx = 4 + ((k * 11) % (W - 12));
        r(c, vx + (k % 2) * 2, H - 10 - k * 7, 8 - (k % 3), 5, `rgba(245,245,250,${0.5 - k * 0.07})`);
        r(c, vx + 3, H - 14 - k * 7, 4, 3, `rgba(245,245,250,${0.35 - k * 0.05})`);
      }
      break;
    }
    case 'barco-rio': {
      // UM BARCO NO RIO: o casco de madeira com o remo deitado, balançando na água barrenta
      r(c, 2, H - 8, W - 4, 4, 'rgba(20,30,20,0.35)');
      r(c, 4, H - 16, W - 8, 8, '#6a4424'); r(c, 2, H - 16, W - 4, 3, '#8a6440'); r(c, 0, H - 18, 6, 4, '#8a6440'); r(c, W - 6, H - 18, 6, 4, '#8a6440');
      r(c, 8, H - 13, W - 16, 3, '#4a2a14');
      r(c, 10, H - 19, W - 20, 2, '#a87a4a');
      break;
    }
    case 'guindaste': {
      // (14/12/2026) O GUINDASTE DO CAIS: a roda grande de madeira (onde dois homens andam por dentro), o braço
      // comprido inclinado por cima do rio, a corda descendo e o gancho com um fardo pendurado
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.25)');
      const rx = 14;
      const ry = H - 16;
      for (let a = 0; a < 24; a++) r(c, Math.round(rx + Math.cos((a / 24) * Math.PI * 2) * 11) - 1, Math.round(ry + Math.sin((a / 24) * Math.PI * 2) * 11) - 1, 3, 3, '#7a5430');
      for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI; r(c, Math.round(rx + Math.cos(a) * 5) - 1, Math.round(ry + Math.sin(a) * 5) - 1, 2, 2, '#5a3a1e'); }
      r(c, rx - 1, ry - 1, 3, 3, '#3a2414');
      r(c, rx - 2, ry, 4, H - ry - 3, '#6a4424');
      for (let k = 0; k < 30; k++) r(c, rx + k, ry - 4 - Math.round(k * 1.2), 3, 3, '#8a6440');
      const px = rx + 29;
      const py = ry - 4 - 35;
      r(c, px, py, 1, 26, '#c8b890');
      r(c, px - 2, py + 26, 5, 2, '#4a4a50');
      r(c, px - 5, py + 28, 11, 8, '#c8a878'); r(c, px - 5, py + 28, 11, 2, '#a8885a');
      break;
    }
    case 'poco': {
      // O POÇO DO TRASTEVERE: a boca redonda de pedra, a trave de madeira com a roldana e o balde
      r(c, 0, H - 4, W, 4, 'rgba(0,0,0,0.25)');
      r(c, 2, H - 14, W - 4, 11, '#9a9284'); r(c, 4, H - 16, W - 8, 4, '#2a2420'); r(c, 2, H - 16, W - 4, 2, '#b8b0a0');
      r(c, 4, 2, 2, H - 16, '#6a4424'); r(c, W - 6, 2, 2, H - 16, '#6a4424'); r(c, 4, 2, W - 8, 2, '#6a4424');
      r(c, W / 2 - 2, 3, 4, 3, '#4a4a50'); r(c, W / 2, 6, 1, 6, '#c8b890'); r(c, W / 2 - 3, 12, 6, 4, '#8a6440');
      break;
    }
    case 'esfera-armilar': {
      // A ESFERA ARMILAR: os anéis de bronze um dentro do outro, num pé de pedra, com a Terra no meio
      r(c, 4, H - 4, W - 8, 4, 'rgba(0,0,0,0.25)');
      r(c, W / 2 - 3, H - 18, 6, 14, '#a89a84'); r(c, W / 2 - 7, H - 6, 14, 3, '#a89a84');
      const cx = W / 2;
      const cy = 14;
      for (let a = 0; a < 28; a++) {
        const t = (a / 28) * Math.PI * 2;
        r(c, Math.round(cx + Math.cos(t) * 12) - 1, Math.round(cy + Math.sin(t) * 12) - 1, 2, 2, '#b8843a');
        r(c, Math.round(cx + Math.cos(t) * 12) - 1, Math.round(cy + Math.sin(t) * 4) - 1, 2, 2, '#c8a040');
        r(c, Math.round(cx + Math.cos(t) * 4) - 1, Math.round(cy + Math.sin(t) * 12) - 1, 2, 2, '#a8743a');
      }
      r(c, cx - 3, cy - 3, 6, 6, '#3a6aa8'); r(c, cx - 1, cy - 2, 2, 2, '#5a9a5a');
      break;
    }
    case 'luneta-publica': {
      // A LUNETA PÚBLICA: o tubo de bronze num pé, tampado com a placa de chumbo
      r(c, 2, H - 4, 12, 4, 'rgba(0,0,0,0.25)');
      r(c, 7, 14, 2, H - 16, '#5a5a62'); r(c, 4, H - 4, 8, 2, '#5a5a62');
      for (let k = 0; k < 5; k++) r(c, 2 + k * 2, 12 - k * 2, 5, 4, '#b8843a');
      r(c, 11, 2, 5, 5, '#6a6a72'); r(c, 12, 3, 1, 1, '#1a1410'); // a tampa, com o furinho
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


/** AS CASAS COM PLANTA (plantas.ts): a parede de dentro (reboco da cor da casa, rodapé e janelas) e o chão de cada cômodo. */
function pintarCasaPorDentro(c: Ctx, sala: SalaRoma, x: number, y: number, X: number, Y: number, v: number, t: (x: number, y: number) => number) {
  const parede = sala.parede ?? '#e4d0b0';
  if (v === SALA.NADA) return;
  if (v === SALA.PAREDE) {
    const chaoEmbaixo = t(x, y + 1) !== SALA.PAREDE && t(x, y + 1) !== SALA.NADA;
    if (chaoEmbaixo && y <= 1) {
      // a parede do fundo, de frente: reboco, a faixa pintada, o rodapé e, de três em três, uma janelinha
      r(c, X, Y, PX, PX, parede);
      r(c, X, Y + 5, PX, 2, tom(parede, -0.22));
      r(c, X, Y + 13, PX, 3, tom(parede, -0.4));
      if (x % 4 === 2) { r(c, X + 4, Y + 1, 8, 9, '#3a5a7a'); r(c, X + 4, Y + 1, 8, 1, '#f0e8d0'); r(c, X + 7, Y + 1, 1, 9, '#6a4a2a'); r(c, X + 4, Y + 5, 8, 1, '#6a4a2a'); }
      return;
    }
    if (y === 0) return r(c, X, Y, PX, PX, tom(parede, -0.6));
    // as paredes do meio (vistas de cima): o topo de reboco com a beirada mais escura
    r(c, X, Y, PX, PX, tom(parede, -0.12));
    r(c, X, Y, PX, 2, tom(parede, 0.08));
    r(c, X, Y + PX - 3, PX, 3, tom(parede, -0.35));
    return;
  }
  const p = (sala.pisos ?? []).find((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1);
  pisoDentro(c, p, X, Y, x, y);
  // a sombra da parede de cima no chão
  if (t(x, y - 1) === SALA.PAREDE) r(c, X, Y, PX, 3, 'rgba(30,20,10,0.25)');
  if (v === SALA.SAIDA) {
    // a porta da rua: a soleira de pedra e a luz de fora entrando
    r(c, X, Y, PX, PX, '#c8b898');
    r(c, X + 2, Y + 4, 12, 12, 'rgba(255,240,200,0.55)');
    r(c, X, Y, PX, 2, '#8a7a5a');
  }
}

// ------------------------------------------------------------------ as salas

export type ModoSala = 'tudo' | 'chao' | 'moveis';
/** modo 'chao': só o chão e as paredes (o 3D põe os móveis em pé); 'moveis': só os móveis. */
export function pintarSala(c: Ctx, sala: SalaRoma, saidas: { x: number; y: number }[] = [], modo: ModoSala = 'tudo') {
  const W = sala.w * PX;
  const H = sala.h * PX;
  if (modo !== 'moveis') c.clearRect(0, 0, W, H);
  if (sala.estilo === 'arena' || sala.estilo === 'celas') return pintarSalaDoColiseu(c, sala, modo);
  const porao = sala.estilo === 'porao';
  const cofre = sala.estilo === 'cofre';
  const oraculo = sala.estilo === 'oraculo';
  const catacumbas = sala.estilo === 'catacumbas';
  const ostia = sala.estilo === 'ostia';
  const forja = sala.estilo === 'forja';
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? SALA.NADA : sala.grade[y * sala.w + x]!);
  if (modo !== 'moveis') {
  for (let y = 0; y < sala.h; y++) {
    for (let x = 0; x < sala.w; x++) {
      const X = x * PX;
      const Y = y * PX;
      const v = t(x, y);
      if (sala.estilo === 'casa') {
        pintarCasaPorDentro(c, sala, x, y, X, Y, v, t);
        continue;
      }
      if (v === SALA.PAREDE && ostia) {
        if (y <= 1) {
          // os HÓRREOS (os armazéns de trigo): tijolo laranja, as portas em arco e o céu da noite em cima
          if (y === 0) {
            r(c, X, Y, PX, PX, '#1a2238');
            if (sorte(x, 0, 540) < 0.3) r(c, X + Math.floor(sorte(x, 1, 541) * 14), Y + Math.floor(sorte(x, 2, 542) * 10), 1, 1, '#f8f0c8');
            r(c, X, Y + 10, PX, 6, '#b8683a');
            r(c, X, Y + 10, PX, 1, '#d88a5a');
          } else {
            r(c, X, Y, PX, PX, '#b8683a');
            for (let f = 0; f < 4; f++) r(c, X, Y + f * 4 + 3, PX, 1, '#9a5430');
            if (x % 4 === 2) { r(c, X + 2, Y + 2, 12, 14, '#2a1a10'); r(c, X + 2, Y + 2, 12, 2, '#d88a5a'); }
          }
        } else {
          // o mar do porto (embaixo) e as pontas do cais (dos lados): azul-escuro com as ondinhas e, longe, o farol
          r(c, X, Y, PX, PX, y >= 11 ? '#1e3a5a' : '#8a7a5a');
          if (y >= 11) {
            if ((x * 3 + y * 5) % 7 === 0) r(c, X + 3, Y + 6, 6, 1, '#4a7aa8');
            if ((x * 5 + y) % 9 === 0) r(c, X + 8, Y + 11, 5, 1, '#6a9ac8');
            if (y === 11) { r(c, X, Y, PX, 3, '#a89a7a'); r(c, X, Y + 3, PX, 1, '#3a4a5a'); }
            if (x === 22 && y === 13) { r(c, X + 5, Y - 10, 6, 22, '#d8d0bc'); r(c, X + 4, Y - 14, 8, 5, '#f8d070'); r(c, X - 6, Y - 13, 28, 3, 'rgba(248,208,112,0.35)'); }
          }
        }
        continue;
      }
      if (v === SALA.PAREDE) {
        if (y < 2 && x > 0 && x < sala.w - 1) {
          if (catacumbas && x >= 18) {
            // a parede do Arquivo: a grade roxa escura de ferro (como na cena)
            r(c, X, Y, PX, PX, y === 0 ? '#120e18' : '#2a2038');
            for (let k = 0; k < 4; k++) { r(c, X + k * 4, Y, 1, PX, '#3e3058'); r(c, X, Y + k * 4, PX, 1, '#3e3058'); }
          } else if (catacumbas) {
            // a parede das catacumbas: tufo amarelado, cavado à mão, com as marcas da picareta
            r(c, X, Y, PX, PX, y === 0 ? '#1a1610' : '#7a6a48');
            if (y === 1) {
              for (let k = 0; k < 5; k++) r(c, X + Math.floor(sorte(x, k, 250) * 13), Y + Math.floor(sorte(k, x, 251) * 12), 3, 1, '#5a4a30');
              r(c, X, Y + 13, PX, 3, '#3a3020');
            }
          } else if (oraculo) {
            // a parede de tijolo escuro do Oráculo, com o friso azul e dourado embaixo (como na cena)
            r(c, X, Y, PX, PX, y === 0 ? '#16100e' : '#3a2e2c');
            if (y === 0) for (let f = 0; f < 4; f++) r(c, X + ((f + x) % 2) * 8, Y + f * 4, 7, 3, '#241a18');
            if (y === 1) {
              for (let f = 0; f < 2; f++) r(c, X + ((f + x) % 2) * 8, Y + f * 4, 7, 3, '#463836');
              r(c, X, Y + 8, PX, 6, '#1e2a4a'); r(c, X, Y + 8, PX, 1, '#c8a040'); r(c, X, Y + 13, PX, 1, '#c8a040');
              r(c, X + 4, Y + 10, 3, 1, '#c8a040'); r(c, X + 5, Y + 10, 1, 2, '#c8a040'); r(c, X + 12, Y + 11, 1, 1, '#c8a040');
            }
          } else if (cofre) {
            // a parede do cofre: tábuas escuras, com as vigas douradas de quatro em quatro (como na cena)
            r(c, X, Y, PX, PX, y === 0 ? '#1e140c' : '#3a2818');
            if (y === 1) {
              for (let k = 0; k < 4; k++) r(c, X + k * 4, Y, 1, PX, '#2a1c10');
              r(c, X, Y + 14, PX, 2, '#24180e');
            }
            if (x % 4 === 3) { r(c, X + 6, Y, 4, PX, '#b8902a'); r(c, X + 7, Y, 1, PX, '#e8c060'); }
          } else if (forja) {
            // a parede da forja: tijolo escuro, manchado de fuligem em cima
            r(c, X, Y, PX, PX, y === 0 ? '#1a120e' : '#4a3428');
            if (y === 1) {
              for (let f = 0; f < 4; f++) for (let k = -1; k < 3; k++) {
                const bx = X + k * 7 + (f % 2) * 3;
                const x0 = Math.max(X, bx);
                const x1 = Math.min(X + PX, bx + 6);
                if (x1 > x0) r(c, x0, Y + f * 4, x1 - x0, 3, escolhe(['#5a4032', '#4e382c', '#624638'], sorte(x * 3 + k, f, 440)));
              }
              r(c, X, Y, PX, 3, '#2a1e18');
              r(c, X, Y + 14, PX, 2, '#2a201a');
            }
          } else if (porao) {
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
        } else if (catacumbas && x > 0 && y > 0 && x < sala.w - 1 && y < sala.h - 1) {
          // as paredes de dentro das catacumbas: o tufo cavado, com a sombra do lado e um nicho vazio
          r(c, X, Y, PX, PX, '#6a5a3c');
          r(c, X, Y, 2, PX, '#7a6a48');
          r(c, X + PX - 3, Y, 3, PX, '#4a3e2a');
          if (y % 3 === 0) r(c, X + 4, Y + 5, 8, 4, '#2a2218');
          if (t(x, y - 1) !== SALA.PAREDE) r(c, X, Y, PX, 2, '#8a7a58');
        } else r(c, X, Y, PX, PX, forja ? '#1a120e' : porao ? '#1a1412' : cofre ? '#24201e' : oraculo ? '#1a1614' : catacumbas ? '#1a1610' : '#3a3430');
        continue;
      }
      if (v === SALA.NADA) continue;
      if (ostia) {
        // o cais de Óstia: lajes de travertino gastas pelo sal; na praça, o mosaico preto e branco dos navios
        r(c, X, Y, PX, PX, (x + y) % 2 ? '#d8ccaa' : '#cdc09c');
        r(c, X, Y, PX, 1, '#b4a884');
        if (sorte(x, y, 543) < 0.2) r(c, X + 4, Y + 9, 5, 2, '#e8e0c8');
        if (v === SALA.TAPETE) {
          r(c, X, Y, PX, PX, '#ece6d6');
          // a borda de ondas pretas em volta do mosaico
          if (t(x, y - 1) !== SALA.TAPETE) for (let k = 0; k < 4; k++) r(c, X + k * 4, Y + 1 + (k % 2), 3, 2, '#1a1a1a');
          if (t(x, y + 1) !== SALA.TAPETE) for (let k = 0; k < 4; k++) r(c, X + k * 4, Y + 13 - (k % 2), 3, 2, '#1a1a1a');
          if (t(x - 1, y) !== SALA.TAPETE) r(c, X + 1, Y, 2, PX, '#1a1a1a');
          if (t(x + 1, y) !== SALA.TAPETE) r(c, X + 13, Y, 2, PX, '#1a1a1a');
          // cada quadradinho com um desenho de uma corporação (ou nada): o navio, o peixe, o golfinho, o trigo
          const d = Math.floor(sorte(x, y, 544) * 6);
          if (d === 0) { r(c, X + 3, Y + 9, 10, 2, '#1a1a1a'); r(c, X + 4, Y + 11, 8, 1, '#1a1a1a'); r(c, X + 7, Y + 3, 1, 6, '#1a1a1a'); r(c, X + 8, Y + 4, 3, 4, '#1a1a1a'); }
          else if (d === 1) { r(c, X + 4, Y + 7, 7, 3, '#1a1a1a'); r(c, X + 11, Y + 6, 2, 5, '#1a1a1a'); r(c, X + 5, Y + 8, 1, 1, '#ece6d6'); }
          else if (d === 2) { r(c, X + 4, Y + 8, 6, 2, '#1a1a1a'); r(c, X + 9, Y + 6, 2, 2, '#1a1a1a'); r(c, X + 3, Y + 6, 2, 2, '#1a1a1a'); r(c, X + 6, Y + 6, 2, 2, '#1a1a1a'); }
          else if (d === 3) { r(c, X + 7, Y + 4, 2, 9, '#1a1a1a'); for (let k = 0; k < 3; k++) { r(c, X + 5, Y + 5 + k * 2, 2, 1, '#1a1a1a'); r(c, X + 9, Y + 5 + k * 2, 2, 1, '#1a1a1a'); } }
          if (x === 13 && y === 4) r(c, X + 6, Y + 6, 4, 4, '#f2c14e');
        }
      } else if (catacumbas) {
        // o chão de terra batida e escura, com o mosaico velho e quebrado na sala redonda do fundo
        r(c, X, Y, PX, PX, '#4a3e2c');
        for (let k = 0; k < 3; k++) r(c, X + Math.floor(sorte(x, y, k + 260) * 13), Y + Math.floor(sorte(x, y, k + 270) * 13), 3, 2, '#3e3424');
        if (v === SALA.TAPETE || (v === SALA.MOVEL && x >= 19)) {
          // o chão do Arquivo: lajes escuras, arroxeadas pela luz da máquina, com papéis caídos
          r(c, X, Y, PX, PX, (x + y) % 2 ? '#2a2234' : '#241e2e');
          r(c, X, Y, PX, 1, '#1a1622'); r(c, X, Y, 1, PX, '#1a1622');
          if (sorte(x, y, 280) < 0.2) r(c, X + 4, Y + 9, 5, 2, '#d8d0c0');
        }
      } else if (oraculo) {
        // o chão de tijolo escuro, com o caminho de luz das lâmpadas brilhando até o tripé
        r(c, X, Y, PX, PX, '#2a2220');
        for (let f = 0; f < 4; f++) r(c, X + ((f + x) % 2) * 6, Y + f * 4, 9, 3, (x + y + f) % 3 ? '#342a28' : '#3a302c');
        if (y === 6 && x >= 9 && x <= 13) { r(c, X, Y + 4, PX, 2, '#e8762a'); r(c, X, Y + 3, PX, 1, 'rgba(248,200,96,0.5)'); }
        if (y === 7 && x >= 12) { r(c, X, Y + 10, PX, 2, '#e8762a'); if (x === 12) r(c, X, Y - 10, 2, 22, '#e8762a'); }
      } else if (cofre) {
        // o chão de tijolo escuro, com moedinhas caídas aqui e ali, e o tapete verde do Cobrador
        r(c, X, Y, PX, PX, '#2e2418');
        for (let f = 0; f < 4; f++) r(c, X + ((f + x) % 2) * 6, Y + f * 4, 8, 3, (x + y + f) % 3 ? '#3e3020' : '#463624');
        if (sorte(x, y, 431) < 0.25) r(c, X + 3 + Math.floor(sorte(x, y, 432) * 9), Y + 4 + Math.floor(sorte(x, y, 433) * 9), 2, 1, '#e8bc40');
        if (v === SALA.TAPETE) {
          r(c, X, Y, PX, PX, '#2e4a3a');
          if (x === 4) r(c, X, Y, 2, PX, '#c8a040');
          if (x === 6) r(c, X + 14, Y, 2, PX, '#c8a040');
          if (x === 5 && y % 2) r(c, X + 6, Y + 6, 4, 4, '#c8a040');
        }
      } else if (forja) {
        // o chão de lajes escuras da forja, com as fagulhas e a limalha
        r(c, X, Y, PX, PX, '#3a322c');
        r(c, X + 1, Y + 1, 14, 6, '#443a32'); r(c, X + 1 + ((x + y) % 2) * 4, Y + 9, 10, 6, '#443a32');
        if (sorte(x, y, 441) < 0.3) r(c, X + 3 + Math.floor(sorte(x, y, 442) * 9), Y + 3 + Math.floor(sorte(x, y, 443) * 9), 1, 1, '#e8762a');
      } else if (porao) {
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
  }
  if (modo === 'chao') return;
  for (const m of sala.moveis) {
    const X = m.x * PX;
    const Y = m.y * PX;
    switch (m.tipo) {
      case 'guindaste':
        // o guindaste de roda: a roda grande onde os homens andam dentro, o braço e a corda com o gancho
        for (let a = 0; a < 28; a++) r(c, Math.round(X + 8 + Math.cos((a / 28) * Math.PI * 2) * 12) - 1, Math.round(Y + 2 + Math.sin((a / 28) * Math.PI * 2) * 12) - 1, 2, 2, '#6a4424');
        r(c, X + 7, Y - 10, 2, 26, '#5a3a1e');
        r(c, X + 8, Y - 26, 3, 30, '#8a6440'); r(c, X + 10, Y - 26, 18, 3, '#8a6440');
        r(c, X + 26, Y - 23, 1, 16, '#c8b890'); r(c, X + 24, Y - 7, 5, 3, '#4a4a50');
        break;
      case 'anforas-ostia':
        for (let k = 0; k < 2; k++) { r(c, X + 2 + k * 7, Y + 1, 3, 2, '#a85a2a'); r(c, X + 1 + k * 7, Y + 3, 5, 10, '#c87a4a'); r(c, X + 2 + k * 7, Y + 3, 1, 9, '#e09a6a'); r(c, X + 3 + k * 7, Y + 13, 1, 3, '#a85a2a'); }
        break;
      case 'fardos-trigo':
        r(c, X + 1, Y + 3, 14, 12, '#d8c890'); r(c, X + 1, Y + 3, 14, 2, '#e8dcb0'); r(c, X + 1, Y + 8, 14, 1, '#a89860');
        r(c, X + 5, Y + 6, 6, 2, '#8a3a2a');
        break;
      case 'balcao-guilda':
        // o balcão de uma corporação, com a placa do seu símbolo (o navio de um lado, o peixe do outro)
        r(c, X, Y + 4, PX, 12, '#8a6440'); r(c, X, Y + 3, PX, 2, '#a87a4a');
        r(c, X + 3, Y + 7, 10, 6, '#ece6d6');
        if (m.x < 15) { r(c, X + 4, Y + 10, 8, 2, '#1a1a1a'); r(c, X + 7, Y + 7, 1, 3, '#1a1a1a'); }
        else { r(c, X + 4, Y + 9, 6, 3, '#1a1a1a'); r(c, X + 10, Y + 8, 2, 5, '#1a1a1a'); }
        break;
      case 'caixa-estrelas':
        // o caixote sem dono, com as três estrelas na tampa
        r(c, X + 1, Y + 2, 14, 13, '#7a5a34'); r(c, X + 1, Y + 2, 14, 2, '#9a7a4a'); r(c, X + 1, Y + 8, 14, 1, '#4a3418');
        r(c, X + 3, Y + 4, 2, 2, '#f2c14e'); r(c, X + 7, Y + 4, 2, 2, '#e8762a'); r(c, X + 11, Y + 4, 2, 2, '#6ab0ff');
        r(c, X + 5, Y + 10, 6, 2, '#3a5a8a');
        break;
      case 'barco-glauco':
        // o barco do Glauco, amarrado no cais (é nele que se volta para Roma)
        r(c, X - 18, Y + 4, PX + 36, 9, '#6a4424'); r(c, X - 20, Y + 2, PX + 40, 3, '#8a6440');
        r(c, X - 10, Y + 6, PX + 20, 4, '#4a2a14'); r(c, X + 6, Y - 20, 2, 24, '#5a3a1e'); r(c, X + 8, Y - 18, 14, 14, '#e8dcb8');
        r(c, X + 11, Y - 14, 2, 2, '#f2c14e'); r(c, X + 15, Y - 14, 2, 2, '#e8762a'); r(c, X + 13, Y - 10, 2, 2, '#6ab0ff');
        break;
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
      case 'bau-ferro':
        // o baú com cinta de ferro e o cadeado (cada um com um número pintado)
        r(c, X + 1, Y + 3, 14, 12, '#5a3a20');
        r(c, X + 1, Y + 3, 14, 3, '#6e4a2a');
        r(c, X + 1, Y + 6, 14, 2, '#4a4a50');
        r(c, X + 3, Y + 3, 2, 12, '#4a4a50');
        r(c, X + 11, Y + 3, 2, 12, '#4a4a50');
        r(c, X + 7, Y + 7, 2, 3, '#c8a040');
        break;
      case 'mesa-contas':
        // a mesa do Cobrador: o livro de contas aberto, a balança e as pilhas de moedas contadas
        r(c, X - 10, Y + 2, PX + 20, 11, '#4a2a14');
        r(c, X - 10, Y + 2, PX + 20, 2, '#6a4020');
        r(c, X - 8, Y + 13, 2, 3, '#2a1a0a');
        r(c, X + PX + 6, Y + 13, 2, 3, '#2a1a0a');
        r(c, X + 1, Y + 4, 14, 7, '#f0e8d0');
        r(c, X + 7, Y + 4, 2, 7, '#c8b890');
        for (let k = 0; k < 3; k++) r(c, X + 2, Y + 5 + k * 2, 4, 1, '#4a3a2a');
        for (let k = 0; k < 3; k++) r(c, X + 10, Y + 5 + k * 2, 4, 1, '#8a2a2a');
        r(c, X - 8, Y, 1, 6, '#8a7a4a');
        r(c, X - 10, Y + 1, 6, 1, '#8a7a4a');
        for (let k = 0; k < 3; k++) r(c, X + PX + 1 + k * 3, Y + 4 - k, 2, 4 + k, '#d8b040');
        break;
      case 'saco-moedas':
        r(c, X + 3, Y + 5, 10, 10, '#8a6a40');
        r(c, X + 5, Y + 3, 6, 3, '#7a5a34');
        r(c, X + 6, Y + 2, 4, 1, '#d8c8a0');
        r(c, X + 4, Y + 13, 3, 2, '#d8b040'); // uma moeda que escapou
        break;
      case 'fenda-vapor':
        // a fenda no chão, de onde sobe o vapor que fazia a Sibila ver (agora sobe pelos canos)
        r(c, X, Y + 6, PX, 4, '#0e0a08');
        r(c, X + 2, Y + 5, 10, 1, '#1a1410');
        r(c, X + 4, Y + 10, 9, 1, '#1a1410');
        for (let k = 0; k < 3; k++) r(c, X + 3 + k * 4 - (m.x % 2), Y - 2 - k * 4, 4, 4, `rgba(230,230,240,${0.4 - k * 0.1})`);
        break;
      case 'cabeca-bronze':
        // A CABEÇA DE BRONZE: o rosto enorme do Oráculo, com os olhos de vidro e a boca de cano
        r(c, X - 8, Y - 12, PX + 16, 26, '#8a6a3a');
        r(c, X - 6, Y - 14, PX + 12, 4, '#a8843a');
        r(c, X - 4, Y - 6, 8, 5, '#e8e0c0');
        r(c, X + 12, Y - 6, 8, 5, '#e8e0c0');
        r(c, X - 1, Y - 5, 3, 3, '#4ab8c8'); // os olhos que veem por toda a cidade
        r(c, X + 15, Y - 5, 3, 3, '#4ab8c8');
        r(c, X + 6, Y - 2, 4, 6, '#6a4a2a'); // o nariz
        r(c, X + 2, Y + 6, 12, 4, '#1a1410'); // a boca
        r(c, X + 4, Y + 7, 8, 1, '#3a2a1a');
        r(c, X - 8, Y + 12, PX + 16, 2, '#5a4424');
        break;
      case 'trono-sibila':
        // o banquinho alto da Sibila antiga, com a coroa de louro esquecida em cima
        r(c, X + 2, Y - 6, 12, 4, '#6a4a2a');
        r(c, X + 3, Y - 2, 2, 16, '#5a3a1a');
        r(c, X + 11, Y - 2, 2, 16, '#5a3a1a');
        r(c, X + 7, Y - 2, 2, 16, '#5a3a1a');
        r(c, X + 4, Y + 6, 8, 1, '#5a3a1a');
        r(c, X + 4, Y - 9, 8, 3, '#6a9a44');
        r(c, X + 6, Y - 10, 4, 1, '#4a7a34');
        break;
      case 'loculos':
        // os lóculos: os nichos compridos cavados na parede, um em cima do outro, fechados com telha
        r(c, X, Y - 10, PX, 26, '#7a6a48');
        for (let k = 0; k < 4; k++) {
          r(c, X + 1, Y - 9 + k * 6, 14, 4, '#2a2218');
          if (sorte(m.x, k, 290) < 0.7) r(c, X + 1, Y - 9 + k * 6, 14, 4, '#b8743a');
          r(c, X + 6, Y - 8 + k * 6, 4, 1, '#8a5a2a');
        }
        break;
      case 'peixe-parede':
        // o peixe pintado: o sinal de "aqui é amigo"
        r(c, X, Y - 10, PX, 26, '#8a7a58');
        r(c, X + 3, Y - 2, 8, 4, '#a83a2a');
        r(c, X + 11, Y - 3, 3, 6, '#a83a2a');
        r(c, X + 4, Y - 1, 1, 1, '#1a1410');
        for (let k = 0; k < 3; k++) r(c, X + 4 + k * 3, Y + 5, 1, 3, '#5a4a30');
        break;
      case 'caixa-esquecidos':
        // as caixas das coisas que a Lei mandou queimar: um pião, uma lira, um livro aparecendo
        r(c, X + 1, Y + 3, 14, 12, '#7a5a34');
        r(c, X + 1, Y + 3, 14, 2, '#9a7a4a');
        r(c, X + 3, Y, 4, 4, '#c8a040'); // a lira
        r(c, X + 9, Y + 1, 4, 3, '#8a3a2a'); // o livro
        r(c, X + 4, Y + 8, 8, 4, '#f0e8d0'); // a etiqueta com o nome
        r(c, X + 5, Y + 9, 6, 1, '#5a4a3a');
        break;
      case 'lira-escondida':
        r(c, X + 3, Y, 2, 12, '#a8743a');
        r(c, X + 11, Y, 2, 12, '#a8743a');
        r(c, X + 3, Y + 11, 10, 3, '#8a5a2a');
        r(c, X + 2, Y - 1, 12, 2, '#8a5a2a');
        for (let k = 0; k < 4; k++) r(c, X + 6 + k, Y + 1, 1, 10, '#f8f0d0');
        break;
      case 'tocha':
        r(c, X + 7, Y + 6, 2, 8, '#4a2a14');
        r(c, X + 5, Y + 2, 6, 5, '#f2a03a');
        r(c, X + 6, Y, 4, 3, '#f8e070');
        break;
      default:
        // os móveis de dentro das casas (as salas iguais às cenas dos atos)
        movelDaCasa(c, m.tipo as TipoMovel, X, Y);
    }
  }
}

/**
 * DENTRO DO COLISEU (Lote 4): a arena e as celas.
 * - A ARENA: a areia oval no meio, a mureta do pódio, a arquibancada subindo em volta (a cor de cada setor),
 *   o camarote do Censor em cima, os alçapões do Hipogeu na areia e o portão do túnel com os riscos.
 * - AS CELAS: pedra escura, palha no chão, a grade de ferro e o canto de cada um dos três.
 */
function pintarSalaDoColiseu(c: Ctx, sala: SalaRoma, modo: ModoSala = 'tudo') {
  const arena = sala.estilo === 'arena';
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? SALA.NADA : sala.grade[y * sala.w + x]!);
  if (modo !== 'moveis') {
  for (let y = 0; y < sala.h; y++) {
    for (let x = 0; x < sala.w; x++) {
      const X = x * PX;
      const Y = y * PX;
      const v = t(x, y);
      if (arena) {
        const d = Math.sqrt(((x + 0.5 - 18) / 15.6) ** 2 + ((y + 0.5 - 12) / 9.6) ** 2);
        if (v === SALA.PAREDE) {
          // a arquibancada: quanto mais longe da areia, mais alto (e mais pobre) o lugar
          const cor = d < 1.12 ? '#6a5a44' : d < 1.4 ? '#ece4d0' : d < 1.7 ? '#d8ccb0' : '#9a8a70';
          r(c, X, Y, PX, PX, cor);
          for (let k = 0; k < 4; k++) r(c, X, Y + k * 4 + 3, PX, 1, tom(cor, -0.18)); // as fileiras de assento
          if ((x * 5 + y * 3) % 11 === 0) r(c, X + 6, Y, 4, PX, tom(cor, -0.1)); // uma escadinha
          if (d < 1.12) {
            r(c, X, Y, PX, PX, '#5a4a38'); // a mureta do pódio
            r(c, X, Y + 2, PX, 2, '#8a7a5a');
          }
          if (sorte(x, y, 4) < 0.06 && d > 1.12) r(c, X + 5, Y + 4, 5, 7, escolhe(['#a43a2a', '#3a6ab4', '#e8e0cc'], sorte(x, y, 5))); // alguém esquecido
          continue;
        }
        if (v === SALA.NADA) continue;
        r(c, X, Y, PX, PX, '#dcc08a');
        for (let k = 0; k < 9; k++) r(c, X + Math.floor(sorte(x, y, k) * 15), Y + Math.floor(sorte(x, y, k + 7) * 15), 1 + (k % 2), 1, escolhe(['#c8a870', '#e6cc98', '#d0b47c'], sorte(x, y, k + 20)));
        if (y % 2 === 0) r(c, X, Y + 8, PX, 1, '#d2b47e'); // o rastelo do Sabino
        if (sorte(x, y, 40) < 0.12) { r(c, X + 4, Y + 3, 3, 4, '#c8aa74'); r(c, X + 9, Y + 9, 3, 4, '#c8aa74'); } // pegadas
        if (d > 0.9) r(c, X, Y, PX, PX, 'rgba(60,40,20,0.12)'); // a sombra da mureta
        if (x === 18 && y >= 21) {
          r(c, X, Y, PX, PX, '#a89a7c'); // o corredor de pedra da porta grande
          r(c, X, Y + 7, PX, 1, '#8a7c60');
        }
      } else {
        if (v === SALA.PAREDE) {
          r(c, X, Y, PX, PX, y < 2 ? '#2a2622' : '#3a3632');
          if (y === 1) {
            for (let k = 0; k < 2; k++) r(c, X + ((x + k) % 2) * 8, Y + k * 8, 1, 8, '#24201c');
            r(c, X, Y + 7, PX, 1, '#24201c');
            if (x === 5) {
              // a janelinha gradeada lá no alto (o céu, com a única estrela que dá para ver)
              r(c, X + 2, Y, 12, 10, '#1a1814'); r(c, X + 3, Y + 1, 10, 8, '#3a4a6a');
              r(c, X + 7, Y + 1, 2, 8, '#5a5a62'); r(c, X + 3, Y + 4, 10, 2, '#5a5a62'); r(c, X + 10, Y + 2, 1, 1, '#ffffff');
            }
            if (x === 2 || x === 8) { r(c, X + 7, Y + 2, 2, 4, '#3a2a1a'); r(c, X + 5, Y + 6, 6, 6, '#f2a03a'); r(c, X + 6, Y + 7, 4, 4, '#f8e070'); r(c, X + 3, Y + 4, 10, 10, 'rgba(248,200,96,0.15)'); } // as lamparinas
          }
          continue;
        }
        if (v === SALA.NADA) continue;
        r(c, X, Y, PX, PX, (x + y) % 2 ? '#5a554e' : '#524d46');
        if (y < 6) for (let k = 0; k < 6; k++) r(c, X + Math.floor(sorte(x, y, k) * 14), Y + Math.floor(sorte(x, y, k + 5) * 14), 3, 1, '#a8904a'); // a palha
      }
      if (v === SALA.SAIDA) {
        r(c, X, Y, PX, PX, '#1a1410');
        r(c, X + 2, Y + 8, 12, 8, 'rgba(255,230,170,0.5)');
      }
    }
  }
  if (arena) {
    // o camarote do Censor, lá em cima no meio da arquibancada
    const X = 15 * PX;
    r(c, X, 0, 6 * PX, 2 * PX + 4, '#e8e0cc');
    r(c, X, 0, 6 * PX, 6, '#5a2a6a');
    for (let k = 0; k < 6 * PX; k += 8) r(c, X + k, 6, 4, 3, '#5a2a6a');
    r(c, X + 30, 12, 12, 16, '#3a3438');
    r(c, X + 52, 10, 16, 18, '#5a2a6a'); // a cadeira maior, vazia
    r(c, X + 54, 14, 12, 6, '#8a4a9a'); // a almofada roxa
    r(c, X, 2 * PX, 6 * PX, 4, '#a89a7a');
  }
  }
  if (modo === 'chao') return;
  for (const m of sala.moveis) {
    const X = m.x * PX;
    const Y = m.y * PX;
    switch (m.tipo) {
      case 'alcapao-arena':
        // o alçapão do Hipogeu, trancado por baixo
        r(c, X, Y + 1, PX, 14, '#5a3a1e');
        for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y + 2, 3, 12, k % 2 ? '#6a4424' : '#7a5030');
        r(c, X, Y + 7, PX, 2, '#3a3a40');
        r(c, X + 6, Y + 3, 4, 2, '#4a4a50');
        break;
      case 'portao-tunel':
        // o portão do túnel: a grade de ferro levantada, a boca escura e os noventa e nove riscos
        r(c, X - 4, Y - 6, PX + 8, PX * 3 + 6, '#6a5a44');
        r(c, X, Y, PX, PX * 3, '#140e0a');
        for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y, 1, 10, '#5a5a62');
        r(c, X, Y + 10, PX, 1, '#5a5a62');
        for (let k = 0; k < 10; k++) r(c, X - 3, Y + 18 + k * 2, 3, 1, '#2a2420'); // os riscos
        break;
      case 'gongo-ondas':
        // O GONGO DAS ONDAS: o disco de bronze num cavalete de madeira, com a marreta pendurada do lado
        r(c, X - 7, Y - 22, 3, 38, '#5a3a1e');
        r(c, X + PX + 4, Y - 22, 3, 38, '#5a3a1e');
        r(c, X - 8, Y - 25, PX + 16, 4, '#7a5030');
        r(c, X - 3, Y - 19, PX + 6, 22, '#8a5a1a');
        r(c, X - 1, Y - 21, PX + 2, 26, '#8a5a1a');
        r(c, X - 1, Y - 17, PX + 2, 18, '#d8a040');
        r(c, X + 1, Y - 19, PX - 2, 22, '#d8a040');
        r(c, X + 4, Y - 12, PX - 8, 8, '#f2c14e');
        r(c, X + 6, Y - 10, 2, 2, '#fff2c0');
        r(c, X + PX + 8, Y - 14, 2, 14, '#6a4424'); // o cabo da marreta
        r(c, X + PX + 6, Y, 6, 4, '#4a4a50');
        break;
      case 'grade-cela':
        r(c, X, Y + 2, PX, 2, '#4a4a50');
        r(c, X, Y + 12, PX, 2, '#4a4a50');
        for (let k = 0; k < 4; k++) r(c, X + 1 + k * 4, Y, 2, PX, '#6a6a72');
        break;
      case 'cama-cela': {
        // a cama de palha de cada um, com a coberta dele: a do Cassius vermelha e dobrada, a do Octavius
        // azul de marinheiro (e jogada de qualquer jeito), a do Helios amarela, com um sol remendado
        const dono = m.x < 5 ? 0 : m.x < 10 ? 1 : 2;
        r(c, X + 1, Y + 2, 14, 12, '#6a5030');
        r(c, X + 2, Y + 3, 12, 10, '#c8b078');
        r(c, X + 3, Y + 4, 4, 3, '#e8dcc0');
        if (dono === 0) {
          r(c, X + 2, Y + 8, 12, 5, '#8a2a2a');
          r(c, X + 2, Y + 10, 12, 1, '#6a1a1a');
        } else if (dono === 1) {
          r(c, X + 4, Y + 7, 10, 6, '#3a5a8a');
          r(c, X + 2, Y + 11, 5, 2, '#3a5a8a');
          r(c, X + 6, Y + 9, 6, 1, '#e8e0cc');
        } else {
          r(c, X + 2, Y + 8, 12, 5, '#d8a020');
          r(c, X + 7, Y + 9, 3, 3, '#f2c14e');
        }
        break;
      }
      case 'pilha-livros':
        // os livros do Cassius, todos com a lombada para dentro
        for (let k = 0; k < 4; k++) r(c, X + 2 + (k % 2), Y + 12 - k * 3, 11, 3, ['#e8dcc0', '#d8ccb0', '#c8bca0', '#e0d4b8'][k]!);
        r(c, X + 3, Y + 1, 10, 2, '#8a3a2a');
        break;
      case 'rede-pendurada':
        // a rede de pesca do Octavius, pendurada como cama, e o navio riscado na parede
        r(c, X, Y + 2, 1, 6, '#5a3a1e');
        r(c, X + 15, Y + 2, 1, 6, '#5a3a1e');
        for (let k = 0; k < 14; k++) r(c, X + 1 + k, Y + 4 + Math.round(Math.sin((k / 13) * Math.PI) * 5), 1, 2, '#a88a5a');
        for (let k = 0; k < 7; k++) r(c, X + 2 + k * 2, Y + 5, 1, 4, '#8a6a3a');
        break;
      case 'telescopio':
        // o telescópio do Helios, de canos, apontado para a janelinha
        r(c, X + 4, Y + 10, 1, 6, '#6a4a2a');
        r(c, X + 11, Y + 10, 1, 6, '#6a4a2a');
        r(c, X + 7, Y + 9, 2, 6, '#6a4a2a');
        for (let k = 0; k < 8; k++) r(c, X + 3 + k, Y + 9 - k, 3, 3, k < 4 ? '#8a6a3a' : '#a8743a');
        r(c, X + 11, Y, 3, 2, '#f2c14e');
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
/** As cores dos telhados de longe (apagados: dá para ver que não se anda ali). */
const TELHADOS_LONGE = ['#5e3a30', '#664236', '#563830', '#5a4a3c', '#6a4a38', '#4e3a34'];

/** A cor de cada chão do esgoto no minimapa. */
const COR_MINI_BAIXO: Record<number, string> = {
  [BAIXO.CANAL]: '#1e4a44', [BAIXO.CALCADA]: '#6f6858', [BAIXO.TIJOLO]: '#5e3c2e', [BAIXO.POCA]: '#2c4a4e', [BAIXO.LAJE]: '#b0a080', [BAIXO.OSSOS]: '#8a7e66',
  [BAIXO.CISTERNA]: '#1e4a6a', [BAIXO.RAIZ]: '#5a4430', [BAIXO.GRADE]: '#2a2a30', [BAIXO.LODO]: '#3a5a1e', [BAIXO.PASSARELA]: '#7a5a3a', [BAIXO.MOSAICO]: '#3a6a8a', [BAIXO.MOVEL]: '#6a5038',
};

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
        r(c, X, Y, M, M, COR_MINI_BAIXO[v] ?? '#4a443a');
        if (t(x, y - 1) === BAIXO.ROCHA) r(c, X, Y, M, 1, '#8a7a5a');
        if (t(x, y + 1) === BAIXO.ROCHA) r(c, X, Y + M - 1, M, 1, '#8a7a5a');
        if (t(x - 1, y) === BAIXO.ROCHA) r(c, X, Y, 1, M, '#8a7a5a');
        if (t(x + 1, y) === BAIXO.ROCHA) r(c, X + M - 1, Y, 1, M, '#8a7a5a');
        continue;
      }
      switch (v) {
        case RUA.FORA: {
          // ONDE NÃO SE ANDA (04/12/2026): os telhados das casas de longe, mais apagados (a cidade
          // continua, sem buraco escuro no meio do mapa). Quarteirões de 5 × 4 com becos escuros.
          const bx = Math.floor(x / 5);
          const by = Math.floor(y / 4);
          const cor = TELHADOS_LONGE[Math.floor(sorte(bx, by, 7) * TELHADOS_LONGE.length)]!;
          r(c, X, Y, M, M, cor);
          if (y % 4 === 0) r(c, X, Y, M, 2, '#1e1a1c'); // o beco
          else if (x % 5 === 0) r(c, X, Y, 2, M, '#1e1a1c');
          else {
            if (y % 4 === 2) r(c, X, Y + 2, M, 1, tom(cor, 0.18)); // a cumeeira
            if ((x + y) % 2) r(c, X + 2, Y + 4, 2, 1, tom(cor, -0.2));
            if (sorte(x, y, 9) < 0.06) r(c, X + 2, Y + 1, 2, 2, '#4a7a3a'); // um vaso no terraço
          }
          break;
        }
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
        case RUA.SEIXO:
          r(c, X, Y, M, M, '#857a66');
          if ((x + y) % 2) r(c, X + 2, Y + 2, 2, 2, '#9a8e78');
          break;
        case RUA.LAJOTA:
          r(c, X, Y, M, M, '#aca28c');
          if (x % 2 === 0) r(c, X, Y, 1, M, '#948a76');
          if (y === 41) r(c, X, Y + 2, M, 2, '#4c6a72');
          break;
        case RUA.TIJOLO:
          r(c, X, Y, M, M, '#9a5034');
          if ((x + y) % 2) r(c, X, Y + 2, M, 1, '#7a3a24');
          break;
        case RUA.LADEIRA:
          r(c, X, Y, M, M, '#6e6a62');
          if (y % 2 === 0) r(c, X, Y + M - 2, M, 2, '#a89c84');
          break;
        case RUA.CACO:
          r(c, X, Y, M, M, '#a65a40');
          if ((x + y) % 2) r(c, X + 2, Y + 2, 2, 2, '#ece4d2');
          break;
        case RUA.TRAVERTINO:
          r(c, X, Y, M, M, '#d4c49c');
          if (x % 2 === 0) r(c, X, Y, 1, M, '#b8a880');
          if (y % 2 === 0) r(c, X, Y, M, 1, '#b8a880');
          break;
        case RUA.AREIA:
          r(c, X, Y, M, M, '#d8bc84');
          if ((x + y) % 3 === 0) r(c, X + 2, Y + 2, 1, 1, '#c2a26c');
          break;
        case RUA.PISADO:
          r(c, X, Y, M, M, '#7a6448');
          if ((x * 3 + y) % 5 === 0) r(c, X + 3, Y + 1, 1, 1, '#9a8a70');
          break;
        case RUA.SUBIDA:
          r(c, X, Y, M, M, '#e4dccb');
          r(c, X, Y + M - 1, M, 1, '#a89e8a');
          break;
        case RUA.CASCALHO:
          r(c, X, Y, M, M, '#dcd6c8');
          if ((x + y) % 2) r(c, X + 1, Y + 1, 1, 1, '#b8b2a4');
          break;
        case RUA.MOSAICO:
          r(c, X, Y, M, M, '#2e4a7a');
          if (x % 2 === 0 && y % 2 === 0) r(c, X + 1, Y + 1, 2, 2, '#d8a830');
          break;
        case RUA.ARQUIBANCADA:
          r(c, X, Y, M, M, '#c8bca4');
          r(c, X, Y + M - 1, M, 1, '#9a8e78');
          break;
        case RUA.PISTA:
          r(c, X, Y, M, M, '#e0c488');
          break;
        case RUA.ESPINHA:
          r(c, X, Y, M, M, '#ece4d4');
          r(c, X, Y + 1, M, 1, '#4a8ac0');
          break;
        case RUA.CALCADA:
          r(c, X, Y, M, M, '#c89a88');
          break;
        case RUA.SAIBRO:
          r(c, X, Y, M, M, '#b8674a');
          break;
        case RUA.ESCADA_MONTE:
          r(c, X, Y, M, M, '#8a867c');
          r(c, X, Y + M - 1, M, 1, '#5a5a5a');
          break;
        case RUA.TERRACO:
          r(c, X, Y, M, M, '#cfd0cc');
          break;
        case RUA.TUFO:
          r(c, X, Y, M, M, '#8e8c80');
          if (y === 14) r(c, X, Y + M - 1, M, 1, '#3e7aa0');
          break;
        case RUA.DEGRAU_TUFO:
          r(c, X, Y, M, M, '#8a887c');
          r(c, X, Y + M - 1, M, 1, '#5e5c54');
          break;
        case RUA.BREJO:
          r(c, X, Y, M, M, '#4e4432');
          if ((x + y) % 4 === 0) r(c, X, Y, 1, 1, '#3e6a7e');
          break;
        case RUA.RIO:
          // o Tibre: água verde-barrenta com as marolas brilhando
          r(c, X, Y, M, M, '#3e5e58');
          if ((x * 7 + y * 3) % 5 === 0) r(c, X + 1, Y + 2, 3, 1, '#6a8e84');
          if ((x * 3 + y * 5) % 7 === 0) r(c, X + 2, Y + 4, 2, 1, '#8ab0a4');
          if (t(x, y - 1) !== RUA.RIO) r(c, X, Y, M, 1, '#2a3e3a');
          break;
        case RUA.CAIS:
          r(c, X, Y, M, M, '#d8c8a0');
          break;
        case RUA.PONTE:
          r(c, X, Y, M, M, '#a8988a');
          break;
        case RUA.ILHA:
          r(c, X, Y, M, M, '#cfc6b0');
          break;
        case RUA.TRASTEVERE:
          r(c, X, Y, M, M, '#a07a58');
          break;
        case RUA.MARGEM:
          r(c, X, Y, M, M, '#9a927c');
          break;
        case RUA.PRAIA:
          r(c, X, Y, M, M, '#e6d4a4');
          break;
        case RUA.OSTIA:
          r(c, X, Y, M, M, '#ece6d6');
          if ((x + y) % 2 === 0) r(c, X + 1, Y + 1, 1, 1, '#26262a');
          break;
        case RUA.MOLHE:
          r(c, X, Y, M, M, '#6a6a68');
          break;
        case RUA.PISCINA:
          r(c, X, Y, M, M, '#4a9ab8');
          break;
        case RUA.LAGO:
          r(c, X, Y, M, M, '#3e6a5a');
          break;
        case RUA.TRILHA:
          r(c, X, Y, M, M, '#9a8260');
          if ((x * 5 + y) % 4 === 0) r(c, X + 1, Y + 1, 1, 1, '#6a8a42');
          break;
        case RUA.LINHA_HORA:
          r(c, X, Y, M, M, '#5a8a3a');
          r(c, X + 1, Y + 1, M - 2, M - 2, '#c8a040');
          break;
        case RUA.APIA:
          r(c, X, Y, M, M, '#3a3a40');
          if ((x + y) % 3 === 0) r(c, X + 1, Y + 1, 1, 1, '#5a5a62');
          break;
        case RUA.ALCAPAO:
          r(c, X, Y, M, M, '#4a3018');
          r(c, X + 1, Y + 2, M - 2, 1, '#5a5a62');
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
          if ((x * 5 + y * 3) % 9 === 0) r(c, X + 3, Y + 1, 1, 1, '#e8d86a'); // uma florzinha
          if ((x + y * 7) % 11 === 0) r(c, X + 2, Y + 4, 2, 1, '#3e6a26');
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
    } else if (e.tipo === 'barricada') {
      r(c, X, Y, M, ((e.ate ?? e.y) - e.y + 1) * M, '#8a6a40');
    } else if (e.tipo === 'entulho') {
      r(c, X - M, Y, M * 4, M * 2, '#8a6a40');
    } else if (e.tipo === 'lixo') {
      r(c, X, Y + 1, M * 2, M - 2, '#6a5a3a');
    } else if (e.tipo === 'altar-esquina') {
      r(c, X + 1, Y + 1, M - 2, M - 2, '#c8b090');
      r(c, X + 2, Y + 2, M - 4, M - 4, '#f2a03a');
    } else if (e.tipo === 'meta' || e.tipo === 'bebedouro') {
      const ww = M * 2;
      const hh = e.tipo === 'meta' ? M * 2 : M;
      r(c, X + 1, Y + 1, ww - 2, hh - 2, '#8a8272');
      r(c, X + 2, Y + 2, ww - 4, hh - 4, '#3a7ab0');
      if (e.tipo === 'meta') r(c, X + M - 2, Y + M - 2, 4, 4, '#b8683a');
    } else if (e.tipo === 'colosso') {
      r(c, X, Y - M, M * 3, M * 2, '#7a5a34');
      r(c, X + M, Y - M + 1, M, M, '#a8743a');
    } else if (e.tipo === 'loureiro') {
      r(c, X, Y, M, M, '#2e5a2a');
    } else if (e.tipo === 'pergola') {
      r(c, X, Y, M * 5, M, '#4a7e38');
    } else if (e.tipo === 'arco-aqueduto') {
      r(c, X, Y - M, M * 4, M, '#d4ccb8');
      r(c, X, Y, M, M, '#d4ccb8');
    } else if (e.tipo === 'pilar-aqueduto') {
      r(c, X, Y - M, M, M * 2, '#d4ccb8');
    } else if (e.tipo === 'roda-agua') {
      r(c, X, Y - M * 2, M * 2, M * 3, '#6a4424');
    } else if (e.tipo === 'bica-aqueduto') {
      r(c, X, Y, M * 2, M, '#2e6a86');
    } else if (e.tipo === 'junco') {
      r(c, X, Y, M, M, '#5a7a34');
    } else if (e.tipo === 'canos-empilhados' || e.tipo === 'carrinho-farinha') {
      r(c, X, Y, M * 2, M, e.tipo === 'canos-empilhados' ? '#7a7a82' : '#d8c8a0');
    } else if (e.tipo === 'cipo-agua') {
      r(c, X, Y, M, M, '#c8c0ac');
    } else if (e.tipo === 'proa-ilha') {
      r(c, X, Y, M * 3, M, '#cfc6b0');
    } else if (e.tipo === 'estatua-cobra' || e.tipo === 'cabeco') {
      r(c, X, Y, M, M, e.tipo === 'cabeco' ? '#9a9284' : '#4a7a5a');
    } else if (e.tipo === 'boi-bronze' || e.tipo === 'rede-secando' || e.tipo === 'anforas-cais' || e.tipo === 'poco') {
      r(c, X, Y, M * 2, M, e.tipo === 'boi-bronze' ? '#5a4a30' : e.tipo === 'anforas-cais' ? '#c87a4a' : e.tipo === 'poco' ? '#9a9284' : '#b8a878');
    } else if (e.tipo === 'engrenagem' || e.tipo === 'sucata') {
      r(c, X, Y, M * 2, M, e.tipo === 'engrenagem' ? '#b8843a' : '#6a6a68');
    } else if (e.tipo === 'barco-rio' || e.tipo === 'guindaste') {
      r(c, X, Y, M * 3, M, e.tipo === 'guindaste' ? '#8a6440' : '#6a4424');
    } else if (e.tipo === 'esfera-armilar' || e.tipo === 'luneta-publica') {
      r(c, X, Y, e.tipo === 'esfera-armilar' ? M * 2 : M, M, '#b8843a');
    } else if (e.tipo === 'ara-paz') {
      r(c, X, Y - M, M * 3, M * 2, '#f4f0e6');
    } else if (e.tipo === 'alvo') {
      r(c, X, Y, M, M, '#a42a2a');
    } else if (e.tipo === 'mausoleu') {
      r(c, X, Y - M, M * 3, M * 2, '#e0d4bc');
    } else if (e.tipo === 'sarcofago' || e.tipo === 'marco') {
      r(c, X, Y, e.tipo === 'sarcofago' ? M * 2 : M, M, '#d8ccb4');
    } else if (e.tipo === 'camarote') {
      r(c, X, Y - M, M * 3, M * 2, '#5a2a6a');
    } else if (e.tipo === 'carceres') {
      r(c, X, Y, M, M * 5, '#d8cfbc');
    } else if (e.tipo === 'biga') {
      r(c, X, Y, M * 3, M, '#3a8a3a');
    } else if (e.tipo === 'metas-circo' || e.tipo === 'ovos-voltas' || e.tipo === 'obelisco' || e.tipo === 'golfinhos') {
      r(c, X, Y, M, M, e.tipo === 'obelisco' ? '#b8664a' : '#c8a040');
    } else if (e.tipo === 'relogio-sol' || e.tipo === 'tripe') {
      r(c, X + 1, Y + 1, M - 2, M - 2, e.tipo === 'tripe' ? '#e8762a' : '#c8bca4');
    } else if (e.tipo === 'tapume') {
      r(c, X, Y, M * 5, M, '#8a6a40');
      r(c, X + M * 2, Y + 1, M, M - 2, '#c03a2a');
    } else if (e.tipo === 'portao-ludus') {
      r(c, X, Y, M, M, '#9a8e78');
      r(c, X + M * 4, Y, M, M, '#9a8e78');
      r(c, X + M, Y + 1, M * 3, 2, '#a42a2a');
    } else if (e.tipo === 'boneco-couro' || e.tipo === 'boneco-escudo' || e.tipo === 'lancas' || e.tipo === 'lamina' || e.tipo === 'pedras-treino') {
      r(c, X + 1, Y + 1, M - 2, M - 2, e.tipo === 'boneco-escudo' ? '#a43a2a' : e.tipo === 'pedras-treino' ? '#8a847a' : '#8a5a32');
    } else if (e.tipo === 'boneco' || e.tipo === 'poste' || e.tipo === 'quadro' || e.tipo === 'bandeira' || e.tipo === 'pesos') {
      r(c, X + 1, Y + 1, M - 2, M - 2, e.tipo === 'bandeira' ? '#a42a2a' : e.tipo === 'boneco' ? '#c8a858' : '#7a5a34');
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
    if (p.jeito === 'coliseu') {
      miniColiseu(c, X, Y, w, h);
      iconePorta(c, p.porta! * M, baseDe(p) * M - M, true);
      continue;
    }
    if (p.jeito === 'vesta') {
      for (const [cor, d] of [['rgba(0,0,0,0.35)', 3], [tom(p.parede, -0.1), 0]] as const) {
        c.fillStyle = cor;
        c.beginPath();
        c.arc(X + w / 2 + d, Y + h / 2 + d, w / 2, 0, Math.PI * 2);
        c.fill();
      }
      // as colunas em volta e o telhado redondo de bronze por dentro
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        r(c, Math.round(X + w / 2 + Math.cos(a) * (w / 2 - 2)) - 1, Math.round(Y + h / 2 + Math.sin(a) * (w / 2 - 2)) - 1, 2, 2, '#f4eee2');
      }
      c.fillStyle = p.telhado;
      c.beginPath();
      c.arc(X + w / 2, Y + h / 2, w / 2 - 4, 0, Math.PI * 2);
      c.fill();
      r(c, X + w / 2 - 2, Y + h / 2 - 2, 4, 4, '#e8762a'); // o fogo
      r(c, X + w / 2 - 1, Y + h / 2 - 1, 2, 2, '#ffd86a');
      continue;
    }
    miniPredio(c, p, X, Y, w, h);
    if (p.tipo !== 'casa' && p.tipo !== 'fundo' && p.porta !== undefined) iconePorta(c, p.porta * M, baseDe(p) * M - M, p.tipo === 'grande');
  }
  for (const g of ro.passagens) {
    if (g.a.andar !== 'rua') continue;
    if (g.tipo === 'bueiro') iconeBueiro(c, g.a.x * M, g.a.y * M);
    else iconeEscada(c, g.a.x * M, (g.a.y - 1) * M);
  }
}

/**
 * UM PRÉDIO NO MINIMAPA (04/12/2026, o Lucas: "tudo no minimapa tá muito básico"): o telhado do jeito
 * dele (telha, terraço com vasos, tábuas, toldo listrado, lajes), a fachada embaixo com as janelas e
 * a porta, e nos grandes um pátio no meio com o tanque de chuva.
 */
function miniPredio(c: Ctx, p: Predio, X: number, Y: number, w: number, h: number) {
  const M = MINI;
  const est = estiloDe(p);
  const fach = Math.min(M, Math.max(3, Math.round(h * 0.28)));
  const th = h - fach;
  const escuro = tom(p.telhado, -0.5);
  c.fillStyle = 'rgba(0,0,0,0.38)';
  c.fillRect(X + 3, Y + 3, w, h);
  // o telhado
  r(c, X, Y, w, th, p.telhado);
  if (est.teto === 'telha' || est.teto === 'velha') {
    for (let k = 2; k < th - 1; k += 3) r(c, X + 1, Y + k, w - 2, 1, tom(p.telhado, -0.2));
    for (let k = 3; k < w - 1; k += 4) r(c, X + k, Y + 1, 1, th - 2, tom(p.telhado, -0.1));
    r(c, X + 1, Y + Math.floor(th / 2) - 1, w - 2, 2, tom(p.telhado, 0.28)); // a cumeeira
    if (est.teto === 'velha') for (let k = 0; k < w; k += 7) r(c, X + k + 2, Y + 2 + (k % 3), 2, 1, tom(p.telhado, -0.35)); // telhas quebradas
  } else if (est.teto === 'terraco') {
    r(c, X + 1, Y + 1, w - 2, th - 2, tom(p.telhado, 0.12));
    for (let k = 3; k < w - 3; k += 6) {
      r(c, X + k, Y + 2, 3, 3, '#3a6a2c'); // os vasos de planta
      r(c, X + k + 1, Y + 2, 1, 1, '#68984a');
    }
  } else if (est.teto === 'tabuas') {
    for (let k = 0; k < w; k += 3) r(c, X + k, Y, 1, th, tom(p.telhado, -0.25));
  } else if (est.teto === 'listrada') {
    for (let k = 0; k < w; k += 6) r(c, X + k, Y, 3, th, tom(p.telhado, 0.35));
  } else {
    for (let ky = 0; ky < th - 1; ky += 4) for (let kx = (ky / 4) % 2 ? 2 : 0; kx < w - 1; kx += 5) r(c, X + kx, Y + ky, 4, 3, tom(p.telhado, ((kx + ky) % 3) * 0.06 - 0.04));
  }
  // o pátio no meio dos prédios grandes (com o tanque de chuva)
  if (p.tipo === 'grande' && w >= M * 6 && th >= M * 4) {
    const pw = Math.round(w * 0.36);
    const ph = Math.round(th * 0.4);
    const px = X + Math.round((w - pw) / 2);
    const py = Y + Math.round((th - ph) / 2);
    r(c, px - 1, py - 1, pw + 2, ph + 2, tom(p.telhado, -0.45));
    r(c, px, py, pw, ph, '#d8cfbc');
    r(c, px + Math.round(pw * 0.3), py + Math.round(ph * 0.3), Math.max(2, Math.round(pw * 0.4)), Math.max(2, Math.round(ph * 0.4)), '#3a7ab0');
    for (const [qx, qy] of [[px + 1, py + 1], [px + pw - 2, py + 1], [px + 1, py + ph - 2], [px + pw - 2, py + ph - 2]]) r(c, qx!, qy!, 1, 1, '#f4eee2');
  }
  // a fachada: a parede com as janelas (e a sombra do beiral)
  r(c, X, Y + th, w, fach, p.parede);
  r(c, X, Y + th, w, 1, tom(p.parede, -0.4));
  for (let k = 2; k < w - 2; k += 4) r(c, X + k, Y + th + Math.max(1, Math.floor(fach / 2) - 1), 2, Math.min(2, fach - 2), tom(p.parede, -0.55));
  // o contorno
  r(c, X, Y, w, 1, escuro);
  r(c, X, Y + h - 1, w, 1, tom(p.parede, -0.55));
  r(c, X, Y, 1, h, escuro);
  r(c, X + w - 1, Y, 1, h, escuro);
}

/**
 * O COLISEU NO MINIMAPA (04/12/2026, o Lucas: "o Coliseu tá muito básico"): a parede de fora com os
 * arcos, os andares da arquibancada, os portões nos quatro lados, os mastros do toldo, a areia no meio
 * e as grades do hipogeu embaixo dela.
 */
function miniColiseu(c: Ctx, X: number, Y: number, w: number, h: number) {
  const cx = X + w / 2;
  const cy = Y + h / 2;
  const rx = w / 2;
  const ry = h / 2;
  const oval = (k: number, cor: string, d = 0) => {
    c.fillStyle = cor;
    c.beginPath();
    c.ellipse(cx + d, cy + d, rx * k, ry * k, 0, 0, Math.PI * 2);
    c.fill();
  };
  oval(1, 'rgba(0,0,0,0.4)', 3);
  oval(1, '#8a7a5e');
  oval(0.96, '#cdbf9e');
  // os arcos da parede de fora
  const arcos = 44;
  for (let k = 0; k < arcos; k++) {
    const a = (k / arcos) * Math.PI * 2;
    r(c, Math.round(cx + Math.cos(a) * rx * 0.93) - 1, Math.round(cy + Math.sin(a) * ry * 0.93) - 1, 2, 2, '#5a4a36');
  }
  // os andares da arquibancada (claro e escuro, de fora para dentro)
  const andares: [number, string][] = [
    [0.86, '#e2d6ba'],
    [0.8, '#b8a888'],
    [0.76, '#d8ccb0'],
    [0.7, '#a89878'],
    [0.66, '#cfc2a4'],
    [0.6, '#8a7a64'],
  ];
  for (const [k, cor] of andares) oval(k, cor);
  // as escadas de cima a baixo (raios)
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + Math.PI / 16;
    for (let t = 0.62; t <= 0.86; t += 0.04) r(c, Math.round(cx + Math.cos(a) * rx * t), Math.round(cy + Math.sin(a) * ry * t), 1, 1, '#6a5a44');
  }
  // o pódio (a mureta em volta da areia) e a areia
  oval(0.56, '#f4eee2');
  oval(0.53, '#dcc08a');
  // as grades do hipogeu, embaixo da areia
  c.save();
  c.beginPath();
  c.ellipse(cx, cy, rx * 0.5, ry * 0.5, 0, 0, Math.PI * 2);
  c.clip();
  for (let k = -3; k <= 3; k++) r(c, Math.round(cx - rx * 0.5), Math.round(cy + k * ry * 0.12), Math.round(rx), 1, '#c2a26c');
  r(c, Math.round(cx - rx * 0.42), Math.round(cy) - 1, Math.round(rx * 0.84), 2, '#a8865a');
  c.restore();
  // os portões nos quatro lados (o grande embaixo é a Porta Triunfal)
  for (const [gx, gy] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) {
    const px = Math.round(cx + gx * rx * 0.78);
    const py = Math.round(cy + gy * ry * 0.78);
    r(c, px - 2, py - 2, 4, 4, '#1a1410');
    r(c, px - 1, py - 1, 2, 2, '#5a3418');
  }
  // os mastros do toldo, em volta lá em cima
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    r(c, Math.round(cx + Math.cos(a) * rx * 0.985), Math.round(cy + Math.sin(a) * ry * 0.985), 1, 1, '#f4eee2');
  }
  // um pedaço do toldo aberto (em cima, listrado)
  c.save();
  c.beginPath();
  c.ellipse(cx, cy, rx * 0.86, ry * 0.86, 0, Math.PI * 1.15, Math.PI * 1.55);
  c.ellipse(cx, cy, rx * 0.62, ry * 0.62, 0, Math.PI * 1.55, Math.PI * 1.15, true);
  c.closePath();
  c.clip();
  for (let k = 0; k < w; k += 5) r(c, X + k, Y, 3, h, 'rgba(200,74,58,0.55)');
  c.restore();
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

// ------------------------------------------------------------------ abrir caminho

/** O tamanho do desenho de cada caminho fechado (em quadradinhos, a partir de o.x, o.y). */
export function caixaDoObstaculo(o: Obstaculo): { w: number; h: number; dx: number; dy: number } {
  switch (o.tipo) {
    case 'carroca':
      return { w: 2, h: 3, dx: 0, dy: -1 };
    case 'estatua-caida':
      return { w: 2, h: 3, dx: -0.5, dy: -1 };
    case 'portao-pesado':
      return { w: 3, h: 3, dx: 0, dy: -2 };
    case 'escada-recolhida':
      return { w: 1, h: 3, dx: 0, dy: -2 };
    case 'portao-chave':
      return { w: 2, h: 2, dx: 0, dy: -1 };
    case 'toldo':
      return { w: 3, h: 4, dx: -1, dy: -3 };
    case 'tijolos-soltos':
      return { w: 1, h: 1, dx: 1, dy: 0 };
    case 'escuro':
      return { w: 2, h: 3, dx: 0, dy: -1 };
    case 'pedra-sol':
      return { w: 1, h: 1, dx: 0, dy: 0 };
  }
}

/** Um sol pequeno riscado (a marca que só o Helios repara). */
function solzinho(c: Ctx, x: number, y: number, cor: string) {
  r(c, x + 1, y + 1, 2, 2, cor);
  r(c, x + 1, y - 1, 2, 1, cor);
  r(c, x + 1, y + 4, 2, 1, cor);
  r(c, x - 1, y + 1, 1, 2, cor);
  r(c, x + 4, y + 1, 1, 2, cor);
}

/** Os degraus descendo num buraco escuro (a passagem que abriu). */
function buracoComDegraus(c: Ctx, X: number, Y: number, borda: string) {
  r(c, X + 1, Y + 1, 14, 14, borda);
  r(c, X + 2, Y + 2, 12, 12, '#0c0a08');
  for (let k = 0; k < 3; k++) r(c, X + 3, Y + 3 + k * 3, 10 - k * 2, 2, ['#5a5248', '#3e3832', '#28241f'][k]!);
}

/** Desenha cada caminho fechado do seu jeito (e o jeito aberto dos que continuam na rua). */
export function pintarObstaculo(c: Ctx, o: Obstaculo, aberto: boolean) {
  const { w, h } = caixaDoObstaculo(o);
  c.clearRect(0, 0, w * PX, h * PX);
  switch (o.tipo) {
    case 'carroca': {
      if (aberto) {
        // encostada de pé na parede do beco, a roda quebrada do lado
        r(c, 2, 4, 9, 34, '#6a4424');
        r(c, 3, 5, 7, 32, '#8a5a30');
        for (let k = 0; k < 4; k++) r(c, 3, 9 + k * 8, 7, 1, '#5a3818');
        r(c, 12, 30, 10, 10, '#3a2a1a');
        r(c, 14, 32, 6, 6, '#8a5a30');
        r(c, 16, 34, 2, 2, '#3a2a1a');
        r(c, 2, 40, 22, 3, 'rgba(0,0,0,0.25)');
        return;
      }
      // tombada de lado no beco, cheia de tijolos, uma roda solta
      r(c, 1, 44, 30, 3, 'rgba(0,0,0,0.3)');
      r(c, 2, 16, 28, 22, '#6a4424');
      r(c, 3, 17, 26, 20, '#8a5a30');
      for (let k = 0; k < 3; k++) r(c, 3, 22 + k * 6, 26, 1, '#5a3818');
      for (let k = 0; k < 7; k++) r(c, 4 + ((k * 7) % 22), 10 + (k % 3) * 3, 6, 3, k % 2 ? '#b0583a' : '#9a4a30');
      r(c, 4, 36, 10, 10, '#3a2a1a');
      r(c, 6, 38, 6, 6, '#8a5a30');
      r(c, 8, 40, 2, 2, '#3a2a1a');
      r(c, 20, 38, 9, 3, '#3a2a1a');
      r(c, 28, 26, 3, 14, '#6a4424');
      return;
    }
    case 'estatua-caida': {
      if (aberto) {
        // rolada para a beira: deitada de lado, encostada na parede
        r(c, 1, 8, 9, 40, 'rgba(0,0,0,0.25)');
        r(c, 2, 6, 7, 38, '#d8d0c0');
        r(c, 2, 6, 2, 38, '#f0eadc');
        r(c, 3, 2, 5, 6, '#e4dccb');
        r(c, 4, 4, 1, 1, '#8a8478');
        r(c, 2, 20, 7, 1, '#a8a090');
        return;
      }
      // de cara no chão, atravessada no caminho: toga, braço esticado e a cabeça rachada
      r(c, 5, 44, 24, 3, 'rgba(0,0,0,0.3)');
      r(c, 8, 4, 16, 40, '#d8d0c0');
      r(c, 8, 4, 3, 40, '#f0eadc');
      for (let k = 0; k < 5; k++) r(c, 12 + (k % 2) * 4, 12 + k * 6, 6, 1, '#a8a090');
      r(c, 10, 0, 12, 7, '#e4dccb');
      r(c, 14, 2, 1, 4, '#6a6458');
      r(c, 24, 18, 6, 4, '#d8d0c0');
      r(c, 2, 30, 6, 4, '#c8c0b0');
      r(c, 20, 40, 3, 2, '#a8a090');
      return;
    }
    case 'portao-pesado': {
      // os dois pilares de tijolo
      r(c, 0, 4, 4, 44, '#8a5a3a');
      r(c, 44, 4, 4, 44, '#8a5a3a');
      r(c, 0, 4, 4, 2, '#a8704a');
      r(c, 44, 4, 4, 2, '#a8704a');
      if (aberto) {
        // as folhas abertas, rentes aos pilares, e a tranca escorada no chão
        r(c, 4, 8, 6, 40, '#5a3a20');
        r(c, 38, 8, 6, 40, '#5a3a20');
        r(c, 5, 9, 1, 38, '#7a5030');
        r(c, 39, 9, 1, 38, '#7a5030');
        r(c, 12, 42, 24, 3, '#4a4a4e');
        r(c, 12, 42, 24, 1, '#7a7a80');
        return;
      }
      // as folhas fechadas, de tábua grossa, com cravos, e a tranca de ferro atravessada
      r(c, 4, 8, 40, 40, '#5a3a20');
      for (let k = 0; k < 5; k++) r(c, 5 + k * 8, 9, 6, 38, k % 2 ? '#6a4626' : '#74502c');
      r(c, 23, 8, 2, 40, '#3a2410');
      for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) r(c, 8 + k * 9, 14 + j * 22, 2, 2, '#2a2a2e');
      r(c, 0, 26, 48, 5, '#4a4a4e');
      r(c, 0, 26, 48, 1, '#7a7a80');
      r(c, 10, 24, 3, 9, '#2a2a2e');
      r(c, 35, 24, 3, 9, '#2a2a2e');
      return;
    }
    case 'escada-recolhida': {
      // a escada de corda enrolada lá em cima do arco, amarrada com um nó
      r(c, 2, 2, 12, 9, '#8a6a3a');
      for (let k = 0; k < 3; k++) r(c, 2, 3 + k * 3, 12, 1, '#5a4020');
      r(c, 4, 1, 2, 11, '#c8a868');
      r(c, 10, 1, 2, 11, '#c8a868');
      r(c, 7, 10, 2, 6, '#c8a868');
      r(c, 6, 15, 4, 2, '#a88848');
      return;
    }
    case 'portao-chave': {
      // grade de ferro com a fechadura grande no meio
      r(c, 0, 2, 32, 2, '#3a3a40');
      r(c, 0, 28, 32, 2, '#3a3a40');
      for (let k = 0; k < 8; k++) {
        r(c, 1 + k * 4, 0, 2, 30, '#4a4a52');
        r(c, 1 + k * 4, 0, 1, 30, '#7a7a84');
        r(c, 1 + k * 4, 0, 2, 2, '#8a8a94');
      }
      r(c, 13, 12, 6, 8, '#a8843a');
      r(c, 15, 15, 2, 3, '#2a1a0a');
      return;
    }
    case 'toldo': {
      // o pau do beiral
      r(c, 4, 2, 40, 3, '#5a3a20');
      if (aberto) {
        // a lona descendo em rampa até o chão, listrada, amarrada numa estaca
        for (let k = 0; k < 14; k++) {
          const y = 5 + k * 4;
          const x0 = 8 + k * 1;
          r(c, x0, y, 30, 4, k % 2 ? '#c84a3a' : '#e8d8b8');
        }
        r(c, 8, 61, 32, 2, '#3a2a1a');
        r(c, 38, 56, 2, 8, '#5a3a20');
        return;
      }
      // a lona enrolada lá em cima, presa com corda
      r(c, 6, 5, 36, 7, '#c84a3a');
      for (let k = 0; k < 6; k++) r(c, 6 + k * 6, 5, 3, 7, '#e8d8b8');
      r(c, 6, 11, 36, 1, '#8a2a1a');
      r(c, 12, 4, 1, 9, '#c8a868');
      r(c, 34, 4, 1, 9, '#c8a868');
      r(c, 34, 13, 1, 30, '#c8a868');
      return;
    }
    case 'tijolos-soltos': {
      if (aberto) {
        buracoComDegraus(c, 0, 0, '#6a3a2a');
        return;
      }
      // só o sol pequeno riscado num dos tijolos (quem não procura, não vê)
      solzinho(c, 7, 6, '#e8c860');
      return;
    }
    case 'escuro': {
      // o breu: pontinhos que ficam mais pretos para o fundo
      for (let y = 0; y < h * PX; y += 2)
        for (let x = 0; x < w * PX; x += 2) {
          const fundo = x / (w * PX);
          r(c, x, y, 2, 2, `rgba(4,3,6,${(0.72 + fundo * 0.28 - (sorte(x, y, 3) < 0.08 ? 0.2 : 0)).toFixed(2)})`);
        }
      return;
    }
    case 'pedra-sol': {
      if (aberto) {
        buracoComDegraus(c, 0, 0, '#9a9488');
        return;
      }
      r(c, 1, 1, 14, 14, '#7a7468');
      r(c, 2, 2, 12, 12, '#a8a294');
      r(c, 2, 13, 12, 1, '#8a8478');
      r(c, 0, 7, 1, 2, '#3a362e');
      solzinho(c, 6, 6, '#d8b850');
      return;
    }
  }
}

// ------------------------------------------------------------------ o mapa feito da cidade de verdade

/** Quantos pixels cada quadradinho tem no mapa feito da cidade (o jogo usa 16). */
export const REAL = 8;
/** A foto de um andar sendo pintada aos poucos: a tela, quais pedaços do chão já foram, e o que vai por cima. */
interface FotoAosPoucos {
  tela: HTMLCanvasElement;
  c: CanvasRenderingContext2D;
  aux: HTMLCanvasElement;
  a: CanvasRenderingContext2D;
  feitos: Uint8Array;
  colunas: number;
  linhas: number;
  /** Os prédios e os enfeites (só na rua), de trás para a frente, com a caixa de cada um em quadradinhos. */
  coisas: { base: number; x0: number; y0: number; x1: number; y1: number; pintar: () => void }[];
  faltam: number;
}
const fotosAosPoucos = new Map<string, FotoAosPoucos>();

function comecarFoto(ro: Roma, andar: 'rua' | 'baixo'): FotoAosPoucos {
  const tela = document.createElement('canvas');
  tela.width = LARGURA * REAL;
  tela.height = ALTURA * REAL;
  const c = tela.getContext('2d')!;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  const aux = document.createElement('canvas');
  aux.width = PEDACO * PX;
  aux.height = PEDACO * PX;
  const a = aux.getContext('2d')!;
  const coisas: FotoAosPoucos['coisas'] = [];
  if (andar === 'rua') {
    // os prédios e os enfeites, de trás para a frente (quem está mais embaixo cobre quem está atrás)
    for (const p of ro.predios) {
      const alto = p.h + p.alto;
      coisas.push({
        base: baseDe(p),
        x0: p.x,
        y0: topoDe(p),
        x1: p.x + p.w,
        y1: topoDe(p) + alto,
        pintar: () => {
          aux.width = p.w * PX;
          aux.height = alto * PX;
          pintarPredio(a, p);
          c.drawImage(aux, p.x * REAL, topoDe(p) * REAL, p.w * REAL, alto * REAL);
        },
      });
    }
    for (const e of ro.enfeites) {
      if (e.tipo === 'varal') continue;
      const cx = caixaDoEnfeite(e);
      coisas.push({
        base: e.y + cx.dy + cx.h,
        x0: e.x + cx.dx,
        y0: e.y + cx.dy,
        x1: e.x + cx.dx + cx.w,
        y1: e.y + cx.dy + cx.h,
        pintar: () => {
          aux.width = cx.w * PX;
          aux.height = cx.h * PX;
          pintarEnfeite(a, e);
          c.drawImage(aux, (e.x + cx.dx) * REAL, (e.y + cx.dy) * REAL, cx.w * REAL, cx.h * REAL);
        },
      });
    }
    // (a ordem é a mesma de antes: sort estável pela base)
    coisas.sort((x, y) => x.base - y.base);
  }
  const colunas = Math.ceil(LARGURA / PEDACO);
  const linhas = Math.ceil(ALTURA / PEDACO);
  return { tela, c, aux, a, feitos: new Uint8Array(colunas * linhas), colunas, linhas, coisas, faltam: colunas * linhas };
}

/**
 * Garante pintado o pedaço da foto entre os quadradinhos (x0, y0) e (x1, y1) (21/12/2026: antes a cidade inteira
 * era pintada de uma vez na abertura, só para o minimapa mostrar um cantinho; levava mais de um segundo). Cada
 * pedaço do chão novo é pintado, e por cima, recortado só nele, tudo o que passa por ele, na mesma ordem de
 * sempre: o resultado é igual ao da foto pintada inteira.
 */
function pintarRegiaoDaFoto(ro: Roma, andar: 'rua' | 'baixo', x0: number, y0: number, x1: number, y1: number): FotoAosPoucos {
  let f = fotosAosPoucos.get(andar);
  if (!f) fotosAosPoucos.set(andar, (f = comecarFoto(ro, andar)));
  if (!f.faltam) return f;
  const { c, aux, a } = f;
  const px0 = Math.max(0, Math.floor(x0 / PEDACO));
  const py0 = Math.max(0, Math.floor(y0 / PEDACO));
  const px1 = Math.min(f.colunas - 1, Math.floor((x1 - 1) / PEDACO));
  const py1 = Math.min(f.linhas - 1, Math.floor((y1 - 1) / PEDACO));
  const novos: [number, number][] = [];
  for (let py = py0; py <= py1; py++)
    for (let px = px0; px <= px1; px++) {
      if (f.feitos[py * f.colunas + px]) continue;
      f.feitos[py * f.colunas + px] = 1;
      f.faltam--;
      novos.push([px, py]);
      // o chão do pedaço
      aux.width = PEDACO * PX;
      aux.height = PEDACO * PX;
      pintarPedaco(a, ro, andar, px, py);
      c.drawImage(aux, px * PEDACO * REAL, py * PEDACO * REAL, PEDACO * REAL, PEDACO * REAL);
      if (andar === 'baixo') {
        // no subsolo, a rocha fica vazada: embaixo aparece a rua apagada (para saber onde você está)
        for (let y = py * PEDACO; y < Math.min(ALTURA, (py + 1) * PEDACO); y++)
          for (let x = px * PEDACO; x < Math.min(LARGURA, (px + 1) * PEDACO); x++) {
            if (ladrilho(ro, 'baixo', x, y) !== BAIXO.ROCHA) continue;
            c.clearRect(x * REAL, y * REAL, REAL, REAL);
            const borda = (dx: number, dy: number) => ladrilho(ro, 'baixo', x + dx, y + dy) !== BAIXO.ROCHA;
            c.fillStyle = '#1a1410';
            if (borda(0, -1)) c.fillRect(x * REAL, y * REAL, REAL, 2);
            if (borda(0, 1)) c.fillRect(x * REAL, y * REAL + REAL - 2, REAL, 2);
            if (borda(-1, 0)) c.fillRect(x * REAL, y * REAL, 2, REAL);
            if (borda(1, 0)) c.fillRect(x * REAL + REAL - 2, y * REAL, 2, REAL);
          }
      }
    }
  if (!novos.length || !f.coisas.length) return f;
  // por cima dos pedaços novos (e só neles): os prédios e os enfeites que passam por eles
  const nx0 = Math.min(...novos.map(([px]) => px)) * PEDACO;
  const ny0 = Math.min(...novos.map(([, py]) => py)) * PEDACO;
  const nx1 = (Math.max(...novos.map(([px]) => px)) + 1) * PEDACO;
  const ny1 = (Math.max(...novos.map(([, py]) => py)) + 1) * PEDACO;
  c.save();
  c.beginPath();
  for (const [px, py] of novos) c.rect(px * PEDACO * REAL, py * PEDACO * REAL, PEDACO * REAL, PEDACO * REAL);
  c.clip();
  for (const q of f.coisas) {
    if (q.x1 <= nx0 || q.x0 >= nx1 || q.y1 <= ny0 || q.y0 >= ny1) continue;
    try {
      q.pintar();
    } catch {
      /* um desenho que falhar não apaga o mapa inteiro */
    }
  }
  c.restore();
  return f;
}

/**
 * A CIDADE DE VERDADE, EM PEQUENO (04/12/2026, o Lucas: o mapa tem que ser a cidade nova mesmo, cada coisa
 * no lugar, o rio, e não um esquema). Pinta o chão, os prédios e os enfeites com os mesmos desenhos do
 * jogo, diminuídos pela metade. Fica guardado: pinta uma vez só por andar (e o minimapa pinta só o pedaço dele).
 */
export function fotoDaCidade(ro: Roma, andar: 'rua' | 'baixo'): HTMLCanvasElement {
  return pintarRegiaoDaFoto(ro, andar, 0, 0, LARGURA, ALTURA).tela;
}

/** Copia a cidade de verdade para um canvas (do tamanho da foto). */
export function pintarFoto(c: Ctx, ro: Roma, andar: 'rua' | 'baixo') {
  c.clearRect(0, 0, LARGURA * REAL, ALTURA * REAL);
  c.drawImage(fotoDaCidade(ro, andar), 0, 0);
}

/**
 * O MINIMAPA MAIS LEVE (20/12/2026): só o pedaço da foto em volta dele (x, y, largura e altura em quadradinhos),
 * com os mesmos REAL pixels por quadradinho. Antes o minimapa tinha a cidade inteira (2560 × 1856) e só mostrava
 * um cantinho; no celular isso gasta muita memória. O que fica fora da cidade fica transparente, como antes.
 */
export function pintarPedacoDaFoto(c: Ctx, ro: Roma, andar: 'rua' | 'baixo', x: number, y: number, l: number, a: number) {
  c.clearRect(0, 0, l * REAL, a * REAL);
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);
  const x1 = Math.min(LARGURA, x + l);
  const y1 = Math.min(ALTURA, y + a);
  if (x1 <= x0 || y1 <= y0) return;
  const w = (x1 - x0) * REAL;
  const h = (y1 - y0) * REAL;
  c.drawImage(pintarRegiaoDaFoto(ro, andar, x0, y0, x1, y1).tela, x0 * REAL, y0 * REAL, w, h, (x0 - x) * REAL, (y0 - y) * REAL, w, h);
}

/** A cidade inteira em pequeno (o minimapa da História, de 100 a 150 pixels de largura): `px` pixels por quadradinho. */
export function pintarFotoPequena(c: Ctx, ro: Roma, andar: 'rua' | 'baixo', px: number) {
  c.clearRect(0, 0, LARGURA * px, ALTURA * px);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(fotoDaCidade(ro, andar), 0, 0, LARGURA * px, ALTURA * px);
}
