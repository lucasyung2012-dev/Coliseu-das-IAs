import type { Fala, Falante } from '../historia/roteiro';
import { ehSala, horaDe, livreRoma, presente, ruaSolida, ladrilho, HEROIS, NOME_DO_HEROI, type Andar, type EstadoRoma, type Guardado, type Heroi, type Hora, type ItemGuardado, type Roma } from './romaNova';
import { QUARTO_DA_LIVIA, SALA_DA_LIVIA } from './quartoDaLivia';
import { falaDaCoisa } from './falasDaCasa';
import { OBJETOS_LIVROS, falarDaMissaoLivros, pedidosDosLivros } from './missaoLivros';
import { FALAS_DOS_NETOS, NETO_DA_PESSOA, NOME_DO_NETO, ORDEM_DAS_PISTAS, PAPO, PEDIDO_PELO_NETO, PESSOAS_NETOS, PISTAS, type NetoId, type QuemDaPista } from './netosDaCasa';
import { avisarMudancaRoma } from '@/game/dadosRoma';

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
 *   brinquedos, o tabuleiro do moinho e os barris do avô Teófilo. E no quarto da Lívia, na Biblioteca: o
 *   retrato e o bilhete PARA QUEM VIER.
 *
 * 10/12/2026 (correção aprovada pelo Lucas): a Lívia é órfã e foi criada DENTRO da Biblioteca (HISTORIA.md). A
 * casa grande da Baixada era "a casa da Lívia" e virou a Casa do Relojoeiro. As coisas DELA (a caixinha, a
 * chavinha, o retrato, o caderno, as cópias, o livro do carimbo) foram com ela para a Biblioteca (hoje o quarto dela lá dentro); as
 * da FAMÍLIA (a chave do avô, os barris, a engrenagem, as pedrinhas, os brinquedos, a luneta, o tear) ficaram na
 * casa, com a Dona Calpúrnia. Os ids dos objetos e dos marcos NÃO mudaram (o que já está guardado continua valendo).
 *
 * Tudo numa chave própria do aparelho (CHAVE_OBJETOS), FORA do save (o Lucas: "nunca mexa nos saves de
 * ninguém"), como as missões, o caderno e os treinos. As falas e os textos são RASCUNHO para o Lucas reescrever.
 * O que cada um é e por que existe está em docs/OBJETOS-DA-HISTORIA.md.
 */
export const CHAVE_OBJETOS = 'coliseu.roma-nova.objetos';

// ---------------------------------------------------------------------------------------------- os donos
export type DonoId = 'livia' | 'calpurnia' | 'fio' | 'marcelo' | 'apio' | 'dedala' | 'caio' | 'urania';
export interface Dono {
  /** A pessoa da cidade (o id em ro.pessoas). */
  pessoa: string;
  nome: string;
  quem: Falante;
  /** Os prédios (ou salas) que são dele: o que tem guardado lá dentro é dele. */
  casas: string[];
  /**
   * Um canto dentro de uma sala que não é a casa dele (o quarto da Lívia, no térreo da Biblioteca): a sala e o
   * retângulo [x0, y0, x1, y1] nela. O que tem guardado ali é dele; o resto da sala, não.
   */
  canto?: { sala: string; r: readonly [number, number, number, number] };
  /** O que ele diz quando você tenta pegar uma coisa qualquer da casa (com ele em casa). */
  generico: string;
  /** Outras falas para a coisa qualquer (uma de cada vez, em roda: ninguém repete a mesma frase sempre). */
  genericos?: string[];
  /** A rotina em casa (sem nada: está sempre). Fora dessas horas, a casa fica vazia. */
  emCasa?: Hora[];
  /** Onde ele está quando não está em casa (o gladiador comenta). */
  fora?: string;
  /** É "ele" (para a frase de quando não está em casa). */
  ele?: boolean;
}
export const DONOS: Record<DonoId, Dono> = {
  livia: {
    // a Lívia mora num quarto no fundo da Biblioteca (quartoDaLivia.ts)
    pessoa: 'livia-casa', nome: 'Lívia', quem: 'livia', casas: [], canto: { sala: SALA_DA_LIVIA, r: QUARTO_DA_LIVIA },
    generico: 'Isso é do meu quarto. Fica aqui, tá? Se precisar de alguma coisa, é só pedir.',
    genericos: ['Isso fica no quarto. O quarto é pequeno, mas tudo tem lugar.'],
    // de manhã e de noite ela copia na escrivaninha; de tarde sai com os cestos de pão (e as cópias escondidas dentro)
    emCasa: ['manha', 'noite'],
    fora: 'De tarde a Lívia sai com os cestos de pão. De noite ela volta.',
  },
  calpurnia: {
    // a Dona Calpúrnia, a viúva do Teófilo (o relojoeiro), com os dois netos: a Casa do Relojoeiro, na Baixada
    pessoa: 'calpurnia', nome: 'Dona Calpúrnia', quem: 'povo', casas: ['casa-calpurnia'],
    generico: 'Isso é da casa. Fica aqui, tá? Se precisar de alguma coisa, é só pedir.',
    // (cada coisa da casa tem a fala dela: falasDaCasa.ts; estas são só para uma coisa nova, sem fala ainda)
    genericos: ['Isso fica no lugar dele, querido. Nesta casa tudo tem lugar.'],
    // de manhã ela ensina as crianças do bairro na sala das lições; de tarde leva os netos ao mercado
    emCasa: ['manha', 'noite'],
    fora: 'De tarde a Dona Calpúrnia leva os netos ao mercado.',
  },
  fio: {
    pessoa: 'fio-oficina', nome: 'Fio', quem: 'fio', casas: ['oficina-fio'],
    generico: 'Ei! Isso aí faz parte de uma máquina. Ou vai fazer. Deixa no lugar?',
    genericos: ['Cuidado! Se mexer nisso, a máquina perde a afinação.'],
    // de tarde ele sai cantando as músicas da irmã pela cidade
    emCasa: ['manha', 'noite'],
    fora: 'De tarde o Fio sai cantando pela cidade.',
    ele: true,
  },
  marcelo: { pessoa: 'marcelo', nome: 'Marcelo, o taverneiro', quem: 'cozinheiro', casas: ['taverna'], generico: 'Isso é de um freguês. Ele volta para buscar. Um dia.' },
  apio: { pessoa: 'apio', nome: 'Ápio, o zelador da Cúria', quem: 'zelador', casas: ['senado'], generico: 'Isso é da Cúria. Eu tiro o pó, não empresto.' },
  dedala: { pessoa: 'dedala', nome: 'Dédala, a mestra das engrenagens', quem: 'feirante', casas: ['oficina-engrenagens'], generico: 'Cada peça aqui tem número. Se sumir uma, eu sei qual foi.' },
  // 14/12/2026 (os bairros a 10): o aquário do Aqueduto e a desenhista do céu do Observatório
  caio: { pessoa: 'caio-aquario', nome: 'Caio, o aquário', quem: 'arquivista', casas: ['casa-aquario'], generico: 'Isso é da conta da água. Se sair do lugar, a conta não fecha. E ela já não fecha.', ele: true },
  urania: { pessoa: 'urania', nome: 'Urânia, a desenhista do céu', quem: 'povo', casas: ['mapas-ceu'], generico: 'Isso é um mapa do céu. Ainda não está pronto. O céu também não.' },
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
  /** A recusa pedida de novo: outra fala (sem repetir a mesma frase toda vez). */
  deNovo?: string[];
  /** A recusa vira um pedido (o que a dona perdeu): o marco do pedido e o que aparece escrito. */
  pedido?: { marco: string; texto: string };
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
      paraQue: 'Abre a caixinha trancada do baú da Lívia, no quarto dela na Biblioteca. Devolva para ela.',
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
      onde: 'Na escrivaninha da Lívia, no quarto dela na Biblioteca. Ela pediu para você levar.',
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
      onde: 'Em cima da cama da Lívia, no quarto dela na Biblioteca, só de tarde (quando ela sai).',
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
    // ---- 8. OS BAIRROS A 10 (14/12/2026): três coisas perdidas, cada uma ligada à história do lugar
    // o registro da Eco (a irmã do Fio, a IA apagada no prólogo), salvo do monte que vai para o forno do Tabulário
    O({
      id: 'registro-da-eco', nome: 'O registro da Eco', icone: 'etiqueta', tipo: 'lembranca', dono: 'fio',
      texto: 'Uma tábua pequena de bronze, com a borda amassada: ECO. IA DE LIMPEZA. INVENTAVA CANÇÕES. APAGADA. Embaixo, com outra letra, riscado com prego: NÃO ESQUECIDA.',
      onde: 'No monte das tábuas velhas, no Pátio dos Registros, atrás do Tabulário. Ia para o forno.',
      paraQue: 'É o registro da irmã do Fio. Se for para o forno, o nome dela some de vez. Leve para o Fio.',
      pegar: { livre: 'perdido', achou: 'Uma tábua pequena no meio do monte. Tem um nome: ECO. Essa não vai para o forno.' },
    }),
    // a tabuinha de contas do Caio, o aquário: a conta da água que não fecha (o cano novo sem nome)
    O({
      id: 'tabuinha-da-agua', nome: 'A tabuinha de contas do Caio', icone: 'gota', tipo: 'lembranca', dono: 'caio',
      texto: 'Uma tabuinha de cera cheia de números: ENTRA, SAI, ENTRA, SAI. Na última linha, sublinhado três vezes: FALTA UM TERÇO. E uma seta a lápis: CANO NOVO, PARA BAIXO DO FÓRUM?',
      onde: 'No brejo embaixo dos arcos do Aqueduto, perto da bica. Escorregou da sacola do Caio.',
      paraQue: 'É do Caio, o aquário. Sem ela ele perde um mês de contas da água. Devolva para ele.',
      pegar: { livre: 'perdido', achou: 'Uma tabuinha de cera no meio do junco, ainda seca. Cheia de números. Parece importante para alguém.' },
    }),
    // a página do mapa do céu da Urânia (a constelação OS TRÊS), que o vento levou para o terraço
    O({
      id: 'pagina-do-ceu', nome: 'Uma página do mapa do céu', icone: 'mapa', tipo: 'lembranca', dono: 'urania',
      texto: 'Uma folha azul-escura com pontinhos brancos, ligados por linhas finas. No meio, três estrelas juntas, uma de cada cor. Embaixo, na letra da Urânia: OS TRÊS. ELES VÃO VOLTAR A OLHAR PARA CIMA.',
      onde: 'Presa na mureta do Terraço do Céu, na beira do morro do Observatório. O vento trouxe da casa dos mapas.',
      paraQue: 'É do mapa do céu que a Urânia está desenhando. Devolva para ela.',
      pegar: { livre: 'perdido', achou: 'Uma folha azul presa na mureta, batendo no vento. Um mapa de estrelas. Alguém deve estar procurando.' },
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
      pegar: { comDono: { jeito: 'recusa', falas: ['Essas não. São todas da mesma pessoa.', 'Um dia eu abro. Hoje não.'] }, deNovo: ['As cartas ficam fechadas. Por favor.'] },
    }),
    O({
      id: 'caixinha-trancada', nome: 'Caixinha trancada', icone: 'presente', tipo: 'da-casa', dono: 'livia', texto: '', onde: '', paraQue: '',
      pegar: {
        comDono: { jeito: 'recusa', falas: ['Essa caixinha é minha. E a chave sumiu faz tempo.', 'Eu perdi na noite do incêndio, correndo. Se alguém achou, deve ter guardado em algum lugar da Baixada.'] },
        depois: { marco: 'caixinha-aberta', falas: ['Agora ela está aberta. E vazia: o que tinha dentro está com você.'] },
        deNovo: ['Sem a chavinha, ela não abre. Eu já tentei com grampo.'],
        pedido: { marco: 'pedido-chavinha', texto: 'PEDIDO DA LÍVIA: achar a chavinha da caixinha (perdida na noite do incêndio).' },
      },
    }),
    O({
      id: 'minerva', nome: 'Minerva', icone: 'boneco', tipo: 'da-casa', dono: 'livia', texto: '', onde: '', paraQue: '',
      pegar: { comDono: { jeito: 'recusa', falas: ['A Minerva fica. Ela vigia o meu quarto quando eu saio.'] }, deNovo: ['Ela está de olho em você, sabia? Com o olho que sobrou.'] },
    }),
    O({
      id: 'coisas-da-eco', nome: 'As coisas da irmã do Fio', icone: 'som', tipo: 'da-casa', dono: 'fio', texto: '', onde: '', paraQue: '',
      pegar: { comDono: { jeito: 'recusa', falas: ['Isso é da minha irmã. Fica aqui, esperando ela.'] }, deNovo: ['Não. Isso eu não deixo. É dela.'] },
    }),
    // 14/12/2026: o livro do Fedro (a missão da Rua dos Livros, missaoLivros.ts)
    ...OBJETOS_LIVROS,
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
  /**
   * Quantas vezes cada coisa já aconteceu (10/12/2026): tentar pegar a mesma coisa, pedir a mesma pista. É o que
   * faz a fala mudar da segunda vez e a pista ficar mais clara. Opcional: o que já estava guardado sem isso
   * continua valendo (começa do zero).
   */
  vezes?: Record<string, number>;
  /**
   * O BAÚ DE CADA GLADIADOR (16/12/2026, o Lucas: um baú no quarto de cada um, no Ludus): o que saiu da mochila
   * e ficou guardado no baú, e de quem é o baú. Não está na mochila (não conta para os 12 espaços, e para
   * devolver ou usar tem que ir buscar), mas também não voltou para o móvel. Opcional: o que já estava guardado
   * sem isso continua valendo (o baú começa vazio).
   */
  bau?: Record<string, Heroi>;
}
export const NADA: EstadoObjetos = { tem: [], emprestados: [], foram: [], marcos: [] };

const lista = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
/** As contagens guardadas (só número inteiro de 0 para cima; o resto some). Vazio: nada. */
function contagem(v: unknown): Record<string, number> | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
  const ok = Object.entries(v as Record<string, unknown>).filter((kv): kv is [string, number] => typeof kv[1] === 'number' && Number.isInteger(kv[1]) && kv[1] >= 0);
  return ok.length ? Object.fromEntries(ok) : undefined;
}
/** O que está nos baús (só gladiador de verdade; o que também está na mochila fica na mochila). Vazio: nada. */
function doBau(v: unknown, tem: string[]): Record<string, Heroi> | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
  const ok = Object.entries(v as Record<string, unknown>).filter((kv): kv is [string, Heroi] => HEROIS.includes(kv[1] as Heroi) && !tem.includes(kv[0]));
  return ok.length ? Object.fromEntries(ok) : undefined;
}
/** O estado guardado no aparelho (qualquer coisa estranha vira o começo). */
export function lerObjetos(): EstadoObjetos {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_OBJETOS) ?? 'null') as Partial<Record<keyof EstadoObjetos, unknown>> | null;
    if (!v || typeof v !== 'object') return NADA;
    const e: EstadoObjetos = { tem: lista(v.tem), emprestados: lista(v.emprestados), foram: lista(v.foram), marcos: lista(v.marcos) };
    const vezes = contagem(v.vezes);
    const bau = doBau(v.bau, e.tem);
    return { ...e, ...(vezes ? { vezes } : {}), ...(bau ? { bau } : {}) };
  } catch {
    return NADA;
  }
}
export function guardarObjetos(e: EstadoObjetos) {
  try {
    localStorage.setItem(CHAVE_OBJETOS, JSON.stringify(e));
    avisarMudancaRoma();
  } catch {
    // sem lugar para guardar: fica só enquanto o jogo está aberto
  }
}

/** Está guardado num baú? (E de quem é o baú.) */
export const noBau = (e: EstadoObjetos, id: string): Heroi | undefined => e.bau?.[id];
/** Já passou pela mochila (está nela, num baú ou já foi devolvido)? */
export const jaPegou = (e: EstadoObjetos, id: string) => e.tem.includes(id) || e.foram.includes(id) || !!noBau(e, id);
export const temMarco = (e: EstadoObjetos, m: string) => e.marcos.includes(m);
/** Os objetos que já saíram do lugar (a cidade esconde o que estava no chão). */
export const pegos = (e: EstadoObjetos) => [...e.tem, ...e.foram, ...Object.keys(e.bau ?? {})];

// ---------------------------------------------------------------------------------------------- os 12 espaços
/**
 * A MOCHILA TEM 12 ESPAÇOS (16/12/2026, o Lucas). Um espaço é um bolsinho: as coisas iguais ficam juntas no
 * mesmo (as três pedrinhas pretas ocupam um espaço só). O que não cabe vai para o baú do gladiador, no Ludus.
 * Save antigo com mais de 12: nada some e nada muda de lugar sozinho; só não cabe coisa nova até guardar algumas.
 */
export const ESPACOS_DA_MOCHILA = 12;
export const MENSAGEM_MOCHILA_CHEIA = 'MOCHILA CHEIA: guarde algo no seu baú no Ludus.';
/** O nome curto (o que cabe no bolsinho): sem o que vem depois dos dois-pontos ou entre parênteses. */
export const nomeCurto = (nome: string) => nome.split(/ \(|: /)[0]!.trim();
/** O bolsinho de uma coisa: as iguais (mesmo desenho e mesmo nome curto) ficam no mesmo. */
export const bolsinhoDe = (id: string) => {
  const o = OBJETOS[id];
  return o ? `${o.icone}|${nomeCurto(o.nome)}` : id;
};
/** Quantos espaços da mochila estão ocupados. */
export const espacosUsados = (e: Pick<EstadoObjetos, 'tem'>) => new Set(e.tem.map(bolsinhoDe)).size;
/** Estas coisas cabem na mochila agora? (Cabe se já tem o bolsinho delas, ou se sobra espaço.) */
export function cabeNaMochila(e: Pick<EstadoObjetos, 'tem'>, ids: readonly string[]): boolean {
  const depois = espacosUsados({ tem: [...new Set([...e.tem, ...ids])] });
  return depois <= ESPACOS_DA_MOCHILA || depois <= espacosUsados(e);
}
/** A mochila ficou mais cheia do que pode (com coisa nova que não cabe)? */
const passouDoLimite = (antes: EstadoObjetos, depois: EstadoObjetos) => {
  const n = espacosUsados(depois);
  return n > ESPACOS_DA_MOCHILA && n > espacosUsados(antes);
};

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
/** Quantas vezes isso já aconteceu. */
export const vezDe = (e: EstadoObjetos, k: string) => e.vezes?.[k] ?? 0;
/** Conta mais uma vez. */
const contar = (e: EstadoObjetos, k: string): EstadoObjetos => ({ ...e, vezes: { ...e.vezes, [k]: vezDe(e, k) + 1 } });

// ---------------------------------------------------------------------------------------------- quem está em casa
/** De quem é a casa desta sala (pela planta: "casa-<prédio>" e "casa-<prédio>-<andar>"; ou a sala própria). */
export function donoDaSala(andar: Andar): DonoId | null {
  if (!ehSala(andar)) return null;
  const id = andar.slice(5);
  const predio = /^casa-(.+?)(?:-\d+)?$/.exec(id)?.[1] ?? id;
  return (Object.keys(DONOS) as DonoId[]).find((d) => DONOS[d].casas.includes(predio) || DONOS[d].casas.includes(id)) ?? null;
}
/**
 * De quem é o lugar onde o gladiador está: o canto de alguém dentro de uma sala (o quarto da Lívia, no térreo da
 * Biblioteca) ou a casa da sala (donoDaSala). Na rua, ninguém.
 */
export function donoDoLugar(_ro: Pick<Roma, 'predios'>, andar: Andar, x: number, y: number): DonoId | null {
  if (!ehSala(andar)) return null;
  const sala = andar.slice(5);
  const doCanto = (Object.keys(DONOS) as DonoId[]).find((d) => {
    const c = DONOS[d].canto;
    if (!c || c.sala !== sala) return false;
    // (conta a parede em volta também: parado na porta do quarto, ainda é o quarto dela)
    const [x0, y0, x1, y1] = c.r;
    return x >= x0 - 1 && x <= x1 + 1 && y >= y0 - 1 && y <= y1 + 1;
  });
  return doCanto ?? donoDaSala(andar);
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
  /** Quem fala, quando não é dono de casa (os netos): o id em ro.pessoas, para o retrato. */
  pessoa?: string;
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
 * O que o dono diz da coisa qualquer (10/12/2026, o Lucas: "A avó tá falando pra todos os objetos que a gente
 * pega. Pelo menos fala diferente."): cada coisa de cada móvel tem a fala dela (falasDaCasa.ts) e, pegando de
 * novo, ele fala outra. Sem fala própria, as falas gerais do dono, uma de cada vez.
 */
function falaDoDono(e: EstadoObjetos, d: DonoId, movel: string | undefined, nome: string): { e: EstadoObjetos; texto: string } {
  const k = `pegar:${d}:${movel ?? ''}:${nome}`;
  const n = vezDe(e, k);
  const geral = [DONOS[d].generico, ...(DONOS[d].genericos ?? [])];
  return { e: contar(e, k), texto: falaDaCoisa(d, movel, nome, n) ?? geral[n % geral.length]! };
}

/**
 * TENTAR PEGAR uma coisa guardada num móvel. Coisa qualquer: com o dono em casa, ele pede para deixar (cada coisa
 * com a sua fala); sem ele, o gladiador diz "Não é meu.". Objeto da história: a regra dele (dá, empresta, recusa,
 * favor; perdido ou deixado). `movel`: o título do móvel aberto (para a fala certa daquela coisa).
 */
function tentarPegarSemLimite(e: EstadoObjetos, item: Pick<ItemGuardado, 'nome' | 'objeto'>, ctx: Contexto, movel?: string): Resultado {
  const o = item.objeto ? OBJETOS[item.objeto] : undefined;
  const r = o?.pegar;
  if (!o || !r) {
    if (!ctx.dono || !ctx.emCasa) return { e, falas: naoEMeu(ctx) };
    const f = falaDoDono(e, ctx.dono, movel, item.nome);
    return { e: f.e, falas: [doDono(ctx.dono, f.texto)], dono: ctx.dono };
  }
  if (o.tipo !== 'da-casa' && jaPegou(e, o.id)) {
    const falas = r.depois && temMarco(e, r.depois.marco) && ctx.dono && ctx.emCasa ? r.depois.falas.map((t) => doDono(ctx.dono!, t)) : [doHeroi(ctx.heroi, e.foram.includes(o.id) ? 'Esse já foi para onde tinha que ir.' : noBau(e, o.id) ? 'Esse eu já guardei no baú, lá no Ludus.' : 'Esse já está na mochila.')];
    return { e, falas, dono: ctx.dono && ctx.emCasa ? ctx.dono : undefined };
  }
  // com o dono em casa, ele decide
  if (ctx.dono && ctx.emCasa && r.comDono) {
    const d = ctx.dono;
    if (r.depois && temMarco(e, r.depois.marco)) return { e, falas: r.depois.falas.map((t) => doDono(d, t)), dono: d };
    const falas = r.comDono.falas.map((t) => doDono(d, t));
    if (r.comDono.jeito === 'recusa') {
      // pedindo de novo, outra fala; e a recusa que é um pedido (a chavinha da Lívia) fica anotada
      const k = `recusa:${o.id}`;
      const novo = contar(e, k);
      if (vezDe(e, k) > 0 && r.deNovo?.length) return { e: novo, falas: [doDono(d, r.deNovo[(vezDe(e, k) - 1) % r.deNovo.length]!)], dono: d };
      if (r.pedido && !temMarco(e, r.pedido.marco)) return { e: marcar(novo, r.pedido.marco), falas: [...falas, narra(r.pedido.texto)], dono: d };
      return { e: novo, falas, dono: d };
    }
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

const TEXTO_DO_BERCO = 'Um berço pequeno, vazio, com um paninho dobrado dentro. Está limpo. Alguém sobe aqui para tirar a poeira dele.';

/**
 * TOCAR NUM PONTO DA HISTÓRIA. Devolve o que acontece, ou null (a coisa fala as falas de sempre).
 * `emCasa`: a dona da casa está em casa (a Dona Calpúrnia comenta o tear e o tabuleiro).
 */
function usarPontoSemLimite(id: string, e: EstadoObjetos, ctx: Contexto): Resultado | null {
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
    case 'berco':
      // o berço vazio do sótão: um mistério (o Lucas decide). Olhar fica anotado: a Dona Calpúrnia muda de assunto.
      return { e: temMarco(e, 'viu-o-berco') ? e : marcar(e, 'viu-o-berco'), falas: [narra(TEXTO_DO_BERCO)] };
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
    case 'chaves-no-chao':
    case 'registro-no-monte':
    case 'tabuinha-no-brejo':
    case 'pagina-no-terraco': {
      const obj = { 'bilhete-quem-vier': 'bilhete-para-quem-vier', 'cano-no-chao': 'cano-fa', 'chaves-no-chao': 'chaves-do-apio', 'registro-no-monte': 'registro-da-eco', 'tabuinha-no-brejo': 'tabuinha-da-agua', 'pagina-no-terraco': 'pagina-do-ceu' }[id];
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
/** As pedrinhas que ainda não voltaram para casa (nem estão na mochila). */
const pedrinhasSumidas = (e: EstadoObjetos) => PEDRINHAS.filter((p) => !jaPegou(e, p));
/** O pedido do moinho valendo e a pedrinha da escola ainda na mesa do Mestre Lino (a Lívia é quem leva até lá). */
const escolaSemPedrinha = (e: EstadoObjetos) =>
  (temMarco(e, 'pedido-moinho') || PEDRINHAS.some((p) => jaPegou(e, p))) && !temMarco(e, 'moinho-inteiro') && !jaPegou(e, 'pedrinha-2') && !temMarco(e, 'copia-entregue');
/** Já ouviu a pista que leva até a Lívia (a terceira pista da pedrinha da escola, de qualquer um da casa)? */
const ouviuDaLivia = (e: EstadoObjetos) => (['calpurnia', 'persio', 'clelia'] as const).some((q) => vezDe(e, `pista:${q}:pedrinha-2`) >= 3);

/**
 * A PISTA DAS PEDRINHAS (10/12/2026, o Lucas: "Eu queria mais diálogo. Ela dá pistas onde que tá..."): cada um
 * lembra das pedrinhas numa ordem; a pista é da primeira que ainda falta, e fica mais clara a cada vez que se
 * pergunta (a terceira já diz o lugar). Sem pedrinha faltando: null.
 */
export function pistaDasPedrinhas(e: EstadoObjetos, quem: QuemDaPista): { e: EstadoObjetos; texto: string; pedrinha: string } | null {
  const p = ORDEM_DAS_PISTAS[quem].find((x) => !jaPegou(e, x));
  if (!p) return null;
  const k = `pista:${quem}:${p}`;
  const n = Math.min(vezDe(e, k), 2);
  return { e: contar(e, k), texto: PISTAS[p]![quem][n]!, pedrinha: p };
}

/** Uma fala de papo, em roda (cada conversa, a próxima). */
function papo(e: EstadoObjetos, quem: QuemDaPista): { e: EstadoObjetos; texto: string } {
  const k = `papo:${quem}`;
  const l = PAPO[quem];
  return { e: contar(e, k), texto: l[vezDe(e, k) % l.length]! };
}

const PEDIDO_DO_MOINHO = 'PEDIDO DA DONA CALPÚRNIA: achar as três pedrinhas pretas do jogo do moinho e pôr no tabuleiro da sala da família.';

/**
 * A CONVERSA COM A DONA CALPÚRNIA (sem nada para devolver): ela pede, dá pista, conta da chave, da engrenagem e
 * da luneta, muda de assunto sobre o berço do sótão e, sem nada disso, conversa (cada vez uma coisa).
 */
function conversaDaCalpurnia(e: EstadoObjetos, h: Heroi): Resultado {
  const d: DonoId = 'calpurnia';
  const com = (novo: EstadoObjetos, textos: string[], extra: Fala[] = [], antes: Fala[] = []): Resultado => ({ e: novo, falas: [...antes, ...textos.map((t) => doDono(d, t)), ...extra], dono: d });
  // o berço do sótão: ela não explica (o mistério fica para o Lucas). Uma vez só.
  if (temMarco(e, 'viu-o-berco') && !temMarco(e, 'calpurnia-mudou-de-assunto'))
    return com(marcar(e, 'calpurnia-mudou-de-assunto'), ['Ah, aquilo é coisa antiga.', 'Vamos falar de outra coisa, tá? Você já comeu?'], [], [doHeroi(h, 'Dona Calpúrnia... e o berço lá no sótão?')]);
  if (!temMarco(e, 'moinho-inteiro')) {
    // as pedrinhas trazidas: é só pôr no tabuleiro
    if (PEDRINHAS.some((p) => e.tem.includes(p))) return com(e, ['Achou uma pedrinha! Põe no tabuleiro do jogo do moinho, lá na sala da família.']);
    // o pedido (a primeira conversa)
    if (!temMarco(e, 'pedido-moinho'))
      return com(
        marcar(e, 'pedido-moinho'),
        [
          'Entra, entra. De manhã a casa enche de criança: a Lei fechou a escola do Mestre Lino, então eu ensino aqui.',
          'Já que você está aqui: o jogo do moinho da sala está parado faz tempo. Sumiram três pedrinhas pretas. Os meus netos espalham tudo.',
          'Se achar, põe no tabuleiro para mim?',
        ],
        [narra(PEDIDO_DO_MOINHO)],
      );
    const p = pistaDasPedrinhas(e, 'calpurnia');
    if (p) return com(p.e, [p.texto]);
  }
  // o jogo inteiro e a conversa dos barris já contada: a chave na cômoda
  if (temMarco(e, 'livia-contou-dos-barris') && !temMarco(e, 'barris-abertos') && !e.tem.includes('chave-do-avo')) {
    const k = 'pista:calpurnia:chave';
    const l = ['A chave dos barris fica na gaveta do meio da minha cômoda, no meu quarto. Pode pegar, eu empresto.', 'A cômoda é a do meu quarto, do lado do espelho. Gaveta do meio.'];
    return com(contar(e, k), [l[vezDe(e, k) % 2]!]);
  }
  // a engrenagem do barril: o bilhete diz para quem é
  if (e.tem.includes('engrenagem-numero-1') && !temMarco(e, 'dedala-viu-a-engrenagem'))
    return com(e, ['Essa engrenagem é para a Dédala, está escrito no bilhete do Teófilo. Ela tem a oficina das engrenagens, no Bairro das Máquinas.']);
  // o bilhete da Lívia: pode subir no sótão (a luneta só mostra as estrelas de noite)
  if (jaPegou(e, 'bilhete-para-quem-vier') && !temMarco(e, 'viu-as-tres-estrelas'))
    return com(e, ['A Lívia te mandou? Pode subir no sótão, a escada fica no fim do corredor. Mas a luneta só mostra as estrelas de noite.']);
  const f = papo(e, 'calpurnia');
  return com(f.e, [f.texto]);
}

/** A CONVERSA COM UM NETO (a Clélia ou o Pérsio): pista das pedrinhas, o que eles sabem da casa, ou papo. */
function conversaDoNeto(pessoa: string, n: NetoId, e: EstadoObjetos, hora: Hora | undefined): Resultado {
  const fala = (t: string): Fala => ({ quem: 'crianca', nome: NOME_DO_NETO[n], texto: t });
  const com = (novo: EstadoObjetos, textos: string[], extra: Fala[] = []): Resultado => ({ e: novo, falas: [...textos.map(fala), ...extra], pessoa });
  const uma = (marco: string, texto: string) => com(marcar(e, marco), [texto]);
  if (!temMarco(e, 'moinho-inteiro') && pedrinhasSumidas(e).length) {
    // o primeiro a falar das pedrinhas conta que a avó quer elas de volta (o pedido é dela)
    if (!temMarco(e, 'pedido-moinho')) return com(marcar(e, 'pedido-moinho'), [PEDIDO_PELO_NETO[n]], [narra(PEDIDO_DO_MOINHO)]);
    const p = pistaDasPedrinhas(e, n)!;
    return com(p.e, [p.texto]);
  }
  if (n === 'clelia') {
    const luneta = `clelia-luneta-${hora === 'noite' ? 'noite' : 'dia'}`;
    if (temMarco(e, 'viu-o-berco') && !temMarco(e, 'clelia-falou-do-berco')) return uma('clelia-falou-do-berco', FALAS_DOS_NETOS.cleliaBerco);
    if (!temMarco(e, 'viu-as-tres-estrelas') && !temMarco(e, luneta)) return uma(luneta, hora === 'noite' ? FALAS_DOS_NETOS.cleliaLunetaNoite : FALAS_DOS_NETOS.cleliaLunetaDia);
    if (temMarco(e, 'viu-as-tres-estrelas') && !temMarco(e, 'clelia-falou-da-luzinha')) return uma('clelia-falou-da-luzinha', FALAS_DOS_NETOS.cleliaLuzinha);
  } else {
    if (temMarco(e, 'livia-contou-dos-barris') && !temMarco(e, 'barris-abertos') && !temMarco(e, 'persio-falou-dos-barris')) return uma('persio-falou-dos-barris', FALAS_DOS_NETOS.persioBarris);
    if (temMarco(e, 'barris-abertos') && !temMarco(e, 'persio-viu-a-engrenagem')) return uma('persio-viu-a-engrenagem', FALAS_DOS_NETOS.persioEngrenagem);
    if (temMarco(e, 'moinho-inteiro') && !temMarco(e, 'persio-falou-do-moinho')) return uma('persio-falou-do-moinho', FALAS_DOS_NETOS.persioMoinho);
  }
  const f = papo(e, n);
  return com(f.e, [f.texto]);
}

/**
 * FALAR COM ALGUÉM levando o que é dele: devolver o perdido, o emprestado, mostrar a engrenagem. Uma coisa por
 * conversa (falando de novo, vem a próxima). Sem nada para ele: null (a pessoa fala as falas de sempre).
 * A Dona Calpúrnia e os netos sempre têm o que dizer (o pedido, as pistas, a casa); a Lívia dá pista da chavinha.
 * `hora`: a parte do dia (a Clélia fala da luneta de um jeito de dia e de outro de noite).
 */
function falarComSemLimite(pessoa: string, e: EstadoObjetos, h: Heroi, hora?: Hora): Resultado | null {
  const neto = NETO_DA_PESSOA[pessoa];
  if (neto) return conversaDoNeto(pessoa, neto, e, hora);
  const livros = falarDaMissaoLivros(pessoa, e);
  if (livros) return livros;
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
    return conversaDaCalpurnia(e, h);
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
    if (e.tem.includes('copia-dos-porques'))
      return com(e, escolaSemPedrinha(e) ? ['A cópia é para a mesa do Mestre Lino, na escola fechada da Baixada. Não esquece!', 'E olha os recados das crianças em cima da mesa. A pedrinha do Pérsio deve estar lá.'] : ['A cópia é para a mesa do Mestre Lino, na escola fechada. Não esquece!']);
    // 10/12/2026 (o Lucas: "O menino tá pedindo pra ir pra Lívia, eu fui pra Lívia e ela não falou nada da
    // pedrinha, ou da escola."): com o pedido do moinho valendo e a pedrinha da escola sumida, ela dá a cópia
    // (o mesmo favor da escrivaninha) e explica o caminho
    if (escolaSemPedrinha(e))
      return com(
        ganhar(marcar(e, 'favor-copia-dos-porques'), 'copia-dos-porques'),
        [
          'Uma pedrinha do Pérsio? Aquele menino perde tudo. Mas eu sei onde as coisas perdidas das crianças vão parar.',
          'A Lei fechou a escola do Mestre Lino. As crianças ainda entram escondidas para ler, e quem acha alguma coisa na rua deixa na mesa do mestre.',
          'Só que lá só entra quem leva livro. Toma: uma cópia do Livro das Mil Perguntas, que eu acabei de fazer. Leva escondida, como se fosse pão.',
          'Deixa a cópia na mesa do Mestre Lino, na escola fechada da Baixada. Se a pedrinha estiver lá, é sua.',
        ],
        [narra('A CÓPIA DO LIVRO DAS MIL PERGUNTAS foi para a mochila.')],
      );
    // ela pediu a chavinha (a caixinha trancada): a pista fica mais clara a cada conversa
    if (temMarco(e, 'pedido-chavinha') && !jaPegou(e, 'chave-da-caixinha')) {
      const k = 'pista:livia:chavinha';
      const l = [
        'Aquela noite eu corri pela Baixada inteira, com os braços cheios de livro. A chavinha caiu em algum lugar.',
        'Se alguém achou, guardou. Na Baixada ninguém joga nada fora.',
        'O Marcelo, da taverna, guarda tudo o que acha numa caixa embaixo do balcão. Vai ver está lá.',
      ];
      return com(contar(e, k), [l[Math.min(vezDe(e, k), 2)]!]);
    }
    return null;
  }
  if (d === 'fio' && e.tem.includes('cano-fa'))
    return com(marcar(largar(e, 'cano-fa'), 'canos-inteiros'), ['O FÁ! Esse cano caiu da janela na noite da ventania. Eu procurei a semana inteira!', 'DÓ, RÉ, MI... FÁ. Era essa. Era essa a nota que faltava na música da minha irmã.', 'Agora a máquina de canos toca a música inteira quando venta. Se um dia você ouvir um cano responder, de noite... me chama. Promete?'], [narra('O CANO DO FÁ voltou para o Fio.')]);
  if (d === 'apio' && e.tem.includes('chaves-do-apio'))
    return com(marcar(largar(e, 'chaves-do-apio'), 'grade-do-porao'), ['As minhas chaves! Sem elas eu não abro a Cúria, e o Censor... bom, o Censor nunca vem. Mas eu levo bronca do mesmo jeito.', 'Obrigado. Escuta: lá embaixo, no porão do Fórum, no meio do que a Lei recolheu, tem um caderno de uma menina. Letra redonda.', 'A grade do fundo é minha. Hoje ela fica só encostada. Eu não vi nada.'], [narra('O MOLHO DE CHAVES voltou para o Ápio. A grade do fundo do porão do Fórum ficou encostada.')]);
  // 14/12/2026 (os bairros a 10): o registro da Eco, a tabuinha do Caio, a página da Urânia
  if (d === 'fio' && e.tem.includes('registro-da-eco'))
    return com(marcar(largar(e, 'registro-da-eco'), 'registro-da-eco-salvo'), ['Isso é... o registro dela. ECO. Estava no monte do forno?', 'NÃO ESQUECIDA. Alguém lá dentro escreveu isso. Alguém lá dentro também canta as músicas dela.', 'Eu vou pendurar na máquina de canos, do lado do FÁ. Assim, quando ela tocar, o nome dela está perto. Obrigado.'], [narra('O REGISTRO DA ECO voltou para o Fio.')]);
  if (d === 'caio' && e.tem.includes('tabuinha-da-agua'))
    return com(marcar(largar(e, 'tabuinha-da-agua'), 'tabuinha-devolvida'), ['A minha tabuinha! Um mês de contas. Achei que tinha caído no canal.', 'Você leu a última linha? Falta um terço da água. Um terço! E o cano novo, o grosso, desce do castelo e some embaixo do Fórum.', 'Eu não posso escrever isso em lugar nenhum. Mas agora você sabe. E saber é o começo.'], [narra('A TABUINHA DE CONTAS voltou para o Caio.')]);
  if (d === 'urania' && e.tem.includes('pagina-do-ceu'))
    return com(marcar(largar(e, 'pagina-do-ceu'), 'pagina-do-ceu-devolvida'), ['A página dos TRÊS! O vento levou da minha mesa. Eu desenhei de novo, mas não ficou igual.', 'Três estrelas juntas, uma de cada cor. Quando elas ficam em cima do Coliseu, apontam para o norte. Para cá.', 'Fica de olho no céu, de noite, lá do terraço. Elas estão chegando mais perto.'], [narra('A PÁGINA DO MAPA DO CÉU voltou para a Urânia.')]);
  if (d === 'dedala' && e.tem.includes('engrenagem-numero-1') && !temMarco(e, 'dedala-viu-a-engrenagem'))
    return com(marcar(e, 'dedala-viu-a-engrenagem'), ['Deixa eu ver isso. A número 1. A primeira de todas! Eu procurei essa engrenagem a vida inteira.', 'Quem fez a primeira máquina de Roma começou por ela. Depois vieram as outras, e as outras, até a maior de todas, lá embaixo da cidade.', 'Não me dá. O bilhete diz: não antes. Guarda bem. Quando a Lei acabar, você traz.']);
  return null;
}

// ---------------------------------------------------------------------------------------------- a mochila cheia
/** A coisa NÃO vai: fica onde estava (no móvel, no chão), e a mensagem diz para guardar algo no baú. */
function naoCabe(e: EstadoObjetos, h: Heroi, r: Resultado): Resultado {
  return { e, falas: [doHeroi(h, 'Não cabe mais nada na mochila. Vou deixar isso aqui mesmo, por enquanto.'), narra(MENSAGEM_MOCHILA_CHEIA)], dono: r.dono, pessoa: r.pessoa };
}
/**
 * O que alguém DÁ (um presente, uma troca) não pode ficar "onde estava": com a mochila cheia, vai direto para o
 * baú do gladiador que está andando agora, e a mensagem avisa. Só o que é novo e não cabe vai para o baú.
 */
function paraOBau(antes: EstadoObjetos, r: Resultado, h: Heroi): Resultado {
  const novos = r.e.tem.filter((id) => !antes.tem.includes(id));
  let e = r.e;
  const foram: string[] = [];
  for (const id of [...novos].reverse()) {
    if (!passouDoLimite(antes, e)) break;
    e = { ...e, tem: e.tem.filter((x) => x !== id), emprestados: e.emprestados.filter((x) => x !== id), bau: { ...e.bau, [id]: h } };
    foram.push(id);
  }
  if (!foram.length) return r;
  const nomes = foram.map((id) => (OBJETOS[id]?.nome ?? id).toUpperCase()).join(', ');
  return { ...r, e, falas: [...r.falas, narra(`A MOCHILA ESTÁ CHEIA: ${nomes} ${foram.length > 1 ? 'FORAM' : 'FOI'} PARA O BAÚ DO ${NOME_DO_HEROI[h].toUpperCase()}, NO QUARTO DELE NO LUDUS.`)] };
}

/**
 * TENTAR PEGAR uma coisa guardada num móvel. Coisa qualquer: com o dono em casa, ele pede para deixar (cada coisa
 * com a sua fala); sem ele, o gladiador diz "Não é meu.". Objeto da história: a regra dele (dá, empresta, recusa,
 * favor; perdido ou deixado). `movel`: o título do móvel aberto (para a fala certa daquela coisa).
 * Com a MOCHILA CHEIA (12 espaços), a coisa fica no móvel e a mensagem manda guardar algo no baú.
 */
export function tentarPegar(e: EstadoObjetos, item: Pick<ItemGuardado, 'nome' | 'objeto'>, ctx: Contexto, movel?: string): Resultado {
  const r = tentarPegarSemLimite(e, item, ctx, movel);
  return passouDoLimite(e, r.e) ? naoCabe(e, ctx.heroi, r) : r;
}

/** Os pontos que dão uma coisa que está ali parada (no chão, no barril, no porão): cheia, ela fica lá. */
const FICA_NO_LUGAR = new Set(['barris-do-avo', 'bilhete-quem-vier', 'cano-no-chao', 'chaves-no-chao', 'registro-no-monte', 'tabuinha-no-brejo', 'pagina-no-terraco', 'caderno-no-porao']);
/**
 * TOCAR NUM PONTO DA HISTÓRIA (usarPontoSemLimite). Com a mochila cheia: o que está parado no lugar fica lá
 * (MOCHILA CHEIA); o que é troca (a pedrinha da mesa do Mestre Lino) vai para o baú.
 */
export function usarPonto(id: string, e: EstadoObjetos, ctx: Contexto): Resultado | null {
  const r = usarPontoSemLimite(id, e, ctx);
  if (!r || !passouDoLimite(e, r.e)) return r;
  return FICA_NO_LUGAR.has(id) ? naoCabe(e, ctx.heroi, r) : paraOBau(e, r, ctx.heroi);
}

/** FALAR COM ALGUÉM (falarComSemLimite). O presente que não cabe na mochila vai direto para o baú. */
export function falarCom(pessoa: string, e: EstadoObjetos, h: Heroi, hora?: Hora): Resultado | null {
  const r = falarComSemLimite(pessoa, e, h, hora);
  return r && passouDoLimite(e, r.e) ? paraOBau(e, r, h) : r;
}

// ---------------------------------------------------------------------------------------------- o que me pediram
/** Um pedido (uma missão de alguém): quem pediu (ou para quem é a coisa) e o que fazer. */
export interface Pedido {
  id: string;
  /** Quem pediu, ou para quem é a coisa (o nome que aparece). */
  quem: string;
  texto: string;
  /** A coisa do pedido está guardada num baú (de quem): tem que ir buscar antes. */
  noBau?: Heroi;
}

/**
 * O QUE ME PEDIRAM (10/12/2026, o Lucas: "As missões aparecem"): os pedidos que ainda estão valendo, tirados do
 * que já está guardado (os marcos e a mochila; nada novo no save). Para a Mochila mostrar numa lista.
 */
/** As coisas de cada pedido (para dizer quando a coisa está no baú). */
const COISAS_DO_PEDIDO: Record<string, string[]> = {
  pedrinhas: PEDRINHAS, engrenagem: ['engrenagem-numero-1'], chavinha: ['chave-da-caixinha'], copia: ['copia-dos-porques'],
  caderno: ['caderno-da-livia'], 'cano-fa': ['cano-fa'], 'chaves-do-apio': ['chaves-do-apio'], 'registro-da-eco': ['registro-da-eco'],
  'tabuinha-da-agua': ['tabuinha-da-agua'], 'pagina-do-ceu': ['pagina-do-ceu'], fedro: ['fabulas-queimadas', 'fabulas-costuradas'],
};
/** Com a mochila quase cheia e o baú nunca aberto, o Brutus lembra que cada um tem um baú no quarto. */
export const MARCO_ABRIU_O_BAU = 'abriu-o-bau';
export function pedidoDoBau(e: EstadoObjetos): Pedido[] {
  if (temMarco(e, MARCO_ABRIU_O_BAU) || espacosUsados(e) < ESPACOS_DA_MOCHILA - 2) return [];
  return [{ id: 'bau', quem: 'Brutus', texto: 'A mochila está pesando. Cada um de vocês tem um baú no próprio quarto, aqui no Ludus (na casa de cada um, no andar de cima). Guarde lá o que não precisa levar.' }];
}

/**
 * O LEMBRETE DO BAÚ DESDE O COMEÇO (16/12/2026, o Lucas: "onde estão os baús"): nos PEDIDOS, o Brutus diz onde
 * fica o baú de quem está andando, desde o começo até a primeira vez que ele abre (antes, só com a mochila quase
 * cheia). No lugar do lembrete de antes (pedidoDoBau), na lista da Mochila. Fala de rascunho.
 */
export function lembreteDoBau(e: EstadoObjetos, h?: Heroi): Pedido[] {
  if (temMarco(e, MARCO_ABRIU_O_BAU)) return [];
  const cheia = espacosUsados(e) >= ESPACOS_DA_MOCHILA - 2;
  const casa = h ? `na casa do ${NOME_DO_HEROI[h]}` : 'na sua casa';
  return [
    {
      id: 'bau',
      quem: 'Brutus',
      texto: `${cheia ? 'A mochila está pesando! ' : ''}Seu baú fica ${casa}, aqui no Ludus, no andar de cima. Suba a escada e procure o baú brilhando (no mapa: SEU BAÚ). Guarde lá o que não precisa levar.`,
    },
  ];
}

/**
 * O QUE ME PEDIRAM, contando o que está nos baús (a coisa guardada no baú ainda é do pedido: o texto avisa onde
 * ela está, para ir buscar). E o lembrete do baú do Brutus, com a mochila quase cheia.
 */
export function pedidosAtivos(e: EstadoObjetos): Pedido[] {
  const bau = e.bau ?? {};
  const v = Object.keys(bau).length ? { ...e, tem: [...e.tem, ...Object.keys(bau)] } : e;
  const l = pedidosDaMochila(v).map((p) => {
    const no = (COISAS_DO_PEDIDO[p.id] ?? []).map((id) => bau[id]).find((h): h is Heroi => !!h);
    return no ? { ...p, noBau: no, texto: `${p.texto} (Está no baú do ${NOME_DO_HEROI[no]}, no Ludus: vá buscar.)` } : p;
  });
  return [...l, ...pedidoDoBau(e)];
}

/** Esta coisa é de um pedido que ainda vale (para avisar antes de guardar no baú)? */
export function deUmPedido(e: EstadoObjetos, id: string): boolean {
  return pedidosAtivos(e).some((p) => (COISAS_DO_PEDIDO[p.id] ?? []).includes(id));
}

function pedidosDaMochila(e: EstadoObjetos): Pedido[] {
  const l: Pedido[] = [];
  const noLugar = PEDRINHAS.filter((p) => e.foram.includes(p)).length;
  if ((temMarco(e, 'pedido-moinho') || PEDRINHAS.some((p) => jaPegou(e, p))) && !temMarco(e, 'moinho-inteiro'))
    l.push({ id: 'pedrinhas', quem: 'Dona Calpúrnia', texto: `Achar as três pedrinhas pretas do jogo do moinho e pôr no tabuleiro da sala da família (${noLugar} de 3 no lugar). A Dona Calpúrnia e os netos dão pista de manhã e de noite.` });
  if (temMarco(e, 'livia-contou-dos-barris') && !temMarco(e, 'barris-abertos'))
    l.push({ id: 'barris', quem: 'Dona Calpúrnia', texto: 'Abrir os dois barris do avô Teófilo, no porão. A chave fica na cômoda dela (ela empresta).' });
  if (e.emprestados.includes('chave-do-avo')) l.push({ id: 'chave-do-avo', quem: 'Dona Calpúrnia', texto: 'Devolver a chave de ferro do avô para a Dona Calpúrnia.' });
  if (e.tem.includes('engrenagem-numero-1') && !temMarco(e, 'dedala-viu-a-engrenagem'))
    l.push({ id: 'engrenagem', quem: 'Dédala', texto: 'Mostrar a engrenagem número 1 para a Dédala, na oficina das engrenagens (o bilhete do Teófilo diz que é para ela).' });
  if (e.tem.includes('chave-da-caixinha')) l.push({ id: 'chavinha', quem: 'Lívia', texto: 'Devolver a chavinha de bronze para a Lívia.' });
  else if (temMarco(e, 'pedido-chavinha') && !jaPegou(e, 'chave-da-caixinha')) l.push({ id: 'chavinha', quem: 'Lívia', texto: 'Achar a chavinha da caixinha da Lívia (perdida na noite do incêndio).' });
  if (e.tem.includes('copia-dos-porques'))
    l.push({ id: 'copia', quem: 'Lívia', texto: `Deixar a cópia do Livro das Mil Perguntas na mesa do Mestre Lino, na escola fechada da Baixada.${escolaSemPedrinha(e) ? ' A pedrinha do Pérsio deve estar lá.' : ''}` });
  else if (escolaSemPedrinha(e) && ouviuDaLivia(e))
    l.push({ id: 'copia', quem: 'Lívia', texto: 'Pedir uma cópia para a Lívia (no quarto dela na Biblioteca, de manhã ou de noite) e levar para a escola do Mestre Lino.' });
  if (e.tem.includes('caderno-da-livia')) l.push({ id: 'caderno', quem: 'Lívia', texto: 'Devolver o caderno queimado para a Lívia.' });
  if (e.tem.includes('cano-fa')) l.push({ id: 'cano-fa', quem: 'Fio', texto: 'Devolver o cano do FÁ para o Fio.' });
  if (e.tem.includes('chaves-do-apio')) l.push({ id: 'chaves-do-apio', quem: 'Ápio', texto: 'Devolver o molho de chaves para o Ápio, o zelador da Cúria.' });
  l.push(...pedidosDosLivros(e));
  if (e.tem.includes('registro-da-eco')) l.push({ id: 'registro-da-eco', quem: 'Fio', texto: 'Levar o registro da Eco para o Fio, na oficina dele na Baixada (de manhã ou de noite).' });
  if (e.tem.includes('tabuinha-da-agua')) l.push({ id: 'tabuinha-da-agua', quem: 'Caio', texto: 'Devolver a tabuinha de contas para o Caio, o aquário, na rua do Aqueduto.' });
  if (e.tem.includes('pagina-do-ceu')) l.push({ id: 'pagina-do-ceu', quem: 'Urânia', texto: 'Devolver a página do mapa do céu para a Urânia, no alto do morro do Observatório.' });
  return l;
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
  // a Casa do Relojoeiro (as coisas da Lívia já moram com os objetos no quarto dela: quartoDaLivia.ts)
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
 * hora]. (O retrato e o bilhete PARA QUEM VIER estão no quarto da Lívia, na Biblioteca: quartoDaLivia.ts.)
 */
const PONTOS_DA_CASA: [number, number, number, string, string?, string?, Hora?][] = [
  [2, 44, 1, 'luneta', 'A luneta do avô Teófilo, apontada para a janela redonda. Tem um banquinho na frente, gasto de tanto os netos sentarem.'],
  [0, 27, 24, 'tear'],
  [0, 37, 1, 'cavalinho', 'O cavalinho de pau da sala de brinquedos.'],
  [0, 38, 1, 'piao', 'A prateleira dos brinquedos, com um pião na frente.'],
  [0, 10, 28, 'tabuleiro'],
  [1, 5, 1, 'barris-do-avo'],
  // o berço vazio do sótão (o mistério fica: olhar só faz a Dona Calpúrnia mudar de assunto)
  [2, 33, 1, 'berco', TEXTO_DO_BERCO],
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
  // 8. os netos da Dona Calpúrnia, em casa de manhã e de noite (netosDaCasa.ts)
  const netos = ro.salas['casa-casa-calpurnia'] ? PESSOAS_NETOS.filter((p) => !pessoas.some((q) => q.id === p.id)) : [];
  return { ...ro, coisas, pessoas: [...pessoas, ...netos] };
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
