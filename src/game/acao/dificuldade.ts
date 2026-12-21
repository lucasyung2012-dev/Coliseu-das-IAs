import { useSyncExternalStore } from 'react';

/**
 * A DIFICULDADE DAS LUTAS (21/12/2026, aprovado pelo Lucas): FÁCIL, NORMAL ou DIFÍCIL, nas Configurações. Vale para
 * as lutas da História, as Ondas e o modo ação. NORMAL é o jogo como ele é. A escolha fica só neste aparelho
 * (localStorage, chave própria), nunca no save do jogo.
 * (A dificuldade do Modo Treino do Arcade é outra coisa: game/conta.ts.)
 */
export type DificuldadeLuta = 'facil' | 'normal' | 'dificil';
export const DIFICULDADES_LUTA: DificuldadeLuta[] = ['facil', 'normal', 'dificil'];

export interface MultDificuldade {
  /** A vida dos inimigos. */
  vida: number;
  /** O dano que eles fazem no gladiador. */
  dano: number;
  /** Quanto dura o aviso dos ataques (o brilho, o desenho no chão). */
  aviso: number;
  /** A janela da defesa perfeita (e da esquiva perfeita). */
  janela: number;
}

export const DIFICULDADES: Record<DificuldadeLuta, MultDificuldade> = {
  facil: { vida: 0.7, dano: 0.7, aviso: 1.3, janela: 1.3 },
  normal: { vida: 1, dano: 1, aviso: 1, janela: 1 },
  dificil: { vida: 1.25, dano: 1.25, aviso: 0.8, janela: 0.75 },
};

// RASCUNHO: o Lucas reescreve
export const NOMES_DIFICULDADE_LUTA: Record<DificuldadeLuta, string> = { facil: 'FÁCIL', normal: 'NORMAL', dificil: 'DIFÍCIL' };
// RASCUNHO: o Lucas reescreve
export const EXPLICA_DIFICULDADE_LUTA: Record<DificuldadeLuta, string> = {
  facil: 'Inimigos com menos vida e batendo mais fraco. Os avisos duram mais e a defesa perfeita é mais fácil. O recorde das Ondas e as notas não contam.',
  normal: 'O jogo do jeito que ele foi feito.',
  dificil: 'Inimigos com mais vida e batendo mais forte. Os avisos são mais curtos e a defesa perfeita é mais difícil.',
};

export const CHAVE_DIFICULDADE_LUTA = 'coliseu.dificuldade.luta';
const ehDificuldade = (x: unknown): x is DificuldadeLuta => x === 'facil' || x === 'normal' || x === 'dificil';

function ler(): DificuldadeLuta {
  try {
    const d = localStorage.getItem(CHAVE_DIFICULDADE_LUTA);
    return ehDificuldade(d) ? d : 'normal';
  } catch {
    return 'normal';
  }
}

let atual: DificuldadeLuta = ler();
const ouvintes = new Set<() => void>();

/** A dificuldade escolhida agora (NORMAL se nunca escolheu ou se o aparelho não guarda nada). */
export const dificuldadeLuta = (): DificuldadeLuta => atual;

export function escolherDificuldadeLuta(d: DificuldadeLuta) {
  atual = d;
  try {
    localStorage.setItem(CHAVE_DIFICULDADE_LUTA, d);
  } catch {
    /* vale só nesta visita */
  }
  ouvintes.forEach((f) => f());
}

export function useDificuldadeLuta(): DificuldadeLuta {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => atual,
    () => atual,
  );
}

/** Recordes e notas só contam no NORMAL e no DIFÍCIL (no FÁCIL ficaria injusto). */
export const contaRecorde = (d: DificuldadeLuta = atual) => d !== 'facil';

/**
 * "FICOU DIFÍCIL?": depois de perder 3 vezes seguidas a mesma luta, oferece o FÁCIL (uma vez só por luta). As
 * derrotas seguidas ficam na sessão; as lutas em que já ofereceu ficam no aparelho.
 */
export const DERROTAS_PARA_OFERECER = 3;
const CHAVE_DERROTAS = 'coliseu.dificuldade.derrotas';
const CHAVE_OFERECIDAS = 'coliseu.dificuldade.oferecidas';

function lerJson<T>(guarda: Storage | undefined, chave: string, padrao: T): T {
  try {
    const v = guarda?.getItem(chave);
    return v ? (JSON.parse(v) as T) : padrao;
  } catch {
    return padrao;
  }
}
function gravarJson(guarda: Storage | undefined, chave: string, v: unknown) {
  try {
    guarda?.setItem(chave, JSON.stringify(v));
  } catch {
    /* sem armazenamento */
  }
}
const sessao = () => (typeof sessionStorage === 'undefined' ? undefined : sessionStorage);
const aparelho = () => (typeof localStorage === 'undefined' ? undefined : localStorage);

/** Perdeu esta luta: conta mais uma derrota seguida e diz se é hora de oferecer o FÁCIL. */
export function perdeuLuta(luta: string): boolean {
  const derrotas = lerJson<Record<string, number>>(sessao(), CHAVE_DERROTAS, {});
  const n = (derrotas[luta] ?? 0) + 1;
  gravarJson(sessao(), CHAVE_DERROTAS, { ...derrotas, [luta]: n });
  if (n < DERROTAS_PARA_OFERECER || atual === 'facil') return false;
  return !lerJson<string[]>(aparelho(), CHAVE_OFERECIDAS, []).includes(luta);
}
/** Venceu: zera as derrotas seguidas desta luta. */
export function venceuLuta(luta: string) {
  const derrotas = lerJson<Record<string, number>>(sessao(), CHAVE_DERROTAS, {});
  if (!(luta in derrotas)) return;
  const { [luta]: _, ...resto } = derrotas;
  void _;
  gravarJson(sessao(), CHAVE_DERROTAS, resto);
}
/** Já ofereceu o FÁCIL nesta luta (aceitando ou não): não oferece de novo. */
export function ofereceuFacil(luta: string) {
  const ja = lerJson<string[]>(aparelho(), CHAVE_OFERECIDAS, []);
  if (!ja.includes(luta)) gravarJson(aparelho(), CHAVE_OFERECIDAS, [...ja, luta].slice(-200));
}
