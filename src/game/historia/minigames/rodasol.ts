/**
 * A RODA DE SOL (Cap. 4 do Helios, o aqueduto; novo em 03/12/2026).
 * A comporta da frente só abre com a roda de sol girando, e a roda só gira com luz batendo nos baldes dela.
 * O sol anda pelo céu de verdade (de manhã baixo à esquerda, de tarde baixo à direita) e o Helios mira os
 * espelhos AO VIVO: o espelho grande do chão (do lado dele) e o espelho do alto do pilar.
 *  - O pilar e o monte de pedras ficam entre o espelho do chão e a roda: dali a luz não chega direto.
 *    Ela precisa "dar a volta": chão -> espelho do pilar -> roda.
 *  - Cada espelho só pega sol em parte do dia: o do chão fica na sombra do arco de manhã e do pilar de
 *    tarde; o do pilar fica embaixo de uma laje, então ao meio-dia ele fica na sombra.
 *    Manhã: só o do pilar pega sol (direto na roda). Meio-dia: só o do chão (dando a volta pelo pilar).
 *    Tarde: de novo o do pilar, com o sol mais rápido e mais nuvens.
 *  - O sol anda o tempo todo: o reflexo escorrega e precisa ser corrigido. Nuvem na frente do sol: sem luz.
 *  - A roda acelera com luz e desacelera sem; a comporta sobe enquanto a roda gira. Pôr do sol: perdeu.
 */

export interface Ponto {
  x: number;
  y: number;
}
export interface Espelho {
  x: number;
  y: number;
  L: number; // comprimento
  ang: number; // para onde a face espelhada aponta (radianos; 0 = direita, -pi/2 = cima)
  alvo: number; // o ângulo que o jogador pediu (o espelho gira até ele)
}
export interface Caixa {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface Nuvem {
  t0: number;
  dur: number;
}
export type Aviso = 'acendeu' | 'apagou' | 'nuvem' | 'abriu' | 'acabou';
export interface Jogo {
  t: number;
  sol: number; // 0 a 1: o caminho do sol no céu
  espelhos: [Espelho, Espelho]; // 0 = o do chão (do Helios), 1 = o do pilar
  ativo: 0 | 1;
  giro: number; // 0 a 1: a velocidade da roda
  angRoda: number; // só para desenhar
  comporta: number; // 0 a 1
  nuvens: Nuvem[];
  vel: [number, number, number]; // a velocidade do sol em cada parte do dia
  acesa: boolean;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export const LARGURA = 320;
export const ALTURA = 180;
export const RODA = { x: 272, y: 104, r: 24 };
export const CHAO = 160;
/** O que bloqueia a luz: o muro da esquerda, o pilar do espelho, o monte de pedras, o canal do aqueduto. */
export const PAREDES: Caixa[] = [
  { x0: 26, y0: 96, x1: 72, y1: 104 }, // o arco quebrado por cima do Helios (sombra da manhã no espelho do chão)
  { x0: 26, y0: 104, x1: 34, y1: 180 }, // a coluna que segura o arco
  { x0: 166, y0: 80, x1: 184, y1: 180 }, // o pilar
  { x0: 186, y0: 128, x1: 232, y1: 180 }, // o monte de pedras
  { x0: 158, y0: 52, x1: 178, y1: 58 }, // a laje por cima do espelho do pilar (sombra do meio-dia nele)
];
export const GIRO_SOBE = 0.7;
export const GIRO_DESCE = 0.35;
export const PRECISA = 52; // segundos de roda girando no máximo para abrir
export const ROT_MAX = (300 * Math.PI) / 180; // o espelho gira no máximo isso por segundo
export const ROT_TECLA = (55 * Math.PI) / 180;

function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}

export function novoJogo(semente?: number): Jogo {
  let s = (semente ?? Math.floor(Math.random() * 1e9)) >>> 0;
  const r = () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
  // o sol leva ~ 15 s de manhã, ~ 38 s no meio do dia (parece parar lá no alto) e ~ 17 s à tarde
  const j = () => 0.92 + r() * 0.16;
  const vel: [number, number, number] = [0.3 / (18 * j()), 0.27 / (46 * j()), 0.43 / (20 * j())];
  const nuvens: Nuvem[] = [];
  let tn = 12 + r() * 6;
  while (tn < 80) {
    nuvens.push({ t0: tn, dur: 2.4 + r() * 1.4 });
    tn += 10 + r() * 9;
  }
  return {
    t: 0,
    sol: 0.04 + 0.02 * r(),
    espelhos: [
      { x: 74, y: 148, L: 28, ang: -Math.PI / 2 + 0.5, alvo: -Math.PI / 2 + 0.5 },
      { x: 175, y: 64, L: 30, ang: Math.PI / 2 - 0.3, alvo: Math.PI / 2 - 0.3 },
    ],
    ativo: 1,
    giro: 0,
    angRoda: 0,
    comporta: 0,
    nuvens,
    vel,
    acesa: false,
    avisos: [],
    fim: null,
  };
}

/** Onde está o sol (no céu do desenho). sol = 0: baixo à esquerda; 1: baixo à direita (pôr do sol). */
export function posSol(sol: number): Ponto {
  const th = Math.PI * (0.89 - 0.78 * sol);
  return { x: 160 + 150 * Math.cos(th), y: 150 - 124 * Math.sin(th) };
}
export const parteDoDia = (sol: number): 0 | 1 | 2 => (sol < 0.3 ? 0 : sol < 0.57 ? 1 : 2);
export function solCoberto(j: Pick<Jogo, 'nuvens'>, t: number) {
  return j.nuvens.some((n) => t >= n.t0 && t < n.t0 + n.dur);
}

const normal = (e: Espelho): Ponto => ({ x: Math.cos(e.ang), y: Math.sin(e.ang) });
export function pontas(e: Espelho): [Ponto, Ponto] {
  const n = normal(e);
  const tx = -n.y * (e.L / 2);
  const ty = n.x * (e.L / 2);
  return [
    { x: e.x - tx, y: e.y - ty },
    { x: e.x + tx, y: e.y + ty },
  ];
}

/** Onde o raio (o + d*t) bate numa caixa (t > 0), ou Infinity. */
function bateCaixa(o: Ponto, d: Ponto, c: Caixa) {
  let t0 = 1e-6;
  let t1 = Infinity;
  for (const [oo, dd, a, b] of [
    [o.x, d.x, c.x0, c.x1],
    [o.y, d.y, c.y0, c.y1],
  ] as const) {
    if (Math.abs(dd) < 1e-9) {
      if (oo < a || oo > b) return Infinity;
    } else {
      let ta = (a - oo) / dd;
      let tb = (b - oo) / dd;
      if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta);
      t1 = Math.min(t1, tb);
      if (t0 > t1) return Infinity;
    }
  }
  return t0;
}
function bateEspelho(o: Ponto, d: Ponto, e: Espelho) {
  const [a, b] = pontas(e);
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const den = d.x * ey - d.y * ex;
  if (Math.abs(den) < 1e-9) return Infinity;
  const t = ((a.x - o.x) * ey - (a.y - o.y) * ex) / den;
  const u = ((a.x - o.x) * d.y - (a.y - o.y) * d.x) / den;
  return t > 1e-6 && u >= -0.1 && u <= 1.1 ? t : Infinity; // um pouco de folga nas pontas
}
function bateRoda(o: Ponto, d: Ponto) {
  const fx = o.x - RODA.x;
  const fy = o.y - RODA.y;
  const b = fx * d.x + fy * d.y;
  const c = fx * fx + fy * fy - RODA.r * RODA.r;
  const h = b * b - c;
  if (h < 0) return Infinity;
  const t = -b - Math.sqrt(h);
  return t > 1e-6 ? t : Infinity;
}
const livre = (a: Ponto, b: Ponto) => {
  const d = { x: b.x - a.x, y: b.y - a.y };
  return PAREDES.every((c) => bateCaixa(a, d, c) >= 1 - 1e-6);
};

export interface Trecho {
  de: Ponto;
  ate: Ponto;
}
export interface Luz {
  /** Os espelhos que pegam sol (o raio do sol até eles). */
  sol: { espelho: 0 | 1; ok: boolean }[];
  trechos: Trecho[];
  /** Onde a luz acaba: na roda, numa parede, num espelho de costas ou fora da tela. */
  fim: { onde: 'roda' | 'parede' | 'costas' | 'fora'; p: Ponto }[];
  roda: boolean;
}

/** O caminho da luz agora: do sol para cada espelho que pega sol, e dali refletindo. */
export function luz(j: Pick<Jogo, 'sol' | 'espelhos' | 'nuvens' | 't'>): Luz {
  const out: Luz = { sol: [], trechos: [], fim: [], roda: false };
  if (solCoberto(j, j.t)) return out;
  const S = posSol(j.sol);
  j.espelhos.forEach((e, i) => {
    const n = normal(e);
    const d0 = { x: e.x - S.x, y: e.y - S.y };
    const ok = livre(S, e) && d0.x * n.x + d0.y * n.y < 0;
    out.sol.push({ espelho: i as 0 | 1, ok: livre(S, e) });
    if (!livre(S, e)) return;
    out.trechos.push({ de: S, ate: { x: e.x, y: e.y } });
    if (!ok) {
      out.fim.push({ onde: 'costas', p: { x: e.x, y: e.y } });
      return;
    }
    let o: Ponto = { x: e.x, y: e.y };
    const m = Math.hypot(d0.x, d0.y);
    let d = { x: d0.x / m, y: d0.y / m };
    let atual = i;
    for (let pulo = 0; pulo < 4; pulo++) {
      const nn = normal(j.espelhos[atual]!);
      const k = d.x * nn.x + d.y * nn.y;
      d = { x: d.x - 2 * k * nn.x, y: d.y - 2 * k * nn.y };
      let melhor = Infinity;
      let oque: 'parede' | 'roda' | number = 'parede';
      for (const c of PAREDES) {
        const t = bateCaixa(o, d, c);
        if (t < melhor) {
          melhor = t;
          oque = 'parede';
        }
      }
      const tr = bateRoda(o, d);
      if (tr < melhor) {
        melhor = tr;
        oque = 'roda';
      }
      j.espelhos.forEach((outro, q) => {
        if (q === atual) return;
        const t = bateEspelho(o, d, outro);
        if (t < melhor) {
          melhor = t;
          oque = q;
        }
      });
      const fimT = melhor === Infinity ? 600 : melhor;
      const p = { x: o.x + d.x * fimT, y: o.y + d.y * fimT };
      out.trechos.push({ de: o, ate: p });
      if (melhor === Infinity) {
        out.fim.push({ onde: 'fora', p });
        return;
      }
      if (oque === 'roda') {
        out.fim.push({ onde: 'roda', p });
        out.roda = true;
        return;
      }
      if (oque === 'parede') {
        out.fim.push({ onde: 'parede', p });
        return;
      }
      const outro = j.espelhos[oque as number]!;
      const no = normal(outro);
      if (d.x * no.x + d.y * no.y >= 0) {
        out.fim.push({ onde: 'costas', p });
        return;
      }
      o = p;
      atual = oque as number;
    }
  });
  return out;
}

export interface Entrada {
  /** O ângulo pedido (pelo dedo) para um espelho. */
  mirar?: { espelho: 0 | 1; ang: number };
  /** Girar o espelho ativo pelas teclas (-1, 0, 1). */
  girar?: -1 | 0 | 1;
  trocar?: boolean;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  j.sol = Math.min(1, j.sol + j.vel[parteDoDia(j.sol)] * dt);
  if (ent.trocar) j.ativo = j.ativo === 0 ? 1 : 0;
  const esp = j.espelhos.map((e) => ({ ...e })) as [Espelho, Espelho];
  if (ent.mirar) {
    esp[ent.mirar.espelho].alvo = ent.mirar.ang;
    j.ativo = ent.mirar.espelho;
  }
  if (ent.girar) esp[j.ativo].alvo = esp[j.ativo].ang + ent.girar * ROT_TECLA * dt;
  for (const e of esp) {
    let d = e.alvo - e.ang;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const m = ROT_MAX * dt;
    e.ang += Math.abs(d) <= m ? d : Math.sign(d) * m;
    e.alvo = e.ang + (Math.abs(d) <= m ? 0 : d - Math.sign(d) * m);
  }
  j.espelhos = esp;
  const l = luz(j);
  if (solCoberto(j, j.t) && !solCoberto(j0, j0.t)) avisar('nuvem');
  if (l.roda && !j0.acesa) avisar('acendeu');
  if (!l.roda && j0.acesa) avisar('apagou');
  j.acesa = l.roda;
  j.giro = Math.max(0, Math.min(1, j.giro + (l.roda ? GIRO_SOBE : -GIRO_DESCE) * dt));
  j.angRoda += j.giro * dt * 5;
  j.comporta = Math.max(0, Math.min(1, j.comporta + (j.giro * dt) / PRECISA));
  if (j.comporta >= 1) {
    j.fim = 'ganhou';
    avisar('abriu');
  } else if (j.sol >= 1) {
    j.fim = 'perdeu';
    avisar('acabou');
  }
  return j;
}
