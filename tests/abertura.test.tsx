import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AberturaApp, { precisaAbertura } from '@/features/abertura/AberturaApp';

describe('Abertura do app', () => {
  afterEach(() => {
    vi.useRealTimers();
    sessionStorage.clear();
  });

  it('não aparece nos testes (nem para quem pede menos movimento)', () => {
    expect(precisaAbertura()).toBe(false);
  });

  it('aparece sempre (sem lembrar na sessão) e dois toques seguidos pulam', () => {
    vi.useFakeTimers();
    const onFim = vi.fn();
    render(<AberturaApp onFim={onFim} />);
    const tela = screen.getByRole('dialog', { name: /Abertura/ });
    expect(screen.getByText('TOQUE 2 VEZES PARA PULAR')).toBeInTheDocument();
    // um toque só, no começo, não pula
    fireEvent.pointerDown(tela);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(onFim).not.toHaveBeenCalled();
    // dois toques seguidos pulam
    fireEvent.pointerDown(tela);
    fireEvent.pointerDown(tela);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(onFim).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem('coliseu.abertura.vista')).toBeNull();
  });
});
