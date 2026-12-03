/**
 * A BORDADA (Cap. 5 do Octavius, a batalha no mar; refeito em 03/12/2026).
 * Antes a mira balançava sozinha e o navio gigante aparecia no nosso convés.
 * Agora é de lado: o nosso navio na esquerda, os do Censor no mar, longe e perto, indo e vindo.
 *  - SEGURE FOGO: a força sobe e desce. SOLTE para atirar. Mais força = mais longe e mais demora.
 *    O navio anda enquanto a bala voa: atire um pouco à frente dele.
 *  - Quando um navio deles brilha, a bala vem: SEGURE ABAIXAR atrás da amurada até ela cair.
 *  - Navio pequeno afunda com 1 tiro; o grande, com 2. Afunde 5.
 * Cada tentativa sorteia outra frota (posições, velocidades, tamanhos, ritmo dos tiros), e os
 * navios ficam dentro da tela (de X_MIN a X_MAX) e não se encostam.
 */

export const ALCANCE_MIN = 22;
export const ALCANCE_MAX = 100;
export const CARGA = 1.3; // segundos de 0 a 100%
export const LARGURA = { pequeno: 11, grande: 17 };
/** Onde os navios deles andam (vão e voltam): sempre inteiros na tela. */
export const X_MIN = 32;
export const X_MAX = 90;
export const AVISO = 1.4; // da faísca até a bala cair
export const CASCO = 4;
export const META = 5;

export type Tam = 'pequeno' | 'grande';
export interface Navio {
  id: number;
  x: number;
  vx: number;
  tam: Tam;
  vida: number;
  proxTiro: number;
  afundando: number; // >0: afundando (segundos)
}
export interface Bala {
  de: 'nos' | number;
  x0: number;
  x1: number;
  t0: number;
  dura: number;
}

/** Um sorteio repetível (a mesma semente dá a mesma frota: os testes usam isso). */
export function sorteador(semente: number) {
  let a = semente >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Entra = { x: number; vx: number; tam: Tam; tiro: number };

/**
 * A frota do Censor, na ordem em que entra (sorteada a cada tentativa): cada navio é um pouco
 * mais rápido e atira um pouco mais seguido que o anterior; 3 dos 7 são grandes.
 */
export function gerarFrota(semente: number): Entra[] {
  const r = sorteador(semente);
  const grandes = new Set<number>();
  while (grandes.size < 3) grandes.add(1 + Math.floor(r() * 6));
  return Array.from({ length: 7 }, (_, k) => ({
    x: X_MIN + 8 + r() * (X_MAX - X_MIN - 16),
    vx: (r() < 0.5 ? -1 : 1) * (5 + k + r() * 2),
    tam: grandes.has(k) ? 'grande' : 'pequeno',
    tiro: Math.max(2.9, 5 - k * 0.33 + r() * 0.5),
  }));
}
/** Uma frota de exemplo (para os testes). */
export const FROTA: Entra[] = gerarFrota(1);
export const NA_AGUA = 2; // quantos navios ao mesmo tempo

export const alcance = (forca: number) => ALCANCE_MIN + forca * (ALCANCE_MAX - ALCANCE_MIN);
export const voo = (forca: number) => 0.7 + forca * 0.8;
/** A força da carga: sobe e desce (vai e volta) enquanto você segura. */
export const forcaDa = (carga: number) => {
  const f = (carga / CARGA) % 2;
  return f <= 1 ? f : 2 - f;
};

export type Aviso = 'tiro' | 'acertou' | 'agua' | 'afundou' | 'faisca' | 'dano' | 'defendeu' | 'entrou';
/** Na água: a bala caiu antes do navio mais perto (curto) ou passou dele (longo). */
export type Erro = 'curto' | 'longo';

export interface Jogo {
  t: number;
  /** a frota desta tentativa */
  frota: Entra[];
  navios: Navio[];
  proxNavio: number;
  balas: Bala[];
  carga: number | null;
  abaixado: boolean;
  casco: number;
  afundados: number;
  avisos: { tipo: Aviso; t: number; x?: number; erro?: Erro }[];
  fim: 'ganhou' | 'perdeu' | null;
}

/** Os navios não se encostam: a distância mínima entre dois. */
const folga = (a: Navio, b: { tam: Tam }) => (LARGURA[a.tam] + LARGURA[b.tam]) / 2 + 3;

function entrar(j: Jogo): Jogo {
  const f = j.frota[j.proxNavio % j.frota.length]!;
  // entra longe dos que já estão na água
  let x = f.x;
  const vivos = j.navios.filter((n) => n.afundando === 0);
  for (let k = 0; k < 12 && vivos.some((n) => Math.abs(n.x - x) < folga(n, f)); k++) x = X_MIN + ((x - X_MIN + 23) % (X_MAX - X_MIN));
  const n: Navio = { id: j.proxNavio, x, vx: f.vx, tam: f.tam, vida: f.tam === 'grande' ? 2 : 1, proxTiro: j.t + f.tiro, afundando: 0 };
  return { ...j, navios: [...j.navios, n], proxNavio: j.proxNavio + 1, avisos: [...j.avisos, { tipo: 'entrou', t: j.t, x: n.x }] };
}

export function novoJogo(semente: number = Math.floor(Math.random() * 1e9)): Jogo {
  let j: Jogo = { t: 0, frota: gerarFrota(semente), navios: [], proxNavio: 0, balas: [], carga: null, abaixado: false, casco: CASCO, afundados: 0, avisos: [], fim: null };
  j = entrar(j);
  j.navios = j.navios.map((n) => ({ ...n, proxTiro: n.proxTiro + 2 }));
  return j;
}

export interface Entrada {
  fogo: boolean; // segurando
  abaixar: boolean;
}

export const posicao = (b: Bala, t: number) => {
  const k = Math.min(1, Math.max(0, (t - b.t0) / b.dura));
  return { x: b.x0 + (b.x1 - b.x0) * k, k };
};

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  let j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso, x?: number, erro?: Erro) => (j.avisos = [...j.avisos, { tipo, t: j.t, x, erro }]);

  // abaixar ou carregar
  j.abaixado = ent.abaixar;
  if (j.abaixado) j.carga = null;
  else if (ent.fogo) j.carga = (j.carga ?? 0) + dt;
  else if (j.carga !== null) {
    const f = forcaDa(j.carga);
    j.balas = [...j.balas, { de: 'nos', x0: 6, x1: alcance(f), t0: j.t, dura: voo(f) }];
    j.carga = null;
    avisar('tiro');
  }

  // os navios andam e atiram
  j.navios = j.navios.map((n0) => {
    const n = { ...n0 };
    if (n.afundando > 0) {
      n.afundando += dt;
      return n;
    }
    n.x += n.vx * dt;
    if (n.x < X_MIN && n.vx < 0) n.vx = -n.vx;
    if (n.x > X_MAX && n.vx > 0) n.vx = -n.vx;
    if (j.t >= n.proxTiro) {
      n.proxTiro = j.t + j.frota[n.id % j.frota.length]!.tiro;
      j.balas = [...j.balas, { de: n.id, x0: n.x, x1: 8, t0: j.t, dura: AVISO }];
      avisar('faisca', n.x);
    }
    return n;
  });
  j.navios = j.navios.filter((n) => n.afundando < 1.6);
  // dois navios chegando perto um do outro: os dois viram (nunca ficam um em cima do outro)
  const vivos = j.navios.filter((n) => n.afundando === 0);
  for (const a of vivos)
    for (const b of vivos) {
      if (a.id >= b.id || Math.abs(a.x - b.x) >= folga(a, b)) continue;
      const [esq, dir] = a.x <= b.x ? [a, b] : [b, a];
      if (esq.vx > 0) esq.vx = -esq.vx;
      if (dir.vx < 0) dir.vx = -dir.vx;
      if (esq.x <= X_MIN) esq.vx = Math.abs(esq.vx);
      if (dir.x >= X_MAX) dir.vx = -Math.abs(dir.vx);
    }

  // as balas caem
  const voando: Bala[] = [];
  for (const b of j.balas) {
    if (j.t - b.t0 < b.dura) {
      voando.push(b);
      continue;
    }
    if (b.de === 'nos') {
      const alvo = j.navios.find((n) => n.afundando === 0 && Math.abs(n.x - b.x1) < LARGURA[n.tam] / 2);
      if (alvo) {
        alvo.vida -= 1;
        if (alvo.vida <= 0) {
          alvo.afundando = 0.001;
          j.afundados += 1;
          avisar('afundou', alvo.x);
        } else avisar('acertou', alvo.x);
      } else {
        const perto = j.navios.filter((n) => n.afundando === 0).sort((p, q) => Math.abs(p.x - b.x1) - Math.abs(q.x - b.x1))[0];
        avisar('agua', b.x1, perto && perto.x < b.x1 ? 'longo' : 'curto');
      }
    } else if (j.abaixado) avisar('defendeu');
    else {
      j.casco -= 1;
      avisar('dano');
    }
  }
  j.balas = voando;

  if (j.casco <= 0) j.fim = 'perdeu';
  else if (j.afundados >= META) j.fim = 'ganhou';
  else {
    const vivos = j.navios.filter((n) => n.afundando === 0).length;
    const faltam = META - j.afundados;
    if (vivos < Math.min(NA_AGUA, faltam)) j = entrar(j);
  }
  return j;
}
