import { describe, expect, it } from 'vitest';
import { entradaRelativa } from '@/features/roma/camera3d';
import { anguloDaVista, cabeGirando, frenteDaCamera, girarNoMinimapa, giroDoMapa, giroDoRotulo, janelaDaSalaGirando, marcaDoNorte, setaNaBorda } from '@/features/roma/minimapaGiro';

const perto = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);
const graus = (g: number) => (g * Math.PI) / 180;

describe('o minimapa gira com a câmera', () => {
  it('a frente da câmera é o "para cima" do joystick', () => {
    for (const g of [0, 0.7, graus(90), graus(180), -2.1, 5]) {
      const f = frenteDaCamera(g);
      const j = entradaRelativa(0, -1, g);
      perto(f.x, j.vx);
      perto(f.y, j.vy);
    }
  });

  it('a frente da câmera, girada no minimapa, fica sempre para cima', () => {
    for (const g of [0, 0.3, graus(90), graus(180), graus(270), -1.2, 7]) {
      const f = frenteDaCamera(g);
      const v = girarNoMinimapa(f.x, f.y, g);
      perto(v.x, 0);
      perto(v.y, -1);
    }
  });

  it('a direita do joystick fica à direita no minimapa', () => {
    for (const g of [0, 1, graus(180), -2]) {
      const j = entradaRelativa(1, 0, g);
      const v = girarNoMinimapa(j.vx, j.vy, g);
      perto(v.x, 1);
      perto(v.y, 0);
    }
  });

  it('sem girar, nada muda', () => {
    const v = girarNoMinimapa(3, -2, 0);
    perto(v.x, 3);
    perto(v.y, -2);
    expect(giroDoMapa(0)).toBe(0);
  });

  it('girar não muda a distância (só o lado)', () => {
    const v = girarNoMinimapa(3, 4, 1.234);
    perto(Math.hypot(v.x, v.y), 5);
  });

  it('os ícones giram ao contrário do mapa e ficam em pé', () => {
    for (const g of [0, 0.5, graus(90), -3]) expect(giroDoMapa(g) + giroDoRotulo(g)).toBeCloseTo(0, 9);
    perto(giroDoMapa(graus(90)), 90);
  });

  it('o N fica em cima sem girar, e anda pela borda girando', () => {
    const n0 = marcaDoNorte(0);
    perto(n0.x, 0.5);
    expect(n0.y).toBeLessThan(0.2);
    // a câmera olhando para o oeste (giro 90): o norte fica à direita
    const n90 = marcaDoNorte(graus(90));
    expect(n90.x).toBeGreaterThan(0.8);
    perto(n90.y, 0.5);
    // olhando para o sul: o norte fica embaixo
    const n180 = marcaDoNorte(graus(180));
    perto(n180.x, 0.5);
    expect(n180.y).toBeGreaterThan(0.8);
    // sempre dentro do minimapa
    for (let g = 0; g < 7; g += 0.1) {
      const n = marcaDoNorte(g);
      expect(n.x).toBeGreaterThanOrEqual(0.05);
      expect(n.x).toBeLessThanOrEqual(0.95);
      expect(n.y).toBeGreaterThanOrEqual(0.05);
      expect(n.y).toBeLessThanOrEqual(0.95);
    }
  });

  it('a seta do destino longe gira junto com o mapa', () => {
    // destino ao norte; câmera olhando para o sul: a seta fica embaixo, apontando para baixo
    const s = setaNaBorda(0, -50, graus(180));
    perto(s.x, 0.5);
    expect(s.y).toBeGreaterThan(0.85);
    expect(((s.angulo % 360) + 360) % 360).toBeCloseTo(180, 6);
    // sem girar: em cima, apontando para cima
    const s0 = setaNaBorda(0, -50, 0);
    expect(s0.y).toBeLessThan(0.15);
    expect(s0.angulo).toBeCloseTo(0, 6);
  });

  it('no mapa grande, o cone aponta para a frente da câmera', () => {
    // o cone desenhado para cima, girado pelo ângulo (CSS, sentido do relógio)
    for (const g of [0, graus(90), graus(180), 1.1]) {
      const a = graus(anguloDaVista(g));
      const cone = { x: Math.sin(a), y: -Math.cos(a) };
      const f = frenteDaCamera(g);
      perto(cone.x, f.x);
      perto(cone.y, f.y);
    }
  });

  it('a sala inteira cabe no minimapa em qualquer giro', () => {
    const { JW, JH } = janelaDaSalaGirando(20, 8);
    expect(JH).toBeGreaterThan(Math.hypot(20, 8));
    expect(JW / JH).toBeCloseTo(34 / 23, 6);
  });

  it('o que está perto do meio aparece em qualquer giro; o longe vira seta', () => {
    expect(cabeGirando(3, 4, 23)).toBe(true);
    expect(cabeGirando(15, 0, 23)).toBe(false);
  });
});
