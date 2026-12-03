/**
 * A MANIVELA (o "ritmo": guincho do porto no Cap. 1 do Octavius e comporta do hipogeu no final;
 * refeito em 03/12/2026). Antes era apertar no tempo de um ponteiro. Agora:
 *  - SEGURE para girar a manivela. A engrenagem é velha e RANGE.
 *  - O rangido só passa despercebido quando um barulho maior cobre: a onda batendo no cais
 *    (porto) ou o TUM (hipogeu). Esses barulhos vêm numa faixa que você vê chegando.
 *  - A manivela tem embalo: soltou, ela ainda gira um pouquinho (solte antes de o barulho acabar).
 *  - Quando o guarda passa perto (porto) ou o olho abre no túnel (hipogeu), nem o barulho cobre:
 *    pare de girar.
 *  - O medidor de BARULHO enche com rangido descoberto e esvazia devagar. Cheio: pego.
 *  - (03/12/2026) A ENGRENAGEM ESQUENTA: girando, o ponteiro dela sobe; parada, desce. Se chegar
 *    no topo, ela dá um ESTALO que nem a onda cobre. Por isso não dá para girar a onda inteira de
 *    olhos fechados nas ondas duplas do fim: solte no vãozinho entre elas.
 *  - Lá pelo meio, vêm ondas DUPLAS (duas seguidas, com um vão curto) e ondas FALSAS (um
 *    respingo que parece onda mas não chega ao cais; só a faixa diz a verdade).
 */

export type Variante = 'onda' | 'tum';

export interface Janela {
  ini: number;
  fim: number;
}

export const VEL_MAX = 300; // graus por segundo
export const ACELERA = 1400;
export const FREIA = 1000; // o embalo: quanto tempo para parar
export const RANGE = 0.42; // barulho por segundo girando sem cobertura
export const RANGE_VIGIA = 1.1; // girando com o vigia perto
export const ESVAZIA = 0.1;
export const ESQUENTA = 0.5; // calor da engrenagem por segundo girando
export const ESFRIA = 0.45;
export const ESTALO = 0.34; // barulho de um estalo (nem a onda cobre)
/** quanto tempo antes o vigia dá sinal (passos, a luz da lanterna; o olho tremendo) */
export const AVISO_VIGIA = 3;

function gerar(variante: Variante): { cobre: Janela[]; vigia: Janela[]; falsas: number[] } {
  const cobre: Janela[] = [];
  const vigia: Janela[] = [];
  const falsas: number[] = [];
  if (variante === 'onda') {
    // ondas irregulares, cada vez mais curtas e mais juntas; do meio em diante, umas duplas
    const intervalos = [3.4, 4.2, 3.0, 3.8, 2.8, 4.4, 3.2, 3.6, 2.6, 4.0, 3.0, 3.4, 2.8, 3.8, 3.2, 3.0, 3.6, 2.8, 3.4, 3.0];
    let t = 3;
    intervalos.forEach((iv, k) => {
      const dura = k < 5 ? 1.6 : k < 12 ? 1.3 : 1.05;
      const passa = k < 5 ? 1 : k < 12 ? 0.9 : 0.8; // as ondas do fim chegam mais rápido
      if (k >= 6 && k % 3 === 0) {
        // a onda dupla: duas batidas com um vão curto entre elas
        cobre.push({ ini: t, fim: t + 0.95 }, { ini: t + 1.5, fim: t + 2.45 });
        t += 2.45 + iv * passa;
      } else {
        cobre.push({ ini: t, fim: t + dura });
        t += dura + iv * passa;
      }
      // a onda falsa: um respingo no meio do intervalo (do 2º terço em diante)
      if (k >= 4 && k % 2 === 0) falsas.push(t - (iv * passa) / 2);
    });
    for (let v = 15; v < t; v += 17) vigia.push({ ini: v, fim: v + 4.2 });
  } else {
    // o TUM: batida regular que vai acelerando (o coração de lá de baixo)
    let t = 3;
    let iv = 2.6;
    for (let k = 0; k < 34; k++) {
      const dura = Math.max(0.7, 1.15 - k * 0.015);
      cobre.push({ ini: t, fim: t + dura });
      // o eco falso (um "tuc" baixinho que não cobre nada)
      if (k >= 6 && k % 3 === 1) falsas.push(t + dura + (iv - dura) / 2);
      t += iv;
      iv = Math.max(1.7, iv - 0.03);
    }
    for (let v = 13; v < t; v += 14) vigia.push({ ini: v, fim: v + 3.6 });
  }
  return { cobre, vigia, falsas };
}

export const PADROES: Record<Variante, { cobre: Janela[]; vigia: Janela[]; falsas: number[] }> = { onda: gerar('onda'), tum: gerar('tum') };

export const dentro = (js: Janela[], t: number) => js.some((j) => t >= j.ini && t < j.fim);

export type Aviso = 'clique' | 'rangeu' | 'cobre' | 'vigia' | 'vigiaVem' | 'estalo' | 'falsa';

export interface Jogo {
  t: number;
  variante: Variante;
  voltas: number;
  ang: number;
  vel: number;
  barulho: number;
  /** o calor da engrenagem (0 a 1): no 1, ESTALO */
  calor: number;
  ultimoRangido: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'feito' | 'pego' | null;
}

export function novoJogo(variante: Variante, voltas = 8): Jogo {
  return { t: 0, variante, voltas, ang: 0, vel: 0, barulho: 0, calor: 0, ultimoRangido: -9, avisos: [], fim: null };
}

export const progresso = (j: Jogo) => Math.min(1, j.ang / (360 * j.voltas));

export function passo(j0: Jogo, girar: boolean, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const p = PADROES[j.variante];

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
      if (j.t - j.ultimoRangido > 0.45) {
        j.ultimoRangido = j.t;
        avisar('rangeu');
      }
    } else j.barulho = Math.max(0, j.barulho - ESVAZIA * dt);
  } else j.barulho = Math.max(0, j.barulho - ESVAZIA * dt);

  // a engrenagem esquenta girando e esfria parada; no topo, estala (nem a onda cobre)
  j.calor = j.vel > 5 ? j.calor + ESQUENTA * dt : Math.max(0, j.calor - ESFRIA * dt);
  if (j.calor >= 1) {
    j.calor = 0.45;
    j.barulho += ESTALO;
    avisar('estalo');
  }

  if (j.barulho >= 1) j.fim = 'pego';
  else if (progresso(j) >= 1) j.fim = 'feito';
  return j;
}
