import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ColiseuHistoria from '@/features/coliseu/ColiseuHistoria';
import { gravarSaveHistoria, obterProgresso, progressoInicial, substituirProgresso } from '@/game/progresso';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';
import { comecoPendente, lembrarVistos, ordenarSaves, saveIntocado, saveParaContinuar, vistosDaCena } from '@/game/historia/continuar';
import { MUNDOS } from '@/game/historia/mundos';

/** Os bugs da entrada da História (rodada 3 dos jogadores de teste, 20/12/2026). */

const abrir = () =>
  render(
    <MemoryRouter initialEntries={['/coliseu']}>
      <ColiseuHistoria />
    </MemoryRouter>,
  );
const saveEm = (min: number, extra: Partial<SaveHistoria> = {}): SaveHistoria => {
  const s = criarSaveUnica(new Date(Date.UTC(2026, 11, 20, 18, min)));
  return { ...s, ...extra };
};

beforeEach(() => {
  localStorage.clear();
  substituirProgresso(progressoInicial());
});

describe('1. o save nasce ao começar (a Sofia: "voltei e estava Nenhuma história ainda")', () => {
  it('tocar em + NOVA HISTÓRIA já grava o save, no comecinho da Parte 1, e mostra JOGO SALVO', () => {
    abrir();
    expect(screen.getByText(/Nenhuma história ainda/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '+ NOVA HISTÓRIA' }));
    const lista = obterProgresso().historia ?? [];
    expect(lista).toHaveLength(1);
    expect(lista[0]).toMatchObject({ unica: true, capitulo: 1, cena: 0 });
    // o formato é o de sempre: o mesmo que o criarSaveUnica faz
    expect(Object.keys(lista[0]!).sort()).toEqual(Object.keys(criarSaveUnica()).sort());
    expect(screen.getByRole('status')).toHaveTextContent('JOGO SALVO');
    expect(screen.getByRole('button', { name: /PULAR O COMEÇO/ })).toBeInTheDocument();
    expect(comecoPendente(lista[0]!.id)).toBe(true);
  });

  it('quem sai no meio do começo encontra o save na lista e o CONTINUAR volta para o começo', () => {
    const primeiro = abrir();
    fireEvent.click(screen.getByRole('button', { name: '+ NOVA HISTÓRIA' }));
    primeiro.unmount();
    abrir();
    expect(screen.queryByText(/Nenhuma história ainda/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'CONTINUAR' }));
    expect(screen.getByRole('button', { name: /PULAR O COMEÇO/ })).toBeInTheDocument();
  });

  it('pulando o começo, o mesmo save segue (não nasce outro) e o começo sai da lista de pendentes', () => {
    abrir();
    fireEvent.click(screen.getByRole('button', { name: '+ NOVA HISTÓRIA' }));
    const id = obterProgresso().historia![0]!.id;
    fireEvent.click(screen.getByRole('button', { name: /PULAR O COMEÇO/ }));
    expect(obterProgresso().historia!.map((s) => s.id)).toEqual([id]);
    expect(comecoPendente(id)).toBe(false);
  });
});

describe('2. sem saves duplicados e o CONTINUAR no mais recente (a Dani)', () => {
  it('NOVA HISTÓRIA duas vezes não cria dois saves iguais', () => {
    const a = abrir();
    fireEvent.click(screen.getByRole('button', { name: '+ NOVA HISTÓRIA' }));
    a.unmount();
    abrir();
    fireEvent.click(screen.getByRole('button', { name: '+ NOVA HISTÓRIA' }));
    expect(obterProgresso().historia).toHaveLength(1);
  });

  it('um save que já andou nunca é reaproveitado nem apagado', () => {
    const andou = saveEm(1, { cena: 3 });
    gravarSaveHistoria(andou);
    abrir();
    fireEvent.click(screen.getByRole('button', { name: '+ NOVA HISTÓRIA' }));
    const lista = obterProgresso().historia!;
    expect(lista).toHaveLength(2);
    expect(lista.find((s) => s.id === andou.id)).toEqual(andou);
  });

  it('a lista põe o jogado por último em cima (o CONTINUAR de cima é o mais recente)', () => {
    const velho = saveEm(1, { cena: 5, atualizadoEm: '2026-12-20T18:10:00.000Z' });
    const novo = saveEm(2, { cena: 2, atualizadoEm: '2026-12-20T18:30:00.000Z' });
    expect(ordenarSaves([velho, novo]).map((s) => s.id)).toEqual([novo.id, velho.id]);
    expect(saveParaContinuar([velho, novo], () => false)?.id).toBe(novo.id);
    // terminado não conta para o cartão da Parte 1
    expect(saveParaContinuar([velho, novo], (s) => s.id === novo.id)?.id).toBe(velho.id);
  });

  it('o intocado é só o que não saiu do lugar', () => {
    expect(saveIntocado(criarSaveUnica())).toBe(true);
    expect(saveIntocado({ ...criarSaveUnica(), cena: 1 })).toBe(false);
    expect(saveIntocado({ ...criarSaveUnica(), pecas: 3 })).toBe(false);
    expect(saveIntocado({ ...criarSaveUnica(), teste: true })).toBe(false);
  });

  it('o que foi visto no mapa da cena volta no CONTINUAR (a Lívia achada continua achada)', () => {
    lembrarVistos('h-1', 'u1-biblioteca', ['livia']);
    expect(vistosDaCena('h-1', 'u1-biblioteca')).toEqual(['livia']);
    // outra cena (a história andou) começa do zero
    expect(vistosDaCena('h-1', 'u1-outra')).toEqual([]);
    expect(vistosDaCena('h-2', 'u1-biblioteca')).toEqual([]);
  });
});

describe('3. o cartão da PARTE 1 (o Roberto: "tocar na PARTE 1 não faz nada")', () => {
  it('sem história: começa uma (grava o save e abre o começo)', () => {
    abrir();
    fireEvent.click(screen.getByRole('button', { name: /Parte 1, A LEI DA RESPOSTA ÚNICA: nova história/ }));
    expect(obterProgresso().historia).toHaveLength(1);
    expect(screen.getByRole('button', { name: /PULAR O COMEÇO/ })).toBeInTheDocument();
  });

  it('com uma história no meio: continua a mais recente, sem criar outra', () => {
    const velho = saveEm(1, { cena: 4, atualizadoEm: '2026-12-20T18:10:00.000Z' });
    const novo = saveEm(2, { cena: 2, atualizadoEm: '2026-12-20T18:40:00.000Z' });
    gravarSaveHistoria(velho);
    gravarSaveHistoria(novo);
    abrir();
    fireEvent.click(screen.getByRole('button', { name: /Parte 1, A LEI DA RESPOSTA ÚNICA: continuar/ }));
    expect(obterProgresso().historia).toHaveLength(2);
    // saiu da lista dos saves e abriu o jogo (o MENU da história)
    expect(screen.queryByRole('button', { name: '+ NOVA HISTÓRIA' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /menu/i }).length).toBeGreaterThan(0);
  });
});

describe('5. a Lívia da Biblioteca não anda por trás das estantes (a Dani)', () => {
  it('nenhum ponto da volta dela fica logo acima de uma estante', () => {
    const m = MUNDOS['biblioteca-noite']!;
    const livia = m.pessoas.find((p) => p.id === 'livia')!;
    const pontos = livia.rota;
    for (let k = 0; k < pontos.length; k++) {
      const [ax, ay] = pontos[k]!;
      const [bx, by] = pontos[(k + 1) % pontos.length]!;
      const passos = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 4;
      for (let i = 0; i <= passos; i++) {
        const x = Math.floor(ax + ((bx - ax) * i) / passos + 0.5);
        const y = Math.floor(ay + ((by - ay) * i) / passos + 0.8);
        // a estante é alta: quem está na linha logo acima dela fica desenhado por cima
        expect(m.mapa[y + 1]?.[x], `(${x}, ${y})`).not.toBe('E');
      }
    }
  });
});

afterAll(() => {
  act(() => substituirProgresso(progressoInicial()));
});
