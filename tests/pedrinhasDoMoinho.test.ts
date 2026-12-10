import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { DIA, atravessar, baseDe, entrarNaSala, novaRoma, pertoRoma, presente, sairDaSala, type Andar, type EstadoRoma } from '../src/game/roma/romaNova';
import {
  DONOS, NADA, PEDRINHAS, contexto, donoDoLugar, donoEmCasa, falarCom, pedidosAtivos, semOsPegos, tentarPegar, usarPonto, type EstadoObjetos, type Resultado,
} from '../src/game/roma/objetosDaHistoria';

/**
 * AS TRÊS PEDRINHAS DO MOINHO, DE PONTA A PONTA (10/12/2026, o Lucas: "O menino tá pedindo pra ir pra Lívia, eu
 * fui pra Lívia e ela não falou nada da pedrinha, ou da escola."). Anda pela cidade com as mesmas funções que a
 * tela usa (pertoRoma, entrarNaSala, atravessar, falarCom, usarPonto, tentarPegar), de manhã, e põe as três
 * pedrinhas no tabuleiro. E confere a pista em cada hora do dia: quem falta diz onde e quando achar.
 */
const ro = romaNova();
const MANHA = 0.15;
const TARDE = 0.5;
const NOITE = 0.8;
const textos = (r: { falas: { texto: string }[] }) => r.falas.map((f) => f.texto).join(' ');

/** O mesmo caminho do botão de usar (RomaNova.tsx: interagir), sem a tela. */
function usar(s: EstadoRoma, e: EstadoObjetos, oQue?: string): { s: EstadoRoma; e: EstadoObjetos; r?: Resultado; alvo: ReturnType<typeof pertoRoma> } {
  const alvo = pertoRoma(ro, s);
  const d = donoDoLugar(ro, s.andar, Math.floor(s.x), Math.floor(s.y));
  const ctx = contexto(s.quem ?? 'cassius', d, !!d && donoEmCasa(ro, s, d), s.relogio);
  if (!alvo) return { s, e, alvo };
  if (alvo.tipo === 'pessoa') {
    const r = falarCom(alvo.p.id, e, s.quem ?? 'cassius', ctx.hora);
    return { s, e: r?.e ?? e, r: r ?? undefined, alvo };
  }
  if (alvo.tipo === 'coisa' && alvo.c.historia && !alvo.c.guardado) {
    const r = usarPonto(alvo.c.historia, e, ctx);
    return { s, e: r?.e ?? e, r: r ?? undefined, alvo };
  }
  if (alvo.tipo === 'coisa' && alvo.c.guardado) {
    // o móvel aberto (só o que ainda está nele) e pegar a coisa pedida
    const g = semOsPegos(alvo.c.guardado, e);
    const item = g.partes.flatMap((pt) => pt.itens).find((it) => it.objeto === oQue);
    if (!item) return { s, e, alvo };
    const r = tentarPegar(e, item, ctx, g.titulo);
    return { s, e: r.e, r, alvo };
  }
  if (alvo.tipo === 'porta') return { s: entrarNaSala(ro, s, alvo.predio), e, alvo };
  if (alvo.tipo === 'passagem') return { s: atravessar(s, alvo.g), e, alvo };
  return { s, e, alvo };
}

/** Na frente de uma pessoa (olhando para ela). */
const naFrenteDe = (s: EstadoRoma, id: string): EstadoRoma => {
  const p = ro.pessoas.find((q) => q.id === id)!;
  const at = s.pessoas[id]!;
  return { ...s, andar: p.andar, x: at.x, y: at.y + 0.6, dir: 'cima' };
};
/** Na frente de uma coisa. */
const naFrenteDaCoisa = (s: EstadoRoma, achar: (c: (typeof ro.coisas)[number]) => boolean): EstadoRoma => {
  const c = ro.coisas.find(achar)!;
  expect(c).toBeDefined();
  return { ...s, andar: c.andar, x: c.x + 0.5, y: c.y + 1.4, dir: 'cima' };
};
/** Na porta de um prédio (na rua). */
const naPorta = (s: EstadoRoma, id: string): EstadoRoma => {
  const p = ro.predios.find((q) => q.id === id)!;
  return { ...s, andar: 'rua', x: p.porta! + 0.5, y: baseDe(p) + 0.6, dir: 'cima' };
};
/** Entra no prédio pela porta, como na tela. */
function entrar(s: EstadoRoma, id: string): EstadoRoma {
  const u = usar(naPorta(s, id), NADA);
  expect(u.alvo?.tipo, id).toBe('porta');
  return u.s;
}
/** Pelo pé da escada (a passagem), para o outro andar. */
function subir(s: EstadoRoma, para: Andar): EstadoRoma {
  const g = ro.passagens.find((k) => (k.a.andar === s.andar && k.b.andar === para) || (k.b.andar === s.andar && k.a.andar === para))!;
  const ponta = g.a.andar === s.andar ? g.a : g.b;
  const u = usar({ ...s, x: ponta.x + 0.5, y: ponta.y + 0.6, dir: 'cima' }, NADA);
  expect(u.alvo?.tipo).toBe('passagem');
  expect(u.s.andar).toBe(para);
  return u.s;
}

describe('as três pedrinhas do moinho, de ponta a ponta', () => {
  it('de manhã: o Pérsio manda para a Lívia, a Lívia dá a cópia, e as três pedrinhas voltam para o tabuleiro', () => {
    let s: EstadoRoma = { ...novaRoma(ro), relogio: DIA * MANHA };
    let e: EstadoObjetos = NADA;
    // 1. a Casa do Relojoeiro: o Pérsio (na sala de brinquedos) conta do pedido e, perguntando, da escola
    s = entrar(s, 'casa-calpurnia');
    expect(s.andar).toBe('sala:casa-casa-calpurnia');
    let u = usar(naFrenteDe(s, 'persio'), e);
    expect(u.alvo?.tipo === 'pessoa' && u.alvo.p.id).toBe('persio');
    e = u.e;
    expect(e.marcos).toContain('pedido-moinho');
    const pistas: string[] = [];
    for (let i = 0; i < 3; i++) {
      u = usar(naFrenteDe(s, 'persio'), e);
      pistas.push(textos(u.r!));
      e = u.e;
    }
    expect(pistas[0]).toContain('escola do Mestre Lino');
    expect(pistas[2]).toContain('Lívia');
    expect(pistas[2]).toContain('Biblioteca');
    expect(pistas[2]).toMatch(/manhã/);
    // o pedido de pedir a cópia aparece na Mochila (com onde e quando achar a Lívia)
    const copia = pedidosAtivos(e).find((p) => p.id === 'copia')!;
    expect(copia.quem).toBe('Lívia');
    expect(copia.texto).toContain('Biblioteca');
    expect(copia.texto).toContain('de manhã ou de noite');

    // 2. o sótão: a pedrinha no baú dos brinquedos (a avó em casa dá)
    s = subir(s, 'sala:casa-casa-calpurnia-2');
    u = usar(naFrenteDaCoisa(s, (c) => c.andar === 'sala:casa-casa-calpurnia-2' && c.guardado?.titulo === 'O baú dos brinquedos'), e, 'pedrinha-1');
    expect(u.r?.pegou).toBe('pedrinha-1');
    e = u.e;
    s = subir(s, 'sala:casa-casa-calpurnia');
    s = sairDaSala(ro, s);
    expect(s.andar).toBe('rua');

    // 3. a Biblioteca: a Lívia no cantinho fala da pedrinha e da escola, e dá a cópia
    const livia = ro.pessoas.find((p) => p.id === 'livia-casa')!;
    expect(presente(livia, s)).toBe(true);
    u = usar(naFrenteDe(s, 'livia-casa'), e);
    expect(u.alvo?.tipo === 'pessoa' && u.alvo.p.id).toBe('livia-casa');
    expect(u.r).toBeDefined();
    const fala = textos(u.r!);
    for (const t of ['pedrinha', 'Pérsio', 'escola', 'Mestre Lino', 'Livro das Mil Perguntas', 'Lei']) expect(fala).toContain(t);
    expect(u.r!.dono).toBe('livia');
    expect(u.e.tem).toContain('copia-dos-porques');
    e = u.e;
    // falando de novo, ela lembra para onde levar (e não dá outra)
    u = usar(naFrenteDe(s, 'livia-casa'), e);
    expect(textos(u.r!)).toContain('Mestre Lino');
    expect(u.e.tem.filter((x) => x === 'copia-dos-porques')).toHaveLength(1);
    expect(pedidosAtivos(e).find((p) => p.id === 'copia')!.texto).toContain('pedrinha');

    // 4. a taverna: a pedrinha na caixa dos achados e perdidos (o Marcelo dá)
    s = entrar(s, 'taverna');
    u = usar(naFrenteDaCoisa(s, (c) => c.id === 'historia-achados-e-perdidos'), e, 'pedrinha-3');
    expect(u.r?.pegou).toBe('pedrinha-3');
    e = u.e;
    s = sairDaSala(ro, s);

    // 5. a escola do Mestre Lino: a cópia na mesa, a pedrinha com o bilhete do colega
    s = entrar(s, 'escola');
    expect(s.andar).toBe('sala:casa-escola');
    u = usar(naFrenteDaCoisa(s, (c) => c.historia === 'entrega-escola'), e);
    expect(u.r?.pegou).toBe('pedrinha-2');
    e = u.e;
    expect(e.tem).not.toContain('copia-dos-porques');
    expect(pedidosAtivos(e).some((p) => p.id === 'copia')).toBe(false);
    s = sairDaSala(ro, s);

    // 6. de volta para casa: as três no tabuleiro, e o jogo do moinho fica inteiro
    s = entrar(s, 'casa-calpurnia');
    expect(PEDRINHAS.every((p) => e.tem.includes(p))).toBe(true);
    u = usar(naFrenteDaCoisa(s, (c) => c.historia === 'tabuleiro'), e);
    e = u.e;
    expect(e.marcos).toContain('moinho-inteiro');
    expect(PEDRINHAS.every((p) => e.foram.includes(p))).toBe(true);
    expect(pedidosAtivos(e).some((p) => p.id === 'pedrinhas')).toBe(false);
    // a Lívia agradece a cópia
    s = sairDaSala(ro, s);
    expect(textos(usar(naFrenteDe(s, 'livia-casa'), e).r!)).toContain('Mestre Lino');
  });

  it('em cada hora do dia, quem dá a pista está em casa ou a pista diz onde e quando achar', () => {
    const pedido: EstadoObjetos = { ...NADA, marcos: ['pedido-moinho'], vezes: { 'pista:persio:pedrinha-2': 3 } };
    const livia = ro.pessoas.find((p) => p.id === 'livia-casa')!;
    const persio = ro.pessoas.filter((p) => p.id === 'persio' || p.id === 'persio-noite');
    for (const f of [MANHA, TARDE, NOITE]) {
      const s: EstadoRoma = { ...novaRoma(ro), relogio: DIA * f };
      const tarde = f === TARDE;
      // de manhã e de noite: o Pérsio em casa, a Lívia no cantinho (e ela dá a cópia)
      expect(persio.some((p) => presente(p, s)), `pérsio ${f}`).toBe(!tarde);
      expect(presente(livia, s), `lívia ${f}`).toBe(!tarde);
      expect(donoEmCasa(ro, s, 'livia')).toBe(!tarde);
      if (!tarde) {
        const u = usar(naFrenteDe(s, 'livia-casa'), pedido);
        expect(u.e.tem, `cópia ${f}`).toContain('copia-dos-porques');
      } else {
        // de tarde ela saiu: na escrivaninha, o gladiador não pega, e o aviso diz quando ela volta
        const u = usar(naFrenteDaCoisa(s, (c) => c.guardado?.titulo === 'A escrivaninha da Lívia'), pedido, 'copia-dos-porques');
        expect(u.r?.pegou).toBeUndefined();
        expect(textos(u.r!)).toContain('De tarde a Lívia sai');
        expect(textos(u.r!)).toContain('De noite ela volta');
        expect(DONOS.livia.fora).toContain('De noite');
      }
      // a Mochila sempre diz onde e quando achar (a Lívia; a avó e os netos)
      const pedidos = pedidosAtivos(pedido);
      expect(pedidos.find((p) => p.id === 'copia')!.texto).toContain('de manhã ou de noite');
      expect(pedidos.find((p) => p.id === 'pedrinhas')!.texto).toContain('de manhã e de noite');
    }
  });

  it('sem o pedido do moinho (ou com a pedrinha da escola já achada), a Lívia não fala da escola', () => {
    expect(falarCom('livia-casa', NADA, 'cassius')).toBe(null);
    expect(falarCom('livia-casa', { ...NADA, marcos: ['pedido-moinho'], tem: ['pedrinha-2'] }, 'cassius')).toBe(null);
    expect(falarCom('livia-casa', { ...NADA, marcos: ['pedido-moinho', 'moinho-inteiro'], foram: [...PEDRINHAS] }, 'cassius')).toBe(null);
  });
});
