import * as THREE from 'three';
import { baseDe, FACHADA, LARGURA, RUA, type Roma } from '@/game/roma/romaNova';
import { alturaComMorros, COR, eFora, FAROL, montarOstia, oQueTem } from './arredores3d';
import { escurecer, tela, textura } from './pixel3d';
import { alturaDoChao, ZONA_DO_MIRANTE } from './relevo';

/**
 * O MIRANTE DO OBSERVATÓRIO (Roma 3D, passo 6, 05/12/2026). Lá do alto do morro, a câmera sai do
 * gladiador e mostra a cidade inteira até o mar: o Fórum, o Coliseu, o Tibre fazendo a curva, a praia,
 * Óstia e o farol. Arrastando o dedo, olha para os lados (e um pouco para cima e para baixo).
 * A cidade aqui é uma maquete leve (chão em pixel grosso e prédios em bloco), para caber no iPhone.
 */


const AREA = { x0: -120, x1: 320, y0: -60, y1: 300 };
const PXM = 2;

function corDaCidade(t: number): string {
  switch (t) {
    case RUA.GRAMA: case RUA.SEBE: case RUA.ARVORE: return '#6f9a4a';
    case RUA.RIO: return '#5b7b84';
    case RUA.PISCINA: return '#4a9ab8';
    case RUA.LAGO: return '#3e6a5a';
    case RUA.TRILHA: return '#8a7454';
    case RUA.MARMORE: case RUA.COLUNA: return '#e8e2d4';
    case RUA.TERRA: case RUA.AREIA: return '#b09068';
    case RUA.FONTE: return '#6aa0c0';
    case RUA.PAREDE: return '#a89878';
    default: return '#cbbf9f';
  }
}

const geoTeto = (() => {
  // um prisma: cumeeira no eixo x (de -0,5 a 0,5), base em y = 0 com fundo de -0,5 a 0,5 em z, topo em y = 1
  const A = [-0.5, 0, 0.5], B = [0.5, 0, 0.5], C = [0.5, 1, 0], D = [-0.5, 1, 0], E = [-0.5, 0, -0.5], F = [0.5, 0, -0.5];
  const t = (...p: number[][]) => p.flat();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(t(A, B, C, A, C, D, F, E, D, F, D, C, A, D, E, B, F, C), 3));
  return g;
})();
const tetos = new Map<string, THREE.MeshBasicMaterial>();
const matTeto = (cor: string) => {
  let m = tetos.get(cor);
  if (!m) tetos.set(cor, (m = new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide })));
  return m;
};

function montarMaquete(ro: Roma): THREE.Group {
  const g = new THREE.Group();
  const W = AREA.x1 - AREA.x0;
  const H = AREA.y1 - AREA.y0;
  const c = tela(W * PXM, H * PXM);
  const cx = c.getContext('2d');
  if (cx) {
    for (let y = AREA.y0; y < AREA.y1; y++) {
      for (let x = AREA.x0; x < AREA.x1; x++) {
        const cor = eFora(ro, x, y) ? COR[oQueTem(x, y)][(x * 7 + y * 3) & 3]! : corDaCidade(ro.grades.rua[y * LARGURA + x]!);
        cx.fillStyle = cor;
        cx.fillRect((x - AREA.x0) * PXM, (y - AREA.y0) * PXM, PXM, PXM);
      }
    }
  }
  const geo = new THREE.PlaneGeometry(W, H, W / 2, H / 2);
  geo.rotateX(-Math.PI / 2);
  geo.translate(AREA.x0 + W / 2, 0, AREA.y0 + H / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, alturaComMorros(ro, pos.getX(i), pos.getZ(i)));
  const chao = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(c) }));
  g.add(chao);
  // os prédios em bloco (paredes com sombra de um lado, telhado por cima)
  const paredes = new Map<string, THREE.MeshBasicMaterial[]>();
  const matDe = (cor: string) => {
    let m = paredes.get(cor);
    if (!m) {
      const claro = new THREE.MeshBasicMaterial({ color: cor });
      const escuro = new THREE.MeshBasicMaterial({ color: escurecer(cor, 0.72) });
      m = [escuro, escuro, claro, claro, claro, escuro];
      paredes.set(cor, m);
    }
    return m;
  };
  for (const p of ro.predios) {
    const x0 = p.x;
    const z0 = p.y;
    const z1 = baseDe(p);
    const chaoP = alturaDoChao(p.x + p.w / 2, z1);
    const alto = Math.max(FACHADA, p.alto) + (p.jeito.startsWith('insula') ? 1.2 : 0);
    if (p.jeito === 'coliseu' || p.jeito === 'vesta') {
      const anel = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, alto, 24, 1, p.jeito === 'coliseu'), new THREE.MeshBasicMaterial({ color: p.parede, side: THREE.DoubleSide }));
      anel.scale.set(p.w, 1, z1 - z0);
      anel.position.set(x0 + p.w / 2, chaoP + alto / 2, (z0 + z1) / 2);
      g.add(anel);
      continue;
    }
    const fundo = z1 - z0;
    const caixa = new THREE.Mesh(new THREE.BoxGeometry(p.w, alto, fundo), matDe(p.parede));
    caixa.position.set(x0 + p.w / 2, chaoP + alto / 2, (z0 + z1) / 2);
    g.add(caixa);
    // o telhado de duas águas: um prisma de três lados deitado, com a cumeeira de leste a oeste
    const teto = new THREE.Mesh(geoTeto, matTeto(p.telhado));
    teto.scale.set(p.w + 0.3, Math.min(1.8, fundo * 0.32), fundo + 0.3);
    teto.position.set(x0 + p.w / 2, chaoP + alto, (z0 + z1) / 2);
    g.add(teto);
  }
  return g;
}

export function criarMirante(ro: Roma, ceuMat: THREE.Material) {
  const cena = new THREE.Scene();
  cena.background = new THREE.Color('#ddd6c0');
  cena.fog = new THREE.Fog('#ddd6c0', 160, 520);
  const ceu = new THREE.Mesh(new THREE.CylinderGeometry(560, 560, 480, 48, 1, true), ceuMat);
  ceu.renderOrder = -10;
  cena.add(ceu);
  let pronto = false;
  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 900);
  const meioX = (ZONA_DO_MIRANTE.x0 + ZONA_DO_MIRANTE.x1) / 2;
  // o Observatório fica no nordeste: a cidade, o rio e o mar ficam para o sudoeste
  const olhoObs = new THREE.Vector3(meioX, alturaDoChao(meioX, ZONA_DO_MIRANTE.y0 + 10) + 13, ZONA_DO_MIRANTE.y0 + 10);
  // o alto do farol de Óstia (06/12/2026): do lado do fogo, olhando Roma lá longe, rio acima (e o mar atrás)
  const olhoFarol = new THREE.Vector3(FAROL.x + 1.6, alturaDoChao(FAROL.x + 0.5, FAROL.y) + 16, FAROL.y - 1.2);
  const LIMITES = { observatorio: { giro: -0.75, min: -1.7, max: 0.5, olho: olhoObs }, farol: { giro: 2.45, min: 0.6, max: 5.2, olho: olhoFarol } };
  let lim = LIMITES.observatorio;
  let olho = olhoObs;
  let giro = -0.75;
  let incl = -0.2;
  let alvoGiro = giro;
  let alvoIncl = incl;
  let fogo: THREE.Object3D | null = null;
  return {
    /** Monta a maquete na primeira vez (demora um pouquinho). */
    preparar() {
      if (pronto) return;
      pronto = true;
      cena.add(montarMaquete(ro));
      const ostia = montarOstia();
      fogo = ostia.getObjectByName('fogo-do-farol') ?? null;
      cena.add(ostia);
    },
    /** De onde se olha: o terraço do Observatório ou o alto do farol. */
    ponto(qual: 'observatorio' | 'farol') {
      lim = LIMITES[qual];
      olho = lim.olho;
      giro = alvoGiro = lim.giro;
      incl = alvoIncl = -0.2;
    },
    arrastar(dx: number, dy: number) {
      alvoGiro = Math.max(lim.min, Math.min(lim.max, alvoGiro - dx * 0.005));
      alvoIncl = Math.max(-0.5, Math.min(-0.06, alvoIncl - dy * 0.003));
    },
    cor(fundo: THREE.Color) {
      (cena.background as THREE.Color).copy(fundo);
      (cena.fog as THREE.Fog).color.copy(fundo);
    },
    desenhar(r: THREE.WebGLRenderer, filtro: { desenhar: (r: THREE.WebGLRenderer, c: THREE.Scene, k: THREE.Camera) => void }, tempo: number, abriu: number) {
      const el = r.domElement;
      cam.aspect = el.width / Math.max(1, el.height);
      cam.updateProjectionMatrix();
      giro += (alvoGiro - giro) * 0.12;
      incl += (alvoIncl - incl) * 0.12;
      // ao abrir, a câmera sobe devagar do gladiador até o alto
      const t = Math.min(1, (tempo - abriu) / 1600);
      const sobe = t * t * (3 - 2 * t);
      const pos = olho.clone();
      pos.y -= (1 - sobe) * 9;
      pos.z += (1 - sobe) * 6;
      cam.position.copy(pos);
      const dir = new THREE.Vector3(Math.sin(giro) * Math.cos(incl), Math.sin(incl), Math.cos(giro) * Math.cos(incl));
      cam.lookAt(pos.clone().add(dir));
      ceu.position.set(pos.x, pos.y - 60, pos.z);
      if (fogo) {
        fogo.rotation.y = tempo / 600;
        const s = 1 + Math.sin(tempo / 260) * 0.15;
        fogo.scale.setScalar(s);
      }
      filtro.desenhar(r, cena, cam);
    },
  };
}
