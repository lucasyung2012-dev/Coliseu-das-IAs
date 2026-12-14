import type { Planta } from './plantas';
import { montar, pronta, TABUA, TABUA_BARCO, TABUA_VELHA, TABUA_CLARA, TERRA, TERRA_ERVA, PEDRA, PEDRA_RIO, LADRILHO, LADRILHO_AZUL, XADREZ_CURA, MOSAICO_VERDE, MOSAICO_PORTO, MARMORE_BRANCO } from './plantasRecantos';

/**
 * AS CASAS NOVAS DA ILHA E DO CAIS (14/12/2026, grupo D). As quatro casas que nasceram em bairrosD.ts abrem
 * da rua, no jeito das casas dos recantos (o mesmo montador, plantasRecantos.ts, que confere as regras do
 * Lucas e junta os erros em ERROS_RECANTOS):
 * - o Dormitório dos Romeiros, na Ilha: quem vem pedir cura ao templo dorme aqui esperando o sonho; a
 *   Fabíola cuida deles e guarda as ervas (é aqui que se acha o Livro das Muitas Curas, a tarefa da Ilha);
 * - a Casa da Balsa do Fortúnio: o galpão dos remos e a casa do barqueiro;
 * - o Armazém do Grão do Lólio: o balcão de pesar, o celeiro e a casa do Lólio, que conta cada saco;
 * - o Armazém das Ânforas da Brísida: o galpão, a sala de selar e o depósito (onde ficam as ânforas de
 *   fundo falso que levam livros dos Copistas pelo rio).
 * Os nomes, as falas e o que tem dentro dos baús são RASCUNHO para o Lucas reescrever.
 */

// ---------------------------------------------------------------- o Dormitório dos Romeiros (a Fabíola)
const ROMEIROS = montar({
  id: 'ilha-romeiros',
  porta: 8,
  parede: '#ece6d4',
  paredeEstilo: 'reboco',
  escadas: [],
  andares: [
    {
      nome: 'o dormitório dos romeiros',
      w: 38,
      h: 27,
      comodos: [
        { nome: 'pórtico dos romeiros', r: [1, 19, 18, 25], piso: MOSAICO_VERDE, principal: true, mais: ['vaso-grande', 'cesto-oferendas', 'lamparina-votiva'],
          n: ['banco-comprido', 3, 'prateleira-exvotos', 4, 'banco-comprido'],
          s: ['lamparina-votiva', 6, 'cesto-oferendas'],
          m: [[12, 3, 'cobra-bastao']] },
        { nome: 'sala das ervas da Fabíola', r: [20, 19, 36, 25], piso: TERRA_ERVA, mais: ['cesto-ervas', 'potes-ervas', 'balde-agua', 'ervas-penduradas', 'raizes-penduradas', 'rosas-secando', 'bacia-curas', 'cesto-cogumelos', 'banco', 'caixas-velhas', 'banco'],
          n: ['ervas-secas', 'potes-ervas', 3, 'frascos-remedio', 'ervas-penduradas'],
          s: [4, 'cesto-ervas', 3, 'tanque-agua'],
          m: [[4, 3, 'pilao-ervas'], [9, 3, 'mesa'], [9, 4, 'banco', 'norte']] },
        { nome: 'corredor', r: [1, 15, 36, 17], piso: TABUA, principal: true,
          n: [5, 'lamparina-pendurada', 14, 'lamparina-pendurada'],
          m: [[15, 1, 'passadeira']] },
        { nome: 'dormitório dos homens', r: [1, 1, 10, 13], piso: TABUA_CLARA, mais: ['cesto-roupa', 'balde-agua', 'castical', 'cama-palha', 'banco', 'cama-palha', 'banco'],
          n: ['cama-doente', 2, 'cama-doente', 2],
          o: [5, 'cama-palha'],
          m: [[5, 7, 'cama-palha'], [2, 10, 'bau-viajante']] },
        { nome: 'dormitório das mulheres', r: [12, 1, 21, 13], piso: XADREZ_CURA, mais: ['cesto-roupa', 'vaso-girassol', 'castical', 'cama-palha', 'banco', 'cama-palha', 'banco'],
          n: ['cama-doente', 2, 'cama-doente', 2],
          l: [5, 'cama-palha'],
          m: [[2, 7, 'cama-crianca'], [6, 10, 'bau-remendado']] },
        { nome: 'cozinha', r: [23, 1, 29, 13], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'balcao-potes'],
          o: [6, 'pilha-lenha', 'cesto-legumes'],
          m: [[2, 6, 'mesa-familia'], [2, 7, 'banco', 'norte']] },
        { nome: 'quarto da Fabíola', r: [31, 1, 36, 6], piso: TABUA,
          n: ['cama', 'comoda'],
          s: ['bau-remendado'],
          m: [[3, 3, 'braseiro']] },
        { nome: 'latrina', r: [31, 8, 36, 13], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          l: [2, 'tanque-agua'],
          m: [[2, 3, 'banco-banho']] },
      ],
      liga: [['pórtico dos romeiros', 'corredor'], ['pórtico dos romeiros', 'sala das ervas da Fabíola'], ['corredor', 'dormitório dos homens'], ['corredor', 'dormitório das mulheres'], ['corredor', 'cozinha'], ['corredor', 'latrina'], ['cozinha', 'quarto da Fabíola']],
    },
  ],
});
const DORMITORIO_ROMEIROS = pronta(ROMEIROS, [0, 'quarto da Fabíola', 'cama'], [0, 'pórtico dos romeiros', 'banco-comprido'], [
  ROMEIROS.olhe(ROMEIROS.achar(0, 'pórtico dos romeiros', 'cobra-bastao'), 'O bastão com a cobra enrolada, o sinal do curador. Quem chega para dormir aqui encosta a mão nele e conta o que dói. A Fabíola anota.'),
  ROMEIROS.olhe(ROMEIROS.achar(0, 'pórtico dos romeiros', 'prateleira-exvotos'), 'Pezinhos, mãos e olhos de barro: os ex-votos de quem sarou. Um deles é uma orelha enorme. Ninguém sabe de quem é.'),
  ROMEIROS.olhe(ROMEIROS.achar(0, 'dormitório dos homens', 'cama-doente'), 'Os romeiros dormem aqui esperando o sonho. Dizem que o curador aparece no sonho e diz o remédio. A Fabíola diz que ajuda muito comer direito também.'),
  ROMEIROS.olhe(ROMEIROS.achar(0, 'sala das ervas da Fabíola', 'pilao-ervas'), 'O pilão da Fabíola, verde por dentro. Hortelã para a barriga, malva para a tosse, arruda para o susto. A Lei manda usar um remédio só. A Fabíola tem trinta.'),
  ROMEIROS.olhe(ROMEIROS.achar(0, 'dormitório das mulheres', 'cama-crianca'), 'Uma caminha de criança, com um cavalinho de pano em cima. O bebê da Tércula dormiu aqui três noites. Na quarta já chorava alto. Sinal de saúde, diz a Fabíola.'),
  ROMEIROS.abre(ROMEIROS.achar(0, 'quarto da Fabíola', 'bau-remendado'), { titulo: 'O baú da Fabíola', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Avental de reserva', icone: 'capa', texto: 'Um avental limpo, dobrado em quatro, cheirando a sabão de cinza. A Fabíola tem dois. Um sempre limpo, para o caso de chegar alguém muito doente.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Lista das ervas', icone: 'folha', texto: 'Uma lista das ervas, com a letra da Fabíola. Do lado de cada uma, um risquinho: quantas vezes curou alguém. A arruda tem tantos riscos que não cabe mais.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a Casa da Balsa (o Fortúnio)
const BALSA = montar({
  id: 'ilha-balsa',
  porta: 6,
  parede: '#d8ccb0',
  paredeEstilo: 'tijolo',
  escadas: [],
  andares: [
    {
      nome: 'a casa da balsa',
      w: 35,
      h: 25,
      comodos: [
        { nome: 'galpão dos remos', r: [1, 17, 16, 23], piso: TABUA_BARCO, principal: true, mais: ['rolos-corda', 'boias', 'balde-agua', 'boia-cortica', 'cesto-redes', 'barril', 'tabuas-empilhadas', 'caixa-iscas', 'rolos-corda', 'barril', 'tabuas-empilhadas'],
          n: ['remos-parede', 'rolos-corda', 3, 'remos-novos', 'lanterna-barco'],
          s: ['balde-piche', 6, 'rolos-corda'],
          m: [[6, 2, 'tabuas-curvas'], [12, 3, 'barril']] },
        { nome: 'sala do barqueiro', r: [18, 17, 33, 23], piso: TABUA_VELHA, mais: ['cesto-redes', 'vaso-grande', 'banco', 'braseiro', 'caixa-iscas', 'cadeira', 'barril', 'pilha-almofadas', 'banco', 'cadeira'],
          n: ['redes-parede', 'janela-arco', 3, 'mapa-mar'],
          l: [2, 'cesto-redes'],
          m: [[5, 3, 'mesa-barqueiro'], [5, 4, 'banco', 'norte'], [6, 4, 'banco', 'norte'], [4, 2, 'tapete']] },
        { nome: 'corredor', r: [1, 13, 33, 15], piso: TABUA, principal: true,
          n: [6, 'lamparina-pendurada', 12, 'lamparina-pendurada'],
          m: [[12, 1, 'passadeira']] },
        { nome: 'cozinha', r: [1, 1, 9, 11], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes'],
          o: [4, 'cesto-peixe', 'pilha-lenha'],
          m: [[3, 6, 'mesa-familia'], [3, 7, 'cadeira', 'norte']] },
        { nome: 'quarto do Fortúnio', r: [11, 1, 19, 11], piso: TABUA,
          n: ['rede-cama', 2, 'comoda'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[4, 6, 'braseiro']] },
        { nome: 'latrina', r: [21, 1, 26, 11], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          o: [5, 'tanque-agua'],
          m: [[3, 6, 'banco-banho']] },
        { nome: 'despensa', r: [28, 1, 33, 11], piso: PEDRA,
          n: ['sacos-grao', 'barril'],
          l: [4, 'anforas-vinho'],
          m: [[2, 6, 'cesto-legumes']] },
      ],
      liga: [['galpão dos remos', 'corredor'], ['galpão dos remos', 'sala do barqueiro'], ['corredor', 'cozinha'], ['corredor', 'quarto do Fortúnio'], ['corredor', 'latrina'], ['corredor', 'despensa']],
    },
  ],
});
const CASA_BALSA = pronta(BALSA, [0, 'quarto do Fortúnio', 'rede-cama'], [0, 'sala do barqueiro', 'banco'], [
  BALSA.olhe(BALSA.achar(0, 'galpão dos remos', 'tabuas-curvas'), 'Tábuas curvas para remendar a balsa. O Fortúnio troca uma por ano. Ele diz que a balsa já é outra, mas o nome é o mesmo.'),
  BALSA.olhe(BALSA.achar(0, 'sala do barqueiro', 'mesa-barqueiro'), 'Na mesa, um potinho com as moedas da travessia. Uma moeda por pessoa, nada pelos doentes. O potinho quase nunca enche.'),
  BALSA.olhe(BALSA.achar(0, 'sala do barqueiro', 'mapa-mar'), 'Um desenho do Tibre feito a carvão, com as pedras do fundo marcadas em vermelho. Uma delas tem um nome: "a Teimosa".'),
  BALSA.abre(BALSA.achar(0, 'quarto do Fortúnio', 'bau-remendado'), { titulo: 'O baú do Fortúnio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Chapéu de chuva', icone: 'capa', texto: 'Um chapéu de palha grosso, untado de cera. Nas cheias, o Fortúnio atravessa com ele e diz que nem pinga.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Recado sem nome', icone: 'pagina', texto: '"Hoje à noite, duas ânforas. Não pergunte. B." O Fortúnio guardou o recado. Nunca pergunta, mas guarda tudo.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o Armazém do Grão (o Lólio)
const LOLIO = montar({
  id: 'cais-horreo',
  porta: 10,
  parede: '#e0cca8',
  paredeEstilo: 'tijolo',
  escadas: [],
  andares: [
    {
      nome: 'o armazém do grão',
      w: 40,
      h: 28,
      comodos: [
        { nome: 'balcão do grão', r: [1, 20, 20, 26], piso: PEDRA, principal: true, mais: ['sacos-grao', 'sacos-farinha', 'cesto-trigo', 'sacos-grao', 'sacos-farinha', 'anforas-trigo', 'sacos-grao', 'caixas-velhas', 'sacos-farinha', 'sacos-grao', 'caixas-velhas'],
          n: ['sacos-grao', 'sacos-grao', 4, 'placa-precos', 4, 'sacos-grao'],
          s: ['banco-espera', 8, 'sacos-grao'],
          m: [[5, 3, 'balanca-grande'], [12, 3, 'modius'], [16, 3, 'sacos-grao']] },
        { nome: 'sala das contas do Lólio', r: [22, 20, 38, 26], piso: MOSAICO_PORTO, mais: ['caixote-livros', 'estante-tabuinhas', 'banco', 'vaso-grande', 'castical', 'caixas-velhas', 'cadeira', 'caixote-livros', 'caixas-velhas', 'banco'],
          n: ['estante-contas', 2, 'janela-arco', 3, 'arquivo-gaveteiro'],
          l: [2, 'lampiao-escrivao'],
          m: [[5, 3, 'mesa-escrivao'], [5, 4, 'cadeira', 'norte'], [11, 3, 'abaco']] },
        { nome: 'corredor', r: [1, 16, 38, 18], piso: TABUA, principal: true,
          n: [6, 'lamparina-pendurada', 14, 'lamparina-pendurada'],
          m: [[16, 1, 'passadeira']] },
        { nome: 'celeiro do trigo', r: [1, 1, 18, 14], piso: TERRA, mais: ['sacos-grao', 'anforas-trigo', 'sacos-farinha', 'caixas-velhas'],
          n: ['sacos-grao', 'sacos-grao', 'sacos-grao', 2, 'anforas-trigo', 'anforas-trigo', 2, 'sacos-grao'],
          o: [3, 'sacos-grao', 'sacos-grao'],
          m: [[6, 6, 'sacos-grao'], [11, 6, 'sacos-grao'], [8, 10, 'peneira-grande']] },
        { nome: 'quarto do Lólio', r: [20, 1, 27, 14], piso: TABUA_CLARA,
          n: ['cama', 'comoda'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[3, 7, 'mesa'], [3, 8, 'banco', 'norte']] },
        { nome: 'latrina', r: [29, 1, 38, 7], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          l: [3, 'tanque-agua'],
          m: [[4, 4, 'banco-banho']] },
        { nome: 'cozinha', r: [29, 9, 38, 14], piso: LADRILHO,
          n: ['fogao', 'balcao-potes', 'panelas-penduradas'],
          l: [2, 'pilha-lenha'],
          m: [[3, 3, 'mesa-familia'], [3, 4, 'cadeira', 'norte']] },
      ],
      liga: [['balcão do grão', 'corredor'], ['balcão do grão', 'sala das contas do Lólio'], ['corredor', 'celeiro do trigo'], ['corredor', 'quarto do Lólio'], ['corredor', 'cozinha'], ['quarto do Lólio', 'latrina']],
    },
  ],
});
const ARMAZEM_GRAO = pronta(LOLIO, [0, 'quarto do Lólio', 'cama'], [0, 'sala das contas do Lólio', 'cadeira'], [
  LOLIO.olhe(LOLIO.achar(0, 'balcão do grão', 'balanca-grande'), 'A balança do grão, com o selo da Lei no braço. O Lólio pesa tudo duas vezes: uma para a Lei, outra para ele ter certeza.'),
  LOLIO.olhe(LOLIO.achar(0, 'balcão do grão', 'modius'), 'O módio, a medida do trigo. Cheio até a boca, sem amassar. Quem amassa leva mais e o Lólio vê.'),
  LOLIO.olhe(LOLIO.achar(0, 'sala das contas do Lólio', 'mesa-escrivao'), 'O caderno do Lólio: "Trezentos e doze sacos. Um rato." No outro dia: "Trezentos e onze sacos. O rato está gordo."'),
  LOLIO.olhe(LOLIO.achar(0, 'celeiro do trigo', 'peneira-grande'), 'O trigo do Egito chega pelo rio em barcos grandes. A peneira tira a areia. A areia que sobra vai para a ampulheta da sala das contas.'),
  LOLIO.abre(LOLIO.achar(0, 'quarto do Lólio', 'bau-remendado'), { titulo: 'O baú do Lólio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Óculos de reserva', icone: 'etiqueta', texto: 'Um par de lentes de vidro velho, embrulhado num pano. Sem elas o Lólio conta trezentos sacos onde tem trinta.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Contas da Brísida', icone: 'pagina', texto: 'Uma folha com as contas do armazém do lado. As ânforas de azeite da Brísida pesam menos do que deviam. O Lólio fez as contas três vezes e não contou a ninguém.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o Armazém das Ânforas (a Brísida)
const BRISIDA = montar({
  id: 'cais-armazem',
  porta: 6,
  parede: '#d4c4a4',
  paredeEstilo: 'pedra',
  escadas: [],
  andares: [
    {
      nome: 'o armazém das ânforas',
      w: 38,
      h: 27,
      comodos: [
        { nome: 'galpão das ânforas', r: [1, 19, 16, 25], piso: PEDRA_RIO, principal: true, mais: ['anforas-pontudas', 'jarros-oleo', 'anforas-vinho', 'rolos-corda', 'barril', 'anforas-pontudas', 'jarros-oleo', 'caixas-velhas', 'barril', 'rolos-corda', 'caixas-velhas'],
          n: ['anforas-pontudas', 'anforas-pontudas', 3, 'jarros-oleo', 'jarros-oleo', 3, 'anforas-pontudas'],
          s: [3, 'rolos-corda', 'rolos-corda', 4, 'anforas-pontudas', 'barril', 2, 'caixas-velhas'],
          m: [[8, 3, 'balanca-lei'], [13, 3, 'anforas-pontudas'], [3, 3, 'barril']] },
        { nome: 'sala de selar', r: [18, 19, 36, 25], piso: TABUA_VELHA, mais: ['caixas-velhas', 'rolos-corda', 'barril', 'balde-agua', 'tabuas-empilhadas', 'banco', 'caixas-velhas', 'barril', 'tabuas-empilhadas', 'rolos-corda'],
          n: ['ferramentas-parede', 2, 'janela-arco', 3, 'selo-lei-parede'],
          l: [2, 'balde-piche'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'], [10, 3, 'barril']] },
        { nome: 'corredor', r: [1, 15, 36, 17], piso: TABUA, principal: true,
          n: [6, 'lamparina-pendurada', 14, 'lamparina-pendurada'],
          m: [[15, 1, 'passadeira']] },
        { nome: 'depósito do azeite', r: [1, 1, 14, 13], piso: TERRA, mais: ['jarros-oleo', 'anforas-pontudas', 'caixas-velhas', 'rolos-corda'],
          n: ['jarros-oleo', 'jarros-oleo', 2, 'anforas-pontudas', 'anforas-pontudas', 2, 'jarros-oleo'],
          o: [3, 'caixas-velhas'],
          m: [[5, 6, 'anforas-pontudas'], [9, 6, 'jarros-oleo'], [6, 10, 'lamparina-pendurada']] },
        { nome: 'quarto da Brísida', r: [16, 1, 24, 13], piso: TABUA,
          n: ['cama-palha', 2, 'comoda'],
          s: ['bau-viajante', 'cesto-roupa'],
          m: [[4, 7, 'braseiro']] },
        { nome: 'latrina', r: [26, 1, 36, 6], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          l: [2, 'tanque-agua'],
          m: [[4, 3, 'banco-banho']] },
        { nome: 'cozinha', r: [26, 8, 36, 13], piso: LADRILHO,
          n: ['fogao', 'balcao-potes', 'panelas-penduradas'],
          l: [2, 'cesto-peixe'],
          m: [[4, 3, 'mesa-familia'], [4, 4, 'banco', 'norte']] },
      ],
      liga: [['galpão das ânforas', 'corredor'], ['galpão das ânforas', 'sala de selar'], ['corredor', 'depósito do azeite'], ['corredor', 'quarto da Brísida'], ['corredor', 'cozinha'], ['cozinha', 'latrina']],
    },
  ],
});
const ARMAZEM_ANFORAS = pronta(BRISIDA, [0, 'quarto da Brísida', 'cama-palha'], [0, 'sala de selar', 'banco'], [
  BRISIDA.olhe(BRISIDA.achar(0, 'galpão das ânforas', 'balanca-lei'), 'A balança da Lei. Toda ânfora que sai do cais é pesada e ganha o selo: INSPECIONADO. A Brísida pesa rapidinho. Rapidinho demais.'),
  BRISIDA.olhe(BRISIDA.achar(0, 'sala de selar', 'mesa-oficina'), 'Na mesa, piche quente, cera e um carimbo de selo. Do lado, uma ânfora cortada no meio. Por dentro, uma tampa de madeira que não devia estar ali.'),
  BRISIDA.olhe(BRISIDA.achar(0, 'depósito do azeite', 'jarros-oleo'), 'Jarros de azeite, de verdade, cheios até a boca. Cheira bem. A Brísida diz que é para o caso de alguém da Lei querer provar.'),
  BRISIDA.abre(BRISIDA.achar(0, 'quarto da Brísida', 'bau-viajante'), { titulo: 'O baú da Brísida', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Luvas de couro', icone: 'mao', texto: 'Luvas grossas de carregar ânfora, gastas nos dedos. A da mão direita tem um furo do tamanho de uma moeda.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Lista de entregas', icone: 'pagina', texto: 'Uma lista sem nomes, só sinais: uma pena, uma chave, uma ânfora. Do lado de cada sinal, um lugar no rio. A pena aparece mais que todos.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a Ala Velha da Villa, no Célio (a Vélia)
// O pedaço da villa que ficou de pé: o átrio com o tanque da chuva, a sala do mosaico velho, a oficina do
// construtor (a Vélia deixou tudo como estava) e a casinha dela atrás (o quarto, a cozinha e a latrina).
const MOSAICO_VILLA = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#6a5a8a' };
const VILLA = montar({
  id: 'celio-ala',
  porta: 8,
  parede: '#e4d8bc',
  paredeEstilo: 'pedra',
  escadas: [],
  andares: [
    {
      nome: 'a ala velha da villa',
      w: 34,
      h: 27,
      comodos: [
        { nome: 'átrio da villa', r: [1, 19, 18, 25], piso: MARMORE_BRANCO, principal: true, mais: ['vaso-grande', 'vaso-oliveira', 'banco', 'castical', 'banco-marmore', 'cesto-oferendas', 'banco-marmore', 'lamparina-votiva'],
          n: ['larario', 3, 'afresco', 4, 'vaso-grande'],
          s: ['vaso-oliveira', 'banco', 6, 'banco', 'vaso-grande'],
          m: [[8, 3, 'pedestal-vazio']] },
        { nome: 'sala do mosaico velho', r: [20, 19, 32, 25], piso: MOSAICO_VILLA, mais: ['vaso-grande', 'castical', 'banco', 'pilha-almofadas', 'braseiro'],
          n: ['afresco', 2, 'janela-arco', 2, 'estante'],
          l: [2, 'cadeira'],
          m: [[4, 3, 'mesa'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte']] },
        { nome: 'corredor', r: [1, 15, 32, 17], piso: PEDRA, principal: true,
          n: [5, 'lamparina-pendurada', 14, 'lamparina-pendurada'],
          m: [[14, 1, 'passadeira']] },
        { nome: 'oficina do construtor', r: [1, 1, 12, 13], piso: TABUA_VELHA, mais: ['caixas-velhas', 'tabuas-empilhadas', 'balde-agua', 'caixa-parafusos', 'barril', 'lamparina-pendurada'],
          n: ['engrenagens-parede', 2, 'ferramentas-parede', 2, 'pilha-mapas'],
          o: [3, 'caixas-velhas', 'tabuas-empilhadas'],
          m: [[4, 4, 'mesa-engrenagens'], [4, 5, 'banco', 'norte'], [5, 9, 'caixa-dentes']] },
        { nome: 'quarto da Vélia', r: [14, 1, 21, 13], piso: TABUA_CLARA, mais: ['cesto-roupa', 'vaso-girassol', 'castical'],
          n: ['cama', 'comoda'],
          s: ['bau-remendado', 2, 'cesto-flores'],
          m: [[3, 6, 'braseiro']] },
        { nome: 'cozinha', r: [23, 1, 32, 6], piso: LADRILHO,
          n: ['fogao', 'balcao-potes', 'panelas-penduradas'],
          l: [2, 'pilha-lenha'],
          m: [[3, 3, 'mesa-familia'], [3, 4, 'banco', 'norte']] },
        { nome: 'latrina', r: [23, 8, 32, 13], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          l: [2, 'tanque-agua'],
          m: [[4, 3, 'banco-banho']] },
      ],
      liga: [['átrio da villa', 'corredor'], ['átrio da villa', 'sala do mosaico velho'], ['corredor', 'oficina do construtor'], ['corredor', 'quarto da Vélia'], ['corredor', 'latrina'], ['quarto da Vélia', 'cozinha']],
    },
  ],
});
const ALA_DA_VILLA = pronta(VILLA, [0, 'quarto da Vélia', 'cama'], [0, 'sala do mosaico velho', 'banco'], [
  VILLA.olhe(VILLA.achar(0, 'átrio da villa', 'pedestal-vazio'), 'Um pedestal vazio no meio do átrio. Ficou só a marca dos pés de uma estátua. A Vélia diz que era do dono da casa, e que um dia levaram embora, sem dizer para onde.'),
  VILLA.olhe(VILLA.achar(0, 'átrio da villa', 'larario'), 'O larário da casa, com os deuses da família de quem morou aqui. A Vélia não sabe o nome deles. Põe flor assim mesmo.'),
  VILLA.olhe(VILLA.achar(0, 'sala do mosaico velho', 'mesa'), 'O chão desta sala é o pedaço do mosaico que sobrou inteiro: o mesmo menino da vinha, agora grande, com a coisa redonda aberta nas mãos e as engrenagens à mostra.'),
  VILLA.olhe(VILLA.achar(0, 'oficina do construtor', 'mesa-engrenagens'), 'A bancada do construtor, do jeito que ficou. Engrenagens verdes de tão velhas e um desenho a carvão: uma cabeça redonda com um olho só. Embaixo: "ele tem que perguntar".'),
  VILLA.olhe(VILLA.achar(0, 'oficina do construtor', 'caixa-dentes'), 'Uma caixa de dentes de engrenagem, separados por tamanho. Um dos lugares está vazio, com a marca de uma peça redonda que alguém levou.'),
  VILLA.abre(VILLA.achar(0, 'quarto da Vélia', 'bau-remendado'), { titulo: 'O baú da Vélia', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Pedrinhas das perguntas', icone: 'pedrinha', texto: 'As pedrinhas do santuário, com as perguntas riscadas. A Vélia guarda as que ninguém respondeu. São quase todas.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Chave da oficina', icone: 'chave-velha', texto: 'Uma chave de ferro grande. A oficina nunca fica trancada. A Vélia guarda a chave assim mesmo, "para quando alguém vier buscar".' }] },
  ] }),
]);

export const PLANTAS_BAIRROS_D: Record<string, Planta> = {
  'ilha-romeiros': DORMITORIO_ROMEIROS,
  'ilha-balsa': CASA_BALSA,
  'cais-horreo': ARMAZEM_GRAO,
  'cais-armazem': ARMAZEM_ANFORAS,
  'celio-ala': ALA_DA_VILLA,
};
