import type { Planta } from './plantas';
import { montar, pronta } from './plantasRecantos';

/**
 * AS CASAS DA RUA DO FORNALHEIRO (14/12/2026, o Lucas: "todos têm que ficar com 10"). As Termas tinham só
 * quatro prédios. Atrás do muro das Termas, embaixo, nasceu a rua de serviço: quem faz o banho funcionar e
 * ninguém vê. A lenha chega na lenharia, vai para a fornalha (que esquenta a água e o chão), as toalhas são
 * lavadas e secas, a água da cisterna enche as piscinas, a mosaicista conserta o fundo delas e a Popília
 * frita as salsichas que se vendem lá dentro. Cada casa abre, com a sua planta (o montador das casas dos
 * recantos, com as mesmas regras do Lucas: tests/bairrosVivos.test.ts).
 * Os nomes, as falas e o que tem dentro são RASCUNHO para o Lucas reescrever.
 */

const TABUA = { tipo: 'tabuas' as const, cor: '#9a7448', cor2: '#74542e' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c4a272', cor2: '#9c7a4c' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5a4636', cor2: '#382a1e' };
const TERRA = { tipo: 'terra' as const, cor: '#7e6648', cor2: '#5e4a30' };
const TERRA_CINZA = { tipo: 'terra' as const, cor: '#5e5650', cor2: '#3e3832' };
const PEDRA = { tipo: 'pedra' as const, cor: '#948e84', cor2: '#726c62' };
const PEDRA_QUENTE = { tipo: 'pedra' as const, cor: '#8a6a5a', cor2: '#5e4234' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b4643a', cor2: '#9a5230' };
const LADRILHO_AGUA = { tipo: 'ladrilho' as const, cor: '#5a8a9a', cor2: '#dce8ea' };
const MOSAICO_PEIXE = { tipo: 'mosaico' as const, cor: '#e6e2d6', cor2: '#2e6a8a' };
const MOSAICO_PEDRINHA = { tipo: 'mosaico' as const, cor: '#e8dcc8', cor2: '#a8642e' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#ece6d6', cor2: '#7a5a9a' };
const MARMORE = { tipo: 'marmore' as const, cor: '#e8e2d4', cor2: '#a8b8c0' };

// ---------------------------------------------------------------- a lenharia (o Rústico)
const RUSTICO = montar({
  id: 'termas-lenha',
  porta: 5,
  parede: '#d8c4a0',
  paredeEstilo: 'madeira',
  escadas: [],
  andares: [
    {
      nome: 'a lenharia',
      w: 30,
      h: 22,
      comodos: [
        { nome: 'depósito de lenha', r: [1, 13, 28, 20], piso: TERRA, principal: true, alvo: 0.22, mais: ['tabuas-empilhadas', 'feno', 'caixas-velhas', 'rolos-corda', 'balde-agua', 'pilha-lenha', 'cestos-empilhados', 'barril', 'sacos-grao'],
          n: ['pilha-lenha', 'pilha-lenha', 3, 'tabuas-empilhadas', 'tabuas-empilhadas', 4, 'ferramentas-parede'],
          m: [[6, 3, 'carrinho-terra'], [14, 3, 'mesa-oficina'], [14, 4, 'banco', 'norte']] },
        { nome: 'oficina do machado', r: [1, 1, 12, 11], piso: TERRA_CINZA,
          n: ['bancada-serra', 'serrotes-na-parede', 2, 'serragem'],
          m: [[4, 5, 'mesa-oficina']] },
        { nome: 'cozinha', r: [14, 1, 20, 11], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas'],
          m: [[2, 5, 'mesa-familia']] },
        { nome: 'quarto do Rústico', r: [22, 1, 28, 11], piso: TABUA,
          n: ['cama', 'comoda'],
          s: ['bau-remendado'],
          m: [[2, 5, 'mesa']] },
      ],
      liga: [['depósito de lenha', 'oficina do machado'], ['depósito de lenha', 'cozinha'], ['cozinha', 'quarto do Rústico']],
    },
  ],
});
const CASA_LENHA = pronta(RUSTICO, [0, 'quarto do Rústico', 'cama'], [0, 'depósito de lenha', 'banco'], [
  RUSTICO.olhe(RUSTICO.achar(0, 'depósito de lenha', 'carrinho-terra'), 'O carrinho da lenha. Todo dia de manhã o Rústico leva trinta carrinhos até a fornalha. Ele conta em voz alta. No vinte e nove sempre perde a conta e começa de novo.'),
  RUSTICO.olhe(RUSTICO.achar(0, 'oficina do machado', 'bancada-serra'), 'A bancada de rachar lenha. As toras de oliveira queimam devagar; as de pinho, rápido e cheirosas. O Rústico diz que a água do caldário tem gosto de pinho. Ninguém prova para conferir.'),
  RUSTICO.abre(RUSTICO.achar(0, 'quarto do Rústico', 'bau-remendado'), { titulo: 'O baú do Rústico', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Lasca de cedro', icone: 'folha', texto: 'Uma lasca de cedro, cheirosa. O Rústico guarda uma no baú para as roupas não ficarem com cheiro de fumaça. Não funciona.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Conta da lenha', icone: 'pagina', texto: 'Uma tabuinha com riscos: carrinhos de lenha por dia. Num canto, outra conta, menor: "caixas do Censor: 4. Queimadas: 0".' }] },
  ] }),
]);

// ---------------------------------------------------------------- a fornalha (o Ígneo)
const IGNEO = montar({
  id: 'termas-fornalha',
  porta: 6,
  parede: '#8a6a58',
  paredeEstilo: 'fuligem',
  escadas: [],
  andares: [
    {
      nome: 'a fornalha',
      w: 32,
      h: 24,
      comodos: [
        { nome: 'boca da fornalha', r: [1, 14, 30, 22], piso: PEDRA_QUENTE, principal: true, alvo: 0.22, mais: ['balde-agua', 'tabuas-empilhadas', 'caixas-velhas', 'pilha-lenha', 'feno', 'barril', 'rolos-corda', 'sacos-grao', 'cestos-empilhados'],
          n: ['forno-pedra', 3, 'pilha-lenha', 'lenha-farol', 4, 'fole-grande'],
          m: [[9, 4, 'carrinho-terra'], [18, 4, 'mesa-oficina'], [18, 5, 'banco', 'norte']] },
        { nome: 'galeria dos canos', r: [1, 1, 10, 12], piso: TERRA_CINZA,
          n: ['canos-parede', 'pilha-canos', 2, 'ferramentas-encanador'],
          m: [[4, 6, 'bancada-canos']] },
        { nome: 'quarto do Ígneo', r: [12, 1, 21, 12], piso: TABUA_ESCURA,
          n: ['cama-palha', 'comoda'],
          s: ['bau-remendado'],
          m: [[3, 5, 'mesa'], [3, 6, 'banco', 'norte']] },
        { nome: 'depósito', r: [23, 1, 30, 12], piso: PEDRA,
          n: ['caixas-velhas', 'caixas-velhas', 'sacos-grao'],
          m: [[3, 6, 'caixote-livros']] },
      ],
      liga: [['boca da fornalha', 'galeria dos canos'], ['boca da fornalha', 'quarto do Ígneo'], ['quarto do Ígneo', 'depósito']],
    },
  ],
});
const CASA_FORNALHA = pronta(IGNEO, [0, 'quarto do Ígneo', 'cama-palha'], [0, 'boca da fornalha', 'banco'], [
  IGNEO.olhe(IGNEO.achar(0, 'boca da fornalha', 'forno-pedra'), 'A boca da fornalha. O fogo daqui corre por baixo do chão das Termas, por túneis baixinhos, e esquenta a água e o piso. Lá em cima ninguém pensa no fogo. Aqui embaixo ninguém pensa em outra coisa.'),
  IGNEO.olhe(IGNEO.achar(0, 'galeria dos canos', 'bancada-canos'), 'O mapa dos túneis do hipocausto, riscado na bancada. Um dos túneis não está no mapa oficial. O Ígneo passou o dedo por cima e apagou um pouco.'),
  IGNEO.olhe(IGNEO.achar(0, 'depósito', 'caixote-livros'), 'Um caixote com o selo do Censor: PARA QUEIMAR. Está vazio. Dentro só tem palha, e a marca de onde os livros ficavam.'),
  IGNEO.abre(IGNEO.achar(0, 'quarto do Ígneo', 'bau-remendado'), { titulo: 'O baú do Ígneo', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Luvas de couro queimadas', icone: 'mao', texto: 'As luvas grossas do Ígneo, pretas de fuligem. Têm um furo no dedão, de quando ele tirou um livro do fogo com a mão.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Pena de carvão', icone: 'pena', texto: 'Um toco de carvão gasto de um lado só, do jeito que se desenha uma pena. O sinal dos Copistas. O Ígneo nunca disse que é um deles.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a lavanderia das toalhas (a Prisca)
const PRISCA = montar({
  id: 'termas-toalhas',
  porta: 4,
  parede: '#e8e0d0',
  paredeEstilo: 'azulejo',
  escadas: [],
  andares: [
    {
      nome: 'a lavanderia',
      w: 28,
      h: 22,
      comodos: [
        { nome: 'sala de lavar', r: [1, 12, 26, 20], piso: LADRILHO_AGUA, principal: true, alvo: 0.22, mais: ['toalhas-termas', 'sabao-cinza', 'balde-agua', 'cesto-roupa', 'tanque-lavar', 'varal-roupa', 'cestos-empilhados', 'barril', 'caixas-velhas'],
          n: ['tanque-lavar', 'tanque-lavar', 2, 'prensa-roupa', 3, 'ganchos-toalha'],
          m: [[6, 4, 'cesto-roupa'], [14, 4, 'mesa'], [14, 5, 'banco', 'norte'], [19, 4, 'mesa-comprida'], [9, 4, 'cesto-roupa'], [4, 2, 'prensa-roupa']] },
        { nome: 'secadouro', r: [1, 1, 13, 10], piso: TABUA_CLARA,
          n: ['varal-lencois', 'varal-lencois', 1, 'varal-roupa'],
          m: [[5, 5, 'toalhas-termas']] },
        { nome: 'quarto da Prisca', r: [15, 1, 26, 10], piso: TABUA,
          n: ['cama-grande', 'comoda'],
          s: ['bau-remendado'],
          m: [[4, 5, 'mesa'], [4, 6, 'cadeira', 'norte']] },
      ],
      liga: [['sala de lavar', 'secadouro'], ['sala de lavar', 'quarto da Prisca']],
    },
  ],
});
const CASA_TOALHAS = pronta(PRISCA, [0, 'quarto da Prisca', 'cama-grande'], [0, 'sala de lavar', 'banco'], [
  PRISCA.olhe(PRISCA.achar(0, 'sala de lavar', 'prensa-roupa'), 'A prensa das toalhas. Saem daqui lisinhas e quentes, dobradas em quatro. A Prisca dobra de um jeito que, aberta, a toalha mostra um peixinho no canto. É a marca da casa.'),
  PRISCA.olhe(PRISCA.achar(0, 'secadouro', 'toalhas-termas'), 'Trezentas toalhas por dia. Cada uma volta das Termas com um cheiro: óleo de rosa, suor de palestra, vapor. A Prisca diz que sabe quem esteve no caldário só pelo cheiro da toalha.'),
  PRISCA.abre(PRISCA.achar(0, 'quarto da Prisca', 'bau-remendado'), { titulo: 'O baú da Prisca', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Recados esquecidos', icone: 'pagina', texto: 'Bilhetinhos que ficam nas dobras das toalhas. "Amanhã, no vapor." "Não confie no do bigode." "Três estrelas, lua nova." A Prisca guarda todos. Não lê. Quase nunca.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Toalha bordada', icone: 'etiqueta', texto: 'A primeira toalha que a Prisca bordou, quando era menina. O peixinho está nadando para o lado errado. Ela gosta mais dessa por causa disso.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a casa da cisterna (o Áquila)
const AQUILA = montar({
  id: 'termas-cisterna',
  porta: 5,
  parede: '#d8dcd8',
  paredeEstilo: 'pedra',
  escadas: [],
  andares: [
    {
      nome: 'a casa da cisterna',
      w: 30,
      h: 23,
      comodos: [
        { nome: 'sala das bicas', r: [1, 13, 28, 21], piso: MARMORE, principal: true, alvo: 0.22, mais: ['balde-agua', 'registros-agua', 'jarras-amostra', 'cano-chumbo', 'barril', 'jarros-oleo', 'caixas-velhas', 'rolos-corda', 'anforas-pontudas'],
          n: ['tanque-agua', 3, 'medidor-agua', 'ferramentas-aguadeiro', 4, 'mapa-canos'],
          m: [[8, 4, 'balde-agua'], [17, 4, 'mesa'], [17, 5, 'banco', 'norte'], [22, 4, 'tanque-agua'], [12, 4, 'jarras-amostra'], [4, 2, 'mesa-oficina']] },
        { nome: 'quarto do Áquila', r: [1, 1, 9, 11], piso: TABUA,
          n: ['cama', 'comoda'],
          s: ['bau-remendado'],
          m: [[3, 5, 'mesa']] },
        { nome: 'cozinha', r: [11, 1, 18, 11], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas'],
          m: [[2, 5, 'mesa-familia']] },
        { nome: 'sala', r: [20, 1, 28, 11], piso: MOSAICO_PEIXE,
          n: ['janela-arco', 'larario'],
          m: [[3, 4, 'sofa'], [3, 6, 'mesa']] },
      ],
      liga: [['sala das bicas', 'quarto do Áquila'], ['sala das bicas', 'cozinha'], ['sala das bicas', 'sala']],
    },
  ],
});
const CASA_CISTERNA = pronta(AQUILA, [0, 'quarto do Áquila', 'cama'], [0, 'sala das bicas', 'banco'], [
  AQUILA.olhe(AQUILA.achar(0, 'sala das bicas', 'medidor-agua'), 'O medidor da água. Uma bica para a natatio, uma para o frigidário, uma para a caldeira da fornalha. O Áquila abre e fecha as três como quem toca um instrumento.'),
  AQUILA.olhe(AQUILA.achar(0, 'sala', 'larario'), 'O altarzinho da casa tem uma concha, uma gota de vidro azul e um desenho de criança: as Termas cheias de peixes. A neta do Áquila acha que a água vem do mar.'),
  AQUILA.abre(AQUILA.achar(0, 'quarto do Áquila', 'bau-remendado'), { titulo: 'O baú do Áquila', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Chave das bicas', icone: 'chave', texto: 'Uma chave de bronze em forma de peixe. Abre as bicas grandes. O Áquila tem outra igual pendurada no pescoço; essa é a de reserva.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Desenho da cisterna', icone: 'pagina', texto: 'A cisterna embaixo das Termas, desenhada pelo avô do Áquila: um salão de colunas cheio de água escura. "Nunca desça sozinho", escrito embaixo.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a oficina da mosaicista (a Galla)
const GALLA = montar({
  id: 'termas-mosaicista',
  porta: 4,
  parede: '#ece4d4',
  paredeEstilo: 'afresco',
  escadas: [],
  andares: [
    {
      nome: 'a oficina dos mosaicos',
      w: 30,
      h: 22,
      comodos: [
        { nome: 'oficina dos mosaicos', r: [1, 12, 28, 20], piso: MOSAICO_PEDRINHA, principal: true, alvo: 0.22, mais: ['caixas-velhas', 'potes-tinta', 'baldes-cal', 'balde-agua', 'sacos-grao', 'tabuas-empilhadas', 'cavalete-pintor', 'vasos-secando', 'barril'],
          n: ['mesa-oficina', 2, 'potes-tinta', 'caixas-velhas', 3, 'ferramentas-parede'],
          m: [[6, 4, 'mosaico-golfinho'], [16, 4, 'mesa-pintura'], [16, 5, 'banco', 'norte']] },
        { nome: 'depósito das pedrinhas', r: [1, 1, 10, 10], piso: PEDRA,
          n: ['sacos-grao', 'sacos-grao', 'caixas-velhas'],
          m: [[4, 5, 'caixas-velhas']] },
        { nome: 'quarto da Galla', r: [12, 1, 20, 10], piso: XADREZ,
          n: ['cama', 'comoda'],
          s: ['bau-remendado'],
          m: [[3, 5, 'mesa']] },
        { nome: 'cozinha', r: [22, 1, 28, 10], piso: LADRILHO,
          n: ['fogao', 'balcao-potes'],
          m: [[2, 5, 'mesa-familia']] },
      ],
      liga: [['oficina dos mosaicos', 'depósito das pedrinhas'], ['oficina dos mosaicos', 'quarto da Galla'], ['quarto da Galla', 'cozinha']],
    },
  ],
});
const CASA_MOSAICISTA = pronta(GALLA, [0, 'quarto da Galla', 'cama'], [0, 'oficina dos mosaicos', 'banco'], [
  GALLA.olhe(GALLA.achar(0, 'oficina dos mosaicos', 'mosaico-golfinho'), 'O golfinho que a Galla está montando para o fundo da natatio, pedrinha por pedrinha. Ela já fez o peixe que nada para o lado contrário dos outros. Diz que foi sem querer. Sorri quando diz.'),
  GALLA.olhe(GALLA.achar(0, 'depósito das pedrinhas', 'sacos-grao'), 'Sacos de pedrinhas separadas por cor: azul do mar, branco de mármore, vermelho de telha. Um saco só tem pedrinhas pretas. "Para os olhos", diz a etiqueta.'),
  GALLA.abre(GALLA.achar(0, 'quarto da Galla', 'bau-remendado'), { titulo: 'O baú da Galla', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Pedrinha dourada', icone: 'pedra', texto: 'Uma tessela de vidro com ouro dentro. A Galla tem só três. Uma está no olho do golfinho; as outras duas esperam um mosaico que valha a pena.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Esboço proibido', icone: 'pagina', texto: 'O desenho de um mosaico que a Galla nunca fez: uma praça cheia de gente, cada uma com um balão de fala diferente. Embaixo: "um dia".' }] },
  ] }),
]);

// ---------------------------------------------------------------- a cozinha das salsichas (a Popília)
const POPILIA = montar({
  id: 'termas-salsichas',
  porta: 5,
  parede: '#e0c8a0',
  paredeEstilo: 'tijolo',
  escadas: [],
  andares: [
    {
      nome: 'a cozinha da Popília',
      w: 30,
      h: 21,
      comodos: [
        { nome: 'cozinha grande', r: [1, 11, 28, 19], piso: LADRILHO, principal: true, alvo: 0.22, mais: ['cesto-legumes', 'pilha-lenha', 'jarra-oleo', 'sacos-farinha', 'barris-vinho', 'anforas-pontudas', 'jarros-oleo', 'cestos-empilhados', 'sacos-grao'],
          n: ['fogao', 'caldeirao-sopa', 2, 'varal-linguicas', 'panelas-penduradas', 3, 'balcao-potes'],
          m: [[6, 4, 'mesa-massa'], [15, 4, 'mesa-comprida'], [15, 5, 'banco-comprido', 'norte']] },
        { nome: 'despensa', r: [1, 1, 9, 9], piso: TERRA,
          n: ['sacos-grao', 'anforas-garum'],
          m: [[4, 4, 'barril']] },
        { nome: 'quarto da Popília', r: [11, 1, 19, 9], piso: TABUA_CLARA,
          n: ['cama', 'comoda'],
          s: ['bau-remendado'],
          m: [[3, 4, 'mesa']] },
        { nome: 'sala', r: [21, 1, 28, 9], piso: MOSAICO_PEIXE,
          n: ['janela-arco', 'larario'],
          m: [[2, 3, 'sofa'], [2, 5, 'mesa']] },
      ],
      liga: [['cozinha grande', 'despensa'], ['cozinha grande', 'quarto da Popília'], ['cozinha grande', 'sala']],
    },
  ],
});
const CASA_SALSICHAS = pronta(POPILIA, [0, 'quarto da Popília', 'cama'], [0, 'cozinha grande', 'banco-comprido'], [
  POPILIA.olhe(POPILIA.achar(0, 'cozinha grande', 'varal-linguicas'), 'Linguiças penduradas, secando na fumaça. A Popília entra nas Termas com o tabuleiro na cabeça gritando "SALSICHA QUENTE!" e todo mundo no vapor fica com fome ao mesmo tempo.'),
  POPILIA.olhe(POPILIA.achar(0, 'cozinha grande', 'mesa-massa'), 'Bolinhos de mel com gergelim, enfileirados. Um tem uma pena desenhada com a ponta da faca. A Popília diz que é para "um freguês especial". Não diz qual.'),
  POPILIA.abre(POPILIA.achar(0, 'quarto da Popília', 'bau-remendado'), { titulo: 'O baú da Popília', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Receita da avó', icone: 'pagina', texto: 'A receita da salsicha, escrita pela avó da Popília: carne, pimenta, cominho, e "um segredo". O segredo está riscado. A Popília sabe de cor.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Moedas do vapor', icone: 'moeda', texto: 'Moedas que caíram dos bolsos dos senadores no caldário. A Popília acha no chão, junta, e no fim do mês dá para as crianças da rua.' }] },
  ] }),
]);

export const PLANTAS_BAIRROS_VIVOS: Record<string, Planta> = {
  'termas-lenha': CASA_LENHA,
  'termas-fornalha': CASA_FORNALHA,
  'termas-toalhas': CASA_TOALHAS,
  'termas-cisterna': CASA_CISTERNA,
  'termas-mosaicista': CASA_MOSAICISTA,
  'termas-salsichas': CASA_SALSICHAS,
};
