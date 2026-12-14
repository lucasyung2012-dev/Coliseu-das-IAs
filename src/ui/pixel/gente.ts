import { desenhar, type Passo } from './desenho';
import { ehBicho, montarBicho, type Bicho } from './bichos';

/**
 * A GENTE DE ROMA (05/12/2026, o Lucas: "não reutilizar pessoas"). Antes, as pessoas do mapa eram
 * poucos desenhos repetidos (o mesmo "povo", o mesmo guarda, a mesma feirante). Agora cada pessoa é
 * montada das suas partes: o corpo, o cabelo, o rosto, a roupa, as cores e o que ela carrega na mão.
 * Duas pessoas nunca têm o mesmo jeito (um teste confere).
 *
 * Tudo é desenhado num quadro de 18 × 28, igual ao resto do povo, com o contorno automático.
 */

export type Corpo = 'homem' | 'mulher' | 'velho' | 'velha' | 'gordo' | 'magro' | 'crianca' | Bicho;
export type Cabelo = 'curto' | 'careca' | 'comprido' | 'coque' | 'trancas' | 'cacheado' | 'lenco' | 'capuz' | 'chapeu' | 'elmo' | 'gorro' | 'coroa-flores' | 'espetado' | 'rabo';
export type Rosto = 'liso' | 'barba' | 'bigode' | 'barba-branca' | 'sardas' | 'cicatriz' | 'oculos' | 'rugas';
export type Roupa = 'tunica' | 'toga' | 'vestido' | 'avental' | 'armadura' | 'manto' | 'tunica-curta' | 'remendada' | 'estola';
export type Carrega =
  | 'nada' | 'pao' | 'cesto' | 'vassoura' | 'martelo' | 'livro' | 'jarro' | 'lanca' | 'balde' | 'pombo' | 'pergaminho'
  | 'bolsa' | 'tocha' | 'cajado' | 'tesoura' | 'flores' | 'rede' | 'peixe' | 'escudo' | 'pincel' | 'serrote' | 'chave'
  | 'lanterna' | 'ervas' | 'concha' | 'ovelha-de-pano' | 'pedra' | 'graveto' | 'ancora' | 'panela' | 'tabua' | 'remo';

export interface Visual {
  corpo: Corpo;
  cabelo: Cabelo;
  rosto: Rosto;
  roupa: Roupa;
  carrega: Carrega;
  /** As cores: pele, cabelo, roupa, a segunda cor da roupa (cinto, faixa, avental) e a do que carrega. */
  pele: string;
  corCabelo: string;
  corRoupa: string;
  corDetalhe: string;
  corCoisa?: string;
}

const tom = (cor: string, k: number) => {
  const n = parseInt(cor.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`;
};

/** Monta o desenho e a paleta de uma pessoa a partir do jeito dela. */
export function montarPessoa(v: Visual): { grade: string[]; paleta: Record<string, string> } {
  // (14/12/2026) os bichos da cidade (as ovelhas, os patos, o gato...) têm o desenho deles (bichos.ts)
  if (ehBicho(v.corpo)) return montarBicho(v);
  const p: Passo[] = [];
  const crianca = v.corpo === 'crianca';
  const largo = v.corpo === 'gordo';
  const fino = v.corpo === 'magro';
  const curvado = v.corpo === 'velho' || v.corpo === 'velha';
  const saia = v.corpo === 'mulher' || v.corpo === 'velha' || v.roupa === 'vestido';
  // a cabeça: a criança tem a cabeça maior e o corpo mais curto
  const cy = crianca ? 4 : curvado ? 2 : 1; // o alto da cabeça
  const cx = curvado ? 5 : 4;
  const cabW = crianca ? 8 : 7;
  const cabH = crianca ? 7 : 6;
  const ombro = cy + cabH + 1;
  const pe = 23;
  // as pernas e os pés (embaixo de tudo)
  if (!saia) {
    p.push(['P', 4, ombro + (crianca ? 8 : 10), 2, pe - ombro - (crianca ? 8 : 10)]);
    p.push(['P', 8 + (largo ? 1 : 0), ombro + (crianca ? 8 : 10), 2, pe - ombro - (crianca ? 8 : 10)]);
  }
  p.push(['B', 3, pe, 3, 1], ['B', 8 + (largo ? 1 : 0), pe, 3, 1]);
  // o corpo e a roupa
  const x0 = largo ? 2 : fino ? 4 : 3;
  const cw = largo ? 11 : fino ? 7 : 9;
  const fim = saia ? pe - 1 : ombro + (crianca ? 8 : 10);
  p.push(['T', x0, ombro, cw, fim - ombro]);
  p.push(['t', x0, ombro, 1, fim - ombro]);
  switch (v.roupa) {
    case 'toga':
      // a toga: o pano que cruza do ombro até o quadril
      for (let k = 0; k < cw - 1; k++) p.push(['D', x0 + k, ombro + k, 2, 1]);
      p.push(['T', x0 - 1, fim, cw + 2, 2]);
      break;
    case 'vestido':
      p.push(['D', x0, ombro + 4, cw, 1]);
      p.push(['T', x0 - 1, ombro + 9, cw + 2, fim - ombro - 9]);
      p.push(['D', x0 - 1, fim - 1, cw + 2, 1]);
      break;
    case 'avental':
      p.push(['D', x0 + 2, ombro + 2, cw - 4, fim - ombro - 1]);
      p.push(['D', x0 + 3, ombro, 1, 2], ['D', x0 + cw - 4, ombro, 1, 2]);
      break;
    case 'armadura':
      // o peitoral de metal com as tiras de couro embaixo
      p.push(['D', x0, ombro, cw, 6]);
      p.push(['d', x0 + 1, ombro + 1, cw - 2, 1]);
      for (let k = 0; k < cw; k += 2) p.push(['Y', x0 + k, ombro + 6, 1, fim - ombro - 6]);
      p.push(['D', x0 - 1, ombro, 2, 2], ['D', x0 + cw - 1, ombro, 2, 2]);
      break;
    case 'manto':
      p.push(['D', x0 - 1, ombro, cw + 2, fim - ombro + (saia ? 0 : 2)]);
      p.push(['d', x0 - 1, ombro, 1, fim - ombro]);
      p.push(['T', x0 + 3, ombro + 1, cw - 6, fim - ombro - 1]);
      break;
    case 'tunica-curta':
      p.push(['Y', x0, ombro + 5, cw, 1]);
      p.push(['P', x0 + 1, ombro, cw - 2, 1]);
      break;
    case 'remendada':
      p.push(['Y', x0, ombro + 6, cw, 1]);
      p.push(['D', x0 + 1, ombro + 2, 2, 2], ['d', x0 + cw - 3, ombro + 7, 2, 2], ['D', x0 + 4, fim - 2, 2, 1]);
      break;
    case 'estola':
      p.push(['D', x0 + 2, ombro, 1, fim - ombro], ['D', x0 + cw - 3, ombro, 1, fim - ombro]);
      p.push(['Y', x0, ombro + 6, cw, 1]);
      break;
    default:
      // a túnica com cinto
      p.push(['Y', x0, ombro + 6, cw, 1]);
      p.push(['t', x0 + Math.floor(cw / 2), ombro, 1, 3]);
  }
  // os braços
  const bracoY = ombro;
  p.push(['T', x0 - 2, bracoY, 2, 2], ['P', x0 - 2, bracoY + 2, 2, crianca ? 4 : 5]);
  p.push(['T', x0 + cw, bracoY, 2, 2], ['P', x0 + cw, bracoY + 2, 2, crianca ? 3 : 4]);
  const mao = { x: x0 + cw, y: bracoY + (crianca ? 5 : 6) };
  // a cabeça
  p.push(['P', cx, cy + 2, cabW, cabH - 2]);
  p.push(['P', cx + 1, cy + 1, cabW - 2, 1]);
  p.push(['P', cx + Math.floor(cabW / 2) - 1, cy + cabH, 2, 1]); // o pescoço
  const olhoY = cy + 3 + (crianca ? 1 : 0);
  const olhoE = cx + 2;
  const olhoD = cx + cabW - 3;
  p.push(['E', olhoE, olhoY], ['E', olhoD, olhoY]);
  p.push(['m', cx + Math.floor(cabW / 2) - 1, olhoY + 2, 2, 1]);
  if (crianca) p.push(['r', olhoE - 1, olhoY + 1], ['r', olhoD + 1, olhoY + 1]);
  // o rosto
  switch (v.rosto) {
    case 'barba':
      p.push(['H', cx, olhoY + 1, 1, 3], ['H', cx + cabW - 1, olhoY + 1, 1, 3], ['H', cx + 1, olhoY + 3, cabW - 2, 2]);
      p.push(['m', cx + Math.floor(cabW / 2) - 1, olhoY + 2, 2, 1]);
      break;
    case 'barba-branca':
      p.push(['W', cx, olhoY + 1, 1, 3], ['W', cx + cabW - 1, olhoY + 1, 1, 3], ['W', cx + 1, olhoY + 3, cabW - 2, 3], ['W', cx + 2, olhoY + 6, cabW - 4, 1]);
      break;
    case 'bigode':
      p.push(['H', cx + 1, olhoY + 2, cabW - 2, 1]);
      break;
    case 'sardas':
      p.push(['r', olhoE, olhoY + 1], ['r', olhoD, olhoY + 1], ['r', olhoE + 1, olhoY + 2]);
      break;
    case 'cicatriz':
      p.push(['c', olhoD + 1, olhoY - 1, 1, 3]);
      break;
    case 'oculos':
      p.push(['O', olhoE - 1, olhoY - 1, 3, 1], ['O', olhoD - 1, olhoY - 1, 3, 1], ['O', olhoE + 2, olhoY, olhoD - olhoE - 3, 1]);
      break;
    case 'rugas':
      p.push(['c', olhoE - 1, olhoY + 1], ['c', olhoD + 1, olhoY + 1], ['c', cx + 2, cy + 2, cabW - 4, 1]);
      break;
  }
  // o cabelo (e o que vai na cabeça)
  const topo = cy;
  switch (v.cabelo) {
    case 'curto':
      p.push(['H', cx, topo, cabW, 2], ['H', cx, topo + 2, 1, 2], ['H', cx + cabW - 1, topo + 2, 1, 1]);
      break;
    case 'careca':
      p.push(['H', cx, topo + 2, 1, 2], ['H', cx + cabW - 1, topo + 2, 1, 2], ['w', cx + 2, topo + 1, 2, 1]);
      break;
    case 'comprido':
      p.push(['H', cx, topo, cabW, 2], ['H', cx - 1, topo + 1, 2, cabH + 4], ['H', cx + cabW - 1, topo + 1, 2, cabH + 4]);
      break;
    case 'coque':
      p.push(['H', cx, topo, cabW, 2], ['H', cx + 2, topo - 2, 3, 2], ['H', cx, topo + 2, 1, 3], ['H', cx + cabW - 1, topo + 2, 1, 3]);
      break;
    case 'trancas':
      p.push(['H', cx, topo, cabW, 2], ['H', cx - 1, topo + 2, 1, cabH + 3], ['H', cx + cabW, topo + 2, 1, cabH + 3], ['D', cx - 1, topo + cabH + 5], ['D', cx + cabW, topo + cabH + 5]);
      break;
    case 'cacheado':
      for (let k = 0; k < cabW + 2; k += 2) p.push(['H', cx - 1 + k, topo - 1 + (k % 4 ? 1 : 0), 2, 2]);
      p.push(['H', cx - 1, topo + 1, 2, 3], ['H', cx + cabW - 1, topo + 1, 2, 3]);
      break;
    case 'espetado':
      for (let k = 0; k < cabW; k += 2) p.push(['H', cx + k, topo - 1 - (k % 4 ? 1 : 0), 1, 3]);
      p.push(['H', cx, topo + 1, cabW, 1]);
      break;
    case 'rabo':
      p.push(['H', cx, topo, cabW, 2], ['H', cx - 1, topo + 1, 1, 3], ['H', cx - 2, topo + 3, 2, 5], ['D', cx - 1, topo + 3]);
      break;
    case 'lenco':
      p.push(['D', cx - 1, topo - 1, cabW + 2, 3], ['D', cx + cabW, topo + 1, 2, 3], ['d', cx - 1, topo + 1, cabW + 2, 1]);
      break;
    case 'capuz':
      p.push(['D', cx - 1, topo - 1, cabW + 2, 3], ['D', cx - 1, topo + 2, 1, cabH], ['D', cx + cabW, topo + 2, 1, cabH], ['d', cx, topo + 1, cabW, 1]);
      break;
    case 'chapeu':
      // o chapéu de palha de aba larga (o pétaso)
      p.push(['A', cx - 3, topo + 1, cabW + 6, 1], ['A', cx + 1, topo - 2, cabW - 2, 3], ['a', cx + 1, topo, cabW - 2, 1]);
      break;
    case 'elmo':
      p.push(['O', cx - 1, topo - 1, cabW + 2, 3], ['O', cx - 1, topo + 2, 2, 3], ['O', cx + cabW - 1, topo + 2, 2, 3], ['R', cx + 2, topo - 4, cabW - 4, 3], ['o', cx, topo + 1, cabW, 1]);
      break;
    case 'gorro':
      p.push(['D', cx, topo - 2, cabW, 4], ['d', cx, topo + 1, cabW, 1], ['D', cx + cabW - 1, topo - 3, 2, 2]);
      break;
    case 'coroa-flores':
      p.push(['H', cx, topo, cabW, 2], ['H', cx - 1, topo + 1, 2, cabH], ['H', cx + cabW - 1, topo + 1, 2, cabH]);
      for (let k = 0; k < cabW; k += 2) p.push([k % 4 ? 'D' : 'A', cx + k, topo, 1, 1]);
      break;
  }
  // o que carrega na mão
  const { x: mx, y: my } = mao;
  switch (v.carrega) {
    case 'pao':
      p.push(['A', mx, my - 1, 4, 2], ['a', mx + 1, my - 1, 1, 1]);
      break;
    case 'cesto':
      p.push(['A', mx, my, 5, 4], ['a', mx, my + 1, 5, 1], ['A', mx + 1, my - 2, 1, 2], ['A', mx + 3, my - 2, 1, 2], ['C', mx + 1, my - 1], ['G', mx + 3, my - 1]);
      break;
    case 'vassoura':
      p.push(['A', mx + 1, my - 10, 1, 14], ['a', mx - 1, my + 4, 5, 3]);
      break;
    case 'martelo':
      p.push(['A', mx + 1, my - 4, 1, 6], ['O', mx - 1, my - 6, 4, 2]);
      break;
    case 'livro':
      p.push(['A', mx, my - 2, 3, 4], ['W', mx + 1, my - 2, 1, 4]);
      break;
    case 'jarro':
      p.push(['A', mx, my - 1, 3, 5], ['A', mx + 1, my - 2, 1, 1], ['a', mx + 3, my, 1, 2]);
      break;
    case 'lanca':
      p.push(['A', mx + 1, my - 16, 1, 22], ['O', mx, my - 19, 3, 3]);
      break;
    case 'balde':
      p.push(['A', mx, my + 1, 4, 4], ['O', mx, my + 1, 4, 1], ['a', mx + 1, my - 1, 2, 1]);
      break;
    case 'pombo':
      p.push(['A', mx, my - 4, 4, 3], ['a', mx + 3, my - 5, 2, 2], ['C', mx + 4, my - 4]);
      break;
    case 'pergaminho':
      p.push(['W', mx, my - 2, 2, 5], ['A', mx - 1, my - 2, 4, 1], ['A', mx - 1, my + 2, 4, 1]);
      break;
    case 'bolsa':
      p.push(['A', mx, my, 4, 4], ['a', mx + 1, my - 1, 2, 1], ['C', mx + 1, my + 1]);
      break;
    case 'tocha':
      p.push(['A', mx + 1, my - 5, 1, 7], ['C', mx, my - 8, 3, 3], ['G', mx + 1, my - 9]);
      break;
    case 'cajado':
      p.push(['A', mx + 1, my - 12, 1, 18], ['A', mx, my - 13, 2, 1]);
      break;
    case 'tesoura':
      p.push(['O', mx, my - 2, 1, 3], ['O', mx + 2, my - 2, 1, 3], ['A', mx, my + 1, 3, 1]);
      break;
    case 'flores':
      p.push(['G', mx + 1, my - 3, 1, 4], ['C', mx, my - 5], ['A', mx + 2, my - 5], ['W', mx + 1, my - 6]);
      break;
    case 'rede':
      for (let k = 0; k < 4; k++) p.push(['A', mx + (k % 2), my - 2 + k * 2, 3, 1]);
      break;
    case 'peixe':
      p.push(['A', mx, my, 5, 2], ['a', mx + 4, my - 1, 2, 4], ['E', mx + 1, my]);
      break;
    case 'escudo':
      p.push(['A', mx, my - 6, 5, 9], ['a', mx + 2, my - 4, 1, 5], ['O', mx + 1, my - 2, 3, 1]);
      break;
    case 'pincel':
      p.push(['A', mx + 1, my - 4, 1, 6], ['C', mx + 1, my - 6, 1, 2]);
      break;
    case 'serrote':
      p.push(['O', mx, my - 1, 6, 2], ['A', mx - 1, my - 1, 2, 3]);
      break;
    case 'chave':
      p.push(['A', mx + 1, my - 3, 1, 6], ['A', mx, my - 5, 3, 2], ['A', mx + 2, my + 2, 2, 1]);
      break;
    case 'lanterna':
      p.push(['O', mx, my, 4, 5], ['C', mx + 1, my + 1, 2, 3], ['O', mx + 1, my - 2, 2, 2]);
      break;
    case 'ervas':
      p.push(['G', mx, my - 4, 1, 5], ['G', mx + 2, my - 5, 1, 6], ['A', mx - 1, my + 1, 4, 1]);
      break;
    case 'concha':
      p.push(['A', mx, my - 1, 4, 3], ['a', mx + 1, my - 1, 1, 3]);
      break;
    case 'ovelha-de-pano':
      p.push(['W', mx, my - 1, 4, 3], ['A', mx + 3, my - 2, 2, 2], ['A', mx, my + 2, 1, 1], ['A', mx + 3, my + 2, 1, 1]);
      break;
    case 'pedra':
      p.push(['A', mx, my, 3, 3]);
      break;
    case 'graveto':
      p.push(['A', mx + 1, my - 6, 1, 8], ['A', mx + 2, my - 4]);
      break;
    case 'ancora':
      p.push(['O', mx + 1, my - 5, 1, 8], ['O', mx - 1, my + 2, 5, 1], ['O', mx, my - 5, 3, 1]);
      break;
    case 'panela':
      p.push(['O', mx, my + 1, 5, 3], ['A', mx - 1, my + 1, 1, 1], ['C', mx + 1, my, 3, 1]);
      break;
    case 'tabua':
      p.push(['A', mx, my - 8, 3, 14], ['a', mx + 1, my - 8, 1, 14]);
      break;
    case 'remo':
      // o remo do barqueiro: o cabo comprido passando da cabeça, a pá larga embaixo, gasta de tanto rio
      p.push(['A', mx + 1, my - 15, 1, 20], ['a', mx, my - 15, 3, 1], ['A', mx - 0, my + 4, 3, 6], ['a', mx + 1, my + 5, 1, 4]);
      break;
  }
  const coisa = v.corCoisa ?? '#8a5a2a';
  const paleta: Record<string, string> = {
    K: '#140c22',
    R: '#a42a2a',
    o: '#6a6a72',
    P: v.pele,
    p: tom(v.pele, -0.2),
    r: tom(v.pele, -0.12),
    H: v.corCabelo,
    w: tom(v.pele, 0.35),
    W: '#f0ece0',
    E: '#140c22',
    m: tom(v.pele, -0.45),
    c: tom(v.pele, -0.3),
    T: v.corRoupa,
    t: tom(v.corRoupa, -0.25),
    D: v.corDetalhe,
    d: tom(v.corDetalhe, -0.25),
    Y: tom(v.corDetalhe, -0.15),
    B: '#3a2414',
    A: coisa,
    a: tom(coisa, -0.3),
    O: '#a8a8b0',
    C: '#e8582a',
    G: '#6ab83a',
  };
  return { grade: desenhar(18, 28, p), paleta };
}
