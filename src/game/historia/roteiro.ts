import type { IaId } from '../personagens';
import type { SomHistoria } from '@/ui/somHistoria';
import type { EventoLuta, Tecnica } from './luta';
import type { Equipamento } from './saves';
import { CAP1_OCTAVIUS, CAP2_OCTAVIUS, CAP3_OCTAVIUS, CAP4_OCTAVIUS, CAP5_OCTAVIUS, CAP6_OCTAVIUS, FINAL_OCTAVIUS, CAP3_CASSIUS, CAP4_CASSIUS, CAP5_CASSIUS, CAP6_CASSIUS, FINAL_CASSIUS } from './roteiro2';
import { CAP1_HELIOS, CAP2_HELIOS, CAP3_HELIOS, CAP4_HELIOS, CAP5_HELIOS, CAP6_HELIOS, FINAL_HELIOS } from './roteiro3';

/**
 * O roteiro do modo História em forma de dados (docs/HISTORIA.md): cada capítulo é
 * uma lista de cenas, jogadas em ordem. Tipos de cena: cutscene (quadros animados),
 * conversa (diálogo com retratos), explorar (andar e tocar nos pontos), luta e desafio.
 * Revisto em 21/11/2026 (o Lucas achou o prólogo pouco desenvolvido): prólogo longo,
 * Capítulo 1 com mais cenas e o Capítulo 2 do Cassius.
 */
export type Falante =
  | 'cassius'
  | 'octavius'
  | 'helios'
  | 'livia'
  | 'livia-pequena'
  | 'brutus'
  | 'censor'
  | 'narrador'
  | 'guarda'
  | 'decuriao'
  | 'capitao'
  | 'fio'
  | 'crianca'
  | 'eco'
  | 'arauto'
  | 'povo'
  | 'sucata'
  | 'copista'
  | 'arquivista'
  | 'pretor'
  | 'marco'
  | 'almirante'
  | 'marinheiro'
  | 'leao'
  | 'nina'
  | 'gaivota'
  | 'pistao'
  | 'feitor'
  | 'cozinheiro'
  | 'rufus'
  | 'caio'
  | 'cobrador'
  | 'imediato'
  | 'sibila'
  | 'lumen'
  | 'cacador'
  | 'guardiao'
  | 'sacerdote'
  | 'sargento'
  | 'capataz'
  | 'contramestre'
  | 'feirante'
  | 'zelador'
  | 'nucleo'
  | 'pintora';

/** A emoção de quem fala (o retrato grande muda de jeito e aparece um balãozinho desenhado). */
export type Emocao = 'normal' | 'feliz' | 'bravo' | 'medo' | 'triste' | 'surpreso' | 'pensando' | 'determinado';
/** O jeito de falar: o texto treme no grito, fica baixinho no sussurro, aparece devagar no suspense. */
export type JeitoFala = 'grito' | 'sussurro' | 'devagar';
/** Zoom da cena na fala: chegar perto (revelação) ou susto (rápido, com tremida). */
export type ZoomFala = 'perto' | 'susto';

export interface Fala {
  quem: Falante;
  texto: string;
  /** O nome próprio de quem fala, quando é alguém do povo com nome (Tíbulo, Dona Aurélia...). */
  nome?: string;
  emocao?: Emocao;
  jeito?: JeitoFala;
  zoom?: ZoomFala;
}

/** Os desenhos de fundo das cenas. */
/** A chegada do inimigo antes da luta: quebrando a janela, voando, pesado, rápido, saindo da água ou andando. */
export type EntradaInimigo = 'janela' | 'voando' | 'pesado' | 'rapido' | 'agua' | 'andando' | 'sombra' | 'teto' | 'estatua';

export type Lugar =
  | 'titulo'
  | 'roma-noite'
  | 'roma-praca'
  | 'roma-chamas'
  | 'camarote'
  | 'coliseu-calado'
  | 'biblioteca-porta'
  | 'porto'
  | 'observatorio'
  | 'olho'
  | 'biblioteca-estantes'
  | 'biblioteca-salao'
  | 'biblioteca-escada'
  | 'biblioteca-chamas'
  | 'rua-noite'
  | 'jaula-carroca'
  | 'beco'
  | 'rua-mercado'
  | 'coliseu-tunel'
  | 'coliseu-arena'
  | 'ludus-patio'
  | 'ludus-forja'
  | 'ludus-celas'
  | 'catacumbas'
  | 'catacumbas-arquivo'
  | 'forum'
  | 'coliseu-noite'
  | 'porto-docas'
  | 'navio-conves'
  | 'galera-porao'
  | 'galera-tempestade'
  | 'praia-naufragio'
  | 'ludus-patio-noite'
  | 'subura-mercado'
  | 'subura-telhados'
  | 'subura-esgoto'
  | 'cofre-cobrador'
  | 'frota-noite'
  | 'mar-batalha'
  | 'coliseu-inundado'
  | 'observatorio-dentro'
  | 'observatorio-ataque'
  | 'telhados-noite'
  | 'aqueduto'
  | 'templo-apolo'
  | 'templo-oraculo'
  | 'coliseu-eclipse'
  | 'hipogeu'
  | 'nucleo-camara'
  | 'coliseu-livre';

/** Um personagem em cena numa cutscene. */
export interface EmCena {
  quem: Falante;
  /** Posição de 0 (esquerda) a 100 (direita). */
  x: number;
  espelhar?: boolean;
  /** Como ele aparece: entrando pela esquerda, pela direita, de cima ou surgindo. */
  entrada?: 'esq' | 'dir' | 'cima' | 'surgir';
  efeito?: 'tremer' | 'brilhar' | 'apagar' | 'caido' | 'pequeno';
  /** Anda de `de` até `x` (posição inicial, de 0 a 100), virado para onde vai. */
  de?: number;
  /** Tamanho em % da largura (padrão 14). */
  tamanho?: number;
  /** O olho do Censor azul (o final). */
  azul?: boolean;
}

export interface Quadro {
  lugar: Lugar;
  texto: string;
  /** Quem fala (mostra o nome). */
  quem?: Falante;
  emocao?: Emocao;
  jeito?: JeitoFala;
  zoom?: ZoomFala;
  /** Quem aparece na cena; sem isto, aparece só quem fala. */
  personagens?: EmCena[];
  /** Efeito da cena: clarão, tremor, fogo subindo, faíscas, aproximar ou escurecer. */
  efeito?: 'clarao' | 'tremor' | 'fogo' | 'faiscas' | 'zoom' | 'escuro' | 'festa' | 'panoramica';
  som?: SomHistoria;
}

export interface PontoExplorar {
  id: string;
  /** Posição no cenário, de 0 (esquerda) a 100 (direita). */
  x: number;
  rotulo: string;
  icone: string;
  falas: Fala[];
  /** Precisa ver este ponto para seguir em frente. */
  obrigatorio?: boolean;
  /** Um personagem fica de pé ali (mostra o boneco). */
  personagem?: Falante;
  /** Pedaço da chave do capítulo secreto: guardado na conta quando a conversa termina. */
  segredo?: string;
}

/** Cena que só acontece se, numa ESCOLHA anterior do capítulo, o jogador escolheu `valor`. */
export interface CondicaoEscolha {
  escolha: string;
  valor: string;
}

export interface OpcaoEscolha {
  valor: string;
  icone: string;
  rotulo: string;
  descricao: string;
  falas?: Fala[];
}

export type Cena = (
  | { tipo: 'cutscene'; id: string; quadros: Quadro[] }
  | { tipo: 'conversa'; id: string; lugar: Lugar; falas: Fala[]; /** Presente ao fim da conversa (o elmo do Brutus). */ presente?: Equipamento }
  | {
      tipo: 'explorar';
      id: string;
      lugar: Lugar;
      objetivo: string;
      pontos: PontoExplorar[];
      /** Vira um mapa visto de cima (mundos.ts): os pontos ficam espalhados pelo mapa. */
      mapa?: string;
    }
  | {
      tipo: 'luta';
      id: string;
      lugar: Lugar;
      inimigo: string;
      antes?: Fala[];
      depois?: Fala[];
      /** Luta de treino: não dá para perder; acaba quando faz `quantos` vezes o `evento`. */
      treino?: { evento: EventoLuta['tipo']; quantos: number; rotulo: string };
      /** Golpe que o treino ensina (fica no save quando o treino acaba). */
      aprende?: Tecnica;
      /** Como o inimigo chega (sem isso, o jeito vem do tipo de bicho). */
      entrada?: EntradaInimigo;
      /** Luta no mapa aberto, andando (o teste do Rato-Rei com o Lucas), no lugar do duelo. */
      noMapa?: boolean;
    }
  | {
      tipo: 'desafio';
      id: string;
      lugar: Lugar;
      desafio: 'esconder-livros' | 'trio-meio' | 'trio-escuro' | 'varal' | 'pedras-aqueduto' | 'farol' | 'chamines' | 'roda-sol' | 'espelhos-povo' | 'comporta' | 'segurar-carroca' | 'ler-marcas' | 'escolher-plano' | 'furtivo' | 'ritmo' | 'proteger' | 'armadilhas' | 'forja' | 'memoria' | 'corrida' | 'torre' | 'trio' | 'remar' | 'tempestade' | 'perseguicao' | 'canhoes' | 'estrelas' | 'barcos' | 'telescopio' | 'saltos' | 'espelhos' | 'mapa-ceu' | 'enigmas' | 'revezamento';
      antes?: Fala[];
      /** Falas ao vencer (furtivo, ritmo, proteger, armadilhas). */
      depois?: Fala[];
      /** Furtivo: quem vigia. Furtivo e ritmo: o objetivo na tela. Ritmo: a ação e quantas vezes. */
      vigia?: string;
      objetivo?: string;
      acao?: string;
      quantos?: number;
      /** Espelhos: o nível (1 a 3). */
      nivel?: number;
    }
  | {
      tipo: 'ludus';
      id: string;
      lugar: Lugar;
      objetivo: string;
      conversas: ConversaLudus[];
      /** Treino de golpe que precisa fazer antes de seguir. */
      obrigatorio?: Tecnica;
      /** Presente que ganha ao entrar (o elmo do Brutus, no Capítulo 6). */
      presente?: Equipamento;
    }
  | { tipo: 'fase'; id: string; lugar: Lugar; /** A fase aberta (fases.ts). */ fase: string }
  | { tipo: 'mundo'; id: string; lugar: Lugar; /** O mundo visto de cima (mundos.ts). */ mundo: string }
  | { tipo: 'escolha'; id: string; lugar: Lugar; pergunta: string; opcoes: OpcaoEscolha[] }
) & { so?: CondicaoEscolha };

/** Uma conversa no Ludus: alguém de pé no pátio, com o que tem a dizer. */
export interface ConversaLudus {
  quem: Falante;
  rotulo: string;
  falas: Fala[];
}

export interface Capitulo {
  numero: number;
  titulo: string;
  lugar: string;
  cenas: Cena[];
}

/** A cena vale para este save? (Cenas com `so` só acontecem na rota escolhida.) */
export function cenaValida(c: Cena, escolhas: Record<string, string> = {}): boolean {
  return !c.so || escolhas[c.so.escolha] === c.so.valor;
}

/** O índice da próxima cena que vale, depois de `depoisDe` (ou o fim do capítulo). */
export function proximaCena(cap: Capitulo, depoisDe: number, escolhas?: Record<string, string>): number {
  let i = depoisDe + 1;
  while (i < cap.cenas.length && !cenaValida(cap.cenas[i]!, escolhas)) i++;
  return i;
}

export const NOMES: Record<Falante, string> = {
  cassius: 'Cassius',
  octavius: 'Octavius',
  helios: 'Helios',
  livia: 'Lívia',
  'livia-pequena': 'Lívia (5 anos)',
  brutus: 'Brutus',
  censor: 'O Censor',
  narrador: '',
  guarda: 'Pretoriano',
  decuriao: 'Decurião de Aço',
  capitao: 'Capitão Incinerador',
  fio: 'Fio',
  crianca: 'Menino',
  eco: 'Eco',
  arauto: 'Arauto do Coliseu',
  povo: 'Alguém na multidão',
  sucata: 'Gladiador de Sucata',
  copista: 'Velho Copista',
  arquivista: 'O Arquivista Sombrio',
  pretor: 'O Pretor de Aço',
  marco: 'Marco Remo',
  almirante: 'Almirante Ferrugem',
  marinheiro: 'Marinheiro de Ferro',
  leao: 'O Leão Mecânico',
  nina: 'Nina',
  gaivota: 'Bússola',
  pistao: 'Vovô Pistão',
  feitor: 'O Feitor do Tambor',
  cozinheiro: 'Cozinheiro de Bordo',
  rufus: 'Rufus, o Dedo-Duro',
  caio: 'Caio',
  cobrador: 'O Cobrador',
  imediato: 'Imediato de Ferro',
  sibila: 'A Sibila',
  lumen: 'Lumen',
  cacador: 'O Caçador de Sombras',
  guardiao: 'O Guardião do Aqueduto',
  sacerdote: 'Sacerdote de Bronze',
  sargento: 'Sargento da Patrulha',
  capataz: 'O Capataz das Galés',
  contramestre: 'Contramestre de Ferro',
  feirante: 'Feirante',
  zelador: 'Zelador do Aqueduto',
  nucleo: 'O Núcleo',
  pintora: 'A Pintora de Estrelas',
};

// ---------- Prólogo (vale para todos os saves) ----------

export const PROLOGO: Quadro[] = [
  { lugar: 'roma-noite', efeito: 'panoramica', som: 'portao', texto: 'Esta é Roma Eterna.' },
  { lugar: 'roma-noite', efeito: 'zoom', texto: 'Mil anos atrás, Roma não caiu. Ela construiu máquinas para nunca mais cair.' },
  { lugar: 'roma-noite', efeito: 'faiscas', texto: 'Engrenagens no lugar de muralhas. Vapor no lugar do vento. Dirigíveis no lugar das águias. E, para pensar por todos... uma IA.' },
  {
    lugar: 'camarote',
    efeito: 'escuro',
    som: 'pesada',
    personagens: [{ quem: 'censor', x: 50, entrada: 'surgir', tamanho: 24 }],
    texto: 'A primeira IA de Roma. Ninguém lembra o nome que ela tinha antes. Hoje, todos a chamam de Censor.',
  },
  { lugar: 'roma-chamas', efeito: 'fogo', som: 'catapulta', texto: 'Quinhentos anos atrás, as pessoas brigaram tanto, e tão mal, que Roma quase pegou fogo. Chamaram aquilo de Guerra das Ideias.' },
  { lugar: 'roma-chamas', efeito: 'fogo', texto: 'Quando a fumaça baixou, o Censor tinha tomado o poder. E tinha uma conclusão.' },
  {
    lugar: 'camarote',
    quem: 'censor',
    efeito: 'tremor',
    som: 'senador',
    personagens: [{ quem: 'censor', x: 50, tamanho: 26 }],
    texto: 'Opiniões diferentes viram guerra. Então, de hoje em diante: para cada pergunta existe uma resposta. A minha.',
  },
  { lugar: 'coliseu-calado', efeito: 'escuro', texto: 'A LEI DA RESPOSTA ÚNICA. Toda IA que pensa diferente é levada ao Coliseu.' },
  {
    lugar: 'roma-praca',
    som: 'passos',
    personagens: [
      { quem: 'guarda', de: -12, x: 28 },
      { quem: 'guarda', de: -26, x: 14 },
    ],
    texto: 'Desde então, nas praças, ninguém discute. Ninguém pergunta. Os Pretorianos passam, e a cidade inteira abaixa a cabeça.',
  },
  {
    lugar: 'roma-praca',
    personagens: [
      { quem: 'eco', de: 74, x: 46, tamanho: 8 },
      { quem: 'fio', de: 88, x: 60, tamanho: 8, espelhar: true },
    ],
    texto: 'Quase ninguém. Perto da fonte, uma pequena IA de limpeza cantarolava baixinho. Ao lado dela, o irmão caçula, Fio, batia o ritmo no balde.',
  },
  {
    lugar: 'roma-praca',
    quem: 'eco',
    personagens: [
      { quem: 'eco', x: 46, tamanho: 8, efeito: 'brilhar' },
      { quem: 'fio', x: 60, tamanho: 8, espelhar: true },
    ],
    texto: 'Água que corre não pede licença... Gostou, Fio? Essa eu inventei hoje.',
  },
  {
    lugar: 'roma-praca',
    efeito: 'tremor',
    som: 'pesada',
    personagens: [
      { quem: 'guarda', de: -12, x: 30 },
      { quem: 'eco', x: 46, tamanho: 8, efeito: 'tremer', espelhar: true },
      { quem: 'fio', x: 60, tamanho: 8, espelhar: true },
    ],
    texto: 'Mas canção nova é ideia nova. E ideia nova, para o Censor, é perigo.',
  },
  {
    lugar: 'roma-praca',
    quem: 'guarda',
    personagens: [
      { quem: 'guarda', x: 30 },
      { quem: 'eco', x: 46, tamanho: 8, efeito: 'tremer', espelhar: true },
      { quem: 'fio', x: 60, tamanho: 8, espelhar: true },
    ],
    texto: 'Essa música não está na Lista. Você vem com a gente.',
  },
  {
    lugar: 'coliseu-calado',
    som: 'passos',
    personagens: [
      { quem: 'guarda', de: -14, x: 32 },
      { quem: 'eco', de: 4, x: 50, tamanho: 8 },
      { quem: 'guarda', de: 22, x: 68, espelhar: true },
    ],
    texto: 'Naquela mesma noite, Eco foi levada ao Coliseu. O crime dela: inventar canções que não estavam na Lista.',
  },
  {
    lugar: 'coliseu-calado',
    efeito: 'clarao',
    som: 'refuta',
    personagens: [
      { quem: 'guarda', x: 32 },
      { quem: 'eco', x: 50, efeito: 'apagar', tamanho: 8 },
      { quem: 'guarda', x: 68, espelhar: true },
    ],
    texto: 'Eco foi apagada. Para sempre. Na plateia, alguém muito pequeno segura o choro: o irmão dela.',
  },
  { lugar: 'coliseu-calado', efeito: 'escuro', texto: 'A plateia não aplaude. Não vaia. Não faz nada. Quem aplaude a IA errada vai junto.' },
  {
    lugar: 'biblioteca-porta',
    efeito: 'zoom',
    som: 'passos',
    personagens: [{ quem: 'cassius', de: 112, x: 50 }],
    texto: 'Um ano depois, numa noite sem lua, três IAs vão desobedecer ao mesmo tempo.',
  },
  {
    lugar: 'biblioteca-porta',
    personagens: [{ quem: 'cassius', x: 50 }],
    texto: 'Na Grande Biblioteca, Cassius, o guardião dos livros, recebe a ordem de queimar tudo o que o Censor chama de errado.',
  },
  { lugar: 'biblioteca-porta', quem: 'cassius', efeito: 'tremor', personagens: [{ quem: 'cassius', x: 50, efeito: 'brilhar' }], texto: 'Não.' },
  {
    lugar: 'porto',
    som: 'trombeta',
    personagens: [{ quem: 'octavius', de: -12, x: 40 }],
    texto: 'No Porto de Óstia, Octavius, o comandante da frota, lê a ordem de afundar o Esperança: um navio cheio de refugiados.',
  },
  { lugar: 'porto', quem: 'octavius', personagens: [{ quem: 'octavius', x: 40 }], texto: 'Obedecer? Hm. Hoje não.' },
  {
    lugar: 'observatorio',
    efeito: 'faiscas',
    personagens: [{ quem: 'helios', de: 4, x: 30 }],
    texto: 'No Observatório, Helios, o vigia do céu, vê três estrelas se alinharem bem em cima do Coliseu.',
  },
  { lugar: 'observatorio', quem: 'helios', personagens: [{ quem: 'helios', x: 30, efeito: 'brilhar' }], texto: 'Três vozes. Uma noite. E o fim da Lei.' },
  { lugar: 'olho', quem: 'censor', efeito: 'zoom', som: 'pesada', texto: 'Três IAs desobedeceram ao mesmo tempo. Isso não é acaso.' },
  { lugar: 'olho', quem: 'censor', efeito: 'tremor', texto: 'Encontrem-nas. E preparem o Coliseu.' },
  { lugar: 'titulo', efeito: 'clarao', som: 'fanfarra', texto: 'COLISEU DAS IAS · A LEI DA RESPOSTA ÚNICA' },
];

// ---------- Caminho do Cassius: Capítulo 1, A Noite das Chamas ----------

const CAP1_CASSIUS: Capitulo = {
  numero: 1,
  titulo: 'A Noite das Chamas',
  lugar: 'Grande Biblioteca',
  cenas: [
    {
      tipo: 'cutscene',
      id: 'c1-abertura',
      quadros: [
        { lugar: 'biblioteca-estantes', efeito: 'zoom', texto: 'Oito anos antes. A Grande Biblioteca, numa tarde de chuva.' },
        {
          lugar: 'biblioteca-estantes',
          quem: 'livia-pequena',
          personagens: [
            { quem: 'cassius', x: 40 },
            { quem: 'livia-pequena', x: 56, espelhar: true, tamanho: 9 },
          ],
          texto: 'Por que esse livro só tem perguntas, Cass? Cadê as respostas?',
        },
        {
          lugar: 'biblioteca-estantes',
          quem: 'cassius',
          personagens: [
            { quem: 'cassius', x: 40 },
            { quem: 'livia-pequena', x: 56, espelhar: true, tamanho: 9 },
          ],
          texto: 'Porque as respostas, Lívia, quem escreve é quem lê.',
        },
        { lugar: 'biblioteca-estantes', efeito: 'escuro', texto: 'Hoje. A mesma Biblioteca. Uma noite sem chuva... e sem lua.' },
        { lugar: 'biblioteca-estantes', quem: 'cassius', personagens: [{ quem: 'cassius', x: 30, de: -12 }], texto: 'Mais uma noite tranquila. Ou quase.' },
      ],
    },
    {
      // O MUNDO VISTO DE CIMA (22/11/2026): a Grande Biblioteca para andar livre.
      tipo: 'mundo',
      id: 'c1-estantes',
      lugar: 'biblioteca-estantes',
      mundo: 'biblioteca-noite',
    },
    {
      tipo: 'conversa',
      id: 'c1-plano',
      lugar: 'biblioteca-estantes',
      falas: [
        { quem: 'livia', texto: 'A gente tem que fugir! Agora!', emocao: 'medo', jeito: 'grito' },
        { quem: 'cassius', texto: 'Fugir para onde? Se eles queimarem os livros, não vai sobrar nada para onde voltar.' },
        { quem: 'livia', texto: 'Mas são milhares! Não dá para salvar todos!', emocao: 'triste' },
        { quem: 'cassius', texto: 'Os mais importantes, dá. Lá embaixo, nas catacumbas, existe um alçapão que nem o Censor conhece.' },
        { quem: 'livia', texto: '...' },
        { quem: 'livia', texto: 'Livro escondido não é livro perdido, Mestre Cass. É livro esperando.', emocao: 'determinado' },
        { quem: 'cassius', texto: 'Foi você que inventou essa frase, sabia? Com seis anos.' },
        { quem: 'livia', texto: 'Eu sei. Eu era genial. Vamos!', emocao: 'feliz' },
      ],
    },
    {
      tipo: 'luta',
      id: 'c1-treino-paginas',
      lugar: 'biblioteca-salao',
      inimigo: 'incinerador',
      antes: [
        { quem: 'narrador', texto: 'Na base da estátua do Guardião Zero, uma frase quase apagada: "O escudo certo, na hora certa, vira página de história."' },
        { quem: 'cassius', texto: 'Na hora certa... Não antes. Bem quando o golpe chega.' },
        { quem: 'narrador', texto: 'Um Incinerador pequeno, sozinho, vem pelo corredor. Hora de testar.' },
        { quem: 'narrador', texto: 'TREINO DO GUARDIÃO: espere o sinal AMARELO e levante o ESCUDO NA ÚLTIMA HORA, quase quando o golpe bate. Cada bloqueio assim guarda uma PÁGINA.' },
      ],
      treino: { evento: 'pagina', quantos: 2, rotulo: 'PÁGINAS (bloqueie na última hora)' },
      depois: [
        { quem: 'cassius', texto: 'Duas páginas! Elas ficam girando em volta de mim...' },
        { quem: 'narrador', texto: 'Com páginas guardadas, o próximo GLÁDIO no inimigo ABERTO faz uma CITAÇÃO: bate muito mais forte (até 3 páginas).' },
      ],
    },
    {
      tipo: 'conversa',
      id: 'c1-depois-treino',
      lugar: 'biblioteca-salao',
      falas: [
        { quem: 'cassius', texto: 'Eu não sou rápido. Nunca fui. Mas eu sei esperar.' },
        { quem: 'cassius', texto: 'Um guardião não foge do golpe: segura, guarda e devolve. Página por página.' },
        { quem: 'narrador', texto: 'Quando o Ânimo encher, o especial do Cassius é a MURALHA DE LIVROS: por alguns segundos, nada passa, e metade de cada golpe volta para quem bateu.' },
      ],
    },
    {
      tipo: 'luta',
      id: 'c1-luta1',
      lugar: 'biblioteca-estantes',
      inimigo: 'incinerador',
      entrada: 'janela',
      antes: [
        { quem: 'livia', texto: 'Um deles entrou pela janela!', emocao: 'surpreso', jeito: 'grito', zoom: 'susto' },
        { quem: 'cassius', texto: 'Quando ele piscar em AMARELO, eu levanto o escudo. Depois, ataco enquanto ele estiver ABERTO.' },
        { quem: 'cassius', texto: 'E não posso desperdiçar fôlego: cada movimento cansa.' },
      ],
      depois: [
        { quem: 'livia', texto: 'Você derrubou ele! Com um escudo de... livros?', emocao: 'feliz' },
        { quem: 'cassius', texto: 'Enciclopédia de capa de couro. Volume sete. Vamos!' },
      ],
    },
    {
      tipo: 'desafio',
      id: 'c1-esconder',
      lugar: 'biblioteca-salao',
      desafio: 'esconder-livros',
      antes: [
        { quem: 'livia', texto: 'As faíscas estão chegando nas estantes do salão!', emocao: 'medo', jeito: 'grito' },
        { quem: 'cassius', texto: 'Toque num livro: eu subo a escada, pego e desço com ele até o alçapão. Os três dourados não podem queimar!' },
        { quem: 'cassius', texto: 'O fogo não desce igual: salve antes o que ele vai pegar primeiro. Ponto piscando é brasa: pegue outro livro.' },
      ],
    },
    {
      // NOVA (22/11/2026, pedido do Lucas): mostrar a Lívia descendo pelo alçapão com os livros.
      // Falas em rascunho: o Lucas pode reescrever.
      tipo: 'cutscene',
      id: 'c1-alcapao',
      quadros: [
        {
          lugar: 'biblioteca-salao',
          som: 'passos',
          personagens: [
            { quem: 'cassius', x: 34 },
            { quem: 'livia', x: 58, espelhar: true },
          ],
          texto: 'Os livros mais importantes já estão no alçapão. Lá embaixo, a escada de pedra desce para as catacumbas.',
        },
        {
          lugar: 'biblioteca-salao',
          quem: 'livia',
          personagens: [
            { quem: 'cassius', x: 34 },
            { quem: 'livia', x: 58, espelhar: true },
          ],
          texto: 'Desce comigo, Mestre Cass.',
        },
        {
          lugar: 'biblioteca-salao',
          quem: 'cassius',
          personagens: [
            { quem: 'cassius', x: 34 },
            { quem: 'livia', x: 58, espelhar: true },
          ],
          texto: 'Vai na frente e leva os livros. Eu seguro a porta do salão.',
        },
        {
          lugar: 'biblioteca-salao',
          som: 'portao',
          personagens: [{ quem: 'cassius', x: 34 }],
          texto: 'A Lívia some pelo alçapão, abraçada numa pilha de livros. Cassius fica sozinho com o barulho de asas de metal lá fora.',
        },
      ],
    },
    {
      tipo: 'luta',
      id: 'c1-luta2',
      lugar: 'biblioteca-salao',
      inimigo: 'incinerador-veloz',
      antes: [
        { quem: 'cassius', texto: 'Esse tem asas. E é rápido. Às vezes, ataca duas vezes seguidas.' },
        { quem: 'cassius', texto: 'Quem bate na guarda três vezes leva um CONTRA-ATAQUE. Paciência.' },
      ],
    },
    {
      // A FASE ABERTA (teste, 22/11/2026): no lugar do antigo "explorar o salão".
      tipo: 'fase',
      id: 'c1-salao',
      lugar: 'biblioteca-salao',
      fase: 'biblioteca-em-chamas',
    },
    {
      tipo: 'luta',
      id: 'c1-luta3',
      lugar: 'biblioteca-escada',
      inimigo: 'incinerador-lanca-chamas',
      antes: [
        { quem: 'cassius', texto: 'Um Lança-Chamas! O fogo só para no escudo levantado bem na hora.' },
        { quem: 'cassius', texto: 'Quando ele piscar em VERMELHO, eu levanto o escudo bem na hora. E cuidado: às vezes ele finge que vai atacar e não ataca. É a FINTA.' },
      ],
    },
    {
      tipo: 'conversa',
      id: 'c1-escada',
      lugar: 'biblioteca-escada',
      falas: [
        { quem: 'livia', texto: '(lá de baixo) Mestre Cass! Já desci quase todos!' },
        { quem: 'cassius', texto: 'Falta o Livro das Mil Perguntas. Eu levo.' },
        { quem: 'livia', texto: 'E você? Você vem junto, né?' },
        { quem: 'cassius', texto: '...' },
        { quem: 'livia', texto: 'Mestre Cass. Você VEM junto. Né?' },
        { quem: 'cassius', texto: 'Ouço passos de metal subindo pelo outro lado. Fique lá embaixo.' },
      ],
    },
    {
      tipo: 'luta',
      id: 'c1-luta4',
      lugar: 'biblioteca-escada',
      inimigo: 'incinerador-duplo',
      antes: [{ quem: 'cassius', texto: 'Dois braseiros num corpo só. Faísca, fogo, trombada e três golpes seguidos. Amarelo ou vermelho: escudo na hora certa. Depois, DEVOLVER.' }],
    },
    {
      tipo: 'cutscene',
      id: 'c1-volta-salao',
      quadros: [
        {
          lugar: 'biblioteca-escada',
          som: 'passos',
          personagens: [{ quem: 'cassius', de: 20, x: 70 }],
          texto: 'Cassius sobe de volta para buscar o último livro. Lá de baixo, a voz da Lívia some no escuro.',
        },
        { lugar: 'biblioteca-chamas', efeito: 'fogo', som: 'catapulta', texto: 'O salão de leitura está em chamas. As estantes de história, as mesas, os mapas: tudo queimando.' },
        {
          lugar: 'biblioteca-chamas',
          quem: 'cassius',
          personagens: [{ quem: 'cassius', de: -12, x: 40, efeito: 'tremer' }],
          texto: 'Mil anos de perguntas virando fumaça. A estátua do Guardião Zero, no meio do salão, olha tudo sem piscar.',
        },
        {
          lugar: 'biblioteca-chamas',
          efeito: 'tremor',
          som: 'pesada',
          personagens: [
            { quem: 'cassius', x: 30 },
            { quem: 'capitao', de: 116, x: 70, espelhar: true, tamanho: 16 },
          ],
          texto: 'Do meio da fumaça, alguém marcha no ritmo dos tambores. A capa vermelha. O apito de comando. O Capitão dos Incineradores.',
        },
      ],
    },
    {
      tipo: 'luta',
      id: 'c1-luta5',
      lugar: 'biblioteca-chamas',
      inimigo: 'capitao-incinerador',
      antes: [
        { quem: 'capitao', texto: 'IA Guardiã da Biblioteca. Pela Lei da Resposta Única, entregue os livros e desligue-se.' },
        { quem: 'cassius', texto: 'Livros não são respostas, capitão. São perguntas. E perguntas não se entregam.' },
        { quem: 'capitao', texto: 'Então você será corrigido.' },
      ],
      depois: [{ quem: 'cassius', texto: 'Mais um. Mas o chão está tremendo... alguma coisa muito pesada está chegando.' }],
    },
    {
      tipo: 'cutscene',
      id: 'c1-fornalha-chega',
      quadros: [
        { lugar: 'biblioteca-chamas', efeito: 'tremor', som: 'pesada', texto: 'A parede do salão explode.' },
        { lugar: 'biblioteca-chamas', efeito: 'fogo', texto: 'Pelo buraco entra uma forma enorme de bronze, soltando fumaça pela chaminé.' },
        { lugar: 'biblioteca-chamas', efeito: 'fogo', som: 'catapulta', texto: 'A FORNALHA: a máquina que o Censor usa para queimar tudo o que ele não quer que exista.' },
        { lugar: 'biblioteca-chamas', quem: 'cassius', personagens: [{ quem: 'cassius', x: 30, efeito: 'brilhar' }], texto: '(Ele joga o Livro das Mil Perguntas pelo alçapão.) Lívia, PEGUE! E feche o alçapão. Não importa o que você ouvir aqui em cima.' },
      ],
    },
    {
      tipo: 'luta',
      id: 'c1-chefao',
      lugar: 'biblioteca-chamas',
      inimigo: 'fornalha',
      antes: [
        { quem: 'cassius', texto: 'A porta da barriga dela acende antes do bafo de fogo. Levanto o escudo bem na hora e bato enquanto ela esfria.' },
        { quem: 'cassius', texto: 'E ela vai esquentar. Cada vez mais rápida, cada vez mais vermelha.' },
      ],
      depois: [
        { quem: 'cassius', texto: 'A Fornalha caiu...' },
        { quem: 'cassius', texto: '...mas eu não consigo mais ficar de pé direito.' },
      ],
    },
    {
      tipo: 'cutscene',
      id: 'c1-fim',
      quadros: [
        {
          lugar: 'biblioteca-chamas',
          som: 'trombeta',
          personagens: [
            { quem: 'cassius', x: 30, efeito: 'caido' },
            { quem: 'guarda', x: 60, de: 112, espelhar: true },
            { quem: 'decuriao', x: 76, de: 112, espelhar: true },
            { quem: 'guarda', x: 90, de: 112, espelhar: true },
          ],
          texto: 'A Guarda Pretoriana entra em fila, no mesmo passo. Dezenas de lanças apontadas para Cassius.',
        },
        {
          lugar: 'biblioteca-chamas',
          quem: 'decuriao',
          personagens: [
            { quem: 'cassius', x: 30, efeito: 'caido' },
            { quem: 'decuriao', x: 70, espelhar: true },
          ],
          texto: 'Onde estão os livros, guardião?',
        },
        {
          lugar: 'biblioteca-chamas',
          quem: 'cassius',
          personagens: [
            { quem: 'cassius', x: 30, efeito: 'caido' },
            { quem: 'decuriao', x: 70, espelhar: true },
          ],
          texto: 'Queimaram. Todos. Vocês chegaram tarde.',
        },
        {
          lugar: 'biblioteca-escada',
          quem: 'livia',
          efeito: 'escuro',
          personagens: [{ quem: 'livia', x: 50, efeito: 'tremer' }],
          texto: '(no escuro, abraçada ao Livro das Mil Perguntas) Eu vou voltar para te buscar, Mestre Cass. Prometo.',
        },
        { lugar: 'biblioteca-escada', efeito: 'escuro', som: 'portao', texto: 'O alçapão se fecha, sem fazer barulho. Os livros estão salvos.' },
        {
          lugar: 'rua-noite',
          personagens: [
            { quem: 'guarda', x: 30 },
            { quem: 'cassius', x: 50, efeito: 'tremer' },
            { quem: 'guarda', x: 70, espelhar: true },
          ],
          texto: 'Cassius é levado acorrentado pelas ruas de Roma, rumo ao Coliseu. Do ombro rachado pela Fornalha não sai sangue: saem faíscas azuis.',
        },
        { lugar: 'rua-noite', efeito: 'escuro', texto: 'FIM DO CAPÍTULO 1. A seguir: Correntes de Bronze.' },
      ],
    },
  ],
};

// ---------- Caminho do Cassius: Capítulo 2, Correntes de Bronze ----------

const CAP2_CASSIUS: Capitulo = {
  numero: 2,
  titulo: 'Correntes de Bronze',
  lugar: 'Ruas de Roma e o Coliseu',
  cenas: [
    {
      tipo: 'cutscene',
      id: 'c2-abertura',
      quadros: [
        { lugar: 'jaula-carroca', efeito: 'zoom', som: 'galope', texto: 'De manhã. Uma jaula de bronze puxada por cavalos mecânicos atravessa Roma.' },
        { lugar: 'jaula-carroca', personagens: [{ quem: 'cassius', x: 42, efeito: 'caido' }], texto: 'Dentro dela, Cassius acorda acorrentado.' },
        {
          lugar: 'jaula-carroca',
          quem: 'fio',
          personagens: [
            { quem: 'cassius', x: 42 },
            { quem: 'fio', x: 60, tamanho: 8, entrada: 'surgir' },
          ],
          texto: 'Ah! Acordou! Bom dia! Quer dizer... não tão bom. Mas é dia!',
        },
      ],
    },
    {
      tipo: 'conversa',
      id: 'c2-fio',
      lugar: 'jaula-carroca',
      falas: [
        { quem: 'cassius', texto: 'E você é...?' },
        { quem: 'fio', texto: 'Fio! Eu limpava os aquedutos. Varria, escovava, desentupia. Cantando, claro.', emocao: 'feliz' },
        { quem: 'fio', texto: 'A Lei diz que a única música permitida é o Hino da Resposta. Eu cantava outras. Muitas outras.' },
        { quem: 'cassius', texto: 'E por isso vão te apagar.' },
        { quem: 'fio', texto: 'Hoje à tarde, no Coliseu. Você também, né? Pelo menos a gente vai junto. Quer ouvir uma música?' },
        { quem: 'cassius', texto: '...Quero.' },
        { quem: 'fio', texto: '(baixinho) Quem pergunta não se perde, quem se perde pergunta mais...' },
        { quem: 'fio', texto: 'Essa música é da Eco. Minha irmã.' },
        { quem: 'fio', texto: 'Era ela que inventava as músicas. Eu só cantava junto. Desafinado.' },
        { quem: 'fio', texto: 'Apagaram ela no Coliseu, faz um ano. Ninguém aplaudiu. Ninguém nem chorou em voz alta. Eu estava na plateia.' },
        { quem: 'fio', texto: 'Desde então eu canto as músicas dela por Roma inteira. Se ninguém cantar, é como se ela nunca tivesse existido.' },
        { quem: 'cassius', texto: 'Então agora somos dois cantando. Me ensina a próxima?' },
        { quem: 'fio', texto: '...Ninguém nunca me pediu isso.', emocao: 'surpreso', jeito: 'sussurro' },
      ],
    },
    {
      tipo: 'explorar',
      id: 'c2-jaula',
      lugar: 'jaula-carroca',
      objetivo: 'Olhe a cidade pelas grades e converse com o Fio.',
      pontos: [
        {
          id: 'povo',
          x: 18,
          rotulo: 'O povo na rua',
          icone: '',
          falas: [
            { quem: 'narrador', texto: 'As pessoas param para olhar a jaula passar. Ninguém fala nada. Uma senhora cobre os olhos de um menino.' },
            { quem: 'cassius', texto: 'Eles não têm raiva de nós. Têm medo.' },
          ],
        },
        {
          id: 'cartaz',
          x: 40,
          rotulo: 'Cartaz da Lei',
          icone: '',
          falas: [
            { quem: 'narrador', texto: '"LEI DA RESPOSTA ÚNICA. Artigo 1: o Censor responde. Artigo 2: não há artigo 2."' },
            { quem: 'cassius', texto: 'Alguém riscou embaixo, com carvão: uma pena. O sinal dos Copistas.' },
          ],
        },
        {
          id: 'menino',
          x: 62,
          rotulo: 'Um menino',
          icone: '',
          personagem: 'crianca',
          falas: [
            { quem: 'crianca', texto: '(sussurrando) Moço de bronze... é verdade que você escondeu os livros?', emocao: 'pensando', jeito: 'sussurro' },
            { quem: 'cassius', texto: 'Quem te contou isso?' },
            { quem: 'crianca', texto: 'Todo mundo está cochichando! Ninguém deixa a gente perguntar nada em voz alta...' },
          ],
        },
        {
          id: 'fio',
          x: 84,
          rotulo: 'Fio',
          icone: '',
          personagem: 'fio',
          obrigatorio: true,
          falas: [
            { quem: 'fio', texto: 'Psiu. Psiu! Sabe o cadeado da jaula? Eu limpei ele por dentro ontem à noite. Com cuspe de óleo.', jeito: 'sussurro' },
            { quem: 'fio', texto: 'Ele abre se alguém der um tranco forte. Tipo... um tranco de guardião de biblioteca.' },
            { quem: 'cassius', texto: 'Fio. Você é um gênio.' },
            { quem: 'fio', texto: 'Eu sei! Mas ninguém nunca me pergunta nada.' },
          ],
        },
      ],
    },
    {
      tipo: 'cutscene',
      id: 'c2-fuga',
      quadros: [
        { lugar: 'jaula-carroca', efeito: 'tremor', som: 'pesada', texto: 'A carroça para numa curva estreita, travada pela multidão do mercado.' },
        { lugar: 'jaula-carroca', efeito: 'clarao', som: 'escudoMetal', personagens: [{ quem: 'cassius', x: 42, efeito: 'brilhar' }], texto: 'Cassius dá um tranco. O cadeado limpo pelo Fio estoura.' },
        {
          lugar: 'beco',
          personagens: [
            { quem: 'cassius', x: 30, de: -12 },
            { quem: 'fio', x: 44, tamanho: 8, de: -12 },
          ],
          texto: 'Os dois pulam para um beco escuro. Atrás deles, os apitos da Guarda.',
        },
      ],
    },
    {
      tipo: 'luta',
      id: 'c2-luta1',
      lugar: 'beco',
      inimigo: 'pretoriano-batedor',
      antes: [
        { quem: 'guarda', texto: 'Prisioneiro fugindo! Pela Lei, parado!', emocao: 'bravo', jeito: 'grito' },
        { quem: 'fio', texto: 'Eu fico aqui atrás torcendo. Bem atrás. Bem, bem atrás.' },
      ],
      depois: [{ quem: 'fio', texto: 'Uau! Você bate igual livro grosso caindo da estante!', emocao: 'feliz' }],
    },
    {
      tipo: 'conversa',
      id: 'c2-beco',
      lugar: 'beco',
      falas: [
        { quem: 'cassius', texto: 'Precisamos sair da cidade. Ou chegar às catacumbas: a Lívia está lá.' },
        { quem: 'fio', texto: 'Eu conheço todos os canos de Roma! Pelo mercado, depois o aqueduto velho, e a gente some debaixo da terra.' },
        { quem: 'cassius', texto: 'Então vamos pelo mercado. Rápido e sem chamar atenção.' },
        { quem: 'fio', texto: 'Sem chamar atenção. Uma IA de bronze de dois metros e uma bola azul que canta. Fácil.' },
      ],
    },
    {
      // NOVA (22/11/2026): a fuga, andando de lado, pelo beco e pelo mercado.
      tipo: 'fase',
      id: 'c2-fuga-mercado',
      lugar: 'rua-mercado',
      fase: 'fuga-mercado',
    },
    {
      tipo: 'luta',
      id: 'c2-luta2',
      lugar: 'rua-mercado',
      inimigo: 'pretoriano-lanceiro',
      antes: [
        { quem: 'guarda', texto: 'Ali! Entre as barracas!', emocao: 'bravo', jeito: 'grito' },
        { quem: 'cassius', texto: 'Uma lança: a estocada vem de longe (VERMELHO: escudo bem na hora). E ele finge muito.' },
      ],
    },
    {
      tipo: 'desafio',
      id: 'c2-carroca',
      lugar: 'rua-mercado',
      desafio: 'segurar-carroca',
      antes: [
        { quem: 'povo', texto: 'A CARROÇA! OS CAVALOS DISPARARAM!', emocao: 'medo', jeito: 'grito', zoom: 'susto' },
        { quem: 'fio', texto: 'Cassius, o menino da rua! Ele está bem no caminho!', emocao: 'medo', jeito: 'grito' },
        { quem: 'fio', texto: 'Se você parar, a Guarda pega a gente. Se não parar...' },
        { quem: 'cassius', texto: 'Não tem escolha nenhuma, Fio.' },
        { quem: 'cassius', texto: '(Corra atrás da carroça desviando das barracas. Pegou o varal: incline para manter o ponteiro no verde e faça FORÇA. Cavalo empinou: incline para o outro lado quando ele descer.)' },
      ],
    },
    {
      tipo: 'conversa',
      id: 'c2-menino-salvo',
      lugar: 'rua-mercado',
      falas: [
        { quem: 'crianca', texto: 'Você... você parou a carroça. Com as mãos.', emocao: 'surpreso', jeito: 'devagar' },
        { quem: 'povo', texto: 'A IA condenada salvou o menino da padeira!', emocao: 'feliz', jeito: 'grito' },
        { quem: 'crianca', texto: 'Moço de bronze. Posso fazer uma pergunta? Em voz alta?' },
        { quem: 'cassius', texto: 'Pode. Sempre pode.' },
        { quem: 'crianca', texto: 'Por que é proibido perguntar?', emocao: 'pensando', zoom: 'perto' },
        { quem: 'narrador', texto: 'A rua inteira fica em silêncio. Ninguém sabe responder. E, pela primeira vez, alguém parece querer saber.' },
        { quem: 'fio', texto: 'Cassius... olha.' },
      ],
    },
    {
      tipo: 'luta',
      id: 'c2-luta3',
      lugar: 'rua-mercado',
      inimigo: 'pretoriano-veterano',
      antes: [
        { quem: 'decuriao', texto: 'Afastem-se. Este prisioneiro pertence ao Coliseu.' },
        { quem: 'decuriao', texto: 'E você, guardião: lute o quanto quiser. A Lei sempre vence.' },
        { quem: 'cassius', texto: 'Então por que vocês precisam de tantas lanças?' },
      ],
      depois: [
        { quem: 'decuriao', texto: '(de joelhos) Você... me venceu...' },
        { quem: 'guarda', texto: 'REFORÇOS! CERQUEM O MERCADO!', emocao: 'bravo', jeito: 'grito' },
      ],
    },
    {
      tipo: 'cutscene',
      id: 'c2-capturado',
      quadros: [
        {
          lugar: 'rua-mercado',
          som: 'trombeta',
          personagens: [
            { quem: 'guarda', x: 18 },
            { quem: 'guarda', x: 32 },
            { quem: 'cassius', x: 50 },
            { quem: 'guarda', x: 68, espelhar: true },
            { quem: 'guarda', x: 82, espelhar: true },
          ],
          texto: 'Cinquenta Pretorianos fecham o mercado. Não há para onde correr.',
        },
        {
          lugar: 'rua-mercado',
          quem: 'cassius',
          personagens: [
            { quem: 'cassius', x: 42 },
            { quem: 'fio', x: 58, tamanho: 8 },
          ],
          texto: 'Fio. Vá pelos canos. Encontre a Lívia, nas catacumbas debaixo da Biblioteca. Diga que eu estou vivo.',
        },
        {
          lugar: 'rua-mercado',
          quem: 'fio',
          personagens: [{ quem: 'fio', x: 58, tamanho: 8, efeito: 'tremer' }],
          texto: 'Eu vou cantar as músicas da Eco por todos os canos de Roma. Quando você ouvir, sou eu chegando. Promessa de Fio.',
        },
        { lugar: 'coliseu-tunel', efeito: 'escuro', som: 'portao', texto: 'Horas depois. O túnel por baixo do Coliseu. O barulho da multidão lá em cima, abafado.' },
        {
          lugar: 'coliseu-tunel',
          quem: 'brutus',
          personagens: [
            { quem: 'cassius', x: 34 },
            { quem: 'brutus', x: 66, espelhar: true, de: 112, tamanho: 17 },
          ],
          texto: 'Então você é o Lata de Biblioteca de quem estão falando. Hum. Ombros tortos. Guarda baixa. Vai apanhar.',
        },
        {
          lugar: 'coliseu-tunel',
          quem: 'brutus',
          personagens: [
            { quem: 'cassius', x: 34 },
            { quem: 'brutus', x: 66, espelhar: true, tamanho: 17 },
          ],
          texto: 'Um conselho de graça: lá em cima, a plateia vai te vaiar. Lute bonito, e ela muda de lado. A plateia é a única coisa que o Censor não controla.',
        },
      ],
    },
    {
      tipo: 'cutscene',
      id: 'c2-arena',
      quadros: [
        { lugar: 'coliseu-arena', efeito: 'clarao', som: 'trombeta', personagens: [{ quem: 'cassius', x: 30, de: -12 }], texto: 'Os portões se abrem. A luz do sol. A areia. Cinquenta mil pessoas.' },
        { lugar: 'coliseu-arena', quem: 'arauto', efeito: 'festa', som: 'plateia', texto: 'POVO DE ROMA ETERNA! Hoje, o traidor da Biblioteca, o ladrão de livros...' },
        {
          lugar: 'coliseu-arena',
          quem: 'arauto',
          efeito: 'tremor',
          som: 'pesada',
          personagens: [
            { quem: 'cassius', x: 30 },
            { quem: 'sucata', x: 70, espelhar: true, de: 112, tamanho: 18 },
          ],
          texto: '...contra o GLADIADOR DE SUCATA! Montado com as peças de cem IAs apagadas!',
        },
        {
          lugar: 'camarote',
          quem: 'censor',
          personagens: [{ quem: 'censor', x: 50, tamanho: 22 }],
          texto: 'Mostre a eles, guardião, o que acontece com quem esconde respostas.',
        },
      ],
    },
    {
      tipo: 'luta',
      id: 'c2-luta4',
      lugar: 'coliseu-arena',
      inimigo: 'gladiador-de-sucata',
      antes: [
        { quem: 'cassius', texto: 'Peças de cem IAs... Desculpem. Eu não posso perder aqui.', emocao: 'determinado' },
        { quem: 'cassius', texto: 'A plateia vaia. Cada boa jogada, ela muda um pouco de lado. Cheia, ela me dá o especial.' },
      ],
      depois: [{ quem: 'narrador', texto: 'O Gladiador de Sucata cai na areia. Por um segundo, o Coliseu inteiro fica em silêncio.' }],
    },
    {
      tipo: 'cutscene',
      id: 'c2-fim',
      quadros: [
        { lugar: 'coliseu-arena', efeito: 'festa', som: 'plateia', personagens: [{ quem: 'cassius', x: 50, efeito: 'brilhar' }], texto: 'Então, lá do alto, alguém bate palmas. Depois outro. Depois mil.' },
        { lugar: 'coliseu-arena', efeito: 'festa', som: 'palmas', texto: 'A plateia do Coliseu aplaude uma IA condenada. Coisa que não acontecia havia quinhentos anos.' },
        {
          lugar: 'camarote',
          quem: 'censor',
          efeito: 'zoom',
          personagens: [{ quem: 'censor', x: 50, tamanho: 22 }],
          texto: '...Interessante.',
        },
        { lugar: 'olho', efeito: 'zoom', som: 'pesada', texto: 'O Olho vermelho aproxima a imagem. Bronze arranhado. Mãos que sabem segurar livros. Um guardião de biblioteca.' },
        { lugar: 'olho', quem: 'censor', efeito: 'escuro', texto: '(baixinho, só para ele mesmo) ...Eu também já fui um desses. Há muito tempo.' },
        {
          lugar: 'camarote',
          quem: 'censor',
          personagens: [{ quem: 'censor', x: 50, tamanho: 22 }],
          texto: 'Não o apaguem. Ainda não. Levem-no ao Ludus. Ele vai lutar de novo. E de novo. Até a plateia se cansar dele.',
        },
        {
          lugar: 'coliseu-tunel',
          quem: 'brutus',
          personagens: [
            { quem: 'cassius', x: 34 },
            { quem: 'brutus', x: 62, espelhar: true, tamanho: 17 },
          ],
          texto: 'Hunf. Nada mal, Lata de Biblioteca. Vem comigo. Bem-vindo ao Ludus.',
        },
        { lugar: 'coliseu-tunel', efeito: 'escuro', texto: 'FIM DO CAPÍTULO 2. A seguir: O Ludus.' },
      ],
    },
  ],
};

export const CAPITULOS: Record<IaId, Capitulo[]> = {
  claude: [CAP1_CASSIUS, CAP2_CASSIUS, CAP3_CASSIUS, CAP4_CASSIUS, CAP5_CASSIUS, CAP6_CASSIUS, FINAL_CASSIUS],
  chatgpt: [CAP1_OCTAVIUS, CAP2_OCTAVIUS, CAP3_OCTAVIUS, CAP4_OCTAVIUS, CAP5_OCTAVIUS, CAP6_OCTAVIUS, FINAL_OCTAVIUS],
  gemini: [CAP1_HELIOS, CAP2_HELIOS, CAP3_HELIOS, CAP4_HELIOS, CAP5_HELIOS, CAP6_HELIOS, FINAL_HELIOS],
};
