import type { Fala } from '../historia/roteiro';
import type { Heroi, Treino } from './romaNova';
import { avisarMudancaRoma } from '@/game/dadosRoma';

/**
 * OS TREINOS DO PÁTIO DO LUDUS (06/12/2026, versão simples; os detalhes ficam para decidir com o Lucas).
 * No pátio, o boneco, o poste do revezamento e as pedras de peso têm o botão TREINAR: a hora passa
 * treinando (a tela escurece um pouco) e o Brutus anota no quadro quantos treinos cada um já fez.
 * A conta fica guardada à parte (chave própria), sem mexer em save nenhum.
 * Falas em rascunho (o Lucas reescreve).
 */
export const CHAVE_TREINOS = 'coliseu.roma-nova.treinos';

export type ContaTreinos = Partial<Record<Heroi, number>>;

export function lerTreinos(): ContaTreinos {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_TREINOS) ?? '{}') as Record<string, unknown>;
    const conta: ContaTreinos = {};
    for (const h of ['cassius', 'octavius', 'helios'] as const) if (typeof v[h] === 'number' && v[h] >= 0) conta[h] = Math.floor(v[h]);
    return conta;
  } catch {
    return {};
  }
}

/** Mais um treino para quem treinou; devolve a conta nova dele. */
export function contarTreino(quem: Heroi): number {
  const conta = lerTreinos();
  const n = (conta[quem] ?? 0) + 1;
  try {
    localStorage.setItem(CHAVE_TREINOS, JSON.stringify({ ...conta, [quem]: n }));
    avisarMudancaRoma();
  } catch {
    // sem lugar para guardar: conta só agora
  }
  return n;
}

const DO_TREINO: Record<Treino, string[]> = {
  boneco: ['O boneco perdeu mais um remendo. Amanhã eu costuro. Ou não.', 'Golpe bom. O boneco até mudou de cara.'],
  poste: ['Ida e volta no poste. Ainda longe da marca de ouro, mas mais perto que ontem.', 'Correu bem. A marca de prata já está olhando com medo.'],
  pesos: ['Levantou a pedra "Mingau". Eu demorei um ano para levantar essa.', 'As costas vão reclamar amanhã. Deixa reclamar.'],
};

/** O que o Brutus fala no fim do treino (muda com a conta e com o treino). */
export function falaDoTreino(treino: Treino, n: number, nome: string): Fala[] {
  const frases = DO_TREINO[treino];
  const primeira = n === 1 ? `Primeiro treino do ${nome}. Anotei no quadro, com carvão. Não apaga.` : frases[n % frases.length]!;
  const conta = n === 1 ? 'Volta amanhã.' : n % 5 === 0 ? `${n} treinos. O Taurino já pode esquentar a forja para você.` : `${n} treinos na conta.`;
  return [
    { quem: 'brutus', texto: primeira },
    { quem: 'brutus', texto: conta },
  ];
}
