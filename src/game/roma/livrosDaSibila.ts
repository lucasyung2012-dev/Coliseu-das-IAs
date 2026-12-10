import type { Livro } from './livrosDaEstante';

/**
 * OS LIVROS DA CASA DA SIBILA (10/12/2026). A relojoeira do Palatino, que conserta os relógios da cidade e
 * conversa com o Oráculo de Bronze: a biblioteca dela (os relógios, o céu, as perguntas), a estante do porão
 * (o pêndulo escondido) e os cadernos das horas. Tudo RASCUNHO para o Lucas reescrever (páginas curtas).
 */

const L = (id: string, titulo: string, cor: string, paginas: Livro['paginas'], mais: Partial<Livro> = {}): Livro => ({ id: `sibila-${id}`, titulo, cor, paginas, ...mais });

/** A estante da biblioteca: os relógios. */
export const ESTANTE_DOS_RELOGIOS: Livro[][] = [
  [
    L('relogio-agua', 'Como fazer um relógio de água', '#3a6a9a', ['Um pote furado, um pote embaixo e uma marca para cada hora.', { texto: 'A água cai sempre igual. Quem muda é a gente.', nota: 'Verdade. - S.' }]),
    L('relogio-sol', 'O relógio de sol', '#c8962a', ['De dia, a sombra do ponteiro anda devagar no chão.', 'De noite, o relógio de sol descansa. Que inveja.'], { forma: 'rolo' }),
  ],
  [
    L('areia', 'A ampulheta e a areia', '#8a5a2a', ['Vira, espera, vira de novo.', { texto: 'Cada grão passa uma vez só pelo buraco.', nota: 'Como as perguntas.' }]),
    L('engrenagens', 'Rodas dentadas', '#4a4a52', ['A roda grande gira devagar e a pequena gira depressa.', 'Junto, as duas contam o tempo direitinho.'], { autor: 'Herão de Alexandria' }),
  ],
  [
    L('consertos', 'O caderno dos consertos', '#5a6a8a', ['Relógio das Termas: atrasado. Limpar o furo.', { texto: 'Relógio do Fórum: adiantado. Não mexer ainda.', nota: 'Ele adianta para o Censor. Deixa.' }], { forma: 'tabuinha', autor: 'Sibila' }),
  ],
];

/** A estante alta da biblioteca: o céu e as horas da noite. */
export const ESTANTE_DO_CEU: Livro[][] = [
  [
    L('horas-noite', 'As horas da noite', '#2a4a6a', ['De noite, quem conta as horas são as estrelas.', 'Cada uma passa por cima da torre numa hora certa.']),
    L('tres-estrelas', 'As três estrelas', '#7a2a3a', [{ texto: 'Três estrelas juntas, em cima do Coliseu.', nota: 'Elas voltam. Sempre voltam.' }, 'Quem olha para elas nunca se perde.'], { forma: 'rolo' }),
  ],
  [
    L('lua', 'O livro da lua', '#d8c8a0', ['A lua cresce, cheia, diminui e some.', 'Depois volta, como quem esqueceu alguma coisa.']),
  ],
  [
    L('eclipse', 'O dia que virou noite', '#3a3a4a', ['Um dia o sol apagou no meio da tarde.', { texto: 'Os relógios de sol pararam. Os de água, não.', nota: 'Por isso eu confio na água.' }]),
  ],
];

/** A estante do meio: as perguntas (a Sibila guarda os livros que perguntam). */
export const ESTANTE_DAS_PERGUNTAS: Livro[][] = [
  [
    L('perguntas', 'Perguntas sem resposta', '#6a3a7a', ['Onde fica o tempo que já passou?', { texto: 'Para onde vai a hora que ninguém viu?', nota: 'Fica guardada. Em algum lugar.' }]),
    L('oraculo', 'O que o Oráculo disse', '#c8962a', ['O Oráculo de Bronze não dá respostas.', { texto: 'Ele devolve a pergunta, mais bonita.', nota: 'Ultimamente ele só repete o Censor.' }], { forma: 'rolo' }),
  ],
  [
    L('coracao', 'O relógio do coração', '#a83a2a', ['O coração bate como um relógio.', 'Mas ele acelera quando quer. Nenhum relógio faz isso.'], { autor: 'Sibila' }),
  ],
  [
    L('fabulas', 'Fábulas da tartaruga', '#4a7a3a', ['A tartaruga chegou primeiro.', { texto: 'A lebre perguntou: como?', nota: 'Ela nunca parou. Só isso.' }]),
  ],
];

/** A estante alta do canto: as viagens e as máquinas. */
export const ESTANTE_DAS_MAQUINAS: Livro[][] = [
  [
    L('pombo', 'O pássaro de bronze', '#8a7a3a', ['Um pássaro de bronze que bate as asas com uma mola.', 'Ele não voa. Mas canta na hora certa.'], { autor: 'Arquitas de Tarento' }),
  ],
  [
    L('agua-cidade', 'A água da cidade', '#3a5a4a', ['A água desce do aqueduto e chega a cada casa.', { texto: 'Quem manda na água manda na cidade.', nota: 'E nos relógios.' }]),
    L('nucleo', 'A máquina embaixo de Roma', '#2a2a3a', [{ texto: '(Quase todas as páginas estão em branco.)', nota: 'Dizem que ela guarda tudo. Até o que foi apagado.' }], { forma: 'rolo' }),
  ],
  [
    L('mapa-palatino', 'Mapa do Palatino', '#9a6a3a', ['O templo, a escola de música, o viveiro e a casa dos relógios.', { texto: 'Embaixo do templo, a sala do Oráculo.', nota: 'O porão daqui chega perto. Bem perto.' }]),
  ],
];

/** A estante do porão (ao lado do pêndulo escondido). */
export const ESTANTE_DO_PENDULO: Livro[][] = [
  [
    L('pendulo', 'O pêndulo que não para', '#4a3a6a', ['Ninguém empurra. Ele balança assim mesmo.', { texto: 'Ele marca uma hora que ainda não chegou.', nota: 'Quando chegar, eu vou saber. - S.' }], { autor: 'Sibila' }),
  ],
  [
    L('helios', 'O menino que enxerga no escuro', '#d8a838', [{ texto: 'Um dia vai bater na porta um que vê no escuro.', nota: 'Deixar entrar. Dar chá.' }], { forma: 'tabuinha' }),
  ],
  [
    L('lista-horas', 'As horas certas', '#5a6a8a', ['Hora do chá. Hora do sino. Hora de ouvir o Oráculo.', 'Hora de não fazer nada. Essa é a mais difícil.'], { forma: 'tabuinha' }),
  ],
];

/** Os cadernos das horas (o arquivo do porão). */
export const CADERNOS_DAS_HORAS: Livro[][] = [
  [
    L('caderno-1', 'Caderno das horas, ano 1', '#7a6a4a', ['Cada dia, a hora em que cada relógio da cidade bateu.', 'Todos certos. Que tédio.'], { forma: 'tabuinha' }),
    L('caderno-lei', 'Caderno das horas, ano da Lei', '#7a2a3a', [{ texto: 'Os relógios do palácio começaram a adiantar.', nota: 'Alguém tem pressa.' }], { forma: 'tabuinha' }),
  ],
  [
    L('apagados', 'A hora dos apagados', '#3a3a4a', [{ texto: 'O dia e a hora em que cada um foi levado.', nota: 'Guardados, não apagados. Eu sinto.' }]),
  ],
  [
    L('receitas-cha', 'Chás para cada hora', '#4a7a3a', ['De manhã, hortelã. De tarde, camomila.', 'De noite, nenhum: de noite se escuta.']),
  ],
];
