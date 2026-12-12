import { describe, expect, it } from 'vitest';
import { CARTAS, FOLEGO, golpearHeroi, novaLutaHistoria, passoAcao, SEM_ENTRADA, type Entrada, type EstadoAcao } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';
import { escolherVantagem, montarOndas, nivelDasCartas, opcoesDoIntervalo, romano } from '@/game/historia/ondasColiseu';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';
import type { Quem } from '@/game/acao/golpes';

/**
 * O FÔLEGO NO CENTRO DA LUTA e AS CARTAS QUE SOMAM (12/12/2026, o Lucas: "o fôlego tem que ser mais importante,
 * mas não quero que um golpe só já tire todo o fôlego"; "todas as cartas têm que acumular e fazer diferença").
 */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
/** Aperta e solta (um toque). */
const toque = (s: EstadoAcao, k: keyof Entrada, extra: Partial<Entrada> = {}) => rodar(rodar(s, { [k]: true, ...extra }, 0.05), extra, 0.02);
/** Uma luta da história, o inimigo longe e parado (ninguém atrapalha). */
function luta(quem: Quem = 'cassius'): EstadoAcao {
  const s = novaLutaHistoria({ quem, equipe: [quem], inimigos: [INIMIGOS.incinerador!] });
  return { ...s, aderecos: [], heroi: { ...s.heroi, x: 6 }, inimigos: [{ ...s.inimigos[0]!, x: 17, estado: 'atordoado', estadoAte: 9999, vida: 5000, vidaMax: 5000 }] };
}
/** O inimigo tonto bem na frente (para medir o dano). */
const naFrente = (s: EstadoAcao): EstadoAcao => ({ ...s, inimigos: [{ ...s.inimigos[0]!, x: s.heroi.x + 1, estado: 'atordoado', estadoAte: 9999, vida: 5000, vidaMax: 5000 }] });
const save = (): SaveHistoria => ({ ...criarSaveUnica(), teste: true, pecas: 0 });
/** As Ondas no intervalo, já com estas cartas escolhidas. */
function comCartas(ids: string[]): EstadoAcao {
  let s: EstadoAcao = { ...montarOndas(save(), 'cassius', 4), aderecos: [] };
  for (const id of ids) s = escolherVantagem({ ...s, intervalo: { onda: 5, desde: 0 } }, id);
  return s;
}

describe('O fôlego: o que gasta e o que não gasta', () => {
  it('apanhar NÃO gasta fôlego (nem um golpe forte)', () => {
    let s = luta();
    s = { ...s, heroi: { ...s.heroi, folego: 70 } };
    golpearHeroi(s, 30, s.heroi.x + 1, false);
    expect(s.heroi.folego).toBe(70);
    expect(s.heroi.cansado).toBeFalsy();
  });

  it('pular, esquivar e o golpe forte gastam', () => {
    const s = luta();
    expect(toque(s, 'pular').heroi.folego).toBeCloseTo(100 - FOLEGO.pulo, 0);
    expect(toque(s, 'esquiva').heroi.folego).toBeLessThan(100 - 10);
    const forte = rodar(rodar(s, { golpe: true }, 0.45), {}, 0.05);
    expect(forte.heroi.golpe?.momento).toBe('forte');
    expect(forte.heroi.folego).toBeLessThanOrEqual(100 - 18);
  });

  it('pular e esquivar sem parar: o fôlego acaba e ele fica CANSADO', () => {
    let s = luta();
    let cansou = false;
    for (let k = 0; k < 14 && !cansou; k++) {
      s = toque(s, k % 2 ? 'esquiva' : 'pular');
      s = rodar(s, {}, 0.55);
      cansou = !!s.heroi.cansado;
    }
    expect(cansou).toBe(true);
    expect(s.heroi.folego).toBeLessThan(100 * FOLEGO.descansado);
    expect(s.eventos.some((ev) => ev.tipo === 'semfolego')).toBe(true);
  });

  it('cansado: não pula, não esquiva, não dá golpe forte e anda mais devagar', () => {
    const base = luta();
    const s: EstadoAcao = { ...base, heroi: { ...base.heroi, folego: 5, cansado: true, gastouEm: 0 }, t: 5 };
    const pulou = toque(s, 'pular');
    expect(pulou.heroi.vy).toBeLessThanOrEqual(0);
    expect(pulou.heroi.noChao).toBe(true);
    const esq = toque(s, 'esquiva');
    expect(esq.heroi.esquivaAte).toBeLessThanOrEqual(s.t);
    const forte = rodar(rodar(s, { golpe: true }, 0.45), {}, 0.05);
    expect(forte.heroi.golpe).toBeNull();
    const andouCansado = rodar(s, { dir: true }, 0.5).heroi.x - s.heroi.x;
    const andouBem = rodar({ ...s, heroi: { ...s.heroi, cansado: false, folego: 100 } }, { dir: true }, 0.5).heroi.x - s.heroi.x;
    expect(andouCansado).toBeLessThan(andouBem * 0.75);
  });

  it('descansando um instante, o fôlego volta e o cansaço passa (parado volta mais rápido que andando)', () => {
    const base = luta();
    const s: EstadoAcao = { ...base, t: 5, heroi: { ...base.heroi, folego: 0, cansado: true, gastouEm: 5 } };
    const depois = rodar(s, {}, 3);
    expect(depois.heroi.cansado).toBe(false);
    expect(depois.heroi.folego).toBeGreaterThan(60);
    const meio: EstadoAcao = { ...base, t: 5, heroi: { ...base.heroi, folego: 30 } };
    const parado = rodar(meio, {}, 1).heroi.folego;
    const andando = rodar(meio, { dir: true }, 1).heroi.folego;
    expect(parado).toBeGreaterThan(andando);
    expect(andando).toBeGreaterThan(30);
  });

  it('jogando com calma (sequência, uma pausa, sequência) ele quase nunca cansa', () => {
    let s = naFrente(luta());
    let menor = 100;
    for (let k = 0; k < 10; k++) {
      for (let g = 0; g < 3; g++) s = rodar(toque(s, 'golpe'), {}, 0.3);
      s = rodar(s, {}, 0.8);
      menor = Math.min(menor, s.heroi.folego);
      expect(s.heroi.cansado).toBeFalsy();
    }
    expect(menor).toBeGreaterThan(20);
  });

  it('a defesa segura gastando fôlego; sem fôlego, a GUARDA QUEBRA (passa metade)', () => {
    const base = luta();
    let s: EstadoAcao = { ...base, t: 5, heroi: { ...base.heroi, defendendo: true, defesaDesde: 0, dir: 1 } };
    const vida = s.heroi.vida;
    golpearHeroi(s, 20, s.heroi.x + 1, false);
    expect(s.heroi.vida).toBe(vida);
    expect(s.heroi.folego).toBe(100 - FOLEGO.bloqueio);
    s = { ...base, t: 5, heroi: { ...base.heroi, defendendo: true, defesaDesde: 0, dir: 1, folego: 0, cansado: true } };
    golpearHeroi(s, 20, s.heroi.x + 1, false);
    expect(s.heroi.vida).toBeLessThan(vida);
    expect(vida - s.heroi.vida).toBeLessThan(20);
    expect(s.eventos.some((ev) => ev.tipo === 'guarda')).toBe(true);
  });
});

describe('As cartas do intervalo somam e fazem diferença', () => {
  it('BRAÇO FORTE: com 0, 1 e 2 cartas o mesmo golpe tira cada vez mais (+25% cada)', () => {
    const dano = (ids: string[]) => {
      const s = naFrente(comCartas(ids));
      const s1 = rodar(toque({ ...s, heroi: { ...s.heroi, z: 0 }, inimigos: s.inimigos.map((i) => ({ ...i, z: 0 })) }, 'golpe'), {}, 0.3);
      return 5000 - s1.inimigos[0]!.vida;
    };
    const d0 = dano([]);
    const d1 = dano(['forca']);
    const d2 = dano(['forca', 'forca']);
    expect(d0).toBeGreaterThan(0);
    expect(d1 / d0).toBeGreaterThan(1.15);
    expect(d2 / d0).toBeGreaterThan(1.4);
    expect(d2).toBeGreaterThan(d1);
  });

  it('PELE DE BRONZE: 0, 1, 2 cartas, o golpe deles tira cada vez menos (e para em -60%)', () => {
    const levou = (ids: string[]) => {
      const s = comCartas(ids);
      const v = s.heroi.vida;
      golpearHeroi(s, 40, s.heroi.x + 1, false);
      return v - s.heroi.vida;
    };
    const l0 = levou([]);
    const l1 = levou(['defesa']);
    const l2 = levou(['defesa', 'defesa']);
    expect(l1).toBeLessThan(l0);
    expect(l2).toBeLessThan(l1);
    expect(l2 / l0).toBeCloseTo(0.6, 1);
    expect(levou(['defesa', 'defesa', 'defesa']) / l0).toBeCloseTo(CARTAS.defesa(3), 1);
    // no máximo, a carta não aparece mais
    expect(opcoesDoIntervalo(5, ['defesa', 'defesa', 'defesa']).some((v) => v.id === 'defesa')).toBe(false);
  });

  it('CORAÇÃO GRANDE: +25% de vida máxima por carta, e cura isso', () => {
    const v0 = comCartas([]).heroi.vidaMax;
    const c1 = comCartas(['vida']).heroi;
    const c2 = comCartas(['vida', 'vida']).heroi;
    expect(c1.vidaMax).toBe(Math.round(v0 * 1.25));
    expect(c2.vidaMax).toBe(Math.round(v0 * 1.5));
  });

  it('PLATEIA DO SEU LADO: o especial enche +50% mais rápido por carta', () => {
    const ganho = (ids: string[]) => {
      const s0 = naFrente(comCartas(ids));
      const s = { ...s0, heroi: { ...s0.heroi, animo: 0, z: 0 }, inimigos: s0.inimigos.map((i) => ({ ...i, z: 0 })) };
      return rodar(toque(s, 'golpe'), {}, 0.3).heroi.animo;
    };
    const a0 = ganho([]);
    expect(a0).toBeGreaterThan(0);
    expect(ganho(['animo']) / a0).toBeCloseTo(1.5, 1);
    expect(ganho(['animo', 'animo']) / a0).toBeCloseTo(2, 1);
  });

  it('PULMÃO DE FERRO: mais fôlego máximo e ele volta mais rápido', () => {
    expect(comCartas(['folego']).heroi.folegoMax).toBe(135);
    expect(comCartas(['folego', 'folego']).heroi.folegoMax).toBe(170);
    const volta = (ids: string[]) => {
      const s = comCartas(ids);
      return rodar({ ...s, t: 50, heroi: { ...s.heroi, folego: 10, gastouEm: 0 } }, {}, 0.5).heroi.folego - 10;
    };
    expect(volta(['folego'])).toBeGreaterThan(volta([]) * 1.5);
    expect(volta(['folego', 'folego'])).toBeGreaterThan(volta(['folego']));
  });

  it('ÂNIMO DA VITÓRIA: cada um que cai devolve mais vida com mais cartas', () => {
    const cura = (ids: string[]) => {
      const s0 = naFrente(comCartas(ids));
      // um cai; o outro (longe, tonto) segura a onda (sem isso, a cura da onda vencida entraria junto)
      const um = { ...s0.inimigos[0]!, z: 0, vida: 1 };
      const s = { ...s0, heroi: { ...s0.heroi, vida: 20, z: 0 }, inimigos: [um, { ...um, id: 'longe', x: um.x + 12, vida: 500 }] };
      return rodar(toque(s, 'golpe'), {}, 0.3).heroi.vida - 20;
    };
    expect(cura([])).toBe(0);
    expect(cura(['cura'])).toBeGreaterThanOrEqual(6);
    expect(cura(['cura', 'cura'])).toBeGreaterThan(cura(['cura']));
  });

  it('o nível de cada carta (para a tela)', () => {
    expect(nivelDasCartas(['forca', 'vida', 'forca']).map((c) => [c.v.id, c.n])).toEqual([
      ['forca', 2],
      ['vida', 1],
    ]);
    expect(romano(2)).toBe('II');
  });
});
