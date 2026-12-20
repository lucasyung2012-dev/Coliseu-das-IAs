import * as THREE from 'three';
import { tela, textura } from './pixel3d';
import { fixar } from './descartar3d';

/**
 * O CAMINHO NO CHÃO (20/12/2026, da pesquisa: "mostrar o caminho sem texto"). Quando tem um destino marcado na
 * cidade (a bandeirinha do GPS no minimapa), umas setinhas de luz em pixel aparecem no chão, uns metros à frente
 * do gladiador, seguindo o caminho do GPS. Uma luz passa por elas, de trás para a frente, e elas somem perto do
 * destino. Discreto: só as próximas, e cada vez mais fracas.
 */

export interface PontoTrilha {
  x: number;
  y: number;
}
export interface Seta {
  x: number;
  y: number;
  /** Para onde a seta aponta (no chão: dx, dy). */
  dx: number;
  dy: number;
  /** Quanto ela aparece (0 a 1), antes da luz que passa. */
  forca: number;
}

/** Quantas setas, de quanto em quanto e a partir de onde (em quadradinhos). */
export const SETAS = 6;
export const ENTRE_SETAS = 0.9;
export const PRIMEIRA_SETA = 1.1;
/** Perto do destino as setas somem (ele já vê a bandeira). */
export const SOME_PERTO = 1.6;

/**
 * As setas no caminho `pontos` (as curvas do GPS), a partir do ponto do caminho mais perto de (hx, hy). Sem
 * caminho, ou já chegando, nenhuma.
 */
export function setasDaTrilha(pontos: readonly PontoTrilha[] | null | undefined, hx: number, hy: number): Seta[] {
  if (!pontos || pontos.length < 2) return [];
  // o trecho mais perto do gladiador e quanto do caminho já ficou para trás
  let melhor = Infinity;
  let ondeSeg = 0;
  let ondeT = 0;
  for (let i = 0; i < pontos.length - 1; i++) {
    const a = pontos[i]!;
    const b = pontos[i + 1]!;
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const l2 = vx * vx + vy * vy || 1e-9;
    const t = Math.max(0, Math.min(1, ((hx - a.x) * vx + (hy - a.y) * vy) / l2));
    const d = Math.hypot(a.x + vx * t - hx, a.y + vy * t - hy);
    if (d < melhor) {
      melhor = d;
      ondeSeg = i;
      ondeT = t;
    }
  }
  // o tamanho de cada trecho e o que falta até o fim
  const comp: number[] = [];
  for (let i = 0; i < pontos.length - 1; i++) comp.push(Math.hypot(pontos[i + 1]!.x - pontos[i]!.x, pontos[i + 1]!.y - pontos[i]!.y));
  const andado = comp.slice(0, ondeSeg).reduce((a, b) => a + b, 0) + comp[ondeSeg]! * ondeT;
  const total = comp.reduce((a, b) => a + b, 0);
  const setas: Seta[] = [];
  for (let k = 0; k < SETAS; k++) {
    const d = andado + PRIMEIRA_SETA + k * ENTRE_SETAS;
    if (total - d < SOME_PERTO) break;
    // acha o trecho onde fica a distância d
    let resto = d;
    let i = 0;
    while (i < comp.length - 1 && resto > comp[i]!) resto -= comp[i++]!;
    const a = pontos[i]!;
    const b = pontos[i + 1]!;
    const l = comp[i]! || 1e-9;
    const t = Math.min(1, resto / l);
    const dx = (b.x - a.x) / l;
    const dy = (b.y - a.y) / l;
    // a última some devagar; as de longe são mais fracas
    const fim = Math.min(1, (total - d - SOME_PERTO) / 1.2);
    setas.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dx, dy, forca: Math.max(0, (1 - k / (SETAS + 1)) * fim) });
  }
  return setas;
}

/** A setinha em pixel (8 × 8), apontando para cima na tela (para -z quando deitada). */
function desenhoDaSeta(): THREE.Texture {
  const c = tela(8, 8);
  const g = c.getContext('2d');
  if (g) {
    const linhas = ['...##...', '..####..', '.##..##.', '##....##', '...##...', '..####..', '.##..##.', '##....##'];
    linhas.forEach((l, y) => {
      for (let x = 0; x < 8; x++) {
        if (l[x] !== '#') continue;
        g.fillStyle = y < 4 ? '#fff4b8' : '#f2c14e';
        g.fillRect(x, y, 1, 1);
      }
    });
  }
  return fixar(textura(c));
}

let geoSeta: THREE.PlaneGeometry | null = null;

/** As setas na cena: um grupo com as malhas e o jeito de pôr no lugar a cada quadro. */
export function criarTrilha() {
  geoSeta ??= fixar(new THREE.PlaneGeometry(0.42, 0.42).rotateX(-Math.PI / 2));
  const mapa = desenhoDaSeta();
  const grupo = new THREE.Group();
  const malhas: THREE.Mesh[] = [];
  for (let k = 0; k < SETAS; k++) {
    const m = new THREE.Mesh(geoSeta, new THREE.MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.renderOrder = 2;
    m.visible = false;
    grupo.add(m);
    malhas.push(m);
  }
  return {
    grupo,
    /** Põe as setas no caminho (ou esconde): `chao` dá a altura do chão; `tempo` faz a luz passar. */
    mostrar(pontos: readonly PontoTrilha[] | null | undefined, hx: number, hy: number, chao: (x: number, y: number) => number, tempo: number) {
      const setas = setasDaTrilha(pontos, hx, hy);
      malhas.forEach((m, k) => {
        const s = setas[k];
        m.visible = !!s && s.forca > 0.02;
        if (!s || !m.visible) return;
        m.position.set(s.x, chao(s.x, s.y) + 0.04, s.y);
        m.rotation.y = Math.atan2(-s.dx, -s.dy);
        // a luz que passa, de trás para a frente, a cada segundo e pouco
        const onda = 0.55 + 0.45 * Math.max(0, Math.sin(tempo / 260 - k * 0.9));
        (m.material as THREE.MeshBasicMaterial).opacity = 0.75 * s.forca * onda;
      });
    },
  };
}
