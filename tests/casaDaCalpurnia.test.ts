import { beforeEach, describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { DIA, livreRoma, novaRoma, presente, type EstadoRoma } from '../src/game/roma/romaNova';
import {
  CHAVE_OBJETOS, DONOS, NADA, contexto, falarCom, guardarObjetos, lerObjetos, pedidosAtivos, pistaDasPedrinhas, tentarPegar, usarPonto, type EstadoObjetos,
} from '../src/game/roma/objetosDaHistoria';
import { NETO_DA_PESSOA, PESSOAS_NETOS, PISTAS } from '../src/game/roma/netosDaCasa';
import { brilhosPerto, lugaresQueBrilham } from '../src/game/roma/brilhoDosObjetos';

/**
 * A CASA DO RELOJOEIRO, DEPOIS DO LUCAS JOGAR (10/12/2026): a avó fala uma coisa diferente para cada coisa, os
 * netos moram lá, as pistas das pedrinhas ficam mais claras, os pedidos aparecem e os objetos brilham de perto.
 */
const ro = romaNova();
const s0 = novaRoma(ro);
const em = (f: number): EstadoRoma => ({ ...s0, relogio: DIA * f });
const MANHA = 0.15;
const TARDE = 0.5;
const NOITE = 0.8;
const naCasa = contexto('cassius', 'calpurnia', true, DIA * MANHA);
const textos = (r: { falas: { texto: string }[] }) => r.falas.map((f) => f.texto).join(' ');
const semEmoji = (t: string) => !/\p{Extended_Pictographic}/u.test(t) && !/subura/i.test(t);

/** As coisas quaisquer (sem objeto da história) dos móveis de um lugar: [título do móvel, nome da coisa]. */
function coisasQuaisquer(andar: (a: string) => boolean): [string, string][] {
  const pares = new Map<string, [string, string]>();
  for (const c of ro.coisas.filter((k) => andar(k.andar) && k.guardado))
    for (const pt of c.guardado!.partes) for (const it of pt.itens) if (!it.objeto) pares.set(`${c.guardado!.titulo}|${it.nome}`, [c.guardado!.titulo, it.nome]);
  return [...pares.values()];
}

describe('a Casa do Relojoeiro: a avó, os netos, as pistas e o brilho', () => {
  beforeEach(() => localStorage.removeItem(CHAVE_OBJETOS));

  it('a avó fala uma coisa diferente para cada coisa que se pega (e outra, pegando de novo)', () => {
    const pares = coisasQuaisquer((a) => a.startsWith('sala:casa-casa-calpurnia'));
    expect(pares.length).toBeGreaterThan(40);
    const primeiras = new Set<string>();
    for (const [movel, nome] of pares) {
      const r1 = tentarPegar(NADA, { nome }, naCasa, movel);
      const r2 = tentarPegar(r1.e, { nome }, naCasa, movel);
      const t1 = textos(r1);
      const t2 = textos(r2);
      expect(r1.pegou, nome).toBeUndefined();
      expect(r1.falas[0]!.nome).toBe('Dona Calpúrnia');
      expect(t1, `${movel}: ${nome}`).not.toBe(DONOS.calpurnia.generico);
      expect(t2, `${movel}: ${nome} (de novo)`).not.toBe(t1);
      expect(semEmoji(t1) && semEmoji(t2)).toBe(true);
      expect(primeiras.has(t1), `repetiu: ${t1}`).toBe(false);
      primeiras.add(t1);
    }
    // a terceira vez volta para a primeira fala (em roda), e cada coisa conta as suas vezes
    const [m, n] = pares[0]!;
    let e = NADA;
    for (let i = 0; i < 2; i++) e = tentarPegar(e, { nome: n }, naCasa, m).e;
    expect(textos(tentarPegar(e, { nome: n }, naCasa, m))).toBe(textos(tentarPegar(NADA, { nome: n }, naCasa, m)));
    // sem a avó em casa, continua "Não é meu."
    expect(tentarPegar(NADA, { nome: 'Anel' }, contexto('cassius', 'calpurnia', false, DIA * TARDE), 'A cômoda da avó').falas[0]!.texto).toBe('Não é meu.');
  });

  it('a Lívia também fala de cada coisa do quarto dela; as recusas mudam pedindo de novo', () => {
    const ctxL = contexto('cassius', 'livia', true, DIA * MANHA);
    const pares = coisasQuaisquer((a) => a === 'sala:casa-biblioteca').filter(([t]) => /da Lívia/.test(t));
    expect(pares.length).toBeGreaterThanOrEqual(6);
    const ditas = pares.map(([movel, nome]) => textos(tentarPegar(NADA, { nome }, ctxL, movel)));
    expect(new Set(ditas).size).toBe(ditas.length);
    const minerva = { nome: 'Boneca', objeto: 'minerva' };
    const r1 = tentarPegar(NADA, minerva, ctxL);
    expect(textos(tentarPegar(r1.e, minerva, ctxL))).not.toBe(textos(r1));
  });

  it('os netos moram lá: de manhã e de noite em casa (de tarde, no mercado com a avó), andando no chão livre', () => {
    const netos = ro.pessoas.filter((p) => NETO_DA_PESSOA[p.id]);
    expect(netos.map((p) => p.id).sort()).toEqual(PESSOAS_NETOS.map((p) => p.id).sort());
    for (const p of netos) {
      expect(p.andar.startsWith('sala:casa-casa-calpurnia'), p.id).toBe(true);
      expect(p.visual?.corpo, p.id).toBe('crianca');
      expect(presente(p, em(TARDE)), p.id).toBe(false);
      // cada ponto e o caminho reto entre eles (as pessoas andam em linha reta) ficam no chão livre
      p.rota.forEach(([x, y], i) => {
        const [x2, y2] = p.rota[(i + 1) % p.rota.length]!;
        for (let t = 0; t <= 1; t += 0.1) expect(livreRoma(ro, p.andar, x + (x2 - x) * t + 0.5, y + (y2 - y) * t + 0.8), `${p.id} entre ${x},${y} e ${x2},${y2}`).toBe(true);
      });
    }
    // de manhã e de noite, cada neto está em casa uma vez só (nunca os dois "Pérsios" ao mesmo tempo)
    for (const f of [MANHA, NOITE])
      for (const n of ['clelia', 'persio']) expect(netos.filter((p) => NETO_DA_PESSOA[p.id] === n && presente(p, em(f))), `${n} ${f}`).toHaveLength(1);
    // a Clélia de noite está no sótão (as estrelas); o Pérsio de manhã fugiu para a sala de brinquedos
    expect(netos.find((p) => p.id === 'clelia-noite')!.andar).toBe('sala:casa-casa-calpurnia-2');
    const persio = netos.find((p) => p.id === 'persio')!;
    for (const [x, y] of persio.rota) expect(x >= 37 && x <= 46 && y >= 1 && y <= 8).toBe(true);
  });

  it('o pedido aparece, e as pistas das pedrinhas mudam com o que já foi achado (e ficam mais claras)', () => {
    expect(pedidosAtivos(NADA)).toEqual([]);
    // a primeira conversa: o pedido
    let r = falarCom('calpurnia', NADA, 'cassius')!;
    expect(textos(r)).toContain('PEDIDO DA DONA CALPÚRNIA');
    let e = r.e;
    expect(pedidosAtivos(e).map((p) => p.id)).toEqual(['pedrinhas']);
    // as pistas da pedrinha do sótão ficam mais claras; a terceira diz o lugar
    const ditas: string[] = [];
    for (let i = 0; i < 3; i++) {
      r = falarCom('calpurnia', e, 'cassius')!;
      ditas.push(textos(r));
      e = r.e;
    }
    expect(ditas).toEqual(PISTAS['pedrinha-1']!.calpurnia);
    expect(ditas[2]).toContain('baú dos brinquedos');
    // perguntando mais, fica na mais clara
    expect(textos(falarCom('calpurnia', e, 'cassius')!)).toBe(ditas[2]);
    // achou a do sótão: ela manda pôr no tabuleiro; posta, a pista passa para a próxima (a da taverna)
    e = tentarPegar(e, { nome: 'Pedrinha preta', objeto: 'pedrinha-1' }, contexto('cassius', 'calpurnia', false, 0)).e;
    expect(textos(falarCom('calpurnia', e, 'cassius')!)).toContain('tabuleiro');
    e = usarPonto('tabuleiro', e, naCasa)!.e;
    expect(pedidosAtivos(e)[0]!.texto).toContain('1 de 3');
    expect(textos(falarCom('calpurnia', e, 'cassius')!)).toBe(PISTAS['pedrinha-3']!.calpurnia[0]);
    // o Pérsio sabe da escola: a última pista leva até a Lívia (a cópia para a mesa do Mestre Lino)
    let p = falarCom('persio', e, 'cassius')!;
    expect(p.pessoa).toBe('persio');
    expect(p.falas[0]!.nome).toBe('Pérsio');
    for (let i = 0; i < 2; i++) p = falarCom('persio', p.e, 'cassius')!;
    expect(textos(p)).toContain('Lívia');
    // a Clélia sabe da taverna; a mesma pista de manhã e de noite (é a mesma menina)
    const c1 = falarCom('clelia', e, 'cassius')!;
    expect(textos(c1)).toBe(PISTAS['pedrinha-3']!.clelia[0]);
    expect(textos(falarCom('clelia-noite', c1.e, 'cassius')!)).toBe(PISTAS['pedrinha-3']!.clelia[1]);
    // com as três: sem pista de pedrinha, e o pedido sai da lista
    e = { ...e, foram: [...e.foram, 'pedrinha-2', 'pedrinha-3'], marcos: [...e.marcos, 'moinho-inteiro'] };
    expect(pistaDasPedrinhas(e, 'calpurnia')).toBe(null);
    expect(pedidosAtivos(e).some((x) => x.id === 'pedrinhas')).toBe(false);
    const barris = falarCom('calpurnia', e, 'cassius')!;
    expect(textos(barris)).toContain('barris');
    expect(pedidosAtivos(barris.e).map((x) => x.id)).toContain('barris');
  });

  it('os netos contam do pedido da avó, e depois do jogo falam da casa', () => {
    const r = falarCom('clelia', NADA, 'helios', 'manha')!;
    expect(r.e.marcos).toContain('pedido-moinho');
    expect(textos(r)).toContain('PEDIDO DA DONA CALPÚRNIA');
    const fim: EstadoObjetos = { ...NADA, foram: ['pedrinha-1', 'pedrinha-2', 'pedrinha-3'], marcos: ['pedido-moinho', 'moinho-inteiro', 'livia-contou-dos-barris'] };
    expect(textos(falarCom('persio', fim, 'helios')!)).toContain('barris');
    expect(textos(falarCom('clelia-noite', fim, 'helios', 'noite')!)).toContain('luneta');
    // o papo muda a cada conversa
    let e = { ...fim, marcos: [...fim.marcos, 'persio-falou-dos-barris', 'persio-falou-do-moinho'] };
    const ditas = new Set<string>();
    for (let i = 0; i < 3; i++) {
      const p = falarCom('persio', e, 'helios')!;
      ditas.add(textos(p));
      e = p.e;
    }
    expect(ditas.size).toBe(3);
  });

  it('o berço do sótão continua um mistério: a avó só muda de assunto (uma vez)', () => {
    const b = usarPonto('berco', NADA, naCasa)!;
    expect(b.e.marcos).toContain('viu-o-berco');
    const r = falarCom('calpurnia', { ...b.e, marcos: [...b.e.marcos, 'pedido-moinho'] }, 'octavius')!;
    expect(r.falas[0]!.quem).toBe('octavius');
    expect(textos(r)).toContain('outra coisa');
    expect(textos(falarCom('calpurnia', r.e, 'octavius')!)).not.toContain('outra coisa');
  });

  it('a Lívia pede a chavinha e dá pistas até o Marcelo; o pedido some quando a chave volta', () => {
    const ctxL = contexto('cassius', 'livia', true, DIA * MANHA);
    const caixinha = { nome: 'Caixinha', objeto: 'caixinha-trancada' };
    let e = tentarPegar(NADA, caixinha, ctxL).e;
    expect(pedidosAtivos(e).map((p) => p.id)).toEqual(['chavinha']);
    let r = falarCom('livia-casa', e, 'cassius')!;
    for (let i = 0; i < 2; i++) r = falarCom('livia-casa', r.e, 'cassius')!;
    expect(textos(r)).toContain('Marcelo');
    e = { ...r.e, tem: ['chave-da-caixinha'] };
    expect(pedidosAtivos(e)[0]!.texto).toContain('Devolver');
    e = falarCom('livia-casa', e, 'cassius')!.e;
    expect(pedidosAtivos(e)).toEqual([]);
  });

  it('o brilho: só perto, só do que ainda dá para pegar ou abrir', () => {
    const ids = lugaresQueBrilham(ro, NADA).map((l) => l.id);
    const comoda = ro.coisas.find((c) => c.guardado?.titulo === 'A cômoda da avó')!;
    const bau = ro.coisas.find((c) => c.guardado?.titulo === 'O baú dos brinquedos')!;
    const roupa = ro.coisas.find((c) => c.guardado?.titulo === 'A cômoda dos netos')!;
    expect(ids).toContain(comoda.id);
    expect(ids).toContain(bau.id);
    expect(ids).toContain('historia-achados-e-perdidos');
    expect(ids).not.toContain(roupa.id); // só roupa: não brilha
    // os barris só depois de saber deles; o tabuleiro só com pedrinha na mão
    const barris = ro.coisas.find((c) => c.historia === 'barris-do-avo')!;
    expect(ids).not.toContain(barris.id);
    expect(lugaresQueBrilham(ro, { ...NADA, tem: ['chave-do-avo'] }).map((l) => l.id)).toContain(barris.id);
    expect(lugaresQueBrilham(ro, { ...NADA, marcos: ['livia-contou-dos-barris'] }).map((l) => l.id)).toContain(barris.id);
    expect(lugaresQueBrilham(ro, { ...NADA, tem: ['engrenagem-numero-1'], marcos: ['livia-contou-dos-barris'] }).map((l) => l.id)).not.toContain(barris.id);
    const tab = ro.coisas.find((c) => c.historia === 'tabuleiro')!;
    expect(ids).not.toContain(tab.id);
    expect(lugaresQueBrilham(ro, { ...NADA, tem: ['pedrinha-1'] }).map((l) => l.id)).toContain(tab.id);
    // pegou: some (a pedrinha do sótão); os achados e perdidos só apagam sem nada para levar
    const pegou: EstadoObjetos = { ...NADA, foram: ['pedrinha-1', 'pedrinha-3'], tem: ['chave-da-caixinha'] };
    const depois = lugaresQueBrilham(ro, pegou).map((l) => l.id);
    expect(depois).not.toContain(bau.id);
    expect(depois).not.toContain('historia-achados-e-perdidos');
    expect(depois).toContain(comoda.id);
    // de perto brilha, de longe não; noutro andar, não
    const perto = { ...em(MANHA), andar: comoda.andar, x: comoda.x + 0.5, y: comoda.y + 1.5 };
    expect(brilhosPerto(ro, perto, NADA).map((l) => l.id)).toContain(comoda.id);
    expect(brilhosPerto(ro, { ...perto, y: comoda.y + 6 }, NADA).map((l) => l.id)).not.toContain(comoda.id);
    expect(brilhosPerto(ro, { ...perto, andar: 'sala:casa-casa-calpurnia-2' }, NADA).map((l) => l.id)).not.toContain(comoda.id);
    // o bilhete PARA QUEM VIER só brilha de tarde (quando ele está lá)
    const bilhete = ro.coisas.find((c) => c.historia === 'bilhete-quem-vier')!;
    const junto = (f: number) => ({ ...em(f), andar: bilhete.andar, x: bilhete.x + 0.5, y: bilhete.y + 1.2 });
    expect(brilhosPerto(ro, junto(TARDE), NADA).map((l) => l.id)).toContain(bilhete.id);
    expect(brilhosPerto(ro, junto(MANHA), NADA).map((l) => l.id)).not.toContain(bilhete.id);
  });

  it('as contagens novas ficam na chave própria e o que já estava guardado continua valendo', () => {
    const antigo: EstadoObjetos = { tem: ['cano-fa'], emprestados: [], foram: [], marcos: ['x'] };
    guardarObjetos(antigo);
    expect(lerObjetos()).toEqual(antigo);
    const e = tentarPegar(antigo, { nome: 'Anel' }, naCasa, 'A cômoda da avó').e;
    expect(e.vezes).toEqual({ 'pegar:calpurnia:A cômoda da avó:Anel': 1 });
    guardarObjetos(e);
    expect(lerObjetos()).toEqual(e);
    localStorage.setItem(CHAVE_OBJETOS, JSON.stringify({ ...antigo, vezes: { a: 2, b: 'x', c: -1 } }));
    expect(lerObjetos().vezes).toEqual({ a: 2 });
  });
});
