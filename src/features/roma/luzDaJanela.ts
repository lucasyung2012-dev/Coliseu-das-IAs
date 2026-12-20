import * as THREE from 'three';
import { SALA, type SalaRoma } from '@/game/roma/romaNova';

/**
 * A LUZ DA JANELA (20/12/2026, segunda parte da luz): dentro das casas, de dia, um facho de sol entra pela janela e
 * deita no chão. A casa por dentro não tinha janela nenhuma, então as janelas ficam nas paredes de FORA da sala (a
 * parede que do outro lado não tem mais nada), em parede reta, longe das portas, com chão livre na frente e longe
 * umas das outras (poucas: uma para cada ~28 quadradinhos de chão, de 1 a 4).
 *
 * O facho muda com a hora: de manhã dourado e comprido (o sol baixo, vindo do leste), no meio do dia branco e curto,
 * no fim da tarde laranja e comprido de novo (vindo do oeste); de noite, só um azul fraco da lua.
 */

export interface JanelaDaSala {
  /** O meio da janela, na face de dentro da parede (no chão). */
  x: number;
  z: number;
  /** Para dentro da sala (a normal da parede, virada para o chão). */
  nx: number;
  nz: number;
  /** O quadradinho de parede onde ela fica. */
  px: number;
  py: number;
}

const anda = (v: number | undefined) => v === SALA.PISO || v === SALA.TAPETE;

/** As janelas da sala (sempre as mesmas para a mesma sala). */
export function janelasDaSala(sala: SalaRoma): JanelaDaSala[] {
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? undefined : sala.grade[y * sala.w + x]);
  const fora = (x: number, y: number) => {
    const v = t(x, y);
    return v === undefined || v === SALA.NADA;
  };
  const noJardim = (x: number, y: number) => (sala.aoArLivre ?? []).some((a) => x >= a.x0 - 1 && x <= a.x1 + 1 && y >= a.y0 - 1 && y <= a.y1 + 1);
  let chao = 0;
  for (let i = 0; i < sala.grade.length; i++) if (anda(sala.grade[i])) chao++;
  const quer = Math.max(1, Math.min(4, Math.round(chao / 28)));
  // por lado (para dentro): a parede do fundo (a câmera começa olhando para ela), a do leste, a do oeste e a da frente
  const lados = [[0, 1], [-1, 0], [1, 0], [0, -1]] as const;
  const porLado: JanelaDaSala[][] = lados.map(() => []);
  lados.forEach(([dx, dy], li) => {
    for (let y = 0; y < sala.h; y++)
      for (let x = 0; x < sala.w; x++) {
        if (t(x, y) !== SALA.PAREDE || !anda(t(x + dx, y + dy)) || !fora(x - dx, y - dy)) continue;
        // parede reta: parede dos dois lados, e chão livre na frente dos dois vizinhos também (nada de canto)
        const [lx, ly] = dx ? [0, 1] : [1, 0];
        if (t(x + lx, y + ly) !== SALA.PAREDE || t(x - lx, y - ly) !== SALA.PAREDE) continue;
        if (!anda(t(x + lx + dx, y + ly + dy)) || !anda(t(x - lx + dx, y - ly + dy))) continue;
        if (noJardim(x + dx, y + dy)) continue;
        let saida = false;
        for (let j = -2; j <= 2 && !saida; j++) for (let i = -2; i <= 2 && !saida; i++) saida = t(x + i, y + j) === SALA.SAIDA;
        if (saida) continue;
        // nenhum móvel encostado ali (a estante, o armário)
        if (sala.moveis.some((m) => {
          const w = (m as { w?: number }).w ?? 1;
          const h = (m as { h?: number }).h ?? 1;
          // a distância do chão da frente da janela até a pegada do móvel
          const cx = x + dx + 0.5;
          const cy = y + dy + 0.5;
          const ddx = Math.max(m.x - cx, 0, cx - (m.x + w));
          const ddy = Math.max(m.y - cy, 0, cy - (m.y + h));
          return Math.hypot(ddx, ddy) < 1.1;
        })) continue;
        porLado[li]!.push({ x: x + 0.5 + dx * 0.5, z: y + 0.5 + dy * 0.5, nx: dx, nz: dy, px: x, py: y });
      }
  });
  // uma de cada lado por vez (assim o sol da manhã e o da tarde entram), sempre longe das que já tem; em cada lado,
  // a do meio primeiro (a janela no meio da parede)
  for (const l of porLado) {
    const mx = l.reduce((s, j) => s + j.x, 0) / Math.max(1, l.length);
    const mz = l.reduce((s, j) => s + j.z, 0) / Math.max(1, l.length);
    l.sort((a, b) => Math.hypot(a.x - mx, a.z - mz) - Math.hypot(b.x - mx, b.z - mz) || a.px - b.px || a.py - b.py);
  }
  const res: JanelaDaSala[] = [];
  const longe = (j: JanelaDaSala) => res.every((o) => Math.hypot(o.x - j.x, o.z - j.z) >= 4);
  for (let volta = 0; res.length < quer && volta < 8; volta++)
    for (const l of porLado) {
      if (res.length >= quer) break;
      const j = l.find(longe);
      if (j) res.push(j);
    }
  return res;
}

const COR_MANHA = new THREE.Color('#ffc878');
const COR_MEIO = new THREE.Color('#fff4e0');
const COR_TARDE = new THREE.Color('#ff8a40');
const COR_LUA = new THREE.Color('#7c8cd0');

/** O facho de uma janela nesta fração do dia: a cor, a força, os quatro cantos no chão e o meio. */
export interface Facho {
  cor: THREE.Color;
  forca: number;
  cantos: [number, number][];
  cx: number;
  cz: number;
  raio: number;
}

/**
 * O facho da janela `j` na fração `f` do dia (o sol anda de 0 a 2/3). O sol "anda" do leste para o oeste: de manhã
 * a luz corre para o oeste (entra pelas janelas do leste), de tarde para o leste. Mais baixo, mais comprido.
 * `lua`: o quanto é noite (0 a 1) para o azul fraco.
 */
export function fachoDaJanela(j: Pick<JanelaDaSala, 'x' | 'z' | 'nx' | 'nz'>, f: number, lua = 1): Facho {
  const g = ((f % 1) + 1) % 1;
  const ux = -j.nz;
  const uz = j.nx;
  const meia = 0.55;
  if (g >= 2 / 3) {
    // de noite: um retângulo azul fraquinho bem na frente da janela
    const L = 1.3;
    const cantos: [number, number][] = [
      [j.x - ux * meia, j.z - uz * meia],
      [j.x + ux * meia, j.z + uz * meia],
      [j.x + ux * meia + j.nx * L, j.z + uz * meia + j.nz * L],
      [j.x - ux * meia + j.nx * L, j.z - uz * meia + j.nz * L],
    ];
    return { cor: COR_LUA.clone(), forca: 0.09 * lua, cantos, cx: j.x + j.nx * L * 0.5, cz: j.z + j.nz * L * 0.5, raio: 1.6 };
  }
  const q = g / (2 / 3);
  const sol = Math.sin(Math.PI * q);
  // para onde a luz corre, no chão
  const tx = -1 + 2 * q;
  const tz = 0.35;
  const alinh = tx * j.nx + tz * j.nz;
  const lado = tx * ux + tz * uz;
  const L = 0.7 + (1 - sol) * 2.2;
  const desvio = Math.max(-1.2, Math.min(1.2, lado * L * 0.6));
  const cor = q < 0.5 ? COR_MANHA.clone().lerp(COR_MEIO, q / 0.5) : COR_MEIO.clone().lerp(COR_TARDE, (q - 0.5) / 0.5);
  // a luz do céu entra por qualquer janela; o sol direto, só pela janela virada para ele
  const forca = 0.16 + 0.32 * Math.max(0, alinh) * (0.45 + 0.55 * Math.max(sol, 0.3));
  const fx = j.nx * L + ux * desvio;
  const fz = j.nz * L + uz * desvio;
  const cantos: [number, number][] = [
    [j.x - ux * meia, j.z - uz * meia],
    [j.x + ux * meia, j.z + uz * meia],
    [j.x + ux * meia + fx, j.z + uz * meia + fz],
    [j.x - ux * meia + fx, j.z - uz * meia + fz],
  ];
  return { cor, forca, cantos, cx: j.x + fx * 0.5, cz: j.z + fz * 0.5, raio: 1.2 + L * 0.5 };
}

/** A cor do vidro da janela vista de dentro (o céu lá fora) na fração `f` do dia. */
export function corDoVidro(f: number, saida = new THREE.Color()): THREE.Color {
  const g = ((f % 1) + 1) % 1;
  if (g < 0.04) return saida.set('#f0b888');
  if (g < 0.55) return saida.set('#e4f2ff');
  if (g < 0.66) return saida.set('#ffb070');
  if (g < 0.72) return saida.set('#6a5a9a');
  return saida.set('#2a3462');
}
