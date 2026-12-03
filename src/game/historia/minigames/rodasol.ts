/**
 * A RODA DE SOL (Cap. 4 do Helios, o aqueduto; novo em 03/12/2026; de noite desde a rodada 4).
 * A comporta da frente só abre com a roda de sol girando, e a roda só gira com luz batendo nos baldes dela.
 * A viagem é de madrugada: sol ainda não tem, mas luar é luz do sol refletida, e serve. A LUA anda pelo
 * céu (nasce baixa à esquerda e se põe baixa à direita) e o Helios mira os espelhos AO VIVO: o espelho
 * grande do chão (do lado dele) e o espelho do alto do pilar.
 *  - O pilar e o monte de pedras ficam entre o espelho do chão e a roda: dali a luz não chega direto.
 *    Ela precisa "dar a volta": chão -> espelho do pilar -> roda.
 *  - Cada espelho só pega luar em parte da noite: o do chão fica na sombra do arco no começo e do pilar
 *    no fim; o do pilar fica embaixo de uma laje, então com a lua lá no alto ele fica na sombra.
 *    Parte 1 (lua baixa): só o do pilar pega luar (direto na roda). Parte 2 (lua alta): só o do chão
 *    (dando a volta pelo pilar). Parte 3 (lua descendo): de novo o do pilar, com a lua mais rápida.
 *  - A comporta tem três marcas, uma por parte da noite. Se a lua passa para a próxima parte antes de a
 *    comporta chegar na marca, perdeu, e a tentativa nova começa do começo DESSA parte (o ponto de volta).
 *    A comporta para na marca da parte; chegou nela antes, a lua corre até a próxima parte (sem espera).
 *  - A lua anda o tempo todo: o reflexo escorrega e precisa ser corrigido. Nuvem na frente da lua: sem
 *    luz, mas o raio que a lua mandaria continua à vista (apagadinho). Quem mantém a mira durante a nuvem
 *    deixa a roda rodando no embalo; quem larga, perde o embalo.
 *  - A roda acelera com luz e desacelera sem; a comporta sobe enquanto a roda gira.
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
export type Parte = 0 | 1 | 2;
export type Aviso =
  | "acendeu"
  | "apagou"
  | "nuvem"
  | "marca"
  | "parte"
  | "abriu"
  | "acabou";
export interface Jogo {
  t: number;
  lua: number; // 0 a 1: o caminho da lua no céu
  parte: Parte; // a parte da noite em que está
  inicio: { parte: Parte; comporta: number }; // de onde esta tentativa começou (o ponto de volta)
  espelhos: [Espelho, Espelho]; // 0 = o do chão (do Helios), 1 = o do pilar
  ativo: 0 | 1;
  giro: number; // 0 a 1: a velocidade da roda
  angRoda: number; // só para desenhar
  comporta: number; // 0 a 1
  nuvens: Nuvem[];
  vel: [number, number, number]; // a velocidade da lua em cada parte da noite
  acesa: boolean;
  avisos: { tipo: Aviso; t: number }[];
  fim: "ganhou" | "perdeu" | null;
  /** Em que parte da noite faltou luz (quando perdeu). */
  falhou: Parte | null;
}

export const LARGURA = 320;
export const ALTURA = 180;
/** r: o desenho da roda; alvo: até onde vale acertar (os baldes ficam na beirada). */
export const RODA = { x: 272, y: 104, r: 24, alvo: 30 };
export const CHAO = 160;
/** O que bloqueia a luz: o muro da esquerda, o pilar do espelho, o monte de pedras, o canal do aqueduto. */
export const PAREDES: Caixa[] = [
  { x0: 26, y0: 96, x1: 72, y1: 104 }, // o arco quebrado por cima do Helios (sombra no espelho do chão no começo)
  { x0: 26, y0: 104, x1: 34, y1: 180 }, // a coluna que segura o arco
  { x0: 166, y0: 86, x1: 184, y1: 180 }, // o pilar
  { x0: 186, y0: 128, x1: 232, y1: 180 }, // o monte de pedras
  { x0: 158, y0: 52, x1: 178, y1: 58 }, // a laje por cima do espelho do pilar (sombra com a lua alta)
];
export const GIRO_SOBE = 0.8;
export const GIRO_DESCE = 0.35;
/** Sem luz por causa da nuvem, mas com a mira certa: a roda vai no embalo, quase sem perder. */
export const GIRO_EMBALO = 0.06;
export const PRECISA = 33; // segundos de roda girando no máximo para abrir a comporta inteira
/** As marcas da comporta: onde ela tem que estar no fim de cada parte da noite. */
export const MARCAS: [number, number, number] = [1 / 3, 2 / 3, 1];
/** Onde cada parte da noite começa (no caminho da lua). */
export const COMECO: [number, number, number] = [0.04, 0.335, 0.565];
export const ROT_MAX = (300 * Math.PI) / 180; // o espelho gira no máximo isso por segundo
export const ROT_TECLA = (55 * Math.PI) / 180;
/** Quanto dura cada parte da noite (segundos, antes do sorteio de +-8%). */
export const DURA: [number, number, number] = [24, 30, 24];
/** Comporta já na marca desta parte: a lua corre (sem tempo morto) até a próxima parte. */
export const CORRE = 5;

function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}

/**
 * Uma tentativa nova. `desde`: o ponto de volta (a parte da noite e a comporta de quando ela começou);
 * sem ele, começa do começo da noite.
 */
export function novoJogo(
  semente?: number,
  desde?: { parte: Parte; comporta: number },
): Jogo {
  let s = (semente ?? Math.floor(Math.random() * 1e9)) >>> 0;
  const r = () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
  const parte: Parte = desde?.parte ?? 0;
  const j = () => 0.92 + r() * 0.16;
  const vel: [number, number, number] = [
    (COMECO[1] - COMECO[0]) / (DURA[0] * j()),
    (COMECO[2] - COMECO[1]) / (DURA[1] * j()),
    (1 - COMECO[2]) / (DURA[2] * j()),
  ];
  const nuvens: Nuvem[] = [];
  let tn = (parte === 0 ? 10 : 6) + r() * 4;
  while (tn < 90) {
    nuvens.push({ t0: tn, dur: 2.2 + r() * 1.0 });
    tn += 9 + r() * 6;
  }
  return {
    t: 0,
    lua: parte === 0 ? COMECO[0] + 0.02 * r() : COMECO[parte],
    parte,
    inicio: { parte, comporta: desde?.comporta ?? 0 },
    espelhos: [
      {
        x: 74,
        y: 148,
        L: 30,
        ang: -Math.PI / 2 + 0.5,
        alvo: -Math.PI / 2 + 0.5,
      },
      {
        x: 175,
        y: 64,
        L: 46,
        ang: -Math.PI / 2 - 0.7,
        alvo: -Math.PI / 2 - 0.7,
      },
    ],
    ativo: parte === 1 ? 0 : 1,
    giro: 0,
    angRoda: 0,
    comporta: desde?.comporta ?? 0,
    nuvens,
    vel,
    acesa: false,
    avisos: [],
    fim: null,
    falhou: null,
  };
}

/** Onde está a lua (no céu do desenho). lua = 0: baixa à esquerda; 1: baixa à direita (se pondo). */
export function posLua(lua: number): Ponto {
  const th = Math.PI * (0.89 - 0.78 * lua);
  return { x: 160 + 150 * Math.cos(th), y: 150 - 124 * Math.sin(th) };
}
export const parteDaNoite = (lua: number): Parte =>
  lua < COMECO[1] ? 0 : lua < COMECO[2] ? 1 : 2;
export function luaCoberta(j: Pick<Jogo, "nuvens">, t: number) {
  return j.nuvens.some((n) => t >= n.t0 && t < n.t0 + n.dur);
}

const normal = (e: Espelho): Ponto => ({
  x: Math.cos(e.ang),
  y: Math.sin(e.ang),
});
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
  const c = fx * fx + fy * fy - RODA.alvo * RODA.alvo;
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
  /** Os espelhos que pegam luar (o raio da lua até eles). */
  luar: { espelho: 0 | 1; ok: boolean }[];
  trechos: Trecho[];
  /** Onde a luz acaba: na roda, numa parede, num espelho de costas ou fora da tela. */
  fim: { onde: "roda" | "parede" | "costas" | "fora"; p: Ponto }[];
  roda: boolean;
}

/**
 * O caminho da luz agora: da lua para cada espelho que pega luar, e dali refletindo.
 * `atravesNuvem`: o caminho que a luz faria se a nuvem não estivesse na frente (o raio apagadinho).
 */
export function luz(
  j: Pick<Jogo, "lua" | "espelhos" | "nuvens" | "t">,
  atravesNuvem = false,
): Luz {
  const out: Luz = { luar: [], trechos: [], fim: [], roda: false };
  if (!atravesNuvem && luaCoberta(j, j.t)) return out;
  const S = posLua(j.lua);
  j.espelhos.forEach((e, i) => {
    const n = normal(e);
    const d0 = { x: e.x - S.x, y: e.y - S.y };
    const ok = livre(S, e) && d0.x * n.x + d0.y * n.y < 0;
    out.luar.push({ espelho: i as 0 | 1, ok: livre(S, e) });
    if (!livre(S, e)) return;
    out.trechos.push({ de: S, ate: { x: e.x, y: e.y } });
    if (!ok) {
      out.fim.push({ onde: "costas", p: { x: e.x, y: e.y } });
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
      let oque: "parede" | "roda" | number = "parede";
      for (const c of PAREDES) {
        const t = bateCaixa(o, d, c);
        if (t < melhor) {
          melhor = t;
          oque = "parede";
        }
      }
      const tr = bateRoda(o, d);
      if (tr < melhor) {
        melhor = tr;
        oque = "roda";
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
        out.fim.push({ onde: "fora", p });
        return;
      }
      if (oque === "roda") {
        out.fim.push({ onde: "roda", p });
        out.roda = true;
        return;
      }
      if (oque === "parede") {
        out.fim.push({ onde: "parede", p });
        return;
      }
      const outro = j.espelhos[oque as number]!;
      const no = normal(outro);
      if (d.x * no.x + d.y * no.y >= 0) {
        out.fim.push({ onde: "costas", p });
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
  const j: Jogo = {
    ...j0,
    t: j0.t + dt,
    avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5),
  };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const naMarca = j0.parte < 2 && j0.comporta >= MARCAS[j0.parte] - 1e-9;
  j.lua = Math.min(
    1,
    j.lua + j.vel[parteDaNoite(j.lua)] * dt * (naMarca ? CORRE : 1),
  );
  if (ent.trocar) j.ativo = j.ativo === 0 ? 1 : 0;
  const esp = j.espelhos.map((e) => ({ ...e })) as [Espelho, Espelho];
  if (ent.mirar) {
    esp[ent.mirar.espelho].alvo = ent.mirar.ang;
    j.ativo = ent.mirar.espelho;
  }
  if (ent.girar)
    esp[j.ativo].alvo = esp[j.ativo].ang + ent.girar * ROT_TECLA * dt;
  for (const e of esp) {
    let d = e.alvo - e.ang;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const m = ROT_MAX * dt;
    e.ang += Math.abs(d) <= m ? d : Math.sign(d) * m;
    e.alvo = e.ang + (Math.abs(d) <= m ? 0 : d - Math.sign(d) * m);
  }
  j.espelhos = esp;
  const coberta = luaCoberta(j, j.t);
  const l = luz(j);
  if (coberta && !luaCoberta(j0, j0.t)) avisar("nuvem");
  if (l.roda && !j0.acesa) avisar("acendeu");
  if (!l.roda && j0.acesa && !coberta) avisar("apagou");
  j.acesa = l.roda;
  const embalo = coberta && luz(j, true).roda;
  j.giro = Math.max(
    0,
    Math.min(
      1,
      j.giro + (l.roda ? GIRO_SOBE : embalo ? -GIRO_EMBALO : -GIRO_DESCE) * dt,
    ),
  );
  j.angRoda += j.giro * dt * 5;
  // a comporta para na marca desta parte (a próxima marca é trabalho da próxima parte da noite)
  j.comporta = Math.max(
    0,
    Math.min(MARCAS[j.parte], j.comporta + (j.giro * dt) / PRECISA),
  );
  for (const m of [MARCAS[0], MARCAS[1]])
    if (j0.comporta < m && j.comporta >= m) avisar("marca");
  if (j.comporta >= 1) {
    j.fim = "ganhou";
    avisar("abriu");
    return j;
  }
  const p = parteDaNoite(j.lua);
  if (j.lua >= 1 || p > j.parte) {
    // a lua passou para a próxima parte da noite (ou se pôs): a comporta chegou na marca?
    if (j.comporta < MARCAS[j.parte] - 1e-9 || j.lua >= 1) {
      j.fim = "perdeu";
      j.falhou = j.parte;
      avisar("acabou");
    } else {
      j.parte = p;
      avisar("parte");
    }
  }
  return j;
}
