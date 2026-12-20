/**
 * O XADREZ DA MESA (20/12/2026, o Lucas: "tem um negócio de xadrez na mesa. Poder jogar xadrez"). O tabuleiro
 * que fica em cima da mesa da sala de algumas casas abre um jogo de verdade contra o dono da casa.
 *
 * É o xadrez simples: cada peça anda do jeito dela (o peão anda um, ou dois na primeira vez, e come na
 * diagonal; o peão que chega do outro lado vira rainha), sem roque, sem "en passant" e sem xeque-mate: quem
 * comer o rei do outro ganha. O computador joga fraquinho: se pode comer alguma coisa, come a mais valiosa;
 * se não, joga qualquer lance (e foge se a peça dele estiver para ser comida, às vezes).
 *
 * Aqui fica só a conta (sem desenho), para dar para testar (tests/xadrez.test.ts).
 */

export type Cor = 'branco' | 'preto';
export type TipoPeca = 'rei' | 'rainha' | 'torre' | 'bispo' | 'cavalo' | 'peao';
export interface Peca {
  tipo: TipoPeca;
  cor: Cor;
}
/** O tabuleiro: 64 casas, linha por linha, de cima (y = 0, o lado do preto) para baixo (y = 7, o do branco). */
export type Tabuleiro = (Peca | null)[];
export interface Lance {
  de: [number, number];
  para: [number, number];
}
export interface Partida {
  t: Tabuleiro;
  vez: Cor;
  /** Quem comeu o rei do outro (o fim do jogo). */
  vencedor: Cor | null;
  /** As peças comidas de cada cor (para mostrar do lado do tabuleiro). */
  comidas: Peca[];
}

export const VALOR: Record<TipoPeca, number> = { peao: 1, cavalo: 3, bispo: 3, torre: 5, rainha: 9, rei: 100 };
const FILA: TipoPeca[] = ['torre', 'cavalo', 'bispo', 'rainha', 'rei', 'bispo', 'cavalo', 'torre'];

export const dentro = (x: number, y: number) => x >= 0 && y >= 0 && x < 8 && y < 8;
export const casa = (t: Tabuleiro, x: number, y: number): Peca | null => (dentro(x, y) ? t[y * 8 + x] ?? null : null);
export const outra = (c: Cor): Cor => (c === 'branco' ? 'preto' : 'branco');

/** O tabuleiro do começo (o branco embaixo, que é você). */
export function tabuleiroInicial(): Tabuleiro {
  const t: Tabuleiro = Array.from({ length: 64 }, () => null);
  for (let x = 0; x < 8; x++) {
    t[x] = { tipo: FILA[x]!, cor: 'preto' };
    t[8 + x] = { tipo: 'peao', cor: 'preto' };
    t[48 + x] = { tipo: 'peao', cor: 'branco' };
    t[56 + x] = { tipo: FILA[x]!, cor: 'branco' };
  }
  return t;
}

export const novaPartida = (): Partida => ({ t: tabuleiroInicial(), vez: 'branco', vencedor: null, comidas: [] });

/** Para onde a peça da casa (x, y) pode ir (os movimentos de cada peça, sem pensar em xeque). */
export function lancesDe(t: Tabuleiro, x: number, y: number): Lance[] {
  const p = casa(t, x, y);
  if (!p) return [];
  const out: Lance[] = [];
  const pode = (nx: number, ny: number) => {
    if (!dentro(nx, ny)) return false;
    const q = casa(t, nx, ny);
    if (q && q.cor === p.cor) return false;
    out.push({ de: [x, y], para: [nx, ny] });
    return !q;
  };
  const linha = (dirs: [number, number][]) => {
    for (const [dx, dy] of dirs) for (let k = 1; k < 8 && pode(x + dx * k, y + dy * k); k++);
  };
  const reto: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const diag: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  switch (p.tipo) {
    case 'torre':
      linha(reto);
      break;
    case 'bispo':
      linha(diag);
      break;
    case 'rainha':
      linha([...reto, ...diag]);
      break;
    case 'rei':
      for (const [dx, dy] of [...reto, ...diag]) pode(x + dx, y + dy);
      break;
    case 'cavalo':
      for (const [dx, dy] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] as const) pode(x + dx, y + dy);
      break;
    case 'peao': {
      const f = p.cor === 'branco' ? -1 : 1;
      const inicio = p.cor === 'branco' ? 6 : 1;
      if (dentro(x, y + f) && !casa(t, x, y + f)) {
        out.push({ de: [x, y], para: [x, y + f] });
        if (y === inicio && !casa(t, x, y + 2 * f)) out.push({ de: [x, y], para: [x, y + 2 * f] });
      }
      for (const dx of [-1, 1]) {
        const q = casa(t, x + dx, y + f);
        if (q && q.cor !== p.cor) out.push({ de: [x, y], para: [x + dx, y + f] });
      }
      break;
    }
  }
  return out;
}

/** Todos os lances de uma cor. */
export function todosOsLances(t: Tabuleiro, cor: Cor): Lance[] {
  const out: Lance[] = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (casa(t, x, y)?.cor === cor) out.push(...lancesDe(t, x, y));
  return out;
}

/** O lance é permitido agora (é a vez da peça e ela anda assim)? */
export function lanceValido(pt: Partida, l: Lance): boolean {
  if (pt.vencedor) return false;
  const p = casa(pt.t, l.de[0], l.de[1]);
  if (!p || p.cor !== pt.vez) return false;
  return lancesDe(pt.t, l.de[0], l.de[1]).some((m) => m.para[0] === l.para[0] && m.para[1] === l.para[1]);
}

/** Joga o lance (sem conferir: confira com `lanceValido`). Devolve a partida nova. */
export function jogar(pt: Partida, l: Lance): Partida {
  const t = pt.t.slice();
  const p = t[l.de[1] * 8 + l.de[0]]!;
  const comida = t[l.para[1] * 8 + l.para[0]];
  t[l.de[1] * 8 + l.de[0]] = null;
  // o peão que chega do outro lado vira rainha
  const chegou = p.tipo === 'peao' && (l.para[1] === 0 || l.para[1] === 7);
  t[l.para[1] * 8 + l.para[0]] = chegou ? { tipo: 'rainha', cor: p.cor } : p;
  return {
    t,
    vez: outra(pt.vez),
    vencedor: comida?.tipo === 'rei' ? p.cor : todosOsLances(t, outra(pt.vez)).length === 0 ? p.cor : null,
    comidas: comida ? [...pt.comidas, comida] : pt.comidas,
  };
}

/**
 * O lance do computador (fraquinho, de propósito): come a peça mais valiosa que puder; se não puder comer,
 * às vezes tira da frente a peça que está para ser comida; se não, joga um lance qualquer. `sorte` dá um
 * número de 0 a 1 (Math.random no jogo; fixo nos testes).
 */
export function lanceDoComputador(pt: Partida, sorte: () => number = Math.random): Lance | null {
  const ls = todosOsLances(pt.t, pt.vez);
  if (!ls.length || pt.vencedor) return null;
  const valorDe = (l: Lance) => {
    const q = casa(pt.t, l.para[0], l.para[1]);
    return q ? VALOR[q.tipo] : 0;
  };
  const melhor = Math.max(...ls.map(valorDe));
  if (melhor > 0) {
    const os = ls.filter((l) => valorDe(l) === melhor);
    return os[Math.floor(sorte() * os.length)]!;
  }
  if (sorte() < 0.5) {
    // as minhas peças que o outro pode comer: tenta tirar uma delas para uma casa onde ninguém come
    const ameacadas = new Set(todosOsLances(pt.t, outra(pt.vez)).map((l) => `${l.para[0]},${l.para[1]}`));
    const fugas = ls.filter((l) => {
      if (!ameacadas.has(`${l.de[0]},${l.de[1]}`)) return false;
      const depois = jogar(pt, l);
      return !todosOsLances(depois.t, outra(pt.vez)).some((m) => m.para[0] === l.para[0] && m.para[1] === l.para[1]);
    });
    if (fugas.length) return fugas[Math.floor(sorte() * fugas.length)]!;
  }
  return ls[Math.floor(sorte() * ls.length)]!;
}
