import { equiparEmblema, vestir, ARVORES, comprarNo, ganharRara, nivelDe, PARA_O_FINAL, podeComprar, poderesDe, PRECO, rarasDoPassado, rarasLivres, trocarEscolha, NOME_DA_RARA } from '@/game/historia/arvore';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';
import { INIMIGOS } from '@/game/historia/inimigos';

/** A árvore de cada gladiador na forja do Ludus (29/11/2026). */
const rico = (): SaveHistoria => ({ ...criarSaveUnica(), pecas: 2000, raras: ['fornalha', 'arquivista', 'pretor-de-aco', 'leao-mecanico', 'censor-tita', 'leviata', 'eclipse', 'cobrador', 'nucleo', 'fornalha+'] });

describe('a árvore de cada gladiador', () => {
  it('cada um tem 3 galhos de 3 degraus e um golpe final, e só o 2º degrau tem escolha', () => {
    for (const [quem, a] of Object.entries(ARVORES)) {
      expect(a.galhos.length, quem).toBe(3);
      expect(a.nos.length, quem).toBe(10);
      for (const no of a.nos) expect(!!no.opcoes, no.id).toBe(no.degrau === 2);
    }
  });
  it('compra degrau por degrau, gastando peças e raras, e o nível sobe', () => {
    let s = rico();
    expect(podeComprar(s, 'cassius.escudo.2').pode).toBe(false);
    s = comprarNo(s, 'cassius.escudo.1');
    expect(nivelDe(s, 'cassius')).toBe(1);
    expect(s.pecas).toBe(2000 - PRECO[1].pecas);
    s = comprarNo(s, 'cassius.escudo.2', 'b');
    expect(rarasLivres(s)).toBe(10 - PRECO[2].raras);
    expect(poderesDe(s).cassius.poderes).toEqual(['cassius.escudo.1', 'cassius.escudo.2b']);
    expect(poderesDe(s).octavius.nivel).toBe(0);
  });
  it('a escolha troca de graça', () => {
    let s = comprarNo(comprarNo(rico(), 'helios.luz.1'), 'helios.luz.2', 'a');
    s = trocarEscolha(s, 'helios.luz.2', 'b');
    expect(poderesDe(s).helios.poderes).toContain('helios.luz.2b');
    expect(s.pecas).toBe(2000 - PRECO[1].pecas - PRECO[2].pecas);
  });
  it('o golpe final só abre com 6 degraus', () => {
    let s = rico();
    expect(podeComprar(s, 'octavius.final').pode).toBe(false);
    const ordem = ['rede', 'planos'].flatMap((g) => [1, 2, 3].map((d) => `octavius.${g}.${d}`));
    for (const id of ordem) s = comprarNo(s, id, 'a');
    expect(nivelDe(s, 'octavius')).toBe(PARA_O_FINAL);
    expect(podeComprar(s, 'octavius.final').pode).toBe(true);
  });
  it('sem peças, diz o que falta', () => {
    const s = { ...criarSaveUnica(), pecas: 3 };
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
