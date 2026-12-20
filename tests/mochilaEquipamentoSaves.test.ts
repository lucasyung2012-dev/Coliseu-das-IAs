import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHAVE_OBJETOS, DA_MOCHILA, ESPACOS_DA_MOCHILA, NADA, PEDRINHAS, bolsinhoDe, cabeNaMochila, espacosUsados, guardarObjetos, jaPegou, lembreteDoBau, lerObjetos, pegos,
  type EstadoObjetos,
} from '../src/game/roma/objetosDaHistoria';
import { abriuOBau, capacidade, doBau, emblemaNoBau, emblemasDe, espacosDoBau, guardarNoBau, pecasDoBau, tirarDoBau, vestirNoBau } from '../src/game/roma/bau';
import { MAX_EMBLEMAS, PRECO, comprarNo, equiparEmblema, nosDo, poderesDe, rarasLivres, vestir } from '../src/game/historia/arvore';
import {
  FERREIRO, achouEmRoma, acharForagido, atributosDoSave, cobrarDesafio, criarSave, criarSaveUnica, forjar, ganharEquipamento, ganharPecas, pagarMissao, pecasDaRevanche,
  type SaveHistoria,
} from '../src/game/historia/saves';
import { ATRIBUTOS_INICIAIS } from '../src/game/historia/luta';
import { juntarProgresso, progressoInicial, validarProgresso, type Progresso } from '../src/game/progresso';

/** Um objeto de cada bolsinho (as coisas iguais ocupam um espaço só). */
const UM_DE_CADA = [...new Map(DA_MOCHILA.map((o) => [bolsinhoDe(o.id), o.id])).values()].filter((id) => !PEDRINHAS.includes(id));

// ---------------------------------------------------------------------------------------------- a mochila
describe('mochila: espaços e o que está guardado no aparelho', () => {
  beforeEach(() => localStorage.removeItem(CHAVE_OBJETOS));

  it('coisa repetida não ocupa dois espaços, e coisa desconhecida ocupa um bolsinho próprio', () => {
    expect(espacosUsados({ tem: [] })).toBe(0);
    expect(espacosUsados({ tem: ['pedrinha-1', 'pedrinha-2', 'pedrinha-3', 'cano-fa'] })).toBe(2);
    expect(espacosUsados({ tem: ['coisa-que-nao-existe'] })).toBe(1);
    // colocar o que já está na mochila sempre cabe
    const cheia = { tem: UM_DE_CADA.slice(0, ESPACOS_DA_MOCHILA) };
    expect(cabeNaMochila(cheia, [cheia.tem[0]!])).toBe(true);
    expect(cabeNaMochila(cheia, [])).toBe(true);
  });

  it('a capacidade avisa vazia, quase cheia, cheia e passou', () => {
    expect(capacidade(NADA)).toEqual({ usados: 0, total: 12, cheia: false, passou: false });
    expect(capacidade({ ...NADA, tem: UM_DE_CADA.slice(0, 11) })).toMatchObject({ usados: 11, cheia: false, passou: false });
    expect(capacidade({ ...NADA, tem: UM_DE_CADA.slice(0, 13) })).toMatchObject({ usados: 13, cheia: true, passou: true });
  });

  it('o lembrete do baú fala o nome de quem está andando e some depois de abrir o baú', () => {
    const l = lembreteDoBau(NADA, 'helios');
    expect(l).toHaveLength(1);
    expect(l[0]!.texto).toMatch(/Helios/);
    expect(lembreteDoBau(NADA)[0]!.texto).toMatch(/na sua casa/);
    expect(lembreteDoBau({ ...NADA, tem: UM_DE_CADA.slice(0, 10) }, 'cassius')[0]!.texto).toMatch(/pesando/);
    expect(lembreteDoBau(abriuOBau(NADA), 'helios')).toEqual([]);
    // abrir de novo não repete o marco
    const aberto = abriuOBau(NADA);
    expect(abriuOBau(aberto)).toBe(aberto);
  });

  it('ler do aparelho: nada guardado, JSON quebrado ou coisa estranha viram o começo, sem erro', () => {
    expect(lerObjetos()).toEqual(NADA);
    localStorage.setItem(CHAVE_OBJETOS, '{quebrado');
    expect(lerObjetos()).toEqual(NADA);
    localStorage.setItem(CHAVE_OBJETOS, '42');
    expect(lerObjetos()).toEqual(NADA);
    localStorage.setItem(CHAVE_OBJETOS, JSON.stringify({ tem: 'cano-fa', emprestados: null, foram: [1, 'pedrinha-1'], marcos: [{}] }));
    expect(lerObjetos()).toEqual({ ...NADA, foram: ['pedrinha-1'] });
  });

  it('save antigo dos objetos (sem vezes e sem baú) carrega igual, sem ganhar campo novo', () => {
    const antigo = { tem: ['cano-fa', 'pedrinha-2'], emprestados: ['cano-fa'], foram: ['chave-do-avo'], marcos: ['caixinha-aberta'] };
    localStorage.setItem(CHAVE_OBJETOS, JSON.stringify(antigo));
    const e = lerObjetos();
    expect(e).toEqual(antigo);
    expect('vezes' in e).toBe(false);
    expect('bau' in e).toBe(false);
  });

  it('as contagens (vezes) só guardam inteiros de 0 para cima', () => {
    localStorage.setItem(CHAVE_OBJETOS, JSON.stringify({ ...NADA, vezes: { a: 2, b: -1, c: 1.5, d: '3', e: 0 } }));
    expect(lerObjetos().vezes).toEqual({ a: 2, e: 0 });
    localStorage.setItem(CHAVE_OBJETOS, JSON.stringify({ ...NADA, vezes: [1, 2] }));
    expect(lerObjetos().vezes).toBeUndefined();
  });

  it('guardar e ler de novo dá o mesmo estado (com baú e vezes)', () => {
    const e: EstadoObjetos = { tem: ['cano-fa'], emprestados: [], foram: ['pedrinha-1'], marcos: ['x'], vezes: { 'pista-pedrinhas': 2 }, bau: { 'pedrinha-2': 'octavius' } };
    guardarObjetos(e);
    expect(lerObjetos()).toEqual(e);
    expect(jaPegou(e, 'pedrinha-2')).toBe(true);
    expect(jaPegou(e, 'pedrinha-3')).toBe(false);
    expect(pegos(e).sort()).toEqual(['cano-fa', 'pedrinha-1', 'pedrinha-2']);
  });
});

// ---------------------------------------------------------------------------------------------- o baú do Ludus
describe('baú do Ludus: guardar, tirar e o baú de cada um', () => {
  it('cada gladiador vê só o próprio baú; tirar do baú de outro não funciona', () => {
    let e: EstadoObjetos = { ...NADA, tem: ['cano-fa', 'pedrinha-1', 'pedrinha-2'] };
    e = guardarNoBau(e, ['pedrinha-1', 'pedrinha-2'], 'octavius').e;
    e = guardarNoBau(e, ['cano-fa'], 'helios').e;
    expect(doBau(e, 'octavius').sort()).toEqual(['pedrinha-1', 'pedrinha-2']);
    expect(doBau(e, 'helios')).toEqual(['cano-fa']);
    expect(doBau(e, 'cassius')).toEqual([]);
    // as pedrinhas iguais usam um espaço só no baú também
    expect(espacosDoBau(e, 'octavius')).toBe(1);
    const errado = tirarDoBau(e, ['cano-fa'], 'cassius');
    expect(errado.ok).toBe(false);
    expect(errado.e).toBe(e);
  });

  it('guardar o que não está na mochila não muda nada; com parte certa, guarda só o que está', () => {
    const e: EstadoObjetos = { ...NADA, tem: ['cano-fa'] };
    const nada = guardarNoBau(e, ['pedrinha-3'], 'cassius');
    expect(nada.ok).toBe(false);
    expect(nada.e).toBe(e);
    const parte = guardarNoBau(e, ['pedrinha-3', 'cano-fa'], 'cassius');
    expect(parte.ok).toBe(true);
    expect(parte.e.tem).toEqual([]);
    expect(parte.e.bau).toEqual({ 'cano-fa': 'cassius' });
  });

  it('tirar tudo do baú apaga a chave bau (o estado volta ao formato de antes)', () => {
    const e: EstadoObjetos = { ...NADA, bau: { 'cano-fa': 'cassius' } };
    const t = tirarDoBau(e, ['cano-fa'], 'cassius');
    expect(t.ok).toBe(true);
    expect(t.e.tem).toEqual(['cano-fa']);
    expect('bau' in t.e).toBe(false);
    // nada se perde no caminho de ida e volta
    const ida = guardarNoBau(t.e, ['cano-fa'], 'cassius').e;
    expect(tirarDoBau(ida, ['cano-fa'], 'cassius').e).toEqual(t.e);
  });

  it('mochila que já passou dos 12 (save antigo): guardar no baú alivia, tirar coisa nova não deixa', () => {
    const muito = UM_DE_CADA.slice(0, 13);
    let e: EstadoObjetos = { ...NADA, tem: muito.slice(0, 12), bau: { [muito[12]!]: 'cassius' } };
    // cheia: o 13º não volta
    expect(tirarDoBau(e, [muito[12]!], 'cassius').ok).toBe(false);
    e = guardarNoBau(e, [muito[0]!], 'cassius').e;
    expect(capacidade(e).usados).toBe(11);
    const volta = tirarDoBau(e, [muito[12]!], 'cassius');
    expect(volta.ok).toBe(true);
    expect(capacidade(volta.e)).toMatchObject({ usados: 12, cheia: true, passou: false });
  });

  it('ler do aparelho: o que está na mochila e no baú ao mesmo tempo fica só na mochila', () => {
    localStorage.setItem(CHAVE_OBJETOS, JSON.stringify({ ...NADA, tem: ['cano-fa'], bau: { 'cano-fa': 'helios', 'pedrinha-1': 'helios' } }));
    const e = lerObjetos();
    expect(e.tem).toEqual(['cano-fa']);
    expect(e.bau).toEqual({ 'pedrinha-1': 'helios' });
  });
});

// ---------------------------------------------------------------------------------------------- equipamento e emblemas
describe('equipamento: vestir, emblemas e bônus', () => {
  const com = (raras: string[], extra: Partial<SaveHistoria> = {}): SaveHistoria => ({ ...criarSaveUnica(), raras, ...extra });

  it('vestir peça que não tem devolve o mesmo save (nada muda) e o baú avisa', () => {
    const s = com(['fornalha']);
    expect(vestir(s, 'cassius', 'leviata')).toBe(s);
    const r = vestirNoBau(s, 'cassius', 'leviata');
    expect(r.save).toBe(s);
    expect(r.aviso).toMatch(/não está guardada/);
  });

  it('cada gladiador veste uma peça por vez; trocar a peça tira a de antes', () => {
    let s = com(['fornalha', 'leviata']);
    s = vestir(s, 'cassius', 'fornalha');
    s = vestir(s, 'cassius', 'leviata');
    expect(s.vestidas).toEqual({ cassius: 'leviata' });
    const r = vestirNoBau(s, 'cassius', 'leviata');
    expect(r.save.vestidas).toEqual({});
    expect(r.aviso).toMatch(/TIROU/);
    expect(vestirNoBau(s, 'helios', 'fornalha').aviso).toMatch(/HELIOS VESTIU/);
  });

  it('a peça da ovação pode ser vestida, mas não é emblema', () => {
    const s = com(['fornalha+']);
    expect(vestir(s, 'octavius', 'fornalha+').vestidas).toEqual({ octavius: 'fornalha+' });
    expect(equiparEmblema(s, 'octavius', 'fornalha+')).toBe(s);
    expect(emblemaNoBau(s, 'octavius', 'fornalha+').aviso).toMatch(/não é emblema/);
  });

  it('emblema de peça que não tem não entra; tocar de novo tira; passar para outro tira do primeiro', () => {
    let s = com(['fornalha', 'leviata']);
    expect(equiparEmblema(s, 'cassius', 'arquivista')).toBe(s);
    s = equiparEmblema(s, 'cassius', 'fornalha');
    s = equiparEmblema(s, 'helios', 'fornalha');
    expect(s.emblemas?.cassius).toEqual([]);
    expect(s.emblemas?.helios).toEqual(['fornalha']);
    const tirou = emblemaNoBau(s, 'helios', 'fornalha');
    expect(tirou.aviso).toMatch(/TIROU O EMBLEMA/);
    expect(tirou.save.emblemas?.helios).toEqual([]);
  });

  it('emblema antigo de peça que sumiu do save não vira poder e não aparece', () => {
    // save mexido à mão / antigo: três emblemas e um deles de peça que o save não tem
    const s = com(['fornalha', 'leviata'], { emblemas: { cassius: ['arquivista', 'fornalha', 'leviata'] } });
    expect(emblemasDe(s, 'cassius')).toEqual(['fornalha', 'leviata']);
    expect(emblemasDe(s, 'cassius').length).toBeLessThanOrEqual(MAX_EMBLEMAS);
    expect(poderesDe(s).cassius.poderes).not.toContain('emblema.arquivista');
    expect(poderesDe(s).cassius.poderes).toEqual(expect.arrayContaining(['emblema.fornalha', 'emblema.leviata']));
    // equipar de novo arruma a lista (fica no máximo 2)
    const novo = equiparEmblema(com(['fornalha', 'leviata', 'eclipse'], { emblemas: s.emblemas }), 'cassius', 'eclipse');
    expect(novo.emblemas?.cassius).toHaveLength(MAX_EMBLEMAS);
    expect(novo.emblemas?.cassius).toContain('eclipse');
  });

  it('o baú sem save ou com raras repetidas mostra cada peça uma vez', () => {
    expect(pecasDoBau(null)).toEqual([]);
    expect(emblemasDe(null, 'cassius')).toEqual([]);
    const pecas = pecasDoBau(com(['fornalha', 'fornalha', 'leviata'], { vestidas: { helios: 'fornalha' } }));
    expect(pecas.map((p) => p.id)).toEqual(['fornalha', 'leviata']);
    expect(pecas[0]!.vestidaPor).toBe('helios');
    expect(pecas[1]!.vestidaPor).toBeUndefined();
  });

  it('o equipamento do ferreiro soma nos atributos (e o elmo do Brutus dá vida e defesa)', () => {
    const s = { ...criarSave('claude'), equipamento: ['bracelete', 'escudo-reforcado', 'capa-vermelha', 'peitoral', 'elmo-brutus'] } as SaveHistoria;
    const a = atributosDoSave(s);
    expect(a.forca).toBe(ATRIBUTOS_INICIAIS.forca + 1);
    expect(a.defesa).toBe(ATRIBUTOS_INICIAIS.defesa + 2);
    expect(a.carisma).toBe(ATRIBUTOS_INICIAIS.carisma + 1);
    expect(a.vida).toBe(ATRIBUTOS_INICIAIS.vida + 40);
    // sem nada, só a base
    const b = atributosDoSave(criarSave('gemini'));
    expect(b).toMatchObject({ forca: ATRIBUTOS_INICIAIS.forca, defesa: ATRIBUTOS_INICIAIS.defesa, vida: ATRIBUTOS_INICIAIS.vida, estilo: 'vidente' });
  });

  it('ganhar equipamento repetido não duplica', () => {
    const s = ganharEquipamento(criarSave('claude'), 'elmo-brutus');
    expect(ganharEquipamento(s, 'elmo-brutus')).toBe(s);
    expect(s.equipamento).toEqual(['elmo-brutus']);
  });
});

// ---------------------------------------------------------------------------------------------- peças (engrenagens)
describe('peças: ganhar e gastar sem sobrar nem faltar', () => {
  it('o ferreiro cobra o preço exato; sem peças ou já tendo, não cobra', () => {
    for (const item of FERREIRO) {
      const s = { ...criarSave('claude'), pecas: item.custo };
      const f = forjar(s, item.id);
      expect(f.pecas).toBe(0);
      expect(f.equipamento).toEqual([item.id]);
      expect(forjar({ ...f, pecas: 100 }, item.id).pecas).toBe(100);
      const pobre = { ...criarSave('claude'), pecas: item.custo - 1 };
      expect(forjar(pobre, item.id)).toBe(pobre);
    }
    // save sem o campo pecas (antigo) não forja e não vira NaN
    const semPecas = criarSave('claude');
    expect(forjar(semPecas, 'bracelete')).toBe(semPecas);
    expect(ganharPecas(semPecas, 4).pecas).toBe(4);
  });

  it('segredo dá 3, pedido dá 5, foragido dá 5; cada um uma vez só', () => {
    let s = criarSave('claude');
    s = achouEmRoma(s, 'roma-segredo-forum');
    s = achouEmRoma(s, 'roma-segredo-forum');
    s = achouEmRoma(s, 'roma-pedido-forum');
    s = acharForagido(s, 'foragido-tecla');
    s = acharForagido(s, 'foragido-tecla');
    expect(s.pecas).toBe(3 + 5 + 5);
    expect(s.roma).toEqual({ segredos: ['forum'], pedidos: ['forum'], foragidos: ['foragido-tecla'] });
    // id errado não dá nada
    expect(achouEmRoma(s, 'segredo-forum')).toBe(s);
    expect(acharForagido(s, 'tecla')).toBe(s);
  });

  it('missão paga uma vez; valor zero, negativo ou NaN não mexe nas peças', () => {
    const s = { ...criarSave('claude'), pecas: 10 };
    expect(pagarMissao(s, 'missao-foragido-tecla-2', 0)).toBe(s);
    expect(pagarMissao(s, 'missao-foragido-tecla-2', -5)).toBe(s);
    expect(pagarMissao(s, 'missao-foragido-tecla-2', Number.NaN)).toBe(s);
    expect(pagarMissao(s, 'foragido-tecla-2', 5)).toBe(s);
    const pago = pagarMissao(s, 'missao-foragido-tecla-2', 8);
    expect(pago.pecas).toBe(18);
    expect(pagarMissao(pago, 'missao-foragido-tecla-2', 8)).toBe(pago);
  });

  it('a revanche paga uma vez por dia de verdade (cada chefão conta separado)', () => {
    let s = criarSaveUnica();
    s = pecasDaRevanche(s, 'fornalha', 10, '2026-12-20');
    s = pecasDaRevanche(s, 'fornalha', 10, '2026-12-20');
    s = pecasDaRevanche(s, 'leviata', 7, '2026-12-20');
    expect(s.pecas).toBe(17);
    s = pecasDaRevanche(s, 'fornalha', 10, '2026-12-21');
    expect(s.pecas).toBe(27);
    expect(pecasDaRevanche(s, 'eclipse', 0, '2026-12-22')).toBe(s);
  });

  it('o desafio do Brutus paga uma vez e guarda o resto do ludus', () => {
    let s: SaveHistoria = { ...criarSaveUnica(), ludus: { medalha: 2 } };
    s = cobrarDesafio(s, 'd1', 6);
    expect(cobrarDesafio(s, 'd1', 6)).toBe(s);
    expect(s.pecas).toBe(6);
    expect(s.ludus).toEqual({ medalha: 2, desafios: ['d1'] });
  });

  it('a forja gasta engrenagens e raras do jeito certo, e não compra sem ter', () => {
    let s: SaveHistoria = { ...criarSaveUnica(), teste: true, pecas: PRECO[1].pecas + PRECO[2].pecas, raras: ['fornalha'] };
    s = comprarNo(s, 'cassius.escudo.1');
    expect(nosDo(s)).toEqual(['cassius.escudo.1']);
    expect(s.pecas).toBe(PRECO[2].pecas);
    expect(rarasLivres(s)).toBe(1);
    s = comprarNo(s, 'cassius.escudo.2');
    expect(nosDo(s)).toEqual(['cassius.escudo.1', 'cassius.escudo.2']);
    expect(s.pecas).toBe(0);
    expect(rarasLivres(s)).toBe(0);
    // sem engrenagens e sem raras: o nível 3 não compra e nada muda
    expect(comprarNo(s, 'cassius.escudo.3')).toBe(s);
    // comprar duas vezes o mesmo nível também não
    expect(comprarNo({ ...s, pecas: 999 }, 'cassius.escudo.1').pecas).toBe(999);
  });
});

// ---------------------------------------------------------------------------------------------- formatos de save
describe('formatos de save: carregar o antigo sem perder nada', () => {
  it('progresso bem antigo (só o básico) ganha o que falta e mantém o que tinha', () => {
    const p = validarProgresso({ versao: 1, iaAtual: 'gemini', trofeus: { gemini: 9 } })!;
    expect(p.iaAtual).toBe('gemini');
    expect(p.trofeus).toEqual({ claude: 0, chatgpt: 0, gemini: 9 });
    expect(p.xp).toEqual({ claude: 0, chatgpt: 0, gemini: 0 });
    expect(p.partidas).toEqual([]);
    expect(p.estatisticas.gemini.duelo).toEqual({ vitorias: 0, derrotas: 0, empates: 0 });
    expect(p.historia).toBeUndefined();
  });

  it('progresso inválido não é aceito (o jogo começa do zero em vez de quebrar)', () => {
    expect(validarProgresso(null)).toBeNull();
    expect(validarProgresso({ versao: 2, iaAtual: 'claude' })).toBeNull();
    expect(validarProgresso({ versao: 1, iaAtual: 'outra' })).toBeNull();
    expect(validarProgresso({ versao: 1, iaAtual: 'claude', partidas: 'x' })!.partidas).toEqual([]);
  });

  it('um save da História com todos os campos opcionais passa pela leitura sem perder nenhum', () => {
    const cheio: SaveHistoria = {
      ...criarSaveUnica(new Date('2026-12-01T10:00:00Z')),
      treinos: { forca: 2 }, feitos: ['3:forca'], tecnicas: ['contra-ataque'], pecas: 40, equipamento: ['bracelete'], escolhas: { rota: 'a' }, teste: false,
      notas: { fornalha: 6 }, quedas: { fornalha: 1 }, lembrou: ['x'], notaVista: true, roma: { segredos: ['forum'], pedidos: [], foragidos: ['foragido-tecla'], missoes: ['missao-foragido-tecla-2'] },
      arvore: { nos: ['cassius.final'], escolhas: { 'cassius.escudo': 'a' } }, raras: ['fornalha', 'fornalha+'], vestidas: { cassius: 'fornalha' }, emblemas: { cassius: ['fornalha'] },
      rarasGastas: 1, ludus: { medalha: 3, desafios: ['d1'], revividos: { fornalha: '2026-12-01' } }, quadro: { semana: '2026-48', conta: { a: 1 }, pagos: [] }, ondas: { recorde: 4, dia: '2026-12-01' },
    };
    const bruto = JSON.parse(JSON.stringify({ ...progressoInicial(), historia: [cheio] }));
    const lido = validarProgresso(bruto)!;
    expect(lido.historia).toEqual([cheio]);
    // o golpe final antigo ("cassius.final") continua valendo, lido como o nível 1, sem reescrever o save
    expect(nosDo(lido.historia![0]!)).toEqual(['cassius.final.1']);
    expect(lido.historia![0]!.arvore?.nos).toEqual(['cassius.final']);
  });

  it('juntar dois aparelhos na primeira vez: nenhum save some, e o mesmo save fica com a versão mais nova', () => {
    const base = progressoInicial();
    const s1 = { ...criarSave('claude', new Date('2026-12-01T00:00:00Z')), id: 'a', pecas: 5 };
    const s1novo = { ...s1, pecas: 30, raras: ['fornalha'], atualizadoEm: '2026-12-10T00:00:00.000Z' };
    const s2 = { ...criarSave('gemini', new Date('2026-12-02T00:00:00Z')), id: 'b' };
    const s3 = { ...criarSave('chatgpt', new Date('2026-12-03T00:00:00Z')), id: 'c' };
    const local: Progresso = { ...base, historia: [s1novo, s2], historiaSegredos: ['chave-1'], atualizadoEm: '2026-12-01T00:00:00.000Z' };
    const nuvem: Progresso = { ...base, historia: [s1, s3], historiaSegredos: ['chave-2'], atualizadoEm: '2026-12-05T00:00:00.000Z' };
    const j = juntarProgresso(local, nuvem, true);
    const porId = Object.fromEntries((j.historia ?? []).map((s) => [s.id, s]));
    expect(Object.keys(porId).sort()).toEqual(['a', 'b', 'c']);
    expect(porId.a).toEqual(s1novo);
    expect(new Set(j.historiaSegredos)).toEqual(new Set(['chave-1', 'chave-2']));
  });

  it('juntar com um lado sem saves (progresso antigo) não apaga os saves do outro', () => {
    const s = { ...criarSave('claude'), id: 'so-aqui' };
    const local: Progresso = { ...progressoInicial(), historia: [s] };
    const nuvem = validarProgresso({ versao: 1, iaAtual: 'claude' })!;
    expect(juntarProgresso(local, nuvem, true).historia).toEqual([s]);
    expect(juntarProgresso(nuvem, local, true).historia).toEqual([s]);
  });
});
