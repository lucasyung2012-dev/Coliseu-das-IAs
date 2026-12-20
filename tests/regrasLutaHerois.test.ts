import { describe, expect, it } from 'vitest';
import { ANIMO_GANHO, ANIMO_MAX, golpearHeroi, novaLutaHistoria, passoAcao, SEM_ENTRADA, TROCA_RECARGA, type Entrada, type EstadoAcao } from '@/game/acao/motor';
import { GLADIADORES_ACAO, ordemDaSequencia, type Quem } from '@/game/acao/golpes';
import { INIMIGOS } from '@/game/historia/inimigos';

/**
 * AS REGRAS DEPOIS DOS JOGADORES DE TESTE (20/12/2026): o Ânimo enche numa luta boa (e avisa quando falta),
 * cada gladiador tem o seu jeito (Cassius o muro, Octavius a rede, Helios a luz) e a troca avisa a recarga.
 */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
const toque = (s: EstadoAcao, k: keyof Entrada) => rodar(rodar(s, { [k]: true }, 0.05), {}, 0.02);
function luta(quem: Quem = 'cassius', equipe: Quem[] = [quem]): EstadoAcao {
  const s = novaLutaHistoria({ quem, equipe, inimigos: [INIMIGOS.incinerador!] });
  return { ...s, aderecos: [], heroi: { ...s.heroi, x: 6, dir: 1 }, inimigos: [{ ...s.inimigos[0]!, x: 17, estado: 'atordoado', estadoAte: 9999, vida: 5000, vidaMax: 5000 }] };
}
const naFrente = (s: EstadoAcao, dx = 1): EstadoAcao => ({ ...s, inimigos: [{ ...s.inimigos[0]!, x: s.heroi.x + dx, estado: 'atordoado', estadoAte: 9999, vida: 5000, vidaMax: 5000 }] });

describe('O Ânimo (o especial)', () => {
  it('acertar, defender, esquivar e apanhar enchem', () => {
    let s = naFrente(luta());
    s = toque(s, 'golpe');
    s = rodar(s, {}, 0.3);
    expect(s.heroi.animo).toBe(ANIMO_GANHO.acerto);
    const a = luta();
    golpearHeroi(a, 10, a.heroi.x + 1, false);
    expect(a.heroi.animo).toBe(ANIMO_GANHO.apanhou);
  });
  it('a conta dá um especial a cada 30-45 s de luta boa (contas por segundo de uma luta boa)', () => {
    // uma luta boa contra chefe em 35 s: ~12 acertos, 2 defesas perfeitas, 3 bloqueios, 2 esquivas, 2 pancadas levadas
    const soma = 12 * ANIMO_GANHO.acerto + 2 * ANIMO_GANHO.perfeita + 3 * ANIMO_GANHO.bloqueio + 2 * ANIMO_GANHO.esquiva + 2 * ANIMO_GANHO.apanhou;
    expect(soma).toBeGreaterThanOrEqual(ANIMO_MAX);
    expect(soma).toBeLessThan(ANIMO_MAX * 1.6);
  });
  it('a defesa perfeita enche bem mais que o bloqueio comum', () => {
    expect(ANIMO_GANHO.perfeita).toBeGreaterThan(ANIMO_GANHO.bloqueio * 2);
  });
  it('apertar o especial sem o Ânimo cheio avisa quanto tem (e não gasta)', () => {
    let s = luta();
    s = { ...s, heroi: { ...s.heroi, animo: 40 } };
    s = rodar(s, { especial: true }, 0.05);
    const ev = s.eventos.find((e) => e.tipo === 'semanimo');
    expect(ev?.texto).toBe('ÂNIMO: 40%');
    expect(s.heroi.animo).toBe(40);
    expect(s.eventos.some((e) => e.tipo === 'especial')).toBe(false);
  });
  it('com o Ânimo cheio, o especial sai e zera a barra', () => {
    let s = luta();
    s = { ...s, heroi: { ...s.heroi, animo: ANIMO_MAX } };
    s = rodar(s, { especial: true }, 0.05);
    expect(s.eventos.some((e) => e.tipo === 'especial')).toBe(true);
    expect(s.eventos.some((e) => e.tipo === 'semanimo')).toBe(false);
  });
});

describe('Cada gladiador com o seu jeito', () => {
  const C = GLADIADORES_ACAO.cassius;
  const O = GLADIADORES_ACAO.octavius;
  const H = GLADIADORES_ACAO.helios;
  it('Cassius é o mais lento, o mais forte e o que aguenta mais', () => {
    expect(C.velocidade).toBeLessThan(O.velocidade);
    expect(C.velocidade).toBeLessThan(H.velocidade);
    expect(C.golpes.seq3.dano).toBeGreaterThan(O.golpes.seq3.dano);
    expect(C.golpes.seq3.dano).toBeGreaterThan(H.golpes.seq3.dano);
    expect(C.fragil).toBeLessThan(O.fragil);
    expect(C.fragil).toBeLessThan(H.fragil);
  });
  it('Octavius bate mais longe de perto e tem pulo duplo', () => {
    expect(O.golpes.seq1.alcance).toBeGreaterThan(C.golpes.seq1.alcance);
    expect(O.golpes.seq1.alcance).toBeGreaterThan(H.golpes.seq1.alcance);
    expect(O.puloDuplo).toBe(true);
  });
  it('Helios é o mais rápido, com combo de 5 e o último cega', () => {
    expect(H.velocidade).toBeGreaterThan(O.velocidade);
    expect(ordemDaSequencia(H)).toHaveLength(5);
    expect(ordemDaSequencia(C)).toHaveLength(3);
    expect(H.golpes.seq3.cega).toBeGreaterThan(0);
  });
  it('Helios: a sequência faz 5 golpes antes de voltar ao primeiro', () => {
    let s = naFrente(luta('helios'));
    const vistos: string[] = [];
    for (let k = 0; k < 6; k++) {
      s = toque(s, 'golpe');
      vistos.push(s.heroi.golpe?.momento ?? '');
      // a parada do acerto (hit-stop) segura o relógio um instante: espera o golpe acabar
      s = rodar(s, {}, k === 4 ? 1.1 : 0.7);
    }
    expect(vistos).toEqual(['seq1', 'seq2', 'seq1', 'seq2', 'seq3', 'seq1']);
    expect(s.inimigos[0]!.cego).toBeGreaterThan(0);
  });
  it('Cassius: a defesa perfeita é mais fácil (janela maior)', () => {
    expect(C.janelaPerfeita ?? 1).toBeGreaterThan(1);
    // defendeu 0,22 s antes do golpe: o Octavius/Helios não pegam, o Cassius pega
    const s = luta('cassius');
    const a = rodar(s, { defesa: true }, 0.22);
    golpearHeroi(a, 20, a.heroi.x + 1, false);
    expect(a.heroi.perfeitaEm).toBe(a.t);
    const h = luta('helios');
    const b = rodar(h, { defesa: true }, 0.22);
    golpearHeroi(b, 20, b.heroi.x + 1, false);
    expect(b.heroi.perfeitaEm).toBeUndefined();
  });
  it('Cassius: o contra-ataque depois da defesa perfeita vira CONTRA PESADO (mais dano)', () => {
    let s = luta('cassius');
    s = rodar(s, { defesa: true }, 0.05);
    golpearHeroi(s, 20, s.heroi.x + 1, false);
    s = rodar(s, {}, 0.02);
    s = naFrente(s);
    s = toque(s, 'golpe');
    expect(s.heroi.golpe?.momento).toBe('devolver');
    s = rodar(s, {}, 0.3);
    const tirou = 5000 - s.inimigos[0]!.vida;
    expect(tirou).toBeGreaterThanOrEqual(Math.floor(C.golpes.devolver.dano * (C.contraForte ?? 1)));
  });
  it('Octavius: quem está preso na rede leva mais dano', () => {
    const a = naFrente(luta('octavius'));
    const b = naFrente(luta('octavius'));
    b.inimigos[0]!.presoAte = 99;
    const da = 5000 - rodar(toque(a, 'golpe'), {}, 0.3).inimigos[0]!.vida;
    const db = 5000 - rodar(toque(b, 'golpe'), {}, 0.3).inimigos[0]!.vida;
    expect(db).toBeGreaterThan(da);
  });
});

describe('A troca de gladiador', () => {
  it('o número é sempre o mesmo gladiador: trocar para Helios e depois para Cassius', () => {
    let s = luta('octavius', ['cassius', 'octavius', 'helios']);
    s = rodar(s, { troca: 'helios' }, 0.05);
    expect(s.heroi.quem).toBe('helios');
    s = rodar(s, {}, TROCA_RECARGA);
    s = rodar(s, { troca: 'cassius' }, 0.05);
    expect(s.heroi.quem).toBe('cassius');
  });
  it('apertar antes da recarga avisa quanto falta', () => {
    let s = luta('cassius', ['cassius', 'octavius', 'helios']);
    s = rodar(s, { troca: 'helios' }, 0.05);
    s = rodar(s, {}, 1);
    s = rodar(s, { troca: 'octavius' }, 0.05);
    expect(s.heroi.quem).toBe('helios');
    expect(s.eventos.find((e) => e.tipo === 'espera')?.texto).toMatch(/^TROCA EM \ds$/);
  });
});
