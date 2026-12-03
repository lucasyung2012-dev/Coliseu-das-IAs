import { describe, expect, it } from 'vitest';
import { ERRO, PORTAS, VELA, cadeados, novoJogo, passo, tentarDeNovo, tocarCarta } from '@/game/historia/minigames/enigmas';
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

  it('tocar a esmo quase nunca passa das 6 portas sem apagar a vela', () => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    let ganhou = 0;
    for (let tentativa = 0; tentativa < 200; tentativa++) {
      let j = novoJogo();
      for (let guarda = 0; guarda < 400 && !j.fim; guarda++) {
        if (!j.abrindo) j = tocarCarta(j, Math.floor(rnd() * 6));
        j = passo(j, 0.3);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeLessThan(5);
  });

  it('tocar em tudo não passa: as erradas de cada porta apagam a vela', () => {
    for (let porta = 0; porta < PORTAS.length; porta++) {
      const erradas = PORTAS[porta]!.cartas.filter((c) => !c.certa).length;
      expect(erradas * ERRO).toBeGreaterThanOrEqual(VELA);
      // tocando as erradas primeiro, a vela apaga e a porta tranca
      let j = { ...novoJogo(), porta };
      PORTAS[porta]!.cartas.forEach((c, k) => {
        if (!c.certa) j = tocarCarta(j, k);
      });
      expect(j.avisos.some((a) => a.tipo === 'apagou')).toBe(true);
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

  it('se a vela apagar, perdeu; tentar de novo volta para a mesma porta trancada', () => {
    let j = novoJogo();
    j = tocarCarta(j, PORTAS[0]!.cartas.findIndex((c) => c.certa));
    let apagou = false;
    for (let k = 0; k < 100 && !apagou; k++) {
      j = passo(j, 0.5);
      apagou = j.avisos.some((a) => a.tipo === 'apagou');
    }
    expect(apagou).toBe(true);
    expect(j.fim).toBe('perdeu');
    j = tentarDeNovo({ ...j, porta: 2 });
    expect(j.porta).toBe(2);
    expect(j.viradas).toEqual([]);
    expect(j.vela).toBe(VELA);
  });
});
