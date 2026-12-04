/**
 * BONECOS NO ESCURO (Cap. 3 do Helios, o pátio do Ludus de noite; 03/12/2026). A lógica pura.
 *
 * A mesma muralha de bonecos do Brutus, mas você é o Helios, na faixa de baixo, no escuro.
 *  - Os bonecos só andam no ESCURO: dentro do facho da lanterna eles CONGELAM. Você gira o facho
 *    (arrastando, ou com as setas) e ele vira devagar, não salta.
 *  - Para derrubar um boneco, ele precisa estar no facho por um instante (TRAVA: ele fica ofuscado);
 *    aí o golpe de luz derruba. O golpe tem recarga. Passar o facho correndo por cima não trava ninguém.
 *  - Os POSTES fazem sombra no facho: atrás de um poste o boneco não congela nem pode ser derrubado.
 *    Alguns bonecos param atrás dos postes e depois correm para o próximo.
 *  - O CLARÃO acende o pátio todo por um instante: todos congelam e ficam ofuscados. Gasta um frasco
 *    de óleo da lanterna; cada fase traz mais um (até OLEO_MAX): guarde para o grupo grande.
 *  - O que mais conta: ficar com a luz num boneco até ele cair (trocar de alvo joga fora o ofuscado),
 *    não gastar luz em quem está atrás de poste e cuidar primeiro de quem chega antes.
 *  - Bonecos diferentes: o de PALHA, o LIGEIRO (corre muito no escuro) e o PESADO (dois golpes).
 *  - Luz demais cansa o susto: depois de ACOSTUMA segundos no facho, o boneco volta a andar devagar
 *    (parar o facho num só não segura a faixa para sempre).
 *  - Boneco que chega na muralha derruba um bloco (são MURO). Acabou: perdeu. Cada fase começa com a
 *    muralha remendada, e TENTAR DE NOVO volta para o começo da fase em que você estava.
 * Três fases, cada vez mais bonecos ao mesmo tempo e de lados diferentes. Cada tentativa sorteia de
 * novo os postes, de onde eles vêm e quem se esconde (semente opcional para os testes).
 * O pátio tem sempre a mesma largura (MUNDO): a tela só aumenta ou diminui o desenho, então a
 * dificuldade é a mesma no celular e no tablet (o que sobra de altura vira céu e as faixas de cima).
 */

export type Tipo = 'palha' | 'ligeiro' | 'pesado';
export const ALTURA = 100;
/** a largura do pátio (fixa: a tela escala o desenho) */
export const MUNDO = 200;
export const LANTERNA = { x: 13, y: 64 };
export const PORTAO_X = 26; // chegou aqui: bateu na muralha (o Helios fica em cima dela, com a lanterna)
export const FAIXA: [number, number] = [31, 96]; // de cima a baixo do pátio escuro (em cima, as faixas dos outros)
export const MEIO_FACHO = 10;
export const GIRO = 140;
export const MIRA_MAX = 76;
/** a luz chega até esta fração do pátio */
export const ALCANCE = 0.55;
export const TRAVA = 0.5; // segundos no facho até poder derrubar
export const RECARGA = 0.5;
export const VOO = 0.12;
export const CLARAO = 1.6;
/** depois do clarão, quem ele pegou fica TONTO: anda devagar e continua ofuscado (basta a luz para bater) */
export const TONTO = 4;
export const VEL_TONTO = 0.3;
export const OLEO_INICIO = 1;
export const OLEO_MAX = 2;
export const MURO = 3;
export const PAUSA_FASE = 1.6;
/** luz demais: depois disso no facho, o boneco se acostuma e volta a andar (devagar) */
export const ACOSTUMA = 3.2;
export const VEL_ACOSTUMADO = 0.35;
export const RAIO_TOQUE = 9;
/** com o espaço (golpe 'auto'), a mira precisa estar parada (menos de FIRME_GRAUS) por FIRME segundos: balançar o facho não derruba ninguém */
export const FIRME = 0.2;
export const FIRME_GRAUS = 5;
const VEL: Record<Tipo, number> = { palha: 22, ligeiro: 38, pesado: 17 };
const VIDA: Record<Tipo, number> = { palha: 1, ligeiro: 1, pesado: 2 };

export interface Poste {
  x: number;
  y: number;
  r: number;
}
export interface Ponto {
  x: number;
  y: number;
  espera: number;
}
export interface Boneco {
  id: number;
  tipo: Tipo;
  x: number;
  y: number;
  rota: Ponto[];
  idx: number;
  espera: number;
  vida: number;
  estado: 'fila' | 'anda' | 'caiu' | 'chegou';
  entra: number;
  ofusca: number;
  fimEm: number;
  aceso: boolean;
  /** levou o primeiro golpe (o pesado) */
  amassado: number;
  /** há quanto tempo está no facho sem parar */
  naLuz: number;
  /** vem no BANDO: junta no portão, bate o pé e corre junto com outros (é para isso o clarão) */
  bando: boolean;
  /** tonto do clarão até este instante */
  tontoAte: number;
  /** ficou na sombra de um poste bem onde o facho apontava (para a dica da derrota dizer o que faltou de verdade) */
  sombraPoste: boolean;
}
export interface Fase {
  bonecos: Boneco[];
  postes: Poste[];
}
export interface Golpe {
  id: number;
  t: number;
  x: number;
  y: number;
}
export type Aviso = 'golpe' | 'caiu' | 'amassou' | 'chegou' | 'clarao' | 'fase' | 'sem-oleo' | 'travou';
export interface Jogo {
  t: number;
  W: number;
  fase: number;
  fases: Fase[];
  tFase: number;
  intervalo: number | null; // a pausa entre fases (quando começou)
  ang: number;
  /** onde a mira parou e desde quando (o golpe só sai com a mira firme) */
  firmeAng: number;
  firmeDesde: number;
  /** o jogador já virou o facho nesta fase (sem isso, a culpa nunca é do poste) */
  mexeu: boolean;
  bonecos: Boneco[];
  postes: Poste[];
  golpes: Golpe[];
  recargaAte: number;
  claraoAte: number;
  oleo: number;
  muro: number;
  derrubados: number;
  /** quem passou: escondido atrás do poste? ligeiro? (a dica da derrota) */
  motivo: 'poste' | 'ligeiro' | 'muitos' | 'perto' | null;
  avisos: { tipo: Aviso; t: number; x?: number; y?: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

function rng(semente: number) {
  let s = semente >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type R = () => number;
function embaralhar<T>(r: R, xs: T[]): T[] {
  const a = [...xs];
  for (let k = a.length - 1; k > 0; k--) {
    const m = Math.floor(r() * (k + 1));
    [a[k], a[m]] = [a[m]!, a[k]!];
  }
  return a;
}

/** O bando corre junto, em linha (todos no mesmo passo, mais rápido que o de palha). */
export const velocidade = (j: Pick<Jogo, 'W'>, tipo: Tipo, bando = false) => (bando ? VEL.palha * BANDO_VEL : VEL[tipo]) * ((j.W - PORTAO_X) / 150);
const angulo = (x: number, y: number) => (Math.atan2(y - LANTERNA.y, x - LANTERNA.x) * 180) / Math.PI;
/** O ângulo (graus) que mira o ponto (x, y), dentro do que a lanterna alcança. */
export const mirar = (x: number, y: number) => Math.max(-MIRA_MAX, Math.min(MIRA_MAX, angulo(x, y)));

/** Um poste está entre a lanterna e o ponto? */
export function atrasDoPoste(postes: Poste[], x: number, y: number): boolean {
  const dx = x - LANTERNA.x;
  const dy = y - LANTERNA.y;
  const d2 = dx * dx + dy * dy;
  const d = Math.sqrt(d2);
  for (const p of postes) {
    const px = p.x - LANTERNA.x;
    const py = p.y - LANTERNA.y;
    const proj = (px * dx + py * dy) / d2;
    if (proj <= 0 || proj * d > d - p.r * 0.6) continue;
    const qx = px - proj * dx;
    const qy = py - proj * dy;
    if (qx * qx + qy * qy < (p.r + 0.6) * (p.r + 0.6)) return true;
  }
  return false;
}
/** No facho (e sem poste na frente)? */
/** Até onde a luz da lanterna chega (metade do pátio). */
export const alcance = (j: Pick<Jogo, 'W'>) => (j.W - LANTERNA.x) * ALCANCE;
export function noFacho(j: Pick<Jogo, 'ang' | 'postes' | 'W'>, x: number, y: number): boolean {
  if (x - LANTERNA.x < 2 || Math.hypot(x - LANTERNA.x, y - LANTERNA.y) > alcance(j)) return false;
  let dif = Math.abs(angulo(x, y) - j.ang);
  if (dif > 180) dif = 360 - dif;
  return dif <= MEIO_FACHO && !atrasDoPoste(j.postes, x, y);
}
export const clarao = (j: Pick<Jogo, 't' | 'claraoAte'>) => j.t < j.claraoAte;
/** Alguém ainda tonto do último clarão? (aí o botão do clarão espera) */
export const tontos = (j: Pick<Jogo, 't' | 'bonecos'>) => j.bonecos.some((b) => b.estado === 'anda' && j.t < b.tontoAte);
export const iluminado = (j: Pick<Jogo, 't' | 'claraoAte' | 'ang' | 'postes' | 'W'>, x: number, y: number) => clarao(j) || noFacho(j, x, y);

/** Quanto falta (segundos de escuro) para o boneco chegar na muralha. */
export function tempoAteMuro(j: Pick<Jogo, 'W'>, b: Boneco): number {
  let t = b.espera;
  let x = b.x;
  let y = b.y;
  for (let k = b.idx; k < b.rota.length; k++) {
    const p = b.rota[k]!;
    t += Math.hypot(p.x - x, p.y - y) / velocidade(j, b.tipo, b.bando) + (k < b.rota.length - 1 ? p.espera : 0);
    x = p.x;
    y = p.y;
  }
  return t;
}

// ---------- as fases ----------

function gerarPostes(r: R, W: number, n: number): Poste[] {
  const out: Poste[] = [];
  for (let k = 0; k < 400 && out.length < n; k++) {
    const p = { x: 46 + r() * (W * 0.62 - 46), y: FAIXA[0] + 8 + r() * (FAIXA[1] - FAIXA[0] - 16), r: 3 };
    if (Math.abs(p.y - LANTERNA.y) < 8 && p.x < 70) continue; // não colado na frente da lanterna
    if (out.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 22)) out.push(p);
  }
  return out;
}

/** O lugar atrás do poste (do ponto de vista da lanterna). */
function atras(p: Poste): { x: number; y: number } {
  const dx = p.x - LANTERNA.x;
  const dy = p.y - LANTERNA.y;
  const d = Math.hypot(dx, dy);
  return { x: p.x + (dx / d) * (p.r + 2.6), y: p.y + (dy / d) * (p.r + 2.6) };
}

interface Molde {
  tipo: Tipo;
  entra: number;
  y0: number;
  esconde: number; // quantos postes visita
  bando: boolean;
}
/** Cada fase: grupos que entram juntos (de lados diferentes), com quem vem e a chance de se esconder. */
const GRUPOS: { t: number; tipos: Tipo[]; esconde: number; bando?: boolean }[][] = [
  [
    { t: 0, tipos: ['palha'], esconde: 0 },
    { t: 2.4, tipos: ['palha'], esconde: 0.9 },
    { t: 4.8, tipos: ['palha'], esconde: 0.9 },
    { t: 7.2, tipos: ['palha'], esconde: 0.9 },
  ],
  [
    { t: 0, tipos: ['palha', 'ligeiro'], esconde: 0.9 },
    { t: 4.5, tipos: ['palha', 'pesado'], esconde: 0.9 },
    // o primeiro BANDO: três de uma vez, em cima, no meio e embaixo
    { t: 9, tipos: ['ligeiro', 'palha', 'ligeiro'], esconde: 0, bando: true },
  ],
  [
    { t: 0, tipos: ['ligeiro', 'palha'], esconde: 0.9 },
    { t: 4, tipos: ['ligeiro', 'palha', 'ligeiro', 'palha'], esconde: 0, bando: true },
    { t: 9.5, tipos: ['palha', 'pesado'], esconde: 0.9 },
    { t: 14, tipos: ['ligeiro', 'palha', 'ligeiro'], esconde: 0, bando: true },
  ],
];
/** o bando junta no portão (batendo o pé) por este tempo antes de correr */
export const BANDO_JUNTA = 1.5;
export const BANDO_VEL = 1.35;
function moldes(fase: number, r: R): Molde[] {
  const alto = FAIXA[1] - FAIXA[0];
  const faixas = [() => FAIXA[0] + 3 + r() * alto * 0.2, () => FAIXA[0] + alto * 0.38 + r() * alto * 0.26, () => FAIXA[1] - 3 - r() * alto * 0.2];
  return GRUPOS[fase]!.flatMap((g0) => {
    // a hora de cada grupo varia um pouco de noite para noite (não dá para decorar quando o bando vem)
    const g = g0.t === 0 ? g0 : { ...g0, t: g0.t + (r() - 0.5) * 2.4 };
    // cada um do grupo vem de uma faixa diferente (em cima, no meio, embaixo)
    const lados = g.bando ? [0, 1, 2, ...embaralhar(r, [0, 1, 2])] : embaralhar(r, [0, 1, 2, Math.floor(r() * 3)]);
    const tipos = embaralhar(r, g.tipos);
    return tipos.map((tipo, k) => ({
      tipo,
      entra: g.bando ? g.t : g.t + k * 0.25 + r() * 0.3,
      y0: g.bando && k === 3 ? (faixas[0]!() + faixas[1]!()) / 2 : faixas[lados[k]!]!(),
      esconde: tipo !== 'pesado' && r() < g.esconde ? 1 + (r() < 0.3 ? 1 : 0) : 0,
      bando: !!g.bando,
    }));
  });
}

function gerarFase(fase: number, r: R, W: number, id0: number): Fase {
  const postes = gerarPostes(r, W, fase === 0 ? 3 : 4);
  const bonecos = moldes(fase, r).map((m, k): Boneco => {
    const x0 = W + 3;
    const rota: Ponto[] = [];
    let x = x0;
    let y = m.y0;
    const usados = new Set<number>();
    // o bando para logo depois do portão, junto, batendo o pé (dá para ver e guardar o clarão)
    if (m.bando) rota.push({ x: W - 7, y: m.y0, espera: BANDO_JUNTA });
    for (let e = 0; e < m.esconde; e++) {
      // o poste mais perto, entre ele e a muralha
      const opcoes = postes.map((p, i) => ({ p, i })).filter(({ p, i }) => !usados.has(i) && p.x < x - 10);
      if (!opcoes.length) break;
      opcoes.sort((a, b) => Math.hypot(a.p.x - x, a.p.y - y) - Math.hypot(b.p.x - x, b.p.y - y));
      const { p, i } = opcoes[0]!;
      usados.add(i);
      const q = atras(p);
      rota.push({ x: q.x, y: q.y, espera: 1.3 + r() * 1.5 });
      x = q.x;
      y = q.y;
    }
    // o bando corre reto (cada um na sua faixa); os outros escolhem onde bater na muralha
    const yg = m.bando ? m.y0 + (r() - 0.5) * 8 : FAIXA[0] + 4 + r() * (FAIXA[1] - FAIXA[0] - 8);
    rota.push({ x: PORTAO_X - 0.5, y: yg, espera: 0 });
    return { id: id0 + k, tipo: m.tipo, x: x0, y: m.y0, rota, idx: 0, espera: 0, vida: VIDA[m.tipo], estado: 'fila', entra: m.entra, ofusca: 0, fimEm: 0, aceso: false, amassado: 0, naLuz: 0, bando: m.bando, tontoAte: 0, sombraPoste: false };
  });
  return { bonecos, postes };
}

export const FASES = 3;
/** `_largura` fica por compatibilidade: o pátio é sempre MUNDO (a tela escala o desenho). */
export function novoJogo(semente: number = Math.floor(Math.random() * 1e9), _largura?: number): Jogo {
  const W = MUNDO;
  const r = rng(semente);
  let id = 0;
  const fases = Array.from({ length: FASES }, (_, f) => {
    const fa = gerarFase(f, r, W, id);
    id += fa.bonecos.length;
    return fa;
  });
  return {
    t: 0,
    W,
    fase: 0,
    fases,
    tFase: 0,
    intervalo: null,
    ang: 0,
    firmeAng: 0,
    firmeDesde: 0,
    mexeu: false,
    bonecos: fases[0]!.bonecos.map((b) => ({ ...b })),
    postes: fases[0]!.postes,
    golpes: [],
    recargaAte: 0,
    claraoAte: 0,
    oleo: OLEO_INICIO,
    muro: MURO,
    derrubados: 0,
    motivo: null,
    avisos: [],
    fim: null,
  };
}
/** Recomeça a fase em que estava (o TENTAR DE NOVO): outra fase sorteada do mesmo jeito, muralha inteira. */
export function recomecarFase(j: Jogo, semente: number = Math.floor(Math.random() * 1e9)): Jogo {
  const novo = novoJogo(semente);
  const f = j.fase;
  const fase = novo.fases[f]!;
  const fases = j.fases.map((x, k) => (k === f ? fase : x));
  return { ...novo, fases, fase: f, bonecos: fase.bonecos.map((b) => ({ ...b })), postes: fase.postes, oleo: Math.min(OLEO_MAX, OLEO_INICIO + f), derrubados: j.fases.slice(0, f).reduce((s, x) => s + x.bonecos.length, 0) };
}
export const totalBonecos = (j: Pick<Jogo, 'fases'>) => j.fases.reduce((s, f) => s + f.bonecos.length, 0);

// ---------- o passo ----------

export interface Entrada {
  /** para onde o facho deve virar (graus); null: fica */
  mira?: number | null;
  /** as setas: gira para cima (-1) ou para baixo (1) */
  girar?: -1 | 0 | 1;
  /** golpe de luz: num ponto (toque) ou 'auto' (no que está mais perto da muralha) */
  golpe?: { x: number; y: number } | 'auto' | null;
  clarao?: boolean;
}

/** Quem pode levar o golpe agora (no facho DE VERDADE e já ofuscado: o clarão congela e deixa tonto, mas não mira por você). */
export const miraFirme = (j: Pick<Jogo, 't' | 'firmeDesde'>) => j.t - (j.firmeDesde ?? 0) >= FIRME;
export const travado = (j: Jogo, b: Boneco) => b.estado === 'anda' && b.aceso && b.ofusca >= 1 && noFacho(j, b.x, b.y) && !j.golpes.some((g) => g.id === b.id);

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = {
    ...j0,
    t: j0.t + dt,
    bonecos: j0.bonecos.map((b) => ({ ...b })),
    golpes: [...j0.golpes],
    avisos: j0.avisos.filter((a) => j0.t + dt - a.t < 3),
  };
  // o facho vira devagar
  const ang0 = j.ang;
  if (ent.girar) j.ang = Math.max(-MIRA_MAX, Math.min(MIRA_MAX, j.ang + ent.girar * GIRO * dt));
  else if (ent.mira !== undefined && ent.mira !== null) {
    const alvo = Math.max(-MIRA_MAX, Math.min(MIRA_MAX, ent.mira));
    const d = alvo - j.ang;
    j.ang += Math.sign(d) * Math.min(Math.abs(d), GIRO * dt);
  }
  if (j.ang !== ang0) j.mexeu = true;
  if (Math.abs(j.ang - (j.firmeAng ?? 0)) > FIRME_GRAUS) {
    j.firmeAng = j.ang;
    j.firmeDesde = j.t;
  }

  // a pausa entre as fases
  if (j.intervalo !== null) {
    if (j.t - j.intervalo >= PAUSA_FASE) {
      const f = j.fase + 1;
      j.fase = f;
      j.tFase = 0;
      j.intervalo = null;
      j.bonecos = j.fases[f]!.bonecos.map((b) => ({ ...b }));
      j.postes = j.fases[f]!.postes;
      j.golpes = [];
      j.oleo = Math.min(OLEO_MAX, j.oleo + 1);
      j.mexeu = false;
      j.muro = MURO; // cada fase é uma luta nova: o Brutus remenda a muralha
      j.avisos.push({ tipo: 'fase', t: j.t });
    }
    return j;
  }
  j.tFase += dt;

  if (ent.clarao) {
    // enquanto o último clarão ainda deixa alguém tonto, a lanterna não gasta outro frasco (não desperdiça)
    if (j.oleo > 0 && !clarao(j) && !tontos(j)) {
      j.oleo -= 1;
      j.claraoAte = j.t + CLARAO;
      // o clarão ofusca todo mundo na hora: dá para derrubar um atrás do outro enquanto dura
      for (const b of j.bonecos)
        if (b.estado === 'anda') {
          b.tontoAte = j.claraoAte + TONTO;
        }
      j.avisos.push({ tipo: 'clarao', t: j.t });
    } else if (j.oleo <= 0) j.avisos.push({ tipo: 'sem-oleo', t: j.t });
  }

  // quem está na luz congela (e vai ficando ofuscado); no escuro, anda
  for (const b of j.bonecos) {
    if (b.estado === 'fila' && j.tFase >= b.entra) b.estado = 'anda';
    if (b.estado !== 'anda') continue;
    const antes = b.ofusca;
    b.aceso = iluminado(j, b.x, b.y);
    if (!b.aceso && atrasDoPoste(j.postes, b.x, b.y) && noFacho({ ...j, postes: [] }, b.x, b.y)) b.sombraPoste = true;
    let fator = 1;
    if (b.aceso) {
      b.ofusca = Math.min(1, b.ofusca + dt / TRAVA);
      if (antes < 1 && b.ofusca >= 1) j.avisos.push({ tipo: 'travou', t: j.t, x: b.x, y: b.y });
      b.naLuz += dt;
      // muito tempo na luz: ele se acostuma e volta a andar, devagar
      if (b.naLuz < ACOSTUMA || clarao(j)) continue;
      fator = VEL_ACOSTUMADO;
    } else {
      b.naLuz = 0;
      if (j.t < b.tontoAte) fator = VEL_TONTO;
      b.ofusca = Math.max(0, b.ofusca - dt * 4); // a luz saiu: o ofuscado passa logo (varrer não junta)
    }
    if (b.espera > 0) {
      b.espera = Math.max(0, b.espera - dt);
      continue;
    }
    let anda = velocidade(j, b.tipo, b.bando) * dt * fator;
    while (anda > 0 && b.idx < b.rota.length) {
      const p = b.rota[b.idx]!;
      const d = Math.hypot(p.x - b.x, p.y - b.y);
      if (d <= anda) {
        b.x = p.x;
        b.y = p.y;
        anda -= d;
        b.idx++;
        b.espera = p.espera;
        if (b.espera > 0) break;
      } else {
        b.x += ((p.x - b.x) / d) * anda;
        b.y += ((p.y - b.y) / d) * anda;
        anda = 0;
      }
    }
    if (b.x <= PORTAO_X) {
      b.estado = 'chegou';
      b.fimEm = j.t;
      j.muro -= 1;
      // a dica da derrota diz o que faltou de verdade: o poste só leva a culpa se tapou a luz que estava nele
      j.motivo = b.bando ? 'muitos' : b.tipo === 'ligeiro' ? 'ligeiro' : b.sombraPoste && j.mexeu ? 'poste' : 'perto';
      j.avisos.push({ tipo: 'chegou', t: j.t, x: b.x, y: b.y });
    }
  }

  // o golpe de luz
  if (ent.golpe && j.t >= j.recargaAte) {
    const candidatos = j.bonecos.filter((b) => travado(j, b));
    let alvo: Boneco | undefined;
    // 'auto': só o que está bem no meio do facho (não escolhe por você o mais perigoso)
    // (o toque já é mirar: quem toca no boneco olhou para ele; o espaço precisa da mira parada)
    if (ent.golpe === 'auto') alvo = miraFirme(j) ? candidatos.sort((a, b) => Math.abs(angulo(a.x, a.y) - j.ang) - Math.abs(angulo(b.x, b.y) - j.ang))[0] : undefined;
    else {
      const g = ent.golpe;
      alvo = candidatos.filter((b) => Math.hypot(b.x - g.x, b.y - g.y) < RAIO_TOQUE).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0];
    }
    if (alvo) {
      j.golpes.push({ id: alvo.id, t: j.t, x: alvo.x, y: alvo.y });
      j.recargaAte = j.t + RECARGA;
      j.avisos.push({ tipo: 'golpe', t: j.t, x: alvo.x, y: alvo.y });
    } else j.recargaAte = j.t + RECARGA * 0.6; // golpe no vazio também cansa: martelar sem olhar não funciona
  }
  j.golpes = j.golpes.filter((g) => {
    if (j.t - g.t < VOO) return true;
    const b = j.bonecos.find((x) => x.id === g.id);
    if (b && b.estado === 'anda') {
      b.vida -= 1;
      if (b.vida <= 0) {
        b.estado = 'caiu';
        b.fimEm = j.t;
        j.derrubados += 1;
        j.avisos.push({ tipo: 'caiu', t: j.t, x: b.x, y: b.y });
      } else {
        // o pesado cambaleia para trás e precisa ser ofuscado de novo
        b.ofusca = 0;
        b.amassado = j.t;
        b.x = Math.min(j.W - 4, b.x + 7);
        j.avisos.push({ tipo: 'amassou', t: j.t, x: b.x, y: b.y });
      }
    }
    return false;
  });

  if (j.muro <= 0) return { ...j, muro: 0, fim: 'perdeu' };
  if (j.bonecos.every((b) => b.estado === 'caiu' || b.estado === 'chegou') && !j.golpes.length) {
    if (j.fase >= FASES - 1) return { ...j, fim: 'ganhou' };
    j.intervalo = j.t;
  }
  return j;
}
