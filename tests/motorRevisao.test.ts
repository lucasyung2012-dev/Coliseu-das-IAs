import { describe, expect, it } from 'vitest';
import { golpearHeroi, novaLutaHistoria, passoAcao, SEM_ENTRADA, type EstadoAcao, type Inimigo } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';
import { montarOndas, ondaDaLista, ONDAS_NA_FILA } from '@/game/historia/ondasColiseu';
import { criarSaveUnica } from '@/game/historia/saves';

/**
 * REVISÃO DO MOTOR DA LUTA (20/12/2026): bugs achados lendo o código (e rodando lutas com teclas aleatórias).
 * Cada teste aqui falhava antes da correção.
 */
const DT = 1 / 30;
const save = () => ({ ...criarSaveUnica(), teste: true, pecas: 0 });
const ondaDe = (id: string) => {
  for (let n = 0; n < ONDAS_NA_FILA; n++) if (ondaDaLista(n).ids.includes(id)) return n;
  return 1;
};

describe('revisão do motor: quem cai fica caído', () => {
  it('a muralha devolve o golpe de área e derruba quem bateu: ele não levanta com vida 0 (a onda acaba)', () => {
    const id = 'morcego-mecanico';
    const s0 = montarOndas(save(), 'cassius', ondaDe(id));
    const h = s0.heroi;
    const um = s0.inimigos.find((i) => i.id.startsWith(`onda-${id}-`))!;
    // ele está no meio do próprio golpe: o círculo cai agora em cima do gladiador
    const atacando: Inimigo = { ...um, x: h.x + 1.5, z: h.z, vida: 1, estado: 'aviso', golpe: 'proprio', acertou: false, estadoAte: s0.t, areas: [{ forma: 'circulo', x: h.x, z: h.z ?? 0, r: 1.5, desde: s0.t - 1, em: s0.t, fx: 'pedra' }] };
    // o gladiador está dentro da roda de livros
    let s: EstadoAcao = { ...s0, inimigos: [atacando], heroi: { ...h, muralhaAte: 99, muralhaX: h.x, muralhaZ: h.z } };
    s = passoAcao(s, SEM_ENTRADA, DT);
    const ele = s.inimigos.find((i) => i.id === atacando.id);
    // ou ele caiu de vez, ou a próxima onda já está a caminho; nunca de pé com vida 0
    if (ele) {
      expect(ele.vida).toBeLessThanOrEqual(0);
      expect(ele.estado).toBe('morto');
    }
    expect(s.proximaOndaEm).not.toBeNull();
  });
});

describe('revisão do motor: o treino nunca perde', () => {
  it('defendendo fogo com o escudo (passa 25%), com 1 de vida, o treino não acaba em derrota', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS['incinerador']!], treino: true, lugar: 'coliseu-arena' });
    s = { ...s, t: 5, heroi: { ...s.heroi, vida: 1, defendendo: true, defesaDesde: 0, dir: 1, folego: 100 } };
    golpearHeroi(s, 40, s.heroi.x + 1, true);
    expect(s.fim).toBeNull();
    expect(s.heroi.vida).toBe(1);
  });
  it('defendendo um soco com o espelho (passa metade), com 1 de vida, o treino não acaba em derrota', () => {
    let s = novaLutaHistoria({ quem: 'helios', equipe: ['helios'], inimigos: [INIMIGOS['incinerador']!], treino: true, lugar: 'coliseu-arena' });
    s = { ...s, t: 5, heroi: { ...s.heroi, vida: 1, defendendo: true, defesaDesde: 0, dir: 1, folego: 100 } };
    golpearHeroi(s, 40, s.heroi.x + 1, false);
    expect(s.fim).toBeNull();
    expect(s.heroi.vida).toBe(1);
  });
});

describe('revisão das Ondas: o intervalo e a troca de onda', () => {
  /** Todos caíram e a arena está no intervalo (as cartas na tela, o gladiador parado). */
  const noIntervalo = (): EstadoAcao => {
    const s0 = montarOndas(save(), 'cassius', 4);
    return { ...s0, t: 30, onda: 5, inimigos: s0.inimigos.map((i) => ({ ...i, vida: 0, estado: 'morto' as const })), intervalo: { onda: 5, desde: 29 }, proximaOndaEm: Number.POSITIVE_INFINITY };
  };
  it('no intervalo (escolhendo a carta, sem poder andar) o fogo que ficou no chão não queima o gladiador', () => {
    const s0 = noIntervalo();
    const h = s0.heroi;
    let s: EstadoAcao = { ...s0, chamas: [{ x: h.x, z: h.z, desde: 29, ate: 36 }] };
    for (let k = 0; k < 3 / DT; k++) s = passoAcao(s, SEM_ENTRADA, DT);
    expect(s.heroi.vida).toBe(h.vida);
    expect(s.fim).toBeNull();
  });
  it('no intervalo o tiro que ainda voava não acerta o gladiador parado', () => {
    const s0 = noIntervalo();
    const h = s0.heroi;
    let s: EstadoAcao = { ...s0, projeteis: [{ id: 999, tipo: 'tiro', x: h.x - 3, y: 1, z: h.z, vx: 8, vz: 0, vy: 0, dano: 30, de: 'inimigo', resta: 20, acertou: [] }] };
    for (let k = 0; k < 2 / DT; k++) s = passoAcao(s, SEM_ENTRADA, DT);
    expect(s.heroi.vida).toBe(h.vida);
  });
  it('a pedra do fundo que estava avisando quando a onda acabou não cai sem aviso na onda seguinte', () => {
    const s0 = montarOndas(save(), 'cassius', 2);
    const h = s0.heroi;
    // a onda acabou com uma chuva de pedras ainda no aviso, e a próxima onda está chegando
    let s: EstadoAcao = {
      ...s0,
      t: 40,
      inimigos: s0.inimigos.map((i) => ({ ...i, vida: 0, estado: 'morto' as const })),
      proximaOndaEm: 40.01,
      fundo: { proximo: 0, atual: { tipo: 'chuva', forma: 'pedra', texto: '', dano: 14, em: 39, alvos: [h.x], alvosZ: [h.z ?? 0] } },
    };
    s = passoAcao(s, SEM_ENTRADA, DT);
    expect(s.inimigos.some((i) => i.estado !== 'morto')).toBe(true);
    expect(s.fundo?.atual).toBeUndefined();
  });
});

describe('revisão das Ondas: quem nasce de outro nasce no lugar dele', () => {
  it('o Gladiador de Sucata desmonta em pedaços onde ele caiu (não no meio da arena)', () => {
    const id = 'gladiador-de-sucata';
    const s0 = montarOndas(save(), 'cassius', ondaDe(id));
    const um = s0.inimigos.find((i) => i.id.startsWith(`onda-${id}-`))!;
    const h = { ...s0.heroi, x: 14, z: 9, dir: 1 as const, fx: 1, fz: 0 };
    // ele está tonto bem na frente do gladiador, com 1 de vida, longe do meio da arena (z 9; o meio é 18)
    let s: EstadoAcao = { ...s0, heroi: h, inimigos: [{ ...um, x: 15.2, z: 9, vida: 1, estado: 'atordoado', estadoAte: 99 }] };
    s = passoAcao(s, { ...SEM_ENTRADA, golpe: true }, DT);
    for (let k = 0; k < 20; k++) s = passoAcao(s, SEM_ENTRADA, DT);
    const pedacos = s.inimigos.filter((i) => i.id.startsWith('pedaco-'));
    expect(pedacos.length).toBe(2);
    for (const p of pedacos) expect(Math.abs((p.z ?? 0) - 9)).toBeLessThan(3);
  });
});

describe('revisão das Ondas: montar a partir de qualquer onda', () => {
  it('pedir uma onda além da fila (ou um número quebrado) não quebra: começa na última da fila', () => {
    expect(montarOndas(save(), 'cassius', ONDAS_NA_FILA + 50).onda).toBe(ONDAS_NA_FILA - 1);
    expect(montarOndas(save(), 'cassius', -3).onda).toBe(0);
    expect(montarOndas(save(), 'cassius', 2.7).onda).toBe(2);
  });
});
