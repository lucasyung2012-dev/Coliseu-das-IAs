import type { Fala } from '@/game/historia/roteiro';
import { HISTORIA_DO_TROFEU } from '@/game/historia/ludusCasa';
import { INIMIGOS } from '@/game/historia/inimigos';
import { chefoesVencidos } from '@/game/historia/historiaUnica';
import { diaDeVerdade, type SaveHistoria } from '@/game/historia/saves';
import { CHEFOES_LUDUS, type ChefeLudus, type CoisaRoma, type Roma } from './romaNova';

/**
 * O FUNDO DO LUDUS DE VERDADE (06/12/2026, o plano do Ludus):
 * - o SALÃO DOS TROFÉUS: um pedestal por chefão. Vencido, aparece o troféu, com a nota da plateia e uma fala
 *   do Brutus; os que faltam ficam com pano em cima;
 * - a SALA DAS BATALHAS: um mosaico no chão por chefão. Tocar no mosaico de um chefão vencido revive a luta.
 * O que foi vencido vem do save (só leitura: aqui nada grava). Falas em rascunho: o Lucas reescreve.
 */
export interface VitoriasLudus {
  /** Os chefões já vencidos na história. */
  vencidos: string[];
  /** A melhor nota da plateia (1 a 7) de cada um. */
  notas: Record<string, number>;
  /** Os que ainda dão engrenagens hoje, se vencer de novo (uma vez por dia de verdade). */
  engrenagensHoje?: string[];
  /** As peças raras que já tem ("chefe" e "chefe+"). */
  raras?: string[];
}

/** Onde fica cada pedestal (dentro do Salão dos Troféus) e cada mosaico (dentro da Sala das Batalhas). */
const TROFEUS_EM: [number, number][] = [[0, 0], [1, 0], [2, 0], [3, 0], [5, 0], [6, 0], [7, 0], [8, 0], [0, 2], [1, 2], [2, 2], [3, 2], [6, 2], [7, 2], [8, 2], [9, 2]];
const MOSAICOS_EM: [number, number][] = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [7, 0], [8, 0], [9, 0], [10, 0], [11, 0], [0, 2], [2, 2], [4, 2], [7, 2], [9, 2], [11, 2]];

const nomeDo = (id: string) => INIMIGOS[id]?.nome ?? id;
const nomeDaLuta = (id: ChefeLudus) => nomeDo(id);
/** O troféu dos chefões que o salão antigo não tinha (rascunho). */
const TROFEU_NOVO: Partial<Record<ChefeLudus, string>> = {
  fornalha: 'Uma grade de ferro da Fornalha, torta de tanto calor. Ainda dá para sentir um morninho quando encosta.',
  eclipse: 'Um disco de bronze escuro, do tamanho de uma mão. Quando o sol bate, ele não brilha. Nunca.',
  arquivista: 'Um rolo de pergaminho com o selo da Lei quebrado ao meio. Dentro, só uma palavra: "lembrem".',
  cobrador: 'A balança do Cobrador, com um prato só. O outro, a gente devolveu para quem ele tinha tirado.',
  leviata: 'Uma escama de cobre do Leviatã, maior que um escudo. Ainda cheira a mar.',
  nucleo: 'Uma engrenagem pequena, apagada, do coração do Núcleo. Às vezes ela gira sozinha, só um dente.',
};
export const historiaDoTrofeu = (id: ChefeLudus) => TROFEU_NOVO[id] ?? HISTORIA_DO_TROFEU[id] ?? '';

/** O que o Brutus fala da nota (rascunho). */
export function falaDoBrutus(nota: number): string {
  if (nota >= 7) return 'Sete. A plateia levantou inteira. Eu nunca vi isso de perto. Hunf. Tem poeira no meu olho.';
  if (nota >= 5) return `${nota}. Bonito. A plateia lembra de luta bonita por anos.`;
  if (nota >= 3) return `${nota}. Ganhou, mas a plateia bocejou no meio. Dá para fazer melhor, e você sabe.`;
  if (nota >= 1) return `${nota}. Ganhar feio ainda é ganhar. Mas a sala das batalhas está ali para isso.`;
  return 'Sem nota. Você ganhou antes de a plateia sentar. Volta na sala das batalhas e mostra para eles.';
}

function falasDoTrofeu(id: ChefeLudus, v: VitoriasLudus | null): Fala[] {
  if (!v) return [{ quem: 'narrador', texto: 'Um pedestal com um pano em cima. Na história, cada chefão vencido vira um troféu aqui, com a nota da plateia.' }];
  if (!v.vencidos.includes(id)) return [{ quem: 'narrador', texto: 'Um pano em cima do pedestal. Embaixo, o lugar de um troféu que ainda não existe. O Brutus tira o pó dele todo dia, mesmo assim.' }];
  const nota = v.notas[id] ?? 0;
  return [
    { quem: 'narrador', texto: `${nomeDaLuta(id).toUpperCase()}. ${historiaDoTrofeu(id)}` },
    { quem: 'narrador', texto: nota ? `Na plaquinha: NOTA DA PLATEIA, ${nota} DE 7.` : 'Na plaquinha, a nota ainda está em branco.' },
    { quem: 'brutus', texto: falaDoBrutus(nota) },
  ];
}

/** O texto do mosaico (antes de escolher se revive a luta). */
export function textoDoMosaico(id: ChefeLudus, v: VitoriasLudus | null): string {
  if (!v || !v.vencidos.includes(id)) return 'Um quadro do chão coberto de pano. É de uma luta que ainda não aconteceu.';
  const nota = v.notas[id] ?? 0;
  const hoje = v.engrenagensHoje?.includes(id) ? 'Vencendo hoje, ganha engrenagens.' : 'As engrenagens deste chefão já vieram hoje: amanhã de novo.';
  const rara = (v.raras ?? []).includes(`${id}+`) ? '' : ' Com nota 5 ou mais, ganha a peça rara "+".';
  return `${nomeDaLuta(id).toUpperCase()}: o mosaico mostra a luta inteira, pedrinha por pedrinha. Melhor nota: ${nota || '-'} de 7. ${hoje}${rara} Quem perde não ganha nada.`;
}

/** A Roma com o fundo do Ludus de acordo com o save: troféus nos pedestais, mosaicos descobertos e o que tocar. */
export function comVitorias(ro: Roma, v: VitoriasLudus | null): Roma {
  const salao = ro.predios.find((p) => p.jeito === 'trofeus');
  const sala = ro.predios.find((p) => p.jeito === 'sala-batalhas');
  if (!salao || !sala) return ro;
  const vencido = (id: string) => !!v?.vencidos.includes(id);
  const troca = new Map<string, Roma['moveis'][number]['tipo']>();
  const coisas: CoisaRoma[] = [];
  CHEFOES_LUDUS.forEach((id, k) => {
    const [tx, ty] = TROFEUS_EM[k]!;
    const t: [number, number] = [salao.x + 1 + tx, salao.y + 1 + ty];
    if (vencido(id)) troca.set(`${t[0]},${t[1]}`, `trofeu-${id}`);
    coisas.push({ id: `trofeu-${id}`, andar: 'rua', x: t[0], y: t[1], falas: falasDoTrofeu(id, v) });
    const [mx, my] = MOSAICOS_EM[k]!;
    const m: [number, number] = [sala.x + 1 + mx, sala.y + 1 + my];
    if (vencido(id)) troca.set(`${m[0]},${m[1]}`, `mosaico-${id}`);
    coisas.push({ id: `mosaico-${id}`, andar: 'rua', x: m[0], y: m[1], falas: [{ quem: 'narrador', texto: textoDoMosaico(id, v) }], ...(vencido(id) ? { reviver: id } : {}) });
  });
  return {
    ...ro,
    moveis: ro.moveis.map((mv) => {
      const t = troca.get(`${mv.x},${mv.y}`);
      return t ? { ...mv, tipo: t } : mv;
    }),
    coisas: [...ro.coisas, ...coisas],
  };
}

/** O que o fundo do Ludus precisa saber do save (só lê). */
export function vitoriasDoSave(save: SaveHistoria): VitoriasLudus {
  const vencidos = chefoesVencidos(save.capitulo, save.cena);
  const hoje = diaDeVerdade();
  return {
    vencidos,
    notas: save.notas ?? {},
    engrenagensHoje: vencidos.filter((id) => save.ludus?.revividos?.[id] !== hoje),
    raras: save.raras ?? [],
  };
}
