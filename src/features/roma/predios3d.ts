import * as THREE from 'three';
import { baseDe, FACHADA, type Predio } from '@/game/roma/romaNova';
import { estiloDe, pecasDaFachada, pintarPredio, PX, tom } from './desenhoRoma';
import { Obra, rgb, SOMBRA } from './obra3d';
import { montarParede, paredesDaCaixa, relevoDaCaixa, sementeDe, varandas, type EstiloParede } from './paredes3d';
import { escurecer, sorteio, tela } from './pixel3d';
import { alturaDoChao } from './relevo';
import { ehTorre, montarTorre } from './torres3d';
import { montarObservatorioAntigo, montarTabulario } from './classicos3d';

/**
 * OS PRÉDIOS DE ROMA EM 3D (passo 2, 05/12/2026). Cada tipo com a sua forma, sempre em pixel:
 * casas e lojas, ínsulas (mais altas, varandas de madeira e o terraço com varal), templos (pódio, degraus,
 * colunas e frontão na frente e atrás), a Cúria (tijolo e frontão), a basílica (arcos e colunas), as termas
 * (cúpula), o Templo de Vesta e o Panteão (redondos) e o Coliseu (oval, com arcos em andares).
 * Embaixo da frente, sempre a fachada de pixel que o jogo já desenha (a porta e a loja de cada um).
 *
 * DE TODO LADO (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios, edifícios"): a câmera agora dá a volta
 * inteira, então cada prédio é de verdade dos quatro lados. As paredes (paredes3d.ts) têm janelas, porta dos
 * fundos, manchas, rodapé, quinas e peitoris; o telhado é de telha com beiral, testeira, cumeeira e empena
 * (de duas águas, de quatro águas, ou o terraço chato com mureta, caixa d'água, vasos e varal); a calha e o
 * cano descem nos fundos; quem tem forno tem chaminé. Tudo numa malha só por prédio (obra3d.ts): dois desenhos
 * por prédio em vez de dezenas.
 */

type Forma = 'arquivo' | 'observatorio' | 'torre' | 'casa' | 'insula' | 'templo' | 'curia' | 'basilica' | 'termas' | 'redondo' | 'coliseu' | 'farol';

export function formaDe(p: Predio): Forma {
  const j = p.jeito;
  if (j === 'coliseu') return 'coliseu';
  if (j === 'farol') return 'farol';
  if (j === 'vesta') return 'redondo';
  if (j === 'panteao') return 'redondo';
  if (j === 'basilica') return 'basilica';
  if (j.startsWith('termas')) return 'termas';
  if (j === 'senado') return 'curia';
  // 14/12: o Tabulário de pedra antiga e o Observatório com a cúpula antiga (classicos3d.ts)
  if (j === 'tabulario') return 'arquivo';
  if (j === 'observatorio') return 'observatorio';
  if (j.startsWith('templo') || j === 'concordia') return 'templo';
  if (ehTorre(p)) return 'torre';
  if (j.startsWith('insula')) return 'insula';
  return 'casa';
}

/** O jeito do telhado de cada prédio. */
export type JeitoDoTelhado = 'duasAguas' | 'quatroAguas' | 'terraco' | 'cupula' | 'frontao' | 'outro';

export function jeitoDoTelhado(p: Predio): JeitoDoTelhado {
  const f = formaDe(p);
  if (f === 'templo' || f === 'curia') return 'frontao';
  if (f === 'arquivo') return 'quatroAguas';
  if (f === 'observatorio') return 'cupula';
  if (f === 'termas') return 'cupula';
  if (f === 'insula' || f === 'torre') return 'terraco';
  if (f === 'basilica') return 'duasAguas';
  if (f !== 'casa') return 'outro';
  if (p.jeito === 'castelo-agua' || estiloDe(p).teto === 'terraco') return 'terraco';
  // umas casas largas (onde não se anda no telhado) têm o telhado de quatro águas
  if (!p.andavel && p.w >= p.h + 1 && sementeDe(p) % 3 === 0) return 'quatroAguas';
  return 'duasAguas';
}

/** O telhado de cima é chato (quem anda nele anda reto)? telhado3d.ts usa a mesma conta. */
export function telhadoPlano(p: Predio): boolean {
  const j = jeitoDoTelhado(p);
  return j === 'terraco' || j === 'cupula' || formaDe(p) === 'redondo';
}

/** A altura da cumeeira de um telhado de duas águas (de leste a oeste) em cima de `topo`, com o fundo z0..z1. */
export const alturaDaCumeeira = (topo: number, z0: number, z1: number) => topo + Math.min(1.8, (z1 - z0) * 0.28);

/** Os jeitos que têm forno (e por isso chaminé). */
const FORNO = new Set(['padaria', 'ferraria', 'oleiro', 'bronze', 'refeitorio', 'forja-ludus', 'cozinha-palacio', 'forno-tulia', 'fundicao', 'termopolio', 'taverna', 'taberna-trastevere', 'taberna-peixe', 'taberna-vapor', 'hospedaria', 'velas', 'tinturaria']);

const BEIRA = 0.35;
const TESTEIRA = 0.14;

/** O telhado de duas águas, com a cumeeira de leste a oeste: telha, beiral, testeira, cumeeira e as empenas. */
function telhadoDuasAguas(obra: Obra, p: Predio, x0: number, x1: number, z0: number, z1: number, topo: number, b = BEIRA) {
  const meio = (z0 + z1) / 2;
  const meia = (z1 - z0) / 2;
  const cume = alturaDaCumeeira(topo, z0, z1);
  const incl = (cume - topo) / meia;
  const beiraY = topo - b * incl;
  const X0 = x0 - b;
  const X1 = x1 + b;
  const comp = Math.hypot(meia + b, cume - beiraY);
  const ped = obra.pedaco((X1 - X0) * PX, comp * PX, (c, w, h) => pecasDaFachada.teto(c, p, w, h));
  obra.quadP([X0, beiraY, z1 + b], [X1, beiraY, z1 + b], [X1, cume, meio], [X0, cume, meio], ped, 1);
  obra.quadP([X1, beiraY, z0 - b], [X0, beiraY, z0 - b], [X0, cume, meio], [X1, cume, meio], ped, 0.78);
  // as empenas (o triângulo de parede em cima de cada lado), com o óculo que areja o sótão
  const emp = obra.pedaco((z1 - z0) * PX, (cume - topo) * PX, (c, w, h) => {
    pecasDaFachada.parede(c, p, w, h);
    const ox = Math.round(w / 2) - 3;
    const oy = Math.round(h * 0.5) - 3;
    c.fillStyle = tom(p.parede, -0.3);
    c.fillRect(ox - 1, oy, 8, 6);
    c.fillRect(ox, oy - 1, 6, 8);
    c.fillStyle = '#1e1a22';
    c.fillRect(ox + 1, oy + 1, 4, 4);
  });
  obra.triP([x1, topo, z1], [x1, topo, z0], [x1, cume, meio], [0, 0, 1, 0, 0.5, 1], emp, SOMBRA.leste);
  obra.triP([x0, topo, z0], [x0, topo, z1], [x0, cume, meio], [0, 0, 1, 0, 0.5, 1], emp, SOMBRA.oeste);
  // a testeira (a tábua da beirada): o telhado ganha grossura de todo lado
  const tab = tom(p.telhado, -0.45);
  const e = TESTEIRA;
  obra.quad([X0, beiraY - e, z1 + b], [X1, beiraY - e, z1 + b], [X1, beiraY, z1 + b], [X0, beiraY, z1 + b], rgb(tab, SOMBRA.frente));
  obra.quad([X1, beiraY - e, z0 - b], [X0, beiraY - e, z0 - b], [X0, beiraY, z0 - b], [X1, beiraY, z0 - b], rgb(tab, SOMBRA.fundo));
  for (const [X, k] of [
    [X0, SOMBRA.oeste],
    [X1, SOMBRA.leste],
  ] as const) {
    obra.quad([X, beiraY - e, z1 + b], [X, beiraY, z1 + b], [X, cume, meio], [X, cume - e, meio], rgb(tab, k));
    obra.quad([X, beiraY - e, z0 - b], [X, beiraY, z0 - b], [X, cume, meio], [X, cume - e, meio], rgb(tab, k));
  }
  // o forro debaixo do beiral (de baixo, ninguém vê a telha pelo avesso)
  const forro = rgb(tom(p.telhado, -0.55), 0.8);
  obra.quad([X0, beiraY - e, z1 + b], [X1, beiraY - e, z1 + b], [X1, topo - 0.02, z1], [X0, topo - 0.02, z1], forro);
  obra.quad([X1, beiraY - e, z0 - b], [X0, beiraY - e, z0 - b], [X0, topo - 0.02, z0], [X1, topo - 0.02, z0], forro);
  // a cumeeira (as telhas de cima, de comprido)
  obra.caixaDe(X0 - 0.03, cume - 0.06, meio - 0.14, X1 + 0.03, cume + 0.1, meio + 0.14, tom(p.telhado, -0.3));
  return { cume, beiraY, meio };
}

/** O telhado de quatro águas (as pontas também descem): sem empena, com as quatro beiradas. */
function telhadoQuatroAguas(obra: Obra, p: Predio, x0: number, x1: number, z0: number, z1: number, topo: number, b = BEIRA) {
  const meio = (z0 + z1) / 2;
  const meia = (z1 - z0) / 2;
  const cume = alturaDaCumeeira(topo, z0, z1);
  const incl = (cume - topo) / meia;
  const beiraY = topo - b * incl;
  const X0 = x0 - b;
  const X1 = x1 + b;
  const Z0 = z0 - b;
  const Z1 = z1 + b;
  const r0 = x0 + meia;
  const r1 = Math.max(r0, x1 - meia);
  const comp = Math.hypot(meia + b, cume - beiraY);
  const ped = obra.pedaco((X1 - X0) * PX, comp * PX, (c, w, h) => pecasDaFachada.teto(c, p, w, h));
  const L = X1 - X0;
  obra.quadP([X0, beiraY, Z1], [X1, beiraY, Z1], [r1, cume, meio], [r0, cume, meio], ped, 1, [0, 0, 1, 0, (r1 - X0) / L, 1, (r0 - X0) / L, 1]);
  obra.quadP([X1, beiraY, Z0], [X0, beiraY, Z0], [r0, cume, meio], [r1, cume, meio], ped, 0.78, [0, 0, 1, 0, (X1 - r0) / L, 1, (X1 - r1) / L, 1]);
  const ponta = obra.pedaco((Z1 - Z0) * PX, comp * PX, (c, w, h) => pecasDaFachada.teto(c, p, w, h));
  obra.triP([X1, beiraY, Z1], [X1, beiraY, Z0], [r1, cume, meio], [0, 0, 1, 0, 0.5, 1], ponta, SOMBRA.leste);
  obra.triP([X0, beiraY, Z0], [X0, beiraY, Z1], [r0, cume, meio], [0, 0, 1, 0, 0.5, 1], ponta, SOMBRA.oeste);
  const tab = tom(p.telhado, -0.45);
  const e = TESTEIRA;
  obra.quad([X0, beiraY - e, Z1], [X1, beiraY - e, Z1], [X1, beiraY, Z1], [X0, beiraY, Z1], rgb(tab, SOMBRA.frente));
  obra.quad([X1, beiraY - e, Z0], [X0, beiraY - e, Z0], [X0, beiraY, Z0], [X1, beiraY, Z0], rgb(tab, SOMBRA.fundo));
  obra.quad([X1, beiraY - e, Z1], [X1, beiraY - e, Z0], [X1, beiraY, Z0], [X1, beiraY, Z1], rgb(tab, SOMBRA.leste));
  obra.quad([X0, beiraY - e, Z0], [X0, beiraY - e, Z1], [X0, beiraY, Z1], [X0, beiraY, Z0], rgb(tab, SOMBRA.oeste));
  // o forro debaixo do beiral, dos quatro lados
  const forro = rgb(tom(p.telhado, -0.55), 0.8);
  const y = beiraY - e;
  obra.quad([X0, y, Z1], [X1, y, Z1], [x1, topo - 0.02, z1], [x0, topo - 0.02, z1], forro);
  obra.quad([X1, y, Z0], [X0, y, Z0], [x0, topo - 0.02, z0], [x1, topo - 0.02, z0], forro);
  obra.quad([X1, y, Z1], [X1, y, Z0], [x1, topo - 0.02, z0], [x1, topo - 0.02, z1], forro);
  obra.quad([X0, y, Z0], [X0, y, Z1], [x0, topo - 0.02, z1], [x0, topo - 0.02, z0], forro);
  if (r1 > r0) obra.caixaDe(r0 - 0.1, cume - 0.06, meio - 0.14, r1 + 0.1, cume + 0.1, meio + 0.14, tom(p.telhado, -0.3));
  return { cume, beiraY, meio };
}

/** O piso do terraço: ladrilho de barro com as juntas, as manchas da chuva. */
function pisoDoTerraco(obra: Obra, p: Predio, larg: number, fundo: number) {
  return obra.pedaco(larg * PX, fundo * PX, (c, w, h) => {
    const s = sorteio(sementeDe(p) + 5);
    c.fillStyle = tom(p.telhado, 0.28);
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8)
      for (let x = (y / 8) % 2 ? -4 : 0; x < w; x += 8) {
        c.fillStyle = tom(p.telhado, 0.2 + (s() - 0.5) * 0.12);
        c.fillRect(x + 1, y + 1, 7, 7);
      }
    for (let k = 0; k < (w * h) / 400; k++) {
      c.fillStyle = 'rgba(60,50,40,0.12)';
      c.fillRect(Math.floor(s() * w), Math.floor(s() * h), 6 + Math.floor(s() * 10), 3 + Math.floor(s() * 6));
    }
  });
}

/**
 * O TERRAÇO (ínsulas, lavanderia, termas pequenas...): a laje, o piso de ladrilho, a mureta em volta e o que
 * se guarda lá em cima: a caixa d'água, os vasos, o varal e, na ínsula, a casinha da escada.
 */
function terraco(obra: Obra, p: Predio, x0: number, x1: number, z0: number, z1: number, topo: number, insula: boolean) {
  const s = 0.12;
  const y = topo + 0.3;
  obra.caixaDe(x0 - s, topo - 0.05, z0 - s, x1 + s, y, z1 + s, tom(p.parede, 0.12));
  obra.quadP([x0, y + 0.004, z1], [x1, y + 0.004, z1], [x1, y + 0.004, z0], [x0, y + 0.004, z0], pisoDoTerraco(obra, p, x1 - x0, z1 - z0), 1);
  const mur = tom(p.parede, -0.04);
  const t = 0.14;
  const h = 0.42;
  obra.caixaDe(x0 - s, y, z1 + s - t, x1 + s, y + h, z1 + s, mur);
  obra.caixaDe(x0 - s, y, z0 - s, x1 + s, y + h, z0 - s + t, mur);
  obra.caixaDe(x0 - s, y, z0 - s + t, x0 - s + t, y + h, z1 + s - t, mur);
  obra.caixaDe(x1 + s - t, y, z0 - s + t, x1 + s, y + h, z1 + s - t, mur);
  const r = sorteio(sementeDe(p) + 11);
  // os vasos nos cantos da frente (com planta)
  for (const x of [x0 + 0.35, x1 - 0.35]) {
    obra.caixa(x, y + 0.17, z1 - 0.3, 0.34, 0.34, 0.34, '#b8683a');
    obra.caixa(x, y + 0.5, z1 - 0.3, 0.42, 0.36, 0.42, r() < 0.5 ? '#4a7a3a' : '#3f6a34');
  }
  // o varal: dois paus, a corda e a roupa (lá no alto, não atrapalha quem anda)
  const vz = (z0 + z1) / 2 + (r() - 0.5) * (z1 - z0) * 0.3;
  const va = x0 + 0.5;
  const vb = x1 - 0.5;
  for (const x of [va, vb]) obra.caixa(x, y + 0.75, vz, 0.07, 1.5, 0.07, '#6a4426');
  obra.caixaDe(va, y + 1.45, vz - 0.015, vb, y + 1.48, vz + 0.015, '#d8d0c0');
  const roupas = ['#c84a4a', '#4a7ac8', '#e8e0d0', '#d8b040', '#7aa05a'];
  for (let x = va + 0.4; x < vb - 0.3; x += 0.55 + r() * 0.4) obra.caixaDe(x, y + 0.95 + r() * 0.2, vz - 0.02, x + 0.32, y + 1.46, vz + 0.02, roupas[Math.floor(r() * roupas.length)]!);
  if (p.andavel) return;
  // a caixa d'água de chumbo num canto do fundo
  obra.caixaDe(x1 - 1.3, y, z0 + 0.15, x1 - 0.25, y + 0.75, z0 + 1.0, '#8a8478');
  obra.caixaDe(x1 - 1.36, y + 0.75, z0 + 0.1, x1 - 0.2, y + 0.82, z0 + 1.05, '#6a665c');
  // a casinha da escada (na ínsula) ou a pérgula com a parreira (nas outras)
  if (insula && x1 - x0 > 4) {
    const cx = x0 + 1.4;
    obra.caixaDe(cx - 0.75, y, z0 + 0.2, cx + 0.75, y + 1.15, z0 + 1.5, tom(p.parede, -0.06));
    obra.caixaDe(cx - 0.85, y + 1.15, z0 + 0.1, cx + 0.85, y + 1.25, z0 + 1.6, tom(p.telhado, -0.2));
    obra.quad([cx - 0.3, y, z0 + 1.505], [cx + 0.3, y, z0 + 1.505], [cx + 0.3, y + 0.95, z0 + 1.505], [cx - 0.3, y + 0.95, z0 + 1.505], rgb('#2a2018'));
  } else if (x1 - x0 > 4 && r() < 0.6) {
    const px0 = x0 + 0.5;
    const px1 = Math.min(x1 - 1.6, x0 + 3);
    for (const x of [px0, px1]) for (const z of [z0 + 0.5, z0 + 1.6]) obra.caixa(x, y + 0.65, z, 0.09, 1.3, 0.09, '#6a4426');
    obra.caixaDe(px0 - 0.1, y + 1.3, z0 + 0.4, px1 + 0.1, y + 1.42, z0 + 1.7, '#4f7a3e');
  }
}

/** A chaminé de tijolo (com a boca preta), de `base` até `ate`. */
function chamine(obra: Obra, x: number, z: number, base: number, ate: number) {
  obra.caixaDe(x - 0.24, base, z - 0.24, x + 0.24, ate, z + 0.24, '#8a5a44');
  obra.caixaDe(x - 0.31, ate, z - 0.31, x + 0.31, ate + 0.12, z + 0.31, '#5a3a2c');
  obra.quad([x - 0.16, ate + 0.125, z + 0.16], [x + 0.16, ate + 0.125, z + 0.16], [x + 0.16, ate + 0.125, z - 0.16], [x - 0.16, ate + 0.125, z - 0.16], rgb('#1a1410'));
}

/** A calha no beiral dos fundos e o cano que desce até o chão (na quina, ou nas duas quinas). */
function calhaECano(obra: Obra, x0: number, x1: number, z0: number, beiraY: number, duas: boolean) {
  const cor = '#6e6a62';
  obra.caixaDe(x0 - 0.1, beiraY - 0.24, z0 - BEIRA - 0.02, x1 + 0.1, beiraY - TESTEIRA, z0 - BEIRA + 0.12, cor);
  for (const gx of duas ? [x0 + 0.25, x1 - 0.25] : [x1 - 0.25]) {
    const chao = alturaDoChao(gx, z0) - 0.05;
    obra.caixaDe(gx - 0.06, chao, z0 - 0.17, gx + 0.06, beiraY - 0.2, z0 - 0.05, cor);
    obra.caixaDe(gx - 0.06, beiraY - 0.3, z0 - BEIRA, gx + 0.06, beiraY - 0.18, z0 - 0.05, cor);
    obra.caixaDe(gx - 0.1, chao, z0 - 0.3, gx + 0.1, chao + 0.08, z0 - 0.05, cor);
  }
}

/** O triângulo do frontão pintado (mármore, friso, o enfeite dourado no meio). */
function pedacoDoFrontao(obra: Obra, p: Predio, larg: number, alto: number) {
  return obra.pedaco(Math.round(larg * PX), Math.round(alto * PX) + 1, (cx, W, H) => {
    cx.fillStyle = escurecer(p.parede, 1.02);
    cx.fillRect(0, 0, W, H);
    cx.fillStyle = escurecer(p.parede, 0.8);
    cx.beginPath();
    cx.moveTo(6, H - 3);
    cx.lineTo(W / 2, 5);
    cx.lineTo(W - 6, H - 3);
    cx.fill();
    cx.fillStyle = '#d8a830';
    cx.fillRect(Math.round(W / 2) - 3, Math.round(H * 0.55), 6, 4);
  });
}

/** O telhado do FRONTÃO: a cumeeira vai da frente para trás; o triângulo de mármore na frente e atrás. */
function telhadoFrontao(obra: Obra, p: Predio, x0: number, x1: number, z0: number, z1: number, topo: number) {
  const b = 0.25;
  const cume = topo + Math.min(2, (x1 - x0) * 0.22);
  const meio = (x0 + x1) / 2;
  const comp = Math.hypot((x1 - x0) / 2 + b, cume - topo);
  const ped = obra.pedaco((z1 - z0 + 2 * b) * PX, comp * PX, (c, w, h) => pecasDaFachada.teto(c, p, w, h));
  // oeste e leste (o v = 1 é a cumeeira)
  obra.quadP([x0 - b, topo, z0 - b], [x0 - b, topo, z1 + b], [meio, cume, z1 + b], [meio, cume, z0 - b], ped, 0.85);
  obra.quadP([x1 + b, topo, z1 + b], [x1 + b, topo, z0 - b], [meio, cume, z0 - b], [meio, cume, z1 + b], ped, 0.95);
  const tri = pedacoDoFrontao(obra, p, x1 - x0, cume - topo);
  obra.triP([x0 - b, topo, z1 + b], [x1 + b, topo, z1 + b], [meio, cume, z1 + b], [0, 0, 1, 0, 0.5, 1], tri, 1);
  obra.triP([x1 + b, topo, z0 - b], [x0 - b, topo, z0 - b], [meio, cume, z0 - b], [0, 0, 1, 0, 0.5, 1], tri, SOMBRA.fundo);
  // a cornija inclinada por cima do frontão (frente e trás) e a cumeeira
  const cor = tom(p.parede, 0.08);
  for (const z of [z1 + b, z0 - b]) {
    const k = z > z0 ? SOMBRA.frente : SOMBRA.fundo;
    obra.quad([x0 - b - 0.1, topo - 0.12, z], [meio, cume - 0.02, z], [meio, cume + 0.14, z], [x0 - b - 0.1, topo + 0.04, z], rgb(cor, k));
    obra.quad([meio, cume - 0.02, z], [x1 + b + 0.1, topo - 0.12, z], [x1 + b + 0.1, topo + 0.04, z], [meio, cume + 0.14, z], rgb(cor, k));
  }
  obra.caixaDe(meio - 0.12, cume - 0.06, z0 - b - 0.02, meio + 0.12, cume + 0.1, z1 + b + 0.02, tom(p.telhado, -0.3));
}

/** Degraus de pedra na frente. */
function degraus(obra: Obra, x0: number, x1: number, z1: number, base: number, n = 3, cor = '#e0d8c6') {
  for (let k = 0; k < n; k++) {
    const h = 0.18;
    obra.caixa((x0 + x1) / 2, base + h * (k + 0.5) - 0.06, z1 + 0.16 + (n - 1 - k) * 0.3, x1 - x0 + 0.4 - k * 0.2, h + 0.12, 0.32, escurecer(cor, 1 - k * 0.04));
  }
}

/** Uma cúpula (meia esfera) de telha ou bronze, com as nervuras; `fresta`: a fenda do observatório. */
function cupula(obra: Obra, p: Predio, x: number, y: number, z: number, r: number, opcoes: { fresta?: boolean; fogo?: boolean; oculo?: boolean; achatada?: number } = {}) {
  const ped = obra.pedaco(Math.max(64, Math.round(Math.PI * r * PX * 0.75)), Math.max(24, Math.round(r * PX * 0.5)), (c, w, h) => {
    c.fillStyle = p.telhado;
    c.fillRect(0, 0, w, h);
    for (let yy = 0; yy < h; yy++) {
      c.fillStyle = `rgba(255,255,255,${0.12 - (yy / h) * 0.12})`;
      c.fillRect(0, h - 1 - yy, w, 1);
    }
    c.fillStyle = escurecer(p.telhado, 0.75);
    for (let xx = 0; xx < w; xx += 8) c.fillRect(xx, 0, 1, h);
    for (let yy = 6; yy < h; yy += 8) c.fillRect(0, yy, w, 1);
    if (opcoes.fresta) {
      c.fillStyle = '#141020';
      c.fillRect(Math.round(w * 0.25) - 3, 0, 6, h);
    }
    if (opcoes.fogo) {
      // as marcas pretas do incêndio, subindo da beirada
      const s = sorteio(sementeDe(p));
      for (let k = 0; k < 9; k++) {
        const fx = Math.floor(s() * w);
        for (let yy = 0; yy < 14; yy++) {
          c.fillStyle = `rgba(30,24,20,${0.55 - yy * 0.035})`;
          c.fillRect(fx + Math.round(Math.sin(yy + k) * 2), h - 1 - yy, 5 - Math.floor(yy / 4), 1);
        }
      }
    }
  });
  const k = opcoes.achatada ?? 1;
  const g = new THREE.SphereGeometry(r, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  obra.geoP(g, new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeScale(1, k, 1)), ped, 1);
  g.dispose();
  // os degraus em volta da base da cúpula (como no Panteão de verdade)
  if (opcoes.oculo) for (let d = 0; d < 3; d++) obra.cilindro(x, z, y + d * 0.18, y + (d + 1) * 0.18, r * (1.0 - d * 0.035), r * (1.0 - d * 0.035), 24, escurecer(p.parede, 0.96 - d * 0.03), { tampa: true });
  // a beirada da cúpula e a lanterninha (ou o buraco de luz) lá em cima
  obra.cilindro(x, z, y - 0.12, y + 0.08, r + 0.12, r + 0.12, 16, tom(p.parede, 0.05), { tampa: false });
  obra.cilindro(x, z, y + r * k - 0.08, y + r * k + 0.12, r * 0.16, r * 0.16, 8, opcoes.fogo || opcoes.oculo ? '#1a1410' : tom(p.parede, 0.1), { tampa: true });
}

export function montarPredio(p: Predio): THREE.Group {
  const g = new THREE.Group();
  const forma = formaDe(p);
  const total = p.h + p.alto;
  const sprite = tela(p.w * PX, total * PX);
  const cs = sprite.getContext('2d');
  if (cs) pintarPredio(cs, p);
  const x0 = p.x;
  const x1 = p.x + p.w;
  const z0 = p.y;
  const z1 = baseDe(p);
  const frenteChao = Math.max(alturaDoChao(x0, z1), alturaDoChao(x1, z1));
  const chao = Math.min(alturaDoChao(x0, z1), alturaDoChao(x1, z1), alturaDoChao(x0, z0), alturaDoChao(x1, z0)) - 0.6;
  const alto = Math.max(FACHADA, p.alto) + (forma === 'insula' ? 1.2 : 0);
  const topo = frenteChao + alto;
  const obra = new Obra();
  const fechar = () => {
    const m = obra.malha('corpo');
    if (m) g.add(m);
    return g;
  };
  const paredes = (a0: number, a1: number, b0: number, b1: number, y0: number, y1: number, estilo: EstiloParede, chaoDe = alturaDoChao) => {
    const lista = paredesDaCaixa(a0, a1, b0, b1, y0, y1, chaoDe);
    for (const pa of lista) {
      const jan = montarParede(obra, p, pa, { estilo, sprite });
      if (estilo === 'insula' && pa.lado !== 'leste' && pa.lado !== 'oeste') varandas(obra, pa, jan);
    }
    return lista;
  };

  if (forma === 'coliseu') {
    const rx = p.w / 2;
    const rz = p.h / 2;
    const cxm = (x0 + x1) / 2;
    const czm = (z0 + z1) / 2;
    const voltas = Math.round(Math.PI * (rx + rz));
    const arcos = obra.pedaco(voltas * PX, (alto + 0.6) * PX, (c, w, h) => {
      c.fillStyle = p.parede;
      c.fillRect(0, 0, w, h);
      const andar = PX * 1.6;
      for (let y = 0; y + andar <= h + 2; y += andar) {
        c.fillStyle = escurecer(p.parede, 0.85);
        c.fillRect(0, Math.round(y), w, 3);
        for (let x = 3; x + 10 < w; x += 16) {
          c.fillStyle = '#2a2018';
          c.fillRect(x + 2, Math.round(y + 8), 10, Math.round(andar - 10));
          c.fillRect(x + 4, Math.round(y + 6), 6, 2);
          c.fillStyle = escurecer(p.parede, 1.08);
          c.fillRect(x, Math.round(y + 4), 2, Math.round(andar - 4));
        }
      }
    });
    const anel = new THREE.CylinderGeometry(1, 1, alto + 0.6, 56, 1, true);
    obra.geoP(anel, new THREE.Matrix4().makeTranslation(cxm, frenteChao + (alto + 0.6) / 2 - 0.6, czm).multiply(new THREE.Matrix4().makeScale(rx, 1, rz)), arcos, 1);
    anel.dispose();
    const dentro = new THREE.CylinderGeometry(1, 1, alto * 0.8, 56, 1, true);
    obra.geoP(dentro, new THREE.Matrix4().makeTranslation(cxm, frenteChao + alto * 0.4, czm).multiply(new THREE.Matrix4().makeScale(rx - 1.6, 1, rz - 1.6)), arcos, 0.6);
    dentro.dispose();
    // a cornija lá em cima, as arquibancadas (o anel entre a parede de fora e a de dentro) e a areia
    const corn = new THREE.CylinderGeometry(1, 1, 0.3, 56, 1, true);
    obra.geo(corn, new THREE.Matrix4().makeTranslation(cxm, frenteChao + alto + 0.15, czm).multiply(new THREE.Matrix4().makeScale(rx + 0.12, 1, rz + 0.12)), escurecer(p.parede, 1.05));
    corn.dispose();
    const arq = new THREE.RingGeometry(0.72, 1, 56, 1);
    obra.geo(arq, new THREE.Matrix4().makeTranslation(cxm, frenteChao + alto * 0.8, czm).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(rx, rz, 1)), escurecer(p.parede, 0.82), { plana: true });
    arq.dispose();
    const areia = new THREE.CircleGeometry(1, 40);
    obra.geo(areia, new THREE.Matrix4().makeTranslation(cxm, frenteChao + 0.05, czm).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(rx - 1.6, rz - 1.6, 1)), '#d8bf86', { plana: true });
    areia.dispose();
    return fechar();
  }

  if (forma === 'farol') {
    // O FAROL DE ÓSTIA: a base quadrada (com a porta de pixel na frente) e a torre em três andares, cada um
    // mais fino (quadrado, oitavado e redondo, como os faróis romanos), com o fogo e o espelho lá em cima.
    const topoBase = frenteChao + FACHADA + 0.4;
    const lista = paredes(x0, x1, z0, z1, chao, topoBase, 'casa');
    relevoDaCaixa(obra, p, lista, x0, x1, z0, z1, chao, topoBase, false);
    const cxm = (x0 + x1) / 2;
    const czm = (z0 + z1) / 2;
    let y = topoBase;
    obra.caixa(cxm, y + 0.15, czm, p.w + 0.3, 0.3, p.h + 0.3, '#b8b0a0');
    y += 0.3;
    const andares: [number, number, number, number][] = [
      // [lados, raio embaixo, raio em cima, altura]
      [4, 2.6, 2.3, 4.6],
      [8, 1.8, 1.6, 3.2],
      [16, 1.15, 1.05, 1.9],
    ];
    andares.forEach(([lados, r0, r1, h], i) => {
      const volta = Math.round(Math.PI * 2 * r0);
      const ped = obra.pedaco(volta * PX, h * PX, (c, w, hh) => {
        c.fillStyle = p.parede;
        c.fillRect(0, 0, w, hh);
        c.fillStyle = escurecer(p.parede, 0.92);
        for (let yy = 0; yy < hh; yy += 8) c.fillRect(0, yy, w, 1);
        for (let yy = 0; yy < hh; yy += 8) for (let x = (yy / 8) % 2 ? 0 : 8; x < w; x += 16) c.fillRect(x, yy, 1, 8);
        // as janelinhas escuras em volta (de todo lado)
        c.fillStyle = '#2a2622';
        for (let k = 0; k < lados; k++) for (let f = 0; f < 2; f++) c.fillRect(Math.round(((k + 0.5) / lados) * w) - 3, Math.round(hh * (0.2 + f * 0.35)), 6, 11);
        void i;
      });
      const torre = new THREE.CylinderGeometry(r1, r0, h, lados, 1, true);
      obra.geoP(torre, new THREE.Matrix4().makeTranslation(cxm, y + h / 2, czm).multiply(new THREE.Matrix4().makeRotationY(lados === 4 ? Math.PI / 4 : 0)), ped, 0.95);
      torre.dispose();
      // a beirada em cima de cada andar
      obra.cilindro(cxm, czm, y + h, y + h + 0.25, r1 + 0.25, r1 + 0.25, lados, '#c8c0ae', { tampa: true, giro: lados === 4 ? Math.PI / 4 : 0 });
      y += h + 0.25;
    });
    // o fogo (aceso sempre; de noite brilha mais e a luz gira no mar) e o espelho de bronze atrás dele
    const fogo = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), new THREE.MeshBasicMaterial({ color: '#ffb43a', fog: false }));
    fogo.position.set(cxm, y + 0.8, czm);
    fogo.name = 'fogo-do-farol';
    g.add(fogo);
    const espelho = new THREE.CircleGeometry(0.9, 12);
    obra.geo(espelho, new THREE.Matrix4().makeTranslation(cxm, y + 0.9, czm - 0.7), '#d8a848', { plana: true });
    espelho.dispose();
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      obra.coluna(cxm + Math.sin(a) * 0.95, czm + Math.cos(a) * 0.95, y, y + 1.7, 0.1);
    }
    const chapeu = new THREE.ConeGeometry(1.3, 0.9, 8);
    obra.geo(chapeu, new THREE.Matrix4().makeTranslation(cxm, y + 2.15, czm), p.telhado);
    chapeu.dispose();
    // a luz que gira no mar (só de noite: o Mundo3D liga e gira)
    const feixe = new THREE.Group();
    feixe.name = 'feixe-do-farol';
    feixe.position.set(cxm, y + 0.8, czm);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 34, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    cone.rotation.z = Math.PI / 2;
    cone.position.x = 17;
    feixe.add(cone);
    // 10/12/2026 (o Lucas: "o farol funcionar de noite"): a luz também passa por cima da água, girando; da
    // praia e do porto dá para ver a faixa clara correndo no mar mesmo sem ver o alto da torre
    const forma = new THREE.Shape();
    forma.moveTo(2.5, -0.5);
    forma.lineTo(34, -3.4);
    forma.lineTo(34, 3.4);
    forma.lineTo(2.5, 0.5);
    const faixa = new THREE.Mesh(
      new THREE.ShapeGeometry(forma),
      new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, fog: false }),
    );
    faixa.name = 'faixa-do-farol';
    faixa.rotation.x = -Math.PI / 2;
    faixa.position.y = -0.3 - (y + 0.8);
    feixe.add(faixa);
    feixe.visible = false;
    // a luz não conta na caixa do prédio (Mundo3D: a câmera e o "o que tapa desbota")
    feixe.userData.semCaixa = true;
    g.add(feixe);
    const pronto = fechar();
    // a torre não some na névoa: de longe, de qualquer canto de Óstia, ela continua lá (o farol é o marco)
    pronto.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const ms = (Array.isArray(o.material) ? o.material : [o.material]).map((m: THREE.Material) => {
        const c = m.clone() as THREE.MeshBasicMaterial;
        c.fog = false;
        return c;
      });
      o.material = Array.isArray(o.material) ? ms : ms[0]!;
    });
    return pronto;
  }

  if (forma === 'redondo') {
    const r = Math.min(p.w, p.h) / 2;
    const cxm = (x0 + x1) / 2;
    const czm = (z0 + z1) / 2;
    const base = frenteChao + 0.4;
    obra.cilindro(cxm, czm, chao, base, r + 0.3, r + 0.2, 24, '#e0d8c6', { tampa: true });
    const volta = Math.round(Math.PI * r * 1.4);
    const ped = obra.pedaco(volta * PX, alto * PX, (c, w, h) => {
      c.fillStyle = p.parede;
      c.fillRect(0, 0, w, h);
      c.fillStyle = escurecer(p.parede, 0.92);
      for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 1);
      for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < w; x += 16) c.fillRect(x, y, 1, 8);
      c.fillStyle = escurecer(p.parede, 0.8);
      c.fillRect(0, 2, w, 4);
      // a porta (de bronze) no meio da pintura (que vai para a frente)
      c.fillStyle = '#5a4428';
      c.fillRect(Math.round(w / 2) - 8, h - 30, 16, 30);
      c.fillStyle = '#2a2018';
      c.fillRect(Math.round(w / 2) - 6, h - 28, 12, 28);
    });
    const parede = new THREE.CylinderGeometry(r * 0.7, r * 0.7, alto, 24, 1, true);
    // (o cilindro começa a pintura na frente; meia volta para a porta do meio da pintura ficar na frente)
    obra.geoP(parede, new THREE.Matrix4().makeTranslation(cxm, base + alto / 2, czm).multiply(new THREE.Matrix4().makeRotationY(Math.PI)), ped, 0.95);
    parede.dispose();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      obra.coluna(cxm + Math.sin(a) * r * 0.92, czm + Math.cos(a) * r * 0.92, base, base + alto, 0.16);
    }
    // a viga redonda em cima das colunas
    obra.cilindro(cxm, czm, base + alto, base + alto + 0.3, r * 0.98, r * 0.98, 24, escurecer(p.parede, 1.02), { tampa: false });
    if (p.jeito === 'panteao') {
      // O PANTEÃO: a cúpula enorme (com o buraco de luz) e o pórtico de colunas na frente
      cupula(obra, p, cxm, base + alto + 0.3, czm, r * 0.98, { oculo: true, achatada: 0.62 });
      const px0 = cxm - r * 0.75;
      const px1 = cxm + r * 0.75;
      const pz = czm + r * 0.98;
      for (let k = 0; k < 6; k++) obra.coluna(px0 + ((px1 - px0) * k) / 5, pz + 0.6, base, base + alto, 0.2);
      obra.caixaDe(px0 - 0.3, base + alto, czm + r * 0.6, px1 + 0.3, base + alto + 0.4, pz + 0.9, escurecer(p.parede, 0.98));
      const tri = pedacoDoFrontao(obra, p, px1 - px0 + 0.6, 1.4);
      obra.triP([px0 - 0.3, base + alto + 0.4, pz + 0.9], [px1 + 0.3, base + alto + 0.4, pz + 0.9], [cxm, base + alto + 1.8, pz + 0.9], [0, 0, 1, 0, 0.5, 1], tri, 1);
      obra.quad([px0 - 0.3, base + alto + 0.4, pz + 0.9], [cxm, base + alto + 1.8, pz + 0.9], [cxm, base + alto + 1.8, czm + r * 0.6], [px0 - 0.3, base + alto + 0.4, czm + r * 0.6], rgb(p.telhado, 0.85));
      obra.quad([cxm, base + alto + 1.8, pz + 0.9], [px1 + 0.3, base + alto + 0.4, pz + 0.9], [px1 + 0.3, base + alto + 0.4, czm + r * 0.6], [cxm, base + alto + 1.8, czm + r * 0.6], rgb(p.telhado, 0.95));
      degraus(obra, px0, px1, pz + 0.9, frenteChao, 2);
      return fechar();
    }
    const teto = new THREE.ConeGeometry(r * 1.05, r * 0.8, 24);
    obra.geo(teto, new THREE.Matrix4().makeTranslation(cxm, base + alto + 0.3 + r * 0.4, czm), p.telhado);
    teto.dispose();
    // a fumacinha do fogo sagrado é feita pelos enfeites; aqui, só uma chama dourada no topo
    obra.caixa(cxm, base + alto + 0.3 + r * 0.82, czm, 0.2, 0.3, 0.2, '#f2c14e');
    return fechar();
  }

  if (forma === 'templo') {
    const base = frenteChao + 0.5;
    const varanda = Math.min(2.2, p.h * 0.32);
    // o pódio de pedra, com a moldura em cima
    obra.caixaDe(x0, chao, z0, x1, base, z1, '#ddd4c0');
    obra.caixaDe(x0 - 0.08, base - 0.14, z0 - 0.08, x1 + 0.08, base, z1 + 0.08, '#ece4d2');
    degraus(obra, x0 + 0.6, x1 - 0.6, z1, frenteChao);
    const cx0 = x0 + 0.3;
    const cx1 = x1 - 0.3;
    const cz0 = z0 + 0.2;
    const cz1 = z1 - varanda;
    paredes(cx0, cx1, cz0, cz1, base, base + alto, 'marmore', () => base);
    // as meias-colunas encostadas nos lados e nos fundos da cela (o templo é bonito de todo lado)
    for (let x = cx0 + 0.5; x < cx1 - 0.3; x += 1.5) obra.caixa(x, base + alto / 2, cz0 - 0.06, 0.32, alto, 0.14, '#f0eadc');
    for (let z = cz0 + 0.5; z < cz1 - 0.2; z += 1.5) {
      obra.caixa(cx0 - 0.06, base + alto / 2, z, 0.14, alto, 0.32, '#f0eadc');
      obra.caixa(cx1 + 0.06, base + alto / 2, z, 0.14, alto, 0.32, '#f0eadc');
    }
    const n = Math.max(4, Math.round(p.w / 1.7));
    for (let k = 0; k < n; k++) obra.coluna(x0 + 0.45 + ((p.w - 0.9) * k) / (n - 1), z1 - 0.35, base, base + alto);
    // as colunas do lado do pórtico
    for (const x of [x0 + 0.45, x1 - 0.45]) for (let z = z1 - 0.35 - 1.3; z > cz1 - 0.2; z -= 1.3) obra.coluna(x, z, base, base + alto);
    // a viga em volta, em cima das colunas e das paredes
    obra.caixaDe(x0 - 0.05, base + alto, cz0 - 0.15, x1 + 0.05, base + alto + 0.35, z1 - 0.1, escurecer(p.parede, 0.95));
    telhadoFrontao(obra, p, x0, x1, z0, z1, base + alto + 0.34);
    return fechar();
  }

  if (forma === 'curia') {
    const lista = paredes(x0, x1, z0, z1, chao, topo + 0.6, 'tijolo');
    relevoDaCaixa(obra, p, lista, x0, x1, z0, z1, chao, topo + 0.6, true);
    // as três janelas altas de cada lado (por cima de tudo, as da Cúria são lá em cima)
    for (const [ax, az, bx, bz, nx, nz] of [
      [x1 + 0.02, z1 - 1, x1 + 0.02, z0 + 1, 1, 0],
      [x0 - 0.02, z0 + 1, x0 - 0.02, z1 - 1, -1, 0],
      [x1 - 1, z0 - 0.02, x0 + 1, z0 - 0.02, 0, -1],
    ] as const) {
      for (let k = 0; k < 3; k++) {
        const f = (k + 0.5) / 3;
        const x = ax + (bx - ax) * f;
        const z = az + (bz - az) * f;
        const w = 0.35;
        const y0 = topo - 1.4;
        const y1 = topo - 0.4;
        const dx = Math.abs(nz) * w;
        const dz = Math.abs(nx) * w;
        obra.quad([x - dx, y0, z - dz], [x + dx, y0, z + dz], [x + dx, y1, z + dz], [x - dx, y1, z - dz], rgb('#2a2018'));
        obra.caixa(x + nx * 0.05, y0 - 0.05, z + nz * 0.05, dx * 2 + 0.2 + Math.abs(nx) * 0.1, 0.08, dz * 2 + 0.2 + Math.abs(nz) * 0.1, '#e0d6c2');
      }
    }
    degraus(obra, x0 + p.w * 0.3, x1 - p.w * 0.3, z1, frenteChao, 2);
    telhadoFrontao(obra, p, x0, x1, z0, z1, topo + 0.6);
    return fechar();
  }

  if (forma === 'basilica') {
    const lista = paredes(x0, x1, z0 + 0.4, z1 - 1, chao, topo, 'arcos');
    relevoDaCaixa(obra, p, lista, x0, x1, z0 + 0.4, z1 - 1, chao, topo, false);
    const n = Math.round(p.w / 1.4);
    for (let k = 0; k <= n; k++) {
      const x = x0 + 0.3 + ((p.w - 0.6) * k) / n;
      obra.coluna(x, z1 - 0.3, frenteChao, topo, 0.2);
      // atrás também, mais finas (o pórtico dos fundos)
      obra.coluna(x, z0 + 0.15, Math.min(frenteChao, alturaDoChao(x, z0)), topo, 0.14);
    }
    obra.caixaDe(x0 - 0.05, topo, z1 - 1.2, x1 + 0.05, topo + 0.3, z1, escurecer(p.parede, 0.92));
    obra.caixaDe(x0 - 0.05, topo, z0, x1 + 0.05, topo + 0.3, z0 + 0.45, escurecer(p.parede, 0.92));
    degraus(obra, x0, x1, z1, frenteChao, 2);
    const t = telhadoDuasAguas(obra, p, x0, x1, z0, z1, topo + 0.3, 0.25);
    void t;
    return fechar();
  }

  if (forma === 'arquivo' || forma === 'observatorio') {
    (forma === 'arquivo' ? montarTabulario : montarObservatorioAntigo)(obra, p, x0, x1, z0, z1, chao, frenteChao, { degraus, cupula });
    return fechar();
  }

  if (forma === 'torre') {
    montarTorre(g, p, sprite, x0, x1, z0, z1, chao, frenteChao);
    return g;
  }

  // casa, loja, ínsula e termas
  const estilo: EstiloParede = forma === 'insula' ? 'insula' : forma === 'termas' ? 'termas' : 'casa';
  const lista = paredes(x0, x1, z0, z1, chao, topo, estilo);
  const jt = jeitoDoTelhado(p);
  relevoDaCaixa(obra, p, lista, x0, x1, z0, z1, chao, topo, jt !== 'duasAguas' && jt !== 'quatroAguas');
  if (forma === 'termas') {
    // a laje baixa e a cúpula no meio
    obra.caixa((x0 + x1) / 2, topo + 0.15, (z0 + z1) / 2, p.w + 0.3, 0.3, p.h + 0.3, escurecer(p.parede, 0.9));
    cupula(obra, p, (x0 + x1) / 2, topo + 0.3, (z0 + z1) / 2, Math.min(p.w, p.h) * 0.34);
    return fechar();
  }
  if (jt === 'terraco') {
    terraco(obra, p, x0, x1, z0, z1, topo, forma === 'insula');
    if (FORNO.has(p.jeito)) chamine(obra, x0 + p.w * 0.7, z0 + 0.6, topo + 0.3, topo + 1.6);
    return fechar();
  }
  const t = jt === 'quatroAguas' ? telhadoQuatroAguas(obra, p, x0, x1, z0, z1, topo) : telhadoDuasAguas(obra, p, x0, x1, z0, z1, topo);
  calhaECano(obra, x0, x1, z0, t.beiraY, p.w >= 8);
  const s = sorteio(sementeDe(p) + 3);
  if (FORNO.has(p.jeito) || s() < 0.25) {
    const cx = x0 + p.w * (0.2 + s() * 0.6);
    chamine(obra, cx, t.meio - Math.min(0.6, (z1 - z0) * 0.12), topo, t.cume + 0.55);
  }
  return fechar();
}
