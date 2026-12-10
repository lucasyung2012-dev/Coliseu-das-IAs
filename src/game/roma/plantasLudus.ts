import type { Planta } from './plantas';

/**
 * O LUDUS POR DENTRO (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios, edifícios"). Cada prédio do
 * Ludus ganha a planta inteira, do tamanho das outras casas grandes (ver plantasDaHistoria.ts). As salas dos
 * atos (as celas onde os três se conheceram e a forja do Taurino) continuam iguais, como alas. As falas e o que
 * tem dentro dos móveis são RASCUNHO para o Lucas reescrever.
 */

const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#8a6440', cor2: '#5e4226' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c09a68', cor2: '#9a7648' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#e0c8a0' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a9a', cor2: '#d8e4e8' };
const PEDRA = { tipo: 'pedra' as const, cor: '#8a8478', cor2: '#6a645a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#5a564e', cor2: '#3e3a34' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const AREIA = { tipo: 'terra' as const, cor: '#c8b080', cor2: '#a8905e' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };

export const PLANTAS_LUDUS: Record<string, Planta> = {
  // AS CELAS VELHAS: a sala do carcereiro (que hoje ninguém tranca), o corredor comprido com a porta das CELAS
  // (a sala dos atos, onde os três se conheceram, igualzinha), o depósito das correntes velhas, a sala das
  // lembranças, a sala de guarda e o lavatório. Em cima: a sala dos nomes, o quarto do vigia, as armas velhas e
  // a enfermaria velha.
  celas: {
    porta: 15,
    parede: '#8a8478',
    paredeEstilo: 'pedra',
    escadas: [{ x: 30, y: 12, de: 0, ate: 1, tipo: 'escada-pedra' }],
    alas: [{ sala: 'celas', andar: 0, x: 15, y: 11, rotulo: 'AS CELAS' }],
    andares: [
      {
        nome: 'térreo',
        w: 32,
        h: 26,
        larguraDasPortas: 2,
        portasPrincipais: [0, 1],
        larguraPrincipal: 3,
        semPorta: [[0, 4], [0, 5]],
        comodos: [
          {
            nome: 'sala do carcereiro',
            r: [10, 16, 21, 24],
            piso: PEDRA,
            moveis: [
              [10, 16, 'chaves-quartos'], [12, 16, 'arquivo-gaveteiro'], [18, 16, 'estante'], [21, 16, 'vaso-grande'],
              [10, 19, 'banco-espera', 'leste'], [21, 19, 'escudo-guarda'], [21, 20, 'suporte-armas'],
              [13, 20, 'braseiro'], [17, 20, 'mesa-registro'], [17, 21, 'cadeira', 'norte'],
              [10, 24, 'balde-agua'], [12, 24, 'pilha-lenha'], [19, 24, 'lanterna-fossor'], [21, 24, 'barril'],
              [14, 21, 'tapete'],
            ],
          },
          {
            nome: 'corredor das celas',
            r: [1, 12, 30, 14],
            piso: PEDRA_ESCURA,
            moveis: [[1, 12, 'vaso-grande'], [9, 12, 'lamparina-pendurada'], [21, 12, 'lamparina-pendurada'], [1, 14, 'balde-agua'], [10, 14, 'banco-espera', 'norte'], [20, 14, 'afresco'], [6, 13, 'passadeira']],
          },
          {
            nome: 'depósito das correntes',
            r: [1, 1, 8, 10],
            piso: TERRA,
            moveis: [
              [1, 1, 'pilha-sucata'], [3, 1, 'ferramentas-parede'], [5, 1, 'caixas-velhas'], [6, 1, 'caixas-velhas'], [8, 1, 'barril'],
              [1, 4, 'bau-pecas', 'leste'], [1, 7, 'rodas-empilhadas'], [4, 5, 'mesa-oficina'], [4, 6, 'banco', 'norte'], [8, 5, 'bigorna'], [8, 8, 'escora-viga'],
              [1, 10, 'balde-piche'], [7, 10, 'lanterna-fossor'],
            ],
          },
          {
            nome: 'sala das lembranças',
            r: [23, 1, 30, 10],
            piso: MOSAICO,
            parede: '#d8ccb8',
            paredeEstilo: 'reboco',
            moveis: [
              [23, 1, 'estante-tabuinhas'], [26, 1, 'relevo-na-parede'], [28, 1, 'pedestal'], [30, 1, 'vaso-girassol'],
              [23, 5, 'banco-marmore', 'leste'], [30, 4, 'estante', 'oeste'], [26, 5, 'mesa-leitura'], [26, 6, 'banco', 'norte'],
              [30, 8, 'lamparina-votiva'], [23, 10, 'caixa-lembrancas'], [30, 10, 'velas-chao'],
              [27, 8, 'tapete'],
            ],
          },
          {
            nome: 'sala de guarda',
            r: [1, 16, 8, 24],
            piso: TABUA_ESCURA,
            moveis: [
              [1, 16, 'suporte-armas'], [6, 16, 'escudo-na-parede'], [8, 16, 'barril'], [1, 19, 'catre-guarda', 'leste'],
              [4, 20, 'mesa-dados'], [4, 21, 'banco', 'norte'], [5, 21, 'banco', 'norte'], [8, 20, 'tocheiro'],
              [1, 24, 'balde-agua-guarda'], [4, 24, 'bau-remendado'], [8, 24, 'escudo-guarda'],
            ],
          },
          {
            nome: 'lavatório',
            r: [23, 16, 30, 24],
            piso: LADRILHO_AZUL,
            parede: '#dce4e4',
            paredeEstilo: 'azulejo',
            moveis: [
              [23, 16, 'latrina'], [28, 16, 'espelho-bronze'], [30, 16, 'pilha-toalhas'], [30, 19, 'tanque-lavar', 'oeste'], [23, 20, 'ganchos-toalha', 'leste'],
              [26, 20, 'banco-banho'], [23, 24, 'balde-agua'], [25, 24, 'cesto-roupa'], [30, 24, 'bacia-barbeiro'],
            ],
          },
        ],
      },
      {
        nome: 'o andar de cima',
        w: 32,
        h: 26,
        parede: '#a89c88',
        larguraDasPortas: 2,
        portasPrincipais: [0],
        larguraPrincipal: 3,
        semPorta: [[2, 3]],
        comodos: [
          {
            nome: 'corredor de cima',
            r: [28, 1, 30, 24],
            piso: TABUA,
            moveis: [[28, 1, 'vaso-grande'], [30, 1, 'barril'], [30, 6, 'lamparina-pendurada', 'oeste'], [28, 11, 'afresco', 'leste'], [28, 23, 'banco-espera', 'leste'], [30, 24, 'vaso-grande'], [29, 15, 'passadeira', 'leste']],
          },
          {
            nome: 'sala dos nomes',
            r: [1, 1, 12, 10],
            piso: TABUA_CLARA,
            moveis: [
              [1, 1, 'estante-alta'], [4, 1, 'lista-na-parede'], [5, 1, 'lista-na-parede'], [7, 1, 'relevo-na-parede'], [9, 1, 'estante-tabuinhas'], [12, 1, 'castical'],
              [1, 4, 'estante', 'leste'], [1, 8, 'caixote-livros'], [5, 5, 'mesa-copista'], [5, 6, 'banco', 'norte'], [9, 7, 'mesa-leitura'], [9, 8, 'cadeira', 'norte'],
              [12, 9, 'pilha-rolos'], [1, 10, 'vaso-grande'], [3, 10, 'lamparina-copista'],
            ],
          },
          {
            nome: 'quarto do vigia',
            r: [1, 12, 12, 24],
            piso: TABUA,
            parede: '#e0d0b0',
            paredeEstilo: 'reboco',
            moveis: [
              [1, 12, 'cama'], [2, 12, 'comoda'], [4, 12, 'janela-arco'], [10, 12, 'vaso-girassol'], [12, 12, 'estante', 'oeste'],
              [1, 16, 'bau-viajante', 'leste'], [12, 16, 'afresco', 'oeste'], [1, 20, 'cesto-roupa'], [3, 21, 'cesto-penas'],
              [5, 18, 'mesa'], [5, 19, 'cadeira', 'norte'], [10, 21, 'cadeira-balanco'], [12, 22, 'estante-tabuinhas', 'oeste'],
              [1, 24, 'balde-agua'], [3, 24, 'pilha-toalhas'], [6, 24, 'espelho-bronze'], [8, 24, 'banco-espera', 'norte'], [12, 24, 'braseiro'],
              [8, 17, 'tapete'],
            ],
          },
          {
            nome: 'sala das armas velhas',
            r: [14, 1, 26, 12],
            piso: PEDRA,
            moveis: [
              [14, 1, 'suporte-armas'], [15, 1, 'suporte-armas'], [17, 1, 'escudo-na-parede'], [18, 1, 'escudo-na-parede'], [20, 1, 'manequim-armadura'], [21, 1, 'manequim-armadura'],
              [23, 1, 'arcos-na-parede'], [24, 1, 'aljavas-na-parede'], [26, 1, 'barril'], [14, 3, 'estandarte'], [26, 3, 'escudo-guarda'],
              [18, 6, 'mesa-flechas'], [18, 7, 'banco', 'norte'], [22, 6, 'amolador'], [17, 9, 'boneco-corda'], [22, 9, 'mesa-oficina'],
              [14, 9, 'bau-pecas', 'leste'], [26, 10, 'lancas-posto'], [14, 12, 'pesos-pedra'], [16, 12, 'pesos-pedra'], [24, 12, 'rodas-empilhadas'], [26, 12, 'vaso-grande'],
              [16, 4, 'tapete-grande'],
            ],
          },
          {
            nome: 'enfermaria velha',
            r: [14, 14, 26, 24],
            piso: LADRILHO,
            moveis: [
              [16, 14, 'leito-cura'], [18, 14, 'leito-cura'], [23, 14, 'leito-cura'], [25, 14, 'leito-cura'],
              [14, 16, 'ervas-penduradas', 'leste'], [14, 22, 'bau-viajante', 'leste'], [19, 19, 'mesa'], [19, 20, 'banco', 'norte'], [23, 19, 'leito-cura'],
              [14, 24, 'prateleira-unguentos', 'norte'], [17, 24, 'frascos-remedio'], [19, 24, 'bacia-curas'], [22, 24, 'cesto-ervas'], [26, 22, 'pilao-ervas'], [26, 24, 'vaso-grande'],
            ],
          },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 13 }],
    sentar: [{ andar: 0, x: 10, y: 20 }],
    olhar: [
      { andar: 0, x: 17, y: 19, texto: 'O livro do carcereiro. A última página diz: "três novos: um que lê, um que pesca, um que olha o céu". Riscado por cima, com outra letra: "três amigos".' },
      { andar: 0, x: 4, y: 4, texto: 'As correntes velhas do Ludus, todas abertas. O Brutus mandou nunca mais fechar nenhuma. Agora servem para pendurar panela.' },
      { andar: 0, x: 26, y: 4, texto: 'Na sala das lembranças, uma tabuinha para cada um que passou pelas celas. As mais novas têm três nomes juntos, escritos pela mesma mão.' },
      { andar: 1, x: 5, y: 4, texto: 'A parede dos nomes: quem entrou no Ludus preso e saiu livre. A lista começa com o Brutus e o Pólux, um do lado do outro.' },
      { andar: 1, x: 20, y: 6, texto: 'As armas de antes do Brutus: pesadas, feias e sem fio. Ele guarda para lembrar de como NÃO se treina ninguém.' },
      { andar: 1, x: 21, y: 19, texto: 'A enfermaria velha, de quando a Gala ainda não existia. Na parede, uma lista de remédios. Metade é chá. A outra metade também.' },
      {
        andar: 0, x: 23, y: 10, texto: '',
        abrir: { titulo: 'A caixa das lembranças', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Pedaço de rede', icone: 'corda', texto: 'Um pedaço de rede de pesca, do tamanho de uma mão. Tem um nó que só o Octavius sabe dar.' }] },
          { nome: 'no meio', itens: [{ nome: 'Página arrancada', icone: 'pagina', texto: 'Uma página de livro, dobrada em quatro. Alguém sublinhou uma frase só: "quem pergunta, já começou a sair".' }] },
          { nome: 'no fundo', itens: [{ nome: 'Caco de vidro', icone: 'estrela', texto: 'Um caco de vidro redondo, polido, que alguém usou de lente. Ainda dá para ver uma estrela por ele.' }] },
        ] },
      },
    ],
  },
};
