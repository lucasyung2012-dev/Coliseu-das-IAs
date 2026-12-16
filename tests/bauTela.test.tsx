import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Bau from '@/features/roma/Bau';
import Mochila from '@/features/roma/Mochila';
import { NADA, type EstadoObjetos } from '@/game/roma/objetosDaHistoria';
import { vestir } from '@/game/historia/arvore';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';

/** A tela do baú (16/12/2026): guardar e tirar, a coleção e o equipamento; e a mochila com os 12 espaços. */
function Teste({ inicio, save0, onSave }: { inicio: EstadoObjetos; save0: SaveHistoria; onSave?: (s: SaveHistoria) => void }) {
  const [e, setE] = useState(inicio);
  const [s, setS] = useState(save0);
  return (
    <>
      <span data-testid="tem">{e.tem.join(',')}</span>
      <span data-testid="bau">{Object.keys(e.bau ?? {}).join(',')}</span>
      <Bau quem="cassius" heroi="cassius" objetos={e} onObjetos={setE} save={s} onGravar={(n) => { setS(n); onSave?.(n); }} onFechar={() => {}} />
    </>
  );
}

describe('a tela do baú', () => {
  it('guarda da mochila no baú e traz de volta', () => {
    render(<Teste inicio={{ ...NADA, tem: ['cano-fa', 'pedrinha-1'] }} save0={criarSaveUnica()} />);
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['GUARDAR', 'COLEÇÃO', 'EQUIPAMENTO']);
    expect(screen.getByRole('img', { name: 'Mochila: 2 de 12 espaços' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^CANO DO FÁ/ }));
    expect(screen.getByText(/EXTRA:/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /GUARDAR NO BAÚ/ }));
    expect(screen.getByTestId('tem').textContent).toBe('pedrinha-1');
    expect(screen.getByTestId('bau').textContent).toBe('cano-fa');
    fireEvent.click(screen.getByRole('button', { name: /PÔR NA MOCHILA/ }));
    expect(screen.getByTestId('tem').textContent).toBe('pedrinha-1,cano-fa');
  });

  it('o equipamento troca a peça vestida com a regra da forja, e a coleção mostra as lembranças', () => {
    const save0: SaveHistoria = { ...criarSaveUnica(), raras: ['fornalha', 'leviata'] };
    let gravado: SaveHistoria | null = null;
    render(<Teste inicio={{ ...NADA, foram: ['cano-fa'] }} save0={save0} onSave={(s) => (gravado = s)} />);
    fireEvent.click(screen.getByRole('tab', { name: /EQUIPAMENTO/ }));
    fireEvent.click(screen.getByRole('button', { name: /^ESCAMA DO LEVIATÃ/ }));
    fireEvent.click(screen.getByRole('button', { name: 'VESTIR' }));
    expect(gravado).toEqual(vestir(save0, 'cassius', 'leviata'));
    expect(screen.getAllByText('VESTINDO').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'USAR EMBLEMA' }));
    expect(gravado!.emblemas?.cassius).toEqual(['leviata']);
    fireEvent.click(screen.getByRole('tab', { name: /COLEÇÃO/ }));
    expect(screen.getAllByText(/O CANO DO FÁ/).length).toBeGreaterThan(0);
    expect(screen.getByText('DEVOLVIDO')).toBeTruthy();
  });
});

describe('a mochila com os espaços', () => {
  it('mostra quantos espaços estão ocupados e o lembrete do baú; e o que o gladiador usa', () => {
    const save: SaveHistoria = { ...criarSaveUnica(), raras: ['fornalha'], vestidas: { helios: 'fornalha' } };
    render(<Mochila achados={[]} objetos={{ ...NADA, tem: ['cano-fa', 'pedrinha-1', 'pedrinha-2'] }} save={save} heroi="helios" onFechar={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: /OBJETOS/ }));
    expect(screen.getByRole('img', { name: 'Mochila: 2 de 12 espaços' })).toBeTruthy();
    expect(screen.getByText(/seu baú/)).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /EQUIPAMENTO/ }));
    expect(screen.getByText('O QUE O HELIOS USA AGORA')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'VESTINDO: abrir' }));
    expect(screen.getByText(/EXTRA:/)).toBeTruthy();
  });
});
