import {
  ALTURA, BAIXO, CIMA, FACHADA, LARGURA, RUA, SALA, baseDe, criarGrade, retangulo, topoDe,
  type CoisaRoma, type Enfeite, type Passagem, type PessoaRoma, type Predio, type Roma, type SalaRoma,
} from './romaNova';

/**
 * O FÓRUM E A VIA SACRA (Lote 2 da Roma nova, 03/12/2026). O coração de Roma, do jeito que o Censor
 * deixou: a praça de mármore com a estátua dele no meio (e o mosaico do olho em volta), o palanque de
 * onde a Lei é lida, a Cúria do Senado (com sala própria), a Basílica dos cambistas (dá para entrar e
 * subir no telhado), o Templo da Concórdia, o Templo de Vesta e, por baixo da praça, o porão onde
 * guardam os livros confiscados. Para o leste sai a Via Sacra, com as lojas e o Arco da Resposta Única.
 *
 * Cada prédio, pessoa e coisa tem o seu jeito (o pedido do Lucas). Todas as falas são RASCUNHO.
 */

// ------------------------------------------------------------------ os prédios
const PREDIOS: Predio[] = [
  // a fileira do norte (a frente na linha 58)
  { id: 'concordia', nome: 'Templo da Concórdia', x: 64, y: 49, w: 10, h: 9, alto: 4, tipo: 'pequeno', jeito: 'concordia', telhado: '#5f8a76', parede: '#e8e0cc', porta: 68 },
  { id: 'senado', nome: 'Cúria do Senado', x: 76, y: 48, w: 12, h: 10, alto: 4, tipo: 'grande', jeito: 'senado', telhado: '#8a4a34', parede: '#b0704c', porta: 81, sala: 'senado' },
  { id: 'basilica', nome: 'Basílica Júlia', x: 92, y: 50, w: 20, h: 8, alto: 3, tipo: 'pequeno', jeito: 'basilica', telhado: '#a65a3a', parede: '#e4dccb', porta: 101, andavel: true },
  { id: 'lamparinas', nome: 'Loja das Lamparinas', x: 113, y: 52, w: 6, h: 6, alto: 3, tipo: 'casa', jeito: 'lamparinas', telhado: '#94583a', parede: '#d8bc90' },
  // a fileira do sul (a frente na linha 87)
  { id: 'oleiro', nome: 'Oficina do Oleiro', x: 76, y: 82, w: 7, h: 5, alto: 3, tipo: 'casa', jeito: 'oleiro', telhado: '#b4603a', parede: '#dcc0a0' },
  { id: 'barbeiro', nome: 'Barbearia do Cosme', x: 85, y: 82, w: 7, h: 5, alto: 3, tipo: 'casa', jeito: 'barbeiro', telhado: '#8e5040', parede: '#e6d6b8' },
  { id: 'vesta', nome: 'Templo de Vesta', x: 99, y: 81, w: 6, h: 6, alto: 3, tipo: 'casa', jeito: 'vesta', telhado: '#8a7a5a', parede: '#f0e8d8' },
  { id: 'tecelao', nome: 'Casa do Tecelão', x: 107, y: 82, w: 6, h: 5, alto: 3, tipo: 'casa', jeito: 'tecelao', telhado: '#a44a3a', parede: '#e4d4b4' },
  // a Via Sacra: as lojas do norte (frente na linha 64) e do sul (frente na linha 80)
  { id: 'livreiro', nome: 'Livraria do Hermes (fechada)', x: 120, y: 58, w: 8, h: 6, alto: 3, tipo: 'casa', jeito: 'livreiro', telhado: '#6e5a4a', parede: '#c4b49a' },
  { id: 'perfumista', nome: 'Perfumaria da Selene', x: 130, y: 58, w: 7, h: 6, alto: 3, tipo: 'casa', jeito: 'perfumista', telhado: '#7a4a6a', parede: '#eadcd0' },
  { id: 'vinhos', nome: 'Vinhos da Fúlvia', x: 142, y: 58, w: 8, h: 6, alto: 3, tipo: 'pequeno', jeito: 'vinhos', telhado: '#8a3a32', parede: '#d8b48c', porta: 145 },
  { id: 'bronze', nome: 'Fundição de Bronze', x: 121, y: 75, w: 8, h: 5, alto: 3, tipo: 'casa', jeito: 'bronze', telhado: '#5a4a40', parede: '#a89480' },
  { id: 'escriba', nome: 'Casa dos Escribas', x: 142, y: 75, w: 6, h: 5, alto: 3, tipo: 'casa', jeito: 'escriba', telhado: '#7a6a5a', parede: '#e8e0cc' },
  { id: 'tinturaria', nome: 'Tinturaria', x: 150, y: 75, w: 6, h: 5, alto: 3, tipo: 'casa', jeito: 'tinturaria', telhado: '#9a5a3a', parede: '#d4c0a8' },
];

// ------------------------------------------------------------------ as salas
function salaDoSenado(): SalaRoma {
  // A CÚRIA POR DENTRO: as bancadas dos senadores dos dois lados (vazias), o corredor de mármore com o
  // tapete, a cadeira do Censor lá no fundo e o altar com a estátua da Vitória coberta com um pano.
  const w = 19;
  const h = 13;
  const g = criarGrade(w, h, SALA.NADA);
  retangulo(g, w, 0, 0, w - 1, h - 1, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  retangulo(g, w, 8, 3, 10, h - 2, SALA.TAPETE);
  const moveis: SalaRoma['moveis'] = [{ x: 9, y: 2, tipo: 'cadeira-censor' }, { x: 9, y: 4, tipo: 'altar' }, { x: 2, y: 10, tipo: 'busto' }, { x: 16, y: 10, tipo: 'busto' }];
  for (const y of [4, 6, 8]) for (let x = 2; x <= 6; x++) moveis.push({ x, y, tipo: 'bancada' }, { x: x + 10, y, tipo: 'bancada' });
  for (const m of moveis) g[m.y * w + m.x] = SALA.MOVEL;
  g[(h - 1) * w + 9] = SALA.SAIDA;
  return { id: 'senado', nome: 'Cúria do Senado', estilo: 'senado', w, h, grade: g, entrada: [9, h - 2], moveis };
}

function salaDoPorao(): SalaRoma {
  // O PORÃO DO FÓRUM: abóbada de tijolo, tochas, os caixotes com os livros que o Censor mandou recolher
  // e, no fundo, um túnel tapado com tijolos novos (para o lado do Coliseu). Sai pela escada de baixo.
  const w = 21;
  const h = 12;
  const g = criarGrade(w, h, SALA.NADA);
  retangulo(g, w, 0, 0, w - 1, h - 1, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  const moveis: SalaRoma['moveis'] = [
    { x: 2, y: 3, tipo: 'caixotes' }, { x: 3, y: 3, tipo: 'caixotes' }, { x: 4, y: 3, tipo: 'caixotes' },
    { x: 2, y: 4, tipo: 'caixotes' }, { x: 3, y: 4, tipo: 'caixotes' },
    { x: 14, y: 3, tipo: 'caixotes' }, { x: 15, y: 3, tipo: 'caixotes' }, { x: 16, y: 3, tipo: 'caixotes' },
    { x: 13, y: 8, tipo: 'caixotes' }, { x: 14, y: 8, tipo: 'caixotes' },
    { x: 19, y: 4, tipo: 'tijolos' }, { x: 19, y: 5, tipo: 'tijolos' }, { x: 19, y: 6, tipo: 'tijolos' },
    { x: 5, y: 1, tipo: 'tocha' }, { x: 15, y: 1, tipo: 'tocha' },
  ];
  for (const m of moveis) if (m.tipo !== 'tocha') g[m.y * w + m.x] = SALA.MOVEL;
  return { id: 'porao', nome: 'Porão do Fórum', estilo: 'porao', embaixo: true, w, h, grade: g, entrada: [10, 9], moveis };
}

// ------------------------------------------------------------------ o mapa
/** O Fórum e a Via Sacra (feito uma vez só). */
export function criarRoma(): Roma {
  const W = LARGURA;
  const rua = criarGrade(W, ALTURA, RUA.FORA);
  const telhado = criarGrade(W, ALTURA, CIMA.VAZIO);
  const baixo = criarGrade(W, ALTURA, BAIXO.ROCHA);
  const pronto = { x0: 62, y0: 42, x1: 160, y1: 90 };
  const R = (x0: number, y0: number, x1: number, y1: number, v: number) => retangulo(rua, W, x0, y0, x1, y1, v);

  // o muro em volta, o chão do Fórum e a Via Sacra (as lajes grandes no meio, a calçada dos lados)
  R(pronto.x0, pronto.y0, pronto.x1, pronto.y1, RUA.MURO);
  R(63, 43, 119, 89, RUA.PEDRA);
  R(120, 64, 159, 74, RUA.PEDRA);
  R(113, 65, 159, 71, RUA.BASALTO);
  // o beco de trás das lojas do sul (a frente delas dá para cá)
  R(120, 80, 156, 81, RUA.PEDRA);
  // a praça: um degrau acima da rua, de mármore
  R(74, 59, 112, 79, RUA.DEGRAU);
  R(75, 60, 111, 78, RUA.MARMORE);
  // os jardins: o de oeste (ciprestes) e o de leste (o pinheiro velho)
  R(63, 61, 72, 79, RUA.GRAMA);
  R(114, 77, 119, 89, RUA.GRAMA);

  // a descida para o porão: a escada na praça, com a mureta de mármore em volta (aberta para o sul)
  R(84, 74, 88, 76, RUA.MURETA);
  R(85, 75, 87, 76, RUA.ESCADARIA);

  // os prédios: a base é sólida; o pequeno é oco, com a porta embaixo; o andável tem telhado para pisar
  for (const p of PREDIOS) {
    R(p.x, p.y, p.x + p.w - 1, p.y + p.h - 1, RUA.PAREDE);
    if (p.tipo === 'pequeno') {
      R(p.x + 1, p.y + 1, p.x + p.w - 2, p.y + p.h - 2, RUA.MADEIRA);
      rua[(p.y + p.h - 1) * W + p.porta!] = RUA.MADEIRA;
    }
    if (p.andavel) retangulo(telhado, W, p.x, topoDe(p), p.x + p.w - 1, baseDe(p) - FACHADA - 1, CIMA.TELHA);
  }

  // dentro dos prédios pequenos: cada um com as suas coisas
  const moveis: Roma['moveis'] = [
    // o Templo da Concórdia: a estátua das duas mãos dadas, o altar e as colunas de dentro
    { x: 68, y: 51, tipo: 'estatua-maos' },
    { x: 68, y: 53, tipo: 'altar' },
    { x: 66, y: 52, tipo: 'coluna-interna' },
    { x: 71, y: 52, tipo: 'coluna-interna' },
    { x: 66, y: 55, tipo: 'coluna-interna' },
    { x: 71, y: 55, tipo: 'coluna-interna' },
    // a Basílica: duas fileiras de colunas e as mesas dos cambistas
    ...[95, 99, 103, 107].flatMap((x) => [
      { x, y: 52, tipo: 'coluna-interna' as const },
      { x, y: 55, tipo: 'coluna-interna' as const },
    ]),
    { x: 97, y: 53, tipo: 'mesa-cambio' },
    { x: 105, y: 53, tipo: 'mesa-cambio' },
    { x: 109, y: 53, tipo: 'mesa-cambio' },
    // a loja de vinhos: barris, o balcão, uma mesa e um banco
    { x: 143, y: 59, tipo: 'barril' },
    { x: 144, y: 59, tipo: 'barril' },
    { x: 148, y: 59, tipo: 'barril' },
    { x: 147, y: 60, tipo: 'balcao' },
    { x: 143, y: 61, tipo: 'mesa' },
    { x: 143, y: 62, tipo: 'banco' },
  ];
  for (const m of moveis) rua[m.y * W + m.x] = RUA.MOVEL;

  const enfeites: Enfeite[] = [
    // a praça
    { id: 'estatua', tipo: 'estatua-censor', x: 92, y: 69 },
    { id: 'palanque', tipo: 'palanque', x: 76, y: 66 },
    { id: 'banco-norte-oeste', tipo: 'banco', x: 86, y: 63 },
    { id: 'banco-norte-leste', tipo: 'banco', x: 99, y: 63 },
    { id: 'col-honra-1', tipo: 'coluna', x: 84, y: 60 },
    { id: 'col-honra-2', tipo: 'coluna', x: 102, y: 60 },
    { id: 'col-honra-3', tipo: 'coluna', x: 102, y: 78 },
    { id: 'lampiao-praca-1', tipo: 'lampiao', x: 76, y: 60 },
    { id: 'lampiao-praca-2', tipo: 'lampiao', x: 110, y: 60 },
    { id: 'lampiao-praca-3', tipo: 'lampiao', x: 76, y: 78 },
    { id: 'lampiao-praca-4', tipo: 'lampiao', x: 110, y: 78 },
    // os jardins
    { id: 'cipreste-1', tipo: 'cipreste', x: 65, y: 63 },
    { id: 'cipreste-2', tipo: 'cipreste', x: 65, y: 69 },
    { id: 'cipreste-3', tipo: 'cipreste', x: 70, y: 66 },
    { id: 'cipreste-4', tipo: 'cipreste', x: 70, y: 72 },
    { id: 'cipreste-5', tipo: 'cipreste', x: 65, y: 75 },
    { id: 'pinheiro-oeste', tipo: 'pinheiro', x: 68, y: 79 },
    { id: 'pinheiro-velho', tipo: 'pinheiro', x: 116, y: 83 },
    { id: 'cipreste-leste', tipo: 'cipreste', x: 118, y: 78 },
    // a rua do norte, fechada
    { id: 'entulho-norte', tipo: 'entulho', x: 89, y: 44 },
    { id: 'placa-norte', tipo: 'placa', x: 91, y: 47 },
    // a Via Sacra
    { id: 'lampiao-via-1', tipo: 'lampiao', x: 128, y: 64 },
    { id: 'lampiao-via-2', tipo: 'lampiao', x: 151, y: 64 },
    { id: 'arco-norte', tipo: 'arco-pilar', x: 138, y: 64 },
    { id: 'arco-sul', tipo: 'arco-pilar', x: 138, y: 75 },
    { id: 'arco-viga', tipo: 'arco-viga', x: 138, y: 64, ate: 75 },
    { id: 'carroca', tipo: 'carroca', x: 124, y: 69 },
    { id: 'barris-vinhos', tipo: 'barris', x: 148, y: 64 },
    { id: 'barricada', tipo: 'barricada', x: 157, y: 64 },
    { id: 'placa-via', tipo: 'placa', x: 156, y: 65 },
  ];
  for (const e of enfeites) {
    const t = (x: number, y: number, v: number) => (rua[y * W + x] = v);
    if (e.tipo === 'coluna') t(e.x, e.y, RUA.COLUNA);
    if (e.tipo === 'pinheiro' || e.tipo === 'cipreste' || e.tipo === 'lampiao') t(e.x, e.y, RUA.ARVORE);
    if (e.tipo === 'placa') t(e.x, e.y, RUA.PLACA);
    if (e.tipo === 'banco') R(e.x, e.y, e.x + 1, e.y, RUA.BANCO);
    if (e.tipo === 'barris') R(e.x, e.y, e.x + 1, e.y, RUA.MOVEL);
    if (e.tipo === 'entulho') R(e.x - 1, e.y, e.x + 2, e.y + 1, RUA.ENTULHO);
    if (e.tipo === 'estatua-censor') R(e.x, e.y - 1, e.x + 1, e.y, RUA.COLUNA);
    if (e.tipo === 'palanque') R(e.x, e.y, e.x + 4, e.y + 4, RUA.BANCA);
    if (e.tipo === 'arco-pilar') R(e.x, e.y - 1, e.x + 2, e.y, RUA.COLUNA);
    if (e.tipo === 'carroca') R(e.x, e.y, e.x + 2, e.y, RUA.BANCA);
    if (e.tipo === 'barricada') R(e.x, e.y, e.x, e.y + 10, RUA.ENTULHO);
  }

  const passagens: Passagem[] = [
    { id: 'escada-basilica', tipo: 'escada', a: { andar: 'rua', x: 111, y: 58 }, b: { andar: 'telhado', x: 111, y: 55 } },
    { id: 'descida-porao', tipo: 'descida', a: { andar: 'rua', x: 86, y: 76 }, b: { andar: 'sala:porao', x: 10, y: 10 } },
  ];

  const pessoas: PessoaRoma[] = [
    {
      id: 'galeno', nome: 'Galeno, o arauto', quem: 'arauto', andar: 'rua', pausa: 5200, velocidade: 0.6,
      rota: [[81, 67], [81, 70]],
      falas: [
        { quem: 'arauto', texto: 'Ouçam, ouçam! A Lei da Resposta Única, artigo primeiro: toda pergunta já tem resposta. Artigo segundo: ver o artigo primeiro.', jeito: 'grito' },
        { quem: 'arauto', texto: 'Eu leio a Lei três vezes por dia. Ninguém nunca me perguntou nada. Acho que está funcionando.' },
      ],
    },
    {
      id: 'quinto', nome: 'Quinto, o sacerdote', quem: 'sacerdote', andar: 'rua', pausa: 3800, velocidade: 0.5,
      rota: [[66, 54], [70, 54]],
      falas: [
        { quem: 'sacerdote', texto: 'Este é o Templo da Concórdia. Concórdia quer dizer pensar junto. A estátua tem duas mãos porque precisa de dois.' },
        { quem: 'sacerdote', texto: 'Hoje em dia o povo só vem aqui para fugir da chuva. Eu finjo que é para rezar.', emocao: 'triste' },
      ],
    },
    {
      id: 'apio', nome: 'Ápio, o zelador da Cúria', quem: 'zelador', andar: 'sala:senado', pausa: 2400, velocidade: 0.7,
      rota: [[8, 10], [8, 5], [10, 5], [10, 10]],
      falas: [
        { quem: 'zelador', texto: 'Trezentas cadeiras. Eu limpo todas, toda semana. Ninguém senta desde que a Lei chegou.' },
        { quem: 'zelador', texto: 'A cadeira lá no fundo é do Censor. Ele nunca sentou nela. Mas eu tiro o pó assim mesmo.' },
      ],
    },
    {
      id: 'postumo', nome: 'Póstumo, o guarda da rua do norte', quem: 'guarda', andar: 'rua', pausa: 4600, velocidade: 0.7,
      rota: [[89, 47], [89, 51]],
      falas: [
        { quem: 'guarda', texto: 'Rua fechada. Desabou uma casa lá em cima. Ou foi derrubada. A ordem diz "desabou".' },
        { quem: 'guarda', texto: 'Se alguém perguntar, você não me viu bocejar.' },
      ],
    },
    {
      id: 'lucia', nome: 'Lúcia, a cambista', quem: 'feirante', andar: 'rua', pausa: 3000, velocidade: 0.6,
      rota: [[97, 54], [98, 54]],
      falas: [
        { quem: 'feirante', texto: 'Troco moeda de qualquer canto do império. Menos as com o rosto do Censor: essas pesam mais do que valem.' },
        { quem: 'feirante', texto: 'Tem uma escada no canto de lá fora que sobe para o telhado da Basílica. Tem uma moça que pinta lá em cima.' },
      ],
    },
    {
      id: 'pintora', nome: 'A pintora de estrelas', quem: 'pintora', andar: 'telhado', pausa: 3500, velocidade: 0.8,
      rota: [[96, 49], [101, 50], [106, 49]],
      falas: [
        { quem: 'pintora', texto: 'Daqui de cima dá para ver o olho no chão da praça inteiro. De baixo, ninguém percebe que é um olho.' },
        { quem: 'pintora', texto: 'Eu pinto as estrelas que a Lei mandou apagar. Uma por noite. Já são quarenta e duas.' },
      ],
    },
    {
      id: 'pina', nome: 'Pina', quem: 'crianca', andar: 'rua', pausa: 500, velocidade: 2.2,
      rota: [[89, 66], [96, 66], [96, 72], [89, 72]],
      falas: [
        { quem: 'crianca', texto: 'Eu dou a volta na estátua correndo. Se ela piscar, eu ganho.' },
        { quem: 'crianca', texto: 'Tem uma escada no chão que desce. O guarda lá embaixo tem cara de quem nunca viu o sol.' },
      ],
    },
    {
      id: 'tulio', nome: 'Seu Túlio', quem: 'povo', andar: 'rua', pausa: 9000, velocidade: 0.4,
      rota: [[101, 64], [101, 64]],
      falas: [
        { quem: 'povo', texto: 'Eu sento neste banco desde antes da Lei. O banco é o mesmo. Eu é que fiquei mais quieto.' },
        { quem: 'povo', texto: 'Senta um pouco. O dia passa mais rápido sentado. Ou mais devagar. Depende de quem está do lado.' },
      ],
    },
    {
      id: 'tibulo', nome: 'Tíbulo, o aguadeiro', quem: 'povo', andar: 'rua', pausa: 2200, velocidade: 0.9,
      rota: [[74, 58], [112, 58], [112, 80], [74, 80]],
      falas: [
        { quem: 'povo', texto: 'Água! Fresca de manhã, morna de tarde, fria de noite. A mesma água: eu é que dou voltas.' },
      ],
    },
    {
      id: 'decio', nome: 'Sargento Décio', quem: 'sargento', andar: 'sala:porao', pausa: 4200, velocidade: 0.6,
      rota: [[8, 6], [12, 6]],
      falas: [
        { quem: 'sargento', texto: 'Porão do Fórum. Material recolhido pela Lei. Não toque em nada. E se tocar, não leia.' },
        { quem: 'sargento', texto: 'Três anos aqui embaixo vigiando caixote. Às vezes eu acho que os livros é que estão me vigiando.', emocao: 'pensando' },
      ],
    },
    {
      id: 'bruno', nome: 'Bruno, o capataz', quem: 'capataz', andar: 'rua', pausa: 3200, velocidade: 0.8,
      rota: [[123, 67], [127, 67]],
      falas: [
        { quem: 'capataz', texto: 'Esta carroça leva estátua nova do Censor para cada esquina. Já são onze. A cidade está ficando vigiada de pedra.' },
        { quem: 'capataz', texto: 'O eixo quebrou bem no meio da Via Sacra. Se alguém perguntar, foi o eixo. Não fui eu que serrei.' },
      ],
    },
    {
      id: 'fulvia', nome: 'Dona Fúlvia, a vinheira', quem: 'cozinheiro', andar: 'rua', pausa: 2800, velocidade: 0.7,
      rota: [[147, 61], [148, 61], [146, 62]],
      falas: [
        { quem: 'cozinheiro', texto: 'Vinho de uma uva só, que é o que a Lei permite. Antes eu misturava três. As pessoas conversavam mais.' },
        { quem: 'cozinheiro', texto: 'Entrou e o telhado sumiu? Aqui dentro ninguém repara em nada. Por isso o povo gosta.' },
      ],
    },
    {
      id: 'sexto', nome: 'Sexto, o copista', quem: 'copista', andar: 'rua', pausa: 2600, velocidade: 1,
      rota: [[141, 73], [131, 73], [131, 72], [141, 72]],
      falas: [
        { quem: 'copista', texto: 'Eu copio a Lei. Mil cópias por mês. Se eu errar uma letra, a cópia vai para o fogo. E eu também, quase.' },
        { quem: 'copista', texto: 'O livreiro do outro lado copiava poesia. Agora a livraria tem tábua na porta.', emocao: 'triste' },
      ],
    },
    {
      id: 'flavio', nome: 'Flávio, o guarda da barricada', quem: 'guarda', andar: 'rua', pausa: 5000, velocidade: 0.6,
      rota: [[155, 69], [155, 72]],
      falas: [
        { quem: 'guarda', texto: 'Daqui não passa. Do outro lado é a Subura, e a Subura ainda está sendo construída.' },
        { quem: 'guarda', texto: 'Ordens de cima. Bem de cima. De quem desenha a cidade.' },
      ],
    },
  ];

  const coisas: CoisaRoma[] = [
    { id: 'estatua', andar: 'rua', x: 92, y: 69, falas: [{ quem: 'narrador', texto: 'O Censor de mármore, com a mão estendida como quem diz "pare". Na base: UMA PERGUNTA, UMA RESPOSTA.' }, { quem: 'narrador', texto: 'O mosaico em volta, visto daqui de baixo, parece só um desenho de pedras. Mas tem a forma de um olho.' }] },
    { id: 'palanque', andar: 'rua', x: 78, y: 70, falas: [{ quem: 'narrador', texto: 'O palanque das proclamações. A madeira da frente está riscada de unha: alguém escreveu "POR QUÊ?" bem pequeno.' }] },
    { id: 'placa-norte', andar: 'rua', x: 91, y: 47, falas: [{ quem: 'narrador', texto: 'RUA INTERDITADA POR ORDEM DO CENSOR. Embaixo, a giz: "e o povo que morava aqui?"' }] },
    { id: 'aviso-livreiro', andar: 'rua', x: 123, y: 63, falas: [{ quem: 'narrador', texto: 'Tábuas pregadas na porta da livraria. Um aviso: FECHADA POR VENDER RESPOSTAS DEMAIS.' }] },
    { id: 'censor-bronze', andar: 'rua', x: 124, y: 79, falas: [{ quem: 'narrador', texto: 'Um Censor de bronze pela metade, sem a cabeça. Do lado, onze cabeças iguais esperando a vez.' }] },
    { id: 'inscricao-arco', andar: 'rua', x: 139, y: 64, falas: [{ quem: 'narrador', texto: 'No arco, letras de bronze: ARCO DA RESPOSTA ÚNICA. Por baixo, dá para ver as letras velhas que tiraram: ARCO DA CONCÓRDIA.' }] },
    { id: 'placa-via', andar: 'rua', x: 156, y: 65, falas: [{ quem: 'narrador', texto: 'EM OBRAS. A Subura, o Coliseu e o Ludus chegam nos próximos lotes.' }] },
    { id: 'fogo-vesta', andar: 'rua', x: 101, y: 86, falas: [{ quem: 'narrador', texto: 'Pela porta do Templo de Vesta, dá para ver o fogo que nunca apaga. Ele é bem pequeno agora. Mas ainda está aceso.' }] },
    { id: 'cadeira-censor', andar: 'sala:senado', x: 9, y: 2, falas: [{ quem: 'narrador', texto: 'A cadeira do Censor: alta, de mármore escuro, sem nenhuma marca de uso. Nos braços, dois olhos esculpidos.' }] },
    { id: 'vitoria', andar: 'sala:senado', x: 9, y: 4, falas: [{ quem: 'narrador', texto: 'O altar da Vitória. Jogaram um pano por cima da estátua. Por baixo do pano, dá para ver que ela segura uma pena, não uma espada.' }] },
    { id: 'caixotes', andar: 'sala:porao', x: 3, y: 4, falas: [{ quem: 'narrador', texto: 'Caixotes pregados, cheios de livros. Na tampa: RECOLHIDO. Em um deles, alguém escreveu a lápis a lista do que tem dentro, como quem pretende voltar.' }] },
    { id: 'caderno-livia', andar: 'sala:porao', x: 14, y: 8, falas: [{ quem: 'narrador', texto: 'Por uma fresta, um caderno com a capa queimada na ponta. A letra é redonda e caprichada: a letra da Lívia.' }] },
    { id: 'tunel-tapado', andar: 'sala:porao', x: 19, y: 5, falas: [{ quem: 'narrador', texto: 'Tijolos novos tapando um túnel velho. O ar que passa pelas frestas vem do leste, do lado do Coliseu.' }] },
  ];

  return {
    grades: { rua, telhado, baixo },
    predios: PREDIOS,
    enfeites,
    pessoas,
    coisas,
    passagens,
    salas: { senado: salaDoSenado(), porao: salaDoPorao() },
    moveis,
    descansos: [
      { id: 'banco-norte-oeste', x: 86, y: 63 },
      { id: 'banco-norte-leste', x: 99, y: 63 },
    ],
    inicio: [93, 76],
    pronto,
  };
}

let romaPronta: Roma | null = null;
/** A Roma de agora (criada uma vez só). */
export function romaNova(): Roma {
  romaPronta ??= criarRoma();
  return romaPronta;
}
