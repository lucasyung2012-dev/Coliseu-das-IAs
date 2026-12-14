import { RUA, topoDe, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio, type TipoMovel } from './romaNova';
import type { Visual } from '@/ui/pixel/gente';

/**
 * OS BAIRROS VIVOS (14/12/2026, o Lucas viu a nota de cada bairro e disse: "todos têm que ficar com 10"; e depois:
 * "eles podem ter áreas livres, mas tem que fazer sentido. Sem poluição só para preencher"). O que faltava em
 * sete bairros bons, cada coisa com o seu motivo:
 * - as TERMAS: atrás do muro, a RUA DO FORNALHEIRO, a rua de serviço do banho (a lenha, a fornalha que esquenta
 *   a água, as toalhas, a cisterna, a mosaicista e as salsichas), com as casas de entrar (plantasBairrosVivos.ts),
 *   a gente que trabalha lá e a tarefa dos LIVROS DA LENHA (o fornalheiro não queima os livros do Censor);
 * - a VIA ÁPIA: o banquete dos mortos no bosque dos ciprestes (a família come com os avós, como se fazia), os
 *   canteiros de rosas dos túmulos, os caminhos de cascalho entre eles, e a tarefa das PENAS DOS COPISTAS;
 * - o PALATINO: o Clivo vira a alameda de Apolo (o caminho de mármore no meio, os lampiões e o louro), a
 *   aprendiz da Sibila, a procissão, e a tarefa das FOLHAS DA SIBILA;
 * - o COLISEU (só a praça de fora): a fila dos Jogos na porta grande, a bilheteria, os cartazes, o vendedor de
 *   nozes, e a tarefa da PENA E DA COROA (o Editor dos Jogos, da Parte 3);
 * - o LUDUS: o pátio continua aberto (é de treinar), mas com mais gente nele, e a tarefa dos 99 RISCOS DO BRUTUS;
 * - o FÓRUM: a mesa do censo com a fila (a Lei da Resposta Única), o Miliário de Ouro de onde saem todas as
 *   estradas, quem para para ouvir o arauto, e a tarefa das PERGUNTAS RISCADAS;
 * - a BAIXADA: a feira da rua grande (as galinhas, as castanhas), mais varais nos becos, as crianças da fonte, o
 *   pintor de letreiros, e a tarefa da CANTIGA DA ECO (o Fio canta as músicas da irmã pela cidade).
 * As tarefas: três coisas escondidas (curiosidades, curiosidadesBairrosVivos.ts) e uma quarta que só se abre com as
 * três achadas (o caderno guarda). Todas as falas, nomes e textos são RASCUNHO para o Lucas reescrever.
 */

type Estilo = NonNullable<Predio['estilo']>;
const e = (teto: string, parede: string, janela: string, porta: string): Estilo => ({ teto, parede, janela, porta });

interface Casa {
  id: string;
  nome: string;
  x: number;
  frente: number;
  w: number;
  porta: number;
  telhado: string;
  parede: string;
  estilo: Estilo;
}

/** As casas da Rua do Fornalheiro (atrás do muro das Termas; a frente na linha 208, a rua de 209 a 210). */
const CASAS: Casa[] = [
  { id: 'termas-lenha', nome: 'Lenharia do Rústico', x: 124, frente: 208, w: 8, porta: 3, telhado: '#7a5a3a', parede: '#d8c4a0', estilo: e('tabuas', 'enxaimel', 'tabuas', 'tabuas') },
  { id: 'termas-fornalha', nome: 'Fornalha das Termas', x: 132, frente: 208, w: 9, porta: 4, telhado: '#4a3a34', parede: '#9a7a66', estilo: e('lajes', 'tijolo', 'grade', 'ferro') },
  { id: 'termas-toalhas', nome: 'Lavanderia das Toalhas da Prisca', x: 141, frente: 208, w: 8, porta: 3, telhado: '#5a7a9a', parede: '#ece6da', estilo: e('telha', 'cal', 'pano', 'cortina') },
  { id: 'termas-cisterna', nome: 'Casa da Cisterna do Áquila', x: 149, frente: 208, w: 7, porta: 3, telhado: '#6a8a8a', parede: '#d8dcd8', estilo: e('lajes', 'pedra', 'redonda', 'dupla') },
  { id: 'termas-mosaicista', nome: 'Oficina da Galla, a mosaicista', x: 156, frente: 208, w: 7, porta: 3, telhado: '#9a5a4a', parede: '#ece4d4', estilo: e('listrada', 'faixa', 'arco', 'arco') },
  { id: 'termas-salsichas', nome: 'Cozinha da Popília (salsichas e bolinhos)', x: 163, frente: 208, w: 8, porta: 3, telhado: '#a8603a', parede: '#e0c8a0', estilo: e('velha', 'tijolo', 'veneziana', 'meia') },
];

const V = (corpo: Visual['corpo'], cabelo: Visual['cabelo'], rosto: Visual['rosto'], roupa: Visual['roupa'], carrega: Visual['carrega'], pele: string, corCabelo: string, corRoupa: string, corDetalhe: string, corCoisa?: string): Visual => ({ corpo, cabelo, rosto, roupa, carrega, pele, corCabelo, corRoupa, corDetalhe, ...(corCoisa ? { corCoisa } : {}) });

type P = Omit<PessoaRoma, 'falas'> & { falas: PessoaRoma['falas'] };
const pessoa = (id: string, nome: string, quem: PessoaRoma['quem'], rota: [number, number][], visual: Visual, falas: string[], o: Partial<P> = {}): PessoaRoma => ({
  id,
  nome,
  quem,
  andar: 'rua',
  rota,
  pausa: rota.length > 1 ? 4000 : 99999,
  velocidade: rota.length > 1 ? 0.5 : 0,
  visual,
  falas: falas.map((texto) => ({ quem, texto })),
  ...o,
});

/** As tarefas: o que se acha antes (as três curiosidades) e o que a quarta coisa conta depois. */
export const TAREFAS: { id: string; bairro: string; achar: string[] }[] = [
  { id: 'tarefa-termas-livros', bairro: 'Termas', achar: ['curiosidade-termas-livro-lenha', 'curiosidade-termas-livro-toalhas', 'curiosidade-termas-livro-cano'] },
  { id: 'tarefa-apia-penas', bairro: 'Via Ápia', achar: ['curiosidade-apia-pena-columbario', 'curiosidade-apia-pena-padeiro', 'curiosidade-apia-pena-lapidario'] },
  { id: 'tarefa-palatino-folhas', bairro: 'Palatino', achar: ['curiosidade-palatino-folha-augures', 'curiosidade-palatino-folha-velas', 'curiosidade-palatino-folha-cozinha'] },
  { id: 'tarefa-coliseu-pena-coroa', bairro: 'Coliseu', achar: ['curiosidade-coliseu-cartaz-lembrancas', 'curiosidade-coliseu-cartaz-arauto', 'curiosidade-coliseu-cartaz-hospedaria'] },
  { id: 'tarefa-ludus-riscos', bairro: 'Ludus', achar: ['curiosidade-ludus-riscos-refeitorio', 'curiosidade-ludus-riscos-enfermaria', 'curiosidade-ludus-riscos-armaria'] },
  { id: 'tarefa-forum-perguntas', bairro: 'Fórum', achar: ['curiosidade-forum-pergunta-concordia', 'curiosidade-forum-pergunta-vinhos', 'curiosidade-forum-pergunta-escriba'] },
  { id: 'tarefa-baixada-cantiga', bairro: 'Baixada', achar: ['curiosidade-baixada-cantiga-padaria', 'curiosidade-baixada-cantiga-tecelao', 'curiosidade-baixada-cantiga-estabulo'] },
];
const achar = (id: string) => TAREFAS.find((t) => t.id === id)!.achar;

/** Monta os bairros vivos no chão (depois dos recantos e antes do muro em volta de tudo). */
export function montarBairrosVivos(rua: Uint8Array, W: number, H: number): { predios: Predio[]; enfeites: Enfeite[]; coisas: CoisaRoma[]; pessoas: PessoaRoma[] } {
  const em = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
  /** Pinta mesmo onde já tem alguma coisa. */
  const abre = (x0: number, y0: number, x1: number, y1: number, v: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (em(x, y)) rua[y * W + x] = v;
  };
  /** Pinta só por cima do chão de andar que já existe (troca o piso, não abre parede nem mato). */
  const piso = (x0: number, y0: number, x1: number, y1: number, de: number[], v: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (em(x, y) && de.includes(rua[y * W + x]!)) rua[y * W + x] = v;
  };
  const um = (x: number, y: number, v: number) => em(x, y) && (rua[y * W + x] = v);
  const enfeites: Enfeite[] = [];
  const coisas: CoisaRoma[] = [];
  const pessoas: PessoaRoma[] = [];
  const enf = (id: string, tipo: Enfeite['tipo'], x: number, y: number, mais: Partial<Enfeite> = {}) => {
    enfeites.push({ id: `vivo-${id}`, tipo, x, y, ...mais });
    if (tipo === 'pinheiro' || tipo === 'cipreste' || tipo === 'lampiao' || tipo === 'vaso' || tipo === 'loureiro') um(x, y, RUA.ARVORE);
    else if (tipo === 'banco') for (let k = 0; k < 3; k++) um(x + k, y, RUA.BANCO);
    else if (tipo === 'banca') for (let k = 0; k < 3; k++) um(x + k, y, RUA.BANCA);
    else if (tipo === 'barris') for (let k = 0; k < 2; k++) um(x + k, y, RUA.MOVEL);
    else if (tipo === 'sarcofago') abre(x, y, x + 1, y, RUA.COLUNA);
    else if (tipo === 'marco' || tipo === 'cartaz') um(x, y, RUA.COLUNA);
  };
  /** Um móvel 3D na rua (a lenha, o tanque, a gaiola das galinhas, a mesa do banquete): sempre de 1 por 1 ou 2 por 1. */
  const movel = (id: string, modelo: TipoMovel, x: number, y: number, w = 1) => {
    enfeites.push({ id: `vivo-${id}`, tipo: 'movel', modelo, x, y, ...(w > 1 ? { ate: x + w } : {}) });
    for (let k = 0; k < w; k++) um(x + k, y, RUA.MOVEL);
  };
  const olhar = (id: string, x: number, y: number, texto: string | string[], mais: Partial<CoisaRoma> = {}) =>
    coisas.push({ id: `vivo-${id}`, andar: 'rua', x, y, falas: (Array.isArray(texto) ? texto : [texto]).map((t) => ({ quem: 'narrador' as const, texto: t })), ...mais });
  /** A quarta coisa da tarefa: fechada (com a dica) até as três curiosidades estarem no caderno. */
  const tarefa = (id: string, x: number, y: number, fechada: string[], aberta: string[]) =>
    coisas.push({ id, andar: 'rua', x, y, falas: aberta.map((texto) => ({ quem: 'narrador' as const, texto })), fechadaAte: { achados: achar(id), falas: fechada.map((texto) => ({ quem: 'narrador' as const, texto })) } });

  // ================================================================ AS TERMAS: a Rua do Fornalheiro
  // a rua de serviço, de tijolo, atrás do muro de baixo; sai na trilha que desce da porta de baixo das Termas
  abre(124, 209, 172, 210, RUA.TIJOLO);
  abre(173, 210, 176, 210, RUA.TIJOLO);
  abre(174, 209, 175, 209, RUA.TIJOLO);
  // o que a rua guarda: a lenha na frente da lenharia e da fornalha, o tanque da cisterna, os lampiões
  movel('termas-lenha-1', 'pilha-lenha', 125, 210);
  movel('termas-lenha-2', 'pilha-lenha', 134, 210);
  movel('termas-lenha-3', 'lenha-farol', 139, 210);
  movel('termas-varal', 'varal-lencois', 145, 210);
  movel('termas-tanque', 'tanque-agua', 151, 210);
  movel('termas-pedrinhas', 'caixas-velhas', 159, 210);
  movel('termas-panelas', 'caldeirao-sopa', 168, 210);
  enf('termas-lampiao-1', 'lampiao', 130, 210);
  enf('termas-lampiao-2', 'lampiao', 155, 210);
  olhar('termas-placa', 172, 209, 'RUA DO FORNALHEIRO, diz uma tábua torta. Embaixo, menor: "quem trabalha aqui não toma banho lá em cima; quem toma banho lá em cima nunca desceu aqui".');
  olhar('termas-chamine', 137, 209, 'A chaminé da fornalha solta uma fumaça cheirando a pinho. Encostando a mão no muro das Termas, ele está morno: o fogo daqui corre por baixo do chão inteiro do banho.');
  tarefa('tarefa-termas-livros', 128, 209,
    ['Uma pilha de lenha arrumada demais, com uma tora mais clara no meio, que parece solta. Não sai. O Ígneo, da fornalha, diz que os livros do Censor "somem no caminho". Talvez estejam por aqui, em três lugares.'],
    ['Com os três livros achados, a tora clara sai na mão: atrás dela, uma caixa seca, cheia de livros salvos do fogo, um em cima do outro.', 'Em cima de todos, um bilhete com uma pena desenhada a carvão: "Os Copistas buscam na lua nova. Obrigado, fornalheiro. Obrigado, quem mais achou." O Ígneo finge que não viu você aqui.']);
  pessoas.push(
    pessoa('igneo', 'Ígneo, o fornalheiro', 'povo', [[136, 209], [146, 209]], V('gordo', 'careca', 'barba', 'avental', 'graveto', '#c88a5a', '#2a1a10', '#5a4a40', '#2a2420', '#6a4424'), [
      'O fogo da fornalha não pode apagar nunca: se apaga, o caldário esfria, e um senador frio é um senador bravo.',
      'Me mandam caixas de livros para queimar junto com a lenha. Eu queimo lenha. Os livros... somem no caminho. Se você achar algum, não conta para ninguém.',
    ], { pausa: 5000, velocidade: 0.4 }),
    pessoa('rustico', 'Rústico, o lenhador', 'povo', [[125, 209], [140, 209]], V('homem', 'gorro', 'barba', 'tunica-curta', 'tabua', '#b07850', '#4a2a14', '#6a7a3a', '#3a3a1a', '#8a5a2a'), [
      'Trinta carrinhos de lenha por dia. Pinho para o fogo forte, oliveira para o fogo que dura. As Termas comem mais que o Brutus.',
      'De noite vem uma moça buscar lenha "para os pobres". Nunca leva lenha. Leva umas caixas que o Ígneo separa.',
    ], { velocidade: 0.6 }),
    pessoa('prisca', 'Prisca, a das toalhas', 'povo', [[142, 209], [150, 209]], V('mulher', 'lenco', 'sardas', 'avental', 'cesto', '#e8b890', '#8a3a1a', '#5a7aa0', '#e8e0d0', '#c8a868'), [
      'Trezentas toalhas por dia! Cada uma volta com um cheiro. Essa aqui é de quem chorou no vapor. Essa é de quem mentiu no Senado.',
      'Nas dobras das toalhas sempre aparece um bilhetinho esquecido. Eu não leio. Quase nunca.',
    ]),
    pessoa('aquila', 'Áquila, o da cisterna', 'povo', [[151, 209], [160, 209]], V('velho', 'curto', 'barba-branca', 'tunica', 'chave', '#d0a070', '#e0e0d8', '#4a6a7a', '#2a3a4a', '#c89a3a'), [
      'Uma bica para a natatio, uma para o frigidário, uma para a caldeira. Se eu abrir a errada, alguém lá em cima toma um banho de surpresa.',
      'Embaixo das Termas tem uma cisterna do tamanho de um templo. Meu avô dizia: "nunca desça sozinho". Eu nunca desci. Nem acompanhado.',
    ], { pausa: 5000 }),
    pessoa('galla', 'Galla, a mosaicista', 'povo', [[157, 209], [165, 209]], V('mulher', 'coque', 'oculos', 'vestido', 'pincel', '#c89068', '#3a2a20', '#a0603a', '#e8dcc0', '#3a6a8a'), [
      'O peixe do fundo da natatio que nada para o lado contrário? Fui eu. Foi sem querer. Quase.',
      'Um mosaico é feito de mil pedrinhas diferentes. Nenhuma é igual à outra, e mesmo assim dá um desenho só. A Lei devia aprender com o mosaico.',
    ]),
    pessoa('popilia', 'Popília, a das salsichas', 'cozinheiro', [[148, 202], [165, 202]], V('gordo', 'trancas', 'liso', 'avental', 'panela', '#d8a070', '#5a2a1a', '#c84a2a', '#f0e0c0', '#6a6a6a'), [
      'SALSICHA QUENTE! Bolinho de mel! Quem sai do frigidário com fome compra duas.',
      'No vapor ninguém vê o rosto de ninguém, mas todo mundo reconhece o cheiro da minha salsicha. É o único segredo que não se guarda nas Termas.',
    ], { velocidade: 0.45 }),
  );

  // ================================================================ A VIA ÁPIA: o bosque e o campo dos túmulos
  // os caminhos de cascalho entre os túmulos (no bosque dos ciprestes e no campo de baixo)
  piso(229, 198, 258, 198, [RUA.GRAMA], RUA.CASCALHO);
  piso(223, 224, 279, 224, [RUA.GRAMA], RUA.CASCALHO);
  piso(240, 223, 241, 223, [RUA.GRAMA], RUA.CASCALHO);
  piso(266, 223, 267, 223, [RUA.GRAMA], RUA.CASCALHO);
  // o banquete dos mortos (a família come na frente do túmulo dos avós) e os canteiros de rosas dos túmulos
  movel('apia-banquete', 'mesa-banquete', 232, 200, 2);
  movel('apia-coroas', 'coroas-flores', 230, 200);
  enf('apia-sarcofago-avos', 'sarcofago', 234, 201);
  enf('apia-sarcofago-bosque', 'sarcofago', 247, 200);
  movel('apia-rosas-1', 'canteiro-flores', 252, 200);
  movel('apia-rosas-2', 'canteiro-flores', 254, 200);
  movel('apia-rosas-3', 'canteiro-flores', 233, 226);
  movel('apia-rosas-4', 'canteiro-flores', 259, 227);
  movel('apia-lamparina', 'lamparina-tumba', 246, 229);
  olhar('apia-banquete', 232, 199, ['A mesa do banquete dos mortos: pão, azeitona, ovo cozido e um copo a mais, cheio, para os avós. Uma vez por ano a família vem comer aqui, na frente do túmulo, e conta as novidades em voz alta.', 'No túmulo, um canudinho de barro desce até a urna. É por ali que se derrama um pouco de vinho para quem já foi. "Para eles não ficarem com sede de conversa", diz a avó.']);
  olhar('apia-rosas', 253, 199, 'Canteiros de rosas na frente dos túmulos. Na festa das rosas, cada família cobre o túmulo dos seus de pétalas. Alguém plantou uma rosa azul. Rosa azul não existe. Essa existe.');
  tarefa('tarefa-apia-penas', 243, 199,
    ['Embaixo do banco do bosque, uma pedra solta com um risco de carvão, meio apagado. Parece o começo de um desenho. A Fábia, do banquete, diz que os Copistas deixam uma pena desenhada onde é seguro. Três penas, três lugares.'],
    ['Com as três penas achadas, dá para entender o risco embaixo do banco: é o mapa das três penas, ligadas por uma linha que desce. A pedra sai: dentro, uma página copiada à mão, com a tinta ainda cheirando.', 'É uma página do Livro das Mil Perguntas. No pé, a letra de alguém que copia de noite: "Copiado embaixo da Via Ápia. Quem ler, passe adiante."']);
  pessoas.push(
    pessoa('fabia-banquete', 'Fábia, a do banquete', 'povo', [[231, 199]], V('mulher', 'cacheado', 'liso', 'estola', 'pao', '#c88a60', '#2a1a14', '#7a4a6a', '#e8d8b0', '#c89a5a'), [
      'Hoje é o dia dos meus pais. A gente come aqui, com eles, e conta tudo: que o pão subiu, que o menino aprendeu a ler escondido.',
      'Os Copistas deixam uma pena desenhada de carvão onde é seguro. Aqui na Via Ápia tem três. Se juntar as três, o banco do bosque conta o resto.',
    ]),
    pessoa('hostilio', 'Vovô Hostílio', 'povo', [[234, 200]], V('velho', 'careca', 'barba-branca', 'toga', 'cajado', '#d8a878', '#e8e8e0', '#e8e0d0', '#6a3a2a', '#6a4a2a'), [
      'Eu venho comer com o meu pai faz sessenta anos. Ele não come nada, mas escuta muito bem.',
      'No meu tempo, o túmulo tinha o nome escrito bem grande. Hoje a Lei diz que é para escrever só "UM CIDADÃO". Eu escrevi o nome do meu pai bem pequenininho embaixo.',
    ]),
    pessoa('lucia-banquete', 'Lúcia, a neta', 'crianca', [[235, 199], [238, 200]], V('crianca', 'rabo', 'sardas', 'tunica-curta', 'flores', '#e8c0a0', '#8a4a1a', '#e8a8b8', '#a85a6a', '#d84a6a'), [
      'O bisavô não fala, mas eu conto para ele tudo o que eu aprendi. Hoje contei que três vezes sete é vinte e um.',
      'Eu trouxe uma flor para cada túmulo do bosque. Os que não têm ninguém ganham duas.',
    ], { pausa: 2500, velocidade: 0.7 }),
    pessoa('rosea', 'Rósea, a das rosas', 'feirante', [[251, 199], [257, 199]], V('velha', 'coroa-flores', 'rugas', 'vestido', 'balde', '#c89070', '#d8d0c8', '#9a3a4a', '#e8d0b0', '#8a8a8a'), [
      'Na festa das rosas, a Via Ápia inteira fica vermelha. Eu planto as rosas de todo mundo. As dos que não têm família eu planto de graça.',
      'A rosa azul? Fui eu. Misturei uma tinta da Fausta na água. A Lei diz que rosa é vermelha. A minha não leu a Lei.',
    ]),
    pessoa('tiburcio', 'Tibúrcio, o flautista dos enterros', 'povo', [[226, 224], [276, 224]], V('magro', 'capuz', 'liso', 'manto', 'livro', '#b07a50', '#1a1a1a', '#2a2a3a', '#6a6a7a'), [
      'Eu toco a flauta nos enterros. Música triste, devagar. Quando ninguém está ouvindo, eu toco uma alegre, para os mortos não enjoarem.',
      'Dizem que de noite, lá embaixo das catacumbas, alguém responde a minha flauta com três notas. Eu toco de novo. Respondem de novo.',
    ], { pausa: 6000, velocidade: 0.35 }),
  );

  // ================================================================ O PALATINO: a alameda de Apolo
  // o caminho de mármore no meio do Clivo (por onde passa a procissão de Apolo)
  piso(126, 157, 179, 159, [RUA.CASCALHO], RUA.MARMORE);
  enf('palatino-lampiao-1', 'lampiao', 133, 156);
  enf('palatino-lampiao-2', 'lampiao', 148, 156);
  enf('palatino-lampiao-3', 'lampiao', 163, 156);
  enf('palatino-loureiro', 'loureiro', 170, 156);
  movel('palatino-louros', 'cesto-louro', 128, 172);
  movel('palatino-oferendas', 'cesto-oferendas', 150, 172);
  olhar('palatino-alameda', 140, 157, 'O caminho de mármore no meio do Clivo: por aqui passa a procissão de Apolo, uma vez por mês, com louro e flauta. As lajes do meio estão gastas no formato de pés descalços.');
  tarefa('tarefa-palatino-folhas', 141, 170,
    ['O tripé de bronze na frente do templo, com a chama. Embaixo dele, três buraquinhos na pedra, do tamanho de um talo de folha. A Sérgia, a aprendiz da Sibila, diz que o vento levou três folhas de louro escritas pelo morro.'],
    ['Com as três folhas achadas, dá para encaixar cada talo num buraquinho. A chama sobe e as palavras aparecem juntas: "O OLHO QUE TUDO VÊ TEM MEDO DE UMA PERGUNTA."', 'Lá de longe, sem virar a cabeça, a Sibila fala: "Agora você sabe o que eu sei. Guarde. Ainda não é a hora de dizer em voz alta."']);
  pessoas.push(
    pessoa('sergia', 'Sérgia, a aprendiz da Sibila', 'povo', [[150, 158], [168, 158]], V('crianca', 'lenco', 'liso', 'manto', 'ervas', '#d8b090', '#1a1a2a', '#3a3a6a', '#c8a84a', '#5a8a3a'), [
      'A Sibila escreve as profecias em folhas de louro. O vento levou três para o morro. Se achar, traz para o tripé de Apolo. Ela disse que você ia achar. Ela sempre diz.',
      'Eu ainda não enxergo pelas estrelas. Por enquanto eu só enxergo pelos olhos mesmo. A Sibila diz que é um bom começo.',
    ], { velocidade: 0.6 }),
    pessoa('valeria', 'Valéria, a sacerdotisa de Apolo', 'sacerdote', [[128, 158], [176, 158]], V('mulher', 'coroa-flores', 'liso', 'estola', 'lanterna', '#e0b088', '#c8a03a', '#f0ece0', '#c8a03a', '#e8c040'), [
      'Uma vez por mês a procissão sobe o Clivo pelo caminho de mármore. Hoje é só ensaio. O louro ainda está verde demais.',
      'Apolo é o deus da luz e das perguntas difíceis. O Censor gosta da luz. Das perguntas, nem tanto.',
    ], { pausa: 7000, velocidade: 0.3 }),
    pessoa('nico-exvotos', 'Nico, o menino dos ex-votos', 'crianca', [[160, 180], [171, 180]], V('crianca', 'espetado', 'sardas', 'tunica-curta', 'pedra', '#c88050', '#4a2a10', '#6a8a4a', '#3a4a2a', '#c8b8a0'), [
      'Pezinho de barro para quem machucou o pé! Olhinho de barro para quem quer enxergar melhor! Cabecinha de barro para quem quer ter ideia!',
      'A de cabecinha a Lei quase proibiu. Agora eu vendo escondido, dentro do pezinho.',
    ], { pausa: 2500, velocidade: 0.75 }),
    pessoa('livio-agua', 'Lívio, o aguadeiro do palácio', 'povo', [[126, 182], [150, 182]], V('magro', 'curto', 'bigode', 'tunica', 'jarro', '#b88058', '#2a1a10', '#d8d0b8', '#5a4a3a', '#a0603a'), [
      'Quarenta jarros por dia, da fonte até a cozinha do palácio. O Apício diz que a água tem gosto. Eu digo que é o Apício que tem.',
      'O palácio está vazio faz anos. O Censor não mora aqui. Mas a cozinha cozinha todo dia, para o caso de ele aparecer.',
    ], { velocidade: 0.55 }),
  );

  // ================================================================ O COLISEU (a praça de fora)
  // a bilheteria e a fila dos Jogos na porta grande (embaixo); o vendedor de nozes e os cartazes (em cima)
  movel('coliseu-bilheteria', 'mesa-registro', 239, 163, 2);
  enf('banca-nozes', 'banca', 250, 135);
  enf('coliseu-cartaz-1', 'cartaz', 229, 137);
  enf('coliseu-cartaz-2', 'cartaz', 257, 137);
  olhar('coliseu-bilheteria', 240, 162, 'A mesinha da bilheteria: tabuinhas de osso com um número, a fila e o lugar. As da frente são para os senadores. As de cima, lá no alto, para o povo. Um menino pergunta se a de cima vê melhor. O bilheteiro não sabe responder.', {
    guardado: {
      titulo: 'A gaveta da bilheteria',
      tipo: 'gaveteiro',
      partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Tabuinha de osso', icone: 'etiqueta', texto: 'Uma tabuinha de osso com um número riscado: setor 4, fila 12, lugar 30. Lá em cima, onde o povo grita mais.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Lista dos senadores', icone: 'pagina', texto: 'A lista dos lugares da frente, com os nomes dos senadores. Um nome está riscado e reescrito três vezes: ninguém quer sentar do lado dele.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Moedas da fila', icone: 'moeda', texto: 'Moedas pequenas, separadas em montinhos. Um montinho tem um bilhete: "para quem não tem como pagar, de um amigo".' }] },
      ],
    },
  });
  olhar('coliseu-nozes', 251, 136, ['Nozes torradas, castanhas, grão-de-bico com sal! Quem assiste aos Jogos com fome grita mais alto.', 'Embaixo da banca, um saco escrito "para o Leão Mecânico". Está cheio de parafusos.']);
  olhar('coliseu-cartaz-1', 229, 136, 'Um cartaz dos Jogos: "HOJE: OS CONDENADOS DO LUDUS CONTRA AS ONDAS!" Alguém riscou CONDENADOS e escreveu por cima, com carvão: HERÓIS.', {
    porDia: [
      'O cartaz dos Jogos, hoje: "CORRIDA DE BIGAS E ACROBATAS DE ÓSTIA!" Alguém desenhou um cavalo com seis pernas.',
      'O cartaz dos Jogos, hoje: "SEM JOGOS. A ARENA DESCANSA." Embaixo, com carvão: "a areia também cansa".',
      'O cartaz dos Jogos, hoje: "OS CONDENADOS DO LUDUS CONTRA AS ONDAS!" Alguém riscou CONDENADOS e escreveu por cima: HERÓIS.',
      'O cartaz dos Jogos, hoje: "DESFILE DOS LUTADORES E DISTRIBUIÇÃO DE PÃO!" A palavra PÃO está escrita maior que o resto.',
      'O cartaz dos Jogos, hoje: "CAÇADA: AS FERAS DA ÁFRICA!" Um menino escreveu do lado: "coitadas das feras".',
      'O cartaz dos Jogos, hoje: "MÚSICA, MÍMICA E O URSO QUE DANÇA!" O urso, dizem, dança melhor que o mímico.',
      'O cartaz dos Jogos, hoje: "A GRANDE LUTA DA TEMPORADA!" Não diz quem luta. Diz só: "VENHA CEDO".',
    ],
  });
  olhar('coliseu-cartaz-2', 257, 136, 'Um cartaz velho, de outra temporada, desbotado de sol. Embaixo dele, um mais velho ainda. E embaixo desse, mais um. O Coliseu é feito de cartazes, um por cima do outro.');
  tarefa('tarefa-coliseu-pena-coroa', 238, 129,
    ['Na porta da casa do arauto, um cartaz em branco, preso com quatro pregos. Num canto, bem pequeno, o desenho de uma pena cruzada com uma coroa. O Lépido, o colador de cartazes, diz que esse desenho aparece de noite nos cartazes dele. Em três, ele não teve coragem de arrancar.'],
    ['Com os três cartazes da pena e da coroa achados, dá para ver: os três juntos formam uma frase. O cartaz em branco tem um papel escondido atrás.', 'No papel: "PRÓXIMA TEMPORADA: os heróis vão perguntar POR QUÊ. O público vai adorar." Assinado: uma pena e uma coroa. Quem escreve os Jogos?']);
  pessoas.push(
    pessoa('lepido', 'Lépido, o colador de cartazes', 'povo', [[230, 137], [256, 137]], V('magro', 'chapeu', 'bigode', 'remendada', 'pincel', '#c89870', '#4a3a2a', '#8a7a5a', '#4a3a2a', '#e8e0c0'), [
      'Cola, cartaz, cola, cartaz. Eu colo um por dia, e de noite alguém desenha uma pena com uma coroa no canto. Três desses eu nem tive coragem de arrancar.',
      'Antigamente o cartaz dizia quem ia lutar. Hoje só diz quem vai perder. A Lei não gosta de surpresa.',
    ], { velocidade: 0.45 }),
    pessoa('nono', 'Nonó, o das nozes', 'feirante', [[251, 134]], V('gordo', 'gorro', 'bigode', 'avental', 'bolsa', '#c88a5a', '#6a4a2a', '#8a5a2a', '#e0c890', '#a07a4a'), [
      'Noz torrada! Castanha! Grão-de-bico! Quem grita "MATA!" com a boca cheia de noz fica mais educado.',
      'Eu vendo nos Jogos faz trinta anos. Já vi gladiador perder, ganhar e fugir. Nunca vi um perguntar por quê. Ainda.',
    ]),
    pessoa('druso', 'Druso, o torcedor pintado', 'povo', [[245, 162]], V('homem', 'espetado', 'cicatriz', 'tunica-curta', 'escudo', '#d0a070', '#c84a2a', '#c84a2a', '#2a2a2a', '#c84a2a'), [
      'Cheguei de madrugada para pegar o primeiro lugar da fila! A cara pintada de vermelho é para o meu gladiador me ver lá de baixo.',
      'O Brutus? Eu vi a nonagésima nona vitória dele. Eu era deste tamanho. Chorei. Não conta para ninguém.',
    ]),
    pessoa('galateia', 'Galateia, a que veio de longe', 'povo', [[247, 162]], V('mulher', 'chapeu', 'liso', 'manto', 'bolsa', '#a8704a', '#1a1a1a', '#3a7a6a', '#c8a84a', '#8a5a2a'), [
      'Vim da Gália só para ver o Coliseu. Três semanas de estrada. Agora que estou aqui, fiquei com medo de entrar.',
      'Na minha terra, quando duas pessoas discordam, elas sentam e comem juntas. Aqui elas descem para a arena. Prefiro a minha terra.',
    ]),
    pessoa('pupo', 'Pupo, o menino da espadinha', 'crianca', [[249, 163], [252, 162]], V('crianca', 'cacheado', 'sardas', 'armadura', 'lanca', '#e0b090', '#3a2010', '#a8a8b0', '#c84a2a', '#8a6a3a'), [
      'Eu sou o Cassius! Não, sou o Octavius! Não, sou o Helios! Sou os três, que nem nas Ondas!',
      'Quando eu crescer eu vou ser gladiador. Mas daqueles que não precisam bater em ninguém. Existe?',
    ], { pausa: 2000, velocidade: 0.8 }),
  );

  // ================================================================ O LUDUS (o pátio continua aberto: é de treinar)
  tarefa('tarefa-ludus-riscos', 297, 150,
    ['Do lado do quadro do Brutus, uma pedra lisa com um risco só, bem fino. A Tíria diz que o Brutus riscou cada vitória dele num canto do Ludus. Ninguém achou todos.'],
    ['Trinta e três riscos no refeitório, trinta e três na enfermaria, trinta e três na armaria. Noventa e nove. As noventa e nove vitórias do Brutus.', 'E aqui, nesta pedra, o risco fino é mais novo que os outros, e embaixo dele, com a letra torta do Brutus: "a centésima é de quem eu treinar". O risco ainda não tem dono.']);
  pessoas.push(
    pessoa('tiria', 'Tíria, a aguadeira do Ludus', 'povo', [[283, 160], [299, 160], [299, 170], [283, 170]], V('mulher', 'trancas', 'sardas', 'tunica-curta', 'jarro', '#b8784a', '#2a1a0a', '#8a6a4a', '#3a2a1a', '#a85a3a'), [
      'Água! Quem treina no sol precisa de água! O Brutus manda dar uma concha para cada um. Para o Marcelo eu dou duas, senão ele desmaia em cima de alguém.',
      'O Brutus riscou cada vitória dele num canto do Ludus. Noventa e nove riscos. Ninguém nunca achou todos. Ele finge que não lembra onde riscou.',
    ], { velocidade: 0.55 }),
    pessoa('diao', 'Dião, o veterano', 'povo', [[287, 180]], V('velho', 'elmo', 'cicatriz', 'armadura', 'cajado', '#c09070', '#a0a0a0', '#8a7a6a', '#6a3a2a', '#6a4a2a'), [
      'Lutei ao lado do Brutus, faz muito tempo. Eu perdi o joelho, ele perdeu o braço. Ele construiu outro. Eu sentei neste banco.',
      'Escudo levantado, cabeça fria, boca fechada. Ele diz isso desde que era deste tamanho. Só que antes ele não cumpria a parte da boca.',
    ]),
    pessoa('lino-areia', 'Lino, o que varre a areia', 'crianca', [[284, 168], [298, 168]], V('crianca', 'curto', 'liso', 'remendada', 'vassoura', '#c8905a', '#5a3a1a', '#9a8a6a', '#5a4a3a', '#a8844e'), [
      'Depois de cada treino eu varro a areia para apagar as pegadas. O Brutus diz que a areia tem que esquecer, para o gladiador poder errar de novo amanhã.',
      'Um dia eu vou treinar também. Por enquanto eu treino a vassoura. Já sei três golpes.',
    ], { pausa: 3000, velocidade: 0.6 }),
  );

  // ================================================================ O FÓRUM: a mesa do censo e o Miliário de Ouro
  movel('forum-censo', 'mesa-registro', 155, 125, 2);
  movel('forum-balanca', 'balanca-lei', 158, 125);
  enf('miliario-ouro', 'marco', 139, 131);
  olhar('forum-censo', 157, 126, 'A mesa do censo. Cada cidadão diz o nome, a casa e a resposta. A resposta é sempre a mesma, porque a Lei só aceita uma. O escrivão escreve igual em todas as linhas, sem levantar a cabeça.');
  tarefa('tarefa-forum-perguntas', 139, 132,
    ['O MILIÁRIO DE OURO: a coluna de bronze dourado de onde saem todas as estradas do Império, com a distância de cada cidade. Embaixo, uma faixa de pedra lisa, raspada. O velho Hilário, da fila do censo, jura que tem três perguntas riscadas pelo Fórum, e que a quarta fica aqui.'],
    ['Com as três perguntas achadas, a faixa raspada aparece na luz: alguém escreveu e raspou tantas vezes que a pedra guardou a forma das letras.', '"TODAS AS ESTRADAS SAEM DAQUI. TODAS AS PERGUNTAS TAMBÉM." E embaixo, com outra letra, mais nova: "e voltam com mais perguntas".']);
  pessoas.push(
    pessoa('atico', 'Ático, o escrivão do censo', 'arquivista', [[156, 124]], V('magro', 'careca', 'oculos', 'toga', 'pergaminho', '#d8b090', '#2a2a2a', '#e8e0d0', '#3a3a6a', '#d8c8a0'), [
      'Nome? Casa? Resposta? Muito bem, a resposta está certa. Está sempre certa. Próximo.',
      'Faz vinte anos que eu escrevo a mesma resposta. Um dia alguém vai chegar com outra, e eu não vou saber em que coluna escrever.',
    ]),
    pessoa('hilario', 'Hilário, o velho da fila', 'povo', [[155, 127]], V('velho', 'capuz', 'barba-branca', 'manto', 'cajado', '#c89878', '#e8e8e0', '#6a5a4a', '#3a2a1a', '#7a5a3a'), [
      'Eu vim registrar uma pergunta. O escrivão disse que não tem coluna para pergunta. Eu disse que espero ele fazer uma.',
      'Tem três perguntas riscadas pelo Fórum, eu sei, porque fui eu que contei para quem riscou. A quarta fica no Miliário de Ouro. Vai ver.',
    ]),
    pessoa('vipsania', 'Vipsânia, a mãe da fila', 'povo', [[155, 129]], V('mulher', 'coque', 'liso', 'vestido', 'ovelha-de-pano', '#c88a68', '#3a2010', '#5a7a5a', '#e8d8b0', '#e8e0d0'), [
      'Vim registrar o meu filho. Ele ainda não fala. O escrivão quer saber qual é a resposta dele. Eu disse: ele ainda está pensando.',
      'O meu filho pergunta "por quê?" com os olhos. Isso a Lei ainda não sabe proibir.',
    ]),
    pessoa('terencio', 'Terêncio, o que esqueceu a resposta', 'povo', [[155, 131]], V('homem', 'cacheado', 'liso', 'tunica', 'pergaminho', '#e0b088', '#6a3a1a', '#a87a4a', '#5a3a1a', '#e8d8b0'), [
      'Eu decorei a resposta a noite inteira. Cheguei aqui e esqueci. Agora estou fingindo que estou pensando.',
      'Será que se eu disser "não sei" eles me levam para o Coliseu? Ou só para o fim da fila?',
    ]),
    pessoa('sabina-forum', 'Sabina, a que ouve o arauto', 'povo', [[133, 129]], V('velha', 'lenco', 'rugas', 'manto', 'cesto', '#d0a080', '#a8a8a0', '#7a3a3a', '#e0c8a0', '#a07a4a'), [
      'Todo dia eu paro aqui para ouvir o arauto. Ele diz a mesma coisa todo dia. Eu escuto para ver se um dia ele erra.',
      'Ontem ele gaguejou no "a minha". Foi a coisa mais bonita que eu ouvi o ano inteiro.',
    ]),
  );

  // ================================================================ A BAIXADA: a feira da rua grande, os varais e a fonte
  enf('banca-galinhas', 'banca', 195, 94);
  movel('baixada-galinhas', 'gaiola-galinhas', 198, 94);
  enf('banca-castanhas', 'banca', 238, 94);
  enf('baixada-lampiao-1', 'lampiao', 215, 98);
  enf('baixada-lampiao-2', 'lampiao', 250, 82);
  enf('varal-beco-5', 'varal', 241, 88, { ate: 243 });
  enf('varal-beco-6', 'varal', 223, 101, { ate: 225 });
  olhar('baixada-galinhas', 196, 95, ['Galinhas! Ovos do dia! A galinha preta é a mais brava: bica quem tenta pegar o ovo dela. É a preferida do dono.', 'Uma galinha está em cima da gaiola, solta, olhando você. Ela fugiu faz três dias e voltou sozinha. Agora ninguém tem coragem de prender de novo.']);
  olhar('baixada-castanhas', 239, 95, 'Castanha assada no braseiro, embrulhada em folha. O cheiro sobe a rua inteira. Na Baixada, quando cheira a castanha, todo mundo sabe que esfriou.');
  tarefa('tarefa-baixada-cantiga', 226, 93,
    ['Na parede, do lado da porta da oficina do Fio, uma pauta de música riscada a giz, sem as notas. A Ninfa diz que tem três pedaços de uma cantiga escritos pela Baixada.'],
    ['Com os três pedaços achados, as notas cabem na pauta: três que sobem e uma que cai. A cantiga inteira da Eco, a irmã do Fio.', 'Lá de dentro da oficina, o assobio do Fio para no meio. Depois continua, mais alto, do começo, com as quatro notas no lugar certo.']);
  pessoas.push(
    pessoa('ninfa', 'Ninfa, a menina que assobia', 'crianca', [[220, 93], [232, 93]], V('crianca', 'trancas', 'liso', 'vestido', 'nada', '#d8a880', '#2a1a10', '#3a8a8a', '#e8d8a0'), [
      'Fiu fiu fiu, fiiiu. Aprendi com o Fio. Ele diz que a música era da irmã dele, a Eco. Ela fazia músicas limpando a rua.',
      'Tem três pedaços de uma cantiga dela escritos a giz pela Baixada. Se achar os três, a pauta do lado da oficina do Fio fica completa.',
    ], { pausa: 3000, velocidade: 0.65 }),
    pessoa('poncio', 'Pôncio, o pintor de letreiros', 'povo', [[202, 96], [212, 96]], V('homem', 'chapeu', 'barba', 'avental', 'balde', '#c8905a', '#3a2a1a', '#e8e0d0', '#c84a2a', '#8a8a8a'), [
      'Eu pinto as placas das lojas: PÃO, VINHO, SAPATO. Antes eu pintava frases nos muros. Agora a Lei só deixa uma frase, e já está pintada em todo lugar.',
      'De noite, às vezes, eu pinto uma pena bem pequena num canto. Só para lembrar que eu sei pintar outras coisas.',
    ]),
    pessoa('tuco', 'Tuco, o da bola de pano', 'crianca', [[205, 95], [211, 95]], V('crianca', 'espetado', 'sardas', 'remendada', 'nada', '#b87848', '#2a1a0a', '#8a5a3a', '#4a3a2a'), [
      'A bola é de pano, recheada de serragem da carpintaria. Se cair no pombal, o jogo acaba, porque ninguém tem coragem de buscar.',
      'A Bia joga melhor que eu. Mas eu grito mais alto, então empata.',
    ], { pausa: 1500, velocidade: 0.9 }),
    pessoa('bia', 'Bia, a goleira da fonte', 'crianca', [[206, 96], [211, 96]], V('crianca', 'rabo', 'liso', 'tunica-curta', 'nada', '#e0b890', '#8a3a1a', '#c8a03a', '#5a4a2a'), [
      'A fonte é o gol. Quem acertar a água ganha. Quem molhar a Velha Ópia perde e corre.',
      'Quando os guardas passam, a gente para e finge que está lavando a mão. Os guardas fingem que acreditam.',
    ], { pausa: 1700, velocidade: 0.85 }),
  );

  // ================================================================ O QUE FALTAVA PARA O 10 (14/12, segunda volta)
  // Cada bairro destes já tinha todo prédio abrindo; faltava o que fazer na rua e o detalhe do ofício de cada um.
  // PALATINO: a Sibila dá um oráculo por dia (na porta dela); os braseiros de Apolo na frente do templo; a harpa da escola.
  movel('palatino-incenso-sibila', 'incensario', 158, 167);
  olhar('palatino-oraculo', 158, 168, 'Uma tabuinha pendurada na porta da Sibila: o oráculo do dia. Muda toda manhã.', {
    porDia: [
      'O oráculo de hoje, na porta da Sibila: "Quem procura uma chave, olhe primeiro no próprio bolso."',
      'O oráculo de hoje: "A água que corre embaixo sabe mais que a água parada em cima."',
      'O oráculo de hoje: "Um passo para trás também é um passo."',
      'O oráculo de hoje: "Pergunte duas vezes. A segunda resposta é a verdadeira."',
      'O oráculo de hoje: "O pássaro que canta mais alto não é o que voa mais longe."',
      'O oráculo de hoje: "Quem divide o pão nunca come sozinho."',
      'O oráculo de hoje: "Hoje não. Amanhã, talvez." Embaixo, com outra letra: "ela estava com preguiça".',
    ],
  });
  movel('palatino-braseiro-1', 'braseiro', 137, 168);
  movel('palatino-braseiro-2', 'braseiro', 147, 168);
  olhar('palatino-braseiros', 146, 169, 'Os braseiros de Apolo nunca apagam. Uma menina do templo joga uma pitada de incenso a cada hora; a fumaça sobe reta quando o dia vai ser bom, e torta quando vai chover.');
  movel('palatino-harpa', 'harpa', 171, 168);
  olhar('palatino-harpa', 170, 168, 'A harpa de treino da Escola de Música, deixada na porta para pegar sol (a madeira gosta). Uma corda está desafinada de propósito: o mestre diz que é para os alunos aprenderem a ouvir.');

  // COLISEU: o programa do dia no cartaz grande; a gaveta da bilheteria abre; as almofadas da Víbia; o cocho da fila.
  movel('coliseu-almofadas', 'pilha-almofadas', 247, 129);
  movel('coliseu-cocho', 'cocho', 257, 163);
  olhar('coliseu-cocho', 256, 163, 'Um cocho de pedra com água fresca, para a fila dos Jogos. Os guardas enchem de manhã; à tarde já tem uma tampinha de cada torcida boiando.');

  // LUDUS: o altar de Nêmesis no pátio de baixo (cada um deixa uma coisa antes de lutar); as armas de treino no pátio.
  movel('ludus-altar', 'altar', 281, 183);
  movel('ludus-braseiro-1', 'braseiro', 279, 183);
  movel('ludus-braseiro-2', 'braseiro', 283, 183);
  olhar('ludus-altar', 281, 184, 'O altarzinho de Nêmesis, a deusa da sorte que vira. Antes de lutar, cada um deixa uma coisa aqui.', {
    porDia: [
      'No altar de Nêmesis, hoje: uma moeda gasta e um dente de leão (do leão de verdade, jura quem deixou).',
      'No altar de Nêmesis, hoje: uma tira de couro trançada. Alguém amarrou a sandália com barbante para poder deixar.',
      'No altar de Nêmesis, hoje: um pão pequeno, ainda morno. O Fabrício finge que não sabe de quem é.',
      'No altar de Nêmesis, hoje: um desenho de criança, um gladiador grandão segurando uma flor.',
      'No altar de Nêmesis, hoje: nada. Dia sem luta. Só a fumaça dos braseiros e um gato dormindo em cima.',
      'No altar de Nêmesis, hoje: uma pedrinha lisa do rio, com um X riscado. "Para voltar", escreveram embaixo.',
      'No altar de Nêmesis, hoje: três penas de ganso e um bilhete: "para quem escreve sobre nós, escrever bonito".',
    ],
  });
  movel('ludus-armas-1', 'suporte-armas', 300, 152);
  movel('ludus-armas-2', 'suporte-armas', 300, 153);
  olhar('ludus-armas', 299, 152, 'As armas de treino: espadas de madeira, escudos de vime, lanças sem ponta. Cada uma com um nome riscado no cabo. A mais gasta não tem nome: é a que todo mundo pega primeiro.');

  // BAIXADA: o muro dos recados (um por dia); a caixa dos achados da fonte; a gaiola dos pombos; as flores da ínsula.
  enf('baixada-recados', 'cartaz', 213, 93);
  olhar('baixada-recados', 213, 94, 'O muro dos recados da Baixada: quem não sabe escrever pede para quem sabe. Muda todo dia.', {
    porDia: [
      'No muro dos recados, hoje: "PERDI UMA CABRA. ATENDE POR NADA. É BRANCA." Embaixo: "achei uma cabra branca, ela não atendeu".',
      'No muro dos recados, hoje: "Conserto telha, panela e coração partido. Os dois primeiros com garantia."',
      'No muro dos recados, hoje: "A água da fonte está boa. Quem jogou o sapato, tira." Assinado: a Velha Ópia.',
      'No muro dos recados, hoje: "Troco duas galinhas por um banco que não balança."',
      'No muro dos recados, hoje: "Aula de letras de graça, de noite, na escadinha. Traz a lamparina."',
      'No muro dos recados, hoje: "O cobrador passa amanhã." Embaixo, várias letras diferentes: "obrigado pelo aviso".',
      'No muro dos recados, hoje: um coração grande desenhado a carvão e só uma letra dentro. Metade da Baixada acha que é para ela.',
    ],
  });
  movel('baixada-achados', 'bau-remendado', 204, 93);
  olhar('baixada-achados', 204, 94, 'A caixa dos achados da fonte: o que cai na água ou fica esquecido no banco vem parar aqui. Quem perdeu, pega.', {
    guardado: {
      titulo: 'A caixa dos achados',
      tipo: 'bau',
      bilhete: 'Na tampa, riscado: "achou, guarda aqui. perdeu, procura aqui. não pega o que não é seu (Tuco, isso é com você)".',
      partes: [
        { nome: 'em cima', itens: [
          { nome: 'Sandália sem par', icone: 'etiqueta', texto: 'Uma sandália esquerda, pequena. Faz três semanas que está aqui. A direita deve estar no fundo da fonte.' },
          { nome: 'Pião de madeira', icone: 'piao', texto: 'Um pião pintado de vermelho, com o nome BIA queimado embaixo. A Bia diz que não é dela. O Tuco diz que é.' },
        ] },
        { nome: 'no fundo', itens: [
          { nome: 'Moedinha furada', icone: 'moeda', texto: 'Uma moeda com um furo no meio, de pendurar no pescoço. Não vale nada para comprar, e vale muito para alguém.' },
          { nome: 'Bilhete molhado', icone: 'bilhete', texto: 'Um bilhete que caiu na fonte. Só dá para ler o fim: "...e me espera na ponte".' },
        ] },
      ],
    },
  });
  movel('baixada-pombos', 'gaiola-pombos', 196, 81);
  movel('baixada-flores', 'cesto-flores', 242, 81);

  // ---------------------------------------------------------------- as casas das Termas
  const predios: Predio[] = CASAS.map((c) => ({
    id: c.id,
    nome: c.nome,
    x: c.x,
    y: c.frente - 3,
    w: c.w,
    h: 4,
    // alto 1: a faixa do telhado fica só na linha do muro (com 2, a linha de trás virava chão solto atrás da mureta)
    alto: 1,
    tipo: 'fundo' as const,
    jeito: 'cidade' as const,
    telhado: c.telhado,
    parede: c.parede,
    porta: c.x + c.porta,
    estilo: c.estilo,
  }));
  for (const p of predios) {
    abre(p.x, p.y, p.x + p.w - 1, p.y + p.h - 1, RUA.PAREDE);
    // a faixa do telhado encosta no muro das Termas (ninguém passa por trás)
    for (let y = topoDe(p); y < p.y; y++) for (let x = p.x; x < p.x + p.w; x++) if (rua[y * W + x] === RUA.FORA) rua[y * W + x] = RUA.PAREDE;
  }
  return { predios, enfeites, coisas, pessoas };
}
