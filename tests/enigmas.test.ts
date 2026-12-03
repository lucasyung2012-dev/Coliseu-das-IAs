import { describe, expect, it } from 'vitest';
import { ERRO, PORTAS, VELA, cadeados, novoJogo, passo, tocarCarta } from '@/game/historia/minigames/enigmas';
import { ICONES } from '@/ui/pixel/Icones';

describe('Portas da Sibila', () => {
  it('toda porta tem 6 cartas, mais de uma certa, e ícones que existem', () => {
    for (const p of PORTAS) {
      expect(p.cartas).toHaveLength(6);
      expect(cadeados(p)).toBeGreaterThan(1);
      expect(cadeados(p)).toBeLessThan(6);
      for (const c of p.cartas) expect(ICONES).toContain(c.icone);
    }
  });

  it('quem acha todas as certas abre as 6 portas', () => {
    let j = novoJogo();
    for (let guarda = 0; guarda < 5000 && !j.fim; guarda++) {
      if (!j.abrindo) {
        const k = PORTAS[j.porta]!.cartas.findIndex((c, i) => c.certa && !j.viradas.includes(i));
        if (k >= 0) j = tocarCarta(j, k);
      }
      j = passo(j, 0.5);
    }
    expect(j.fim).toBe('ganhou');
  });

  it('uma certa só não abre a porta', () => {
    let j = novoJogo();
    j = tocarCarta(j, PORTAS[0]!.cartas.findIndex((c) => c.certa));
    expect(j.abrindo).toBe(0);
    for (let k = 0; k < 10; k++) j = passo(j, 0.1);
    expect(j.porta).toBe(0);
  });

  it('carta errada derrete a vela; tocar de novo não conta', () => {
    let j = novoJogo();
    const k = PORTAS[0]!.cartas.findIndex((c) => !c.certa);
    j = tocarCarta(j, k);
    expect(j.vela).toBe(VELA - ERRO);
    j = tocarCarta(j, k);
    expect(j.vela).toBe(VELA - ERRO);
  });

  it('se a vela apagar, a porta tranca de novo', () => {
    let j = novoJogo();
    j = tocarCarta(j, PORTAS[0]!.cartas.findIndex((c) => c.certa));
    let apagou = false;
    for (let k = 0; k < 100 && !apagou; k++) {
      j = passo(j, 0.5);
      apagou = j.avisos.some((a) => a.tipo === 'apagou');
    }
    expect(apagou).toBe(true);
    expect(j.viradas).toEqual([]);
  });
});
