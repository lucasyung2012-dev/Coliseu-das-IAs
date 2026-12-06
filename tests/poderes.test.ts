import { novaLutaHistoria, passoAcao, SEM_ENTRADA, type Entrada, type EstadoAcao, type Inimigo } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';
import type { Quem } from '@/game/acao/golpes';

/** Os poderes da árvore dentro da luta (29/11/2026). */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
const tocar = (s: EstadoAcao, extra: Partial<Entrada> = {}) => rodar(rodar(s, { golpe: true, ...extra }, 0.05), extra, 0.02);
function luta(quem: Quem, poderes: string[], nivel = poderes.length, inimigo = 'incinerador'): EstadoAcao {
  const s = novaLutaHistoria({ quem, equipe: [quem], inimigos: [INIMIGOS[inimigo]!], arvore: { [quem]: { nivel, poderes } } });
  return { ...s, aderecos: [], heroi: { ...s.heroi, x: 8 } };
}
const alvo = (s: EstadoAcao, f: Partial<Inimigo> = {}): EstadoAcao => ({ ...s, inimigos: [{ ...s.inimigos[0]!, x: 9, estado: 'atordoado', estadoAte: 99, vida: 500, vidaMax: 500, ...f }] });

describe('os poderes da árvore na luta', () => {
  it('cada nível dá vida a mais (nível médio do time)', () => {
    const sem = luta('cassius', [], 0);
    const com = luta('cassius', [], 5);
    expect(com.heroi.vidaMax).toBe(sem.heroi.vidaMax + 30);
  });
  it('cada nível dá dano a mais', () => {
    const fraco = rodar(tocar(alvo(luta('cassius', [], 0))), {}, 0.2);
    const forte = rodar(tocar(alvo(luta('cassius', [], 10))), {}, 0.2);
    expect(500 - forte.inimigos[0]!.vida).toBeGreaterThan(500 - fraco.inimigos[0]!.vida);
  });
  it('Cassius, Ponto Fraco: tonto leva o dobro', () => {
    const sem = rodar(tocar(alvo(luta('cassius', []))), {}, 0.2);
    const com = rodar(tocar(alvo(luta('cassius', ['cassius.livros.3'], 0))), {}, 0.2);
    expect(500 - com.inimigos[0]!.vida).toBeGreaterThan(500 - sem.inimigos[0]!.vida);
  });
  it('Helios, Perfurar: a lança passa pelo escudo do Pretor de frente', () => {
    const base = (p: string[]) => {
      const s = luta('helios', p, 0, 'pretor-de-aco');
      return { ...s, inimigos: [{ ...s.inimigos[0]!, x: 9.2, dir: -1 as const, estado: 'anda' as const, estadoAte: 99, vida: 500, vidaMax: 500 }] };
    };
    const sem = rodar(tocar(base([])), {}, 0.2);
    const com = rodar(tocar(base(['helios.lanca.3'])), {}, 0.2);
    expect(sem.inimigos[0]!.vida).toBe(500);
    expect(com.inimigos[0]!.vida).toBeLessThan(500);
  });
  it('Helios, Passo Leve: a esquiva gasta metade do fôlego', () => {
    const sem = rodar(luta('helios', []), { esquiva: true }, 0.05);
    const com = rodar(luta('helios', ['helios.sombra.1'], 0), { esquiva: true }, 0.05);
    expect(com.heroi.folego).toBeGreaterThan(sem.heroi.folego);
  });
  it('Octavius, Reação em Cadeia: a coisa do cenário quica para o próximo inimigo', () => {
    const base = (p: string[]) => {
      const s = novaLutaHistoria({ quem: 'octavius', equipe: ['octavius'], inimigos: [INIMIGOS.incinerador!, INIMIGOS.incinerador!], lugar: 'porto-docas', arvore: { octavius: { nivel: 0, poderes: p } } });
      return { ...s, heroi: { ...s.heroi, x: 4.5 }, inimigos: s.inimigos.map((i, k) => ({ ...i, x: k ? 11 : 6, vida: 300, vidaMax: 300, estado: 'atordoado' as const, estadoAte: 99 })) };
    };
    const sem = rodar(tocar(base([])), {}, 1.4);
    const com = rodar(tocar(base(['octavius.planos.3'])), {}, 1.4);
    expect(sem.inimigos[1]!.vida).toBe(300);
    expect(com.inimigos[1]!.vida).toBeLessThan(300);
  });
  it('Cassius, Escudo que Devolve: a defesa perfeita devolve o fogo em quem jogou', () => {
    const base = (p: string[]): EstadoAcao => {
      const s = luta('cassius', p, 0);
      return { ...s, heroi: { ...s.heroi, dir: 1 }, inimigos: [{ ...s.inimigos[0]!, x: 16, estado: 'atordoado', estadoAte: 99 }], projeteis: [{ id: 999, tipo: 'fogo', x: 9.4, y: 1.1, vx: -8, vy: 0, dano: 10, de: 'inimigo', resta: 20, acertou: [] }] };
    };
    const sem = rodar(base([]), { defesa: true }, 0.3);
    const com = rodar(base(['cassius.escudo.2']), { defesa: true }, 0.3);
    expect(sem.projeteis.some((p) => p.de === 'heroi')).toBe(false);
    expect(com.projeteis.some((p) => p.de === 'heroi')).toBe(true);
  });
  it('Cassius, Sequência Completa: o 4º golpe da sequência é um giro', () => {
    const quatro = (p: string[]) => {
      let s = alvo(luta('cassius', p, 0), { x: 20 });
      for (const espera of [0.36, 0.36, 0.55]) s = rodar(tocar(s), {}, espera);
      return tocar(s);
    };
    expect(quatro([]).heroi.golpe?.momento).toBe('seq1');
    expect(quatro(['cassius.gladio.1']).heroi.golpe?.momento).toBe('giro');
  });
  it('Octavius, Armadilha: rolar deixa um laço, e quem pisa fica preso', () => {
    let s = rodar(alvo(luta('octavius', ['octavius.planos.2'], 0), { x: 18, estado: 'anda', estadoAte: 99 }), { esquiva: true }, 0.05);
    expect(s.lacos?.length).toBe(1);
    s = { ...s, inimigos: [{ ...s.inimigos[0]!, x: s.lacos![0]!.x }] };
    s = rodar(s, {}, 0.05);
    expect(s.inimigos[0]!.presoAte).toBeGreaterThan(s.t);
    expect(s.lacos?.length).toBe(0);
  });
  it('Helios, Sombra Falsa: a esquiva deixa uma sombra parada', () => {
    expect(rodar(luta('helios', []), { esquiva: true }, 0.05).sombraFalsa).toBeUndefined();
    expect(rodar(luta('helios', ['helios.sombra.2'], 0), { esquiva: true }, 0.05).sombraFalsa).toBeTruthy();
  });
});

describe('as peças caindo na luta (29/11/2026)', () => {
  it('quem cai solta peças; passando perto, elas vêm até você', async () => {
    const { pecasDoFim, pecasDe } = await import('@/game/acao/motor');
    let s = alvo(luta('cassius', [], 0), { vida: 1 });
    s = rodar(tocar(s), {}, 0.1);
    expect(s.inimigos[0]!.estado).toBe('morto');
    const soltas = pecasDe({ ...s.inimigos[0]!, estado: 'anda' });
    expect(soltas).toBeGreaterThan(0);
    // era o ultimo: venceu, e as pecas do chao voaram todas para o gladiador
    expect(s.fim).toBe('vitoria');
    expect(s.pegas).toBe(soltas);
    expect(pecasDoFim(s)).toBe(soltas);
  });
  it('chefão solta muito mais que inimigo comum', async () => {
    const { pecasDe, novoInimigo: novo } = await import('@/game/acao/motor');
    expect(pecasDe(novo('leao', 5, 'l'))).toBeGreaterThan(pecasDe(novo('incinerador', 5, 'i')));
  });
});

describe('cada gladiador mexe no cenário do seu jeito (29/11/2026)', () => {
  const forte = (s: EstadoAcao) => rodar(rodar(s, { golpe: true }, 0.45), {}, 0.6);
  const arena = (quem: Quem, lugar: string, hx: number, ix: number) => {
    const s = novaLutaHistoria({ quem, equipe: [quem], inimigos: [INIMIGOS.incinerador!], lugar });
    return { ...s, heroi: { ...s.heroi, x: hx, dir: 1 as const }, inimigos: s.inimigos.map((i) => ({ ...i, x: ix, vida: 300, vidaMax: 300, estado: 'atordoado' as const, estadoAte: 99 })) };
  };
  it('Cassius: a pancada de escudo empurra a estante para longe', () => {
    const s = forte(arena('cassius', 'biblioteca', 4.6, 12));
    expect(s.eventos.some((ev) => ev.tipo === 'empurrou') || s.aderecos.some((a) => (a.centro ?? 0) > 7)).toBe(true);
  });
  it('Octavius: o arpão fisga o barril e manda no inimigo', () => {
    let s = forte(arena('octavius', 'porto-docas', 3, 9.5));
    s = rodar(s, {}, 1);
    expect(s.inimigos[0]!.vida).toBeLessThan(300);
  });
  it('Helios: o raio de luz acende a lanterna de longe', () => {
    const s = forte(arena('helios', 'telhados-noite', 9, 18));
    expect(s.eventos.some((ev) => ev.tipo === 'acendeu' || ev.tipo === 'clarao')).toBe(true);
  });
});

describe('o fundo mexe na luta e as coisas têm física (29/11/2026)', () => {
  it('Coliseu: o portão do fundo abre e o leão atravessa, pegando quem está no chão (gladiador e inimigo)', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], lugar: 'coliseu-arena' });
    s = { ...s, heroi: { ...s.heroi, x: 8 }, inimigos: s.inimigos.map((i) => ({ ...i, x: 12, vida: 300, vidaMax: 300, estado: 'atordoado' as const, estadoAte: 99 })), fundo: { proximo: 0 } };
    s = rodar(s, {}, 0.1);
    expect(s.fundo?.atual?.tipo).toBe('corredor');
    s = rodar(s, {}, 4);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
    expect(s.inimigos[0]!.vida).toBeLessThan(300);
  });
  it('quem pula o leão não leva', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], lugar: 'coliseu-arena' });
    s = { ...s, heroi: { ...s.heroi, x: 4 }, inimigos: s.inimigos.map((i) => ({ ...i, x: 18, estado: 'atordoado' as const, estadoAte: 99 })), fundo: { proximo: 0 } };
    s = rodar(s, {}, 0.1);
    const c = s.fundo!.atual!.corredor!;
    // espera o leão chegar perto e pula na hora
    for (let k = 0; k < 400 && Math.abs((s.fundo?.atual?.corredor?.x ?? 99) - s.heroi.x) > 2.8 && s.fundo?.atual; k++) s = rodar(s, {}, 1 / 60);
    void c;
    s = rodar(s, { pular: true }, 0.6);
    expect(s.heroi.vida).toBe(s.heroi.vidaMax);
  });
  it('no treino o fundo não atrapalha', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], lugar: 'coliseu-arena', treino: true });
    s = { ...s, fundo: { proximo: 0 } };
    s = rodar(s, {}, 0.5);
    expect(s.fundo?.atual).toBeUndefined();
  });
});
