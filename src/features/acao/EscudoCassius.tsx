import Sprite from '@/ui/pixel/Sprite';

/**
 * O ESCUDO DO CASSIUS (18/12/2026, o Lucas: "isso é uma tábua, não é um escudo"). Agora é um
 * scutum romano de verdade, em pixel: alto e curvo, com a borda de metal, a madeira pintada
 * na cor do Cassius, a faixa dourada no meio, o umbo (o "botão" de metal no centro), rebites
 * nos cantos, um livro dourado gravado (ele é o guardião da Biblioteca) e a luz batendo de
 * um lado. Desenhado por código para ficar sempre igual.
 */
const L = 16;
const A = 24;

function desenhar(): string[] {
  const g: string[][] = Array.from({ length: A }, () => Array<string>(L).fill('.'));
  const cx = (L - 1) / 2;
  const cy = (A - 1) / 2;
  // forma: retângulo alto com cantos bem arredondados (scutum)
  const dentro = (x: number, y: number) => {
    const r = 4;
    const ax = Math.max(0, Math.max(r - x, x - (L - 1 - r)));
    const ay = Math.max(0, Math.max(r - y, y - (A - 1 - r)));
    return ax * ax + ay * ay <= r * r + 1;
  };
  for (let y = 0; y < A; y++)
    for (let x = 0; x < L; x++) {
      if (!dentro(x, y)) continue;
      const borda = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1);
      const borda2 = !dentro(x - 2, y) || !dentro(x + 2, y) || !dentro(x, y - 2) || !dentro(x, y + 2);
      if (borda) g[y]![x] = 'K';
      else if (borda2) g[y]![x] = x < cx ? 'M' : 'm';
      // a madeira pintada: mais escura do lado da sombra (o escudo é curvo)
      else g[y]![x] = x > L - 5 ? 'o' : x < 4 ? 'L' : 'O';
    }
  // faixas douradas em cruz
  for (let y = 2; y < A - 2; y++) for (const x of [7, 8]) if (g[y]![x] !== 'K' && g[y]![x] !== 'M' && g[y]![x] !== 'm') g[y]![x] = x === 7 ? 'G' : 'g';
  for (let x = 2; x < L - 2; x++) for (const y of [11, 12]) if (g[y]![x] === 'O' || g[y]![x] === 'o' || g[y]![x] === 'L') g[y]![x] = y === 11 ? 'G' : 'g';
  // o umbo: círculo de metal no centro, com brilho e sombra
  for (let y = 0; y < A; y++)
    for (let x = 0; x < L; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= 3.2) g[y]![x] = d > 2.4 ? 'K' : x + y < cx + cy - 1 ? 'W' : x + y > cx + cy + 1 ? 'u' : 'U';
    }
  // rebites nos cantos
  for (const [x, y] of [[3, 3], [L - 4, 3], [3, A - 4], [L - 4, A - 4]] as [number, number][]) g[y]![x] = 'R';
  // um livro dourado gravado em cima e em baixo (o Cassius guardava a Biblioteca)
  const livro = (x0: number, y0: number) => {
    for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) g[y0 + y]![x0 + x] = x === 2 ? 'g' : 'G';
    g[y0 + 1]![x0 + 1] = 'O';
    g[y0 + 1]![x0 + 3] = 'O';
  };
  livro(4, 5);
  livro(L - 9, 16);
  return g.map((l) => l.join(''));
}
const GRADE = desenhar();

/** O BRILHO NO BRONZE: uma faixa na diagonal acende só as partes de metal (borda, faixas, umbo, rebites). */
const METAL = new Set(['M', 'm', 'U', 'u', 'G', 'g', 'R']);
const comReflexo = new Map<number, string[]>();
function gradeComReflexo(passo: number): string[] {
  const pronta = comReflexo.get(passo);
  if (pronta) return pronta;
  const pos = -2 + passo * 8;
  const g = GRADE.map((l, y) =>
    [...l]
      .map((c, x) => {
        const d = Math.abs(x + y - pos);
        if (METAL.has(c)) return d <= 1 ? 'W' : d <= 2.5 ? 'Y' : c;
        // a madeira pintada pega só um fio de luz
        return (c === 'O' || c === 'L' || c === 'o') && d <= 0.5 ? 'L' : c;
      })
      .join(''),
  );
  comReflexo.set(passo, g);
  return g;
}

export default function EscudoCassius({ cor, brilho, reflexo, forte }: { cor: string; brilho?: boolean; reflexo?: number; forte?: boolean }) {
  const paleta = {
    K: '#1a1008',
    M: '#d8d0c0',
    m: '#8a8070',
    O: cor,
    L: `color-mix(in srgb, ${cor} 70%, #fff)`,
    o: `color-mix(in srgb, ${cor} 65%, #000)`,
    G: '#f2c14e',
    g: '#b8862a',
    U: '#c8c0b0',
    W: '#ffffff',
    u: '#6a6050',
    R: '#f8e8a0',
    Y: '#fff2a0',
  };
  return (
    <span className="block h-full w-full" style={{ filter: forte ? 'drop-shadow(0 0 1.2vmin #fff) drop-shadow(0 0 3vmin #f2c14e)' : brilho ? 'drop-shadow(0 0 1.4vmin #fff8d0)' : 'drop-shadow(0.3vmin 0.4vmin 0 #0007)' }}>
      <Sprite grade={forte ? gradeComReflexo(2) : reflexo !== undefined ? gradeComReflexo(reflexo) : GRADE} paleta={paleta} />
    </span>
  );
}
