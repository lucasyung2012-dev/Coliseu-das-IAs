import { DETALHES } from './detalhes';
import { DENTRO_MARGENS, OLHAR_MARGENS, PISOS_MARGENS } from './margens';
import { DENTRO_TIBRE, OLHAR_TIBRE, PISOS_TIBRE } from './tibre';
import { DENTRO_AQUEDUTO, OLHAR_AQUEDUTO, PISOS_AQUEDUTO } from './aqueduto';
import { DENTRO_OBSERVATORIO, OLHAR_OBSERVATORIO, PISOS_OBSERVATORIO } from './observatorio';
import { DENTRO_CAMPO, OLHAR_CAMPO, PISOS_CAMPO } from './campoMarte';
import { DENTRO_APIA, OLHAR_APIA, PISOS_APIA } from './viaApia';
import { DENTRO_TERMAS, OLHAR_TERMAS, PISOS_TERMAS } from './termas';
import { DENTRO_MAQUINAS, OLHAR_MAQUINAS, PISOS_MAQUINAS } from './maquinas';
import { DENTRO_CAMPO_NORTE, OLHAR_CAMPO_NORTE, PISOS_CAMPO_NORTE } from './campoNorte';
import { DENTRO_APIA_NOVA, OLHAR_APIA_NOVA, PISOS_APIA_NOVA } from './apiaNova';
import { DENTRO_PALATINO, OLHAR_PALATINO, PISOS_PALATINO } from './palatino';
import { baseDe, type CoisaRoma, type Descanso, type Predio, type Roma, type TipoMovel } from './romaNova';

/**
 * DENTRO DE TODOS OS PRÉDIOS (05/12/2026, o Lucas: "mais detalhes fora e dentro de todos os edifícios").
 * Quase todo prédio agora abre: entra pela porta, o telhado some e dá para ver dentro. Cada um tem o seu
 * chão e os seus móveis (quase nenhum móvel se repete de um prédio para o outro) e uma coisa para olhar.
 *
 * Continuam trancados só os quatro em que a porta fechada é a história: a livraria (o Censor fechou), a
 * Ínsula Escura (levaram todo mundo), a Ínsula Rachada (vai cair) e a escola (fechada por ensinar a
 * perguntar). Esses mantêm o motivo escrito.
 *
 * As posições dos móveis são contadas a partir do canto de dentro (o primeiro quadradinho depois da
 * parede de cima e da parede da esquerda). A coluna da porta fica sempre livre.
 */

// (06/12/2026: a livraria do Hermes, as duas ínsulas e a escola também abriram: dá para entrar em todos)
export const TRANCADOS = new Set<string>([]);

/** As portas com a lanterna de bronze do lado (acesa de noite). As outras têm só a soleira. */
export const COM_LANTERNA = new Set(['concordia', 'senado', 'basilica', 'vinhos', 'taverna', 'cofre', 'lamparinas', 'padaria', 'termopolio', 'banhos', 'casa-calpurnia', 'oficina-fio', 'coliseu', 'hospedaria', 'refeitorio']);

/** O chão de dentro de cada prédio: o tipo e as cores (nenhum repete o par). */
export type TipoPiso = 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha' | 'grama' | 'caminho';
export interface Piso {
  tipo: TipoPiso;
  cor: string;
  cor2: string;
}
export const PISOS: Record<string, Piso> = {
  concordia: { tipo: 'marmore', cor: '#ece4d4', cor2: '#d8cfbc' },
  basilica: { tipo: 'xadrez', cor: '#e4dccb', cor2: '#8a7a6a' },
  vinhos: { tipo: 'tabuas', cor: '#7a5030', cor2: '#5a3418' },
  livreiro: { tipo: 'tabuas', cor: '#5a4a3e', cor2: '#2e241c' },
  'insula-escura': { tipo: 'terra', cor: '#4a4038', cor2: '#2a241e' },
  'insula-rachada': { tipo: 'pedra', cor: '#8a7462', cor2: '#5a4434' },
  escola: { tipo: 'ladrilho', cor: '#c8b48e', cor2: '#8e6e4a' },
  taverna: { tipo: 'tabuas', cor: '#6a4428', cor2: '#3e2614' },
  'casa-calpurnia': { tipo: 'tabuas', cor: '#a07a50', cor2: '#7a5a34' },
  'oficina-fio': { tipo: 'pedra', cor: '#7a7468', cor2: '#5a554c' },
  lamparinas: { tipo: 'ladrilho', cor: '#b8683a', cor2: '#a05a32' },
  perfumista: { tipo: 'mosaico', cor: '#eadcd0', cor2: '#7a3a8a' },
  bronze: { tipo: 'terra', cor: '#4a3e34', cor2: '#2e2620' },
  escriba: { tipo: 'tabuas', cor: '#c8a878', cor2: '#a08050' },
  tinturaria: { tipo: 'pedra', cor: '#8a8a94', cor2: '#3a4aa4' },
  vesta: { tipo: 'mosaico', cor: '#f0e8d8', cor2: '#c8a040' },
  'insula-pombos': { tipo: 'terra', cor: '#7a6448', cor2: '#e8e4dc' },
  lavanderia: { tipo: 'pedra', cor: '#9aa4a8', cor2: '#6a7a80' },
  sapataria: { tipo: 'tabuas', cor: '#8a5a34', cor2: '#c88a4a' },
  ferraria: { tipo: 'terra', cor: '#3a302a', cor2: '#e8762a' },
  'insula-flores': { tipo: 'ladrilho', cor: '#d8a070', cor2: '#c8604a' },
  padaria: { tipo: 'ladrilho', cor: '#c89a6a', cor2: '#f0e8d8' },
  oleiro: { tipo: 'terra', cor: '#9a6a44', cor2: '#b87a4a' },
  barbeiro: { tipo: 'xadrez', cor: '#e6d6b8', cor2: '#5a3a2a' },
  banhos: { tipo: 'mosaico', cor: '#c8d8e0', cor2: '#3a7a9a' },
  'insula-remendada': { tipo: 'tabuas', cor: '#6e5a44', cor2: '#9a6a3a' },
  tecelao: { tipo: 'palha', cor: '#c8b070', cor2: '#a8904a' },
  pombal: { tipo: 'palha', cor: '#b8a060', cor2: '#e8e4dc' },
  termopolio: { tipo: 'ladrilho', cor: '#a65a3a', cor2: '#e0c49a' },
  ervanaria: { tipo: 'terra', cor: '#6a5a3a', cor2: '#4a7a34' },
  'insula-varais': { tipo: 'xadrez', cor: '#c8b08a', cor2: '#9a5040' },
  carpintaria: { tipo: 'tabuas', cor: '#b08048', cor2: '#d8b878' },
  estabulo: { tipo: 'palha', cor: '#d8b848', cor2: '#7a5a3a' },
  // o Coliseu e o Ludus (Lote 4)
  lembrancas: { tipo: 'ladrilho', cor: '#e0b070', cor2: '#a4523a' },
  apostas: { tipo: 'xadrez', cor: '#3a4a3a', cor2: '#c8b898' },
  'casa-arauto': { tipo: 'tabuas', cor: '#8a3a4a', cor2: '#5a2430' },
  almofadas: { tipo: 'palha', cor: '#e8c890', cor2: '#c86a4a' },
  hospedaria: { tipo: 'tabuas', cor: '#9a7048', cor2: '#6a4a2a' },
  refeitorio: { tipo: 'terra', cor: '#8a6a4a', cor2: '#6a4a30' },
  enfermaria: { tipo: 'ladrilho', cor: '#ece4d4', cor2: '#8aa48a' },
  armaria: { tipo: 'pedra', cor: '#5a5650', cor2: '#3a3834' },
  'sala-brutus': { tipo: 'mosaico', cor: '#c8a880', cor2: '#7a3a2a' },
  'forja-ludus': { tipo: 'terra', cor: '#2a2420', cor2: '#c8501a' },
  trofeus: { tipo: 'marmore', cor: '#e8dcc0', cor2: '#c8a040' },
  'quarto-cassius': { tipo: 'tabuas', cor: '#a07a50', cor2: '#7a5434' },
  'quarto-octavius': { tipo: 'tabuas', cor: '#8a7a64', cor2: '#5a6a6a' },
  'quarto-helios': { tipo: 'ladrilho', cor: '#e8dcb8', cor2: '#b88a2a' },
  'salao-escuro': { tipo: 'pedra', cor: '#3a3640', cor2: '#24222a' },
  'sala-batalhas': { tipo: 'mosaico', cor: '#e8e0e8', cor2: '#4a3a5a' },
  ...PISOS_PALATINO,
  ...PISOS_TERMAS,
  ...PISOS_MAQUINAS,
  ...PISOS_APIA_NOVA,
  ...PISOS_CAMPO_NORTE,
  ...PISOS_APIA,
  ...PISOS_CAMPO,
  ...PISOS_OBSERVATORIO,
  ...PISOS_AQUEDUTO,
  ...PISOS_TIBRE,
  ...PISOS_MARGENS,
};

type Lugar = [dx: number, dy: number, tipo: TipoMovel];

/** Os móveis de cada prédio aberto (os do Fórum e da Subura que não tinham nada dentro). */
const DENTRO: Record<string, Lugar[]> = {
  lamparinas: [[0, 0, 'estante-lamparinas'], [3, 0, 'estante-lamparinas'], [3, 3, 'mesa-pavio'], [0, 4, 'jarra-oleo'], [3, 6, 'jarra-oleo']],
  perfumista: [[0, 0, 'prateleira-frascos'], [1, 0, 'prateleira-frascos'], [4, 0, 'alambique'], [4, 2, 'cesto-flores'], [0, 3, 'cesto-flores']],
  bronze: [[3, 0, 'forno-fundicao'], [0, 0, 'molde-censor'], [3, 2, 'cadinho'], [0, 3, 'lingotes']],
  escriba: [[0, 0, 'mesa-copista'], [2, 0, 'mesa-copista'], [0, 2, 'pilha-rolos'], [2, 3, 'pilha-rolos']],
  tinturaria: [[0, 0, 'tina-azul'], [2, 0, 'tina-vermelha'], [0, 2, 'tina-amarela'], [2, 2, 'panos-secando']],
  vesta: [[1, 0, 'fogo-sagrado'], [0, 0, 'jarro-sagrado'], [3, 0, 'jarro-sagrado'], [3, 2, 'banquinho-vestal']],
  'insula-pombos': [[0, 0, 'escada-interna'], [4, 0, 'gaiola-pombos'], [5, 0, 'gaiola-pombos'], [0, 3, 'cama-palha'], [5, 3, 'nichos-cartas']],
  lavanderia: [[3, 0, 'tanque-lavar'], [4, 0, 'tanque-lavar'], [0, 0, 'prensa-roupa'], [3, 2, 'cesto-roupa'], [4, 3, 'cesto-roupa']],
  sapataria: [[0, 0, 'banco-sapateiro'], [3, 0, 'forma-sandalias'], [3, 1, 'forma-sandalias'], [3, 3, 'couro-rolos']],
  ferraria: [[3, 0, 'forja'], [4, 0, 'forja'], [3, 2, 'bigorna'], [0, 0, 'ferramentas-parede'], [4, 3, 'balde-tempera']],
  'insula-flores': [[0, 0, 'escada-flores'], [4, 0, 'mesa-flores'], [5, 0, 'vaso-grande'], [5, 3, 'cama-florida'], [0, 3, 'vaso-grande']],
  padaria: [[0, 0, 'forno-pao'], [1, 0, 'forno-pao'], [4, 0, 'mo-grao'], [4, 2, 'mesa-massa'], [0, 3, 'sacos-farinha']],
  oleiro: [[0, 0, 'prateleira-vasos'], [1, 0, 'prateleira-vasos'], [4, 1, 'roda-oleiro'], [0, 3, 'monte-argila'], [4, 3, 'vasos-secando']],
  barbeiro: [[3, 0, 'espelho-bronze'], [3, 1, 'cadeira-barbeiro'], [0, 0, 'bacia-barbeiro'], [0, 3, 'banco-espera']],
  banhos: [[3, 0, 'piscina'], [4, 0, 'piscina'], [5, 0, 'piscina'], [3, 1, 'piscina'], [4, 1, 'piscina'], [5, 1, 'piscina'], [0, 0, 'banco-banho'], [0, 3, 'pilha-toalhas'], [5, 3, 'braseiro']],
  'insula-remendada': [[0, 0, 'beliche'], [1, 0, 'beliche'], [5, 0, 'fogareiro'], [4, 0, 'escada-remendada'], [5, 3, 'bau-remendado']],
  tecelao: [[2, 0, 'tear'], [3, 0, 'tear'], [3, 2, 'novelos'], [0, 0, 'roca'], [0, 3, 'novelos']],
  pombal: [[0, 0, 'ninhos-pombo'], [2, 0, 'ninhos-pombo'], [3, 0, 'ninhos-pombo'], [3, 2, 'mesa-bilhetes'], [0, 3, 'saco-milho']],
  termopolio: [[0, 0, 'fogao'], [1, 0, 'fogao'], [5, 0, 'anforas-vinho'], [5, 1, 'anforas-vinho'], [0, 2, 'balcao-potes'], [1, 2, 'balcao-potes'], [5, 3, 'pilha-lenha']],
  ervanaria: [[0, 0, 'ervas-penduradas'], [1, 0, 'ervas-penduradas'], [4, 0, 'potes-ervas'], [4, 2, 'pilao'], [0, 3, 'cesto-ervas']],
  'insula-varais': [[0, 0, 'tanque-agua'], [5, 0, 'cama-crianca'], [6, 0, 'cama-crianca'], [0, 3, 'mesa-familia'], [6, 3, 'cesto-brinquedos']],
  carpintaria: [[0, 0, 'tabuas-empilhadas'], [4, 0, 'bancada-serra'], [4, 1, 'bancada-serra'], [0, 3, 'banco-porta-velha'], [4, 3, 'serragem']],
  estabulo: [[0, 0, 'baia-mula'], [1, 0, 'baia-mula'], [4, 0, 'feno'], [4, 1, 'feno'], [0, 3, 'cocho'], [4, 3, 'sela']],
  // o Coliseu e o Ludus (Lote 4)
  // os quatro que eram trancados (06/12/2026)
  livreiro: [[0, 0, 'estante-hermes'], [1, 0, 'estante-hermes'], [4, 0, 'caixote-livros'], [4, 2, 'balcao-hermes'], [0, 3, 'livros-chao']],
  'insula-escura': [[0, 0, 'cama-abandonada'], [1, 0, 'berco-vazio'], [5, 0, 'cortina-rasgada'], [6, 0, 'mesa-pratos']],
  'insula-rachada': [[0, 0, 'escora-viga'], [5, 0, 'beliche-rachado'], [0, 3, 'reboco-caido'], [5, 3, 'balde-rachada']],
  escola: [[0, 0, 'lousa-lino'], [5, 0, 'mesa-mestre'], [4, 2, 'bancos-escola'], [5, 2, 'bancos-escola'], [0, 3, 'abaco-escola']],
  lembrancas: [[0, 0, 'prateleira-miniaturas'], [1, 0, 'prateleira-miniaturas'], [4, 0, 'mesa-pintura'], [4, 2, 'cesto-estrelas']],
  apostas: [[0, 0, 'lousa-apostas'], [3, 0, 'mesa-apostas'], [3, 2, 'cofrinho']],
  'casa-arauto': [[0, 0, 'pulpito'], [3, 0, 'cortina-ensaio'], [3, 2, 'cama-arauto']],
  almofadas: [[0, 0, 'pilha-almofadas'], [3, 0, 'pilha-almofadas'], [3, 2, 'toldos-enrolados']],
  hospedaria: [[0, 0, 'cama-hospedaria'], [1, 0, 'cama-hospedaria'], [6, 0, 'cama-hospedaria'], [7, 0, 'cama-hospedaria'], [5, 2, 'livro-hospedes'], [0, 2, 'bau-viajante']],
  refeitorio: [[0, 0, 'caldeirao'], [3, 0, 'mesa-comprida'], [4, 0, 'mesa-comprida'], [3, 1, 'banco-comprido']],
  enfermaria: [[0, 0, 'maca'], [2, 0, 'maca'], [2, 2, 'prateleira-unguentos']],
  armaria: [[0, 0, 'suporte-armas'], [2, 0, 'escudos-parede'], [3, 0, 'escudos-parede'], [3, 2, 'manequim-armadura']],
  'sala-brutus': [[0, 0, 'cama-grande'], [1, 0, 'cama-grande'], [7, 0, 'bau-brutus'], [8, 0, 'estatua-polux'], [2, 2, 'mesa-mapa'], [7, 2, 'pesos-pedra'], [11, 0, 'braco-bronze'], [12, 2, 'anotacoes-brutus']],
  'quarto-cassius': [[0, 0, 'cama-cassius'], [2, 0, 'bacia-cassius'], [4, 0, 'estante-cassius'], [5, 0, 'estante-cassius'], [7, 0, 'suporte-escudo'], [7, 2, 'bau-cassius']],
  'quarto-octavius': [[0, 0, 'cama-octavius'], [3, 0, 'mesa-mapas-octavius'], [6, 0, 'rede-octavius'], [7, 0, 'rede-octavius'], [0, 2, 'remos-octavius'], [7, 3, 'bau-octavius']],
  'quarto-helios': [[7, 0, 'cama-helios'], [0, 0, 'luneta-helios'], [3, 0, 'ceu-helios'], [4, 0, 'ceu-helios'], [0, 3, 'vaso-girassol'], [5, 0, 'bau-helios']],
  'salao-escuro': [[0, 0, 'tocha-salao'], [4, 0, 'tocha-salao'], [2, 0, 'guarda-sombra'], [0, 2, 'guarda-sombra'], [4, 2, 'venda-olhos']],
  // os dezesseis pedestais (com pano em cima até o chefão ser vencido: vitoriasLudus.ts troca pelo troféu)
  trofeus: [[0, 0, 'pedestal'], [1, 0, 'pedestal'], [2, 0, 'pedestal'], [3, 0, 'pedestal'], [5, 0, 'pedestal'], [6, 0, 'pedestal'], [7, 0, 'pedestal'], [8, 0, 'pedestal'], [0, 2, 'pedestal'], [1, 2, 'pedestal'], [2, 2, 'pedestal'], [3, 2, 'pedestal'], [6, 2, 'pedestal'], [7, 2, 'pedestal'], [8, 2, 'pedestal'], [9, 2, 'pedestal'], [9, 0, 'estandarte']],
  // os dezesseis mosaicos no chão (cobertos de pano até o chefão ser vencido)
  'sala-batalhas': [[0, 0, 'mosaico-pano'], [1, 0, 'mosaico-pano'], [2, 0, 'mosaico-pano'], [3, 0, 'mosaico-pano'], [4, 0, 'mosaico-pano'], [7, 0, 'mosaico-pano'], [8, 0, 'mosaico-pano'], [9, 0, 'mosaico-pano'], [10, 0, 'mosaico-pano'], [11, 0, 'mosaico-pano'], [0, 2, 'mosaico-pano'], [2, 2, 'mosaico-pano'], [4, 2, 'mosaico-pano'], [7, 2, 'mosaico-pano'], [9, 2, 'mosaico-pano'], [11, 2, 'mosaico-pano']],
  ...DENTRO_PALATINO,
  ...DENTRO_TERMAS,
  ...DENTRO_MAQUINAS,
  ...DENTRO_APIA_NOVA,
  ...DENTRO_CAMPO_NORTE,
  ...DENTRO_APIA,
  ...DENTRO_CAMPO,
  ...DENTRO_OBSERVATORIO,
  ...DENTRO_AQUEDUTO,
  ...DENTRO_TIBRE,
  ...DENTRO_MARGENS,
};

/** O que olhar dentro de cada prédio aberto (rascunho: o Lucas reescreve). [dx, dy, texto] */
export const OLHAR: Record<string, [number, number, string]> = {
  livreiro: [4, 2, 'Na mesa do Hermes, um livro aberto que a Lei esqueceu de levar. Na margem, a letra dele: "quando queimarem o último, eu ainda sei de cor".'],
  'insula-escura': [6, 0, 'Quatro pratos ainda na mesa, como se a família tivesse saído no meio do jantar. Na parede, riscado com carvão: "fomos para onde a Lei não olha".'],
  'insula-rachada': [0, 0, 'A rachadura corre a parede inteira, do chão até o teto. Alguém escreveu do lado dela, bem pequeno, a data de cada vez que ela cresceu.'],
  escola: [0, 0, 'A lousa ainda escrita: "Por que o céu é azul?". Embaixo, com letra de criança, um monte de respostas. A última diz: "porque alguém perguntou".'],
  lamparinas: [3, 3, 'Pavios de todos os tamanhos e um bilhete: "a lamparina grande é para quem precisa ler escondido".'],
  perfumista: [4, 0, 'O alambique borbulha devagar. Cheira a rosa, a jasmim e, bem no fundo, a coragem.'],
  bronze: [0, 0, 'O molde de um Censor de bronze. Alguém riscou por dentro, onde ninguém vê: "ele também tem medo".'],
  escriba: [0, 0, 'Cópias e mais cópias da mesma Lei. Na margem de uma, bem pequeno, alguém desenhou um passarinho.'],
  tinturaria: [2, 0, 'A tina vermelha. A cor é tão forte que mancha até o vapor.'],
  vesta: [1, 0, 'O fogo de Vesta. Dizem que, enquanto ele queimar, Roma não esquece quem ela era.'],
  'insula-pombos': [5, 3, 'As caixinhas de recado dos moradores. Numa delas, um bilhete sem nome: "obrigado pela sopa".'],
  lavanderia: [0, 0, 'A prensa de roupa. Rufina guarda embaixo dela as moedas que acha nos bolsos e devolve todo sábado.'],
  sapataria: [3, 0, 'Sandálias do mesmo modelo, em vinte cores. Uma é de duas cores, uma de cada pé. É a preferida do Tito.'],
  ferraria: [3, 2, 'Na bigorna, um olho de ferro pela metade. Do lado, uma rosa de ferro inteira, bem mais caprichada.'],
  'insula-flores': [4, 0, 'Mudas em potes de tudo quanto é coisa: caneco, sandália velha, até um capacete de guarda.'],
  padaria: [4, 0, 'O moinho de pedra. Gira pesado, e o padeiro cantarola junto para não dormir de madrugada.'],
  oleiro: [4, 1, 'A roda do oleiro ainda gira um pouco. Em cima, um vaso torto. Do lado, o gato, com cara de culpado.'],
  barbeiro: [3, 0, 'O espelho de bronze polido. Você se vê meio dourado, meio torto, e bem mais cansado do que achava.'],
  banhos: [4, 1, 'A água quente sobe vapor. No fundo da piscina, alguém desenhou um peixe com cara de senador.'],
  'insula-remendada': [5, 3, 'Um baú feito de três baús. Em cima, um recado: "quem consertar a porta ganha bolo".'],
  tecelao: [2, 0, 'O tear com um pano pela metade. O desenho é um mapa: as ruas da Baixada, ponto por ponto.'],
  pombal: [3, 2, 'Bilhetinhos enrolados para amarrar nos pombos. Um diz só: "o Coliseu ainda canta".'],
  termopolio: [0, 2, 'Os potes do balcão: grão-de-bico, lentilha e uma coisa que o Prisco chama de "surpresa". É sempre linguiça.'],
  ervanaria: [4, 2, 'O pilão com folhas moídas. Cheira tão forte que você lembra de uma coisa que nem sabia que tinha esquecido.'],
  'insula-varais': [6, 3, 'Um cesto de brinquedos: um cavalinho de madeira, uma bola de pano e um gladiador de barro sem cabeça.'],
  carpintaria: [0, 3, 'O banco feito com a porta velha. Ainda tem a fechadura. Ainda tranca. Ninguém sabe o quê.'],
  estabulo: [0, 0, 'A mula olha para você. Você olha para a mula. A mula ganha.'],
  // o Coliseu e o Ludus (Lote 4)
  lembrancas: [0, 0, 'Bonequinhos de barro dos três, pintados à mão. Nos do Helios, o sol é uma bolinha amarela meio torta.'],
  apostas: [0, 0, 'A lousa das apostas. "Os três contra o Censor": ninguém apostou. Embaixo, uma moedinha solitária, sem nome.'],
  'casa-arauto': [0, 0, 'O púlpito de ensaio. Riscado na madeira: "falar devagar, respirar no fim, nunca dizer o nome do Censor errado".'],
  almofadas: [3, 2, 'Os toldos enrolados, de todas as cores. Um deles é todo remendado: era o toldo do lugar dos pobres.'],
  hospedaria: [5, 2, 'O livro dos hóspedes. Lutadores de tudo quanto é canto. Uma página tem só uma marca de mão, grande.'],
  refeitorio: [0, 0, 'O caldeirão de mingau. Tão grande que o Fabrício precisa subir num banquinho para mexer.'],
  enfermaria: [2, 2, 'Potes de unguento com o nome de cada gladiador. O do Brutus é o maior e está quase vazio.'],
  armaria: [0, 0, 'Gládios, tridentes e lanças, cada um no seu gancho. Um gancho está vazio, com uma plaquinha: "a rede".'],
  'sala-brutus': [8, 0, 'A estátua do Pólux, o melhor amigo do Brutus. Alguém deixou uma flor na mão dela. Todo dia uma flor nova.'],
  trofeus: [9, 0, 'O estandarte do Ludus, rasgado e costurado de volta. Embaixo, noventa e nove riscos numa tábua. E um espaço.'],
  'quarto-cassius': [3, 1, 'O quarto do Cassius, ainda com cheiro de cal nova. O Brutus disse: "quem ganha, dorme em cama". A estante ainda está vazia. Por pouco tempo.'],
  'quarto-octavius': [3, 1, 'O quarto do Octavius. Ele já pendurou um gancho na parede para a rede. Só o gancho, por enquanto. O resto ele diz que está "planejando".'],
  'quarto-helios': [3, 1, 'O quarto do Helios. A janela dá para o leste, onde o sol nasce. Ele escolheu esse por isso, e porque dali se vê a primeira estrela da noite.'],
  'salao-escuro': [2, 1, 'Escuro de verdade. Dá para ouvir a própria respiração. No chão, marcas de pé em círculo, como se alguém tivesse treinado aqui de olhos fechados.'],
  'sala-batalhas': [5, 1, 'O chão é todo de mosaico. Cada quadro conta uma luta; os das lutas que ainda não aconteceram estão cobertos de pano. O Brutus diz que é só pisar do lado e tocar para lembrar.'],
  ...OLHAR_PALATINO,
  ...OLHAR_TERMAS,
  ...OLHAR_MAQUINAS,
  ...OLHAR_APIA_NOVA,
  ...OLHAR_CAMPO_NORTE,
  ...OLHAR_APIA,
  ...OLHAR_CAMPO,
  ...OLHAR_OBSERVATORIO,
  ...OLHAR_AQUEDUTO,
  ...OLHAR_TIBRE,
  ...OLHAR_MARGENS,
};

/** Abre o prédio (vira um prédio pequeno, em que dá para entrar) se não for um dos trancados. */
export function abrir(p: Predio): Predio {
  const lanterna = COM_LANTERNA.has(p.jeito);
  if (p.tipo !== 'casa' || TRANCADOS.has(p.jeito)) return lanterna ? { ...p, lanterna } : p;
  const { fechada: _fechada, ...resto } = p;
  return { ...resto, tipo: 'pequeno', lanterna };
}

/** Os móveis de dentro dos prédios abertos (em coordenadas do mapa). */
export function moveisDeDentro(predios: Predio[]): Roma['moveis'] {
  return predios.flatMap((p) => [...(DENTRO[p.jeito] ?? []), ...(DETALHES[p.jeito] ?? [])].map(([dx, dy, tipo]) => ({ x: p.x + 1 + dx, y: p.y + 1 + dy, tipo })));
}

/** Onde dá para sentar (ou deitar, cama) dentro dos prédios: no Ludus, o banco da cozinha e a maca da Gala. */
const SENTAR: Record<string, [number, number, boolean][]> = {
  refeitorio: [[3, 1, false]],
  enfermaria: [[2, 0, true]],
  'quarto-cassius': [[0, 0, true]],
  'quarto-octavius': [[0, 0, true]],
  'quarto-helios': [[7, 0, true]],
};
export function descansosDeDentro(predios: Predio[]): Descanso[] {
  return predios.flatMap((p) => (SENTAR[p.jeito] ?? []).map(([dx, dy, cama], k) => ({ id: `sentar-${p.id}-${k}`, x: p.x + 1 + dx, y: p.y + 1 + dy, ...(cama ? { cama } : {}) })));
}

/** As coisas para olhar dentro dos prédios abertos. */
export function coisasDeDentro(predios: Predio[]): CoisaRoma[] {
  return predios.flatMap((p) => {
    const o = OLHAR[p.jeito];
    return o ? [{ id: `dentro-${p.id}`, andar: 'rua' as const, x: p.x + 1 + o[0], y: p.y + 1 + o[1], falas: [{ quem: 'narrador' as const, texto: o[2] }] }] : [];
  });
}

/** O prédio em que este quadradinho de dentro fica (para pintar o chão dele). */
export const pisoDe = (ro: Roma, x: number, y: number): Piso | undefined => {
  const p = ro.predios.find((k) => x >= k.x && x < k.x + k.w && y >= k.y && y < baseDe(k));
  return p ? PISOS[p.jeito] : undefined;
};
