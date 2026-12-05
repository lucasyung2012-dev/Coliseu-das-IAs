import { useEffect, useRef, type MutableRefObject } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as THREE from 'three';
import { aberto, alturaDoPulo, baseDe, heroiDe, passagemLivre, PEDACO, LARGURA, ALTURA, FACHADA, type EstadoRoma, type Hora, type Predio, type Roma, horaDe } from '@/game/roma/romaNova';
import { montarPessoa, type Visual } from '@/ui/pixel/gente';
import { escalaDe, Retrato } from '../coliseu/Cenarios';
import { caixaDoEnfeite, caixaDoObstaculo, pintarEnfeite, pintarObstaculo, pintarPedaco, pintarPredio, pintarSubida, PX } from './desenhoRoma';
import { ALTURA_DO_DEGRAU, alturaDoChao, DEGRAUS, MORRO, RAMPA, zonaDaCurva } from './relevo';

/**
 * ROMA EM 3D, COM CARA DE PIXEL (teste, 04/12/2026).
 *
 * O chão é o mesmo desenho da cidade, deitado (e subindo no morro do Observatório). Os prédios ganham
 * volume: a fachada em pixel na frente, paredes com janelas, o telhado de telha em duas águas. Árvores,
 * barracas, gente e o gladiador continuam desenhos em pixel em pé, sempre virados para a câmera.
 * A câmera fica inclinada de frente nas ruas e vira sozinha para a diagonal quando sobe o morro.
 */

export type Projetor = (x: number, y: number, z?: number) => { x: number; y: number; s: number } | null;

interface Props {
  ro: Roma;
  s: EstadoRoma;
  /** Quantos quadradinhos a tela mostra de altura (a câmera se afasta para caber). */
  alturaVisivel: number;
  /** Onde o jogo pergunta onde um ponto do mapa aparece na tela (para as luzes, o "!" e o resto por cima). */
  projetorRef: MutableRefObject<Projetor | null>;
  /** O giro da câmera agora (radianos), para o controle seguir a tela. */
  giroRef: MutableRefObject<number>;
}

/**
 * O quanto a câmera gira na curva. Só nos lugares que pedem (relevo.ts, ZONAS_DA_CURVA); o LADO muda sozinho
 * (o Lucas, 05/12/2026): entrando no lugar, o lado dele; andando um tempinho para a direita ou para a
 * esquerda, acompanha; para cima ou para baixo, fica de frente; se um prédio tapar o gladiador, troca.
 */
const GIRO_DIAGONAL = (38 * Math.PI) / 180;
/** Quanto tempo andando para um lado até a câmera trocar de lado (ms). */
const TROCA_DE_LADO = 900;
const ELEVACAO_FRENTE = (50 * Math.PI) / 180;
const ELEVACAO_DIAGONAL = (30 * Math.PI) / 180;
const CAMPO = 28;
const ESCALA_GENTE = 1.3;
const RAIO = 40;
/** O quanto o que é em pé inclina para trás, acompanhando a câmera (1 = de frente para a câmera). */
const INCLINA = 0.75;

function textura(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function tela(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

const escurecer = (hex: string, k: number) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** Uma parede em pixel: a cor do prédio, tijolinhos e janelas por andar. */
function pintarParede(c: CanvasRenderingContext2D, larg: number, alt: number, cor: string, x0 = 0) {
  c.fillStyle = cor;
  c.fillRect(x0, 0, larg, alt);
  c.fillStyle = escurecer(cor, 0.9);
  for (let y = 3; y < alt; y += 6) for (let x = (y / 6) % 2 ? 0 : 4; x < larg; x += 9) c.fillRect(x0 + x, y, 4, 1);
  const andares = Math.floor(alt / (PX * 1.6));
  for (let a = 0; a < andares; a++) {
    const jy = Math.round(PX * 0.35 + a * PX * 1.6);
    for (let jx = Math.round(PX * 0.3); jx + PX * 0.45 < larg; jx += PX) {
      c.fillStyle = escurecer(cor, 0.62);
      c.fillRect(x0 + jx - 1, jy - 1, Math.round(PX * 0.45) + 2, Math.round(PX * 0.6) + 2);
      c.fillStyle = '#2a2420';
      c.fillRect(x0 + jx, jy, Math.round(PX * 0.45), Math.round(PX * 0.6));
    }
  }
  c.fillStyle = escurecer(cor, 0.7);
  c.fillRect(x0, alt - 2, larg, 2);
}

function quad(a: number[], b: number[], c: number[], d: number[], uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([uv[0]!, uv[1]!, uv[2]!, uv[3]!, uv[4]!, uv[5]!, uv[0]!, uv[1]!, uv[4]!, uv[5]!, uv[6]!, uv[7]!], 2));
  return g;
}

function material(t: THREE.Texture, sombra = 1) {
  return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(sombra, sombra, sombra), side: THREE.DoubleSide });
}

/** Um prédio com volume: fachada na frente (a de pixel do jogo), paredes, telhado de duas águas. */
function montarPredio(p: Predio): THREE.Group {
  const g = new THREE.Group();
  const total = p.h + p.alto;
  const sprite = tela(p.w * PX, total * PX);
  const cs = sprite.getContext('2d');
  if (cs) pintarPredio(cs, p);
  const alto = Math.max(FACHADA, p.alto);
  const x0 = p.x;
  const x1 = p.x + p.w;
  const z0 = p.y;
  const z1 = baseDe(p);
  const chao = Math.min(alturaDoChao(x0, z1), alturaDoChao(x1, z1), alturaDoChao(x0, z0), alturaDoChao(x1, z0)) - 0.6;
  const topo = Math.max(alturaDoChao(x0, z1), alturaDoChao(x1, z1)) + alto;
  // a frente: embaixo a fachada de pixel do jogo; em cima, a parede com janelas
  const frente = tela(p.w * PX, (topo - chao) * PX);
  const cf = frente.getContext('2d');
  if (cf) {
    pintarParede(cf, frente.width, frente.height, p.parede);
    cf.imageSmoothingEnabled = false;
    const f = FACHADA * PX;
    cf.drawImage(sprite, 0, sprite.height - f, sprite.width, f, 0, frente.height - f - Math.round((alturaDoChao(x0, z1) - chao) * PX), sprite.width, f);
  }
  g.add(new THREE.Mesh(quad([x0, chao, z1], [x1, chao, z1], [x1, topo, z1], [x0, topo, z1]), material(textura(frente))));
  // os lados e o fundo
  const lado = tela(p.h * PX, (topo - chao) * PX);
  const cl = lado.getContext('2d');
  if (cl) pintarParede(cl, lado.width, lado.height, p.parede);
  const tl = textura(lado);
  g.add(new THREE.Mesh(quad([x1, chao, z1], [x1, chao, z0], [x1, topo, z0], [x1, topo, z1]), material(tl, 0.8)));
  g.add(new THREE.Mesh(quad([x0, chao, z0], [x0, chao, z1], [x0, topo, z1], [x0, topo, z0]), material(tl, 0.72)));
  const fundo = tela(p.w * PX, (topo - chao) * PX);
  const cb = fundo.getContext('2d');
  if (cb) pintarParede(cb, fundo.width, fundo.height, p.parede);
  g.add(new THREE.Mesh(quad([x1, chao, z0], [x0, chao, z0], [x0, topo, z0], [x1, topo, z0]), material(textura(fundo), 0.66)));
  // o telhado: o de pixel do jogo (visto de cima), em duas águas com a cumeeira no meio
  const telhado = tela(p.w * PX, Math.max(1, (total - FACHADA) * PX));
  const ct = telhado.getContext('2d');
  if (ct) {
    ct.imageSmoothingEnabled = false;
    ct.drawImage(sprite, 0, 0, sprite.width, telhado.height, 0, 0, telhado.width, telhado.height);
  }
  const tt = textura(telhado);
  const cume = topo + Math.min(1.8, p.h * 0.28);
  const meio = (z0 + z1) / 2;
  const beira = 0.25;
  g.add(new THREE.Mesh(quad([x0 - beira, topo, z0 - beira], [x1 + beira, topo, z0 - beira], [x1 + beira, cume, meio], [x0 - beira, cume, meio], [0, 1, 1, 1, 1, 0.5, 0, 0.5]), material(tt, 0.82)));
  g.add(new THREE.Mesh(quad([x0 - beira, cume, meio], [x1 + beira, cume, meio], [x1 + beira, topo, z1 + beira], [x0 - beira, topo, z1 + beira], [0, 0.5, 1, 0.5, 1, 0, 0, 0]), material(tt, 1)));
  // as pontas do telhado (triângulos na cor da parede)
  const ponta = new THREE.BufferGeometry();
  ponta.setAttribute('position', new THREE.Float32BufferAttribute([x0, topo, z0, x0, topo, z1, x0, cume, meio, x1, topo, z1, x1, topo, z0, x1, cume, meio], 3));
  g.add(new THREE.Mesh(ponta, new THREE.MeshBasicMaterial({ color: new THREE.Color(escurecer(p.parede, 0.78)), side: THREE.DoubleSide })));
  return g;
}

/** A rocha do morro em pixel: camadas de pedra, rachaduras e a beirada de grama caindo em cima. */
function pintarRocha(larg: number, alt: number): HTMLCanvasElement {
  const c = tela(larg, alt);
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = '#8a7660';
  g.fillRect(0, 0, larg, alt);
  let semente = 7;
  const sorte = () => ((semente = (semente * 9301 + 49297) % 233280) / 233280);
  for (let y = 0; y < alt; y += 6) {
    g.fillStyle = y % 12 ? '#7c6a56' : '#94806a';
    g.fillRect(0, y, larg, 3);
  }
  for (let k = 0; k < (larg * alt) / 90; k++) {
    const x = Math.floor(sorte() * larg);
    const y = Math.floor(sorte() * alt);
    g.fillStyle = sorte() < 0.5 ? '#6a5a48' : '#a08a72';
    g.fillRect(x, y, 2 + Math.floor(sorte() * 4), 1 + Math.floor(sorte() * 2));
  }
  g.fillStyle = '#4e6a3a';
  g.fillRect(0, 0, larg, 3);
  for (let x = 0; x < larg; x += 3) {
    g.fillStyle = sorte() < 0.5 ? '#5e7e44' : '#4e6a3a';
    g.fillRect(x, 3, 3, 1 + Math.floor(sorte() * 4));
  }
  g.fillStyle = '#5a4a3a';
  g.fillRect(0, alt - 2, larg, 2);
  return c;
}

/** As paredes de rocha dos degraus do morro (a frente de cada degrau e os lados). */
function montarMorro(): THREE.Group {
  const g = new THREE.Group();
  const larg = MORRO.x1 - MORRO.x0;
  DEGRAUS.forEach((yb, k) => {
    const z0 = k * ALTURA_DO_DEGRAU;
    const z1 = z0 + ALTURA_DO_DEGRAU;
    // a frente do degrau: uma rampa íngreme de rocha, no mesmo plano do chão (o gladiador sobe por ela)
    const frente = textura(pintarRocha(larg * PX, Math.hypot(ALTURA_DO_DEGRAU, RAMPA) * PX));
    const mf = material(frente);
    mf.polygonOffset = true;
    mf.polygonOffsetFactor = -1;
    mf.polygonOffsetUnits = -4;
    g.add(new THREE.Mesh(quad([MORRO.x0, z0, yb], [MORRO.x1, z0, yb], [MORRO.x1, z1, yb - RAMPA], [MORRO.x0, z1, yb - RAMPA]), mf));
    // os lados (do degrau até o fim do morro lá em cima)
    const fim = 0;
    const comp = yb - fim;
    const lado = textura(pintarRocha(comp * PX, ALTURA_DO_DEGRAU * PX));
    g.add(new THREE.Mesh(quad([MORRO.x0, z0, fim], [MORRO.x0, z0, yb], [MORRO.x0, z1, yb], [MORRO.x0, z1, fim]), material(lado, 0.72)));
    g.add(new THREE.Mesh(quad([MORRO.x1, z0, yb], [MORRO.x1, z0, fim], [MORRO.x1, z1, fim], [MORRO.x1, z1, yb]), material(lado, 0.84)));
  });
  return g;
}

/** Um desenho em pé (árvore, barraca, lampião...), virado para a câmera. A âncora é o pé. */
function emPe(c: HTMLCanvasElement, larg: number, alt: number) {
  const geo = new THREE.PlaneGeometry(larg, alt);
  geo.translate(0, alt / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  return m;
}

/** Um personagem em pixel numa tela (desenho do jogo, por SVG, ou montado do povo). */
function desenhoDaGente(quem: string, visual: Visual | undefined, pronto: () => void): HTMLCanvasElement {
  if (visual) {
    const { grade, paleta } = montarPessoa(visual);
    const larg = Math.max(...grade.map((l) => l.length));
    const c = tela(larg * 4, grade.length * 4);
    const cx = c.getContext('2d');
    if (cx)
      grade.forEach((linha, y) => {
        for (let x = 0; x < linha.length; x++) {
          const cor = paleta[linha[x]!];
          if (cor) {
            cx.fillStyle = cor;
            cx.fillRect(x * 4, y * 4, 4, 4);
          }
        }
      });
    return c;
  }
  const html = renderToStaticMarkup(<Retrato quem={quem as Parameters<typeof Retrato>[0]['quem']} />);
  // pode vir mais de um desenho por cima um do outro (o corpo, a expressão...): desenha todos
  const svgs = html.match(/<svg[\s\S]*?<\/svg>/g) ?? [];
  const vb = /viewBox="([\d.\s-]+)"/.exec(svgs[0] ?? '')?.[1]?.split(/\s+/).map(Number) ?? [0, 0, 16, 16];
  const W = (vb[2] ?? 16) * 4;
  const H = (vb[3] ?? 16) * 4;
  const c = tela(W, H);
  let faltam = svgs.length;
  const imagens = svgs.map((svg) => {
    const limpo = svg
      .replace(/^<svg([^>]*?)\swidth="[^"]*"/, '<svg$1')
      .replace(/^<svg([^>]*?)\sheight="[^"]*"/, '<svg$1')
      .replace(/^<svg/, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"`)
      .replace(/^(<svg[^>]*?)\sxmlns="http:\/\/www.w3.org\/2000\/svg"([^>]*?xmlns=)/, '$1$2');
    const img = new Image();
    img.onload = () => {
      faltam--;
      if (faltam > 0) return;
      const cx = c.getContext('2d');
      if (!cx) return;
      cx.imageSmoothingEnabled = false;
      for (const im of imagens) cx.drawImage(im, 0, 0, W, H);
      pronto();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(limpo)}`;
    return img;
  });
  return c;
}

/** O céu em volta, de longe: o céu da hora, as montanhas, o aqueduto, as torres e (a sudoeste) o mar. */
function pintarCeu(hora: Hora): HTMLCanvasElement {
  const c = tela(2048, 512);
  const g = c.getContext('2d');
  if (!g) return c;
  const noite = hora === 'noite';
  const tarde = hora === 'tarde';
  const ceu = g.createLinearGradient(0, 0, 0, 512);
  ceu.addColorStop(0, noite ? '#0e1230' : tarde ? '#4a5aa0' : '#4f84d0');
  ceu.addColorStop(0.62, noite ? '#2c3066' : tarde ? '#f09a5a' : '#cfe0ec');
  ceu.addColorStop(1, noite ? '#3a3e72' : tarde ? '#e0b48a' : '#ddd6c0');
  g.fillStyle = ceu;
  g.fillRect(0, 0, 2048, 512);
  if (noite) {
    g.fillStyle = '#e8ecff';
    for (let k = 0; k < 160; k++) g.fillRect((k * 397) % 2048, (k * 131) % 260, 2, 2);
  }
  const serra = (base: number, amp: number, cor: string, seed: number) => {
    g.fillStyle = cor;
    g.beginPath();
    g.moveTo(0, 512);
    for (let x = 0; x <= 2048; x += 16) {
      const y = base - amp * (0.5 + 0.3 * Math.sin(x * 0.006 + seed) + 0.2 * Math.sin(x * 0.019 + seed * 2));
      g.lineTo(x, Math.round(y / 4) * 4);
    }
    g.lineTo(2048, 512);
    g.fill();
  };
  // o mar fica do lado de Óstia (sudoeste): nesse pedaço, sem montanha, a linha do mar
  serra(380, 120, noite ? '#1e2236' : tarde ? '#7a5a8a' : '#8a96b8', 1);
  serra(410, 70, noite ? '#22283a' : tarde ? '#6a4a6a' : '#6a7a96', 4);
  // o mar: de 1250 a 1650 (sudoeste, atrás de quem olha para o norte)
  g.fillStyle = noite ? '#1a2a4a' : '#3a78a8';
  g.fillRect(1250, 398, 400, 114);
  g.fillStyle = noite ? '#2a3a5a' : '#8ac8e8';
  for (let x = 1260; x < 1640; x += 22) g.fillRect(x, 404 + ((x * 7) % 18), 8, 2);
  // o aqueduto sumindo no campo (leste)
  g.fillStyle = noite ? '#454a5e' : '#d0c6aa';
  for (let k = 0; k < 16; k++) g.fillRect(560 + k * 22, 396 - (16 - k), 6, 40 + (16 - k));
  g.fillRect(560, 380, 352, 6);
  // as torres de bronze
  for (const [x, a] of [
    [240, 90],
    [262, 70],
    [1880, 84],
  ] as const) {
    g.fillStyle = noite ? '#3a3238' : '#9a7a48';
    g.fillRect(x, 420 - a, 8, a + 20);
    g.fillStyle = noite ? '#ff5a50' : '#e0b860';
    g.fillRect(x, 418 - a, 8, 4);
  }
  const nevoa = g.createLinearGradient(0, 400, 0, 512);
  nevoa.addColorStop(0, 'rgba(0,0,0,0)');
  nevoa.addColorStop(1, noite ? '#3a3e72' : tarde ? '#e0b48a' : '#ddd6c0');
  g.fillStyle = nevoa;
  g.fillRect(0, 400, 2048, 112);
  return c;
}

export default function Mundo3D({ ro, s, alturaVisivel, projetorRef, giroRef }: Props) {
  const caixa = useRef<HTMLDivElement>(null);
  const motor = useRef<{
    r: THREE.WebGLRenderer;
    cena: THREE.Scene;
    cam: THREE.PerspectiveCamera;
    chao: Map<string, THREE.Mesh>;
    heroi: { grupo: THREE.Group; corpo: THREE.Mesh; quem: string } | null;
    gente: Map<string, THREE.Group>;
    ceu: THREE.Mesh;
    hora: Hora | null;
    giro: number;
    elev: number;
    alvo: THREE.Vector3;
    obstaculos: Map<string, { m: THREE.Object3D; abriu: boolean }>;
    subidas: Map<string, THREE.Object3D>;
    emPe: THREE.Object3D[];
    predios: Map<string, { g: THREE.Group; caixa: THREE.Box3; mats: THREE.MeshBasicMaterial[]; apagado: boolean }>;
    olhaFrente: THREE.Vector3;
    lado: number;
    andandoLado: { dir: number; desde: number };
    zona: string | null;
    conferiuVista: number;
  } | null>(null);

  // monta a cidade uma vez
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    let r: THREE.WebGLRenderer;
    try {
      r = new THREE.WebGLRenderer({ antialias: false, alpha: false });
    } catch {
      return;
    }
    r.setPixelRatio(1);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.domElement.style.width = '100%';
    r.domElement.style.height = '100%';
    r.domElement.style.imageRendering = 'pixelated';
    el.appendChild(r.domElement);
    const cena = new THREE.Scene();
    cena.background = new THREE.Color('#ddd6c0');
    cena.fog = new THREE.Fog('#ddd6c0', 34, 72);
    const cam = new THREE.PerspectiveCamera(CAMPO, 1, 1, 400);
    // o céu: um cilindro bem grande em volta da câmera
    const ceuGeo = new THREE.CylinderGeometry(300, 300, 260, 48, 1, true);
    const ceu = new THREE.Mesh(ceuGeo, new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false }));
    ceu.renderOrder = -10;
    cena.add(ceu);
    // o morro (os prédios são montados aos poucos, perto do gladiador)
    cena.add(montarMorro());
    // as coisas em pé
    const lista: THREE.Object3D[] = [];
    for (const e of ro.enfeites) {
      const k = caixaDoEnfeite(e);
      const c = tela(k.w * PX, k.h * PX);
      const cx = c.getContext('2d');
      if (cx) pintarEnfeite(cx, e);
      const m = emPe(c, k.w, k.h);
      const px = e.x + k.dx + k.w / 2;
      const pz = e.y + k.dy + k.h;
      m.position.set(px, alturaDoChao(px, pz), pz);
      lista.push(m);
      cena.add(m);
    }
    const sombraGeo = new THREE.CircleGeometry(0.42, 12);
    sombraGeo.rotateX(-Math.PI / 2);
    const sombraMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.35, depthWrite: false });
    motor.current = {
      r,
      cena,
      cam,
      chao: new Map(),
      heroi: null,
      gente: new Map(),
      ceu,
      hora: null,
      giro: 0,
      elev: ELEVACAO_FRENTE,
      alvo: new THREE.Vector3(),
      obstaculos: new Map(),
      subidas: new Map(),
      emPe: lista,
      predios: new Map(),
      olhaFrente: new THREE.Vector3(),
      lado: 0,
      andandoLado: { dir: 0, desde: 0 },
      zona: null,
      conferiuVista: 0,
    };
    (motor.current as unknown as { sombra: [THREE.BufferGeometry, THREE.Material] }).sombra = [sombraGeo, sombraMat];
    const medir = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w <= 0 || h <= 0) return;
      r.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };
    medir();
    const obs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    obs?.observe(el);
    return () => {
      obs?.disconnect();
      projetorRef.current = null;
      giroRef.current = 0;
      cena.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.MeshBasicMaterial | undefined;
        if (mat) {
          mat.map?.dispose();
          mat.dispose();
        }
      });
      r.dispose();
      r.domElement.remove();
      motor.current = null;
    };
  }, [ro, projetorRef, giroRef]);

  // a cada quadro: chão por perto, gente, gladiador, câmera e o desenho
  useEffect(() => {
    const m = motor.current;
    if (!m) return;
    const { cena, cam } = m;
    // o céu da hora
    const hora = horaDe(s.relogio);
    if (m.hora !== hora) {
      m.hora = hora;
      const mat = m.ceu.material as THREE.MeshBasicMaterial;
      mat.map?.dispose();
      mat.map = textura(pintarCeu(hora));
      mat.needsUpdate = true;
      const cor = hora === 'noite' ? '#3a3e72' : hora === 'tarde' ? '#e0b48a' : '#ddd6c0';
      (cena.background as THREE.Color).set(cor);
      (cena.fog as THREE.Fog).color.set(cor);
    }
    // o chão: os pedaços em volta do gladiador
    const px0 = Math.floor((s.x - RAIO) / PEDACO);
    const px1 = Math.floor((s.x + RAIO) / PEDACO);
    const py0 = Math.floor((s.y - RAIO * 1.4) / PEDACO);
    const py1 = Math.floor((s.y + RAIO * 0.6) / PEDACO);
    const quero = new Set<string>();
    for (let px = Math.max(0, px0); px <= Math.min(Math.ceil(LARGURA / PEDACO) - 1, px1); px++) {
      for (let py = Math.max(0, py0); py <= Math.min(Math.ceil(ALTURA / PEDACO) - 1, py1); py++) {
        const chave = `${px},${py}`;
        quero.add(chave);
        if (m.chao.has(chave)) continue;
        const c = tela(PEDACO * PX, PEDACO * PX);
        const cx = c.getContext('2d');
        if (cx) pintarPedaco(cx, ro, 'rua', px, py);
        const geo = new THREE.PlaneGeometry(PEDACO, PEDACO, PEDACO, PEDACO);
        geo.rotateX(-Math.PI / 2);
        geo.translate(px * PEDACO + PEDACO / 2, 0, py * PEDACO + PEDACO / 2);
        const pos = geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) pos.setY(i, alturaDoChao(pos.getX(i), pos.getZ(i)));
        const malha = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(c) }));
        malha.renderOrder = -5;
        cena.add(malha);
        m.chao.set(chave, malha);
      }
    }
    for (const [chave, malha] of m.chao) {
      if (quero.has(chave)) continue;
      cena.remove(malha);
      malha.geometry.dispose();
      const mat = malha.material as THREE.MeshBasicMaterial;
      mat.map?.dispose();
      mat.dispose();
      m.chao.delete(chave);
    }
    // os prédios por perto: monta até 4 por quadro (sem travar) e desmonta os que ficaram longe
    let montados = 0;
    for (const p of ro.predios) {
      const perto = p.x + p.w > s.x - RAIO && p.x < s.x + RAIO && baseDe(p) > s.y - RAIO * 1.4 && p.y < s.y + RAIO * 0.6;
      const tem = m.predios.get(p.id);
      if (perto && !tem && montados < 4) {
        montados++;
        const g = montarPredio(p);
        cena.add(g);
        const mats: THREE.MeshBasicMaterial[] = [];
        g.traverse((o) => {
          const mat = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
          if (mat) mats.push(mat);
        });
        m.predios.set(p.id, { g, caixa: new THREE.Box3().setFromObject(g), mats, apagado: false });
      } else if (!perto && tem) {
        cena.remove(tem.g);
        tem.g.traverse((o) => {
          const mm = o as THREE.Mesh;
          mm.geometry?.dispose();
          const mat = mm.material as THREE.MeshBasicMaterial | undefined;
          mat?.map?.dispose();
          mat?.dispose();
        });
        m.predios.delete(p.id);
      }
    }
    const [sombraGeo, sombraMat] = (m as unknown as { sombra: [THREE.BufferGeometry, THREE.Material] }).sombra;
    // os caminhos fechados (mudam de cara quando abrem)
    for (const o of ro.obstaculos) {
      if (o.andar !== 'rua') continue;
      const abriu = aberto(s, o.id);
      const some = abriu && (o.tipo === 'escada-recolhida' || o.tipo === 'escuro' || o.tipo === 'portao-chave');
      const tem = m.obstaculos.get(o.id);
      if (tem && (tem.abriu !== abriu || some)) {
        cena.remove(tem.m);
        m.emPe = m.emPe.filter((x) => x !== tem.m);
        m.obstaculos.delete(o.id);
      }
      if (some || m.obstaculos.has(o.id)) continue;
      const k = caixaDoObstaculo(o);
      const c = tela(k.w * PX, k.h * PX);
      const cx = c.getContext('2d');
      if (cx) pintarObstaculo(cx, o, abriu);
      const malha = emPe(c, k.w, k.h);
      const ax = o.x + k.dx + k.w / 2;
      const az = o.y + k.dy + k.h;
      malha.position.set(ax, alturaDoChao(ax, az), az);
      cena.add(malha);
      m.emPe.push(malha);
      m.obstaculos.set(o.id, { m: malha, abriu });
    }
    // as escadas encostadas nas paredes
    for (const g of ro.passagens) {
      if (g.tipo !== 'escada' && g.tipo !== 'escadaMao') continue;
      const livre = passagemLivre(ro, s, g);
      const tem = m.subidas.get(g.id);
      if (!livre) {
        if (tem) {
          cena.remove(tem);
          m.emPe = m.emPe.filter((x) => x !== tem);
          m.subidas.delete(g.id);
        }
        continue;
      }
      if (tem) continue;
      const altura = g.a.y - g.b.y + 1;
      const c = tela(PX, altura * PX);
      const cx = c.getContext('2d');
      if (cx) pintarSubida(cx, g.tipo === 'escada' ? 'escada' : 'escadaMao', altura);
      const malha = emPe(c, 1, altura);
      malha.position.set(g.a.x + 0.5, alturaDoChao(g.a.x, g.a.y), g.a.y + 1.4);
      cena.add(malha);
      m.emPe.push(malha);
      m.subidas.set(g.id, malha);
    }
    // a gente da rua
    const altoGente = (quem: string) => 1.15 * escalaDe(quem as Parameters<typeof escalaDe>[0]) * ESCALA_GENTE;
    const vistos = new Set<string>();
    for (const p of ro.pessoas) {
      if (p.andar !== 'rua') continue;
      const at = s.pessoas[p.id];
      if (!at || Math.abs(at.x - s.x) > RAIO || at.y < s.y - RAIO * 1.4 || at.y > s.y + RAIO * 0.6) continue;
      vistos.add(p.id);
      let grupo = m.gente.get(p.id);
      if (!grupo) {
        grupo = new THREE.Group();
        const corpoMesh = new THREE.Mesh();
        const c = desenhoDaGente(p.quem, p.visual, () => {
          const mat = corpoMesh.material as THREE.MeshBasicMaterial;
          if (mat.map) mat.map.needsUpdate = true;
        });
        const largura = p.visual ? (p.visual.corpo === 'crianca' ? 0.6 : 0.8) * 1.15 * ESCALA_GENTE : altoGente(p.quem);
        const alt = (largura * c.height) / c.width;
        const geo = new THREE.PlaneGeometry(largura, alt);
        geo.translate(0, alt / 2, 0);
        corpoMesh.geometry = geo;
        corpoMesh.material = new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
        corpoMesh.name = 'corpo';
        grupo.add(corpoMesh);
        grupo.add(new THREE.Mesh(sombraGeo, sombraMat));
        cena.add(grupo);
        m.gente.set(p.id, grupo);
      }
      const corpo = grupo.getObjectByName('corpo')!;
      corpo.scale.x = at.dir === 'esq' ? -1 : 1;
      corpo.position.y = at.andando ? Math.abs(Math.sin(s.tempo / 110 + p.id.length)) * 0.08 : 0;
      grupo.position.set(at.x, alturaDoChao(at.x, at.y), at.y);
    }
    for (const [id, grupo] of m.gente) {
      if (vistos.has(id)) continue;
      cena.remove(grupo);
      m.gente.delete(id);
    }
    // o gladiador (e o contorno dourado que aparece através das paredes)
    const quem = heroiDe(s);
    if (!m.heroi || m.heroi.quem !== quem) {
      if (m.heroi) cena.remove(m.heroi.grupo);
      const grupo = new THREE.Group();
      const corpo = new THREE.Mesh();
      const c = desenhoDaGente(quem, undefined, () => {
        const mat = corpo.material as THREE.MeshBasicMaterial;
        if (mat.map) mat.map.needsUpdate = true;
      });
      const largura = altoGente(quem);
      const alt = (largura * c.height) / c.width;
      const geo = new THREE.PlaneGeometry(largura, alt);
      geo.translate(0, alt / 2, 0);
      const t = textura(c);
      corpo.geometry = geo;
      corpo.material = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
      // sem contorno dourado (o Lucas: "não deixa ele dourado")
      grupo.add(corpo, new THREE.Mesh(sombraGeo, sombraMat));
      cena.add(grupo);
      m.heroi = { grupo, corpo, quem };
    }
    const chaoAqui = alturaDoChao(s.x, s.y);
    const pulo = alturaDoPulo(s);
    const balanco = s.andando && !pulo ? Math.abs(Math.sin(s.tempo / (s.correndo ? 70 : 110))) * 0.1 : 0;
    m.heroi.corpo.scale.x = s.dir === 'esq' ? -1 : 1;
    m.heroi.corpo.position.y = pulo + balanco;
    m.heroi.grupo.position.set(s.x, chaoAqui, s.y);
    // a câmera: de frente nas ruas, gira para a diagonal no morro; segue com suavidade
    // A CÂMERA NA CURVA (só nos lugares que pedem): entrando, vai para o lado do lugar; andando para os lados,
    // acompanha; andando para cima ou para baixo, volta para a frente; se algo tapar o gladiador, troca de lado.
    const aqui = zonaDaCurva(s.x, s.y);
    const d = aqui?.peso ?? 0;
    if ((aqui?.zona.id ?? null) !== m.zona) {
      m.zona = aqui?.zona.id ?? null;
      m.lado = aqui ? aqui.zona.lado : 0;
    }
    const dirAgora = !s.andando ? null : s.dir === 'dir' ? -1 : s.dir === 'esq' ? 1 : 0;
    if (dirAgora !== m.andandoLado.dir) m.andandoLado = { dir: dirAgora ?? 99, desde: s.tempo };
    else if (dirAgora !== null && s.tempo - m.andandoLado.desde > TROCA_DE_LADO) m.lado = dirAgora;
    if (aqui && s.tempo - m.conferiuVista > 500) {
      m.conferiuVista = s.tempo;
      const pe = new THREE.Vector3(s.x, alturaDoChao(s.x, s.y) + 0.7, s.y);
      const tapa = (lado: number) => {
        const g = GIRO_DIAGONAL * lado * d;
        const dirCam = new THREE.Vector3(Math.sin(g) * Math.cos(m.elev), Math.sin(m.elev), Math.cos(g) * Math.cos(m.elev));
        const raio = new THREE.Ray(pe, dirCam);
        const toque = new THREE.Vector3();
        for (const pr of m.predios.values()) if (raio.intersectBox(pr.caixa, toque) && toque.distanceTo(pe) > 0.4 && toque.distanceTo(pe) < 14) return true;
        return false;
      };
      if (tapa(m.lado)) {
        const outro = [-m.lado || -1, 0, m.lado ? -m.lado : 1].find((l) => l !== m.lado && !tapa(l));
        if (outro !== undefined) m.lado = outro;
      }
    }
    const giroAlvo = GIRO_DIAGONAL * m.lado * d;
    const elevAlvo = ELEVACAO_FRENTE + (ELEVACAO_DIAGONAL - ELEVACAO_FRENTE) * d;
    m.giro += (giroAlvo - m.giro) * 0.025;
    m.elev += (elevAlvo - m.elev) * 0.04;
    giroRef.current = m.giro;
    // a câmera olha um pouco à frente para onde ele anda
    const frenteX = s.andando ? (s.dir === 'dir' ? 1 : s.dir === 'esq' ? -1 : 0) : 0;
    const frenteZ = s.andando ? (s.dir === 'baixo' ? 1 : s.dir === 'cima' ? -1 : 0) : 0;
    m.olhaFrente.lerp(new THREE.Vector3(frenteX * 1.6, 0, frenteZ * 1.2), 0.03);
    const alvo = new THREE.Vector3(s.x + m.olhaFrente.x, chaoAqui + 0.9, s.y - 0.4 + m.olhaFrente.z);
    if (m.alvo.lengthSq() === 0) m.alvo.copy(alvo);
    m.alvo.lerp(alvo, 0.15);
    const alto = Math.min(1, alturaDoChao(s.x, s.y) / (ALTURA_DO_DEGRAU * DEGRAUS.length));
    const dist = (alturaVisivel * 1.05) / Math.tan(((CAMPO / 2) * Math.PI) / 180) / 2 + d * 3 + alto * 10;
    cam.position.set(m.alvo.x + Math.sin(m.giro) * Math.cos(m.elev) * dist, m.alvo.y + Math.sin(m.elev) * dist, m.alvo.z + Math.cos(m.giro) * Math.cos(m.elev) * dist);
    cam.lookAt(m.alvo);
    m.ceu.position.set(cam.position.x, cam.position.y - 40, cam.position.z);
    m.ceu.rotation.y = 0;
    // tudo o que é em pé olha para a câmera (só gira em volta do eixo de pé)
    // inclinam para trás junto com a câmera: ficam do tamanho certo, sem achatar
    const olhar = new THREE.Euler(-(m.elev * INCLINA), m.giro, 0, 'YXZ');
    for (const o of m.emPe) o.rotation.copy(olhar);
    for (const g of m.gente.values()) g.children[0]!.rotation.copy(olhar);
    m.heroi.corpo.rotation.copy(olhar);
    // os prédios entre a câmera e o gladiador ficam transparentes (para ele não sumir atrás)
    const olho = cam.position.clone();
    const pe = new THREE.Vector3(s.x, chaoAqui + 0.7, s.y);
    const raio = new THREE.Ray(pe, olho.clone().sub(pe).normalize());
    const ate = olho.distanceTo(pe);
    const toque = new THREE.Vector3();
    for (const pr of m.predios.values()) {
      const bate = !!raio.intersectBox(pr.caixa, toque) && toque.distanceTo(pe) < ate && toque.distanceTo(pe) > 0.4;
      if (bate === pr.apagado) continue;
      pr.apagado = bate;
      for (const mat of pr.mats) {
        mat.transparent = bate;
        mat.opacity = bate ? 0.32 : 1;
        mat.depthWrite = !bate;
        mat.needsUpdate = true;
      }
    }
    m.r.render(cena, cam);
    // para o jogo pôr as luzes e o "!" no lugar certo
    const v = new THREE.Vector3();
    projetorRef.current = (x, y, z = 0) => {
      v.set(x, alturaDoChao(x, y) + z, y).project(cam);
      if (v.z > 1) return null;
      const longe = cam.position.distanceTo(new THREE.Vector3(x, alturaDoChao(x, y) + z, y));
      return { x: ((v.x + 1) / 2) * 100, y: ((1 - v.y) / 2) * 100, s: Math.max(0.2, Math.min(2.5, 22 / longe)) };
    };
  });

  return <div ref={caixa} className="absolute inset-0" aria-hidden />;
}
