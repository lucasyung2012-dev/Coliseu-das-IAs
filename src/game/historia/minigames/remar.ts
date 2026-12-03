/**
 * O TAMBOR DO FEITOR (Cap. 2 do Octavius, o porão da galé; refeito em 03/12/2026).
 * Jogo de ritmo de 2 pistas: o Feitor bate o tambor, e as batidas descem.
 *  - TUM (grave, vermelho) é o remo da ESQUERDA; TA (agudo, azul) é o da DIREITA.
 *  - Os dois juntos: reme dos dois lados.
 *  - Como o Feitor falou: "errou quatro, vai limpar o casco por fora". Cada batida perdida, ou
 *    remada fora do tempo, é um ERRO (4 marcas). Uma boa sequência (ACERTOS_PERDOA seguidos)
 *    apaga uma marca: o Feitor esquece.
 *  - Antes de tudo, o Feitor toca um compasso de ENSAIO: dá para errar à vontade.
 * Três trechos, cada um mais rápido.
 */

export type Lado = 'e' | 'd';
export interface Nota {
  id: number;
  t: number;
  lado: Lado;
  trecho: number;
  /** o compasso de ensaio: errar não conta */
  ensaio?: boolean;
}

/** Cada letra é meio tempo: e = TUM, d = TA, b = os dois, . = nada. */
export const ENSAIO = 'e...d...e...d...';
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
    const ritmo = k === 0 ? ENSAIO + tr.ritmo : tr.ritmo;
    [...ritmo].forEach((c, i) => {
      const quando = t + i * meio;
      const ensaio = k === 0 && i < ENSAIO.length;
      if (c === 'e' || c === 'b') out.push({ id: out.length, t: quando, lado: 'e', trecho: k, ensaio });
      if (c === 'd' || c === 'b') out.push({ id: out.length, t: quando, lado: 'd', trecho: k, ensaio });
    });
    t += ritmo.length * meio + PAUSA;
  });
  return out;
})();
export const DURACAO = NOTAS[NOTAS.length - 1]!.t + 1;
/** O começo de cada trecho (para o aviso "ACELERA!"). */
export const INICIO_TRECHO = TRECHOS.map((_, k) => NOTAS.find((n) => n.trecho === k && !n.ensaio)!.t);
/** Quando acaba o ensaio. */
export const FIM_ENSAIO = INICIO_TRECHO[0]! - 0.2;

export const PERFEITO = 0.07;
export const BOM = 0.16;
export const ERROS = 4;
export const ACERTOS_PERDOA = 8;

export type Nota_ = 'perfeito' | 'bom' | 'errou' | 'atoa';
export type Aviso = Nota_ | 'tum' | 'ta' | 'trecho' | 'remou' | 'perdoou' | 'marca';

export interface Jogo {
  t: number;
  feitas: Record<number, Nota_>;
  /** as marcas de erro (4 = perdeu) */
  erros: number;
  /** acertos seguidos (para apagar uma marca) */
  seguidos: number;
  acertos: number;
  proxBatida: number; // índice da próxima nota que o tambor ainda vai tocar
  avisos: { tipo: Aviso; t: number; lado?: Lado }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(): Jogo {
  return { t: 0, feitas: {}, erros: 0, seguidos: 0, acertos: 0, proxBatida: 0, avisos: [], fim: null };
}

export interface Entrada {
  e: boolean; // apertou a esquerda neste quadro
  d: boolean;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, feitas: { ...j0.feitas }, avisos: j0.avisos.filter((a) => j0.t - a.t < 1.5) };
  const avisar = (tipo: Aviso, lado?: Lado) => (j.avisos = [...j.avisos, { tipo, t: j.t, lado }]);
  const ensaio = j.t < FIM_ENSAIO;
  const errar = (lado: Lado) => {
    j.seguidos = 0;
    if (ensaio) return;
    j.erros++;
    avisar('marca', lado);
  };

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
      avisar('atoa', lado);
      errar(lado);
      continue;
    }
    const nota: Nota_ = Math.abs(alvo.t - j.t) <= PERFEITO ? 'perfeito' : 'bom';
    j.feitas[alvo.id] = nota;
    j.acertos++;
    j.seguidos++;
    if (j.seguidos >= ACERTOS_PERDOA && j.erros > 0) {
      j.erros--;
      j.seguidos = 0;
      avisar('perdoou');
    }
    avisar(nota, lado);
  }

  // as batidas que passaram sem remo
  for (const n of NOTAS) {
    if (n.t > j.t - BOM) break;
    if (j.feitas[n.id]) continue;
    j.feitas[n.id] = 'errou';
    avisar('errou', n.lado);
    if (n.ensaio) continue;
    errar(n.lado);
  }

  if (j.erros >= ERROS) {
    j.erros = ERROS;
    j.fim = 'perdeu';
  } else if (j.t >= DURACAO) j.fim = 'ganhou';
  return j;
}
