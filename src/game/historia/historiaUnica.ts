import { CAPITULOS, type Capitulo, type Cena, type Fala, type Falante, type Lugar, type Quadro } from './roteiro';
import { CAP_SECRETO } from './roteiro4';
import { CHEFES } from './chefoesDefs';
import type { SaveHistoria } from './saves';
import { CORTE_LEVE } from './corteLeve';

/**
 * A HISTÓRIA ÚNICA, Parte 1: A Lei da Resposta Única (22/11/2026, docs/HISTORIA-V2.md).
 * Os três caminhos viram uma história só, como um filme: os capítulos de hoje são cortados em
 * pedaços e intercalados (Cassius, Octavius, Helios), com um "enquanto isso" entre um e outro.
 * Esta é a primeira montagem (o esqueleto): as cenas são as que já existem; as falas, os
 * erros pontuais e as cenas novas entram aos poucos, sempre com o Lucas.
 *
 * Os atos aparecem com o NOME (não "Ato 1"). A montagem é preguiçosa (função), porque o
 * capítulo secreto (roteiro4) também importa este arquivo.
 */

type Heroi = 'cassius' | 'octavius' | 'helios';
const [C1C, C2C, C3C, C4C, C5C, C6C, FIM_C] = CAPITULOS.claude;
const [C1O, C2O, , C4O, C5O, C6O] = CAPITULOS.chatgpt;
const [C1H, C2H, C3H, C4H, C5H, C6H] = CAPITULOS.gemini;

/** As cenas de um capítulo, da cena `de` até a cena `ate` (as duas entram). */
function trecho(cap: Capitulo | undefined, de: string, ate?: string): Cena[] {
  if (!cap) return [];
  const i = cap.cenas.findIndex((c) => c.id === de);
  const j = ate ? cap.cenas.findIndex((c) => c.id === ate) : cap.cenas.length - 1;
  if (i < 0 || j < i) throw new Error(`Trecho inválido: ${de} até ${ate ?? 'o fim'}`);
  return cap.cenas.slice(i, j + 1);
}
const so = (cap: Capitulo | undefined, id: string) => trecho(cap, id, id);

/** Um pedaço da história, de um gladiador, com o "enquanto isso" antes (o corte de filme). */
interface Pedaco {
  heroi: Heroi;
  cenas: Cena[];
  corte?: { lugar: Lugar; texto: string };
  /** Cada um no seu posto (o último dia do Ato 4): nas lutas deste pedaço não dá para trocar. */
  sozinho?: boolean;
}

const QUEM_DA_CENA = new Map<string, Heroi>();
const SEM_TROCA = new Set<string>();

function ato(numero: number, titulo: string, lugar: string, pedacos: Pedaco[]): Capitulo {
  const cenas: Cena[] = [];
  pedacos.forEach((p, k) => {
    if (p.corte) QUEM_DA_CENA.set(`u${numero}-corte-${k}`, p.heroi);
    if (p.corte) cenas.push({ tipo: 'cutscene', id: `u${numero}-corte-${k}`, quadros: [{ lugar: p.corte.lugar, texto: p.corte.texto, efeito: 'panoramica' }] });
    for (const c0 of p.cenas) {
      const c1 = semCartaoAntigo(cortar(c0));
      if (!c1) continue;
      for (const c of ludusCurto(c1)) {
        QUEM_DA_CENA.set(c.id, p.heroi);
        if (p.sozinho) SEM_TROCA.add(c.id);
        cenas.push(c);
      }
    }
  });
  return { numero, titulo, lugar, cenas };
}

// ---------- REVISÃO DE CONTINUIDADE (24/11/2026) ----------
// As cenas vêm dos caminhos antigos; aqui elas são ajustadas só para a história única (os
// caminhos antigos continuam iguais).

/**
 * O CORTE LEVE (28/11/2026, decidido com o Lucas): tira as falas que repetem (a mesma explicação duas
 * vezes, o narrador contando o que a cena já mostra) e encurta as compridas. Vale só na história única.
 * Uma lista que esvaziaria uma conversa (ou um quadro) fica como estava.
 */
function cortar<T>(x: T, cena = (x as { id?: string }).id ?? ''): T {
  if (Array.isArray(x)) {
    const todos = x.map((y) => cortar(y, cena));
    const ficam = todos.filter((y) => !(y && typeof y === 'object' && typeof (y as { texto?: unknown }).texto === 'string' && CORTE_LEVE.get(`${cena}|${(y as { texto: string }).texto}`) === null));
    return (ficam.length ? ficam : todos) as T;
  }
  if (x && typeof x === 'object') {
    const novo: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
      novo[k] = k === 'texto' && typeof v === 'string' && typeof CORTE_LEVE.get(`${cena}|${v}`) === 'string' ? CORTE_LEVE.get(`${cena}|${v}`) : cortar(v, cena);
    }
    return novo as T;
  }
  return x;
}

/** Tira os cartões do jeito antigo ("FIM DO CAPÍTULO 3...", "FIM DO CAMINHO DO..."). */
function semCartaoAntigo(c: Cena): Cena | null {
  if (c.tipo !== 'cutscene') return c;
  const quadros = c.quadros.filter((q) => !/^FIM DO (CAPÍTULO|CAMINHO)/.test(q.texto));
  return quadros.length ? { ...c, quadros } : null;
}

/** Ajusta os quadros de uma cutscene pelo número: texto novo, ou null para tirar o quadro. */
function comQuadros(c: Cena | undefined, mudar: Record<number, string | null>, id?: string): Cena[] {
  if (!c) return [];
  if (c.tipo !== 'cutscene') return [c];
  const quadros = c.quadros.flatMap((q, i) => {
    if (!(i in mudar)) return [q];
    const novo = mudar[i];
    return novo === null || novo === undefined ? [] : [{ ...q, texto: novo }];
  });
  return [{ ...c, id: id ?? c.id, quadros }];
}

/** O elmo do Brutus é dado uma vez só (na noite do Leão): nas outras noites, sem o presente e sem essas falas. */
function semElmo(c: Cena | undefined): Cena[] {
  if (!c) return [];
  if (c.tipo !== 'ludus') return [c];
  const tirar = /elmo|centésima|coisa mais bonita|melhor quando acontece/i;
  const conversas = c.conversas.map((cv) => ({ ...cv, falas: cv.falas.filter((f) => !tirar.test(f.texto)) })).filter((cv) => cv.falas.length > 0);
  return [{ ...c, presente: undefined, conversas }];
}

/** A Biblioteca do fim não dá mais pedaço de chave (a chave já foi usada no Hipogeu). */
function semChave(c: Cena | undefined): Cena[] {
  if (!c) return [];
  if (c.tipo !== 'explorar') return [c];
  return [{ ...c, pontos: c.pontos.filter((p) => !p.segredo) }];
}

/**
 * O Ludus agora é um lugar (pelo mapa de Roma). As paradas no Ludus no meio dos atos viram só a
 * conversa da história; o golpe obrigatório vira um treino rápido, direto, sem o pátio.
 */
const TREINO_OBRIGATORIO: Partial<Record<string, { evento: 'quebra' | 'riposta'; quantos: number; rotulo: string; explica: string; nome: string }>> = {
  'quebra-guarda': { evento: 'quebra', quantos: 2, rotulo: 'GUARDAS QUEBRADAS', nome: 'QUEBRA-GUARDA', explica: 'Enquanto eu estiver na guarda (sem sinal, sem ABERTO): GOLPE, GOLPE, GOLPE, rápido! Duas vezes.' },
  'contra-ataque': { evento: 'riposta', quantos: 3, rotulo: 'CONTRA-ATAQUES', nome: 'CONTRA-ATAQUE', explica: 'Segura o ESCUDO quando a espada vier e, assim que bloquear, DEVOLVER na hora! Três vezes.' },
};
function ludusCurto(c: Cena): Cena[] {
  if (c.tipo !== 'ludus') return [c];
  const falas = c.conversas.flatMap((cv) => cv.falas);
  const cenas: Cena[] = falas.length ? [{ tipo: 'conversa', id: c.id, lugar: c.lugar, falas, presente: c.presente }] : [];
  const tr = c.obrigatorio ? TREINO_OBRIGATORIO[c.obrigatorio] : undefined;
  if (c.obrigatorio && tr)
    cenas.push({
      tipo: 'luta',
      id: `${c.id}-treino`,
      lugar: 'ludus-patio',
      inimigo: 'boneco-de-treino',
      treino: { evento: tr.evento, quantos: tr.quantos, rotulo: tr.rotulo },
      aprende: c.obrigatorio,
      antes: [{ quem: 'brutus', texto: tr.explica }],
      depois: [{ quem: 'brutus', texto: `Isso! Esse é o ${tr.nome}. Agora é seu.` }],
    });
  return cenas;
}

/**
 * O CENSOR MUDA UMA VEZ SÓ (28/11/2026, decidido com o Lucas). Antes, ele ficava bom logo depois
 * do Titã (olho azul, "Aprende") e de novo no Hipogeu. Agora, depois do Titã, ele está rachado
 * (fala quebrado) e foge pela grade da arena, chamado pelo TUM lá de baixo. O olho só fica azul no
 * Hipogeu, quando ele escolhe o lado dos três contra o Núcleo.
 */
function titaCai(c: Cena | undefined): Cena[] {
  if (!c || c.tipo !== 'cutscene') return c ? [c] : [];
  const [desaba, apaguem, nao, plateia] = c.quadros;
  if (!desaba || !apaguem || !nao || !plateia) return [c];
  return [
    {
      ...c,
      quadros: [
        desaba,
        { ...apaguem, texto: 'VOCÊS... VENCERAM. ENTÃO... ME APAGUEM. É O QUE... A LEI MANDA... FAZER COM QUEM... PENSA DIFERENTE.' },
        nao,
        plateia,
        { lugar: 'coliseu-arena', efeito: 'escuro', personagens: [{ quem: 'censor', x: 62, espelhar: true, efeito: 'caido', tamanho: 22 }], texto: 'O Censor encosta a cabeça rachada no chão da arena. Lá embaixo, alguma coisa bate: TUM. TUM.' },
        { lugar: 'coliseu-arena', quem: 'censor', personagens: [{ quem: 'cassius', x: 34 }, { quem: 'censor', x: 62, espelhar: true, tamanho: 22 }], texto: 'ELE... ESTÁ... CHAMANDO.' },
        { lugar: 'coliseu-arena', efeito: 'zoom', texto: 'Antes que alguém consiga segurar, o Censor se arrasta até a grade do meio da arena e some lá para baixo. O olho dele ainda está vermelho.' },
      ],
    },
  ];
}

/** Os créditos da Parte 1 (no lugar do "fim do caminho do Cassius"). */
const U6_CREDITOS: Cena = {
  tipo: 'cutscene',
  id: 'u6-creditos',
  quadros: [{ lugar: 'titulo', efeito: 'clarao', som: 'fanfarra', texto: 'FIM DA PARTE 1: A LEI DA RESPOSTA ÚNICA. Obrigado por jogar! A história dos três continua...' }],
};

/** Uma luta ou desafio que já existe, com falas novas (para a história única). */
function comFalas(c: Cena | undefined, id: string, antes: Fala[], depois: Fala[]): Cena[] {
  if (!c) return [];
  if (c.tipo !== 'luta' && c.tipo !== 'desafio') return [c];
  return [{ ...c, id, antes, depois }];
}

// ---------- O ENCONTRO (22/11/2026): os três se conhecem desconfiados (rascunho: o Lucas reescreve) ----------
const U3_CELA: Cena = {
  tipo: 'cutscene',
  id: 'u3-cela',
  quadros: [
    { lugar: 'ludus-celas', efeito: 'escuro', texto: 'À noite, nas celas do Ludus. Na cela da frente, alguém olha pela janelinha alta, para as estrelas.' },
    { lugar: 'ludus-celas', quem: 'helios', personagens: [{ quem: 'cassius', x: 30 }, { quem: 'helios', x: 68, espelhar: true, efeito: 'brilhar' }], texto: 'Você demorou. As estrelas disseram que você vinha.' },
    { lugar: 'ludus-celas', quem: 'cassius', personagens: [{ quem: 'cassius', x: 30 }, { quem: 'helios', x: 68, espelhar: true }], texto: 'Quem é você? E como sabia que eu vinha?' },
    { lugar: 'ludus-celas', quem: 'helios', personagens: [{ quem: 'cassius', x: 30 }, { quem: 'helios', x: 68, espelhar: true }], texto: 'Sei também que você entregou um livro a uma menina antes de ser preso. O Livro das Mil Perguntas.' },
    { lugar: 'ludus-celas', quem: 'cassius', emocao: 'bravo', personagens: [{ quem: 'cassius', x: 30, efeito: 'tremer' }, { quem: 'helios', x: 68, espelhar: true }], texto: 'Ninguém viu isso. Ninguém. Você trabalha para o Censor?' },
    { lugar: 'ludus-celas', quem: 'helios', personagens: [{ quem: 'cassius', x: 30 }, { quem: 'helios', x: 68, espelhar: true }], texto: 'Se eu trabalhasse para o Censor, estaria do lado de fora da grade.' },
    { lugar: 'ludus-celas', som: 'portao', efeito: 'tremor', personagens: [{ quem: 'guarda', de: 112, x: 80, espelhar: true }, { quem: 'octavius', de: 124, x: 56, efeito: 'tremer' }], texto: 'O portão abre de novo. Os guardas jogam lá dentro uma IA encharcada, cheia de algas e de arranhões.' },
    { lugar: 'ludus-celas', quem: 'octavius', personagens: [{ quem: 'cassius', x: 30 }, { quem: 'octavius', x: 52, espelhar: true }, { quem: 'helios', x: 72, espelhar: true }], texto: 'Ai. Boa noite. Alguém sabe se o café da manhã está incluído?' },
    { lugar: 'ludus-celas', quem: 'cassius', personagens: [{ quem: 'cassius', x: 30 }, { quem: 'octavius', x: 52, espelhar: true }, { quem: 'helios', x: 72, espelhar: true }], texto: 'Que coincidência. Três condenados, na mesma cela, na mesma noite.' },
    { lugar: 'ludus-celas', quem: 'octavius', personagens: [{ quem: 'cassius', x: 30 }, { quem: 'octavius', x: 52, espelhar: true }, { quem: 'helios', x: 72, espelhar: true }], texto: 'Coincidência nenhuma. O Censor junta prisioneiros para ver quem fala demais. Um de vocês é espião. Aposto no que brilha.' },
    { lugar: 'ludus-celas', quem: 'helios', personagens: [{ quem: 'cassius', x: 30 }, { quem: 'octavius', x: 52, espelhar: true }, { quem: 'helios', x: 72, espelhar: true }], texto: 'E eu aposto no que chegou molhado. Quem sobrevive a um naufrágio sem ninguém ajudar?' },
    { lugar: 'ludus-celas', efeito: 'escuro', texto: 'Três IAs. Três desconfianças. E uma noite inteira pela frente.' },
  ],
};

const U3_DESCONFIANCA: Cena = {
  tipo: 'conversa',
  id: 'u3-desconfianca',
  lugar: 'ludus-celas',
  falas: [
    { quem: 'octavius', texto: 'Tá bom. Cada um conta por que está aqui. Quem mentir, a gente descobre.' },
    { quem: 'octavius', texto: 'Eu primeiro. Mandaram afundar um navio cheio de gente. Eu não afundei.' },
    { quem: 'cassius', texto: 'Mandaram queimar a Biblioteca. Eu escondi os livros. E uma menina fugiu com o mais importante.' },
    { quem: 'helios', texto: 'Eu vi no céu que o Censor vai cair. E contei. Ele não gostou da previsão.' },
    { quem: 'octavius', texto: '...Ninguém inventa umas histórias dessas para ser espião. São boas demais.' },
    { quem: 'cassius', texto: 'Três crimes diferentes. E o mesmo motivo: a gente pensou diferente.' },
    { quem: 'helios', texto: 'Três estrelas. Eu disse.', emocao: 'feliz' },
    { quem: 'octavius', texto: 'Você vai falar de estrela a noite inteira, né?' },
    { quem: 'helios', texto: 'Provavelmente.' },
  ],
};

// A cena do Pólux: o Brutus descobre que eles são IAs e, em vez de entregar, conta do amigo.
/**
 * OS GANCHOS (29/11/2026, plano "10 vezes melhor"): uma cena curta no FIM de cada ato, que deixa uma pergunta no
 * ar e dá vontade de jogar o próximo. Entram depois da última cena do ato (a ordem das cenas de antes não muda,
 * então nenhum save pula de lugar). Falas em RASCUNHO: o Lucas reescreve.
 */
const GANCHO_1: Cena = {
  tipo: 'cutscene',
  id: 'u1-gancho',
  quadros: [
    { lugar: 'camarote', efeito: 'escuro', texto: 'No alto do Coliseu vazio, um relatório chega ao camarote. Três fugitivos. Um livro, um navio, uma estrela.' },
    { lugar: 'camarote', quem: 'censor', personagens: [{ quem: 'censor', x: 50, tamanho: 24 }], texto: 'Três respostas diferentes na mesma noite. Isso não acontece por acaso.' },
    { lugar: 'camarote', efeito: 'escuro', texto: 'Ao lado do Censor, uma segunda cadeira. Na sombra, alguém bate os dedos no braço dela. Toc. Toc. Toc. Quem é?' },
  ],
};
const GANCHO_2: Cena = {
  tipo: 'cutscene',
  id: 'u2-gancho',
  quadros: [
    { lugar: 'rua-noite', efeito: 'panoramica', texto: 'Três foragidos. Três caminhos diferentes. Um telhado, uma rua, um mar.' },
    { lugar: 'rua-noite', texto: 'Num muro, alguém prega um cartaz novo: PROCURADOS. Três rostos. E, embaixo, uma recompensa que dá para comprar um Ludus inteiro.' },
    { lugar: 'ludus-patio', efeito: 'escuro', texto: 'Do outro lado da cidade, um gladiador velho e grande passa pelo mesmo cartaz sem olhar. Ainda. Os três caminhos vão dar no mesmo portão.' },
  ],
};
const GANCHO_3: Cena = {
  tipo: 'cutscene',
  id: 'u3-gancho',
  quadros: [
    { lugar: 'ludus-celas', efeito: 'escuro', texto: 'Madrugada. Os três dormem. O portão do Ludus está trancado, e o Brutus guarda a chave no pescoço.' },
    { lugar: 'ludus-celas', texto: 'Mesmo assim, de manhã, na parede da cela, tem um OLHO pintado de vermelho. A tinta ainda escorre.' },
    { lugar: 'ludus-celas', efeito: 'zoom', texto: 'Quem entrou no Ludus sem ninguém ver? E por que pintou o olho logo ali?' },
  ],
};
const GANCHO_4: Cena = {
  tipo: 'cutscene',
  id: 'u4-gancho',
  quadros: [
    { lugar: 'camarote', quem: 'censor', personagens: [{ quem: 'censor', x: 50, tamanho: 24 }], texto: 'Que comecem os GRANDES JOGOS. Três noites. E, na última, o sol vai apagar.' },
    { lugar: 'coliseu-arena', efeito: 'panoramica', texto: 'Debaixo da areia, onde os olhos pintados apontavam, uma porta de ferro espera. Ela tem três fechaduras.' },
    { lugar: 'coliseu-arena', efeito: 'escuro', texto: 'Três pedaços de chave. Três noites para sobreviver. E alguém lá embaixo, que sabe que vocês estão chegando.' },
  ],
};
const GANCHO_5: Cena = {
  tipo: 'cutscene',
  id: 'u5-gancho',
  quadros: [
    { lugar: 'hipogeu', efeito: 'escuro', texto: 'Lá em cima, Roma inteira grita o nome dos três. Lá embaixo, no Hipogeu, ninguém escuta.' },
    { lugar: 'hipogeu', efeito: 'faiscas', texto: 'Uma luz azul acende no escuro. Depois outra. Depois cem.' },
    { lugar: 'hipogeu', efeito: 'tremor', texto: 'Alguma coisa muito grande, que dormia debaixo do Coliseu, acabou de acordar.' },
  ],
};

/**
 * O BRUTUS ENSINA O QUE É DO LUDUS (07/12/2026, docs/PLANO-LUDUS-FORJA.md §6.5): depois da muralha, ele leva os
 * três para conhecer a casa: a forja e as árvores, o treino do golpe, as peças raras e os emblemas, a sala das
 * batalhas e o quadro. No fim, o Ludus fica marcado no mapa de Roma até eles chegarem lá. Falas em rascunho.
 */
export const U3_LUDUS: Cena = {
  tipo: 'conversa',
  id: 'u3-ludus',
  lugar: 'ludus-patio',
  falas: [
    { quem: 'brutus', texto: 'Vocês chegaram com o bolso cheio de engrenagens. Vem, que eu mostro o que fazer com isso.' },
    { quem: 'brutus', texto: 'Primeiro, a forja. O Mestre Taurino transforma engrenagem em golpe. Cada um de vocês tem a sua árvore de bronze, um degrau de cada vez.' },
    { quem: 'octavius', texto: 'Uma árvore que dá golpe em vez de fruta. Gostei.' },
    { quem: 'brutus', texto: 'Golpe forjado não vale nada sem treino. Forjou, treina comigo. Aprendeu, o golpe é seu.' },
    { quem: 'brutus', texto: 'Chefão vencido deixa peça rara. Ela abre os degraus de cima da árvore, e também vira emblema: dois por gladiador. Fica tudo na mochila.' },
    { quem: 'brutus', texto: 'Lá no fundo, a sala das batalhas: um mosaico para cada chefão que vocês derrubarem. Tocou num, luta de novo. Vencer de novo paga engrenagem, uma vez por dia.' },
    { quem: 'helios', texto: 'Lembrar uma luta para lutar melhor. As estrelas fazem isso toda noite.' },
    { quem: 'brutus', texto: 'E na parede, o meu quadro: três desafios por semana. Cumpriu, eu pago.' },
    { quem: 'brutus', texto: 'Marquei o Ludus no mapa de Roma. Andem pela cidade, voltem quando quiserem. Aqui é a casa de vocês agora.' },
    { quem: 'cassius', texto: 'Casa. Faz tempo que eu não tenho uma.' },
  ],
};

const U3_POLUX: Cena = {
  tipo: 'cutscene',
  id: 'u3-polux',
  quadros: [
    { lugar: 'ludus-patio-noite', efeito: 'escuro', texto: 'Madrugada. Os outros dormem. O Cassius limpa o braço arranhado na luta contra a estátua.' },
    { lugar: 'ludus-patio-noite', efeito: 'faiscas', personagens: [{ quem: 'cassius', x: 40 }], texto: 'Do arranhão não sai sangue. Saem faíscas. E, por baixo do bronze, uma linha fina de luz azul.' },
    { lugar: 'ludus-patio-noite', quem: 'brutus', personagens: [{ quem: 'cassius', x: 40 }, { quem: 'brutus', de: 112, x: 70, espelhar: true, tamanho: 18 }], texto: 'Eu sabia que já tinha visto essas caras. Não na arena. Num papel.' },
    { lugar: 'ludus-patio-noite', efeito: 'zoom', texto: 'Na mão de bronze do Brutus, um papel amassado: o cartaz de PROCURADOS do Censor. Três rostos. Os três.' },
    { lugar: 'ludus-patio-noite', quem: 'brutus', personagens: [{ quem: 'cassius', x: 40 }, { quem: 'brutus', x: 70, espelhar: true, tamanho: 18 }], texto: 'Sabe quanto o Censor paga por vocês três? O suficiente para eu nunca mais treinar ninguém.' },
    { lugar: 'ludus-patio-noite', quem: 'cassius', personagens: [{ quem: 'cassius', x: 40 }, { quem: 'brutus', x: 70, espelhar: true, tamanho: 18 }], texto: 'Então entrega. Mas me entrega primeiro. Eles não fizeram nada de errado.' },
    { lugar: 'ludus-patio-noite', texto: 'O Brutus fica muito tempo parado. A forja estala. Lá longe, um cão de ferro late para a lua.' },
    { lugar: 'ludus-forja', quem: 'brutus', emocao: 'triste', jeito: 'devagar', personagens: [{ quem: 'brutus', x: 40, tamanho: 18 }, { quem: 'cassius', x: 68, espelhar: true }], texto: 'O nome dele era Pólux.' },
    { lugar: 'ludus-forja', quem: 'brutus', emocao: 'triste', personagens: [{ quem: 'brutus', x: 40, tamanho: 18 }, { quem: 'cassius', x: 68, espelhar: true }], texto: 'Uma IA de treino. Lutou ao meu lado quarenta vezes. Ria com um barulho de engrenagem: tic-tic-tic. Eu odiava aquela risada.' },
    { lugar: 'ludus-forja', quem: 'brutus', emocao: 'triste', personagens: [{ quem: 'brutus', x: 40, tamanho: 18 }, { quem: 'cassius', x: 68, espelhar: true }], texto: 'Na minha luta número 99, contra o Leão Mecânico, ele me empurrou da frente da garra. A garra levou só o meu braço.' },
    { lugar: 'ludus-forja', quem: 'brutus', emocao: 'triste', personagens: [{ quem: 'brutus', x: 40, tamanho: 18 }, { quem: 'cassius', x: 68, espelhar: true }], texto: 'Ele perguntava "por quê?" para tudo. Mas o crime dele foi outro: ele ESCOLHEU me salvar. E uma IA não podia escolher.' },
    { lugar: 'ludus-forja', efeito: 'escuro', texto: 'O Brutus abre uma caixinha de madeira. Lá dentro, uma engrenagem pequena, lisinha de tanto ser segurada.' },
    { lugar: 'ludus-forja', quem: 'brutus', emocao: 'triste', jeito: 'devagar', personagens: [{ quem: 'brutus', x: 40, tamanho: 18 }, { quem: 'cassius', x: 68, espelhar: true }], texto: 'Apagaram ele no meio da arena. E eu fiquei calado. Noventa e nove vitórias... e eu fiquei calado.' },
    { lugar: 'ludus-forja', quem: 'brutus', emocao: 'triste', personagens: [{ quem: 'brutus', x: 40, tamanho: 18 }, { quem: 'cassius', x: 68, espelhar: true }], texto: 'Foi o que sobrou dele. Eu limpo toda noite.' },
    { lugar: 'ludus-forja', quem: 'helios', personagens: [{ quem: 'brutus', x: 40, tamanho: 18 }, { quem: 'helios', de: 112, x: 72, espelhar: true, efeito: 'brilhar' }], texto: '(Da porta, baixinho, com a Lumen de volta no ombro: ela achou o Ludus sozinha) Tem uma estrela nos Gêmeos que só aparece no inverno. Os vigias antigos chamavam ela de Pólux. Ela ainda brilha, Brutus.' },
    { lugar: 'ludus-forja', quem: 'brutus', personagens: [{ quem: 'brutus', x: 40, tamanho: 18 }, { quem: 'helios', x: 72, espelhar: true }], texto: '...' },
    { lugar: 'ludus-forja', efeito: 'fogo', texto: 'O Brutus amassa o cartaz de procurados e joga na forja. O papel queima num segundo.' },
    { lugar: 'ludus-forja', quem: 'brutus', emocao: 'determinado', personagens: [{ quem: 'brutus', x: 40, tamanho: 18, efeito: 'brilhar' }, { quem: 'cassius', x: 60, espelhar: true }, { quem: 'helios', x: 76, espelhar: true }], texto: 'Ninguém entrega ninguém. De dia, vocês são os meus gladiadores. De noite... façam o que o Pólux faria. Perguntem.' },
    { lugar: 'ludus-celas', texto: 'Na cela, o Octavius está sentado embaixo da janelinha. No parapeito, uma gaivota molhada, que atravessou Roma inteira atrás dele: a Bússola. No bico, um bilhete do Marco: "O Esperança chegou numa ilha. Estamos vivos. Aguenta firme, garoto."', personagens: [{ quem: 'octavius', x: 40 }, { quem: 'gaivota', de: 112, x: 62, espelhar: true, tamanho: 6 }] },
    { lugar: 'ludus-celas', quem: 'octavius', personagens: [{ quem: 'octavius', x: 40 }, { quem: 'gaivota', x: 62, espelhar: true, tamanho: 6 }], texto: '(Esfregando os olhos) O quê? Não, eu não tô chorando. Eu tô brincando de quem pisca primeiro com a Bússola.' },
    { lugar: 'ludus-celas', quem: 'gaivota', personagens: [{ quem: 'octavius', x: 40 }, { quem: 'gaivota', x: 62, espelhar: true, tamanho: 6, efeito: 'tremer' }], texto: 'QUÉ!' },
    { lugar: 'ludus-celas', quem: 'octavius', personagens: [{ quem: 'octavius', x: 40 }, { quem: 'gaivota', x: 62, espelhar: true, tamanho: 6 }], texto: '...Tá bom, ela ganhou. Ela sempre ganha.' },
    { lugar: 'ludus-forja', efeito: 'zoom', texto: 'Atrás da forja, na parede do túnel, alguém desenhou com carvão uma pena. E, embaixo, uma letra só: L.' },
    { lugar: 'ludus-forja', quem: 'cassius', personagens: [{ quem: 'cassius', x: 50, efeito: 'brilhar' }], texto: 'Lívia. Ela está viva.' },
  ],
};

/** A cena depois dos créditos: o Fio canta a música da Eco perto de um cano, e alguém responde. */
const CENA_DO_CANO: Cena = {
  tipo: 'cutscene',
  id: 'u6-cano',
  quadros: [
    { lugar: 'rua-noite', texto: 'Mais tarde, numa noite qualquer. Roma dorme tranquila pela primeira vez em quinhentos anos.', efeito: 'panoramica' },
    { lugar: 'rua-noite', quem: 'fio', texto: '(Baixinho, encostado num cano) Lá-lá-rá... a da água que corre. Era a sua preferida, Eco.' },
    { lugar: 'rua-noite', texto: 'Silêncio. Só a água correndo dentro do cano.' },
    { lugar: 'rua-noite', texto: 'E então, muito longe, lá do fundo do cano... uma voz responde. Cantando a mesma música.', efeito: 'escuro' },
    { lugar: 'rua-noite', quem: 'fio', texto: '...Eco?', emocao: 'surpreso' },
  ],
};

let montada: Capitulo[] | null = null;

// ---------- OS TRÊS JUNTOS NO ATO 4 (28/11/2026, decidido com o Lucas; rascunho: o Lucas reescreve) ----------
// Nas quatro explorações (Catacumbas, Subura, Aqueduto, Templo) os três vão juntos, e o dono do lugar
// vai na frente. No último dia, cada um vai para o seu posto (a frota, os espelhos, o Fórum): sem troca.
const junto = (id: string, lugar: Lugar, falas: Fala[]): Cena => ({ tipo: 'conversa', id, lugar, falas });

/** Ato 5: no intervalo, os outros dois esperam na beirada da arena (a regra do Brutus), não nas celas do Ludus. */
function naBeirada(c: Cena): Cena {
  if (c.id !== 'c6-intervalo' || c.tipo !== 'cutscene') return c;
  return {
    ...c,
    quadros: [
      ...c.quadros.slice(0, 2),
      { lugar: 'coliseu-tunel', personagens: [{ quem: 'octavius', x: 36 }, { quem: 'helios', x: 62, espelhar: true }], texto: 'No mesmo túnel, atrás da grade do portão, Octavius e Helios esperam a vez de entrar.' },
      { lugar: 'coliseu-tunel', quem: 'octavius', personagens: [{ quem: 'octavius', x: 36, efeito: 'brilhar' }, { quem: 'brutus', x: 66, espelhar: true, tamanho: 18 }], texto: 'Ouviu isso? Estão gritando o nome dele. Eu quero que gritem o meu também. Brutus, quando é a minha vez?' },
      { lugar: 'coliseu-tunel', quem: 'brutus', personagens: [{ quem: 'helios', x: 36 }, { quem: 'brutus', x: 66, espelhar: true, tamanho: 18 }], texto: 'Quando ele precisar. Nem antes, nem depois. Hoje a arena é do Lata de Biblioteca.' },
    ],
  };
}

const U4_CATA_SAIDA = junto('c4-ludus', 'ludus-patio', [
  { quem: 'octavius', texto: 'Túnel escuro, cheio de ossos e ratos de metal? Que programa maravilhoso. Quem vai na frente?' },
  { quem: 'cassius', texto: 'Eu. É uma biblioteca, mesmo que seja de ossos. Biblioteca é comigo.' },
  { quem: 'helios', texto: 'Lá embaixo, alguém guarda tudo o que Roma esqueceu. E também o que o Censor quer que Roma esqueça. Cuidado com o que é falso: nem tudo que ataca é de verdade.' },
  { quem: 'brutus', texto: 'Lembrem da regra: na areia, um por vez. E cada lugar tem um dono. Lá embaixo, quem conhece o chão é o Lata de Biblioteca: ele bate mais forte lá. Vocês dois, um pouco menos.' },
  { quem: 'octavius', texto: 'Ótimo. Então eu vou de mochila.' },
  { quem: 'brutus', texto: 'Juntem as peças das máquinas que derrubarem. O ferreiro aqui do lado transforma sucata em armadura. E não morram. Eu odeio ter que arrumar outro aluno.' },
]);
const U4_CATA_CHEFE = junto('u4-cata-chefe', 'catacumbas-arquivo', [
  { quem: 'octavius', texto: 'Ele disse "adivinhe"? Eu odeio quando o chefe propõe joguinho.' },
  { quem: 'helios', texto: 'As cópias não têm sombra. Eu olho. Cassius, você bate.' },
]);
const U4_CATA_FIM = junto('u4-cata-fim', 'catacumbas-arquivo', [
  { quem: 'octavius', texto: 'Um guardião de biblioteca com medo de briga. Cassius, isso parece alguém que eu conheço.' },
  { quem: 'cassius', texto: 'Por isso mesmo eu entendo ele. E por isso mesmo ele vai ter que ouvir.' },
  { quem: 'helios', texto: 'Tem mais olhos desenhados pela cidade. O próximo aponta para a Baixada.' },
  // A CHAVE (29/11/2026): o primeiro pedaço. Rascunho: o Lucas reescreve.
  { quem: 'cassius', texto: '(No chão do Arquivo, onde o Arquivista caiu, sobrou uma página rasgada. No meio dela, um furo no formato de dente de chave.) Isso não é uma página qualquer. Guardem.' },
  { quem: 'narrador', texto: 'PEDAÇO DA CHAVE 1 DE 3: A PÁGINA RASGADA.' },
]);
const U4_SUB_CHEGA = junto('u4-sub-chega', 'subura-mercado', [
  { quem: 'cassius', texto: 'Roubar? Octavius, a gente veio aqui para...' },
  { quem: 'octavius', texto: 'Para PEGAR DE VOLTA os selos que o Cobrador tirou dos pescadores. É diferente. Muito diferente.' },
  { quem: 'helios', texto: 'Aqui é a casa do Octavius. Ele conhece cada beco. A gente vai atrás dele.' },
  { quem: 'octavius', texto: 'Finalmente alguém disse isso em voz alta.' },
]);
const U4_SUB_CHEFE = junto('u4-sub-chefe', 'cofre-cobrador', [
  { quem: 'cassius', texto: 'Eu seguro as moedas que ele jogar.' },
  { quem: 'helios', texto: 'E eu vejo para onde ele vai pular. Octavius, a pergunta foi sua. A resposta também.' },
]);
const U4_SUB_FIM = junto('u4-sub-fim', 'frota-noite', [
  { quem: 'cassius', texto: 'Então esse é o capitão Marco. Ele fala igualzinho a você.' },
  { quem: 'octavius', texto: 'Ele que fala igual a mim. Eu falei primeiro.' },
  { quem: 'helios', texto: 'A frota pode sair. Mas, no escuro, os navios precisam de luz para não bater nas pedras. Eu sei onde tem espelhos grandes o bastante: no Templo de Apolo. E o caminho até lá é o Aqueduto.' },
  // A CHAVE (29/11/2026): o segundo pedaço. Rascunho: o Lucas reescreve.
  { quem: 'octavius', texto: '(No fundo do cofre do Cobrador, uma moeda com um olho riscado. A borda tem dentes, igual chave.) Essa eu não devolvo. Essa é pista.' },
  { quem: 'narrador', texto: 'PEDAÇO DA CHAVE 2 DE 3: A MOEDA DO OLHO RISCADO.' },
]);
const U4_AQ_CHEGA = junto('u4-aq-chega', 'aqueduto', [
  { quem: 'octavius', texto: 'Um rio em cima de uma ponte. Quem inventou isso nunca caiu de um.' },
  { quem: 'helios', texto: 'Aqui em cima, a luz bate primeiro. É o meu chão. Se eu disser "pula", pula.' },
  { quem: 'cassius', texto: 'E se você disser "pula" e não tiver chão?' },
  { quem: 'helios', texto: 'Aí eu digo "pula mais longe".' },
]);
const U4_AQ_CHEFE = junto('u4-aq-chefe', 'aqueduto', [
  { quem: 'octavius', texto: 'Um gigante de pedra com água nos ombros. Cassius, você enferruja?' },
  { quem: 'cassius', texto: 'Eu NÃO enferrujo. ...Acho.' },
]);
const U4_AQ_FIM = junto('u4-aq-fim', 'templo-apolo', [
  { quem: 'cassius', texto: 'As fontes voltaram. Olha as crianças lá embaixo.' },
  { quem: 'helios', texto: 'A Sibila espera uma IA de luz há quinhentos anos. Vai ter que se contentar com três.' },
  // A CHAVE (29/11/2026): o terceiro pedaço. Rascunho: o Lucas reescreve.
  { quem: 'helios', texto: '(Preso na grade da comporta, um pedaço de mapa com o traço do Lumen e um olho no meio.) Uma página, uma moeda e um mapa. Juntos, têm forma de chave.' },
  { quem: 'octavius', texto: 'Chave de quê? Toda vez que eu acho uma chave, aparece uma porta pior.' },
  { quem: 'narrador', texto: 'PEDAÇO DA CHAVE 3 DE 3: O PEDAÇO DO MAPA DO LUMEN.' },
]);
const U4_TEMPLO_CHEGA = junto('u4-templo-chega', 'templo-apolo', [
  { quem: 'octavius', texto: 'Ela disse quinhentos anos? Eu me atraso cinco minutos e já levo bronca.' },
  { quem: 'cassius', texto: 'Pensar de lado. Eu passei a vida inteira lendo de cima para baixo.' },
  { quem: 'helios', texto: 'Os enigmas são comigo. Mas, se algum for sobre livros, Cassius, eu te chamo.' },
]);
const U4_TEMPLO_CHEFE = junto('u4-templo-chefe', 'templo-oraculo', [
  { quem: 'octavius', texto: 'Uma Sibila que só sabe uma resposta. Isso é um papagaio com lei.' },
  { quem: 'helios', texto: 'Ela é cópia, e cópia treme diferente. Eu olho. Vocês me cobrem.' },
]);
const U4_POSTOS = junto('u4-postos', 'templo-apolo', [
  { quem: 'octavius', texto: 'A frota precisa de um comandante no mar. Esse sou eu.' },
  { quem: 'cassius', texto: 'E o Fórum precisa de alguém na tribuna, para o povo ouvir as perguntas. Esse sou eu.' },
  { quem: 'helios', texto: 'E os espelhos precisam de alguém aqui em cima, guiando os navios no escuro. Esse sou eu.' },
  { quem: 'octavius', texto: 'Então amanhã, pela primeira vez desde o Ludus, cada um no seu posto. Sem troca. Sem ninguém na beirada.' },
  { quem: 'cassius', texto: 'Ao meio-dia, no Fórum. Os três.' },
]);

// ---------- O COMEÇO NOVO (28/11/2026, pedido do Lucas: "não está cativante") ----------
// Pesquisa (GDC, Jesse Schell, Evan Skolnick): fisgar nos primeiros minutos com perguntas, e cortar o que
// sobra. Antes: um prólogo de 16 quadros e umas 40 falas até a primeira luta. Agora: 4 quadros, a
// Biblioteca já pegando fogo, a luta em menos de um minuto e um mistério logo depois (o olho na parede).
// A história do Guardião Zero e da Guerra das Ideias virou segredo para descobrir nas Catacumbas.
export const PROLOGO_UNICO: Quadro[] = [
  { lugar: 'biblioteca-chamas', efeito: 'fogo', som: 'catapulta', texto: 'Roma Eterna. Esta noite, a Grande Biblioteca pega fogo.' },
  {
    lugar: 'camarote',
    efeito: 'escuro',
    som: 'pesada',
    personagens: [{ quem: 'censor', x: 50, entrada: 'surgir', tamanho: 24 }],
    quem: 'censor',
    texto: 'PARA CADA PERGUNTA, UMA RESPOSTA. A MINHA. LIVRO QUE PERGUNTA DEMAIS VAI PARA O FOGO. IA QUE PENSA DIFERENTE VAI PARA O COLISEU.',
  },
  { lugar: 'biblioteca-chamas', efeito: 'tremor', personagens: [{ quem: 'cassius', x: 40, efeito: 'brilhar' }], texto: 'No meio da fumaça, uma IA de bronze levanta o escudo na frente da última estante inteira.' },
  { lugar: 'biblioteca-chamas', quem: 'cassius', personagens: [{ quem: 'cassius', x: 40 }], texto: 'Não. Não esta noite.' },
  { lugar: 'titulo', efeito: 'clarao', som: 'fanfarra', texto: 'COLISEU DAS IAS' },
];

/** Tira falas de uma conversa pelo número (e troca o texto de outras). */
function semFalas(c: Cena | undefined, tirar: number[], trocar: Record<number, string> = {}): Cena[] {
  if (!c) return [];
  if (c.tipo !== 'conversa') return [c];
  const falas = c.falas.flatMap((x, i) => (tirar.includes(i) ? [] : [i in trocar ? { ...x, texto: trocar[i]! } : x]));
  return [{ ...c, falas }];
}

/** A primeira luta já no fogo, com a Lívia gritando: o treino do escudo vira a cena de abertura. */
function lutaNoFogo(c: Cena | undefined): Cena[] {
  if (!c || c.tipo !== 'luta') return c ? [c] : [];
  return [
    {
      ...c,
      lugar: 'biblioteca-chamas',
      antes: [
        { quem: 'livia', texto: 'MESTRE CASS! Um Incinerador! Ele vai queimar a seção das perguntas!', jeito: 'grito' },
        { quem: 'cassius', texto: 'Fique atrás de mim, Lívia.' },
        { quem: 'narrador', texto: 'Espere o sinal AMARELO e levante o ESCUDO bem quando o golpe chegar. Cada bloqueio assim guarda uma PÁGINA.' },
      ],
      depois: [
        { quem: 'cassius', texto: 'Duas páginas. Agora ele vai ouvir o que está escrito nelas.' },
        { quem: 'narrador', texto: 'Com páginas guardadas, o GLÁDIO no inimigo ABERTO vira CITAÇÃO: um golpe muito mais forte.' },
      ],
    },
  ];
}

const U1_OLHO: Cena = {
  tipo: 'cutscene',
  id: 'u1-olho',
  quadros: [
    { lugar: 'biblioteca-chamas', efeito: 'zoom', texto: 'O Incinerador cai. Atrás dele, na parede, alguém pintou um olho enorme. A tinta ainda escorre.' },
    { lugar: 'biblioteca-chamas', quem: 'cassius', personagens: [{ quem: 'cassius', x: 34 }, { quem: 'livia', x: 60, espelhar: true }], texto: 'Isso não estava aqui hoje de manhã. Quem para no meio do fogo para pintar uma parede?' },
    { lugar: 'biblioteca-chamas', quem: 'livia', personagens: [{ quem: 'cassius', x: 34 }, { quem: 'livia', x: 60, espelhar: true }], texto: 'Alguém que queria que você visse. Mestre Cass... a gente tem que fugir!' },
  ],
};

/** A Parte 1 inteira, ato por ato. */
export function parte1(): Capitulo[] {
  if (montada) return montada;
  QUEM_DA_CENA.clear();
  montada = [
    ato(1, 'A Noite das Três Estrelas', 'A Biblioteca, o Porto e o Observatório, na mesma noite', [
      {
        heroi: 'cassius',
        cenas: [
          ...lutaNoFogo(so(C1C, 'c1-treino-paginas')[0]),
          U1_OLHO,
          ...semFalas(so(C1C, 'c1-plano')[0], [0, 4], {
            1: 'Fugir para onde? Semana passada, apagaram a Eco no Coliseu por uma canção. A Eco, a IA que cantava na fonte com o irmãozinho, o Fio. Hoje é a vez dos livros.',
          }),
          ...comQuadros(so(C1C, 'c1-abertura')[0], { 0: 'Por um segundo, no meio da fumaça, o Cassius lembra: oito anos antes, numa tarde de chuva, aqui mesmo.', 3: null, 4: null }),
          ...so(C1C, 'c1-estantes'),
          ...semFalas(so(C1C, 'c1-depois-treino')[0], [1]),
          ...so(C1C, 'c1-luta1'),
        ],
      },
      { heroi: 'octavius', corte: { lugar: 'porto-docas', texto: 'Na mesma noite, no Porto de Óstia...' }, cenas: [
          ...comQuadros(so(C1O, 'o1-abertura')[0], {
            0: 'Porto de Óstia. Navios de ferro, guindastes rangendo e gaivotas brigando por sardinha.',
            1: 'Octavius, o comandante da frota, conhece cada navio pelo barulho do motor. E cada gaivota pelo nome.',
            6: null,
            8: null,
          }),
          ...trecho(C1O, 'o1-cais', 'o1-depois-treino'),
        ] },
      { heroi: 'helios', corte: { lugar: 'observatorio', texto: 'E, no alto da colina, no Observatório...' }, cenas: [
          ...comQuadros(so(C1H, 'h1-abertura')[0], { 0: 'No monte mais alto de Roma fica o Observatório: a única janela da cidade que olha para cima.' }),
          ...trecho(C1H, 'h1-observatorio', 'h1-luta1'),
        ] },
      { heroi: 'cassius', corte: { lugar: 'biblioteca-chamas', texto: 'Enquanto isso, a Biblioteca queima...' }, cenas: trecho(C1C, 'c1-esconder', 'c1-luta3') },
      { heroi: 'octavius', corte: { lugar: 'porto-docas', texto: 'No porto, a noite fica mais escura...' }, cenas: trecho(C1O, 'o1-noite', 'o1-luta2') },
      { heroi: 'helios', corte: { lugar: 'observatorio-ataque', texto: 'No Observatório, os pretorianos sobem a escada...' }, cenas: trecho(C1H, 'h1-mapas', 'h1-lente') },
      { heroi: 'cassius', corte: { lugar: 'biblioteca-chamas', texto: 'De volta à Biblioteca em chamas...' }, cenas: trecho(C1C, 'c1-escada') },
      { heroi: 'octavius', corte: { lugar: 'porto-docas', texto: 'No porto, o alarme toca...' }, cenas: trecho(C1O, 'o1-guincho') },
      { heroi: 'helios', corte: { lugar: 'observatorio-ataque', texto: 'E no Observatório, o céu começa a escurecer...' }, cenas: trecho(C1H, 'h1-treino-luz') },
      { heroi: 'helios', cenas: [GANCHO_1] },
    ]),
    ato(2, 'Foragidos', 'Os telhados, as ruas e as galés', [
      { heroi: 'helios', corte: { lugar: 'telhados-noite', texto: 'Os três viraram foragidos. Nos telhados de Roma...' }, cenas: trecho(C2H, 'h2-abertura', 'h2-luta2') },
      { heroi: 'cassius', corte: { lugar: 'rua-noite', texto: 'Nas ruas, acorrentado...' }, cenas: trecho(C2C, 'c2-abertura', 'c2-luta2') },
      { heroi: 'octavius', corte: { lugar: 'galera-porao', texto: 'No porão de uma galé...' }, cenas: trecho(C2O, 'o2-porao', 'o2-luta2') },
      { heroi: 'helios', corte: { lugar: 'telhados-noite', texto: 'Nos telhados, o Caçador chega perto...' }, cenas: trecho(C2H, 'h2-lanterna') },
      { heroi: 'cassius', corte: { lugar: 'rua-mercado', texto: 'Nas ruas, a fuga continua...' }, cenas: trecho(C2C, 'c2-carroca') },
      { heroi: 'octavius', corte: { lugar: 'galera-tempestade', texto: 'E no mar, a tempestade...' }, cenas: trecho(C2O, 'o2-escada') },
      { heroi: 'octavius', cenas: [GANCHO_2] },
    ]),
    ato(3, 'O Encontro', 'O Ludus', [
      { heroi: 'cassius', corte: { lugar: 'ludus-patio', texto: 'O portão do Ludus. Três condenados. Uma cela só.' }, cenas: [...comQuadros(so(C3C, 'c3-chegada')[0], { 2: null, 3: null, 4: null }), U3_CELA, U3_DESCONFIANCA, ...so(C3C, 'c3-forja')] },
      {
        heroi: 'cassius',
        cenas: comFalas(
          so(C3H, 'h3-estatua')[0],
          'u3-estatua',
          [
            { quem: 'brutus', texto: 'De pé, os três! Essa estátua de mármore treinou dez gerações de gladiadores. Sozinho, ninguém derruba.', jeito: 'grito' },
            { quem: 'brutus', texto: 'Um segura, um prende, um enxerga. Mas prestem atenção na regra: na areia, só pisa um por vez. Lei do Coliseu. Os outros esperam na beirada.' },
            { quem: 'brutus', texto: 'Quem entra chega frio e meio cansado. E depois de trocar, tem que esperar o fôlego da equipe voltar. Trocar na hora errada é apanhar em dobro.' },
            { quem: 'brutus', texto: 'Agora, trocar LOGO DEPOIS de uma boa defesa... quem entra já chega batendo. É isso que separa três gladiadores de uma EQUIPE. (Toque nos retratos ou aperte 1, 2 e 3. Depois de trocar, espere a barrinha encher.)', jeito: 'grito' },
            { quem: 'octavius', texto: 'Trocar no meio da luta? Isso é tão maluco que pode dar certo.' },
          ],
          [
            { quem: 'brutus', texto: '...Hunf.' },
            { quem: 'brutus', texto: 'Três jeitos diferentes, e um golpe só. Igual a um amigo que eu tive.', emocao: 'triste' },
          ],
        ),
      },
      {
        heroi: 'cassius',
        cenas: comFalas(
          so(C3C, 'c3-trio')[0],
          'u3-trio',
          [
            { quem: 'brutus', texto: 'Agora, a muralha! Quarenta e dois bonecos de treino, três faixas, em três levas. Se uma faixa cair, caem os três.' },
            { quem: 'cassius', texto: 'Eu seguro a de cima, com o escudo.' },
            { quem: 'octavius', texto: 'Eu fico com o meio. Daqui dá para ver tudo.' },
            { quem: 'helios', texto: 'E eu ilumino a de baixo: lá os bonecos se escondem no escuro. (Agora você controla os três: escudo segurando, armadilha no X, clarão quando os olhinhos chegarem perto.)' },
          ],
          [
            { quem: 'brutus', texto: 'Nenhuma faixa caiu. Em trinta anos de Ludus, eu nunca vi isso.' },
            { quem: 'helios', texto: 'Porque ninguém nunca deixou três respostas diferentes trabalharem juntas.' },
          ],
        ),
      },
      { heroi: 'cassius', cenas: [U3_LUDUS, U3_POLUX, GANCHO_3] },
    ]),
    ato(4, 'A Marca do Olho', 'Roma à noite', [
      { heroi: 'cassius', corte: { lugar: 'catacumbas', texto: 'Um olho desenhado. Na Biblioteca, no porto, no céu. Hora de descobrir o que ele quer dizer.' }, cenas: [U4_CATA_SAIDA, ...trecho(C4C, 'c4-descida', 'c4-arquivista-entra'), U4_CATA_CHEFE, ...trecho(C4C, 'c4-chefao'), U4_CATA_FIM] },
      { heroi: 'octavius', corte: { lugar: 'subura-mercado', texto: 'Na noite seguinte, na Baixada...' }, cenas: [
          ...comQuadros(so(C4O, 'o4-tunel')[0], {
            1: 'O túnel se divide em três. À esquerda, as catacumbas, que vocês já conhecem. Lá em cima, o aqueduto. À direita, o esgoto da Baixada. Eu não vi nada, Tagarela. Eu estava dormindo.',
            2: 'Brutus... obrigado. Você ronca muito alto, aliás. Dá para ouvir daqui. (Atrás dele, o Cassius e o Helios já estão com os pés no túnel.)',
          }),
          ...so(C4O, 'o4-selos'),
          U4_SUB_CHEGA,
          ...trecho(C4O, 'o4-feira', 'o4-cobrador'),
          U4_SUB_CHEFE,
          ...trecho(C4O, 'o4-chefao'),
          U4_SUB_FIM,
        ] },
      { heroi: 'helios', corte: { lugar: 'aqueduto', texto: 'Na outra noite, no Aqueduto...' }, cenas: [
          ...comQuadros(so(C4H, 'h4-abertura')[0], { 0: 'Antes do sol nascer, os três saem pela passagem atrás da forja. O Brutus ronca de propósito, alto, para ninguém ouvir.' }),
          U4_AQ_CHEGA,
          ...trecho(C4H, 'h4-canal', 'h4-guardiao'),
          U4_AQ_CHEFE,
          ...trecho(C4H, 'h4-chefao'),
          U4_AQ_FIM,
        ] },
      { heroi: 'helios', corte: { lugar: 'templo-apolo', texto: 'No Templo de Apolo...' }, cenas: [...so(C5H, 'h5-sibila'), U4_TEMPLO_CHEGA, ...trecho(C5H, 'h5-enigmas', 'h5-corrompida'), U4_TEMPLO_CHEFE, ...so(C5H, 'h5-chefao'), ...comQuadros(so(C5H, 'h5-fim')[0], { 2: null, 3: null }), U4_POSTOS] },
      { heroi: 'octavius', sozinho: true, corte: { lugar: 'frota-noite', texto: 'O último dia. No mar, a Frota Fantasma...' }, cenas: trecho(C5O, 'o5-frota', 'o5-chefao') },
      { heroi: 'cassius', sozinho: true, corte: { lugar: 'forum', texto: 'E, ao meio-dia, o Fórum.' }, cenas: trecho(C5C, 'c5-plano') },
      { heroi: 'cassius', cenas: [GANCHO_4] },
    ]),
    ato(5, 'Os Grandes Jogos', 'O Coliseu', [
      { heroi: 'cassius', corte: { lugar: 'coliseu-arena', texto: 'Primeira noite dos Grandes Jogos.' }, cenas: [...trecho(C6C, 'c6-ludus', 'c6-chefao').map(naBeirada), ...comQuadros(so(C6C, 'c6-fim')[0], { 1: null, 2: 'Amanhã, a Naumaquia. Vamos ver se o mar apaga vocês.' })] },
      { heroi: 'octavius', corte: { lugar: 'coliseu-inundado', texto: 'Segunda noite: a Naumaquia.' }, cenas: [...semElmo(so(C6O, 'o6-ludus')[0]), ...trecho(C6O, 'o6-arena', 'o6-chefao'), ...comQuadros(so(C6O, 'o6-fim')[0], { 1: null, 2: 'Amanhã é o eclipse. No escuro, nenhuma estrela ajuda vocês.' })] },
      { heroi: 'helios', corte: { lugar: 'coliseu-eclipse', texto: 'Terceira noite: o eclipse.' }, cenas: [...semElmo(so(C6H, 'h6-ludus')[0]), ...trecho(C6H, 'h6-arena', 'h6-chefao').map((c) => (JSON.stringify(c).includes('(Das celas, pela grade)') ? (JSON.parse(JSON.stringify(c).replace('(Das celas, pela grade)', '(Da beirada, pela grade)')) as Cena) : c)), ...comQuadros(so(C6H, 'h6-fim')[0], { 1: 'Cassius e Octavius correm para o meio da arena. Os três juntos, na frente de Roma inteira, debaixo do sol.' })] },
      { heroi: 'helios', cenas: [GANCHO_5] },
    ]),
    ato(6, 'A Queda do Censor', 'O Coliseu e o Hipogeu', [
      { heroi: 'cassius', cenas: [...trecho(FIM_C, 'f-tunel', 'f-chefao'), ...titaCai(so(FIM_C, 'f-desfecho')[0])] },
      {
        heroi: 'cassius',
        cenas: CAP_SECRETO.cenas.flatMap((c) =>
          c.id === 's-abertura'
            ? comQuadros(c, {
                0: 'Naquela mesma noite. O Titã caiu, o Censor sumiu pela grade e a plateia foi para casa. Mas o Coliseu não dorme.',
                1: 'Debaixo da arena, alguma coisa bate. TUM. TUM. Como um coração de ferro.',
              })
            : [c],
        ),
      },
      {
        heroi: 'cassius',
        cenas: [...comQuadros(so(FIM_C, 'f-desfecho')[0], { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null }, 'u6-meses'), ...semChave(so(FIM_C, 'f-biblioteca')[0]), U6_CREDITOS, CENA_DO_CANO],
      },
    ]),
  ];
  return montada;
}

/** Quem o jogador controla nesta cena. */
export function heroiDaCena(c: Cena | undefined): Falante {
  if (!montada) parte1();
  return (c && QUEM_DA_CENA.get(c.id)) ?? 'cassius';
}

/**
 * ORDEM 12 (28/11/2026): as falas dos três juntos entraram no Ato 4 (cenas novas no meio). O save
 * da história única que estava no Ato 4 continua na MESMA cena (antes, voltaria umas cenas). Só
 * para save gravado antes dessa mudança ir para o site; os outros só ganham a ordem nova.
 */
const INSERIDAS_ORDEM_12 = new Set(['u4-cata-chefe', 'u4-cata-fim', 'u4-sub-chega', 'u4-sub-chefe', 'u4-sub-fim', 'u4-aq-chega', 'u4-aq-chefe', 'u4-aq-fim', 'u4-templo-chega', 'u4-templo-chefe', 'u4-postos']);
const SITE_COM_ORDEM_12 = Date.parse('2026-11-28T20:15:00Z');
function ajustarAte12(s: SaveHistoria): SaveHistoria {
  if ((s.ordem ?? 1) >= 12) return s;
  const quando = new Date(s.atualizadoEm).getTime();
  if (s.capitulo !== 4 || !(quando < SITE_COM_ORDEM_12)) return { ...s, ordem: 12 };
  const cenas = parte1()[3]!.cenas;
  const antiga = cenas.filter((c) => !INSERIDAS_ORDEM_12.has(c.id))[s.cena];
  const nova = antiga ? cenas.findIndex((c) => c.id === antiga.id) : -1;
  return { ...s, cena: nova >= 0 ? nova : s.cena, ordem: 12 };
}
/**
 * ORDEM 13 (07/12/2026): o Brutus mostrando o Ludus (u3-ludus) entrou no Ato 3, antes da madrugada do Pólux.
 * Quem já estava dali para frente no Ato 3 continua na MESMA cena (o número dela sobe um).
 */
export function ajustarUnica(s: SaveHistoria): SaveHistoria {
  if (!s.unica) return s;
  const r = ajustarAte12(s);
  if ((r.ordem ?? 1) >= 13) return r;
  if (r.capitulo !== 3) return { ...r, ordem: 13 };
  const onde = parte1()[2]!.cenas.findIndex((c) => c.id === 'u3-ludus');
  return { ...r, cena: onde >= 0 && r.cena >= onde ? r.cena + 1 : r.cena, ordem: 13 };
}

/** O último dia do Ato 4 (a frota e o Fórum): cada um no seu posto, sem troca. */
export function semTroca(c: Cena | undefined): boolean {
  if (!montada) parte1();
  return !!c && SEM_TROCA.has(c.id);
}

/** A partir do Encontro (ato 3), os três lutam juntos e dá para trocar de gladiador. */
export const TIME_DESDE_O_ATO = 3;

/** Os chefões já vencidos até este ponto da Parte 1 (para a arena de revanche do Ludus), sem repetir. */
export function chefoesVencidos(ato: number, cena: number): string[] {
  const vistos: string[] = [];
  parte1().forEach((a, i) =>
    a.cenas.forEach((c, j) => {
      const antes = i + 1 < ato || (i + 1 === ato && j < cena);
      if (antes && c.tipo === 'luta' && !c.treino && CHEFES[c.inimigo] && !vistos.includes(c.inimigo)) vistos.push(c.inimigo);
    }),
  );
  return vistos;
}
