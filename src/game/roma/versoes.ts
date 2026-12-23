import type { Capitulo } from '../historia/roteiro';

/**
 * O PRÉDIO QUE MUDA COM A HISTÓRIA (23/12/2026, o Lucas: "A história abre numa biblioteca e, quando a Roma abre, você
 * vai para outra biblioteca. Isso não bate."). O mesmo prédio da Roma 3D tem uma versão para cada pedaço da história.
 * Este arquivo é leve de propósito (a tela da História usa sem baixar a cidade): só os nomes das versões e qual vale
 * agora. As plantas de cada versão ficam em versoesDosPredios.ts (junto com a cidade).
 *
 * A Biblioteca do Campo de Marte:
 * - "antes": a noite do Ato 1, antes do fogo (estantes cheias, a ala leste inteira, ninguém de obra);
 * - "obra": depois do incêndio (a ala queimada, os andaimes, a faixa REABRE EM BREVE): é a da Roma de sempre;
 * - "reaberta": o fim da história (f-biblioteca), consertada e cheia de luz.
 */
export type VersaoBiblioteca = 'antes' | 'obra' | 'reaberta';
export interface VersoesRoma {
  biblioteca?: VersaoBiblioteca;
}

/** A cena com o fogo da Biblioteca (a fase "Biblioteca em chamas"): daí em diante ela está em obra. */
export const CENA_DO_FOGO = 'c1-salao';
/** A cena da Biblioteca reaberta (o fim): daí em diante ela está pronta. */
export const CENA_DA_REABERTURA = 'f-biblioteca';

/** Onde fica uma cena na lista dos capítulos: [capítulo (1, 2...), índice da cena], ou null se não tem. */
function ondeFica(caps: readonly Capitulo[], id: string): [number, number] | null {
  for (let k = 0; k < caps.length; k++) {
    const i = caps[k]!.cenas.findIndex((c) => c.id === id);
    if (i >= 0) return [k + 1, i];
  }
  return null;
}
const antes = (a: [number, number], b: [number, number]) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);

/**
 * Qual Biblioteca vale neste ponto da história (o capítulo e a cena do save). Depois do último capítulo (a história
 * acabou) é a reaberta. Sem as duas cenas na lista (os caminhos antigos), a de sempre.
 */
export function faseDaBiblioteca(caps: readonly Capitulo[], capitulo: number, cena: number): VersaoBiblioteca {
  const fogo = ondeFica(caps, CENA_DO_FOGO);
  const fim = ondeFica(caps, CENA_DA_REABERTURA);
  if (!fogo || !fim) return 'obra';
  if (capitulo > caps.length) return 'reaberta';
  const aqui: [number, number] = [capitulo, cena];
  if (antes(aqui, fogo)) return 'antes';
  if (antes(aqui, fim)) return 'obra';
  return 'reaberta';
}
