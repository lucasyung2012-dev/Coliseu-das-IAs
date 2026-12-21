import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { DicaDaCidade } from '@/features/roma/DicasDaCidade';
import FalaRoma from '@/features/roma/FalaRoma';
import { CHAVE_DICAS } from '@/game/roma/dicasCidade';

/** (21/12/2026, a rodada 3) o painel COMO ANDAR fecha com qualquer tecla sem comê-la; a fala segue tocando em qualquer lugar. */
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function mostrarDica() {
  vi.useFakeTimers();
  localStorage.removeItem(CHAVE_DICAS);
  const mundo = document.createElement('div');
  mundo.className = 'mundo-aberto';
  mundo.innerHTML = '<canvas data-pronto="1"></canvas>';
  document.body.appendChild(mundo);
  render(<DicaDaCidade depoisDe={10} />);
  for (let i = 0; i < 4; i++)
    act(() => {
      vi.advanceTimersByTime(150);
    });
  expect(screen.getByRole('note', { name: /Como jogar na cidade/ })).toBeInTheDocument();
  return () => mundo.remove();
}

describe('o painel COMO ANDAR', () => {
  it('a primeira tecla de andar fecha o painel e chega na cidade (o herói já anda)', () => {
    const tirar = mostrarDica();
    const cidade = vi.fn();
    window.addEventListener('keydown', cidade);
    try {
      fireEvent.keyDown(window, { key: 'w' });
      expect(screen.queryByRole('note', { name: /Como jogar na cidade/ })).not.toBeInTheDocument();
      expect(cidade).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener('keydown', cidade);
      tirar();
    }
  });

  it('X e E também fecham, logo que ele aparece', () => {
    for (const key of ['x', 'e']) {
      const tirar = mostrarDica();
      try {
        fireEvent.keyDown(window, { key });
        expect(screen.queryByRole('note', { name: /Como jogar na cidade/ })).not.toBeInTheDocument();
      } finally {
        tirar();
        document.body.innerHTML = '';
      }
    }
  });

  it('um toque fecha', () => {
    const tirar = mostrarDica();
    try {
      fireEvent.pointerDown(window);
      expect(screen.queryByRole('note', { name: /Como jogar na cidade/ })).not.toBeInTheDocument();
    } finally {
      tirar();
    }
  });
});

describe('a caixa de fala de Roma', () => {
  const falas = [
    { quem: 'narrador', texto: 'Uma frase bem comprida para o teste ver as letras aparecendo devagar.' },
    { quem: 'narrador', texto: 'A segunda.' },
  ] as never;

  it('um toque fora da caixa mostra a frase inteira; outro segue; na última, fecha', () => {
    let agora = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => agora);
    const fim = vi.fn();
    const { container } = render(<FalaRoma falas={falas} onFim={fim} retratoDe={() => null} />);
    const fundo = container.querySelector('.fala-roma-fundo')!;
    const seta = () => container.querySelector('.fala-roma-seta')!.parentElement!;
    expect(seta().className).toMatch(/opacity-0/);
    fireEvent.click(fundo);
    expect(seta().className).not.toMatch(/opacity-0/);
    expect(fim).not.toHaveBeenCalled();
    agora += 200;
    fireEvent.click(container.querySelector('.fala-roma-fundo')!);
    expect(container.textContent).not.toMatch(/Uma frase/);
    agora += 200;
    fireEvent.keyDown(window, { key: 'e' });
    agora += 200;
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(fim).toHaveBeenCalledTimes(1);
  });

  it('dois toques colados (o mesmo toque contado duas vezes) não pulam a frase', () => {
    vi.spyOn(performance, 'now').mockImplementation(() => 5000);
    const fim = vi.fn();
    const { container } = render(<FalaRoma falas={falas} onFim={fim} retratoDe={() => null} />);
    fireEvent.click(container.querySelector('.fala-roma-fundo')!);
    fireEvent.click(container.querySelector('.fala-roma-fundo')!);
    fireEvent.click(container.querySelector('.fala-roma-fundo')!);
    expect(container.textContent).toMatch(/Uma frase/);
    expect(fim).not.toHaveBeenCalled();
  });
});
