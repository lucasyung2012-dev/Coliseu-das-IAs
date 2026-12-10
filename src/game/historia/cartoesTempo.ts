/**
 * OS CARTÕES DE TEMPO (10/12/2026, docs/PLANO-LUDUS-FORJA.md §6, "O tempo passando"). Depois de um corte forte
 * na história, uma tela preta com uma frase curta e a LUA, que vai mudando: cheia na Noite das Três Estrelas,
 * diminuindo pelas três semanas, e nova no dia dos Grandes Jogos. Sem calendário: o jogador sente o tempo pela lua.
 *
 * O cartão aparece ANTES da cena (pelo id da cena), não é uma cena nova: os números das cenas não mudam e
 * nenhum save pula de lugar. Toque para pular. As frases são rascunho: o Lucas reescreve.
 */
export interface CartaoTempo {
  /** O id da cena da história única que vem logo depois do cartão. */
  antesDe: string;
  /** O dia da história (1 = a Noite das Três Estrelas, 21 = os Grandes Jogos). */
  dia: number;
  /** A frase curta do cartão. */
  frase: string;
}

/** A tabela do plano, na ordem dos dias. */
export const CARTOES_TEMPO: CartaoTempo[] = [
  // Dia 1: o Ato 1, a Noite das Três Estrelas (lua cheia)
  { antesDe: 'c1-treino-paginas', dia: 1, frase: 'Três semanas antes dos Grandes Jogos' },
  // Dia 2: o Helios é pego no telhado
  { antesDe: 'u2-corte-0', dia: 2, frase: 'Na noite seguinte' },
  // Dia 3 a 10: o Cassius nas Correntes de Bronze; a semana na cela, e a primeira luta na arena
  { antesDe: 'c2-arena', dia: 10, frase: 'Uma semana depois' },
  // Dia 3 a 14: o Octavius nas galés; duas semanas remando até a tempestade
  { antesDe: 'o2-planejar', dia: 14, frase: 'Duas semanas no mar' },
  // Dia 15: o Ato 3, o Encontro no Ludus
  { antesDe: 'u3-corte-0', dia: 15, frase: 'Duas semanas depois da noite das estrelas' },
  // Dia 16 a 20: o Ato 4, as noites em Roma (a lua diminuindo)
  { antesDe: 'u4-corte-0', dia: 16, frase: 'A primeira noite fora do Ludus' },
  { antesDe: 'u4-corte-1', dia: 17, frase: 'Outra noite' },
  { antesDe: 'u4-corte-2', dia: 18, frase: 'Mais uma noite' },
  { antesDe: 'u4-corte-3', dia: 19, frase: 'A lua quase sumiu' },
  { antesDe: 'u4-corte-4', dia: 20, frase: 'O último dia antes dos Jogos' },
  // Dia 21: o Ato 5, os Grandes Jogos (lua nova; o prólogo do Brutus é a véspera)
  { antesDe: 'u5-corte-0', dia: 21, frase: 'Os Grandes Jogos. Noite sem lua' },
];

/** O cartão que vem antes desta cena (ou nada). */
export function cartaoAntesDe(idCena: string | undefined): CartaoTempo | undefined {
  return idCena ? CARTOES_TEMPO.find((c) => c.antesDe === idCena) : undefined;
}

/**
 * Quanto da lua está aceso no dia (1 = cheia, 0 = nova). Do dia 1 ao 21 ela só diminui:
 * é a lua minguando, da noite das estrelas até os Jogos.
 */
export function luzDaLua(dia: number): number {
  const f = 1 - (dia - 1) / 20;
  return Math.max(0, Math.min(1, Math.round(f * 100) / 100));
}

/** O nome da lua do dia (para quem lê a tela com leitor de tela). */
export function nomeDaLua(dia: number): string {
  const f = luzDaLua(dia);
  if (f >= 0.97) return 'lua cheia';
  if (f <= 0.03) return 'lua nova';
  if (f > 0.6) return 'lua minguando, quase cheia';
  if (f >= 0.4) return 'meia lua';
  return 'um fio de lua';
}

/**
 * Os pixels da lua: uma grade `n` x `n`. 0 = fora, 1 = lado escuro (só o contorno, bem fraco), 2 = aceso,
 * 3 = cratera no lado aceso. Lua minguando: o lado aceso é o da esquerda e a sombra vem da direita.
 */
export function pixelsDaLua(luz: number, n = 16): number[][] {
  const r = n / 2;
  const k = 2 * luz - 1;
  const crateras = [
    [0.38, 0.35, 0.16],
    [0.62, 0.6, 0.12],
    [0.3, 0.68, 0.1],
    [0.55, 0.25, 0.08],
  ] as const;
  const grade: number[][] = [];
  for (let y = 0; y < n; y++) {
    const linha: number[] = [];
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5 - r) / r;
      const v = (y + 0.5 - r) / r;
      if (u * u + v * v > 1) {
        linha.push(0);
        continue;
      }
      const meia = Math.sqrt(1 - v * v);
      const aceso = luz > 0 && u < k * meia + 1e-9;
      if (!aceso) {
        linha.push(1);
        continue;
      }
      const px = (x + 0.5) / n;
      const py = (y + 0.5) / n;
      linha.push(crateras.some(([cx, cy, cr]) => (px - cx) ** 2 + (py - cy) ** 2 < cr * cr * 0.5) ? 3 : 2);
    }
    grade.push(linha);
  }
  return grade;
}
