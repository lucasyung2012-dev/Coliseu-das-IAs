import { juntarProgresso, progressoInicial, validarProgresso, type Progresso } from '@/game/progresso';
import { avancarSave, criarSave, type SaveHistoria } from '@/game/historia/saves';

const base = () => ({ ...progressoInicial() }) as unknown as Record<string, unknown>;

describe('save da História estragado não derruba o jogo', () => {
  it('tira da lista o que não é save (null, número, sem id) e completa o que falta', () => {
    const bom = criarSave('claude', new Date('2026-12-01T10:00:00Z'));
    const semDatas = { id: 'h-velho', gladiador: 'chatgpt', capitulo: 2, cena: 3 };
    const p = validarProgresso({ ...base(), historia: [null, 7, 'x', { gladiador: 'claude' }, bom, semDatas] })!;
    expect(p.historia!.map((s) => s.id)).toEqual([bom.id, 'h-velho']);
    // o save bom fica exatamente igual
    expect(p.historia![0]).toEqual(bom);
    const velho = p.historia![1]!;
    expect(velho.concluidos).toEqual([]);
    expect(typeof velho.atualizadoEm).toBe('string');
    expect(typeof velho.criadoEm).toBe('string');
    expect(velho).toMatchObject({ gladiador: 'chatgpt', capitulo: 2, cena: 3 });
    // o que a tela da História faz com a lista não quebra mais
    expect(() => [...p.historia!].sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm))).not.toThrow();
    expect(avancarSave(velho, 3, 0).concluidos).toEqual([2]);
  });

  it('historia que não é lista vira vazia (o resto do progresso continua)', () => {
    const p = validarProgresso({ ...base(), historia: { a: 1 }, trofeus: { claude: 50, chatgpt: 0, gemini: 0 } })!;
    expect(p).not.toBeNull();
    expect(p.historia ?? []).toEqual([]);
    expect(p.trofeus.claude).toBe(50);
  });

  it('segredos da História: só ficam os textos', () => {
    expect(validarProgresso({ ...base(), historiaSegredos: 'abc' })!.historiaSegredos ?? []).toEqual([]);
    expect(validarProgresso({ ...base(), historiaSegredos: ['a', 3, null, 'b'] })!.historiaSegredos).toEqual(['a', 'b']);
  });

  it('juntar com a nuvem não quebra com save sem data', () => {
    const bom = criarSave('gemini', new Date('2026-12-01T10:00:00Z'));
    const local = validarProgresso({ ...base(), historia: [bom] })!;
    const nuvem = validarProgresso({ ...base(), historia: [{ id: 'h-sem-data', gladiador: 'claude', capitulo: 1, cena: 0 }] })!;
    const j = juntarProgresso(local, nuvem, true);
    expect(j.historia!.map((s) => s.id).sort()).toEqual([bom.id, 'h-sem-data'].sort());
    // mesmo sem passar pela conferência (cópia antiga já na memória)
    const cru = { ...progressoInicial(), historia: [{ id: 'z' } as unknown as SaveHistoria] } as Progresso;
    expect(() => juntarProgresso(cru, local, true)).not.toThrow();
  });
});
