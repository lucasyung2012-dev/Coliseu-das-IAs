import { fireEvent, render, screen } from '@testing-library/react';
import { desenhoDaCapa, enfeiteDaCapa, jeitoDaLombada, romano, tom } from '@/features/roma/capaDoLivro';
import { PrateleiraDeLombadas } from '@/features/roma/Lombadas';
import LeitorDeLivro from '@/features/roma/LeitorDeLivro';
import { esquecerLidos, foiLido, type Livro } from '@/game/roma/livrosDaEstante';
import { ICONES } from '@/ui/pixel/Icones';

/** Os livros com cara de livro (10/12/2026): as lombadas na estante e o livro aberto com capa e páginas. */
const LIVRO: Livro = { id: 'teste-coruja', titulo: 'A coruja que aprendeu a ler', cor: '#3a6a9a', autor: 'Lívia', paginas: ['Era uma vez uma coruja.', { texto: 'Ela lia de noite.', nota: 'Eu também!' }, 'Fim da história.'] };
const ROLO: Livro = { id: 'teste-rolo', titulo: 'Poemas do rio', cor: '#a83a2a', forma: 'rolo', paginas: ['O rio passa.'] };

describe('a cara do livro', () => {
  it('o desenho da capa sai do título (e existe em Icones), sempre o mesmo', () => {
    expect(desenhoDaCapa(LIVRO)).toBe('ave');
    expect(desenhoDaCapa({ titulo: 'O mapa do céu' })).toBe('estrela');
    expect(desenhoDaCapa({ titulo: 'Qualquer coisa', carimbo: 'RECOLHIDO' })).toBe('cadeado');
    for (const t of ['Xyz', 'Abc def', 'Um título sem assunto']) {
      expect(ICONES).toContain(desenhoDaCapa({ titulo: t }));
      expect(desenhoDaCapa({ titulo: t })).toBe(desenhoDaCapa({ titulo: t }));
    }
  });

  it('o enfeite da capa é espelhado e muda com o título', () => {
    const e = enfeiteDaCapa(LIVRO.titulo);
    expect(e).toHaveLength(8);
    for (const linha of e) expect(linha).toBe([...linha].reverse().join(''));
    expect(e[0]).toBe(e[7]);
    expect(enfeiteDaCapa('Outro livro')).not.toEqual(e);
  });

  it('as lombadas têm alturas e grossuras diferentes; o primeiro nunca está encostado', () => {
    const j = jeitoDaLombada(LIVRO, 0);
    expect(j.inclina).toBe(0);
    expect(j.altura).toBeGreaterThan(0.5);
    expect(j.altura).toBeLessThanOrEqual(1);
    expect(jeitoDaLombada(ROLO, 3).inclina).toBe(0);
  });

  it('o número da página em romano e as cores da lombada', () => {
    expect([1, 4, 9, 14, 40, 1999].map(romano)).toEqual(['I', 'IV', 'IX', 'XIV', 'XL', 'MCMXCIX']);
    expect(tom('#808080', 0.5)).toBe('#404040');
    expect(tom('#000000', 1.5)).toBe('#808080');
  });
});

describe('a estante e o livro aberto', () => {
  beforeEach(() => esquecerLidos());

  it('a prateleira mostra as lombadas com o título; tocar abre o livro', () => {
    const abrir = vi.fn();
    render(<PrateleiraDeLombadas livros={[LIVRO, ROLO]} onAbrir={abrir} />);
    expect(screen.getByText(LIVRO.titulo.toUpperCase())).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Ler: Poemas do rio/ }));
    expect(abrir).toHaveBeenCalledWith(ROLO);
  });

  it('o livro aberto: a folha de rosto, a letra grande, o número romano, e virar até o fim marca lido', () => {
    render(<LeitorDeLivro livro={LIVRO} onFechar={() => {}} />);
    // a folha de rosto e a primeira página
    expect(screen.getByRole('heading', { name: LIVRO.titulo.toUpperCase() })).toBeTruthy();
    expect(screen.getByLabelText('Página 1').textContent).toBe('I');
    expect(screen.getByText(/ra uma vez uma coruja/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Próxima página' }));
    expect(screen.getByText('Ela lia de noite.')).toBeTruthy();
    expect(screen.getByText('Eu também!')).toBeTruthy();
    expect(screen.getByLabelText('Página 3').textContent).toBe('III');
    expect(foiLido(LIVRO.id)).toBe(true);
  });
});
