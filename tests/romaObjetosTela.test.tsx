import { abriuOBau } from '../src/game/roma/bau';
import { fireEvent, render, screen } from '@testing-library/react';
import Mochila from '@/features/roma/Mochila';
import Luneta from '@/features/roma/Luneta';
import DePerto from '@/features/roma/DePerto';
import { NADA, OBJETOS, pedidosAtivos, vistaDaLuneta } from '@/game/roma/objetosDaHistoria';

/** As telas dos objetos da história (10/12/2026): a aba OBJETOS da mochila, a luneta e o "de perto". */
describe('as telas dos objetos da história', () => {
  it('a aba OBJETOS mostra o que está na mochila, o emprestado e o já devolvido', () => {
    const e = { ...NADA, tem: ['chave-do-avo', 'cano-fa'], emprestados: ['chave-do-avo'], foram: ['chave-da-caixinha'] };
    render(<Mochila achados={[]} objetos={e} save={null} onFechar={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: /OBJETOS/ }));
    expect(screen.getByText(OBJETOS['chave-do-avo']!.nome.toUpperCase())).toBeTruthy();
    expect(screen.getByText(OBJETOS['cano-fa']!.nome.toUpperCase())).toBeTruthy();
    // no bolsinho, só o desenho, o nome e as marquinhas (a etiqueta do emprestado e a seta de devolver)
    const chave = screen.getByRole('button', { name: /CHAVE DE FERRO DO AVÔ.*EMPRESTADO.*DEVOLVER: DONA CALPÚRNIA/ });
    expect(screen.queryByText(/ONDE ACHOU/)).toBeNull();
    expect(screen.getByText('JÁ DEVOLVIDOS E ENTREGUES')).toBeTruthy();
    // tocando, abre a ficha com todo o texto de antes
    fireEvent.click(chave);
    expect(screen.getByText(/EMPRESTADO: DEVOLVER PARA DONA CALPÚRNIA/)).toBeTruthy();
    expect(screen.getByText(`ONDE ACHOU: ${OBJETOS['chave-do-avo']!.onde}`)).toBeTruthy();
    expect(screen.getByText(`PARA QUÊ: ${OBJETOS['chave-do-avo']!.paraQue}`)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Voltar para a mochila' }));
    expect(screen.queryByText(/ONDE ACHOU/)).toBeNull();
  });

  it('as coisas iguais ficam juntas num bolsinho só', () => {
    const e = { ...NADA, tem: ['pedrinha-1', 'pedrinha-3'] };
    render(<Mochila achados={[]} objetos={e} save={null} onFechar={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: /OBJETOS/ }));
    expect(screen.getAllByText('PEDRINHA PRETA')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /PEDRINHA PRETA/ }));
    expect(screen.getByText(`ONDE ACHOU: ${OBJETOS['pedrinha-1']!.onde}`)).toBeTruthy();
    expect(screen.getByText(`ONDE ACHOU: ${OBJETOS['pedrinha-3']!.onde}`)).toBeTruthy();
  });

  it('a aba PEDIDOS mostra quem pediu e o que fazer (e diz quando não tem nenhum)', () => {
    const e = { ...NADA, tem: ['chave-do-avo', 'cano-fa'], emprestados: ['chave-do-avo'] };
    const { unmount } = render(<Mochila achados={[]} objetos={e} save={null} onFechar={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: /PEDIDOS/ }));
    for (const p of pedidosAtivos(e)) {
      expect(screen.getByText(p.texto)).toBeTruthy();
      expect(screen.getAllByText(p.quem.toUpperCase()).length).toBeGreaterThan(0);
    }
    unmount();
    // (16/12) sem pedido, mas com o baú nunca aberto: o Brutus diz onde fica o baú (lembreteDoBau)
    const r2 = render(<Mochila achados={[]} save={null} onFechar={() => {}} heroi="octavius" />);
    fireEvent.click(screen.getByRole('tab', { name: /PEDIDOS/ }));
    expect(screen.getByText(/Seu baú fica na casa do Octavius/)).toBeTruthy();
    r2.unmount();
    // já abriu o baú: aí sim, nenhum pedido
    render(<Mochila achados={[]} objetos={abriuOBau(NADA)} save={null} onFechar={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: /PEDIDOS/ }));
    expect(screen.getByText(/Ninguém pediu nada ainda/)).toBeTruthy();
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
