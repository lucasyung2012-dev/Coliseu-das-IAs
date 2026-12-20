import { render, screen, fireEvent } from '@testing-library/react';
import { abasDaMochila, contadoresDoLudus } from '@/game/historia/aosPoucos';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';
import { NADA } from '@/game/roma/objetosDaHistoria';
import Mochila from '@/features/roma/Mochila';
import VerMais from '@/ui/pixel/VerMais';
import { TUTORIAL_DUELO, TUTORIAL_TRIBUNAL } from '@/features/arcade/ComoJogar';

/** Um sistema de cada vez (20/12/2026): as abas e contadores aparecem só depois do primeiro uso. */
describe('um sistema de cada vez', () => {
  const novo = (): SaveHistoria => ({ ...criarSaveUnica(), pecas: 0, raras: [], equipamento: [] });

  it('quem começa só vê o caderno na mochila', () => {
    expect(abasDaMochila({ save: novo(), objetos: NADA })).toEqual(['caderno']);
  });

  it('cada aba aparece quando o sistema é usado, sem mudar o save', () => {
    const s: SaveHistoria = { ...novo(), pecas: 3, raras: ['fornalha'], equipamento: ['bracelete'] };
    const antes = JSON.stringify(s);
    const abas = abasDaMochila({ save: s, objetos: { ...NADA, tem: ['chave-do-avo'] }, pedidosExtras: 1 });
    expect(abas).toEqual(['caderno', 'objetos', 'pedidos', 'pecas', 'emblemas', 'equipamento']);
    expect(JSON.stringify(s)).toBe(antes);
  });

  it('sem save (o protótipo) mostra tudo', () => {
    expect(abasDaMochila({ save: null, objetos: NADA })).toHaveLength(6);
  });

  it('os contadores do Ludus esperam a primeira engrenagem', () => {
    expect(contadoresDoLudus(novo(), 'cassius')).toEqual({ pecas: false, raras: false, nivel: false });
    expect(contadoresDoLudus({ ...novo(), pecas: 5 }, 'cassius').pecas).toBe(true);
  });

  it('a mochila de um save novo mostra só a aba do caderno', () => {
    render(<Mochila achados={[]} objetos={NADA} save={novo()} onFechar={() => {}} />);
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['CADERNO']);
  });
});

describe('menos texto: frase curta e VER MAIS', () => {
  it('o texto completo fica guardado atrás do VER MAIS', () => {
    render(
      <VerMais icone="livro" curto="Frase curta.">
        O texto completo de antes.
      </VerMais>,
    );
    expect(screen.getByText('Frase curta.')).toBeTruthy();
    expect(screen.queryByText('O texto completo de antes.')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'VER MAIS' }));
    expect(screen.getByText('O texto completo de antes.')).toBeTruthy();
  });

  it('todo passo do Como jogar tem desenho em pixel (sem emoji) e uma frase curta', () => {
    for (const sl of [...TUTORIAL_DUELO, ...TUTORIAL_TRIBUNAL]) {
      expect(sl.icone).toMatch(/^[a-z]+$/);
      expect(sl.curto.length).toBeLessThan(sl.texto.length);
      expect(sl.curto.length).toBeLessThanOrEqual(45);
    }
  });
});
