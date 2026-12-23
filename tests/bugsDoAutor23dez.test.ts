import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { MUNDOS } from '../src/game/historia/mundos';
import { INTERIORES } from '../src/game/historia/interiores';
import { livre, pecasAltas, PECAS_ALTAS, zDoPe, type Mundo } from '../src/game/historia/mundo';
import { empurrarParaDentro } from '../src/features/roma/rotuloPreso';
import { ALTO_DA_GENTE, FOLGA_DO_ICONE, INCLINA, topoInclinado } from '../src/features/roma/iconeNaTela';
import { romaNova } from '../src/game/roma/criarRoma';
import { novaRoma, type EstadoRoma } from '../src/game/roma/romaNova';
import { interativosPerto } from '../src/game/roma/interativos';

/**
 * OS TRÊS BUGS DO LUCAS (23/12/2026, no iPhone, em pé e deitado):
 * 1. na Biblioteca à noite o herói passava por cima das estantes (e ficava apagado, como se estivesse atrás delas);
 * 2. na Roma 3D o ícone do que dá para usar ficava alto demais, longe da pessoa;
 * 3. no mapa grande, os nomes da beirada ficavam cortados.
 */

const mapasComPecasAltas = (): [string, Pick<Mundo, 'mapa'>][] =>
  [...Object.entries(MUNDOS), ...Object.entries(INTERIORES)].filter(([, m]) => m.mapa.some((l) => [...PECAS_ALTAS].some((c) => l.includes(c))));

describe('1. a Biblioteca: quem está atrás da estante fica atrás; quem está na frente, na frente', () => {
  it('a Biblioteca à noite tem as fileiras de estantes (deitadas e em pé) e as colunas', () => {
    const pecas = pecasAltas(MUNDOS['biblioteca-noite']!);
    // a fileira de baixo: quatro pedaços de estantes na linha 11
    expect(pecas.filter((p) => p.tipo === 'E' && p.y === 11).map((p) => [p.x0, p.x1])).toEqual([
      [1, 4],
      [6, 9],
      [14, 17],
      [19, 22],
    ]);
    // as estantes em pé (uma em cima da outra, linhas 5 a 7): uma camada por linha, cada uma com o z do pé dela
    const emPe = pecas.filter((p) => p.tipo === 'E' && p.x0 === 1 && p.y >= 5 && p.y <= 7);
    expect(emPe.map((p) => p.y)).toEqual([5, 6, 7]);
    expect(emPe[0]!.z).toBeLessThan(emPe[1]!.z);
    expect(emPe[1]!.z).toBeLessThan(emPe[2]!.z);
    expect(pecas.some((p) => p.tipo === 'p')).toBe(true);
  });

  it('todo ladrilho de estante e de coluna entra numa camada (em todos os mapas)', () => {
    for (const [id, m] of mapasComPecasAltas()) {
      const cobertos = new Set(pecasAltas(m).flatMap((p) => Array.from({ length: p.x1 - p.x0 + 1 }, (_, i) => `${p.x0 + i},${p.y}`)));
      m.mapa.forEach((linha, y) =>
        [...linha].forEach((c, x) => {
          if (PECAS_ALTAS.includes(c)) expect(cobertos.has(`${x},${y}`), `${id} ${x},${y}`).toBe(true);
        }),
      );
    }
  });

  it('em todo lugar onde o gladiador consegue pisar, em volta de cada estante: atrás dela (o pé em cima) fica atrás, embaixo fica na frente', () => {
    let atras = 0;
    let frente = 0;
    for (const [id, m] of mapasComPecasAltas()) {
      const mundo = m as Mundo;
      for (const p of pecasAltas(m)) {
        for (let x = p.x0; x <= p.x1; x++) {
          // o pé no meio do ladrilho da peça (de lado ela não tapa): de uma linha acima até uma abaixo
          for (let y = p.y - 1; y <= p.y + 2; y += 0.01) {
            if (!livre(mundo, x + 0.5, y)) continue;
            if (y < p.y + 0.5) {
              expect(zDoPe(y), `${id} atrás de ${x},${p.y} (pé ${y.toFixed(2)})`).toBeLessThan(p.z);
              atras++;
            } else {
              expect(zDoPe(y), `${id} na frente de ${x},${p.y} (pé ${y.toFixed(2)})`).toBeGreaterThan(p.z);
              frente++;
            }
          }
        }
      }
    }
    expect(atras).toBeGreaterThan(100);
    expect(frente).toBeGreaterThan(100);
  });

  it('não dá para ficar dentro da estante (a caixa do pé bate nela de todos os lados)', () => {
    const m = MUNDOS['biblioteca-noite']!;
    for (const p of pecasAltas(m).filter((q) => q.tipo === 'E'))
      for (let x = p.x0; x <= p.x1; x++) for (const dy of [0.1, 0.5, 0.9, 1.2]) expect(livre(m, x + 0.5, p.y + dy)).toBe(false);
  });
});

describe('2. Roma 3D: o ícone fica bem em cima da pessoa, em pé e deitado', () => {
  it('o topo inclinado é o mesmo que o desenho girado pela câmera (Euler YXZ)', () => {
    for (const elev of [0.15, 0.5, 0.9])
      for (const giro of [0, 0.6, -1.2, 3]) {
        const v = new THREE.Vector3(0, 1.7, 0).applyEuler(new THREE.Euler(-(elev * INCLINA), giro, 0, 'YXZ'));
        const t = topoInclinado(1.7, elev, giro);
        expect(t.dx).toBeCloseTo(v.x, 6);
        expect(t.dy).toBeCloseTo(v.y, 6);
        expect(t.dz).toBeCloseTo(v.z, 6);
      }
  });

  it('na tela (430 x 932 e 932 x 430), o ícone cai logo acima da cabeça; o ponto antigo (2,4 reto) caía bem acima', () => {
    for (const [w, h] of [
      [430, 932],
      [932, 430],
    ] as const) {
      const elev = (30 * Math.PI) / 180;
      const giro = 0.4;
      const pe = new THREE.Vector3(10, 0, 20);
      const cam = new THREE.PerspectiveCamera(28, w / h, 0.1, 500);
      const dist = 30;
      cam.position.set(pe.x + Math.sin(giro) * Math.cos(elev) * dist, Math.sin(elev) * dist, pe.z + Math.cos(giro) * Math.cos(elev) * dist);
      cam.lookAt(pe);
      cam.updateMatrixWorld();
      const naTela = (p: THREE.Vector3) => {
        const v = p.clone().project(cam);
        return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
      };
      // a cabeça de verdade: o topo do desenho em pé, girado como no Mundo3D
      const cabeca = naTela(pe.clone().add(new THREE.Vector3(0, ALTO_DA_GENTE, 0).applyEuler(new THREE.Euler(-(elev * INCLINA), giro, 0, 'YXZ'))));
      const pePx = naTela(pe);
      const alto = pePx.y - cabeca.y;
      const t = topoInclinado(ALTO_DA_GENTE + FOLGA_DO_ICONE, elev, giro);
      const icone = naTela(pe.clone().add(new THREE.Vector3(t.dx, t.dy, t.dz)));
      const antigo = naTela(new THREE.Vector3(pe.x, 2.4, pe.z - 0.3));
      // o pé do ícone: acima da cabeça, a menos de um quinto da altura da pessoa
      expect(icone.y).toBeLessThan(cabeca.y);
      expect(cabeca.y - icone.y).toBeLessThan(alto * 0.2);
      expect(Math.abs(icone.x - cabeca.x)).toBeLessThan(1);
      // o de antes ficava a mais de meia pessoa acima da cabeça
      expect(cabeca.y - antigo.y).toBeGreaterThan(alto * 0.5);
    }
  });

  it('o ícone da pessoa vem com o pé dela (a tela põe em cima da cabeça)', () => {
    const ro = romaNova();
    const s0 = novaRoma(ro);
    const quem = ro.pessoas.find((p) => p.andar === 'rua' && p.rota.length === 1 && s0.pessoas[p.id])!;
    const at = s0.pessoas[quem.id]!;
    const s: EstadoRoma = { ...s0, andar: 'rua', x: at.x, y: at.y + 1.2 };
    const it = interativosPerto(ro, s).find((i) => i.alvo.tipo === 'pessoa' && i.alvo.p.id === quem.id);
    expect(it).toBeTruthy();
    expect(it!.x).toBe(at.x);
    expect(it!.y).toBe(at.y);
    expect(it!.icone).toBe('balao');
  });
});

describe('3. o mapa grande: os nomes da beirada entram inteiros', () => {
  const W = 932;
  const H = 380;
  it('o COLISEU cortado na direita volta para dentro; o CAMPO DE MARTE cortado em cima desce', () => {
    expect(empurrarParaDentro({ x0: 921, x1: 991, y0: 202, y1: 218 }, W, H)).toEqual({ dx: W - 3 - 991, dy: 0 });
    expect(empurrarParaDentro({ x0: 90, x1: 228, y0: -8, y1: 9 }, W, H)).toEqual({ dx: 0, dy: 11 });
    expect(empurrarParaDentro({ x0: -20, x1: 40, y0: 370, y1: 390 }, W, H)).toEqual({ dx: 23, dy: H - 3 - 390 });
  });

  it('o que já cabe não mexe; o que está todo fora da tela fica fora (o lugar não aparece)', () => {
    expect(empurrarParaDentro({ x0: 100, x1: 200, y0: 100, y1: 120 }, W, H)).toEqual({ dx: 0, dy: 0 });
    expect(empurrarParaDentro({ x0: 940, x1: 1000, y0: 100, y1: 120 }, W, H)).toEqual({ dx: 0, dy: 0 });
    expect(empurrarParaDentro({ x0: 100, x1: 200, y0: -40, y1: -10 }, W, H)).toEqual({ dx: 0, dy: 0 });
  });

  it('em pé (430 de largura), um nome mais largo que a tela fica no meio', () => {
    const d = empurrarParaDentro({ x0: 300, x1: 760, y0: 10, y1: 30 }, 430, 800);
    expect(300 + d.dx).toBeCloseTo((430 - 460) / 2, 6);
  });

  it('depois de empurrar, toda caixa que aparecia fica inteira dentro (nas três telas)', () => {
    for (const [w, h] of [
      [932, 380],
      [430, 870],
      [1180, 760],
    ] as const)
      for (let x = -150; x < w + 50; x += 37)
        for (let y = -30; y < h + 20; y += 23) {
          const r = { x0: x, x1: x + 120, y0: y, y1: y + 18 };
          const d = empurrarParaDentro(r, w, h);
          if (r.x1 <= 0 || r.x0 >= w || r.y1 <= 0 || r.y0 >= h) continue;
          expect(r.x0 + d.dx).toBeGreaterThanOrEqual(0);
          expect(r.x1 + d.dx).toBeLessThanOrEqual(w);
          expect(r.y0 + d.dy).toBeGreaterThanOrEqual(0);
          expect(r.y1 + d.dy).toBeLessThanOrEqual(h);
        }
  });
});
