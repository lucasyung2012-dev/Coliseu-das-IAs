import * as THREE from 'three';
import { baseDe, FACHADA, LARGURA, ALTURA, PEDACO, RUA, type Hora, type Predio, type Roma } from '@/game/roma/romaNova';
import { MIRANTES, campoDoZoom, limitarGiro, limitarZoom, type DadosDoMirante, type IdMirante } from '@/game/roma/lunetas';
import { alturaComMorros, arvoreSolta, arvoresDoPedaco, COR, costa, dentro, eFora, FAROL, juntarArvores, oQueTem, type ArvoreSolta } from './arredores3d';
import { tela, textura } from './pixel3d';
import { alturaDoChao } from './relevo';
import { criarCeu, type Ceu } from './ceu3d';
import { formaDe, jeitoDoTelhado, montarPredio } from './predios3d';
import { montarArquitetura } from './arquitetura3d';
import { caixaDoEnfeite, pintarEnfeite, PX } from './desenhoRoma';
import { animarVapor, criarVapor } from './vapor3d';

/**
 * A VISTA DOS MIRANTES (Roma 3D, passo 6, 05/12/2026; refeita em 16/12/2026). Lá do alto, a câmera sai do
 * gladiador e mostra a cidade inteira até o mar, pela luneta do lugar (lunetas.ts): o farol de Óstia, o Terraço
 * do Céu do Observatório e o Castelo da Água. Arrastando, olha em volta; com a pinça, a rodinha ou os botões + e
 * -, chega perto (a moldura redonda da lente aparece).
 *
 * 16/12/2026 (o Lucas: "a cidade lá de cima são caixas coloridas sem nada, o céu é creme"): a maquete ficou mais
 * bonita, sem ficar pesada para o iPhone (uns 100 desenhos por quadro):
 * - o céu de verdade (ceu3d.ts): o degradê da hora, as nuvens, o sol ou a lua, e de noite as três estrelas em
 *   cima do Coliseu (a constelação OS TRÊS);
 * - os MARCOS são os prédios de verdade da cidade (predios3d.ts): o Coliseu, o Panteão, os templos, a Basílica, a
 *   Cúria, as termas, o Observatório, o Castelo da Água, a Biblioteca e o farol; os arcos do aqueduto também, e o
 *   aqueduto continua pelo campo até os montes;
 * - as casas são caixas com janelas e telhado de telha (o mesmo jeito do telhado da cidade), todas numa malha só;
 * - o chão tem as ruas, as praças e os jardins; o rio e o mar brilham (a água anda); os barcos no porto e no rio;
 * - as árvores das ruas e do campo (numa malha só), os pássaros voando em roda e a fumaça das chaminés.
 */

/** A parte do mundo que a maquete cobre (quadradinhos). Para leste vai mais longe: o aqueduto chegando dos montes. */
const AREA = { x0: -100, x1: 420, y0: -60, y1: 300 };
/** Pixels de chão por quadradinho. */
const PXM = 4;

/** Os prédios que entram de verdade (o modelo da cidade): os que se reconhecem de longe. */
export function ehMarco(p: Predio): boolean {
  const f = formaDe(p);
  if (f !== 'casa' && f !== 'insula') return true;
  return p.jeito === 'castelo-agua' || p.jeito === 'biblioteca';
}

/** Onde fica o olho em cada mirante (no mapa: x e z; e a altura) e para onde fica o Coliseu (as três estrelas). */
export interface PontoDeVista {
  id: IdMirante;
  dados: DadosDoMirante;
  x: number;
  y: number;
  z: number;
  /** No farol, o olho anda em volta da lanterna (o meio da torre fica atrás): o raio dessa volta. */
  volta: number;
}

export function pontoDoMirante(ro: Roma, id: IdMirante): PontoDeVista {
  const dados = MIRANTES[id];
  if (id === 'farol') {
    // o alto da torre (predios3d.ts): a base, a beirada e os três andares; o olho na galeria da lanterna
    const p = ro.predios.find((q) => q.id === 'farol');
    const cx = p ? p.x + p.w / 2 : FAROL.x + 0.5;
    const cz = p ? (p.y + baseDe(p)) / 2 : FAROL.y - 0.5;
    const frente = p ? Math.max(alturaDoChao(p.x, baseDe(p)), alturaDoChao(p.x + p.w, baseDe(p))) : 0;
    const topo = frente + FACHADA + 0.4 + 0.3 + 4.6 + 0.25 + 3.2 + 0.25 + 1.9 + 0.25;
    return { id, dados, x: cx, y: topo + 1.0, z: cz, volta: 1.3 };
  }
  if (id === 'observatorio') {
    // o telescópio escondido na beira do Terraço do Céu
    const c = ro.coisas.find((q) => q.mirante === 'observatorio' && q.andar === 'rua');
    const x = (c?.x ?? 245) + 0.5;
    const z = (c?.y ?? 41) - 0.5;
    return { id, dados, x, y: alturaDoChao(x, z) + 2.2, z, volta: 0 };
  }
  // o Castelo da Água: o terraço do mirante, lá em cima, na beira de trás (o aqueduto chega pela direita, de leste,
  // e passa na frente em diagonal; por cima dele, a Baixada e o Coliseu)
  const p = ro.predios.find((q) => q.jeito === 'castelo-agua');
  const x = p ? p.x + p.w * 0.5 : 228;
  const z = p ? p.y + 0.5 : 58.5;
  return { id, dados, x, y: alturaDoChao(x, z) + 10, z, volta: 0 };
}

// ------------------------------------------------------------------ as malhas juntas (um desenho para muitas coisas)
type V3 = [number, number, number];
class Junta {
  pos: number[] = [];
  uv: number[] = [];
  cor: number[] = [];
  /** Um quadrilátero a, b, c, d (no sentido anti-horário visto de fora) com as coordenadas de textura de cada canto. */
  quad(a: V3, b: V3, c: V3, d: V3, cor: THREE.Color, u: [number, number, number, number] = [0, 1, 1, 0], v: [number, number, number, number] = [0, 0, 1, 1]) {
    const p = [a, b, c, a, c, d];
    const uu = [u[0], u[1], u[2], u[0], u[2], u[3]];
    const vv = [v[0], v[1], v[2], v[0], v[2], v[3]];
    for (let k = 0; k < 6; k++) {
      this.pos.push(...p[k]!);
      this.uv.push(uu[k]!, vv[k]!);
      this.cor.push(cor.r, cor.g, cor.b);
    }
  }
  tri(a: V3, b: V3, c: V3, cor: THREE.Color, uv: [number, number, number, number, number, number] = [0, 0, 1, 0, 0.5, 1]) {
    for (const [k, p] of [a, b, c].entries()) {
      this.pos.push(...p);
      this.uv.push(uv[k * 2]!, uv[k * 2 + 1]!);
      this.cor.push(cor.r, cor.g, cor.b);
    }
  }
  /** Uma caixa (de x0 a x1, y0 a y1, z0 a z1) com as faces mais claras ou escuras pelo lado. */
  caixa(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, cor: THREE.Color) {
    const c = (k: number) => cor.clone().multiplyScalar(k);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], c(1));
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], c(0.7));
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], c(0.88));
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], c(0.78));
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], c(1.08));
  }
  malha(mat: THREE.Material): THREE.Mesh {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.cor, 3));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, mat);
  }
}

// ------------------------------------------------------------------ as texturas pequenas (repetidas)
/** A parede com janelas: 4 × 4 janelas diferentes (abertas, com veneziana, fechadas; de noite, umas acesas). */
function pintarJanelas(noite: boolean): HTMLCanvasElement {
  const c = tela(64, 64);
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = '#f2f0ea';
  g.fillRect(0, 0, 64, 64);
  let s = 5;
  const sorte = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const X = i * 16;
      const Y = j * 16;
      const r = sorte();
      // a linha do andar (embaixo de cada fileira)
      g.fillStyle = '#cfc9bc';
      g.fillRect(X, Y + 15, 16, 1);
      const acesa = noite && r < 0.45;
      if (!noite && r > 0.82) continue; // um pedaço de parede sem janela
      // a moldura clara, o vidro (ou a veneziana) e o peitoril
      g.fillStyle = '#d8d2c4';
      g.fillRect(X + 4, Y + 3, 8, 10);
      g.fillStyle = acesa ? '#ffd47a' : r < 0.2 ? '#9a7450' : r < 0.35 ? '#6a8a62' : '#4a423a';
      g.fillRect(X + 5, Y + 4, 6, 8);
      if (!acesa && r >= 0.35) {
        g.fillStyle = '#2e2822';
        g.fillRect(X + 5, Y + 4, 6, 2);
      } else if (!acesa) {
        g.fillStyle = 'rgba(0,0,0,0.25)';
        for (let y = Y + 5; y < Y + 12; y += 2) g.fillRect(X + 5, y, 6, 1);
      }
      g.fillStyle = '#ffffff';
      g.fillRect(X + 4, Y + 12, 8, 1);
    }
  return c;
}

/** As telhas: fileiras com a sombra embaixo e as juntas desencontradas. */
function pintarTelhas(): HTMLCanvasElement {
  const c = tela(16, 16);
  const g = c.getContext('2d');
  if (!g) return c;
  for (let j = 0; j < 4; j++) {
    g.fillStyle = '#f4f4f4';
    g.fillRect(0, j * 4, 16, 3);
    g.fillStyle = '#a8a8a8';
    g.fillRect(0, j * 4 + 3, 16, 1);
    g.fillStyle = '#c8c8c8';
    for (let x = (j % 2) * 2; x < 16; x += 4) g.fillRect(x, j * 4, 1, 3);
  }
  return c;
}

/** A água: o azul com as linhas da correnteza e os pontinhos que brilham (a textura anda: a água brilha). */
function pintarAgua(mar: boolean): HTMLCanvasElement {
  const c = tela(32, 32);
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = mar ? '#3a6c98' : '#4a7a88';
  g.fillRect(0, 0, 32, 32);
  let s = mar ? 3 : 9;
  const sorte = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let k = 0; k < 18; k++) {
    g.fillStyle = sorte() < 0.5 ? (mar ? '#356690' : '#3e6c7a') : mar ? '#4a80b0' : '#5a8a98';
    g.fillRect(Math.floor(sorte() * 32), Math.floor(sorte() * 32), 4 + Math.floor(sorte() * 5), 1);
  }
  for (let k = 0; k < 5; k++) {
    g.fillStyle = k < 2 ? '#ffffff' : '#bfe0f4';
    g.fillRect(Math.floor(sorte() * 31), Math.floor(sorte() * 32), k < 2 ? 2 : 1, 1);
  }
  return c;
}

const repetir = (t: THREE.Texture) => {
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
};

// ------------------------------------------------------------------ o chão
function corDoChao(t: number): string {
  switch (t) {
    case RUA.GRAMA: case RUA.SEBE: case RUA.ARVORE: return '#6f9a4a';
    case RUA.RIO: return '#4a7a88';
    case RUA.PISCINA: return '#4a9ab8';
    case RUA.LAGO: return '#3e6a5a';
    case RUA.TRILHA: return '#8a7454';
    case RUA.MARMORE: case RUA.COLUNA: return '#e8e2d4';
    case RUA.TERRA: case RUA.AREIA: return '#b09068';
    case RUA.FONTE: return '#6aa0c0';
    case RUA.PAREDE: return '#a89878';
    case RUA.PRAIA: return '#e4d2a0';
    case RUA.MOLHE: return '#8a8478';
    default: return '#c4b898';
  }
}

/** O chão da maquete em pixel: as ruas com as pedras, os jardins, as praças de mármore, o campo e a praia. */
function pintarChao(ro: Roma): HTMLCanvasElement {
  const W = AREA.x1 - AREA.x0;
  const H = AREA.y1 - AREA.y0;
  const c = tela(W * PXM, H * PXM);
  const g = c.getContext('2d');
  if (!g) return c;
  const ruido = (x: number, y: number) => {
    const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let y = AREA.y0; y < AREA.y1; y++) {
    for (let x = AREA.x0; x < AREA.x1; x++) {
      const X = (x - AREA.x0) * PXM;
      const Y = (y - AREA.y0) * PXM;
      const n = ruido(x, y);
      if (eFora(ro, x, y)) {
        const o = oQueTem(x, y);
        const cores = COR[o];
        g.fillStyle = cores[Math.floor(n * 4) & 3]!;
        g.fillRect(X, Y, PXM, PXM);
        if (o === 'lavoura') {
          g.fillStyle = '#9a8644';
          g.fillRect(X, Y + ((x + y) & 1) * 2, PXM, 1);
        } else if (o === 'campo' && n < 0.3) {
          g.fillStyle = n < 0.1 ? '#86b05a' : '#5a8440';
          g.fillRect(X + (n * 37) % 3, Y + (n * 53) % 3, 1, 1);
        }
        continue;
      }
      const t = ro.grades.rua[y * LARGURA + x]!;
      const cor = corDoChao(t);
      g.fillStyle = cor;
      g.fillRect(X, Y, PXM, PXM);
      if (t === RUA.GRAMA || t === RUA.ARVORE || t === RUA.SEBE) {
        g.fillStyle = n < 0.5 ? '#7fa856' : '#5f8a40';
        g.fillRect(X + Math.floor(n * 3), Y + Math.floor(n * 7) % 3, 1, 1);
      } else if (t === RUA.MARMORE || t === RUA.COLUNA) {
        // as lajes grandes de mármore
        g.fillStyle = '#d4ccbc';
        if (x % 2 === 0) g.fillRect(X, Y, 1, PXM);
        if (y % 2 === 0) g.fillRect(X, Y, PXM, 1);
      } else if (t !== RUA.RIO && t !== RUA.PISCINA && t !== RUA.LAGO && t !== RUA.FONTE) {
        // a rua de pedra: a junta embaixo e de um lado, e uma pedra mais clara ou mais escura
        g.fillStyle = 'rgba(60,48,36,0.22)';
        g.fillRect(X, Y + PXM - 1, PXM, 1);
        g.fillRect(X + ((y & 1) ? 1 : 3), Y, 1, PXM - 1);
        if (n < 0.25) {
          g.fillStyle = n < 0.12 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.12)';
          g.fillRect(X + 1, Y + 1, 2, 2);
        }
      }
    }
  }
  return c;
}

// ------------------------------------------------------------------ as casas (numa malha só)
function montarCasas(ro: Roma, matParede: THREE.Material, matTelhado: THREE.Material): THREE.Group {
  const paredes = new Junta();
  const telhados = new Junta();
  const LJ = 1.5; // largura de uma janela (unidades)
  const AJ = 1.0; // altura de um andar
  for (const p of ro.predios) {
    if (ehMarco(p)) continue;
    const x0 = p.x;
    const x1 = p.x + p.w;
    const z0 = p.y;
    const z1 = baseDe(p);
    if (z1 - z0 < 0.5 || p.w < 0.5) continue;
    const frente = Math.max(alturaDoChao(x0, z1), alturaDoChao(x1, z1));
    const chao = Math.min(alturaDoChao(x0, z1), alturaDoChao(x1, z1), alturaDoChao(x0, z0), alturaDoChao(x1, z0)) - 0.5;
    const insula = formaDe(p) === 'insula';
    const topo = frente + Math.max(FACHADA, p.alto) + (insula ? 1.2 : 0);
    const cor = new THREE.Color(p.parede);
    const k = (f: number) => cor.clone().multiplyScalar(f);
    // as janelas começam no chão da frente (o andar de baixo tem janela também), a textura repete de andar em andar
    const v0 = (chao - frente) / AJ;
    const v1 = (topo - frente) / AJ;
    const lado = (a: V3, b: V3, comp: number, f: number) => {
      const c2: V3 = [b[0], topo, b[2]];
      const d2: V3 = [a[0], topo, a[2]];
      paredes.quad(a, b, c2, d2, k(f), [0, comp / LJ, comp / LJ, 0], [v0, v0, v1, v1]);
    };
    lado([x0, chao, z1], [x1, chao, z1], p.w, 1);
    lado([x1, chao, z0], [x0, chao, z0], p.w, 0.68);
    lado([x1, chao, z1], [x1, chao, z0], z1 - z0, 0.86);
    lado([x0, chao, z0], [x0, chao, z1], z1 - z0, 0.76);
    // o telhado: o mesmo jeito do telhado da cidade (duas águas, quatro águas ou o terraço com a mureta)
    const jt = jeitoDoTelhado(p);
    const ct = new THREE.Color(p.telhado);
    const t = (f: number) => ct.clone().multiplyScalar(f);
    const b = 0.18; // o beiral
    const X0 = x0 - b;
    const X1 = x1 + b;
    const Z0 = z0 - b;
    const Z1 = z1 + b;
    const fundo = z1 - z0;
    if (jt === 'terraco' || jt === 'cupula' || jt === 'outro') {
      telhados.quad([x0, topo, z1], [x1, topo, z1], [x1, topo, z0], [x0, topo, z0], t(1.12), [0, p.w, p.w, 0], [0, 0, fundo, fundo]);
      const m = 0.22;
      const cm = cor.clone().multiplyScalar(0.92);
      paredes.caixa(x0, topo, z1 - 0.12, x1, topo + m, z1, cm);
      paredes.caixa(x0, topo, z0, x1, topo + m, z0 + 0.12, cm);
      paredes.caixa(x0, topo, z0, x0 + 0.12, topo + m, z1, cm);
      paredes.caixa(x1 - 0.12, topo, z0, x1, topo + m, z1, cm);
      continue;
    }
    const sobe = Math.min(1.8, fundo * 0.3);
    const meioZ = (z0 + z1) / 2;
    const rampa = Math.hypot(sobe, fundo / 2 + b);
    if (jt === 'quatroAguas' && p.w > fundo * 0.6) {
      const r0 = Math.min((x0 + x1) / 2, x0 + fundo / 2);
      const r1 = Math.max((x0 + x1) / 2, x1 - fundo / 2);
      telhados.quad([X0, topo, Z1], [X1, topo, Z1], [r1, topo + sobe, meioZ], [r0, topo + sobe, meioZ], t(1), [0, p.w, p.w, 0], [0, 0, rampa / 0.5, rampa / 0.5]);
      telhados.quad([X1, topo, Z0], [X0, topo, Z0], [r0, topo + sobe, meioZ], [r1, topo + sobe, meioZ], t(0.72), [0, p.w, p.w, 0], [0, 0, rampa / 0.5, rampa / 0.5]);
      telhados.tri([X1, topo, Z1], [X1, topo, Z0], [r1, topo + sobe, meioZ], t(0.86), [0, 0, fundo, 0, fundo / 2, rampa / 0.5]);
      telhados.tri([X0, topo, Z0], [X0, topo, Z1], [r0, topo + sobe, meioZ], t(0.8), [0, 0, fundo, 0, fundo / 2, rampa / 0.5]);
      continue;
    }
    // duas águas, a cumeeira de leste a oeste
    telhados.quad([X0, topo, Z1], [X1, topo, Z1], [X1, topo + sobe, meioZ], [X0, topo + sobe, meioZ], t(1), [0, p.w, p.w, 0], [0, 0, rampa / 0.5, rampa / 0.5]);
    telhados.quad([X1, topo, Z0], [X0, topo, Z0], [X0, topo + sobe, meioZ], [X1, topo + sobe, meioZ], t(0.72), [0, p.w, p.w, 0], [0, 0, rampa / 0.5, rampa / 0.5]);
    // as empenas (o triângulo da parede embaixo do telhado), com a cor da parede
    paredes.tri([x1, topo, z1], [x1, topo, z0], [x1, topo + sobe, meioZ], k(0.86), [0, 0, 0, 0, 0, 0]);
    paredes.tri([x0, topo, z0], [x0, topo, z1], [x0, topo + sobe, meioZ], k(0.76), [0, 0, 0, 0, 0, 0]);
  }
  const g = new THREE.Group();
  g.name = 'casas';
  g.add(paredes.malha(matParede), telhados.malha(matTelhado));
  return g;
}

// ------------------------------------------------------------------ o aqueduto que vem dos montes (de longe)
/** O aqueduto continua pelo campo, a leste, arco depois de arco, até sumir nos montes. */
function montarAquedutoLonge(ro: Roma): THREE.Mesh {
  const j = new Junta();
  const pedra = new THREE.Color('#d4c8aa');
  const escura = new THREE.Color('#a89a7c');
  const linha = (x: number) => 65.5 - 5 * Math.sin((x - 257) / 46) - Math.max(0, x - 330) * 0.12;
  // o canal lá em cima desce de leve até a cidade (a água corre sozinha): os pilares é que mudam de altura com o chão
  const topo0 = alturaComMorros(ro, 257, 65.5) + 6.3;
  for (let x = 258; x < AREA.x1 + 60; x += 3.2) {
    const z = linha(x);
    const chao = alturaComMorros(ro, x, z);
    const topo = topo0 + (x - 258) * 0.012;
    // num morro mais alto que o canal, o aqueduto entra na terra (vira túnel): ali não tem arco
    if (chao > topo - 1.4) continue;
    const zn = linha(x + 3.2);
    // o pilar, a fileira de baixo do arco e o canal em cima
    j.caixa(x - 0.45, chao - 0.6, z - 0.6, x + 0.45, topo - 1.2, z + 0.6, pedra);
    j.caixa(x - 0.45, topo - 1.2, Math.min(z, zn) - 0.62, x + 2.75, topo - 0.75, Math.max(z, zn) + 0.62, escura);
    j.caixa(x - 0.5, topo - 0.75, Math.min(z, zn) - 0.66, x + 2.8, topo, Math.max(z, zn) + 0.66, pedra);
  }
  const m = j.malha(new THREE.MeshBasicMaterial({ vertexColors: true }));
  m.name = 'aqueduto-longe';
  return m;
}

// ------------------------------------------------------------------ os barcos
function montarBarcos(ro: Roma): { fixos: THREE.Mesh; mar: THREE.Group[] } {
  const j = new Junta();
  const casco = new THREE.Color('#6a4a32');
  const borda = new THREE.Color('#8a6a48');
  const vela = new THREE.Color('#f0e8d4');
  const barco = (x: number, z: number, y: number, comp: number, giro: number, comVela: boolean, dest: Junta) => {
    const c = Math.cos(giro);
    const s = Math.sin(giro);
    const P = (dx: number, dy: number, dz: number): V3 => [x + dx * c - dz * s, y + dy, z + dx * s + dz * c];
    const L = comp / 2;
    const W = comp * 0.2;
    // o casco: o fundo estreito, os lados abrindo, a proa em ponta
    dest.quad(P(-L, 0, W), P(L * 0.7, 0, W), P(L * 0.7, 0.35, W * 1.1), P(-L, 0.35, W * 1.1), casco);
    dest.quad(P(L * 0.7, 0, -W), P(-L, 0, -W), P(-L, 0.35, -W * 1.1), P(L * 0.7, 0.35, -W * 1.1), casco.clone().multiplyScalar(0.75));
    dest.tri(P(L * 0.7, 0, W), P(L, 0.1, 0), P(L * 0.7, 0.35, W * 1.1), casco);
    dest.tri(P(L, 0.1, 0), P(L * 0.7, 0, -W), P(L * 0.7, 0.35, -W * 1.1), casco.clone().multiplyScalar(0.75));
    dest.quad(P(-L, 0.35, W * 1.1), P(L * 0.7, 0.35, W * 1.1), P(L * 0.7, 0.35, -W * 1.1), P(-L, 0.35, -W * 1.1), borda);
    if (comVela) {
      dest.caixa(...P(-0.04, 0.35, -0.04), ...P(0.04, comp * 0.9, 0.04), borda);
      dest.quad(P(0, 0.6, -W * 1.3), P(0, 0.6, W * 1.3), P(0, comp * 0.85, W * 1.1), P(0, comp * 0.85, -W * 1.1), vela);
    }
  };
  for (const e of ro.enfeites) {
    if (e.tipo !== 'barco-rio') continue;
    barco(e.x + 0.5, e.y + 0.5, -0.2, 1.8, (e.x * 7 + e.y) % 2 ? 0 : Math.PI, (e.x + e.y) % 3 === 0, j);
  }
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const fixos = j.malha(mat);
  // os barcos que vêm e vão no mar (balançam devagar)
  const mar: THREE.Group[] = [];
  for (let i = 0; i < 7; i++) {
    const jj = new Junta();
    const bx = FAROL.x - 30 + i * 22 + ((i * 37) % 9);
    const bz = costa(bx) + 22 + ((i * 53) % 30);
    barco(0, 0, 0, 3.2, 0, true, jj);
    const m = jj.malha(mat);
    const g = new THREE.Group();
    g.add(m);
    g.position.set(bx, -0.45, bz);
    g.rotation.y = (i * 1.7) % (Math.PI * 2);
    g.userData.fase = i * 1.3;
    mar.push(g);
  }
  return { fixos, mar };
}

// ------------------------------------------------------------------ os pássaros
function criarPassaros(): THREE.Group {
  const g = new THREE.Group();
  const geo = new THREE.BufferGeometry();
  // um V: duas asas (o meio em 0,0,0; as pontas sobem e descem batendo)
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.9, 0.3, 0, 0, 0, 0.12, 0, 0, -0.12, 0.9, 0.3, 0, 0, 0, -0.12, 0, 0, 0.12], 3));
  const mat = new THREE.MeshBasicMaterial({ color: '#2a2622', side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.userData.ave = { raio: 18 + (i % 3) * 9, cx: 150 + (i % 4) * 28, cz: 110 + (i % 3) * 22, alto: 22 + (i % 5) * 3, vel: 0.00012 + (i % 4) * 0.00003, fase: i * 0.7 };
    m.scale.setScalar(1.1);
    g.add(m);
  }
  return g;
}

function animarPassaros(g: THREE.Group, tempo: number) {
  for (const m of g.children) {
    const a = m.userData.ave as { raio: number; cx: number; cz: number; alto: number; vel: number; fase: number };
    const t = tempo * a.vel + a.fase;
    m.position.set(a.cx + Math.cos(t) * a.raio, a.alto + Math.sin(t * 3) * 1.2, a.cz + Math.sin(t) * a.raio);
    m.rotation.y = -t;
    m.scale.y = 1.1 * (0.35 + 0.65 * Math.abs(Math.sin(tempo / 140 + a.fase * 5)));
  }
}

// ------------------------------------------------------------------ a maquete inteira
interface Maquete {
  g: THREE.Group;
  matParede: THREE.MeshBasicMaterial;
  janelas: { dia: THREE.Texture; noite: THREE.Texture };
  aguas: THREE.Texture[];
  mar: THREE.Group[];
  passaros: THREE.Group;
  vapores: THREE.Points[];
  farol: THREE.Group | null;
}

function montarMaquete(ro: Roma): Maquete {
  const g = new THREE.Group();
  const W = AREA.x1 - AREA.x0;
  const H = AREA.y1 - AREA.y0;
  // o chão, com o relevo dos morros
  const geo = new THREE.PlaneGeometry(W, H, W / 2, H / 2);
  geo.rotateX(-Math.PI / 2);
  geo.translate(AREA.x0 + W / 2, 0, AREA.y0 + H / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, alturaComMorros(ro, pos.getX(i), pos.getZ(i)));
  const chao = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(pintarChao(ro)) }));
  g.add(chao);
  // o campo continua até o horizonte (embaixo de tudo), e o mar a sudoeste
  const campo = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: '#7a9a56' }));
  campo.rotation.x = -Math.PI / 2;
  campo.position.set(160, -0.9, 100);
  g.add(campo);
  const aguaMar = repetir(textura(pintarAgua(true)));
  aguaMar.repeat.set(220, 110);
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(1760, 880), new THREE.MeshBasicMaterial({ map: aguaMar }));
  mar.rotation.x = -Math.PI / 2;
  mar.position.set(0, -0.62, costa(0) + 438);
  g.add(mar);
  // o rio (os quadradinhos de rio dentro do mapa e o que continua fora dele), brilhando
  const aguaRio = repetir(textura(pintarAgua(false)));
  const rio = new Junta();
  const branco = new THREE.Color('#ffffff');
  for (let y = AREA.y0; y < AREA.y1; y++)
    for (let x = AREA.x0; x < AREA.x1; x++) {
      const ehRio = dentro(x, y) ? ro.grades.rua[y * LARGURA + x] === RUA.RIO : eFora(ro, x, y) && oQueTem(x, y) === 'rio';
      if (!ehRio) continue;
      const h = dentro(x, y) ? -0.2 : -0.3;
      rio.quad([x, h, y + 1], [x + 1, h, y + 1], [x + 1, h, y], [x, h, y], branco, [x / 4, (x + 1) / 4, (x + 1) / 4, x / 4], [(y + 1) / 4, (y + 1) / 4, y / 4, y / 4]);
    }
  if (rio.pos.length) g.add(rio.malha(new THREE.MeshBasicMaterial({ map: aguaRio, vertexColors: true, side: THREE.DoubleSide })));
  // as casas (janelas e telhas) numa malha só
  const janelas = { dia: repetir(textura(pintarJanelas(false))), noite: repetir(textura(pintarJanelas(true))) };
  const telhas = repetir(textura(pintarTelhas()));
  const matParede = new THREE.MeshBasicMaterial({ map: janelas.dia, vertexColors: true, side: THREE.DoubleSide });
  const matTelhado = new THREE.MeshBasicMaterial({ map: telhas, vertexColors: true, side: THREE.DoubleSide });
  g.add(montarCasas(ro, matParede, matTelhado));
  // os marcos: os prédios de verdade da cidade
  let farol: THREE.Group | null = null;
  for (const p of ro.predios) {
    if (!ehMarco(p)) continue;
    const m = montarPredio(p);
    if (p.id === 'farol') farol = m;
    g.add(m);
  }
  // os arcos de pedra e o aqueduto (os de verdade) e o aqueduto que continua pelo campo
  for (const e of ro.enfeites) {
    if (!['arco-pilar', 'arco-viga', 'arco-aqueduto', 'pilar-aqueduto'].includes(e.tipo)) continue;
    const k = caixaDoEnfeite(e);
    const c = tela(k.w * PX, k.h * PX);
    const cx = c.getContext('2d');
    if (cx) pintarEnfeite(cx, e);
    const arq = montarArquitetura(e, c, alturaDoChao);
    if (arq) g.add(arq);
  }
  g.add(montarAquedutoLonge(ro));
  // as árvores: as do campo e dos jardins (por pedaço) e as das ruas, tudo numa malha por tipo
  const arvores: ArvoreSolta[] = [];
  for (let py = Math.floor(AREA.y0 / PEDACO); py < Math.ceil(AREA.y1 / PEDACO); py++)
    for (let px = Math.floor(AREA.x0 / PEDACO); px < Math.ceil(AREA.x1 / PEDACO); px++) arvores.push(...arvoresDoPedaco(ro, px, py, PEDACO));
  for (const e of ro.enfeites) {
    const tipo = e.tipo === 'cipreste' ? 0 : e.tipo === 'pinheiro' ? 1 : e.tipo === 'loureiro' ? 2 : -1;
    if (tipo < 0) continue;
    arvores.push(arvoreSolta(tipo as 0 | 1 | 2, e.x + 0.5, alturaDoChao(e.x + 0.5, e.y + 0.5), e.y + 0.5, tipo === 1 ? 1.15 : 0.95));
  }
  for (const a of juntarArvores(arvores, true)) g.add(a);
  // os barcos
  const barcos = montarBarcos(ro);
  g.add(barcos.fixos, ...barcos.mar);
  // a fumaça das chaminés (as oficinas de fogo grandes)
  const vapores: THREE.Points[] = [];
  for (const id of ['padaria', 'ferraria', 'forja-ludus', 'fundicao', 'termas-agripa']) {
    const p = ro.predios.find((q) => q.jeito === id || q.id === id);
    if (!p) continue;
    const x = p.x + p.w * 0.7;
    const z = p.y + (baseDe(p) - p.y) * 0.4;
    const v = criarVapor(x, alturaDoChao(x, baseDe(p)) + Math.max(FACHADA, p.alto) + 1.6, z, p.x + p.y);
    (v.material as THREE.PointsMaterial).size = 2;
    vapores.push(v);
    g.add(v);
  }
  const passaros = criarPassaros();
  g.add(passaros);
  return { g, matParede, janelas, aguas: [aguaMar, aguaRio], mar: barcos.mar, passaros, vapores, farol };
}

/** Para que lados (direção no chão, a partir do mirante) fica o mar: lá o horizonte não tem morro. */
const ladoDoMarDe = (ox: number, oz: number) => (x: number, z: number) => {
  const px = ox + x * 250;
  const pz = oz + z * 250;
  return pz > costa(px) + 4;
};

export function criarMirante(ro: Roma) {
  const cena = new THREE.Scene();
  cena.background = new THREE.Color('#cddcec');
  cena.fog = new THREE.Fog('#cddcec', 140, 520);
  const cam = new THREE.PerspectiveCamera(campoDoZoom(1), 1, 0.3, 1200);
  let maquete: Maquete | null = null;
  let ceu: Ceu | null = null;
  let ceuDe: IdMirante | null = null;
  let ponto: PontoDeVista = pontoDoMirante(ro, 'observatorio');
  let giro = ponto.dados.giro;
  let incl = ponto.dados.incl;
  let alvoGiro = giro;
  let alvoIncl = incl;
  let zoom = 1;
  let alvoZoom = 1;
  let horaAgora: Hora = 'manha';
  let fracaoAgora = 0.15;
  const coliseu = ro.predios.find((p) => p.jeito === 'coliseu');
  return {
    /** Monta a maquete na primeira vez (demora um pouquinho). */
    preparar() {
      if (maquete) return;
      maquete = montarMaquete(ro);
      cena.add(maquete.g);
    },
    /** De onde se olha: o farol, o Terraço do Céu ou o Castelo da Água (lunetas.ts). */
    ponto(qual: IdMirante) {
      ponto = pontoDoMirante(ro, qual);
      giro = alvoGiro = ponto.dados.giro;
      incl = alvoIncl = ponto.dados.incl;
      zoom = alvoZoom = 1;
      // o céu de cada mirante: sem morro no horizonte para o lado do mar visto DAQUI
      if (ceuDe !== qual) {
        if (ceu) cena.remove(ceu.grupo);
        ceu = criarCeu(1000, ladoDoMarDe(ponto.x, ponto.z));
        cena.add(ceu.grupo);
        ceuDe = qual;
      }
      // as três estrelas ficam em cima do Coliseu (visto daqui)
      if (coliseu) ceu?.tresEstrelas({ x: coliseu.x + coliseu.w / 2 - ponto.x, z: (coliseu.y + baseDe(coliseu)) / 2 - ponto.z });
      this.hora(horaAgora, fracaoAgora);
    },
    /** A hora do jogo: o céu, a cor da névoa, as janelas acesas de noite e a luz do farol. */
    hora(h: Hora, fracao: number) {
      horaAgora = h;
      fracaoAgora = fracao;
      if (!ceu) return;
      ceu.hora(h, fracao);
      (cena.background as THREE.Color).copy(ceu.horizonte);
      (cena.fog as THREE.Fog).color.copy(ceu.horizonte);
      if (maquete) {
        const mapa = h === 'noite' ? maquete.janelas.noite : maquete.janelas.dia;
        if (maquete.matParede.map !== mapa) {
          maquete.matParede.map = mapa;
          maquete.matParede.needsUpdate = true;
        }
        const feixe = maquete.farol?.getObjectByName('feixe-do-farol');
        if (feixe) feixe.visible = h !== 'manha';
      }
    },
    arrastar(dGiro: number, dIncl: number) {
      alvoGiro = limitarGiro(alvoGiro + dGiro, ponto.dados);
      alvoIncl = Math.max(ponto.dados.inclMin, Math.min(ponto.dados.inclMax, alvoIncl + dIncl));
    },
    /** O zoom (1 = o olho; até o máximo da luneta). */
    zoomPara(z: number) {
      alvoZoom = limitarZoom(z, ponto.dados.zoomMax);
    },
    /** O zoom que se quer agora (para os botões e a pinça) e o que aparece (para a moldura da lente). */
    zoomAlvo: () => alvoZoom,
    zoomVisto: () => zoom,
    zoomMax: () => ponto.dados.zoomMax,
    nome: () => ponto.dados.nome,
    desenhar(r: THREE.WebGLRenderer, filtro: { desenhar: (r: THREE.WebGLRenderer, c: THREE.Scene, k: THREE.Camera) => void }, tempo: number, abriu: number, dt: number, visivel = 1) {
      const el = r.domElement;
      const k = 1 - Math.exp(-Math.max(0, dt) / 110);
      giro += (alvoGiro - giro) * k;
      incl += (alvoIncl - incl) * k;
      // o zoom anda devagar e em "vezes" (cada passo igual, perto ou longe)
      zoom = Math.exp(Math.log(zoom) + (Math.log(alvoZoom) - Math.log(zoom)) * (1 - Math.exp(-Math.max(0, dt) / 140)));
      if (Math.abs(zoom - alvoZoom) < 0.002) zoom = alvoZoom;
      // só a parte de cima do desenho aparece no celular deitado: o meio da luneta fica no meio do que aparece
      const vis = Math.max(0.35, Math.min(1, visivel));
      const hv = el.height * vis;
      cam.aspect = el.width / Math.max(1, hv);
      cam.fov = campoDoZoom(zoom);
      cam.clearViewOffset();
      if (vis < 0.999) cam.setViewOffset(el.width, hv, 0, 0, el.width, el.height);
      cam.updateProjectionMatrix();
      // pela luneta, a névoa fica mais longe (a luneta "corta" o ar: dá para ver os detalhes lá longe)
      const nevoa = cena.fog as THREE.Fog;
      nevoa.near = 140 * (1 + (zoom - 1) * 0.6);
      nevoa.far = 520 * (1 + (zoom - 1) * 0.35);
      // ao abrir, a câmera sobe devagar até o alto
      const t = Math.min(1, (tempo - abriu) / 1400);
      const sobe = t * t * (3 - 2 * t);
      const pos = new THREE.Vector3(ponto.x + Math.sin(giro) * ponto.volta, ponto.y - (1 - sobe) * 6, ponto.z + Math.cos(giro) * ponto.volta);
      cam.position.copy(pos);
      const dir = new THREE.Vector3(Math.sin(giro) * Math.cos(incl), Math.sin(incl), Math.cos(giro) * Math.cos(incl));
      cam.lookAt(pos.clone().add(dir));
      ceu?.seguir(pos, tempo);
      if (maquete) {
        maquete.aguas[0]!.offset.set((tempo / 26000) % 1, (tempo / 41000) % 1);
        maquete.aguas[1]!.offset.set(Math.sin(tempo / 4000) * 0.05, (-tempo / 9000) % 1);
        for (const b of maquete.mar) {
          const f = b.userData.fase as number;
          b.rotation.z = Math.sin(tempo / 900 + f) * 0.06;
          b.position.y = -0.45 + Math.sin(tempo / 700 + f) * 0.06;
        }
        animarPassaros(maquete.passaros, tempo);
        for (const v of maquete.vapores) animarVapor(v, tempo);
        const fogo = maquete.farol?.getObjectByName('fogo-do-farol');
        if (fogo) {
          fogo.rotation.y = tempo / 600;
          fogo.scale.setScalar(1 + Math.sin(tempo / 260) * 0.15);
        }
        const feixe = maquete.farol?.getObjectByName('feixe-do-farol');
        if (feixe?.visible) feixe.rotation.y = tempo / 1400;
      }
      filtro.desenhar(r, cena, cam);
    },
  };
}

/** Para os testes: a área da maquete cobre o mapa inteiro. */
export const AREA_DA_MAQUETE = AREA;
export const cobreOMapa = () => AREA.x0 <= 0 && AREA.y0 <= 0 && AREA.x1 >= LARGURA && AREA.y1 >= ALTURA;
