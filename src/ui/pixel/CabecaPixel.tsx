import Sprite, { type Paleta } from './Sprite';
import { gradeGladiador, paletaGladiador } from './sprites';
import { BRUTUS, FIO, LIVIA, PALETA_BRUTUS, PALETA_FIO, PALETA_LIVIA } from './historia';
import { COBRADOR, COZINHEIRO_BORDO, PALETA_COZINHEIRO, paletaCobrador } from './historia3';
import { LUMEN, PALETA_LUMEN, PALETA_SIBILA, SIBILA } from './historia5';
import { FEIRANTE, PALETA_FEIRANTE, PALETA_POVO, PALETA_ZELADOR, POVO, ZELADOR } from './povo';
import { PERSONAGENS, type IaId } from '@/game/personagens';
import type { CabecaDe } from '@/game/roma/moradasImportantes';

/**
 * SÓ A CABEÇA (08/12/2026, o Lucas: "só a cabeça"): o mesmo desenho do retrato da pessoa, cortado nas
 * linhas da cabeça (cabelo, rosto e um pouquinho do pescoço). As colunas limitam o corte quando a
 * pessoa segura alguma coisa do lado da cabeça (o cajado da Sibila, a lança do gladiador...); as
 * colunas vazias que sobram são tiradas.
 */
interface Corte {
  grade: () => string[];
  paleta: Paleta;
  /** Primeira e última linha da cabeça. */
  linhas: [number, number];
  /** Primeira e última coluna (sem isso, a linha inteira). */
  colunas?: [number, number];
}

const gladiador = (ia: IaId, linhas: [number, number], colunas: [number, number]): Corte => ({
  grade: () => gradeGladiador(ia, 0, 'normal'),
  paleta: paletaGladiador(PERSONAGENS[ia].cor, undefined, ia),
  linhas,
  colunas,
});

export const CORTES_DA_CABECA: Record<CabecaDe, Corte> = {
  livia: { grade: () => LIVIA, paleta: PALETA_LIVIA, linhas: [0, 10] },
  povo: { grade: () => POVO, paleta: PALETA_POVO, linhas: [1, 9], colunas: [4, 12] },
  cobrador: { grade: () => COBRADOR, paleta: paletaCobrador(false), linhas: [0, 13], colunas: [8, 24] },
  fio: { grade: () => FIO, paleta: PALETA_FIO, linhas: [0, 8] },
  cozinheiro: { grade: () => COZINHEIRO_BORDO, paleta: PALETA_COZINHEIRO, linhas: [0, 12], colunas: [7, 21] },
  feirante: { grade: () => FEIRANTE, paleta: PALETA_FEIRANTE, linhas: [0, 9], colunas: [2, 15] },
  zelador: { grade: () => ZELADOR, paleta: PALETA_ZELADOR, linhas: [0, 10], colunas: [4, 12] },
  sibila: { grade: () => SIBILA, paleta: PALETA_SIBILA, linhas: [1, 8], colunas: [3, 13] },
  lumen: { grade: () => LUMEN, paleta: PALETA_LUMEN, linhas: [0, 7] },
  brutus: { grade: () => BRUTUS, paleta: PALETA_BRUTUS, linhas: [0, 9], colunas: [8, 18] },
  cassius: gladiador('claude', [0, 19], [14, 30]),
  octavius: gladiador('chatgpt', [5, 18], [15, 29]),
  helios: gladiador('gemini', [0, 19], [14, 31]),
};

const transparente = (c: string | undefined, paleta: Paleta) => !c || !paleta[c];

const cache = new Map<CabecaDe, { grade: string[]; paleta: Paleta }>();

/** A grade só da cabeça (cortada e sem colunas vazias dos lados). */
export function gradeDaCabeca(quem: CabecaDe): { grade: string[]; paleta: Paleta } {
  const pronto = cache.get(quem);
  if (pronto) return pronto;
  const c = CORTES_DA_CABECA[quem];
  const larga = Math.max(...c.grade().map((l) => l.length));
  const [c0, c1] = c.colunas ?? [0, larga - 1];
  let g = c
    .grade()
    .slice(c.linhas[0], c.linhas[1] + 1)
    .map((l) => l.padEnd(larga, '.').slice(c0, c1 + 1));
  const vazia = (x: number) => g.every((l) => transparente(l[x], c.paleta));
  let a = 0;
  let b = (g[0]?.length ?? 1) - 1;
  while (a < b && vazia(a)) a++;
  while (b > a && vazia(b)) b--;
  g = g.map((l) => l.slice(a, b + 1));
  const r = { grade: g, paleta: c.paleta };
  cache.set(quem, r);
  return r;
}

/** A cabeça em pixel, ocupando a largura e a altura do pai (centrada, sem esticar). */
export default function CabecaPixel({ quem, className }: { quem: CabecaDe; className?: string }) {
  const { grade, paleta } = gradeDaCabeca(quem);
  return <Sprite grade={grade} paleta={paleta} className={className} style={{ width: '100%', height: '100%' }} />;
}
