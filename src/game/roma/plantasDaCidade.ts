import type { Planta } from './plantas';
import { PLANTAS_FORUM } from './plantasForum';
import { PLANTAS_BAIXADA } from './plantasBaixada';
import { PLANTAS_SUL } from './plantasSul';
import { PLANTAS_APARTAMENTOS } from './plantasApartamentos';
import { PLANTAS_GRANDES_BAIXADA_2 } from './plantasGrandesBaixada2';
import { PLANTAS_GRANDES_FORUM } from './plantasGrandesForum';
import { PLANTAS_GRANDES_SUL } from './plantasGrandesSul';
import { CASA_RELOJOEIRO } from './plantaCasaRelojoeiro';
import { BIBLIOTECA } from './plantaBiblioteca';
import { PLANTAS_GRANDES_BAIXADA_1 } from './plantasGrandesBaixada1';
import { PLANTAS_GRANDES_RIO } from './plantasGrandesRio';
import { PLANTAS_MARGENS } from './plantasMargens';
import { PLANTAS_GRANDES_MAQUINAS } from './plantasGrandesMaquinas';
import { PLANTAS_RECANTOS } from './plantasRecantos';
import { PLANTAS_BAIRROS_D } from './plantasBairrosD';
import { PLANTAS_NORTE } from './plantasNorte';
import { PLANTAS_GRANDES_LESTE } from './plantasGrandesLeste';
import { PLANTAS_DA_HISTORIA } from './plantasDaHistoria';
import { PLANTAS_BAIRROS_VIVOS } from './plantasBairrosVivos';
import { PLANTAS_BAIRROS_C } from './plantasBairrosC';

/**
 * AS PLANTAS DE CADA PRÉDIO (o teste, 07/12/2026): primeiro duas, para o Lucas ver o jeito antes de fazer
 * todas. Uma casa (a que hoje é a Casa do Relojoeiro) e um prédio de andares com recepção (a Hospedaria dos Lutadores).
 * Segunda versão (pedido do Lucas): cômodos bem maiores, parede própria de cada casa, mais móveis e os
 * que abrem de perto (gaveta, baú, estante, despensa). As falas e o que tem dentro são RASCUNHO.
 */

const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c09a68', cor2: '#9a7648' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#8a6440', cor2: '#5e4226' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#e0c8a0' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a9a', cor2: '#d8e4e8' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };

export const PLANTAS: Record<string, Planta> = {
  ...PLANTAS_FORUM,
  ...PLANTAS_BAIXADA,
  ...PLANTAS_SUL,
  ...PLANTAS_RECANTOS,
  // 14/12/2026: as casas novas da Ilha e do Cais dos Armazéns (plantasBairrosD.ts)
  ...PLANTAS_BAIRROS_D,
  ...PLANTAS_NORTE,
  ...PLANTAS_GRANDES_RIO,
  ...PLANTAS_MARGENS,
  ...PLANTAS_GRANDES_MAQUINAS,
  ...PLANTAS_GRANDES_LESTE,
  ...PLANTAS_APARTAMENTOS,
  ...PLANTAS_GRANDES_BAIXADA_1,
  ...PLANTAS_GRANDES_BAIXADA_2,
  ...PLANTAS_GRANDES_FORUM,
  ...PLANTAS_GRANDES_SUL,
  // 14/12/2026: as casas da Rua do Fornalheiro, atrás das Termas (plantasBairrosVivos.ts)
  ...PLANTAS_BAIRROS_VIVOS,
  // 10/12/2026: os lugares da história (o Ludus, a Cúria, o Cofre, o Coliseu, o Observatório...), com as salas dos atos como alas
  ...PLANTAS_DA_HISTORIA,
  // 14/12/2026: os bairros a 10 (o Depósito dos Registros, o Posto da Guarda, as casas novas do Observatório)
  ...PLANTAS_BAIRROS_C,
  // A CASA DO RELOJOEIRO (a da Dona Calpúrnia): o protótipo da casa grande (09/12/2026), com porão e sótão
  // (plantaCasaRelojoeiro.ts). Era a "casa da Lívia"; desde 10/12/2026 a Lívia mora na Biblioteca (quartoDaLivia.ts)
  'casa-calpurnia': CASA_RELOJOEIRO,
  // A GRANDE BIBLIOTECA do Campo de Marte (10/12/2026): de entrar, com a galeria e o porão (plantaBiblioteca.ts)
  biblioteca: BIBLIOTECA,

  // A HOSPEDARIA DOS LUTADORES: embaixo a recepção, o salão de comer, a cozinha e o lavatório; a escada
  // sobe para o corredor dos quartos (cada hóspede deixou o seu jeito no quarto) e, lá em cima, o terraço
  hospedaria: {
    porta: 12,
    escadas: [{ x: 12, y: 2, de: 0, ate: 1 }, { x: 14, y: 2, de: 1, ate: 2 }],
    andares: [
      {
        nome: 'térreo',
        w: 24,
        h: 18,
        parede: '#8a6440',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'recepção', r: [9, 11, 15, 16], piso: MOSAICO, moveis: [[9, 11, 'balcao'], [15, 11, 'chaves-quartos'], [11, 13, 'mesa'], [13, 11, 'banco-espera'], [9, 16, 'malas-viajantes'], [15, 16, 'livro-hospedes'], [9, 15, 'vaso-grande'], [11, 13, 'tapete']] },
          { nome: 'pé da escada', r: [9, 1, 15, 9], piso: PEDRA, moveis: [[10, 1, 'banco-espera'], [15, 1, 'escudo-guarda'], [9, 9, 'bau-viajante'], [15, 9, 'vaso-grande'], [12, 4, 'passadeira', 'leste']] },
          {
            nome: 'salão de comer',
            r: [1, 1, 7, 16],
            piso: TABUA_ESCURA,
            moveis: [[3, 1, 'lareira-taverna'], [4, 7, 'mesa-comprida', 'leste'], [3, 12, 'mesa-comprida', 'leste'], [5, 1, 'barris-taverna'], [3, 7, 'banco-comprido', 'leste'], [2, 12, 'banco-comprido', 'leste'], [5, 7, 'banco-comprido', 'oeste'], [4, 12, 'banco-comprido', 'oeste'], [7, 1, 'anforas-vinho'], [3, 3, 'mesa-comprida', 'leste'], [3, 6, 'banco', 'norte'], [2, 4, 'banco', 'leste'], [5, 10, 'mesa-comprida', 'leste'], [5, 13, 'banco', 'norte'], [5, 9, 'banco'], [3, 6, 'tapete-grande', 'leste']],
          },
          { nome: 'cozinha', r: [17, 1, 22, 9], piso: LADRILHO, moveis: [[19, 1, 'despensa'], [19, 5, 'mesa-massa'], [17, 1, 'fogao'], [19, 6, 'banco', 'norte'], [20, 6, 'banco', 'norte'], [22, 1, 'caldeirao'], [17, 9, 'pilha-lenha'], [22, 9, 'anforas-vinho'], [22, 8, 'sacos-farinha'], [19, 5, 'tapete']] },
          { nome: 'lavatório', r: [17, 11, 22, 16], piso: LADRILHO_AZUL, moveis: [[17, 11, 'espelho-bronze'], [18, 11, 'tanque-lavar'], [19, 13, 'tanque-lavar'], [20, 11, 'bacia-barbeiro'], [21, 11, 'pilha-toalhas'], [22, 11, 'varal-dentro', 'oeste']] },
        ],
        semPorta: [[3, 4]],
      },
      {
        nome: 'os quartos',
        w: 24,
        h: 18,
        parede: '#b06a48',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'corredor', r: [9, 1, 15, 16], piso: TABUA, moveis: [[10, 1, 'banco-espera'], [15, 1, 'banco'], [9, 16, 'vaso-grande'], [12, 7, 'passadeira', 'leste']] },
          { nome: 'quarto do gaulês', r: [1, 1, 7, 4], piso: TABUA_ESCURA, moveis: [[1, 1, 'cama-hospedaria'], [2, 1, 'escudos-parede'], [1, 4, 'bau-viajante'], [3, 1, 'bacia-barbeiro'], [4, 1, 'comoda'], [1, 3, 'tapete', 'sul']] },
          { nome: 'quarto da trácia', r: [1, 6, 7, 10], piso: TERRA, moveis: [[1, 6, 'cama-hospedaria'], [2, 6, 'suporte-lancas'], [3, 6, 'alvo-palha'], [3, 8, 'mesa'], [4, 6, 'comoda'], [3, 9, 'banco', 'norte'], [3, 8, 'esteira']] },
          { nome: 'quarto do velho', r: [1, 12, 7, 16], piso: TABUA, moveis: [[1, 12, 'cama-hospedaria'], [3, 12, 'estante'], [3, 14, 'escrivaninha'], [3, 15, 'banco', 'norte'], [2, 12, 'pilha-rolos'], [3, 14, 'tapete']] },
          { nome: 'quarto do poeta', r: [17, 1, 22, 6], piso: TABUA_CLARA, moveis: [[22, 1, 'cama-hospedaria'], [19, 3, 'mesa-copista'], [19, 4, 'banco', 'norte'], [21, 1, 'penas-escrever'], [20, 1, 'rolos-pergaminho'], [18, 1, 'comoda'], [19, 3, 'tapete-azul']] },
          { nome: 'quarto vazio', r: [17, 8, 22, 16], piso: PEDRA, moveis: [[17, 8, 'cama-hospedaria'], [19, 12, 'mesa'], [19, 13, 'banco', 'norte'], [22, 8, 'bau-remendado'], [19, 8, 'comoda'], [22, 11, 'estante'], [18, 8, 'espelho-bronze'], [21, 8, 'cesto-roupa'], [19, 12, 'tapete']] },
        ],
        semPorta: [[1, 2], [2, 3], [4, 5]],
      },
      {
        nome: 'o terraço',
        w: 24,
        h: 18,
        parede: '#c8c0b0',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'terraço', r: [3, 1, 20, 16], piso: PEDRA, moveis: [[10, 1, 'vasos-mudas'], [11, 1, 'vaso-oliveira'], [13, 1, 'varal-dentro'], [15, 1, 'varal-dentro'], [11, 8, 'mesa-flores'], [11, 9, 'banco', 'norte'], [17, 1, 'pilha-toalhas'], [3, 1, 'vasos-mudas'], [4, 1, 'vasos-mudas'], [5, 10, 'mesa-flores'], [5, 11, 'banco', 'norte'], [6, 11, 'banco', 'norte'], [17, 10, 'mesa-flores'], [17, 11, 'banco', 'norte'], [18, 11, 'banco', 'norte'], [5, 1, 'regador-mudas'], [9, 14, 'mesa-flores'], [9, 15, 'banco', 'norte'], [10, 15, 'banco', 'norte'], [6, 1, 'vaso-oliveira'], [7, 4, 'mesa-flores'], [7, 5, 'banco', 'norte'], [8, 5, 'banco', 'norte'], [18, 1, 'banco-marmore'], [16, 3, 'mesa-flores'], [16, 4, 'banco', 'norte'], [17, 4, 'banco', 'norte'], [7, 1, 'vaso-grande'], [13, 12, 'mesa-flores'], [13, 13, 'banco', 'norte'], [14, 13, 'banco', 'norte'], [8, 1, 'vasos-mudas'], [15, 7, 'mesa-flores'], [15, 8, 'banco', 'norte'], [16, 8, 'banco', 'norte'], [20, 1, 'regador-mudas'], [11, 8, 'esteira']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 17, y: 9 }],
    sentar: [{ andar: 0, x: 3, y: 8 }, { andar: 2, x: 11, y: 9 }],
    olhar: [
      { andar: 0, x: 15, y: 16, texto: 'O livro dos hóspedes. Lutadores de tudo quanto é canto. Uma página tem só uma marca de mão, grande.' },
      { andar: 0, x: 3, y: 7, texto: 'O salão de comer. Na mesa comprida, cada lugar tem um nome riscado na madeira. Alguns foram riscados por cima, de novo, com uma cruz.' },
      { andar: 0, x: 22, y: 1, texto: 'O caldeirão da sopa da hospedaria: tem de tudo e ninguém pergunta o quê. Lutador come duas vezes.' },
      { andar: 1, x: 2, y: 1, texto: 'O quarto do gaulês. Os escudos na parede têm marcas de muitas lutas. Num deles, pintado por dentro, o desenho de uma casa com chaminé.' },
      { andar: 1, x: 2, y: 6, texto: 'O quarto da trácia. As lanças estão em ordem, da menor para a maior.' },
      { andar: 1, x: 2, y: 12, texto: 'O quarto do velho lutador, cheio de rolos. Ele escreve o nome de cada um que conheceu na arena, para ninguém ser esquecido.' },
      { andar: 1, x: 19, y: 3, texto: 'O quarto do poeta. Ele não luta: escreve as lutas dos outros. Na mesa, um verso riscado dez vezes.' },
      { andar: 1, x: 18, y: 9, texto: 'O quarto vazio. A cama está feita há muito tempo. O dono da hospedaria diz que é de alguém que vai voltar. Dá para deitar e descansar.' },
      { andar: 2, x: 12, y: 8, texto: 'Do terraço da hospedaria se vê o Coliseu inteiro, pertinho. De noite, dizem, dá para ouvir a areia da arena chiando no vento.' },
      { andar: 2, x: 17, y: 1, texto: 'Atrás das toalhas, alguém riscou na parede uma contagem: dias, muitos dias. A última marca é uma estrela.', escondida: true },
      {
        andar: 0, x: 14, y: 16, texto: '',
        abrir: { titulo: 'O quadro das chaves', tipo: 'estante', cor: '#6a4a2a', partes: [
          { nome: 'gancho 1', itens: [{ nome: 'Chave grande', icone: 'chave', texto: 'A chave do quarto do gaulês. Tem um nó de corda vermelha.' }] },
          { nome: 'gancho 2', itens: [{ nome: 'Chave fina', icone: 'chave', texto: 'A chave da trácia. Ela pediu para trocar a fechadura duas vezes.' }] },
          { nome: 'gancho 3', itens: [] },
          { nome: 'gancho 4', itens: [{ nome: 'Chave velha', icone: 'chave', texto: 'A chave do quarto vazio, com poeira. Ninguém pega, ninguém tira daqui.' }] },
        ] },
      },
      {
        andar: 0, x: 19, y: 1, texto: '',
        abrir: { titulo: 'A despensa da hospedaria', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Salsichas', icone: 'corda', texto: 'Uma corda de salsichas penduradas. Contadas: o cozinheiro sabe se sumir uma.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Pão duro', icone: 'saco', texto: 'Pão de três dias. Vai para a sopa amanhã.' }, { nome: 'Ovos', icone: 'gota', texto: 'Uma cesta de ovos. Lutador come seis de uma vez.' }] },
          { nome: 'no chão', itens: [{ nome: 'Saco de lentilha', icone: 'saco', texto: 'Um saco de lentilhas maior que uma criança.' }] },
        ] },
      },
      {
        andar: 1, x: 1, y: 4, texto: '',
        abrir: { titulo: 'O baú do gaulês', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Capa de pele', icone: 'capa', texto: 'Uma capa de pele de urso, grande demais para o calor de Roma.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Carta da mãe', icone: 'pagina', texto: 'Uma carta numa língua que ninguém aqui lê. Está dobrada e desdobrada tantas vezes que parece pano.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 6, texto: '',
        abrir: { titulo: 'A cômoda da trácia', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Pedra de afiar', icone: 'pedra', texto: 'A pedra de afiar dela, gasta no meio de tanto uso.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Fitas', icone: 'etiqueta', texto: 'Fitas coloridas para amarrar o cabelo antes da luta. Uma de cada vitória.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Carta', icone: 'pagina', texto: 'Uma carta que ela nunca mandou. Começa com DESCULPA e para no meio.' }] },
        ] },
      },
      {
        andar: 1, x: 3, y: 12, texto: '',
        abrir: { titulo: 'A estante do velho lutador', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Rolo dos nomes', icone: 'pagina', texto: 'O rolo dos nomes. Começa há quarenta anos. O último nome ainda está com a tinta molhada.' }] },
          { nome: 'no meio', itens: [{ nome: 'Livro das lutas', icone: 'livro', texto: 'Cada luta dele numa página, com o nome de quem lutou com ele. Do lado de cada nome, escrito depois: VIVO.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Poema da vitória', icone: 'pagina', texto: 'Um poema que um menino escreveu para ele depois da última vitória. Tem uma folha de louro seca guardada dentro.' }] },
        ] },
      },
      {
        andar: 1, x: 22, y: 8, texto: '',
        abrir: { titulo: 'O baú do quarto vazio', tipo: 'bau', cor: '#5a4030', partes: [
          { nome: 'em cima', itens: [{ nome: 'Túnica dobrada', icone: 'capa', texto: 'Uma túnica de criança, pequena. Bem dobrada, como se alguém fosse usar amanhã.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Estrela de bronze', icone: 'estrela', texto: 'Uma estrela de bronze com um furo para pendurar. É igual às estrelas riscadas pela cidade.' }] },
        ] },
      },
    ],
  },
};
