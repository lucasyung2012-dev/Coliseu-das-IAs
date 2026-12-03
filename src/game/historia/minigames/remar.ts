/**
 * O TAMBOR DO FEITOR (Cap. 2 do Octavius, o porão da galé; refeito em 03/12/2026).
 * Antes não tinha ritmo de verdade e os dois lados tinham o mesmo som.
 * Agora é um jogo de ritmo de 2 pistas: o Feitor bate o tambor, e as batidas descem.
 *  - TUM (grave, vermelho) é o remo da ESQUERDA; TÁ (agudo, azul) é o da DIREITA.
 *  - Os dois juntos: reme dos dois lados.
 *  - No tempo certo, o RITMO da galé sobe; errou ou remou à toa, cai. Se cair a zero, o Feitor
 *    manda você "limpar o casco por fora" (tenta de novo).
 * Três trechos, cada um mais rápido.
 */

export type Lado = 'e' | 'd';
export interface Nota {
  id: number;
  t: number;
  lado: Lado;
  trecho: number;
}

/** Cada letra é meio tempo: e = TUM, d = TÁ, b = os dois, . = nada. */
export const TRECHOS: { bpm: number; ritmo: string }[] = [
  { bpm: 76, ritmo: 'e...d...e...d...e...d...b.......e...e...d...d...b.......' },
  { bpm: 92, ritmo: 'e.d.e.d.e.e.d...d.d.e...b...e.d.b...e.e.d.d.e.d.b.......' },
  { bpm: 108, ritmo: 'e.d.e.d.eed.d.e.b.e.d.dde.e.d.b.e.e.d.ded.b.e.d.b.b.....' },
];
export const ENTRADA = 2.2; // segundos antes da 1ª batida
export const PAUSA = 2.4; // entre os trechos

export const NOTAS: Nota[] = (() => {
  const out: Nota[] = [];
  let t = ENTRADA;
  TRECHOS.forEach((tr, k) => {
    const meio = 30 / tr.bpm;
    [...tr.ritmo].forEach((c, i) => {
      const quando = t + i * meio;
      if (c === 'e' || c === 'b') out.push({ id: out.length, t: quando, lado: 'e', trecho: k });
      if (c === 'd' || c === 'b') out.push({ id: out.length, t: quando, lado: 'd', trecho: k });
    });
    t += tr.ritmo.length * meio + PAUSA;
  });
  return out;
})();
export const DURACAO = NOTAS[NOTAS.length - 1]!.t + 1;
/** O começo de cada trecho (para o aviso "MAIS RÁPIDO!"). */
export const INICIO_TRECHO = TRECHOS.map((_, k) => NOTAS.find((n) => n.trecho === k)!.t);

export const PERFEITO = 0.07;
export const BOM = 0.15;
export const RITMO_INICIO = 0.6;
export const GANHA = { perfeito: 0.045, bom: 0.025 };
export const PERDE = { errou: 0.13, atoa: 0.05 };

export type Nota_ = 'perfeito' | 'bom' | 'errou' | 'atoa';
export type Aviso = Nota_ | 'tum' | 'ta' | 'trecho' | 'remou';

export interface Jogo {
  t: number;
  feitas: Record<number, Nota_>;
  ritmo: number;
  acertos: number;
  proxBatida: number; // índice da próxima nota que o tambor ainda vai tocar
  avisos: { tipo: Aviso; t: number; lado?: Lado }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(): Jogo {
  return { t: 0, feitas: {}, ritmo: RITMO_INICIO, acertos: 0, proxBatida: 0, avisos: [], fim: null };
}

export interface Entrada {
  e: boolean; // apertou a esquerda neste quadro
  d: boolean;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, feitas: { ...j0.feitas }, avisos: j0.avisos.filter((a) => j0.t - a.t < 1.5) };
  const avisar = (tipo: Aviso, lado?: Lado) => (j.avisos = [...j.avisos, { tipo, t: j.t, lado }]);

  // o tambor do Feitor toca cada batida no tempo dela
  while (j.proxBatida < NOTAS.length && NOTAS[j.proxBatida]!.t <= j.t) {
    const n = NOTAS[j.proxBatida]!;
    avisar(n.lado === 'e' ? 'tum' : 'ta', n.lado);
    if (INICIO_TRECHO.includes(n.t) && n.trecho > 0 && n.lado === NOTAS.find((x) => x.t === n.t)!.lado) avisar('trecho');
    j.proxBatida++;
  }

  for (const lado of ['e', 'd'] as Lado[]) {
    if (!ent[lado]) continue;
    avisar('remou', lado);
    const alvo = NOTAS.find((n) => n.lado === lado && !j.feitas[n.id] && Math.abs(n.t - j.t) <= BOM);
    if (!alvo) {
      j.ritmo -= PERDE.atoa;
      avisar('atoa', lado);
      continue;
    }
    const nota: Nota_ = Math.abs(alvo.t - j.t) <= PERFEITO ? 'perfeito' : 'bom';
    j.feitas[alvo.id] = nota;
    j.acertos++;
    j.ritmo += GANHA[nota];
    avisar(nota, lado);
  }

  // as batidas que passaram sem remo
  for (const n of NOTAS) {
    if (n.t > j.t - BOM) break;
    if (j.feitas[n.id]) continue;
    j.feitas[n.id] = 'errou';
    j.ritmo -= PERDE.errou;
    avisar('errou', n.lado);
  }

  j.ritmo = Math.min(1, j.ritmo);
  if (j.ritmo <= 0) {
    j.ritmo = 0;
    j.fim = 'perdeu';
  } else if (j.t >= DURACAO) j.fim = 'ganhou';
  return j;
}
