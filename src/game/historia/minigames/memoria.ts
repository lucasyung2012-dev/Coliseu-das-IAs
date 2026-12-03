/**
 * A MEMÓRIA DOS GOLPES (Cap. 3 do Cassius, no pátio do Ludus; refeito em 03/12/2026).
 * O Brutus faz uma sequência de golpes com a espada de pau, cada um de um lado (cima, baixo,
 * esquerda, direita), cada lado com a sua cor e o seu som. Depois é a sua vez: repita na ordem.
 * Errou: perde um coração e o Brutus mostra a MESMA sequência de novo.
 * Rodada 2 (03/12/2026): as sequências são sorteadas a cada tentativa (nunca o mesmo golpe três vezes
 * seguidas); o Brutus fica mais rápido a cada rodada (0,8 s até 0,52 s por golpe) e você também tem
 * de responder rápido (um relógio por golpe, que encurta). Nas duas últimas rodadas ele mistura
 * FINTAS: um golpe cinza, sem cor, que não vale e não se repete.
 * Rodada 3 (03/12/2026): a terceira rodada é AO CONTRÁRIO (repita do último para o primeiro), e
 * `causa` guarda o que deu errado (demorou, repetiu a finta, esqueceu de inverter, ou errou o lado).
 */

export type Golpe = 'cima' | 'baixo' | 'esq' | 'dir';
export const GOLPES: Golpe[] = ['cima', 'dir', 'baixo', 'esq'];
/** Golpes de verdade de cada rodada (sem contar as fintas). */
export const TAMANHOS = [3, 4, 5, 6, 7];
/** Fintas de cada rodada. */
export const FINTAS = [0, 0, 0, 1, 2];
export const VIDAS = 3;
/** Como repetir cada rodada: na ordem, ou ao contrário (do último para o primeiro). */
export const MODOS: ('normal' | 'reverso')[] = ['normal', 'normal', 'reverso', 'normal', 'normal'];
export const PAUSA_VEZ = 0.5;
export const intervalo = (rodada: number) => 0.8 - rodada * 0.07;
/** Quanto tempo você tem para cada golpe da resposta (o primeiro ganha um respiro a mais). */
export const tempoToque = (rodada: number, primeiro: boolean) => 2.4 - rodada * 0.25 + (primeiro ? 1 : 0);

export interface Lance {
  g: Golpe;
  finta: boolean;
}

function sorteio(semente: number) {
  let s = Math.floor(Math.abs(semente)) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
/** Sorteia as rodadas: nunca o mesmo golpe três vezes seguidas; fintas nunca na ponta nem juntas. */
export function montar(semente: number): Lance[][] {
  const r = sorteio(semente * 17 + 5);
  return TAMANHOS.map((n, k) => {
    const reais: Golpe[] = [];
    while (reais.length < n) {
      const g = GOLPES[Math.floor(r() * 4)]!;
      if (reais.length >= 2 && reais[reais.length - 1] === g && reais[reais.length - 2] === g) continue;
      reais.push(g);
    }
    const out: Lance[] = reais.map((g) => ({ g, finta: false }));
    // as fintas entram entre dois golpes de verdade (posições 1..n-1, sem repetir lugar)
    const lugares = new Set<number>();
    while (lugares.size < FINTAS[k]!) lugares.add(1 + Math.floor(r() * (n - 1)));
    [...lugares]
      .sort((a, b) => b - a)
      .forEach((p) => out.splice(p, 0, { g: GOLPES[Math.floor(r() * 4)]!, finta: true }));
    return out;
  });
}
/** Só os golpes que valem, na ordem em que o Brutus fez. */
export const reais = (l: Lance[]) => l.filter((x) => !x.finta).map((x) => x.g);
/** O que você tem de repetir nesta rodada (na ordem, ou ao contrário). */
export const resposta = (l: Lance[], rodada: number) => (MODOS[rodada] === 'reverso' ? [...reais(l)].reverse() : reais(l));
export type Causa = 'demorou' | 'finta' | 'ordem' | 'errou';

export type Aviso = 'mostra' | 'finta' | 'vez' | 'acertou' | 'errou' | 'demorou' | 'rodada' | 'acabou';
export interface Jogo {
  t: number;
  sequencias: Lance[][];
  rodada: number;
  etapa: 'mostra' | 'vez' | 'certo' | 'errou';
  etapaT: number;
  mostrado: number; // quantos golpes o Brutus já mostrou
  resposta: Golpe[];
  ultimoToque: number;
  vidas: number;
  /** O que deu errado da última vez. */
  causa: Causa | null;
  avisos: { tipo: Aviso; t: number; g?: Golpe }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(semente = Math.floor(Math.random() * 1e6)): Jogo {
  return { t: 0, sequencias: montar(semente), rodada: 0, etapa: 'mostra', etapaT: 0.6, mostrado: 0, resposta: [], ultimoToque: 0, vidas: VIDAS, causa: null, avisos: [], fim: null };
}

/** O lance que o Brutus está mostrando agora (ou null). */
export function mostrando(j: Jogo): Lance | null {
  if (j.etapa !== 'mostra' || j.mostrado === 0) return null;
  const desde = j.t - (j.etapaT + (j.mostrado - 1) * intervalo(j.rodada));
  return desde < intervalo(j.rodada) * 0.75 ? j.sequencias[j.rodada]![j.mostrado - 1]! : null;
}
/** Quanto do relógio do golpe atual já passou (0 a 1), na sua vez. */
export function relogio(j: Jogo) {
  if (j.etapa !== 'vez') return 0;
  return Math.min(1, (j.t - j.ultimoToque) / tempoToque(j.rodada, j.resposta.length === 0));
}

export function passo(j0: Jogo, toque: Golpe | null, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso, g?: Golpe) => (j.avisos = [...j.avisos, { tipo, t: j.t, g }]);
  const lances = j.sequencias[j.rodada]!;
  const seq = resposta(lances, j.rodada);
  const errar = (tipo: Causa) => {
    j.causa = tipo;
    j.vidas--;
    j.etapa = 'errou';
    j.etapaT = j.t;
    avisar('errou');
    if (tipo === 'demorou') avisar('demorou');
    if (j.vidas <= 0) {
      j.fim = 'perdeu';
      avisar('acabou');
    }
  };

  if (j.etapa === 'mostra') {
    const iv = intervalo(j.rodada);
    while (j.mostrado < lances.length && j.t >= j.etapaT + j.mostrado * iv) {
      const l = lances[j.mostrado]!;
      avisar(l.finta ? 'finta' : 'mostra', l.g);
      j.mostrado++;
    }
    if (j.mostrado >= lances.length && j.t >= j.etapaT + lances.length * iv + PAUSA_VEZ) {
      j.etapa = 'vez';
      j.etapaT = j.t;
      j.ultimoToque = j.t;
      j.resposta = [];
      avisar('vez');
    }
    return j;
  }
  if (j.etapa === 'vez') {
    if (toque) {
      j.ultimoToque = j.t;
      if (seq[j.resposta.length] === toque) {
        j.resposta = [...j.resposta, toque];
        avisar('acertou', toque);
        if (j.resposta.length === seq.length) {
          j.etapa = 'certo';
          j.etapaT = j.t;
          avisar('rodada');
        }
      } else {
        const naOrdem = reais(lances)[j.resposta.length];
        const fintas = lances.filter((l) => l.finta).map((l) => l.g);
        errar(MODOS[j.rodada] === 'reverso' && toque === naOrdem ? 'ordem' : fintas.includes(toque) ? 'finta' : 'errou');
      }
    } else if (j.t - j.ultimoToque > tempoToque(j.rodada, j.resposta.length === 0)) errar('demorou');
    return j;
  }
  if (j.etapa === 'certo' && j.t - j.etapaT > 1.1) {
    if (j.rodada + 1 >= j.sequencias.length) {
      j.fim = 'ganhou';
      avisar('acabou');
      return j;
    }
    j.rodada++;
    j.etapa = 'mostra';
    j.etapaT = j.t + 0.3;
    j.mostrado = 0;
    j.resposta = [];
  }
  if (j.etapa === 'errou' && j.t - j.etapaT > 1.2) {
    j.etapa = 'mostra';
    j.etapaT = j.t + 0.3;
    j.mostrado = 0;
    j.resposta = [];
  }
  return j;
}
