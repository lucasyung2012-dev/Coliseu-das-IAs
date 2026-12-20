import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  EMPINA,
  faixaDaCarroca,
  faseSegurar,
  LIMITE_EQUILIBRIO,
  MENINO,
  novoJogo,
  passo,
  puxao,
  todosObstaculos,
  trancoAvisando,
  type Entrada,
  type Jogo,
  type TipoObstaculo,
} from '@/game/historia/minigames/carroca';
import Icone from '@/ui/pixel/Icones';
import { desenhar } from '@/ui/pixel/desenho';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { BotaoSegurar, JoystickLado } from './Controles';
import { DerrotaTreino, VitoriaTreino } from './PixelTreino';

/**
 * A CARROÇA DESGOVERNADA (refeito em 03/12/2026): primeiro a rua do mercado vista de cima, correndo
 * atrás da carroça e desviando das barracas (e dos cestos que caem dela); depois, de lado, o Cassius
 * na frente dos cavalos, segurando as rédeas com os pés cravados no chão. Quando um cavalo empina,
 * vem um tranco: incline para o outro lado na hora em que ele desce.
 * Lógica em game/historia/minigames/carroca.ts. Tudo desenhado em pixels aqui mesmo.
 */

const X_FAIXA = [31, 50, 69];
const M = 4.8; // % da altura por metro (na rua vista de cima)
const TOLDOS = ['#c8382a', '#2a6a9a', '#c8962a', '#3a8a4a', '#8a3a8a'];

// ---------- os desenhos (pixel por pixel) ----------
type Grade = string[];
/** Junta pixels vizinhos da mesma cor numa faixa só (menos retângulos). */
function Pix({ grade, cores, x = 0, y = 0 }: { grade: Grade; cores: Record<string, string>; x?: number; y?: number }) {
  const out: ReactNode[] = [];
  grade.forEach((linha, yy) => {
    let xx = 0;
    while (xx < linha.length) {
      const c = linha[xx]!;
      let fim = xx + 1;
      while (fim < linha.length && linha[fim] === c) fim++;
      const cor = cores[c];
      if (cor) out.push(<rect key={`${xx}-${yy}`} x={x + xx} y={y + yy} width={fim - xx + 0.02} height={1.02} fill={cor} />);
      xx = fim;
    }
  });
  return <>{out}</>;
}
function Desenho({ grade, cores, className, style }: { grade: Grade; cores: Record<string, string>; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox={`0 0 ${grade[0]!.length} ${grade.length}`} shapeRendering="crispEdges" className={`block ${className ?? ''}`} style={style} aria-hidden>
      <Pix grade={grade} cores={cores} />
    </svg>
  );
}

/** O menino da padeira: cabelo curto, túnica azul. */
const MENINO_PX = desenhar(12, 18, [
  ['H', 3, 0, 5, 2],
  ['H', 2, 1, 1, 2],
  ['P', 3, 2, 5, 4],
  ['H', 3, 2, 5, 1],
  ['K', 4, 3],
  ['K', 6, 3],
  ['M', 5, 5],
  ['T', 2, 6, 7, 5],
  ['B', 2, 9, 7, 1],
  ['P', 1, 7, 1, 3],
  ['P', 9, 7, 1, 3],
  ['P', 3, 11, 2, 3],
  ['P', 6, 11, 2, 3],
  ['S', 3, 14, 2, 1],
  ['S', 6, 14, 2, 1],
]);
const CORES_MENINO = { H: '#5a3418', P: '#e0a878', T: '#3a6aa8', B: '#8a5a2a', S: '#3a2a1a', M: '#a04a3a', K: '#140c08' };
const Menino = ({ className }: { className?: string }) => <Desenho grade={MENINO_PX} cores={CORES_MENINO} className={className} />;

/** Um cavalo de lado (virado para a direita). passada 0/1 = as pernas. */
function cavalo(passada: number): Grade {
  const pernas: [string, number, number, number?, number?][] =
    passada === 0
      ? [['D', 5, 13, 2, 4], ['C', 7, 13, 2, 4], ['D', 14, 13, 2, 4], ['C', 16, 13, 2, 4], ['K', 5, 17, 4, 1], ['K', 14, 17, 4, 1]]
      : [['D', 3, 13, 2, 2], ['D', 2, 15, 2, 2], ['C', 8, 13, 2, 4], ['C', 15, 13, 2, 2], ['C', 17, 15, 2, 2], ['D', 13, 13, 2, 4], ['K', 2, 17, 2, 1], ['K', 8, 17, 2, 1], ['K', 13, 17, 2, 1], ['K', 17, 17, 2, 1]];
  return desenhar(28, 20, [
    ['M', 0, 7, 3, 2],
    ['M', 0, 9, 2, 4],
    ['C', 3, 7, 15, 6],
    ['c', 4, 11, 13, 2],
    ['C', 15, 3, 4, 5],
    ['C', 17, 1, 4, 4],
    ['C', 20, 3, 4, 3],
    ['C', 17, 0, 1, 1],
    ['C', 19, 0, 1, 1],
    ['M', 14, 2, 2, 6],
    ['M', 16, 1, 1, 2],
    ['K', 19, 2],
    ['K', 23, 4],
    ['R', 14, 7, 2, 4],
    ['R', 3, 9, 12, 1],
    ...pernas,
  ]);
}
const CAVALO = [cavalo(0), cavalo(1)];
const ALTO_EMPINA = 12; // linhas livres em cima para o cavalo empinar
/** O cavalo empinando: cada coluna da frente sobe um pouco (k = 0..1). As patas da frente saem do chão. */
function empinar(g: Grade, k: number): Grade {
  const larg = g[0]!.length;
  const vazio = '.'.repeat(larg);
  const alto = [...Array.from({ length: ALTO_EMPINA }, () => vazio), ...g];
  if (k <= 0) return alto;
  const out = alto.map(() => Array<string>(larg).fill('.'));
  for (let x = 0; x < larg; x++) {
    const sobe = Math.max(0, Math.round((x - 7) * 0.62 * k));
    for (let y = 0; y < alto.length; y++) {
      const c = alto[y]![x]!;
      if (c !== '.' && y - sobe >= 0) out[y - sobe]![x] = c;
    }
  }
  return out.map((l) => l.join(''));
}
const CORES_CAVALO = { C: '#8a5a2a', c: '#a8743a', D: '#5a3418', M: '#2a1a0e', R: '#c0283c', K: '#140c08' };
const CORES_CAVALO_ATRAS = { C: '#6a4220', c: '#7a5028', D: '#3a220e', M: '#1a0e06', R: '#8a1a2a', K: '#140c08' };

/** A carroça de lado: a caixa de tábuas com a carga, o varal para a frente. As rodas vêm à parte. */
const CARROCA_PX = desenhar(36, 14, [
  ['S', 3, 0, 6, 3],
  ['s', 4, 1, 4, 1],
  ['S', 10, 1, 5, 2],
  ['A', 16, 0, 3, 3],
  ['L', 0, 3, 23, 1],
  ['W', 0, 4, 23, 4],
  ['D', 0, 6, 23, 1],
  ['D', 0, 3, 1, 5],
  ['D', 11, 3, 1, 5],
  ['D', 22, 3, 1, 5],
  ['D', 23, 6, 11, 1],
]);
const CORES_CARROCA = { S: '#d8c8a0', s: '#b8a880', A: '#c86a3a', L: '#c08a4a', W: '#8a5a2a', D: '#5a3418', K: '#140c08' };
const RODA: Grade[] = [
  ['..kkkkk..', '.kdddddk.', 'kd..l..dk', 'kd..l..dk', 'kdllilldk', 'kd..l..dk', 'kd..l..dk', '.kdddddk.', '..kkkkk..'],
  ['..kkkkk..', '.kdddddk.', 'kdl...ldk', 'kd.l.l.dk', 'kd..i..dk', 'kd.l.l.dk', 'kdl...ldk', '.kdddddk.', '..kkkkk..'],
];
const CORES_RODA = { k: '#140c08', d: '#5a3418', l: '#a8743a', i: '#7a7a7a' };

// ---------- a rua vista de cima (03/12/2026: barracas, gente, pedras, carroça e obstáculos em pixels) ----------
/** Um cavalo visto de cima, de frente para cima da tela (passo 0/1 = as pernas). */
const cavaloCima = (passo: number) =>
  desenhar(9, 18, [
    ['N', 2, 0, 3, 1],
    ['C', 2, 1, 3, 3],
    ['D', 1, 3, 1, 1],
    ['D', 5, 3, 1, 1],
    ['C', 2, 4, 3, 2],
    ['C', 1, 6, 5, 7],
    ['c', 2, 7, 3, 5],
    ['M', 3, 3, 1, 5],
    ['R', 1, 7, 5, 1],
    ['C', 2, 13, 3, 1],
    ['M', 3, 14, 1, 2],
    ...((passo ? [['D', 0, 6, 1, 2], ['D', 6, 10, 1, 2]] : [['D', 6, 6, 1, 2], ['D', 0, 10, 1, 2]]) as [string, number, number, number, number][]),
  ]);
const CAVALO_CIMA = [cavaloCima(0), cavaloCima(1)];
/** A carroça vista de cima: tábuas, sacos e cestos de pão, as rodas dos lados e o varal. */
const CARROCA_CIMA = desenhar(20, 18, [
  ['V', 7, 0, 1, 4],
  ['V', 10, 0, 1, 4],
  ['W', 2, 4, 14, 13],
  ['L', 3, 5, 12, 11],
  ['D', 3, 8, 12, 1],
  ['D', 3, 12, 12, 1],
  ['S', 4, 5, 4, 3],
  ['s', 5, 6, 2, 1],
  ['B', 9, 5, 5, 3],
  ['b', 10, 6, 1, 1],
  ['b', 12, 6, 1, 1],
  ['S', 9, 9, 4, 3],
  ['s', 10, 10, 2, 1],
  ['B', 4, 9, 4, 3],
  ['b', 5, 10, 2, 1],
  ['A', 6, 13, 3, 3],
  ['B', 10, 13, 4, 2],
  ['R', 0, 6, 2, 4],
  ['R', 0, 12, 2, 4],
  ['R', 16, 6, 2, 4],
  ['R', 16, 12, 2, 4],
]);
const CORES_CIMA = { N: '#3a220e', C: '#8a5a2a', c: '#a8743a', D: '#5a3418', M: '#2a1a0e', V: '#6a4220', W: '#5a3418', L: '#a8743a', S: '#d8c8a0', s: '#b8a880', B: '#c8862a', b: '#f0c060', A: '#c86a3a', R: '#2a1a0e', K: '#140c08' };
const CORES_CAVALO_CIMA = { ...CORES_CIMA, R: '#c0283c' };

/** Os obstáculos da rua, vistos de cima. */
const OBST: Record<TipoObstaculo, Grade[]> = {
  // uma banca de frutas caída no meio da rua (toldo listrado e a mesa)
  barraca: [
    desenhar(16, 14, [
      ['m', 0, 8, 14, 4],
      ['f', 1, 9, 2, 2],
      ['g', 4, 9, 2, 2],
      ['o', 7, 9, 2, 2],
      ['f', 10, 9, 2, 2],
      ['T', 0, 0, 14, 7],
      ['t', 2, 0, 2, 7],
      ['t', 6, 0, 2, 7],
      ['t', 10, 0, 2, 7],
      ['T', 1, 7, 2, 1],
      ['T', 5, 7, 2, 1],
      ['t', 7, 7, 2, 1],
      ['T', 9, 7, 2, 1],
      ['t', 3, 7, 2, 1],
      ['t', 11, 7, 2, 1],
    ]),
  ],
  // um cesto de vime com frutas
  cesto: [
    desenhar(13, 13, [
      ['W', 2, 0, 7, 11],
      ['W', 0, 2, 11, 7],
      ['W', 1, 1, 9, 9],
      ['w', 2, 2, 7, 7],
      ['w', 1, 3, 9, 5],
      ['f', 2, 3, 2, 2],
      ['g', 5, 2, 2, 2],
      ['o', 7, 4, 2, 2],
      ['f', 4, 5, 2, 2],
      ['g', 3, 7, 2, 1],
      ['o', 6, 7, 2, 1],
      ['b', 3, 3, 1, 1],
      ['b', 8, 5, 1, 1],
    ]),
  ],
  // uma galinha (bate as asas)
  galinha: [
    desenhar(12, 12, [
      ['p', 3, 3, 4, 6],
      ['p', 2, 4, 6, 4],
      ['P', 1, 4, 1, 3],
      ['P', 8, 4, 1, 3],
      ['p', 4, 1, 2, 2],
      ['r', 4, 0, 2, 1],
      ['q', 4, 9, 2, 1],
      ['y', 4, -1, 2, 1],
    ]),
    desenhar(12, 12, [
      ['p', 3, 3, 4, 6],
      ['p', 2, 4, 6, 4],
      ['P', 0, 3, 2, 3],
      ['P', 8, 3, 2, 3],
      ['p', 4, 1, 2, 2],
      ['r', 4, 0, 2, 1],
      ['q', 4, 9, 2, 1],
      ['y', 4, -1, 2, 1],
    ]),
  ],
  // uma ânfora deitada (com as alças)
  anfora: [
    desenhar(10, 15, [
      ['A', 2, 3, 4, 8],
      ['A', 1, 5, 6, 4],
      ['a', 3, 4, 1, 5],
      ['A', 3, 11, 2, 2],
      ['A', 3, 1, 2, 2],
      ['N', 2, 0, 4, 1],
      ['N', 0, 2, 1, 2],
      ['N', 7, 2, 1, 2],
      ['d', 2, 7, 4, 1],
    ]),
  ],
};
const CORES_OBST = { T: '#c8382a', t: '#f4e2b4', m: '#6a4220', f: '#d83a2a', g: '#5aa83a', o: '#f0a030', W: '#8a5a2a', w: '#c89a5a', b: '#ffe08a', p: '#f4f0e4', P: '#d8d0c0', r: '#d82a2a', q: '#c8a070', y: '#f0a030', A: '#c86a3a', a: '#e8945a', N: '#8a3a1a', d: '#7a3a1a', K: '#140c08' };

/** Gente do mercado vista de cima (cabeça, ombros e a cor da túnica). */
const gente = (cor: string, cabelo: string) => ({
  grade: desenhar(7, 7, [
    ['T', 0, 2, 5, 3],
    ['T', 1, 1, 3, 1],
    ['H', 1, 1, 3, 3],
    ['h', 2, 2, 1, 1],
  ]),
  cores: { T: cor, H: cabelo, h: '#e0a878', K: '#140c08' },
});
const GENTE = [gente('#3a6aa8', '#5a3418'), gente('#a83a3a', '#2a1a0e'), gente('#6a8a3a', '#c8a050'), gente('#8a5a9a', '#3a2010'), gente('#c8962a', '#1a1008')];

/** Um trecho de barraca na beira da rua (lado 0 = esquerda): telhado, toldo listrado, a mesa com a mercadoria. */
function Beira({ lado, k }: { lado: number; k: number }) {
  const cor = TOLDOS[k % TOLDOS.length]!;
  const merc = [
    ['#d83a2a', '#5aa83a', '#f0a030'],
    ['#c86a3a', '#e8945a', '#8a3a1a'],
    ['#d8c8a0', '#c8862a', '#f0c060'],
    ['#7ad0ff', '#f4f0e4', '#b8b8c8'],
  ][k % 4]!;
  // 24 x 30 "pixels" (esticados para caber no trecho)
  const rects: [number, number, number, number, string][] = [
    [0, 0, 7, 30, '#b8582a'],
    ...Array.from({ length: 10 }, (_, i) => [0, i * 3 + 2, 7, 1, '#8a3a1a'] as [number, number, number, number, string]),
    [7, 0, 1, 30, '#5a2a12'],
    [8, 2, 10, 24, cor],
    ...[0, 1, 2, 3, 4, 5].filter((i) => i % 2).map((i) => [8, 2 + i * 4, 10, 4, '#f4e2b4'] as [number, number, number, number, string]),
    [18, 3, 3, 22, '#6a4220'],
    ...Array.from({ length: 7 }, (_, i) => [18 + (i % 2), 4 + i * 3, 2, 2, merc[i % 3]!] as [number, number, number, number, string]),
    [8, 26, 13, 1, '#3a2a1a'],
  ];
  return (
    <svg viewBox="0 0 24 30" preserveAspectRatio="none" shapeRendering="crispEdges" className="block h-full w-full" style={{ transform: lado ? 'scaleX(-1)' : undefined }} aria-hidden>
      {rects.map(([x, y, w, h, c], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={c} />
      ))}
      <Pix grade={GENTE[k % GENTE.length]!.grade} cores={GENTE[k % GENTE.length]!.cores} x={17} y={k % 2 ? 24 : 1} />
    </svg>
  );
}

/** As pedras da rua: um ladrilho de pixels que se repete. */
const PEDRAS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' shape-rendering='crispEdges'><rect width='16' height='16' fill='#6a5a44'/><rect x='0' y='0' width='7' height='5' fill='#9a8666'/><rect x='8' y='0' width='8' height='5' fill='#8f7d60'/><rect x='0' y='6' width='4' height='4' fill='#8f7d60'/><rect x='5' y='6' width='7' height='4' fill='#a08c6a'/><rect x='13' y='6' width='3' height='4' fill='#968262'/><rect x='0' y='11' width='9' height='5' fill='#968262'/><rect x='10' y='11' width='6' height='5' fill='#9a8666'/><rect x='1' y='1' width='2' height='1' fill='#b4a07c'/><rect x='9' y='1' width='2' height='1' fill='#a8946e'/><rect x='6' y='7' width='2' height='1' fill='#b8a480'/><rect x='1' y='12' width='2' height='1' fill='#a8946e'/></svg>`,
)}")`;
/** Os telhados atrás das barracas (onde fica o joystick no toque). */
const TELHADOS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' shape-rendering='crispEdges'><rect width='16' height='16' fill='#a84a22'/><rect x='0' y='3' width='16' height='1' fill='#7a3216'/><rect x='0' y='7' width='16' height='1' fill='#7a3216'/><rect x='0' y='11' width='16' height='1' fill='#7a3216'/><rect x='0' y='15' width='16' height='1' fill='#7a3216'/><rect x='3' y='0' width='1' height='3' fill='#c8602e'/><rect x='11' y='4' width='1' height='3' fill='#c8602e'/><rect x='5' y='8' width='1' height='3' fill='#c8602e'/><rect x='13' y='12' width='1' height='3' fill='#c8602e'/></svg>`,
)}")`;

/** A escala da rua (% da altura por metro): afasta a câmera quando a carroça está longe, para ela ficar à vista. */
export const escalaRua = (j: Jogo, topo: number) => Math.max(3, Math.min(M, (84 - topo - 14) / Math.max(1, j.carrocaY - j.y)));

/** A rua do mercado vista de cima, rolando com você. */
function Rua({ j, folga, topo, m }: { j: Jogo; folga: string; topo: number; m: number }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [alt, setAlt] = useState(400);
  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setAlt(el.clientHeight || 400));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const tela = (y: number) => 84 - (y - j.y) * m;
  const rolar = Math.round((j.y * m * alt) / 100);
  const ladrilho = Math.max(36, Math.round(alt / 12));
  const faixaCarroca = faixaDaCarroca(j, j.t);
  const passo = Math.floor(j.t * 8) & 1;
  const tam = (larg: number) => ({ width: `min(${larg}cqw, ${larg * 1.6}cqh)` });
  return (
    <div ref={caixa} className="absolute inset-y-0 right-0 overflow-hidden" style={{ left: folga, containerType: 'size', backgroundImage: PEDRAS, backgroundSize: `${ladrilho}px ${ladrilho}px`, backgroundPositionY: `${rolar}px`, imageRendering: 'pixelated' }}>
      {/* as faixas (marcas de roda gastas nas pedras) */}
      {[40.5, 59.5].map((x) => (
        <div key={x} className="absolute inset-y-0 w-[3px] opacity-35" style={{ left: `${x}%`, backgroundImage: 'linear-gradient(#3a2e20 50%, transparent 50%)', backgroundSize: '3px 28px', backgroundPositionY: `${rolar}px` }} />
      ))}
      {/* as barracas dos dois lados, com gente */}
      {Array.from({ length: 16 }, (_, k) => {
        const seg = Math.floor(j.y / 6) + Math.floor(k / 2) - 2;
        const lado = k % 2;
        const top = tela(seg * 6 + 6);
        if (top > 100 || top + 6 * m < 0) return null;
        return (
          <div key={`${seg}-${lado}`} className="absolute w-[16%]" style={{ top: `${top}%`, [lado ? 'right' : 'left']: 0, height: `${6 * m}%` }}>
            <Beira lado={lado} k={Math.abs(seg * 3 + lado * 7)} />
          </div>
        );
      })}
      {/* os obstáculos (e os cestos que caíram da carroça) */}
      {todosObstaculos(j)
        .filter((o) => tela(o.y) > -10 && tela(o.y) < 110)
        .map((o, k) => {
          const quadros = OBST[o.tipo];
          return (
            <div key={`${o.y}-${o.faixa}-${k}`} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${X_FAIXA[o.faixa]}%`, top: `${tela(o.y)}%`, ...tam(o.tipo === 'barraca' ? 13 : o.tipo === 'anfora' ? 8 : 9.5) }}>
              <Desenho grade={quadros[quadros.length > 1 ? passo : 0]!} cores={CORES_OBST} className="w-full" />
            </div>
          );
        })}
      {/* o menino lá na frente */}
      {tela(MENINO) > 0 && (
        <div className="absolute -translate-x-1/2 -translate-y-full" style={{ left: '50%', top: `${tela(MENINO)}%`, ...tam(5) }}>
          <Menino className="w-full" />
        </div>
      )}
      {/* a carroça e os cavalos, vistos de cima */}
      {tela(j.carrocaY) >= topo + 14 && (
        <div className="absolute -translate-x-1/2 -translate-y-1/2 transition-[left] duration-300" style={{ left: `${X_FAIXA[faixaCarroca]}%`, top: `${tela(j.carrocaY)}%`, ...tam(12) }}>
          <div className="flex w-full justify-center">
            <Desenho grade={CAVALO_CIMA[passo]!} cores={CORES_CAVALO_CIMA} className="w-[40%]" />
            <Desenho grade={CAVALO_CIMA[1 - passo]!} cores={CORES_CAVALO_CIMA} className="w-[40%]" />
          </div>
          <Desenho grade={CARROCA_CIMA} cores={CORES_CIMA} className="-mt-[14%] w-full" />
        </div>
      )}
      {/* a carroça lá na frente, fora da vista: uma setinha embaixo da faixa do título */}
      {tela(j.carrocaY) < topo + 14 && (
        <span className="pointer-events-none absolute w-[7%] max-w-[2.6rem] -translate-x-1/2 p-1" style={{ left: `${X_FAIXA[faixaCarroca]}%`, top: `${topo + 2}%`, filter: 'drop-shadow(2px 0 0 #140c08) drop-shadow(-2px 0 0 #140c08) drop-shadow(0 2px 0 #140c08) drop-shadow(0 -2px 0 #140c08)' }} aria-label="A carroça está lá na frente">
          <Icone nome="cima" className="piscar w-full" />
        </span>
      )}
      {/* o Cassius */}
      <div className="absolute -translate-x-1/2 -translate-y-[85%]" style={{ left: `${X_FAIXA[0]! + (X_FAIXA[2]! - X_FAIXA[0]!) * (j.xFaixa / 2)}%`, top: `${tela(j.y)}%`, opacity: j.t < j.tropecaAte && Math.floor(j.t * 10) % 2 ? 0.4 : 1, ...tam(10) }}>
        <div className={j.t < j.tropecaAte ? 'tremer-forte' : 'andar'}>
          <Retrato quem="cassius" />
        </div>
      </div>
    </div>
  );
}

/**
 * O equilíbrio EM CIMA do Cassius: uma fileira de blocos (verde no meio, vermelho nas pontas) com um
 * marcador. As setas dos lados acendem do lado para onde os cavalos puxam; a vermelha grande é o tranco.
 */
function Equilibrio({ eq, puxa, arrastado, tranco }: { eq: number; puxa: number; arrastado: boolean; tranco: number }) {
  const blocos = 11;
  const pos = Math.round(((Math.max(-1, Math.min(1, eq)) + 1) / 2) * (blocos - 1));
  const seta = (lado: number) => {
    const forte = tranco === lado;
    const fraco = lado < 0 ? puxa < -0.2 : puxa > 0.2;
    return (
      <span className={`block w-[18%] shrink-0 ${forte ? 'piscar' : ''}`} style={{ opacity: forte || fraco ? 1 : 0.15 }}>
        <svg viewBox="0 0 7 7" shapeRendering="crispEdges" className="block w-full" style={{ transform: lado > 0 ? 'scaleX(-1)' : undefined }}>
          {[
            [3, 0, 1, 7],
            [2, 1, 1, 5],
            [1, 2, 1, 3],
            [0, 3, 1, 1],
            [4, 2, 3, 3],
          ].map(([x, y, w, h], k) => (
            <rect key={k} x={x} y={y} width={w} height={h} fill={forte ? '#ff3a2a' : '#f2c14e'} />
          ))}
        </svg>
      </span>
    );
  };
  return (
    <div className="flex w-full items-center gap-[4%]" aria-label={`Equilíbrio ${Math.round(eq * 100)}`}>
      {seta(-1)}
      <svg viewBox={`0 0 ${blocos * 5 + 1} 9`} className="block w-full" shapeRendering="crispEdges" aria-hidden>
        <rect x={0} y={1} width={blocos * 5 + 1} height={7} fill="#1a0e08" />
        {Array.from({ length: blocos }, (_, k) => {
          const f = (k / (blocos - 1)) * 2 - 1;
          const verde = Math.abs(f) < LIMITE_EQUILIBRIO;
          return <rect key={k} x={k * 5 + 1} y={2} width={4} height={5} fill={arrastado ? '#ff3a2a' : verde ? '#4ad46a' : '#a83a2a'} />;
        })}
        <rect x={pos * 5} y={0} width={6} height={9} fill="#ffe08a" />
        <rect x={pos * 5 + 1} y={1} width={4} height={7} fill="#1a0e08" />
        <rect x={pos * 5 + 2} y={2} width={2} height={5} fill="#ffe08a" />
      </svg>
      {seta(1)}
    </div>
  );
}

/** O fôlego: 5 bolhinhas de ar que somem enquanto ele faz força. */
function Folego({ folego, forca }: { folego: number; forca: boolean }) {
  const n = 5;
  const cheias = Math.ceil(folego * n - 0.001);
  return (
    <svg viewBox={`0 0 ${n * 6} 6`} className={`block w-full ${folego < 0.2 && forca ? 'piscar' : ''}`} shapeRendering="crispEdges" aria-label={`Fôlego ${Math.round(folego * 100)}%`}>
      {Array.from({ length: n }, (_, k) => (
        <g key={k}>
          <rect x={k * 6 + 1} y={0} width={4} height={6} fill={k < cheias ? '#7ad0ff' : '#1a2a3a'} />
          <rect x={k * 6} y={1} width={6} height={4} fill={k < cheias ? '#7ad0ff' : '#1a2a3a'} />
          {k < cheias && <rect x={k * 6 + 1} y={1} width={2} height={2} fill="#e8f8ff" />}
        </g>
      ))}
    </svg>
  );
}

/** A carroça, os dois cavalos e as rédeas, de lado (um SVG de pixels só). */
function Parelha({ j, empina, desce }: { j: Jogo; empina: number; desce: boolean }) {
  const anda = j.vel > 0.4;
  const passada = anda ? Math.floor(j.t * (2 + j.vel)) & 1 : 0;
  const roda = anda ? Math.floor(j.t * (1.5 + j.vel)) & 1 : 0;
  const frente = empinar(CAVALO[passada]!, empina);
  const atras = empinar(CAVALO[1 - passada]!, empina * 0.4);
  const base = ALTO_EMPINA; // o topo do cavalo parado
  const larg = 64;
  const alt = base + 20;
  // a carroça: o fundo das rodas encosta no chão (linha alt - 1)
  const cy = alt - 1 - 14 - 4;
  return (
    <svg viewBox={`0 0 ${larg} ${alt}`} shapeRendering="crispEdges" className={`block w-full ${desce ? 'tremer-forte' : ''}`} aria-hidden>
      <Pix grade={CARROCA_PX} cores={CORES_CARROCA} x={0} y={cy} />
      <Pix grade={RODA[roda]!} cores={CORES_RODA} x={2} y={cy + 9} />
      <Pix grade={RODA[1 - roda]!} cores={CORES_RODA} x={13} y={cy + 9} />
      <Pix grade={atras} cores={CORES_CAVALO_ATRAS} x={31} y={-1} />
      <Pix grade={frente} cores={CORES_CAVALO} x={35} y={0} />
      {/* as rédeas: da boca do cavalo até a mão do Cassius (na borda direita) */}
      {!empina && <rect x={59} y={base + 5} width={larg - 59} height={1} fill="#3a220e" />}
      {empina > 0 && <rect x={59} y={base + 2} width={larg - 59} height={1} fill="#3a220e" />}
    </svg>
  );
}

/** De lado: o Cassius cravando os pés na frente dos cavalos. */
function Segurar({ j, forca, folga, chao, largura, ganhou = false, ensinar = false }: { j: Jogo; forca: boolean; folga: string; chao: number; largura: number; ganhou?: boolean; ensinar?: boolean }) {
  const falta = Math.max(0, MENINO - j.carrocaY);
  const longe = Math.min(1, falta / Math.max(1, MENINO - j.yPegou));
  const p = puxao(j, j.t - j.tSegurar);
  const arrastado = j.avisos.some((a) => a.tipo === 'arrastado' && j.t - a.t < 1);
  const tr = trancoAvisando(j);
  const empina = tr ? Math.min(1, 1 - tr.falta / EMPINA) : 0;
  const desce = j.avisos.some((a) => (a.tipo === 'tranco' || a.tipo === 'aguentou') && j.t - a.t < 0.3);
  const aguentou = j.avisos.find((a) => a.tipo === 'aguentou' && j.t - a.t < 0.8);
  const inclina = ganhou ? 0 : Math.max(-1, Math.min(1, j.equilibrio)) * 9;
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-black/30" />
      {/* o chão andando (mais rápido = carroça mais rápida) */}
      <div
        className="absolute inset-x-0 bottom-0 bg-[#8f7d60]"
        style={{ height: `${chao}%`, backgroundImage: 'linear-gradient(90deg, #6a5a44 4px, transparent 4px), linear-gradient(#6a5a44 3px, transparent 3px)', backgroundSize: '40px 100%, 100% 18px', backgroundPositionX: `${-Math.round(j.carrocaY * 60) % 40}px, 0` }}
      />
      <div className="absolute inset-x-0 h-[3px] bg-[#4a3a2a]" style={{ bottom: `${chao}%` }} />
      {/* o menino (chega mais perto conforme a carroça anda) e quantos metros faltam: na faixa entre o Cassius e a borda */}
      <div className="absolute right-[2%]" style={{ left: `calc(${folga} + ${largura}% + 1%)`, bottom: `${chao}%` }}>
        {/* longe, ele fica lá no fundo da rua (pequeno, na beira); perto, grande, quase no pé do Cassius */}
        <div className="absolute bottom-0" style={{ left: `${Math.round(longe * 88)}%`, width: `clamp(1.3rem, ${Math.round(22 - longe * 10)}%, 5rem)` }}>
          <div className={ganhou ? 'pulos-vitoria' : falta < 25 ? 'tremer-forte' : ''}>
            <Menino className="w-full" />
          </div>
        </div>
      </div>
      {/* a carroça e os cavalos, depois o Cassius (à direita do joystick) */}
      <div className="absolute flex items-end" style={{ left: folga, bottom: `${chao}%`, width: `${largura}%` }}>
        <div className="w-[82%] shrink-0">
          <Parelha j={j} empina={empina} desce={desce} />
        </div>
        <div className={`relative w-[18%] shrink-0 ${arrastado ? 'tremer-forte' : ''}`}>
          {/* em cima da cabeça: o equilíbrio e o fôlego (somem quando a carroça para) */}
          <div className={`absolute bottom-[124%] left-1/2 w-[300%] -translate-x-1/2 ${ganhou ? 'hidden' : ''}`}>
            {/* aguentou o tranco: FIRME! em cima do equilíbrio (fora do capacete) */}
            {aguentou && <span className="pointer-events-none absolute bottom-[calc(100%+4px)] left-1/2 z-10 -translate-x-1/2 bg-black/75 px-2 py-0.5 font-pixel text-[10px] text-[#4ad46a] lg:text-base">FIRME!</span>}
            <Equilibrio eq={j.equilibrio} puxa={p} arrastado={arrastado} tranco={tr ? tr.lado : 0} />
            {/* na 1ª fase, o jogo ensina desenhando: fora do verde, uma seta verde mostra para onde inclinar */}
            {ensinar && !tr && Math.abs(j.equilibrio) >= LIMITE_EQUILIBRIO * 0.6 && (
              <SetaPx lado={j.equilibrio > 0 ? -1 : 1} cor="#4ad46a" className={`piscar absolute top-0 w-[16%] ${j.equilibrio > 0 ? '-left-[18%]' : '-right-[18%]'}`} />
            )}
            <div className="mx-auto mt-[5%] w-[40%]">
              <Folego folego={j.folego} forca={forca} />
            </div>
          </div>
          <div style={{ transform: `rotate(${inclina}deg)`, transformOrigin: '50% 100%' }}>
            <Retrato quem="cassius" espelhar />
          </div>
          {/* a poeira: pés cravados (força) ou sendo arrastado */}
          {((forca && j.vel > 0) || arrastado) && (
            <div className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 gap-1" aria-hidden>
              {[0, 1, 2, 3].map((k) => (
                <span key={k} className="block h-2 w-2 bg-[#c8b890] opacity-70" style={{ transform: `translate(${Math.round(((j.t * 90 + k * 30) % 40) - 20)}px, ${-Math.round((j.t * 50 + k * 13) % 10)}px)` }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Uma seta de pixels (para a esquerda; lado 1 vira para a direita). */
function SetaPx({ lado, cor, className }: { lado: number; cor: string; className?: string }) {
  return (
    <svg viewBox="0 0 7 7" shapeRendering="crispEdges" className={`block ${className ?? ''}`} style={{ transform: lado > 0 ? 'scaleX(-1)' : undefined }} aria-hidden>
      {[
        [3, 0, 1, 7],
        [2, 1, 1, 5],
        [1, 2, 1, 3],
        [0, 3, 1, 1],
        [4, 2, 3, 3],
      ].map(([x, y, w, h], k) => (
        <rect key={k} x={x} y={y} width={w} height={h} fill={cor} />
      ))}
    </svg>
  );
}

type Causa = 'longe' | 'bateu' | 'tranco' | 'equilibrio' | 'forca';

/** As dicas do "perdeu", desenhadas (cada uma conta o que deu errado), sempre com o menino no caminho. */
function DicaDesenhada({ causa }: { causa: Causa }) {
  const menino = (
    <div className="w-[7cqw] max-w-[5rem] self-end">
      <Menino className="w-full" />
    </div>
  );
  if (causa === 'longe' || causa === 'bateu')
    return (
      <div className="flex w-[min(80cqw,110cqh)] items-end justify-center gap-[3cqw]" aria-label={causa === 'bateu' ? 'Bateu nos obstáculos e a carroça fugiu até o menino' : 'A carroça fugiu até o menino'}>
        {causa === 'bateu' && (
          <div className="flex w-[22%] flex-col items-center">
            <div className="tremer-forte w-[70%]">
              <Retrato quem="cassius" />
            </div>
            <div className="-mt-[10%] w-full">
              <Desenho grade={OBST.cesto[0]!} cores={CORES_OBST} className="mx-auto w-[60%]" />
            </div>
          </div>
        )}
        <div className="w-[55%]">
          <Parelha j={{ ...novoJogo(1), vel: 7, t: 0.2 }} empina={0} desce={false} />
        </div>
        <SetaPx lado={1} cor="#ff7a6a" className="mb-[4%] w-[7%]" />
        {menino}
      </div>
    );
  if (causa === 'tranco')
    return (
      <div className="flex w-[min(80cqw,110cqh)] items-end justify-center gap-[2cqw]" aria-label="Quando o cavalo empinar, incline para o lado contrário da seta vermelha">
        <div className="w-[30%]">
          <Desenho grade={empinar(CAVALO[0]!, 0.6)} cores={CORES_CAVALO} className="w-full" />
        </div>
        <div className="mb-[6%] flex w-[22%] flex-col items-center gap-[10%]">
          <SetaPx lado={1} cor="#ff3a2a" className="piscar w-[50%]" />
          <SetaPx lado={-1} cor="#4ad46a" className="w-[50%]" />
        </div>
        <div className="w-[18%]" style={{ transform: 'rotate(-10deg)', transformOrigin: '50% 100%' }}>
          <Retrato quem="cassius" espelhar />
        </div>
        {menino}
      </div>
    );
  return (
    <div className="flex w-[min(70cqw,100cqh)] items-end justify-center gap-[3cqw]" aria-label={causa === 'equilibrio' ? 'Incline contra o puxão para ficar no verde' : 'Segure FORÇA com o ponteiro no verde'}>
      <div className="flex w-[60%] flex-col items-center gap-[6%]">
        <Equilibrio eq={0} puxa={0} arrastado={false} tranco={0} />
        {causa === 'forca' ? (
          <div className="flex w-full items-center justify-center gap-[6%]">
            <div className="w-[30%]">
              <Folego folego={0.6} forca />
            </div>
            <span className="border-2 border-[#f2c14e] bg-[#c8962a]/40 px-[4%] py-[2%] font-pixel text-[9px] text-[#f2c14e] sm:text-xs lg:text-base">FORÇA</span>
          </div>
        ) : (
          <div className="w-[30%]">
            <Retrato quem="cassius" espelhar />
          </div>
        )}
      </div>
      {menino}
    </div>
  );
}

const LINHA: Record<Causa, string> = {
  longe: 'Pegue a carroça na faixa dela.',
  bateu: 'Desvie das barracas e dos cestos.',
  tranco: 'Cavalo empinou: incline contra a seta vermelha.',
  equilibrio: 'Incline contra o puxão: ponteiro no verde.',
  forca: 'Segure FORÇA com o ponteiro no verde.',
};

export function CarrocaDesgovernada({ lugar, antes, onFim }: { lugar: Lugar; antes?: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'parou'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const ent = useRef<Entrada>({ lado: 0, trocar: 0, forca: false });
  const lados = useRef({ e: false, d: false });
  const [forca, setForca] = useState(false);
  const [toque, setToque] = useState(false);
  // o que deu errado (para a dica do "perdeu")
  const conta = useRef({ bateu: 0, tranco: 0, equilibrio: 0, forcaT: 0, firmeT: 0 });
  const [causa, setCausa] = useState<Causa>('longe');
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const atualizar = () => (ent.current.lado = (lados.current.d ? 1 : 0) - (lados.current.e ? 1 : 0));
  const darForca = (v: boolean) => {
    ent.current.forca = v;
    setForca(v);
  };

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) {
        if (!lados.current.e) ent.current.trocar = -1;
        lados.current.e = true;
      } else if (['arrowright', 'd'].includes(k)) {
        if (!lados.current.d) ent.current.trocar = 1;
        lados.current.d = true;
      } else if ([' ', 'arrowup', 'w', 'arrowdown', 's'].includes(k)) {
        if (!ent.current.forca) darForca(true);
      } else return;
      ev.preventDefault();
      desbloquear();
      atualizar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.e = false;
      if (['arrowright', 'd'].includes(k)) lados.current.d = false;
      if ([' ', 'arrowup', 'w', 'arrowdown', 's'].includes(k)) darForca(false);
      atualizar();
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    let passos = 0;
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, ent.current, dt);
      ent.current.trocar = 0;
      const c = conta.current;
      if (novo.parte === 'segurar' && velho.parte === 'segurar') {
        if (Math.abs(novo.equilibrio) < LIMITE_EQUILIBRIO) {
          c.firmeT += dt;
          if (ent.current.forca && novo.folego > 0) c.forcaT += dt;
        }
      }
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'bateu') {
          tocar('dano');
          c.bateu++;
        }
        if (av.tipo === 'pegou') tocar('escudoMetal');
        if (av.tipo === 'arrastado') {
          tocar('falha');
          if (!novo.avisos.some((x) => x.tipo === 'tranco' && av.t - x.t < 0.05)) c.equilibrio++;
        }
        if (av.tipo === 'tranco') c.tranco++;
        if (av.tipo === 'aguentou') tocar('guarda');
        if (av.tipo === 'caiu') tocar('pesada');
        if (av.tipo === 'fase') tocar(novo.parte === 'segurar' ? 'fase' : 'galope');
      }
      // o cavalo começa a empinar: relincho (galope)
      const trV = trancoAvisando(velho);
      const trN = trancoAvisando(novo);
      if (trN && !trV) tocar('galope');
      if (novo.parte === 'correr' && (passos += dt) > 0.32) {
        passos = 0;
        tocar('passos');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'parou') {
        tocar('fanfarra');
        setEtapa('parou');
        return;
      }
      if (novo.fim === 'menino') {
        tocar('derrota');
        setCausa(
          novo.parte === 'correr'
            ? c.bateu >= 2
              ? 'bateu'
              : 'longe'
            : c.tranco >= 2 && c.tranco >= c.equilibrio
              ? 'tranco'
              : c.equilibrio >= 2
                ? 'equilibrio'
                : c.forcaT < c.firmeT * 0.6
                  ? 'forca'
                  : c.tranco
                    ? 'tranco'
                    : 'equilibrio',
        );
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const segurando = jogo.parte === 'segurar';
  const bateu = jogo.avisos.find((a) => a.tipo === 'bateu' && jogo.t - a.t < 0.8);
  const pegou = jogo.avisos.find((a) => a.tipo === 'pegou' && jogo.t - a.t < 1.6);
  const arrastado = jogo.avisos.find((a) => a.tipo === 'arrastado' && jogo.t - a.t < 1);
  // no celular deitado os controles tomam mais da altura: o chão sobe
  const curto = typeof window !== 'undefined' && window.innerHeight < 560;
  // no iPad o chão fica acima do joystick, e a cena vai da beira esquerda (maior)
  const chao = !toque ? 16 : curto ? 23 : 25;
  const topo = toque ? (curto ? 15 : 10) : 4;

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void = () => {}, extra = '') => (
    <BotaoSegurar aria={aria} onDown={onDown} onUp={onUp} className={`controle-toque flex select-none items-center justify-center gap-1 border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`} style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '3.6rem' }}>
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px] lg:text-[14px]">{segurando ? 'SEGURE A CARROÇA!' : 'ALCANCE A CARROÇA!'}</p>
          {segurando && (
            <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`Fase ${faseSegurar(jogo.t - jogo.tSegurar)} de 3`}>
              {[1, 2, 3].map((k) => (
                <span key={k} className={k <= faseSegurar(jogo.t - jogo.tSegurar) ? '' : 'opacity-25 grayscale'}>
                  <Icone nome="cavalo" className="inline-block w-3.5 align-middle lg:w-5" />
                </span>
              ))}
            </span>
          )}
          <span className="inline-flex shrink-0 items-center gap-1 font-pixel text-[9px] text-[#ffb0a0] lg:text-[14px]" aria-label="Quanto falta até o menino">
            <span className="inline-block w-3 lg:w-[18px]">
              <Menino className="w-full" />
            </span>
            {Math.max(0, Math.ceil(MENINO - jogo.carrocaY))} m
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={etapa === 'jogo' && (bateu || arrastado) ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa !== 'antes' && (
          <div className="absolute inset-0 z-[5]">
            {/* no toque, o joystick fica na esquerda: a rua começa depois dele (ali ficam os telhados) */}
            {!segurando && toque && <div className="absolute inset-0" style={{ backgroundImage: TELHADOS, backgroundSize: '48px 48px', imageRendering: 'pixelated' }} aria-hidden />}
            {segurando ? (
              <Segurar j={jogo} forca={forca} ganhou={etapa === 'parou'} ensinar={faseSegurar(jogo.t - jogo.tSegurar) === 1} folga={toque ? (curto ? 'max(2%, 10.5rem)' : '2%') : '4%'} chao={chao} largura={curto ? 54 : 64} />
            ) : (
              <Rua j={jogo} folga={toque ? 'min(10.5rem, 30%)' : '0px'} topo={topo} m={escalaRua(jogo, topo)} />
            )}
            {pegou && etapa === 'jogo' && <span className="pointer-events-none absolute left-1/2 top-[max(16%,3.6rem)] z-[8] -translate-x-1/2 bg-black/75 px-3 py-1 font-pixel text-sm text-[#f2c14e]">PEGOU!</span>}
            {arrastado && etapa === 'jogo' && <span className="pointer-events-none absolute inset-0 z-[7] block bg-[#ff2a1a]/15" aria-hidden />}
            {etapa === 'parou' && (
              <VitoriaTreino titulo="PAROU!" onFim={onFim} ms={2000} cor="#4ad46a" alto />
            )}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo={segurando ? 'OS CAVALOS VENCERAM!' : 'NÃO ALCANÇOU!'}
                cor="#ff7a6a"
                desenho={<DicaDesenhada causa={causa} />}
                linha={LINHA[causa]}
                onDeNovo={() => {
                  const n = novoJogo();
                  jogoRef.current = n;
                  setJogo(n);
                  conta.current = { bateu: 0, tranco: 0, equilibrio: 0, forcaT: 0, firmeT: 0 };
                  darForca(false);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          <div className="flex gap-2">
            <JoystickLado onLado={(l) => ((lados.current.e = l < 0), (lados.current.d = l > 0), l !== 0 && (ent.current.trocar = l), atualizar())} />
          </div>
          {segurando && (
            <div className="relative">
              {botao('FORÇA', 'Cravar os pés (segure)', () => darForca(true), () => darForca(false), `min-w-[6rem] ${forca ? 'border-[#f2c14e] bg-[#c8962a]/40 text-[#f2c14e]' : ''}`)}
              {/* na 1ª fase, com o ponteiro no verde e sem força: a mãozinha mostra o botão */}
              {!forca && faseSegurar(jogo.t - jogo.tSegurar) === 1 && Math.abs(jogo.equilibrio) < LIMITE_EQUILIBRIO && (
                <span className="piscar pointer-events-none absolute -top-9 left-1/2 block w-7 -translate-x-1/2 -scale-y-100" aria-hidden>
                  <Icone nome="mao" className="w-full" />
                </span>
              )}
            </div>
          )}
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">{segurando ? 'Setas: inclinar - Espaço: força' : 'Setas: trocar de faixa'}</p>}
    </div>
  );
}
