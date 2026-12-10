import type { Livro } from './livrosDaEstante';

/**
 * OS LIVROS DO FÓRUM (10/12/2026): as estantes escritas à mão da livraria do Hermes e da casa dos escribas.
 * Tudo RASCUNHO para o Lucas reescrever (páginas curtas, para ler rápido).
 *
 * A livraria: a Lei mandou recolher os livros "com pergunta dentro"; o Hermes salvou o que pôde e subiu para o
 * sótão. Os escribas: copiam a mesma Lei o dia inteiro; alguém desenha um passarinho na margem, e faltam as
 * tabuinhas 7, 23 e 101.
 */

const H = (id: string, titulo: string, cor: string, paginas: Livro['paginas'], mais: Partial<Livro> = {}): Livro => ({ id: `hermes-${id}`, titulo, cor, paginas, ...mais });
const E = (id: string, titulo: string, cor: string, paginas: Livro['paginas'], mais: Partial<Livro> = {}): Livro => ({ id: `escriba-${id}`, titulo, cor, paginas, ...mais });

// ---------------------------------------------------------------- a livraria do Hermes
/** A estante da sala de leitura (o que a Lei deixou: os livros "sem pergunta"). */
export const ESTANTE_DA_LEITURA: Livro[][] = [
  [
    H('fim-primeiro', 'Livros que se leem pelo fim', '#6a3a7a', ['Quem lê o fim primeiro não tem medo do meio.', { texto: 'Este livro não tem começo. Tente.', nota: 'Bobagem do Hermes. Eu tentei e gostei. - um leitor' }], { autor: 'Hermes' }),
    H('receitas', 'Bolos de Roma', '#c8962a', ['Farinha, mel, um ovo e paciência.', 'Se o bolo murchar, diga que era para ser assim.'], { forma: 'rolo' }),
  ],
  [
    H('somar', 'Contas de somar para lojistas', '#4a7a3a', ['Três moedas mais três moedas: seis moedas.', { texto: 'E se o freguês pergunta por que custa seis?', nota: 'Página riscada pela Lei. A pergunta, não a conta.' }], { forma: 'tabuinha' }),
  ],
  [
    H('aprovado', 'Livro aprovado pela Lei', '#8a8a8a', ['Obedeça.', 'Obedeça de novo.', { texto: 'Fim.', nota: 'O livro mais curto da loja. E o único que ninguém comprou.' }], { carimbo: 'APROVADO' }),
  ],
];

/** A estante da oficina de cópia (as cópias que o Hermes fazia antes da Lei). */
export const ESTANTE_DAS_COPIAS_DO_HERMES: Livro[][] = [
  [
    H('poesia', 'Poemas do céu que escuta', '#3a6a9a', ['Perguntei ao céu por que ele era tão grande.', 'O céu não respondeu, mas escutou.'], { forma: 'rolo', autor: 'Copiado por Hermes' }),
  ],
  [
    H('fabulas', 'Fábulas da raposa', '#a85a2a', ['A raposa perguntou ao leão: quem te deu a coroa?', 'O leão rugiu. A raposa anotou: ele não sabe.'], { forma: 'rolo' }),
    H('estrelas', 'As estrelas têm nome', '#2a4a6a', ['Cada estrela tem um nome, dado por alguém que olhou para cima.', 'Dê um nome a uma estrela. Ela não reclama.']),
  ],
  [
    H('molde', 'Como se costura um livro', '#5a4030', ['Dobre as folhas no meio. Costure pela dobra.', 'Cole o couro por fora. Pronto: uma casa para as palavras.'], { forma: 'tabuinha', autor: 'Hermes' }),
  ],
];

/** A estante do escritório do Hermes (os de que ele sabe o texto de cor). */
export const ESTANTE_DO_ESCRITORIO: Livro[][] = [
  [
    H('de-cor', 'Livros que eu sei de cor', '#7a2a3a', ['A Lei levou trezentos e doze livros.', { texto: 'Mas não consegue levar o que eu decorei.', nota: 'Já escrevi de novo quarenta. Faltam duzentos e setenta e dois.' }], { autor: 'Hermes', forma: 'tabuinha' }),
  ],
  [
    H('leitores', 'Os meus leitores', '#4a6a5a', ['A menina que lia de pé, porque não cabia no banco.', 'O guarda que lia escondido, de capacete.', 'O velho que só lia o fim.'], { autor: 'Hermes' }),
  ],
  [
    H('dicionario', 'Dicionário de palavras proibidas', '#3a3a3a', ['POR QUÊ: pergunta. Proibida.', 'TALVEZ: dúvida. Proibida.', { texto: 'AMANHÃ: ainda não proibida.', nota: 'Escrita bem grande.' }]),
  ],
];

/** A estante do esconderijo do sótão (os livros salvos do fogo). */
export const ESTANTE_DO_ESCONDERIJO: Livro[][] = [
  [
    H('chamuscado', 'O livro chamuscado', '#2e241c', ['(A primeira página queimou.)', 'Toda pergunta é uma porta. Quem fecha a porta não fecha a casa.'], { carimbo: 'RECOLHIDO' }),
    H('mapa-roma', 'Mapa de Roma para quem anda a pé', '#8a5a2a', ['Do Fórum para a Baixada: desça a rua dos degraus.', 'Do Fórum para o rio: siga o cheiro de peixe.'], { forma: 'rolo' }),
  ],
  [
    H('cancoes', 'Canções de lavar roupa', '#4a7a3a', ['Esfrega, torce, pendura no sol.', 'Quem canta lavando não sente o frio.'], { forma: 'rolo' }),
  ],
  [
    H('volume-um', 'O Livro das Perguntas, volume um', '#7a2a3a', ['Por que o pão cresce?', 'Por que a gente sonha?', { texto: 'Por que uns livros dão medo em quem manda?', nota: 'O volume zero está escondido. Procure onde pinga.' }], { autor: 'Ninguém sabe' }),
  ],
];

// ---------------------------------------------------------------- a casa dos escribas
/** A estante do arquivo (as tabuinhas numeradas das cópias da Lei). */
export const ESTANTE_DO_ARQUIVO: Livro[][] = [
  [
    E('tabuinha-6', 'Tabuinha 6', '#c8b070', ['Cópia da Lei. Artigo primeiro: obedecer.', 'Lacrada e conferida.'], { forma: 'tabuinha', carimbo: 'LACRADA' }),
    E('tabuinha-8', 'Tabuinha 8', '#c8b070', ['Cópia da Lei. Artigo segundo: não perguntar.', { texto: 'Lacrada e conferida.', nota: 'Entre a 6 e a 8 tem um buraco. A 7 sumiu.' }], { forma: 'tabuinha', carimbo: 'LACRADA' }),
  ],
  [
    E('tabuinha-22', 'Tabuinha 22', '#c8b070', ['Cópia da Lei. Artigo vinte e dois: os livros com pergunta serão recolhidos.'], { forma: 'tabuinha', carimbo: 'LACRADA' }),
    E('tabuinha-24', 'Tabuinha 24', '#c8b070', [{ texto: 'Cópia da Lei. Artigo vinte e quatro: os escribas não leem o que copiam.', nota: 'Na margem, bem pequeno, um passarinho.' }], { forma: 'tabuinha', carimbo: 'LACRADA' }),
  ],
  [
    E('indice', 'Índice do arquivo', '#5a4030', ['Da tabuinha 1 até a 120, em ordem.', { texto: 'Faltam: 7, 23, 101.', nota: 'Quem achar, devolva ao mestre. Sem perguntar.' }]),
  ],
];

/** A estante da sala do mestre (os livros dele, que ele diz que não lê). */
export const ESTANTE_DO_MESTRE: Livro[][] = [
  [
    E('caligrafia', 'A arte da letra bonita', '#3a5a8a', ['Letra reta, linha reta, cabeça reta.', 'Uma letra torta é um erro. Dois erros são um castigo.'], { autor: 'O mestre dos escribas' }),
  ],
  [
    E('regras', 'Regras da casa dos escribas', '#5a4030', ['Copiar sem ler.', 'Não desenhar na margem.', { texto: 'Não perguntar o que quer dizer.', nota: 'A regra três está gasta de tanto o dedo passar por cima.' }], { forma: 'tabuinha' }),
    E('primeira-copia', 'A minha primeira cópia', '#a83a2a', [{ texto: 'Um poema, copiado quando eu tinha dez anos.', nota: 'Tem um passarinho na margem. Fui eu que desenhei.' }], { autor: 'O mestre, menino', forma: 'rolo' }),
  ],
  [
    E('palavras', 'Mil palavras para copiar', '#6a6a4a', ['Água. Barco. Casa. Dia.', 'Estrela. Fogo. Gato.', 'Pergunta. (Riscada.)'], { forma: 'tabuinha' }),
  ],
];

/** A estante da biblioteca dos escribas (os modelos de cópia e os livros de aprender a letra). */
export const ESTANTE_DOS_MODELOS: Livro[][] = [
  [
    E('modelo-lei', 'Modelo oficial da Lei', '#8a2a2a', ['Copie exatamente assim, letra por letra.', 'Qualquer letra diferente: a cópia vai para o fogo.'], { carimbo: 'MODELO' }),
  ],
  [
    E('abc', 'O abecedário do escriba novo', '#4a7a3a', ['A de ATENÇÃO. B de BORRÃO (não faça).', { texto: 'P de PASSARINHO.', nota: 'Isso não estava no modelo. Alguém acrescentou.' }], { forma: 'tabuinha', autor: 'O escriba novo' }),
  ],
  [
    E('tintas', 'Receitas de tinta', '#2e2e2e', ['Tinta preta: fuligem, goma e água.', 'Tinta vermelha: só para o selo do Censor.'], { forma: 'rolo' }),
    E('passarinhos', 'Caderno de passarinhos', '#3a8a9a', ['Um passarinho voando. Um passarinho pousado.', { texto: 'Um passarinho saindo da gaiola.', nota: 'Desenhados nas costas das cópias jogadas fora.' }], { forma: 'tabuinha', autor: 'Sem nome' }),
  ],
];
