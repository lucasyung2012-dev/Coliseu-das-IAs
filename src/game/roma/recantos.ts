import { RUA, topoDe, type CoisaRoma, type Enfeite, type Predio } from './romaNova';

/**
 * OS RECANTOS (08/12/2026, o Lucas no Argileto: "por que aqui tá fechado?"). Os blocos vazios que sobravam
 * entre os bairros (a névoa no mapa, pedra lisa com grama no 3D) viram lugares de verdade, cada um com a
 * cara do bairro em volta e diferente dos outros:
 * - a RUA DOS OFÍCIOS, atrás do Fórum, embaixo da Via Lata: casinhas e oficinas com a porta para a rua;
 * - o LARGO DA FONTE, do lado oeste do Argileto: uma pracinha com fonte, bancos e árvores;
 * - o BECO DAS BANCAS, do lado leste do Argileto: as bancas da feira e as lojinhas, até a rua do Coliseu;
 * - a ESCADINHA DO PORTO, que sobe do Largo do Porto em patamares, e a HORTA DAS VESTAIS embaixo dela;
 * - o JARDIM DO LAGO, entre a Via Sacra e o bosque, com as casas viradas para os caminhos de cascalho;
 * - o POMAR DAS TERMAS, embaixo do lago, com as árvores de fruta em fila;
 * - no CÉLIO, o vinhedo e o bosque dos ciprestes (as trilhas ficam em morros.ts) e o resto do morro coberto
 *   de oliveiras, e a alameda de ciprestes entre o Coliseu e o Ludus;
 * - em Óstia, o QUINTAL DOS PESCADORES e o PÁTIO DAS ÂNFORAS; perto da Via Ápia, o PÁTIO DOS CIPRESTES.
 * As casas novas são só de fora por enquanto (o dentro vem depois): a porta diz por que está fechada.
 * As falas são RASCUNHO para o Lucas reescrever.
 */

type Estilo = NonNullable<Predio['estilo']>;
interface Casa {
  id: string;
  x: number;
  /** A linha da frente (a última da base). */
  frente: number;
  w: number;
  /** A coluna da porta, contada do canto esquerdo. */
  porta: number;
  telhado: string;
  parede: string;
  estilo: Estilo;
  /** O que se lê ao tentar a porta (sem isso, nada acontece). */
  fechada?: string;
  h?: number;
  alto?: number;
  /** O chão atrás da casa (onde ela encosta numa rua: a faixa do telhado vira essa rua). Sem isso, parede. */
  atras?: number;
}

const e = (teto: string, parede: string, janela: string, porta: string): Estilo => ({ teto, parede, janela, porta });

/** As casas de cada recanto (todas de fora, cada uma com a sua fachada). */
const CASAS: Casa[] = [
  // a Rua dos Ofícios (a frente na linha 99, a rua de 100 a 103)
  { id: 'oficios-cesteiro', x: 115, frente: 99, w: 7, porta: 3, atras: RUA.PEDRA, telhado: '#a4502e', parede: '#e8d8b8', estilo: e('telha', 'reboco', 'veneziana', 'tabuas'), fechada: 'A porta do cesteiro está fechada com um cesto pendurado no trinco. Escrito a carvão: "fui buscar vime no rio".' },
  { id: 'oficios-cordoeiro', x: 122, frente: 99, w: 6, porta: 2, atras: RUA.PEDRA, telhado: '#8e4a30', parede: '#e4c8a0', estilo: e('velha', 'tijolo', 'arco', 'arco') },
  { id: 'oficios-tanoeiro', x: 130, frente: 99, w: 6, porta: 3, atras: RUA.PEDRA, telhado: '#9a5a3a', parede: '#d8c0a0', estilo: e('tabuas', 'pedra', 'grade', 'dupla'), fechada: 'Fechado. Do lado de dentro, alguém martela um barril: tum, tum, tum. Ninguém atende.' },
  { id: 'oficios-lanterneiro', x: 136, frente: 99, w: 7, porta: 4, atras: RUA.PEDRA, telhado: '#7a4a34', parede: '#f0e4cc', estilo: e('terraco', 'enxaimel', 'pano', 'cortina') },
  { id: 'oficios-vidreiro', x: 143, frente: 99, w: 7, porta: 2, atras: RUA.PEDRA, telhado: '#b4643c', parede: '#e6d0b0', estilo: e('listrada', 'faixa', 'redonda', 'ferro'), fechada: 'A porta do vidreiro está trancada. Pela janela redonda, garrafas de todas as cores pegam o sol.' },
  { id: 'oficios-pentes', x: 152, frente: 99, w: 6, porta: 3, atras: RUA.PEDRA, telhado: '#a86040', parede: '#dcc4a4', estilo: e('lajes', 'cal', 'dupla', 'meia') },
  { id: 'oficios-sineiro', x: 158, frente: 99, w: 5, porta: 2, atras: RUA.PEDRA, telhado: '#8a5a44', parede: '#ecd4b4', estilo: e('telha', 'pedra', 'tabuas', 'cortina') },
  { id: 'oficios-colchoeiro', x: 163, frente: 99, w: 7, porta: 4, atras: RUA.PEDRA, telhado: '#c06a3a', parede: '#e0b898', estilo: e('velha', 'reboco', 'grade', 'meia'), fechada: 'Fechado para o almoço. Do lado de dentro, alguém ronca em cima de um colchão de palha novinho.' },
  { id: 'oficios-tintas', x: 172, frente: 99, w: 6, porta: 2, atras: RUA.PEDRA, telhado: '#946048', parede: '#f2e0c0', estilo: e('tabuas', 'cal', 'veneziana', 'ferro') },
  { id: 'oficios-avo', x: 178, frente: 99, w: 5, porta: 2, atras: RUA.PEDRA, telhado: '#a4502e', parede: '#d4b894', estilo: e('terraco', 'tijolo', 'redonda', 'tabuas') },
  { id: 'oficios-relojoeiro-sol', x: 183, frente: 99, w: 6, porta: 3, atras: RUA.PEDRA, telhado: '#7a4a34', parede: '#e8ccb0', estilo: e('listrada', 'enxaimel', 'arco', 'dupla') },
  // o Beco das Bancas (a frente na linha 112, o beco de 113 a 118)
  { id: 'beco-azeite', x: 222, frente: 112, w: 6, porta: 2, alto: 1, atras: RUA.TIJOLO, telhado: '#6a7a3a', parede: '#e4d4b4', estilo: e('lajes', 'reboco', 'pano', 'arco'), fechada: 'A loja de azeite está fechada. Pela fresta, o cheiro de azeitona e uma fila de potes com o nome de cada família.' },
  { id: 'beco-sal', x: 228, frente: 112, w: 5, porta: 2, alto: 1, atras: RUA.TIJOLO, telhado: '#9a9488', parede: '#f0ece0', estilo: e('telha', 'faixa', 'grade', 'cortina') },
  { id: 'beco-cestos', x: 233, frente: 112, w: 5, porta: 2, alto: 1, atras: RUA.TIJOLO, telhado: '#8a6a3a', parede: '#dcc8a0', estilo: e('tabuas', 'enxaimel', 'veneziana', 'meia') },
  { id: 'beco-chaves', x: 238, frente: 112, w: 5, porta: 2, alto: 1, atras: RUA.TIJOLO, telhado: '#5a5a64', parede: '#d8d0c0', estilo: e('velha', 'pedra', 'redonda', 'ferro'), fechada: 'Na porta, uma plaquinha: FAZEM-SE CHAVES. Embaixo, menor: "menos a da Lei".' },
  // a Escadinha do Porto (as casas de lado, cada uma com a porta para um patamar) e a casinha da horta
  { id: 'escadinha-barqueira', x: 114, frente: 137, w: 5, porta: 2, atras: RUA.CALCADA, h: 4, alto: 1, telhado: '#3a5a7a', parede: '#e0d8c4', estilo: e('lajes', 'tijolo', 'pano', 'tabuas'), fechada: 'A casa da barqueira está fechada. Na porta, um remo pendurado e um recado: "volto quando a maré deixar".' },
  { id: 'escadinha-meio', x: 114, frente: 143, w: 5, porta: 2, atras: RUA.CALCADA, h: 4, alto: 1, telhado: '#8a4a3a', parede: '#ecdcc0', estilo: e('telha', 'enxaimel', 'dupla', 'arco') },
  { id: 'escadinha-baixo', x: 114, frente: 149, w: 5, porta: 2, atras: RUA.CALCADA, h: 4, alto: 1, telhado: '#5a6a4a', parede: '#d8ccb0', estilo: e('velha', 'cal', 'tabuas', 'ferro') },
  { id: 'horta-casinha', x: 155, frente: 152, w: 6, porta: 2, h: 3, alto: 1, telhado: '#6a5a3a', parede: '#e4d8bc', estilo: e('tabuas', 'reboco', 'redonda', 'cortina'), fechada: 'A casinha das ferramentas da horta. Trancada com um pau atravessado. Lá dentro, enxadas, regadores e um espantalho de folga.' },
  // o Jardim do Lago (as casas de costas para a Via Sacra, com a porta para o jardim)
  { id: 'jardim-poeta', x: 173, frente: 137, w: 7, porta: 3, atras: RUA.PEDRA, telhado: '#7a3a4a', parede: '#f0e4d0', estilo: e('terraco', 'faixa', 'veneziana', 'cortina'), fechada: 'Na porta, um bilhete: "saí para procurar uma rima para Coliseu". Faz três dias, diz a vizinha.' },
  { id: 'jardim-jardineira', x: 180, frente: 137, w: 6, porta: 2, atras: RUA.PEDRA, telhado: '#4a6a3a', parede: '#e8dcc0', estilo: e('listrada', 'pedra', 'pano', 'meia') },
  { id: 'jardim-flautista', x: 186, frente: 137, w: 6, porta: 3, atras: RUA.PEDRA, telhado: '#9a6a3a', parede: '#dcc8a8', estilo: e('lajes', 'enxaimel', 'grade', 'dupla') },
  { id: 'jardim-pintor', x: 201, frente: 137, w: 7, porta: 3, atras: RUA.PEDRA, telhado: '#3a4a6a', parede: '#ece0c8', estilo: e('telha', 'cal', 'arco', 'ferro'), fechada: 'Fechada. Pela janela, um quadro pela metade: o lago do bosque, com três sombras pequenas na beira.' },
  { id: 'jardim-viuva', x: 208, frente: 137, w: 7, porta: 4, atras: RUA.PEDRA, telhado: '#6a4a5a', parede: '#e4d0c0', estilo: e('velha', 'faixa', 'dupla', 'tabuas') },
  // o Pomar das Termas
  { id: 'pomar-pomareiro', x: 205, frente: 177, w: 6, porta: 2, h: 4, alto: 1, telhado: '#8a5a2a', parede: '#e8d4ac', estilo: e('tabuas', 'tijolo', 'pano', 'dupla'), fechada: 'A casa do pomareiro. Fechada, mas tem uma cesta de figos na janela com uma placa: "pega um, deixa uma pergunta".' },
];

/** Monta os recantos no chão. `marca` é a marca dos morros (3 = árvore do mato, que sobe com a montanha). */
export function montarRecantos(rua: Uint8Array, W: number, H: number, marca: Uint8Array): { predios: Predio[]; enfeites: Enfeite[]; coisas: CoisaRoma[] } {
  const em = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
  /** Pinta por cima (só onde ainda é névoa, para não estragar o que já existe). */
  const chao = (x0: number, y0: number, x1: number, y1: number, v: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (em(x, y) && rua[y * W + x] === RUA.FORA) rua[y * W + x] = v;
  };
  /** Pinta mesmo onde já tem alguma coisa (as aberturas no muro que a névoa fazia). */
  const abre = (x0: number, y0: number, x1: number, y1: number, v: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (em(x, y)) rua[y * W + x] = v;
  };
  /** Pinta por cima da névoa e da grama que acabou de ser plantada (os caminhos e os canteiros do jardim). */
  const caminho = (x0: number, y0: number, x1: number, y1: number, v: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (em(x, y) && (rua[y * W + x] === RUA.FORA || rua[y * W + x] === RUA.GRAMA)) rua[y * W + x] = v;
  };
  const um = (x: number, y: number, v: number) => em(x, y) && (rua[y * W + x] = v);
  const enfeites: Enfeite[] = [];
  const coisas: CoisaRoma[] = [];
  const enf = (id: string, tipo: Enfeite['tipo'], x: number, y: number) => {
    enfeites.push({ id: `recanto-${id}`, tipo, x, y });
    if (tipo === 'pinheiro' || tipo === 'cipreste' || tipo === 'lampiao' || tipo === 'vaso' || tipo === 'loureiro' || tipo === 'altar-esquina') um(x, y, RUA.ARVORE);
    else if (tipo === 'banco') for (let k = 0; k < 3; k++) um(x + k, y, RUA.BANCO);
    else if (tipo === 'banca') for (let k = 0; k < 3; k++) um(x + k, y, RUA.BANCA);
    else if (tipo === 'barris') for (let k = 0; k < 2; k++) um(x + k, y, RUA.MOVEL);
    else if (tipo === 'fonte') abre(x, y, x + 1, y + 1, RUA.FONTE);
    else if (tipo === 'bebedouro') abre(x, y, x + 1, y, RUA.FONTE);
    else if (tipo === 'sarcofago' || tipo === 'poco' || tipo === 'anforas-cais' || tipo === 'rede-secando') abre(x, y, x + 1, y, RUA.COLUNA);
    else if (tipo === 'marco' || tipo === 'relogio-sol') um(x, y, RUA.COLUNA);
    else if (tipo === 'pergola') {
      um(x, y, RUA.COLUNA);
      um(x + 4, y, RUA.COLUNA);
    }
  };
  const olhar = (id: string, x: number, y: number, texto: string) => coisas.push({ id: `recanto-${id}`, andar: 'rua', x, y, falas: [{ quem: 'narrador', texto }] });

  // ---------------------------------------------------------------- a Rua dos Ofícios (atrás do Fórum)
  // a rua de calçada, que sai do Largo do Porto, passa atrás do Fórum e chega no Largo da Fonte
  chao(114, 100, 188, 103, RUA.CALCADA);
  chao(114, 104, 122, 106, RUA.CALCADA);
  // os becos que sobem para a Via Lata, entre as casas
  for (const x of [128, 150, 170]) chao(x, 94, x + 1, 99, RUA.CALCADA);
  // na beira da rua, encostado no fundo do Fórum: lampiões, vasos, um banco e o altarzinho da esquina
  enf('oficios-lampiao-1', 'lampiao', 120, 103);
  enf('oficios-vaso-1', 'vaso', 127, 103);
  enf('oficios-banco', 'banco', 134, 103);
  enf('oficios-lampiao-2', 'lampiao', 141, 103);
  enf('oficios-altar', 'altar-esquina', 150, 103);
  enf('oficios-vaso-2', 'vaso', 156, 103);
  enf('oficios-barris', 'barris', 160, 103);
  enf('oficios-lampiao-3', 'lampiao', 168, 103);
  enf('oficios-vaso-3', 'vaso', 176, 103);
  olhar('oficios-placa', 118, 101, 'RUA DOS OFÍCIOS, diz a placa pintada na parede. Aqui moram os que consertam Roma: o cesteiro, o tanoeiro, o vidreiro, a do colchão. De manhã cedo, a rua inteira faz barulho.');
  olhar('oficios-altar', 150, 102, 'O altarzinho da esquina, com uma vela acesa e três flores. Cada oficina deixa uma coisa: hoje tem um pente, um caco de vidro azul e um pedacinho de corda.');

  // ---------------------------------------------------------------- o Largo da Fonte (oeste do Argileto)
  chao(173, 104, 188, 108, RUA.MARMORE);
  chao(173, 109, 211, 113, RUA.MARMORE);
  abre(211, 109, 211, 113, RUA.MARMORE); // abre para o Argileto
  enf('largo-fonte', 'fonte', 195, 110);
  enf('largo-banco-1', 'banco', 189, 113);
  enf('largo-banco-2', 'banco', 199, 113);
  enf('largo-pinheiro-1', 'pinheiro', 175, 105);
  enf('largo-pinheiro-2', 'pinheiro', 186, 105);
  enf('largo-cipreste-1', 'cipreste', 182, 112);
  enf('largo-cipreste-2', 'cipreste', 207, 109);
  enf('largo-lampiao-1', 'lampiao', 190, 109);
  enf('largo-lampiao-2', 'lampiao', 202, 109);
  olhar('largo-fonte', 194, 112, 'A Fonte do Largo, com uma cabeça de leão cuspindo água. Quem desce o Argileto com sede para aqui. No fundo, as moedinhas brilham: dizem que quem joga uma volta para a Baixada.');
  olhar('largo-banco', 190, 112, 'Um banco de pedra virado para a fonte. Gravado no encosto, bem pequeno: "aqui a gente descansa antes de subir".');

  // ---------------------------------------------------------------- o Beco das Bancas (leste do Argileto)
  chao(217, 113, 242, 118, RUA.TERRA);
  chao(217, 119, 222, 120, RUA.TERRA);
  abre(216, 114, 216, 118, RUA.TERRA); // abre para o Argileto estreito
  abre(221, 113, 221, 113, RUA.TERRA); // e para o fim do Argileto largo
  abre(243, 114, 243, 118, RUA.TERRA); // e para a rua do Coliseu
  abre(217, 119, 222, 120, RUA.TERRA); // e para a praça da Via Sacra
  enf('banca-azeitonas', 'banca', 223, 118);
  enf('banca-mel', 'banca', 228, 118);
  enf('banca-cestos', 'banca', 233, 118);
  enf('beco-barris', 'barris', 238, 118);
  enf('beco-lampiao-1', 'lampiao', 227, 113);
  enf('beco-lampiao-2', 'lampiao', 237, 113);
  enf('beco-vaso', 'vaso', 241, 118);
  olhar('beco-placa', 219, 115, 'O Beco das Bancas, entre o Argileto e a rua do Coliseu. Antes era um muro. Agora é o atalho de quem tem pressa e a feira de quem não tem.');

  // ---------------------------------------------------------------- a Escadinha do Porto e a Horta das Vestais
  // sai do Largo do Porto e desce em patamares (as casas de lado, cada uma com a porta para um patamar)
  abre(116, 131, 120, 131, RUA.DEGRAU);
  chao(114, 132, 122, 133, RUA.CALCADA);
  chao(119, 134, 122, 149, RUA.CALCADA);
  chao(114, 138, 122, 139, RUA.CALCADA);
  chao(114, 144, 122, 145, RUA.CALCADA);
  for (const y of [135, 141, 147]) abre(119, y, 122, y, RUA.DEGRAU);
  enf('escadinha-vaso-1', 'vaso', 122, 136);
  enf('escadinha-vaso-2', 'vaso', 122, 142);
  enf('escadinha-lampiao', 'lampiao', 122, 132);
  olhar('escadinha', 120, 133, 'A Escadinha do Porto: degrau, patamar, degrau, patamar. Quem mora aqui sobe e desce o dia inteiro com cesto de peixe na cabeça. Contaram: são cento e doze degraus. Ninguém concorda.');
  // a horta: canteiros de terra, árvores de fruta, o poço, e o caminho que vai até o Clivo e desce para o cais
  chao(114, 150, 162, 152, RUA.GRAMA);
  caminho(114, 153, 163, 153, RUA.PISADO);
  chao(163, 150, 163, 153, RUA.PISADO);
  for (let x = 124; x <= 150; x += 7) caminho(x, 150, x + 4, 152, RUA.TERRA);
  for (let x = 123; x <= 151; x += 7) um(x, 150, RUA.ARVORE);
  abre(115, 154, 117, 155, RUA.PISADO); // desce para o Caminho do Porto
  enf('horta-poco', 'poco', 132, 152);
  enf('horta-banco', 'banco', 145, 152);
  olhar('horta', 128, 153, 'A Horta das Vestais: couve, alho, fava e um canteiro só de manjericão. As sacerdotisas de Vesta mandam regar antes do sol. Um espantalho com capacete de gladiador cuida de tudo.');
  olhar('horta-poco', 134, 153, 'O poço da horta. A corda é nova, o balde é velho. Lá no fundo, a água reflete um pedacinho redondo do céu.');

  // ---------------------------------------------------------------- o Jardim do Lago (entre a Via Sacra e o bosque)
  chao(173, 138, 222, 160, RUA.GRAMA);
  caminho(173, 141, 222, 142, RUA.CASCALHO); // o caminho de leste a oeste
  abre(223, 141, 223, 142, RUA.CASCALHO); // até a praça do Coliseu
  abre(198, 132, 200, 133, RUA.CASCALHO); // a entrada pela Via Sacra
  caminho(198, 134, 200, 160, RUA.CASCALHO); // e o caminho que desce até o lago
  caminho(193, 143, 205, 148, RUA.CASCALHO); // a rodinha da fonte
  chao(192, 134, 197, 137, RUA.GRAMA); // o cantinho atrás do arco
  enf('jardim-cipreste-0', 'cipreste', 194, 135);
  enf('jardim-fonte', 'fonte', 198, 145);
  enf('jardim-banco-1', 'banco', 193, 148);
  enf('jardim-banco-2', 'banco', 203, 148);
  for (const [k, x, y] of [[1, 193, 143], [2, 205, 143], [3, 176, 144], [4, 186, 144], [5, 211, 144], [6, 219, 144], [7, 180, 150], [8, 214, 150], [9, 190, 153], [10, 207, 153]] as const) enf(`jardim-cipreste-${k}`, 'cipreste', x, y);
  for (const [k, x, y] of [[1, 182, 140], [2, 216, 140], [3, 197, 138], [4, 201, 138]] as const) enf(`jardim-lampiao-${k}`, 'lampiao', x, y);
  enf('jardim-loureiro-1', 'loureiro', 177, 154);
  enf('jardim-loureiro-2', 'loureiro', 217, 155);
  enf('jardim-relogio', 'relogio-sol', 186, 147);
  enf('jardim-pergola', 'pergola', 209, 146);
  olhar('jardim-fonte', 199, 147, 'A fonte do Jardim do Lago: uma menina de pedra segurando um peixe que cospe água. A ponta do nariz dela está lisinha. Dizem que dá sorte passar o dedo.');
  olhar('jardim-relogio', 186, 148, 'Um relógio de sol no meio da grama. A sombra marca uma hora que ninguém tem certeza se está certa. Gravado na pedra: "eu só conto as horas de sol".');
  olhar('jardim-pergola', 211, 147, 'Uma pérgola com parreira por cima. Embaixo, sombra fresca e um cheiro de uva. Alguém esqueceu uma tábua de jogo da velha riscada no chão.');

  // ---------------------------------------------------------------- o Pomar das Termas (embaixo do lago)
  chao(183, 168, 222, 182, RUA.GRAMA);
  caminho(215, 176, 222, 188, RUA.PISADO); // o caminho que desce até a rua das Termas
  caminho(186, 176, 222, 177, RUA.PISADO); // e o que atravessa o pomar
  caminho(200, 168, 202, 175, RUA.PISADO); // e o que sobe até o lago
  abre(223, 176, 223, 177, RUA.PISADO); // e sai no caminho da Via Ápia
  abre(216, 188, 219, 188, RUA.PISADO);
  for (let y = 171; y <= 181; y += 3)
    for (let x = 185; x <= 213; x += 3) {
      if (y === 177 || (x >= 199 && x <= 203) || (x >= 204 && x <= 211 && y >= 172 && y <= 177)) continue;
      if (rua[y * W + x] === RUA.GRAMA) rua[y * W + x] = RUA.ARVORE;
    }
  enf('pomar-poco', 'poco', 196, 178);
  enf('pomar-banco', 'banco', 216, 175);
  enf('pomar-bebedouro', 'bebedouro', 219, 181);
  olhar('pomar', 194, 177, 'O Pomar das Termas: figo, romã, maçã e uma amendoeira torta. Os banhistas comem as frutas no caminho de volta. As de cima só os passarinhos alcançam.');
  olhar('pomar-poco', 198, 177, 'O poço do pomar. Escrito na borda, com letra de criança: "uma moeda, um desejo". E embaixo, com outra letra: "duas moedas, dois?".');

  // ---------------------------------------------------------------- em Óstia: o Quintal dos Pescadores e o Pátio das Ânforas
  chao(41, 177, 53, 189, RUA.GRAMA);
  caminho(46, 186, 52, 189, RUA.OSTIA);
  abre(46, 187, 46, 189, RUA.OSTIA); // entra pela rua de Óstia
  caminho(46, 177, 47, 185, RUA.TERRA);
  enf('quintal-rede-1', 'rede-secando', 48, 179);
  enf('quintal-rede-2', 'rede-secando', 48, 183);
  enf('quintal-banco', 'banco', 49, 186);
  enf('quintal-anforas', 'anforas-cais', 44, 186);
  olhar('quintal', 47, 181, 'O Quintal dos Pescadores, entre Óstia e o rio. As redes secam no cavalete, cheirando a sal. Quem conserta rede aqui sabe todas as fofocas do porto.');
  chao(18, 178, 22, 185, RUA.TERRA);
  abre(23, 181, 23, 182, RUA.TERRA); // entra pela rua da margem
  enf('patio-anforas', 'anforas-cais', 19, 179);
  enf('patio-poco', 'poco', 19, 184);
  olhar('patio-anforas', 21, 180, 'O Pátio das Ânforas, atrás do celeiro. Ânforas vazias de pé, esperando o próximo barco. Uma delas tem um bilhete enrolado dentro. Está escrito só: "ainda não".');

  // ---------------------------------------------------------------- perto da Via Ápia: o Pátio dos Ciprestes
  chao(243, 216, 248, 220, RUA.GRAMA);
  abre(244, 220, 247, 220, RUA.PISADO); // entra pela rua dos túmulos
  enf('patio-ciprestes-1', 'cipreste', 243, 217);
  enf('patio-ciprestes-2', 'cipreste', 248, 217);
  enf('patio-sarcofago', 'sarcofago', 245, 217);
  olhar('patio-ciprestes', 246, 219, 'Um patiozinho entre os túmulos, com dois ciprestes e um sarcófago sem nome. As carpideiras param aqui para descansar a voz.');

  // ---------------------------------------------------------------- o Célio: o vinhedo, os ciprestes e as oliveiras
  enf('vinhedo-pergola-1', 'pergola', 254, 168);
  enf('vinhedo-pergola-2', 'pergola', 255, 171);
  enf('ciprestes-sarcofago-1', 'sarcofago', 257, 187);
  enf('ciprestes-sarcofago-2', 'sarcofago', 260, 184);
  // o resto do morro (e a alameda entre o Coliseu e o Ludus) vira oliveiral: árvores que sobem com a montanha
  const vizinhoFeito = (x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (em(x + dx, y + dy) && rua[(y + dy) * W + x + dx] !== RUA.FORA && rua[(y + dy) * W + x + dx] !== RUA.ARVORE) return true;
    return false;
  };
  const oliveiras: number[] = [];
  for (let y = 136; y <= 191; y++) for (let x = 229; x <= 276; x++) if (rua[y * W + x] === RUA.FORA && !vizinhoFeito(x, y)) oliveiras.push(y * W + x);
  for (const k of oliveiras) {
    rua[k] = RUA.ARVORE;
    marca[k] = 3;
  }

  // ---------------------------------------------------------------- as casas
  const predios: Predio[] = CASAS.map((c) => {
    const h = c.h ?? 4;
    const alto = c.alto ?? 2;
    return {
      id: `recanto-${c.id}`,
      nome: 'Casa da cidade',
      x: c.x,
      y: c.frente - h + 1,
      w: c.w,
      h,
      alto,
      tipo: 'fundo' as const,
      jeito: 'cidade' as const,
      telhado: c.telhado,
      parede: c.parede,
      porta: c.x + c.porta,
      estilo: c.estilo,
    };
  });
  predios.forEach((p, i) => {
    abre(p.x, p.y, p.x + p.w - 1, p.y + p.h - 1, RUA.PAREDE);
    // a faixa do telhado: a rua de trás, se a casa encosta numa rua; senão, ninguém passa por trás
    const atras = CASAS[i]!.atras;
    if (atras === undefined) chao(p.x, topoDe(p), p.x + p.w - 1, p.y - 1, RUA.PAREDE);
    else abre(p.x, topoDe(p), p.x + p.w - 1, p.y - 1, atras);
  });
  for (const c of CASAS) if (c.fechada) olhar(`porta-${c.id}`, c.x + c.porta, c.frente, c.fechada);
  return { predios, enfeites, coisas };
}
