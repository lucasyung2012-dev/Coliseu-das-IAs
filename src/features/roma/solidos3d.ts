import * as THREE from 'three';
import { baseDe, LARGURA, ALTURA, RUA, type Roma } from '@/game/roma/romaNova';
import { alturaDoChao } from './relevo';
import { escurecer, sorteio, tela, textura } from './pixel3d';
import { fixar } from './descartar3d';

/** Os enfeites desenhados com mais de um quadradinho de largura na fileira de baixo (o sólido deles é essa fileira). */
const LARGOS: Record<string, number> = { engrenagem: 2, barris: 2, 'canos-empilhados': 2, sucata: 2, banca: 3, carroca: 3, 'carrinho-farinha': 2 };

/**
 * O QUE BLOQUEIA, EM PÉ (06/12/2026, o Lucas: "tem um monte de barreira invisível"). No 3D, os muros, as
 * muretas, as cercas vivas, as paredes soltas, os bancos, as fontes, as colunas e o entulho eram só pintados
 * no chão: pareciam chão, mas não deixavam passar. Agora cada um vira um bloco em pé, da altura de verdade,
 * em pixel. (As árvores soltas da cidade viram árvores em pé em arredores3d.)
 */

type Tipo = 'muro' | 'mureta' | 'parede' | 'sebe' | 'banco' | 'fonte' | 'coluna' | 'entulho' | 'banca' | 'movel';

const DO_LADRILHO: Partial<Record<number, Tipo>> = {
  [RUA.MURO]: 'muro',
  [RUA.MURETA]: 'mureta',
  [RUA.PAREDE]: 'parede',
  [RUA.SEBE]: 'sebe',
  [RUA.BANCO]: 'banco',
  [RUA.FONTE]: 'fonte',
  [RUA.COLUNA]: 'coluna',
  [RUA.ENTULHO]: 'entulho',
  [RUA.BANCA]: 'banca',
  [RUA.MOVEL]: 'movel',
};

/** A forma de cada um: largura (x e z, em quadradinhos) e altura. */
const FORMA: Record<Tipo, { larg: number; fundo: number; alto: number }> = {
  muro: { larg: 1, fundo: 1, alto: 1.7 },
  mureta: { larg: 1, fundo: 0.8, alto: 0.6 },
  parede: { larg: 1, fundo: 1, alto: 2.2 },
  sebe: { larg: 0.96, fundo: 0.9, alto: 0.95 },
  banco: { larg: 0.9, fundo: 0.45, alto: 0.42 },
  fonte: { larg: 0.96, fundo: 0.96, alto: 0.55 },
  coluna: { larg: 0.42, fundo: 0.42, alto: 2.4 },
  entulho: { larg: 0.85, fundo: 0.8, alto: 0.5 },
  banca: { larg: 0.95, fundo: 0.8, alto: 0.85 },
  movel: { larg: 0.8, fundo: 0.8, alto: 0.75 },
};

/** Pinta um quadradinho 16 × 16 de cada material (o lado e o topo). */
function pintar(tipo: Tipo, topo: boolean): HTMLCanvasElement {
  const c = tela(16, 16);
  const g = c.getContext('2d');
  if (!g) return c;
  const s = sorteio(tipo.length * 31 + (topo ? 7 : 0));
  const r = (x: number, y: number, w: number, h: number, cor: string) => {
    g.fillStyle = cor;
    g.fillRect(x, y, w, h);
  };
  const pedras = (cor: string, linha: string, alto: number) => {
    r(0, 0, 16, 16, cor);
    for (let y = 0; y < 16; y += alto) {
      r(0, y, 16, 1, linha);
      for (let x = (y / alto) % 2 ? 0 : 4; x < 16; x += 8) r(x, y, 1, alto, linha);
    }
    for (let k = 0; k < 6; k++) r(Math.floor(s() * 15), Math.floor(s() * 15), 1, 1, escurecer(cor, 0.85 + s() * 0.3));
  };
  switch (tipo) {
    case 'muro':
      if (topo) {
        r(0, 0, 16, 16, '#b8ae98');
        r(0, 0, 16, 2, '#d0c6ae');
        for (let k = 0; k < 4; k++) r(Math.floor(s() * 14), 3 + Math.floor(s() * 12), 2, 1, '#6e8a4a');
      } else pedras('#a89c84', '#7c705c', 4);
      break;
    case 'mureta':
      if (topo) r(0, 0, 16, 16, '#d4cab2');
      else pedras('#c4b89c', '#8e8470', 4);
      break;
    case 'parede':
      if (topo) {
        r(0, 0, 16, 16, '#9a5a3a');
        for (let y = 2; y < 16; y += 4) r(0, y, 16, 1, '#7a4428');
      } else {
        r(0, 0, 16, 16, '#d8ccb0');
        r(0, 12, 16, 4, '#b8ac90');
        for (let k = 0; k < 3; k++) r(Math.floor(s() * 14), Math.floor(s() * 11), 1, 2 + Math.floor(s() * 3), '#b0a488');
      }
      break;
    case 'sebe':
      r(0, 0, 16, 16, topo ? '#4e7a3a' : '#3e6a30');
      for (let k = 0; k < 26; k++) r(Math.floor(s() * 15), Math.floor(s() * 15), 2, 1, s() < 0.5 ? '#6a9a4a' : '#2e5424');
      break;
    case 'banco':
      r(0, 0, 16, 16, '#d8d0bc');
      r(0, 0, 16, 3, '#ece4d2');
      if (!topo) r(2, 8, 12, 8, '#a89e8a');
      break;
    case 'fonte':
      if (topo) {
        r(0, 0, 16, 16, '#c8c0aa');
        r(2, 2, 12, 12, '#4a8ab0');
        r(4, 4, 4, 2, '#8ac4e0');
        r(9, 9, 3, 1, '#8ac4e0');
      } else pedras('#d0c8b4', '#a49c88', 8);
      break;
    case 'coluna':
      r(0, 0, 16, 16, '#ece6d6');
      if (!topo) for (let x = 1; x < 16; x += 3) r(x, 0, 1, 16, '#c8c0ae');
      break;
    case 'entulho':
      r(0, 0, 16, 16, '#8a7e6a');
      for (let k = 0; k < 10; k++) r(Math.floor(s() * 13), Math.floor(s() * 13), 3, 2, s() < 0.5 ? '#a89a80' : '#6a604e');
      break;
    case 'banca':
      if (topo) {
        for (let x = 0; x < 16; x += 4) r(x, 0, 4, 16, (x / 4) % 2 ? '#e8d8b0' : '#b8443a');
      } else {
        r(0, 0, 16, 16, '#8a6440');
        r(0, 0, 16, 3, '#b8443a');
        for (let k = 0; k < 5; k++) r(1 + k * 3, 5, 2, 2, ['#e8a040', '#c84a3a', '#7aa04a', '#e8d04a', '#a85aa0'][k]!);
      }
      break;
    case 'movel':
      r(0, 0, 16, 16, '#8a6a44');
      r(0, 0, 16, 1, '#5a4228');
      r(0, 15, 16, 1, '#5a4228');
      if (!topo) {
        r(0, 0, 1, 16, '#5a4228');
        r(15, 0, 1, 16, '#5a4228');
        r(1, 7, 14, 1, '#6a5034');
      }
      break;
  }
  return c;
}

let mats: Map<Tipo, THREE.MeshBasicMaterial[]> | null = null;
let caixa: THREE.BoxGeometry | null = null;
let cilindro: THREE.CylinderGeometry | null = null;
function materiais(tipo: Tipo): THREE.MeshBasicMaterial[] {
  mats ??= new Map();
  let m = mats.get(tipo);
  if (!m) {
    const lado = fixar(textura(pintar(tipo, false)));
    const topo = fixar(textura(pintar(tipo, true)));
    const mk = (t: THREE.Texture, k: number) => fixar(new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(k, k, k) }));
    // a caixa: +x, -x, +y (topo), -y, +z (a frente, para a câmera), -z
    m = [mk(lado, 0.8), mk(lado, 0.8), mk(topo, 1), mk(lado, 0.5), mk(lado, 0.95), mk(lado, 0.7)];
    mats.set(tipo, m);
  }
  return m;
}

/** O que bloqueia neste pedaço do mapa, em pé (um bloco por tipo, todos de uma vez). */
export function solidosDoPedaco(ro: Roma, px: number, py: number, pedaco: number): THREE.Object3D[] {
  if (px < 0 || py < 0 || px * pedaco >= LARGURA || py * pedaco >= ALTURA) return [];
  caixa ??= fixar(new THREE.BoxGeometry(1, 1, 1));
  cilindro ??= fixar(new THREE.CylinderGeometry(0.5, 0.5, 1, 8));
  const g = ro.grades.rua;
  const x0 = px * pedaco;
  const y0 = py * pedaco;
  const x1 = Math.min(LARGURA, x0 + pedaco);
  const y1 = Math.min(ALTURA, y0 + pedaco);
  // o que já tem desenho em pé por cima (os prédios e os enfeites): esses ficam como estão
  const coberto = new Set<number>();
  for (const p of ro.predios) {
    if (p.x + p.w < x0 - 1 || p.x > x1 || baseDe(p) < y0 - 3 || p.y > y1) continue;
    for (let y = p.y; y < baseDe(p); y++) for (let x = p.x; x < p.x + p.w; x++) coberto.add(y * LARGURA + x);
  }
  for (const e of ro.enfeites)
    if (e.x >= x0 - 3 && e.x <= x1 && e.y >= y0 - 1 && e.y <= y1 + 1) {
      coberto.add(e.y * LARGURA + e.x);
      // o barco puxado para a areia ocupa três quadradinhos: o desenho dele já é o que bloqueia
      if (e.tipo === 'barco-rio') for (let dx = 1; dx < 3; dx++) coberto.add(e.y * LARGURA + e.x + dx);
      // (14/12) a peça da rua com um móvel maior que um quadradinho: o móvel inteiro é o que bloqueia
      if (e.tipo === 'peca') for (let dy = 0; dy < (e.h ?? 1); dy++) for (let dx = 0; dx < (e.w ?? 1); dx++) coberto.add((e.y + dy) * LARGURA + e.x + dx);
      // (14/12, caça aos bugs: os postes brancos do lado da engrenagem e da banca) os desenhos largos já são o que
      // bloqueia a fileira deles inteira
      const largura = LARGOS[e.tipo];
      if (largura) for (let dx = 1; dx < largura; dx++) coberto.add(e.y * LARGURA + e.x + dx);
      // (16/12, "a estátua parece quebrada") o pedestal do Censor ocupa 2 x 2 quadradinhos de coluna: sem isso, três
      // colunas brancas soltas apareciam do lado da estátua quando a câmera girava (de frente ficavam escondidas)
      if (e.tipo === 'estatua-censor') for (let dy = -1; dy <= 0; dy++) for (let dx = 0; dx < 2; dx++) coberto.add((e.y + dy) * LARGURA + e.x + dx);
    }
  for (const o of ro.obstaculos) if (o.andar === 'rua' && o.x >= x0 - 1 && o.x <= x1 && o.y >= y0 - 1 && o.y <= y1) coberto.add(o.y * LARGURA + o.x);
  const porTipo = new Map<Tipo, THREE.Matrix4[]>();
  const mt = new THREE.Matrix4();
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const k = y * LARGURA + x;
      const tipo = DO_LADRILHO[g[k]!];
      if (!tipo || coberto.has(k)) continue;
      const f = FORMA[tipo];
      // o chão embaixo pode ser torto: o bloco começa um pouco abaixo do ponto mais baixo
      const cx = x + 0.5;
      const cz = y + 0.5;
      const baixo = Math.min(alturaDoChao(x, y), alturaDoChao(x + 1, y), alturaDoChao(x, y + 1), alturaDoChao(x + 1, y + 1));
      const alto = alturaDoChao(cx, cz) + f.alto;
      const h = alto - baixo + 0.3;
      // o muro e a mureta encostam no vizinho do mesmo tipo (fica um muro contínuo, não blocos soltos)
      mt.compose(new THREE.Vector3(cx, baixo - 0.3 + h / 2, cz - (tipo === 'banco' ? 0.15 : 0)), new THREE.Quaternion(), new THREE.Vector3(f.larg, h, f.fundo));
      const l = porTipo.get(tipo) ?? [];
      l.push(mt.clone());
      porTipo.set(tipo, l);
    }
  const lista: THREE.Object3D[] = [];
  for (const [tipo, ms] of porTipo) {
    const geo = tipo === 'coluna' ? cilindro : caixa;
    const mat = tipo === 'coluna' ? materiais(tipo)[4]! : materiais(tipo);
    const im = new THREE.InstancedMesh(geo, mat, ms.length);
    ms.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    lista.push(im);
  }
  return lista;
}
