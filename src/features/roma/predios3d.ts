import * as THREE from 'three';
import { baseDe, FACHADA, type Predio } from '@/game/roma/romaNova';
import { pintarPredio, PX } from './desenhoRoma';
import { escurecer, material, quad, sorteio, tela, textura } from './pixel3d';
import { alturaDoChao } from './relevo';
import { ehTorre, montarTorre } from './torres3d';

/**
 * OS PRÉDIOS DE ROMA EM 3D (passo 2, 05/12/2026). Cada tipo com a sua forma, sempre em pixel:
 * casas e lojas (persianas na cor do telhado, floreiras), ínsulas (mais altas, varandas e roupa no varal),
 * templos (degraus, colunas e frontão), a Cúria (tijolo e frontão), a basílica (arcos e colunas),
 * as termas (cúpula), o Templo de Vesta (redondo) e o Coliseu (oval, com arcos em andares).
 * Embaixo da frente, sempre a fachada de pixel que o jogo já desenha (a porta e a loja de cada um).
 */

type Estilo = 'casa' | 'insula' | 'marmore' | 'arcos' | 'tijolo';
type Forma = 'torre' | 'casa' | 'insula' | 'templo' | 'curia' | 'basilica' | 'termas' | 'redondo' | 'coliseu' | 'farol';

export function formaDe(p: Predio): Forma {
  const j = p.jeito;
  if (j === 'coliseu') return 'coliseu';
  if (j === 'farol') return 'farol';
  if (j === 'vesta') return 'redondo';
  if (j === 'panteao') return 'redondo';
  if (j === 'basilica') return 'basilica';
  if (j.startsWith('termas')) return 'termas';
  if (j === 'senado') return 'curia';
  if (j.startsWith('templo') || j === 'concordia') return 'templo';
  if (ehTorre(p)) return 'torre';
  if (j.startsWith('insula')) return 'insula';
  return 'casa';
}

/** Uma parede em pixel, no estilo do prédio. */
function pintarParede(c: CanvasRenderingContext2D, larg: number, alt: number, p: Predio, estilo: Estilo, semente: number) {
  const s = sorteio(semente);
  const cor = estilo === 'tijolo' ? '#a8603e' : p.parede;
  c.fillStyle = cor;
  c.fillRect(0, 0, larg, alt);
  const andar = PX * 1.6;
  if (estilo === 'marmore') {
    c.fillStyle = escurecer(cor, 0.92);
    for (let y = 0; y < alt; y += 8) c.fillRect(0, y, larg, 1);
    for (let y = 0; y < alt; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < larg; x += 16) c.fillRect(x, y, 1, 8);
    // o friso lá em cima
    c.fillStyle = escurecer(cor, 0.8);
    c.fillRect(0, 2, larg, 4);
    c.fillStyle = escurecer(cor, 1.05);
    for (let x = 2; x < larg; x += 6) c.fillRect(x, 3, 2, 2);
    return;
  }
  if (estilo === 'tijolo') {
    for (let y = 0; y < alt; y += 4) {
      c.fillStyle = escurecer(cor, 0.82);
      c.fillRect(0, y, larg, 1);
      for (let x = (y / 4) % 2 ? 0 : 4; x < larg; x += 8) c.fillRect(x, y, 1, 4);
    }
    return;
  }
  if (estilo === 'arcos') {
    // fileiras de arcos (o Coliseu, a basílica): pilares claros, o vão escuro em cima redondo
    for (let y = 0; y + andar <= alt + 2; y += andar) {
      c.fillStyle = escurecer(cor, 0.85);
      c.fillRect(0, Math.round(y), larg, 3);
      for (let x = 3; x + 10 < larg; x += 16) {
        c.fillStyle = '#2a2018';
        c.fillRect(x + 2, Math.round(y + 8), 10, Math.round(andar - 10));
        c.fillRect(x + 4, Math.round(y + 6), 6, 2);
        c.fillStyle = escurecer(cor, 1.08);
        c.fillRect(x, Math.round(y + 4), 2, Math.round(andar - 4));
      }
    }
    return;
  }
  // casa e ínsula: reboco com manchas, janelas por andar
  c.fillStyle = escurecer(cor, 0.93);
  for (let k = 0; k < (larg * alt) / 160; k++) c.fillRect(Math.floor(s() * larg), Math.floor(s() * alt), 3 + Math.floor(s() * 6), 1 + Math.floor(s() * 3));
  const andares = Math.floor(alt / andar);
  const passo = estilo === 'insula' ? PX * 0.9 : PX * 1.2;
  for (let a = 0; a < andares; a++) {
    const jy = Math.round(PX * 0.35 + a * andar);
    if (estilo === 'insula') {
      // a varanda de madeira embaixo das janelas
      c.fillStyle = '#5a3a22';
      c.fillRect(0, jy + Math.round(PX * 0.75), larg, 2);
      c.fillStyle = '#7a5232';
      for (let x = 1; x < larg; x += 4) c.fillRect(x, jy + Math.round(PX * 0.62), 1, Math.round(PX * 0.13));
    }
    for (let jx = Math.round(PX * 0.3); jx + PX * 0.45 < larg; jx += passo) {
      const w = Math.round(PX * 0.42);
      const h = Math.round(PX * 0.55);
      c.fillStyle = '#2a2420';
      c.fillRect(jx, jy, w, h);
      // persianas na cor do telhado, às vezes abertas
      if (s() < 0.7) {
        c.fillStyle = p.telhado;
        c.fillRect(jx - 3, jy, 3, h);
        c.fillRect(jx + w, jy, 3, h);
      }
      // floreira (casa) ou roupa no varal (ínsula)
      if (estilo === 'casa' && s() < 0.35) {
        c.fillStyle = '#4a7a3a';
        c.fillRect(jx - 1, jy + h, w + 2, 2);
        c.fillStyle = s() < 0.5 ? '#d84a5a' : '#f0d050';
        c.fillRect(jx + 1, jy + h - 1, 2, 1);
        c.fillRect(jx + w - 3, jy + h - 1, 2, 1);
      }
      if (estilo === 'insula' && s() < 0.3) {
        c.fillStyle = '#d8d0c0';
        c.fillRect(jx + w + 3, jy + 2, Math.round(passo - w - 6), 1);
        const roupas = ['#c84a4a', '#4a7ac8', '#e8e0d0', '#d8b040'];
        for (let r = 0; r < 2; r++) {
          c.fillStyle = roupas[Math.floor(s() * roupas.length)]!;
          c.fillRect(jx + w + 5 + r * 5, jy + 3, 3, 4);
        }
      }
    }
  }
  c.fillStyle = escurecer(cor, 0.7);
  c.fillRect(0, alt - 2, larg, 2);
}

function paredeTela(larg: number, alt: number, p: Predio, estilo: Estilo, semente: number) {
  const c = tela(larg * PX, alt * PX);
  const cx = c.getContext('2d');
  if (cx) pintarParede(cx, c.width, c.height, p, estilo, semente);
  return c;
}

/** As quatro paredes de uma caixa (frente com a fachada do jogo embaixo). */
function caixaDeParedes(g: THREE.Group, p: Predio, sprite: HTMLCanvasElement, x0: number, x1: number, z0: number, z1: number, chao: number, topo: number, frenteChao: number, estilo: Estilo, comFachada = true) {
  const alt = topo - chao;
  const frente = paredeTela(x1 - x0, alt, p, estilo, p.x * 31 + p.y);
  const cf = frente.getContext('2d');
  if (cf && comFachada) {
    cf.imageSmoothingEnabled = false;
    const f = FACHADA * PX;
    cf.drawImage(sprite, 0, sprite.height - f, sprite.width, f, 0, frente.height - f - Math.round((frenteChao - chao) * PX), frente.width, f);
  }
  g.add(new THREE.Mesh(quad([x0, chao, z1], [x1, chao, z1], [x1, topo, z1], [x0, topo, z1]), material(textura(frente))));
  const tl = textura(paredeTela(z1 - z0, alt, p, estilo, p.x * 17 + p.y * 3));
  g.add(new THREE.Mesh(quad([x1, chao, z1], [x1, chao, z0], [x1, topo, z0], [x1, topo, z1]), material(tl, 0.8)));
  g.add(new THREE.Mesh(quad([x0, chao, z0], [x0, chao, z1], [x0, topo, z1], [x0, topo, z0]), material(tl, 0.72)));
  g.add(new THREE.Mesh(quad([x1, chao, z0], [x0, chao, z0], [x0, topo, z0], [x1, topo, z0]), material(textura(paredeTela(x1 - x0, alt, p, estilo, p.y * 13)), 0.66)));
}

/** Telhado de duas águas: com a cumeeira de leste a oeste (casas) ou de frente para trás (templos, com frontão). */
function telhado(g: THREE.Group, p: Predio, sprite: HTMLCanvasElement, x0: number, x1: number, z0: number, z1: number, topo: number, frontao: boolean) {
  const total = p.h + p.alto;
  const tt = tela(p.w * PX, Math.max(1, (total - FACHADA) * PX));
  const ct = tt.getContext('2d');
  if (ct) {
    ct.imageSmoothingEnabled = false;
    ct.drawImage(sprite, 0, 0, sprite.width, tt.height, 0, 0, tt.width, tt.height);
  }
  const t = textura(tt);
  const beira = 0.25;
  const corPonta = new THREE.MeshBasicMaterial({ color: new THREE.Color(escurecer(p.parede, 0.82)), side: THREE.DoubleSide });
  if (!frontao) {
    const cume = topo + Math.min(1.8, (z1 - z0) * 0.28);
    const meio = (z0 + z1) / 2;
    g.add(new THREE.Mesh(quad([x0 - beira, topo, z0 - beira], [x1 + beira, topo, z0 - beira], [x1 + beira, cume, meio], [x0 - beira, cume, meio], [0, 1, 1, 1, 1, 0.5, 0, 0.5]), material(t, 0.82)));
    g.add(new THREE.Mesh(quad([x0 - beira, cume, meio], [x1 + beira, cume, meio], [x1 + beira, topo, z1 + beira], [x0 - beira, topo, z1 + beira], [0, 0.5, 1, 0.5, 1, 0, 0, 0]), material(t, 1)));
    const ponta = new THREE.BufferGeometry();
    ponta.setAttribute('position', new THREE.Float32BufferAttribute([x0, topo, z0, x0, topo, z1, x0, cume, meio, x1, topo, z1, x1, topo, z0, x1, cume, meio], 3));
    g.add(new THREE.Mesh(ponta, corPonta));
    return;
  }
  // FRONTÃO: a cumeeira vai da frente para trás; na frente, o triângulo de mármore com o friso
  const cume = topo + Math.min(2, (x1 - x0) * 0.22);
  const meio = (x0 + x1) / 2;
  g.add(new THREE.Mesh(quad([x0 - beira, topo, z1 + beira], [meio, cume, z1 + beira], [meio, cume, z0 - beira], [x0 - beira, topo, z0 - beira], [0, 0, 0.5, 0, 0.5, 1, 0, 1]), material(t, 0.85)));
  g.add(new THREE.Mesh(quad([meio, cume, z1 + beira], [x1 + beira, topo, z1 + beira], [x1 + beira, topo, z0 - beira], [meio, cume, z0 - beira], [0.5, 0, 1, 0, 1, 1, 0.5, 1]), material(t, 0.95)));
  const tri = tela(Math.round((x1 - x0) * PX), Math.round((cume - topo) * PX) + 1);
  const cx = tri.getContext('2d');
  if (cx) {
    const W = tri.width;
    const H = tri.height;
    cx.fillStyle = escurecer(p.parede, 1.02);
    cx.beginPath();
    cx.moveTo(0, H);
    cx.lineTo(W / 2, 0);
    cx.lineTo(W, H);
    cx.fill();
    cx.fillStyle = escurecer(p.parede, 0.8);
    cx.beginPath();
    cx.moveTo(6, H - 3);
    cx.lineTo(W / 2, 5);
    cx.lineTo(W - 6, H - 3);
    cx.fill();
    // um enfeite no meio (escudo/coroa) em dourado
    cx.fillStyle = '#d8a830';
    cx.fillRect(Math.round(W / 2) - 3, Math.round(H * 0.55), 6, 4);
  }
  const ft = textura(tri);
  const mf = new THREE.MeshBasicMaterial({ map: ft, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
  const geo = (z: number) => {
    const ge = new THREE.BufferGeometry();
    ge.setAttribute('position', new THREE.Float32BufferAttribute([x0 - beira, topo, z, x1 + beira, topo, z, meio, cume, z], 3));
    ge.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
    return ge;
  };
  g.add(new THREE.Mesh(geo(z1 + beira), mf));
  g.add(new THREE.Mesh(geo(z0 - beira), new THREE.MeshBasicMaterial({ color: new THREE.Color(escurecer(p.parede, 0.7)), side: THREE.DoubleSide })));
}

let texColuna: THREE.Texture | null = null;
/** Uma coluna de mármore com caneluras (as listras em pé). */
function coluna(x: number, z: number, de: number, ate: number, r = 0.22) {
  if (!texColuna) {
    const c = tela(16, 8);
    const cx = c.getContext('2d')!;
    for (let x2 = 0; x2 < 16; x2++) {
      const luz = 0.7 + 0.35 * Math.sin((x2 / 16) * Math.PI);
      cx.fillStyle = escurecer('#eee8da', x2 % 2 ? luz : luz * 0.9);
      cx.fillRect(x2, 0, 1, 8);
    }
    texColuna = textura(c);
    texColuna.wrapS = THREE.RepeatWrapping;
  }
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.12, ate - de, 8, 1, true), new THREE.MeshBasicMaterial({ map: texColuna }));
  corpo.position.set(x, (de + ate) / 2, z);
  g.add(corpo);
  // o capitel e a base
  for (const [y, k] of [
    [ate - 0.08, 1],
    [de + 0.06, 0.9],
  ] as const) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(r * 3, 0.16, r * 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(escurecer('#f2ecdf', k)) }));
    b.position.set(x, y, z);
    g.add(b);
  }
  return g;
}

/** Degraus de pedra na frente. */
function degraus(g: THREE.Group, x0: number, x1: number, z1: number, base: number, n = 3, cor = '#e0d8c6') {
  for (let k = 0; k < n; k++) {
    const h = 0.18;
    const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.4 - k * 0.2, h, 0.32), new THREE.MeshBasicMaterial({ color: new THREE.Color(escurecer(cor, 1 - k * 0.04)) }));
    b.position.set((x0 + x1) / 2, base + h * (k + 0.5), z1 + 0.16 + (n - 1 - k) * 0.3);
    g.add(b);
  }
}

export function montarPredio(p: Predio): THREE.Group {
  const g = new THREE.Group();
  const forma = formaDe(p);
  const total = p.h + p.alto;
  const sprite = tela(p.w * PX, total * PX);
  const cs = sprite.getContext('2d');
  if (cs) pintarPredio(cs, p);
  const x0 = p.x;
  const x1 = p.x + p.w;
  const z0 = p.y;
  const z1 = baseDe(p);
  const frenteChao = Math.max(alturaDoChao(x0, z1), alturaDoChao(x1, z1));
  const chao = Math.min(alturaDoChao(x0, z1), alturaDoChao(x1, z1), alturaDoChao(x0, z0), alturaDoChao(x1, z0)) - 0.6;
  const alto = Math.max(FACHADA, p.alto) + (forma === 'insula' ? 1.2 : 0);
  const topo = frenteChao + alto;

  if (forma === 'coliseu') {
    const rx = p.w / 2;
    const rz = p.h / 2;
    const cxm = (x0 + x1) / 2;
    const czm = (z0 + z1) / 2;
    const voltas = Math.round(Math.PI * (rx + rz));
    const arcos = paredeTela(voltas, alto, p, 'arcos', 3);
    const t = textura(arcos);
    const anel = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, alto + 0.6, 56, 1, true), material(t));
    anel.scale.set(rx, 1, rz);
    anel.position.set(cxm, frenteChao + (alto + 0.6) / 2 - 0.6, czm);
    g.add(anel);
    const dentro = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, alto * 0.8, 56, 1, true), material(t, 0.6));
    dentro.scale.set(rx - 1.6, 1, rz - 1.6);
    dentro.position.set(cxm, frenteChao + alto * 0.4, czm);
    g.add(dentro);
    // as arquibancadas (o anel de cima entre a parede de fora e a de dentro) e a areia lá no meio
    const arq = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 56, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(escurecer(p.parede, 0.82)), side: THREE.DoubleSide }));
    arq.rotation.x = -Math.PI / 2;
    arq.scale.set(rx, rz, 1);
    arq.position.set(cxm, frenteChao + alto * 0.8, czm);
    g.add(arq);
    const areia = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#d8bf86'), side: THREE.DoubleSide }));
    areia.rotation.x = -Math.PI / 2;
    areia.scale.set(rx - 1.6, rz - 1.6, 1);
    areia.position.set(cxm, frenteChao + 0.05, czm);
    g.add(areia);
    return g;
  }

  if (forma === 'farol') {
    // O FAROL DE ÓSTIA: a base quadrada (com a porta de pixel na frente) e a torre em três andares, cada um
    // mais fino (quadrado, oitavado e redondo, como os faróis romanos), com o fogo e o espelho lá em cima.
    caixaDeParedes(g, p, sprite, x0, x1, z0, z1, chao, frenteChao + FACHADA + 0.4, frenteChao, 'casa');
    const cxm = (x0 + x1) / 2;
    const czm = (z0 + z1) / 2;
    let y = frenteChao + FACHADA + 0.4;
    const laje = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.3, 0.3, p.h + 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color('#b8b0a0') }));
    laje.position.set(cxm, y + 0.15, czm);
    g.add(laje);
    y += 0.3;
    const andares: [number, number, number, number][] = [
      // [lados, raio embaixo, raio em cima, altura]
      [4, 2.6, 2.3, 4.6],
      [8, 1.8, 1.6, 3.2],
      [16, 1.15, 1.05, 1.9],
    ];
    andares.forEach(([lados, r0, r1, h], i) => {
      const volta = Math.round(Math.PI * 2 * r0);
      const tex = textura(paredeTela(volta, h, p, 'marmore', 17 + i));
      const torre = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, lados, 1, false), material(tex));
      torre.rotation.y = lados === 4 ? Math.PI / 4 : 0;
      torre.position.set(cxm, y + h / 2, czm);
      g.add(torre);
      // as janelinhas escuras na frente de cada andar
      for (let k = 0; k < 2; k++) {
        const jan = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.7), new THREE.MeshBasicMaterial({ color: new THREE.Color('#2a2622') }));
        jan.position.set(cxm, y + h * (0.35 + k * 0.35), czm + r0 * (lados === 4 ? 0.73 : 0.95) + 0.02);
        g.add(jan);
      }
      // a beirada em cima de cada andar
      const beira = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 0.25, r1 + 0.25, 0.25, lados), new THREE.MeshBasicMaterial({ color: new THREE.Color('#c8c0ae') }));
      beira.rotation.y = torre.rotation.y;
      beira.position.set(cxm, y + h + 0.12, czm);
      g.add(beira);
      y += h + 0.25;
    });
    // o fogo (aceso sempre; de noite brilha mais e a luz gira no mar) e o espelho de bronze atrás dele
    const fogo = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), new THREE.MeshBasicMaterial({ color: '#ffb43a', fog: false }));
    fogo.position.set(cxm, y + 0.8, czm);
    fogo.name = 'fogo-do-farol';
    g.add(fogo);
    const espelho = new THREE.Mesh(new THREE.CircleGeometry(0.9, 12), new THREE.MeshBasicMaterial({ color: '#d8a848', side: THREE.DoubleSide }));
    espelho.position.set(cxm, y + 0.9, czm - 0.7);
    g.add(espelho);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      g.add(coluna(cxm + Math.sin(a) * 0.95, czm + Math.cos(a) * 0.95, y, y + 1.7, 0.1));
    }
    const chapeu = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.9, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(p.telhado) }));
    chapeu.position.set(cxm, y + 2.15, czm);
    g.add(chapeu);
    // a luz que gira no mar (só de noite: o Mundo3D liga e gira)
    const feixe = new THREE.Group();
    feixe.name = 'feixe-do-farol';
    feixe.position.set(cxm, y + 0.8, czm);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 34, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    cone.rotation.z = Math.PI / 2;
    cone.position.x = 17;
    feixe.add(cone);
    // 10/12/2026 (o Lucas: "o farol funcionar de noite"): a luz também passa por cima da água, girando; da
    // praia e do porto dá para ver a faixa clara correndo no mar mesmo sem ver o alto da torre
    const forma = new THREE.Shape();
    forma.moveTo(2.5, -0.5);
    forma.lineTo(34, -3.4);
    forma.lineTo(34, 3.4);
    forma.lineTo(2.5, 0.5);
    const faixa = new THREE.Mesh(
      new THREE.ShapeGeometry(forma),
      new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, fog: false }),
    );
    faixa.name = 'faixa-do-farol';
    faixa.rotation.x = -Math.PI / 2;
    faixa.position.y = -0.3 - (y + 0.8);
    feixe.add(faixa);
    feixe.visible = false;
    g.add(feixe);
    // a torre não some na névoa: de longe, de qualquer canto de Óstia, ela continua lá (o farol é o marco)
    g.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const ms = (Array.isArray(o.material) ? o.material : [o.material]).map((m: THREE.Material) => {
        const c = m.clone() as THREE.MeshBasicMaterial;
        c.fog = false;
        return c;
      });
      o.material = Array.isArray(o.material) ? ms : ms[0]!;
    });
    return g;
  }

  if (forma === 'redondo') {
    const r = Math.min(p.w, p.h) / 2;
    const cxm = (x0 + x1) / 2;
    const czm = (z0 + z1) / 2;
    const base = frenteChao + 0.4;
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.2, r + 0.3, base - chao, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#e0d8c6') }));
    pod.position.set(cxm, (base + chao) / 2, czm);
    g.add(pod);
    const parede = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r * 0.7, alto, 24, 1, true), material(textura(paredeTela(Math.round(Math.PI * r * 1.4), alto, p, 'marmore', 5))));
    parede.position.set(cxm, base + alto / 2, czm);
    g.add(parede);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      g.add(coluna(cxm + Math.sin(a) * r * 0.92, czm + Math.cos(a) * r * 0.92, base, base + alto, 0.16));
    }
    const teto = new THREE.Mesh(new THREE.ConeGeometry(r * 1.05, r * 0.8, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(p.telhado) }));
    teto.position.set(cxm, base + alto + r * 0.4, czm);
    g.add(teto);
    // a fumacinha do fogo sagrado é feita pelos enfeites; aqui, só uma chama dourada no topo
    const ponta = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#f2c14e') }));
    ponta.position.set(cxm, base + alto + r * 0.82, czm);
    g.add(ponta);
    return g;
  }

  if (forma === 'templo') {
    const base = frenteChao + 0.5;
    const varanda = Math.min(2.2, p.h * 0.32);
    // o pódio de pedra
    const pod = new THREE.Mesh(new THREE.BoxGeometry(p.w, base - chao, p.h), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ddd4c0') }));
    pod.position.set((x0 + x1) / 2, (base + chao) / 2, (z0 + z1) / 2);
    g.add(pod);
    degraus(g, x0 + 0.6, x1 - 0.6, z1, frenteChao);
    caixaDeParedes(g, p, sprite, x0 + 0.3, x1 - 0.3, z0 + 0.2, z1 - varanda, base, base + alto, base, 'marmore');
    const n = Math.max(4, Math.round(p.w / 1.7));
    for (let k = 0; k < n; k++) g.add(coluna(x0 + 0.45 + ((p.w - 0.9) * k) / (n - 1), z1 - 0.35, base, base + alto));
    // a viga em cima das colunas
    const viga = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.1, 0.35, varanda + 0.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(escurecer(p.parede, 0.95)) }));
    viga.position.set((x0 + x1) / 2, base + alto + 0.17, z1 - varanda / 2);
    g.add(viga);
    telhado(g, p, sprite, x0, x1, z0, z1, base + alto + 0.34, true);
    return g;
  }

  if (forma === 'curia') {
    caixaDeParedes(g, p, sprite, x0, x1, z0, z1, chao, topo + 0.6, frenteChao, 'tijolo');
    degraus(g, x0 + p.w * 0.3, x1 - p.w * 0.3, z1, frenteChao, 2);
    telhado(g, p, sprite, x0, x1, z0, z1, topo + 0.6, true);
    return g;
  }

  if (forma === 'basilica') {
    caixaDeParedes(g, p, sprite, x0, x1, z0 + 0.4, z1 - 1, chao, topo, frenteChao, 'arcos');
    const n = Math.round(p.w / 1.4);
    for (let k = 0; k <= n; k++) g.add(coluna(x0 + 0.3 + ((p.w - 0.6) * k) / n, z1 - 0.3, frenteChao, topo, 0.2));
    const viga = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.1, 0.3, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(escurecer(p.parede, 0.92)) }));
    viga.position.set((x0 + x1) / 2, topo + 0.15, z1 - 0.6);
    g.add(viga);
    degraus(g, x0, x1, z1, frenteChao, 2);
    telhado(g, p, sprite, x0, x1, z0, z1, topo + 0.3, false);
    return g;
  }

  if (forma === 'torre') {
    montarTorre(g, p, sprite, x0, x1, z0, z1, chao, frenteChao);
    return g;
  }
  // casa, loja, ínsula e termas
  caixaDeParedes(g, p, sprite, x0, x1, z0, z1, chao, topo, frenteChao, forma === 'insula' ? 'insula' : forma === 'termas' ? 'marmore' : 'casa');
  if (forma === 'termas') {
    // telhado baixo e a cúpula no meio
    const r = Math.min(p.w, p.h) * 0.34;
    const laje = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.3, 0.3, p.h + 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(escurecer(p.parede, 0.9)) }));
    laje.position.set((x0 + x1) / 2, topo + 0.15, (z0 + z1) / 2);
    g.add(laje);
    const c = tela(64, 32);
    const cx = c.getContext('2d');
    if (cx) {
      cx.fillStyle = p.telhado;
      cx.fillRect(0, 0, 64, 32);
      cx.fillStyle = escurecer(p.telhado, 0.75);
      for (let x = 0; x < 64; x += 8) cx.fillRect(x, 0, 1, 32);
      for (let y = 6; y < 32; y += 8) cx.fillRect(0, y, 64, 1);
    }
    const domo = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map: textura(c) }));
    domo.position.set((x0 + x1) / 2, topo + 0.3, (z0 + z1) / 2);
    g.add(domo);
    return g;
  }
  telhado(g, p, sprite, x0, x1, z0, z1, topo, false);
  return g;
}
