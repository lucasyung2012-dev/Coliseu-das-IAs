import * as THREE from 'three';
import { ALTURA, BAIXO, LARGURA, SALA, type Andar, type Hora, type Roma, type SalaRoma } from '@/game/roma/romaNova';
import { semClaroes } from '@/ui/preferencias';
import { temLamparinaNaParede } from './esgotoDetalhe';
import { LUZ, type criarFiltro } from './sombras3d';
import {
  climaDeLuz,
  escolherLuzes,
  fontesDaRua,
  FUNDO_DO_ECLIPSE,
  fundoComClima,
  janelaAcesa,
  janelasDaCidade,
  luzAcesa,
  luzesComClima,
  maisPerto,
  NOITE_DA_RUA,
  olhosDoCensor,
  VERMELHO_DO_CENSOR,
  type ClimaDeLuz,
  type JanelaDaCidade,
} from './luzDaCidade';
import { corDoVidro, fachoDaJanela, janelasDaSala } from './luzDaJanela';

/**
 * A LUZ DOS LUGARES ESCUROS (20/12/2026, o Lucas, com o relatório da luz: "o porão fica claro demais").
 *
 * O primeiro passo do relatório, sem nenhuma luz de verdade do three.js (leve no iPhone):
 * - cada lugar fechado tem a cor dele no filtro (sombras3d.ts): porão castanho-escuro, esgoto verde-escuro,
 *   catacumba azulada; a casa por dentro um pouco mais escura que a rua, seguindo a hora;
 * - as tochas, lamparinas, castiçais, velas, braseiros, fogões e fornos que já são móveis acendem: um halo de
 *   pixel (sprite que soma luz) com a chama tremendo devagar, e uma poça de luz no filtro em volta deles;
 * - o gladiador tem sempre um brilho fraco em volta (nunca some no escuro) e as saídas (portas, escadas, bueiros)
 *   ficam um pouco mais claras;
 * - nos porões e esgotos sem nada aceso, umas tochas na parede (poucas, longe umas das outras);
 * - com "sem clarões" (ui/preferencias.ts) nada treme nem pisca.
 */

export type Lugar = 'rua' | 'casa' | 'salao' | 'porao' | 'esgoto' | 'catacumba' | 'oraculo';

/** Que lugar é este (pela sala ou pelo andar). */
export function lugarDe(andar: Andar, sala?: SalaRoma): Lugar {
  if (andar === 'baixo') return 'esgoto';
  if (!sala) return 'rua';
  if (sala.estilo === 'arena' || sala.estilo === 'ostia') return 'rua';
  if (sala.estilo === 'catacumbas') return 'catacumba';
  if (sala.estilo === 'oraculo') return 'oraculo';
  if (sala.embaixo || sala.estilo === 'porao' || sala.estilo === 'cofre' || sala.estilo === 'celas') return 'porao';
  if (sala.estilo === 'casa') return (sala.nivel ?? 0) < 0 ? 'porao' : 'casa';
  return 'salao';
}

/** Os lugares escuros de verdade (com as tochas a mais e o brilho mais forte em volta do gladiador). */
export const ESCURO: ReadonlySet<Lugar> = new Set<Lugar>(['porao', 'esgoto', 'catacumba', 'oraculo']);

/** A cor de fundo de cada lugar (onde não chega luz): embaixo da terra não tem hora; em casa, segue a hora. */
const FUNDO_ESCURO: Record<'porao' | 'esgoto' | 'catacumba' | 'oraculo', string> = {
  porao: '#5c4b3c', // castanho quente
  esgoto: '#7e9078', // verde-escuro (a névoa do esgoto já escurece o longe)
  catacumba: '#464c60', // azulado frio
  oraculo: '#504662', // roxo
};
const FUNDO_DA_CASA: Record<Hora, string> = { manha: '#f0e4d0', tarde: '#e6c29c', noite: '#74789e' };
export function fundoDoLugar(l: Lugar, h: Hora): THREE.Color {
  if (l === 'rua') return new THREE.Color(LUZ[h]);
  if (l === 'casa') return new THREE.Color(FUNDO_DA_CASA[h]);
  if (l === 'salao') return new THREE.Color(FUNDO_DA_CASA[h]).lerp(new THREE.Color(LUZ[h]), 0.5);
  return new THREE.Color(FUNDO_ESCURO[l]);
}
/** A claridade de uma cor (0 a 1), do jeito que o olho vê. */
export function claridade(c: THREE.Color) {
  const k = c.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace);
  return k.r * 0.3 + k.g * 0.59 + k.b * 0.11;
}
/** A mesma, na conta linear do filtro (as poças de luz somam nela). */
const claridadeLinear = (c: THREE.Color) => c.r * 0.3 + c.g * 0.59 + c.b * 0.11;

// ------------------------------------------------------------------ o que acende
export interface Chama {
  cor: string;
  /** O raio da poça de luz no filtro (quadradinhos) e a força dela. */
  raio: number;
  forca: number;
  /** A altura do fogo (do chão). */
  alto: number;
  /** Fogo de verdade (treme e tem a chaminha); a lamparina azul e a brasa só brilham. */
  fogo: boolean;
}

/** O móvel acende? E como (pela palavra do tipo dele). */
export function chamaDoMovel(tipo: string): Chama | null {
  if (/apagad|queimad|reserva|velaria|caldeirao-tinta/.test(tipo)) return null;
  if (/^lampada-azul/.test(tipo)) return { cor: '#8ab8ff', raio: 2.6, forca: 0.42, alto: 1.2, fogo: false };
  if (/^(tocha|braseiro|lareira|forja|fogueira|pira)/.test(tipo)) return { cor: '#ff9440', raio: 4.2, forca: 0.62, alto: /^tocha/.test(tipo) ? 1.6 : 0.8, fogo: true };
  if (/^forno|^fogao|^fogareiro|^brasa/.test(tipo)) return { cor: '#ff8a3a', raio: 3.2, forca: 0.5, alto: 0.7, fogo: true };
  if (/^caldeirao/.test(tipo)) return { cor: '#ff8a3a', raio: 2.4, forca: 0.35, alto: 0.4, fogo: true };
  if (/^(lampiao|lanterna)/.test(tipo)) return { cor: '#ffc468', raio: 3.4, forca: 0.52, alto: 1.4, fogo: true };
  if (/^(lamparina|lampada|lampadas)/.test(tipo)) return { cor: '#ffc870', raio: 3.0, forca: 0.48, alto: /pendurada/.test(tipo) ? 1.9 : 1.0, fogo: true };
  if (/^(castical|vela)/.test(tipo)) return { cor: '#ffd080', raio: 2.4, forca: 0.4, alto: /chao|mortos/.test(tipo) ? 0.4 : 1.0, fogo: true };
  return null;
}

/** Uma fonte de luz, no mundo (x, z no chão; y a altura). `tocha`: a tocha de parede que este arquivo põe. */
export interface Fonte {
  x: number;
  y: number;
  z: number;
  chama: Chama;
  fase: number;
  tocha?: { nx: number; nz: number };
}

const TOCHA_DE_PAREDE: Chama = { cor: '#ff9a48', raio: 4.0, forca: 0.6, alto: 1.5, fogo: true };
const LAMPARINA_DO_ESGOTO: Chama = { cor: '#ffc060', raio: 3.4, forca: 0.55, alto: 1.0, fogo: true };
const anda = (v: number | undefined) => v === SALA.PISO || v === SALA.TAPETE;

/** As luzes da sala: os móveis que acendem e, no lugar escuro com pouca luz, umas tochas na parede. */
export function fontesDaSala(sala: SalaRoma, lugar: Lugar): Fonte[] {
  const res: Fonte[] = [];
  sala.moveis.forEach((m, k) => {
    const c = chamaDoMovel(m.tipo);
    if (!c) return;
    const w = (m as { w?: number }).w ?? 1;
    const h = (m as { h?: number }).h ?? 1;
    res.push({ x: m.x + w / 2, y: c.alto, z: m.y + h / 2, chama: c, fase: k * 1.37 });
  });
  if (ESCURO.has(lugar)) res.push(...tochasNaParede(sala, res));
  return res;
}

/**
 * As tochas de parede do porão (só onde fizer falta): nas paredes com chão na frente, longe das portas, umas das
 * outras e das luzes que já existem; uma para cada ~45 quadradinhos de chão, de 2 a 5 no total.
 */
export function tochasNaParede(sala: SalaRoma, jaTem: readonly Pick<Fonte, 'x' | 'z'>[]): Fonte[] {
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? undefined : sala.grade[y * sala.w + x]);
  let chao = 0;
  for (let i = 0; i < sala.grade.length; i++) if (anda(sala.grade[i])) chao++;
  const quer = Math.max(2, Math.min(5, Math.round(chao / 45)));
  if (jaTem.length >= quer) return [];
  const res: Fonte[] = [];
  const longe = (x: number, z: number, d: number) => [...jaTem, ...res].every((f) => Math.hypot(f.x - x, f.z - z) >= d);
  // as paredes viradas para o sul primeiro (a câmera começa olhando para elas), de cima para baixo
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]] as const)
    for (let y = 0; y < sala.h; y++)
      for (let x = 0; x < sala.w; x++) {
        if (res.length + jaTem.length >= quer) return res;
        if (t(x, y) !== SALA.PAREDE || !anda(t(x + dx, y + dy))) continue;
        // parede reta (parede dos dois lados), nada de saída por perto
        const [lx, ly] = dx ? [0, 1] : [1, 0];
        if (t(x + lx, y + ly) !== SALA.PAREDE || t(x - lx, y - ly) !== SALA.PAREDE) continue;
        let saida = false;
        for (let j = -2; j <= 2 && !saida; j++) for (let i = -2; i <= 2 && !saida; i++) saida = t(x + i, y + j) === SALA.SAIDA;
        if (saida) continue;
        const fx = x + 0.5 + dx * 0.5;
        const fz = y + 0.5 + dy * 0.5;
        if (!longe(fx, fz, 6)) continue;
        res.push({ x: fx + dx * 0.12, y: TOCHA_DE_PAREDE.alto, z: fz + dy * 0.12, chama: TOCHA_DE_PAREDE, fase: x * 0.7 + y * 1.3, tocha: { nx: dx, nz: dy } });
      }
  return res;
}

let doEsgoto: Fonte[] | null = null;
/**
 * As luzes do esgoto inteiro (feitas uma vez): as lamparinas que já estão desenhadas nas paredes (esgotoDetalhe.ts)
 * e, nos túneis sem nenhuma, uma tocha de parede de vez em quando (longe das outras).
 */
export function fontesDoEsgoto(ro: Roma): Fonte[] {
  if (doEsgoto) return doEsgoto;
  const g = ro.grades.baixo;
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= LARGURA || y >= ALTURA ? BAIXO.ROCHA : g[y * LARGURA + x]!);
  const res: Fonte[] = [];
  const parede: [number, number, number][] = [];
  for (let y = 0; y < ALTURA - 1; y++)
    for (let x = 0; x < LARGURA; x++) {
      if (t(x, y) !== BAIXO.ROCHA) continue;
      const abaixo = t(x, y + 1);
      if (abaixo === BAIXO.ROCHA || abaixo === BAIXO.MOVEL || abaixo === BAIXO.CANAL || abaixo === BAIXO.CISTERNA || abaixo === BAIXO.LODO || abaixo === BAIXO.GRADE) continue;
      if (temLamparinaNaParede(x, y, abaixo)) res.push({ x: x + 0.5, y: LAMPARINA_DO_ESGOTO.alto, z: y + 0.75, chama: LAMPARINA_DO_ESGOTO, fase: x * 0.9 + y * 0.4 });
      else parede.push([x, y, abaixo]);
    }
  // as tochas a mais: só onde não tem luz nenhuma por perto (uma grade de 9 em 9 para não ficar pesado)
  const tem = new Set(res.map((f) => `${Math.floor(f.x / 9)},${Math.floor(f.z / 9)}`));
  const posta = new Set<string>();
  for (const [x, y] of parede) {
    const ch = `${Math.floor(x / 9)},${Math.floor(y / 9)}`;
    if (tem.has(ch) || posta.has(ch)) continue;
    // o lugar dentro do quadrado de 9 é sorteado (sempre o mesmo), para não ficar tudo alinhado
    const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    if (s - Math.floor(s) > 0.12) continue;
    posta.add(ch);
    res.push({ x: x + 0.5, y: 1.05, z: y + 1.02, chama: TOCHA_DE_PAREDE, fase: x * 0.7 + y * 1.3, tocha: { nx: 0, nz: 1 } });
  }
  doEsgoto = res;
  return res;
}

// ------------------------------------------------------------------ os desenhos (halo, chaminha, tocha)
function telaDoHalo(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d');
  if (g) {
    // quatro anéis duros (cara de pixel), do mais fraco de fora ao mais forte do meio
    const aneis: [number, number][] = [[15, 0.1], [11, 0.2], [7, 0.34], [4, 0.6]];
    for (const [r, a] of aneis) {
      g.fillStyle = `rgba(255,255,255,${a})`;
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++) if (Math.hypot(x + 0.5 - 16, y + 0.5 - 16) <= r) g.fillRect(x, y, 1, 1);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function telaDaChama(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 12;
  const g = c.getContext('2d');
  if (g) {
    const linhas = ['...ab...', '...aa...', '..abba..', '..abba..', '.abccba.', '.abccba.', 'abccccba', 'abccccba', 'abcddcba', '.abddba.', '..abba..', '...aa...'];
    const cor: Record<string, string> = { a: '#c83a10', b: '#ff8a20', c: '#ffc848', d: '#fff4c0' };
    linhas.forEach((l, y) => [...l].forEach((ch, x) => {
      if (!cor[ch]) return;
      g.fillStyle = cor[ch]!;
      g.fillRect(x, y, 1, 1);
    }));
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A tocha de parede (o suporte de ferro e o cabo de madeira), virada para fora da parede (nx, nz). */
function montarTocha(nx: number, nz: number): THREE.Group {
  const g = new THREE.Group();
  const ferro = new THREE.MeshBasicMaterial({ color: '#2e2a28' });
  const madeira = new THREE.MeshBasicMaterial({ color: '#6a4426' });
  const suporte = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.22), ferro);
  suporte.position.set(-nx * 0.06, -0.32, -nz * 0.06);
  g.add(suporte);
  const cabo = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), madeira);
  cabo.position.y = -0.18;
  cabo.rotation.set(nz * 0.35, 0, -nx * 0.35);
  g.add(cabo);
  const ponta = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), ferro);
  ponta.position.set(nx * 0.06, 0.02, nz * 0.06);
  g.add(ponta);
  return g;
}

interface Acesa {
  halo: THREE.Sprite;
  chama: THREE.Sprite;
}

/** Quantas fontes acendem de uma vez (halos e poças): as mais perto do gladiador. */
const ACESAS = 12;
/** Na rua de noite: quantas poças de luz (no filtro) e quantos halos (por cima) de uma vez. */
const POCAS_DA_RUA = 12;
const HALOS_DA_RUA = 20;
/** Quantas janelas acesas brilham de uma vez (as mais perto). */
const JANELAS_ACESAS = 260;
const LONGE_DAS_JANELAS = 36;

/** O desenho da janela vista de dentro (16 × 14): a moldura e a cruz de madeira, o vidro branco (a cor vem do céu). */
function telaDaJanela(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 14;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 16, 14);
    g.fillStyle = '#5a3a1e';
    g.fillRect(0, 0, 16, 2);
    g.fillRect(0, 12, 16, 2);
    g.fillRect(0, 0, 2, 14);
    g.fillRect(14, 0, 2, 14);
    g.fillRect(7, 0, 2, 14);
    g.fillRect(0, 6, 16, 2);
    g.fillStyle = '#c8b090';
    g.fillRect(0, 13, 16, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** O quadro de cada passo (o que Mundo3D.tsx passa). */
export interface QuadroDaLuz {
  filtro: ReturnType<typeof criarFiltro>;
  cam: THREE.PerspectiveCamera;
  hx: number;
  hy: number;
  hz: number;
  tempo: number;
  hora: Hora;
  /** A fração do dia (0 = amanhecer, 2/3 = pôr do sol): as janelas e a noite da rua seguem ela. */
  fracao?: number;
  veus?: { m: THREE.Object3D; k: number; x0?: number; y0?: number; x1?: number; y1?: number }[];
  /** As fileiras de parede da sala (para a janela sumir quando a parede abaixa na frente da câmera). */
  paredes?: { z: number; cel?: number[]; k?: Float32Array }[];
}

/** A fração do meio de cada hora (quando ninguém passa a fração). */
const MEIO_DA_HORA: Record<Hora, number> = { manha: 0.17, tarde: 0.5, noite: 0.83 };

/**
 * Monta as luzes do lugar (uma vez, quando a cena é montada) e devolve o que roda a cada quadro.
 */
export function criarLuzes(cena: THREE.Scene, ro: Roma, andar: Andar, sala?: SalaRoma) {
  const lugar = lugarDe(andar, sala);
  const escuro = ESCURO.has(lugar);
  /** A cidade de verdade (não a arena nem Óstia, que também contam como "rua"). */
  const cidade = lugar === 'rua' && !sala;
  const fontes: Fonte[] = lugar === 'esgoto' ? fontesDoEsgoto(ro) : sala && lugar !== 'rua' ? fontesDaSala(sala, lugar) : [];
  const fontesRua: Fonte[] = cidade ? fontesDaRua(ro) : [];
  // as saídas: as portas da sala e os pés das escadas e bueiros deste andar
  const saidas: { x: number; z: number }[] = [];
  if (sala) for (let y = 0; y < sala.h; y++) for (let x = 0; x < sala.w; x++) if (sala.grade[y * sala.w + x] === SALA.SAIDA) saidas.push({ x: x + 0.5, z: y + 0.5 });
  if (lugar !== 'rua') for (const g of ro.passagens) for (const p of [g.a, g.b]) if (p.andar === andar && g.tipo !== 'barco') saidas.push({ x: p.x + 0.5, z: p.y + 0.5 });
  const grupo = new THREE.Group();
  grupo.name = 'luzes-do-lugar';
  cena.add(grupo);
  /**
   * O QUE BRILHA POR CIMA (segunda parte): desenhado depois do filtro (sombras3d.ts), então não escurece com a
   * noite: os halos dos lampiões, as janelas acesas e o olho do Censor. Usa a profundidade da cena (o que está atrás
   * de uma parede não aparece).
   */
  const porCima = new THREE.Scene();
  porCima.name = 'brilho-por-cima';
  const acesas: Acesa[] = [];
  const tochas: THREE.Group[] = [];
  let texHalo: THREE.CanvasTexture | null = null;
  const halo = () => (texHalo ??= telaDoHalo());
  if (fontes.length) {
    const halo0 = new THREE.SpriteMaterial({ map: halo(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
    const chama = new THREE.SpriteMaterial({ map: telaDaChama(), transparent: true, alphaTest: 0.5, depthWrite: true, fog: false });
    for (let i = 0; i < Math.min(ACESAS, fontes.length); i++) {
      const h = new THREE.Sprite(halo0.clone());
      h.renderOrder = 5;
      const c = new THREE.Sprite(chama);
      c.renderOrder = 4;
      grupo.add(h, c);
      acesas.push({ halo: h, chama: c });
    }
    // as tochas de parede: na sala, todas (são poucas); no esgoto, um punhado que vai para as mais perto
    const nTochas = lugar === 'esgoto' ? 8 : fontes.filter((f) => f.tocha).length;
    for (let i = 0; i < nTochas; i++) {
      const t = montarTocha(0, 1);
      t.visible = false;
      grupo.add(t);
      tochas.push(t);
    }
  }
  // ---- a rua de noite: os halos dos lampiões e as janelas acesas (por cima do filtro)
  const halosRua: THREE.Sprite[] = [];
  let vidros: THREE.InstancedMesh | null = null;
  let janelasCidade: JanelaDaCidade[] = [];
  if (cidade) {
    const base = new THREE.SpriteMaterial({ map: halo(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: true, fog: false });
    for (let i = 0; i < HALOS_DA_RUA; i++) {
      const h = new THREE.Sprite(base.clone());
      h.visible = false;
      porCima.add(h);
      halosRua.push(h);
    }
    janelasCidade = janelasDaCidade(ro);
    vidros = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      JANELAS_ACESAS,
    );
    vidros.count = 0;
    vidros.frustumCulled = false;
    vidros.visible = false;
    vidros.name = 'janelas-acesas';
    porCima.add(vidros);
  }
  // ---- o olho do Censor (o clima 'censor'): um halo vermelho parado
  const olhos: THREE.Sprite[] = [];
  for (let i = 0; i < 3; i++) {
    const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
    o.visible = false;
    porCima.add(o);
    olhos.push(o);
  }
  // ---- a casa por dentro: as janelas nas paredes de fora e o facho de sol no chão
  const janelasSala = lugar === 'casa' && sala ? janelasDaSala(sala) : [];
  const fachos = janelasSala.map((j) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
    geo.setIndex([0, 2, 1, 0, 3, 2]);
    const facho = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    facho.renderOrder = 2;
    facho.frustumCulled = false;
    const vidro = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.78), new THREE.MeshBasicMaterial({ map: telaDaJanela() }));
    vidro.position.set(j.x + j.nx * 0.015, 1.55, j.z + j.nz * 0.015);
    vidro.rotation.y = Math.atan2(j.nx, j.nz);
    grupo.add(facho, vidro);
    return { j, facho, vidro, parede: null as null | { p: { k?: Float32Array }; n: number }, procurou: false };
  });
  const corHeroi = new THREE.Color('#ffe8c8');
  const fundo = fundoDoLugar(lugar, 'manha');
  let primeiro = true;
  const luzes: { x: number; y: number; z: number; raio: number; forca: number; cor: THREE.Color }[] = [];
  const coresDasFontes = new Map<Chama, THREE.Color>();
  const corDe = (c: Chama) => {
    let k = coresDasFontes.get(c);
    if (!k) coresDasFontes.set(c, (k = new THREE.Color(c.cor)));
    return k;
  };
  const corDaSaida = { manha: new THREE.Color('#fff0d0'), tarde: new THREE.Color('#ffd8a8'), noite: new THREE.Color('#a8b4e8') };
  const vermelho = new THREE.Color(VERMELHO_DO_CENSOR);
  const noiteDaRua = new THREE.Color(NOITE_DA_RUA);
  const alvo = new THREE.Color();
  const tmp = new THREE.Color();
  const frente = new THREE.Vector3();
  let ultimoChao = '';
  let perto: Fonte[] = [];
  // a rua: as mais perto (a lista só muda quando ele anda) e os pesos da troca devagar
  let pertoPocas: Fonte[] = [];
  let pertoHalos: Fonte[] = [];
  const pesosPocas = new Map<Fonte, number>();
  const pesosHalos = new Map<Fonte, number>();
  let janelasEm = { x: -999, z: -999, f: -1 };
  // o clima: o que está valendo e o quanto já chegou (0 a 1, devagar)
  let climaVisto: ClimaDeLuz = 'normal';
  let climaK = 0;
  let antes = -1;

  /** Monta de novo as janelas acesas perto dele (só quando ele anda uns quadradinhos ou a hora passa um pouco). */
  const acenderJanelas = (x: number, z: number, f: number) => {
    if (!vidros) return;
    janelasEm = { x, z, f };
    const mm = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const eixo = new THREE.Vector3(0, 1, 0);
    const pos = new THREE.Vector3();
    const esc = new THREE.Vector3();
    const cor = new THREE.Color();
    const quente = new THREE.Color('#ffb84a');
    const claro = new THREE.Color('#ffe08a');
    const lista = janelasCidade
      .map((j) => ({ j, d: Math.hypot(j.x - x, j.z - z) }))
      .filter((a) => a.d < LONGE_DAS_JANELAS && janelaAcesa(a.j.predio, a.j.chave, f))
      .sort((a, b) => a.d - b.d)
      .slice(0, JANELAS_ACESAS);
    lista.forEach(({ j, d }, i) => {
      q.setFromAxisAngle(eixo, Math.atan2(j.nx, j.nz));
      pos.set(j.x + j.nx * 0.02, j.y, j.z + j.nz * 0.02);
      esc.set(j.w * 0.92, j.h * 0.9, 1);
      mm.compose(pos, q, esc);
      vidros!.setMatrixAt(i, mm);
      // as de longe um pouco mais fracas (a névoa)
      cor.copy(quente).lerp(claro, j.tom).multiplyScalar(1 - Math.max(0, d - 18) / (LONGE_DAS_JANELAS - 10));
      vidros!.setColorAt(i, cor);
    });
    vidros.count = lista.length;
    vidros.instanceMatrix.needsUpdate = true;
    if (vidros.instanceColor) vidros.instanceColor.needsUpdate = true;
  };

  return {
    lugar,
    escuro,
    fontes,
    /** O que brilha por cima do filtro (Mundo3D.tsx desenha depois do filtro). */
    porCima,
    /** As janelas da casa (para os testes). */
    janelasSala,
    /** Para conferir (testes e navegador): o clima que está valendo, o quanto chegou e a cor do fundo agora. */
    estado: () => ({ clima: climaVisto, k: climaK, fundo: fundo.getHexString(), janelas: vidros?.visible ? vidros.count : 0, halos: halosRua.filter((h) => h.visible).length }),
    /** A cada quadro, antes de desenhar: o fundo do lugar, as poças de luz e os halos. */
    quadro(op: QuadroDaLuz) {
      const parado = semClaroes();
      const t = op.tempo;
      const dt = antes < 0 ? 16 : Math.max(0, Math.min(200, t - antes));
      antes = t;
      const f = op.fracao ?? MEIO_DA_HORA[op.hora];
      // o clima da história: troca devagar (o de antes some até 0 e o novo sobe até 1)
      const pedido = climaDeLuz();
      if (pedido.clima !== climaVisto) {
        climaK = Math.max(0, climaK - dt / 900);
        if (climaK <= 0) climaVisto = pedido.clima;
      } else climaK = climaVisto === 'normal' ? 0 : Math.min(1, climaK + dt / 1500);
      const comClima = climaVisto !== 'normal' && climaK > 0;
      // a arena e Óstia (contam como rua, mas são salas): do jeito de sempre, a não ser que a história peça clima
      if (lugar === 'rua' && !cidade && !comClima) {
        if (!primeiro) {
          op.filtro.base(tmp.set(LUZ.manha));
          op.filtro.luzes([], op.cam);
          primeiro = true;
        }
        return;
      }
      // a noite da rua (0 a 1) e quanto as luzes quentes acendem (no eclipse, todas)
      const noite = cidade ? luzAcesa(f) : 0;
      const acesa = luzesComClima(noite, climaVisto, climaK);
      // o fundo do lugar chega devagar na cor da hora (sem pulo)
      if (lugar === 'rua') {
        alvo.set(sala ? LUZ.manha : LUZ[op.hora]);
        if (op.hora === 'noite') alvo.lerp(noiteDaRua, noite);
      } else alvo.copy(fundoDoLugar(lugar, op.hora));
      fundoComClima(alvo, climaVisto, climaK, alvo);
      if (primeiro) fundo.copy(alvo);
      else fundo.lerp(alvo, 1 - Math.exp(-dt / 330)); // devagar (o mesmo de antes a 60 quadros por segundo)
      primeiro = false;
      op.filtro.base(fundo);
      luzes.length = 0;
      // o brilho do gladiador: perto dele nunca fica mais escuro que ~65% (0.6 linear: uns 80% na tela); no esgoto,
      // mais (a névoa de lá já apaga um pouco o gladiador); na rua de noite, um pouco menos (a câmera está longe)
      const quer = lugar === 'esgoto' ? 0.8 : lugar === 'rua' ? 0.45 : 0.6;
      const falta = Math.max(0, quer - claridadeLinear(fundo));
      if (falta > 0.01) luzes.push({ x: op.hx, y: op.hy, z: op.hz, raio: lugar === 'esgoto' ? 3.6 : lugar === 'rua' ? 3.0 : escuro ? 3.0 : 2.4, forca: falta * 1.3, cor: corHeroi });
      // o Censor: o vermelho só em volta dele (o olho e uma poça vermelha), o resto fica frio
      const censor = climaVisto === 'censor' ? climaK : 0;
      const daCena = censor > 0 ? (pedido.focos ?? (cidade ? olhosDoCensor(ro) : [])) : [];
      const olhosPerto = daCena
        .map((o) => ({ o, d: Math.hypot(o.x - op.hx, o.z - op.hz) }))
        .filter((a) => a.d < 34)
        .sort((a, b) => a.d - b.d)
        .slice(0, olhos.length);
      olhos.forEach((s, i) => {
        const a = olhosPerto[i];
        s.visible = !!a;
        if (!a) return;
        s.position.set(a.o.x, a.o.y, a.o.z);
        s.scale.set(1.4, 1.4, 1);
        (s.material as THREE.SpriteMaterial).color.copy(vermelho).multiplyScalar(0.55 * censor);
        luzes.push({ x: a.o.x, y: a.o.y - 1.6, z: a.o.z, raio: 3.6, forca: 0.55 * censor, cor: vermelho });
      });
      // ---- a casa por dentro: o facho de sol de cada janela (a poça no filtro e o desenho no chão)
      const dia = f < 2 / 3;
      const pocasJanela: typeof luzes = [];
      for (const fj of fachos) {
        const fa = fachoDaJanela(fj.j, f, 1);
        // a janela num cômodo velado (casa grande) quase não aparece
        let veu = 1;
        for (const v of op.veus ?? []) {
          if (v.x0 === undefined || v.y0 === undefined || v.x1 === undefined || v.y1 === undefined) continue;
          const cx = fj.j.px + fj.j.nx;
          const cy = fj.j.py + fj.j.nz;
          if (cx >= v.x0 && cx <= v.x1 && cy >= v.y0 && cy <= v.y1) veu = Math.min(veu, 1 - Math.min(1, v.k / 0.62) * 0.85);
        }
        // no eclipse, nada de sol entrando
        const forca = fa.forca * veu * (climaVisto === 'eclipse' ? 1 - climaK : 1);
        const pos = fj.facho.geometry.getAttribute('position') as THREE.BufferAttribute;
        fa.cantos.forEach(([x, z], i) => pos.setXYZ(i, x, 0.02, z));
        pos.needsUpdate = true;
        (fj.facho.material as THREE.MeshBasicMaterial).color.copy(fa.cor).multiplyScalar(forca * 2.2);
        fj.facho.visible = forca > 0.01;
        (fj.vidro.material as THREE.MeshBasicMaterial).color.copy(corDoVidro(f, tmp)).lerp(tmp.set(FUNDO_DO_ECLIPSE), climaVisto === 'eclipse' ? climaK * 0.8 : 0);
        // a janela some junto quando a parede dela abaixa (a parede entre a câmera e ele)
        if (!fj.procurou && op.paredes) {
          fj.procurou = true;
          for (const p of op.paredes) {
            if (p.z !== fj.j.py || !p.cel) continue;
            const n = p.cel.indexOf(fj.j.px);
            if (n >= 0) fj.parede = { p, n };
          }
        }
        const k = fj.parede?.p.k?.[fj.parede.n] ?? 1;
        fj.vidro.visible = k > 0.85;
        if (forca > 0.01) pocasJanela.push({ x: fa.cx, y: 0.05, z: fa.cz, raio: fa.raio, forca: forca * 0.85, cor: fa.cor });
      }
      if (dia) luzes.push(...pocasJanela);
      // as saídas mais perto, um pouco mais claras
      if (lugar !== 'rua') {
        const cs = corDaSaida[op.hora];
        const forcaSaida = escuro ? 0.32 : 0.14;
        saidas
          .map((q) => ({ q, d: Math.hypot(q.x - op.hx, q.z - op.hz) }))
          .filter((a) => a.d < 14)
          .sort((a, b) => a.d - b.d)
          .slice(0, 3)
          .forEach(({ q }) => luzes.push({ x: q.x, y: 0.8, z: q.z, raio: 2.2, forca: forcaSaida, cor: cs }));
      }
      // ---- as chamas da sala (do jeito da primeira parte)
      if (fontes.length) {
        const chao = `${Math.floor(op.hx)},${Math.floor(op.hz)}`;
        if (chao !== ultimoChao) {
          ultimoChao = chao;
          perto = maisPerto(fontes, (q) => q, op.hx, op.hz, ACESAS, 18);
          // as tochas de parede (o desenho do suporte) vão para as tochas mais perto
          let k = 0;
          for (const fo of perto) {
            if (!fo.tocha || k >= tochas.length) continue;
            const tc = tochas[k++]!;
            tc.visible = true;
            tc.position.set(fo.x, fo.y, fo.z);
            tc.rotation.y = Math.atan2(fo.tocha.nx, fo.tocha.nz);
          }
          for (; k < tochas.length; k++) tochas[k]!.visible = false;
        }
        // as chamas: na casa de dia elas quase não aparecem (o sol já clareia); de noite e no escuro, sim; no
        // eclipse, como de noite
        const vale0 = escuro ? 1 : op.hora === 'noite' ? 0.9 : op.hora === 'tarde' ? 0.45 : 0.25;
        const vale = luzesComClima(vale0, climaVisto, climaK);
        acesas.forEach((a, i) => {
          const fo = perto[i];
          a.halo.visible = !!fo;
          a.chama.visible = !!fo && fo.chama.fogo && !!fo.tocha;
          if (!fo) return;
          // o tremido: devagar e pequeno; com "sem clarões", parado
          const treme = parado || !fo.chama.fogo ? 1 : 1 + Math.sin(t * 0.009 + fo.fase) * 0.06 + Math.sin(t * 0.021 + fo.fase * 1.7) * 0.04;
          const r = fo.chama.raio * 0.55 * treme;
          a.halo.position.set(fo.x, fo.y + 0.05, fo.z);
          a.halo.scale.set(r, r, 1);
          const mh = a.halo.material as THREE.SpriteMaterial;
          mh.color.copy(corDe(fo.chama)).multiplyScalar(0.28 * vale);
          if (a.chama.visible) {
            a.chama.position.set(fo.x, fo.y + 0.12, fo.z);
            const sobe = parado ? 1 : 1 + Math.sin(t * 0.013 + fo.fase) * 0.08;
            a.chama.scale.set(0.2, 0.3 * sobe, 1);
          }
          luzes.push({ x: fo.x, y: fo.y, z: fo.z, raio: fo.chama.raio, forca: fo.chama.forca * vale * treme, cor: corDe(fo.chama) });
        });
      }
      if (!dia) luzes.push(...pocasJanela);
      // ---- a rua de noite: os lampiões (poças e halos) e as janelas acesas
      if (cidade) {
        const liga = acesa > 0.005;
        // o ponto de onde se mede o "mais perto": ele, um pouco para a frente da câmera (o que se vê)
        op.cam.getWorldDirection(frente);
        const fl = Math.hypot(frente.x, frente.z) || 1;
        const px = op.hx + (frente.x / fl) * 3;
        const pz = op.hz + (frente.z / fl) * 3;
        const chao = `${Math.floor(px / 2)},${Math.floor(pz / 2)}`;
        if (liga && chao !== ultimoChao) {
          ultimoChao = chao;
          pertoPocas = maisPerto(fontesRua, (q) => q, px, pz, POCAS_DA_RUA - 2, 26);
          pertoHalos = maisPerto(fontesRua, (q) => q, px, pz, HALOS_DA_RUA - 2, 38);
        }
        const passo = Math.min(0.25, dt / 450);
        const pocas = liga ? escolherLuzes(fontesRua, (q) => q, px, pz, POCAS_DA_RUA, pesosPocas, passo, { escolhidas: pertoPocas }) : [];
        const hs = liga ? escolherLuzes(fontesRua, (q) => q, px, pz, HALOS_DA_RUA, pesosHalos, passo, { escolhidas: pertoHalos }) : [];
        if (!liga) {
          pesosPocas.clear();
          pesosHalos.clear();
          ultimoChao = '';
        }
        for (const { f: fo, peso } of pocas) {
          const treme = parado ? 1 : 1 + Math.sin(t * 0.008 + fo.fase) * 0.04;
          luzes.push({ x: fo.x, y: fo.y - 0.4, z: fo.z, raio: fo.chama.raio, forca: fo.chama.forca * acesa * peso * treme, cor: corDe(fo.chama) });
        }
        halosRua.forEach((h, i) => {
          const a = hs[i];
          h.visible = !!a;
          if (!a) return;
          const treme = parado ? 1 : 1 + Math.sin(t * 0.009 + a.f.fase) * 0.05;
          const r = a.f.chama.raio * 0.42 * treme;
          h.position.set(a.f.x, a.f.y, a.f.z);
          h.scale.set(r, r, 1);
          (h.material as THREE.SpriteMaterial).color.copy(corDe(a.f.chama)).multiplyScalar(0.3 * acesa * a.peso);
        });
        // as janelas: acendem com a noite (no eclipse também); a lista muda quando ele anda 3 quadradinhos
        if (vidros) {
          vidros.visible = liga;
          if (liga) {
            const fj = climaVisto === 'eclipse' && noite < 0.5 ? 0.75 : f;
            if (Math.hypot(op.hx - janelasEm.x, op.hz - janelasEm.z) > 3 || Math.abs(fj - janelasEm.f) > 0.004) acenderJanelas(op.hx, op.hz, fj);
            (vidros.material as THREE.MeshBasicMaterial).color.setScalar(0.85 * acesa);
          }
        }
      }
      op.filtro.luzes(luzes, op.cam);
      // o véu dos outros cômodos (interiores3d.ts) já escurece: no lugar escuro ele fica mais leve, para não
      // escurecer em dobro
      if (escuro && op.veus) for (const v of op.veus) {
        const mat = (v.m as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
        if (mat) mat.opacity = v.k * 0.5;
      }
    },
  };
}
