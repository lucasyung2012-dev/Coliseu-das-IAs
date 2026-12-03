import { describe, expect, it } from 'vitest';
import { ESPACO, META, SAIDA, VEL, VIDAS, novoJogo, passo, type Coisa, type Jogo } from '@/game/historia/minigames/corrida';

const DT = 1 / 60;
type Bot = (j: Jogo, mem: Map<number, Coisa>) => { pular: boolean; abaixar: boolean };

function rodar(semente: number, bot: Bot): Jogo {
  let j = novoJogo(semente);
  const mem = new Map<number, Coisa>();
  for (let k = 0; k < 60 * 180 && !j.fim; k++) j = passo(j, bot(j, mem), DT);
  return j;
}

/** Octavius atento: reage à coisa que vem, quando ela está a um instante de chegar. */
const atento: Bot = (j) => {
  let pular = false;
  let abaixar = false;
  for (const v of j.voando) {
    const chega = (v.x - j.x) / (v.vel + VEL);
    if (v.tipo === 'barril' && chega < 0.3 && chega > 0.05) pular = true;
    if (v.tipo === 'saco' && chega < 0.4) abaixar = true;
  }
  return { pular, abaixar };
};

/** Decide pela PRIMEIRA pose que vê (cai nas fintas). */
const apressado: Bot = (j, mem) => {
  if (j.poseDe && !mem.has(j.jogadas)) mem.set(j.jogadas, j.poseDe.tipo);
  let pular = false;
  let abaixar = false;
  for (const v of j.voando) {
    const tipo = mem.get(v.id + 1) ?? v.tipo;
    const chega = (v.x - j.x) / (v.vel + VEL);
    if (tipo === 'barril' && chega < 0.3 && chega > 0.05) pular = true;
    if (tipo === 'saco' && chega < 0.4) abaixar = true;
  }
  return { pular, abaixar };
};

describe('A Corrida do Pátio', () => {
  it('quem olha a coisa (e a pose final) chega no Brutus sem tropeçar, em várias corridas', () => {
    for (let s = 1; s <= 12; s++) {
      const j = rodar(s, atento);
      expect(j.fim).toBe('ganhou');
      expect(j.vidas).toBe(VIDAS);
    }
  });

  it('a corrida é comprida (mais de 30 s) e cada uma tem outra ordem', () => {
    const ordens = new Set<string>();
    for (let s = 1; s <= 6; s++) {
      let j = novoJogo(s);
      const tipos: string[] = [];
      for (let k = 0; k < 60 * 180 && !j.fim; k++) {
        const antes = j.voando.length;
        j = passo(j, atento(j, new Map()), DT);
        if (j.voando.length > antes) tipos.push(j.voando[j.voando.length - 1]!.tipo);
      }
      expect(j.t).toBeGreaterThan(30);
      expect(tipos.length).toBeGreaterThan(14);
      ordens.add(tipos.slice(0, 10).join(','));
    }
    expect(ordens.size).toBeGreaterThan(4);
  });

  it('o Brutus joga até o fim (também nos últimos 10 m)', () => {
    let j = novoJogo(3);
    let perto = 0;
    for (let k = 0; k < 60 * 180 && !j.fim; k++) {
      const antes = j.voando.length;
      j = passo(j, atento(j, new Map()), DT);
      if (j.voando.length > antes && META - j.x < 10) perto++;
    }
    expect(perto).toBeGreaterThan(0);
  });

  it('duas coisas nunca chegam juntas', () => {
    let j = novoJogo(7);
    const chegadas: number[] = [];
    for (let k = 0; k < 60 * 180 && !j.fim; k++) {
      const antes = j.voando.length;
      j = passo(j, atento(j, new Map()), DT);
      if (j.voando.length > antes) chegadas.push(j.t + (SAIDA - j.x) / (j.voando[j.voando.length - 1]!.vel + VEL));
    }
    for (let k = 1; k < chegadas.length; k++) expect(chegadas[k]! - chegadas[k - 1]!).toBeGreaterThan(ESPACO - 0.05);
  });

  it('quem decide pela primeira pose cai nas fintas', () => {
    let perdidas = 0;
    for (let s = 1; s <= 8; s++) perdidas += VIDAS - Math.max(0, rodar(s, apressado).vidas);
    expect(perdidas).toBeGreaterThanOrEqual(8);
  });

  it('quem só corre, só pula ou só abaixa perde', () => {
    for (let s = 1; s <= 4; s++) {
      expect(rodar(s, () => ({ pular: false, abaixar: false })).fim).toBe('perdeu');
      expect(rodar(s, () => ({ pular: true, abaixar: false })).fim).toBe('perdeu');
      expect(rodar(s, () => ({ pular: false, abaixar: true })).fim).toBe('perdeu');
    }
  });

  it('pular no saco machuca (ele voa na altura da cabeça)', () => {
    let j: Jogo = { ...novoJogo(1), voando: [{ id: 0, tipo: 'saco', x: 2, vel: 12 }], proximaEm: 99 };
    j = passo(j, { pular: true, abaixar: false }, DT);
    for (let k = 0; k < 30; k++) j = passo(j, { pular: false, abaixar: false }, DT);
    expect(j.vidas).toBe(VIDAS - 1);
  });

  it('abaixado o barril pega', () => {
    let j: Jogo = { ...novoJogo(1), voando: [{ id: 0, tipo: 'barril', x: 2, vel: 9 }], proximaEm: 99 };
    for (let k = 0; k < 30; k++) j = passo(j, { pular: false, abaixar: true }, DT);
    expect(j.vidas).toBe(VIDAS - 1);
  });
});
