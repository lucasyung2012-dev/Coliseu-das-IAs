import { fireEvent, render, screen } from '@testing-library/react';
import Mochila from '@/features/roma/Mochila';
import Luneta from '@/features/roma/Luneta';
import DePerto from '@/features/roma/DePerto';
import { NADA, OBJETOS, vistaDaLuneta } from '@/game/roma/objetosDaHistoria';

/** As telas dos objetos da história (10/12/2026): a aba OBJETOS da mochila, a luneta e o "de perto". */
describe('as telas dos objetos da história', () => {
  it('a aba OBJETOS mostra o que está na mochila, o emprestado e o já devolvido', () => {
    const e = { ...NADA, tem: ['chave-do-avo', 'cano-fa'], emprestados: ['chave-do-avo'], foram: ['chave-da-caixinha'] };
    render(<Mochila achados={[]} objetos={e} save={null} onFechar={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: /OBJETOS/ }));
    expect(screen.getByText(OBJETOS['chave-do-avo']!.nome.toUpperCase())).toBeTruthy();
    expect(screen.getByText(OBJETOS['cano-fa']!.nome.toUpperCase())).toBeTruthy();
    expect(screen.getByText(/EMPRESTADO: DEVOLVER PARA DONA CALPÚRNIA/)).toBeTruthy();
    expect(screen.getByText('JÁ DEVOLVIDOS E ENTREGUES')).toBeTruthy();
  });

  it('a mochila vazia diz como achar objetos', () => {
    render(<Mochila achados={[]} save={null} onFechar={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: /OBJETOS/ }));
    expect(screen.getByText(/Nada ainda/)).toBeTruthy();
  });

  it('a luneta: de noite as três estrelas e a luzinha do Observatório; de dia, o pombo', () => {
    const noite = vistaDaLuneta('noite', 'cassius');
    expect(noite.noite).toBe(true);
    expect(noite.texto).toContain('Observatório');
    expect(noite.fala?.quem).toBe('cassius');
    expect(vistaDaLuneta('manha', 'helios').noite).toBe(false);
    expect(vistaDaLuneta('tarde', 'helios').texto).toContain('pombo');
    const fechou = vi.fn();
    const { container } = render(<Luneta {...noite} onFechar={fechou} />);
    expect(container.querySelector('clipPath')).toBeTruthy();
    fireEvent.click(screen.getByText('TIRAR O OLHO DA LUNETA'));
    expect(fechou).toHaveBeenCalled();
  });

  it('o "de perto" mostra a coisa e o comentário', () => {
    render(<DePerto coisa={{ icone: 'piao', nome: 'O pião', texto: 'Gira torto.', fala: { quem: 'helios', texto: 'Eu tinha um.' } }} onFechar={() => {}} />);
    expect(screen.getByText('O PIÃO')).toBeTruthy();
    expect(screen.getByText('Eu tinha um.')).toBeTruthy();
  });
});
