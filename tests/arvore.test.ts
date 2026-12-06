import { equiparEmblema, vestir, ARVORES, comprarNo, ganharRara, nivelDe, podeComprar, poderesDe, PRECO, rarasDoPassado, rarasLivres, NOME_DA_RARA, TREINO_DO_NIVEL, liberado, chefoesDoGladiador } from '@/game/historia/arvore';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';
import { INIMIGOS } from '@/game/historia/inimigos';

/** A árvore de cada gladiador na forja do Ludus (29/11/2026). */
const rico = (): SaveHistoria => ({ ...criarSaveUnica(), teste: true, pecas: 2000, raras: ['fornalha', 'arquivista', 'pretor-de-aco', 'leao-mecanico', 'censor-tita', 'leviata', 'eclipse', 'cobrador', 'nucleo', 'fornalha+'] });

describe('a árvore de bronze de cada gladiador (06/12/2026)', () => {
  it('cada um tem 4 habilidades (3 e o golpe final) de 3 níveis, e todo nível tem treino', () => {
    for (const [quem, a] of Object.entries(ARVORES)) {
      expect(a.galhos.length, quem).toBe(4);
      expect(a.galhos[3]!.id).toBe('final');
      expect(a.nos.length, quem).toBe(12);
      for (const no of a.nos) expect(TREINO_DO_NIVEL[no.id], no.id).toBeTruthy();
    }
  });
  it('evolui nível por nível, gastando engrenagens e raras, e o NV sobe', () => {
    let s = rico();
    expect(podeComprar(s, 'cassius.escudo.2').pode).toBe(false);
    s = comprarNo(s, 'cassius.escudo.1');
    expect(nivelDe(s, 'cassius')).toBe(1);
    expect(s.pecas).toBe(2000 - PRECO[1].pecas);
    s = comprarNo(s, 'cassius.escudo.2');
    expect(rarasLivres(s)).toBe(10 - PRECO[2].raras);
    s = comprarNo(s, 'cassius.escudo.3');
    expect(rarasLivres(s)).toBe(10 - PRECO[2].raras - PRECO[3].raras);
    expect(poderesDe(s).cassius.poderes).toEqual(['cassius.escudo.1', 'cassius.escudo.2', 'cassius.escudo.3']);
    expect(poderesDe(s).octavius.nivel).toBe(0);
  });
  it('os preços do plano: um gladiador inteiro custa 480 engrenagens e 12 raras', () => {
    const total = ARVORES.cassius.nos.reduce((t, n) => ({ p: t.p + PRECO[n.nivel].pecas, r: t.r + PRECO[n.nivel].raras }), { p: 0, r: 0 });
    expect(total).toEqual({ p: 480, r: 12 });
  });
  it('libera aos poucos: nível 1 no Ato 3, o golpe final depois do primeiro chefão junto, o nível 3 no meio do Ato 4', () => {
    const base = { ...rico(), teste: false };
    expect(liberado({ ...base, capitulo: 2, cena: 0 }).nivel1).toBe(false);
    const ato3 = liberado({ ...base, capitulo: 3, cena: 0 });
    expect(ato3).toEqual({ nivel1: true, final: false, nivel3: false });
    expect(podeComprar({ ...base, capitulo: 2, cena: 0 }, 'cassius.escudo.1').motivo).toMatch(/Ludus/);
    expect(liberado({ ...base, capitulo: 4, cena: 0 }).final).toBe(false);
    expect(liberado({ ...base, capitulo: 4, cena: 40 }).final).toBe(true);
    expect(liberado({ ...base, capitulo: 4, cena: 1 }).nivel3).toBe(false);
    expect(liberado({ ...base, capitulo: 5, cena: 0 })).toEqual({ nivel1: true, final: true, nivel3: true });
  });
  it('o nível 3 do golpe final pede uma rara de um chefão daquele gladiador', () => {
    const quem = chefoesDoGladiador('helios');
    expect(quem.length).toBeGreaterThan(0);
    let s: SaveHistoria = { ...rico(), raras: ['fornalha', 'arquivista', 'pretor-de-aco', 'leao-mecanico', 'censor-tita', 'nucleo', 'cobrador'].filter((r) => !quem.includes(r)) };
    for (const id of ['helios.final.1', 'helios.final.2']) s = comprarNo(s, id);
    expect(podeComprar(s, 'helios.final.3').motivo).toMatch(/Helios/);
    expect(podeComprar({ ...s, raras: [...(s.raras ?? []), quem[0]!] }, 'helios.final.3').pode).toBe(true);
  });
  it('save antigo: os níveis comprados continuam (o golpe final antigo vira o nível 1) e nada é apagado', () => {
    const s: SaveHistoria = { ...rico(), arvore: { nos: ['cassius.escudo.1', 'cassius.escudo.2', 'cassius.final'], escolhas: { 'cassius.escudo.2': 'b' } } };
    expect(nivelDe(s, 'cassius')).toBe(3);
    expect(poderesDe(s).cassius.poderes).toEqual(['cassius.escudo.1', 'cassius.escudo.2', 'cassius.final.1']);
    expect(podeComprar(s, 'cassius.final.2').pode).toBe(true);
    expect(s.arvore?.escolhas).toEqual({ 'cassius.escudo.2': 'b' });
  });
  it('sem engrenagens, diz o que falta', () => {
    const s = { ...criarSaveUnica(), pecas: 3, capitulo: 3 };
    expect(podeComprar(s, 'cassius.escudo.1').motivo).toMatch(/Faltam/);
  });
  it('peça rara: uma por chefão, e outra na revanche só com nota 5 ou mais', () => {
    let s = criarSaveUnica();
    s = ganharRara(ganharRara(s, 'fornalha'), 'fornalha');
    expect(s.raras).toEqual(['fornalha']);
    expect(ganharRara(s, 'fornalha', true, 4).raras).toEqual(['fornalha']);
    expect(ganharRara(s, 'fornalha', true, 5).raras).toEqual(['fornalha', 'fornalha+']);
  });
  it('save antigo: os chefões já vencidos viram peças raras (e as peças guardadas continuam)', () => {
    const s = { ...criarSaveUnica(), pecas: 47, notas: { fornalha: 6 } };
    const m = rarasDoPassado(s, ['fornalha', 'arquivista']);
    expect(m.raras).toEqual(['fornalha', 'arquivista', 'fornalha+']);
    expect(m.pecas).toBe(47);
    expect(rarasDoPassado(m, ['fornalha', 'arquivista', 'leao-mecanico']).raras).toEqual(m.raras);
  });
  it('todo chefão tem nome de peça rara', () => {
    for (const d of Object.values(INIMIGOS)) if (d.chefao) expect(NOME_DA_RARA[d.id], d.id).toBeTruthy();
  });
});

describe('vestir a peça do chefão (29/11/2026)', () => {
  const base = { ...criarSaveUnica(), raras: ['leao-mecanico', 'fornalha'] } as SaveHistoria;
  it('o gladiador veste, tira, e a peça passa de um para outro', () => {
    let s = vestir(base, 'cassius', 'leao-mecanico');
    expect(s.vestidas?.cassius).toBe('leao-mecanico');
    s = vestir(s, 'helios', 'leao-mecanico');
    expect(s.vestidas?.cassius).toBeUndefined();
    expect(s.vestidas?.helios).toBe('leao-mecanico');
    s = vestir(s, 'helios', 'leao-mecanico');
    expect(s.vestidas?.helios).toBeUndefined();
  });
  it('só veste peça que já ganhou', () => {
    expect(vestir(base, 'cassius', 'nucleo').vestidas).toBeUndefined();
  });
});

describe('os emblemas (29/11/2026)', () => {
  const base = { ...criarSaveUnica(), raras: ['fornalha', 'leao-mecanico', 'nucleo', 'fornalha+'] } as SaveHistoria;
  it('cada gladiador equipa até 2; o terceiro tira o mais antigo', () => {
    let s = equiparEmblema(base, 'cassius', 'fornalha');
    s = equiparEmblema(s, 'cassius', 'leao-mecanico');
    s = equiparEmblema(s, 'cassius', 'nucleo');
    expect(s.emblemas?.cassius).toEqual(['leao-mecanico', 'nucleo']);
  });
  it('um emblema fica em um gladiador só, e a peça da revanche não é emblema', () => {
    let s = equiparEmblema(base, 'cassius', 'fornalha');
    s = equiparEmblema(s, 'helios', 'fornalha');
    expect(s.emblemas?.cassius).toEqual([]);
    expect(s.emblemas?.helios).toEqual(['fornalha']);
    expect(equiparEmblema(base, 'cassius', 'fornalha+')).toBe(base);
  });
  it('o emblema equipado vira poder na luta', () => {
    const s = equiparEmblema(base, 'octavius', 'fornalha');
    expect(poderesDe(s).octavius.poderes).toContain('emblema.fornalha');
    expect(poderesDe(s).cassius.poderes).not.toContain('emblema.fornalha');
  });
});
