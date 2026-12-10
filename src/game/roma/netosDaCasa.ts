import type { Hora, PessoaRoma } from './romaNova';
import { VISUAIS } from './visuais';

/**
 * OS NETOS DA DONA CALPÚRNIA (10/12/2026, o Lucas: "Onde que estão os netos?"). A Clélia (a mais velha, das
 * estrelas e das lições) e o Pérsio (o menor, do pião, das pedras de rio e das pedrinhas que somem) moram de
 * verdade na Casa do Relojoeiro e andam pela casa conforme a hora (a rotina, igual à da avó):
 *
 * - DE MANHÃ a casa enche de criança do bairro. A Clélia ajuda a avó na sala das lições; o Pérsio fugiu da lição
 *   e está na sala de brinquedos (a avó sabe).
 * - DE TARDE os dois vão ao mercado com a avó (a casa fica vazia).
 * - DE NOITE o Pérsio está no quarto dos netos, enrolando para dormir; a Clélia sobe no sótão para olhar as
 *   estrelas pela luneta do avô.
 *
 * Como as pessoas da cidade andam numa sala só, cada neto é uma pessoa de manhã e outra de noite (o mesmo nome,
 * o mesmo jeito; de noite a Clélia leva uma lanterna e o Pérsio vai de mão vazia). Andam em linha reta entre os
 * pontos da rota, sempre no chão livre (o teste confere).
 *
 * As falas e as pistas são RASCUNHO para o Lucas reescrever. As pistas das pedrinhas ficam mais claras a cada
 * vez que se pergunta (a terceira já diz o lugar).
 */

export type NetoId = 'clelia' | 'persio';
/** Quem dá pista na Casa do Relojoeiro. */
export type QuemDaPista = 'calpurnia' | NetoId;

/** O andar de baixo (o térreo) e o sótão da Casa do Relojoeiro. */
const TERREO = 'sala:casa-casa-calpurnia' as const;
const SOTAO = 'sala:casa-casa-calpurnia-2' as const;

export const NOME_DO_NETO: Record<NetoId, string> = { clelia: 'Clélia', persio: 'Pérsio' };

/** Cada pessoa da cidade que é um neto (o id em ro.pessoas) e quem ela é. */
export const NETO_DA_PESSOA: Record<string, NetoId> = { clelia: 'clelia', 'clelia-noite': 'clelia', persio: 'persio', 'persio-noite': 'persio' };

const neto = (id: string, quem: NetoId, andar: PessoaRoma['andar'], turno: Hora[], rota: [number, number][], primeira: string): PessoaRoma => ({
  id, nome: NOME_DO_NETO[quem], quem: 'crianca', andar, rota, turno,
  pausa: quem === 'persio' ? 1800 : 3500,
  velocidade: quem === 'persio' ? 1.3 : 0.8,
  falas: [{ quem: 'crianca', nome: NOME_DO_NETO[quem], texto: primeira }],
  visual: VISUAIS[id],
});

/** Os dois netos, em casa (de tarde estão no mercado com a avó). */
export const PESSOAS_NETOS: PessoaRoma[] = [
  // a Clélia de manhã: na sala das lições, dando volta nos bancos das crianças do bairro
  neto('clelia', 'clelia', TERREO, ['manha'], [[28, 4], [32, 4], [32, 7], [28, 7]], 'Eu ajudo a vó na lição. Eu já sei ler tudo. Quase tudo.'),
  // o Pérsio de manhã: fugiu da lição para a sala de brinquedos
  neto('persio', 'persio', TERREO, ['manha'], [[38, 2], [38, 6], [44, 6], [44, 2]], 'Shh! Eu não estou aqui. Eu estou na lição.'),
  // o Pérsio de noite: no quarto dos netos, enrolando para dormir
  neto('persio-noite', 'persio', TERREO, ['noite'], [[40, 16], [40, 20], [43, 20], [43, 16]], 'Eu não estou com sono. Nem um pouco. Nem um pouquinho.'),
  // a Clélia de noite: no canto da janela do sótão, perto da luneta do avô
  neto('clelia-noite', 'clelia', SOTAO, ['noite'], [[41, 3], [45, 3], [45, 8], [41, 8]], 'De noite eu subo aqui para olhar as estrelas. A vó finge que não sabe.'),
];

// ---------------------------------------------------------------------------------------------- as pistas
/**
 * AS PISTAS DAS TRÊS PEDRINHAS PRETAS (cada um sabe de um jeito; a terceira pista já diz o lugar):
 * - a do SÓTÃO: o Pérsio escondeu no baú dos brinquedos quando estava perdendo;
 * - a da ESCOLA: o Pérsio perdeu no caminho da escola do Mestre Lino; um colega achou e deixou na mesa do mestre
 *   (só se chega lá levando uma cópia da Lívia: a escola está fechada, só entra quem leva livro);
 * - a da TAVERNA: o Pérsio trocou por um figo com um menino da rua, que esqueceu na taverna do Marcelo (a caixa dos
 *   achados e perdidos, embaixo do balcão).
 */
export const PISTAS: Record<string, Record<QuemDaPista, [string, string, string]>> = {
  'pedrinha-1': {
    calpurnia: [
      'Uma das pedrinhas, aposto que foi o Pérsio. Quando ele está perdendo, a pedrinha some.',
      'O Pérsio esconde as coisas dele junto com os brinquedos velhos. Lá em cima, onde ninguém arruma.',
      'Olha no baú dos brinquedos, no sótão. A escada fica no fim do corredor.',
    ],
    persio: [
      'Eu não escondi nenhuma pedrinha. Quer dizer... só uma.',
      'Está num lugar alto. Bem alto. Onde mora o cavalinho velho.',
      'Tá bom, tá bom: no baú dos brinquedos do sótão, embaixo da espadinha.',
    ],
    clelia: [
      'O Pérsio esconde coisa quando perde. Ele acha que eu não vejo.',
      'Ele sobe no sótão escondido. Eu ouço a escada rangendo.',
      'No baú dos brinquedos do sótão. Eu vi ele lá. Não conta que fui eu.',
    ],
  },
  'pedrinha-2': {
    persio: [
      'Eu levei uma pedrinha para mostrar para os meus amigos da escola do Mestre Lino. E perdi.',
      'A escola está fechada, mas os meninos ainda deixam recado na mesa do Mestre Lino. Quem acha alguma coisa deixa lá.',
      'Só que só entra lá quem leva livro. A Lívia faz cópias para a escola. Ela mora num cantinho dentro da Biblioteca, no Campo de Marte: de manhã e de noite ela está lá. Pede uma e leva para a mesa do Mestre Lino.',
    ],
    calpurnia: [
      'Outra o Pérsio levou para a rua. Pergunta para ele.',
      'O Pérsio vive levando coisa para a escola do Mestre Lino. A escola está fechada, mas criança entra.',
      'Quem leva livro para a escola é a Lívia. Ela mora dentro da Biblioteca e de manhã e de noite está no cantinho dela. Pede uma cópia: na mesa do Mestre Lino sempre tem recado das crianças.',
    ],
    clelia: [
      'O Pérsio perdeu uma no caminho da escola. Bem feito.',
      'Os meninos da escola deixam o que acham na mesa do Mestre Lino.',
      'A Lívia manda livros para a mesa do Mestre Lino. Pede um para ela, na Biblioteca (de tarde ela sai com os cestos de pão). Quem leva um livro vê os recados que estão lá.',
    ],
  },
  'pedrinha-3': {
    clelia: [
      'O Pérsio trocou uma pedrinha por um figo com um menino da rua. Que troca ruim.',
      'O menino disse que ia devolver, mas ele esquece tudo. Ele vive na taverna pedindo pão.',
      'O Marcelo da taverna guarda o que as pessoas esquecem numa caixa embaixo do balcão. Olha lá.',
    ],
    calpurnia: [
      'Um menino do bairro veio dizer que achou uma pedrinha nossa. Nunca trouxe.',
      'Os meninos da rua vivem na taverna do Marcelo. E esquecem tudo por lá.',
      'O Marcelo guarda as coisas esquecidas numa caixa embaixo do balcão da taverna. Olha lá.',
    ],
    persio: [
      'Não fui eu que perdi essa! Foi o menino do figo.',
      'Ele vive na taverna do Marcelo. Lá tem uma caixa de coisa perdida.',
      'A caixa fica embaixo do balcão da taverna. Eu vi uma pedrinha preta lá dentro.',
    ],
  },
};
/** Em que ordem cada um lembra das pedrinhas (cada um sabe mais de uma). */
export const ORDEM_DAS_PISTAS: Record<QuemDaPista, string[]> = {
  calpurnia: ['pedrinha-1', 'pedrinha-3', 'pedrinha-2'],
  persio: ['pedrinha-2', 'pedrinha-1', 'pedrinha-3'],
  clelia: ['pedrinha-3', 'pedrinha-1', 'pedrinha-2'],
};

// ---------------------------------------------------------------------------------------------- as conversas
/** O que cada um fala quando não tem pista nem pedido (uma por conversa, em roda). */
export const PAPO: Record<QuemDaPista, string[]> = {
  calpurnia: [
    'De manhã a casa enche de criança. De tarde eu levo os dois ao mercado. De noite, lição de casa para todo mundo.',
    'O Teófilo consertava tudo nesta casa. Menos a goteira.',
    'Se a Lei perguntar, aqui é só uma casa de velha com dois netos barulhentos.',
    'Você comeu? Tem lentilha no fogo. E o capítulo dois para ler.',
  ],
  clelia: [
    'O Pérsio pega o meu pião e diz que é dele. A ampulheta do vovô mostra quanto tempo falta para ele devolver.',
    'O vovô consertava relógios. Ele dizia que todo relógio guarda um segredo dentro.',
    'Quando eu crescer eu vou desenhar o mapa do céu inteiro. Já tenho três estrelas.',
  ],
  persio: [
    'A Clélia diz que é campeã de pião. Está escrito QUASE. Fui eu que escrevi.',
    'A vó é brava na lição. Mas depois ela faz bolo de mel.',
    'Quando eu crescer eu vou ser gladiador. Igual a você. Só que com espada de pau.',
  ],
};

/** A primeira vez que um neto fala das pedrinhas: o pedido é da avó. */
export const PEDIDO_PELO_NETO: Record<NetoId, string> = {
  clelia: 'A vó quer as três pedrinhas pretas do jogo do moinho de volta. Eu sei onde está uma.',
  persio: 'A vó está procurando as pedrinhas pretas do jogo do moinho. Não fui eu. Quer dizer...',
};

/** Depois do jogo inteiro: os barris do avô e a luneta (o que os netos sabem). */
export const FALAS_DOS_NETOS = {
  persioBarris: 'O vovô dizia que dois barris do porão não são de beber. Eu acho que tem tesouro.',
  persioEngrenagem: 'Tinha uma engrenagem no barril? Eu sabia! Eu sabia que tinha tesouro!',
  persioMoinho: 'A vó não deixa ninguém mexer no jogo do moinho. Ela diz que a vez não é nossa.',
  cleliaLunetaDia: 'De noite eu subo no sótão para olhar as estrelas pela luneta do vovô. De dia não aparece nada.',
  cleliaLunetaNoite: 'Olha pela luneta! As três estrelas em fila, bem em cima do Coliseu. Segue a fila.',
  cleliaLuzinha: 'Você viu a luzinha piscando no morro? Eu vejo toda noite. A vó diz que é coisa da minha cabeça.',
  cleliaBerco: 'O berço do sótão? A vó sobe lá para tirar a poeira. Ela não gosta que a gente pergunte.',
};
