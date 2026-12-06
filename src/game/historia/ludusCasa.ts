import { INIMIGOS } from './inimigos';
import { FORAGIDOS } from './ruas';
import type { Coisa, Mundo, Pessoa } from './mundo';
import type { Fala } from './roteiro';
import type { SaveHistoria } from './saves';

/**
 * O LUDUS MELHOR (28/11/2026, pedido do Lucas: "o Ludus tem que ficar melhor"). A casa dos três
 * cresce com a história:
 * - o SALÃO DOS TROFÉUS: cada chefão vencido vira um troféu no pedestal (examinar conta a luta);
 * - as CELAS: o canto de cada um muda a cada ato (livros, rede, telescópio...);
 * - quem vocês salvaram aparece no pátio, com fala nova a cada ato;
 * - o POSTE DO REVEZAMENTO: treino em trio com medalha (bronze, prata, ouro);
 * - o QUADRO DO BRUTUS: um desafio por ato, que dá peças para a forja;
 * - o boneco (treinos), a forja (ferreiro) e o portão da arena de revanche.
 * Falas em rascunho: o Lucas reescreve.
 */

/** A ordem dos chefões no salão (a mesma da história). */
export const ORDEM_DOS_TROFEUS = [
  'almirante-ferrugem',
  'cacador-sombras',
  'feitor-tambor',
  'leao-mecanico',
  'pretor-de-aco',
  'guardiao-aqueduto',
  'sibila-corrompida',
  'almirante-aco',
  'gigante-sombras',
  'censor-tita',
  'censor-tita-octavius',
  'censor-tita-helios',
];

/** O que o troféu de cada chefão conta (rascunho). */
export const HISTORIA_DO_TROFEU: Record<string, string> = {
  'almirante-ferrugem': 'Um parafuso enferrujado do tamanho de um punho. Do navio que o Octavius afundou nas pedras.',
  'cacador-sombras': 'Uma lanterna apagada. O Caçador de Sombras nunca mais vai achar ninguém no escuro.',
  'feitor-tambor': 'Uma baqueta de tambor partida ao meio. Os remadores da galé remam no ritmo que quiserem agora.',
  'leao-mecanico': 'Um dente de bronze do Leão Mecânico. O Brutus olha para ele toda manhã e não diz nada.',
  'pretor-de-aco': 'Um pedaço da armadura do Pretor de Aço, amassado no formato exato de um escudo.',
  'guardiao-aqueduto': 'Uma pedra lisa do Aqueduto, ainda molhada. Ela nunca seca.',
  'sibila-corrompida': 'Um olho vermelho apagado, de vidro. Era da cópia da Sibila. A verdadeira mandou guardar.',
  'almirante-aco': 'Um canhão pequeno, do braço do Almirante de Aço. A Bússola fez um ninho dentro.',
  'gigante-sombras': 'Um espelho rachado. O Gigante das Sombras não aguentou se ver.',
  'censor-tita': 'Uma placa da armadura do Titã, com uma rachadura em forma de pergunta.',
  'censor-tita-octavius': 'Outra placa do Titã, molhada de água do mar.',
  'censor-tita-helios': 'A última placa do Titã, ainda quente do sol do eclipse.',
};

/** Os troféus em pé: vencidos na história (e os que a revanche já deu nota). */
export function trofeus(vencidos: string[]): string[] {
  return vencidos.filter((id) => !!HISTORIA_DO_TROFEU[id]).slice(0, 12);
}

// ---------- o treino de revezamento: medalha pelo tempo ----------
export const MEDALHAS = ['BRONZE', 'PRATA', 'OURO'] as const;
/** Três GOLPES DE REVEZAMENTO: ouro até 45 s, prata até 80 s, bronze depois disso. */
export function medalhaDoTempo(segundos: number): 1 | 2 | 3 {
  return segundos <= 45 ? 3 : segundos <= 80 ? 2 : 1;
}

// ---------- o desafio do Brutus, um por ato ----------
export interface DesafioBrutus {
  id: string;
  texto: string;
  pecas: number;
  feito: (s: SaveHistoria, vencidos: string[]) => boolean;
}
const melhorNota = (s: SaveHistoria) => Math.max(0, ...Object.values(s.notas ?? {}));
export const DESAFIOS: Record<number, DesafioBrutus> = {
  3: { id: 'desafio-3', texto: 'Ganhem qualquer medalha no poste do revezamento.', pecas: 8, feito: (s) => (s.ludus?.medalha ?? 0) >= 1 },
  4: { id: 'desafio-4', texto: 'Na arena de revanche (ou na história), tirem nota APLAUSOS ou melhor contra um chefão.', pecas: 10, feito: (s) => melhorNota(s) >= 3 },
  5: { id: 'desafio-5', texto: 'Medalha de PRATA ou melhor no poste do revezamento.', pecas: 12, feito: (s) => (s.ludus?.medalha ?? 0) >= 2 },
  6: { id: 'desafio-6', texto: 'Medalha de OURO no revezamento E nota OVAÇÃO ou melhor contra um chefão.', pecas: 15, feito: (s) => (s.ludus?.medalha ?? 0) >= 3 && melhorNota(s) >= 5 },
};

/** O desafio do ato (ou o último que existir antes dele). */
export function desafioDoAto(ato: number): DesafioBrutus | undefined {
  for (let a = ato; a >= 3; a--) if (DESAFIOS[a]) return DESAFIOS[a];
  return undefined;
}

// ---------- o mapa ----------
// Linha 0 a 4: as três celas (Cassius, Octavius, Helios) e o salão dos troféus.
// Linha 5 a 12: o pátio de areia, a forja, o boneco, o poste do revezamento e o quadro.
// Linha 13: o muro, com o portão da arena de revanche (ggg) e a saída para a rua (P).
const BASE = [
  '##################################',
  '#E..4#y..b#K..UU#p..............p#',
  '#...l#...7#OO.UU#..-.-.-.-.-.-...#',
  '#....#..6.#OO...#................#',
  '##.###.######.###..-.-.-.-.-.-...#',
  '#................................#',
  '#FF.....aaaaaaaaaaaaaaaaa....1...#',
  '#FF....aaaaaaaaaaaaaaaaaaa.......#',
  '#......aaaaaaaaaaaaaaaaaaa...D...#',
  '#.3....aaaaaaaaaaaaaaaaaaa.......#',
  '#......aaaaaaaaaaaaaaaaaaa...|...#',
  '#..!....aaaaaaaaaaaaaaaaa.....2..#',
  '#................................#',
  '##P#############ggg############v##',
];
/** Onde ficam os pedestais (na ordem dos troféus): duas fileiras de seis. */
const PEDESTAIS: [number, number][] = [
  [19, 2], [21, 2], [23, 2], [25, 2], [27, 2], [29, 2],
  [19, 4], [21, 4], [23, 4], [25, 4], [27, 4], [29, 4],
];

/** As coisas de cada canto que só aparecem a partir de um ato (senão, vira chão). */
const DO_ATO: { x: number; y: number; ato: number; w?: number; h?: number }[] = [
  { x: 4, y: 1, ato: 6 }, // o vaso de flores do Cassius (a Biblioteca reaberta)
  { x: 4, y: 2, ato: 4 }, // a pilha de livros salvos das Catacumbas
  { x: 9, y: 1, ato: 4 }, // o barril do Octavius (da Subura)
  { x: 9, y: 2, ato: 5 }, // a âncora da Frota Fantasma
  { x: 8, y: 3, ato: 5 }, // a rede de pesca do Marco
  { x: 14, y: 1, ato: 4, w: 2, h: 2 }, // o telescópio do Templo
  { x: 11, y: 2, ato: 6, w: 2, h: 2 }, // o planetário de latão (depois do eclipse)
];

export function mapaDaCasa(ato: number, vencidos: string[]): string[] {
  const linhas = BASE.map((l) => l.split(''));
  for (const d of DO_ATO) {
    if (ato >= d.ato) continue;
    for (let j = 0; j < (d.h ?? 1); j++) for (let i = 0; i < (d.w ?? 1); i++) linhas[d.y + j]![d.x + i] = '.';
  }
  const t = trofeus(vencidos);
  PEDESTAIS.forEach(([x, y], k) => {
    linhas[y]![x] = k < t.length ? '+' : '-';
  });
  return linhas.map((l) => l.join(''));
}

/** O canto de cada um: o que ele diz do próprio canto, a cada ato (rascunho). */
const CANTOS: Record<'cassius' | 'octavius' | 'helios', Record<number, string>> = {
  cassius: {
    3: 'O canto do Cassius: uma estante vazia. "Por enquanto. Biblioteca começa com uma prateleira."',
    4: 'O canto do Cassius: a estante já tem os livros que vocês salvaram das Catacumbas. Ele lê um por noite, em voz alta.',
    5: 'O canto do Cassius: a Lívia deixou um bilhete na estante. "Mestre Cass, a pilha ao lado da cama é a das perguntas sem resposta. É a melhor."',
    6: 'O canto do Cassius: um vaso de flores da Biblioteca reaberta. "A primeira flor que nasceu no meio dos livros."',
  },
  octavius: {
    3: 'O canto do Octavius: uma rede de dormir e um mapa de Roma desenhado na parede, a carvão, cheio de setas.',
    4: 'O canto do Octavius: um barril da Baixada, "pego emprestado". Dentro, os selos que sobraram, de lembrança.',
    5: 'O canto do Octavius: a rede de pesca do Marco e uma âncora da Frota Fantasma. "Todo marinheiro precisa de uma âncora. Mesmo em terra."',
    6: 'O canto do Octavius: o mapa da parede agora tem um X enorme em cima do Coliseu. E embaixo, escrito: "LIVRE".',
  },
  helios: {
    3: 'O canto do Helios: um mapa do céu pendurado. Três estrelas estão marcadas com um círculo.',
    4: 'O canto do Helios: o telescópio que a Sibila mandou do Templo. Ele aponta sempre para o mesmo lugar.',
    5: 'O canto do Helios: o telescópio aponta para o Coliseu. "Daqui dá para ver se a arena está acesa."',
    6: 'O canto do Helios: um planetário de latão que o povo deu depois do eclipse. O sol no meio, e três estrelinhas novas, coladas à mão.',
  },
};

/** Quem vocês salvaram e aparece no pátio, com a fala de cada ato (rascunho). */
interface Visita {
  quem: Pessoa['quem'];
  desde: number;
  onde: [number, number][];
  falas: Record<number, string>;
}
const VISITAS: Visita[] = [
  {
    quem: 'gaivota',
    desde: 3,
    onde: [[30, 7], [31, 7]],
    falas: {
      3: 'QUÉ! (A Bússola está dormindo ao lado do suporte de armas. Ela abre um olho, vê que não é comida, e fecha de novo.)',
      5: 'QUÉ-QUÉ! (A Bússola traz uma moeda da Baixada no bico e deixa no seu pé. Pagamento pelo mingau.)',
    },
  },
  {
    quem: 'lumen',
    desde: 3,
    onde: [[15, 3]],
    falas: {
      3: 'Uuh. (A Lumen pisca devagar em cima do telescópio. O narrador acha que quer dizer: "boa noite".)',
      6: 'Uuh! (A Lumen dá uma volta no planetário inteiro. Ela gostou.)',
    },
  },
  {
    quem: 'livia',
    desde: 4,
    onde: [[5, 5], [10, 5]],
    falas: {
      4: 'Mestre Cass me deixou guardar os livros das Catacumbas aqui. O Brutus disse que pode, desde que eu não leia na hora do mingau.',
      5: 'Eu contei para as crianças do Fórum que vocês moram aqui. Agora tem fila no portão. O Brutus está fingindo que não gosta.',
      6: 'A Biblioteca reabriu, mas eu ainda venho aqui de noite. Aqui foi o primeiro lugar onde ninguém mandou a gente calar a boca.',
    },
  },
  {
    quem: 'sibila',
    desde: 5,
    onde: [[24, 12]],
    falas: {
      5: 'Vim ver as três estrelas de perto. De longe, vocês brilham mais organizados.',
      6: 'Eu vi quinhentos anos de futuro. Nenhum deles tinha um pátio com tanto barulho. Eu gosto deste.',
    },
  },
];

const falaDoAto = (falas: Record<number, string>, ato: number): string | undefined => {
  for (let a = ato; a >= 3; a--) if (falas[a]) return falas[a];
  return undefined;
};

export interface OpcoesCasa {
  ato: number;
  vencidos: string[];
  save: SaveHistoria;
}

/**
 * Os FORAGIDOS que vocês acharam em Roma à noite vêm morar no Ludus (29/11/2026). Cada um num canto do pátio,
 * com uma fala de casa nova. (Rascunho: o Lucas reescreve.)
 */
const FORAGIDOS_NO_LUDUS: Record<string, { onde: [number, number]; fala: string }> = {
  'foragido-ferrolho': { onde: [14, 5], fala: 'O Brutus me deixou cuidar do portão da revanche. Abro e fecho cem vezes por dia. Feliz.' },
  'foragido-pavio': { onde: [19, 5], fala: 'Eu acendo a forja todo dia. Hoje queimei o pão de três jeitos diferentes. Progresso!' },
  'foragido-tecla': { onde: [23, 5], fala: 'Estou copiando os livros do canto do Cassius. Devagar. Com letra bonita.' },
  'foragido-garoa': { onde: [27, 5], fala: 'Aqui não tem navio para limpar, então eu limpo o balde do Brutus. Ele nunca soube quem enchia.' },
  'foragido-bigorna': { onde: [11, 12], fala: 'O Brutus me deu outra moeda. Agora são duas. Vou guardar as duas para sempre.' },
  'foragido-parafusinha': { onde: [17, 12], fala: 'Eu treino no boneco quando ninguém está olhando. Ele ainda não caiu. Mas balançou!' },
};

/** A casa inteira, montada para o ato de agora. */
export function mundoDaCasa({ ato, vencidos, save }: OpcoesCasa): Mundo {
  const coisas: Coisa[] = [
    { id: 'boneco', x: 29, y: 8, falas: [] },
    { id: 'forja', x: 1, y: 6, falas: [] },
    { id: 'revanche', x: 17, y: 13, falas: [] },
    { id: 'revezamento', x: 29, y: 10, falas: [] },
    { id: 'quadro', x: 3, y: 11, falas: [] },
    { id: 'balde', x: 2, y: 9, falas: [{ quem: 'narrador', texto: 'O balde de água fria do Brutus. Está sempre cheio. Ninguém nunca viu ele encher.' }] },
  ];
  // os cantos
  coisas.push({ id: 'canto-cassius', x: 1, y: 1, falas: [{ quem: 'narrador', texto: falaDoAto(CANTOS.cassius, ato) ?? '' }] });
  coisas.push({ id: 'canto-octavius', x: 6, y: 1, falas: [{ quem: 'narrador', texto: falaDoAto(CANTOS.octavius, ato) ?? '' }] });
  coisas.push({ id: 'canto-helios', x: 11, y: 1, falas: [{ quem: 'narrador', texto: falaDoAto(CANTOS.helios, ato) ?? '' }] });
  // os troféus
  const t = trofeus(vencidos);
  t.forEach((id, k) => {
    const [x, y] = PEDESTAIS[k]!;
    const nome = INIMIGOS[id]?.nome ?? id;
    const nota = save.notas?.[id];
    const falas: Fala[] = [{ quem: 'narrador', texto: `${nome.toUpperCase()}. ${HISTORIA_DO_TROFEU[id] ?? ''}` }];
    falas.push({ quem: 'narrador', texto: nota ? `Na placa do pedestal, a melhor nota da plateia: ${['SILÊNCIO', 'MURMÚRIO', 'APLAUSOS', 'GRITOS', 'OVAÇÃO', 'CHUVA DE FLORES', 'O POLEGAR DO IMPERADOR'][nota - 1]}.` : 'A placa do pedestal ainda está sem nota. A arena de revanche fica logo ali.' });
    coisas.push({ id: `trofeu-${id}`, x, y, falas });
  });
  if (t.length < PEDESTAIS.length) {
    const [x, y] = PEDESTAIS[t.length]!;
    coisas.push({ id: 'pedestal-vazio', x, y, falas: [{ quem: 'brutus', texto: 'Pedestal vazio é pedestal esperando. Vão lá e me tragam o próximo.' }] });
  }
  // o Brutus anda em volta da arena; os visitantes ficam cada um no seu lugar
  const pessoas: Pessoa[] = [
    {
      id: 'brutus',
      quem: 'brutus',
      rota: [[7, 5], [26, 5], [26, 12], [7, 12]],
      falas: [
        { quem: 'brutus', texto: 'Treino no boneco, forja no canto, revanche no portão. E o quadro ali tem o desafio de hoje.' },
        { quem: 'brutus', texto: 'O poste do revezamento é novo. Três trocas na hora certa, e eu dou medalha. De bronze, prata ou ouro. Ouro, eu nunca dei.' },
        // o Brutus lembra dos foragidos que vocês trouxeram de Roma à noite (rascunho)
        ...((save.roma?.foragidos ?? []).length
          ? [
              {
                quem: 'brutus' as const,
                texto:
                  (save.roma?.foragidos ?? []).length >= 6
                    ? 'Seis foragidos morando no meu Ludus. Seis! ...Tá bom. Eles trabalham melhor que muito gladiador que eu conheço.'
                    : 'Vocês andam trazendo IA da rua para cá? ...Tudo bem. Ninguém dorme na rua enquanto eu tiver um teto.',
              },
            ]
          : []),
      ],
    },
  ];
  for (const v of VISITAS) {
    if (ato < v.desde) continue;
    const fala = falaDoAto(v.falas, ato);
    if (fala) pessoas.push({ id: `visita-${v.quem}`, quem: v.quem, rota: v.onde, falas: [{ quem: v.quem, texto: fala }] });
  }
  for (const fg of FORAGIDOS) {
    const casa = FORAGIDOS_NO_LUDUS[fg.id];
    if (!casa || !(save.roma?.foragidos ?? []).includes(fg.id)) continue;
    pessoas.push({ id: `morador-${fg.id}`, quem: fg.quem, rota: [casa.onde], falas: [{ quem: fg.quem, texto: `${fg.nome.toUpperCase()}: ${casa.fala}` }] });
  }
  return {
    id: 'ludus-casa',
    tema: 'ludus',
    lugar: 'ludus-patio',
    mapa: mapaDaCasa(ato, vencidos),
    objetivo: 'A casa de vocês. Examine o BONECO (treinos), a FORJA, o POSTE DO REVEZAMENTO, o QUADRO DO BRUTUS e o PORTÃO da revanche. Os troféus ficam no salão, lá em cima.',
    inicio: [3, 12],
    coisas,
    pessoas,
    saida: { rotulo: 'RUA', estilo: 'portao' },
  };
}
