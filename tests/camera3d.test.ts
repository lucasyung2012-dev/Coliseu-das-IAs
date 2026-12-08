import { describe, expect, it } from 'vitest';
import { deCostas, difAngulo, distanciaLivre, entradaRelativa, FOLGA_DA_PAREDE, giroAtras, ladoNaTela, PERTO_MINIMO, proximoGiro, travarGiro, ZONA_MORTA } from '@/features/roma/camera3d';
import { gradeGladiadorDeCostas, gradeGladiador } from '@/ui/pixel/sprites';

const GRAU = Math.PI / 180;

describe('a câmera de dentro de casa', () => {
  it('atrás de quem anda: para o norte, a câmera fica no sul (giro 0); para o oeste, no leste', () => {
    expect(giroAtras(0, -1)).toBeCloseTo(0);
    expect(giroAtras(-1, 0)).toBeCloseTo(Math.PI / 2);
    expect(giroAtras(1, 0)).toBeCloseTo(-Math.PI / 2);
    expect(Math.abs(difAngulo(0, giroAtras(0, 1)))).toBeCloseTo(Math.PI);
  });

  it('a diferença de ângulo pega o caminho curto', () => {
    expect(difAngulo(0.1, Math.PI * 2 - 0.1)).toBeCloseTo(-0.2);
    expect(difAngulo(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2);
  });

  it('vira devagar para trás de quem anda para o lado, sem pular', () => {
    // andando para o oeste com a câmera no sul: ela vai para o leste (giro +90)
    let g = 0;
    const um = proximoGiro(g, { x: -1, z: 0 }, 16);
    expect(um).toBeGreaterThan(0);
    expect(um).toBeLessThan(10 * GRAU);
    for (let k = 0; k < 200; k++) g = proximoGiro(g, { x: -1, z: 0 }, 16);
    expect(Math.abs(difAngulo(g, Math.PI / 2))).toBeLessThan(ZONA_MORTA + 0.01);
  });

  it('parado ou com o dedo tremendo um tiquinho, não vira', () => {
    expect(proximoGiro(0.3, null, 16)).toBe(0.3);
    expect(proximoGiro(0.3, { x: 0, z: 0 }, 16)).toBe(0.3);
    // andando quase reto para a frente (5 graus de diferença): fica
    const a = 0.3 + 5 * GRAU;
    expect(proximoGiro(0.3, { x: -Math.sin(a), z: -Math.cos(a) }, 16)).toBe(0.3);
  });

  it('andando na direção da câmera (para baixo da tela), ela não dá meia volta', () => {
    expect(proximoGiro(0, { x: 0, z: 1 }, 16)).toBe(0);
    // de frente e um pouco de lado (150 graus) também não
    expect(proximoGiro(0, { x: Math.sin(30 * GRAU), z: Math.cos(30 * GRAU) }, 16)).toBe(0);
  });

  it('o joystick segue a câmera: para cima é a frente dela', () => {
    // câmera no sul: para cima = norte (y diminui)
    const n = entradaRelativa(0, -1, 0);
    expect(n.vx).toBeCloseTo(0);
    expect(n.vy).toBeCloseTo(-1);
    // câmera no leste (giro +90, olhando para o oeste): para cima = oeste; para a direita = norte
    const o = entradaRelativa(0, -1, Math.PI / 2);
    expect(o.vx).toBeCloseTo(-1);
    expect(o.vy).toBeCloseTo(0);
    const d = entradaRelativa(1, 0, Math.PI / 2);
    expect(d.vx).toBeCloseTo(0);
    expect(d.vy).toBeCloseTo(-1);
  });

  it('o controle segura o giro enquanto o dedo não muda de direção, e pega o novo quando muda', () => {
    const t1 = travarGiro(null, 0.5, 0);
    expect(t1).toEqual({ giro: 0.5, ang: 0 });
    // a câmera virou, o dedo quase no mesmo lugar: continua no giro antigo
    expect(travarGiro(t1, 1.2, 10 * GRAU)).toBe(t1);
    // o dedo foi para outro lado: pega o giro de agora
    expect(travarGiro(t1, 1.2, -Math.PI / 2)).toEqual({ giro: 1.2, ang: -Math.PI / 2 });
    expect(travarGiro(t1, 1.2, null)).toBeNull();
  });

  it('a câmera chega perto quando tem parede atrás dele', () => {
    // parede na linha y = 10; ele em y = 8,5, câmera no sul (giro 0, para y maior)
    const eParede = (_x: number, y: number) => y >= 10;
    const d = distanciaLivre(eParede, 5.5, 8.5, 0, 4.4);
    expect(d).toBeLessThan(1.5 - FOLGA_DA_PAREDE + 0.01);
    expect(d).toBeGreaterThanOrEqual(PERTO_MINIMO);
    // olhando para o outro lado (câmera no norte), nada no caminho: vai longe
    expect(distanciaLivre(eParede, 5.5, 8.5, Math.PI, 4.4)).toBe(4.4);
    // encostado na parede: o mais perto possível
    expect(distanciaLivre(eParede, 5.5, 9.9, 0, 4.4)).toBe(PERTO_MINIMO);
  });

  it('o lado da tela e o de costas dependem da câmera', () => {
    // câmera no sul: andando para o leste é a direita da tela; para o norte, de costas
    expect(ladoNaTela({ x: 1, z: 0 }, 0)).toBe(1);
    expect(deCostas({ x: 0, z: -1 }, 0, false)).toBe(true);
    expect(deCostas({ x: 0, z: 1 }, 0, true)).toBe(false);
    // de lado, fica como estava
    expect(deCostas({ x: 1, z: 0 }, 0, true)).toBe(true);
    // câmera no leste (olhando para o oeste): andando para o leste vem para a câmera (de frente)
    expect(deCostas({ x: 1, z: 0 }, Math.PI / 2, true)).toBe(false);
    expect(ladoNaTela({ x: 0, z: -1 }, Math.PI / 2)).toBe(1);
  });
});

describe('a câmera e a porta estreita', () => {
  it('não passa pela porta de um quadradinho (via por dentro do batente); colado numa parede comprida, vai longe', () => {
    // parede em y = 9, com a porta em x = 26
    const eParede = (x: number, y: number) => y === 9 && x !== 26;
    expect(distanciaLivre(eParede, 26.3, 7.5, 0, 5)).toBeLessThan(1.5);
    // andando colado na parede comprida do oeste (x = 0), virado para o norte: a câmera vai para trás livre
    const oeste = (x: number) => x <= 0;
    expect(distanciaLivre(oeste, 1.2, 5, 0, 5)).toBe(5);
  });
});

describe('os gladiadores de costas', () => {
  it('do mesmo tamanho do de frente, sem rosto (sem olho nem boca)', () => {
    for (const ia of ['claude', 'chatgpt', 'gemini'] as const) {
      const frente = gradeGladiador(ia);
      const costas = gradeGladiadorDeCostas(ia);
      expect(costas.length).toBe(frente.length);
      expect(costas[0]!.length).toBe(frente[0]!.length);
      // a cabeça (as linhas de cima) não tem mais a pele do rosto
      const cabeca = costas.slice(9, 18).join('');
      const peleFrente = frente.slice(9, 18).join('').split('S').length;
      expect(cabeca.split('S').length).toBeLessThan(peleFrente);
      expect(costas).not.toEqual(frente);
    }
  });
});
