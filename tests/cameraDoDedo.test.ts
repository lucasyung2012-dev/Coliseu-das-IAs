import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  arrastoParaGiro,
  difAngulo,
  encaixeNoPixel,
  entradaRelativa,
  GIRO_POR_LARGURA,
  giroManualDaCidade,
  LIMITE_DA_CIDADE,
  molaCritica,
  olhaParaEsquerda,
  pesoDeRetomar,
  proximoGiro,
  retomarSeguir,
  suave,
  TEMPO_DE_RETOMAR,
} from '@/features/roma/camera3d';
import { andar } from '@/features/roma/andar3d';

const GRAU = Math.PI / 180;

describe('mexer a câmera com o dedo (ou com o botão direito)', () => {
  it('arrastar para a direita gira a câmera para a esquerda (o mundo vai junto com o dedo); para baixo, sobe', () => {
    const g = arrastoParaGiro(100, 0, 932, 430);
    expect(g.giro).toBeLessThan(0);
    expect(g.elev).toBe(0);
    expect(arrastoParaGiro(-100, 0, 932, 430).giro).toBeCloseTo(-g.giro);
    expect(arrastoParaGiro(0, 50, 932, 430).elev).toBeGreaterThan(0);
    // a tela inteira de lado: o giro de uma tela
    expect(arrastoParaGiro(932, 0, 932, 430).giro).toBeCloseTo(-GIRO_POR_LARGURA);
  });

  it('o mesmo pedaço da tela gira o mesmo no iPhone deitado e no iPad', () => {
    const iphone = arrastoParaGiro(932 / 4, 430 / 5, 932, 430);
    const ipad = arrastoParaGiro(1180 / 4, 820 / 5, 1180, 820);
    expect(iphone.giro).toBeCloseTo(ipad.giro);
    expect(iphone.elev).toBeCloseTo(ipad.elev);
  });

  it('muitos arrastinhos somam o mesmo que um arrasto grande', () => {
    let soma = 0;
    for (let k = 0; k < 30; k++) soma += arrastoParaGiro(10, 0, 932, 430).giro;
    expect(soma).toBeCloseTo(arrastoParaGiro(300, 0, 932, 430).giro);
  });

  it('na cidade a câmera dá a volta inteira (os prédios têm os quatro lados), e com limite pedido ainda corta', () => {
    expect(LIMITE_DA_CIDADE).toBe(Infinity);
    let manual = 0;
    let maior = 0;
    for (let k = 0; k < 50; k++) {
      manual = giroManualDaCidade(manual + 0.1, 0, 0);
      maior = Math.max(maior, Math.abs(manual));
    }
    expect(maior).toBeGreaterThan(Math.PI * 0.95);
    // um limite pedido continua igual a antes: arrastar mais não acumula
    const lim = 55 * GRAU;
    manual = 0;
    for (let k = 0; k < 50; k++) manual = giroManualDaCidade(manual + 0.1, 0, 0, lim);
    expect(manual).toBeCloseTo(lim);
    expect(giroManualDaCidade(manual - 0.1, 0, 0, lim)).toBeCloseTo(lim - 0.1);
    const auto = 38 * GRAU;
    expect(auto + giroManualDaCidade(2, auto, 0, lim)).toBeCloseTo(lim);
  });

  it('"para cima" no controle é a frente da câmera, girada pelo dedo', () => {
    for (const giro of [0, 40 * GRAU, -55 * GRAU, 2]) {
      const e = entradaRelativa(0, -1, giro);
      expect(e.vx).toBeCloseTo(-Math.sin(giro));
      expect(e.vy).toBeCloseTo(-Math.cos(giro));
    }
  });
});

describe('dentro de casa, a câmera volta a seguir devagar depois do dedo', () => {
  it('parado, ela fica onde o dedo deixou', () => {
    expect(retomarSeguir(0, false, 1000)).toBe(0);
    expect(proximoGiro(1.2, { x: -1, z: 0 }, 16, 0)).toBe(1.2);
  });

  it('andando, a força volta de 0 a 1 no tempo certo, começando devagar (sem tranco)', () => {
    let f = 0;
    for (let t = 0; t < TEMPO_DE_RETOMAR - 50; t += 16) f = retomarSeguir(f, true, 16);
    expect(f).toBeLessThan(1);
    for (let t = 0; t < 200; t += 16) f = retomarSeguir(f, true, 16);
    expect(f).toBe(1);
    expect(pesoDeRetomar(0)).toBe(0);
    expect(pesoDeRetomar(1)).toBe(1);
    // começa e termina devagar
    expect(pesoDeRetomar(0.05)).toBeLessThan(0.01);
    expect(1 - pesoDeRetomar(0.95)).toBeLessThan(0.01);
  });

  it('o primeiro passo depois do dedo mexe bem pouquinho a câmera (sem pulo), e depois ela chega atrás dele', () => {
    const passo = { x: -1, z: 0 }; // anda para o oeste: atrás dele é giro +90
    let g = 0;
    let f = 0;
    let maior = 0;
    for (let t = 0; t < 4000; t += 16) {
      f = retomarSeguir(f, true, 16);
      const novo = proximoGiro(g, passo, 16, pesoDeRetomar(f));
      if (t === 0) expect(Math.abs(novo - g)).toBeLessThan(0.05 * GRAU);
      maior = Math.max(maior, Math.abs(novo - g));
      g = novo;
    }
    expect(maior).toBeLessThan(3 * GRAU); // por quadro, nunca um pulo
    expect(Math.abs(difAngulo(g, Math.PI / 2))).toBeLessThan(10 * GRAU);
  });

  it('a volta é a mesma a 30, a 60 e a 120 quadros por segundo', () => {
    const simular = (dt: number) => {
      let g = 0;
      let f = 0;
      const marcas: number[] = [];
      for (let t = 0; t < 2400; t += dt) {
        f = retomarSeguir(f, true, dt);
        g = proximoGiro(g, { x: -1, z: 0 }, dt, pesoDeRetomar(f));
        if (Math.round(t + dt) % 400 === 0) marcas.push(g);
      }
      return marcas;
    };
    const a30 = simular(100 / 3);
    const a60 = simular(50 / 3);
    const a120 = simular(25 / 3);
    expect(a30.length).toBe(a60.length);
    for (let i = 0; i < a60.length; i++) {
      expect(Math.abs(a30[i]! - a60[i]!)).toBeLessThan(2 * GRAU);
      expect(Math.abs(a120[i]! - a60[i]!)).toBeLessThan(1 * GRAU);
    }
  });
});

describe('suavizar pelo tempo de verdade (não pelo quadro)', () => {
  it('dois quadros de 16 ms andam o mesmo que um de 32 ms', () => {
    const um = suave(32, 100);
    const dois = 1 - (1 - suave(16, 100)) * (1 - suave(16, 100));
    expect(dois).toBeCloseTo(um, 10);
    expect(suave(0, 100)).toBe(0);
    expect(suave(10000, 100)).toBeCloseTo(1);
  });

  it('a câmera atrás dele andando fica no mesmo lugar com quadros perdidos (ele não sacode na tela)', () => {
    // ele anda a 3,4 por segundo; a câmera segue com suave(). O atraso dela com quadros de 16 e com quadros
    // de 33 ms (o celular ocupado) é quase o mesmo. Antes (uma fração fixa por quadro) dobrava.
    const atraso = (dts: number[]) => {
      let x = 0;
      let c = 0;
      const r: number[] = [];
      for (let k = 0; k < 400; k++) {
        const dt = dts[k % dts.length]!;
        x += (3.4 * dt) / 1000;
        c += (x - c) * suave(dt, 100);
        if (k > 100) r.push(x - c);
      }
      return r;
    };
    const liso = atraso([16.667]);
    const perde = atraso([16.667, 16.667, 33.333, 16.667, 50]);
    const media = liso.reduce((s, v) => s + v, 0) / liso.length;
    for (const v of perde) expect(Math.abs(v - media)).toBeLessThan(0.08);
    // o jeito antigo (0,15 por quadro) mexia bem mais
    const antigo = (dts: number[]) => {
      let x = 0;
      let c = 0;
      const r: number[] = [];
      for (let k = 0; k < 400; k++) {
        x += (3.4 * dts[k % dts.length]!) / 1000;
        c += (x - c) * 0.15;
        if (k > 100) r.push(x - c);
      }
      return r;
    };
    const velho = antigo([16.667, 16.667, 33.333, 16.667, 50]);
    expect(Math.max(...velho) - Math.min(...velho)).toBeGreaterThan(Math.max(...perde) - Math.min(...perde));
  });

  it('a mola da distância chega igual com quadros de tamanhos diferentes', () => {
    const correr = (dt: number) => {
      let s = { x: 4.6, v: 0 };
      for (let k = 0; k < Math.round(300 / dt); k++) s = molaCritica(s.x, s.v, 1.5, dt, 220);
      return s.x;
    };
    expect(Math.abs(correr(50 / 3) - correr(100 / 3))).toBeLessThan(0.01);
  });
});

describe('o andar sem tremer', () => {
  it('o desenho só vira de lado quando ele anda mesmo para o outro lado', () => {
    // andando quase reto para cima da tela, um tiquinho para o lado, não vira
    expect(olhaParaEsquerda({ x: 0.1, z: -1 }, 0, true)).toBe(true);
    expect(olhaParaEsquerda({ x: -0.1, z: -1 }, 0, false)).toBe(false);
    // para o lado de verdade, vira
    expect(olhaParaEsquerda({ x: 1, z: -0.3 }, 0, true)).toBe(false);
    expect(olhaParaEsquerda({ x: -1, z: 0 }, 0, false)).toBe(true);
    // parado, fica como estava
    expect(olhaParaEsquerda({ x: 0, z: 0 }, 0, true)).toBe(true);
    // com a câmera girada 90 graus, "para o norte" é para o lado da tela
    expect(olhaParaEsquerda({ x: 0, z: -1 }, Math.PI / 2, true)).toBe(false);
  });

  it('o gladiador cai certinho num pixel da tela', () => {
    for (const [x, y] of [
      [0.1234, -0.567],
      [-0.999, 0.5],
      [0, 0],
    ] as const) {
      const e = encaixeNoPixel(x, y, 932, 430);
      expect(Math.abs(e.x)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(e.y)).toBeLessThanOrEqual(0.5);
      const px = ((x + 1) / 2) * 932 - e.x;
      const py = ((1 - y) / 2) * 430 - e.y;
      expect(Math.abs(px - Math.round(px))).toBeLessThan(1e-9);
      expect(Math.abs(py - Math.round(py))).toBeLessThan(1e-9);
    }
  });

  it('o pulinho do passo é baixo e redondo (sem tranco no chão) e o corpo balança pouco', () => {
    const corpo = new THREE.Object3D();
    let maiorY = 0;
    let maiorBalanco = 0;
    let maiorSalto = 0;
    let antes = 0;
    for (let t = 0; t <= 3000; t += 16) {
      const b = andar(corpo, undefined, { andando: true, correndo: false, esquerda: false, tempo: t, pulo: 0, semente: 0 });
      maiorY = Math.max(maiorY, corpo.position.y);
      maiorBalanco = Math.max(maiorBalanco, Math.abs(b));
      if (t > 0) maiorSalto = Math.max(maiorSalto, Math.abs(corpo.position.y - antes));
      antes = corpo.position.y;
    }
    expect(maiorY).toBeLessThanOrEqual(0.05);
    expect(maiorBalanco).toBeLessThanOrEqual(0.02);
    // de um quadro para o outro o corpo sobe ou desce pouquinho (o |seno| antigo dava um bico no chão)
    expect(maiorSalto).toBeLessThan(0.01);
  });
});
