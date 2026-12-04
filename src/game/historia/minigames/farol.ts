/**
 * A LUZ DO FAROL (Cap. 1 do Octavius, o cais à meia-noite; 03/12/2026). A lógica pura.
 *
 * O cais visto DE CIMA. O farol fica numa pedra no mar e o facho gira em volta dele como o ponteiro
 * de um relógio, depressa. De vez em quando o vigia DESCONFIA: a lâmpada pisca e o facho vem
 * devagar NA SUA DIREÇÃO (procura). Aí, parado no aberto, ele te acha: só a sombra salva.
 * O Octavius atravessa o cais até o guincho da corrente:
 *  - Caixotes, barris e redes fazem SOMBRA, sempre para o lado de longe do farol (o caixote, alto,
 *    faz sombra comprida; a rede, baixinha, curta). Na sombra, a luz não pega.
 *  - "Quando a luz vier, eu viro estátua": parado na luz, o vigia demora a desconfiar (ESTATUA
 *    segundos). Com o facho rápido, a estátua aguenta ele passar por cima. Andando na luz, ele vê
 *    logo (ANDANDO). Quando o facho procura (devagar, vindo para você) ou para em cima de você, só
 *    a sombra salva. No escuro a desconfiança passa; escondido numa sombra, passa depressa.
 *  - O farol AVISA antes (a lâmpada pisca): vai procurar, voltar ou parar. É a hora de ir para uma
 *    sombra. Quem fica parado no aberto é achado na primeira ou segunda procura. A cada cais o vigia
 *    pisca mais em cima da hora (no último, às vezes quase nada): olhe o facho também.
 *  - Depois de CADA giro rápido vem uma procura: o facho vira depressa (BUSCA) até você e fica em cima.
 *    Andando no aberto, ninguém atravessa o cais sem passar por uma. Escondido e quieto na sombra, o
 *    vigia olha um pouco (DESISTE), não vê nada e o facho volta a girar.
 *  - O começo de cada cais é a escada coberta (x < ABRIGO): ali a luz não pega.
 *  - Visto: perde um coração e volta para o começo do trecho. Três trechos, cada um com o farol num
 *    lugar (as sombras viram para o outro lado) e um facho mais esperto: um braço; dois braços que
 *    mudam de velocidade e voltam; dois braços que param. Acabaram os corações: recomeça o trecho.
 * O jeito do facho é sorteado a cada tentativa (semente opcional para os testes).
 */

export const LARGURA = 170;
export const ALTURA = 100;
export const CAIS: [number, number] = [27, 97]; // de onde até onde se anda (y)
export const RAIO = 2.2;
export const VEL = 22;
export const MEIO_FACHO = 12; // graus
export const ESTATUA = 0.8; // segundos parado na luz até ser visto
export const ANDANDO = 0.43; // andando na luz, o vigia vê depressa: o facho rápido também pega quem não vira estátua
export const ACHA = 0.35; // segundos no facho que procura (parado ou não) até ser visto // segundos andando na luz até ser visto
export const BUSCA = 85; // graus por segundo: o facho que procura vira até você
export const ABRIGO = 15; // até aqui (x) é a escada coberta do começo de cada cais
export const MARGEM = 1.5; // a sombra é um pouco mais larga que a coisa (menor que RAIO: do lado da luz não muda nada)
export const DESISTE = 0.8; // segundos olhando o seu esconderijo até o vigia desistir da procura
export const ESQUECE = 0.5; // por segundo, no escuro
export const ESQUECE_SOMBRA = 1.5; // por segundo, na sombra
export const AVISO = 1.6; // a lâmpada pisca antes de o facho ficar perigoso (no 1o cais; depois, menos)
/** O aviso em cada cais: o vigia vai ficando esperto e pisca cada vez mais em cima da hora. */
export const AVISOS = [1.6, 1.1, 0.7];
export const AVISO_CURTO = 0.55; // no último cais, às vezes ele quase não pisca: é preciso olhar o facho também
export const VIDAS = 3;
export const PAUSA_VISTO = 1.2;
export const TRECHOS = 3;

export type TipoObstaculo = 'caixote' | 'barril' | 'rede';
export interface Obstaculo {
  x: number;
  y: number;
  w: number;
  h: number;
  tipo: TipoObstaculo;
}
export const ALT: Record<TipoObstaculo, number> = { caixote: 15, barril: 11, rede: 6 };
export interface Retangulo {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Segmento {
  dur: number;
  vel: number; // graus por segundo (negativo: volta)
  /** o vigia desconfia: o braço mais perto vira devagar (|vel|) na direção do Octavius */
  procura?: boolean;
  /** quanto antes a lâmpada pisca para este jeito do facho (se for perigoso) */
  aviso?: number;
}
export interface Trecho {
  farol: { x: number; y: number };
  bracos: number;
  obstaculos: Obstaculo[];
  agua: Retangulo[];
  inicio: { x: number; y: number };
  guincho: Retangulo | null; // só no último
  programa: Segmento[];
  ang0: number;
}
export type Aviso = 'visto' | 'trecho' | 'pisca';
export interface Jogo {
  t: number;
  trecho: number;
  trechos: Trecho[];
  tTrecho: number;
  /** para onde aponta o primeiro braço do facho (graus) */
  ang: number;
  x: number;
  y: number;
  andando: boolean;
  susp: number;
  vidas: number;
  vistoEm: number | null;
  /** quanto tempo o facho que procura está olhando para você escondido (passa de DESISTE: ele desiste) */
  olhou: number;
  /** como foi visto da última vez (a dica da derrota) */
  motivo: 'procura' | 'andando' | 'parado' | null;
  avisos: { tipo: Aviso; t: number }[];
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

const C = (x: number, y: number, tipo: TipoObstaculo = 'caixote'): Obstaculo => ({ x, y, w: tipo === 'caixote' ? 10 : tipo === 'barril' ? 6 : 11, h: tipo === 'caixote' ? 8 : tipo === 'barril' ? 6 : 5, tipo });

/** Os cais (dois de cada trecho; um é sorteado). */
const MAPAS: Omit<Trecho, 'programa' | 'ang0' | 'bracos'>[][] = [
  [
    {
      farol: { x: 128, y: 12 },
      obstaculos: [C(26, 44), C(30, 76, 'barril'), C(52, 58), C(56, 86, 'rede'), C(80, 40), C(84, 70, 'barril'), C(106, 56), C(110, 84, 'rede'), C(134, 40, 'barril'), C(140, 66), C(150, 88, 'barril')],
      agua: [],
      inicio: { x: 10, y: 62 },
      guincho: null,
    },
    {
      farol: { x: 132, y: 12 },
      obstaculos: [C(24, 60), C(36, 36, 'barril'), C(48, 80), C(66, 48), C(70, 76, 'rede'), C(92, 62), C(96, 36, 'barril'), C(116, 80), C(122, 48, 'barril'), C(144, 62), C(150, 86, 'rede')],
      agua: [],
      inicio: { x: 10, y: 66 },
      guincho: null,
    },
  ],
  [
    {
      farol: { x: 40, y: 12 },
      obstaculos: [C(22, 64), C(30, 86, 'barril'), C(52, 72, 'rede'), C(58, 50), C(80, 74, 'barril'), C(104, 72), C(110, 50, 'barril'), C(126, 84, 'rede'), C(132, 60), C(152, 44), C(150, 78, 'barril')],
      agua: [{ x: 72, y: 27, w: 22, h: 30 }],
      inicio: { x: 10, y: 74 },
      guincho: null,
    },
    {
      farol: { x: 36, y: 12 },
      obstaculos: [C(20, 50), C(28, 80, 'rede'), C(50, 62), C(56, 88, 'barril'), C(78, 76, 'barril'), C(100, 84), C(108, 62, 'rede'), C(118, 42), C(134, 70), C(146, 50, 'barril'), C(152, 84, 'rede')],
      agua: [{ x: 70, y: 27, w: 22, h: 36 }],
      inicio: { x: 10, y: 72 },
      guincho: null,
    },
  ],
  [
    {
      farol: { x: 126, y: 12 },
      obstaculos: [C(22, 50), C(28, 80, 'barril'), C(64, 70), C(70, 46, 'rede'), C(96, 82, 'barril'), C(104, 58), C(132, 74, 'rede'), C(126, 44, 'barril')],
      agua: [{ x: 40, y: 27, w: 16, h: 26 }, { x: 40, y: 84, w: 16, h: 13 }],
      inicio: { x: 10, y: 66 },
      guincho: { x: 152, y: 56, w: 12, h: 12 },
    },
    {
      farol: { x: 122, y: 12 },
      obstaculos: [C(22, 70), C(30, 44, 'barril'), C(66, 52), C(70, 80, 'rede'), C(98, 66, 'barril'), C(108, 82), C(128, 54, 'rede'), C(136, 80, 'barril')],
      agua: [{ x: 42, y: 27, w: 16, h: 22 }, { x: 42, y: 80, w: 16, h: 17 }],
      inicio: { x: 10, y: 64 },
      guincho: { x: 152, y: 60, w: 12, h: 12 },
    },
  ],
];

/** O jeito do facho em cada trecho (sorteado): giros rápidos e, depois de CADA giro, uma procura
 *  (ninguém atravessa o cais inteiro sem passar por uma). No meio, às vezes, ele volta ou para. */
function programa(n: number, r: R): Segmento[] {
  const out: Segmento[] = [];
  let lado = r() < 0.5 ? 1 : -1;
  while (out.reduce((s, x) => s + x.dur, 0) < 150) {
    if (n === 0) {
      // um braço: gira depressa e procura
      out.push({ dur: 3.4 + r() * 1.2, vel: lado * (55 + r() * 10) });
    } else if (n === 1) {
      // dois braços: às vezes dá meia-volta antes de procurar
      out.push({ dur: 3.2 + r() * 1.2, vel: lado * (55 + r() * 12) });
      if (r() < 0.3) {
        lado = -lado;
        out.push({ dur: 1 + r() * 0.6, vel: lado * (55 + r() * 12) });
      }
    } else {
      // dois braços que também PARAM antes de procurar
      out.push({ dur: 3 + r() * 1.2, vel: lado * (58 + r() * 14) });
      if (r() < 0.35) out.push({ dur: 1.2 + r() * 0.5, vel: 0, aviso: AVISOS[n]! });
      else if (r() < 0.3) {
        lado = -lado;
        out.push({ dur: 1 + r() * 0.6, vel: lado * (58 + r() * 14) });
      }
    }
    out.push({ dur: 3.4, vel: n === 2 ? 42 : 40, procura: true, aviso: n === 2 && r() < 0.3 ? AVISO_CURTO : AVISOS[n]! });
  }
  return out;
}

function montarTrecho(n: number, r: R): Trecho {
  const m = MAPAS[n]![Math.floor(r() * 2)]!;
  // o facho começa longe de onde o Octavius entra
  const aInicio = (Math.atan2(m.inicio.y - m.farol.y, m.inicio.x - m.farol.x) * 180) / Math.PI;
  return { ...m, obstaculos: m.obstaculos.map((o) => ({ ...o })), bracos: n === 0 ? 1 : 2, programa: programa(n, r), ang0: aInicio + 70 + r() * 40 };
}

/** O segmento do programa em que o facho está no tempo t do trecho, e quanto falta para acabar. */
export function segmentoEm(tr: Trecho, t: number): { k: number; resta: number } {
  const total = tr.programa.reduce((s, x) => s + x.dur, 0);
  let tt = t % total;
  for (let k = 0; k < tr.programa.length; k++) {
    const s = tr.programa[k]!;
    if (tt < s.dur) return { k, resta: s.dur - tt };
    tt -= s.dur;
  }
  return { k: 0, resta: tr.programa[0]!.dur };
}
/** A lâmpada pisca: o próximo jeito do facho é mais perigoso (devagar, parado ou voltando). */
export function avisando(tr: Trecho, t: number): boolean {
  const { k, resta } = segmentoEm(tr, t);
  const ag = tr.programa[k]!;
  if (ag.procura || Math.abs(ag.vel) < 25) return true; // já está procurando ou parado
  const prox = tr.programa[(k + 1) % tr.programa.length]!;
  if (resta > (prox.aviso ?? AVISOS[tr.bracos === 1 ? 0 : 1]!)) return false;
  return !!prox.procura || Math.abs(prox.vel) < 25 || Math.sign(prox.vel) !== Math.sign(ag.vel);
}
/** O facho está procurando você agora? */
export const procurando = (tr: Trecho, t: number) => !!tr.programa[segmentoEm(tr, t).k]!.procura;
/** A diferença (graus, com sinal) do braço mais perto até o ponto. */
export function difBraco(tr: Trecho, ang: number, x: number, y: number): number {
  const a = (Math.atan2(y - tr.farol.y, x - tr.farol.x) * 180) / Math.PI;
  let melhor = 999;
  for (let k = 0; k < tr.bracos; k++) {
    let d = (((a - ang - (k * 360) / tr.bracos) % 360) + 360) % 360;
    if (d > 180) d -= 360;
    if (Math.abs(d) < Math.abs(melhor)) melhor = d;
  }
  return melhor;
}

/** O ponto está na sombra de algum obstáculo (vista do farol)? */
export function naSombra(tr: Trecho, x: number, y: number): boolean {
  if (x < ABRIGO) return true; // a escada do cais, debaixo do telhadinho: o começo é sempre seguro
  const fx = tr.farol.x;
  const fy = tr.farol.y;
  const dx = x - fx;
  const dy = y - fy;
  const len = Math.hypot(dx, dy);
  for (const o of tr.obstaculos) {
    let t0 = 0;
    let t1 = 1;
    for (const [p, q, mn, mx] of [
      [fx, dx, o.x - MARGEM, o.x + o.w + MARGEM],
      [fy, dy, o.y - MARGEM, o.y + o.h + MARGEM],
    ] as const) {
      if (Math.abs(q) < 1e-9) {
        if (p < mn || p > mx) {
          t0 = 2;
          break;
        }
        continue;
      }
      let a = (mn - p) / q;
      let b = (mx - p) / q;
      if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a);
      t1 = Math.min(t1, b);
    }
    if (t0 > t1 || t0 >= 1) continue;
    if ((1 - t1) * len <= ALT[o.tipo]) return true;
  }
  return false;
}
/** O ponto está dentro de algum braço do facho (apontado para `ang`)? */
export const noFacho = (tr: Trecho, ang: number, x: number, y: number) => Math.abs(difBraco(tr, ang, x, y)) <= MEIO_FACHO;
export const iluminado = (tr: Trecho, ang: number, x: number, y: number) => noFacho(tr, ang, x, y) && !naSombra(tr, x, y);
/** O facho anda: gira com o programa, ou (procurando) o braço mais perto vira devagar para (x, y). */
export function girar(tr: Trecho, ang: number, t: number, dt: number, x: number, y: number): number {
  const seg = tr.programa[segmentoEm(tr, t).k]!;
  if (!seg.procura) return ang + seg.vel * dt;
  const d = difBraco(tr, ang, x, y);
  // longe, ele vira depressa até você; em cima, segue devagar
  const v = Math.abs(d) > MEIO_FACHO ? BUSCA : seg.vel;
  return ang + Math.sign(d) * Math.min(Math.abs(d), v * dt);
}

const toca = (r: Retangulo, x: number, y: number, raio: number) => x + raio > r.x && x - raio < r.x + r.w && y + raio > r.y && y - raio < r.y + r.h;
export function livre(tr: Trecho, x: number, y: number): boolean {
  if (x < RAIO || y < CAIS[0] + RAIO || y > CAIS[1] - RAIO) return false;
  return !tr.obstaculos.some((o) => toca(o, x, y, RAIO)) && !tr.agua.some((a) => toca(a, x, y, RAIO * 0.6));
}

function noTrecho(j: Omit<Jogo, 'x' | 'y'> & Partial<Pick<Jogo, 'x' | 'y'>>, n: number): Jogo {
  const tr = j.trechos[n]!;
  return { ...j, trecho: n, tTrecho: 0, ang: tr.ang0, x: tr.inicio.x, y: tr.inicio.y, andando: false, susp: 0, olhou: 0, vistoEm: null } as Jogo;
}

export function novoJogo(semente: number = Math.floor(Math.random() * 1e9)): Jogo {
  const r = rng(semente);
  const trechos = Array.from({ length: TRECHOS }, (_, n) => montarTrecho(n, r));
  return noTrecho({ t: 0, trecho: 0, trechos, tTrecho: 0, ang: 0, andando: false, susp: 0, olhou: 0, vidas: VIDAS, vistoEm: null, motivo: null, avisos: [], fim: null }, 0);
}
/** TENTAR DE NOVO: o mesmo trecho, com outro jeito de facho e os corações cheios. */
export function recomecarTrecho(j: Jogo, semente: number = Math.floor(Math.random() * 1e9)): Jogo {
  const r = rng(semente);
  const trechos = j.trechos.map((tr, n) => (n === j.trecho ? montarTrecho(n, r) : tr));
  return noTrecho({ ...j, trechos, vidas: VIDAS, avisos: [], fim: null }, j.trecho);
}

export interface Entrada {
  /** para onde andar (qualquer tamanho; zero = parado, estátua) */
  dx: number;
  dy: number;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, tTrecho: j0.tTrecho + dt, avisos: j0.avisos.filter((a) => j0.t + dt - a.t < 3) };
  const tr = j.trechos[j.trecho]!;
  j.ang = girar(tr, j0.ang, j0.tTrecho, dt, j0.x, j0.y);
  if (j.vistoEm !== null) {
    if (j.t - j.vistoEm < PAUSA_VISTO) return j;
    if (j.vidas <= 0) return { ...j, fim: 'perdeu' };
    return { ...j, x: tr.inicio.x, y: tr.inicio.y, susp: 0, olhou: 0, vistoEm: null, andando: false };
  }
  const m = Math.hypot(ent.dx, ent.dy);
  j.andando = m > 0.05;
  if (j.andando) {
    const vx = (ent.dx / m) * VEL * dt;
    const vy = (ent.dy / m) * VEL * dt;
    if (livre(tr, j.x + vx, j.y)) j.x += vx;
    if (livre(tr, j.x, j.y + vy)) j.y += vy;
  }
  // procurando, o vigia está olhando: estátua não engana (só a sombra)
  if (iluminado(tr, j.ang, j.x, j.y)) j.susp += dt / (j.andando ? ANDANDO : procurando(tr, j0.tTrecho) ? ACHA : ESTATUA);
  // a desconfiança do vigia passa devagar no escuro, e depressa escondido na sombra
  else j.susp = Math.max(0, j.susp - dt * (naSombra(tr, j.x, j.y) ? ESQUECE_SOMBRA : ESQUECE));
  // procurando e você escondido e quieto bem debaixo do facho: o vigia olha um pouco, não vê nada e desiste
  if (procurando(tr, j0.tTrecho) && !j.andando && noFacho(tr, j.ang, j.x, j.y) && naSombra(tr, j.x, j.y)) {
    j.olhou += dt;
    if (j.olhou >= DESISTE) {
      j.tTrecho += segmentoEm(tr, j.tTrecho).resta;
      j.olhou = 0;
    }
  } else if (!procurando(tr, j0.tTrecho)) j.olhou = 0;
  if (avisando(tr, j.tTrecho) && !avisando(tr, j.tTrecho - dt)) j.avisos.push({ tipo: 'pisca', t: j.t });
  if (j.susp >= 1) {
    j.vidas -= 1;
    j.vistoEm = j.t;
    j.susp = 1;
    const seg = tr.programa[segmentoEm(tr, j0.tTrecho).k]!;
    j.motivo = seg.procura || seg.vel === 0 ? 'procura' : j.andando ? 'andando' : 'parado';
    j.avisos.push({ tipo: 'visto', t: j.t });
    return j;
  }
  // chegou do outro lado
  if (tr.guincho ? toca(tr.guincho, j.x, j.y, RAIO + 2) : j.x >= LARGURA - 3) {
    if (j.trecho >= TRECHOS - 1) return { ...j, fim: 'ganhou' };
    return noTrecho({ ...j, avisos: [...j.avisos, { tipo: 'trecho', t: j.t }] }, j.trecho + 1);
  }
  return j;
}
