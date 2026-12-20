import type { Fala } from '../historia/roteiro';

/**
 * O DESMAIO DE MADRUGADA (06/12/2026): quem fica na rua até a madrugada cai de sono e acorda no Ludus.
 * O Brutus conta onde achou (uma fala diferente cada vez). Falas em rascunho (o Lucas reescreve).
 */
const ONDE_ACHOU = [
  'Achei você dormindo na rua, encostado numa coluna. Roncando. Trouxe nas costas.',
  'De novo? Você dormiu em pé na frente de uma banca de peixe. O peixeiro queria cobrar a soneca.',
  'Um guarda ia te levar por dormir na escada do Senado. Eu disse que você era um saco de batata meu.',
  'Te carreguei da ponte até aqui. Você falou dormindo o caminho inteiro. Não vou contar o quê.',
  'Você estava abraçado num pombo na fonte. O pombo também dormia. Deixei o pombo lá.',
  'Dormiu dentro de um barril vazio na Baixada. Precisei de dois homens para tirar. Um era eu, duas vezes.',
  'Encontrei você na beira do rio contando estrelas. Parou no três e apagou.',
];

export function falaDoDesmaio(vez: number, nome: string): Fala[] {
  const k = ((vez % ONDE_ACHOU.length) + ONDE_ACHOU.length) % ONDE_ACHOU.length;
  return [
    { quem: 'narrador', texto: `A madrugada chegou e o ${nome} caiu de sono no meio da rua.` },
    { quem: 'brutus', texto: ONDE_ACHOU[k]! },
    { quem: 'brutus', texto: 'Gladiador cansado não luta, desmaia. Da próxima vez, volta para a cama antes da lua ir embora.' },
  ];
}
