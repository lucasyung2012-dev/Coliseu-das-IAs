import type { Visual } from '@/ui/pixel/gente';
import { RUA, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio } from './romaNova';

/**
 * A BEIRA DO RIO E DO MAR GANHA GENTE (14/12/2026, o Lucas: "Todos têm que ficar com 10"; "eles podem ter
 * áreas livres, mas tem que fazer sentido. Sem poluição só para preencher").
 *
 * - O PESQUEIRO virou vila de pescador: a Rua das Redes, com quatro casas de um lado (a remendeira, as iscas,
 *   a cabana do Lino e o abrigo dos barqueiros) e três do outro (o defumadouro da Cássia, a salga e a casa dos
 *   Cardo); o beco de trás leva até a pracinha do trapiche, onde fica a banca do peixe.
 * - A MARGEM VELHA trocou o capim pelas ruas tortas da Roma de antes: a Rua do Poço e o Largo do Poço, o Beco
 *   das Roupas, a Rua do Moinho (com a roda girando no rio), a prainha das lavadeiras, a Pátio da Parreira e
 *   os becos de trás das casas da Rua Velha. Ficou capim só onde faz sentido: a horta do Silvano (que está
 *   plantando de novo) e o campo de baixo, encostado no muro.
 * - ÓSTIA ganhou o armazém do porto (o Hostílio, o mestre do porto), a casa da veleira e a dos mergulhadores,
 *   e gente no cais: os estivadores, a peixeira, o faroleiro e a menina que corre no molhe.
 *
 * Cada casa abre (a planta fica em plantasMargens.ts). Os nomes e as falas são RASCUNHO para o Lucas.
 */

type Ret = (x0: number, y0: number, x1: number, y1: number, v: number) => void;
const e = (teto: string, parede: string, janela: string, porta: string) => ({ teto, parede, janela, porta });
const casa = (id: string, nome: string, x: number, y: number, w: number, h: number, alto: number, porta: number, telhado: string, parede: string, estilo: Predio['estilo']): Predio => ({
  id, nome, x, y, w, h, alto, tipo: 'fundo', jeito: 'cidade', telhado, parede, porta: x + porta, estilo,
});

export const PREDIOS_MARGENS_NOVOS: Predio[] = [
  // ---- o Pesqueiro: a fileira de cima (de frente para a Rua das Redes) e a de baixo (de frente para o beco)
  casa('pesq-remendeira', 'Casa da Marta, a remendeira', 13, 28, 5, 4, 2, 2, '#6a5a48', '#d8ccb0', e('tabuas', 'enxaimel', 'pano', 'cortina')),
  casa('pesq-iscas', 'Casa das Iscas do Bruno', 18, 28, 5, 4, 2, 2, '#7a5a3a', '#c8b890', e('velha', 'cal', 'tabuas', 'meia')),
  casa('pesq-lino', 'Cabana do Lino', 23, 28, 5, 4, 2, 2, '#5a4a3a', '#b8ac90', e('tabuas', 'pedra', 'tabuas', 'tabuas')),
  casa('pesq-barqueiros', 'Abrigo dos Barqueiros', 28, 28, 5, 4, 2, 2, '#6a5040', '#cfc2a4', e('tabuas', 'cal', 'grade', 'tabuas')),
  casa('pesq-defumadouro', 'Defumadouro da Cássia', 13, 36, 7, 4, 1, 3, '#3a3430', '#8a7a68', e('lajes', 'pedra', 'grade', 'ferro')),
  casa('pesq-salga', 'Salga do Peixe', 20, 36, 5, 4, 1, 2, '#9a5a3a', '#d8d0bc', e('telha', 'cal', 'redonda', 'meia')),
  casa('pesq-cardo', 'Casa dos Cardo', 27, 36, 6, 4, 1, 2, '#8a5034', '#d4c4a0', e('velha', 'reboco', 'pano', 'tabuas')),
  // ---- a Margem Velha: a Rua do Poço (em cima, de frente para o largo)
  casa('mv-fiandeira', 'Casa da Rufina, a fiandeira', 6, 97, 6, 5, 2, 2, '#7a4a34', '#cfc0a0', e('velha', 'enxaimel', 'veneziana', 'tabuas')),
  casa('mv-contador', 'Casa do Opímio, o contador de histórias', 12, 97, 5, 5, 2, 2, '#8a5a3a', '#d8c8a8', e('velha', 'tijolo', 'arco', 'cortina')),
  casa('mv-avo-prisca', 'Casa da Avó Prisca', 17, 97, 7, 5, 2, 3, '#a4583a', '#e0c8b0', e('telha', 'faixa', 'veneziana', 'meia')),
  casa('mv-aguadeiro', 'Casa da Clódia, a aguadeira', 17, 104, 7, 4, 1, 3, '#6a6a5a', '#d0d8d4', e('velha', 'cal', 'redonda', 'arco')),
  // a Rua do Moinho e a beira do rio
  casa('mv-familia', 'Casa dos Vário', 28, 98, 8, 5, 2, 4, '#9a5034', '#d8c4a4', e('telha', 'reboco', 'dupla', 'dupla')),
  casa('mv-moinho', 'Moinho do Rio', 41, 102, 5, 4, 1, 2, '#5a4a3a', '#c8b898', e('tabuas', 'pedra', 'redonda', 'tabuas')),
  casa('mv-lavadeiras', 'Casa das Lavadeiras', 36, 106, 5, 4, 1, 2, '#7a7a6a', '#e4dccc', e('listrada', 'cal', 'pano', 'cortina')),
  // a horta e o templo (o lado oeste da Rua Velha)
  casa('mv-hortelao', 'Casa do Silvano, o hortelão', 19, 126, 5, 5, 2, 2, '#6a5a3a', '#c8c09c', e('tabuas', 'enxaimel', 'tabuas', 'meia')),
  casa('mv-parteira', 'Casa da Plácida, a parteira', 6, 150, 6, 4, 2, 2, '#8a5a44', '#e0d4c0', e('velha', 'faixa', 'pano', 'arco')),
  casa('mv-carpintaria', 'Carpintaria do Aulo', 15, 150, 7, 4, 2, 3, '#5a4434', '#b8a080', e('tabuas', 'tijolo', 'grade', 'dupla')),
  // o lado leste da Rua Velha: as casas de ofício, com os becos tortos entre elas
  casa('mv-oleiro', 'Casa do Fusco, o oleiro', 28, 124, 8, 4, 1, 3, '#a4502e', '#c89070', e('telha', 'tijolo', 'tabuas', 'tabuas')),
  casa('mv-cesteira', 'Casa da Víbia, a cesteira', 29, 131, 8, 4, 1, 3, '#8a6a3a', '#d4c494', e('velha', 'pedra', 'pano', 'meia')),
  casa('mv-barbeiro', 'Barbearia do Tôndio', 28, 138, 8, 4, 1, 3, '#4a5a6a', '#dcd0bc', e('listrada', 'reboco', 'arco', 'arco')),
  casa('mv-sapateiro', 'Casa do Crispo, o sapateiro', 28, 148, 8, 4, 1, 3, '#6a4a3a', '#c4ac8c', e('velha', 'reboco', 'grade', 'ferro')),
  casa('mv-tintureira', 'Tinturaria da Ápia', 29, 155, 8, 4, 1, 4, '#7a3a4a', '#c8a8b0', e('terraco', 'cal', 'veneziana', 'cortina')),
  // ---- Óstia: o armazém no cais, a veleira na praia e os mergulhadores na ponta oeste
  casa('ost-armazem', 'Armazém do Porto', 38, 193, 10, 4, 1, 4, '#8a4a2e', '#c8b8a0', e('lajes', 'tijolo', 'grade', 'dupla')),
  casa('ost-veleira', 'Casa da Galla, a veleira', 19, 193, 5, 4, 1, 2, '#4a6a7a', '#e4e0d4', e('terraco', 'cal', 'arco', 'cortina')),
  casa('ost-mergulhadores', 'Casa dos Mergulhadores', 1, 193, 5, 4, 1, 2, '#3a5a6a', '#b8c8c8', e('lajes', 'cal', 'redonda', 'tabuas')),
];

/** Os enfeites que já existiam e mudaram de lugar (as casas novas ficaram em cima deles; o id fica o mesmo). */
export const ENFEITES_MOVIDOS: Record<string, [number, number]> = {
  'poco-margem': [10, 106], // o poço foi para o meio do Largo do Poço
  'pinheiro-margem-1': [15, 108],
  'pinheiro-margem-2': [7, 109],
  'pinheiro-margem-3': [36, 142],
  'pinheiro-margem-4': [22, 166],
  'lampiao-margem-1': [23, 119],
};

/** As rotas das pessoas que já existiam e mudaram (a casa nova ficou no caminho). */
export const ROTAS_MOVIDAS: Record<string, [number, number][]> = {
  tulia: [[29, 119], [35, 119]],
};

export const ENFEITES_MARGENS_NOVOS: Enfeite[] = [
  // ---- o Pesqueiro
  { id: 'rede-pesqueiro-1', tipo: 'rede-secando', x: 13, y: 32 },
  { id: 'rede-pesqueiro-2', tipo: 'rede-secando', x: 46, y: 41 },
  { id: 'banca-peixe-pesqueiro-1', tipo: 'banca', x: 46, y: 33 },
  { id: 'banca-peixe-pesqueiro-2', tipo: 'banca', x: 49, y: 33 },
  { id: 'barco-areia-pesqueiro', tipo: 'barco-rio', x: 50, y: 41 },
  { id: 'altar-netuno-pesqueiro', tipo: 'altar-esquina', x: 45, y: 35 },
  { id: 'lampiao-pesqueiro', tipo: 'lampiao', x: 33, y: 32 },
  { id: 'placa-pesqueiro', tipo: 'placa', x: 33, y: 34 },
  { id: 'varal-pesqueiro', tipo: 'varal', x: 25, y: 37, ate: 27 },
  { id: 'junco-pesqueiro', tipo: 'junco', x: 54, y: 41 },
  // ---- a Margem Velha
  { id: 'roda-moinho', tipo: 'roda-agua', x: 47, y: 103 },
  { id: 'banco-parreira', tipo: 'banco', x: 29, y: 107 },
  { id: 'varal-roupas-1', tipo: 'varal', x: 17, y: 113, ate: 24 },
  { id: 'varal-roupas-2', tipo: 'varal', x: 17, y: 116, ate: 24 },
  { id: 'varal-parteira', tipo: 'varal', x: 12, y: 151, ate: 15 },
  { id: 'varal-lavadeiras-1', tipo: 'varal', x: 36, y: 112, ate: 41 },
  { id: 'varal-lavadeiras-2', tipo: 'varal', x: 38, y: 114, ate: 43 },
  { id: 'varal-tinturaria-1', tipo: 'varal', x: 29, y: 162, ate: 36 },
  { id: 'varal-tinturaria-2', tipo: 'varal', x: 28, y: 164, ate: 37 },
  { id: 'varal-tinturaria-3', tipo: 'varal', x: 29, y: 166, ate: 36 },
  { id: 'carroca-carpintaria', tipo: 'carroca', x: 19, y: 159 },
  { id: 'barco-estaleiro', tipo: 'barco-rio', x: 10, y: 165 },
  { id: 'lampiao-moinho', tipo: 'lampiao', x: 35, y: 103 },
  { id: 'lampiao-becos', tipo: 'lampiao', x: 28, y: 153 },
  // ---- Óstia
  { id: 'barris-armazem', tipo: 'barris', x: 36, y: 197 },
  { id: 'rede-mergulhadores', tipo: 'rede-secando', x: 9, y: 198 },
];

/** O chão novo (os prédios o mapaNovo põe depois, por cima) e o que é sólido nos enfeites novos. */
export function pintarMargensNovas(rua: Uint8Array, W: number, R: Ret, beiraOeste: (y: number) => number) {
  // ---- o Pesqueiro
  R(13, 32, 33, 34, RUA.TERRA); // a Rua das Redes
  R(25, 35, 26, 39, RUA.TERRA); // o beco entre a salga e a casa dos Cardo
  R(13, 40, 44, 41, RUA.TRILHA); // o beco de trás, até a pracinha do trapiche
  // a nesga entre o muro do Tabulário e o Caminho dos Barqueiros ficou fechada pelo beco: vira mato (como a
  // beira verde do rio), não névoa presa no meio da cidade
  for (let y = 43; y <= 56; y++) for (let x = 39; x <= 43; x++) if (rua[y * W + x] === RUA.FORA) rua[y * W + x] = RUA.ARVORE;

  // ---- a Margem Velha, de cima para baixo
  R(28, 95, 35, 95, RUA.TERRA); // o quintal atrás dos Vário
  R(6, 102, 23, 103, RUA.TIJOLO); // a Rua do Poço
  R(6, 104, 16, 109, RUA.SEIXO); // o Largo do Poço
  R(6, 110, 7, 117, RUA.TERRA); // a passagem do lado da casa das redes
  R(17, 108, 23, 117, RUA.TERRA); // o Beco das Roupas
  R(6, 118, 23, 119, RUA.LAJOTA); // a frente da casa das redes
  R(28, 118, 36, 119, RUA.LAJOTA); // a frente do forno
  R(28, 103, 35, 105, RUA.SEIXO); // a frente dos Vário
  R(36, 95, 41, 106, RUA.TIJOLO); // a Rua do Moinho, que desce até o rio
  R(28, 106, 35, 109, RUA.TERRA); // o Pátio da Parreira
  R(35, 110, 44, 115, RUA.SEIXO); // o largo das lavadeiras
  R(35, 116, 36, 117, RUA.TERRA);
  for (let y = 106; y <= 113; y++) for (let x = 41; x < beiraOeste(y); x++) rua[y * W + x] = RUA.SEIXO; // a prainha das lavadeiras
  // a horta e o templo
  R(6, 123, 8, 135, RUA.TERRA);
  R(6, 136, 9, 141, RUA.TERRA);
  R(19, 131, 23, 141, RUA.CACO); // o pátio do templo
  R(6, 142, 23, 143, RUA.LAJOTA); // o adro, na frente da Travessa da Ponte
  // os becos de trás das casas da Rua Velha (tortos: cada casa tem a sua largura)
  R(36, 123, 36, 127, RUA.TERRA);
  R(28, 128, 36, 129, RUA.TERRA);
  R(28, 130, 28, 134, RUA.TERRA);
  R(28, 135, 36, 136, RUA.CACO);
  R(36, 137, 36, 141, RUA.CACO);
  R(28, 142, 36, 143, RUA.LAJOTA);
  // embaixo da Travessa: a parteira e a carpintaria, o estaleiro, os becos
  R(6, 147, 23, 147, RUA.TERRA);
  R(12, 149, 14, 153, RUA.TERRA);
  R(22, 148, 23, 153, RUA.TERRA);
  R(6, 154, 23, 155, RUA.TERRA);
  R(6, 156, 7, 167, RUA.TERRA);
  R(18, 156, 23, 163, RUA.TIJOLO); // o pátio da carpintaria (a carroça das tábuas)
  R(6, 164, 23, 167, RUA.TERRA); // a rampa do estaleiro
  R(36, 147, 36, 151, RUA.TERRA);
  R(28, 152, 36, 153, RUA.TIJOLO);
  R(28, 154, 28, 158, RUA.TERRA);
  R(28, 159, 36, 167, RUA.TERRA); // o pátio dos panos da tinturaria
  R(28, 171, 36, 176, RUA.TERRA); // o campinho das crianças

  // ---- o que é sólido nos enfeites novos (o pinheiro, o lampião, o banco, a rede e o poço o mapaNovo faz)
  for (const k of ENFEITES_MARGENS_NOVOS) {
    const larg = k.tipo === 'banca' || k.tipo === 'carroca' || k.tipo === 'barco-rio' ? 3 : k.tipo === 'barris' ? 2 : k.tipo === 'altar-esquina' || k.tipo === 'placa' ? 1 : 0;
    const v = k.tipo === 'banca' || k.tipo === 'carroca' ? RUA.BANCA : k.tipo === 'altar-esquina' ? RUA.COLUNA : k.tipo === 'placa' ? RUA.PLACA : RUA.MOVEL;
    for (let dx = 0; dx < larg; dx++) rua[k.y * W + k.x + dx] = v;
  }
}

// ================================================================ as pessoas
const V = (corpo: Visual['corpo'], cabelo: Visual['cabelo'], rosto: Visual['rosto'], roupa: Visual['roupa'], carrega: Visual['carrega'], pele: string, corCabelo: string, corRoupa: string, corDetalhe: string, corCoisa: string): Visual => ({
  corpo, cabelo, rosto, roupa, carrega, pele, corCabelo, corRoupa, corDetalhe, corCoisa,
});
const p = (id: string, nome: string, quem: PessoaRoma['quem'], rota: [number, number][], visual: Visual, falas: string[], pausa = 4000, velocidade = 0.4): PessoaRoma => ({
  id, nome, quem, andar: 'rua', pausa, velocidade, rota, visual, falas: falas.map((texto) => ({ quem, texto })),
});

export const PESSOAS_MARGENS_NOVAS: PessoaRoma[] = [
  // ---- o Pesqueiro
  p('marta', 'Marta, a remendeira', 'povo', [[14, 33], [19, 33]], V('velha', 'coque', 'rugas', 'remendada', 'tesoura', '#c8946a', '#c8c0b0', '#6a5a4a', '#d8ccb0', '#a8a8b0'), [
    'Rede rasgada é rede que trabalhou. Rede inteira é rede de quem não pesca.',
    'O Lino perdeu três páginas no rio esta semana. Fala com ele: ele não pede ajuda para ninguém, mas aceita.',
  ], 6000, 0.3),
  p('bruno', 'Bruno, o das iscas', 'feirante', [[46, 34], [51, 34]], V('gordo', 'careca', 'barba', 'avental', 'balde', '#d8a47a', '#5a3a24', '#7a6a4a', '#c8b890', '#8a7a5a'), [
    'Peixe fresco do Pesqueiro! Pescado hoje, de manhãzinha, calado, do jeito que o Lino ensina.',
    'Isca boa! Minhoca gorda, camarão vivo. Se o peixe não morder, a culpa é do pescador.',
  ]),
  p('cassia', 'Cássia, a do defumadouro', 'povo', [[14, 40], [20, 41]], V('velha', 'lenco', 'sardas', 'tunica', 'peixe', '#b8845a', '#3a5a4a', '#5a4a3a', '#8a7a68', '#c8a050'), [
    'Fumaça devagar, peixe dourado. Três dias no forno. Quem tem pressa compra peixe cru.',
    'Meu peixe seco vai de barco até Óstia e de lá para o mar inteiro. Eu nunca vi o mar. O peixe já viu por mim.',
  ], 5000, 0.3),
  p('pipo', 'Pipo, o neto da Marta', 'crianca', [[25, 34], [25, 40], [36, 40], [25, 40]], V('crianca', 'cacheado', 'sardas', 'tunica-curta', 'remo', '#d8a07a', '#6a3a1a', '#4a7a9a', '#e8e0d0', '#8a6a44'), [
    'Eu já sei remar! Só não sei parar. O Lino diz que isso vem depois.',
    'Sabe o que tem na cabana do Lino, lá em cima? Página de livro secando no varal. Parece roupa de gente pequena.',
  ], 2500, 0.8),
  p('tercio', 'Tércio, o salgador', 'povo', [[21, 32], [26, 32]], V('homem', 'gorro', 'bigode', 'avental', 'jarro', '#c08a5a', '#3a2a1a', '#d8d0bc', '#6a5a44', '#b06a3a'), [
    'Uma camada de peixe, uma de sal, uma de peixe... Pronto. Perdi a conta. Começo de novo.',
    'Esse pote é garum, o molho de peixe. Vai para Roma inteira. Até o Palatino come e nem sabe de onde vem.',
  ]),
  // ---- a Margem Velha
  p('gesia', 'Gésia, a lavadeira', 'povo', [[44, 108], [47, 109]], V('mulher', 'lenco', 'liso', 'vestido', 'cesto', '#d8a882', '#7a3a2a', '#5a7a9a', '#e4dccc', '#c8a870'), [
    'Roupa clara de um lado, escura do outro. Quem mistura não sabe lavar e não sabe viver.',
    'A água daqui de baixo do moinho é a melhor do rio. A roda bate e a sujeira vai embora sozinha.',
  ], 5000, 0.3),
  p('fabia', 'Fábia, a outra lavadeira', 'povo', [[43, 111], [48, 111]], V('mulher', 'trancas', 'sardas', 'avental', 'balde', '#e0b48c', '#c87a3a', '#8a5a7a', '#e4dccc', '#8a8a92'), [
    'A Gésia é minha irmã. Ela manda, eu lavo. Quando ela não está olhando, eu canto.',
    'Achei um botão de bronze num bolso hoje. Tem uma estrela. Guardo até o dono perguntar. Ninguém nunca pergunta.',
  ]),
  p('ceto', 'Ceto, o moleiro', 'povo', [[42, 106], [46, 106]], V('gordo', 'gorro', 'barba', 'tunica', 'bolsa', '#e0b08a', '#e8e4dc', '#d8d0c0', '#8a7a5a', '#e8e0cc'), [
    'Escuta a roda? Enquanto ela bate, tem pão na Margem. Se ela para, eu acordo, nem que seja de madrugada.',
    'O rio empurra a roda, a roda gira a mó, a mó faz a farinha, a Túlia faz o pão. E o rio nem cobra.',
  ], 5000, 0.35),
  p('aulo', 'Aulo, o carpinteiro', 'povo', [[19, 155], [23, 155]], V('homem', 'curto', 'barba', 'remendada', 'serrote', '#b8845a', '#4a3020', '#6a5a44', '#b8a080', '#9a9aa0'), [
    'Madeira de barco velho. Vira mesa, vira porta, vira banco. Mas sempre balança um pouquinho, de saudade do rio.',
    'Faço uma pá nova para a roda do moinho todo mês. O rio come uma pá por mês. É o preço da farinha.',
  ]),
  p('clodia', 'Clódia, a aguadeira', 'povo', [[8, 107], [13, 108]], V('mulher', 'coque', 'liso', 'tunica', 'jarro', '#c89870', '#2a1a10', '#4a7a8a', '#d0d8d4', '#c87a4a'), [
    'Água do poço do largo! Levo na porta de quem não pode buscar: a Avó Prisca, a parteira, o Opímio.',
    'Esse poço é mais velho que a Lei. A água vem de baixo do morro, fria, e nunca secou. Nem no verão da horta.',
  ], 4500, 0.35),
  p('silvano', 'Silvano, o hortelão', 'povo', [[9, 126], [17, 126]], V('velho', 'chapeu', 'barba-branca', 'tunica-curta', 'ervas', '#b07a50', '#e8e0d0', '#6a7a4a', '#c8c09c', '#5a8a3a'), [
    'A horta morreu num verão seco. Agora estou plantando de novo, canteiro por canteiro. Couve primeiro: couve não desiste.',
    'Cada canteiro tem o nome de quem plantou. Quando a couve nascer, cada um colhe o seu.',
  ], 6000, 0.3),
  p('prisca', 'Avó Prisca', 'povo', [[18, 103], [22, 103]], V('velha', 'comprido', 'rugas', 'manto', 'cajado', '#d8b090', '#f0ece4', '#7a5a7a', '#e0c8b0', '#8a6a44'), [
    'Noventa e quatro anos. Lembro de quando o Coliseu era um buraco cheio de água e a gente nadava lá.',
    'E você, já perguntou alguma coisa hoje? Pergunta, menino. Pergunta que a cabeça não enferruja.',
  ], 8000, 0.2),
  p('opimio', 'Opímio, o contador de histórias', 'povo', [[30, 108], [33, 108]], V('velho', 'careca', 'barba-branca', 'manto', 'pergaminho', '#c8946a', '#d8d8d0', '#4a5a7a', '#d8c8a8', '#e8dcc0'), [
    'Senta aqui no banco da parreira. De noite eu conto da Roma de antes, quando todo mundo podia perguntar o que quisesse.',
    'Tem uma história que a Lei mandou recolher: "O peixe que perguntava". Eu sei de cor. Ninguém recolhe o que está na cabeça.',
  ], 7000, 0.25),
  p('dino', 'Dino, o menino da rua de baixo', 'crianca', [[29, 173], [35, 173]], V('crianca', 'curto', 'sardas', 'remendada', 'tabua', '#c88a5a', '#3a2414', '#8a6a48', '#e8e0d0', '#a07a50'), [
    'O Aulo está fazendo um banquinho para mim! Ele diz que é para eu parar de sentar nas tábuas dele.',
    'Tem um mapa do tesouro com um X embaixo da roda do moinho. A gente procura faz dois verões.',
  ], 2500, 0.9),
  p('nena', 'Nena, a menor dos Vário', 'crianca', [[30, 175], [34, 171]], V('crianca', 'trancas', 'liso', 'vestido', 'flores', '#e8c09a', '#a85a2a', '#e8c84a', '#f0e8d8', '#e07a9a'), [
    'Minha boneca se chama Pergunta. De noite ela pergunta baixinho, para a Lei não ouvir.',
    'Somos cinco irmãos. A casa tem nove lugares na mesa e alguém sempre come de pé. Hoje fui eu.',
  ], 2500, 0.85),
  p('placida', 'Plácida, a parteira', 'povo', [[7, 155], [11, 155]], V('mulher', 'lenco', 'rugas', 'manto', 'ervas', '#b88460', '#e8e4dc', '#6a8a6a', '#e0d4c0', '#7aa04a'), [
    'Metade das crianças da Margem nasceu na minha mão. A outra metade nasceu antes de eu chegar, de tão apressada.',
    'Quando o bebê nasce, eu toco o sininho. A Margem inteira para e escuta. É o som mais bonito de Roma.',
  ], 5000, 0.35),
  p('tondio', 'Tôndio, o barbeiro', 'povo', [[29, 142], [34, 142]], V('homem', 'rabo', 'bigode', 'tunica', 'tesoura', '#d0a07a', '#c84a2a', '#e8e4d8', '#3a6a8a', '#c8c8d0'), [
    'Cabelo e conversa, um só preço. Quem senta na minha cadeira conta tudo. Eu escuto e não espalho. Quase nada.',
    'Esta é a Travessa da Ponte. Quem vem do Trastevere passa aqui primeiro, e eu sei antes de todo mundo.',
  ]),
  p('apia', 'Ápia, a tintureira', 'povo', [[30, 163], [35, 165]], V('mulher', 'capuz', 'sardas', 'avental', 'pincel', '#c89068', '#3a2a4a', '#6a3a7a', '#c8a8b0', '#3a6ab4'), [
    'Minhas mãos são azuis até o cotovelo. No inverno não preciso de luva: já são de outra cor.',
    'Roxo é a cor mais cara de Roma. Vem de um caracol do mar. Só tinjo roxo com o pagamento na mesa.',
  ], 5000, 0.35),
  // ---- Óstia
  p('aurelio', 'Aurélio, o faroleiro', 'povo', [[32, 197], [36, 198]], V('velho', 'gorro', 'barba', 'manto', 'lanterna', '#b07a50', '#8a8a8a', '#3a4a5a', '#e4e0d4', '#e8b83a'), [
    'O fogo do farol nunca apaga. Faz trinta anos que eu durmo de dia e trabalho de noite. O sol e eu somos colegas de turno.',
    'Minha neta sobe a escada do farol todo dia. Diz que lá de cima dá para ver onde o mapa acaba.',
  ], 6000, 0.3),
  p('perola', 'Pérola, a filha do mergulhador', 'crianca', [[17, 211], [17, 222]], V('crianca', 'rabo', 'sardas', 'tunica-curta', 'concha', '#a87048', '#1a1a22', '#3a8a9a', '#e8e0d0', '#f0c8b0'), [
    'Eu prendo a respiração até cem! Bom, até doze. Mas doze bem devagar dá cem.',
    'Meu pai acha coisas no fundo do porto. Ontem achou uma cabeça de estátua sem nariz. Chamou de "o Senador".',
  ], 2500, 0.8),
  p('estivador-ostia-1', 'Bálbio, o estivador', 'povo', [[34, 198], [46, 198]], V('gordo', 'curto', 'barba', 'tunica-curta', 'tabua', '#9a6a44', '#2a1a10', '#8a6a4a', '#d8c8a8', '#8a6a44'), [
    'Navio chegou de noite: trigo do Egito. Tudo para o armazém antes do sol esquentar.',
    'Da balança do Hostílio não escapa nada. Nem um grão. Nem um gole de vinho. Bom, quase nenhum gole.',
  ], 2500, 0.55),
  p('estivador-ostia-2', 'Rufo, o estivador novo', 'povo', [[41, 199], [41, 203]], V('magro', 'curto', 'liso', 'tunica-curta', 'bolsa', '#d8a882', '#8a5a2a', '#5a6a4a', '#e8e0d0', '#b89a6a'), [
    'Primeira semana no porto. Já carreguei mais ânfora do que comi pão a vida inteira.',
    'Dizem que tem caixa que sobe o rio sem selo da Lei. Eu não vi nada. Ninguém vê nada aqui.',
  ], 3000, 0.6),
  p('peixeira-ostia', 'Dona Mércia, a peixeira', 'feirante', [[35, 205], [39, 205]], V('gordo', 'lenco', 'rugas', 'avental', 'peixe', '#c88a5a', '#2a4a7a', '#e8e0cc', '#3a6a8a', '#9ab0b8'), [
    'Peixe do mar! Polvo, sardinha, atum! O do rio é bom, mas o do mar tem gosto de viagem.',
    'O Nereu fica aqui de olho no horizonte, esperando o navio dele. Eu dou uma sardinha por dia para ele não desanimar.',
  ]),
  p('galla', 'Galla, a veleira', 'povo', [[20, 198], [23, 198]], V('mulher', 'comprido', 'liso', 'tunica', 'tesoura', '#e0b890', '#3a2414', '#4a6a7a', '#e4e0d4', '#d8d0c0'), [
    'Vela remendada é vela que viu tempestade e voltou. Os capitães pagam mais por ela.',
    'Meu pai foi até o Egito com uma vela que a minha avó costurou. Eu guardo um pedaço dela.',
  ]),
  p('delfo', 'Delfo, o mergulhador', 'povo', [[3, 197], [9, 197]], V('magro', 'cacheado', 'cicatriz', 'tunica-curta', 'rede', '#9a6a44', '#1a1a1a', '#3a5a6a', '#b8c8c8', '#a89870'), [
    'Desço agarrado numa pedra até o fundo do porto. Lá embaixo é quieto. Nenhuma Lei chega lá.',
    'O que cai dos navios, o mar devolve para mim: moeda grega, anel, colher. Uma vez, um livro inteiro, fechado com cera.',
  ]),
];

// ================================================================ as coisas
const c = (id: string, x: number, y: number, ...falas: string[]): CoisaRoma => ({ id, andar: 'rua', x, y, falas: falas.map((texto) => ({ quem: 'narrador' as const, texto })) });

export const COISAS_MARGENS_NOVAS: CoisaRoma[] = [
  // ---- o Pesqueiro
  c('placa-pesqueiro', 34, 33, 'Uma tábua pregada num poste: O PESQUEIRO. PEIXE, ISCA, REDE E SILÊNCIO. Embaixo, mais novo: "fale baixo: o peixe escuta".'),
  c('banca-pesqueiro', 48, 34, 'A banca do peixe do Pesqueiro: tainha, enguia, barbo. Cada peixe em cima de uma folha de figueira. O Bruno diz que a folha deixa o peixe mais calmo.'),
  c('altar-netuno', 46, 35, 'Um altarzinho de Netuno, o deus da água, com uma lamparina e um peixinho de barro. Quem sai para pescar deixa uma escama aqui. Quem volta sem nada deixa duas.'),
  c('tarefa-pagina-juncos', 53, 41, 'No meio dos juncos da beira, alguma coisa branca presa entre os talos. Parece papel, todo molhado.'),
  // ---- a Margem Velha
  c('largo-do-poco', 12, 106, 'O Largo do Poço. O poço tem a boca gasta de tanta corda. Na pedra, riscos de criança: alturas, nomes e uma pergunta que ninguém respondeu: "Onde o rio dorme?".'),
  c('roda-do-moinho', 46, 104, 'A roda do moinho, girando com o rio. Cada pá tem uma cor: o Aulo pinta uma nova por mês. As crianças contam as voltas e sempre perdem a conta na mesma pá, a vermelha.'),
  c('tarefa-pagina-moinho', 46, 102, 'Embaixo da roda do moinho, na espuma, alguma coisa branca enroscada numa pá. Toda vez que a roda gira, ela aparece e some.'),
  c('prainha-lavadeiras', 45, 112, 'A prainha das lavadeiras: pedras lisas na beira do rio, cada uma com o seu dono. Na pedra maior, gravado fundo: GÉSIA E FÁBIA. E, menor, embaixo: "e a mãe".'),
  c('patio-parreira', 32, 106, 'O Pátio da Parreira, atrás do forno. Uma parreira velha faz sombra no banco. De noite, o Opímio senta aqui e as crianças da Margem vêm ouvir as histórias.'),
  c('rampa-estaleiro', 13, 166, 'A rampa do estaleiro: o barco pronto desce por aqui até o rio, em cima de toras redondas. Quando um barco desce, a Margem inteira vem ver e ajuda a empurrar.'),
  c('patio-panos', 33, 160, 'Os panos da Ápia secando: vermelho, amarelo, azul, verde. Quando venta, a Margem parece festa. Um pano roxo, só um, fica num varal separado, longe das crianças.'),
  // ---- Óstia
  c('tarefa-pagina-molhe', 12, 225, 'Nas pedras do molhe, entre as cracas, uma folha de papel grudada, quase seca de sol. A onda vem e quase leva.'),
  c('porta-armazem', 44, 198, 'A porta do armazém do porto, larga como duas carroças. Em cima, pintado: HÓRREO DE ÓSTIA. TUDO QUE ENTRA, PASSA PELA BALANÇA.'),
];
