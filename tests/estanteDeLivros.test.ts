import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { CASA_RELOJOEIRO } from '@/game/roma/plantaCasaRelojoeiro';
import { moveisDoAndar } from '@/game/roma/plantas';
import { LIVRO_RECOLHIDO } from '@/game/roma/livrosDaLivia';
import {
  TITULOS_SORTEADOS,
  ehUltimaFolha,
  esquecerLidos,
  folhasDoLivro,
  foiLido,
  ladosDaFolha,
  livrosDaEstante,
  livrosDaPrateleira,
  livrosSorteados,
  marcarLido,
  nota,
  texto,
  virar,
  type Livro,
} from '@/game/roma/livrosDaEstante';
import type { CoisaRoma } from '@/game/roma/romaNova';

/**
 * AS ESTANTES DE LIVROS DE VERDADE (10/12/2026, o Lucas: "estante de verdade, cheia de livros, sem cortina,
 * e dá para abrir e ler pelo menos um livro"): cada estante tem os livros dela, o livro abre em duas páginas
 * e vira, e a estante do RECOLHIDO da Lívia (no cantinho dela na Biblioteca) continua com a pista do esconderijo
 * da Casa do Relojoeiro.
 */
const ro = criarRoma();
const ID = 'casa-calpurnia';
const ids = CASA_RELOJOEIRO.andares.map((_, k) => (k === 0 ? `casa-${ID}` : `casa-${ID}-${k}`));
const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`));
/** A coisa de abrir da estante da planta em (x, y) do andar k. */
const estanteEm = (k: number, x: number, y: number): CoisaRoma | undefined =>
  daCasa.find((c) => c.andar === `sala:${ids[k]}` && c.guardado?.tipo === 'estante' && (c.id === `guardado-${ID}-${k}-${x}-${y}` || (c.x >= x && c.x <= x + 1 && c.y === y)));

describe('o livro aberto: folhas de duas páginas', () => {
  const l: Pick<Livro, 'paginas'> = { paginas: ['um', 'dois', { texto: 'três', nota: 'à mão' }] };
  it('a capa vem primeiro, à esquerda; depois duas páginas por folha; o FIM completa a última', () => {
    expect(folhasDoLivro(l)).toBe(2);
    expect(ladosDaFolha(l, 0)).toEqual([{ tipo: 'capa' }, { tipo: 'pagina', pagina: 'um', numero: 1 }]);
    const [e, d] = ladosDaFolha(l, 1);
    expect(e).toEqual({ tipo: 'pagina', pagina: 'dois', numero: 2 });
    expect(d.tipo === 'pagina' && texto(d.pagina)).toBe('três');
    expect(d.tipo === 'pagina' && nota(d.pagina)).toBe('à mão');
    expect(ladosDaFolha({ paginas: ['só'] }, 0)[1]).toMatchObject({ tipo: 'pagina', numero: 1 });
    expect(ladosDaFolha({ paginas: ['a', 'b'] }, 1)).toEqual([{ tipo: 'pagina', pagina: 'b', numero: 2 }, { tipo: 'fim' }]);
  });
  it('virar não passa do começo nem do fim; a última folha conta como lido', () => {
    expect(virar(l, 0, -1)).toBe(0);
    expect(virar(l, 0, 1)).toBe(1);
    expect(virar(l, 1, 1)).toBe(1);
    expect(ehUltimaFolha(l, 0)).toBe(false);
    expect(ehUltimaFolha(l, 1)).toBe(true);
    // um livro de uma página só cabe numa folha
    expect(folhasDoLivro({ paginas: ['x'] })).toBe(1);
  });
  it('os lidos ficam só na memória', () => {
    esquecerLidos();
    expect(foiLido('livia-recolhido')).toBe(false);
    marcarLido('livia-recolhido');
    expect(foiLido('livia-recolhido')).toBe(true);
    esquecerLidos();
    expect(foiLido('livia-recolhido')).toBe(false);
  });
});

describe('os livros sorteados', () => {
  it('de 4 a 8 por estante, cada prateleira com pelo menos um, sempre os mesmos, sem repetir', () => {
    for (let i = 0; i < 40; i++) {
      const pr = livrosSorteados(i % 2 ? 'cozinha' : 'sala de estar', `teste|${i}`, 3);
      const todos = pr.flat();
      expect(todos.length).toBeGreaterThanOrEqual(4);
      expect(todos.length).toBeLessThanOrEqual(8);
      for (const p of pr) expect(p.length).toBeGreaterThan(0);
      expect(new Set(todos.map((l) => l.titulo)).size).toBe(todos.length);
      for (const l of todos) {
        expect(TITULOS_SORTEADOS.has(l.titulo)).toBe(true);
        expect(l.paginas.length).toBeGreaterThan(0);
        for (const p of l.paginas) expect(texto(p).length, l.titulo).toBeLessThanOrEqual(140);
      }
      expect(livrosSorteados(i % 2 ? 'cozinha' : 'sala de estar', `teste|${i}`, 3)).toEqual(pr);
    }
    // o livro do cômodo entra (a estante da cozinha tem receita)
    expect(livrosSorteados('cozinha', 'x', 3).flat().some((l) => l.titulo === 'Receitas da casa')).toBe(true);
  });

  it('toda estante sorteada tem livros para ler, e nenhuma estante tem cortina', () => {
    const estantes = ro.coisas.filter((c) => c.guardado?.tipo === 'estante');
    expect(estantes.length).toBeGreaterThan(20);
    for (const c of estantes) {
      const livros = livrosDaEstante(c.guardado!);
      // (a estante que a planta escreveu com outra coisa, como a das lanternas, fica com o que ela disse)
      if (c.id.startsWith('guardado-')) expect(livros.length, c.id).toBeGreaterThanOrEqual(4);
      expect(JSON.stringify(c.guardado), c.id).not.toMatch(/cortina/i);
      // os ids dos livros não se repetem na mesma estante (a marca de lido é por id)
      expect(new Set(livros.map((l) => l.id)).size).toBe(livros.length);
    }
    // a tela da estante de perto não tem mais a cortina que enrola
    const tela = readFileSync('src/features/roma/AbrirGuardado.tsx', 'utf8');
    expect(tela).not.toMatch(/jeito: 'cortina'|'cortina'/);
    expect(readFileSync('src/game/roma/subura.ts', 'utf8')).not.toMatch(/cortina, uma estante/i);
  });

  it('o que estava guardado com desenho de livro vira livro; o resto fica de enfeite', () => {
    const g = { titulo: 'A estante', partes: [{ nome: 'em cima', itens: [{ nome: 'Diário', icone: 'livro', texto: 'NÃO LEIA.' }, { nome: 'Ampulheta', icone: 'relogio', texto: 'Areia.' }] }] };
    const { livros, coisas } = livrosDaPrateleira(g, 0);
    expect(livros.map((l) => l.titulo)).toEqual(['Diário']);
    expect(livros[0]!.paginas).toEqual(['NÃO LEIA.']);
    expect(coisas.map((c) => c.nome)).toEqual(['Ampulheta']);
  });
});

describe('as estantes da Lívia e da Casa do Relojoeiro', () => {
  it('a estante do RECOLHIDO está no cantinho da Lívia, na Biblioteca, com o livro carimbado e a pista do porão da Casa do Relojoeiro', () => {
    const e = ro.coisas.find((c) => c.id === 'estante-livia')!;
    const bib = ro.predios.find((p) => p.id === 'biblioteca')!;
    expect(e.andar).toBe('rua');
    expect(e.x >= bib.x && e.x < bib.x + bib.w && e.y >= bib.y && e.y < bib.y + bib.h).toBe(true);
    expect(ro.moveis.find((m) => m.x === e.x && m.y === e.y)?.tipo).toBe('estante');
    expect(e.guardado?.tipo).toBe('estante');
    // o texto da história é o bilhete da estante (sem cortina)
    expect(e.guardado!.bilhete).toContain('RECOLHIDO');
    expect(e.guardado!.bilhete).not.toMatch(/cortina/i);
    const livros = livrosDaEstante(e.guardado!);
    const rec = livros.find((l) => l.carimbo === 'RECOLHIDO')!;
    expect(rec).toBe(LIVRO_RECOLHIDO);
    expect(rec.id).toBe('livia-recolhido');
    expect(rec.titulo).toBe('Livro das Mil Perguntas');
    // a pista aponta para o esconderijo atrás dos barris do avô, que existe no porão da Casa do Relojoeiro
    const pista = rec.paginas.map((p) => `${texto(p)} ${nota(p) ?? ''}`).join(' ');
    expect(pista).toMatch(/barris/);
    expect(pista).toMatch(/despensa/);
    expect(pista).toMatch(/Casa do Relojoeiro/);
    const porao = CASA_RELOJOEIRO.andares[1]!;
    expect(porao.comodos.some((c) => c.nome === 'esconderijo dos livros')).toBe(true);
    expect(moveisDoAndar(porao).some((m) => m.tipo === 'barris-vinho')).toBe(true);
    // e os livros que a Lívia escreveu estão com ela
    const titulos = livros.map((l) => l.titulo).join(' | ');
    for (const t of ['A coruja que aprendeu a ler', 'O que eu quero ensinar', 'As aventuras de Minerva']) expect(titulos).toContain(t);
  });

  it('a biblioteca da Casa do Relojoeiro tem poesia, história, mapa do céu, máquinas e o livro do avô', () => {
    const e = estanteEm(0, 37, 24);
    const titulos = livrosDaEstante(e!.guardado!).map((l) => l.titulo).join(' | ');
    for (const t of ['Poemas da janela', 'História de Roma', 'O mapa do céu', 'O livro das máquinas', 'Como fazer um relógio de água']) expect(titulos).toContain(t);
    expect(titulos).not.toContain('Livro das Mil Perguntas');
    // o mapa do céu leva para a janela redonda do sótão (onde fica a luneta)
    const mapa = livrosDaEstante(e!.guardado!).find((l) => l.titulo === 'O mapa do céu')!;
    expect(mapa.paginas.map((p) => nota(p) ?? '').join(' ')).toMatch(/janela redonda do sótão/);
    const sotao = moveisDoAndar(CASA_RELOJOEIRO.andares[2]!);
    expect(sotao.some((m) => m.tipo === 'telescopio-pequeno')).toBe(true);
  });

  it('as outras estantes da casa têm os livros delas (quarto, lições, sala, biblioteca, porão)', () => {
    const titulosDe = (c: CoisaRoma | undefined) => (c?.guardado ? livrosDaEstante(c.guardado).map((l) => l.titulo) : []);
    expect(titulosDe(estanteEm(0, 39, 24))).toContain('A viagem de Ulisses');
    expect(titulosDe(estanteEm(0, 43, 24))).toContain('O livro das luas');
    expect(titulosDe(estanteEm(0, 25, 1))).toContain('As letras de A a Z');
    expect(titulosDe(estanteEm(1, 19, 9))).toContain('Canções da gente livre');
    const quarto = daCasa.find((c) => c.guardado?.titulo === 'A estante dos netos');
    expect(titulosDe(quarto)).toContain('O caderno das estrelas');
    const escondida = daCasa.find((c) => c.guardado?.titulo === 'A estante escondida');
    expect(titulosDe(escondida)).toContain('Livro cortado');
    expect(titulosDe(escondida)).toContain('Livro das Mil Perguntas (cópia à mão)');
    // todas as páginas são curtas (para ler rápido) e nada fala do bairro com o nome antigo
    const tudo = daCasa.filter((c) => c.guardado?.tipo === 'estante').flatMap((c) => livrosDaEstante(c.guardado!));
    for (const l of tudo) for (const p of l.paginas) expect(texto(p).length + (nota(p)?.length ?? 0), l.titulo).toBeLessThanOrEqual(180);
    expect(JSON.stringify(tudo)).not.toMatch(/Subura/);
  });
});
