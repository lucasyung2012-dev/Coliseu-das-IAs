import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PainelElevador from '@/features/roma/PainelElevador';
import { criarRoma } from '@/game/roma/criarRoma';

/** O painel do elevador (08/12/2026): embaixo do nome de cada andar, quem mora nele (RASCUNHO). */
describe('painel do elevador', () => {
  it('mostra quem mora em cada andar', () => {
    const ro = criarRoma();
    const e = ro.elevadores!.find((q) => q.id === 'elevador-insula-varais')!;
    render(<PainelElevador e={e} de={0} onIr={() => {}} onFechar={() => {}} />);
    expect(screen.getByText(/RUFINA, A LAVADEIRA/)).toBeTruthy();
    for (const a of e.andares) expect(screen.getByText(a.nome.toUpperCase())).toBeTruthy();
  });
});
