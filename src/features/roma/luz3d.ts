import * as THREE from 'three';
import { ALTURA, BAIXO, LARGURA, SALA, type Andar, type Hora, type Roma, type SalaRoma } from '@/game/roma/romaNova';
import { semClaroes } from '@/ui/preferencias';
import { temLamparinaNaParede } from './esgotoDetalhe';
import { LUZ, type criarFiltro } from './sombras3d';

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

/**
 * Monta as luzes do lugar (uma vez, quando a cena é montada) e devolve o que roda a cada quadro.
 */
export function criarLuzes(cena: THREE.Scene, ro: Roma, andar: Andar, sala?: SalaRoma) {
  const lugar = lugarDe(andar, sala);
  const escuro = ESCURO.has(lugar);
  const fontes: Fonte[] = lugar === 'esgoto' ? fontesDoEsgoto(ro) : sala && lugar !== 'rua' ? fontesDaSala(sala, lugar) : [];
  // as saídas: as portas da sala e os pés das escadas e bueiros deste andar
  const saidas: { x: number; z: number }[] = [];
  if (sala) for (let y = 0; y < sala.h; y++) for (let x = 0; x < sala.w; x++) if (sala.grade[y * sala.w + x] === SALA.SAIDA) saidas.push({ x: x + 0.5, z: y + 0.5 });
  if (lugar !== 'rua') for (const g of ro.passagens) for (const p of [g.a, g.b]) if (p.andar === andar && g.tipo !== 'barco') saidas.push({ x: p.x + 0.5, z: p.y + 0.5 });
  const grupo = new THREE.Group();
  grupo.name = 'luzes-do-lugar';
  cena.add(grupo);
  const acesas: Acesa[] = [];
  const tochas: THREE.Group[] = [];
  if (fontes.length) {
    const halo = new THREE.SpriteMaterial({ map: telaDoHalo(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
    const chama = new THREE.SpriteMaterial({ map: telaDaChama(), transparent: true, alphaTest: 0.5, depthWrite: true, fog: false });
    for (let i = 0; i < Math.min(ACESAS, fontes.length); i++) {
      const h = new THREE.Sprite(halo.clone());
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
  let ultimoChao = '';
  let perto: Fonte[] = [];

  return {
    lugar,
    escuro,
    fontes,
    /** A cada quadro, antes de desenhar: o fundo do lugar, as poças de luz e os halos. */
    quadro(op: { filtro: ReturnType<typeof criarFiltro>; cam: THREE.PerspectiveCamera; hx: number; hy: number; hz: number; tempo: number; hora: Hora; veus?: { m: THREE.Object3D; k: number }[] }) {
      if (lugar === 'rua') return;
      const parado = semClaroes();
      // o fundo do lugar chega devagar na cor da hora (sem pulo)
      const alvo = fundoDoLugar(lugar, op.hora);
      if (primeiro) fundo.copy(alvo);
      else fundo.lerp(alvo, 0.05);
      primeiro = false;
      op.filtro.base(fundo);
      // as fontes mais perto (a lista só muda quando ele anda um quadradinho)
      const chao = `${Math.floor(op.hx)},${Math.floor(op.hz)}`;
      if (chao !== ultimoChao) {
        ultimoChao = chao;
        perto = fontes
          .map((f) => ({ f, d: Math.hypot(f.x - op.hx, f.z - op.hz) }))
          .filter((q) => q.d < 18)
          .sort((a, b) => a.d - b.d)
          .slice(0, ACESAS)
          .map((q) => q.f);
        // as tochas de parede (o desenho do suporte) vão para as tochas mais perto
        let k = 0;
        for (const f of perto) {
          if (!f.tocha || k >= tochas.length) continue;
          const t = tochas[k++]!;
          t.visible = true;
          t.position.set(f.x, f.y, f.z);
          t.rotation.y = Math.atan2(f.tocha.nx, f.tocha.nz);
        }
        for (; k < tochas.length; k++) tochas[k]!.visible = false;
      }
      luzes.length = 0;
      // o brilho do gladiador: perto dele nunca fica mais escuro que ~65%
      // (0.6 linear: uns 80% na tela)
      // (no esgoto, mais: a névoa de lá já apaga um pouco o gladiador)
      const falta = Math.max(0, (lugar === 'esgoto' ? 0.8 : 0.6) - claridadeLinear(fundo));
      if (falta > 0.01) luzes.push({ x: op.hx, y: op.hy, z: op.hz, raio: lugar === 'esgoto' ? 3.6 : escuro ? 3.0 : 2.4, forca: falta * 1.3, cor: corHeroi });
      // as saídas mais perto, um pouco mais claras
      const cs = corDaSaida[op.hora];
      const forcaSaida = escuro ? 0.32 : 0.14;
      saidas
        .map((q) => ({ q, d: Math.hypot(q.x - op.hx, q.z - op.hz) }))
        .filter((a) => a.d < 14)
        .sort((a, b) => a.d - b.d)
        .slice(0, 3)
        .forEach(({ q }) => luzes.push({ x: q.x, y: 0.8, z: q.z, raio: 2.2, forca: forcaSaida, cor: cs }));
      // as chamas: na casa de dia elas quase não aparecem (o sol já clareia); de noite e no escuro, sim
      const vale = escuro ? 1 : op.hora === 'noite' ? 0.9 : op.hora === 'tarde' ? 0.45 : 0.25;
      const t = op.tempo;
      acesas.forEach((a, i) => {
        const f = perto[i];
        a.halo.visible = !!f;
        a.chama.visible = !!f && f.chama.fogo && !!f.tocha;
        if (!f) return;
        // o tremido: devagar e pequeno; com "sem clarões", parado
        const treme = parado || !f.chama.fogo ? 1 : 1 + Math.sin(t * 0.009 + f.fase) * 0.06 + Math.sin(t * 0.021 + f.fase * 1.7) * 0.04;
        const r = f.chama.raio * 0.55 * treme;
        a.halo.position.set(f.x, f.y + 0.05, f.z);
        a.halo.scale.set(r, r, 1);
        const mh = a.halo.material as THREE.SpriteMaterial;
        mh.color.copy(corDe(f.chama)).multiplyScalar(0.28 * vale);
        if (a.chama.visible) {
          a.chama.position.set(f.x, f.y + 0.12, f.z);
          const sobe = parado ? 1 : 1 + Math.sin(t * 0.013 + f.fase) * 0.08;
          a.chama.scale.set(0.2, 0.3 * sobe, 1);
        }
        luzes.push({ x: f.x, y: f.y, z: f.z, raio: f.chama.raio, forca: f.chama.forca * vale * treme, cor: corDe(f.chama) });
      });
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
