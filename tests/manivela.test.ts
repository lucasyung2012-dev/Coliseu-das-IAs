import { describe, expect, it } from 'vitest';
import { CALOR_ALERTA, causa, dentro, ESQUENTA, FREIA, gerar, novoJogo, passo, sorteio, VEL_MAX, type Jogo, type Variante } from '@/game/historia/minigames/manivela';

const DT = 1 / 30;
const embalo = VEL_MAX / FREIA; // segundos até parar

function rodar(j0: Jogo, bot: (j: Jogo, t: number) => boolean) {
  let j = j0;
  for (let k = 0; k < 30 * 200 && !j.fim; k++) j = passo(j, bot(j, j.t + DT), DT);
  return j;
}

/** O jogador atento: gira só quando o barulho cobre até o embalo acabar, nunca com o vigia,
 *  e deixa passar onda quando a engrenagem está quente (guarda calor para o embalo). */
const atento = (j: Jogo, t: number) => {
  const p = j.padrao;
  const girando = j.vel > 5;
  const cobre = dentro(p.cobre, t) && dentro(p.cobre, t + embalo + 0.05);
  const semVigia = !dentro(p.vigia, t) && !dentro(p.vigia, t + embalo + 0.05);
  const folga = j.calor + ESQUENTA * (embalo + 0.1) < 0.97;
  // só começa uma onda se ela ainda tem tempo de valer a pena e a engrenagem está fria
  const comeca = girando || (j.calor < 0.45 && p.cobre.some((w) => t >= w.ini && w.fim - t > 0.75));
  return cobre && semVigia && folga && comeca;
};
/** O robô da faixa: gira sempre que um bloco azul está embaixo do agora (sem olhar o calor). */
const faixa = (j: Jogo, t: number) => dentro(j.padrao.cobre, t) && !dentro(j.padrao.vigia, t);

describe('A manivela', () => {
  for (const v of ['onda', 'tum'] as Variante[]) {
    it(`${v}: o jogador atento termina sem ser pego (várias sementes) e rápido`, () => {
      for (let s = 1; s <= 25; s++) {
        const j = rodar(novoJogo(v, 8, s), atento);
        expect(j.fim, `semente ${s}`).toBe('feito');
        expect(j.t).toBeLessThan(60);
      }
    });
    it(`${v}: o robô que gira em todo bloco azul é pego (a engrenagem estala ou o embalo range)`, () => {
      let pegos = 0;
      for (let s = 1; s <= 25; s++) if (rodar(novoJogo(v, 8, s), faixa).fim === 'pego') pegos++;
      expect(pegos).toBe(25);
    });
    it.skipIf(v === 'tum')(`${v}: quem solta antes do fim mas ignora o calor é pego na maioria (a engrenagem trava e a corrente escorrega)`, () => {
      const semCalor = (j: Jogo, t: number) => faixa(j, t) && dentro(j.padrao.cobre, t + embalo + 0.05) && !dentro(j.padrao.vigia, t + embalo + 0.05);
      let pegos = 0;
      for (let s = 1; s <= 30; s++) if (rodar(novoJogo(v, 8, s), semCalor).fim === 'pego') pegos++;
      expect(pegos).toBeGreaterThanOrEqual(18);
    });
    it(`${v}: girando sem parar, é pego`, () => {
      const j = rodar(novoJogo(v, 8, 3), () => true);
      expect(j.fim).toBe('pego');
      expect(causa(j)).not.toBe('estalo');
    });
  }
  it('o padrão muda a cada semente (e é igual para a mesma semente)', () => {
    expect(gerar('onda', 1).cobre[2]).not.toEqual(gerar('onda', 2).cobre[2]);
    expect(gerar('tum', 5)).toEqual(gerar('tum', 5));
  });
});

/** O jogador humano (porto, cap. 1): reage com ~0,1-0,4 s de atraso ao bloco chegando, solta com erro
 *  de -0,1 a +0,25 s (às vezes atrasa), olha a chama com 0,3 s de atraso e para o vigia pela faixa. */
function humano(semente: number) {
  const r = sorteio(semente * 7 + 3);
  let onda: { ini: number; fim: number } | null = null;
  let entra = 0;
  let solta = 0;
  let calorVisto: number[] = [];
  return (j: Jogo, t: number) => {
    const p = j.padrao;
    calorVisto = [...calorVisto, j.calor].slice(-10); // ~0,3 s de atraso para ver a chama
    const chama = calorVisto[0]!;
    const w = p.cobre.find((c) => t >= c.ini && t < c.fim) ?? null;
    if (w !== onda) {
      onda = w;
      if (w) {
        entra = w.ini + 0.1 + r() * 0.3;
        solta = w.fim - embalo - 0.1 + r() * 0.35;
        const vg = p.vigia.find((v) => v.ini > w.ini - 1 && v.ini < w.fim + 0.6);
        if (vg) solta = Math.min(solta, vg.ini - embalo - 0.1 + r() * 0.3);
      }
    }
    if (!w) return false;
    if (dentro(p.vigia, t)) return false;
    if (chama > 0.62) return false; // a chama piscando: solta
    if (j.vel <= 5 && chama > 0.45) return false; // quente: deixa essa passar
    return t >= entra && t < solta;
  };
}

describe('A manivela: justa para gente (cap. 1)', () => {
  it('o jogador humano (atraso e erros pequenos) vence em quase todas as sementes', () => {
    let ganhou = 0;
    for (let s = 1; s <= 60; s++) {
      const j = rodar(novoJogo('onda', 8, s), humano(s));
      if (process.env.DBG) console.log('H', s, j.fim, j.t.toFixed(1), JSON.stringify(j.culpa));
      if (j.fim === 'feito') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(50);
  });
  it('quem olha a chama mas ignora o guarda é pego', () => {
    let pegos = 0;
    for (let s = 1; s <= 30; s++) {
      const bot = humano(s);
      const semGuarda = (j: Jogo, t: number) => bot({ ...j, padrao: { ...j.padrao, vigia: [] } }, t);
      if (rodar(novoJogo('onda', 8, s), semGuarda).fim === 'pego') pegos++;
    }
    expect(pegos).toBeGreaterThanOrEqual(24);
  });
  it('o porto dura uns 30 a 60 segundos para o jogador humano', () => {
    const j = rodar(novoJogo('onda', 8, 4), humano(4));
    expect(j.t).toBeGreaterThan(22);
    expect(j.t).toBeLessThan(65);
  });
});

/** O humano de 0,5 s: entra/solta com erro e só PARA meio segundo depois de ver a chama piscar. */
function humanoMeioSegundo(semente: number, reage = 0.5) {
  const r = sorteio(semente * 31 + 5);
  let onda: { ini: number; fim: number } | null = null;
  let entra = 0;
  let solta = 0;
  let viu = -1;
  return (j: Jogo, t: number) => {
    const p = j.padrao;
    const w = p.cobre.find((c) => t >= c.ini - 0.2 && t < c.fim + 0.5) ?? null;
    if (!w) return (onda = null), false;
    if (w !== onda) {
      onda = w;
      entra = w.ini + (r() - 0.3) * 0.3;
      solta = w.fim - 0.4 + (r() - 0.5) * 0.3;
      viu = -1;
    }
    if (dentro(p.vigia, t) || dentro(p.vigia, t + 0.3)) return false;
    if (j.calor > CALOR_ALERTA && viu < 0) viu = t;
    if (viu >= 0 && t > viu + reage) return false;
    return t >= entra && t < solta;
  };
}

describe('A manivela: a chama dá tempo de gente reagir', () => {
  it('quem para 0,5 s depois de a chama piscar vence em 3/4 das sementes, em uns 45 s (11 voltas)', () => {
    let ganhou = 0;
    let tempo = 0;
    for (let s = 1; s <= 60; s++) {
      const j = rodar(novoJogo('onda', 11, s), humanoMeioSegundo(s));
      if (j.fim === 'feito') (ganhou++, (tempo += j.t));
    }
    expect(ganhou).toBeGreaterThanOrEqual(45);
    expect(tempo / ganhou).toBeGreaterThan(38);
    expect(tempo / ganhou).toBeLessThan(60);
  });
  it('quem nunca olha a chama é pego na maioria', () => {
    let pegos = 0;
    for (let s = 1; s <= 60; s++) if (rodar(novoJogo('onda', 11, s), humanoMeioSegundo(s, 99)).fim === 'pego') pegos++;
    expect(pegos).toBeGreaterThanOrEqual(36);
  });
});

describe('A manivela: a engrenagem esquenta', () => {
  it('girando sem parar dentro do barulho, ela estala (e o estalo faz barulho)', () => {
    let j = novoJogo('onda', 8, 1);
    j = { ...j, padrao: { cobre: [{ ini: 0, fim: 99 }], vigia: [], falsas: [] } };
    j = rodar(j, () => true);
    expect(j.fim).toBe('pego');
    expect(causa(j)).toBe('estalo');
  });
  it('parada, ela esfria', () => {
    let j = { ...novoJogo('tum', 8, 1), calor: 0.8 };
    for (let k = 0; k < 30; k++) j = passo(j, false, DT);
    expect(j.calor).toBeLessThan(0.55);
  });
  it('o porto tem ondas duplas e ondas falsas (fora das ondas de verdade)', () => {
    const p = gerar('onda', 7);
    const vaos = p.cobre.slice(1).map((w, k) => w.ini - p.cobre[k]!.fim);
    expect(vaos.some((v) => v < 0.7)).toBe(true);
    expect(p.falsas.length).toBeGreaterThan(3);
    for (const f of p.falsas) expect(dentro(p.cobre, f)).toBe(false);
  });
});
