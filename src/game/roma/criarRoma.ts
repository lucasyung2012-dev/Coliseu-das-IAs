import { ligarPortasDeFora } from './portasDosFundos';
import { abrir, coisasDeDentro, descansosDeDentro, moveisDeDentro } from './interiores';
import { comRotinas } from './rotinas';
import { VISUAIS } from './visuais';
import { COLISEU, coisasDoColiseu, enfeitesDoColiseu, montarColiseu, passagensDoColiseu, pessoasDoColiseu, salaDaArena, salaDaForja, salaDasCelas } from './coliseu';
import { COISAS_OSTIA, COISAS_TIBRE, ENFEITES_TIBRE, PASSAGENS_TIBRE, PESSOAS_OSTIA, PESSOAS_TIBRE, TIBRE, enfeiteDoTibre, montarTibre, salaDeOstia } from './tibre';
import { AQUEDUTO, COISAS_AQUEDUTO, ENFEITES_AQUEDUTO, PESSOAS_AQUEDUTO, enfeiteDoAqueduto, montarAqueduto } from './aqueduto';
import { COISAS_OBSERVATORIO, ENFEITES_OBSERVATORIO, OBSERVATORIO, PESSOAS_OBSERVATORIO, enfeiteDoObservatorio, montarObservatorio } from './observatorio';
import { CAMPO_MARTE, COISAS_CAMPO, ENFEITES_CAMPO, PESSOAS_CAMPO, enfeiteDoCampo, montarCampoMarte } from './campoMarte';
import { COISAS_FUNDAS, PASSAGENS_FUNDAS, salaDoNinho, salaDoOssario, salaDoTunelDosGladiadores } from './catacumbasFundas';
import { COISAS_APIA, ENFEITES_APIA, PASSAGENS_APIA, PESSOAS_APIA, VIA_APIA, enfeiteDaApia, montarViaApia, salaDasCatacumbas } from './viaApia';
import { TERMAS, COISAS_TERMAS, ENFEITES_TERMAS, PESSOAS_TERMAS, montarTermas } from './termas';
import { COISAS_PALATINO, ENFEITES_PALATINO, PALATINO, PASSAGENS_PALATINO, PESSOAS_PALATINO, montarPalatino, salaDoOraculo } from './palatino';
import { comPlantas } from './plantas';
import { comObjetosDaHistoria } from './objetosDaHistoria';
import { PLANTAS } from './plantasDaCidade';
import { salaDoFogoDoFarol, salaDoMeioDoFarol } from './farol';
import { COISAS_CAMINHOS, OBSTACULOS, PASSAGENS_CAMINHOS, montarCaminhos } from './caminhos';
import { montarEscondidos } from './escondidos';
import { abrirCaisDoCampo, coisasDoBarco, enfeitesDoBarco } from './barco';
import { ALTURA_ANTES, LARGURA_ANTES } from './blocos';
import { montarMapaNovo } from './mapaNovo';
import { SUBURA, coisasDaSubura, enfeitesDaSubura, moveisDaSubura, montarSubura, passagensDaSubura, pessoasDaSubura, salaDoCofre } from './subura';
import {
  BAIXO, CIMA, FACHADA, RUA, SALA, baseDe, criarGrade, retangulo, topoDe,
  type CoisaRoma, type Enfeite, type Passagem, type PessoaRoma, type Predio, type Roma, type SalaRoma,
} from './romaNova';

/**
 * O FÓRUM E A VIA SACRA (Lote 2 da Roma nova, 03/12/2026; arrumado em 04/12 com o que o Lucas achou
 * testando). O coração de Roma, do jeito que o Censor deixou:
 * - a praça de mármore com a estátua dele no meio (e o mosaico do olho em volta), o palanque, os bancos
 *   e a feira;
 * - a Cúria do Senado (sala própria), a Basílica dos cambistas (dá para entrar e subir no telhado pela
 *   escada) e o Templo da Concórdia (dá para entrar);
 * - o Jardim de Vesta, com cerca viva e portão, e o templo redondo do fogo que nunca apaga;
 * - por baixo da praça, o porão com os livros confiscados;
 * - para o leste, a Via Sacra, com as lojas e o Arco da Resposta Única.
 *
 * O arrumado de 04/12: tudo mais junto e cheio de coisas (nada de espaço vazio); ninguém passa por trás
 * dos prédios (parecia que subia no telhado); toda porta é uma porta de verdade (ENTRAR ou trancada); o
 * jardim só abre pelo portão. Cada prédio, pessoa e coisa tem o seu jeito. Todas as falas são RASCUNHO.
 */

// ------------------------------------------------------------------ os prédios
const PREDIOS: Predio[] = [
  // a fileira do norte, colada no muro (a frente na linha 58)
  { id: 'concordia', nome: 'Templo da Concórdia', x: 68, y: 49, w: 10, h: 9, alto: 4, tipo: 'pequeno', jeito: 'concordia', telhado: '#5f8a76', parede: '#e8e0cc', porta: 72 },
  { id: 'senado', nome: 'Cúria do Senado', x: 78, y: 48, w: 12, h: 10, alto: 3, tipo: 'grande', jeito: 'senado', telhado: '#8a4a34', parede: '#b0704c', porta: 83, sala: 'senado' },
  { id: 'basilica', nome: 'Basílica Júlia', x: 90, y: 50, w: 20, h: 8, alto: 5, tipo: 'pequeno', jeito: 'basilica', telhado: '#a65a3a', parede: '#e4dccb', porta: 99, andavel: true },
  {
    id: 'lamparinas', nome: 'Loja das Lamparinas', x: 110, y: 48, w: 6, h: 10, alto: 3, tipo: 'casa', jeito: 'lamparinas', telhado: '#94583a', parede: '#d8bc90', porta: 112,
    fechada: 'Fechada. Um bilhete na porta: "Fui buscar óleo. Se escurecer antes de eu voltar, as lanternas acendem sozinhas. Não pergunte como."',
  },
  // o Jardim de Vesta (a frente dá para dentro do jardim)
  { id: 'vesta', nome: 'Templo de Vesta', x: 96, y: 81, w: 6, h: 5, alto: 2, tipo: 'casa', jeito: 'vesta', telhado: '#8a7a5a', parede: '#f0e8d8', porta: 98 },
  // a Via Sacra: as lojas do lado norte, uma colada na outra (a frente na linha 64)
  { id: 'livreiro', nome: 'Livraria do Hermes (fechada)', x: 116, y: 58, w: 7, h: 6, alto: 3, tipo: 'casa', jeito: 'livreiro', telhado: '#6e5a4a', parede: '#c4b49a', porta: 119,
    fechada: 'Tábuas pregadas na porta da livraria. Um aviso: FECHADA POR VENDER RESPOSTAS DEMAIS.' },
  {
    id: 'perfumista', nome: 'Perfumaria da Selene', x: 123, y: 58, w: 7, h: 6, alto: 3, tipo: 'casa', jeito: 'perfumista', telhado: '#7a4a6a', parede: '#eadcd0', porta: 126,
    fechada: 'Trancada. Pela fresta sai um cheiro de jasmim tão forte que dá vontade de espirrar.',
  },
  { id: 'vinhos', nome: 'Vinhos da Fúlvia', x: 130, y: 58, w: 8, h: 6, alto: 3, tipo: 'pequeno', jeito: 'vinhos', telhado: '#8a3a32', parede: '#d8b48c', porta: 133 },
  { id: 'bronze', nome: 'Fundição de Bronze', x: 141, y: 58, w: 6, h: 6, alto: 3, tipo: 'casa', jeito: 'bronze', telhado: '#5a4a40', parede: '#a89480', porta: 143 },
  {
    id: 'escriba', nome: 'Casa dos Escribas', x: 147, y: 58, w: 5, h: 6, alto: 3, tipo: 'casa', jeito: 'escriba', telhado: '#7a6a5a', parede: '#e8e0cc', porta: 149,
    fechada: 'Lá dentro, o barulho de cem penas raspando ao mesmo tempo. Um escravo abre a portinhola: "Só com hora marcada. A próxima é daqui a três anos."',
  },
  {
    id: 'tinturaria', nome: 'Tinturaria', x: 152, y: 58, w: 5, h: 6, alto: 3, tipo: 'casa', jeito: 'tinturaria', telhado: '#9a5a3a', parede: '#d4c0a8', porta: 154,
    fechada: 'A porta está manchada de todas as cores. Na maçaneta, um aviso: "Hoje só tingimos de cinza. Ordem da Lei."',
  },
];

/**
 * OS CÔMODOS (04/12/2026, o Lucas: "os interiores tudo quadrado e do mesmo tamanho"): nos prédios
 * abertos maiores, uma parede de dentro separa a frente do fundo, com uma passagem. Só fica se nada
 * fica preso (todo chão e todo móvel continuam alcançáveis da porta); senão, o prédio fica inteiro.
 */
function dividirComodos(rua: Uint8Array | number[], W: number, moveis: Roma['moveis'], coisas: { x: number; y: number }[]) {
  const ocupado = new Set([...moveis, ...coisas].map((m) => m.y * W + m.x));
  for (const p of TODOS) {
    if (p.divisoria) {
      // já foi decidida (a cidade é montada de novo a cada vez): só põe a parede de volta
      const d = p.divisoria;
      if (d.deitada) for (let x = d.de; x <= d.ate; x++) if (x !== d.vao) rua[d.x * W + x] = RUA.PAREDE;
      else for (let y = d.de; y <= d.ate; y++) if (y !== d.vao) rua[y * W + d.x] = RUA.PAREDE;
      continue;
    }
    if (p.tipo !== 'pequeno' || p.porta === undefined || p.inteiro) continue;
    const iw = p.w - 2;
    const ih = p.h - 2;
    if (iw > 16) continue;
    if (iw < 7 || ih < 4) {
      if (iw >= 4 && ih >= 5) deitada(rua, W, p, ocupado);
      continue;
    }
    const y0 = p.y + 1;
    const y1 = p.y + p.h - 2;
    // a coluna: perto do meio, longe da porta, sem nada em cima
    const meio = p.x + 1 + Math.floor(iw / 2);
    const colunas = [0, 1, -1, 2, -2].map((d) => meio + d).filter((x) => x > p.x + 2 && x < p.x + p.w - 3 && Math.abs(x - p.porta!) >= 2);
    for (const x of colunas) {
      let livre = true;
      for (let y = y0; y <= y1; y++) if (ocupado.has(y * W + x) || rua[y * W + x] !== RUA.MADEIRA) livre = false;
      if (!livre) continue;
      // a passagem: a linha do meio para baixo, com os dois lados livres
      const vaos = [Math.floor((y0 + y1) / 2), Math.floor((y0 + y1) / 2) + 1, y1 - 1, y0 + 1].filter((y) => y > y0 && y <= y1 && rua[y * W + x - 1] === RUA.MADEIRA && rua[y * W + x + 1] === RUA.MADEIRA);
      const vao = vaos[0];
      if (vao === undefined) continue;
      for (let y = y0; y <= y1; y++) if (y !== vao) rua[y * W + x] = RUA.PAREDE;
      if (tudoAlcanca(rua, W, p)) {
        p.divisoria = { x, de: y0, ate: y1, vao };
        break;
      }
      for (let y = y0; y <= y1; y++) rua[y * W + x] = RUA.MADEIRA;
    }
  }
}

/** A parede deitada: separa o fundo (a cozinha, o depósito) da frente, com uma passagem. */
function deitada(rua: Uint8Array | number[], W: number, p: Predio, ocupado: Set<number>) {
  const x0 = p.x + 1;
  const x1 = p.x + p.w - 2;
  const meio = p.y + 1 + Math.floor((p.h - 2) / 2);
  for (const y of [meio, meio - 1, meio + 1].filter((y) => y > p.y + 1 && y < p.y + p.h - 2)) {
    let livre = true;
    for (let x = x0; x <= x1; x++) if (ocupado.has(y * W + x) || rua[y * W + x] !== RUA.MADEIRA) livre = false;
    if (!livre) continue;
    const vaos = [p.porta!, x1, x0, Math.floor((x0 + x1) / 2)].filter((x) => x >= x0 && x <= x1 && rua[(y - 1) * W + x] === RUA.MADEIRA && rua[(y + 1) * W + x] === RUA.MADEIRA);
    const vao = vaos[0];
    if (vao === undefined) continue;
    for (let x = x0; x <= x1; x++) if (x !== vao) rua[y * W + x] = RUA.PAREDE;
    if (tudoAlcanca(rua, W, p)) {
      p.divisoria = { x: y, de: x0, ate: x1, vao, deitada: true };
      return;
    }
    for (let x = x0; x <= x1; x++) rua[y * W + x] = RUA.MADEIRA;
  }
}

/** Da porta, dá para chegar em todo chão de dentro e encostar em todo móvel? */
function tudoAlcanca(rua: Uint8Array | number[], W: number, p: Predio): boolean {
  const dentro = (x: number, y: number) => x > p.x && x < p.x + p.w - 1 && y > p.y && y < p.y + p.h;
  const ini = (p.y + p.h - 1) * W + p.porta!;
  const visto = new Set([ini]);
  const fila = [ini];
  while (fila.length) {
    const k = fila.pop()!;
    const x = k % W;
    const y = (k - x) / W;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      const nk = ny * W + nx;
      if (!dentro(nx, ny) || visto.has(nk) || rua[nk] !== RUA.MADEIRA) continue;
      visto.add(nk);
      fila.push(nk);
    }
  }
  for (let y = p.y + 1; y < p.y + p.h - 1; y++)
    for (let x = p.x + 1; x < p.x + p.w - 1; x++) {
      const v = rua[y * W + x];
      if (v === RUA.MADEIRA && !visto.has(y * W + x)) return false;
      if (v === RUA.MOVEL && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has((y + dy!) * W + x + dx!))) return false;
    }
  return true;
}

const TODOS: Predio[] = [...PREDIOS, ...SUBURA, ...COLISEU, ...PALATINO, ...TERMAS, ...VIA_APIA, ...CAMPO_MARTE, ...OBSERVATORIO, ...AQUEDUTO, ...TIBRE].map(abrir);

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
/** Roma do jeito que cada bairro é desenhado (no mapa de antes, 200 × 140, todos colados). */
export function criarRomaAntiga(): Roma {
  const W = LARGURA_ANTES;
  const ALTURA = ALTURA_ANTES;
  const rua = criarGrade(W, ALTURA, RUA.FORA);
  const telhado = criarGrade(W, ALTURA, CIMA.VAZIO);
  const baixo = criarGrade(W, ALTURA, BAIXO.ROCHA);
  const pronto = { x0: 12, y0: 1, x1: 197, y1: 138 };
  const R = (x0: number, y0: number, x1: number, y1: number, v: number) => retangulo(rua, W, x0, y0, x1, y1, v);
  const t = (x: number, y: number) => rua[y * W + x]!;

  // o chão do Fórum (a rua em volta da praça) e da Via Sacra (as lajes grandes no meio)
  R(68, 58, 115, 78, RUA.PEDRA);
  R(116, 64, 159, 71, RUA.PEDRA);
  R(116, 65, 159, 70, RUA.BASALTO);
  // o Argileto: a rua que sobe do fim da Via Sacra para a Subura
  R(157, 54, 159, 63, RUA.LADEIRA);
  montarSubura(R);
  montarColiseu(R);
  montarPalatino(R);
  montarTermas(R);
  montarViaApia(R);
  montarCampoMarte(R);
  montarObservatorio(R);
  montarAqueduto(R);
  montarTibre(R);
  montarCaminhos((x0, y0, x1, y1, v) => retangulo(telhado, W, x0, y0, x1, y1, v));
  // a praça: um degrau acima da rua, de mármore
  R(73, 60, 107, 76, RUA.DEGRAU);
  R(74, 61, 106, 75, RUA.MARMORE);
  // o Jardim de Vesta: cerca viva em volta, o portão no meio de cima e o caminho de terra até o templo
  R(68, 79, 107, 88, RUA.SEBE);
  R(69, 80, 106, 88, RUA.GRAMA);
  R(88, 79, 90, 79, RUA.TERRA);
  R(89, 80, 89, 87, RUA.TERRA);
  R(89, 87, 101, 87, RUA.TERRA);
  // a descida para o porão: a escada na praça, com a mureta de mármore em volta (aberta para o sul)
  R(100, 72, 104, 74, RUA.MURETA);
  R(101, 73, 103, 74, RUA.ESCADARIA);

  // os prédios: a base é sólida; o pequeno é oco, com a porta embaixo; o andável tem telhado para pisar
  for (const p of TODOS) {
    R(p.x, p.y, p.x + p.w - 1, p.y + p.h - 1, RUA.PAREDE);
    if (p.tipo === 'pequeno') {
      R(p.x + 1, p.y + 1, p.x + p.w - 2, p.y + p.h - 2, RUA.MADEIRA);
      rua[(p.y + p.h - 1) * W + p.porta!] = RUA.MADEIRA;
    }
    // ninguém passa por trás de um prédio: embaixo do telhado que sobe é parede (antes parecia que o
    // gladiador estava andando em cima do telhado)
    for (let y = topoDe(p); y < p.y; y++) for (let x = p.x; x < p.x + p.w; x++) if (t(x, y) !== RUA.SEBE) rua[y * W + x] = RUA.PAREDE;
    if (p.andavel) retangulo(telhado, W, p.x, topoDe(p), p.x + p.w - 1, baseDe(p) - FACHADA - 1, CIMA.TELHA);
  }
  // O COLISEU É REDONDO (05/12/2026, o Lucas: "tem barreira quadrada e ele é redondo, não dá pra chegar
  // perto"): só é parede onde o desenho tem parede (a elipse da arquibancada e a parede curva da frente).
  // Os cantos do retângulo voltam a ser a praça de travertino, e dá para andar em volta encostado nos arcos.
  const PX_TILE = 16;
  for (const p of TODOS.filter((k) => k.jeito === 'coliseu')) {
    const total = (p.h + p.alto) * PX_TILE;
    const w = p.w * PX_TILE;
    const cx = w / 2;
    const rx = w / 2 - 4;
    const cy = Math.round(total * 0.351);
    const ry = Math.round(total * 0.327);
    const faixa = total - 4 - (cy + ry);
    const y0 = topoDe(p);
    for (let j = 0; j < p.h + p.alto; j++)
      for (let i = 0; i < p.w; i++) {
        const X = i * PX_TILE + PX_TILE / 2;
        const Y = j * PX_TILE + PX_TILE / 2;
        const u = (X - cx) / rx;
        let dentro = false;
        if (Math.abs(u) <= 1) {
          const meia = ry * Math.sqrt(1 - u * u);
          dentro = Y >= cy - meia && Y <= Math.min(total - 4, cy + meia - 6 + faixa);
        }
        if (!dentro && (i + p.x !== p.porta || j < p.alto)) rua[(y0 + j) * W + p.x + i] = RUA.TRAVERTINO;
      }
  }
  // a tábua da Subura: passa de um telhado para o outro por cima do beco da lavanderia
  retangulo(telhado, W, 145, 18, 146, 19, CIMA.TABUA);

  // dentro dos prédios pequenos: cada um com as suas coisas
  const moveis: Roma['moveis'] = [
    // o Templo da Concórdia: a estátua das duas mãos dadas, o altar e as colunas de dentro
    { x: 73, y: 51, tipo: 'estatua-maos' },
    { x: 73, y: 53, tipo: 'altar' },
    { x: 70, y: 52, tipo: 'coluna-interna' },
    { x: 75, y: 52, tipo: 'coluna-interna' },
    { x: 70, y: 55, tipo: 'coluna-interna' },
    { x: 75, y: 55, tipo: 'coluna-interna' },
    // a Basílica: duas fileiras de colunas e as mesas dos cambistas
    ...[93, 97, 101, 105].flatMap((x) => [
      { x, y: 52, tipo: 'coluna-interna' as const },
      { x, y: 55, tipo: 'coluna-interna' as const },
    ]),
    { x: 95, y: 53, tipo: 'mesa-cambio' },
    { x: 103, y: 53, tipo: 'mesa-cambio' },
    { x: 107, y: 53, tipo: 'mesa-cambio' },
    // a loja de vinhos da Fúlvia: os barris no cavalete, as ânforas, o balcão de provar, a prensa e as uvas
    { x: 131, y: 59, tipo: 'barris-vinho' },
    { x: 132, y: 59, tipo: 'barris-vinho' },
    { x: 136, y: 59, tipo: 'anforas-pontudas' },
    { x: 135, y: 60, tipo: 'balcao-degustacao' },
    { x: 131, y: 61, tipo: 'prensa-uva' },
    { x: 131, y: 62, tipo: 'cesto-uvas' },
    { x: 136, y: 62, tipo: 'mesa-tacas' },
    ...moveisDaSubura,
    ...moveisDeDentro(TODOS),
  ];
  for (const m of moveis) rua[m.y * W + m.x] = RUA.MOVEL;
  dividirComodos(rua, W, moveis, coisasDeDentro(TODOS));

  const enfeites: Enfeite[] = [
    // a praça
    { id: 'estatua', tipo: 'estatua-censor', x: 89, y: 68 },
    { id: 'palanque', tipo: 'palanque', x: 75, y: 63 },
    { id: 'banco-estatua-oeste', tipo: 'banco', x: 83, y: 62 },
    { id: 'banco-estatua-leste', tipo: 'banco', x: 94, y: 62 },
    { id: 'lampiao-praca-1', tipo: 'lampiao', x: 74, y: 61 },
    { id: 'lampiao-praca-2', tipo: 'lampiao', x: 106, y: 61 },
    { id: 'lampiao-praca-3', tipo: 'lampiao', x: 74, y: 75 },
    { id: 'lampiao-praca-4', tipo: 'lampiao', x: 106, y: 75 },
    { id: 'vaso-praca-1', tipo: 'vaso', x: 80, y: 61 },
    { id: 'vaso-praca-2', tipo: 'vaso', x: 100, y: 61 },
    { id: 'vaso-praca-3', tipo: 'vaso', x: 80, y: 75 },
    { id: 'vaso-praca-4', tipo: 'vaso', x: 97, y: 75 },
    // a feira do lado sul da praça
    { id: 'banca-frutas', tipo: 'banca', x: 83, y: 74 },
    { id: 'banca-peixe', tipo: 'banca', x: 92, y: 74 },
    // a rua do oeste: as bancas encostadas no muro e os barris
    { id: 'banca-panos', tipo: 'banca', x: 68, y: 64 },
    { id: 'barris-oeste', tipo: 'barris', x: 68, y: 70 },
    { id: 'lampiao-oeste', tipo: 'lampiao', x: 68, y: 76 },
    // a rua do leste: a fonte
    { id: 'fonte', tipo: 'fonte', x: 111, y: 74 },
    { id: 'vaso-fonte', tipo: 'vaso', x: 114, y: 75 },
    // o jardim de Vesta
    { id: 'portao', tipo: 'portao', x: 87, y: 79 },
    { id: 'fonte-jardim', tipo: 'fonte', x: 76, y: 83 },
    { id: 'banco-jardim', tipo: 'banco', x: 81, y: 86 },
    { id: 'cipreste-1', tipo: 'cipreste', x: 70, y: 81 },
    { id: 'cipreste-2', tipo: 'cipreste', x: 70, y: 87 },
    { id: 'cipreste-3', tipo: 'cipreste', x: 86, y: 82 },
    { id: 'cipreste-4', tipo: 'cipreste', x: 92, y: 82 },
    { id: 'cipreste-5', tipo: 'cipreste', x: 105, y: 81 },
    { id: 'cipreste-6', tipo: 'cipreste', x: 105, y: 87 },
    { id: 'pinheiro-velho', tipo: 'pinheiro', x: 82, y: 82 },
    // a Via Sacra
    { id: 'lampiao-via-1', tipo: 'lampiao', x: 118, y: 71 },
    { id: 'lampiao-via-2', tipo: 'lampiao', x: 150, y: 71 },
    { id: 'arco-norte', tipo: 'arco-pilar', x: 138, y: 64 },
    { id: 'arco-sul', tipo: 'arco-pilar', x: 138, y: 72 },
    { id: 'arco-viga', tipo: 'arco-viga', x: 138, y: 64, ate: 72 },
    { id: 'carroca', tipo: 'carroca', x: 121, y: 67 },
    { id: 'banca-ervas', tipo: 'banca', x: 125, y: 71 },
    { id: 'banca-amuletos', tipo: 'banca', x: 145, y: 71 },
    { id: 'barris-vinhos', tipo: 'barris', x: 131, y: 71 },
    { id: 'cartaz-1', tipo: 'cartaz', x: 121, y: 72 },
    { id: 'cartaz-2', tipo: 'cartaz', x: 135, y: 72 },
    { id: 'cartaz-3', tipo: 'cartaz', x: 148, y: 72 },
    { id: 'placa-via', tipo: 'placa', x: 159, y: 66 },
    { id: 'placa-subura', tipo: 'placa', x: 157, y: 57 },
    ...enfeitesDaSubura,
    ...enfeitesDoColiseu,
    ...ENFEITES_PALATINO,
    ...ENFEITES_TERMAS,
    ...ENFEITES_APIA,
    ...ENFEITES_CAMPO,
    ...ENFEITES_OBSERVATORIO,
    ...ENFEITES_AQUEDUTO,
    ...ENFEITES_TIBRE,
  ];
  for (const e of enfeites) {
    const um = (x: number, y: number, v: number) => (rua[y * W + x] = v);
    if (e.tipo === 'pinheiro' || e.tipo === 'cipreste' || e.tipo === 'lampiao' || e.tipo === 'vaso') um(e.x, e.y, RUA.ARVORE);
    if (e.tipo === 'placa') um(e.x, e.y, RUA.PLACA);
    if (e.tipo === 'banco') R(e.x, e.y, e.x + 2, e.y, RUA.BANCO);
    if (e.tipo === 'banca') R(e.x, e.y, e.x + 2, e.y, RUA.BANCA);
    if (e.tipo === 'barris') R(e.x, e.y, e.x + 1, e.y, RUA.MOVEL);
    if (e.tipo === 'fonte') R(e.x, e.y, e.x + 1, e.y + 1, RUA.FONTE);
    if (e.tipo === 'estatua-censor') R(e.x, e.y - 1, e.x + 1, e.y, RUA.COLUNA);
    if (e.tipo === 'palanque') R(e.x, e.y, e.x + 4, e.y + 4, RUA.BANCA);
    if (e.tipo === 'arco-pilar') R(e.x, e.y - 1, e.x + 2, e.y, RUA.COLUNA);
    if (e.tipo === 'carroca') R(e.x, e.y, e.x + 2, e.y, RUA.BANCA);
    if (e.tipo === 'barricada') R(e.x, e.y, e.x, e.ate!, RUA.ENTULHO);
    if (e.tipo === 'altar-esquina') um(e.x, e.y, RUA.ARVORE);
    if (e.tipo === 'lixo') R(e.x, e.y, e.x + 1, e.y, RUA.ENTULHO);
    // o Coliseu e o Ludus
    if (e.tipo === 'meta') R(e.x, e.y, e.x + 1, e.y + 1, RUA.FONTE);
    if (e.tipo === 'colosso') R(e.x, e.y - 1, e.x + 2, e.y, RUA.COLUNA);
    if (e.tipo === 'portao-ludus') { um(e.x, e.y, RUA.COLUNA); um(e.x + 4, e.y, RUA.COLUNA); }
    if (e.tipo === 'boneco' || e.tipo === 'poste' || e.tipo === 'bandeira' || e.tipo === 'quadro') um(e.x, e.y, RUA.ARVORE);
    if (e.tipo === 'pesos') R(e.x, e.y, e.x + 1, e.y, RUA.MOVEL);
    if (e.tipo === 'bebedouro') R(e.x, e.y, e.x + 1, e.y, RUA.FONTE);
    if (e.tipo === 'tapume') R(e.x, e.y, e.x + 4, e.y, RUA.ENTULHO);
    // o Palatino
    if (e.tipo === 'loureiro') um(e.x, e.y, RUA.ARVORE);
    if (e.tipo === 'tripe' || e.tipo === 'relogio-sol') um(e.x, e.y, RUA.COLUNA);
    if (e.tipo === 'pergola') { um(e.x, e.y, RUA.COLUNA); um(e.x + 4, e.y, RUA.COLUNA); }
    enfeiteDaApia(e, R);
    enfeiteDoCampo(e, R);
    enfeiteDoObservatorio(e, R);
    enfeiteDoAqueduto(e, R);
    enfeiteDoTibre(e, R);
  }

  const passagens: Passagem[] = [
    { id: 'escada-basilica', tipo: 'escada', a: { andar: 'rua', x: 109, y: 58 }, b: { andar: 'telhado', x: 109, y: 55 } },
    { id: 'descida-porao', tipo: 'descida', a: { andar: 'rua', x: 102, y: 74 }, b: { andar: 'sala:porao', x: 10, y: 10 } },
    ...passagensDaSubura,
    ...passagensDoColiseu,
    ...PASSAGENS_PALATINO,
    ...PASSAGENS_APIA,
    ...PASSAGENS_FUNDAS,
    ...PASSAGENS_TIBRE,
    ...PASSAGENS_CAMINHOS,
    // a Cloaca Máxima: o esgoto grande, que liga o esgoto da Subura ao Fórum e sai no cais do Tibre
    { id: 'bueiro-forum', tipo: 'bueiro', a: { andar: 'rua', x: 100, y: 58 }, b: { andar: 'baixo', x: 100, y: 58 } },
    { id: 'bueiro-cloaca', tipo: 'bueiro', a: { andar: 'rua', x: 60, y: 80 }, b: { andar: 'baixo', x: 60, y: 80 } },
  ];
  // o esgoto da Subura, por baixo das ruas
  const B = (x0: number, y0: number, x1: number, y1: number, v: number) => retangulo(baixo, W, x0, y0, x1, y1, v);
  B(134, 41, 192, 41, BAIXO.CANAL);
  B(132, 39, 194, 40, BAIXO.TUNEL);
  B(187, 41, 188, 53, BAIXO.TUNEL);
  B(150, 36, 152, 38, BAIXO.TUNEL); // o nicho da música
  B(157, 36, 158, 38, BAIXO.TUNEL); // embaixo do cofre
  // a Cloaca Máxima (04/12, noite): da ponta oeste do esgoto da Subura, por baixo do Fórum, até a boca no cais
  B(100, 39, 131, 40, BAIXO.TUNEL);
  B(100, 41, 101, 80, BAIXO.TUNEL);
  B(60, 79, 99, 80, BAIXO.TUNEL);
  B(60, 81, 102, 81, BAIXO.CANAL);
  B(102, 41, 102, 80, BAIXO.CANAL);
  for (const g of passagens) if (g.tipo === 'bueiro') rua[g.a.y * W + g.a.x] = RUA.BUEIRO;

  const pessoas: PessoaRoma[] = [
    {
      id: 'galeno', nome: 'Galeno, o arauto', quem: 'arauto', andar: 'rua', pausa: 5200, velocidade: 0.6,
      rota: [[80, 64], [80, 67]],
      falas: [
        { quem: 'arauto', texto: 'Ouçam, ouçam! A Lei da Resposta Única, artigo primeiro: toda pergunta já tem resposta. Artigo segundo: ver o artigo primeiro.', jeito: 'grito' },
        { quem: 'arauto', texto: 'Eu leio a Lei três vezes por dia. Ninguém nunca me perguntou nada. Acho que está funcionando.' },
      ],
    },
    {
      id: 'quinto', nome: 'Quinto, o sacerdote', quem: 'sacerdote', andar: 'rua', pausa: 3800, velocidade: 0.5,
      rota: [[71, 54], [74, 54]],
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
      id: 'postumo', nome: 'Póstumo, o guarda da Cúria', quem: 'guarda', andar: 'rua', pausa: 4600, velocidade: 0.7,
      rota: [[85, 59], [87, 59]],
      falas: [
        { quem: 'guarda', texto: 'Pode entrar na Cúria. Não tem ninguém para incomodar. Faz três anos que não tem ninguém.' },
        { quem: 'guarda', texto: 'Se alguém perguntar, você não me viu bocejar.' },
      ],
    },
    {
      id: 'lucia', nome: 'Lúcia, a cambista', quem: 'feirante', andar: 'rua', pausa: 3000, velocidade: 0.6,
      rota: [[95, 54], [96, 54]],
      falas: [
        { quem: 'feirante', texto: 'Troco moeda de qualquer canto do império. Menos as com o rosto do Censor: essas pesam mais do que valem.' },
        { quem: 'feirante', texto: 'Lá fora, no canto da direita, tem uma escada que sobe para o telhado. Tem uma moça que pinta lá em cima.' },
      ],
    },
    {
      id: 'pintora', nome: 'A pintora de estrelas', quem: 'pintora', andar: 'telhado', pausa: 3500, velocidade: 0.8,
      rota: [[94, 48], [99, 50], [104, 48]],
      falas: [
        { quem: 'pintora', texto: 'Daqui de cima dá para ver o olho no chão da praça inteiro. De baixo, ninguém percebe que é um olho.' },
        { quem: 'pintora', texto: 'Eu pinto as estrelas que a Lei mandou apagar. Uma por noite. Já são quarenta e duas.' },
      ],
    },
    {
      id: 'pina', nome: 'Pina', quem: 'crianca', andar: 'rua', pausa: 500, velocidade: 2.2,
      rota: [[86, 65], [93, 65], [93, 71], [86, 71]],
      falas: [
        { quem: 'crianca', texto: 'Eu dou a volta na estátua correndo. Se ela piscar, eu ganho.' },
        { quem: 'crianca', texto: 'Tem uma escada no chão que desce. O guarda lá embaixo tem cara de quem nunca viu o sol.' },
      ],
    },
    {
      id: 'tulio', nome: 'Seu Túlio', quem: 'povo', andar: 'rua', pausa: 9000, velocidade: 0.4,
      rota: [[97, 62], [97, 62]],
      falas: [
        { quem: 'povo', texto: 'Eu sento neste banco desde antes da Lei. O banco é o mesmo. Eu é que fiquei mais quieto.' },
        { quem: 'povo', texto: 'Senta um pouco. O dia passa mais rápido sentado. Ou mais devagar. Depende de quem está do lado.' },
      ],
    },
    {
      id: 'tibulo', nome: 'Tíbulo, o aguadeiro', quem: 'povo', andar: 'rua', pausa: 2200, velocidade: 0.9,
      rota: [[72, 59], [107, 59], [107, 77], [72, 77]],
      falas: [{ quem: 'povo', texto: 'Água! Fresca de manhã, morna de tarde, fria de noite. A mesma água: eu é que dou voltas.' }],
    },
    {
      id: 'marta', nome: 'Marta, a fruteira', quem: 'feirante', andar: 'rua', pausa: 3400, velocidade: 0.6,
      rota: [[84, 73], [85, 73]],
      falas: [
        { quem: 'feirante', texto: 'Figo, uva, romã! A romã é a única fruta que a Lei não conseguiu proibir: tem semente demais para contar.' },
        { quem: 'feirante', texto: 'O peixeiro do lado jura que o peixe é de hoje. O peixe discorda.' },
      ],
    },
    {
      id: 'cneu', nome: 'Cneu, o jardineiro', quem: 'zelador', andar: 'rua', pausa: 4000, velocidade: 0.5,
      rota: [[73, 81], [79, 81], [79, 86], [73, 86]],
      falas: [
        { quem: 'zelador', texto: 'Entra pelo portão, por favor. A cerca viva levou doze anos para ficar desse tamanho.' },
        { quem: 'zelador', texto: 'O pinheiro velho é mais velho que a Lei, que o Censor e que eu. Ele não liga para nenhum de nós.' },
      ],
    },
    {
      id: 'claudia', nome: 'Cláudia, a vestal', quem: 'sacerdote', andar: 'rua', pausa: 5000, velocidade: 0.5,
      rota: [[96, 87], [100, 87]],
      falas: [
        { quem: 'sacerdote', texto: 'O fogo de Vesta nunca apagou. Nem quando a Lei mandou trocar por um fogo "mais eficiente".' },
        { quem: 'sacerdote', texto: 'Ninguém entra no templo. Mas dá para ver o fogo pela porta. Ele gosta de ser visto.' },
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
      rota: [[120, 65], [124, 65]],
      falas: [
        { quem: 'capataz', texto: 'Esta carroça leva estátua nova do Censor para cada esquina. Já são onze. A cidade está ficando vigiada de pedra.' },
        { quem: 'capataz', texto: 'O eixo quebrou bem no meio da Via Sacra. Se alguém perguntar, foi o eixo. Não fui eu que serrei.' },
      ],
    },
    {
      id: 'selene', nome: 'Selene, a perfumista', quem: 'feirante', andar: 'rua', pausa: 3600, velocidade: 0.7,
      rota: [[126, 65], [128, 65]],
      falas: [
        { quem: 'feirante', texto: 'Fechei a loja para respirar um pouco. Quando a gente faz perfume o dia todo, o ar de fora tem cheiro de nada.' },
        { quem: 'feirante', texto: 'A Lei quer um perfume só para Roma inteira. Eu fiz. Cheira a papel molhado.' },
      ],
    },
    {
      id: 'fulvia', nome: 'Dona Fúlvia, a vinheira', quem: 'cozinheiro', andar: 'rua', pausa: 2800, velocidade: 0.7,
      rota: [[135, 61], [136, 61], [134, 62]],
      falas: [
        { quem: 'cozinheiro', texto: 'Vinho de uma uva só, que é o que a Lei permite. Antes eu misturava três. As pessoas conversavam mais.' },
        { quem: 'cozinheiro', texto: 'Entrou e o telhado sumiu? Aqui dentro ninguém repara em nada. Por isso o povo gosta.' },
      ],
    },
    {
      id: 'sexto', nome: 'Sexto, o copista', quem: 'copista', andar: 'rua', pausa: 2600, velocidade: 1,
      rota: [[143, 70], [127, 70]],
      falas: [
        { quem: 'copista', texto: 'Eu copio a Lei. Mil cópias por mês. Se eu errar uma letra, a cópia vai para o fogo. E eu também, quase.' },
        { quem: 'copista', texto: 'O livreiro do outro lado copiava poesia. Agora a livraria tem tábua na porta.', emocao: 'triste' },
      ],
    },
    ...pessoasDaSubura,
    ...pessoasDoColiseu,
    ...PESSOAS_PALATINO,
    ...PESSOAS_TERMAS,
    ...PESSOAS_APIA,
    ...PESSOAS_CAMPO,
    ...PESSOAS_OBSERVATORIO,
    ...PESSOAS_AQUEDUTO,
    ...PESSOAS_TIBRE,
    ...PESSOAS_OSTIA,
  ];

  const coisas: CoisaRoma[] = [
    { id: 'estatua', andar: 'rua', x: 89, y: 68, falas: [{ quem: 'narrador', texto: 'O Censor de mármore, com a mão estendida como quem diz "pare". Na base: UMA PERGUNTA, UMA RESPOSTA.' }, { quem: 'narrador', texto: 'O mosaico em volta, visto daqui de baixo, parece só um desenho de pedras. Mas tem a forma de um olho.' }] },
    { id: 'palanque', andar: 'rua', x: 77, y: 67, falas: [{ quem: 'narrador', texto: 'O palanque das proclamações. A madeira da frente está riscada de unha: alguém escreveu "POR QUÊ?" bem pequeno.' }] },
    { id: 'censor-bronze', andar: 'rua', x: 143, y: 63, falas: [{ quem: 'narrador', texto: 'A porta da fundição está trancada. Do lado, um Censor de bronze pela metade, sem a cabeça. A cabeça está na carroça lá atrás.' }] },
    { id: 'inscricao-arco', andar: 'rua', x: 139, y: 64, falas: [{ quem: 'narrador', texto: 'No arco, letras de bronze: ARCO DA RESPOSTA ÚNICA. Por baixo, dá para ver as letras velhas que tiraram: ARCO DA CONCÓRDIA.' }] },
    { id: 'placa-via', andar: 'rua', x: 159, y: 66, falas: [{ quem: 'narrador', texto: 'Uma placa de pedra com duas setas: COLISEU, em frente. BAIXADA, subindo à esquerda. Alguém riscou embaixo da primeira: "vai com fome não".' }] },
    { id: 'placa-subura', andar: 'rua', x: 157, y: 57, falas: [{ quem: 'narrador', texto: 'Uma placa torta, com uma seta para cima: BAIXADA. Embaixo, alguém riscou: "SEGURE A CARTEIRA".' }] },
    ...coisasDaSubura,
    ...coisasDoColiseu,
    ...COISAS_PALATINO,
    ...COISAS_TERMAS,
    ...COISAS_APIA,
    ...COISAS_FUNDAS,
    ...COISAS_CAMPO,
    ...COISAS_OBSERVATORIO,
    ...COISAS_AQUEDUTO,
    ...COISAS_TIBRE,
    ...COISAS_OSTIA,
    ...COISAS_CAMINHOS,
    { id: 'cloaca-maxima', andar: 'baixo', x: 100, y: 66, falas: [{ quem: 'narrador', texto: 'A Cloaca Máxima: o esgoto mais velho de Roma, alto como uma casa. Na parede, marcas de giz de quem passou antes: setas, nomes e, de vez em quando, três estrelas apontando para o rio.' }] },
    { id: 'boca-cloaca', andar: 'baixo', x: 62, y: 79, falas: [{ quem: 'narrador', texto: 'Daqui dá para ouvir o Tibre. A boca do esgoto sai no cais, bem do lado do boi de bronze. Quem quer sumir de Roma sem passar pela ponte conhece esse caminho.' }] },
    ...coisasDeDentro(TODOS),
    { id: 'cartaz-1', andar: 'rua', x: 121, y: 72, falas: [{ quem: 'narrador', texto: 'Um cartaz com o olho do Censor: QUEM PERGUNTA, ATRAPALHA. Alguém desenhou um bigode no olho.' }] },
    { id: 'cartaz-2', andar: 'rua', x: 135, y: 72, falas: [{ quem: 'narrador', texto: 'GRANDES JOGOS EM BREVE. Por baixo, um cartaz mais velho, quase arrancado: um gladiador com três estrelas no escudo.' }] },
    { id: 'cartaz-3', andar: 'rua', x: 148, y: 72, falas: [{ quem: 'narrador', texto: 'PROCURA-SE: livros, cadernos, cartas, bilhetes e qualquer coisa escrita à mão. Recompensa.' }] },
    { id: 'fogo-vesta', andar: 'rua', x: 98, y: 85, falas: [{ quem: 'narrador', texto: 'Pela porta do Templo de Vesta, dá para ver o fogo que nunca apaga. Ele é bem pequeno agora. Mas ainda está aceso.' }] },
    { id: 'cadeira-censor', andar: 'sala:senado', x: 9, y: 2, falas: [{ quem: 'narrador', texto: 'A cadeira do Censor: alta, de mármore escuro, sem nenhuma marca de uso. Nos braços, dois olhos esculpidos.' }] },
    { id: 'vitoria', andar: 'sala:senado', x: 9, y: 4, falas: [{ quem: 'narrador', texto: 'O altar da Vitória. Jogaram um pano por cima da estátua. Por baixo do pano, dá para ver que ela segura uma pena, não uma espada.' }] },
    { id: 'caixotes', andar: 'sala:porao', x: 3, y: 4, falas: [{ quem: 'narrador', texto: 'Caixotes pregados, cheios de livros. Na tampa: RECOLHIDO. Em um deles, alguém escreveu a lápis a lista do que tem dentro, como quem pretende voltar.' }] },
    { id: 'caderno-livia', andar: 'sala:porao', x: 14, y: 8, falas: [{ quem: 'narrador', texto: 'Por uma fresta, um caderno com a capa queimada na ponta. A letra é redonda e caprichada: a letra da Lívia.' }] },
  ];
  // as portas trancadas: cada casa diz por que não abre
  for (const p of TODOS) if (p.tipo === 'casa' && p.fechada) coisas.push({ id: `porta-${p.id}`, andar: 'rua', x: p.porta!, y: baseDe(p) - 1, falas: [{ quem: 'narrador', texto: p.fechada }] });

  const cidade: Roma = {
    obstaculos: OBSTACULOS,
    grades: { rua, telhado, baixo },
    predios: TODOS,
    enfeites,
    pessoas: pessoas.map((p) => (VISUAIS[p.id] ? { ...p, visual: VISUAIS[p.id] } : p)),
    coisas,
    passagens,
    salas: { 'farol-meio': salaDoMeioDoFarol(), 'farol-fogo': salaDoFogoDoFarol(), senado: salaDoSenado(), porao: salaDoPorao(), cofre: salaDoCofre(), arena: salaDaArena(), celas: salaDasCelas(), forja: salaDaForja(), oraculo: salaDoOraculo(), catacumbas: salaDasCatacumbas(), 'catacumbas-ossario': salaDoOssario(), 'catacumbas-ninho': salaDoNinho(), 'tunel-gladiadores': salaDoTunelDosGladiadores(), ostia: salaDeOstia() },
    moveis,
    descansos: [
      // as camas das celas do Ludus (a de cada um)
      { id: 'cama-cassius', x: 1, y: 2, andar: 'sala:celas', cama: true },
      { id: 'cama-octavius', x: 4, y: 2, andar: 'sala:celas', cama: true },
      { id: 'cama-helios', x: 7, y: 2, andar: 'sala:celas', cama: true },
      ...descansosDeDentro(TODOS),
      { id: 'banco-estatua-oeste', x: 84, y: 62 },
      { id: 'banco-estatua-leste', x: 95, y: 62 },
      { id: 'banco-jardim', x: 82, y: 86 },
      { id: 'beira-da-fonte', x: 111, y: 75 },
      { id: 'beira-da-fonte-jardim', x: 76, y: 84 },
      { id: 'beira-da-fonte-subura', x: 148, y: 40 },
      { id: 'banco-da-taverna', x: 168, y: 22 },
      { id: 'beira-da-meta', x: 170, y: 67 },
      { id: 'banco-clivo', x: 121, y: 90 },
      { id: 'banco-estadio', x: 114, y: 117 },
      { id: 'beira-da-fonte-estadio', x: 110, y: 122 },
      { id: 'banco-termas', x: 113, y: 135 },
      { id: 'banco-apia', x: 194, y: 136 },
      { id: 'banco-campo', x: 47, y: 47 },
      { id: 'banco-estrelas-1', x: 86, y: 30 },
      { id: 'banco-estrelas-2', x: 106, y: 30 },
      { id: 'banco-aqueduto', x: 131, y: 12 },
      { id: 'banco-ilha', x: 40, y: 97 },
    ],
    inicio: [90, 73],
    pronto,
  };
  return cidade;
}

/** Roma no mapa novo: os bairros nos lugares de verdade, o rio, as ruas largas e o esgoto (feito uma vez só). */
export function criarRoma(): Roma {
  const cidade = montarMapaNovo(criarRomaAntiga());
  // os foragidos (à noite) e os segredos de cada bairro, nos cantos mais escondidos
  const esc = montarEscondidos(cidade);
  // (20/12) as portas dos fundos que funcionam (portasDosFundos.ts): por último, com as casas já com planta
  return ligarPortasDeFora(comObjetosDaHistoria(comPlantas(comRotinas({ ...cidade, pessoas: [...cidade.pessoas, ...esc.pessoas], coisas: [...cidade.coisas, ...esc.coisas, ...coisasDoBarco()], enfeites: [...abrirCaisDoCampo(cidade.grades.rua, cidade.enfeites), ...enfeitesDoBarco()] }), PLANTAS)));
}

let romaPronta: Roma | null = null;
/** A Roma de agora (criada uma vez só). */
export function romaNova(): Roma {
  romaPronta ??= criarRoma();
  return romaPronta;
}
