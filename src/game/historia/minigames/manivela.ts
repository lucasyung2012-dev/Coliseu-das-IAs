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

function gerar(variante: Variante): { cobre: Janela[]; vigia: Janela[] } {
  const cobre: Janela[] = [];
  const vigia: Janela[] = [];
  if (variante === 'onda') {
    // ondas irregulares, cada vez mais curtas
    const intervalos = [3.4, 4.2, 3.0, 3.8, 2.8, 4.4, 3.2, 3.6, 2.6, 4.0, 3.0, 3.4, 2.8, 3.8, 3.2, 3.0, 3.6, 2.8, 3.4, 3.0];
    let t = 3;
    intervalos.forEach((iv, k) => {
      const dura = k < 5 ? 1.6 : k < 12 ? 1.3 : 1.05;
      cobre.push({ ini: t, fim: t + dura });
      t += iv + dura;
    });
    for (let v = 15; v < t; v += 17) vigia.push({ ini: v, fim: v + 4.2 });
  } else {
    // o TUM: batida regular que vai acelerando (o coração de lá de baixo)
    let t = 3;
    let iv = 2.6;
    for (let k = 0; k < 34; k++) {
      const dura = Math.max(0.7, 1.15 - k * 0.015);
      cobre.push({ ini: t, fim: t + dura });
      t += iv;
      iv = Math.max(1.7, iv - 0.03);
    }
    for (let v = 13; v < t; v += 14) vigia.push({ ini: v, fim: v + 3.6 });
  }
  return { cobre, vigia };
}

export const PADROES: Record<Variante, { cobre: Janela[]; vigia: Janela[] }> = { onda: gerar('onda'), tum: gerar('tum') };

export const dentro = (js: Janela[], t: number) => js.some((j) => t >= j.ini && t < j.fim);

export type Aviso = 'clique' | 'rangeu' | 'cobre' | 'vigia';

export interface Jogo {
  t: number;
  variante: Variante;
  voltas: number;
  ang: number;
  vel: number;
  barulho: number;
  ultimoRangido: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'feito' | 'pego' | null;
}

export function novoJogo(variante: Variante, voltas = 8): Jogo {
  return { t: 0, variante, voltas, ang: 0, vel: 0, barulho: 0, ultimoRangido: -9, avisos: [], fim: null };
}

export const progresso = (j: Jogo) => Math.min(1, j.ang / (360 * j.voltas));

export function passo(j0: Jogo, girar: boolean, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const p = PADROES[j.variante];

  if (dentro(p.cobre, j.t) && !dentro(p.cobre, j0.t)) avisar('cobre');
  if (dentro(p.vigia, j.t) && !dentro(p.vigia, j0.t)) avisar('vigia');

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

  if (j.barulho >= 1) j.fim = 'pego';
  else if (progresso(j) >= 1) j.fim = 'feito';
  return j;
}
