import Sprite from '@/ui/pixel/Sprite';

/**
 * AS DEFESAS EM PIXEL (18/12/2026, o Lucas: "quando você defende também, tudo mais detalhado").
 * - o ESPELHO do Helios: redondo, moldura dourada com sóis, o vidro azul com o reflexo atravessado;
 * - a REDE do Octavius: a rede de pescador enrolada no braço, com os nós e os pesos de chumbo.
 * (O escudo do Cassius fica no EscudoCassius.)
 */

function espelho(): string[] {
  const N = 16;
  const g: string[][] = Array.from({ length: N + 4 }, () => Array<string>(N).fill('.'));
  const c = (N - 1) / 2;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - c, y - c);
      if (d > 7.6) continue;
      if (d > 6.6) g[y]![x] = 'K';
      else if (d > 5.4) g[y]![x] = (x + y) % 4 === 0 ? 'W' : 'M';
      else g[y]![x] = x - y > 3 && x - y < 7 ? 'W' : x + y < 12 ? 'L' : 'B';
    }
  // o cabo
  for (let y = N - 1; y < N + 4; y++) {
    g[y]![7] = 'K';
    g[y]![8] = 'M';
  }
  return g.map((l) => l.join(''));
}
const ESPELHO = espelho();

function rede(): string[] {
  const L = 14;
  const A = 16;
  const g: string[][] = Array.from({ length: A }, () => Array<string>(L).fill('.'));
  for (let y = 1; y < A - 1; y++)
    for (let x = 1; x < L - 1; x++) {
      const borda = y === 1 || y === A - 2 || x === 1 || x === L - 2;
      if (borda) g[y]![x] = 'K';
      else g[y]![x] = (x + y) % 3 === 0 || (x - y + 30) % 3 === 0 ? 'M' : '.';
    }
  // os pesos de chumbo embaixo e a corda dourada
  for (let x = 2; x < L - 2; x += 3) g[A - 1]![x] = 'P';
  for (let y = 2; y < A - 2; y++) g[y]![L - 3] = 'W';
  return g.map((l) => l.join(''));
}
const REDE = rede();

export function EspelhoHelios({ brilho }: { brilho: boolean }) {
  return (
    <span className="relative block">
      <Sprite
        grade={ESPELHO}
        paleta={{
          K: '#1a1206',
          M: '#c8962a',
          W: '#fff2a0',
          L: '#e8fbff',
          B: brilho ? '#ffffff' : '#7fc8f0',
        }}
      />
      {brilho && (
        <span
          className="absolute left-1/2 top-[40%] block aspect-square w-[180%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: 'radial-gradient(circle, #fff 0 12%, #fff6c088 30%, transparent 60%)',
          }}
        />
      )}
    </span>
  );
}

export function RedeOctavius({ cor, brilho }: { cor: string; brilho: boolean }) {
  return (
    <span className="relative block">
      <Sprite
        grade={REDE}
        paleta={{
          K: '#1a1206',
          M: brilho ? '#ffffff' : '#d8c8a0',
          W: cor,
          P: '#5a5a6a',
        }}
      />
    </span>
  );
}
