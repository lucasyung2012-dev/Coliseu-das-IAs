/**
 * AS SOMBRAS DAS CHAMINÉS (Cap. 2 do Helios, os telhados de noite; novo em 03/12/2026).
 * De lado: o Helios atravessa os telhados até a Lumen. A LUA anda pelo céu durante a noite inteira e as
 * sombras das chaminés andam junto com ela:
 *  - lua baixa à esquerda (começo): sombras compridas para a direita, quase emendadas;
 *  - lua no alto (meio): sombras curtinhas, só colado na chaminé;
 *  - lua baixa à direita (fim): sombras compridas para TRÁS (para a esquerda).
 * Quem está parado na ponta de uma sombra vê a sombra ir embora: é preciso andar junto com ela.
 * A lanterna vermelha do Caçador, lá da torre, varre os telhados: escolhe um lugar perto do Helios, vai
 * até lá e fica olhando um pouco. Na luz da lanterna, fora da sombra, o Helios é visto (perde um coração).
 * NUVENS: de vez em quando uma nuvem cobre a lua; fica tudo escuro e o Caçador não vê nada (dá para correr).
 * Se amanhecer antes de chegar, perdeu. Cada noite é diferente (chaminés, nuvens e a lanterna sorteadas).
 */

export const VIDAS = 4;
export const VEL = 1.8; // unidades por segundo (uma unidade = a largura de uma chaminé)
export const LARG_FEIXE = 2.6;
export const DUR_LUA = 58; // segundos da lua cruzar o céu (numa travessia normal dá para ver as três luas)
export const AMANHECE = 82; // o céu começa a clarear
export const DUR_NOITE = 100; // amanheceu: perdeu
export const EXPOSTO_MAX = 0.35; // segundos na luz até ser visto (parado)
export const EXPOSTO_ANDANDO = 0.2; // andando na luz, ele vê mais depressa
export const INVULNERAVEL = 1.2;
export const CHEGADA_NUVEM = 5; // segundos que a nuvem leva chegando até a lua
export const OLHADA = 0.8; // a lanterna parada olhando, no meio da varrida

export interface Chamine {
  x: number;
  w: number;
  h: number;
}
export interface Nuvem {
  t0: number;
  dur: number;
}
export interface Feixe {
  x: number;
  alvo: number;
  vel: number;
  pausa: number;
  /** Onde a lanterna vai parar para olhar, no meio desta varrida (ou null). */
  olhaEm: number | null;
}
export type Aviso = 'visto' | 'nuvem' | 'chegou' | 'amanhecendo' | 'acabou';
export interface Jogo {
  t: number;
  x: number;
  virado: 1 | -1;
  andando: boolean;
  chamines: Chamine[];
  fimX: number;
  nuvens: Nuvem[];
  feixe: Feixe;
  exposto: number;
  vidas: number;
  vistoEm: number;
  semente: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
  motivo: 'visto' | 'amanheceu' | null;
}

function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}
function sorteador(semente: number) {
  let s = semente >>> 0;
  return () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
}

export function novoJogo(semente?: number): Jogo {
  const s0 = (semente ?? Math.floor(Math.random() * 1e9)) >>> 0;
  const r = sorteador(s0);
  const chamines: Chamine[] = [];
  let x = 2.2;
  while (x < 55) {
    // no meio do caminho (lua alta) as chaminés ficam mais juntas: as sombras são curtas
    const meio = x > 18 && x < 44;
    chamines.push({ x, w: 0.9 + r() * 0.35, h: 1.25 + r() * 1.0 });
    x += meio ? 3.0 + r() * 1.5 : 4.3 + r() * 2.0;
  }
  const ult = chamines[chamines.length - 1]!;
  const fimX = ult.x + ult.w / 2 + 1.4; // a Lumen espera logo depois da última chaminé
  const nuvens: Nuvem[] = [];
  // a primeira nuvem só vem depois de um tempo: quem corre direto não ganha o escuro de presente
  let tn = 27 + r() * 5;
  while (tn < 80) {
    nuvens.push({ t0: tn, dur: 3 + r() * 1.2 });
    tn += 12 + r() * 5;
  }
  const c0 = chamines[0]!;
  return {
    t: 0,
    x: c0.x + c0.w / 2 + 1.2,
    virado: 1,
    andando: false,
    chamines,
    fimX,
    nuvens,
    feixe: { x: c0.x + 9, alvo: c0.x - 3, vel: 3.2, pausa: 2.5, olhaEm: null },
    exposto: 0,
    vidas: VIDAS,
    vistoEm: -9,
    semente: r() * 4294967296 >>> 0,
    avisos: [],
    fim: null,
    motivo: null,
  };
}

/** A altura da lua no céu (radianos): pouco mais de 0 = baixa à esquerda, pi/2 = no alto, quase pi = baixa à direita. */
export function elevacao(t: number) {
  const k = Math.max(0, Math.min(1, t / DUR_LUA));
  return ((26 + 128 * k) * Math.PI) / 180;
}
/** O trecho do telhado na sombra de uma chaminé, agora. */
export function sombra(c: Chamine, t: number): [number, number] {
  const e = elevacao(t);
  const L = (c.h * Math.cos(e)) / Math.sin(e);
  const a = c.x - c.w / 2 - 0.2;
  const b = c.x + c.w / 2 + 0.2;
  return L >= 0 ? [a, b + L] : [a + L, b];
}
/** Uma nuvem está na frente da lua? */
export function luaCoberta(j: Pick<Jogo, 'nuvens'>, t: number) {
  return j.nuvens.some((n) => t >= n.t0 && t < n.t0 + n.dur);
}
const MARGEM = 0.18;
export function naSombra(j: Pick<Jogo, 'chamines'>, x: number, t: number) {
  return j.chamines.some((c) => {
    const [a, b] = sombra(c, t);
    return x >= a + MARGEM && x <= b - MARGEM;
  });
}
export function escondido(j: Jogo, x = j.x, t = j.t) {
  return luaCoberta(j, t) || naSombra(j, x, t);
}
export function noFeixe(j: Jogo, x = j.x) {
  return Math.abs(x - j.feixe.x) < LARG_FEIXE / 2;
}
/** 0, 1 ou 2: quanto mais longe, mais esperta e rápida a lanterna. */
export function fase(j: Pick<Jogo, 'x' | 'fimX'>) {
  return j.x < j.fimX * 0.33 ? 0 : j.x < j.fimX * 0.66 ? 1 : 2;
}
export const invulneravel = (j: Jogo) => j.t - j.vistoEm < INVULNERAVEL;

function moverFeixe(j: Jogo, dt: number) {
  const f = { ...j.feixe };
  if (luaCoberta(j, j.t)) {
    j.feixe = f; // no escuro, a lanterna espera
    return;
  }
  if (f.pausa > 0) {
    // quem anda no claro chama atenção: a lanterna descansa menos
    f.pausa -= dt * (j.andando && !escondido(j) ? 1.5 : 1);
    // longe demais do Helios, a lanterna não espera: vem atrás dele
    if (Math.abs(f.x - j.x) > 8.5) f.pausa = Math.min(f.pausa, 0.2);
    j.feixe = f;
    return;
  }
  const d = f.alvo - f.x;
  const p = f.vel * dt;
  if (Math.abs(d) > p) {
    f.x += Math.sign(d) * p;
    // a olhada: no meio da varrida, a lanterna para um pouco perto do Helios
    if (f.olhaEm !== null && Math.sign(f.olhaEm - f.x) !== Math.sign(f.olhaEm - (f.x - Math.sign(d) * p))) {
      f.olhaEm = null;
      f.pausa = OLHADA;
    }
    j.feixe = f;
    return;
  }
  f.x = f.alvo;
  const ph = fase(j);
  let s = j.semente;
  const r = () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
  // chegou do outro lado: descansa longe (e, mais adiante, às vezes volta na hora)
  const volta = ph === 2 && r() < 0.2;
  f.pausa = volta ? 0.4 : [2.4, 1.8, 1.3][ph]! + r() * [1.2, 1.0, 0.9][ph]!;
  // a próxima varrida: passa por cima do Helios (de onde ele vai estar) e vai até o outro lado dele
  const lado = f.x > j.x ? -1 : 1;
  const dur = [2.4, 2.1, 1.9][ph]! * (0.9 + r() * 0.25);
  // quem está andando é previsto: a varrida passa bem onde ele vai estar
  const prev = j.x + (j.andando ? j.virado * VEL * dur * 0.95 : 0);
  f.alvo = Math.max(-3, Math.min(j.fimX + 3, prev + lado * (4 + r() * 2.5)));
  f.vel = Math.max([3.3, 3.9, 4.5][ph]!, Math.abs(f.alvo - f.x) / dur);
  f.olhaEm = ph >= 1 && r() < [0, 0.3, 0.35][ph]! ? j.x + (r() - 0.3) * 2.2 * lado : null;
  j.semente = s;
  j.feixe = f;
}

/** Um passo do jogo. `lado`: -1 (esquerda), 0 (parado) ou 1 (direita). */
export function passo(j0: Jogo, lado: -1 | 0 | 1, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  j.andando = lado !== 0;
  if (lado) j.virado = lado;
  j.x = Math.max(0.3, Math.min(j.fimX, j.x + lado * VEL * dt));
  moverFeixe(j, dt);
  if (luaCoberta(j, j.t) && !luaCoberta(j0, j0.t)) avisar('nuvem');
  if (j.t >= AMANHECE && j0.t < AMANHECE) avisar('amanhecendo');

  if (!invulneravel(j) && noFeixe(j) && !escondido(j)) j.exposto += dt;
  else j.exposto = Math.max(0, j.exposto - dt * 1.5);
  if (j.exposto >= (j.andando ? EXPOSTO_ANDANDO : EXPOSTO_MAX)) {
    j.exposto = 0;
    j.vidas--;
    j.vistoEm = j.t;
    // a lanterna para em cima dele, olhando
    j.feixe = { ...j.feixe, x: j.x, alvo: j.x, pausa: 1.2, olhaEm: null };
    // o susto: o Helios recua para trás da chaminé de onde veio
    const atras = [...j.chamines].reverse().find((c) => c.x < j.x - 0.6);
    if (atras) j.x = Math.max(0.3, atras.x);
    avisar('visto');
    if (j.vidas <= 0) {
      j.fim = 'perdeu';
      j.motivo = 'visto';
      avisar('acabou');
      return j;
    }
  }
  if (j.x >= j.fimX) {
    j.fim = 'ganhou';
    avisar('chegou');
  } else if (j.t >= DUR_NOITE) {
    j.fim = 'perdeu';
    j.motivo = 'amanheceu';
    avisar('acabou');
  }
  return j;
}
