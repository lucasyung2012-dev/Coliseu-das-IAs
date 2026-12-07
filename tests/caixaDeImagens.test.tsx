import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CaixaDeImagens from '@/features/roma/CaixaDeImagens';

describe('caixa de imagens', () => {
  it('sem luta vencida, só chiado', () => {
    vi.useFakeTimers();
    render(<CaixaDeImagens vitorias={null} heroi="cassius" onFechar={() => {}} />);
    act(() => vi.advanceTimersByTime(800));
    expect(screen.getByText(/SÓ CHIADO/)).toBeTruthy();
    vi.useRealTimers();
  });
  it('com lutas vencidas, um canal por luta e o canal estranho no fim', () => {
    vi.useFakeTimers();
    render(<CaixaDeImagens vitorias={{ vencidos: ['fornalha', 'eclipse'], notas: { fornalha: 6 } }} heroi="helios" onFechar={() => {}} />);
    act(() => vi.advanceTimersByTime(800));
    expect(screen.getByText(/HELIOS CONTRA/)).toBeTruthy();
    expect(screen.getByText(/A PLATEIA DEU 6/)).toBeTruthy();
    act(() => screen.getByText('VOLTA').click());
    act(() => vi.advanceTimersByTime(800));
    expect(screen.getByText(/AINDA NÃO ACONTECEU/)).toBeTruthy();
    vi.useRealTimers();
  });
});
