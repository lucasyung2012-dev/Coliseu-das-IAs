import type * as THREE from 'three';
import { BARRO, CREME, FERRO, MAD, MAD_CL, MAD_ESC, ci, ciDeitado, cx, nativo, type Modelo } from './pecas';

/**
 * O JARDIM DE VERDADE (09/12/2026, o Lucas: "isso não é jardim, só pintou o chão de verde e chamou de
 * jardim"). O quintal do fundo da casa da Lívia: o canteiro de flores com a beirada de pedra, a horta, as
 * ervas da cozinha, a cerca viva, os arbustos, a figueira, a oliveira do avô, o poço e a bacia dos passarinhos.
 * E o canto dos brinquedos do quarto dela (a prateleira e a boneca de pano esquecida perto da cama).
 * Frente para +z; as costas na parede (z = -0,5). Tudo em blocos, como os outros móveis.
 */

const VERDE = '#4a7a3a';
const VERDE_CL = '#6a9a4a';
const VERDE_ESC = '#2e5a2a';
const TERRA = '#6a4a2e';
const TERRA_CL = '#8a6440';
const PEDRA_J = '#b8b0a0';
const FLORES = ['#e86a8a', '#f0d040', '#f4f0e8', '#a85ac8', '#e8783a', '#d83a3a'];

/** Um tufo de folhas: três ou quatro blocos verdes em volta de (x, z). */
function tufo(g: THREE.Object3D, s: () => number, x: number, y: number, z: number, tam: number, cores = [VERDE, VERDE_CL, VERDE_ESC]) {
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + s();
    const t = tam * (0.55 + s() * 0.3);
    cx(g, t, t * (0.8 + s() * 0.5), t, x + Math.cos(a) * tam * 0.3, y, z + Math.sin(a) * tam * 0.3, cores[k % cores.length]!, 'pano');
  }
}

/** A copa redonda de uma árvore: blocos empilhados em volta do meio (mais larga no meio, mais estreita em cima). */
function copa(g: THREE.Object3D, s: () => number, y: number, larg: number, alto: number, cores: string[]) {
  const camadas = 4;
  for (let c = 0; c < camadas; c++) {
    const t = c / (camadas - 1);
    const w = larg * (0.6 + Math.sin(t * Math.PI) * 0.4) * (c === camadas - 1 ? 0.7 : 1);
    const yy = y + (alto / camadas) * c;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + c;
      const b = w * (0.35 + s() * 0.25);
      cx(g, b, alto / camadas + 0.06, b, Math.cos(a) * w * 0.25, yy, Math.sin(a) * w * 0.25, cores[(k + c) % cores.length]!, 'pano');
    }
    cx(g, w * 0.6, alto / camadas + 0.04, w * 0.6, 0, yy, 0, cores[c % cores.length]!, 'pano');
  }
}

/** A roda de pedras em volta do pé da árvore (é o que segura a pessoa longe do tronco). */
function rodaDePedras(g: THREE.Object3D, s: () => number, r = 0.34) {
  ci(g, r - 0.02, r - 0.02, 0.04, 0, 0, 0, TERRA, 'liso', 12);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    cx(g, 0.14, 0.1 + s() * 0.04, 0.12, Math.cos(a) * r, 0, Math.sin(a) * r, k % 2 ? PEDRA_J : '#a09888', 'pedra').rotation.y = -a;
  }
}

export const MODELOS_JARDIM: Record<string, Modelo> = {
  // o canteiro de flores: a beirada de pedra, a terra fofa e as flores em fileiras (de cada cor)
  'canteiro-flores': nativo((g, s, { l, f }) => {
    const W = l - 0.1;
    const D = f - 0.16;
    for (const sz of [-1, 1]) cx(g, W, 0.2, 0.1, 0, 0, (sz * (D - 0.1)) / 2, PEDRA_J, 'pedra');
    for (const sx of [-1, 1]) cx(g, 0.1, 0.2, D, (sx * (W - 0.1)) / 2, 0, 0, PEDRA_J, 'pedra');
    cx(g, W - 0.2, 0.16, D - 0.2, 0, 0, 0, TERRA, 'palha');
    const n = Math.round(l * 3);
    for (let i = 0; i < n; i++)
      for (const z of [-0.14, 0.12]) {
        const x = -W / 2 + 0.2 + (i + (z > 0 ? 0.5 : 0)) * ((W - 0.4) / n);
        const h = 0.18 + s() * 0.14;
        cx(g, 0.03, h, 0.03, x, 0.16, z, VERDE_ESC);
        cx(g, 0.12, 0.05, 0.08, x, 0.16 + h * 0.4, z, VERDE, 'pano');
        const cor = FLORES[Math.floor(s() * FLORES.length)]!;
        cx(g, 0.11, 0.08, 0.11, x, 0.16 + h, z, cor, 'pano');
        cx(g, 0.04, 0.03, 0.04, x, 0.16 + h + 0.08, z, '#f0c040');
      }
  }),
  // as ervas da cozinha: a caixa de tábuas, o alecrim, o manjericão, a hortelã e as plaquinhas de madeira
  'canteiro-ervas': nativo((g, s, { l }) => {
    const W = l - 0.1;
    const D = 0.7;
    for (const sz of [-1, 1]) cx(g, W, 0.26, 0.06, 0, 0, (sz * (D - 0.06)) / 2, MAD, 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.06, 0.26, D, (sx * (W - 0.06)) / 2, 0, 0, MAD, 'madeira');
    cx(g, W - 0.1, 0.2, D - 0.1, 0, 0, 0, TERRA, 'palha');
    const ervas = [['#5a7a5a', '#7a9a7a'], [VERDE_CL, VERDE], ['#3a8a4a', '#5aaa5a']];
    const n = l * 2;
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + 0.25 + i * ((W - 0.5) / Math.max(1, n - 1));
      const e = ervas[i % ervas.length]!;
      if (i % 3 === 0) for (let k = 0; k < 5; k++) cx(g, 0.03, 0.26 + s() * 0.1, 0.03, x + (s() - 0.5) * 0.18, 0.2, (s() - 0.5) * 0.24, e[k % 2]!);
      else tufo(g, s, x, 0.2, 0, 0.26, e);
      // a plaquinha com o nome
      cx(g, 0.02, 0.2, 0.02, x + 0.1, 0.2, 0.26, MAD_ESC, 'madeira');
      cx(g, 0.1, 0.06, 0.02, x + 0.1, 0.36, 0.27, CREME, 'madeira');
    }
  }),
  // a cerca viva podada: o bloco verde comprido, mais claro em cima, com os galhinhos saindo
  'cerca-viva': nativo((g, s, { l }) => {
    const W = l - 0.04;
    cx(g, W, 0.9, 0.6, 0, 0, -0.12, VERDE_ESC, 'pano');
    cx(g, W - 0.04, 0.08, 0.56, 0, 0.9, -0.12, VERDE, 'pano');
    for (let k = 0; k < l * 6; k++) {
      const x = -W / 2 + 0.08 + s() * (W - 0.16);
      cx(g, 0.14, 0.12, 0.06, x, 0.1 + s() * 0.7, 0.19, s() < 0.5 ? VERDE : VERDE_CL, 'pano');
    }
    for (let k = 0; k < l * 3; k++) cx(g, 0.16, 0.06, 0.16, -W / 2 + 0.1 + s() * (W - 0.2), 0.96, -0.12 + (s() - 0.5) * 0.3, VERDE_CL, 'pano');
  }),
  // a horta: a terra em leiras, os repolhos, as alfaces, as cenouras e, atrás, o feijão subindo nas varas
  horta: nativo((g, s, { l, f }) => {
    const W = l - 0.12;
    const D = f - 0.12;
    cx(g, W, 0.08, D, 0, 0, 0, TERRA, 'palha');
    for (const sz of [-1, 1]) cx(g, W, 0.12, 0.06, 0, 0, (sz * (D - 0.06)) / 2, MAD_ESC, 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.06, 0.12, D, (sx * (W - 0.06)) / 2, 0, 0, MAD_ESC, 'madeira');
    const leiras = Math.max(3, Math.round(f * 2));
    for (let j = 0; j < leiras; j++) {
      const z = -D / 2 + 0.22 + j * ((D - 0.44) / (leiras - 1));
      cx(g, W - 0.2, 0.06, 0.22, 0, 0.08, z, TERRA_CL, 'palha');
      const n = Math.round(l * 2.5);
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + 0.22 + i * ((W - 0.44) / Math.max(1, n - 1));
        if (j === 0) {
          // as varas do feijão, com as folhas subindo
          cx(g, 0.03, 1.0, 0.03, x, 0.1, z, MAD_CL, 'madeira');
          for (let k = 0; k < 4; k++) cx(g, 0.1, 0.07, 0.06, x + (k % 2 ? 0.05 : -0.05), 0.25 + k * 0.2, z, k % 2 ? VERDE : VERDE_CL, 'pano');
          if (s() < 0.5) cx(g, 0.03, 0.12, 0.03, x + 0.05, 0.5, z + 0.04, '#7a9a3a');
        } else if (j === leiras - 1) {
          // as cenouras: o laranja aparecendo e o tufo em cima
          cx(g, 0.05, 0.04, 0.05, x, 0.12, z, '#e87a2a');
          for (let k = 0; k < 3; k++) cx(g, 0.02, 0.14, 0.02, x + (k - 1) * 0.03, 0.14, z, VERDE_CL);
        } else if (j % 2) {
          // os repolhos
          cx(g, 0.2, 0.14, 0.2, x, 0.12, z, '#7aa05a', 'pano');
          cx(g, 0.12, 0.08, 0.12, x, 0.24, z, '#a8c87a', 'pano');
        } else {
          // as alfaces
          tufo(g, s, x, 0.12, z, 0.18, ['#8ab85a', '#a8d06a', '#6a9a4a']);
        }
      }
    }
  }),
  // o arbusto redondo (podado como uma bola), com umas florzinhas brancas
  arbusto: (g, s) => {
    ci(g, 0.1, 0.12, 0.12, 0, 0, 0, '#5a3a20', 'madeira', 8);
    cx(g, 0.66, 0.36, 0.66, 0, 0.08, 0, VERDE_ESC, 'pano');
    cx(g, 0.78, 0.26, 0.78, 0, 0.18, 0, VERDE, 'pano');
    cx(g, 0.56, 0.18, 0.56, 0, 0.44, 0, VERDE_CL, 'pano');
    cx(g, 0.3, 0.1, 0.3, 0, 0.6, 0, VERDE_CL, 'pano');
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + s();
      cx(g, 0.06, 0.06, 0.06, Math.cos(a) * 0.36, 0.2 + s() * 0.3, Math.sin(a) * 0.36, s() < 0.5 ? '#f4f0e8' : '#f0d0e0');
    }
  },
  // a árvore de fruta do quintal (a figueira com os figos roxos e o limoeiro com os limões)
  'arvore-fruta': (g, s) => {
    rodaDePedras(g, s);
    const tronco = '#6a4a2a';
    cx(g, 0.16, 1.0, 0.16, 0, 0, 0, tronco, 'madeira');
    const galho = cx(g, 0.08, 0.5, 0.08, 0.12, 0.8, 0, tronco, 'madeira');
    galho.rotation.z = -0.6;
    const galho2 = cx(g, 0.08, 0.45, 0.08, -0.1, 0.85, 0.04, tronco, 'madeira');
    galho2.rotation.z = 0.7;
    copa(g, s, 1.05, 1.25, 0.95, [VERDE, VERDE_ESC, VERDE_CL]);
    const limao = s() < 0.5;
    for (let k = 0; k < 9; k++) {
      const a = s() * Math.PI * 2;
      cx(g, 0.08, 0.08, 0.08, Math.cos(a) * 0.5, 1.15 + s() * 0.6, Math.sin(a) * 0.5, limao ? '#f0d040' : '#6a3a6a');
    }
  },
  // o cipreste (alto e fino, verde-escuro): os de fora do muro do jardim
  cipreste: (g, s) => {
    cx(g, 0.12, 0.3, 0.12, 0, 0, 0, '#5a3a20', 'madeira');
    const alto = 2.6 + s() * 1.2;
    const n = 7;
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1);
      const w = 0.62 * Math.sin(0.35 + t * 2.6) + 0.08;
      cx(g, w, alto / n + 0.05, w, (s() - 0.5) * 0.04, 0.25 + (alto / n) * k, 0, k % 2 ? '#2e4a2a' : '#355a30', 'pano');
    }
  },
  // a OLIVEIRA DO AVÔ: o tronco torto e grosso (com as marcas de altura riscadas a faca) e a copa prateada
  oliveira: (g, s) => {
    rodaDePedras(g, s, 0.38);
    const tronco = '#7a6a58';
    cx(g, 0.26, 0.4, 0.24, 0, 0, 0, tronco, 'madeira');
    cx(g, 0.22, 0.4, 0.2, 0.05, 0.38, 0.02, tronco, 'madeira');
    cx(g, 0.2, 0.4, 0.2, -0.03, 0.74, -0.02, tronco, 'madeira');
    const g1 = cx(g, 0.12, 0.6, 0.12, 0.14, 1.0, 0, tronco, 'madeira');
    g1.rotation.z = -0.55;
    const g2 = cx(g, 0.12, 0.55, 0.12, -0.12, 1.0, 0.02, tronco, 'madeira');
    g2.rotation.z = 0.6;
    // as marcas de altura, uma em cima da outra, na casca da frente
    for (let k = 0; k < 5; k++) cx(g, 0.12, 0.015, 0.02, 0.02, 0.35 + k * 0.13, 0.13, '#3a2a1a');
    copa(g, s, 1.2, 1.5, 1.05, ['#5a7a3a', '#7a9a50', '#4a6a34', '#8aa468']);
    for (let k = 0; k < 10; k++) {
      const a = s() * Math.PI * 2;
      cx(g, 0.05, 0.06, 0.05, Math.cos(a) * 0.6, 1.3 + s() * 0.6, Math.sin(a) * 0.6, '#2a2a3a');
    }
  },
  // o poço: a boca redonda de pedra, a água lá no fundo, o sarilho de madeira com a corda e o balde
  poco: (g) => {
    ci(g, 0.38, 0.4, 0.62, 0, 0, 0, PEDRA_J, 'pedra', 14);
    ci(g, 0.4, 0.4, 0.06, 0, 0.62, 0, '#d0c8b8', 'pedra', 14);
    ci(g, 0.29, 0.29, 0.02, 0, 0.6, 0, '#1a2a3a', 'liso', 12);
    ci(g, 0.2, 0.2, 0.01, 0, 0.615, 0, '#3a6a8a', 'liso', 12);
    for (const x of [-0.34, 0.34]) cx(g, 0.07, 0.86, 0.07, x, 0.6, 0, MAD_ESC, 'madeira');
    ciDeitado(g, 0.05, 0.62, 0, 1.24, 0, MAD_CL, 'madeira');
    cx(g, 0.84, 0.06, 0.12, 0, 1.46, 0, MAD, 'madeira');
    // o telhadinho de duas águas
    for (const lado of [-1, 1]) {
      const t = cx(g, 0.9, 0.04, 0.32, 0, 1.52, lado * 0.12, '#a8503a');
      t.rotation.x = lado * 0.5;
    }
    cx(g, 0.015, 0.36, 0.015, 0.08, 0.92, 0, '#c8a870');
    ci(g, 0.08, 0.06, 0.12, 0.08, 0.8, 0, MAD, 'madeira', 8);
    // a manivela
    cx(g, 0.04, 0.16, 0.04, 0.38, 1.18, 0.06, FERRO);
  },
  // a bacia dos passarinhos: a coluninha de pedra, a bacia com água e um passarinho bebendo
  'banho-passaros': (g) => {
    ci(g, 0.3, 0.34, 0.08, 0, 0, 0, '#a8a090', 'pedra', 12);
    ci(g, 0.1, 0.14, 0.6, 0, 0.08, 0, '#d8d0c0', 'pedra', 10);
    ci(g, 0.36, 0.2, 0.14, 0, 0.66, 0, '#d8d0c0', 'pedra', 14);
    ci(g, 0.3, 0.3, 0.02, 0, 0.79, 0, '#5a9ac0', 'liso', 14);
    cx(g, 0.1, 0.08, 0.06, 0.24, 0.8, 0.05, '#8a6a4a', 'pano');
    cx(g, 0.06, 0.06, 0.05, 0.19, 0.84, 0.05, '#8a6a4a');
    cx(g, 0.04, 0.02, 0.03, 0.15, 0.84, 0.05, '#e8a030');
    cx(g, 0.04, 0.03, 0.05, 0.29, 0.86, 0.05, '#6a4a2a');
  },
  // a prateleira dos brinquedos (o canto arrumado do quarto): a boneca, o cavalinho, a bola, o pião e os bonequinhos
  'prateleira-brinquedos': nativo((g, s, { l }) => {
    const W = l - 0.1;
    const z = -0.26;
    const H = 1.1;
    cx(g, W, H, 0.04, 0, 0, z - 0.17, '#7a5434', 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.06, H, 0.38, (sx * (W - 0.06)) / 2, 0, z, MAD, 'madeira');
    for (let k = 0; k < 3; k++) cx(g, W - 0.08, 0.05, 0.36, 0, 0.06 + k * 0.5, z, MAD_CL, 'madeira');
    cx(g, W + 0.04, 0.05, 0.42, 0, H, z, MAD_CL, 'madeira');
    // em cima de cada prateleira, um brinquedo atrás do outro
    const brinquedos: ((x: number, y: number) => void)[] = [
      (x, y) => {
        // a bola de pano
        cx(g, 0.18, 0.18, 0.18, x, y, z + 0.02, '#c83a3a', 'pano');
        cx(g, 0.19, 0.04, 0.19, x, y + 0.07, z + 0.02, '#f0e0a0', 'pano');
      },
      (x, y) => {
        // o pião com a cordinha
        ci(g, 0.08, 0.01, 0.14, x, y, z + 0.04, '#d8a040', 'madeira', 8);
        ci(g, 0.02, 0.02, 0.06, x, y + 0.14, z + 0.04, MAD_ESC, 'liso', 6);
      },
      (x, y) => {
        // o cavalinho de madeira pequeno
        cx(g, 0.24, 0.1, 0.08, x, y + 0.06, z + 0.04, '#e8dcc4', 'madeira');
        cx(g, 0.07, 0.14, 0.07, x + 0.1, y + 0.12, z + 0.04, '#e8dcc4', 'madeira');
        for (const dx of [-0.08, 0.08]) cx(g, 0.03, 0.06, 0.06, x + dx, y, z + 0.04, MAD_ESC);
      },
      (x, y) => {
        // os bonequinhos de barro em fila
        for (let k = 0; k < 3; k++) {
          cx(g, 0.05, 0.1, 0.05, x - 0.08 + k * 0.08, y, z + 0.04, BARRO);
          cx(g, 0.05, 0.05, 0.05, x - 0.08 + k * 0.08, y + 0.1, z + 0.04, '#d8a070');
        }
      },
      (x, y) => {
        // a carrocinha de puxar
        cx(g, 0.22, 0.08, 0.14, x, y + 0.05, z + 0.03, '#3a6a9a', 'madeira');
        for (const dx of [-0.08, 0.08]) ci(g, 0.04, 0.04, 0.02, x + dx, y, z + 0.12, MAD_ESC, 'liso', 8).rotation.x = Math.PI / 2;
      },
      (x, y) => {
        // os blocos de montar, empilhados
        cx(g, 0.1, 0.08, 0.1, x - 0.05, y, z + 0.03, '#e8c040', 'madeira');
        cx(g, 0.1, 0.08, 0.1, x + 0.06, y, z + 0.03, '#4a8a3a', 'madeira');
        cx(g, 0.1, 0.08, 0.1, x, y + 0.08, z + 0.03, '#c83a3a', 'madeira');
      },
    ];
    for (let k = 0; k < 3; k++) {
      const y = 0.11 + k * 0.5;
      const n = Math.max(2, Math.round(W * 2.2));
      for (let i = 0; i < n; i++) brinquedos[Math.floor(s() * brinquedos.length)]!(-W / 2 + 0.2 + i * ((W - 0.4) / Math.max(1, n - 1)), y);
    }
  }),
  // a boneca de pano esquecida no chão, perto da cama (sentada, com o pião caído do lado)
  'boneca-pano': (g) => {
    // um paninho dobrado embaixo
    cx(g, 0.44, 0.02, 0.36, 0, 0, 0.04, '#d8c8a8', 'pano');
    cx(g, 0.2, 0.18, 0.14, -0.04, 0.02, 0, '#a8583a', 'pano');
    cx(g, 0.14, 0.13, 0.13, -0.04, 0.2, 0, '#e8d0b0', 'pano');
    cx(g, 0.16, 0.05, 0.15, -0.04, 0.31, -0.01, '#5a3a20', 'pano');
    for (const dx of [-0.07, 0.07]) {
      cx(g, 0.05, 0.05, 0.16, -0.04 + dx, 0.02, 0.12, '#e8d0b0', 'pano');
      cx(g, 0.04, 0.12, 0.04, -0.04 + dx * 1.7, 0.08, 0.0, '#a8583a', 'pano');
    }
    cx(g, 0.02, 0.02, 0.01, -0.07, 0.26, 0.07, '#1a1410');
    // o pião caído
    const p = ci(g, 0.06, 0.01, 0.1, 0.16, 0.06, 0.1, '#d8a040', 'madeira', 8);
    p.rotation.z = 1.2;
  },
};

