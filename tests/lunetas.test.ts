import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { arrastoDaLuneta, campoDoZoom, CAMPO_DO_OLHO, ehMirante, lenteVisivel, limitarGiro, limitarZoom, MIRANTES, zoomDaPinca, type IdMirante } from '@/game/roma/lunetas';
import { alturaDaEscadaNaParede } from '@/features/roma/escada3d';
import { ondeEstaOSol } from '@/features/roma/ceu3d';
import { aguaDeFora } from '@/features/roma/desenhoRoma';

const ro = criarRoma();

describe('as lunetas dos mirantes', () => {
  it('cada mirante tem uma luneta de verdade no mundo, que se usa chegando perto', () => {
    for (const id of Object.keys(MIRANTES) as IdMirante[]) {
      const cs = ro.coisas.filter((c) => c.mirante === id);
      expect(cs.length, id).toBe(1);
      expect(ehMirante(id)).toBe(true);
    }
    expect(ehMirante('subsolo')).toBe(false);
  });

  it('o zoom fica entre 1 e o máximo da luneta, e o campo fecha com o zoom', () => {
    expect(limitarZoom(0.3, 10)).toBe(1);
    expect(limitarZoom(40, 10)).toBe(10);
    expect(limitarZoom(Number.NaN, 10)).toBe(1);
    expect(campoDoZoom(1)).toBe(CAMPO_DO_OLHO);
    expect(campoDoZoom(4)).toBeCloseTo(CAMPO_DO_OLHO / 4);
  });

  it('a lente redonda só aparece quando se olha pela luneta', () => {
    expect(lenteVisivel(1)).toBe(0);
    expect(lenteVisivel(1.5)).toBe(1);
    expect(lenteVisivel(8)).toBe(1);
  });

  it('afastar os dedos aproxima, juntar afasta', () => {
    expect(zoomDaPinca(2, 100, 200, 10)).toBe(4);
    expect(zoomDaPinca(2, 100, 50, 10)).toBe(1);
    expect(zoomDaPinca(3, 0, 50, 10)).toBe(3);
  });

  it('com zoom forte o mesmo arrasto vira menos', () => {
    const perto = arrastoDaLuneta(100, 0, 900, 400, 8);
    const longe = arrastoDaLuneta(100, 0, 900, 400, 1);
    expect(Math.abs(perto.giro)).toBeLessThan(Math.abs(longe.giro) / 4);
  });

  it('o farol vira a volta inteira; o terraço tem limite', () => {
    expect(limitarGiro(99, MIRANTES.farol)).toBe(99);
    const o = MIRANTES.observatorio;
    expect(limitarGiro(o.giro + 10, o)).toBeCloseTo(o.giro + o.vira);
  });
});

describe('o que estragava a câmera baixa no farol', () => {
  it('a passagem da rua para dentro do farol não vira escada gigante pendurada na parede', () => {
    const g = ro.passagens.find((l) => l.id === 'farol-sobe-1');
    expect(g).toBeTruthy();
    expect(alturaDaEscadaNaParede(g!)).toBeNull();
    expect(alturaDaEscadaNaParede({ tipo: 'escadaMao', a: { andar: 'rua', x: 3, y: 10 }, b: { andar: 'telhado', x: 3, y: 7 } })).toBe(4);
    expect(alturaDaEscadaNaParede({ tipo: 'escada', a: { andar: 'sala:x', x: 0, y: 0 }, b: { andar: 'sala:y', x: 0, y: 0 } })).toBeNull();
  });

  it('o mar fora de Roma é mar no mapa, não planta escura', () => {
    expect(aguaDeFora(40, 228)).toBe('mar');
    expect(aguaDeFora(40, 10)).toBeNull();
  });

  it('o sol nasce, sobe e se põe; de noite é a lua', () => {
    expect(ondeEstaOSol(0.5).y).toBeGreaterThan(0);
    expect(ondeEstaOSol(0.5).lua).toBe(false);
  });
});
