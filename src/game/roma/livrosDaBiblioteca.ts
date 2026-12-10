import type { Livro } from './livrosDaEstante';

/**
 * OS LIVROS DA GRANDE BIBLIOTECA (10/12/2026, a Biblioteca de entrar: plantaBiblioteca.ts). Tudo RASCUNHO para o
 * Lucas reescrever (páginas curtas, para ler rápido). A história (HISTORIA.md): o Cassius era o guardião da
 * Biblioteca; na Noite das Chamas, ele e a Lívia desceram os livros "proibidos" pela escada do porão, antes do fogo;
 * a Biblioteca queimou e agora o pedreiro Aulo está levantando tudo de novo (o Censor mandou fazer sem janelas, e
 * o Aulo deixou o buraco da cúpula); os Copistas copiam os livros escondidos, à mão, de noite.
 *
 * Cada estante escrita aqui fica numa estante da planta (o canto de cima à esquerda dela), prateleira por
 * prateleira, de cima para baixo. Os ids começam com "bib-" (únicos no jogo).
 */

const L = (id: string, titulo: string, cor: string, paginas: Livro['paginas'], mais: Partial<Livro> = {}): Livro => ({ id: `bib-${id}`, titulo, cor, paginas, ...mais });

/** O posto do guardião: os cadernos do Mestre Cass (ele está no Ludus agora). */
export const ESTANTE_DO_GUARDIAO: Livro[][] = [
  [
    L('regras-guardiao', 'O livro do guardião', '#3a4a6a', [
      'Primeira regra: guardar não é esconder. Um livro guardado tem que estar pronto para quem chegar.',
      'Segunda regra: todo leitor pode perguntar. O guardião responde o que sabe e diz quando não sabe.',
      { texto: 'Terceira regra: se o fogo vier, primeiro as pessoas. Depois os livros.', nota: 'Embaixo, numa letra redonda de menina: E DEPOIS O GUARDIÃO.' },
    ], { autor: 'Cassius' }),
  ],
  [
    L('licoes-livia', 'Lições para a Lívia', '#c8962a', [
      'Dia 1. Ela tem 5 anos e já sabe o A. Diz que o A parece uma casa sem porta.',
      'Dia 40. Leu a primeira frase sozinha: O RIO CORRE. Depois perguntou: POR QUÊ?',
      'Dia 41. Ainda estou pensando na resposta.',
    ], { forma: 'tabuinha', autor: 'Cassius' }),
  ],
  [
    L('ultima-noite', 'A noite das chamas', '#7a2a2a', [
      'Os livros das perguntas desceram pela escada do porão, um caixote de cada vez. A Lívia carregou os pequenos.',
      { texto: 'Quando o fogo chegou ao salão, as estantes de baixo já estavam vazias.', nota: 'A última linha não terminou. A tinta escorreu, como quem escreveu correndo.' },
    ], { forma: 'rolo' }),
  ],
];

/** O corredor das estantes do oeste: os poetas e as perguntas. */
export const ESTANTE_DOS_POETAS: Livro[][] = [
  [
    L('versos-rio', 'Versos do rio', '#3a6a9a', ['O Tibre não pede licença para passar.', 'Passa, molha, leva. E volta no ano seguinte, maior.'], { autor: 'Um poeta do Campo de Marte' }),
    L('canto-tecelas', 'O canto das tecelãs', '#8a3a5a', ['Um fio sozinho arrebenta. Mil fios juntos viram uma vela de barco.'], { forma: 'rolo' }),
  ],
  [
    L('dicionario', 'O dicionário das palavras esquecidas', '#5a6a3a', [
      'PERGUNTA: o que se faz antes de aprender.',
      'DÚVIDA: a pergunta que ainda não achou as palavras.',
      { texto: 'CENSOR: (página arrancada)', nota: 'Alguém escreveu a lápis: quem tem medo da página seguinte.' },
    ]),
  ],
];

export const ESTANTE_DAS_PERGUNTAS: Livro[][] = [
  [
    L('por-que-ceu', 'Por que o céu muda de cor', '#2a4a6a', ['De manhã, azul. De tarde, laranja. De noite, preto com furinhos.', 'Ninguém sabe direito por quê. Por isso vale a pena perguntar.'], { autor: 'Para crianças curiosas' }),
  ],
  [
    L('cartas-leitores', 'Cartas dos leitores', '#7a6a4a', [
      'Querida Biblioteca: eu não sei ler ainda, mas gosto do cheiro dos livros. - Tito, 7 anos.',
      'Querida Biblioteca: devolvo o livro das plantas com um mês de atraso. A culpa é das plantas. - Márcia.',
    ]),
  ],
];

/** A estante nova da ala queimada: o caderno da obra do Aulo e a lista dos livros que voltaram. */
export const ESTANTE_DA_OBRA: Livro[][] = [
  [
    L('caderno-obra', 'O caderno da obra', '#8a6a3a', [
      'Dia 1. A cúpula aguentou o fogo. Tudo em volta caiu. Ela, não.',
      'Dia 12. Chegou a ordem do Censor: BIBLIOTECA NOVA, SEM JANELAS.',
      { texto: 'Dia 13. Tapei as janelas. O buraco da cúpula eu não tapei.', nota: 'Luz não é janela. É teto.' },
    ], { autor: 'Aulo, o pedreiro' }),
  ],
  [
    L('voltaram', 'Os livros que voltaram', '#3a5a4a', [
      'Cada livro que alguém devolve depois do fogo ganha um risquinho aqui.',
      { texto: 'Trezentos e doze risquinhos.', nota: 'Muitos vieram embrulhados em pano, dentro de cesto de pão.' },
    ], { forma: 'tabuinha' }),
  ],
];

/** A sala dos copistas: as cópias com o erro de propósito. */
export const ESTANTE_DOS_COPISTAS: Livro[][] = [
  [
    L('copia-erro', 'Cópia com um erro por página', '#4a4a6a', [
      'Toda cópia tem um erro de propósito em cada página. Assim dá para saber qual é a cópia e qual é o original.',
      { texto: 'O erro desta página: a palavra RIO está escrita RIU.', nota: 'O copista disse que foi de propósito. Ninguém acreditou.' },
    ], { autor: 'Os Copistas' }),
  ],
  [
    L('sinal-pena', 'O sinal da pena', '#2a2a2a', [
      'Uma pena desenhada com carvão quer dizer: aqui tem livro, e quem guarda é amigo.',
      'Uma pena riscada quer dizer: aqui não, a Lei passou.',
    ], { forma: 'tabuinha' }),
  ],
];

/** O porão: a estante dos livros que desceram na noite das chamas. */
export const ESTANTE_DOS_SALVOS: Livro[][] = [
  [
    L('lista-descida', 'A lista da descida', '#6a4a2a', [
      'Os livros que desceram antes do fogo, caixote por caixote, na letra do guardião.',
      { texto: 'Caixote 1: os das perguntas. Caixote 2: os dos mapas. Caixote 3: os das histórias para dormir.', nota: 'O caixote 3 a Lívia escolheu sozinha.' },
    ]),
  ],
  [
    L('catacumbas', 'O caminho de baixo', '#3a3a4a', [
      'Do fim do porão, uma escada velha desce para as catacumbas. Os Copistas sabem o caminho de cor.',
      { texto: 'Depois da Lei, puseram uma grade com cadeado.', nota: 'Desenhada do lado do cadeado: uma pena de carvão.' },
    ], { forma: 'rolo' }),
  ],
];

/** A sala dos mapas da galeria de cima. */
export const ESTANTE_DOS_MAPAS: Livro[][] = [
  [
    L('roma-de-cima', 'Roma vista de cima', '#5a7a4a', [
      'Do alto da cúpula se vê o rio fazendo a curva, o Fórum, a Baixada e o Coliseu, que parece um prato quebrado.',
      'O desenhista subiu na cúpula sem pedir. Desceu com o mapa e uma bronca.',
    ]),
  ],
  [L('estrelas-cupula', 'As estrelas pelo buraco da cúpula', '#1a2448', ['Deitado no chão do salão, de noite, dá para ver um pedacinho do céu pelo buraco da cúpula.', 'Num pedacinho cabem três estrelas.'], { autor: 'Lívia' })],
];
