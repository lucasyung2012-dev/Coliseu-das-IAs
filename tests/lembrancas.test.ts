import { comLembranca, lembrancasDoSave } from '@/game/historia/lembrancas';
import { livre } from '@/game/historia/mundo';
import { MAPAS, mundoDoExplorar, PISTAS } from '@/game/historia/mundos';
import { CAPITULOS, type Cena } from '@/game/historia/roteiro';
import { guardarQuedas, type SaveHistoria } from '@/game/historia/saves';

/** As falas que lembram e as pistas no cenário (29/11/2026). */
const save = (extra: Partial<SaveHistoria> = {}): SaveHistoria => ({ id: 't', gladiador: 'claude', capitulo: 4, cena: 0, concluidos: [], criadoEm: '', atualizadoEm: '', unica: true, ...extra });
const conversa = (quem: string[]): Cena => ({ tipo: 'conversa', id: 'c', lugar: 'ludus-patio', falas: quem.map((q, k) => ({ quem: q as 'brutus', texto: `fala ${k}` })) }) as Cena;

describe('as falas que lembram', () => {
  it('o Brutus lembra das quedas, logo depois da primeira fala', () => {
    const r = comLembranca(save({ quedas: { 'rato-rei': 3 } }), conversa(['brutus', 'cassius', 'brutus']), 'cassius');
    expect(r.id).toBe('queda:rato-rei');
    if (r.cena.tipo !== 'conversa') throw new Error('não é conversa');
    expect(r.cena.falas).toHaveLength(4);
    expect(r.cena.falas[1]!.quem).toBe('brutus');
    expect(r.cena.falas[1]!.texto).toContain('3 vezes');
  });
  it('cada lembrança aparece uma vez só', () => {
    const s = save({ quedas: { 'rato-rei': 3 }, lembrou: ['queda:rato-rei'] });
    expect(comLembranca(s, conversa(['brutus', 'cassius']), 'cassius').id).toBeUndefined();
  });
  it('sem o Brutus, quem lembra é um companheiro que está na conversa', () => {
    const r = comLembranca(save({ vestidas: { cassius: 'fornalha' } }), conversa(['cassius', 'helios']), 'cassius');
    if (r.cena.tipo !== 'conversa') throw new Error('não é conversa');
    expect(r.cena.falas[1]!.quem).toBe('helios');
    expect(r.cena.falas[1]!.texto).toContain('ombreira');
  });
  it('antes do Encontro e fora da história única, ninguém lembra', () => {
    expect(comLembranca(save({ capitulo: 2, quedas: { x: 5 } }), conversa(['brutus', 'cassius'])).id).toBeUndefined();
    expect(comLembranca(save({ unica: false, quedas: { x: 5 } }), conversa(['brutus', 'cassius'])).id).toBeUndefined();
  });
  it('a nota alta e a nota baixa viram lembranças diferentes', () => {
    const ids = lembrancasDoSave(save({ notas: { 'rato-rei': 7, fornalha: 1, leao: 4 } })).map((l) => l.id);
    expect(ids).toEqual(expect.arrayContaining(['nota-alta:rato-rei', 'nota-baixa:fornalha']));
    expect(ids.some((i) => i.includes('leao'))).toBe(false);
  });
  it('as quedas guardam o pior dia', () => {
    let s = guardarQuedas(save(), 'x', 2);
    s = guardarQuedas(s, 'x', 1);
    expect(s.quedas?.x).toBe(2);
  });
});

describe('as pistas no cenário', () => {
  it('cada pista fica num chão livre, sem cair em cima do olho pintado nem do começo', () => {
    for (const id of Object.keys(PISTAS)) {
      const cena = [...CAPITULOS.claude, ...CAPITULOS.chatgpt, ...CAPITULOS.gemini].flatMap((c) => c.cenas).find((c) => c.id === id);
      if (!cena || cena.tipo !== 'explorar' || !cena.mapa) throw new Error(`sem cena de mapa ${id}`);
      const mm = mundoDoExplorar(cena, MAPAS[cena.mapa]!);
      const pista = mm.coisas.find((c) => c.id === `pista-${id}`);
      expect(pista, id).toBeDefined();
      expect(livre(mm, pista!.x + 0.5, pista!.y + 0.8), id).toBe(true);
      expect(Math.abs(pista!.x - mm.inicio[0]) + Math.abs(pista!.y - mm.inicio[1]), id).toBeGreaterThan(2);
    }
  });
});
