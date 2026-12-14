import type { Planta } from './plantas';
import { montar, pronta } from './plantasRecantos';

/**
 * AS CASAS DO CAMPO NORTE E DA RUA DOS LIVROS (14/12/2026). As casas novas da Rua do Teatro (os bastidores,
 * as oferendas da Pórcia, os figurinos da Vênia e a taberna dos atores) e a segunda fileira da Rua dos Livros
 * (as estantes, as iluminuras, os papiros, o escrevedor de cartas e o sebo). Todas abrem, no jeito das casas
 * dos recantos (plantasRecantos.ts): o ofício na frente, a casa atrás, com as mesmas regras do Lucas
 * (corredor de 3, portas de 2, cômodos de 6, um baú e um tapete por cômodo, de 15% a 45% do chão coberto).
 *
 * Os nomes, as falas e o que tem dentro dos baús são RASCUNHO para o Lucas reescrever.
 */

const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c8a878', cor2: '#a08050' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5e4a38', cor2: '#3a2c20' };
const TABUA_VELHA = { tipo: 'tabuas' as const, cor: '#6e5a44', cor2: '#9a6a3a' };
const TABUA_MEL = { tipo: 'tabuas' as const, cor: '#b88a58', cor2: '#8a6238' };
const TABUA_PALCO = { tipo: 'tabuas' as const, cor: '#8a5a3a', cor2: '#6a4028' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4a4038', cor2: '#2a241e' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#a05a32' };
const LADRILHO_CLARO = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#e8d0b0' };
const LADRILHO_TABERNA = { tipo: 'ladrilho' as const, cor: '#b05a3a', cor2: '#8a4028' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a86', cor2: '#d8e4e8' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#7a9a6a', cor2: '#d8dcc0' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const MOSAICO_OURO = { tipo: 'mosaico' as const, cor: '#ece2c8', cor2: '#b8862a' };
const MOSAICO_ROSA = { tipo: 'mosaico' as const, cor: '#f0e4dc', cor2: '#a85a6a' };
const MOSAICO_AGUA = { tipo: 'mosaico' as const, cor: '#e4e0d4', cor2: '#3a7a9a' };
const XADREZ_VINHO = { tipo: 'xadrez' as const, cor: '#ece0c8', cor2: '#7a3a3a' };
const MARMORE = { tipo: 'marmore' as const, cor: '#e4dcc8', cor2: '#b8a888' };

// ================================================================ A RUA DO TEATRO

// ---------------------------------------------------------------- os bastidores do teatro (o Róscio e a Tália)
// Na frente o palco dos ensaios (um tablado de verdade, onde a trupe ensaia quando chove) e a sala dos
// cenários; o corredor atravessa; atrás, o camarim, a sala do Róscio (o escritório da trupe), o quarto da
// Tália, a latrina e a cozinha. No palco, o alçapão desce para o porão das máquinas: a roldana que ia subir o
// gladiador da peça pelo chão, na estreia que nunca aconteceu.
const BASTIDORES = montar({
  id: 'norte-bastidores',
  porta: 6,
  parede: '#e0cca8',
  paredeEstilo: 'madeira',
  escadas: [{ x: 14, y: 20, de: 0, ate: 1, tipo: 'escada-interna' }],
  andares: [
    {
      nome: 'os bastidores',
      w: 40,
      h: 28,
      comodos: [
        { nome: 'palco dos ensaios', r: [1, 19, 16, 26], piso: TABUA_PALCO, principal: true, mais: ['harpa', 'castical', 'tocheiro', 'vaso-grande', 'cesto-roupa', 'pilha-almofadas', 'banco', 'tecidos-coloridos'],
          n: ['figurinos', 'mascaras-parede', 2, 'lamparina-pendurada', 3, 'tambores-musica'],
          s: ['banco-espera', 5, 'lira-dourada'],
          m: [[5, 3, 'estatua-apolo'], [9, 3, 'banco'], [10, 3, 'banco']] },
        { nome: 'sala dos cenários', r: [18, 19, 38, 26], piso: TERRA, mais: ['tabuas-empilhadas', 'rolos-corda', 'caixas-velhas', 'balde-agua', 'barril', 'pilha-lenha', 'potes-tinta', 'escada-pintor'],
          n: ['tabuas-empilhadas', 'tabuas-empilhadas', 2, 'ferramentas-parede', 'mesa-pintura', 3, 'rolos-corda', 2, 'tabuas-empilhadas'],
          s: ['caixas-velhas', 'balde-agua', 6, 'cavalete-pintor', 3, 'rolos-corda'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'], [12, 3, 'cavalete-pintor'], [16, 3, 'mesa-pintura']] },
        { nome: 'corredor', r: [1, 15, 38, 17], piso: TABUA, principal: true,
          n: [4, 'lamparina-pendurada', 14, 'afresco', 10, 'lamparina-pendurada'],
          m: [[16, 1, 'passadeira']] },
        { nome: 'camarim dos atores', r: [1, 1, 9, 13], piso: TABUA_CLARA, mais: ['cesto-roupa', 'pilha-almofadas', 'castical', 'tecidos-coloridos', 'espelho-bronze', 'banco', 'vaso-girassol'],
          n: ['espelho-camarim', 'espelho-camarim', 'figurinos', 'nichos-roupa'],
          o: [4, 'mascaras-parede', 'figurinos'],
          m: [[3, 6, 'mesa-mascaras'], [3, 7, 'banco', 'norte'], [4, 7, 'banco', 'norte'], [3, 9, 'tapete']] },
        { nome: 'sala do Róscio', r: [11, 1, 19, 13], piso: MOSAICO_ROSA,
          n: ['estante', 'bau-pecas', 2, 'larario', 'castical'],
          l: [3, 'pilha-rolos', 'cesto-penas'],
          m: [[3, 5, 'mesa-escrivao'], [3, 6, 'cadeira', 'norte'], [2, 8, 'tapete']] },
        { nome: 'quarto da Tália', r: [21, 1, 27, 6], piso: TABUA_MEL,
          n: ['cama', 'comoda', 'vaso-girassol'],
          s: ['bau-remendado', 2, 'cesto-roupa'],
          m: [[1, 3, 'esteira'], [3, 3, 'braseiro']] },
        { nome: 'latrina', r: [21, 8, 27, 13], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas', 'espelho-bronze'],
          m: [[3, 3, 'banco-banho']] },
        { nome: 'cozinha', r: [29, 1, 38, 13], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'despensa', 2, 'caldeirao'],
          l: [3, 'pilha-lenha', 'cesto-legumes'],
          m: [[3, 5, 'mesa-comprida'], [3, 4, 'banco-comprido', 'sul'], [3, 6, 'banco-comprido', 'norte'], [2, 8, 'tapete']] },
      ],
      liga: [['palco dos ensaios', 'corredor'], ['sala dos cenários', 'corredor'], ['palco dos ensaios', 'sala dos cenários'], ['corredor', 'camarim dos atores'], ['corredor', 'sala do Róscio'], ['corredor', 'latrina'], ['corredor', 'cozinha'], ['cozinha', 'quarto da Tália']],
    },
    {
      nome: 'o porão das máquinas',
      nivel: -1,
      w: 40,
      h: 26,
      parede: '#6a645c',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'porão embaixo do palco', r: [1, 13, 20, 24], piso: PEDRA_ESCURA, mais: ['rolos-corda', 'caixas-velhas', 'balde-goteira', 'tabuas-empilhadas', 'barril', 'sacos-grao', 'malas-viajantes', 'cesto-esquecidos', 'anforas-vinho'],
          n: ['parede-engrenagens', 2, 'rolos-corda', 'rolos-corda', 3, 'lamparina-pendurada', 4, 'engrenagens-caixa'],
          s: ['rolos-corda', 'tabuas-empilhadas', 6, 'balde-goteira', 4, 'caixas-velhas'],
          m: [[5, 4, 'engrenagem-moinho'], [15, 4, 'bancada-engrenagens'], [15, 5, 'banco', 'norte'], [9, 7, 'tabuas-empilhadas'], [11, 7, 'tabuas-empilhadas'], [5, 8, 'barril'], [16, 8, 'barril'], [9, 3, 'roda-comporta']] },
        { nome: 'depósito dos cenários velhos', r: [22, 13, 38, 24], piso: TERRA_ESCURA, mais: ['tabuas-empilhadas', 'caixas-velhas', 'cesto-esquecidos', 'malas-viajantes'],
          n: ['tabuas-empilhadas', 'tabuas-empilhadas', 3, 'lamparina-pendurada'],
          s: ['caixas-velhas', 'bau-pecas', 4, 'cesto-esquecidos'],
          m: [[4, 4, 'manequim-armadura'], [8, 4, 'cavalete-pintor']] },
      ],
      liga: [['porão embaixo do palco', 'depósito dos cenários velhos']],
    },
  ],
});
const CASA_BASTIDORES = pronta(BASTIDORES, [0, 'quarto da Tália', 'cama'], [0, 'palco dos ensaios', 'banco'], [
  BASTIDORES.olhe(BASTIDORES.achar(0, 'palco dos ensaios', 'estatua-apolo'), 'O palco dos ensaios. Quando chove, a trupe ensaia aqui dentro. As tábuas rangem sempre no mesmo lugar: a Tália diz que é a fala que o palco sabe de cor.'),
  BASTIDORES.olhe(BASTIDORES.achar(0, 'sala do Róscio', 'mesa-escrivao'), 'Em cima da mesa, o texto inteiro de "O Gladiador Que Perguntou Por Quê". Na última folha, a última fala está em branco. O Róscio escreveu do lado: "ele ainda não sabe a resposta. Nem eu".'),
  BASTIDORES.olhe(BASTIDORES.achar(0, 'camarim dos atores', 'mesa-mascaras'), 'As máscaras da peça, prontas faz anos: o gladiador, o imperador, a mãe, o leão. A do gladiador tem a boca aberta, como quem vai perguntar alguma coisa.'),
  BASTIDORES.olhe(BASTIDORES.achar(0, 'sala dos cenários', 'mesa-oficina'), 'Um cenário pela metade: a arena, pintada em tábuas. No meio da arena, alguém pintou uma porta pequena, que não estava no desenho. Ninguém da trupe diz que foi.'),
  BASTIDORES.olhe(BASTIDORES.achar(1, 'porão embaixo do palco', 'engrenagem-moinho'), 'A máquina do alçapão: uma roda, uma corda e um tablado que sobe. Era para o gladiador aparecer do chão, no meio da peça. Nunca subiu ninguém. A corda ainda está nova.'),
  BASTIDORES.olhe(BASTIDORES.achar(1, 'depósito dos cenários velhos', 'manequim-armadura'), 'Um boneco com a armadura do gladiador da peça. No peito, riscado com prego: "POR QUÊ?". Embaixo, com outra letra: "porque sim". E embaixo, com a primeira letra de novo: "não vale".', { escondida: true }),
  BASTIDORES.abre(BASTIDORES.achar(0, 'sala do Róscio', 'bau-pecas'), { titulo: 'O baú das peças', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Cartaz da estreia', icone: 'quadro', texto: 'O cartaz da estreia, nunca colado: "O GLADIADOR QUE PERGUNTOU POR QUÊ. Uma noite só". A data foi raspada tantas vezes que o papiro ficou fino.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Lista do elenco', icone: 'pagina', texto: 'A lista do elenco. Todos os papéis têm um nome do lado, menos o do gladiador. No lugar, o Róscio desenhou um ponto de interrogação.' }] },
  ] }),
]);

// ---------------------------------------------------------------- as oferendas da Pórcia
// Na frente a loja das oferendas (para quem vai ao Panteão e não trouxe nada), a oficina das velas e o
// depósito do incenso; o corredor atravessa; atrás, a cozinha, a sala, o quarto da Pórcia e a latrina.
const PORCIA = montar({
  id: 'norte-oferendas',
  porta: 6,
  parede: '#f0ece0',
  paredeEstilo: 'afresco',
  escadas: [],
  andares: [
    {
      nome: 'a casa das oferendas',
      w: 36,
      h: 26,
      comodos: [
        { nome: 'loja das oferendas', r: [1, 17, 13, 24], piso: MARMORE, principal: true, mais: ['cesta-oferenda', 'vaso-grande', 'castical', 'incensario', 'vasos-mudas', 'tocheiro', 'vaso-oliveira'],
          n: ['cesto-oferendas', 'coroas-flores', 2, 'lamparina-votiva', 'estatua-ninfa', 2, 'cesto-flores'],
          s: ['banco-espera', 5, 'placa-precos'],
          m: [[5, 3, 'balcao']] },
        { nome: 'oficina das velas', r: [15, 17, 26, 24], piso: TABUA_VELHA, mais: ['cesto-pavios', 'balde-agua', 'caixas-velhas'],
          n: ['tacho-cera', 'prateleira-velas', 2, 'velas-penduradas', 'pilha-lenha'],
          s: ['balde-agua', 4, 'caixas-velhas'],
          m: [[3, 3, 'mesa-cera'], [3, 4, 'banco', 'norte'], [7, 3, 'mesa-vela']] },
        { nome: 'depósito do incenso', r: [28, 17, 34, 24], piso: PEDRA, mais: ['sacos-grao', 'cesto-ervas', 'caixas-velhas'],
          n: ['incensario', 'sacos-grao', 'sacos-grao'],
          m: [[3, 4, 'caixas-velhas']] },
        { nome: 'corredor', r: [1, 13, 34, 15], piso: TABUA, principal: true,
          n: [4, 'lamparina-pendurada', 12, 'afresco', 8, 'lamparina-pendurada'],
          m: [[14, 1, 'passadeira']] },
        { nome: 'cozinha', r: [1, 1, 8, 11], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'despensa'],
          o: [3, 'pilha-lenha', 'cesto-legumes'],
          m: [[3, 5, 'mesa-familia'], [3, 4, 'cadeira', 'sul'], [4, 6, 'cadeira', 'norte']] },
        { nome: 'sala', r: [10, 1, 20, 11], piso: MOSAICO_OURO,
          n: ['janela-arco', 'larario', 2, 'vaso-oliveira', 'castical'],
          l: [3, 'estante'],
          m: [[3, 4, 'sofa'], [4, 6, 'mesa'], [3, 5, 'tapete']] },
        { nome: 'quarto da Pórcia', r: [22, 1, 27, 11], piso: TABUA_MEL,
          n: ['cama', 'comoda', 1, 'vaso-girassol'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[2, 5, 'braseiro'], [1, 4, 'esteira']] },
        { nome: 'latrina', r: [29, 1, 34, 11], piso: LADRILHO_AZUL,
          n: ['latrina', 'bacia-barbeiro', 'pilha-toalhas'],
          l: [4, 'tanque-agua'],
          m: [[2, 6, 'banco-banho']] },
      ],
      liga: [['loja das oferendas', 'oficina das velas'], ['oficina das velas', 'depósito do incenso'], ['loja das oferendas', 'corredor'], ['oficina das velas', 'corredor'], ['corredor', 'cozinha'], ['corredor', 'sala'], ['corredor', 'quarto da Pórcia'], ['corredor', 'latrina'], ['cozinha', 'sala']],
    },
  ],
});
const CASA_OFERENDAS = pronta(PORCIA, [0, 'quarto da Pórcia', 'cama'], [0, 'oficina das velas', 'banco'], [
  PORCIA.olhe(PORCIA.achar(0, 'loja das oferendas', 'balcao'), 'Velas, flores, bolinhos de mel e estatuetas de deuses de todos os tamanhos. Uma plaquinha: "SERVE PARA QUALQUER DEUS. SE NÃO SERVIR, DEVOLVO".'),
  PORCIA.olhe(PORCIA.achar(0, 'oficina das velas', 'mesa-cera'), 'A Pórcia faz as velas aqui, uma por uma. As do Panteão são as mais compridas: ela diz que é para durar a reza inteira de quem fala muito.'),
  PORCIA.olhe(PORCIA.achar(0, 'sala', 'larario'), 'O larário da Pórcia tem um nicho vazio no meio, igual ao pedestal do Panteão. Ela diz que, quando descobrirem quem fica lá, ela é a primeira a vender a estatueta.'),
  PORCIA.olhe(PORCIA.achar(0, 'depósito do incenso', 'incensario'), 'Embaixo dos sacos de incenso, um caderno de contas: todo dia, alguém compra uma vela "para o pedestal vazio". Sempre a mesma moeda gasta. Nunca o mesmo rosto.', { escondida: true }),
  PORCIA.abre(PORCIA.achar(0, 'quarto da Pórcia', 'bau-remendado'), { titulo: 'O baú da Pórcia', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Vela torta', icone: 'gota', texto: 'A primeira vela que a Pórcia fez, toda torta. Ela nunca acendeu. Diz que vela feia também tem direito de ficar velha.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Estatueta sem rosto', icone: 'pedra', texto: 'Uma estatueta pequena de mármore, sem rosto ainda. A Pórcia guarda para o dia em que alguém disser quem vai ficar no pedestal.' }] },
  ] }),
]);

// ---------------------------------------------------------------- os figurinos da Vênia
// A costureira da trupe. Na frente a loja dos figurinos (que ela também aluga para as festas) e a sala de
// costura; um corredor sobe pelo meio; dos lados, a cozinha, a sala, o quarto da Vênia, o quarto da filha,
// o lavatório e o depósito dos tecidos.
const VENIA = montar({
  id: 'norte-figurinos',
  porta: 12,
  parede: '#ead8c0',
  paredeEstilo: 'reboco',
  escadas: [],
  andares: [
    {
      nome: 'a casa dos figurinos',
      w: 40,
      h: 28,
      comodos: [
        { nome: 'loja dos figurinos', r: [1, 20, 25, 26], piso: MOSAICO, principal: true, mais: ['tecidos-coloridos', 'vaso-grande', 'pilha-almofadas', 'castical', 'mascaras-parede', 'prensa-roupa', 'banco', 'rolos-fio'],
          n: ['figurinos', 'espelho-camarim', 2, 'mascaras-parede', 'nichos-roupa', 3, 'tecidos-coloridos', 'espelho-bronze'],
          s: ['banco-espera', 3, 'placa-precos', 5, 'cesto-roupa'],
          m: [[5, 3, 'balcao'], [14, 3, 'manequim-armadura'], [18, 3, 'figurinos']] },
        { nome: 'sala de costura', r: [27, 20, 38, 26], piso: TABUA_CLARA, mais: ['tecidos-coloridos', 'cesto-roupa', 'rolos-fio'],
          n: ['tecidos-coloridos', 'rolos-fio', 2, 'prensa-roupa'],
          l: [2, 'tecidos-coloridos'],
          m: [[3, 3, 'mesa-costura'], [3, 4, 'banco', 'norte'], [7, 3, 'figurinos'], [6, 5, 'manequim-armadura'], [9, 5, 'rolos-fio']] },
        { nome: 'corredor', r: [11, 1, 13, 18], piso: TABUA, principal: true,
          o: [4, 'lamparina-pendurada'],
          l: [12, 'lamparina-pendurada'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'cozinha', r: [1, 1, 9, 8], piso: LADRILHO_CLARO,
          n: ['fogao', 'panelas-penduradas', 'despensa', 'caldeirao'],
          o: [2, 'pilha-lenha'],
          m: [[3, 4, 'mesa-familia'], [3, 3, 'cadeira', 'sul'], [4, 5, 'cadeira', 'norte']] },
        { nome: 'sala', r: [1, 10, 9, 18], piso: XADREZ_VINHO,
          n: ['afresco', 'larario', 2, 'vaso-grande'],
          o: [2, 'cadeira'],
          m: [[3, 4, 'mesa-comprida'], [3, 3, 'banco-comprido', 'sul'], [3, 5, 'banco-comprido', 'norte'], [2, 3, 'tapete-grande']] },
        { nome: 'quarto da Vênia', r: [15, 1, 24, 8], piso: TABUA_MEL,
          n: ['cama-grande', 'comoda', 2, 'espelho-bronze'],
          s: ['bau-remendado', 2, 'cesto-roupa'],
          m: [[4, 4, 'braseiro'], [3, 3, 'esteira']] },
        { nome: 'quarto da filha', r: [26, 1, 38, 8], piso: TABUA,
          n: ['cama-crianca', 2, 'cesto-brinquedos', 2, 'figurinos'],
          s: ['bau-viajante', 4, 'comoda'],
          m: [[5, 4, 'mesa'], [5, 5, 'banco', 'norte'], [4, 3, 'tapete-azul']] },
        { nome: 'lavatório', r: [15, 10, 22, 18], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'bacia-barbeiro', 'pilha-toalhas'],
          o: [3, 'ganchos-toalha'],
          m: [[3, 4, 'banco-banho']] },
        { nome: 'depósito dos tecidos', r: [24, 10, 38, 18], piso: TABUA_VELHA, mais: ['tecidos-coloridos', 'caixas-velhas', 'cesto-roupa', 'malas-viajantes'],
          n: ['tecidos-coloridos', 'tecidos-coloridos', 3, 'nichos-roupa', 3, 'caixas-velhas'],
          s: ['malas-viajantes', 'cesto-roupa', 3, 'caixas-velhas'],
          m: [[4, 4, 'manequim-armadura']] },
      ],
      liga: [['loja dos figurinos', 'sala de costura'], ['loja dos figurinos', 'corredor'], ['corredor', 'cozinha'], ['corredor', 'sala'], ['cozinha', 'sala'], ['corredor', 'quarto da Vênia'], ['corredor', 'lavatório'], ['quarto da Vênia', 'quarto da filha'], ['sala de costura', 'depósito dos tecidos']],
    },
  ],
});
const CASA_FIGURINOS = pronta(VENIA, [0, 'quarto da Vênia', 'cama-grande'], [0, 'sala de costura', 'banco'], [
  VENIA.olhe(VENIA.achar(0, 'loja dos figurinos', 'balcao'), 'Togas de senador, asas de deus, rabo de sereia, barba de filósofo. Tudo para alugar. "Devolver sem vinho", diz a placa. Embaixo: "e sem filósofo dentro".'),
  VENIA.olhe(VENIA.achar(0, 'sala de costura', 'mesa-costura'), 'O figurino do gladiador da peça, costurado e descosturado três vezes. A Vênia diz que só termina quando souber o tamanho de quem vai usar.'),
  VENIA.olhe(VENIA.achar(0, 'quarto da filha', 'cesto-brinquedos'), 'A filha da Vênia brinca de teatro com os retalhos. Hoje ela é imperatriz. Ontem foi um leão. O leão ganhou.'),
  VENIA.olhe(VENIA.achar(0, 'depósito dos tecidos', 'manequim-armadura'), 'Atrás dos tecidos, um manequim com uma túnica de Vestal, bem velha e bem dobrada. Não é de nenhuma peça. A Vênia não fala dela.', { escondida: true }),
  VENIA.abre(VENIA.achar(0, 'quarto da Vênia', 'bau-remendado'), { titulo: 'O baú da Vênia', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Agulha de osso', icone: 'pena', texto: 'A agulha de osso da avó da Vênia. Ela costura os botões da trupe só com essa. Diz que agulha nova não sabe guardar segredo.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Retalho bordado', icone: 'folha', texto: 'Um retalho com um bordado pela metade: um teatro cheio, todo mundo de pé batendo palma. O palco ainda está vazio.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a taberna do aplauso (o Baco)
// Onde a trupe come depois do ensaio (e onde ensaia de graça, quando o Baco deixa). Na frente o salão da
// taberna; um corredor sobe; o salão comprido dos fundos é onde os atores cantam de noite; dos lados, a
// despensa, a sala do Baco, a cozinha, o quarto do Baco, a latrina e o quarto dos hóspedes.
const BACO = montar({
  id: 'norte-taberna',
  porta: 8,
  parede: '#e4c8a0',
  paredeEstilo: 'tijolo',
  escadas: [],
  andares: [
    {
      nome: 'a taberna do aplauso',
      w: 46,
      h: 28,
      comodos: [
        { nome: 'salão da taberna', r: [1, 20, 16, 26], piso: LADRILHO_TABERNA, principal: true, mais: ['anforas-vinho', 'barril', 'vaso-grande'],
          n: ['barris-taverna', 'quadro-vinhos', 2, 'lamparina-pendurada', 'balcao-canecos'],
          s: ['banco-espera', 4, 'placa-precos', 'anforas-vinho'],
          m: [[3, 3, 'mesa-taverna'], [3, 4, 'banco', 'norte'], [9, 3, 'mesa-taverna'], [9, 4, 'banco', 'norte']] },
        { nome: 'corredor', r: [18, 9, 20, 26], piso: TABUA, principal: true,
          o: [4, 'lamparina-pendurada', 8, 'lamparina-pendurada'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'salão das cantorias', r: [1, 1, 44, 7], piso: TABUA_ESCURA, mais: ['banco', 'anforas-vinho', 'barril', 'barris-taverna', 'pilha-lenha', 'castical', 'vaso-grande', 'pilha-almofadas', 'tocheiro', 'cesto-paes', 'harpa'],
          n: ['lareira-taverna', 2, 'mascaras-parede', 4, 'afresco', 6, 'lamparina-pendurada', 8, 'tambores-musica', 'harpa'],
          s: ['barril', 6, 'anforas-vinho', 12, 'banco-comprido'],
          m: [[6, 3, 'mesa-comprida'], [6, 2, 'banco-comprido', 'sul'], [6, 4, 'banco-comprido', 'norte'], [16, 3, 'mesa-taverna'], [24, 3, 'mesa-taverna'], [24, 4, 'banco', 'norte'], [16, 4, 'banco', 'norte'], [34, 3, 'lira-dourada'], [38, 3, 'barril'], [29, 3, 'mesa-comprida'], [29, 2, 'banco-comprido', 'sul'], [29, 4, 'banco-comprido', 'norte']] },
        { nome: 'despensa da taberna', r: [1, 9, 16, 18], piso: PEDRA, mais: ['sacos-grao', 'anforas-vinho', 'barril', 'sacos-farinha'],
          n: ['barris-taverna', 'sacos-grao', 'sacos-grao', 3, 'anforas-vinho'],
          o: [2, 'barril', 'sacos-farinha'],
          m: [[5, 4, 'mesa-oficina'], [5, 5, 'banco', 'norte'], [10, 4, 'barril']] },
        { nome: 'sala do Baco', r: [22, 9, 31, 16], piso: MOSAICO,
          n: ['janela-arco', 'larario', 2, 'vaso-grande'],
          l: [2, 'cadeira'],
          m: [[3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [4, 4, 'banco', 'norte'], [2, 2, 'tapete']] },
        { nome: 'cozinha', r: [33, 9, 44, 16], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas', 'balcao-potes', 2, 'despensa'],
          l: [3, 'tanque-agua'],
          m: [[4, 3, 'mesa-familia'], [4, 4, 'cadeira', 'norte'], [5, 4, 'cadeira', 'norte']] },
        { nome: 'quarto do Baco', r: [22, 18, 29, 26], piso: TABUA_MEL,
          n: ['cama-grande', 'comoda', 1, 'castical'],
          s: ['bau-remendado', 2, 'cesto-roupa'],
          m: [[3, 4, 'mesa'], [3, 5, 'banco', 'norte'], [2, 3, 'esteira']] },
        { nome: 'latrina', r: [31, 18, 36, 26], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          o: [3, 'tanque-agua'],
          m: [[3, 5, 'banco-banho']] },
        { nome: 'quarto dos hóspedes', r: [38, 18, 44, 26], piso: TABUA,
          n: ['cama-palha', 2, 'cama-palha'],
          s: ['bau-viajante', 'cesto-roupa'],
          l: [4, 'lamparina-pendurada'],
          m: [[2, 4, 'banco']] },
      ],
      liga: [['salão da taberna', 'corredor'], ['salão da taberna', 'despensa da taberna'], ['despensa da taberna', 'salão das cantorias'], ['corredor', 'salão das cantorias'], ['corredor', 'sala do Baco'], ['corredor', 'quarto do Baco'], ['sala do Baco', 'cozinha'], ['cozinha', 'latrina'], ['cozinha', 'quarto dos hóspedes']],
    },
  ],
});
const CASA_TABERNA = pronta(BACO, [0, 'quarto do Baco', 'cama-grande'], [0, 'salão da taberna', 'banco'], [
  BACO.olhe(BACO.achar(0, 'salão da taberna', 'balcao-canecos'), 'O Baco serve vinho, pão e uma sopa que ele chama de "sopa do segundo ato". Ninguém sabe o que é o primeiro ato. Ninguém pergunta.'),
  BACO.olhe(BACO.achar(0, 'salão das cantorias', 'lareira-taverna'), 'De noite, a trupe canta aqui as músicas da peça que nunca estreou. Os vizinhos já sabem todas de cor. Alguns cantam junto pela janela.'),
  BACO.olhe(BACO.achar(0, 'salão das cantorias', 'lira-dourada'), 'Na parede, riscos de giz: cada risco é uma noite em que alguém aplaudiu de pé. O Baco diz que, quando a peça estrear, vai precisar de outra parede.'),
  BACO.olhe(BACO.achar(0, 'despensa da taberna', 'mesa-oficina'), 'Atrás dos barris, uma ânfora lacrada com um bilhete: "PARA A NOITE DA ESTREIA. NÃO ABRIR ANTES". O lacre tem marca de dedo de quem quase abriu.', { escondida: true }),
  BACO.abre(BACO.achar(0, 'quarto do Baco', 'bau-remendado'), { titulo: 'O baú do Baco', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Caneca rachada', icone: 'gota', texto: 'A primeira caneca da taberna. Rachou no dia em que a peça foi adiada. O Baco colou com cera e não usa mais.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Conta da trupe', icone: 'moeda', texto: 'A conta que a trupe deve: um rolo comprido. No fim, com a letra do Baco: "pagam no dia da estreia. Ou nunca. Tanto faz".' }] },
  ] }),
]);

// ================================================================ A RUA DOS LIVROS (a segunda fileira)

// ---------------------------------------------------------------- as estantes do Marcial
// O marceneiro das estantes e das caixas de livro. Na frente a loja das estantes e a oficina; um corredor
// sobe pelo meio; dos lados, a cozinha, a sala, o quarto do Marcial, o quarto do aprendiz, o lavatório e o
// depósito da madeira.
const MARCIAL = montar({
  id: 'livros-estantes',
  porta: 12,
  parede: '#d8c0a0',
  paredeEstilo: 'madeira',
  escadas: [],
  andares: [
    {
      nome: 'a casa das estantes',
      w: 38,
      h: 29,
      comodos: [
        { nome: 'loja das estantes', r: [1, 21, 24, 27], piso: TABUA_MEL, principal: true, mais: ['caixote-livros', 'vaso-grande', 'tabuas-empilhadas', 'castical', 'estante', 'banco', 'pilha-rolos'],
          n: ['estante-nova', 'estante-alta', 2, 'estante-escada', 3, 'lamparina-pendurada', 'estante-copias', 2, 'estante-tabuinhas'],
          s: ['banco-espera', 3, 'placa-precos', 5, 'caixote-livros'],
          m: [[5, 3, 'balcao'], [14, 3, 'caixote-livros'], [18, 3, 'estante-nova']] },
        { nome: 'oficina do Marcial', r: [26, 21, 36, 27], piso: TERRA, mais: ['tabuas-empilhadas', 'balde-agua', 'caixas-velhas'],
          n: ['tabuas-empilhadas', 'ferramentas-parede', 2, 'tabuas-empilhadas'],
          l: [2, 'tabuas-empilhadas'],
          m: [[3, 3, 'bancada-serra'], [3, 4, 'banco', 'norte'], [7, 3, 'estante-obra']] },
        { nome: 'corredor', r: [11, 1, 13, 19], piso: TABUA, principal: true,
          o: [4, 'lamparina-pendurada'],
          l: [12, 'lamparina-pendurada'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'cozinha', r: [1, 1, 9, 9], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'despensa', 'caldeirao'],
          o: [2, 'pilha-lenha'],
          m: [[3, 4, 'mesa-familia'], [3, 3, 'cadeira', 'sul'], [4, 5, 'cadeira', 'norte']] },
        { nome: 'sala', r: [1, 11, 9, 19], piso: TABUA_ESCURA,
          n: ['estante', 'larario', 2, 'vaso-grande'],
          o: [2, 'cadeira'],
          m: [[3, 4, 'mesa-comprida'], [3, 3, 'banco-comprido', 'sul'], [3, 5, 'banco-comprido', 'norte'], [2, 3, 'tapete-grande']] },
        { nome: 'quarto do Marcial', r: [15, 1, 23, 9], piso: TABUA_CLARA,
          n: ['cama-grande', 'comoda', 2, 'castical'],
          s: ['bau-remendado', 2, 'cesto-roupa'],
          m: [[4, 4, 'braseiro'], [3, 3, 'esteira']] },
        { nome: 'quarto do aprendiz', r: [25, 1, 36, 9], piso: TABUA,
          n: ['cama-palha', 3, 'estante', 2, 'cesto-roupa'],
          s: ['bau-viajante', 4, 'comoda'],
          m: [[5, 4, 'mesa'], [5, 5, 'banco', 'norte'], [4, 3, 'tapete-azul']] },
        { nome: 'lavatório', r: [15, 11, 22, 19], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'bacia-barbeiro', 'pilha-toalhas'],
          o: [3, 'ganchos-toalha'],
          m: [[3, 4, 'banco-banho']] },
        { nome: 'depósito da madeira', r: [24, 11, 36, 19], piso: TABUA_VELHA, mais: ['tabuas-empilhadas', 'caixas-velhas', 'pilha-lenha'],
          n: ['tabuas-empilhadas', 'tabuas-empilhadas', 3, 'ferramentas-parede', 3, 'pilha-lenha'],
          s: ['tabuas-curvas', 'caixas-velhas', 3, 'tabuas-empilhadas'],
          m: [[4, 4, 'tabuas-empilhadas']] },
      ],
      liga: [['loja das estantes', 'oficina do Marcial'], ['loja das estantes', 'corredor'], ['corredor', 'cozinha'], ['corredor', 'sala'], ['cozinha', 'sala'], ['corredor', 'quarto do Marcial'], ['corredor', 'lavatório'], ['quarto do Marcial', 'quarto do aprendiz'], ['oficina do Marcial', 'depósito da madeira']],
    },
  ],
});
const CASA_ESTANTES = pronta(MARCIAL, [0, 'quarto do Marcial', 'cama-grande'], [0, 'oficina do Marcial', 'banco'], [
  MARCIAL.olhe(MARCIAL.achar(0, 'loja das estantes', 'balcao'), 'Estantes de todo jeito: alta, baixa, com escada, com porta, com gaveta secreta (essa custa o dobro e ele não mostra onde fica).'),
  MARCIAL.olhe(MARCIAL.achar(0, 'oficina do Marcial', 'estante-obra'), 'Uma estante enorme, pela metade, para a Biblioteca nova. O Marcial mede cada prateleira com um rolo de verdade, para não ficar nem apertado nem folgado.'),
  MARCIAL.olhe(MARCIAL.achar(0, 'depósito da madeira', 'tabuas-empilhadas'), 'Umas tábuas pretas de fogo, separadas das outras. São da estante velha da Biblioteca. O Marcial não joga fora: diz que vai pôr uma em cada estante nova, escondida atrás.', { escondida: true }),
  MARCIAL.abre(MARCIAL.achar(0, 'quarto do Marcial', 'bau-remendado'), { titulo: 'O baú do Marcial', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Régua de cedro', icone: 'etiqueta', texto: 'A régua do Marcial, com marcas de todos os tamanhos de rolo: rolo de poema, rolo de lei, rolo de receita e rolo "da Sulpícia" (o mais grosso).' }] },
    { nome: 'no fundo', itens: [{ nome: 'Desenho da estante', icone: 'pagina', texto: 'O desenho de uma estante redonda, que gira. Embaixo: "um dia". E mais embaixo, de outra letra: "a Sulpícia disse que não".' }] },
  ] }),
]);

// ---------------------------------------------------------------- as iluminuras da Prisca
// A pintora de letras: ela faz a primeira letra de cada livro, com ouro. Na frente a loja e o ateliê; o
// corredor atravessa; atrás, a cozinha, a sala, o quarto da Prisca e a latrina.
const PRISCA = montar({
  id: 'livros-iluminuras',
  porta: 6,
  parede: '#f4f0e4',
  paredeEstilo: 'marmore',
  escadas: [],
  andares: [
    {
      nome: 'a casa das iluminuras',
      w: 38,
      h: 26,
      comodos: [
        { nome: 'loja das iluminuras', r: [1, 17, 15, 24], piso: MOSAICO_OURO, principal: true, mais: ['vaso-grande', 'caixote-livros', 'cesto-flores'],
          n: ['estante-copias', 2, 'quadro-vinhos', 'lamparina-pendurada', 2, 'estante'],
          s: ['banco-espera', 5, 'placa-precos'],
          m: [[5, 3, 'balcao']] },
        { nome: 'ateliê das letras', r: [17, 17, 28, 24], piso: LADRILHO_CLARO, mais: ['potes-tinta', 'cesto-penas', 'vaso-papiro'],
          n: ['potes-tinta', 'potes-tinta-preta', 2, 'lamparina-copista', 'cesto-penas'],
          s: ['vaso-papiro', 4, 'cavalete-pintor'],
          m: [[3, 3, 'mesa-pintura'], [3, 4, 'banco', 'norte'], [7, 3, 'mesa-copista'], [7, 4, 'banco', 'norte']] },
        { nome: 'sala das tintas', r: [30, 17, 36, 24], piso: PEDRA, mais: ['potes-tinta-preta', 'caixas-velhas', 'vaso-papiro', 'cesto-penas', 'balde-agua'],
          n: ['caldeirao-tinta', 'balde-agua', 'potes-tinta'],
          m: [[2, 4, 'mesa-raspar']] },
        { nome: 'corredor', r: [1, 13, 36, 15], piso: TABUA, principal: true,
          n: [4, 'lamparina-pendurada', 12, 'afresco', 8, 'lamparina-pendurada'],
          m: [[14, 1, 'passadeira']] },
        { nome: 'cozinha', r: [1, 1, 9, 11], piso: LADRILHO_VERDE,
          n: ['fogao', 'panelas-penduradas', 'despensa'],
          o: [3, 'pilha-lenha', 'cesto-legumes'],
          m: [[3, 5, 'mesa-familia'], [3, 4, 'cadeira', 'sul'], [4, 6, 'cadeira', 'norte']] },
        { nome: 'sala', r: [11, 1, 21, 11], piso: MOSAICO_AGUA,
          n: ['janela-arco', 'afresco', 2, 'larario', 'castical'],
          l: [3, 'estante'],
          m: [[3, 4, 'sofa'], [4, 6, 'mesa'], [3, 5, 'tapete']] },
        { nome: 'quarto da Prisca', r: [23, 1, 29, 11], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 1, 'vaso-girassol'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[2, 5, 'braseiro'], [1, 4, 'esteira']] },
        { nome: 'latrina', r: [31, 1, 36, 11], piso: LADRILHO_AZUL,
          n: ['latrina', 'bacia-barbeiro', 'pilha-toalhas'],
          l: [4, 'tanque-agua'],
          m: [[2, 6, 'banco-banho']] },
      ],
      liga: [['loja das iluminuras', 'ateliê das letras'], ['ateliê das letras', 'sala das tintas'], ['loja das iluminuras', 'corredor'], ['ateliê das letras', 'corredor'], ['corredor', 'cozinha'], ['corredor', 'sala'], ['corredor', 'quarto da Prisca'], ['corredor', 'latrina'], ['cozinha', 'sala']],
    },
  ],
});
const CASA_ILUMINURAS = pronta(PRISCA, [0, 'quarto da Prisca', 'cama'], [0, 'ateliê das letras', 'banco'], [
  PRISCA.olhe(PRISCA.achar(0, 'ateliê das letras', 'mesa-pintura'), 'Uma letra A do tamanho de uma mão, com um passarinho morando dentro. A Prisca leva um dia inteiro numa letra só. Diz que a primeira letra é a porta do livro.'),
  PRISCA.olhe(PRISCA.achar(0, 'sala das tintas', 'mesa-raspar'), 'As tintas da Prisca: azul de pedra moída, vermelho de bichinho seco, ouro de verdade em folhas finas como asa de mosca. Não pode espirrar aqui dentro.'),
  PRISCA.olhe(PRISCA.achar(0, 'loja das iluminuras', 'balcao'), 'Livros com a primeira letra pintada, para vender. Num deles, a letra é um S com uma menina sentada em cima, lendo. Parece a Sulpícia pequena.'),
  PRISCA.olhe(PRISCA.achar(0, 'sala', 'estante'), 'Atrás de um livro, uma folha com todas as letras do alfabeto pintadas. Falta uma: a letra do nome raspado do Teatro. A Prisca deixou o espaço em branco.', { escondida: true }),
  PRISCA.abre(PRISCA.achar(0, 'quarto da Prisca', 'bau-remendado'), { titulo: 'O baú da Prisca', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Pincel de um pelo', icone: 'pena', texto: 'Um pincel com um pelo só, para os olhos dos passarinhos das letras. A Prisca diz que é de gato. O gato não confirma.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Folha de ouro', icone: 'estrela', texto: 'Uma folha de ouro inteira, guardada entre dois papiros. Para a primeira letra de um livro que ainda não foi escrito.' }] },
  ] }),
]);

// ---------------------------------------------------------------- os papiros do Anúbio
// O vendedor de papiro, que veio do Egito com o pai. Na frente a loja dos papiros, a sala de prensar as
// folhas e o depósito dos rolos; o corredor atravessa; atrás, a cozinha, a sala, o quarto do Anúbio e a
// latrina.
const ANUBIO = montar({
  id: 'livros-papiros',
  porta: 6,
  parede: '#d8ccb0',
  paredeEstilo: 'pedra',
  escadas: [],
  andares: [
    {
      nome: 'a casa dos papiros',
      w: 36,
      h: 27,
      comodos: [
        { nome: 'loja dos papiros', r: [1, 18, 14, 25], piso: PEDRA, principal: true, mais: ['vaso-papiro', 'rolos-pergaminho', 'caixote-livros', 'castical', 'vaso-grande', 'caixas-velhas', 'banco'],
          n: ['pilha-rolos', 'rolos-pergaminho', 2, 'lamparina-pendurada', 'vaso-papiro', 2, 'pilha-rolos'],
          s: ['banco-espera', 5, 'placa-precos'],
          m: [[5, 3, 'balcao']] },
        { nome: 'sala de prensar', r: [16, 18, 26, 25], piso: TERRA, mais: ['balde-agua', 'vaso-papiro', 'caixas-velhas'],
          n: ['tanque-agua', 'vaso-papiro', 2, 'balde-agua'],
          s: ['vaso-papiro', 4, 'caixas-velhas'],
          m: [[3, 3, 'prensa-livros'], [7, 3, 'mesa-oficina'], [7, 4, 'banco', 'norte']] },
        { nome: 'depósito dos rolos', r: [28, 18, 34, 25], piso: TABUA_VELHA, mais: ['pilha-rolos', 'caixas-velhas', 'rolos-pergaminho'],
          n: ['pilha-rolos', 'pilha-rolos', 'rolos-pergaminho'],
          m: [[3, 4, 'caixote-livros']] },
        { nome: 'corredor', r: [1, 14, 34, 16], piso: TABUA, principal: true,
          n: [4, 'lamparina-pendurada', 12, 'afresco', 8, 'lamparina-pendurada'],
          m: [[14, 1, 'passadeira']] },
        { nome: 'cozinha', r: [1, 1, 10, 12], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'despensa'],
          o: [3, 'pilha-lenha', 'cesto-legumes'],
          m: [[3, 5, 'mesa-familia'], [3, 4, 'cadeira', 'sul'], [4, 6, 'cadeira', 'norte']] },
        { nome: 'sala', r: [12, 1, 20, 12], piso: MOSAICO_AGUA,
          n: ['janela-arco', 'larario', 2, 'vaso-papiro', 'castical'],
          l: [3, 'estante'],
          m: [[3, 4, 'sofa'], [4, 6, 'mesa'], [3, 5, 'tapete']] },
        { nome: 'quarto do Anúbio', r: [22, 1, 27, 12], piso: TABUA_MEL,
          n: ['cama', 'comoda', 1, 'vaso-girassol'],
          s: ['bau-viajante', 'cesto-roupa'],
          m: [[2, 5, 'braseiro'], [1, 4, 'esteira']] },
        { nome: 'latrina', r: [29, 1, 34, 12], piso: LADRILHO_AZUL,
          n: ['latrina', 'bacia-barbeiro', 'pilha-toalhas'],
          l: [4, 'tanque-agua'],
          m: [[2, 6, 'banco-banho']] },
      ],
      liga: [['loja dos papiros', 'sala de prensar'], ['sala de prensar', 'depósito dos rolos'], ['loja dos papiros', 'corredor'], ['sala de prensar', 'corredor'], ['corredor', 'cozinha'], ['corredor', 'sala'], ['corredor', 'quarto do Anúbio'], ['corredor', 'latrina'], ['cozinha', 'sala']],
    },
  ],
});
const CASA_PAPIROS = pronta(ANUBIO, [0, 'quarto do Anúbio', 'cama'], [0, 'sala de prensar', 'banco'], [
  ANUBIO.olhe(ANUBIO.achar(0, 'sala de prensar', 'prensa-livros'), 'A prensa do papiro: as tiras da planta, uma por cima da outra, molhadas, apertadas e batidas até virar folha. O Anúbio bate cantando uma música do Nilo.'),
  ANUBIO.olhe(ANUBIO.achar(0, 'loja dos papiros', 'balcao'), 'Papiro fino para carta, grosso para livro, e um rolo enorme "para quem tem muito a dizer". A Sulpícia compra desse.'),
  ANUBIO.olhe(ANUBIO.achar(0, 'sala', 'larario'), 'No larário, junto com os deuses de Roma, um bonequinho com cabeça de cachorro. O Anúbio diz que é para os deuses de lá não ficarem com ciúme dos daqui.'),
  ANUBIO.olhe(ANUBIO.achar(0, 'depósito dos rolos', 'caixote-livros'), 'No fundo do caixote, rolos em branco com uma marca no canto: a coruja da Biblioteca. Era uma encomenda para o dia seguinte ao incêndio. Ninguém veio buscar.', { escondida: true }),
  ANUBIO.abre(ANUBIO.achar(0, 'quarto do Anúbio', 'bau-viajante'), { titulo: 'O baú do Anúbio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Semente de papiro', icone: 'folha', texto: 'Um saquinho de sementes de papiro, trazidas do Egito. O Anúbio tentou plantar no Tibre. O Tibre não quis.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Carta do pai', icone: 'pagina', texto: 'Uma carta escrita no papiro mais fino do Anúbio, com letras que ninguém em Roma sabe ler. Ele diz que é a receita do papiro. Ou do bolo da mãe. Depende do dia.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o Lúcio, o escrevedor de cartas
// Quem não sabe escrever vem aqui: o Lúcio escreve a carta, lê a resposta e não conta para ninguém. Na frente
// a sala das cartas (com o banco de esperar) e o arquivo das cartas; um corredor sobe pelo meio; dos lados,
// a cozinha, a sala, o quarto do Lúcio, o quarto da mãe dele, o lavatório e a sala dos selos.
const LUCIO = montar({
  id: 'livros-cartas',
  porta: 12,
  parede: '#ecdcc0',
  paredeEstilo: 'reboco',
  escadas: [],
  andares: [
    {
      nome: 'a casa do escrevedor',
      w: 38,
      h: 28,
      comodos: [
        { nome: 'sala das cartas', r: [1, 20, 24, 26], piso: LADRILHO_CLARO, principal: true, mais: ['banco', 'vaso-grande', 'cesto-penas', 'castical', 'caixote-livros', 'pilha-rolos', 'vaso-girassol', 'tacho-cera'],
          n: ['nichos-cartas', 'nichos-cartas', 2, 'lamparina-pendurada', 3, 'estante-copias', 2, 'selo-lei-parede'],
          s: ['banco-espera', 3, 'placa-precos', 5, 'banco-espera'],
          m: [[5, 3, 'mesa-escrivao'], [5, 4, 'banco', 'norte'], [14, 3, 'mesa-copiar'], [14, 4, 'banco', 'norte']] },
        { nome: 'arquivo das cartas', r: [26, 20, 36, 26], piso: TABUA_VELHA, mais: ['caixote-livros', 'pilha-rolos', 'caixas-velhas'],
          n: ['nichos-cartas', 'pilha-rolos', 2, 'caixote-livros'],
          l: [2, 'pilha-rolos'],
          m: [[3, 3, 'mesa-registro'], [3, 4, 'banco', 'norte']] },
        { nome: 'corredor', r: [14, 1, 16, 18], piso: TABUA, principal: true,
          o: [4, 'lamparina-pendurada'],
          l: [12, 'lamparina-pendurada'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'cozinha', r: [1, 1, 12, 8], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'despensa', 'caldeirao'],
          o: [2, 'pilha-lenha'],
          m: [[3, 4, 'mesa-familia'], [3, 3, 'cadeira', 'sul'], [4, 5, 'cadeira', 'norte']] },
        { nome: 'sala', r: [1, 10, 12, 18], piso: MOSAICO,
          n: ['afresco', 'larario', 2, 'vaso-grande'],
          o: [2, 'cadeira'],
          m: [[3, 4, 'mesa-comprida'], [3, 3, 'banco-comprido', 'sul'], [3, 5, 'banco-comprido', 'norte'], [2, 3, 'tapete-grande']] },
        { nome: 'quarto do Lúcio', r: [18, 1, 25, 8], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 2, 'castical'],
          s: ['bau-remendado', 2, 'cesto-roupa'],
          m: [[4, 4, 'braseiro'], [3, 3, 'esteira']] },
        { nome: 'quarto da mãe', r: [27, 1, 36, 8], piso: TABUA_MEL,
          n: ['cama-grande', 2, 'vaso-girassol', 2, 'comoda'],
          s: ['bau-viajante', 4, 'cesto-roupa'],
          m: [[5, 4, 'mesa'], [5, 5, 'banco', 'norte'], [4, 3, 'tapete-azul']] },
        { nome: 'lavatório', r: [18, 10, 24, 18], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'bacia-barbeiro', 'pilha-toalhas'],
          o: [3, 'ganchos-toalha'],
          m: [[3, 4, 'banco-banho']] },
        { nome: 'sala dos selos', r: [26, 10, 36, 18], piso: PEDRA, mais: ['caixas-velhas', 'pilha-rolos', 'castical', 'caixote-livros', 'balde-agua', 'pilha-lenha'],
          n: ['tacho-cera', 'selo-lei-parede', 3, 'nichos-cartas', 3, 'caixas-velhas'],
          s: ['cesto-penas', 'caixas-velhas', 3, 'tacho-cera'],
          m: [[4, 4, 'mesa-selos'], [4, 5, 'banco', 'norte']] },
      ],
      liga: [['sala das cartas', 'arquivo das cartas'], ['sala das cartas', 'corredor'], ['corredor', 'cozinha'], ['corredor', 'sala'], ['cozinha', 'sala'], ['corredor', 'quarto do Lúcio'], ['corredor', 'lavatório'], ['quarto do Lúcio', 'quarto da mãe'], ['arquivo das cartas', 'sala dos selos']],
    },
  ],
});
const CASA_CARTAS = pronta(LUCIO, [0, 'quarto do Lúcio', 'cama'], [0, 'sala das cartas', 'banco'], [
  LUCIO.olhe(LUCIO.achar(0, 'sala das cartas', 'mesa-escrivao'), 'Uma carta pela metade, ditada por um soldado para a mãe: "estou comendo bem". Do lado, o Lúcio anotou: "não está".'),
  LUCIO.olhe(LUCIO.achar(0, 'arquivo das cartas', 'mesa-registro'), 'O arquivo das cartas que voltaram: quem mandou mudou, quem ia receber sumiu. O Lúcio guarda todas. Diz que carta é como gente: um dia acha o caminho.'),
  LUCIO.olhe(LUCIO.achar(0, 'sala dos selos', 'mesa-selos'), 'Os selos de cera de cada família da rua. O da Sulpícia é uma coruja de óculos. Ela diz que a coruja não precisa de óculos. O Lúcio diz que essa precisa.'),
  LUCIO.olhe(LUCIO.achar(0, 'quarto do Lúcio', 'braseiro'), 'Embaixo do colchão, uma carta que o Lúcio escreveu para ele mesmo, com a letra de quando era menino: "quando você for grande, escreva uma carta que ninguém ditou".', { escondida: true }),
  LUCIO.abre(LUCIO.achar(0, 'quarto do Lúcio', 'bau-remendado'), { titulo: 'O baú do Lúcio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Pena de ganso', icone: 'pena', texto: 'A pena preferida do Lúcio, já curta de tanto apontar. Escreveu mil cartas de amor. Nenhuma dele.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Carta sem endereço', icone: 'pagina', texto: 'Uma carta lacrada, sem nome de ninguém. O Lúcio diz que alguém ditou e pediu para ele guardar "até a pessoa certa perguntar por ela". Ninguém perguntou ainda.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o sebo da Fábia
// Os livros usados: os que alguém leu, os que alguém não quis, os que alguém salvou. Na frente a loja do sebo;
// um corredor sobe; o salão comprido dos fundos é onde os livros esperam dono; dos lados, a sala de consertar,
// a sala da Fábia, a cozinha, o quarto da Fábia, a latrina e o quarto do irmão.
const FABIA = montar({
  id: 'livros-sebo',
  porta: 8,
  parede: '#e0c8a8',
  paredeEstilo: 'tijolo',
  escadas: [],
  andares: [
    {
      nome: 'o sebo',
      w: 44,
      h: 30,
      comodos: [
        { nome: 'loja do sebo', r: [1, 22, 15, 28], piso: TABUA_VELHA, principal: true, mais: ['caixote-livros', 'livros-chao', 'vaso-grande'],
          n: ['estante', 'caixote-livros', 2, 'lamparina-pendurada', 'estante-copias'],
          s: ['banco-espera', 4, 'placa-precos', 'caixote-livros'],
          m: [[5, 3, 'balcao'], [10, 3, 'caixote-livros']] },
        { nome: 'corredor', r: [17, 10, 19, 28], piso: TABUA, principal: true,
          o: [4, 'lamparina-pendurada', 8, 'lamparina-pendurada'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'salão dos livros esperando', r: [1, 1, 42, 8], piso: TABUA_ESCURA, mais: ['caixote-livros', 'livros-chao', 'banco', 'estante', 'pilha-rolos', 'castical', 'vaso-grande', 'pilha-almofadas', 'estante-tabuinhas', 'cesto-roupa'],
          n: ['estante', 'estante-alta', 2, 'estante-copias', 4, 'estante-escada', 2, 'lamparina-pendurada', 2, 'estante', 'estante-alta', 4, 'estante-copias'],
          s: ['caixote-livros', 6, 'caixote-livros', 12, 'banco-comprido'],
          m: [[6, 3, 'mesa-leitura'], [6, 4, 'banco', 'norte'], [16, 3, 'caixote-livros'], [24, 3, 'mesa-leitura'], [24, 4, 'banco', 'norte'], [34, 3, 'caixote-livros'], [12, 3, 'estante-tabuinhas'], [30, 3, 'mesa-copiar'], [30, 4, 'banco', 'norte'], [20, 5, 'caixote-livros'], [38, 4, 'caixote-livros'], [34, 5, 'mesa-escrivao'], [27, 6, 'caixote-livros'], [3, 6, 'pilha-rolos'], [16, 6, 'pilha-rolos'], [10, 5, 'estante-tabuinhas']] },
        { nome: 'sala de consertar', r: [1, 10, 15, 20], piso: PEDRA, mais: ['caixote-livros', 'cesto-penas', 'potes-tinta-preta', 'pilha-rolos', 'castical', 'balde-agua', 'caixas-velhas', 'vaso-papiro'],
          n: ['estante-salvos', 'potes-tinta', 2, 'cesto-penas', 'livros-chao'],
          o: [2, 'caixote-livros', 'pilha-rolos'],
          m: [[5, 4, 'mesa-copista'], [5, 5, 'banco', 'norte'], [10, 4, 'prensa-livros']] },
        { nome: 'sala da Fábia', r: [21, 10, 30, 18], piso: MOSAICO_ROSA,
          n: ['janela-arco', 'larario', 2, 'estante'],
          l: [2, 'cadeira'],
          m: [[3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [4, 4, 'banco', 'norte'], [2, 2, 'tapete']] },
        { nome: 'cozinha', r: [32, 10, 42, 18], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas', 'balcao-potes', 2, 'despensa'],
          l: [3, 'tanque-agua'],
          m: [[4, 3, 'mesa-familia'], [4, 4, 'cadeira', 'norte'], [5, 4, 'cadeira', 'norte']] },
        { nome: 'quarto da Fábia', r: [21, 20, 28, 28], piso: TABUA_MEL,
          n: ['cama', 'comoda', 1, 'castical'],
          s: ['bau-remendado', 2, 'caixote-livros'],
          m: [[3, 4, 'mesa'], [3, 5, 'banco', 'norte'], [2, 3, 'esteira']] },
        { nome: 'latrina', r: [30, 20, 35, 28], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          o: [3, 'tanque-agua'],
          m: [[3, 5, 'banco-banho']] },
        { nome: 'quarto do irmão', r: [37, 20, 42, 28], piso: TABUA,
          n: ['cama-palha', 2, 'caixote-livros'],
          s: ['bau-viajante', 'cesto-roupa'],
          l: [4, 'lamparina-pendurada'],
          m: [[2, 4, 'banco']] },
      ],
      liga: [['loja do sebo', 'corredor'], ['loja do sebo', 'sala de consertar'], ['sala de consertar', 'salão dos livros esperando'], ['corredor', 'salão dos livros esperando'], ['corredor', 'sala da Fábia'], ['corredor', 'quarto da Fábia'], ['sala da Fábia', 'cozinha'], ['cozinha', 'latrina'], ['cozinha', 'quarto do irmão']],
    },
  ],
});
const CASA_SEBO = pronta(FABIA, [0, 'quarto da Fábia', 'cama'], [0, 'salão dos livros esperando', 'banco'], [
  FABIA.olhe(FABIA.achar(0, 'loja do sebo', 'balcao'), 'Livros usados, baratos. Cada um com um bilhete de quem leu antes: "chorei no fim", "pule o meio", "não empreste para o meu irmão". A Fábia não tira nenhum.'),
  FABIA.olhe(FABIA.achar(0, 'salão dos livros esperando', 'mesa-leitura'), 'O salão dos livros que esperam dono. A Fábia arruma por cheiro: os de mar, os de fumaça, os de bolo. Os de fumaça vêm quase todos do mesmo lugar.'),
  FABIA.olhe(FABIA.achar(0, 'sala de consertar', 'mesa-copista'), 'A mesa de consertar: cola de farinha, linha, uma faca pequena. O que a Fábia não consegue costurar, ela leva para o Silvano, o encadernador da Biblioteca.'),
  FABIA.olhe(FABIA.achar(0, 'sala de consertar', 'estante-salvos'), 'Numa prateleira separada, livros com a borda preta e a coruja da Biblioteca carimbada. A Fábia compra quando aparecem na feira. Diz que um dia devolve todos.', { escondida: true }),
  FABIA.abre(FABIA.achar(0, 'quarto da Fábia', 'bau-remendado'), { titulo: 'O baú da Fábia', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Marcadores', icone: 'etiqueta', texto: 'Uma caixinha de marcadores esquecidos dentro dos livros: um bilhete de amor, uma receita, uma flor seca, um dente de leite. A Fábia não sabe o que fazer com o dente.' }] },
    { nome: 'no fundo', itens: [{ nome: 'O primeiro livro', icone: 'livro', texto: 'O primeiro livro que a Fábia vendeu. Ela comprou de volta dez anos depois, pelo dobro. Diz que foi o melhor negócio da vida.' }] },
  ] }),
]);

// ================================================================ O CAMPO DE MARTE

// ---------------------------------------------------------------- o barracão da obra (o Aulo e os pedreiros)
// Do lado da Biblioteca queimada, o barracão de quem está levantando ela de novo. Na frente o escritório do
// mestre de obras (o desenho da Biblioteca nova na mesa) e o depósito das ferramentas; o corredor atravessa;
// atrás, a sala dos desenhos, a cozinha dos pedreiros, o alojamento deles, a latrina e o quarto do Aulo.
const AULO = montar({
  id: 'obra-barracao',
  porta: 6,
  parede: '#d8c8a8',
  paredeEstilo: 'madeira',
  escadas: [],
  andares: [
    {
      nome: 'o barracão da obra',
      w: 37,
      h: 28,
      comodos: [
        { nome: 'escritório da obra', r: [1, 19, 14, 26], piso: TABUA_VELHA, principal: true, mais: ['caixas-velhas', 'pilha-rolos', 'castical', 'balde-agua', 'banco'],
          n: ['estante', 'pilha-rolos', 2, 'lamparina-pendurada', 'ferramentas-parede'],
          s: ['banco-espera', 5, 'placa-precos'],
          m: [[4, 3, 'mesa-mapa'], [10, 3, 'caixote-livros']] },
        { nome: 'depósito das ferramentas', r: [16, 19, 35, 26], piso: TERRA, mais: ['tabuas-empilhadas', 'rolos-corda', 'caixas-velhas', 'balde-agua', 'barril', 'pilha-lenha', 'sacos-grao'],
          n: ['ferramentas-parede', 'tabuas-empilhadas', 'tabuas-empilhadas', 2, 'rolos-corda', 3, 'ferramentas-parede', 2, 'barril'],
          s: ['caixas-velhas', 'balde-agua', 5, 'sacos-grao', 3, 'rolos-corda'],
          m: [[4, 3, 'bancada-serra'], [4, 4, 'banco', 'norte'], [11, 3, 'tabuas-empilhadas'], [15, 3, 'estante-obra']] },
        { nome: 'corredor', r: [1, 15, 35, 17], piso: TABUA, principal: true,
          n: [4, 'lamparina-pendurada', 14, 'lamparina-pendurada'],
          m: [[16, 1, 'passadeira']] },
        { nome: 'sala dos desenhos', r: [1, 1, 11, 13], piso: TABUA_CLARA, mais: ['pilha-rolos', 'castical', 'vaso-grande', 'caixote-livros'],
          n: ['estante', 'pilha-rolos', 2, 'larario', 'afresco'],
          o: [3, 'pilha-rolos', 'cesto-penas'],
          m: [[3, 5, 'mesa-desenho-ceu'], [3, 9, 'tapete'], [7, 9, 'caixote-livros'], [7, 5, 'mesa-escrivao'], [7, 6, 'banco', 'norte'], [3, 7, 'banco', 'norte'], [5, 11, 'cesto-roupa'], [8, 11, 'vaso-grande'], [9, 3, 'castical'], [1, 11, 'barril']] },
        { nome: 'cozinha dos pedreiros', r: [13, 1, 21, 13], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas', 'despensa'],
          l: [3, 'pilha-lenha', 'cesto-legumes'],
          m: [[3, 5, 'mesa-comprida'], [3, 4, 'banco-comprido', 'sul'], [3, 6, 'banco-comprido', 'norte'], [2, 8, 'tapete']] },
        { nome: 'quarto dos pedreiros', r: [23, 1, 35, 6], piso: TABUA,
          n: ['cama-palha', 2, 'cama-palha', 2, 'cama-palha', 2, 'cama-palha'],
          s: ['bau-viajante', 3, 'cesto-roupa'],
          m: [[6, 3, 'esteira'], [9, 3, 'banco']] },
        { nome: 'latrina', r: [23, 8, 28, 13], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          o: [2, 'tanque-agua'],
          m: [[3, 3, 'banco-banho']] },
        { nome: 'quarto do Aulo', r: [30, 8, 35, 13], piso: TABUA_MEL,
          n: ['cama', 'comoda'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[2, 3, 'braseiro']] },
      ],
      liga: [['escritório da obra', 'corredor'], ['depósito das ferramentas', 'corredor'], ['escritório da obra', 'depósito das ferramentas'], ['corredor', 'sala dos desenhos'], ['corredor', 'cozinha dos pedreiros'], ['corredor', 'latrina'], ['corredor', 'quarto do Aulo'], ['cozinha dos pedreiros', 'quarto dos pedreiros']],
    },
  ],
});
const CASA_BARRACAO = pronta(AULO, [0, 'quarto do Aulo', 'cama'], [0, 'escritório da obra', 'banco'], [
  AULO.olhe(AULO.achar(0, 'escritório da obra', 'mesa-mapa'), 'O desenho da Biblioteca nova, preso com quatro pedras. É igual à velha, com uma coisa a mais: uma porta grande na frente, sem tranca. Embaixo, o Aulo escreveu: "porta que não fecha não pega fogo por dentro".'),
  AULO.olhe(AULO.achar(0, 'depósito das ferramentas', 'estante-obra'), 'Uma estante nova, a primeira pronta. O Marcial, da Rua dos Livros, fez de presente. Atrás, escondida, uma tábua preta da estante velha.'),
  AULO.olhe(AULO.achar(0, 'sala dos desenhos', 'mesa-desenho-ceu'), 'O desenho da cúpula, com as contas de quantas telhas faltam. Num canto, outro desenho, pequeno: a cúpula aberta no meio, com um buraco redondo para o céu, igual à do Panteão. Riscado. Depois desriscado.'),
  AULO.olhe(AULO.achar(0, 'quarto dos pedreiros', 'esteira'), 'Quatro camas de palha e quatro pares de sandálias de obra, cheias de pó de cal. Na parede, as marcas de quantos dias faltam para a cúpula. Faltam muitos.'),
  AULO.olhe(AULO.achar(0, 'quarto do Aulo', 'braseiro'), 'Embaixo da cama do Aulo, um tijolo preto do incêndio, embrulhado num pano limpo. Escrito a giz: O PRIMEIRO E O ÚLTIMO.', { escondida: true }),
  AULO.abre(AULO.achar(0, 'quarto do Aulo', 'bau-remendado'), { titulo: 'O baú do Aulo', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Prumo de chumbo', icone: 'pedra', texto: 'O prumo do Aulo: um peso de chumbo num barbante. Ele diz que parede torta mente e prumo nunca mente.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Contrato da obra', icone: 'pagina', texto: 'O contrato da obra da Biblioteca. Onde devia estar o nome de quem paga, só tem uma pena desenhada a carvão.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o alojamento dos aprendizes de copista
// Atrás da Casa dos Copistas, onde dormem os aprendizes que vieram de longe. Na frente a sala de estudo (as
// mesas de treinar a letra) e a sala de secar a tinta; o corredor atravessa; atrás, o dormitório das meninas,
// o dos meninos, a cozinha, a latrina e o quarto da mestra.
const APRENDIZES = montar({
  id: 'copistas-alojamento',
  porta: 8,
  parede: '#ece0c8',
  paredeEstilo: 'reboco',
  escadas: [],
  andares: [
    {
      nome: 'o alojamento dos aprendizes',
      w: 35,
      h: 28,
      comodos: [
        { nome: 'sala de estudo', r: [1, 19, 18, 26], piso: TABUA_CLARA, principal: true, mais: ['caixote-livros', 'pilha-rolos', 'castical', 'vaso-grande', 'cesto-penas'],
          n: ['estante-copias', 'lousa-lino', 2, 'lamparina-pendurada', 'estante', 2, 'pilha-rolos'],
          s: ['banco-espera', 5, 'potes-tinta-preta'],
          m: [[3, 3, 'mesa-copiar'], [3, 4, 'banco', 'norte'], [8, 3, 'mesa-copiar'], [8, 4, 'banco', 'norte'], [13, 3, 'mesa-copista'], [13, 4, 'banco', 'norte']] },
        { nome: 'sala de secar a tinta', r: [20, 19, 33, 26], piso: PEDRA, mais: ['potes-tinta', 'caldeirao-tinta', 'balde-agua', 'pilha-rolos', 'caixas-velhas'],
          n: ['caldeirao-tinta', 'potes-tinta-preta', 2, 'rolos-copiados', 'rolos-copiados'],
          s: ['balde-agua', 3, 'pilha-rolos'],
          m: [[3, 3, 'mesa-raspar'], [8, 3, 'prensa-livros']] },
        { nome: 'corredor', r: [1, 15, 33, 17], piso: TABUA, principal: true,
          n: [4, 'lamparina-pendurada', 12, 'lamparina-pendurada'],
          m: [[14, 1, 'passadeira']] },
        { nome: 'dormitório das meninas', r: [1, 1, 9, 13], piso: TABUA_MEL,
          n: ['cama-palha', 2, 'cama-palha', 2, 'cama-palha'],
          s: ['bau-viajante', 2, 'cesto-roupa'],
          mais: ['cesto-roupa', 'castical', 'pilha-almofadas', 'caixote-livros', 'banco', 'vaso-girassol'],
          m: [[3, 7, 'mesa'], [3, 8, 'banco', 'norte'], [2, 10, 'esteira'], [6, 7, 'caixote-livros']] },
        { nome: 'dormitório dos meninos', r: [11, 1, 19, 13], piso: TABUA,
          n: ['cama-palha', 2, 'cama-palha', 2, 'cama-palha'],
          s: ['bau-remendado', 2, 'cesto-roupa'],
          mais: ['cesto-roupa', 'castical', 'pilha-almofadas', 'caixote-livros', 'banco', 'braseiro'],
          m: [[3, 7, 'mesa'], [3, 8, 'banco', 'norte'], [2, 10, 'esteira'], [6, 7, 'caixote-livros']] },
        { nome: 'cozinha', r: [21, 1, 33, 6], piso: LADRILHO_CLARO,
          n: ['fogao', 'panelas-penduradas', 'despensa', 2, 'caldeirao'],
          m: [[6, 3, 'mesa-familia'], [6, 2, 'cadeira', 'sul'], [7, 4, 'cadeira', 'norte']] },
        { nome: 'latrina', r: [21, 8, 26, 13], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          o: [2, 'tanque-agua'],
          m: [[3, 3, 'banco-banho']] },
        { nome: 'quarto da mestra', r: [28, 8, 33, 13], piso: MOSAICO,
          n: ['cama', 'comoda'],
          s: ['bau-remendado', 'estante'],
          m: [[2, 3, 'castical']] },
      ],
      liga: [['sala de estudo', 'corredor'], ['sala de secar a tinta', 'corredor'], ['sala de estudo', 'sala de secar a tinta'], ['corredor', 'dormitório das meninas'], ['corredor', 'dormitório dos meninos'], ['corredor', 'latrina'], ['corredor', 'quarto da mestra'], ['cozinha', 'quarto da mestra'], ['cozinha', 'dormitório dos meninos']],
    },
  ],
});
const CASA_APRENDIZES = pronta(APRENDIZES, [0, 'quarto da mestra', 'cama'], [0, 'sala de estudo', 'banco'], [
  APRENDIZES.olhe(APRENDIZES.achar(0, 'sala de estudo', 'mesa-copiar'), 'As mesas de treinar a letra. Em cada uma, a mesma frase copiada cem vezes, cada vez mais bonita: "Toda pergunta merece uma resposta."'),
  APRENDIZES.olhe(APRENDIZES.achar(0, 'sala de secar a tinta', 'mesa-raspar'), 'Aqui se raspa o erro do pergaminho com uma pedra lisa. Num canto, um monte de raspas: os erros de um ano inteiro de aprendiz.'),
  APRENDIZES.olhe(APRENDIZES.achar(0, 'dormitório das meninas', 'mesa'), 'Na mesa das meninas, uma lista: quem copiou mais páginas na semana. A primeira tem um desenho de coroa do lado. A segunda desenhou uma coroa maior.'),
  APRENDIZES.olhe(APRENDIZES.achar(0, 'dormitório dos meninos', 'mesa'), 'Embaixo de um colchão de palha, uma pena desenhada a carvão num caco de telha. O dono escondeu bem. Não tão bem.', { escondida: true }),
  APRENDIZES.abre(APRENDIZES.achar(0, 'quarto da mestra', 'bau-remendado'), { titulo: 'O baú da mestra', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'A primeira página', icone: 'pagina', texto: 'A primeira página que cada aprendiz copiou, uma em cima da outra, com o nome e o ano. Algumas estão tortas de dar dó. A mestra guarda todas.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Tinteiro de viagem', icone: 'gota', texto: 'Um tinteirinho de bronze com tampa de rosca, para levar no cinto. Para copiar longe de casa, onde não tem mesa.' }] },
  ] }),
]);

export const PLANTAS_NORTE: Record<string, Planta> = {
  'norte-bastidores': CASA_BASTIDORES,
  'norte-oferendas': CASA_OFERENDAS,
  'norte-figurinos': CASA_FIGURINOS,
  'norte-taberna': CASA_TABERNA,
  'livros-estantes': CASA_ESTANTES,
  'livros-iluminuras': CASA_ILUMINURAS,
  'livros-papiros': CASA_PAPIROS,
  'livros-cartas': CASA_CARTAS,
  'livros-sebo': CASA_SEBO,
  'obra-barracao': CASA_BARRACAO,
  'copistas-alojamento': CASA_APRENDIZES,
};
