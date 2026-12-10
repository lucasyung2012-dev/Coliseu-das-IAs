import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { DIA, livreRoma, novaRoma, presente } from '@/game/roma/romaNova';
import { CANTO_DA_LIVIA, MOVEIS_DO_CANTINHO } from '@/game/roma/cantinhoDaLivia';
import { DONOS, OBJETOS, donoDoLugar } from '@/game/roma/objetosDaHistoria';
import { MORADAS_IMPORTANTES } from '@/game/roma/moradasImportantes';

/**
 * O CANTINHO DA LÍVIA NA BIBLIOTECA (10/12/2026): a HISTORIA.md diz que a Lívia é órfã e foi criada dentro da
 * Grande Biblioteca. Ela mora num cantinho do salão (a cama, a escrivaninha, a estante, o retrato, o baú e as
 * marcas de altura na coluna), e as coisas dela moram ali. A casa grande da Baixada virou a Casa do Relojoeiro.
 */
const ro = criarRoma();
const bib = ro.predios.find((p) => p.id === 'biblioteca')!;
const [dx0, dy0, dx1, dy1] = CANTO_DA_LIVIA;
const noCanto = (x: number, y: number) => x >= bib.x + 1 + dx0 - 1 && x <= bib.x + 1 + dx1 && y >= bib.y + 1 + dy0 && y <= bib.y + 1 + dy1;
const doCanto = (id: string) => ro.coisas.find((c) => c.id === id);

describe('o cantinho da Lívia, dentro da Biblioteca', () => {
  it('tem cama, escrivaninha, estante de verdade, o retrato e o baú dela, dentro do salão', () => {
    const tipos = MOVEIS_DO_CANTINHO.map(([, , t]) => t);
    for (const t of ['cama', 'escrivaninha', 'estante', 'retrato-livia', 'bau-livia']) expect(tipos, t).toContain(t);
    for (const [dx, dy, t] of MOVEIS_DO_CANTINHO) {
      const m = ro.moveis.find((q) => q.x === bib.x + 1 + dx && q.y === bib.y + 1 + dy);
      expect(m?.tipo, `${t} em ${dx},${dy}`).toBe(t);
    }
    // não tem outro baú nem outra cama na Biblioteca (é um cantinho pequeno)
    const daBib = ro.moveis.filter((m) => m.x > bib.x && m.x < bib.x + bib.w - 1 && m.y > bib.y && m.y < bib.y + bib.h - 1);
    expect(daBib.filter((m) => m.tipo === 'cama')).toHaveLength(1);
    expect(daBib.filter((m) => /^bau/.test(m.tipo))).toHaveLength(1);
  });

  it('as coisas dela estão no cantinho e dá para chegar perto de cada uma', () => {
    for (const id of ['estante-livia', 'bau-da-livia', 'escrivaninha-da-livia', 'retrato-livia', 'marcas-livia', 'historia-bilhete-quem-vier']) {
      const c = doCanto(id);
      expect(c, id).toBeDefined();
      expect(c!.andar).toBe('rua');
      expect(noCanto(c!.x, c!.y), id).toBe(true);
      // algum vizinho livre, onde o gladiador fica para usar
      const vizinho = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => livreRoma(ro, 'rua', c!.x + dx! + 0.5, c!.y + dy! + 0.8));
      expect(vizinho, id).toBe(true);
    }
    expect(doCanto('marcas-livia')!.falas[0]!.texto).toMatch(/alturas/);
    expect(doCanto('retrato-livia')!.historia).toBe('retrato');
    expect(doCanto('historia-bilhete-quem-vier')!.hora).toBe('tarde');
  });

  it('as coisas da Lívia (a caixinha, a Minerva, as cartas e as cópias) estão nos móveis dela', () => {
    const itens = (id: string) => doCanto(id)!.guardado!.partes.flatMap((p) => p.itens.map((it) => it.objeto));
    expect(itens('bau-da-livia')).toEqual(expect.arrayContaining(['caixinha-trancada', 'minerva', 'cartas-fechadas']));
    expect(itens('escrivaninha-da-livia')).toContain('copia-dos-porques');
    for (const id of ['chave-da-caixinha', 'bilhete-do-mestre', 'copia-dos-porques', 'caderno-da-livia', 'bilhete-para-quem-vier', 'caixinha-trancada', 'minerva', 'cartas-fechadas'])
      expect(OBJETOS[id]!.dono ?? 'livia', id).toBe('livia');
    // e as da família ficaram com a Dona Calpúrnia
    for (const id of ['chave-do-avo', 'pedrinha-1', 'pedrinha-2', 'pedrinha-3']) expect(OBJETOS[id]!.dono, id).toBe('calpurnia');
    expect(OBJETOS['copia-dos-porques']!.nome).toBe('Cópia do Livro das Mil Perguntas');
  });

  it('a Lívia anda no cantinho (dentro da Biblioteca) de manhã e de noite, e o cantinho é dela', () => {
    const livia = ro.pessoas.find((p) => p.id === DONOS.livia.pessoa)!;
    expect(livia.andar).toBe('rua');
    for (const [x, y] of livia.rota) {
      expect(noCanto(x, y), `${x},${y}`).toBe(true);
      expect(livreRoma(ro, 'rua', x + 0.5, y + 0.8)).toBe(true);
      expect(donoDoLugar(ro, 'rua', x, y)).toBe('livia');
    }
    const s0 = novaRoma(ro);
    expect(presente(livia, { ...s0, relogio: DIA * 0.15 })).toBe(true);
    expect(presente(livia, { ...s0, relogio: DIA * 0.5 })).toBe(false);
  });

  it('a cabeça da Lívia no mapa fica na porta da Biblioteca; a Casa do Relojoeiro tem a da Dona Calpúrnia', () => {
    expect(MORADAS_IMPORTANTES.find((m) => m.nome === 'Lívia')?.predio).toBe('biblioteca');
    expect(MORADAS_IMPORTANTES.find((m) => m.predio === 'casa-calpurnia')?.nome).toBe('Dona Calpúrnia');
  });

  it('nada fala do bairro com o nome antigo', () => {
    const textos = JSON.stringify(ro.coisas.filter((c) => c.andar === 'rua' && noCanto(c.x, c.y)));
    expect(textos).not.toMatch(/Subura/);
  });
});
