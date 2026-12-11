import { baseDe, CIMA, FACHADA, LARGURA, ALTURA, topoDe, type Predio, type Roma } from '@/game/roma/romaNova';
import { alturaDaCumeeira, formaDe, telhadoPlano } from './predios3d';
import { alturaDoChao } from './relevo';

/**
 * OS TELHADOS EM 3D (07/12/2026, o Lucas: "não vai ser mais 2D, é só 3D agora"). No mapa, o andar de
 * cima é desenhado como no 2D: o telhado de cada casa ocupa as linhas de cima do desenho dela (de topoDe
 * até a fachada). No 3D a casa é uma caixa no chão de verdade (de p.y até baseDe), com o telhado de duas
 * águas lá no alto. Aqui um ponto do andar de cima vira um ponto do 3D: a linha do mapa é esticada para
 * caber em cima da caixa, e a altura é a do telhado naquele lugar (sobe até a cumeeira e desce do outro
 * lado). As tábuas entre dois telhados ficam na altura das beiradas; o canal em cima do aqueduto, na
 * altura dos arcos.
 */

/** A altura do canal em cima dos arcos do aqueduto (acima do chão). */
const ALTO_DO_CANAL = 3.2;

/** As contas do 3D de um prédio (as mesmas de predios3d.ts). */
function caixa(p: Predio) {
  const forma = formaDe(p);
  const x0 = p.x;
  const x1 = p.x + p.w;
  const z0 = p.y;
  const z1 = baseDe(p);
  const frenteChao = Math.max(alturaDoChao(x0, z1), alturaDoChao(x1, z1));
  const alto = Math.max(FACHADA, p.alto) + (forma === 'insula' ? 1.2 : 0);
  let topo = frenteChao + alto;
  if (forma === 'basilica') topo += 0.3;
  // (10/12) o terraço chato (ínsulas, lavanderia...) também: a mesma conta de predios3d.ts
  const plano = telhadoPlano(p) || forma === 'torre';
  return { x0, x1, z0, z1, topo: plano ? topo + 0.3 : topo, plano };
}

/** A altura do telhado de duas águas num ponto em cima da caixa. */
function superficie(p: Predio, z: number) {
  const c = caixa(p);
  if (c.plano) return c.topo;
  const cume = alturaDaCumeeira(c.topo, c.z0, c.z1);
  const meio = (c.z0 + c.z1) / 2;
  const f = Math.max(0, 1 - Math.abs(z - meio) / ((c.z1 - c.z0) / 2));
  return c.topo + (cume - c.topo) * f;
}

/** O prédio de telhado andável cujo telhado (no desenho do mapa) cobre este ponto. */
function predioDoTelhado(ro: Roma, x: number, y: number): Predio | undefined {
  return ro.predios.find((p) => p.andavel && x >= p.x && x < p.x + p.w && y >= topoDe(p) && y < baseDe(p) - FACHADA);
}

/** Leva a linha do mapa (no andar de cima) para a linha do 3D, em cima da caixa do prédio. */
function linha3D(p: Predio, y: number) {
  const de0 = topoDe(p);
  const de1 = baseDe(p) - FACHADA;
  const f = Math.max(0, Math.min(1, (y - de0) / Math.max(1, de1 - de0)));
  return p.y + 0.15 + f * (p.h - 0.3);
}

/** Onde um ponto do andar de cima fica no 3D: a linha (z) e a altura. */
export function noTelhado(ro: Roma, x: number, y: number): { z: number; alt: number } {
  const p = predioDoTelhado(ro, x, y);
  if (p) {
    const z = linha3D(p, y);
    return { z, alt: superficie(p, z) };
  }
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const t = xi >= 0 && yi >= 0 && xi < LARGURA && yi < ALTURA ? ro.grades.telhado[yi * LARGURA + xi] : CIMA.VAZIO;
  if (t === CIMA.CANAL) return { z: y + 2.2, alt: alturaDoChao(x, y + 2.2) + ALTO_DO_CANAL };
  // as tábuas entre dois telhados: na altura das beiradas dos prédios dos lados
  const lados: Predio[] = [];
  for (let d = 1; d <= 4 && lados.length < 2; d++)
    for (const dx of [-d, d]) {
      const q = predioDoTelhado(ro, x + dx, y);
      if (q && !lados.includes(q)) lados.push(q);
    }
  if (lados.length) {
    const z = lados.reduce((s, q) => s + linha3D(q, y), 0) / lados.length;
    return { z, alt: lados.reduce((s, q) => s + caixa(q).topo, 0) / lados.length };
  }
  return { z: y, alt: alturaDoChao(x, y) };
}
