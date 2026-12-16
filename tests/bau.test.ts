import { beforeEach, describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { DIA } from '../src/game/roma/romaNova';
import {
  CHAVE_OBJETOS, DA_MOCHILA, DONOS, ESPACOS_DA_MOCHILA, MENSAGEM_MOCHILA_CHEIA, NADA, PEDRINHAS, bolsinhoDe, cabeNaMochila, contexto, espacosUsados, falarCom, guardarObjetos,
  jaPegou, lerObjetos, pedidosAtivos, pegos, tentarPegar, usarPonto, type EstadoObjetos,
} from '../src/game/roma/objetosDaHistoria';
import {
  BAU_DO_QUARTO, EXTRA_DA_RARA, EXTRA_DO_OBJETO, abriuOBau, bauDoMovel, capacidade, colecao, doBau, emblemaNoBau, emblemasDe, guardarNoBau, pecasDoBau, tirarDoBau, vestirNoBau,
} from '../src/game/roma/bau';
import { NOME_DA_RARA, equiparEmblema, vestir } from '../src/game/historia/arvore';
import { criarSaveUnica, type SaveHistoria } from '../src/game/historia/saves';
import { vitoriasDoSave } from '../src/game/roma/vitoriasLudus';
import { CHEFOES_LUDUS } from '../src/game/roma/romaNova';
import { PAGINAS } from '../src/game/roma/tarefas';

/** Um objeto de cada bolsinho (as coisas iguais ocupam um espaço só). */
const UM_DE_CADA = [...new Map(DA_MOCHILA.map((o) => [bolsinhoDe(o.id), o.id])).values()];
/** A mochila com `n` espaços ocupados, sem estas coisas. */
const cheiaSem = (n: number, sem: string[] = []) => UM_DE_CADA.filter((id) => !sem.some((x) => bolsinhoDe(x) === bolsinhoDe(id))).slice(0, n);
const ctx = (dono: 'livia' | 'calpurnia' | 'fio' | 'marcelo' | null, emCasa: boolean) => contexto('cassius', dono, emCasa, DIA * 0.15);

describe('a mochila de 12 espaços', () => {
  beforeEach(() => localStorage.removeItem(CHAVE_OBJETOS));

  it('conta os espaços por bolsinho: as três pedrinhas ocupam um só', () => {
    expect(ESPACOS_DA_MOCHILA).toBe(12);
    expect(UM_DE_CADA.length).toBeGreaterThan(12);
    expect(espacosUsados({ tem: PEDRINHAS })).toBe(1);
    const e = { ...NADA, tem: cheiaSem(12, PEDRINHAS) };
    expect(espacosUsados(e)).toBe(12);
    expect(capacidade(e)).toMatchObject({ usados: 12, total: 12, cheia: true, passou: false });
    // cheia: coisa nova não cabe; outra pedrinha (o mesmo bolsinho de uma que já está lá) cabe
    expect(cabeNaMochila(e, ['pedrinha-1'])).toBe(false);
    const comPedrinha = { ...NADA, tem: [...cheiaSem(11, PEDRINHAS), 'pedrinha-1'] };
    expect(cabeNaMochila(comPedrinha, ['pedrinha-3'])).toBe(true);
  });

  it('cheia, a coisa do móvel FICA no móvel, com a mensagem de guardar no baú (nada se perde)', () => {
    const ro = romaNova();
    const item = ro.coisas.flatMap((c) => c.guardado?.partes.flatMap((pt) => pt.itens) ?? []).find((it) => it.objeto === 'pedrinha-3')!;
    const cheia = { ...NADA, tem: cheiaSem(12, PEDRINHAS) };
    const r = tentarPegar(cheia, item, ctx('marcelo', false));
    expect(r.pegou).toBeUndefined();
    expect(r.e).toBe(cheia);
    expect(jaPegou(r.e, 'pedrinha-3')).toBe(false);
    expect(r.falas.map((f) => f.texto)).toContain(MENSAGEM_MOCHILA_CHEIA);
    // com espaço, pega normal
    const ok = tentarPegar({ ...NADA, tem: cheiaSem(11, PEDRINHAS) }, item, ctx('marcelo', false));
    expect(ok.pegou).toBe('pedrinha-3');
    expect(ok.e.tem).toContain('pedrinha-3');
  });

  it('cheia, o cano caído no chão fica no chão; com espaço, vai para a mochila', () => {
    const cheia = { ...NADA, tem: cheiaSem(12, ['cano-fa']) };
    const r = usarPonto('cano-no-chao', cheia, ctx(null, false))!;
    expect(r.e.tem).not.toContain('cano-fa');
    expect(jaPegou(r.e, 'cano-fa')).toBe(false);
    expect(r.falas.at(-1)!.texto).toBe(MENSAGEM_MOCHILA_CHEIA);
    expect(usarPonto('cano-no-chao', { ...NADA, tem: cheiaSem(5, ['cano-fa']) }, ctx(null, false))!.e.tem).toContain('cano-fa');
  });

  it('cheia, o que alguém DÁ vai direto para o baú de quem está andando, com aviso', () => {
    const livia = DONOS.livia.pessoa;
    const cheia: EstadoObjetos = { ...NADA, tem: cheiaSem(12, ['copia-dos-porques', 'chave-da-caixinha', 'caderno-da-livia', ...PEDRINHAS]), marcos: ['pedido-moinho'] };
    const r = falarCom(livia, cheia, 'helios')!;
    expect(r.e.tem).not.toContain('copia-dos-porques');
    expect(r.e.bau?.['copia-dos-porques']).toBe('helios');
    expect(espacosUsados(r.e)).toBe(12);
    expect(r.falas.at(-1)!.texto).toMatch(/MOCHILA ESTÁ CHEIA.*BAÚ DO HELIOS/);
    // e o pedido continua, dizendo onde a coisa está
    const p = pedidosAtivos(r.e).find((x) => x.id === 'copia')!;
    expect(p.noBau).toBe('helios');
    expect(p.texto).toMatch(/baú do Helios/);
  });

  it('troca (devolve uma, ganha outra) com a mochila cheia continua valendo', () => {
    const livia = DONOS.livia.pessoa;
    const e: EstadoObjetos = { ...NADA, tem: [...cheiaSem(11, ['chave-da-caixinha', 'bilhete-do-mestre']), 'chave-da-caixinha'] };
    const r = falarCom(livia, e, 'cassius')!;
    expect(r.e.tem).toContain('bilhete-do-mestre');
    expect(r.e.bau).toBeUndefined();
  });

  it('save antigo com mais de 12: nada some, nada muda de lugar sozinho; só não cabe coisa nova', () => {
    const muitas = cheiaSem(15, ['cano-fa']);
    localStorage.setItem(CHAVE_OBJETOS, JSON.stringify({ tem: muitas, emprestados: [], foram: ['pedrinha-1'], marcos: ['x'] }));
    const e = lerObjetos();
    expect(e.tem).toEqual(muitas);
    expect(e.bau).toBeUndefined();
    expect(capacidade(e)).toMatchObject({ usados: 15, passou: true });
    const r = usarPonto('cano-no-chao', e, ctx(null, false))!;
    expect(r.e.tem).toEqual(muitas);
    // guardando 4, volta a caber
    const g = guardarNoBau(e, muitas.slice(0, 4), 'cassius');
    expect(g.ok).toBe(true);
    expect(espacosUsados(g.e)).toBe(11);
    expect(usarPonto('cano-no-chao', g.e, ctx(null, false))!.e.tem).toContain('cano-fa');
  });
});

describe('o baú de cada gladiador', () => {
  beforeEach(() => localStorage.removeItem(CHAVE_OBJETOS));

  it('cada gladiador tem o baú no próprio quarto, no Ludus (o baú do Fórum não conta)', () => {
    const ro = romaNova();
    for (const h of ['cassius', 'octavius', 'helios'] as const) {
      const c = ro.coisas.filter((k) => k.bauDe === h);
      expect(c.length, h).toBe(1);
      expect(c[0]!.andar).toBe(`sala:casa-${BAU_DO_QUARTO[h].predio}-1`);
    }
    expect(bauDoMovel('quarto-cassius', 1, 'bau-cassius')).toBe('cassius');
    expect(bauDoMovel('forum', 0, 'bau-cassius')).toBeUndefined();
  });

  it('guardar e tirar: a pilha inteira vai junto, e volta quando quiser', () => {
    const e: EstadoObjetos = { ...NADA, tem: ['pedrinha-1', 'pedrinha-3', 'cano-fa'] };
    const g = guardarNoBau(e, ['pedrinha-1', 'pedrinha-3'], 'octavius');
    expect(g.ok).toBe(true);
    expect(g.e.tem).toEqual(['cano-fa']);
    expect(doBau(g.e, 'octavius').sort()).toEqual(['pedrinha-1', 'pedrinha-3']);
    expect(doBau(g.e, 'cassius')).toEqual([]);
    // no baú ainda é "já pego": não volta para o móvel nem aparece de novo na cidade
    expect(jaPegou(g.e, 'pedrinha-1')).toBe(true);
    expect(pegos(g.e)).toContain('pedrinha-3');
    // só se tira do baú de quem é
    expect(tirarDoBau(g.e, ['pedrinha-1'], 'cassius').ok).toBe(false);
    const t = tirarDoBau(g.e, ['pedrinha-1', 'pedrinha-3'], 'octavius');
    expect(t.ok).toBe(true);
    expect(t.e.tem.sort()).toEqual(['cano-fa', 'pedrinha-1', 'pedrinha-3']);
    expect(t.e.bau).toBeUndefined();
  });

  it('o emprestado não se guarda; e do baú só volta se couber na mochila', () => {
    const e: EstadoObjetos = { ...NADA, tem: ['chave-do-avo'], emprestados: ['chave-do-avo'] };
    const r = guardarNoBau(e, ['chave-do-avo'], 'cassius');
    expect(r.ok).toBe(false);
    expect(r.e).toBe(e);
    expect(r.aviso).toMatch(/EMPRESTADO/);
    const cheia: EstadoObjetos = { ...NADA, tem: cheiaSem(12, ['cano-fa']), bau: { 'cano-fa': 'cassius' } };
    const t = tirarDoBau(cheia, ['cano-fa'], 'cassius');
    expect(t.ok).toBe(false);
    expect(t.e.bau?.['cano-fa']).toBe('cassius');
  });

  it('o baú fica guardado na chave dos objetos (e o que é estranho não entra)', () => {
    guardarObjetos({ ...NADA, tem: ['cano-fa'], bau: { 'pedrinha-1': 'helios' } });
    expect(lerObjetos().bau).toEqual({ 'pedrinha-1': 'helios' });
    localStorage.setItem(CHAVE_OBJETOS, JSON.stringify({ tem: ['cano-fa'], emprestados: [], foram: [], marcos: [], bau: { 'pedrinha-1': 'brutus', 'cano-fa': 'cassius', x: 3 } }));
    const e = lerObjetos();
    expect(e.bau).toBeUndefined();
    expect(e.tem).toEqual(['cano-fa']);
  });

  it('o Brutus lembra do baú com a mochila quase cheia, até abrir o baú uma vez', () => {
    const e: EstadoObjetos = { ...NADA, tem: cheiaSem(10) };
    expect(pedidosAtivos(e).some((p) => p.id === 'bau' && p.quem === 'Brutus')).toBe(true);
    expect(pedidosAtivos({ ...NADA, tem: cheiaSem(5) }).some((p) => p.id === 'bau')).toBe(false);
    expect(pedidosAtivos(abriuOBau(e)).some((p) => p.id === 'bau')).toBe(false);
  });
});

describe('o equipamento no baú (as mesmas regras da forja)', () => {
  const base = (): SaveHistoria => ({ ...criarSaveUnica(), raras: ['fornalha', 'arquivista', 'leviata', 'fornalha+'] });

  it('vestir no baú é o mesmo vestir da forja', () => {
    const s = base();
    const r = vestirNoBau(s, 'octavius', 'leviata');
    expect(r.save).toEqual(vestir(s, 'octavius', 'leviata'));
    expect(r.save.vestidas?.octavius).toBe('leviata');
    // passa de um para o outro, e tocar de novo tira
    expect(vestirNoBau(r.save, 'helios', 'leviata').save.vestidas).toEqual({ helios: 'leviata' });
    expect(vestirNoBau(r.save, 'octavius', 'leviata').save.vestidas).toEqual({});
  });

  it('emblema no baú é o mesmo equiparEmblema: 2 por gladiador, o mais antigo sai; ovação não é emblema', () => {
    let s = base();
    for (const r of ['fornalha', 'arquivista']) {
      const novo = emblemaNoBau(s, 'cassius', r).save;
      expect(novo).toEqual(equiparEmblema(s, 'cassius', r));
      s = novo;
    }
    const tres = emblemaNoBau(s, 'cassius', 'leviata');
    expect(emblemasDe(tres.save, 'cassius')).toEqual(['arquivista', 'leviata']);
    expect(tres.aviso).toMatch(/SAIU/);
    expect(emblemaNoBau(s, 'cassius', 'fornalha+').save).toBe(s);
    const pecas = pecasDoBau(tres.save);
    expect(pecas.map((p) => p.id)).toEqual(['fornalha', 'arquivista', 'leviata', 'fornalha+']);
    expect(pecas.find((p) => p.id === 'leviata')!.emblemaDe).toBe('cassius');
    expect(pecas.find((p) => p.id === 'fornalha+')!.emblema).toBe(false);
  });
});

describe('a coleção', () => {
  it('lista o que já acabou: devolvidos, presentes, foragidos, troféus, Ondas, pedidos do rio, caderno', () => {
    const save: SaveHistoria = { ...criarSaveUnica(), capitulo: 5, cena: 0, notas: { fornalha: 6 }, ondas: { recorde: 4 } };
    const l = colecao({
      objetos: { ...NADA, foram: ['cano-fa', 'pedrinha-1', 'pedrinha-2'], tem: ['pena-dos-copistas'] },
      missoes: ['foragido-ferrolho', 'foragido-ferrolho-2'],
      tarefas: [PAGINAS],
      achados: ['a', 'b'],
      save,
    });
    const ids = l.map((x) => x.id);
    expect(ids).toContain('devolvido-cano-fa');
    expect(l.find((x) => x.id === 'devolvido-pedrinha-1')!.conta).toBe(2);
    expect(ids).toContain('presente-pena-dos-copistas');
    expect(l.find((x) => x.id === 'foragido-foragido-ferrolho')!.texto).toMatch(/2 de 3/);
    const trofeus = l.filter((x) => x.tipo === 'trofeu');
    const vencidos = vitoriasDoSave(save).vencidos.filter((v) => (CHEFOES_LUDUS as readonly string[]).includes(v));
    expect(vencidos.length).toBeGreaterThan(0);
    expect(trofeus.length).toBe(vencidos.length);
    expect(ids).toContain('ondas');
    expect(ids).toContain(`tarefa-${PAGINAS}`);
    expect(ids).toContain('caderno');
    for (const x of l) {
      expect(x.nome.length).toBeGreaterThan(2);
      expect(x.texto.length).toBeGreaterThan(5);
      expect(/\p{Extended_Pictographic}/u.test(x.texto + x.extra + x.nome)).toBe(false);
      expect(/subura/i.test(x.texto + x.extra + x.nome)).toBe(false);
    }
    // sem nada acabado, prateleira vazia
    expect(colecao({ objetos: NADA })).toEqual([]);
  });

  it('cada objeto e cada peça rara tem o seu EXTRA (sem emoji)', () => {
    for (const o of DA_MOCHILA) expect(EXTRA_DO_OBJETO[o.id], o.id).toBeTruthy();
    for (const r of Object.keys(NOME_DA_RARA)) expect(EXTRA_DA_RARA[r], r).toBeTruthy();
    for (const t of [...Object.values(EXTRA_DO_OBJETO), ...Object.values(EXTRA_DA_RARA)]) {
      expect(/\p{Extended_Pictographic}/u.test(t)).toBe(false);
      expect(/subura/i.test(t)).toBe(false);
    }
  });
});
