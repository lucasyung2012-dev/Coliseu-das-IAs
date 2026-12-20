import { renderHook } from '@testing-library/react';
import { useEsperas } from '@/features/roma/esperas';

describe('as esperas da Roma nova (setTimeout) param quando a tela fecha', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('roda depois do tempo com a tela aberta', () => {
    const f = vi.fn();
    const { result } = renderHook(() => useEsperas());
    result.current(f, 1000);
    vi.advanceTimersByTime(999);
    expect(f).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('saiu da Roma antes do tempo: não roda (nem som, nem fala depois de fechar)', () => {
    const f = vi.fn();
    const { result, unmount } = renderHook(() => useEsperas());
    result.current(f, 1700);
    unmount();
    vi.advanceTimersByTime(5000);
    expect(f).not.toHaveBeenCalled();
  });

  it('a função de esperar é sempre a mesma (não muda a cada desenho)', () => {
    const { result, rerender } = renderHook(() => useEsperas());
    const a = result.current;
    rerender();
    expect(result.current).toBe(a);
  });
});
