/**
 * A MANIVELA (o "ritmo": guincho do porto no Cap. 1 do Octavius e comporta do hipogeu no final;
 * refeito em 03/12/2026, rodada 2). SEGURE para girar a manivela, mas a engrenagem velha RANGE:
 *  - O rangido só passa despercebido quando um barulho maior cobre: a onda batendo no cais
 *    (porto) ou o TUM (hipogeu). Esses barulhos vêm numa faixa que você vê chegando.
 *  - A manivela tem EMBALO: soltou, ela ainda gira um pouco (e range). Solte antes de o barulho acabar.
 *  - Com o guarda perto (porto) ou o olho aberto (hipogeu), nem o barulho cobre: pare.
 *  - A ENGRENAGEM ESQUENTA girando e esfria parada. No topo, dá um ESTALO que nem a onda cobre. As
 *    ondas vêm mais seguidas do que ela aguenta: é preciso DEIXAR PASSAR umas (de preferência as
 *    pequenas) para esfriar e guardar o calor para as grandes.
 *  - Ondas FALSAS (um respingo que não chega ao cais) só enganam quem olha a água e não a faixa.
 *  - O padrão é sorteado a cada tentativa (semente opcional para os testes).
 */

export type Variante = 'onda' | 'tum';

export interface Janela {
  ini: number;
  fim: number;
}
export interface Padrao {
  cobre: Janela[];
  vigia: Janela[];
  falsas: number[];
}

export const VEL_MAX = 680; // graus por segundo
export const ACELERA = 2800;
export const FREIA = 1750; // o embalo: VEL_MAX / FREIA segundos para parar
export const RANGE = 0.62; // barulho por segundo girando sem cobertura
export const RANGE_VIGIA = 1.4; // girando com o vigia perto
export const ESVAZIA = 0.02;
export const ESQUENTA = 0.85; // calor da engrenagem por segundo girando
export const ESFRIA = 0.42;
export const ESTALO = 0.5; // barulho de um estalo (nem a onda cobre)
/** quanto tempo antes o vigia dá sinal (passos, a luz da lanterna; o olho tremendo) */
export const AVISO_VIGIA = 2.6;

/** Sorteio com semente (mulberry32). */
export function sorteio(semente: number) {
  let a = semente >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gerar(variante: Variante, semente: number): Padrao {
  const r = sorteio(semente);
  const entre = (a: number, b: number) => a + r() * (b - a);
  const cobre: Janela[] = [];
  const vigia: Janela[] = [];
  const falsas: number[] = [];
  let t = 2.2;
  for (let k = 0; t < 150; k++) {
    const aperta = Math.min(1, k / 14); // vai ficando mais apertado
    if (variante === 'onda') {
      const tipo = r();
      // grande (vale a pena), média, ou pequena (quase não paga o embalo: melhor deixar passar)
      const dura = tipo < 0.34 ? entre(1.7, 2.2) : tipo < 0.72 ? entre(1.1, 1.4) : entre(0.6, 0.8);
      if (k >= 3 && r() < 0.25) {
        // a onda dupla: duas batidas com um vão curto entre elas
        cobre.push({ ini: t, fim: t + 0.9 }, { ini: t + 1.4, fim: t + 2.3 });
        t += 2.3;
      } else {
        cobre.push({ ini: t, fim: t + dura });
        t += dura;
      }
      const vao = entre(1.0, 1.9) - aperta * 0.3;
      if (k >= 2 && vao > 1.2 && r() < 0.6) falsas.push(t + vao * entre(0.4, 0.6));
      t += vao;
    } else {
      // o TUM: batida que vai acelerando, com tropeços (às vezes um TUM-TUM)
      const dura = entre(0.95, 1.45) - aperta * 0.15;
      cobre.push({ ini: t, fim: t + dura });
      t += dura;
      if (k >= 3 && r() < 0.22) {
        cobre.push({ ini: t + 0.45, fim: t + 1.05 });
        t += 1.05;
      }
      const vao = entre(0.75, 1.25) - aperta * 0.15;
      if (k >= 3 && r() < 0.4) falsas.push(t + vao * 0.5);
      t += vao;
    }
  }
  for (let v = entre(6.5, 9); v < t; v += entre(9, 13)) vigia.push({ ini: v, fim: v + entre(2.8, 3.8) });
  // a falsa nunca cai dentro de um barulho de verdade nem com o vigia
  return { cobre, vigia, falsas: falsas.filter((f) => !dentro(cobre, f) && !dentro(vigia, f)) };
}

export const dentro = (js: Janela[], t: number) => js.some((j) => t >= j.ini && t < j.fim);

export type Aviso = 'clique' | 'rangeu' | 'cobre' | 'vigia' | 'vigiaVem' | 'estalo' | 'falsa';
/** o que entregou o herói: girar fora do barulho, girar com o vigia perto, ou a engrenagem estalando */
export type Causa = 'rangido' | 'vigia' | 'estalo';

export interface Jogo {
  t: number;
  variante: Variante;
  padrao: Padrao;
  voltas: number;
  ang: number;
  vel: number;
  barulho: number;
  /** o calor da engrenagem (0 a 1): no 1, ESTALO */
  calor: number;
  ultimoRangido: number;
  /** quanto barulho veio de cada coisa (para dizer o que deu errado) */
  culpa: Record<Causa, number>;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'feito' | 'pego' | null;
}

export function novoJogo(variante: Variante, voltas = 8, semente = Math.floor(Math.random() * 1e9)): Jogo {
  return {
    t: 0,
    variante,
    padrao: gerar(variante, semente),
    voltas,
    ang: 0,
    vel: 0,
    barulho: 0,
    calor: 0,
    ultimoRangido: -9,
    culpa: { rangido: 0, vigia: 0, estalo: 0 },
    avisos: [],
    fim: null,
  };
}

export const progresso = (j: Jogo) => Math.min(1, j.ang / (360 * j.voltas));

/** O que mais fez barulho. */
export function causa(j: Jogo): Causa {
  const c = j.culpa;
  return c.estalo >= c.vigia && c.estalo >= c.rangido ? 'estalo' : c.vigia >= c.rangido ? 'vigia' : 'rangido';
}

export function passo(j0: Jogo, girar: boolean, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, culpa: { ...j0.culpa }, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const p = j.padrao;

  if (dentro(p.cobre, j.t) && !dentro(p.cobre, j0.t)) avisar('cobre');
  if (dentro(p.vigia, j.t) && !dentro(p.vigia, j0.t)) avisar('vigia');
  if (dentro(p.vigia, j.t + AVISO_VIGIA) && !dentro(p.vigia, j0.t + AVISO_VIGIA) && !dentro(p.vigia, j.t)) avisar('vigiaVem');
  if (p.falsas.some((f) => f > j0.t && f <= j.t)) avisar('falsa');

  j.vel = girar ? Math.min(VEL_MAX, j.vel + ACELERA * dt) : Math.max(0, j.vel - FREIA * dt);
  const antes = j.ang;
  j.ang += j.vel * dt;
  if (Math.floor(j.ang / 90) !== Math.floor(antes / 90)) avisar('clique');

  if (j.vel > 5) {
    const vigia = dentro(p.vigia, j.t);
    const coberto = dentro(p.cobre, j.t);
    const ganho = vigia ? RANGE_VIGIA : coberto ? 0 : RANGE;
    if (ganho > 0) {
      j.barulho += ganho * dt;
      j.culpa[vigia ? 'vigia' : 'rangido'] += ganho * dt;
      if (j.t - j.ultimoRangido > 0.45) {
        j.ultimoRangido = j.t;
        avisar('rangeu');
      }
    } else j.barulho = Math.max(0, j.barulho - ESVAZIA * dt);
  } else j.barulho = Math.max(0, j.barulho - ESVAZIA * dt);

  // a engrenagem esquenta girando e esfria parada; no topo, estala (nem a onda cobre)
  j.calor = j.vel > 5 ? j.calor + ESQUENTA * dt : Math.max(0, j.calor - ESFRIA * dt);
  if (j.calor >= 1) {
    j.calor = 0.6;
    j.barulho += ESTALO;
    j.culpa.estalo += ESTALO;
    avisar('estalo');
  }

  if (j.barulho >= 1) j.fim = 'pego';
  else if (progresso(j) >= 1) j.fim = 'feito';
  return j;
}
