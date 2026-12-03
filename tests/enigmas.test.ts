import { describe, expect, it } from 'vitest';
import { ENIGMAS, ERRO, ICONES_PROPRIOS, NUM_PORTAS, VELA, cadeados, novoJogo, passo, portaDe, queimaDa, tentarDeNovo, tocarCarta, type Jogo } from '@/game/historia/minigames/enigmas';
import { ICONES } from '@/ui/pixel/Icones';

const SEMENTES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Quem sabe as respostas: toca as certas, com um tempo de leitura. */
function sabido(j0: Jogo, leitura = 2.5): Jogo {
  let j = j0;
  let espera = leitura;
  for (let guarda = 0; guarda < 20000 && !j.fim; guarda++) {
    if (!j.abrindo) {
      espera -= 0.05;
      if (espera <= 0) {
        const k = portaDe(j).cartas.findIndex((c, i) => c.certa && !j.viradas.includes(i));
        if (k >= 0) j = tocarCarta(j, k);
        espera = 0.8;
      }
    } else espera = leitura;
    j = passo(j, 0.05);
  }
  return j;
}

describe('Portas da Sibila', () => {
  it('cada enigma tem certas e erradas que não se misturam, com ícones que existem', () => {
    expect(ENIGMAS.length).toBeGreaterThan(NUM_PORTAS + 2);
    for (const e of ENIGMAS) {
      expect(e.certas.length).toBeGreaterThanOrEqual(2);
      expect(e.erradas.length).toBeGreaterThanOrEqual(4);
      const certas = new Set(e.certas.map(([i]) => i));
      for (const [i] of e.erradas) expect(certas.has(i)).toBe(false);
      for (const [i] of [...e.certas, ...e.erradas]) expect([...ICONES, ...ICONES_PROPRIOS]).toContain(i);
    }
  });

  it('toda porta tem 6 cartas, mais de uma certa e erradas que bastam para apagar a vela', () => {
    for (const s of SEMENTES) {
      const j = novoJogo(s);
      expect(j.portas).toHaveLength(NUM_PORTAS);
      expect(new Set(j.enigmas).size).toBe(NUM_PORTAS);
      for (const p of j.portas) {
        expect(p.cartas).toHaveLength(6);
        expect(cadeados(p)).toBeGreaterThan(1);
        expect((6 - cadeados(p)) * ERRO).toBeGreaterThanOrEqual(VELA);
      }
    }
  });

  it('as portas e a posição das cartas mudam a cada tentativa', () => {
    const a = novoJogo(1);
    const b = novoJogo(2);
    expect(a.enigmas).not.toEqual(b.enigmas);
    // a mesma porta, embaralhada de novo depois de perder, não fica com as certas nos mesmos lugares sempre
    const lugares = new Set(SEMENTES.map((s) => tentarDeNovo(a, s).portas[0]!.cartas.map((c) => (c.certa ? 1 : 0)).join('')));
    expect(lugares.size).toBeGreaterThan(3);
  });

  it('tocar a esmo (ou sempre a primeira carta) não passa', () => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    let ganhou = 0;
    for (let tentativa = 0; tentativa < 200; tentativa++) {
      let j = novoJogo(tentativa + 1);
      for (let guarda = 0; guarda < 400 && !j.fim; guarda++) {
        if (!j.abrindo) j = tocarCarta(j, Math.floor(rnd() * 6));
        j = passo(j, 0.3);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeLessThan(3);
    for (const s of SEMENTES) {
      let j = novoJogo(s);
      for (let guarda = 0; guarda < 400 && !j.fim; guarda++) {
        if (!j.abrindo) j = tocarCarta(j, [0, 1, 2, 3, 4, 5].find((k) => !j.viradas.includes(k))!);
        j = passo(j, 0.3);
      }
      expect(j.fim).toBe('perdeu');
    }
  });

  it('quem sabe as respostas abre as 6 portas; quem demora demais para ler perde', () => {
    for (const s of SEMENTES) expect(sabido(novoJogo(s)).fim).toBe('ganhou');
    expect(sabido(novoJogo(3), 20).fim).toBe('perdeu');
  });

  it('a vela queima mais depressa a cada porta', () => {
    expect(queimaDa(5)).toBeGreaterThan(queimaDa(0));
    expect(VELA / queimaDa(0)).toBeLessThan(30);
  });

  it('uma certa só não abre a porta', () => {
    let j = novoJogo(4);
    j = tocarCarta(j, portaDe(j).cartas.findIndex((c) => c.certa));
    expect(j.abrindo).toBe(0);
    for (let k = 0; k < 10; k++) j = passo(j, 0.1);
    expect(j.porta).toBe(0);
  });

  it('carta errada derrete a vela; tocar de novo não conta', () => {
    let j = novoJogo(4);
    const k = portaDe(j).cartas.findIndex((c) => !c.certa);
    j = tocarCarta(j, k);
    expect(j.vela).toBe(VELA - ERRO);
    j = tocarCarta(j, k);
    expect(j.vela).toBe(VELA - ERRO);
  });

  it('se a vela apagar, perdeu; tentar de novo volta para a mesma porta trancada', () => {
    let j = novoJogo(4);
    j = tocarCarta(j, portaDe(j).cartas.findIndex((c) => c.certa));
    let apagou = false;
    for (let k = 0; k < 100 && !apagou; k++) {
      j = passo(j, 0.5);
      apagou = j.avisos.some((a) => a.tipo === 'apagou');
    }
    expect(apagou).toBe(true);
    expect(j.fim).toBe('perdeu');
    j = tentarDeNovo({ ...j, porta: 2 }, 9);
    expect(j.porta).toBe(2);
    expect(j.viradas).toEqual([]);
    expect(j.vela).toBe(VELA);
    expect(j.fim).toBe(null);
  });
});
