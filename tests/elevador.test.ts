import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { andarDoElevador, irDeElevador, novaRoma, pertoRoma, type EstadoRoma } from '@/game/roma/romaNova';

/** O elevador de verdade (08/12/2026): trocar de andar, e o botão aparece na frente da porta. */
const ro = criarRoma();
const hosp = ro.elevadores!.find((e) => e.id === 'elevador-hospedaria')!;

describe('elevador', () => {
  it('sabe em que andar o gladiador está', () => {
    expect(andarDoElevador(hosp, 'sala:casa-hospedaria')).toBe(0);
    expect(andarDoElevador(hosp, 'sala:casa-hospedaria-2')).toBe(2);
    expect(andarDoElevador(hosp, 'rua')).toBe(-1);
  });

  it('leva para o quadradinho de embarcar do andar escolhido, de costas para a porta', () => {
    const s0: EstadoRoma = { ...novaRoma(ro), andar: 'sala:casa-hospedaria', x: hosp.x + 0.5, y: hosp.y + 1.8, dir: 'cima', andando: true };
    const s1 = irDeElevador(s0, hosp, 2);
    expect(s1.andar).toBe('sala:casa-hospedaria-2');
    expect(Math.floor(s1.y)).toBe(hosp.y + 1);
    expect(s1.x).toBe(hosp.x + (hosp.w ?? 1) / 2); // no meio dos dois quadradinhos de embarcar
    expect(s1.dir).toBe('baixo');
    expect(s1.andando).toBe(false);
    // andar que não existe: fica onde está
    expect(irDeElevador(s0, hosp, 9)).toBe(s0);
  });

  it('o quebrado não leva a lugar nenhum', () => {
    const rach = ro.elevadores!.find((e) => e.id === 'elevador-insula-rachada')!;
    const s0: EstadoRoma = { ...novaRoma(ro), andar: rach.andares[0]!.andar, x: rach.x + 0.5, y: rach.y + 1.8, dir: 'cima' };
    expect(irDeElevador(s0, rach, 1)).toBe(s0);
  });

  it('na frente da porta, o botão é o do elevador (em todo andar)', () => {
    hosp.andares.forEach((a, k) => {
      const s: EstadoRoma = { ...novaRoma(ro), andar: a.andar, x: hosp.x + 0.5, y: hosp.y + 1.8, dir: 'cima' };
      const alvo = pertoRoma(ro, s);
      expect(alvo?.tipo).toBe('elevador');
      if (alvo?.tipo === 'elevador') expect(alvo.andar).toBe(k);
    });
  });
});
