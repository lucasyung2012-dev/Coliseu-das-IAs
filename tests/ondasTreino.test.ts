import { describe, expect, it } from 'vitest';
import { ANIMO_MAX, maxAtacantes, passoAcao, SEM_ENTRADA, type Entrada, type EstadoAcao } from '@/game/acao/motor';
import { montarOndas, ondaDaLista, TREINO } from '@/game/historia/ondasColiseu';
import { criarSaveUnica } from '@/game/historia/saves';

/**
 * A ONDA DE TREINO (20/12/2026, os 5 jogadores de teste perderam ou quase morreram nela): entram 2 fracos e,
 * quando sobra 1, chega mais 1. Um jogador simples (anda até o mais perto, bate, defende quando ele brilha)
 * tem que vencer com folga e ver o especial encher.
 */
const DT = 1 / 30;
const base = (): EstadoAcao => montarOndas({ ...criarSaveUnica(), teste: true }, 'cassius', 0);

function jogador(s: EstadoAcao, k: number): Entrada {
  const h = s.heroi;
  const vivos = s.inimigos.filter((i) => i.estado !== 'morto' && i.tipo !== 'boneco');
  const alvo = vivos.sort((a, b) => Math.hypot(a.x - h.x, (a.z ?? 0) - (h.z ?? 0)) - Math.hypot(b.x - h.x, (b.z ?? 0) - (h.z ?? 0)))[0];
  if (!alvo) return SEM_ENTRADA;
  const dx = alvo.x - h.x;
  const dz = (alvo.z ?? 0) - (h.z ?? 0);
  const d = Math.hypot(dx, dz);
  const perigo = vivos.some((i) => i.estado === 'aviso' && Math.hypot(i.x - h.x, (i.z ?? 0) - (h.z ?? 0)) < 3);
  if (perigo) return { ...SEM_ENTRADA, defesa: true };
  if (h.animo >= ANIMO_MAX) return { ...SEM_ENTRADA, especial: k % 4 < 2 };
  if (d > 1.2) return { ...SEM_ENTRADA, dir: dx > 0.3, esq: dx < -0.3, cima: dz > 0.3, baixo: dz < -0.3 };
  // bate de pouquinho em pouquinho (aperta e solta)
  return { ...SEM_ENTRADA, golpe: k % 6 < 3 };
}

describe('a onda de treino das Ondas', () => {
  it('começa com 2, o terceiro é reforço', () => {
    const s = base();
    expect(ondaDaLista(0).ids).toHaveLength(TREINO.total);
    expect(s.inimigos.filter((i) => i.tipo !== 'boneco')).toHaveLength(TREINO.deComeco);
    expect(s.reforcos).toHaveLength(TREINO.total - TREINO.deComeco);
    expect(maxAtacantes(s)).toBe(1);
  });

  it('um jogador simples vence o treino rápido, com vida sobrando, e o especial enche', () => {
    let s = base();
    let maxVivos = 0;
    let chegouReforco = false;
    let especialCheio = false;
    let k = 0;
    let menorVida = 1;
    for (; k < 120 / DT && s.onda === 0 && !s.fim; k++) {
      s = passoAcao(s, jogador(s, k), DT);
      const vivos = s.inimigos.filter((i) => i.estado !== 'morto' && i.tipo !== 'boneco').length;
      maxVivos = Math.max(maxVivos, vivos);
      if (s.inimigos.some((i) => i.id.includes('-r'))) chegouReforco = true;
      if (s.heroi.animo >= ANIMO_MAX) especialCheio = true;
      if (s.onda === 0) menorVida = Math.min(menorVida, s.heroi.vida / s.heroi.vidaMax);
    }
    expect(s.fim).toBeFalsy();
    expect(s.onda).toBe(1);
    expect(k * DT).toBeLessThan(75);
    expect(menorVida).toBeGreaterThan(0.5);
    expect(maxVivos).toBeLessThanOrEqual(2);
    expect(chegouReforco).toBe(true);
    expect(especialCheio).toBe(true);
  });

  it('a onda de treino só acaba depois do reforço cair', () => {
    let s = base();
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, estado: 'morto' as const, vida: 0 })) };
    for (let k = 0; k < 4 / DT; k++) s = passoAcao(s, SEM_ENTRADA, DT);
    expect(s.onda).toBe(0);
    expect(s.reforcos ?? []).toHaveLength(0);
    expect(s.inimigos.filter((i) => i.estado !== 'morto' && i.tipo !== 'boneco')).toHaveLength(1);
  });

  it('ninguém fica dentro do gladiador (o empurrão leve)', () => {
    let s = base();
    const i0 = s.inimigos[0]!;
    s = { ...s, inimigos: [{ ...i0, x: s.heroi.x + 0.1, z: s.heroi.z }, ...s.inimigos.slice(1)] };
    for (let k = 0; k < 10; k++) s = passoAcao(s, SEM_ENTRADA, DT);
    const i = s.inimigos.find((q) => q.id === i0.id)!;
    expect(Math.hypot(i.x - s.heroi.x, (i.z ?? 0) - (s.heroi.z ?? 0))).toBeGreaterThan(0.6);
  });

  it('bater no ar perto de um inimigo avisa ERROU (só de vez em quando)', () => {
    let s = base();
    const i0 = s.inimigos[0]!;
    // o inimigo a 3 passos, atrás do alcance
    s = { ...s, inimigos: [{ ...i0, x: s.heroi.x + 3, z: s.heroi.z, estadoAte: 99 }], reforcos: [] };
    for (let k = 0; k < 1.5 / DT; k++) s = passoAcao(s, { ...SEM_ENTRADA, golpe: k % 6 < 3 }, DT);
    const errou = s.eventos.filter((ev) => ev.tipo === 'errou' && ev.texto === 'heroi');
    expect(errou.length).toBeGreaterThanOrEqual(1);
    expect(errou.length).toBeLessThanOrEqual(2);
  });
});
