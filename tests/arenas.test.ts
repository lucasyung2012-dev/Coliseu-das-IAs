import { arenaDe, chaoNos } from '@/game/acao/arenas';
import { chaoEm, novaLutaAcao, novaLutaHistoria, passoAcao, SEM_ENTRADA, type Entrada, type EstadoAcao } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';

/** A arena de cada luta (29/11/2026): largura diferente e degraus no chão. */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
/** Uma luta sem inimigos perto, com o herói em x. */
function sozinho(id: string, x: number): EstadoAcao {
  const s = novaLutaAcao('cassius', 'chefe', id);
  return { ...s, heroi: { ...s.heroi, x }, inimigos: s.inimigos.map((i) => ({ ...i, x: s.largura! - 0.8, estado: 'atordoado' as const, estadoAte: 999 })) };
}

describe('a arena de cada luta', () => {
  it('cada chefão tem a sua largura (o túnel é apertado, o Coliseu é grande)', () => {
    expect(novaLutaAcao('cassius', 'chefe', 'arquivista').largura).toBe(16);
    expect(novaLutaAcao('cassius', 'chefe', 'leao').largura).toBe(24);
    expect(novaLutaAcao('cassius', 'chefe', 'guardiao-aqueduto').largura).toBe(26);
  });
  it('as coisas do cenário e o chefão vão junto, proporcionais, e as grades ficam coladas nas paredes', () => {
    const s = novaLutaAcao('cassius', 'chefe', 'leao');
    const grades = s.aderecos.filter((a) => a.def.desenho === 'grade').map((a) => a.x).sort((a, b) => a - b);
    expect(grades[0]).toBeCloseTo(1.4);
    expect(grades[1]).toBeCloseTo(24 - 1.4);
    expect(s.inimigos[0]!.x).toBeCloseTo(15 * 1.2);
  });
  it('a luta da história usa a arena do chefão', () => {
    const s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS['leao-mecanico']!], lugar: 'coliseu-arena' });
    expect(s.largura).toBe(24);
  });
  it('o chão de cada ponto: mais alto em cima do degrau', () => {
    const a = arenaDe('pretor-de-aco', 'forum');
    expect(chaoNos(a.degraus, 5)).toBe(0);
    expect(chaoNos(a.degraus, 20)).toBeGreaterThan(0.5);
  });
});

describe('os degraus do chão', () => {
  it('andando, o degrau alto é uma parede (só sobe pulando)', () => {
    // a tribuna do Pretor começa em 18,4 e tem 0,75 de altura
    let s = sozinho('pretor-de-aco', 16.5);
    s = rodar(s, { dir: true }, 1.2);
    expect(s.heroi.x).toBeLessThan(18.4);
  });
  it('pulando, ele sobe no degrau e fica em cima', () => {
    let s = sozinho('pretor-de-aco', 17.4);
    s = rodar(s, { dir: true, pular: true }, 0.05);
    s = rodar(s, { dir: true }, 0.8);
    expect(s.heroi.x).toBeGreaterThan(18.4);
    s = rodar(s, {}, 0.8);
    expect(chaoEm(s, s.heroi.x)).toBeGreaterThan(0.5);
    expect(s.heroi.noChao).toBe(true);
    expect(s.heroi.y).toBe(0);
  });
  it('descer é só andar: ele cai do degrau e pousa na areia', () => {
    let s = sozinho('pretor-de-aco', 19);
    s = rodar(s, { esq: true }, 0.9);
    expect(s.heroi.x).toBeLessThan(18.4);
    s = rodar(s, {}, 0.6);
    expect(s.heroi.noChao).toBe(true);
    expect(chaoEm(s, s.heroi.x)).toBe(0);
  });
});
