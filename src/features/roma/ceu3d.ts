import * as THREE from 'three';
import type { Hora } from '@/game/roma/romaNova';
import { tela, textura } from './pixel3d';

/**
 * O CÉU DE VERDADE (16/12/2026, o Lucas: "o céu é só creme, não tem nada"). Um domo em volta da câmera, pintado
 * em pixel: o degradê da hora (azul em cima, claro no horizonte), as nuvens, os morros bem longe no horizonte
 * (menos do lado do mar), as estrelas de noite, e o sol (ou a lua) andando pelo céu com o relógio do jogo.
 *
 * A névoa da cidade toma a cor do HORIZONTE deste céu (`corDoHorizonte`): antes ela era bege e o céu atrás dos
 * prédios era azul, e o que ficava meio apagado longe (árvores, torres) virava uma mancha bege recortada no céu.
 * Agora o que some na névoa some na cor do céu de trás.
 */

/** As cores do céu de cada hora: em cima, no meio e no horizonte (a névoa usa a do horizonte). */
export const CORES_DO_CEU: Record<Hora, { alto: string; meio: string; horizonte: string; nuvem: string; sombraNuvem: string; morro: string }> = {
  manha: { alto: '#3a72c8', meio: '#78ace6', horizonte: '#cddcec', nuvem: '#fbfbf6', sombraNuvem: '#dce6f0', morro: '#9aaabc' },
  tarde: { alto: '#3e4c94', meio: '#c07a8a', horizonte: '#f3b98a', nuvem: '#ffe2c0', sombraNuvem: '#d88a78', morro: '#a07a8a' },
  noite: { alto: '#0a0e26', meio: '#1c2250', horizonte: '#343a6c', nuvem: '#4a5080', sombraNuvem: '#2a2e5a', morro: '#262a4e' },
};

/** A cor do horizonte de cada hora (a cor da névoa e do fundo). */
export const corDoHorizonte = (h: Hora) => CORES_DO_CEU[h].horizonte;

/**
 * Para onde fica o sol (ou a lua) com o dia em `fracao` (0 a 1: manhã, tarde e noite, um terço cada). De dia o sol
 * nasce no leste (+x), passa pelo sul (+z) lá em cima e se põe no oeste; de noite, a lua faz o mesmo caminho.
 * Devolve a direção (de tamanho 1) e se é a lua.
 */
export function ondeEstaOSol(fracao: number): { x: number; y: number; z: number; lua: boolean } {
  const f = ((fracao % 1) + 1) % 1;
  const lua = f >= 2 / 3;
  const t = lua ? (f - 2 / 3) * 3 : f * 1.5;
  // nunca bem no horizonte (de manhã cedo já aparece um pouco acima dos morros)
  const a = Math.PI * (0.08 + 0.84 * t);
  const sobe = Math.sin(a);
  const x = Math.cos(a);
  const y = 0.12 + sobe * 0.7;
  const z = sobe * 0.55;
  const n = Math.hypot(x, y, z);
  return { x: x / n, y: y / n, z: z / n, lua };
}

/** Um número sorteado sempre igual (para as nuvens e as estrelas ficarem no mesmo lugar). */
function sorteador(semente: number) {
  let s = semente;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

/** A cor misturada de `a` para `b` (t de 0 a 1), em hex. */
function mistura(a: string, b: string, t: number) {
  const ca = new THREE.Color(a);
  return `#${ca.lerp(new THREE.Color(b), Math.max(0, Math.min(1, t))).getHexString()}`;
}

const LARG = 1024;
const ALT = 512;
/** A linha do horizonte na tela do céu (o domo é uma esfera: a metade de cima é o céu). */
const HORIZ = ALT / 2;
/** A altura (graus) de uma linha da tela do céu. */
const grausDaLinha = (y: number) => 90 - (y / ALT) * 180;
/** A coluna da tela do céu que olha para a direção (x, z) do chão (a esfera do three começa no oeste). */
export function colunaDoCeu(x: number, z: number) {
  // na esfera: x = -cos(fi), z = sen(fi), com fi = u * 2pi
  let fi = Math.atan2(z, -x);
  if (fi < 0) fi += Math.PI * 2;
  return (fi / (Math.PI * 2)) * LARG;
}

/** Pinta o céu de uma hora (o degradê, os morros longe, as nuvens e, de noite, as estrelas). */
export function pintarCeu(hora: Hora, semMorrosEm?: (x: number, z: number) => boolean): HTMLCanvasElement {
  const c = tela(LARG, ALT);
  const g = c.getContext('2d');
  if (!g) return c;
  const k = CORES_DO_CEU[hora];
  // o degradê em faixas de pixel (com a beira de cada faixa pontilhada, como nos jogos antigos)
  const faixas = 22;
  const corDaAltura = (graus: number) => {
    // perto do horizonte a cor fica a da névoa (o que some longe, os morros e as árvores lá no fundo, some no céu, sem
    // mancha recortada), aos 30 graus já é o azul do meio, e lá em cima o azul forte
    if (graus < 30) return mistura(k.horizonte, k.meio, Math.max(0, (graus - 3) / 27) ** 1.5);
    return mistura(k.meio, k.alto, Math.min(1, (graus - 30) / 45));
  };
  for (let f = 0; f < faixas; f++) {
    const y0 = Math.floor((f / faixas) * HORIZ);
    const y1 = Math.floor(((f + 1) / faixas) * HORIZ);
    g.fillStyle = corDaAltura(grausDaLinha((y0 + y1) / 2));
    g.fillRect(0, y0, LARG, y1 - y0 + 1);
    // o pontilhado da faixa de baixo subindo na de cima
    if (f < faixas - 1) {
      g.fillStyle = corDaAltura(grausDaLinha(y1 + 2));
      for (let x = (f % 2) * 2; x < LARG; x += 4) g.fillRect(x, y1 - 1, 2, 1);
    }
  }
  // embaixo do horizonte (o chão tapa): a cor do horizonte, para não aparecer buraco na beira do mundo
  g.fillStyle = k.horizonte;
  g.fillRect(0, HORIZ, LARG, ALT - HORIZ);
  const s = sorteador(hora === 'noite' ? 71 : hora === 'tarde' ? 37 : 11);
  // as estrelas (de noite), mais juntas lá em cima
  if (hora === 'noite') {
    for (let n = 0; n < 420; n++) {
      const x = Math.floor(s() * LARG);
      const y = Math.floor(s() ** 1.6 * (HORIZ - 30));
      g.fillStyle = s() < 0.15 ? '#fff6c8' : s() < 0.5 ? '#c8d0f0' : '#8a92c0';
      g.fillRect(x, y, s() < 0.1 ? 2 : 1, 1);
    }
  }
  // os morros bem longe, no horizonte (dois tons, o de trás mais apagado); do lado do mar, só a linha da água
  const morro = (amp: number, cor: string, semente: number) => {
    g.fillStyle = cor;
    for (let x = 0; x < LARG; x += 2) {
      const fi = (x / LARG) * Math.PI * 2;
      const dx = -Math.cos(fi);
      const dz = Math.sin(fi);
      if (semMorrosEm?.(dx, dz)) continue;
      const a = amp * (0.45 + 0.3 * Math.sin(x * 0.011 + semente) + 0.25 * Math.sin(x * 0.037 + semente * 3));
      const h = Math.max(1, Math.round(a / 2) * 2);
      g.fillRect(x, HORIZ - h, 2, h + 1);
    }
  };
  morro(12, mistura(k.morro, k.horizonte, 0.55), 1.3);
  morro(7, mistura(k.morro, k.horizonte, 0.25), 4.1);
  // as nuvens: montinhos de pixel (bolos redondos lado a lado, o de cima menor), com a barriga mais escura e a
  // beirada de cima clara; mais e menores perto do horizonte (de longe), poucas e maiores lá em cima
  const nuvens = hora === 'noite' ? 16 : 34;
  const bolo = (x: number, y: number, r: number, cor: string) => {
    g.fillStyle = cor;
    for (let j = -r; j <= 0; j += 2) {
      const meia = Math.round(Math.sqrt(Math.max(0, r * r - j * j)) / 2) * 2;
      for (const d of [0, LARG, -LARG]) g.fillRect(x - meia + d, y + j, meia * 2, 2);
    }
  };
  for (let n = 0; n < nuvens; n++) {
    const alto = s();
    const cy = Math.round((HORIZ - 10 - alto * alto * 150) / 2) * 2;
    const escala = 0.45 + alto * 0.9;
    const cx = Math.floor(s() * LARG);
    const bolos = 3 + Math.floor(s() * 4);
    const larg = Math.round((26 + s() * 30) * escala);
    const lista: [number, number, number][] = [];
    for (let b = 0; b < bolos; b++) {
      const t = bolos === 1 ? 0.5 : b / (bolos - 1);
      const r = Math.max(4, Math.round((5 + Math.sin(t * Math.PI) * 9 + s() * 4) * escala));
      lista.push([cx + Math.round((t - 0.5) * larg), cy, r]);
    }
    // a barriga (sombra) embaixo, um pouco mais larga; o corpo; a beirada de cima clara
    for (const [x, y, r] of lista) bolo(x, y + 2, r, k.sombraNuvem);
    for (const [x, y, r] of lista) bolo(x, y, r - 1, k.nuvem);
    g.fillStyle = k.sombraNuvem;
    for (const d of [0, LARG, -LARG]) g.fillRect(cx - Math.round(larg / 2) - 4 + d, cy, larg + 8, 2);
  }
  return c;
}

/** O disco do sol (raios em pixel) ou a lua (com as manchas), numa tela pequena. */
function pintarAstro(lua: boolean, hora: Hora): HTMLCanvasElement {
  const n = 32;
  const c = tela(n, n);
  const g = c.getContext('2d');
  if (!g) return c;
  const m = n / 2;
  const disco = (r: number, cor: string) => {
    g.fillStyle = cor;
    for (let y = -r; y < r; y++) {
      const w = Math.round(Math.sqrt(r * r - (y + 0.5) ** 2));
      g.fillRect(m - w, m + y, w * 2, 1);
    }
  };
  if (lua) {
    disco(9, '#3a4070');
    disco(8, '#e8ecf6');
    g.fillStyle = '#bcc4dc';
    g.fillRect(m - 4, m - 3, 3, 2);
    g.fillRect(m + 2, m + 1, 2, 3);
    g.fillRect(m - 2, m + 4, 2, 1);
  } else {
    const tarde = hora === 'tarde';
    disco(14, tarde ? 'rgba(255,170,90,0.35)' : 'rgba(255,248,200,0.35)');
    disco(11, tarde ? 'rgba(255,150,80,0.5)' : 'rgba(255,240,170,0.55)');
    disco(8, tarde ? '#ff9a4a' : '#fff2a0');
    disco(6, tarde ? '#ffd080' : '#fffbe0');
  }
  return c;
}

export interface Ceu {
  grupo: THREE.Group;
  /** A cor do horizonte da hora de agora (a névoa e o fundo usam esta). */
  horizonte: THREE.Color;
  /** Muda a hora (pinta o céu de novo só quando a hora troca) e põe o sol no lugar do relógio. */
  hora(h: Hora, fracao: number): void;
  /** O céu vai junto com a câmera (fica sempre em volta dela); as três estrelas piscam. */
  seguir(pos: THREE.Vector3, tempo: number): void;
  /** As três estrelas em fila (a trilha das estrelas): de noite, em cima deste ponto do chão (ou nada). */
  tresEstrelas(dir: { x: number; z: number } | null): void;
}

/**
 * Cria o céu: o domo de raio `raio` (fica dentro do `far` da câmera), o sol e a lua. `semMorrosEm(x, z)` diz para
 * que lados (direção no chão) não tem morro no horizonte (o mar).
 */
export function criarCeu(raio: number, semMorrosEm?: (x: number, z: number) => boolean): Ceu {
  const grupo = new THREE.Group();
  grupo.name = 'ceu';
  const mat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, depthTest: false });
  const domo = new THREE.Mesh(new THREE.SphereGeometry(raio, 48, 24), mat);
  domo.renderOrder = -20;
  domo.frustumCulled = false;
  grupo.add(domo);
  // o sol e as estrelas ficam bem longe (atrás de toda a cidade): o teste de fundura deixa os prédios na frente
  const matAstro = new THREE.SpriteMaterial({ fog: false, depthWrite: false, transparent: true });
  const astro = new THREE.Sprite(matAstro);
  astro.renderOrder = -19;
  astro.frustumCulled = false;
  astro.scale.setScalar(raio * 0.09);
  grupo.add(astro);
  // as três estrelas da trilha (a constelação nova da Urânia, OS TRÊS): três pontos de cor, piscando devagar
  const tres = new THREE.Group();
  const corDasTres = ['#ffd27a', '#9ad0ff', '#ff9ab0'];
  const brilho = (() => {
    const c = tela(8, 8);
    const g = c.getContext('2d');
    if (g) {
      g.fillStyle = '#ffffff';
      g.fillRect(3, 0, 2, 8);
      g.fillRect(0, 3, 8, 2);
      g.fillRect(2, 2, 4, 4);
    }
    return textura(c);
  })();
  corDasTres.forEach((cor, k) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilho, color: cor, fog: false, depthWrite: false, transparent: true }));
    sp.renderOrder = -18;
    sp.scale.setScalar(raio * 0.022);
    sp.userData.k = k;
    tres.add(sp);
  });
  tres.visible = false;
  grupo.add(tres);
  let horaAgora: Hora | null = null;
  const horizonte = new THREE.Color(CORES_DO_CEU.manha.horizonte);
  let dirTres: { x: number; z: number } | null = null;
  return {
    grupo,
    horizonte,
    hora(h, fracao) {
      if (h !== horaAgora) {
        horaAgora = h;
        mat.map?.dispose();
        mat.map = textura(pintarCeu(h, semMorrosEm));
        mat.needsUpdate = true;
        matAstro.map?.dispose();
        matAstro.map = null;
        horizonte.set(CORES_DO_CEU[h].horizonte);
      }
      const o = ondeEstaOSol(fracao);
      if (!matAstro.map || matAstro.userData.lua !== o.lua) {
        matAstro.map?.dispose();
        matAstro.map = textura(pintarAstro(o.lua, h));
        matAstro.userData.lua = o.lua;
        matAstro.needsUpdate = true;
      }
      astro.position.set(o.x * raio * 0.9, o.y * raio * 0.9, o.z * raio * 0.9);
      tres.visible = h === 'noite' && !!dirTres;
    },
    seguir(pos, tempo) {
      grupo.position.copy(pos);
      if (tres.visible)
        for (const sp of tres.children) {
          const k = sp.userData.k as number;
          (sp as THREE.Sprite).material.opacity = 0.75 + 0.25 * Math.sin(tempo / 700 + k * 2);
        }
    },
    tresEstrelas(dir) {
      dirTres = dir;
      if (!dir) {
        tres.visible = false;
        return;
      }
      const n = Math.hypot(dir.x, dir.z) || 1;
      const fx = dir.x / n;
      const fz = dir.z / n;
      // em fila, subindo em diagonal (a fila aponta para o norte, para o morro do Observatório)
      tres.children.forEach((sp, k) => {
        const lado = (k - 1) * 0.05;
        const v = new THREE.Vector3(fx + -fz * lado, 0.42 + k * 0.06, fz + fx * lado).normalize().multiplyScalar(raio * 0.85);
        sp.position.copy(v);
      });
      tres.visible = horaAgora === 'noite';
    },
  };
}
