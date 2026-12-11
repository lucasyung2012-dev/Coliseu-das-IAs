import * as THREE from 'three';
import type { Enfeite } from '@/game/roma/romaNova';
import { caixaDoEnfeite, PX } from './desenhoRoma';
import { Obra, SOMBRA } from './obra3d';

/**
 * OS ARCOS E O AQUEDUTO EM PEDRA DE VERDADE (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios,
 * edifícios"). Eram desenhos em pé, de frente para o sul: com a câmera dando a volta inteira, de lado eles
 * sumiam (e a viga do arco era uma placa alta no meio da rua). Agora:
 *
 * - o PÉ DO ARCO é um bloco de travertino com o relevo do povo pintado na frente e atrás;
 * - a VIGA DO ARCO é o ático de pedra lá em cima, de um pé ao outro, com as letras de bronze dos dois lados;
 * - o ARCO DO AQUEDUTO é o pilar, a volta do arco (vazada: dá para ver através) e o canal com a água em cima.
 *
 * Cada um numa malha só (obra3d.ts).
 */

const PEDRA = '#d8ccb0';
const PEDRA_AQUEDUTO = '#d4ccb8';
export const ARQUITETURA = new Set(['arco-pilar', 'arco-viga', 'arco-aqueduto', 'pilar-aqueduto']);

/** A pedra em blocos (para os lados), em w x h. */
function blocos(c: CanvasRenderingContext2D, w: number, h: number, cor: string, linha: string) {
  c.fillStyle = cor;
  c.fillRect(0, 0, w, h);
  c.fillStyle = linha;
  for (let y = 0; y < h; y += 8) {
    c.fillRect(0, y, w, 1);
    for (let x = (y / 8) % 2 ? 0 : 10; x < w; x += 20) c.fillRect(x, y, 1, 8);
  }
}

/**
 * Monta o enfeite de pedra em 3D (ou null se ele não é um desses). `desenho`: o desenho do enfeite (vai na
 * frente e atrás do pé do arco); `chao`: a altura do chão.
 */
export function montarArquitetura(e: Enfeite, desenho: HTMLCanvasElement | null, chao: (x: number, y: number) => number): THREE.Group | null {
  if (!ARQUITETURA.has(e.tipo)) return null;
  const k = caixaDoEnfeite(e);
  const obra = new Obra();
  const g = new THREE.Group();
  g.name = `pedra-${e.id ?? e.tipo}`;
  const x0 = e.x + k.dx;
  const x1 = x0 + k.w;
  if (e.tipo === 'arco-pilar') {
    const z0 = e.y - 0.6;
    const z1 = e.y + 0.95;
    const y0 = chao((x0 + x1) / 2, (z0 + z1) / 2) - 0.3;
    const y1 = y0 + 0.3 + 6;
    const frente = obra.pedaco(k.w * PX, 6 * PX, (c, w, h) => {
      blocos(c, w, h, PEDRA, '#b8aa8c');
      if (desenho) c.drawImage(desenho, 0, desenho.height - h, desenho.width, h, 0, 0, w, h);
    });
    const lado = obra.pedaco((z1 - z0) * PX, 6 * PX, (c, w, h) => blocos(c, w, h, '#cfc3a6', '#b0a284'));
    obra.quadP([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], frente, 1);
    obra.quadP([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], frente, SOMBRA.fundo);
    obra.quadP([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], lado, SOMBRA.leste);
    obra.quadP([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], lado, SOMBRA.oeste);
    obra.caixaDe(x0 - 0.1, y1 - 0.1, z0 - 0.1, x1 + 0.1, y1 + 0.12, z1 + 0.1, '#ece2c8');
    obra.caixaDe(x0 - 0.06, y0, z0 - 0.06, x1 + 0.06, y0 + 0.6, z1 + 0.06, '#a89a7c');
  } else if (e.tipo === 'arco-viga') {
    // de um pé ao outro (o do norte, em y, e o do sul, em ate), em cima dos dois
    const z0 = e.y - 0.6;
    const z1 = (e.ate ?? e.y) + 0.95;
    const base = chao((x0 + x1) / 2, (z0 + z1) / 2) - 0.3 + 0.3 + 6;
    const y0 = base - 0.05;
    const y1 = base + 1.5;
    const lado = obra.pedaco((z1 - z0) * PX, (y1 - y0) * PX, (c, w, h) => {
      blocos(c, w, h, '#d4c8ac', '#bcae90');
      // a inscrição de bronze nova (com as marcas das letras antigas, arrancadas)
      for (let x = 14; x < w - 14; x += 5) {
        c.fillStyle = (x * 7) % 9 === 0 ? '#a8986c' : '#c8962a';
        c.fillRect(x, Math.round(h * 0.38), 3, 6);
      }
      c.fillStyle = '#ece2c8';
      c.fillRect(0, 0, w, 3);
      c.fillStyle = '#a89a7c';
      c.fillRect(0, h - 4, w, 4);
    });
    obra.quadP([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], lado, SOMBRA.leste);
    obra.quadP([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], lado, SOMBRA.oeste);
    // as pontas, o teto e a parte de baixo (a gente passa por baixo e vê)
    obra.caixaDe(x0, y0, z1 - 0.01, x1, y1, z1, '#d4c8ac');
    obra.caixaDe(x0, y0, z0, x1, y1, z0 + 0.01, '#d4c8ac');
    obra.caixaDe(x0 - 0.1, y1, z0 - 0.1, x1 + 0.1, y1 + 0.15, z1 + 0.1, '#ece2c8');
    obra.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0.45, 0.42, 0.36]);
  } else {
    // O AQUEDUTO: o pilar na esquerda, a volta do arco e o canal em cima (a água correndo numa fresta)
    const z0 = e.y - 0.25;
    const z1 = e.y + 0.95;
    const y0 = chao((x0 + x1) / 2, z1) - 0.3;
    const alto = 6.3;
    const canal = (30 / PX) * 1;
    const pilar = 15 / PX;
    obra.caixaDe(x0, y0, z0, x0 + pilar, y0 + alto - canal, z1, PEDRA_AQUEDUTO);
    obra.caixaDe(x0 - 0.04, y0, z0 - 0.04, x0 + pilar + 0.04, y0 + 0.7, z1 + 0.04, '#a89e88');
    obra.caixaDe(x0, y0 + alto - canal, z0, x1, y0 + alto, z1, PEDRA_AQUEDUTO);
    // a beirada clara e a água lá em cima
    obra.caixaDe(x0 - 0.05, y0 + alto, z0 - 0.05, x1 + 0.05, y0 + alto + 0.12, z0 + 0.25, '#ece6d6');
    obra.caixaDe(x0 - 0.05, y0 + alto, z1 - 0.25, x1 + 0.05, y0 + alto + 0.12, z1 + 0.05, '#ece6d6');
    obra.quad([x0, y0 + alto + 0.06, z1 - 0.25], [x1, y0 + alto + 0.06, z1 - 0.25], [x1, y0 + alto + 0.06, z0 + 0.25], [x0, y0 + alto + 0.06, z0 + 0.25], [0.03, 0.14, 0.24]);
    if (e.tipo === 'arco-aqueduto') {
      // a volta do arco: o pedaço de pedra entre o canal e o vão redondo
      const a0 = x0 + pilar;
      const vao = x1 - a0;
      const r = vao / 2;
      const topo = y0 + alto - canal;
      const nasce = topo - r - 0.15;
      const forma = new THREE.Shape();
      forma.moveTo(0, nasce);
      forma.lineTo(0, topo);
      forma.lineTo(vao, topo);
      forma.lineTo(vao, nasce);
      forma.absarc(r, nasce, r, 0, Math.PI, false);
      forma.lineTo(0, nasce);
      const geo = new THREE.ExtrudeGeometry(forma, { depth: z1 - z0, bevelEnabled: false, curveSegments: 10 });
      obra.geo(geo, new THREE.Matrix4().makeTranslation(a0, 0, z0), PEDRA_AQUEDUTO);
      geo.dispose();
      // as pedras da volta (aduelas), um tom mais claro, na frente
      for (let a = 0; a <= 8; a++) {
        const t = (a / 8) * Math.PI;
        obra.caixa(a0 + r - Math.cos(t) * r, nasce + Math.sin(t) * r + 0.06, z1 + 0.02, 0.22, 0.16, 0.06, a % 2 ? '#c4bca8' : '#e2dccc');
      }
    }
  }
  const m = obra.malha('corpo');
  if (m) g.add(m);
  return g;
}
