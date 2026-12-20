import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AberturaApp from '@/features/abertura/AberturaApp';
import EntradaHistoria from '@/features/coliseu/EntradaHistoria';
import { PrologoNovo } from '@/features/coliseu/PrologoNovo';
import ColiseuHistoria from '@/features/coliseu/ColiseuHistoria';
import ListaGolpes from '@/features/acao/ListaGolpes';
import { DicaDaCidade, textosDaDica } from '@/features/roma/DicasDaCidade';
import { GLADIADORES_ACAO } from '@/game/acao/golpes';
import { CHAVE_DICAS } from '@/game/roma/dicasCidade';

/** Os 6 bugs da rodada 2 dos jogadores de teste (20/12/2026). */

afterEach(() => {
  vi.useRealTimers();
});

describe('1. a camada da transição não segura o toque (a Fernanda)', () => {
  it('a abertura do app, sumindo, deixa o toque passar para a tela de baixo', () => {
    vi.useFakeTimers();
    render(<AberturaApp onFim={() => {}} />);
    const tela = screen.getByRole('dialog', { name: /Abertura/ });
    expect(tela.className).not.toMatch(/pointer-events-none/);
    fireEvent.pointerDown(tela);
    fireEvent.pointerDown(tela);
    // ainda sumindo (o fade), mas já não pega toque
    expect(tela.className).toMatch(/opacity-0/);
    expect(tela.className).toMatch(/pointer-events-none/);
  });

  it('a entrada da História (os portões), sumindo, também não pega toque', () => {
    vi.useFakeTimers();
    render(<EntradaHistoria onFim={() => {}} />);
    const tela = screen.getByRole('dialog', { name: /Entrada do Coliseu/ });
    expect(tela.className).not.toMatch(/pointer-events-none/);
    fireEvent.pointerDown(tela);
    fireEvent.pointerDown(tela);
    expect(tela.className).toMatch(/opacity-0/);
    expect(tela.className).toMatch(/pointer-events-none/);
  });
});

describe('2. o filme do começo enche a tela deitada e segue com toque em qualquer lugar', () => {
  it('o filme fica na camada de tela cheia, e o CSS dela vale no celular e na tela deitada baixinha', () => {
    const { container } = render(<PrologoNovo onFim={() => {}} />);
    const filme = container.querySelector('.filme-tela-cheia');
    expect(filme).not.toBeNull();
    expect(filme!.querySelector('.palco-historia')).not.toBeNull();
    const css = readFileSync('src/styles/arcade.css', 'utf8');
    const bloco = css.slice(css.indexOf('@media (hover: none) and (pointer: coarse), (orientation: landscape) and (max-height: 560px)'));
    expect(bloco.length).toBeGreaterThan(0);
    expect(bloco).toMatch(/\.filme-tela-cheia \{ position: fixed !important; inset: 0;/);
    expect(bloco).toMatch(/\.filme-tela-cheia \.palco-historia \{ position: absolute !important; inset: 0; width: 100% !important; height: 100% !important;/);
  });

  it('tocar na cena (fora da caixa do texto) segue a fala', () => {
    const { container } = render(<PrologoNovo onFim={() => {}} />);
    const palco = container.querySelector('.palco-historia') as HTMLElement;
    const antes = container.querySelector('.caixa-cutscene')!.textContent;
    // o primeiro toque completa a frase; o segundo passa para a próxima
    fireEvent.click(palco);
    fireEvent.click(palco);
    expect(container.querySelector('.caixa-cutscene')!.textContent).not.toBe(antes);
  });
});

describe('3. o painel COMO ANDAR (o Caio, no notebook)', () => {
  it('no computador fala de teclado e mouse; no celular, do dedo', () => {
    const pc = Object.values(textosDaDica(false)).join(' ');
    expect(pc).not.toMatch(/DEDO|RODA|TOQUE/);
    expect(pc).toMatch(/WASD/);
    expect(pc).toMatch(/MOUSE/);
    expect(pc).toMatch(/CLIQUE/);
    const cel = Object.values(textosDaDica(true)).join(' ');
    expect(cel).toMatch(/DEDO/);
    expect(cel).toMatch(/TOQUE PARA FECHAR/);
  });

  it('Esc fecha o painel, e o Esc não passa para a cidade atrás dele', () => {
    vi.useFakeTimers();
    localStorage.removeItem(CHAVE_DICAS);
    const mundo = document.createElement('div');
    mundo.className = 'mundo-aberto';
    mundo.innerHTML = '<canvas data-pronto="1"></canvas>';
    document.body.appendChild(mundo);
    const atras = vi.fn();
    window.addEventListener('keydown', atras);
    try {
      render(<DicaDaCidade depoisDe={10} />);
      // a cidade "aparece" (o canvas pronto) e a dica entra logo depois
      for (let i = 0; i < 4; i++)
        act(() => {
          vi.advanceTimersByTime(150);
        });
      expect(screen.getByRole('note', { name: /Como jogar na cidade/ })).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(600);
      });
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('note', { name: /Como jogar na cidade/ })).not.toBeInTheDocument();
      expect(atras).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener('keydown', atras);
      mundo.remove();
    }
  });
});

describe('4. Esc fecha a aba GOLPES da luta (o Caio)', () => {
  it('o Esc fecha a aba e não chega na pausa', () => {
    const voltar = vi.fn();
    const pausa = vi.fn();
    window.addEventListener('keydown', pausa);
    try {
      render(<ListaGolpes gd={GLADIADORES_ACAO.cassius} onVoltar={voltar} />);
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(voltar).toHaveBeenCalledTimes(1);
      expect(pausa).not.toHaveBeenCalled();
      // as outras teclas continuam passando
      fireEvent.keyDown(window, { key: 'j' });
      expect(pausa).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener('keydown', pausa);
    }
  });
});

describe('5. o cartão da Parte 1 começa a história (a Karina)', () => {
  it('tocar no cartão faz o mesmo que o + NOVA HISTÓRIA: abre o começo', () => {
    render(
      <MemoryRouter initialEntries={['/coliseu']}>
        <ColiseuHistoria />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('button', { name: /PULAR O COMEÇO/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Parte 1, A LEI DA RESPOSTA ÚNICA: nova história/ }));
    expect(screen.getByRole('button', { name: /PULAR O COMEÇO/ })).toBeInTheDocument();
  });
});

// 6. o treino que voltava para o CARREGANDO: tests/servidorSemRecarga.test.ts (precisa do ambiente node)
