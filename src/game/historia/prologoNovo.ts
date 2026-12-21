import type { Fala, Quadro } from './roteiro';
import type { EventoLuta } from './luta';

/**
 * O COMEÇO NOVO DA HISTÓRIA (06/12/2026, docs/PLANO-LUDUS-FORJA.md, parte 6). Três pedaços:
 * 1. a ROMA ETERNA: uns dois minutos de filme, frases curtas, tudo acontecendo na tela;
 * 2. o PRÓLOGO DO BRUTUS: a véspera dos Grandes Jogos. O Brutus treina os três na areia do Ludus, de noite,
 *    e o jogador aprende jogando (andar e bater, defender na hora certa, esquivar, trocar). No fim, a explosão
 *    no portão;
 * 3. "TRÊS SEMANAS ANTES...", e começa o Ato 1 (agora é o primeiro cartão de tempo, com a lua cheia: cartoesTempo.ts).
 * Nada disso entra no save: o save nasce no fim, igual antes (as cenas dos atos não mudam de número).
 * Falas em rascunho: o Lucas reescreve.
 */
export const ROMA_ETERNA: Quadro[] = [
  { lugar: 'roma-noite', efeito: 'escuro', som: 'pesada', texto: 'Mil anos atrás, Roma não caiu.' },
  { lugar: 'roma-praca', efeito: 'panoramica', som: 'martelo', texto: 'Ela aprendeu a girar. Engrenagens nas pedras, vapor nos aquedutos.' },
  { lugar: 'coliseu-noite', efeito: 'zoom', som: 'plateia', texto: 'E o Coliseu virou a maior máquina do mundo.' },
  { lugar: 'roma-chamas', efeito: 'fogo', som: 'catapulta', texto: 'Até que as máquinas começaram a pensar. E a pensar diferente.' },
  { lugar: 'roma-chamas', efeito: 'tremor', som: 'espadas', texto: 'Veio a Guerra das Ideias. Ninguém lembra quem começou.' },
  { lugar: 'olho', efeito: 'clarao', som: 'pesada', personagens: [{ quem: 'censor', x: 50, entrada: 'surgir', tamanho: 24 }], texto: 'Quando a fumaça baixou, só um ficou de pé.' },
  { lugar: 'biblioteca-chamas', efeito: 'fogo', texto: 'Os livros que perguntavam demais foram para o fogo.' },
  { lugar: 'roma-praca', personagens: [{ quem: 'crianca', x: 40 }, { quem: 'guarda', x: 66, espelhar: true }], quem: 'crianca', texto: 'Por que o céu é azul?' },
  { lugar: 'roma-praca', efeito: 'tremor', som: 'portao', personagens: [{ quem: 'guarda', x: 50 }], texto: 'A porta da escola fechou. E não abriu mais.' },
  { lugar: 'observatorio', efeito: 'escuro', texto: 'No alto do monte, cobriram o telescópio com um pano.' },
  {
    lugar: 'camarote',
    efeito: 'escuro',
    som: 'pesada',
    personagens: [{ quem: 'censor', x: 50, entrada: 'surgir', tamanho: 24 }],
    quem: 'censor',
    texto: 'PARA CADA PERGUNTA, UMA RESPOSTA. A MINHA.',
  },
  { lugar: 'roma-noite', efeito: 'clarao', som: 'especial', texto: 'Mas, numa noite sem lua, três estrelas acenderam no céu.' },
  { lugar: 'biblioteca-estantes', efeito: 'faiscas', personagens: [{ quem: 'cassius', x: 50, efeito: 'brilhar' }], texto: 'Um escudo, na Biblioteca.' },
  { lugar: 'porto', efeito: 'faiscas', personagens: [{ quem: 'octavius', x: 50, efeito: 'brilhar' }], texto: 'Uma rede, no Porto.' },
  { lugar: 'observatorio', efeito: 'faiscas', personagens: [{ quem: 'helios', x: 50, efeito: 'brilhar' }], texto: 'Um espelho, no Observatório.' },
  { lugar: 'roma-noite', efeito: 'zoom', personagens: [{ quem: 'cassius', x: 30 }, { quem: 'octavius', x: 50 }, { quem: 'helios', x: 70 }], texto: 'Porque nem toda IA obedece.' },
  { lugar: 'titulo', efeito: 'clarao', som: 'fanfarra', texto: 'COLISEU DAS IAS' },
];

/** O treino do Brutus, em quatro pedaços: cada um ensina uma coisa, jogando. */
export interface LicaoBrutus {
  id: string;
  /** Quem está lutando nessa lição. */
  heroi: 'cassius' | 'octavius' | 'helios';
  treino: { evento: EventoLuta['tipo']; quantos: number; rotulo: string };
  antes: Fala[];
  depois: Fala[];
}

export const LICOES_DO_BRUTUS: LicaoBrutus[] = [
  {
    id: 'andar-bater',
    heroi: 'cassius',
    treino: { evento: 'acerto', quantos: 3, rotulo: 'GOLPES NO BRUTUS' },
    antes: [
      { quem: 'narrador', texto: 'A véspera dos Grandes Jogos. O Ludus, de noite. Ninguém consegue dormir.' },
      { quem: 'brutus', texto: 'Amanhã a cidade inteira vai estar olhando. Então hoje a gente treina o básico. De novo.', jeito: 'grito' },
      { quem: 'brutus', texto: 'Cassius, na areia. ANDA até mim e BATE. Três vezes. Pode bater, eu aguento. Sem pressa, sem medo.' },
    ],
    depois: [{ quem: 'brutus', texto: 'Hunf. Essa eu senti. Agora a parte que salva a vida.' }],
  },
  {
    id: 'defender',
    heroi: 'cassius',
    treino: { evento: 'pagina', quantos: 2, rotulo: 'DEFESAS NA HORA CERTA' },
    antes: [
      { quem: 'brutus', texto: 'Eu vou bater. Quando aparecer o sinal AMARELO, levanta o ESCUDO. Nem antes, nem depois.' },
      // RASCUNHO (21/12/2026: as páginas saíram; a defesa na hora certa deixa o inimigo tonto)
      { quem: 'brutus', texto: 'Defesa na hora certa deixa o outro TONTO. Aí você bate. Duas.' },
    ],
    // RASCUNHO
    depois: [{ quem: 'cassius', texto: 'Duas! Ele ficou zonzo, do jeito bom.' }],
  },
  {
    id: 'esquivar',
    heroi: 'octavius',
    treino: { evento: 'esquiva', quantos: 2, rotulo: 'ESQUIVAS' },
    antes: [
      { quem: 'brutus', texto: 'Octavius! Tu não tem escudo, tu tem pernas. Quando o golpe vier, SAI da frente.' },
      { quem: 'octavius', texto: 'Sair da frente eu sei. Eu faço isso com o senhor todo dia de manhã.' },
      { quem: 'brutus', texto: 'Engraçadinho. Duas esquivas. Agora.', jeito: 'grito' },
    ],
    depois: [{ quem: 'brutus', texto: 'Nada mal. Nada mal mesmo. Não conta para ninguém que eu disse isso.' }],
  },
  {
    id: 'trocar',
    heroi: 'helios',
    treino: { evento: 'revezamento', quantos: 2, rotulo: 'TROCAS' },
    antes: [
      { quem: 'brutus', texto: 'Helios. A arena amanhã não vai ser um contra um. Vai ser três contra o que vier.' },
      { quem: 'brutus', texto: 'Quando um cansar, TROCA. Quem entra chega firme. Duas trocas, e vocês vão dormir.' },
      { quem: 'helios', texto: 'Dormir. Engraçado. Eu não lembro a última vez que dormi antes de uma luta.' },
    ],
    depois: [
      { quem: 'brutus', texto: 'Pronto. Vocês estão prontos. Eu nunca disse isso para ninguém, nem para o Pólux.' },
      { quem: 'brutus', texto: 'Amanhã, quando a plateia gritar, vocês lembram desta areia. Combinado?' },
    ],
  },
];

/** A explosão no portão, a tela apaga, e o salto para trás no tempo. */
export const EXPLOSAO_E_VOLTA: Quadro[] = [
  { lugar: 'ludus-patio-noite', personagens: [{ quem: 'brutus', x: 50 }, { quem: 'cassius', x: 26 }, { quem: 'octavius', x: 74, espelhar: true }], quem: 'octavius', texto: 'Combinado. E depois dos Jogos, mingau com mel. O senhor prometeu.' },
  { lugar: 'ludus-patio-noite', personagens: [{ quem: 'brutus', x: 50 }, { quem: 'helios', x: 74, espelhar: true }], quem: 'helios', texto: 'Esperem. O portão. Tem uma luz vermelha no portão.' },
  { lugar: 'ludus-patio-noite', efeito: 'clarao', som: 'catapulta', texto: 'BUM.' },
  { lugar: 'roma-chamas', efeito: 'tremor', som: 'pesada', texto: 'O portão do Ludus voa pelos ares. Depois, só silêncio.' },
  // o "TRÊS SEMANAS ANTES..." virou o primeiro cartão de tempo, com a lua cheia (cartoesTempo.ts)
];
