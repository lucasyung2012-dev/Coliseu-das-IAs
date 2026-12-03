import { describe, expect, it } from 'vitest';
import { DANO, NIVEIS, ONDAS, PREPARO, TIPOS, cruza, montarOnda, novoJogo, pEscudo, passo, viagem, type Jogo, culpado } from '@/game/historia/minigames/tribuna';

const DT = 1 / 60;
const cruzaV = (v: Jogo['voando'][number]) => v.t0 + TIPOS[v.tipo].dur * pEscudo(v.quem);

/** Roda o jogo inteiro com um "jogador" que escolhe o degrau a cada quadro. */
function rodar(semente: number, escolhe: (j: Jogo) => number): Jogo {
  let j = novoJogo(0, semente);
  for (let k = 0; k < 60 * 240 && !j.fim; k++) j = passo(j, escolhe(j), DT);
  return j;
}
/** Escolhe o alvo: o que cruza primeiro, a não ser que outro, impossível de pegar junto, doa mais. */
function escolhe(vistas: Jogo['voando'], erra: boolean) {
  const ord = [...vistas].sort((a, b) => cruzaV(a) - cruzaV(b));
  const e = ord[0];
  if (!e) return null;
  const rival = ord.find((v) => v !== e && cruzaV(v) - cruzaV(e) < viagem(e.nivel, v.nivel) + 0.05 && DANO[v.tipo] > DANO[e.tipo]);
  return rival && !erra ? rival : e;
}
/** Cassius atento: vê o alvo `reacao` segundos depois que a mira aparece (0,3 s antes de jogar). */
const atento = (reacao: number) => (j: Jogo) => {
  const vistas = j.voando.filter((v) => !v.passou && j.t - v.t0 + 0.3 >= reacao);
  return escolhe(vistas, false)?.nivel ?? j.nivel;
};
/** Um jogador de verdade: reage em 0,5 s e de vez em quando escolhe errado num dilema. */
function humano(semente: number) {
  let s = semente * 977 + 3;
  const r = () => ((s = (s * 9301 + 49297) % 233280), s / 233280);
  const decisao = new Map<number, boolean>();
  return (j: Jogo) => {
    const vistas = j.voando.filter((v) => !v.passou && j.t - v.t0 + 0.3 >= 0.5);
    const e = escolhe(vistas, false);
    if (!e) return j.nivel;
    if (!decisao.has(e.id)) decisao.set(e.id, r() < 0.12);
    return escolhe(vistas, decisao.get(e.id)!)!.nivel;
  };
}
/** Só reage: corre para o alvo que cruza primeiro (o bot do revisor). */
const reflexo = (j: Jogo) => {
  const vistas = j.voando.filter((v) => !v.passou && j.t - v.t0 >= 0.2).sort((a, b) => cruzaV(a) - cruzaV(b));
  return vistas[0] ? vistas[0].nivel : j.nivel;
};

describe('O Escudo da Tribuna', () => {
  it('o Cassius atento (reage em 0,3 s e escolhe o que dói mais) ganha em qualquer sorteio', () => {
    for (const s of [1, 2, 3, 42, 999, 123456]) {
      const j = rodar(s, atento(0.3));
      expect(j.fim, `semente ${s}`).toBe('ganhou');
      expect(j.trocas).toBe(0);
    }
  });

  it('um jogador de verdade (0,5 s, erra às vezes) ganha na maioria dos sorteios', () => {
    let ganhou = 0;
    const sementes = Array.from({ length: 20 }, (_, k) => k * 37 + 5);
    for (const s of sementes) if (rodar(s, humano(s)).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(17);
  });

  it('quem só reage ao primeiro alvo (pega o tomate e deixa a tocha) perde na maioria', () => {
    let perdeu = 0;
    for (const s of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) if (rodar(s, reflexo).fim === 'perdeu') perdeu++;
    expect(perdeu).toBeGreaterThanOrEqual(7);
  });

  it('nos dilemas as duas coisas cruzam juntas, longe: não dá para pegar as duas', () => {
    for (const s of [1, 7, 33]) {
      ONDAS.forEach((cfg, k) => {
        const onda = montarOnda(s, k);
        for (let d = 0; d < cfg.dilemas; d++) {
          const par = onda.filter((l) => l.dilema === d);
          expect(par).toHaveLength(2);
          expect(Math.abs(par[0]!.nivel - par[1]!.nivel)).toBeGreaterThanOrEqual(2);
          expect(Math.abs(cruza(par[0]!) - cruza(par[1]!))).toBeLessThan(0.05);
          expect(DANO[par[0]!.tipo]).not.toBe(DANO[par[1]!.tipo]);
        }
      });
    }
  });

  it('parado num degrau só (qualquer um), a Lívia perde a voz', () => {
    for (const n of [0, 1, 2, 3]) expect(rodar(5, () => n).fim).toBe('perdeu');
  });

  it('cada tentativa sorteia outra onda; a mesma semente repete', () => {
    expect(montarOnda(1, 0)).toEqual(montarOnda(1, 0));
    expect(montarOnda(1, 0)).not.toEqual(montarOnda(2, 0));
  });

  it('os alvos usam as quatro tábuas (a de baixo também) e sempre dá tempo de um para o outro', () => {
    for (const s of [1, 7, 33, 2024]) {
      ONDAS.forEach((_, k) => {
        const onda = montarOnda(s, k);
        const usados = new Set(onda.map((l) => l.nivel));
        if (k > 0) expect(usados.size).toBeGreaterThanOrEqual(3);
        // fora dos dilemas, sempre dá tempo de um alvo ao outro
        const c = onda.map((l) => ({ t: cruza(l), n: l.nivel, d: l.dilema })).sort((a, b) => a.t - b.t);
        for (let i = 1; i < c.length; i++) {
          if (c[i]!.d !== undefined && c[i]!.d === c[i - 1]!.d) continue;
          expect(c[i]!.t - c[i - 1]!.t).toBeGreaterThan(viagem(c[i - 1]!.n, c[i]!.n) + 0.2);
        }
        for (const l of onda) expect(l.t).toBeGreaterThanOrEqual(PREPARO - 1e-9);
      });
    }
  });

  it('o Cassius sempre pisa numa tábua: pula para a que você escolhe', () => {
    let j = novoJogo(0, 1);
    expect(j.y).toBe(NIVEIS[0]);
    for (let k = 0; k < 30; k++) j = passo(j, 2, DT);
    expect(j.y).toBeCloseTo(NIVEIS[2]!, 5);
  });

  it('a derrota conta o que mais passou (a causa de verdade)', () => {
    const j = novoJogo(0, 1);
    expect(culpado({ ...j, dano: { tomate: 3, pedra: 2, barril: 6, flecha: 0, tocha: 3 } })).toBe('barril');
    expect(culpado({ ...j, dano: { tomate: 1, pedra: 0, barril: 0, flecha: 0, tocha: 6 } })).toBe('tocha');
  });
});
