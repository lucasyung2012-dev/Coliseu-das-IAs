import * as THREE from 'three';
import { FACHADA, type Predio } from '@/game/roma/romaNova';
import { MARGENS } from '@/game/roma/margens';
import { PX } from './desenhoRoma';
import { escurecer, sorteio } from './pixel3d';
import { Obra, rgb } from './obra3d';
import { alturaDoChao } from './relevo';

/**
 * OS PRÉDIOS MODERNOS DE ROMA (06/12/2026, o Lucas: "como é uma rua futurista sem prédio? Troca a maioria
 * das casas por prédio. Prédio moderno mesmo, não casa empilhada em cima de casa. Recepção e tudo. Mas com
 * estilo de Roma antiga ainda").
 *
 * Cada prédio: o TÉRREO alto (a recepção: travertino, a porta de bronze da loja de sempre, colunas finas e
 * uma marquise de bronze), o CORPO de vários andares (pilastras de mármore entre janelões escuros de vidro,
 * uma faixa de bronze em cada andar), a CORNIJA de mármore e, lá em cima, o TERRAÇO recuado com pérgula de
 * colunas e jardim (ciprestes em vaso). Cada um com a sua altura, a sua cor e o seu jeito de janela.
 * A Margem Velha e Óstia (a Roma de antes) continuam com as casas antigas.
 */

const ANTIGOS = new Set(MARGENS.map((p) => p.id));
/** Os jeitos que continuam casa (a Roma de antes, lugares pequenos que pedem casa). */
// o Ludus continua a escola antiga dos gladiadores (cozinha, enfermaria, armaria, casa do Brutus, troféus)
const CASA_SEMPRE = new Set<string>(['casa-calpurnia', 'oficina-fio', 'estabulo', 'viveiro', 'refeitorio', 'enfermaria', 'armaria', 'sala-brutus', 'trofeus', 'quarto-cassius', 'quarto-octavius', 'quarto-helios', 'salao-escuro', 'sala-batalhas']);

const hash = (p: Predio) => {
  let h = 7;
  for (const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return h;
};

/** Vira prédio moderno? (a maioria das casas e ínsulas da cidade nova) */
// (14/12: o Tabulário e o Observatório saíram: voltaram a ser de pedra antiga, em classicos3d.ts)
const TORRES_DA_HISTORIA = new Set(['templo-apolo', 'biblioteca']);

export function ehTorre(p: Predio): boolean {
  if (ANTIGOS.has(p.id) || CASA_SEMPRE.has(p.jeito)) return false;
  // os lugares da história com cúpula/torre continuam torre mesmo depois de ganhar planta por dentro (11/12:
  // com a planta, o prédio vira 'grande' e perdia a cúpula da Biblioteca e do Observatório)
  if (TORRES_DA_HISTORIA.has(p.id)) return true;
  if (p.tipo === 'grande') return false;
  if (p.w < 5) return false;
  // um em cada cinco continua casa (a rua fica variada: prédio, casa, prédio)
  return hash(p) % 5 !== 0;
}

export const ALTO_DO_TERREO = 2.7;
export const ALTO_DO_ANDAR = 1.45;

/** Quantos andares (acima do térreo): os largos sobem mais. */
export function andaresDe(p: Predio) {
  const h = hash(p);
  const base = p.tipo === 'fundo' ? 4 : 3;
  return base + (h % 4) + Math.min(3, Math.floor(p.w / 6));
}

/** A altura do prédio inteiro (para a sombra e para a câmera). */
export function alturaDaTorre(p: Predio) {
  return ALTO_DO_TERREO + andaresDe(p) * ALTO_DO_ANDAR + 0.5;
}

/** As cores de cada prédio: o mármore (do jeito da parede), o bronze e o vidro. */
function paleta(p: Predio) {
  const h = hash(p);
  const pedras = ['#ece4d2', '#e4d6bc', '#efe9de', '#d9cbb0', '#e8dccb', '#d6d2c6'];
  const vidros = ['#2a3640', '#26303a', '#33302a', '#1f2a34', '#2c3a3a'];
  return {
    pedra: pedras[h % pedras.length]!,
    bronze: ['#b07a3a', '#9a6a34', '#c08a44'][h % 3]!,
    vidro: vidros[(h >> 2) % vidros.length]!,
    destaque: p.telhado,
  };
}

/** A fachada dos andares: pilastras de mármore, janelões de vidro, faixa de bronze em cada andar. */
function pintarAndares(g: CanvasRenderingContext2D, W: number, H: number, andares: number, p: Predio, lado: number) {
  const cor = paleta(p);
  const s = sorteio(hash(p) * 7 + lado);
  const A = ALTO_DO_ANDAR * PX;
  g.fillStyle = cor.pedra;
  g.fillRect(0, 0, W, H);
  // o jeito das janelas deste prédio: 0 = janelões altos, 1 = janelas em arco (romanas), 2 = faixas de vidro
  const jeito = hash(p) % 3;
  const passo = jeito === 2 ? W : Math.max(10, Math.round(PX * (0.9 + (hash(p) % 3) * 0.2)));
  for (let a = 0; a < andares; a++) {
    const y = Math.round(a * A);
    // a faixa de bronze do andar
    g.fillStyle = cor.bronze;
    g.fillRect(0, y + Math.round(A) - 3, W, 2);
    g.fillStyle = escurecer(cor.pedra, 0.86);
    g.fillRect(0, y + Math.round(A) - 1, W, 1);
    if (jeito === 2) {
      // a faixa de vidro de ponta a ponta, com as colunas finas na frente
      g.fillStyle = cor.vidro;
      g.fillRect(2, y + 4, W - 4, Math.round(A) - 9);
      g.fillStyle = 'rgba(200,220,235,0.18)';
      for (let x = 4; x < W - 4; x += 9) g.fillRect(x, y + 5, 2, Math.round(A) - 11);
      g.fillStyle = escurecer(cor.pedra, 0.95);
      for (let x = 0; x < W; x += 12) g.fillRect(x, y + 3, 2, Math.round(A) - 6);
      continue;
    }
    for (let x = Math.round((W % passo) / 2) + 2; x + passo - 4 <= W; x += passo) {
      const w = passo - 5;
      const h = Math.round(A) - 8;
      g.fillStyle = cor.vidro;
      if (jeito === 1) {
        // a janela em arco
        g.fillRect(x, y + 6, w, h - 2);
        g.fillRect(x + 1, y + 5, w - 2, 1);
        g.fillRect(x + 2, y + 4, w - 4, 1);
      } else {
        g.fillRect(x, y + 4, w, h);
      }
      // o brilho do céu no vidro e, às vezes, uma luz acesa ou uma planta no parapeito
      g.fillStyle = 'rgba(210,228,240,0.22)';
      g.fillRect(x + 1, y + 6, 1, h - 6);
      if (s() < 0.18) {
        g.fillStyle = '#e8c070';
        g.fillRect(x + 2, y + Math.round(h / 2), w - 4, Math.round(h / 3));
      }
      if (s() < 0.2) {
        g.fillStyle = '#4a7a3a';
        g.fillRect(x - 1, y + h + 2, w + 2, 2);
      }
      // a pilastra de mármore entre as janelas
      g.fillStyle = escurecer(cor.pedra, 1.04);
      g.fillRect(x + w + 1, y + 2, 2, Math.round(A) - 4);
    }
  }
}

/**
 * O térreo: travertino em blocos grandes, com a fachada da loja (a porta de sempre) no meio. Nos fundos, a
 * porta de serviço de bronze; dos lados, as janelas gradeadas. `chaoPx`: onde fica o chão (o térreo começa
 * embaixo da terra nos morros).
 */
function pintarTerreo(g: CanvasRenderingContext2D, W: number, H: number, p: Predio, sprite: HTMLCanvasElement | null, lado: 'frente' | 'fundo' | 'lado', chaoPx = H) {
  const cor = paleta(p);
  g.fillStyle = escurecer(cor.pedra, 0.92);
  g.fillRect(0, 0, W, H);
  g.fillStyle = escurecer(cor.pedra, 0.8);
  for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 1);
  for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 ? 0 : 12; x < W; x += 24) g.fillRect(x, y, 1, 8);
  if (sprite) {
    // a fachada de pixel do jogo (a porta, a vitrine, o letreiro da loja) embaixo
    g.imageSmoothingEnabled = false;
    const f = FACHADA * PX;
    g.drawImage(sprite, 0, sprite.height - f, sprite.width, f, 0, chaoPx - f, W, f);
  } else if (lado === 'fundo') {
    // a porta de serviço de bronze, com a lâmpada em cima, e as janelas gradeadas
    const px = Math.round(W * 0.3);
    g.fillStyle = escurecer(cor.bronze, 0.7);
    g.fillRect(px - 2, chaoPx - 26, 20, 26);
    g.fillStyle = cor.bronze;
    g.fillRect(px, chaoPx - 24, 16, 24);
    g.fillStyle = escurecer(cor.bronze, 0.6);
    g.fillRect(px + 7, chaoPx - 24, 2, 24);
    g.fillStyle = '#f2c14e';
    g.fillRect(px + 6, chaoPx - 30, 4, 3);
  }
  if (!sprite) {
    for (let x = lado === 'fundo' ? Math.round(W * 0.3) + 34 : 10; x + 12 < W - 6; x += 28) {
      g.fillStyle = cor.vidro;
      g.fillRect(x, chaoPx - 26, 12, 14);
      g.fillStyle = escurecer(cor.bronze, 0.8);
      for (let k = 0; k < 3; k++) g.fillRect(x + 2 + k * 4, chaoPx - 26, 1, 14);
    }
    // a umidade perto do chão
    g.fillStyle = 'rgba(40,30,20,0.18)';
    g.fillRect(0, chaoPx - 4, W, H - chaoPx + 4);
  }
  // a faixa de bronze em cima do térreo, com o nome escrito em letras (traços)
  g.fillStyle = cor.bronze;
  g.fillRect(0, 0, W, 5);
  g.fillStyle = escurecer(cor.bronze, 0.6);
  for (let x = 6; x < W - 6; x += 4) if ((x * 7) % 5 !== 0) g.fillRect(x, 2, 2, 1);
}

/** A coluna fina da recepção (mármore claro, base e capitel de bronze). */
function colunaFina(obra: Obra, x: number, z: number, de: number, ate: number, bronze: string) {
  obra.cilindro(x, z, de, ate, 0.14, 0.12, 8, '#f4efe4');
  for (const y of [de + 0.05, ate - 0.05]) obra.caixa(x, y, z, 0.34, 0.1, 0.34, bronze);
}

/** Um cipreste num vaso (o jardim do terraço). */
function cipreste(obra: Obra, x: number, z: number, y: number) {
  obra.caixa(x, y + 0.17, z, 0.45, 0.35, 0.45, '#b8683a');
  const copa = new THREE.ConeGeometry(0.28, 1.4, 6);
  obra.geo(copa, new THREE.Matrix4().makeTranslation(x, y + 1.0, z), '#2f5a34');
  copa.dispose();
}

/** Uma parede pintada (do ponto a ao b, de y0 a y1) com a pintura `pintar`. */
function parede(obra: Obra, a: [number, number], b: [number, number], y0: number, y1: number, sombra: number, pintar: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const larg = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ped = obra.pedaco(larg * PX, (y1 - y0) * PX, pintar);
  obra.quadP([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], ped, sombra);
}

/**
 * A CÚPULA DO PRÉDIO (a Biblioteca, de azul, ainda com as marcas do fogo; o Observatório, com a fresta): em
 * cima do terraço, no lugar da casinha e da pérgula, o tambor e a cúpula de verdade, como no desenho.
 */
function cupulaDoTopo(obra: Obra, p: Predio, x: number, z: number, y: number, r: number) {
  const fogo = p.jeito === 'biblioteca';
  // (23/12) a Biblioteca reaberta (o fim da história): a cúpula limpa, sem as marcas do fogo
  const marcas = fogo && !p.reaberta;
  obra.cilindro(x, z, y, y + 0.9, r * 1.02, r * 1.02, 16, '#ece4d0', { tampa: false });
  obra.cilindro(x, z, y + 0.9, y + 1.05, r * 1.1, r * 1.1, 16, '#d8cfbc', { tampa: true });
  const ped = obra.pedaco(96, 40, (c, w, h) => {
    c.fillStyle = p.telhado;
    c.fillRect(0, 0, w, h);
    for (let yy = 0; yy < h; yy++) {
      c.fillStyle = `rgba(255,255,255,${0.16 - (yy / h) * 0.16})`;
      c.fillRect(0, h - 1 - yy, w, 1);
    }
    c.fillStyle = escurecer(p.telhado, 0.72);
    for (let xx = 0; xx < w; xx += 8) c.fillRect(xx, 0, 1, h);
    if (marcas) {
      const s = sorteio(hash(p));
      for (let k = 0; k < 9; k++) {
        const fx = Math.floor(s() * w);
        for (let yy = 0; yy < 16; yy++) {
          c.fillStyle = `rgba(30,24,20,${0.55 - yy * 0.032})`;
          c.fillRect(fx + Math.round(Math.sin(yy + k) * 2), h - 1 - yy, 5 - Math.floor(yy / 4), 1);
        }
      }
    } else if (!fogo) {
      // a fresta do telescópio (fechada), de cima a baixo, virada para a frente
      c.fillStyle = '#141020';
      c.fillRect(Math.round(w * 0.25) - 3, 0, 6, h);
    }
  });
  const domo = new THREE.SphereGeometry(r, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  obra.geoP(domo, new THREE.Matrix4().makeTranslation(x, y + 1.05, z), ped, 1);
  domo.dispose();
  // o buraco de luz (Biblioteca) ou o sininho na trava (Observatório)
  obra.cilindro(x, z, y + 1.05 + r - 0.1, y + 1.05 + r + 0.12, r * 0.15, r * 0.15, 8, fogo ? '#1a1410' : '#c8a040', { tampa: true });
}

/** Monta o prédio moderno inteiro. */
export function montarTorre(g: THREE.Group, p: Predio, sprite: HTMLCanvasElement, x0: number, x1: number, z0: number, z1: number, chao: number, frenteChao: number) {
  const cor = paleta(p);
  const n = andaresDe(p);
  const larg = x1 - x0;
  const fundo = z1 - z0;
  const obra = new Obra();
  // o térreo começa embaixo do chão (morro) e vai até a altura da recepção
  const t0 = chao;
  const t1 = frenteChao + ALTO_DO_TERREO;
  const chaoPx = (y: number) => Math.round((t1 - y) * PX);
  const chaoFundo = Math.max(alturaDoChao(x0, z0), alturaDoChao(x1, z0));
  const chaoLeste = Math.max(alturaDoChao(x1, z0), alturaDoChao(x1, z1));
  const chaoOeste = Math.max(alturaDoChao(x0, z0), alturaDoChao(x0, z1));
  parede(obra, [x0, z1], [x1, z1], t0, t1, 1, (c, w, h) => pintarTerreo(c, w, h, p, sprite, 'frente', chaoPx(frenteChao)));
  parede(obra, [x1, z1], [x1, z0], t0, t1, 0.8, (c, w, h) => pintarTerreo(c, w, h, p, null, 'lado', chaoPx(chaoLeste)));
  parede(obra, [x0, z0], [x0, z1], t0, t1, 0.72, (c, w, h) => pintarTerreo(c, w, h, p, null, 'lado', chaoPx(chaoOeste)));
  parede(obra, [x1, z0], [x0, z0], t0, t1, 0.66, (c, w, h) => pintarTerreo(c, w, h, p, null, 'fundo', chaoPx(chaoFundo)));
  // o degrau de pedra da porta de serviço nos fundos
  obra.caixa(x0 + larg * 0.7 - 0.5, chaoFundo + 0.06, z0 - 0.2, 1.4, 0.14, 0.4, '#c8c0b0');
  // a recepção: colunas finas na frente e a marquise de bronze por cima da porta
  const porta = p.porta !== undefined ? p.porta + 0.5 : (x0 + x1) / 2;
  const marqLarg = Math.min(larg - 0.4, 3.2);
  const mx = Math.max(x0 + marqLarg / 2 + 0.2, Math.min(x1 - marqLarg / 2 - 0.2, porta));
  obra.caixa(mx, frenteChao + 2.05, z1 + 0.55, marqLarg, 0.12, 1.1, cor.bronze);
  colunaFina(obra, mx - marqLarg / 2 + 0.15, z1 + 1.0, frenteChao, frenteChao + 2.0, cor.bronze);
  colunaFina(obra, mx + marqLarg / 2 - 0.15, z1 + 1.0, frenteChao, frenteChao + 2.0, cor.bronze);
  // o rodapé de pedra em volta
  obra.caixaDe(x0 - 0.04, t0, z1, x1 + 0.04, frenteChao + 0.25, z1 + 0.05, '#a69c8a');
  obra.caixaDe(x0 - 0.04, t0, z0 - 0.05, x1 + 0.04, chaoFundo + 0.25, z0, '#a69c8a');
  obra.caixaDe(x1, t0, z0, x1 + 0.05, chaoLeste + 0.25, z1, '#a69c8a');
  obra.caixaDe(x0 - 0.05, t0, z0, x0, chaoOeste + 0.25, z1, '#a69c8a');
  const m = obra.malha('corpo');
  if (m) g.add(m);
  // TUDO ACIMA DO TÉRREO fica num grupo só: quando o prédio tapa o gladiador, ele some (fica só o térreo,
  // como numa maquete cortada) e o jogo continua visível
  const alto = new THREE.Group();
  alto.name = 'alto-da-torre';
  g.add(alto);
  const o2 = new Obra();
  // o corpo: os andares, um pouco mais para dentro na frente (o térreo avança como um pódio)
  const r = 0.25;
  const b0 = t1;
  const b1 = t1 + n * ALTO_DO_ANDAR;
  const X0 = x0 + r;
  const X1 = x1 - r;
  const Z0 = z0 + r;
  const Z1 = z1 - r;
  const andares = (lado: number) => (c: CanvasRenderingContext2D, w: number, h: number) => pintarAndares(c, w, h, n, p, lado);
  parede(o2, [X0, Z1], [X1, Z1], b0, b1, 1, andares(0));
  parede(o2, [X1, Z1], [X1, Z0], b0, b1, 0.82, andares(1));
  parede(o2, [X0, Z0], [X0, Z1], b0, b1, 0.74, andares(3));
  parede(o2, [X1, Z0], [X0, Z0], b0, b1, 0.68, andares(2));
  // a laje em cima do térreo (a beira do pódio)
  o2.caixa((x0 + x1) / 2, t1 + 0.09, (z0 + z1) / 2, larg + 0.1, 0.18, fundo + 0.1, escurecer(cor.pedra, 0.96));
  // as quinas de mármore subindo e as faixas de bronze em volta de cada andar (o prédio ganha relevo)
  for (const [x, z] of [
    [X0, Z0],
    [X1, Z0],
    [X0, Z1],
    [X1, Z1],
  ] as const)
    o2.caixa(x, (b0 + b1) / 2, z, 0.2, b1 - b0, 0.2, escurecer(cor.pedra, 1.04));
  for (let k = 1; k < n; k++) {
    const y = b0 + k * ALTO_DO_ANDAR - 0.06;
    o2.caixaDe(X0 - 0.05, y - 0.05, Z1, X1 + 0.05, y + 0.03, Z1 + 0.06, cor.bronze);
    o2.caixaDe(X0 - 0.05, y - 0.05, Z0 - 0.06, X1 + 0.05, y + 0.03, Z0, cor.bronze);
    o2.caixaDe(X1, y - 0.05, Z0, X1 + 0.06, y + 0.03, Z1, cor.bronze);
    o2.caixaDe(X0 - 0.06, y - 0.05, Z0, X0, y + 0.03, Z1, cor.bronze);
  }
  // a cornija de mármore lá em cima, com o friso de bronze
  o2.caixa((x0 + x1) / 2, b1 + 0.15, (z0 + z1) / 2, larg - r * 2 + 0.35, 0.3, fundo - r * 2 + 0.35, escurecer(cor.pedra, 1.03));
  o2.caixa((x0 + x1) / 2, b1 + 0.02, (z0 + z1) / 2, larg - r * 2 + 0.38, 0.07, fundo - r * 2 + 0.38, cor.bronze);
  // o terraço recuado: a casinha de vidro, a pérgula de colunas e o jardim com ciprestes
  const topo = b1 + 0.3;
  o2.caixa((x0 + x1) / 2, topo + 0.02, (z0 + z1) / 2, larg - r * 2, 0.05, fundo - r * 2, escurecer(cor.pedra, 0.85));
  // a mureta de vidro e bronze em volta do terraço
  for (const [a0, a1, b0z, b1z] of [
    [X0, X1, Z1 - 0.06, Z1],
    [X0, X1, Z0, Z0 + 0.06],
    [X0, X0 + 0.06, Z0, Z1],
    [X1 - 0.06, X1, Z0, Z1],
  ] as const)
    o2.caixaDe(a0, topo, b0z, a1, topo + 0.45, b1z, escurecer(cor.vidro, 1.3));
  const cupula = p.jeito === 'biblioteca' || p.jeito === 'observatorio';
  const cx = x0 + larg * 0.32;
  const cw = Math.max(1.4, larg * 0.36);
  const cd = Math.max(1.2, fundo * 0.5);
  const cz = z0 + r + cd / 2 + 0.2;
  if (cupula) cupulaDoTopo(o2, p, (x0 + x1) / 2, (z0 + z1) / 2, topo, Math.min(larg, fundo) * 0.32);
  else {
    o2.caixa(cx, topo + 0.6, cz, cw, 1.2, cd, cor.vidro);
    o2.caixa(cx, topo + 1.26, cz, cw + 0.2, 0.12, cd + 0.2, cor.pedra);
    // a pérgula: colunas finas em fila e as vigas de madeira por cima
    const px0 = x0 + larg * 0.58;
    const px1 = x1 - r - 0.3;
    if (px1 - px0 > 0.8) {
      const nc = Math.max(2, Math.round((px1 - px0) / 0.9) + 1);
      for (let k = 0; k < nc; k++) {
        const x = px0 + ((px1 - px0) * k) / (nc - 1);
        colunaFina(o2, x, Z1 - 0.3, topo, topo + 1.3, cor.bronze);
        colunaFina(o2, x, Z0 + 0.4, topo, topo + 1.3, cor.bronze);
        o2.caixa(x, topo + 1.35, (Z0 + Z1) / 2 + 0.05, 0.08, 0.08, Z1 - Z0 - 0.5, '#6a4a2a');
      }
      o2.caixa((px0 + px1) / 2, topo + 1.42, (Z0 + Z1) / 2 + 0.05, px1 - px0 + 0.3, 0.1, Z1 - Z0 - 0.5, '#4f7a3e');
    }
  }
  // os ciprestes nos cantos da frente do terraço
  cipreste(o2, X0 + 0.4, Z1 - 0.4, topo);
  cipreste(o2, X1 - 0.4, Z1 - 0.4, topo);
  // de vez em quando, a antena de bronze com a bandeirinha da cor do prédio (a cidade é do futuro)
  if (hash(p) % 3 === 0 && !cupula) {
    o2.cilindro(cx, cz, topo + 1.25, topo + 2.85, 0.03, 0.03, 4, cor.bronze);
    o2.quad([cx + 0.02, topo + 2.5, cz], [cx + 0.52, topo + 2.5, cz], [cx + 0.52, topo + 2.8, cz], [cx + 0.02, topo + 2.8, cz], rgb(cor.destaque));
  }
  const m2 = o2.malha('corpo-alto');
  if (m2) alto.add(m2);
}
