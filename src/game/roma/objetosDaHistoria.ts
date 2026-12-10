import type { Fala, Falante } from '../historia/roteiro';
import { ehSala, horaDe, livreRoma, presente, ruaSolida, ladrilho, type Andar, type EstadoRoma, type Guardado, type Heroi, type Hora, type ItemGuardado, type Roma } from './romaNova';
import { CANTO_DA_LIVIA, PREDIO_DA_LIVIA } from './cantinhoDaLivia';

/**
 * OS OBJETOS DA HISTÓRIA (10/12/2026, o Lucas: "todo objeto tem que fazer sentido para a história, ou pelo menos
 * ser uma coisa legal de guardar. Chave e engrenagem têm que fazer sentido. Dono em casa, dono fora e achados e
 * perdidos, tudo tem que fazer sentido. Nada de 'vai buscar o meu gato só porque sim'").
 *
 * - Os OBJETOS vão para a MOCHILA (aba OBJETOS): chaves (cada uma abre uma coisa certa, em outro lugar), a
 *   engrenagem número 1, bilhetes e cartas, lembranças. Cada um diz onde foi achado e para que serve.
 * - DONO EM CASA: abrir um móvel e tentar PEGAR uma coisa faz o dono reagir (as rotinas dizem quem está em casa
 *   agora): ele DÁ, EMPRESTA (tem que devolver), RECUSA (com o motivo) ou pede um FAVOR antes.
 * - DONO FORA: dá para olhar tudo, mas só se pega o que está PERDIDO ou foi DEIXADO para você. O resto: "Não é meu."
 * - ACHADOS E PERDIDOS: o que se acha pela cidade tem dono. Devolver dá uma coisa que faz sentido (uma pista,
 *   uma chave, um caminho aberto, uma fala de amizade). O Marcelo guarda os esquecidos da Baixada embaixo do
 *   balcão da taverna.
 * - Os PONTOS da Casa do Relojoeiro (a casa modelo, da Dona Calpúrnia e dos netos): a luneta do sótão, o tear, os
 *   brinquedos, o tabuleiro do moinho e os barris do avô Teófilo. E no cantinho da Lívia, na Biblioteca: o
 *   retrato e o bilhete PARA QUEM VIER.
 *
 * 10/12/2026 (correção aprovada pelo Lucas): a Lívia é órfã e foi criada DENTRO da Biblioteca (HISTORIA.md). A
 * casa grande da Baixada era "a casa da Lívia" e virou a Casa do Relojoeiro. As coisas DELA (a caixinha, a
 * chavinha, o retrato, o caderno, as cópias, o livro do carimbo) foram com ela para o cantinho na Biblioteca; as
 * da FAMÍLIA (a chave do avô, os barris, a engrenagem, as pedrinhas, os brinquedos, a luneta, o tear) ficaram na
 * casa, com a Dona Calpúrnia. Os ids dos objetos e dos marcos NÃO mudaram (o que já está guardado continua valendo).
 *
 * Tudo numa chave própria do aparelho (CHAVE_OBJETOS), FORA do save (o Lucas: "nunca mexa nos saves de
 * ninguém"), como as missões, o caderno e os treinos. As falas e os textos são RASCUNHO para o Lucas reescrever.
 * O que cada um é e por que existe está em docs/OBJETOS-DA-HISTORIA.md.
 */
export const CHAVE_OBJETOS = 'coliseu.roma-nova.objetos';

// ---------------------------------------------------------------------------------------------- os donos
export type DonoId = 'livia' | 'calpurnia' | 'fio' | 'marcelo' | 'apio' | 'dedala';
export interface Dono {
  /** A pessoa da cidade (o id em ro.pessoas). */
  pessoa: string;
  nome: string;
  quem: Falante;
  /** Os prédios (ou salas) que são dele: o que tem guardado lá dentro é dele. */
  casas: string[];
  /**
   * Um canto dentro de um prédio aberto na rua (o cantinho da Lívia na Biblioteca): o prédio e o retângulo
   * [dx0, dy0, dx1, dy1], contado do canto de dentro dele. O que tem guardado ali é dele.
   */
  canto?: { predio: string; r: [number, number, number, number] };
  /** O que ele diz quando você tenta pegar uma coisa qualquer da casa (com ele em casa). */
  generico: string;
  /** A rotina em casa (sem nada: está sempre). Fora dessas horas, a casa fica vazia. */
  emCasa?: Hora[];
  /** Onde ele está quando não está em casa (o gladiador comenta). */
  fora?: string;
  /** É "ele" (para a frase de quando não está em casa). */
  ele?: boolean;
}
export const DONOS: Record<DonoId, Dono> = {
  livia: {
    // a Lívia mora num cantinho dentro da Biblioteca (cantinhoDaLivia.ts)
    pessoa: 'livia-casa', nome: 'Lívia', quem: 'livia', casas: [], canto: { predio: PREDIO_DA_LIVIA, r: CANTO_DA_LIVIA },
    generico: 'Isso é do meu cantinho. Fica aqui, tá? Se precisar de alguma coisa, é só pedir.',
    // de manhã e de noite ela copia na escrivaninha; de tarde sai com os cestos de pão (e as cópias escondidas dentro)
    emCasa: ['manha', 'noite'],
    fora: 'De tarde a Lívia sai com os cestos de pão.',
  },
  calpurnia: {
    // a Dona Calpúrnia, a viúva do Teófilo (o relojoeiro), com os dois netos: a Casa do Relojoeiro, na Baixada
    pessoa: 'calpurnia', nome: 'Dona Calpúrnia', quem: 'povo', casas: ['casa-calpurnia'],
    generico: 'Isso é da casa. Fica aqui, tá? Se precisar de alguma coisa, é só pedir.',
    // de manhã ela ensina as crianças do bairro na sala das lições; de tarde leva os netos ao mercado
    emCasa: ['manha', 'noite'],
    fora: 'De tarde a Dona Calpúrnia leva os netos ao mercado.',
  },
  fio: {
    pessoa: 'fio-oficina', nome: 'Fio', quem: 'fio', casas: ['oficina-fio'],
    generico: 'Ei! Isso aí faz parte de uma máquina. Ou vai fazer. Deixa no lugar?',
    // de tarde ele sai cantando as músicas da irmã pela cidade
    emCasa: ['manha', 'noite'],
    fora: 'De tarde o Fio sai cantando pela cidade.',
    ele: true,
  },
  marcelo: { pessoa: 'marcelo', nome: 'Marcelo, o taverneiro', quem: 'cozinheiro', casas: ['taverna'], generico: 'Isso é de um freguês. Ele volta para buscar. Um dia.' },
  apio: { pessoa: 'apio', nome: 'Ápio, o zelador da Cúria', quem: 'zelador', casas: ['senado'], generico: 'Isso é da Cúria. Eu tiro o pó, não empresto.' },
  dedala: { pessoa: 'dedala', nome: 'Dédala, a mestra das engrenagens', quem: 'feirante', casas: ['oficina-engrenagens'], generico: 'Cada peça aqui tem número. Se sumir uma, eu sei qual foi.' },
};

// ---------------------------------------------------------------------------------------------- os objetos
export type TipoObjeto = 'chave' | 'engrenagem' | 'carta' | 'lembranca' | 'entrega' | 'da-casa';
export const NOME_DO_TIPO: Record<TipoObjeto, string> = { chave: 'CHAVE', engrenagem: 'ENGRENAGEM', carta: 'CARTA', lembranca: 'LEMBRANÇA', entrega: 'PARA ENTREGAR', 'da-casa': 'DA CASA' };

/** O que acontece quando se tenta pegar (com o dono da casa em casa, ou sem ele). */
export interface RegraDePegar {
  /** Sem o dono em casa: só o PERDIDO e o DEIXADO para você podem ir para a mochila. */
  livre?: 'perdido' | 'deixado';
  /** O que o gladiador diz ao pegar o perdido ou o deixado. */
  achou?: string;
  /** Com o dono em casa: ele DÁ, EMPRESTA, RECUSA (com o motivo) ou pede um FAVOR (e aí dá). */
  comDono?: { jeito: 'da' | 'empresta' | 'recusa' | 'favor'; falas: string[] };
  /** Depois desse marco da história, a recusa muda de fala. */
  depois?: { marco: string; falas: string[] };
  /** Fica no móvel mesmo depois de pego (as cópias: são várias). */
  ficaNoLugar?: boolean;
}

export interface Objeto {
  id: string;
  nome: string;
  /** O desenho (um nome de Icones.tsx). */
  icone: string;
  tipo: TipoObjeto;
  /** O que se lê na mochila. */
  texto: string;
  /** Onde foi achado. */
  onde: string;
  /** Para que serve. */
  paraQue: string;
  /** De quem é (para devolver). */
  dono?: DonoId;
  pegar?: RegraDePegar;
}

const O = (o: Objeto) => o;
export const OBJETOS: Record<string, Objeto> = Object.fromEntries(
  [
    // ---- 1. A CAIXINHA DA LÍVIA: a chavinha perdida no dia do incêndio; dentro da caixinha, a primeira lição
    O({
      id: 'chave-da-caixinha', nome: 'Chavinha de bronze', icone: 'chave-pequena', tipo: 'chave', dono: 'livia',
      texto: 'Uma chave pequena de bronze, com uma fitinha azul amarrada no anel. A mesma fita azul que a Lívia guarda na gaveta da escrivaninha.',
      onde: 'Na caixa dos achados e perdidos da Taverna do Caneco Torto (embaixo do balcão do Marcelo).',
      paraQue: 'Abre a caixinha trancada do baú da Lívia, no cantinho dela na Biblioteca. Devolva para ela.',
      pegar: {
        livre: 'perdido', achou: 'Uma chavinha perdida, com uma fita azul. Alguém deve estar procurando.',
        comDono: { jeito: 'da', falas: ['Essa chavinha? Achei no chão da taverna na noite do incêndio da Biblioteca. Uma menina passou correndo, cheia de livros, e ela caiu.', 'A fitinha azul... é da menina da Biblioteca, não é? A Lívia. Leva para ela. Eu ia levar faz um tempão.'] },
      },
    }),
    O({
      id: 'bilhete-do-mestre', nome: 'A primeira lição', icone: 'carta', tipo: 'carta',
      texto: 'Uma tabuinha pequena, com letra de gente grande, caprichada: TODA PERGUNTA MERECE UMA RESPOSTA. E TODA RESPOSTA MERECE OUTRA PERGUNTA. - C.',
      onde: 'Dentro da caixinha trancada da Lívia. Ela abriu e deu para você.',
      paraQue: 'Para guardar: a primeira lição que o Mestre Cass deu para a Lívia, quando ela tinha cinco anos.',
    }),
    // ---- 2. AS TRÊS PEDRINHAS PRETAS do jogo do moinho (a partida parada esperando "alguém que não está")
    O({
      id: 'pedrinha-1', nome: 'Pedrinha preta (do sótão)', icone: 'pedrinha', tipo: 'lembranca', dono: 'calpurnia',
      texto: 'Uma pedrinha preta, lisa e brilhante. É do jogo do moinho da sala da família, na Casa do Relojoeiro.',
      onde: 'No fundo do baú dos brinquedos, no sótão da Casa do Relojoeiro.',
      paraQue: 'Volta para o tabuleiro do jogo do moinho, na sala da família. São três.',
      pegar: {
        livre: 'perdido', achou: 'Uma pedrinha do jogo do moinho, perdida no meio dos brinquedos. Vou pôr de volta no tabuleiro.',
        comDono: { jeito: 'da', falas: ['Uma pedrinha preta! O Pérsio escondia elas aqui quando estava perdendo. Igualzinho ao avô.', 'Põe de volta no tabuleiro para mim? Lá na sala da família.'] },
      },
    }),
    O({
      id: 'pedrinha-2', nome: 'Pedrinha preta (da escola)', icone: 'pedrinha', tipo: 'lembranca', dono: 'calpurnia',
      texto: 'Outra pedrinha preta do jogo do moinho. Uma criança achou na rua e deixou na mesa do mestre, para o Pérsio.',
      onde: 'Na mesa do Mestre Lino, na escola fechada (com um bilhete de criança).',
      paraQue: 'Volta para o tabuleiro do jogo do moinho, na sala da família da Casa do Relojoeiro.',
    }),
    O({
      id: 'pedrinha-3', nome: 'Pedrinha preta (da taverna)', icone: 'pedrinha', tipo: 'lembranca', dono: 'calpurnia',
      texto: 'A terceira pedrinha preta. Estava no meio dos esquecidos da taverna.',
      onde: 'Na caixa dos achados e perdidos da taverna.',
      paraQue: 'Volta para o tabuleiro do jogo do moinho, na sala da família da Casa do Relojoeiro.',
      pegar: {
        livre: 'perdido', achou: 'Uma pedrinha preta no meio dos esquecidos. Parece as do jogo da Casa do Relojoeiro.',
        comDono: { jeito: 'da', falas: ['Essa pedrinha? Um menino trouxe. Disse que era do jogo da casa da Dona Calpúrnia e que ia levar amanhã. Faz um mês.', 'Leva você.'] },
      },
    }),
    // ---- 3. OS BARRIS DO AVÔ: a chave emprestada e a engrenagem número 1
    O({
      id: 'chave-do-avo', nome: 'Chave de ferro do avô', icone: 'chave-velha', tipo: 'chave', dono: 'calpurnia',
      texto: 'Uma chave de ferro pesada, com uma etiqueta de couro: BARRIS. NÃO SÃO PARA BEBER.',
      onde: 'Na gaveta do meio da cômoda da Dona Calpúrnia, na Casa do Relojoeiro.',
      paraQue: 'Abre os dois barris do avô Teófilo, na adega do porão. É EMPRESTADA: devolva para a Dona Calpúrnia.',
      pegar: {
        comDono: { jeito: 'empresta', falas: ['Essa é a chave dos barris do Teófilo, o meu marido. Ninguém abre aqueles dois desde que ele se foi.', 'Pode levar. Mas é emprestada, tá? É a única coisa dele que ainda abre alguma coisa.'] },
      },
    }),
    O({
      id: 'engrenagem-numero-1', nome: 'A engrenagem número 1', icone: 'engrenagem-um', tipo: 'engrenagem',
      texto: 'Uma engrenagem de bronze embrulhada num pano, com um 1 gravado no meio. Junto, um bilhete do Teófilo, o relojoeiro: PARA A DÉDALA, QUANDO A LEI ACABAR. NÃO ANTES.',
      onde: 'No fundo falso de um dos barris do avô, no porão da Casa do Relojoeiro.',
      paraQue: 'É a engrenagem que falta na oficina da Dédala, no Bairro das Máquinas: a primeira de todas. Mostre para ela. Vai servir lá na frente.',
    }),
    // ---- 4. A CÓPIA PARA A ESCOLA: o favor da Lívia (as cópias saem escondidas nos cestos de pão)
    // (o id continua 'copia-dos-porques', do nome antigo do livro: assim o que já está guardado continua valendo)
    O({
      id: 'copia-dos-porques', nome: 'Cópia do Livro das Mil Perguntas', icone: 'livro-copia', tipo: 'entrega', dono: 'livia',
      texto: 'Uma cópia nova, feita à mão, com a tinta ainda cheirando. Na primeira página: PARA AS CRIANÇAS DO MESTRE LINO.',
      onde: 'Na escrivaninha da Lívia, no cantinho dela na Biblioteca. Ela pediu para você levar.',
      paraQue: 'Deixar na mesa do Mestre Lino, na escola fechada da Baixada. É um favor para a Lívia.',
      pegar: {
        ficaNoLugar: true,
        comDono: { jeito: 'favor', falas: ['Pode levar uma. Mas não é para você, tá?', 'É para a escola do Mestre Lino. A Lei fechou a escola, mas as crianças ainda entram escondidas para ler. Deixa na mesa dele?'] },
        depois: { marco: 'copia-entregue', falas: ['As outras cópias já têm dono. Obrigada por levar aquela!'] },
      },
    }),
    // ---- 5. O BILHETE PARA QUEM VIER: deixado de tarde, quando a Lívia sai (leva até a luneta)
    O({
      id: 'bilhete-para-quem-vier', nome: 'Bilhete: PARA QUEM VIER', icone: 'bilhete', tipo: 'carta', dono: 'livia',
      texto: 'PARA QUEM VIER (E FOR UM DOS TRÊS): saí para entregar pão. O mapa do céu está na biblioteca da Casa do Relojoeiro, na Baixada. A Dona Calpúrnia deixa subir no sótão: a luneta do avô mostra o resto. Só de noite. - L.',
      onde: 'Em cima da cama da Lívia, no cantinho dela na Biblioteca, só de tarde (quando ela sai).',
      paraQue: 'Foi deixado para você. Leva até a luneta do sótão da Casa do Relojoeiro, de noite.',
      pegar: { livre: 'deixado', achou: 'Um bilhete dobrado em cima da mesinha: PARA QUEM VIER. Foi deixado para a gente.' },
    }),
    // ---- 6. O CANO DO FÁ: a nota que faltava na música da irmã do Fio
    O({
      id: 'cano-fa', nome: 'O cano do FÁ', icone: 'cano', tipo: 'lembranca', dono: 'fio',
      texto: 'Um cano curto de cobre, amassado numa ponta, com uma palavra gravada: FÁ. Soprando, sai uma nota só, limpinha.',
      onde: 'Caído na rua da Baixada, perto da oficina do Fio (caiu da janela dos canos numa ventania).',
      paraQue: 'É a nota que falta na máquina de canos do Fio (DÓ, RÉ, MI... e?). Devolva para ele.',
      pegar: { livre: 'perdido', achou: 'Um cano de cobre caído na rua. Tem escrito FÁ. Caiu de alguma janela.' },
    }),
    // ---- 7. AS CHAVES DO ÁPIO e o caderno da Lívia no porão do Fórum
    O({
      id: 'chaves-do-apio', nome: 'Molho de chaves do zelador', icone: 'molho-chaves', tipo: 'chave', dono: 'apio',
      texto: 'Um molho de chaves grandes numa argola de ferro. Uma tem uma etiqueta: CÚRIA. Outra, menor: GRADE DO FUNDO.',
      onde: 'Caído no Fórum, perto da escadaria da Cúria.',
      paraQue: 'São do Ápio, o zelador da Cúria. Sem elas ele não abre a porta de manhã.',
      pegar: { livre: 'perdido', achou: 'Um molho de chaves caído no chão. CÚRIA, diz uma etiqueta. Alguém vai levar bronca.' },
    }),
    O({
      id: 'caderno-da-livia', nome: 'O caderno queimado da Lívia', icone: 'caderno', tipo: 'lembranca', dono: 'livia',
      texto: 'Um caderno com a capa queimada na ponta. Dentro, a letra redonda da Lívia: o que ler para o povo, página por página, com as perguntas marcadas.',
      onde: 'No porão do Fórum, no meio do que a Lei recolheu (o Ápio deixou a grade do fundo encostada).',
      paraQue: 'É o caderno de leitura da Lívia. Devolva para ela.',
    }),
    O({
      id: 'pena-dos-copistas', nome: 'A pena de carvão', icone: 'pena', tipo: 'lembranca',
      texto: 'Uma pena de ganso com a ponta preta de carvão. É o sinal dos Copistas: quem desenha uma pena é amigo dos livros.',
      onde: 'A Lívia deu, quando você devolveu o caderno dela.',
      paraQue: 'Para guardar. Mostra que você é amigo dos Copistas.',
    }),
    // ---- as coisas da casa que NÃO saem (só têm o motivo de quem não dá)
    O({
      id: 'cartas-fechadas', nome: 'Cartas fechadas', icone: 'carta', tipo: 'da-casa', dono: 'livia', texto: '', onde: '', paraQue: '',
      pegar: { comDono: { jeito: 'recusa', falas: ['Essas não. São todas da mesma pessoa.', 'Um dia eu abro. Hoje não.'] } },
    }),
    O({
      id: 'caixinha-trancada', nome: 'Caixinha trancada', icone: 'presente', tipo: 'da-casa', dono: 'livia', texto: '', onde: '', paraQue: '',
      pegar: {
        comDono: { jeito: 'recusa', falas: ['Essa caixinha é minha. E a chave sumiu faz tempo.', 'Eu perdi na noite do incêndio, correndo. Se alguém achou, deve ter guardado em algum lugar da Baixada.'] },
        depois: { marco: 'caixinha-aberta', falas: ['Agora ela está aberta. E vazia: o que tinha dentro está com você.'] },
      },
    }),
    O({
      id: 'minerva', nome: 'Minerva', icone: 'boneco', tipo: 'da-casa', dono: 'livia', texto: '', onde: '', paraQue: '',
      pegar: { comDono: { jeito: 'recusa', falas: ['A Minerva fica. Ela vigia o meu cantinho quando eu saio.'] } },
    }),
    O({
      id: 'coisas-da-eco', nome: 'As coisas da irmã do Fio', icone: 'som', tipo: 'da-casa', dono: 'fio', texto: '', onde: '', paraQue: '',
      pegar: { comDono: { jeito: 'recusa', falas: ['Isso é da minha irmã. Fica aqui, esperando ela.'] } },
    }),
  ].map((o) => [o.id, o]),
);
/** Os que vão para a mochila (as coisas "da casa" nunca saem do lugar). */
export const DA_MOCHILA = Object.values(OBJETOS).filter((o) => o.tipo !== 'da-casa');
export const PEDRINHAS = ['pedrinha-1', 'pedrinha-2', 'pedrinha-3'];

// ---------------------------------------------------------------------------------------------- o estado
export interface EstadoObjetos {
  /** Na mochila agora. */
  tem: string[];
  /** Dos que estão na mochila, os emprestados (têm que voltar para o dono). */
  emprestados: string[];
  /** Os que já saíram da mochila (devolvidos, entregues, postos no lugar): não voltam mais. */
  foram: string[];
  /** Os passos da história já dados (a caixinha aberta, a grade do porão, o jogo inteiro...). */
  marcos: string[];
}
export const NADA: EstadoObjetos = { tem: [], emprestados: [], foram: [], marcos: [] };

const lista = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
/** O estado guardado no aparelho (qualquer coisa estranha vira o começo). */
export function lerObjetos(): EstadoObjetos {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_OBJETOS) ?? 'null') as Partial<Record<keyof EstadoObjetos, unknown>> | null;
    if (!v || typeof v !== 'object') return NADA;
    return { tem: lista(v.tem), emprestados: lista(v.emprestados), foram: lista(v.foram), marcos: lista(v.marcos) };
  } catch {
    return NADA;
  }
}
export function guardarObjetos(e: EstadoObjetos) {
  try {
    localStorage.setItem(CHAVE_OBJETOS, JSON.stringify(e));
  } catch {
    // sem lugar para guardar: fica só enquanto o jogo está aberto
  }
}

/** Já passou pela mochila (está nela ou já foi devolvido)? */
export const jaPegou = (e: EstadoObjetos, id: string) => e.tem.includes(id) || e.foram.includes(id);
export const temMarco = (e: EstadoObjetos, m: string) => e.marcos.includes(m);
/** Os objetos que já saíram do lugar (a cidade esconde o que estava no chão). */
export const pegos = (e: EstadoObjetos) => [...e.tem, ...e.foram];

const sem = (l: string[], id: string) => l.filter((x) => x !== id);
const mais = (l: string[], id: string) => (l.includes(id) ? l : [...l, id]);
function ganhar(e: EstadoObjetos, id: string, emprestado = false): EstadoObjetos {
  return { ...e, tem: mais(e.tem, id), emprestados: emprestado ? mais(e.emprestados, id) : e.emprestados };
}
/** O objeto sai da mochila (devolvido, entregue, posto no lugar). */
function largar(e: EstadoObjetos, id: string): EstadoObjetos {
  return { ...e, tem: sem(e.tem, id), emprestados: sem(e.emprestados, id), foram: mais(e.foram, id) };
}
const marcar = (e: EstadoObjetos, m: string): EstadoObjetos => ({ ...e, marcos: mais(e.marcos, m) });

// ---------------------------------------------------------------------------------------------- quem está em casa
/** De quem é a casa desta sala (pela planta: "casa-<prédio>" e "casa-<prédio>-<andar>"; ou a sala própria). */
export function donoDaSala(andar: Andar): DonoId | null {
  if (!ehSala(andar)) return null;
  const id = andar.slice(5);
  const predio = /^casa-(.+?)(?:-\d+)?$/.exec(id)?.[1] ?? id;
  return (Object.keys(DONOS) as DonoId[]).find((d) => DONOS[d].casas.includes(predio) || DONOS[d].casas.includes(id)) ?? null;
}
/**
 * De quem é o lugar onde o gladiador está: a casa da sala (donoDaSala) ou, na rua, o canto de alguém dentro de um
 * prédio aberto (o cantinho da Lívia, dentro da Biblioteca).
 */
export function donoDoLugar(ro: Pick<Roma, 'predios'>, andar: Andar, x: number, y: number): DonoId | null {
  if (ehSala(andar)) return donoDaSala(andar);
  if (andar !== 'rua') return null;
  return (
    (Object.keys(DONOS) as DonoId[]).find((d) => {
      const c = DONOS[d].canto;
      const p = c && ro.predios.find((q) => q.id === c.predio);
      if (!c || !p) return false;
      const [dx0, dy0, dx1, dy1] = c.r;
      return x >= p.x + 1 + dx0 && x <= p.x + 1 + dx1 && y >= p.y + 1 + dy0 && y <= p.y + 1 + dy1;
    }) ?? null
  );
}
/** O dono está em casa agora? (A pessoa dele está presente, pela rotina.) */
export function donoEmCasa(ro: Pick<Roma, 'pessoas'>, s: Pick<EstadoRoma, 'relogio' | 'achados'>, d: DonoId): boolean {
  const p = ro.pessoas.find((q) => q.id === DONOS[d].pessoa);
  return !!p && presente(p, s);
}

// ---------------------------------------------------------------------------------------------- as falas
const doDono = (d: DonoId, texto: string): Fala => ({ quem: DONOS[d].quem, nome: DONOS[d].nome, texto });
const doHeroi = (h: Heroi, texto: string): Fala => ({ quem: h, texto });
const narra = (texto: string): Fala => ({ quem: 'narrador', texto });

/** O que acontece (a conversa, o estado novo, e se abre a luneta ou um "de perto"). */
export interface Resultado {
  e: EstadoObjetos;
  falas: Fala[];
  /** Quem fala (para o retrato da caixa de fala). */
  dono?: DonoId;
  /** Foi para a mochila. */
  pegou?: string;
  /** Olhar pela luneta do sótão. */
  luneta?: boolean;
  /** Pegar e olhar de perto (o retrato, o tear, os brinquedos, o tabuleiro). */
  dePerto?: DePerto;
}
export interface DePerto {
  icone: string;
  nome: string;
  texto: string;
  /** Alguém comenta embaixo (o gladiador, ou a dona da casa se estiver em casa). */
  fala?: Fala;
}

export interface Contexto {
  heroi: Heroi;
  /** O dono da casa onde está o móvel (ou ninguém). */
  dono: DonoId | null;
  /** E se ele está em casa agora. */
  emCasa: boolean;
  hora: Hora;
}

/** O gladiador recusa: não é dele (e, se a casa tem dono, onde o dono está). */
function naoEMeu(ctx: Contexto): Fala[] {
  const falas = [doHeroi(ctx.heroi, 'Não é meu.')];
  const d = ctx.dono ? DONOS[ctx.dono] : null;
  if (d?.fora && !ctx.emCasa) falas.push(narra(`${d.fora} Dá para olhar, mas pegar, só com ${d.ele ? 'ele' : 'ela'} em casa.`));
  return falas;
}

/**
 * TENTAR PEGAR uma coisa guardada num móvel. Coisa qualquer: com o dono em casa, ele pede para deixar; sem ele, o
 * gladiador diz "Não é meu.". Objeto da história: a regra dele (dá, empresta, recusa, favor; perdido ou deixado).
 */
export function tentarPegar(e: EstadoObjetos, item: Pick<ItemGuardado, 'nome' | 'objeto'>, ctx: Contexto): Resultado {
  const o = item.objeto ? OBJETOS[item.objeto] : undefined;
  const r = o?.pegar;
  if (!o || !r) return ctx.dono && ctx.emCasa ? { e, falas: [doDono(ctx.dono, DONOS[ctx.dono].generico)], dono: ctx.dono } : { e, falas: naoEMeu(ctx) };
  if (o.tipo !== 'da-casa' && jaPegou(e, o.id)) {
    const falas = r.depois && temMarco(e, r.depois.marco) && ctx.dono && ctx.emCasa ? r.depois.falas.map((t) => doDono(ctx.dono!, t)) : [doHeroi(ctx.heroi, e.foram.includes(o.id) ? 'Esse já foi para onde tinha que ir.' : 'Esse já está na mochila.')];
    return { e, falas, dono: ctx.dono && ctx.emCasa ? ctx.dono : undefined };
  }
  // com o dono em casa, ele decide
  if (ctx.dono && ctx.emCasa && r.comDono) {
    const d = ctx.dono;
    if (r.depois && temMarco(e, r.depois.marco)) return { e, falas: r.depois.falas.map((t) => doDono(d, t)), dono: d };
    const falas = r.comDono.falas.map((t) => doDono(d, t));
    if (r.comDono.jeito === 'recusa') return { e, falas, dono: d };
    const novo = ganhar(r.comDono.jeito === 'favor' ? marcar(e, `favor-${o.id}`) : e, o.id, r.comDono.jeito === 'empresta');
    falas.push(narra(r.comDono.jeito === 'empresta' ? `${o.nome.toUpperCase()}: EMPRESTADA. Foi para a mochila (tem que devolver).` : `${o.nome.toUpperCase()} foi para a mochila.`));
    return { e: novo, falas, dono: d, pegou: o.id };
  }
  // sem o dono: só o perdido e o deixado para você
  if (r.livre && (!ctx.dono || !ctx.emCasa)) {
    return { e: ganhar(e, o.id), falas: [doHeroi(ctx.heroi, r.achou ?? 'Isso foi deixado aqui para mim.'), narra(`${o.nome.toUpperCase()} foi para a mochila.`)], pegou: o.id };
  }
  return { e, falas: naoEMeu(ctx) };
}

/** Some do móvel? (O que já foi pego não aparece mais lá dentro; as cópias ficam, são várias.) */
export function aindaNoMovel(e: EstadoObjetos, it: ItemGuardado): boolean {
  const o = it.objeto ? OBJETOS[it.objeto] : undefined;
  return !o || o.tipo === 'da-casa' || !!o.pegar?.ficaNoLugar || !jaPegou(e, o.id);
}
/** O móvel com o que ainda está nele. */
export function semOsPegos(g: Guardado, e: EstadoObjetos): Guardado {
  return { ...g, partes: g.partes.map((pt) => ({ ...pt, itens: pt.itens.filter((it) => aindaNoMovel(e, it)) })) };
}

// ---------------------------------------------------------------------------------------------- os pontos da história
const FALA_DO_RETRATO: Record<Heroi, string> = {
  cassius: 'Eu desenhei isso. Eu desenho muito mal. Ela guardou assim mesmo.',
  octavius: 'C de... Cassius? O Cassius desenha? Isso muda tudo o que eu sabia sobre ele.',
  helios: 'Ela já olhava para cima. Até no desenho.',
};
const FALA_DOS_BARRIS: Record<Heroi, string> = {
  cassius: 'Guardar, nunca destruir. Esse relojoeiro pensava como uma biblioteca.',
  octavius: 'Uma peça que esperou anos num barril. O Vovô Pistão ia gostar dela.',
  helios: 'Número um. A primeira de alguma coisa grande.',
};

/**
 * TOCAR NUM PONTO DA HISTÓRIA. Devolve o que acontece, ou null (a coisa fala as falas de sempre).
 * `emCasa`: a dona da casa está em casa (a Dona Calpúrnia comenta o tear e o tabuleiro).
 */
export function usarPonto(id: string, e: EstadoObjetos, ctx: Contexto): Resultado | null {
  const h = ctx.heroi;
  switch (id) {
    case 'luneta':
      return { e: ctx.hora === 'noite' ? marcar(e, 'viu-as-tres-estrelas') : e, falas: [], luneta: true };
    case 'retrato':
      return { e, falas: [], dePerto: { icone: 'quadro', nome: 'O retrato da Lívia pequena', texto: 'De perto, é um desenho de carvão: uma menina de cinco anos com um livro maior que ela no colo. Atrás, escrito à mão: MINHA PRIMEIRA ALUNA. ELA JÁ PERGUNTA MAIS DO QUE EU SEI RESPONDER. - C.', fala: doHeroi(h, FALA_DO_RETRATO[h]) } };
    case 'tear':
      return {
        e, falas: [],
        dePerto: {
          icone: 'tear', nome: 'O tear da Dona Calpúrnia',
          texto: 'O pano azul com três estrelas brancas está quase pronto. Embaixo do tear, dobrados, mais seis panos iguais. Não são toalhas: têm cordinhas nos cantos, de pendurar na janela.',
          fala: ctx.emCasa ? doDono('calpurnia', 'Um dia Roma inteira vai pendurar isso na janela. Eu só estou adiantada.') : doHeroi(h, 'Seis bandeiras de três estrelas. Alguém nesta casa acha que vai precisar.'),
        },
      };
    case 'cavalinho':
      return { e, falas: [], dePerto: { icone: 'cavalo', nome: 'O cavalinho de pau', texto: 'Você levanta o cavalinho. As rodinhas ainda giram. Embaixo da sela, um papelzinho colado: ESTE CAVALO É MUITO RÁPIDO. NÃO EMPRESTE PARA O GATO.' } };
    case 'piao':
      return { e, falas: [], dePerto: { icone: 'piao', nome: 'O pião da prateleira', texto: 'Você enrola a corda e solta. O pião gira, gira, bate no pé da mesa e cai de lado. Na madeira, riscado: CAMPEÃ DE PIÃO DA BAIXADA. E embaixo, menor: (QUASE).' } };
    case 'tabuleiro': {
      const trazidas = PEDRINHAS.filter((p) => e.tem.includes(p));
      const antes = PEDRINHAS.filter((p) => e.foram.includes(p)).length;
      if (!trazidas.length && !antes) return null;
      let novo = e;
      for (const p of trazidas) novo = largar(novo, p);
      const agora = antes + trazidas.length;
      const inteiro = agora === PEDRINHAS.length;
      if (inteiro) novo = marcar(novo, 'moinho-inteiro');
      const texto = !trazidas.length
        ? `A partida parada no meio, esperando. ${agora} de 3 pedrinhas pretas já voltaram para o tabuleiro.`
        : inteiro
          ? 'Você põe a última pedrinha preta no lugar. O jogo do moinho está inteiro de novo, parado no meio, esperando a vez de quem não está.'
          : `Você põe ${trazidas.length === 1 ? 'a pedrinha preta' : 'as pedrinhas pretas'} no tabuleiro. Agora são ${agora} de 3.`;
      return { e: novo, falas: [], dePerto: { icone: 'pedrinha', nome: 'O jogo do moinho', texto, fala: inteiro && ctx.emCasa ? doDono('calpurnia', 'Você achou as três? Agora, quando quem falta voltar, é só sentar e jogar.') : undefined } };
    }
    case 'barris-do-avo': {
      if (jaPegou(e, 'engrenagem-numero-1')) return { e, falas: [narra('Os barris do avô, abertos. O fundo falso ficou encostado do lado.')] };
      if (!e.tem.includes('chave-do-avo')) return null;
      return {
        e: marcar(ganhar(e, 'engrenagem-numero-1'), 'barris-abertos'),
        falas: [
          narra('A chave do avô gira com um estalo. O primeiro barril só tem areia. O segundo tem um fundo falso.'),
          narra('Embaixo do fundo falso, embrulhada num pano, uma engrenagem de bronze com um 1 gravado. E um bilhete: PARA A DÉDALA, QUANDO A LEI ACABAR. NÃO ANTES.'),
          doHeroi(h, FALA_DOS_BARRIS[h]),
          narra('A ENGRENAGEM NÚMERO 1 foi para a mochila. A chave do avô é emprestada: devolva para a Dona Calpúrnia.'),
        ],
        pegou: 'engrenagem-numero-1',
      };
    }
    case 'bilhete-quem-vier':
    case 'cano-no-chao':
    case 'chaves-no-chao': {
      const obj = { 'bilhete-quem-vier': 'bilhete-para-quem-vier', 'cano-no-chao': 'cano-fa', 'chaves-no-chao': 'chaves-do-apio' }[id];
      const o = OBJETOS[obj]!;
      if (jaPegou(e, o.id)) return null;
      const falas = [doHeroi(h, o.pegar!.achou!), ...(o.tipo === 'carta' ? [narra(o.texto)] : []), narra(`${o.nome.toUpperCase()} foi para a mochila.`)];
      return { e: ganhar(e, o.id), falas, pegou: o.id };
    }
    case 'entrega-escola':
      if (!e.tem.includes('copia-dos-porques')) return null;
      return {
        e: marcar(ganhar(largar(e, 'copia-dos-porques'), 'pedrinha-2'), 'copia-entregue'),
        falas: [
          narra('Você deixa a cópia do Livro das Mil Perguntas na mesa do Mestre Lino, aberta na primeira página.'),
          narra('Em cima da mesa tem uma tabuinha nova, com letra de criança: PÉRSIO, ACHEI ISSO NA RUA. É DO JOGO DA SUA AVÓ? Do lado, uma pedrinha preta.'),
          narra('Você leva a pedrinha. Amanhã cedo, alguém vai achar o livro.'),
        ],
        pegou: 'pedrinha-2',
      };
    case 'caderno-no-porao':
      if (jaPegou(e, 'caderno-da-livia') || !temMarco(e, 'grade-do-porao')) return null;
      return {
        e: ganhar(e, 'caderno-da-livia'),
        falas: [narra('A grade do fundo está só encostada, como o Ápio prometeu.'), doHeroi(h, 'Não é meu. Mas também não é da Lei: é da Lívia. Vou devolver.'), narra('O CADERNO QUEIMADO DA LÍVIA foi para a mochila.')],
        pegou: 'caderno-da-livia',
      };
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------------------------- devolver e mostrar
/**
 * FALAR COM ALGUÉM levando o que é dele: devolver o perdido, o emprestado, mostrar a engrenagem. Uma coisa por
 * conversa (falando de novo, vem a próxima). Sem nada para ele: null (a pessoa fala as falas de sempre).
 */
export function falarCom(pessoa: string, e: EstadoObjetos, h: Heroi): Resultado | null {
  const d = (Object.keys(DONOS) as DonoId[]).find((k) => DONOS[k].pessoa === pessoa);
  if (!d) return null;
  const fala = (t: string) => doDono(d, t);
  const com = (novo: EstadoObjetos, textos: string[], extra: Fala[] = []): Resultado => ({ e: novo, falas: [...textos.map(fala), ...extra], dono: d });
  if (d === 'calpurnia') {
    if (e.emprestados.includes('chave-do-avo'))
      return temMarco(e, 'barris-abertos')
        ? com(largar(e, 'chave-do-avo'), ['A chave do Teófilo! Você abriu os barris? E tinha uma engrenagem lá dentro?', 'Ele consertava relógios antes da Lei. Dizia que tinha guardado "a primeira peça de todas". Eu achava que era história de velho.', 'Obrigada por devolver.'], [narra('A CHAVE DO AVÔ voltou para a Dona Calpúrnia.')])
        : com(largar(e, 'chave-do-avo'), ['Já devolvendo? Tudo bem. A chave fica na cômoda, se precisar de novo.'], [narra('A CHAVE DO AVÔ voltou para a Dona Calpúrnia.')]);
    // (o marco continua com o nome antigo, 'livia-contou-dos-barris': o que já está guardado continua valendo)
    if (temMarco(e, 'moinho-inteiro') && !temMarco(e, 'livia-contou-dos-barris'))
      return com(marcar(e, 'livia-contou-dos-barris'), ['Você pôs as três pedrinhas no tabuleiro! O jogo está inteiro de novo. O Teófilo ia gostar.', 'Sabe o que ele dizia? Que os dois barris que sobraram no porão não são para beber.', 'A chave deles fica na gaveta da minha cômoda. Se quiser ver, eu empresto.']);
    return null;
  }
  if (d === 'livia') {
    if (e.tem.includes('chave-da-caixinha'))
      return com(marcar(ganhar(largar(e, 'chave-da-caixinha'), 'bilhete-do-mestre'), 'caixinha-aberta'), ['A minha chavinha! Onde você achou? No Marcelo?', 'Eu perdi na noite do incêndio, correndo com os livros. Espera, vou abrir a caixinha.', 'Aqui dentro só tem uma coisa: a primeira lição que eu tive na vida. Fica com você. Quem me ensinou ia gostar que ela passeasse.'], [
        ...(h === 'cassius' ? [doHeroi(h, 'Toda pergunta merece uma resposta. Eu ainda lembro de ter escrito isso.')] : []),
        narra('A PRIMEIRA LIÇÃO foi para a mochila.'),
      ]);
    if (e.tem.includes('caderno-da-livia'))
      return com(marcar(ganhar(largar(e, 'caderno-da-livia'), 'pena-dos-copistas'), 'caderno-devolvido'), ['O meu caderno de leitura! A Lei levou ele da Biblioteca.', 'Aqui estão as páginas que eu vou ler para o povo no Fórum, quando chegar a hora. Sem ele eu ia ler de memória. E tremendo.', 'Toma: a pena de carvão. É o sinal dos Copistas. Quem tem uma é dos nossos.'], [narra('A PENA DE CARVÃO foi para a mochila.')]);
    if (temMarco(e, 'copia-entregue') && !temMarco(e, 'livia-agradeceu-a-copia'))
      return com(marcar(e, 'livia-agradeceu-a-copia'), ['O Mestre Lino vai chorar quando vir aquele livro. Ele chora fácil. Obrigada.']);
    if (e.tem.includes('copia-dos-porques')) return com(e, ['A cópia é para a mesa do Mestre Lino, na escola fechada. Não esquece!']);
    return null;
  }
  if (d === 'fio' && e.tem.includes('cano-fa'))
    return com(marcar(largar(e, 'cano-fa'), 'canos-inteiros'), ['O FÁ! Esse cano caiu da janela na noite da ventania. Eu procurei a semana inteira!', 'DÓ, RÉ, MI... FÁ. Era essa. Era essa a nota que faltava na música da minha irmã.', 'Agora a máquina de canos toca a música inteira quando venta. Se um dia você ouvir um cano responder, de noite... me chama. Promete?'], [narra('O CANO DO FÁ voltou para o Fio.')]);
  if (d === 'apio' && e.tem.includes('chaves-do-apio'))
    return com(marcar(largar(e, 'chaves-do-apio'), 'grade-do-porao'), ['As minhas chaves! Sem elas eu não abro a Cúria, e o Censor... bom, o Censor nunca vem. Mas eu levo bronca do mesmo jeito.', 'Obrigado. Escuta: lá embaixo, no porão do Fórum, no meio do que a Lei recolheu, tem um caderno de uma menina. Letra redonda.', 'A grade do fundo é minha. Hoje ela fica só encostada. Eu não vi nada.'], [narra('O MOLHO DE CHAVES voltou para o Ápio. A grade do fundo do porão do Fórum ficou encostada.')]);
  if (d === 'dedala' && e.tem.includes('engrenagem-numero-1') && !temMarco(e, 'dedala-viu-a-engrenagem'))
    return com(marcar(e, 'dedala-viu-a-engrenagem'), ['Deixa eu ver isso. A número 1. A primeira de todas! Eu procurei essa engrenagem a vida inteira.', 'Quem fez a primeira máquina de Roma começou por ela. Depois vieram as outras, e as outras, até a maior de todas, lá embaixo da cidade.', 'Não me dá. O bilhete diz: não antes. Guarda bem. Quando a Lei acabar, você traz.']);
  return null;
}

// ---------------------------------------------------------------------------------------------- pôr na cidade
/** Uma coisa guardada nova, ou uma que já existe e passa a ser objeto da história. */
interface PorNoMovel {
  /** O prédio e o andar da planta (0 o térreo; o número do andar na lista da planta). */
  predio: string;
  andar: number;
  /** O título do móvel (o mesmo que aparece ao abrir). */
  titulo: string;
  /** Em que parte (0 a de cima). */
  parte: number;
  /** O item que já está lá (vira objeto) ou um novo. */
  marca?: string;
  novo?: ItemGuardado;
  objeto: string;
}
const NOS_MOVEIS: PorNoMovel[] = [
  // a Casa do Relojoeiro (as coisas da Lívia já moram com os objetos no cantinho dela: cantinhoDaLivia.ts)
  { predio: 'casa-calpurnia', andar: 0, titulo: 'A cômoda da avó', parte: 1, novo: { nome: 'Chave de ferro', icone: 'chave-velha', texto: 'Uma chave de ferro pesada, com uma etiqueta de couro: BARRIS. NÃO SÃO PARA BEBER.' }, objeto: 'chave-do-avo' },
  { predio: 'casa-calpurnia', andar: 2, titulo: 'O baú dos brinquedos', parte: 1, novo: { nome: 'Pedrinha preta', icone: 'pedrinha', texto: 'Uma pedrinha preta, lisa, embaixo da espadinha de pau. É do jogo do moinho lá de baixo.' }, objeto: 'pedrinha-1' },
  // a oficina do Fio
  { predio: 'oficina-fio', andar: 0, titulo: 'A caixinha da irmã', parte: 0, marca: 'Fita', objeto: 'coisas-da-eco' },
  { predio: 'oficina-fio', andar: 0, titulo: 'A caixinha da irmã', parte: 0, marca: 'Flautinha', objeto: 'coisas-da-eco' },
];

/** A caixa dos achados e perdidos da Baixada: embaixo do balcão da taverna do Marcelo. */
export const ACHADOS_E_PERDIDOS: Guardado = {
  titulo: 'A caixa dos achados e perdidos',
  tipo: 'bau',
  cor: '#6a4428',
  bilhete: 'Embaixo do balcão, a caixa do Marcelo: o que os fregueses esquecem e o que a Baixada acha na rua.',
  partes: [
    {
      nome: 'em cima',
      itens: [
        { nome: 'Chavinha de bronze', icone: 'chave-pequena', texto: 'Uma chave pequena de bronze com uma fitinha azul amarrada no anel.', objeto: 'chave-da-caixinha' },
        { nome: 'Sandália sozinha', icone: 'etiqueta', texto: 'Uma sandália sem o par. O Marcelo jura que o dono foi embora pulando.' },
      ],
    },
    {
      nome: 'no fundo',
      itens: [
        { nome: 'Pedrinha preta', icone: 'pedrinha', texto: 'Uma pedrinha preta, lisa e brilhante, de jogo de tabuleiro.', objeto: 'pedrinha-3' },
        { nome: 'Dado de osso', icone: 'pedra', texto: 'Um dado de osso que sempre cai no seis. Ninguém veio buscar. Ninguém vai admitir que é dele.' },
      ],
    },
  ],
};

/**
 * Os pontos da Casa do Relojoeiro: [andar, x, y, ponto, falas se a coisa ainda não existe, objeto no chão, só nessa
 * hora]. (O retrato e o bilhete PARA QUEM VIER estão no cantinho da Lívia, na Biblioteca: cantinhoDaLivia.ts.)
 */
const PONTOS_DA_CASA: [number, number, number, string, string?, string?, Hora?][] = [
  [2, 44, 1, 'luneta', 'A luneta do avô Teófilo, apontada para a janela redonda. Tem um banquinho na frente, gasto de tanto os netos sentarem.'],
  [0, 27, 24, 'tear'],
  [0, 37, 1, 'cavalinho', 'O cavalinho de pau da sala de brinquedos.'],
  [0, 38, 1, 'piao', 'A prateleira dos brinquedos, com um pião na frente.'],
  [0, 10, 28, 'tabuleiro'],
  [1, 5, 1, 'barris-do-avo'],
];

const salaDe = (predio: string, andar: number) => (andar === 0 ? `casa-${predio}` : `casa-${predio}-${andar}`);

/** O quadradinho de rua livre mais perto de (x, y), sem outra coisa em cima, onde o gladiador chega. */
function chaoLivre(ro: Roma, x0: number, y0: number, usados: Set<string>): [number, number] | null {
  for (let r = 0; r < 12; r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = x0 + dx;
        const y = y0 + dy;
        if (ruaSolida(ladrilho(ro, 'rua', x, y)) || usados.has(`rua|${x}|${y}`)) continue;
        if (!livreRoma(ro, 'rua', x + 0.5, y + 0.8)) continue;
        return [x, y];
      }
  return null;
}

/**
 * PÕE OS OBJETOS DA HISTÓRIA NA CIDADE (depois das plantas): marca os itens dos móveis, põe a caixa dos achados
 * e perdidos no balcão da taverna, os pontos da Casa do Relojoeiro, o cano e as chaves caídos na rua, a mesa do
 * Mestre Lino e o caderno do porão do Fórum. E dá a rotina de casa aos donos (a Lívia, a Dona Calpúrnia e o Fio
 * saem de tarde).
 * Não mexe nas plantas: procura os móveis pelo título e pelo lugar.
 */
export function comObjetosDaHistoria(ro: Roma): Roma {
  const coisas = ro.coisas.map((c) => ({ ...c }));
  const onde = (andar: string, x: number, y: number) => coisas.find((c) => c.andar === andar && c.x === x && c.y === y && !c.escondida);
  // 1. os itens dos móveis
  for (const p of NOS_MOVEIS) {
    const andar = `sala:${salaDe(p.predio, p.andar)}`;
    const c = coisas.find((k) => k.andar === andar && k.guardado?.titulo === p.titulo);
    if (!c?.guardado) continue;
    c.guardado = {
      ...c.guardado,
      partes: c.guardado.partes.map((pt, i) => {
        if (i !== p.parte) return pt;
        if (p.novo) return { ...pt, itens: [...pt.itens, { ...p.novo, objeto: p.objeto }] };
        return { ...pt, itens: pt.itens.map((it) => (it.nome === p.marca ? { ...it, objeto: p.objeto } : it)) };
      }),
    };
  }
  // 2. os pontos da Casa do Relojoeiro (a coisa que já existe ganha o ponto; senão, uma nova)
  for (const [k, x, y, ponto, texto, objeto, hora] of PONTOS_DA_CASA) {
    const andar = `sala:${salaDe('casa-calpurnia', k)}` as Andar;
    if (!ro.salas[andar.slice(5)]) continue;
    const c = objeto ? undefined : onde(andar, x, y);
    if (c && !c.guardado) c.historia = ponto;
    else coisas.push({ id: `historia-${ponto}`, andar, x, y, falas: [{ quem: 'narrador', texto: texto ?? '' }], historia: ponto, ...(objeto ? { objetoNoChao: objeto } : {}), ...(hora ? { hora } : {}) });
  }
  // 3. a caixa dos achados e perdidos: no balcão da taverna
  const taverna = ro.salas['casa-taverna'];
  const balcao = taverna?.moveis.find((m) => m.tipo === 'balcao-canecos');
  if (taverna && balcao) coisas.push({ id: 'historia-achados-e-perdidos', andar: 'sala:casa-taverna', x: balcao.x, y: balcao.y, falas: [{ quem: 'narrador', texto: ACHADOS_E_PERDIDOS.titulo }], guardado: ACHADOS_E_PERDIDOS });
  // 4. a mesa do Mestre Lino (a escola fechada): onde se deixa a cópia
  const escola = ro.salas['casa-escola'];
  const mesa = escola?.moveis.find((m) => m.tipo === 'mesa-mestre');
  if (escola && mesa) {
    const c = onde('sala:casa-escola', mesa.x, mesa.y);
    if (c && !c.guardado) c.historia = 'entrega-escola';
    else coisas.push({ id: 'historia-entrega-escola', andar: 'sala:casa-escola', x: mesa.x, y: mesa.y, falas: [{ quem: 'narrador', texto: 'A mesa do Mestre Lino.' }], historia: 'entrega-escola' });
  }
  // 5. o caderno da Lívia no porão do Fórum (por uma fresta; com a grade aberta, dá para pegar)
  const caderno = coisas.find((c) => c.id === 'caderno-livia');
  if (caderno) Object.assign(caderno, { historia: 'caderno-no-porao', objetoNoChao: 'caderno-da-livia' });
  // 6. caídos na rua: o cano do FÁ embaixo da janela do Fio, as chaves do Ápio na escada da Cúria
  const usados = new Set(coisas.map((c) => `${c.andar}|${c.x}|${c.y}`));
  const porta = (id: string): [number, number] | null => {
    const p = ro.predios.find((q) => q.id === id);
    return p && p.porta !== undefined ? [p.porta, p.y + p.h] : null;
  };
  const naRua: [string, [number, number] | null, string, string][] = [
    ['cano-no-chao', porta('oficina-fio'), 'cano-fa', 'Um cano de cobre caído no chão da rua.'],
    ['chaves-no-chao', porta('senado'), 'chaves-do-apio', 'Um molho de chaves caído no chão.'],
  ];
  for (const [ponto, perto, objeto, texto] of naRua) {
    if (!perto) continue;
    const xy = chaoLivre(ro, perto[0] + 2, perto[1] + 2, usados);
    if (!xy) continue;
    usados.add(`rua|${xy[0]}|${xy[1]}`);
    coisas.push({ id: `historia-${ponto}`, andar: 'rua', x: xy[0], y: xy[1], falas: [{ quem: 'narrador', texto }], historia: ponto, objetoNoChao: objeto });
  }
  // 7. a rotina de casa dos donos (sem mudar quem já tem rotina própria de outro jeito)
  const pessoas = ro.pessoas.map((p) => {
    const d = (Object.keys(DONOS) as DonoId[]).find((k) => DONOS[k].pessoa === p.id && DONOS[k].emCasa);
    return d ? { ...p, turno: DONOS[d].emCasa } : p;
  });
  return { ...ro, coisas, pessoas };
}

// ---------------------------------------------------------------------------------------------- a luneta do sótão
const FALA_DA_LUNETA: Record<Heroi, string> = {
  cassius: 'Três estrelas. As mesmas que alguém anda pintando nos muros de Roma.',
  octavius: 'Os marinheiros acham o caminho de casa assim. Eu também achei o meu.',
  helios: 'Eu morava naquela torre. Alguém acendeu a luz que eu deixei apagada.',
};
/**
 * O QUE A LUNETA MOSTRA (o livro "O mapa do céu": três estrelas juntas em cima do Coliseu apontam para o norte;
 * para ver as três de uma vez, é preciso estar no alto). De dia, só telhado e pombo.
 */
export function vistaDaLuneta(hora: Hora, h: Heroi): { noite: boolean; texto: string; fala?: Fala } {
  if (hora !== 'noite') return { noite: false, texto: 'De dia, a luneta só mostra telhados, varais e um pombo que olha de volta. As estrelas só aparecem de noite.' };
  return {
    noite: true,
    texto: 'Três estrelas em fila, bem em cima do Coliseu, como diz O mapa do céu. Seguindo a fila para o norte, a luneta para numa luzinha piscando no alto do morro: o Observatório. Alguém está acordado lá.',
    fala: doHeroi(h, FALA_DA_LUNETA[h]),
  };
}

/** A hora para o contexto. */
export const contexto = (heroi: Heroi, dono: DonoId | null, emCasa: boolean, relogio: number): Contexto => ({ heroi, dono, emCasa, hora: horaDe(relogio) });
