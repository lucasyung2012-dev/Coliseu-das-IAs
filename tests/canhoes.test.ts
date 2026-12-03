import { describe, expect, it } from 'vitest';
import { BALAS, CARGA, FAIXAS, LARGURA, RECARGA, X_MAX, X_MIN, alcance, forcaDa, gerarFrota, novoJogo, passo, pronto, voo, type Entrada, type Jogo } from '@/game/historia/minigames/canhoes';

function rng(s: number) {
  let a = s;
  return () => {
    a = (a * 1103515245 + 12345) % 2147483648;
    return a / 2147483648;
  };
}

/**
 * Artilheiro humano: vê a faísca e abaixa meio segundo depois; mira na galera parada (ou um pouco à
 * frente da que rema, errando a velocidade em até 30%) e solta com um erro de até `erro` no alcance.
 */
function humano(seed: number, erro: number) {
  const r = rng(seed);
  let alvoErr = 0;
  let velErr = 0;
  return (j: Jogo): Entrada => {
    if (j.balas.some((b) => b.de !== 'nos' && j.t - b.t0 > 0.5)) return { fogo: false, abaixar: true };
    if (j.carga === null) {
      alvoErr = (r() * 2 - 1) * erro;
      velErr = (r() * 2 - 1) * 0.3;
      return { fogo: true, abaixar: false };
    }
    const f = forcaDa(j.carga);
    const bom = j.navios.some((n) => {
      if (n.afundando) return false;
      const onde = n.parado ? n.x : n.x + n.vx * voo(f) * (1 + velErr);
      return onde > X_MIN && onde < X_MAX && Math.abs(onde - (alcance(f) + alvoErr)) < LARGURA[n.tam] * 0.15;
    });
    return { fogo: !bom && j.carga < CARGA * 6, abaixar: false };
  };
}

/** Sempre a mesma força (com ou sem abaixar quando vem bala). */
function fixo(forca: number, abaixa: boolean) {
  return (j: Jogo): Entrada => {
    if (abaixa && j.balas.some((b) => b.de !== 'nos' && j.t - b.t0 > 0.5)) return { fogo: false, abaixar: true };
    if (j.carga === null) return { fogo: true, abaixar: false };
    return {
      fogo: forcaDa(j.carga) < forca && j.carga < CARGA,
      abaixar: false,
    };
  };
}

function jogar(bot: (j: Jogo) => Entrada, s: number) {
  let j = novoJogo(s);
  for (let k = 0; k < 60 * 400 && !j.fim; k++) j = passo(j, bot(j), 1 / 60);
  return j;
}

describe('A Bordada', () => {
  it('a força vai e volta', () => {
    expect(forcaDa(0)).toBe(0);
    expect(forcaDa(CARGA)).toBeCloseTo(1);
    expect(forcaDa(CARGA * 1.5)).toBeCloseTo(0.5);
  });

  it('o artilheiro atento afunda os 5 navios (em qualquer frota sorteada)', () => {
    for (let s = 1; s <= 25; s++) {
      const j = jogar(humano(s, 0), s);
      expect(j.fim).toBe('ganhou');
      expect(j.casco).toBeGreaterThan(1);
    }
  });

  it('um jogador humano (reage em 0,5 s, erra um pouco a força e a velocidade) ganha quase sempre', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) if (jogar(humano(s * 13, 6), s).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(32);
  });

  it('atirar sempre com a mesma força acaba com a pólvora (mesmo abaixando certo)', () => {
    for (const f of [0.3, 0.5, 0.7, 0.9]) {
      let ganhou = 0;
      for (let s = 1; s <= 40; s++) {
        const j = jogar(fixo(f, true), s);
        if (j.fim === 'ganhou') ganhou++;
        else expect(j.causa).toBe('polvora');
      }
      expect(ganhou).toBeLessThanOrEqual(6);
      for (let s = 1; s <= 10; s++) expect(jogar(fixo(f, false), s).causa).toBe('casco');
    }
  });

  it('um padrão fixo (segurar sempre o mesmo tempo, ou alternar forças num ritmo fixo) não afunda a frota', () => {
    const ritmo = (holds: number[]) => (j: Jogo): Entrada => {
      if (j.balas.some((b) => b.de !== 'nos')) return { fogo: false, abaixar: true };
      const k = Math.floor(j.t / 2) % holds.length;
      return { fogo: j.t % 2 < holds[k]!, abaixar: false };
    };
    for (const hs of [[0.3], [0.7], [1.2], [0.35, 0.85, 1.4], [0.4, 1.0]]) {
      let ganhou = 0;
      for (let s = 1; s <= 40; s++) if (jogar(ritmo(hs), s * 7).fim === 'ganhou') ganhou++;
      expect(ganhou).toBeLessThanOrEqual(3);
    }
  });

  it('uma bala por vez, e o canhão recarrega (só em pé)', () => {
    let j = novoJogo(5);
    j = passo(j, { fogo: true, abaixar: false }, 0.3);
    j = passo(j, { fogo: false, abaixar: false }, 1 / 60);
    expect(j.municao).toBe(BALAS - 1);
    expect(pronto(j)).toBe(false);
    // segurar FOGO logo depois não carrega nada
    j = passo(j, { fogo: true, abaixar: false }, 0.5);
    expect(j.carga).toBeNull();
    // abaixado, a recarga não anda
    j = passo(j, { fogo: false, abaixar: true }, RECARGA);
    expect(j.recarga).toBeGreaterThan(0.9);
    for (let k = 0; k < 60 * RECARGA; k++) j = passo(j, { fogo: false, abaixar: false }, 1 / 60);
    expect(pronto(j)).toBe(true);
  });

  it('a galera grande atira duas vezes seguidas', () => {
    let j = novoJogo(3);
    let grandeAtirou = 0;
    for (let k = 0; k < 60 * 60 && !j.fim; k++) {
      const antes = j.balas.length;
      j = passo(j, { fogo: false, abaixar: true }, 1 / 60);
      for (const b of j.balas.slice(antes)) if (b.de !== 'nos' && j.navios.find((n) => n.id === b.de)?.tam === 'grande') grandeAtirou++;
    }
    expect(grandeAtirou).toBeGreaterThanOrEqual(2);
  });

  it('cada tentativa sorteia outra frota; cada galera fica na sua faixa, param às vezes e duas nunca dividem a faixa', () => {
    expect(JSON.stringify(gerarFrota(3))).not.toBe(JSON.stringify(gerarFrota(4)));
    for (let s = 1; s <= 10; s++) {
      let j = novoJogo(s);
      let parou = false;
      for (let k = 0; k < 60 * 90 && !j.fim; k++) {
        j = passo(j, humano(s, 0)(j), 1 / 60);
        const vivos = j.navios.filter((n) => !n.afundando);
        if (vivos.some((n) => n.parado)) parou = true;
        for (const n of vivos) expect(n.x > X_MIN - 2 && n.x < X_MAX + 2).toBe(true);
        for (const n of vivos) expect(n.x > FAIXAS[n.faixa]![0] - 1 && n.x < FAIXAS[n.faixa]![1] + 1).toBe(true);
        for (const a of vivos) for (const b of vivos) if (a.id < b.id) expect(a.faixa).not.toBe(b.faixa);
      }
      expect(parou).toBe(true);
    }
  });

  it('a bala na água diz se foi curta ou longa', () => {
    let j = novoJogo(2);
    j = passo(j, { fogo: true, abaixar: false }, 0.05);
    j = passo(j, { fogo: false, abaixar: false }, 1 / 60);
    for (let k = 0; k < 90; k++) j = passo(j, { fogo: false, abaixar: true }, 1 / 60);
    expect(j.avisos.find((a) => a.tipo === 'agua')?.erro).toBe('curto');
  });

  it('quem nunca abaixa perde o casco', () => {
    let j = novoJogo(1);
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, { fogo: false, abaixar: false }, 1 / 60);
    expect(j.fim).toBe('perdeu');
    expect(j.causa).toBe('casco');
  });

  it('abaixado não dá para carregar', () => {
    let j = novoJogo();
    j = passo(j, { fogo: true, abaixar: true }, 0.1);
    expect(j.carga).toBeNull();
  });
});
