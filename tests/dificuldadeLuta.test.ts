import { beforeEach, describe, expect, it } from 'vitest';
import { CHAVE_DIFICULDADE_LUTA, DIFICULDADES, dificuldadeLuta, escolherDificuldadeLuta, ofereceuFacil, perdeuLuta, venceuLuta, contaRecorde } from '@/game/acao/dificuldade';
import { golpearHeroi, novaLutaAcao, novoInimigo, passoAcao, SEM_ENTRADA, type EstadoAcao } from '@/game/acao/motor';
import { guardarOndas, montarOndas, premioDasOndas } from '@/game/historia/ondasColiseu';
import { criarSaveUnica } from '@/game/historia/saves';

/** A DIFICULDADE DAS LUTAS (21/12/2026): FÁCIL, NORMAL e DIFÍCIL, nas Configurações. */
const DT = 1 / 60;
const passo = (s: EstadoAcao) => passoAcao(s, SEM_ENTRADA, DT);
const comDif = (s: EstadoAcao, d: 'facil' | 'normal' | 'dificil'): EstadoAcao => ({ ...s, dificuldade: d });

describe('a dificuldade das lutas', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    escolherDificuldadeLuta('normal');
  });

  it('os multiplicadores: FÁCIL ~70% e avisos 30% mais longos; DIFÍCIL ~125% e avisos mais curtos', () => {
    expect(DIFICULDADES.normal).toEqual({ vida: 1, dano: 1, aviso: 1, janela: 1 });
    expect(DIFICULDADES.facil.vida).toBeCloseTo(0.7);
    expect(DIFICULDADES.facil.dano).toBeCloseTo(0.7);
    expect(DIFICULDADES.facil.aviso).toBeCloseTo(1.3);
    expect(DIFICULDADES.facil.janela).toBeGreaterThan(1);
    expect(DIFICULDADES.dificil.vida).toBeCloseTo(1.25);
    expect(DIFICULDADES.dificil.dano).toBeCloseTo(1.25);
    expect(DIFICULDADES.dificil.aviso).toBeLessThan(1);
    expect(DIFICULDADES.dificil.janela).toBeLessThan(1);
  });

  it('a vida dos inimigos muda uma vez só (o boneco não), e quem chega depois também', () => {
    const base = novaLutaAcao('cassius', 'chefe', 'leao');
    const vida0 = base.inimigos[0]!.vidaMax;
    let f = passo(comDif(base, 'facil'));
    expect(f.inimigos[0]!.vidaMax).toBe(Math.round(vida0 * 0.7));
    f = passo(passo(f));
    expect(f.inimigos[0]!.vidaMax).toBe(Math.round(vida0 * 0.7));
    expect(passo(comDif(base, 'dificil')).inimigos[0]!.vidaMax).toBe(Math.round(vida0 * 1.25));
    expect(passo(comDif(base, 'normal')).inimigos[0]!.vidaMax).toBe(vida0);
    expect(passo(base).inimigos[0]!.vidaMax).toBe(vida0);
    const treino = novaLutaAcao('cassius');
    const boneco = passo(comDif(treino, 'facil')).inimigos.find((i) => i.tipo === 'boneco')!;
    expect(boneco.vidaMax).toBe(treino.inimigos.find((i) => i.tipo === 'boneco')!.vidaMax);
    // um reforço que chega no meio da luta
    let s = comDif(treino, 'facil');
    s = passo(s);
    s = { ...s, inimigos: [...s.inimigos, { ...novoInimigo('rato', 15, 'novo'), vida: 30, vidaMax: 30 }] };
    s = passo(s);
    expect(s.inimigos.find((i) => i.id === 'novo')!.vidaMax).toBe(21);
  });

  it('o dano no gladiador: FÁCIL menos, DIFÍCIL mais', () => {
    const tira = (d: 'facil' | 'normal' | 'dificil') => {
      const s = comDif({ ...novaLutaAcao('octavius'), inimigos: [] }, d);
      const antes = s.heroi.vida;
      golpearHeroi(s, 20, s.heroi.x + 1, false);
      return antes - s.heroi.vida;
    };
    expect(tira('facil')).toBeCloseTo(tira('normal') * 0.7, 0);
    expect(tira('dificil')).toBeCloseTo(tira('normal') * 1.25, 0);
  });

  it('o aviso dos ataques dura mais no FÁCIL e menos no DIFÍCIL (Leão, garra)', () => {
    const aviso = (d: 'facil' | 'normal' | 'dificil') => {
      let s = comDif(novaLutaAcao('cassius', 'chefe', 'leao'), d);
      s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, estadoAte: 0, x: s.heroi.x + 2 })) };
      s = passo(s);
      const l = s.inimigos[0]!;
      expect(l.estado).toBe('aviso');
      return l.estadoAte - s.t;
    };
    expect(aviso('facil')).toBeCloseTo(aviso('normal') * 1.3, 2);
    expect(aviso('dificil')).toBeCloseTo(aviso('normal') * 0.8, 2);
  });

  it('os desenhos no chão das Ondas também avisam mais no FÁCIL', () => {
    const save = { ...criarSaveUnica(), teste: true };
    const primeiroAviso = (d: 'facil' | 'normal') => {
      let s = comDif({ ...montarOndas(save, 'cassius', 3), proximaOndaEm: null }, d);
      for (let k = 0; k < 60 * 30; k++) {
        s = passo(s);
        const i = s.inimigos.find((x) => x.areas?.some((a) => a.desde >= s.t - 1e-9));
        if (i) {
          const a = i.areas!.find((x) => x.desde >= s.t - 1e-9)!;
          return { id: i.id, dura: a.em - a.desde };
        }
      }
      return null;
    };
    const n = primeiroAviso('normal');
    const f = primeiroAviso('facil');
    expect(n).not.toBeNull();
    expect(f).not.toBeNull();
    expect(f!.dura).toBeGreaterThan(n!.dura * 1.2);
  });

  it('a janela da defesa perfeita: maior no FÁCIL, menor no DIFÍCIL', () => {
    const perfeita = (d: 'facil' | 'normal' | 'dificil', antes: number) => {
      const s0 = comDif({ ...novaLutaAcao('helios'), inimigos: [] }, d);
      const s: EstadoAcao = { ...s0, t: 5, heroi: { ...s0.heroi, defendendo: true, defesaDesde: 5 - antes, dir: 1 } };
      golpearHeroi(s, 10, s.heroi.x + 1, false);
      return s.eventos.some((ev) => ev.tipo === 'perfeito');
    };
    expect(perfeita('normal', 0.17)).toBe(true);
    expect(perfeita('normal', 0.21)).toBe(false);
    expect(perfeita('facil', 0.21)).toBe(true);
    expect(perfeita('dificil', 0.17)).toBe(false);
  });

  it('a escolha fica no localStorage (chave própria), começa no NORMAL e não entra no save', () => {
    expect(dificuldadeLuta()).toBe('normal');
    escolherDificuldadeLuta('dificil');
    expect(localStorage.getItem(CHAVE_DIFICULDADE_LUTA)).toBe('dificil');
    expect(dificuldadeLuta()).toBe('dificil');
    expect(JSON.stringify(criarSaveUnica())).not.toContain('dificil');
  });

  it('FICOU DIFÍCIL?: depois de 3 derrotas seguidas na mesma luta, oferece o FÁCIL uma vez só', () => {
    expect(perdeuLuta('historia::leao')).toBe(false);
    expect(perdeuLuta('historia::leao')).toBe(false);
    venceuLuta('historia::leao');
    expect(perdeuLuta('historia::leao')).toBe(false);
    expect(perdeuLuta('historia::leao')).toBe(false);
    expect(perdeuLuta('historia::leao')).toBe(true);
    ofereceuFacil('historia::leao');
    expect(perdeuLuta('historia::leao')).toBe(false);
    // outra luta conta separado; no FÁCIL não oferece
    escolherDificuldadeLuta('facil');
    for (let k = 0; k < 4; k++) expect(perdeuLuta('historia::fornalha')).toBe(false);
  });

  it('o recorde das Ondas só conta no NORMAL e no DIFÍCIL', () => {
    expect(contaRecorde('facil')).toBe(false);
    expect(contaRecorde('normal')).toBe(true);
    expect(contaRecorde('dificil')).toBe(true);
    const save = { ...criarSaveUnica(), ondas: { recorde: 3, dia: 'x' } };
    const p = premioDasOndas(save, 7, '2026-12-21', false);
    expect(p.recordeNovo).toBe(false);
    expect(p.doRecorde).toBe(0);
    expect(p.semRecorde).toBe(true);
    expect(guardarOndas(save, 7, '2026-12-21', false).ondas?.recorde).toBe(3);
    expect(guardarOndas(save, 7, '2026-12-21').ondas?.recorde).toBe(7);
  });
});
