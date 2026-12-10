import type { Fala } from '../historia/roteiro';
import type { SaveHistoria } from '../historia/saves';
import { parte1 } from '../historia/historiaUnica';
import type { CenaCidade } from './cenas';
import type { Heroi } from './romaNova';

/**
 * O BRUTUS ENSINA NO LUDUS (10/12/2026, docs/PLANO-LUDUS-FORJA.md §5 e §6.5: "Ato 3, o Brutus ensina o que é do
 * Ludus: a forja, as habilidades e a sala das batalhas"). No Ato 3 ele explica tudo de uma vez, no pátio (a cena
 * u3-ludus). Depois, quando o gladiador anda pelo Ludus da Roma nova, ele mostra cada coisa NO LUGAR dela, em três
 * cenas curtas, uma de cada vez (a câmera vai até lá, como nas cenas da cidade):
 * 1. A FORJA (logo que entra no pátio): o Mestre Taurino, a árvore de bronze, os preços.
 * 2. AS HABILIDADES (no meio do pátio, onde ele fica de olho em todo mundo): cada degrau pede um treino na ala de treino.
 * 3. A SALA DAS BATALHAS (indo para o fundo): os mosaicos, as peças uma vez por dia de verdade, o troféu.
 * Ele chama cada um pelo apelido da história: Lata de Biblioteca, Tagarela e Vidente. Rabugento, como sempre.
 * Cada cena aparece uma vez só (na mesma lista das cenas da cidade, guardada no aparelho). Falas em RASCUNHO.
 */

/** Os apelidos que o Brutus dá na história. */
export const APELIDO: Record<Heroi, string> = { cassius: 'Lata de Biblioteca', octavius: 'Tagarela', helios: 'Vidente' };

interface Licao {
  id: string;
  nome: string;
  perto: [number, number];
  raio: number;
  foco: [number, number];
  falas: (apelido: string) => Fala[];
  /** O que o gladiador que está andando responde. */
  resposta: Record<Heroi, string>;
  /** O Brutus fecha a conversa. */
  fim: string;
}

export const LICOES: Licao[] = [
  {
    id: 'brutus-forja',
    nome: 'A FORJA',
    perto: [291, 149],
    raio: 4,
    foco: [299, 146],
    falas: (a) => [
      { quem: 'brutus', texto: `Ei, ${a}! Parado aí. Antes de sair andando pelo meu Ludus, olha ali: a forja.`, jeito: 'grito' },
      { quem: 'brutus', texto: 'Fala com o Mestre Taurino. Ele abre a árvore de bronze de quem estiver com você. Quatro galhos, três engrenagens em cada um.' },
      { quem: 'brutus', texto: 'Engrenagem com corrente: ainda falta a de baixo. Acesa e piscando: dá para forjar. Dourada: já é sua.' },
      { quem: 'brutus', texto: 'O primeiro degrau custa 15 peças. O segundo, 35 e uma peça rara de chefão. O terceiro, 70 e duas raras. E não reclama do preço.' },
    ],
    resposta: {
      cassius: 'Quinze, trinta e cinco, setenta. Anotado.',
      octavius: 'E se eu pagar em sardinha?',
      helios: 'Eu já vi essa árvore num sonho. Tinha mais folhas.',
    },
    fim: 'Hunf. Os degraus de cima eu só libero quando vocês estiverem prontos. Eu decido quando.',
  },
  {
    id: 'brutus-habilidades',
    nome: 'AS HABILIDADES',
    perto: [291, 165],
    raio: 5,
    foco: [308, 160],
    falas: (a) => [
      { quem: 'brutus', texto: `${a}! Vem cá. Golpe forjado e não treinado é enfeite de parede.` },
      { quem: 'brutus', texto: 'Cada degrau que você forjar, eu te levo ali, na ala de treino: areia de duelo, piscina, salão escuro, corredor das lâminas, campo de alvos e muro de pedras. Cada degrau tem o seu lugar.' },
      { quem: 'brutus', texto: 'Passou no treino, a habilidade muda o seu jeito de lutar. Não passou, não paga nada e tenta de novo. Eu só cobro de quem aprende.' },
      { quem: 'brutus', texto: 'Cada degrau também dá um pouco mais de vida e de força. O número do lado do seu nome é quantos degraus você tem. Doze é o máximo. Ninguém chegou lá. Ainda.' },
    ],
    resposta: {
      cassius: 'Primeiro entender, depois usar. Faz sentido.',
      octavius: 'Plano: forjar tudo, treinar tudo, ganhar tudo.',
      helios: 'Cada degrau é uma estrela a mais na constelação.',
    },
    fim: 'Menos conversa. Mais treino.',
  },
  {
    id: 'brutus-batalhas',
    nome: 'A SALA DAS BATALHAS',
    perto: [291, 185],
    raio: 6,
    foco: [311, 189],
    falas: (a) => [
      { quem: 'brutus', texto: `Aquela porta ali no fundo, ${a}, é a sala das batalhas. Cada chefão que vocês derrubarem vira um mosaico no chão.` },
      { quem: 'brutus', texto: 'Pisa no mosaico e a luta volta, igualzinha. Serve para treinar o que deu errado. E deu muita coisa errada. Eu vi.' },
      { quem: 'brutus', texto: 'Venceu de novo, leva peças. Mas cada chefão só paga uma vez por dia. Dia de verdade, não esse dia que vocês dormem em três segundos.' },
      { quem: 'brutus', texto: 'Se a plateia der nota alta na revanche, o chefão solta uma peça rara melhor, com um sinal de mais. Uma vez só.' },
      { quem: 'brutus', texto: 'Do lado fica o Salão dos Troféus: um pedestal por chefão, com a nota e o que eu achei da luta. Não chora.' },
    ],
    resposta: {
      cassius: 'Reler uma luta como quem relê um livro.',
      octavius: 'Revanche à vontade? Esse é o meu lugar favorito.',
      helios: 'Olhar o passado para enxergar o que vem.',
    },
    fim: 'Marquei a porta no seu mapa. Vai lá quando quiser. E fecha a porta, que entra areia.',
  },
];

/** A porta da sala das batalhas na cidade (a marca do mapa depois da última cena). */
export const MARCA_BATALHAS = { x: 310, y: 193, andar: 'rua' as const };

/** A cena montada para quem está andando (com o apelido e a resposta dele). */
export function cenaDaLicao(l: Licao, heroi: Heroi): CenaCidade {
  return {
    id: l.id,
    nome: l.nome,
    perto: l.perto,
    raio: l.raio,
    foco: l.foco,
    falas: [...l.falas(APELIDO[heroi]), { quem: heroi, texto: l.resposta[heroi] }, { quem: 'brutus', texto: l.fim }],
  };
}

/**
 * A próxima lição que começa aqui (uma de cada vez, na ordem), ou nada. Só no Ludus, na rua, e só depois que o
 * Brutus mostrou o Ludus na história (`liberado`).
 */
export function licaoAqui(x: number, y: number, andar: string, vistas: readonly string[], heroi: Heroi, liberado: boolean): CenaCidade | null {
  if (!liberado || andar !== 'rua') return null;
  const proxima = LICOES.find((l) => !vistas.includes(l.id));
  if (!proxima || Math.hypot(x - proxima.perto[0], y - proxima.perto[1]) >= proxima.raio) return null;
  return cenaDaLicao(proxima, heroi);
}

/**
 * O Brutus já mostrou o Ludus na história? Sem save da história (o protótipo, #/roma-nova): sim, fica tudo aberto.
 * Na história única: depois da cena u3-ludus do Ato 3 (ou qualquer ato depois).
 */
export function brutusJaMostrou(save: SaveHistoria | null | undefined): boolean {
  if (!save || !save.unica) return true;
  if (save.capitulo > 3 || save.concluidos.includes(3)) return true;
  if (save.capitulo < 3) return false;
  const onde = parte1()[2]?.cenas.findIndex((c) => c.id === 'u3-ludus') ?? -1;
  return onde >= 0 && save.cena > onde;
}
