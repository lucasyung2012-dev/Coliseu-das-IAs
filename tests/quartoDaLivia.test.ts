import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { DIA, livreRoma, novaRoma, presente } from '@/game/roma/romaNova';
import { ANDAR_DA_LIVIA, MOVEIS_DO_QUARTO, QUARTO_DA_LIVIA, SALA_DA_LIVIA } from '@/game/roma/quartoDaLivia';
import { DONOS, OBJETOS, donoDoLugar } from '@/game/roma/objetosDaHistoria';
import { MORADAS_IMPORTANTES } from '@/game/roma/moradasImportantes';

/**
 * O QUARTO DA LÍVIA NA BIBLIOTECA (10/12/2026): a HISTORIA.md diz que a Lívia é órfã e foi criada dentro da
 * Grande Biblioteca. Primeiro ela ganhou um cantinho no salão; agora a Biblioteca é de entrar (plantaBiblioteca.ts)
 * e o cantinho virou um quarto de verdade, no fundo do térreo (a cama, a escrivaninha, a estante, o retrato, o baú
 * e as marcas de altura no batente). As coisas dela moram ali, com os mesmos ids de antes.
 */
const ro = criarRoma();
const [x0, y0, x1, y1] = QUARTO_DA_LIVIA;
const noQuarto = (x: number, y: number) => x >= x0 - 1 && x <= x1 + 1 && y >= y0 - 1 && y <= y1 + 1;
const doQuarto = (id: string) => ro.coisas.find((c) => c.id === id);

describe('o quarto da Lívia, dentro da Biblioteca', () => {
  it('a Biblioteca é de entrar, e o quarto é um cômodo do térreo dela', () => {
    expect(ro.predios.find((p) => p.id === 'biblioteca')?.tipo).toBe('grande');
    const sala = ro.salas[SALA_DA_LIVIA]!;
    expect(sala).toBeDefined();
    expect(ANDAR_DA_LIVIA).toBe(`sala:${SALA_DA_LIVIA}`);
    const quarto = sala.comodos?.find((c) => /Lívia/.test(c.nome));
    expect(quarto && [quarto.x0, quarto.y0, quarto.x1, quarto.y1]).toEqual([...QUARTO_DA_LIVIA]);
  });

  it('tem cama, escrivaninha, estante de verdade, o retrato e o baú dela', () => {
    const tipos = MOVEIS_DO_QUARTO.map(([, , t]) => t);
    for (const t of ['cama', 'escrivaninha', 'estante', 'retrato-livia', 'bau-livia']) expect(tipos, t).toContain(t);
    const sala = ro.salas[SALA_DA_LIVIA]!;
    for (const [x, y, t] of MOVEIS_DO_QUARTO) {
      const m = sala.moveis.find((q) => q.x === x && q.y === y && q.tipo === t);
      expect(m, `${t} em ${x},${y}`).toBeDefined();
    }
    // a única cama da Biblioteca é a dela
    expect(sala.moveis.filter((m) => m.tipo === 'cama')).toHaveLength(1);
    expect(sala.moveis.filter((m) => /^bau/.test(m.tipo) && noQuarto(m.x, m.y))).toHaveLength(1);
  });

  it('as coisas dela estão no quarto e dá para chegar perto de cada uma', () => {
    for (const id of ['estante-livia', 'bau-da-livia', 'escrivaninha-da-livia', 'retrato-livia', 'marcas-livia', 'historia-bilhete-quem-vier']) {
      const c = doQuarto(id);
      expect(c, id).toBeDefined();
      expect(c!.andar).toBe(ANDAR_DA_LIVIA);
      expect(noQuarto(c!.x, c!.y), id).toBe(true);
      const vizinho = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => livreRoma(ro, ANDAR_DA_LIVIA, c!.x + dx! + 0.5, c!.y + dy! + 0.8));
      expect(vizinho, id).toBe(true);
    }
    expect(doQuarto('marcas-livia')!.falas[0]!.texto).toMatch(/alturas/);
    expect(doQuarto('retrato-livia')!.historia).toBe('retrato');
    expect(doQuarto('historia-bilhete-quem-vier')!.hora).toBe('tarde');
    // um guardado só por móvel (o motor da planta não cria outro em cima do baú e da estante dela)
    for (const [x, y] of [[1, 3], [9, 3]] as const)
      expect(ro.coisas.filter((c) => c.andar === ANDAR_DA_LIVIA && c.guardado && c.x === x && c.y === y), `${x},${y}`).toHaveLength(1);
  });

  it('as coisas da Lívia (a caixinha, a Minerva, as cartas e as cópias) estão nos móveis dela', () => {
    const itens = (id: string) => doQuarto(id)!.guardado!.partes.flatMap((p) => p.itens.map((it) => it.objeto));
    expect(itens('bau-da-livia')).toEqual(expect.arrayContaining(['caixinha-trancada', 'minerva', 'cartas-fechadas']));
    expect(itens('escrivaninha-da-livia')).toContain('copia-dos-porques');
    for (const id of ['chave-da-caixinha', 'bilhete-do-mestre', 'copia-dos-porques', 'caderno-da-livia', 'bilhete-para-quem-vier', 'caixinha-trancada', 'minerva', 'cartas-fechadas'])
      expect(OBJETOS[id]!.dono ?? 'livia', id).toBe('livia');
    for (const id of ['chave-do-avo', 'pedrinha-1', 'pedrinha-2', 'pedrinha-3']) expect(OBJETOS[id]!.dono, id).toBe('calpurnia');
    expect(OBJETOS['copia-dos-porques']!.nome).toBe('Cópia do Livro das Mil Perguntas');
  });

  it('a Lívia anda no quarto de manhã e de noite, e o quarto é dela (o resto da Biblioteca, não)', () => {
    const livia = ro.pessoas.find((p) => p.id === DONOS.livia.pessoa)!;
    expect(livia.andar).toBe(ANDAR_DA_LIVIA);
    for (const [x, y] of livia.rota) {
      expect(noQuarto(x, y), `${x},${y}`).toBe(true);
      expect(livreRoma(ro, ANDAR_DA_LIVIA, x + 0.5, y + 0.8)).toBe(true);
      expect(donoDoLugar(ro, ANDAR_DA_LIVIA, x, y)).toBe('livia');
    }
    expect(donoDoLugar(ro, ANDAR_DA_LIVIA, 24, 30)).toBe(null);
    expect(donoDoLugar(ro, 'rua', 40, 30)).toBe(null);
    const s0 = novaRoma(ro);
    expect(presente(livia, { ...s0, relogio: DIA * 0.15 })).toBe(true);
    expect(presente(livia, { ...s0, relogio: DIA * 0.5 })).toBe(false);
  });

  it('a cabeça da Lívia no mapa fica na porta da Biblioteca; a Casa do Relojoeiro tem a da Dona Calpúrnia', () => {
    expect(MORADAS_IMPORTANTES.find((m) => m.nome === 'Lívia')?.predio).toBe('biblioteca');
    expect(MORADAS_IMPORTANTES.find((m) => m.predio === 'casa-calpurnia')?.nome).toBe('Dona Calpúrnia');
  });

  it('nada fala do bairro com o nome antigo', () => {
    const textos = JSON.stringify(ro.coisas.filter((c) => c.andar === ANDAR_DA_LIVIA));
    expect(textos).not.toMatch(/Subura/);
  });
});
