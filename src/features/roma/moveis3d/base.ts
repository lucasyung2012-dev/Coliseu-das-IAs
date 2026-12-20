import * as THREE from 'three';
import { BARRO, BRONZE, CREME, FERRO, LIVROS, MAD, MAD_CL, MAD_ESC, Modelo, PEDRA, nativo, anfora, banco, barril, bau, brilho, cama, cesto, ci, ciDeitado, cx, estante, fogo, matsCaixa, mesa, naParede, pernas, prato, vasoComPlanta } from './pecas';

/** O tapete do tamanho da pegada: a barra, o miolo, o desenho do meio e a franja nas duas pontas. */
const tapeteDe = (barra: string, miolo: string, meio: string): Modelo =>
  nativo((g, _s, { l, f }) => {
    const W = l - 0.14;
    const D = f - 0.14;
    cx(g, W, 0.02, D, 0, 0, 0, barra, 'pano');
    cx(g, W - 0.3, 0.022, D - 0.3, 0, 0.001, 0, miolo, 'pano');
    cx(g, Math.max(0.2, W - 0.9), 0.024, Math.max(0.2, D - 0.9), 0, 0.002, 0, meio, 'pano');
    // os losangos nos cantos do miolo
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cx(g, 0.14, 0.025, 0.14, sx * (W / 2 - 0.3), 0.002, sz * (D / 2 - 0.3), barra, 'pano');
    // a franja nas pontas (ao longo do comprimento maior)
    const longo = W >= D;
    const n = Math.round((longo ? D : W) * 6);
    for (let k = 0; k < n; k++) {
      const t = -0.5 + (k + 0.5) / n;
      for (const sx of [-1, 1])
        if (longo) cx(g, 0.07, 0.015, 0.03, sx * (W / 2 + 0.035), 0, t * D, '#e8dcc0', 'pano');
        else cx(g, 0.03, 0.015, 0.07, t * W, 0, sx * (D / 2 + 0.035), '#e8dcc0', 'pano');
    }
  });

/** Os primeiros modelos (as casas-piloto, 07/12/2026). */
export const MODELOS_BASE: Record<string, Modelo> = {
  // 08/12: os do chão (de pisar por cima), do tamanho da pegada: o tapete (com a barra, o miolo e a franja
  // nas pontas), o azul, a esteira de palha trançada e a passadeira comprida do corredor
  tapete: tapeteDe('#8a2a2a', '#c8963a', '#8a2a2a'),
  'tapete-grande': tapeteDe('#8a2a2a', '#c8963a', '#5a1a3a'),
  'tapete-azul': tapeteDe('#2a4a7a', '#e0d4b0', '#2a4a7a'),
  'tapete-azul-grande': tapeteDe('#2a4a7a', '#e0d4b0', '#8a2a2a'),
  passadeira: tapeteDe('#6a2a2a', '#b8823a', '#6a2a2a'),
  esteira: nativo((g, _s, { l, f }) => {
    const W = l - 0.12;
    const D = f - 0.16;
    cx(g, W, 0.025, D, 0, 0, 0, '#c8b070', 'palha');
    for (let k = 0; k < f * 4; k++) cx(g, W, 0.027, 0.04, 0, 0.001, -D / 2 + 0.1 + k * ((D - 0.2) / (f * 4 - 1)), '#a08a50', 'palha');
    cx(g, 0.04, 0.03, D, -W / 2 + 0.02, 0.001, 0, '#8a7440', 'palha');
    cx(g, 0.04, 0.03, D, W / 2 - 0.02, 0.001, 0, '#8a7440', 'palha');
  }),
  cama: cama('#3a6a9a'),
  'cama-hospedaria': cama('#7a5a3a', MAD_ESC),
  'cama-florida': cama('#c86a8a'),
  'cama-crianca': cama('#e8b840', MAD_CL),
  'cama-arauto': cama('#a83a2a'),
  'cama-pescador': cama('#4a7a8a', MAD_ESC),
  'cama-palha': cama('#a08a50', MAD_ESC, true),
  'cama-abandonada': cama('#7a7a6a', MAD_ESC),
  bercinho: (g) => {
    cx(g, 0.62, 0.3, 0.5, 0, 0.12, 0, MAD_CL, 'madeira');
    for (let k = 0; k < 5; k++) cx(g, 0.04, 0.28, 0.04, -0.26 + k * 0.13, 0.42, 0.24, MAD_CL);
    cx(g, 0.5, 0.06, 0.4, 0, 0.42, 0, '#f0e0c0', 'pano');
    for (const x of [-0.26, 0.26]) cx(g, 0.05, 0.1, 0.5, x, 0.02, 0, MAD_ESC);
  },
  beliche: (g) => {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.07, 1.6, 0.07, sx * 0.42, 0, sz * 0.44, MAD_ESC, 'madeira');
    for (const y of [0.2, 0.95]) {
      cx(g, 0.88, 0.1, 0.94, 0, y, 0, MAD, 'madeira');
      cx(g, 0.8, 0.12, 0.86, 0, y + 0.1, 0, CREME, 'pano');
      cx(g, 0.84, 0.05, 0.5, 0, y + 0.22, 0.2, y < 0.5 ? '#6a4a8a' : '#4a7a4a', 'pano');
    }
  },
  'mesa-familia': mesa((g, _s, y) => {
    prato(g, -0.25, y, -0.15);
    prato(g, 0.25, y, -0.15);
    prato(g, -0.25, y, 0.18);
    ci(g, 0.1, 0.08, 0.025, 0.25, y, 0.18, '#f0ece4');
    cx(g, 0.18, 0.07, 0.1, 0, y, 0, '#c8903a', 'pano');
    ci(g, 0.04, 0.05, 0.16, 0.08, y, -0.02, BARRO);
  }),
  mesa: mesa((g, _s, y) => {
    ci(g, 0.06, 0.07, 0.16, -0.2, y, 0, BARRO);
    ci(g, 0.09, 0.07, 0.05, 0.15, y, 0.1, '#d8d0c0');
  }),
  'mesa-massa': mesa((g, _s, y) => {
    cx(g, 0.5, 0.02, 0.4, 0, y, 0, '#f0e8d8');
    ci(g, 0.14, 0.17, 0.09, -0.08, y + 0.02, 0, '#e8d4a8', 'pano');
    ciDeitado(g, 0.03, 0.4, 0.15, y + 0.02, 0.18, MAD_CL);
  }),
  'mesa-copista': mesa((g, _s, y) => {
    ciDeitado(g, 0.05, 0.36, -0.1, y, -0.1, CREME);
    cx(g, 0.34, 0.01, 0.22, 0.05, y, 0.12, '#f4ecd8');
    ci(g, 0.04, 0.05, 0.08, 0.34, y, -0.15, '#2a2a3a');
  }),
  escrivaninha: mesa((g, _s, y) => {
    for (let k = 0; k < 3; k++) cx(g, 0.22, 0.03, 0.16, -0.22 + k * 0.05, y + k * 0.03, 0.05 - k * 0.04, '#d8b860', 'madeira');
    ci(g, 0.06, 0.07, 0.04, 0.28, y, -0.18, BRONZE);
    brilho(g, 0.04, 0.05, 0.04, 0.28, y + 0.04, -0.18, '#ffd060');
    ciDeitado(g, 0.04, 0.3, 0.15, y, 0.16, CREME);
  }),
  'mesa-comprida': mesa((g, s, y) => {
    for (const x of [-0.3, 0.2]) ci(g, 0.06, 0.05, 0.12, x + s() * 0.1, y, (s() - 0.5) * 0.3, '#8a6a4a');
    prato(g, 0, y, 0.1);
  }, 1.0, MAD_ESC),
  'banco-comprido': banco(1.0),
  banco: banco(),
  'banco-espera': banco(0.92),
  'banco-banho': banco(0.92),
  balcao: (g) => {
    cx(g, 1.0, 0.92, 0.6, 0, 0, 0, MAD, 'madeira');
    cx(g, 1.04, 0.07, 0.68, 0, 0.92, 0, MAD_CL, 'madeira');
    for (const x of [-0.3, 0, 0.3]) cx(g, 0.24, 0.6, 0.02, x, 0.15, 0.31, MAD_ESC, 'madeira');
  },
  'balcao-potes': (g, s) => {
    cx(g, 0.96, 0.85, 0.56, 0, 0, -0.1, PEDRA, 'pedra');
    cx(g, 1.0, 0.06, 0.62, 0, 0.85, -0.1, '#d8d0c0', 'pedra');
    for (let k = 0; k < 3; k++) ci(g, 0.08, 0.1, 0.18 + s() * 0.1, -0.3 + k * 0.3, 0.91, -0.12, k === 1 ? '#5a7a9a' : BARRO);
  },
  estante: estante('livros'),
  'estante-hermes': estante('livros', MAD_ESC),
  'estante-copias': estante('rolos'),
  'prateleira-vasos': estante('vasos'),
  'prateleira-frascos': estante('frascos'),
  'prateleira-unguentos': estante('frascos', MAD_CL),
  'potes-ervas': estante('vasos', MAD_CL),
  'caixa-imagens': (g) => {
    // a caixa de imagens: madeira escura, vidro verde que brilha, dois botões de latão e duas antenas
    const z = -0.2;
    pernas(g, 0.8, 0.46, 0.4, MAD_ESC, 0.07);
    cx(g, 0.9, 0.78, 0.56, 0, 0.4, z, '#5a3a24', 'madeira');
    cx(g, 0.94, 0.05, 0.6, 0, 1.18, z, '#6a4a2e', 'madeira');
    cx(g, 0.56, 0.5, 0.02, -0.1, 0.54, z + 0.28, '#1a2a22');
    brilho(g, 0.48, 0.42, 0.02, -0.1, 0.58, z + 0.29, '#6ab08a');
    for (let k = 0; k < 4; k++) brilho(g, 0.46, 0.02, 0.025, -0.1, 0.62 + k * 0.1, z + 0.3, '#8ad0aa');
    for (const y of [0.88, 0.62]) {
      ci(g, 0.06, 0.06, 0.05, 0.3, y, z + 0.28, BRONZE, 'metal', 12).rotation.x = Math.PI / 2;
    }
    for (const lado of [-1, 1]) {
      const a = cx(g, 0.02, 0.5, 0.02, lado * 0.18, 1.2, z, BRONZE, 'metal');
      a.rotation.z = -lado * 0.35;
    }
    for (let k = 0; k < 5; k++) cx(g, 0.1, 0.02, 0.02, 0.3, 0.45 + k * 0.03, z + 0.29, '#2a1a10');
  },
  comoda: (g) => {
    const z = -0.2;
    cx(g, 0.9, 0.98, 0.5, 0, 0.05, z, '#7a4a28', 'madeira');
    cx(g, 0.96, 0.06, 0.56, 0, 1.03, z, '#9a6a3c', 'madeira');
    for (let k = 0; k < 3; k++) {
      const y = 0.12 + k * 0.3;
      cx(g, 0.82, 0.26, 0.03, 0, y, z + 0.26, '#8a5a32', 'madeira');
      cx(g, 0.12, 0.04, 0.04, 0, y + 0.11, z + 0.29, BRONZE, 'metal');
    }
    for (const x of [-0.4, 0.4]) cx(g, 0.07, 0.06, 0.46, x, 0, z, MAD_ESC);
    ci(g, 0.05, 0.07, 0.18, 0.26, 1.09, z, '#5a7a9a');
  },
  despensa: (g, s) => {
    const z = -0.2;
    cx(g, 0.9, 1.85, 0.54, 0, 0, z, '#8a6a44', 'madeira');
    cx(g, 0.96, 0.06, 0.6, 0, 1.85, z, '#a07a50', 'madeira');
    cx(g, 0.41, 1.6, 0.03, -0.215, 0.12, z + 0.28, '#7a5a36', 'madeira');
    cx(g, 0.41, 1.6, 0.03, 0.215, 0.12, z + 0.28, '#7a5a36', 'madeira');
    for (const x of [-0.04, 0.04]) cx(g, 0.03, 0.14, 0.04, x, 0.85, z + 0.31, BRONZE, 'metal');
    for (let k = 0; k < 3; k++) ci(g, 0.07, 0.09, 0.16 + s() * 0.1, -0.28 + k * 0.28, 1.91, z, [BARRO, '#d8c8a0', '#6a8a3a'][k]!);
  },
  // 20/12/2026 (o Lucas: "a geladeira tem que ser maior ou do tamanho do herói"): o armário da comida da
  // cozinha, alto (um pouco mais que o gladiador), de duas portas com as frestas de ventilar e o pote de barro
  // com água fria em cima (era assim que se guardava comida fresca)
  'armario-comida': (g) => {
    const z = -0.18;
    cx(g, 0.86, 1.72, 0.56, 0, 0, z, '#9a7a52', 'madeira');
    cx(g, 0.92, 0.06, 0.62, 0, 1.72, z, '#b08a5a', 'madeira');
    for (const x of [-0.21, 0.21]) {
      cx(g, 0.39, 1.5, 0.03, x, 0.12, z + 0.29, '#86663e', 'madeira');
      for (let k = 0; k < 4; k++) cx(g, 0.28, 0.025, 0.035, x, 1.2 + k * 0.07, z + 0.3, '#5a4026', 'madeira');
    }
    for (const x of [-0.035, 0.035]) cx(g, 0.03, 0.16, 0.04, x, 0.82, z + 0.32, BRONZE, 'metal');
    for (const x of [-0.36, 0.36]) cx(g, 0.08, 0.1, 0.08, x, -0.02, z + 0.22, MAD_ESC, 'madeira');
    ci(g, 0.12, 0.16, 0.26, 0.16, 1.78, z, BARRO);
    ci(g, 0.06, 0.08, 0.05, 0.16, 2.04, z, '#8a4a2a');
  },
  'bau-livia': bau('#7a4a2a', BRONZE),
  'bau-viajante': bau('#5a3a24'),
  'bau-remendado': bau('#6a5040', '#7a6a50'),
  'bau-lumen': bau('#3a3a5a', BRONZE),
  barril: (g) => barril(g, 0, 0),
  'barris-taverna': (g) => {
    barril(g, -0.2, -0.1, 0.7, 0.24);
    barril(g, 0.22, 0.05, 0.7, 0.24);
  },
  'anforas-vinho': (g) => {
    anfora(g, -0.24, -0.1, 0.8);
    anfora(g, 0.12, -0.18, 0.9, '#a85a32');
    anfora(g, 0.26, 0.16, 0.7);
  },
  'vaso-grande': (g, s) => {
    ci(g, 0.14, 0.12, 0.08, 0, 0, 0, BARRO);
    ci(g, 0.26, 0.14, 0.34, 0, 0.08, 0, BARRO, 'liso', 12);
    ci(g, 0.18, 0.26, 0.22, 0, 0.42, 0, BARRO, 'liso', 12);
    ci(g, 0.2, 0.2, 0.04, 0, 0.64, 0, '#9a5228', 'liso', 12);
    cx(g, 0.5, 0.02, 0.02, 0, 0.3, 0.24, '#e8d8b0');
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      cx(g, 0.07, 0.3 + s() * 0.25, 0.07, Math.cos(a) * 0.1, 0.66, Math.sin(a) * 0.1, k % 2 ? '#4a8a3a' : '#2e6a2a', 'pano');
    }
  },
  'vasos-mudas': (g, s) => {
    vasoComPlanta(g, -0.25, -0.1, 0.8, s);
    vasoComPlanta(g, 0.05, 0.12, 0.7, s);
    vasoComPlanta(g, 0.28, -0.15, 0.9, s);
  },
  'sacos-farinha': (g) => {
    for (const [x, z, h] of [[-0.2, -0.1, 0.5], [0.2, -0.05, 0.44], [0, 0.22, 0.36]] as const) {
      cx(g, 0.34, h, 0.3, x, 0, z, '#e0d0a8', 'pano');
      cx(g, 0.24, 0.08, 0.2, x, h, z, '#d0c098', 'pano');
      cx(g, 0.1, 0.06, 0.1, x, h + 0.06, z, '#8a6a3a');
    }
  },
  'pilha-lenha': (g) => {
    for (let fila = 0; fila < 4; fila++) for (let k = 0; k < 4 - fila; k++) ciDeitado(g, 0.1, 0.8, 0, fila * 0.17, -0.25 + k * 0.2 + fila * 0.1, k % 2 ? '#7a5030' : '#8a6040', 'madeira');
  },
  fogao: (g) => {
    const z = -0.12;
    cx(g, 0.96, 0.72, 0.72, 0, 0, z, PEDRA, 'pedra');
    cx(g, 1.0, 0.06, 0.76, 0, 0.72, z, '#c8c0b0', 'pedra');
    cx(g, 0.42, 0.3, 0.04, 0, 0.12, z + 0.35, '#1a1210');
    fogo(g, 0, 0.13, z + 0.32, 1.3);
    ci(g, 0.2, 0.16, 0.2, -0.18, 0.78, z, '#3a3a3a', 'metal', 12);
    ci(g, 0.19, 0.19, 0.02, -0.18, 0.97, z, '#7a5a2a');
    ci(g, 0.12, 0.12, 0.1, 0.26, 0.78, z, BARRO);
  },
  'forno-pao': (g) => {
    cx(g, 0.96, 0.4, 0.86, 0, 0, -0.05, PEDRA, 'pedra');
    const geo = new THREE.SphereGeometry(0.44, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const m = new THREE.Mesh(geo, matsCaixa('#c8a080', 'pedra')[2]!);
    m.position.set(0, 0.4, -0.05);
    g.add(m);
    cx(g, 0.3, 0.24, 0.04, 0, 0.42, 0.37, '#1a1210');
    fogo(g, 0, 0.42, 0.34);
  },
  'lareira-taverna': (g) => {
    const z = -0.25;
    cx(g, 1.0, 1.5, 0.5, 0, 0, z, '#9a9080', 'pedra');
    cx(g, 1.08, 0.1, 0.6, 0, 1.0, z, MAD_ESC, 'madeira');
    cx(g, 0.6, 0.7, 0.05, 0, 0.1, z + 0.24, '#1a1210');
    fogo(g, 0, 0.12, z + 0.2, 1.8);
    for (const x of [-0.2, 0.2]) ci(g, 0.04, 0.05, 0.12, x, 1.1, z, BARRO);
  },
  caldeirao: (g) => {
    for (const a of [0, 2.1, 4.2]) cx(g, 0.05, 0.3, 0.05, Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26, FERRO, 'metal');
    fogo(g, 0, 0, 0, 1.2);
    ci(g, 0.34, 0.26, 0.4, 0, 0.2, 0, '#2a2a2e', 'metal', 14);
    ci(g, 0.31, 0.31, 0.02, 0, 0.58, 0, '#7a6a3a', 'liso', 14);
  },
  braseiro: (g) => {
    for (const a of [0, 2.1, 4.2]) cx(g, 0.04, 0.5, 0.04, Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18, BRONZE, 'metal');
    ci(g, 0.26, 0.14, 0.14, 0, 0.48, 0, BRONZE, 'metal', 12);
    brilho(g, 0.3, 0.04, 0.3, 0, 0.6, 0, '#ff6a20');
    fogo(g, 0, 0.62, 0, 0.8);
  },
  'tanque-agua': (g) => {
    cx(g, 0.9, 0.5, 0.8, 0, 0, -0.05, PEDRA, 'pedra');
    brilho(g, 0.74, 0.02, 0.64, 0, 0.49, -0.05, '#4a8ac0');
    cx(g, 0.2, 0.06, 0.1, 0.2, 0.5, -0.05, '#9ac8e8');
  },
  'tanque-lavar': (g) => {
    cx(g, 0.92, 0.46, 0.7, 0, 0, -0.05, '#c8c0b0', 'pedra');
    brilho(g, 0.78, 0.02, 0.56, 0, 0.45, -0.05, '#6aa0c8');
    cx(g, 0.3, 0.04, 0.2, -0.2, 0.47, -0.05, '#e8e0d0', 'pano');
  },
  'bacia-barbeiro': (g) => {
    ci(g, 0.06, 0.12, 0.6, 0, 0, 0, '#a89a88', 'pedra');
    ci(g, 0.3, 0.2, 0.12, 0, 0.6, 0, BRONZE, 'metal', 14);
    brilho(g, 0.36, 0.01, 0.36, 0, 0.71, 0, '#7ab0d8');
  },
  'espelho-bronze': (g) => {
    const z = -0.3;
    cx(g, 0.5, 0.06, 0.3, 0, 0, z, MAD_ESC, 'madeira');
    cx(g, 0.06, 1.2, 0.06, 0, 0, z, MAD_ESC, 'madeira');
    const d = ci(g, 0.28, 0.28, 0.04, 0, 0, 0, BRONZE, 'metal', 16);
    d.rotation.x = Math.PI / 2;
    d.position.set(0, 1.25, z + 0.04);
    brilho(g, 0.12, 0.2, 0.01, -0.08, 1.2, z + 0.07, '#f8e0a0');
  },
  'cesto-legumes': cesto(['#e86a2a', '#6a9a3a', '#a83a5a', '#e8c840']),
  'cesto-roupa': cesto(['#e8e0d0', '#3a6a9a', '#c86a4a']),
  'cesto-brinquedos': cesto(['#c8962a', '#a83a2a', '#3a6a9a', '#e8e0d0']),
  'cesto-flores': cesto(['#e86a8a', '#f0d040', '#e8e8f0', '#a85ac8']),
  'cesto-ervas': cesto(['#4a8a3a', '#6aa04a', '#3a6a2e']),
  larario: (g) => {
    const z = -0.2;
    cx(g, 0.6, 0.8, 0.44, 0, 0, z, '#d8c8a8', 'pedra');
    cx(g, 0.7, 0.06, 0.52, 0, 0.8, z, '#c8b898', 'pedra');
    cx(g, 0.5, 0.5, 0.36, 0, 0.86, z, '#e8dcc0', 'pedra');
    cx(g, 0.34, 0.36, 0.02, 0, 0.9, z + 0.18, '#5a3a2a');
    for (const x of [-0.22, 0.22]) ci(g, 0.035, 0.035, 0.5, x, 0.86, z + 0.17, '#f0e8d8');
    // o telhadinho: duas águas
    for (const lado of [-1, 1]) {
      const t = cx(g, 0.34, 0.05, 0.44, lado * 0.15, 1.36 + 0.0, z, '#a83a2a');
      t.rotation.z = -lado * 0.45;
    }
    for (let k = 0; k < 3; k++) cx(g, 0.05, 0.12, 0.05, -0.08 + k * 0.08, 0.9, z + 0.02, '#c87a4a');
    fogo(g, 0, 0.9, z + 0.12, 0.4);
  },
  'leito-mesa': (g) => {
    cx(g, 0.96, 0.32, 0.7, 0, 0.08, -0.05, MAD, 'madeira');
    pernas(g, 0.9, 0.62, 0.1, MAD_ESC);
    cx(g, 0.92, 0.14, 0.66, 0, 0.38, -0.05, '#a83a3a', 'pano');
    cx(g, 0.16, 0.42, 0.7, -0.42, 0.38, -0.05, '#8a2a2a', 'pano');
    cx(g, 0.3, 0.1, 0.24, -0.22, 0.52, -0.1, '#e8c860', 'pano');
    cx(g, 0.5, 0.04, 0.16, 0.15, 0.52, 0.2, '#e8d8b0', 'pano');
  },
  tear: (g) => {
    const z = -0.2;
    for (const x of [-0.42, 0.42]) cx(g, 0.07, 1.7, 0.1, x, 0, z, MAD, 'madeira');
    cx(g, 0.96, 0.08, 0.12, 0, 1.62, z, MAD_CL, 'madeira');
    cx(g, 0.84, 0.05, 0.1, 0, 0.5, z, MAD_CL, 'madeira');
    for (let k = 0; k < 13; k++) cx(g, 0.012, 1.08, 0.012, -0.36 + k * 0.06, 0.55, z + 0.02, '#e8e0d0');
    cx(g, 0.78, 0.5, 0.02, 0, 1.08, z + 0.03, '#3a6a9a', 'pano');
    cx(g, 0.78, 0.08, 0.02, 0, 1.2, z + 0.04, '#c8962a', 'pano');
    for (let k = 0; k < 4; k++) ci(g, 0.04, 0.05, 0.12, -0.3 + k * 0.2, 0.0, z + 0.05, '#7a6a5a');
    // os pés do tear, para a frente (o tear fica de pé sozinho, encostado na parede)
    for (const x of [-0.42, 0.42]) cx(g, 0.08, 0.08, 0.66, x, 0, 0.0, MAD_ESC, 'madeira');
  },
  'retrato-livia': (g) => {
    cx(g, 0.62, 0.74, 0.05, 0, 1.0, naParede, '#a8803a', 'madeira');
    cx(g, 0.5, 0.62, 0.02, 0, 1.06, naParede + 0.03, '#d8c8a8');
    cx(g, 0.18, 0.18, 0.02, 0, 1.38, naParede + 0.04, '#e8b890');
    cx(g, 0.22, 0.08, 0.02, 0, 1.53, naParede + 0.04, '#6a3a1e');
    cx(g, 0.3, 0.26, 0.02, 0, 1.12, naParede + 0.04, '#3a6a9a');
  },
  'panelas-penduradas': (g) => {
    cx(g, 0.9, 0.05, 0.05, 0, 1.6, naParede + 0.04, FERRO, 'metal');
    for (let k = 0; k < 3; k++) {
      const x = -0.3 + k * 0.3;
      cx(g, 0.02, 0.18, 0.02, x, 1.42, naParede + 0.06, FERRO);
      const p = ci(g, 0.12 - k * 0.015, 0.12 - k * 0.015, 0.06, 0, 0, 0, k === 1 ? '#c8783a' : '#5a4a3a', 'metal', 12);
      p.rotation.x = Math.PI / 2;
      p.position.set(x, 1.3 - k * 0.05, naParede + 0.12);
    }
  },
  'lamparina-pendurada': (g) => {
    cx(g, 0.02, 0.6, 0.02, 0, 1.4, -0.2, FERRO);
    ci(g, 0.1, 0.06, 0.08, 0, 1.32, -0.2, BRONZE, 'metal', 10);
    fogo(g, 0.08, 1.38, -0.2, 0.35);
  },
  'escudos-parede': (g) => {
    for (const [x, cor] of [[-0.24, '#a83a2a'], [0.24, '#3a5a8a']] as const) {
      const d = ci(g, 0.22, 0.22, 0.05, 0, 0, 0, cor, 'metal', 14);
      d.rotation.x = Math.PI / 2;
      d.position.set(x, 1.25, naParede + 0.06);
      const c2 = ci(g, 0.06, 0.06, 0.06, 0, 0, 0, BRONZE, 'metal', 10);
      c2.rotation.x = Math.PI / 2;
      c2.position.set(x, 1.25, naParede + 0.1);
    }
  },
  'escudo-guarda': (g) => {
    cx(g, 0.5, 0.06, 0.3, 0, 0, -0.2, MAD_ESC);
    cx(g, 0.44, 0.9, 0.08, 0, 0.1, -0.2, '#a83a2a', 'metal');
    cx(g, 0.3, 0.7, 0.02, 0, 0.2, -0.15, '#c84a3a', 'metal');
    cx(g, 0.1, 0.12, 0.03, 0, 0.5, -0.14, BRONZE, 'metal');
  },
  'chaves-quartos': (g) => {
    cx(g, 0.7, 0.5, 0.05, 0, 1.1, naParede, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) {
      cx(g, 0.03, 0.03, 0.06, -0.24 + k * 0.16, 1.48, naParede + 0.05, BRONZE);
      if (k !== 2) cx(g, 0.04, 0.2, 0.02, -0.24 + k * 0.16, 1.24, naParede + 0.06, BRONZE, 'metal');
    }
  },
  'livro-hospedes': (g) => {
    cx(g, 0.1, 0.9, 0.1, 0, 0, -0.1, MAD_ESC, 'madeira');
    cx(g, 0.4, 0.04, 0.3, 0, 0, -0.1, MAD_ESC);
    const t = cx(g, 0.5, 0.05, 0.36, 0, 0.9, -0.1, MAD, 'madeira');
    t.rotation.x = 0.3;
    const l = cx(g, 0.44, 0.04, 0.3, 0, 0.95, -0.08, '#f0e4c8', 'pano');
    l.rotation.x = 0.3;
  },
  'suporte-lancas': (g) => {
    const z = -0.3;
    cx(g, 0.86, 0.08, 0.2, 0, 0, z, MAD, 'madeira');
    cx(g, 0.86, 0.06, 0.1, 0, 0.9, z, MAD, 'madeira');
    for (let k = 0; k < 4; k++) {
      const x = -0.3 + k * 0.2;
      cx(g, 0.03, 1.5 + k * 0.1, 0.03, x, 0.05, z, MAD_CL);
      ci(g, 0.0, 0.05, 0.16, x, 1.55 + k * 0.1, z, '#c0c0c8', 'metal', 6);
    }
  },
  'alvo-palha': (g) => {
    cx(g, 0.06, 0.8, 0.06, 0, 0, -0.1, MAD_ESC);
    const d = ci(g, 0.32, 0.32, 0.14, 0, 0, 0, '#d8b860', 'palha', 16);
    d.rotation.x = Math.PI / 2;
    d.position.set(0, 0.85, -0.05);
    for (const [r, cor] of [[0.22, '#a83a2a'], [0.12, '#e8e0d0'], [0.05, '#a83a2a']] as const) {
      const a = ci(g, r, r, 0.02, 0, 0, 0, cor, 'liso', 14);
      a.rotation.x = Math.PI / 2;
      a.position.set(0, 0.85, 0.03);
    }
  },
  'varal-dentro': (g, s) => {
    for (const x of [-0.45, 0.45]) cx(g, 0.05, 1.4, 0.05, x, 0, 0, MAD_ESC);
    cx(g, 0.96, 0.015, 0.015, 0, 1.35, 0, '#d8d0c0');
    for (let k = 0; k < 3; k++) cx(g, 0.22, 0.32 + s() * 0.2, 0.02, -0.28 + k * 0.28, 1.0, 0, LIVROS[Math.floor(s() * 6)]!, 'pano');
  },
  'pilha-toalhas': (g) => {
    for (let k = 0; k < 6; k++) cx(g, 0.5 - (k % 2) * 0.04, 0.09, 0.4, (k % 2) * 0.03, k * 0.09, 0, ['#e8e0d0', '#c8d8e8', '#f0e8d8'][k % 3]!, 'pano');
  },
  'malas-viajantes': (g) => {
    cx(g, 0.6, 0.36, 0.4, -0.1, 0, -0.1, '#6a4a2a', 'pano');
    cx(g, 0.44, 0.28, 0.32, 0.12, 0.36, -0.1, '#8a5a3a', 'pano');
    cx(g, 0.3, 0.3, 0.3, 0.3, 0, 0.22, '#5a5a3a', 'pano');
    cx(g, 0.62, 0.04, 0.06, -0.1, 0.2, 0.1, FERRO);
  },
  'caixote-livros': (g, s) => {
    cx(g, 0.7, 0.4, 0.5, 0, 0, 0, '#a07a4a', 'madeira');
    for (let k = 0; k < 6; k++) cx(g, 0.08, 0.2 + s() * 0.1, 0.36, -0.25 + k * 0.1, 0.32, 0, LIVROS[k]!, 'pano');
  },
  'pilha-rolos': (g) => {
    for (let fila = 0; fila < 3; fila++) for (let k = 0; k < 3 - fila; k++) ciDeitado(g, 0.07, 0.6, 0, fila * 0.12, -0.15 + k * 0.15 + fila * 0.07, k % 2 ? CREME : '#e0d0a8');
  },
  'rolos-pergaminho': (g) => {
    for (let k = 0; k < 4; k++) ci(g, 0.05, 0.05, 0.5 + (k % 2) * 0.1, -0.2 + k * 0.13, 0, -0.1 + (k % 2) * 0.1, k % 2 ? CREME : '#e0d0a8');
    ci(g, 0.2, 0.18, 0.3, 0.2, 0, 0.18, '#c09a5a', 'palha');
  },
  'penas-escrever': (g) => {
    cx(g, 0.5, 0.6, 0.4, 0, 0, -0.1, MAD, 'madeira');
    ci(g, 0.06, 0.06, 0.1, 0, 0.6, -0.1, '#2a2a3a');
    for (let k = 0; k < 3; k++) cx(g, 0.02, 0.3, 0.04, -0.03 + k * 0.03, 0.66, -0.1, '#f0f0f0');
  },
  'sacos-milho': (g) => {
    cx(g, 0.4, 0.5, 0.34, 0, 0, 0, '#d8c090', 'pano');
    cx(g, 0.3, 0.06, 0.26, 0, 0.5, 0, '#e8c840');
  },
};
MODELOS_BASE['saco-milho'] = MODELOS_BASE['sacos-milho']!;
MODELOS_BASE['banco-sapateiro'] = MODELOS_BASE.banco!;

