import { describe, expect, it } from 'vitest';
import { ESPACO, META, SAIDA, SEGUIDAS_CURA, VEL, VIDAS, falta, novoJogo, passo, revelado, type Coisa, type Jogo } from '@/game/historia/minigames/corrida';

const DT = 1 / 60;
type Bot = (j: Jogo, mem: Map<number, Coisa>) => { pular: boolean; abaixar: boolean };

function rodar(semente: number, bot: Bot): Jogo {
  let j = novoJogo(semente);
  const mem = new Map<number, Coisa>();
  for (let k = 0; k < 60 * 180 && !j.fim; k++) j = passo(j, bot(j, mem), DT);
  return j;
}

/** Octavius atento: lembra a ÚLTIMA pose de cada arremesso e age quando a poeira chega. */
const atento: Bot = (j, mem) => {
  if (j.poseDe) mem.set(j.jogadas, j.poseDe.tipo);
  let pular = false;
  let abaixar = false;
  for (const v of j.voando) {
    const tipo = mem.get(v.id);
    const chega = falta(j, v);
    if (tipo === 'barril' && chega < 0.3 && chega > 0.12) pular = true;
    if (tipo === 'saco' && chega < 0.4) abaixar = true;
  }
  return { pular, abaixar };
};

/** Decide pela PRIMEIRA pose que vê (cai nas fintas). */
const apressado: Bot = (j, mem) => {
  if (j.poseDe && !mem.has(j.jogadas)) mem.set(j.jogadas, j.poseDe.tipo);
  let pular = false;
  let abaixar = false;
  for (const v of j.voando) {
    const tipo = mem.get(v.id);
    const chega = falta(j, v);
    if (tipo === 'barril' && chega < 0.3 && chega > 0.12) pular = true;
    if (tipo === 'saco' && chega < 0.4) abaixar = true;
  }
  return { pular, abaixar };
};

/** Ignora as poses e reage à coisa quando a vê, com `atraso` segundos de reação. */
const reage = (atraso: number): Bot => {
  const visto = new Map<number, number>();
  return (j) => {
    let pular = false;
    let abaixar = false;
    for (const v of j.voando) {
      if (revelado(j, v) && !visto.has(v.id)) visto.set(v.id, j.t);
      const viu = visto.get(v.id);
      if (viu === undefined || j.t - viu < atraso) continue;
      const chega = falta(j, v);
      if (v.tipo === 'barril' && chega > 0.1) pular = true;
      if (v.tipo === 'saco') abaixar = true;
    }
    return { pular, abaixar };
  };
};

/** Vê a poeira chegando e chuta: pula ou abaixa ao acaso. */
const chuta = (): Bot => {
  const escolha = new Map<number, boolean>();
  let r = 12345;
  return (j) => {
    let pular = false;
    let abaixar = false;
    for (const v of j.voando) {
      if (!escolha.has(v.id)) {
        r = (r * 1103515245 + 12345) % 2147483648;
        escolha.set(v.id, r / 2147483648 < 0.5);
      }
      const chega = falta(j, v);
      if (escolha.get(v.id) && chega < 0.3 && chega > 0.12) pular = true;
      if (!escolha.get(v.id) && chega < 0.4) abaixar = true;
    }
    return { pular, abaixar };
  };
};

/** Gente de verdade: vê a pose com 0,5 s de atraso, e erra um pouco o tempo do pulo e do abaixar. */
const gente = (semente: number): Bot => {
  let r = semente * 7919 + 1;
  const sorte = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
  const poses: { t: number; n: number; tipo: Coisa }[] = [];
  const mira = new Map<number, [number, number]>();
  return (j) => {
    if (j.poseDe) poses.push({ t: j.t, n: j.jogadas, tipo: j.poseDe.tipo });
    let pular = false;
    let abaixar = false;
    for (const v of j.voando) {
      // a última pose daquele arremesso que ela já tinha visto (0,5 s atrás)
      const vista = poses.filter((p) => p.n === v.id && p.t <= j.t - 0.5).pop() ?? poses.filter((p) => p.n === v.id)[0];
      if (!vista) continue;
      if (!mira.has(v.id)) mira.set(v.id, [0.3 + (sorte() - 0.5) * 0.24, 0.45 + (sorte() - 0.5) * 0.2]);
      const [quandoPula, quandoAbaixa] = mira.get(v.id)!;
      const chega = falta(j, v);
      if (vista.tipo === 'barril' && chega < quandoPula) pular = true;
      if (vista.tipo === 'saco' && chega < quandoAbaixa) abaixar = true;
    }
    return { pular, abaixar };
  };
};

describe('A Corrida do Pátio', () => {
  it('gente atenta (reação de 0,5 s, errando um pouco) ganha na maioria das corridas', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) if (rodar(s, gente(s)).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(34);
  });

  it('quem olha a pose final e a poeira chega no Brutus sem tropeçar, em várias corridas', () => {
    for (let s = 1; s <= 12; s++) {
      const j = rodar(s, atento);
      expect(j.fim).toBe('ganhou');
      expect(j.vidas).toBe(VIDAS);
    }
  });

  it('a corrida é comprida (mais de 45 s) e cada uma tem outra ordem', () => {
    const ordens = new Set<string>();
    for (let s = 1; s <= 6; s++) {
      let j = novoJogo(s);
      const mem = new Map<number, Coisa>();
      const tipos: string[] = [];
      for (let k = 0; k < 60 * 180 && !j.fim; k++) {
        const antes = j.voando.length;
        j = passo(j, atento(j, mem), DT);
        if (j.voando.length > antes) tipos.push(j.voando[j.voando.length - 1]!.tipo);
      }
      expect(j.t).toBeGreaterThan(45);
      expect(tipos.length).toBeGreaterThan(20);
      ordens.add(tipos.slice(0, 10).join(','));
    }
    expect(ordens.size).toBeGreaterThan(4);
  });

  it('o Brutus joga até o fim (também nos últimos 10 m)', () => {
    let j = novoJogo(3);
    const mem = new Map<number, Coisa>();
    let perto = 0;
    for (let k = 0; k < 60 * 180 && !j.fim; k++) {
      const antes = j.voando.length;
      j = passo(j, atento(j, mem), DT);
      if (j.voando.length > antes && META - j.x < 10) perto++;
    }
    expect(perto).toBeGreaterThan(0);
  });

  it('duas coisas nunca chegam juntas', () => {
    let j = novoJogo(7);
    const mem = new Map<number, Coisa>();
    const chegadas: number[] = [];
    for (let k = 0; k < 60 * 180 && !j.fim; k++) {
      const antes = j.voando.length;
      j = passo(j, atento(j, mem), DT);
      if (j.voando.length > antes) chegadas.push(j.t + (SAIDA - j.x) / (j.voando[j.voando.length - 1]!.vel + VEL));
    }
    for (let k = 1; k < chegadas.length; k++) expect(chegadas[k]! - chegadas[k - 1]!).toBeGreaterThan(ESPACO - 0.05);
  });

  it('quem decide pela primeira pose cai nas fintas', () => {
    let perdidas = 0;
    for (let s = 1; s <= 8; s++) perdidas += VIDAS - Math.max(0, rodar(s, apressado).vidas);
    expect(perdidas).toBeGreaterThanOrEqual(8);
  });

  it('quem ignora as poses e reage ao que vê perde (mesmo reagindo rápido)', () => {
    for (const atraso of [0.2, 0.25, 0.35]) {
      let ganhou = 0;
      for (let s = 1; s <= 30; s++) if (rodar(s, reage(atraso)).fim === 'ganhou') ganhou++;
      expect(ganhou).toBe(0);
    }
  });

  it('quem chuta na poeira perde quase sempre', () => {
    let ganhou = 0;
    for (let s = 1; s <= 30; s++) if (rodar(s, chuta()).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeLessThanOrEqual(1);
  });

  it('o tropeço guarda o que deu errado', () => {
    let j: Jogo = { ...novoJogo(1), voando: [{ id: 9, tipo: 'barril', x: 2, vel: 9, finta: true }], proximaEm: 99 };
    for (let k = 0; k < 30; k++) j = passo(j, { pular: false, abaixar: true }, DT);
    expect(j.erros).toEqual([{ tipo: 'barril', fez: 'abaixou', finta: true }]);
  });

  it('quem só corre, só pula ou só abaixa perde', () => {
    for (let s = 1; s <= 4; s++) {
      expect(rodar(s, () => ({ pular: false, abaixar: false })).fim).toBe('perdeu');
      expect(rodar(s, () => ({ pular: true, abaixar: false })).fim).toBe('perdeu');
      expect(rodar(s, () => ({ pular: false, abaixar: true })).fim).toBe('perdeu');
    }
  });

  it('desviar de várias seguidas devolve um coração (e nunca passa do máximo)', () => {
    let j: Jogo = { ...novoJogo(1), vidas: VIDAS - 1, seguidas: SEGUIDAS_CURA - 1, voando: [{ id: 0, tipo: 'saco', x: 2, vel: 12 }], proximaEm: 99 };
    for (let k = 0; k < 30; k++) j = passo(j, { pular: false, abaixar: true }, DT);
    expect(j.vidas).toBe(VIDAS);
    expect(j.avisos.some((a) => a.tipo === 'cura')).toBe(true);
    let k2: Jogo = { ...novoJogo(1), seguidas: SEGUIDAS_CURA + 3, voando: [{ id: 0, tipo: 'saco', x: 2, vel: 12 }], proximaEm: 99 };
    for (let k = 0; k < 30; k++) k2 = passo(k2, { pular: false, abaixar: true }, DT);
    expect(k2.vidas).toBe(VIDAS);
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
