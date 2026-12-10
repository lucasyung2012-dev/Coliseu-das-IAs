import type { Livro } from './livrosDaEstante';

/**
 * OS LIVROS DA LÍVIA E DA CASA DO RELOJOEIRO (10/12/2026). Tudo RASCUNHO para o Lucas reescrever (páginas curtas,
 * para ler rápido).
 * - A estante da LÍVIA, no cantinho dela na Biblioteca (cantinhoDaLivia.ts): os livros que ela escreveu e o livro
 *   do carimbo RECOLHIDO.
 * - A CASA DO RELOJOEIRO (a da Dona Calpúrnia e dos netos, na Baixada): a biblioteca do avô Teófilo, o quarto dos
 *   netos, a sala das lições (a Dona Calpúrnia é "a professora" do bairro) e o esconderijo dos Copistas no porão.
 *
 * A história: o Censor mandou RECOLHER os livros que fazem perguntas. Um deles, o Livro das Mil Perguntas, está na
 * estante da Lívia com o carimbo na lombada; dentro, ela anotou o que as páginas cortadas diziam e deixou a pista
 * do esconderijo (atrás dos barris do avô, no porão da Casa do Relojoeiro). O mapa do céu (na biblioteca da casa)
 * aponta para a janela redonda do sótão, onde fica a luneta do avô.
 *
 * Os ids dos livros continuam começando com "livia-" (não mudam nada para quem já jogou).
 */

const L = (id: string, titulo: string, cor: string, paginas: Livro['paginas'], mais: Partial<Livro> = {}): Livro => ({ id: `livia-${id}`, titulo, cor, paginas, ...mais });

/** O livro da história: o carimbo RECOLHIDO na lombada e a pista do porão. */
export const LIVRO_RECOLHIDO: Livro = L(
  'recolhido',
  'Livro das Mil Perguntas',
  '#7a2a3a',
  [
    { texto: 'Por que o céu é azul? Por que o rio corre? Por que uns mandam e outros obedecem?', nota: 'Esta é a pergunta que incomodou.' },
    { texto: '(Página cortada por ordem do Censor.)', nota: 'Dizia: toda criança tem o direito de perguntar.' },
    { texto: '(Página cortada por ordem do Censor.)', nota: 'Dizia: um livro guardado é uma pergunta esperando alguém.' },
    { texto: 'Os livros recolhidos não foram queimados. Alguém guardou todos.', nota: 'Casa do Relojoeiro: desça pela despensa e procure atrás dos barris do avô. - L.' },
  ],
  { autor: 'Um professor sem nome', carimbo: 'RECOLHIDO' },
);

/** A estante da Lívia, no cantinho dela na Biblioteca: o livro do carimbo e os que ela mesma escreveu. */
export const ESTANTE_DO_CANTINHO: Livro[][] = [
  [
    L('dormir', 'Histórias para dormir', '#6a3a7a', ['Era uma vez uma estrela que tinha medo do escuro.', 'Até que percebeu: sem o escuro, ninguém conseguia ver ela brilhar.']),
    L('coruja', 'A coruja que aprendeu a ler', '#c8962a', ['Era uma vez uma coruja que só sabia dizer UH.', 'Um dia ela achou um livro caído no chão da floresta.', 'Aprendeu uma letra por noite. No fim do ano, já sabia dizer UH, OBRIGADA.'], { autor: 'Lívia, para as crianças' }),
  ],
  [
    LIVRO_RECOLHIDO,
    L('o-que-ensinar', 'O que eu quero ensinar', '#3a5a4a', ['Ler. Escrever. Contar.', 'E perguntar POR QUÊ, sem ter medo da resposta.'], { forma: 'tabuinha', autor: 'Lívia' }),
  ],
  [L('minerva', 'As aventuras de Minerva', '#a83a2a', ['Minerva era uma boneca de pano com um olho só.', 'Com o olho que tinha, ela via tudo o que importava.'], { autor: 'Lívia, quando era pequena' })],
];

/** A estante da biblioteca da Casa do Relojoeiro (a do avô Teófilo, com o mapa do céu). */
export const ESTANTE_DA_BIBLIOTECA: Livro[][] = [
  [
    L('poemas-janela', 'Poemas da janela', '#3a6a9a', ['Da minha janela eu vejo um pedaço de céu.', 'É pequeno. Mas é meu. E de noite ele tem três estrelas.'], { forma: 'rolo', autor: 'Clélia' }),
    L('versos', 'Versos para ler baixinho', '#6a3a7a', ['Fala baixo, que o livro escuta.', 'Fala alto, que o vizinho escuta. Fala nada, e ninguém aprende.'], { autor: 'Poetas da Baixada' }),
    L('historia-3', 'História de Roma, volume 3', '#8a5a2a', [
      { texto: 'E o imperador venceu todas as batalhas, sem errar nenhuma vez.', nota: 'Isso não foi bem assim.' },
      'Os soldados voltaram para casa com a cidade em festa.',
      { texto: 'E todos viveram felizes, porque obedeceram.', nota: 'Quem escreveu isso nunca morou na Baixada.' },
    ]),
  ],
  [
    L('relogio-agua', 'Como fazer um relógio de água', '#5a4030', ['Um pote com um furinho no fundo. A água pinga devagar.', 'Risque uma linha por hora. Pronto: a água conta o tempo para você.'], { autor: 'Teófilo, o relojoeiro' }),
  ],
  [
    L('mapa-ceu', 'O mapa do céu', '#2a4a6a', [
      'O céu de noite é um mapa. Os marinheiros usam as estrelas para achar o caminho de casa.',
      'Três estrelas juntas, bem em cima do Coliseu, apontam para o norte.',
      { texto: 'Para ver as três de uma vez, é preciso estar no alto.', nota: 'Da janela redonda do sótão dá para ver as três. Eu sempre olhava de lá.' },
    ], { autor: 'Um velho marinheiro' }),
    L('maquinas', 'O livro das máquinas', '#4a7a3a', [
      'A alavanca: com um pau comprido e uma pedra, uma criança levanta um baú.',
      'A roldana: uma roda e uma corda. Puxa para baixo e a coisa sobe.',
      'A roda de água: o rio empurra a roda, a roda mói o trigo. O rio trabalha e nem cansa.',
    ], { autor: 'Herão de Alexandria' }),
  ],
];

/** A estante alta da biblioteca (a do avô Teófilo). */
export const ESTANTE_DO_AVO: Livro[][] = [
  [
    L('aquedutos', 'Como a água chega a Roma', '#3a5a4a', ['A água vem das montanhas por um canal de pedra: o aqueduto.', 'Ele desce bem devagar, um pouquinho por passo, até a fonte do bairro.'], { autor: 'Frontino' }),
  ],
  [
    L('ulisses', 'A viagem de Ulisses', '#a83a2a', ['Ulisses demorou dez anos para voltar para casa.', 'Enfrentou gigante, tempestade e sereia.', 'Em casa, o cachorro dele foi o primeiro a reconhecer.'], { autor: 'Homero, contado de novo' }),
  ],
  [
    L('contas-avo', 'O caderno de contas do avô', '#5a4030', [{ texto: 'Vinho do ano: doze barris. Vendidos: dez.', nota: 'Os dois que sobraram ficam no porão. Não são para beber.' }], { forma: 'tabuinha' }),
  ],
];

/** A outra estante da biblioteca (os livros do céu e os de rimar). */
export const ESTANTE_DAS_ESTRELAS: Livro[][] = [
  [L('luas', 'O livro das luas', '#2a4a6a', ['Lua nova: o céu fica escuro, bom para ver estrelas.', 'Lua cheia: o céu fica claro, bom para voltar para casa.'])],
  [L('rimas', 'Rimas de contar', '#c8962a', ['Um, dois, feijão com arroz. Três, quatro, feijão no prato.', 'Cinco, seis, o gato e o rei. Sete, oito, pão de biscoito.'], { forma: 'rolo' })],
  [L('calendario', 'O calendário das estrelas', '#6a3a7a', ['Cada mês tem as suas estrelas.', 'Em dezembro, as três estrelas ficam mais altas. É o melhor mês para olhar.'], { forma: 'tabuinha' })],
];

/** A estante das tabuinhas, na sala das lições (os livros das crianças do bairro). */
export const ESTANTE_DAS_LICOES: Livro[][] = [
  [
    L('letras', 'As letras de A a Z', '#a83a2a', ['A de AMIGO. B de BARCO. C de COLISEU.', 'L de LIVRO. P de PERGUNTA. Pergunte sempre.'], { forma: 'tabuinha', autor: 'Dona Calpúrnia' }),
    L('pedrinhas', 'Contar com pedrinhas', '#4a7a3a', ['Uma pedrinha na mão. Mais uma: duas.', 'Dez pedrinhas fazem uma pedra grande. Agora conte as pedras grandes.'], { forma: 'tabuinha' }),
  ],
  [
    L('bairro', 'O mapa do bairro', '#c8962a', ['A fonte do leão sem nariz fica no meio da Baixada.', 'A casa da professora fica perto. Quem se perder, pergunta pelo cheiro de pão.'], { forma: 'rolo' }),
    L('coruja-copia', 'A coruja que aprendeu a ler (cópia)', '#c8962a', ['A mesma história da coruja, copiada pelas crianças.', 'Cada página tem uma letra diferente. Uma tem um desenho de coruja de óculos.']),
  ],
  [
    L('nomes', 'O livro dos nomes', '#3a6a9a', ['Aqui cada criança escreveu o próprio nome no primeiro dia.', 'Alguns nomes estão tortos. Todos estão aqui.'], { forma: 'livro' }),
  ],
];

/** Os livros da estante do quarto dos netos (junto com o que já estava guardado nela). */
export const ESTANTE_DO_QUARTO_DOS_NETOS: Livro[][] = [
  [L('piao', 'Como girar um pião', '#a83a2a', ['Enrole a corda bem apertada.', 'Puxe rápido. Se cair de lado, a culpa é do chão.'], { forma: 'tabuinha', autor: 'Pérsio' })],
  [L('caderno-estrelas', 'O caderno das estrelas', '#2a4a6a', ['Hoje eu vi as três estrelas pela luneta do vovô.', 'O Pérsio dormiu antes. Eu contei para ele de manhã.'], { forma: 'tabuinha', autor: 'Clélia' })],
  [L('cavalo-rapido', 'O cavalo mais rápido de Roma', '#6a3a7a', ['Era uma vez um cavalo de pau que corria mais que uma biga.', 'Só tinha um problema: o gato.'], { autor: 'Pérsio, com a ajuda da Clélia' })],
];

/** Os livros novos da estante da sala da família. */
export const ESTANTE_DA_SALA: Livro[][] = [
  [],
  [L('moinho', 'O jogo do moinho', '#8a5a2a', ['Cada um tem nove pedrinhas.', 'Quem fizer três em fila tira uma pedrinha do outro.'], { forma: 'tabuinha' })],
  [],
];

/** A estante escondida do porão: a cópia inteira do Livro das Mil Perguntas. */
export const ESTANTE_ESCONDIDA: Livro[][] = [
  [
    L('porques-copia', 'Livro das Mil Perguntas (cópia à mão)', '#7a2a3a', [
      'Por que o céu é azul? Por que o rio corre? Por que uns mandam e outros obedecem?',
      'Toda criança tem o direito de perguntar.',
      'Um livro guardado é uma pergunta esperando alguém.',
      { texto: 'Quem achou este livro, leia. Depois, empreste.', nota: 'Copiado de novo, página por página. - L.' },
    ], { autor: 'Copiado por Lívia' }),
  ],
  [],
  [],
];

/** A outra estante do esconderijo (os livros salvos). */
export const ESTANTE_DOS_SALVOS: Livro[][] = [
  [L('cancoes-livres', 'Canções da gente livre', '#4a7a3a', ['Ninguém prende uma canção.', 'Você cala uma boca, ela sai por outra.'], { forma: 'rolo' })],
  [L('leis', 'As leis escritas na praça', '#8a5a2a', ['A lei vale para todos: para quem manda e para quem obedece.', 'Por isso ela fica escrita na praça, onde todo mundo pode ler.'])],
  [L('emprestimos', 'Caderno de empréstimos', '#5a4030', [{ texto: 'Marco levou A coruja. Júlia levou As máquinas.', nota: 'Todos devolveram. Menos o gato, que sentou em cima de um.' }], { forma: 'tabuinha' })],
];
