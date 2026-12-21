import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, fireEvent, render, renderHook } from '@testing-library/react';
import type { EstadoAcao } from '@/game/acao/motor';
import { CARTOES_TEMPO, cartaoAntesDe, luzDaLua, pixelsDaLua } from '@/game/historia/cartoesTempo';
import { heroiDaCena, parte1 } from '@/game/historia/historiaUnica';
import { AULA_LIVIA, AULA_PISTAO, AULA_SIBILA, PROFESSOR_DA_CENA, professorDaCena } from '@/game/historia/professores';
import { andarAula, aulasQueFaltam, erroDoPasso, marcarAula, type AndamentoAula, type AulaLuta } from '@/game/historia/tutoriais';
import { BalaoProfessor, useAulasDaLuta } from '@/features/coliseu/Professor';
import { CartaoTempo } from '@/features/coliseu/CartaoTempo';

/** Onde está a cena na Parte 1: o número do ato e a posição. */
function ondeEsta(id: string) {
  const atos = parte1();
  for (const a of atos) {
    const i = a.cenas.findIndex((c) => c.id === id);
    if (i >= 0) return { ato: a.numero, i, cena: a.cenas[i]! };
  }
  return null;
}

/** As linhas da tabela "O tempo passando" do plano (docs/PLANO-LUDUS-FORJA.md §6). */
function tabelaDoPlano() {
  const doc = readFileSync(join(__dirname, '..', 'docs', 'PLANO-LUDUS-FORJA.md'), 'utf8');
  const parte = doc.slice(doc.indexOf('### O tempo passando'));
  return parte
    .split('\n')
    .filter((l) => /^\| Dia/.test(l))
    .map((l) => {
      const [quando, oque, cartao] = l.split('|').slice(1, 4).map((x) => x.trim());
      const [, de, ate] = /Dia (\d+)(?: a (\d+))?/.exec(quando!)!;
      return { de: Number(de), ate: Number(ate ?? de), oque: oque!, cartao: cartao! };
    });
}

describe('os cartões de tempo', () => {
  const linhas = tabelaDoPlano();

  it('a tabela do plano foi lida inteira', () => {
    expect(linhas.length).toBe(7);
  });

  it('cada frase do plano tem o seu cartão, no dia certo e no pedaço do gladiador certo', () => {
    for (const l of linhas) {
      const frase = /"(.+)"/.exec(l.cartao)?.[1];
      if (!frase) continue;
      const c = CARTOES_TEMPO.find((x) => x.frase === frase);
      expect(c, frase).toBeDefined();
      expect(c!.dia).toBeGreaterThanOrEqual(l.de);
      expect(c!.dia).toBeLessThanOrEqual(l.ate);
      // a linha é o pedaço de um gladiador só (não um ato inteiro)? o cartão fica no pedaço dele
      const herois = (['Cassius', 'Octavius', 'Helios'] as const).filter((h) => l.oque.includes(h));
      if (herois.length === 1 && !/Ato \d/.test(l.oque)) expect(heroiDaCena(ondeEsta(c!.antesDe)!.cena)).toBe(herois[0]!.toLowerCase());
    }
  });

  it('lua cheia no começo do Ato 1, lua nova no Ato 5, e a lua diminuindo no Ato 4', () => {
    expect(linhas.find((l) => l.de === 1)!.cartao).toContain('lua cheia');
    const primeiro = CARTOES_TEMPO.find((c) => c.dia === 1)!;
    expect(ondeEsta(primeiro.antesDe)).toMatchObject({ ato: 1, i: 0 });
    expect(luzDaLua(primeiro.dia)).toBe(1);

    expect(linhas.find((l) => l.de === 21)!.cartao).toContain('lua nova');
    const ultimo = CARTOES_TEMPO.find((c) => c.dia === 21)!;
    expect(ondeEsta(ultimo.antesDe)).toMatchObject({ ato: 5, i: 0 });
    expect(luzDaLua(ultimo.dia)).toBe(0);

    expect(linhas.find((l) => l.de === 15 && l.ate === 20)!.cartao).toContain('a lua diminuindo');
    const ato4 = CARTOES_TEMPO.filter((c) => ondeEsta(c.antesDe)?.ato === 4).sort((a, b) => ondeEsta(a.antesDe)!.i - ondeEsta(b.antesDe)!.i);
    expect(ato4.length).toBeGreaterThanOrEqual(3);
    for (let k = 1; k < ato4.length; k++) expect(luzDaLua(ato4[k]!.dia)).toBeLessThan(luzDaLua(ato4[k - 1]!.dia));
  });

  it('o Ato 3 (o Encontro) começa com o cartão do dia 15', () => {
    const c = CARTOES_TEMPO.find((x) => x.dia === 15)!;
    expect(ondeEsta(c.antesDe)).toMatchObject({ ato: 3, i: 0 });
  });

  it('todo cartão aponta para uma cena que existe, um por cena, e as frases são curtas e sem emoji', () => {
    const ids = CARTOES_TEMPO.map((c) => c.antesDe);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CARTOES_TEMPO) {
      expect(ondeEsta(c.antesDe), c.antesDe).not.toBeNull();
      expect(cartaoAntesDe(c.antesDe)).toBe(c);
      expect(c.frase.length).toBeLessThanOrEqual(45);
      expect(c.frase).not.toMatch(/\p{Extended_Pictographic}/u);
    }
    expect(cartaoAntesDe('c1-luta1')).toBeUndefined();
    expect(cartaoAntesDe(undefined)).toBeUndefined();
  });

  it('a lua em pixel muda de fase: cheia sem sombra, nova sem luz, e cada dia com menos luz', () => {
    const acesos = (luz: number) => pixelsDaLua(luz).flat().filter((p) => p >= 2).length;
    const escuros = (luz: number) => pixelsDaLua(luz).flat().filter((p) => p === 1).length;
    expect(escuros(1)).toBe(0);
    expect(acesos(0)).toBe(0);
    expect(escuros(0)).toBeGreaterThan(150);
    const meia = acesos(0.5) / (acesos(0.5) + escuros(0.5));
    expect(meia).toBeGreaterThan(0.4);
    expect(meia).toBeLessThan(0.6);
    const dias = [...CARTOES_TEMPO].sort((a, b) => a.dia - b.dia);
    for (let k = 1; k < dias.length; k++) expect(acesos(luzDaLua(dias[k]!.dia))).toBeLessThanOrEqual(acesos(luzDaLua(dias[k - 1]!.dia)));
  });

  it('o cartão passa com um toque (e sozinho, depois de uns segundos)', () => {
    vi.useFakeTimers();
    try {
      const onFim = vi.fn();
      const { container, unmount } = render(<CartaoTempo cartao={CARTOES_TEMPO[1]!} onFim={onFim} />);
      expect(container.textContent).toContain('NA NOITE SEGUINTE');
      expect(container.querySelectorAll('svg rect').length).toBeGreaterThan(100);
      fireEvent.click(container.querySelector('[data-cartao-tempo]')!);
      expect(onFim).toHaveBeenCalledTimes(1);
      unmount();

      const sozinho = vi.fn();
      render(<CartaoTempo cartao={CARTOES_TEMPO[0]!} onFim={sozinho} />);
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(sozinho).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});

/** Um estado de luta só com o que a aula olha. */
const estado = (t: number, eventos: { tipo: string; t: number; texto?: string }[] = [], inimigos: { presoAte?: number }[] = [], carregandoDesde: number | null = null) =>
  ({ t, eventos: eventos.map((e, i) => ({ id: i + 1, x: 0, y: 0, ...e })), inimigos, heroi: { x: 0, z: 0, carregandoDesde } }) as unknown as EstadoAcao;

describe('os professores dos capítulos 1 e 2', () => {
  it('cada professor ensina na cena certa: Lívia e Sibila no Ato 1, o Vovô Pistão no Ato 2, com o gladiador dele', () => {
    const quem = { cassius: 'livia', helios: 'sibila', octavius: 'pistao' } as const;
    for (const [id, p] of Object.entries(PROFESSOR_DA_CENA)) {
      const onde = ondeEsta(id)!;
      expect(onde, id).not.toBeNull();
      expect(onde.ato).toBe(p.ato);
      expect([1, 2]).toContain(onde.ato);
      expect(onde.cena.tipo).toBe('luta');
      expect(heroiDaCena(onde.cena)).toBe(p.heroi);
      expect(professorDaCena(id)).toBe(p.aula);
      // quem ensina é o aliado, nunca o narrador (nem no balão, nem nas falas de antes e de depois)
      expect(p.aula.passos.every((x) => x.quem === quem[p.heroi])).toBe(true);
      if (onde.cena.tipo !== 'luta') continue;
      expect(onde.cena.antes!.some((f) => f.quem === quem[p.heroi])).toBe(true);
      expect(onde.cena.depois!.some((f) => f.quem === quem[p.heroi])).toBe(true);
      expect([...onde.cena.antes!, ...onde.cena.depois!].some((f) => f.quem === 'narrador')).toBe(false);
    }
    expect(Object.values(PROFESSOR_DA_CENA).map((p) => p.heroi).sort()).toEqual(['cassius', 'helios', 'octavius']);
    expect(professorDaCena('c1-luta1')).toBeUndefined();
  });

  it('a Lívia e a Sibila levam a luta até o GOLPE CARREGADO (dois)', () => {
    for (const id of ['c1-treino-paginas', 'h1-treino-luz']) {
      const c = ondeEsta(id)!.cena;
      expect(c.tipo === 'luta' && c.treino?.evento, id).toBe('quebra');
      expect(c.tipo === 'luta' && c.treino?.quantos, id).toBe(2);
      expect(c.tipo === 'luta' && c.treino?.rotulo, id).toMatch(/GOLPE CARREGADO/);
    }
  });

  /** Anda a aula pelos estados, um de cada vez; devolve o passo de cada momento. */
  function andar(aula: AulaLuta, estados: EstadoAcao[]) {
    let a: AndamentoAula | null = null;
    return estados.map((s) => {
      a = andarAula(aula, a, s);
      return a?.passo ?? -1;
    });
  }

  for (const [nome, aula] of [['Lívia', AULA_LIVIA], ['Sibila', AULA_SIBILA]] as const)
    it(`a aula da ${nome} em 2 passos, com o desenho do botão: SEGURE (a barra enche) e SOLTE`, () => {
      expect(aula.passos.map((p) => p.desenho)).toEqual(['segurar', 'soltar']);
      const passos = andar(aula, [
        estado(0),
        estado(2, [], [], 1.9),
        estado(4, [], [], 3.5),
        estado(6),
        estado(8, [{ tipo: 'carregou', t: 7.5 }]),
      ]);
      expect(passos).toEqual([0, 0, 1, 1, 2]);
    });

  it('o Vovô Pistão: rolar na hora, contra-atacar, pescar com a rede, e depois o GOLPE CARREGADO', () => {
    const passos = andar(AULA_PISTAO, [
      estado(0),
      estado(4, [{ tipo: 'perfeito', t: 3 }]),
      estado(8, [{ tipo: 'golpe', t: 7, texto: 'devolver' }]),
      estado(9),
      estado(12, [], [{ presoAte: 13 }]),
      estado(17),
      estado(20, [], [], 19.5),
      estado(24, [{ tipo: 'carregou', t: 23 }]),
    ]);
    expect(passos).toEqual([0, 1, 2, 2, 3, 4, 5, 6]);
    expect(AULA_PISTAO.passos.slice(-2).map((p) => p.desenho)).toEqual(['segurar', 'soltar']);
  });

  it('o professor reage quando o jogador erra (e a reação passa)', () => {
    const p = AULA_LIVIA.passos[0]!;
    expect(erroDoPasso(p, estado(2, [{ tipo: 'descarregou', t: 1.5 }]), estado(0))).toMatch(/bateu enquanto/);
    expect(erroDoPasso(AULA_LIVIA.passos[1]!, estado(2, [{ tipo: 'semfolego', t: 1.5 }]), estado(0))).toMatch(/Sem fôlego/);
    expect(erroDoPasso(p, estado(6, [{ tipo: 'descarregou', t: 1.5 }]), estado(0))).toBeNull();
    expect(erroDoPasso(AULA_PISTAO.passos[0]!, estado(2, [{ tipo: 'esquivou', t: 1.9 }]), estado(0))).toMatch(/Cedo/);
  });

  it('JÁ SEI pula a aula inteira, e ela fica marcada (não volta na próxima luta)', () => {
    localStorage.clear();
    const onAula = vi.fn((id: string) => marcarAula(id));
    const { result, rerender } = renderHook(({ s }) => useAulasDaLuta([AULA_LIVIA], s, false, onAula), { initialProps: { s: estado(0) } });
    rerender({ s: estado(0.1) });
    expect(result.current?.passo.quem).toBe('livia');
    act(() => result.current!.onPular());
    expect(onAula).toHaveBeenCalledWith('prof-livia-carregado');
    rerender({ s: estado(0.2) });
    expect(result.current).toBeNull();
    expect(aulasQueFaltam([AULA_LIVIA, AULA_PISTAO]).map((a) => a.id)).toEqual(['prof-pistao']);
  });

  it('o balão tem o botão JÁ SEI e mostra a reação ao erro', () => {
    const onPular = vi.fn();
    const { getByText, container } = render(<BalaoProfessor passo={AULA_PISTAO.passos[0]!} n={1} total={4} erro="Cedo!" onPular={onPular} />);
    expect(container.textContent).toContain('Cedo!');
    fireEvent.click(getByText('JÁ SEI'));
    expect(onPular).toHaveBeenCalled();
  });
});
