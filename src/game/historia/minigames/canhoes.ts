/**
 * A BORDADA (Cap. 5 do Octavius, a batalha no mar; refeito em 03/12/2026).
 * Antes a mira balançava sozinha e o navio gigante aparecia no nosso convés.
 * Agora é de lado: o nosso navio na esquerda, os do Censor no mar, longe e perto, indo e vindo.
 *  - SEGURE FOGO: a força sobe e desce. SOLTE para atirar. Mais força = mais longe e mais demora.
 *    O navio anda enquanto a bala voa: atire um pouco à frente dele.
 *  - Quando um navio deles brilha, a bala vem: SEGURE ABAIXAR atrás da amurada até ela cair.
 *  - Navio pequeno afunda com 1 tiro; o grande, com 2. Afunde 5.
 */

export const ALCANCE_MIN = 22;
export const ALCANCE_MAX = 100;
export const CARGA = 1.3; // segundos de 0 a 100%
export const LARGURA = { pequeno: 9, grande: 15 };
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

/** A frota do Censor, na ordem em que entra. */
export const FROTA: { x: number; vx: number; tam: Tam; tiro: number }[] = [
  { x: 60, vx: 5, tam: 'pequeno', tiro: 5 },
  { x: 85, vx: -7, tam: 'pequeno', tiro: 4.5 },
  { x: 45, vx: 8, tam: 'grande', tiro: 4 },
  { x: 95, vx: -10, tam: 'pequeno', tiro: 3.6 },
  { x: 70, vx: 11, tam: 'grande', tiro: 3.4 },
  { x: 40, vx: -12, tam: 'pequeno', tiro: 3.2 },
  { x: 90, vx: 9, tam: 'grande', tiro: 3 },
];
export const NA_AGUA = 2; // quantos navios ao mesmo tempo

export const alcance = (forca: number) => ALCANCE_MIN + forca * (ALCANCE_MAX - ALCANCE_MIN);
export const voo = (forca: number) => 0.7 + forca * 0.8;
/** A força da carga: sobe e desce (vai e volta) enquanto você segura. */
export const forcaDa = (carga: number) => {
  const f = (carga / CARGA) % 2;
  return f <= 1 ? f : 2 - f;
};

export type Aviso = 'tiro' | 'acertou' | 'agua' | 'afundou' | 'faisca' | 'dano' | 'defendeu' | 'entrou';

export interface Jogo {
  t: number;
  navios: Navio[];
  proxNavio: number;
  balas: Bala[];
  carga: number | null;
  abaixado: boolean;
  casco: number;
  afundados: number;
  avisos: { tipo: Aviso; t: number; x?: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

function entrar(j: Jogo): Jogo {
  const f = FROTA[j.proxNavio % FROTA.length]!;
  const n: Navio = { id: j.proxNavio, x: f.x, vx: f.vx, tam: f.tam, vida: f.tam === 'grande' ? 2 : 1, proxTiro: j.t + f.tiro, afundando: 0 };
  return { ...j, navios: [...j.navios, n], proxNavio: j.proxNavio + 1, avisos: [...j.avisos, { tipo: 'entrou', t: j.t, x: n.x }] };
}

export function novoJogo(): Jogo {
  let j: Jogo = { t: 0, navios: [], proxNavio: 0, balas: [], carga: null, abaixado: false, casco: CASCO, afundados: 0, avisos: [], fim: null };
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
  const avisar = (tipo: Aviso, x?: number) => (j.avisos = [...j.avisos, { tipo, t: j.t, x }]);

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
    if (n.x < 30 && n.vx < 0) n.vx = -n.vx;
    if (n.x > 104 && n.vx > 0) n.vx = -n.vx;
    if (j.t >= n.proxTiro) {
      n.proxTiro = j.t + (FROTA[n.id % FROTA.length]!.tiro);
      j.balas = [...j.balas, { de: n.id, x0: n.x, x1: 8, t0: j.t, dura: AVISO }];
      avisar('faisca', n.x);
    }
    return n;
  });
  j.navios = j.navios.filter((n) => n.afundando < 1.6);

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
      } else avisar('agua', b.x1);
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
