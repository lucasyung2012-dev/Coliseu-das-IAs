import { beforeEach, describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { DIA, aindaLa, livreRoma, novaRoma, type EstadoRoma, type Heroi } from '../src/game/roma/romaNova';
import {
  ACHADOS_E_PERDIDOS, CHAVE_OBJETOS, DA_MOCHILA, DONOS, NADA, OBJETOS, PEDRINHAS, contexto, donoDaSala, donoEmCasa, falarCom, guardarObjetos, jaPegou, lerObjetos,
  donoDoLugar, pegos, semOsPegos, tentarPegar, usarPonto, type EstadoObjetos,
} from '../src/game/roma/objetosDaHistoria';
import { ICONES } from '../src/ui/pixel/Icones';
import { validarProgresso } from '../src/game/progresso';

const ro = romaNova();
const s0 = novaRoma(ro);
const em = (f: number): EstadoRoma => ({ ...s0, relogio: DIA * f });
const MANHA = 0.15;
const TARDE = 0.5;
const NOITE = 0.8;
const ctx = (dono: 'livia' | 'calpurnia' | 'fio' | 'marcelo' | null, emCasa: boolean, heroi: Heroi = 'cassius', f = MANHA) => contexto(heroi, dono, emCasa, DIA * f);
const coisa = (id: string) => ro.coisas.find((c) => c.id === id || c.historia === id);
const itemDe = (titulo: string, objeto: string) => {
  const c = ro.coisas.find((k) => k.guardado?.titulo === titulo && k.guardado.partes.some((pt) => pt.itens.some((it) => it.objeto === objeto)));
  return c?.guardado?.partes.flatMap((pt) => pt.itens).find((it) => it.objeto === objeto);
};

describe('os objetos da história', () => {
  beforeEach(() => localStorage.removeItem(CHAVE_OBJETOS));

  it('cada objeto da mochila tem nome, desenho em pixel, texto, onde achou e para que serve (sem emoji)', () => {
    expect(DA_MOCHILA.length).toBeGreaterThanOrEqual(10);
    for (const o of DA_MOCHILA) {
      expect(ICONES, o.id).toContain(o.icone);
      for (const t of [o.nome, o.texto, o.onde, o.paraQue]) {
        expect(t.length, o.id).toBeGreaterThan(3);
        expect(/\p{Extended_Pictographic}/u.test(t), o.id).toBe(false);
        expect(/subura/i.test(t), o.id).toBe(false);
      }
    }
  });

  it('cada objeto está num lugar da cidade (num móvel, no chão ou num ponto da história)', () => {
    const nosMoveis = new Set(ro.coisas.flatMap((c) => c.guardado?.partes.flatMap((pt) => pt.itens.map((it) => it.objeto)) ?? []));
    const noChao = new Set(ro.coisas.map((c) => c.objetoNoChao));
    // os que vêm de uma conversa ou de um ponto (a caixinha, os barris, a escola, o caderno)
    const deOutroJeito = new Set(['bilhete-do-mestre', 'engrenagem-numero-1', 'pedrinha-2', 'pena-dos-copistas', 'fabulas-queimadas', 'fabulas-costuradas', 'cartao-de-leitor']);
    for (const o of Object.values(OBJETOS)) expect(nosMoveis.has(o.id) || noChao.has(o.id) || deOutroJeito.has(o.id), o.id).toBe(true);
    for (const p of ['luneta', 'retrato', 'tear', 'cavalinho', 'piao', 'tabuleiro', 'barris-do-avo', 'bilhete-quem-vier', 'entrega-escola', 'caderno-no-porao', 'cano-no-chao', 'chaves-no-chao'])
      expect(coisa(p), p).toBeDefined();
    expect(ro.coisas.find((c) => c.id === 'historia-achados-e-perdidos')?.guardado).toBe(ACHADOS_E_PERDIDOS);
  });

  it('o que cai na rua fica num lugar onde o gladiador chega', () => {
    for (const p of ['cano-no-chao', 'chaves-no-chao']) {
      const c = coisa(p)!;
      expect(c.andar).toBe('rua');
      expect(livreRoma(ro, 'rua', c.x + 0.5, c.y + 0.8), p).toBe(true);
    }
  });

  it('a casa tem dono, e a rotina diz quando ele está em casa (a Lívia e a Dona Calpúrnia saem de tarde)', () => {
    expect(donoDaSala('sala:casa-casa-calpurnia')).toBe('calpurnia');
    expect(donoDaSala('sala:casa-casa-calpurnia-2')).toBe('calpurnia');
    // a oficina da Ctesíbia (o prédio 'relojoeiro') não é da Dona Calpúrnia
    expect(donoDaSala('sala:casa-relojoeiro')).toBe(null);
    // a Lívia mora num quarto dentro da Biblioteca: só o quarto é dela, não a Biblioteca inteira
    const estante = coisa('estante-livia')!;
    expect(donoDoLugar(ro, estante.andar, estante.x - 1, estante.y)).toBe('livia');
    expect(donoDoLugar(ro, estante.andar, 24, 30)).toBe(null);
    expect(donoDaSala('sala:casa-biblioteca')).toBe(null);
    expect(donoDoLugar(ro, 'sala:casa-oficina-fio', 2, 2)).toBe('fio');
    expect(donoDaSala('sala:casa-oficina-fio-1')).toBe('fio');
    expect(donoDaSala('sala:casa-taverna')).toBe('marcelo');
    expect(donoDaSala('rua')).toBe(null);
    expect(donoEmCasa(ro, em(MANHA), 'livia')).toBe(true);
    expect(donoEmCasa(ro, em(TARDE), 'livia')).toBe(false);
    expect(donoEmCasa(ro, em(NOITE), 'livia')).toBe(true);
    expect(donoEmCasa(ro, em(MANHA), 'calpurnia')).toBe(true);
    expect(donoEmCasa(ro, em(TARDE), 'calpurnia')).toBe(false);
    expect(donoEmCasa(ro, em(TARDE), 'marcelo')).toBe(true);
    for (const d of Object.values(DONOS)) expect(ro.pessoas.some((p) => p.id === d.pessoa), d.pessoa).toBe(true);
  });

  it('DONO FORA: coisa qualquer, "Não é meu."; o perdido e o deixado vão para a mochila', () => {
    const r = tentarPegar(NADA, { nome: 'Túnica' }, ctx('livia', false));
    expect(r.falas[0]).toEqual({ quem: 'cassius', texto: 'Não é meu.' });
    expect(r.pegou).toBeUndefined();
    // a chave do avô não é perdida: sem a Dona Calpúrnia, não sai
    expect(tentarPegar(NADA, itemDe('A cômoda da avó', 'chave-do-avo')!, ctx('calpurnia', false)).pegou).toBeUndefined();
    // a pedrinha perdida no baú dos brinquedos sai
    const p = tentarPegar(NADA, itemDe('O baú dos brinquedos', 'pedrinha-1')!, ctx('calpurnia', false, 'helios'));
    expect(p.pegou).toBe('pedrinha-1');
    expect(p.falas[0]!.quem).toBe('helios');
  });

  it('DONO EM CASA: dá, empresta, recusa com motivo, ou pede um favor', () => {
    // coisa qualquer: o dono pede para deixar
    const g = tentarPegar(NADA, { nome: 'Túnica' }, ctx('livia', true));
    expect(g.falas[0]!.quem).toBe('livia');
    expect(g.pegou).toBeUndefined();
    // empresta
    const e1 = tentarPegar(NADA, itemDe('A cômoda da avó', 'chave-do-avo')!, ctx('calpurnia', true));
    expect(e1.pegou).toBe('chave-do-avo');
    expect(e1.falas[0]!.nome).toBe('Dona Calpúrnia');
    expect(e1.e.emprestados).toEqual(['chave-do-avo']);
    // recusa (as cartas) e a recusa muda depois da caixinha aberta
    expect(tentarPegar(NADA, itemDe('O baú da Lívia', 'cartas-fechadas')!, ctx('livia', true)).pegou).toBeUndefined();
    const caixinha = itemDe('O baú da Lívia', 'caixinha-trancada')!;
    const antes = tentarPegar(NADA, caixinha, ctx('livia', true)).falas.map((f) => f.texto).join(' ');
    const depois = tentarPegar({ ...NADA, marcos: ['caixinha-aberta'] }, caixinha, ctx('livia', true)).falas.map((f) => f.texto).join(' ');
    expect(antes).toContain('chave sumiu');
    expect(depois).toContain('aberta');
    // favor: a cópia vai para a mochila como entrega, e as outras cópias continuam no móvel
    const f = tentarPegar(NADA, itemDe('A escrivaninha da Lívia', 'copia-dos-porques')!, ctx('livia', true));
    expect(f.pegou).toBe('copia-dos-porques');
    expect(f.falas.map((x) => x.texto).join(' ')).toContain('Mestre Lino');
    const escrivaninha = ro.coisas.find((c) => c.guardado?.titulo === 'A escrivaninha da Lívia')!.guardado!;
    expect(semOsPegos(escrivaninha, f.e).partes[1]!.itens.some((it) => it.objeto === 'copia-dos-porques')).toBe(true);
    // o Marcelo dá o que está nos achados e perdidos
    const m = tentarPegar(NADA, ACHADOS_E_PERDIDOS.partes[0]!.itens[0]!, ctx('marcelo', true));
    expect(m.pegou).toBe('chave-da-caixinha');
    expect(m.falas[0]!.nome).toBe('Marcelo, o taverneiro');
    // o Fio não dá as coisas da irmã
    expect(tentarPegar(NADA, { nome: 'Flautinha', objeto: 'coisas-da-eco' }, ctx('fio', true)).falas[0]!.texto).toContain('minha irmã');
  });

  it('A CAIXINHA: a chave dos achados e perdidos volta para a Lívia, e ela dá a primeira lição', () => {
    let e: EstadoObjetos = tentarPegar(NADA, ACHADOS_E_PERDIDOS.partes[0]!.itens[0]!, ctx('marcelo', true)).e;
    expect(semOsPegos(ACHADOS_E_PERDIDOS, e).partes[0]!.itens.some((it) => it.objeto === 'chave-da-caixinha')).toBe(false);
    const r = falarCom('livia-casa', e, 'cassius')!;
    e = r.e;
    expect(e.tem).toEqual(['bilhete-do-mestre']);
    expect(e.foram).toEqual(['chave-da-caixinha']);
    expect(e.marcos).toContain('caixinha-aberta');
    expect(r.falas.some((f) => f.quem === 'cassius')).toBe(true);
    // falando de novo, nada mais para devolver: a Lívia fala as falas de sempre
    expect(falarCom('livia-casa', e, 'cassius')).toBe(null);
  });

  it('AS TRÊS PEDRINHAS voltam para o tabuleiro, e a Dona Calpúrnia conta dos barris do avô', () => {
    let e: EstadoObjetos = { ...NADA, tem: ['pedrinha-1'] };
    expect(usarPonto('tabuleiro', NADA, ctx('calpurnia', true))).toBe(null);
    e = usarPonto('tabuleiro', e, ctx('calpurnia', true))!.e;
    expect(e.foram).toEqual(['pedrinha-1']);
    e = { ...e, tem: ['pedrinha-2', 'pedrinha-3'] };
    const r = usarPonto('tabuleiro', e, ctx('calpurnia', true))!;
    expect(r.e.marcos).toContain('moinho-inteiro');
    expect(r.dePerto?.fala?.nome).toBe('Dona Calpúrnia');
    expect(PEDRINHAS.every((p) => r.e.foram.includes(p))).toBe(true);
    // a Lívia não tem nada a ver com os barris (não é a casa dela)
    expect(falarCom('livia-casa', r.e, 'octavius')).toBe(null);
    const conta = falarCom('calpurnia', r.e, 'octavius')!;
    expect(conta.falas.map((f) => f.texto).join(' ')).toContain('minha cômoda');
    expect(conta.e.marcos).toContain('livia-contou-dos-barris'); // o marco guardado continua com o nome antigo
    // falando de novo, ela não conta outra vez: diz onde fica a chave (10/12: ela sempre tem o que dizer)
    const deNovo = falarCom('calpurnia', conta.e, 'octavius')!;
    expect(deNovo.falas.map((f) => f.texto).join(' ')).toContain('gaveta do meio');
    expect(deNovo.e.marcos).toEqual(conta.e.marcos);
  });

  it('OS BARRIS DO AVÔ: a chave emprestada abre, sai a engrenagem número 1, a chave volta e a Dédala explica', () => {
    expect(usarPonto('barris-do-avo', NADA, ctx('calpurnia', true))).toBe(null);
    let e = tentarPegar(NADA, itemDe('A cômoda da avó', 'chave-do-avo')!, ctx('calpurnia', true)).e;
    const r = usarPonto('barris-do-avo', e, ctx('calpurnia', true, 'octavius'))!;
    expect(r.pegou).toBe('engrenagem-numero-1');
    e = r.e;
    // abrir de novo não dá outra engrenagem
    expect(usarPonto('barris-do-avo', e, ctx('calpurnia', true))!.e).toBe(e);
    const volta = falarCom('calpurnia', e, 'octavius')!;
    expect(volta.e.emprestados).toEqual([]);
    expect(volta.e.foram).toContain('chave-do-avo');
    const dedala = falarCom('dedala', volta.e, 'octavius')!;
    expect(dedala.falas[0]!.nome).toContain('Dédala');
    expect(dedala.e.tem).toContain('engrenagem-numero-1'); // ela não fica com a engrenagem: "não antes"
    expect(falarCom('dedala', dedala.e, 'octavius')).toBe(null);
  });

  it('A CÓPIA PARA A ESCOLA: o favor da Lívia vira uma pedrinha na mesa do Mestre Lino', () => {
    const e = tentarPegar(NADA, itemDe('A escrivaninha da Lívia', 'copia-dos-porques')!, ctx('livia', true)).e;
    expect(falarCom('livia-casa', e, 'helios')!.falas[0]!.texto).toContain('Mestre Lino');
    const r = usarPonto('entrega-escola', e, ctx(null, false))!;
    expect(r.e.tem).toEqual(['pedrinha-2']);
    expect(r.falas.map((f) => f.texto).join(' ')).toContain('Livro das Mil Perguntas');
    expect(r.e.foram).toContain('copia-dos-porques');
    expect(usarPonto('entrega-escola', r.e, ctx(null, false))).toBe(null);
  });

  it('O BILHETE PARA QUEM VIER só está lá de tarde, e leva até a luneta (que de noite mostra as três estrelas)', () => {
    const c = coisa('bilhete-quem-vier')!;
    expect(aindaLa(c, em(TARDE))).toBe(true);
    expect(aindaLa(c, em(MANHA))).toBe(false);
    const r = usarPonto('bilhete-quem-vier', NADA, ctx('livia', false, 'cassius', TARDE))!;
    expect(r.pegou).toBe('bilhete-para-quem-vier');
    expect(r.falas.map((f) => f.texto).join(' ')).toContain('luneta');
    // o bilhete aponta para lugares que existem: a biblioteca e o sótão da Casa do Relojoeiro
    expect(OBJETOS['bilhete-para-quem-vier']!.texto).toContain('Casa do Relojoeiro');
    expect(ro.predios.find((p) => p.id === 'casa-calpurnia')?.nome).toBe('Casa do Relojoeiro');
    expect(aindaLa(c, { ...em(TARDE), pegos: pegos(r.e) })).toBe(false);
    expect(usarPonto('luneta', NADA, ctx('livia', true, 'helios', MANHA))!.e.marcos).toEqual([]);
    expect(usarPonto('luneta', NADA, ctx('livia', true, 'helios', NOITE))!.e.marcos).toEqual(['viu-as-tres-estrelas']);
  });

  it('O CANO DO FÁ volta para o Fio; AS CHAVES DO ÁPIO abrem a grade do porão e o caderno volta para a Lívia', () => {
    let e = usarPonto('cano-no-chao', NADA, ctx(null, false))!.e;
    const fio = falarCom('fio-oficina', e, 'helios')!;
    expect(fio.e.marcos).toContain('canos-inteiros');
    e = usarPonto('chaves-no-chao', fio.e, ctx(null, false))!.e;
    expect(usarPonto('caderno-no-porao', e, ctx(null, false))).toBe(null);
    e = falarCom('apio', e, 'helios')!.e;
    expect(e.marcos).toContain('grade-do-porao');
    e = usarPonto('caderno-no-porao', e, ctx(null, false))!.e;
    expect(jaPegou(e, 'caderno-da-livia')).toBe(true);
    const livia = falarCom('livia-casa', e, 'helios')!;
    expect(livia.e.tem).toContain('pena-dos-copistas');
    expect(livia.falas.map((f) => f.texto).join(' ')).toContain('Fórum');
  });

  it('os pontos de olhar de perto (retrato, tear, brinquedos) têm o comentário de cada um', () => {
    for (const h of ['cassius', 'octavius', 'helios'] as Heroi[]) expect(usarPonto('retrato', NADA, ctx('livia', true, h))!.dePerto!.fala!.quem).toBe(h);
    expect(usarPonto('tear', NADA, ctx('calpurnia', true))!.dePerto!.fala!.nome).toBe('Dona Calpúrnia');
    expect(usarPonto('tear', NADA, ctx('calpurnia', false))!.dePerto!.fala!.quem).toBe('cassius');
    for (const p of ['cavalinho', 'piao']) expect(ICONES).toContain(usarPonto(p, NADA, ctx('calpurnia', true))!.dePerto!.icone);
  });

  it('guarda numa chave própria e lê de volta; lixo vira o começo', () => {
    expect(lerObjetos()).toEqual(NADA);
    const e: EstadoObjetos = { tem: ['cano-fa'], emprestados: [], foram: ['pedrinha-1'], marcos: ['x'] };
    guardarObjetos(e);
    expect(lerObjetos()).toEqual(e);
    localStorage.setItem(CHAVE_OBJETOS, '{"tem": 3, "marcos": ["a", 7]}');
    expect(lerObjetos()).toEqual({ ...NADA, marcos: ['a'] });
    localStorage.setItem(CHAVE_OBJETOS, 'não é json');
    expect(lerObjetos()).toEqual(NADA);
  });
});

describe('os saves de ninguém mudam (o Lucas: "nunca mexa nos saves de ninguém")', () => {
  it('um save do jeito antigo carrega igualzinho, e pegar e devolver objetos não toca nele', () => {
    // um save do formato antigo (antes dos objetos da história), como está no aparelho de alguém
    const antigo = {
      id: 'h-antigo', gladiador: 'claude', capitulo: 4, cena: 51, concluidos: [1, 2, 3], criadoEm: '2026-11-22T10:00:00.000Z', atualizadoEm: '2026-11-30T10:00:00.000Z',
      unica: true, pecas: 37, equipamento: ['bracelete'], roma: { segredos: ['forum'], foragidos: ['foragido-tecla'] }, notas: { fornalha: 5 },
    };
    const bruto = JSON.stringify({ versao: 1, iaAtual: 'claude', trofeus: { claude: 3, chatgpt: 0, gemini: 0 }, historia: [antigo] });
    localStorage.setItem('coliseu.progresso.v1', bruto);
    // o mesmo caminho que o jogo usa para ler o aparelho
    const lido = validarProgresso(JSON.parse(localStorage.getItem('coliseu.progresso.v1')!))?.historia?.find((h) => h.id === 'h-antigo');
    expect(lido).toEqual(antigo);
    // jogar com os objetos (pegar, devolver, guardar) só mexe na chave própria
    let e = usarPonto('cano-no-chao', NADA, contexto('cassius', null, false, 0))!.e;
    e = falarCom('fio-oficina', e, 'cassius')!.e;
    guardarObjetos(e);
    expect(localStorage.getItem('coliseu.progresso.v1')).toBe(bruto);
    expect(Object.keys(lido!)).not.toContain('objetos');
  });
});
