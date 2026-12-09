import { describe, expect, it } from 'vitest';
import { deCostas, difAngulo, distanciaLivre, entradaRelativa, folgaDaParede, giroAtras, ladoNaTela, molaCritica, opacidadeDePerto, PERTO_DEMAIS, PERTO_MINIMO, proximoGiro, RAIO_DA_CAMERA, seguirComFolga, travarGiro, ZONA_MORTA } from '@/features/roma/camera3d';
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
    expect(d).toBeLessThan(1.5 - RAIO_DA_CAMERA + 0.01);
    expect(d).toBeGreaterThan(1.5 - RAIO_DA_CAMERA - 0.06);
    expect(d).toBeGreaterThanOrEqual(PERTO_MINIMO);
    // olhando para o outro lado (câmera no norte), nada no caminho: vai longe
    expect(distanciaLivre(eParede, 5.5, 8.5, Math.PI, 4.4)).toBe(4.4);
    // encostado na parede: o mais perto possível
    expect(distanciaLivre(eParede, 5.5, 9.9, 0, 4.4)).toBeCloseTo(PERTO_MINIMO, 1);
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

describe('a câmera sem pulo (09/12/2026, o Lucas: "eu bato na parede e a câmera bate também")', () => {
  it('a mola chega no alvo sem passar dele, sempre andando para o mesmo lado (de perto e de longe)', () => {
    for (const [de, ate] of [[0.3, 4.6], [4.6, 0.3]] as const) {
      let x: number = de;
      let v = 0;
      let antes = x;
      for (let i = 0; i < 200; i++) {
        ({ x, v } = molaCritica(x, v, ate, 16, 220));
        // monótona: nunca volta
        expect((x - antes) * (ate - de)).toBeGreaterThanOrEqual(-1e-12);
        // sem passar do ponto
        expect((x - ate) * (de - ate)).toBeGreaterThanOrEqual(-1e-12);
        antes = x;
      }
      expect(Math.abs(x - ate)).toBeLessThan(0.01);
    }
  });

  it('a mola é igual para os dois lados (chegar perto e voltar levam o mesmo tempo)', () => {
    const passos = (de: number, ate: number) => {
      let x = de;
      let v = 0;
      let n = 0;
      while (Math.abs(x - ate) > 0.05 * Math.abs(de - ate) && n < 1000) {
        ({ x, v } = molaCritica(x, v, ate, 16, 220));
        n++;
      }
      return n;
    };
    expect(passos(4, 1)).toBe(passos(1, 4));
  });

  it('com o alvo mudando sem parar (ele andando contra a parede), não passa do ponto nem treme', () => {
    let x = 4;
    let v = 0;
    const alvos = Array.from({ length: 120 }, (_, i) => 4 - Math.min(2.5, i * 0.04));
    let antes = x;
    for (const a of alvos) {
      ({ x, v } = molaCritica(x, v, a, 16, 220));
      expect(x).toBeLessThanOrEqual(antes + 1e-12);
      expect(x).toBeGreaterThanOrEqual(a - 1e-12);
      antes = x;
    }
  });

  it('a coleira: mexidinha pequena (a parede empurrando) não mexe o ponto; andando, ele vem junto', () => {
    const p = { x: 5, z: 5 };
    expect(seguirComFolga(p, { x: 5.08, z: 5 }, 0.12)).toBe(p);
    expect(seguirComFolga(p, { x: 5, z: 4.95 }, 0.12)).toBe(p);
    const q = seguirComFolga(p, { x: 6, z: 5 }, 0.12);
    expect(q.x).toBeCloseTo(5.88);
    expect(q.z).toBe(5);
  });

  it('a distância livre muda pouco quando ele mexe pouco (sem pulo perto da parede)', () => {
    // parede em y = 10 e uma parede comprida no oeste (x = 0)
    const eParede = (x: number, y: number) => y >= 10 || x <= 0;
    let antes = distanciaLivre(eParede, 1.3, 7, 0.4, 4.6);
    for (let i = 1; i <= 60; i++) {
      const d = distanciaLivre(eParede, 1.3 + i * 0.005, 7 + i * 0.01, 0.4 + i * 0.002, 4.6);
      expect(Math.abs(d - antes)).toBeLessThan(0.08);
      antes = d;
    }
  });

  it('a bolinha da câmera fica longe da parede', () => {
    const eParede = (_x: number, y: number) => y >= 10;
    expect(folgaDaParede(eParede, 5.5, 8.5)).toBeCloseTo(1.5);
    expect(folgaDaParede(eParede, 5.5, 10.5)).toBe(0);
    const d = distanciaLivre(eParede, 5.5, 6, 0, 4.6);
    expect(folgaDaParede(eParede, 5.5, 6 + d)).toBeGreaterThanOrEqual(RAIO_DA_CAMERA - 0.06);
    // num corredor de 3 de largura (paredes em y = 9 e y = 13), andando para o leste, a câmera vai longe
    const corredor = (_x: number, y: number) => y <= 9 || y >= 13;
    expect(distanciaLivre(corredor, 10.5, 11.5, Math.PI / 2 + Math.PI, 4.6)).toBe(4.6);
  });

  it('bem perto, o gladiador fica meio transparente (a câmera não sobe)', () => {
    expect(opacidadeDePerto(4)).toBe(1);
    expect(opacidadeDePerto(PERTO_DEMAIS)).toBeCloseTo(1);
    expect(opacidadeDePerto(0.8)).toBeLessThan(1);
    expect(opacidadeDePerto(0.1)).toBeGreaterThanOrEqual(0.4);
    for (let d = 0.1; d < 2; d += 0.05) expect(opacidadeDePerto(d + 0.05)).toBeGreaterThanOrEqual(opacidadeDePerto(d));
  });
});
