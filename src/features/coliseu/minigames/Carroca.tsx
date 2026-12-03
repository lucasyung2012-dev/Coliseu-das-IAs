import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  EMPINA,
  faixaDaCarroca,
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
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desenhar } from '@/ui/pixel/desenho';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { BotaoSegurar, JoystickLado } from './Controles';

/**
 * A CARROÇA DESGOVERNADA (refeito em 03/12/2026): primeiro a rua do mercado vista de cima, correndo
 * atrás da carroça e desviando das barracas (e dos cestos que caem dela); depois, de lado, o Cassius
 * na frente dos cavalos, segurando as rédeas com os pés cravados no chão. Quando um cavalo empina,
 * vem um tranco: incline para o outro lado na hora em que ele desce.
 * Lógica em game/historia/minigames/carroca.ts. Tudo desenhado em pixels aqui mesmo.
 */

const X_FAIXA = [31, 50, 69];
const M = 4.8; // % da altura por metro (na rua vista de cima)
const ICONE_OBST: Record<TipoObstaculo, NomeIcone> = { barraca: 'toldo', cesto: 'caixote', galinha: 'ave', anfora: 'barril' };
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

/** A rua do mercado vista de cima, rolando com você. */
function Rua({ j, folga, topo }: { j: Jogo; folga: string; topo: number }) {
  const desl = (j.y * M) % 12.8;
  const tela = (y: number) => 84 - (y - j.y) * M;
  const faixaCarroca = faixaDaCarroca(j, j.t);
  return (
    <div className="absolute inset-y-0 right-0 overflow-hidden bg-[#7a6a52]" style={{ left: folga }}>
      {/* pedras da rua */}
      <div
        className="absolute inset-x-[16%] -top-[13%] bottom-0"
        style={{
          transform: `translateY(${desl}%)`,
          backgroundImage: 'linear-gradient(#6a5a44 2px, transparent 2px), linear-gradient(90deg, #6a5a44 2px, transparent 2px)',
          backgroundSize: '18px 12px',
          backgroundColor: '#8f7d60',
        }}
      />
      {/* as faixas */}
      {[40.5, 59.5].map((x) => (
        <div key={x} className="absolute inset-y-0 w-[2px] opacity-30" style={{ left: `${x}%`, backgroundImage: 'linear-gradient(#f4e2b4 50%, transparent 50%)', backgroundSize: '2px 26px', backgroundPositionY: `${desl * 4}px` }} />
      ))}
      {/* as barracas dos dois lados */}
      {Array.from({ length: 12 }, (_, k) => {
        const y = Math.floor(j.y / 6) * 6 + (k - 2) * 6;
        const lado = k % 2;
        return (
          <div key={y + lado * 1000} className="absolute w-[15%]" style={{ top: `${tela(y)}%`, [lado ? 'right' : 'left']: 0, height: `${5.6 * M}%` }}>
            <div className="h-full w-full border-y-2 border-[#3a2a1a]" style={{ background: `repeating-linear-gradient(${lado ? 90 : -90}deg, ${TOLDOS[(Math.abs(y / 6) + lado) % TOLDOS.length]} 0 8px, #f4e2b4 8px 16px)` }} />
          </div>
        );
      })}
      {/* os obstáculos (e os cestos que caíram da carroça) */}
      {todosObstaculos(j)
        .filter((o) => o.y > j.y - 4 && o.y < j.y + 19)
        .map((o, k) => (
          <div key={`${o.y}-${o.faixa}-${k}`} className="absolute w-[11%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${X_FAIXA[o.faixa]}%`, top: `${tela(o.y)}%` }}>
            <Icone nome={ICONE_OBST[o.tipo]} className={`w-full ${o.tipo === 'galinha' ? 'respirar' : ''}`} />
          </div>
        ))}
      {/* o menino lá na frente */}
      {MENINO - j.y < 19 && (
        <div className="absolute w-[6%] -translate-x-1/2 -translate-y-full" style={{ left: '50%', top: `${tela(MENINO)}%` }}>
          <Menino className="w-full" />
        </div>
      )}
      {/* a carroça e os cavalos (embaixo da faixa do título, ela vira a setinha) */}
      {tela(j.carrocaY) >= topo && <div className="absolute w-[15%] -translate-x-1/2 -translate-y-1/2 transition-[left] duration-300" style={{ left: `${X_FAIXA[faixaCarroca]}%`, top: `${tela(j.carrocaY)}%` }}>
        <div className="flex flex-col items-center">
          <div className="flex w-full justify-center gap-0.5">
            <Icone nome="cavalo" className="w-1/2 andar" />
            <Icone nome="cavalo" className="w-1/2 andar" />
          </div>
          <Icone nome="carroca" className="-mt-1 w-full" />
        </div>
      </div>}
      {/* a carroça lá na frente, fora da vista: uma setinha embaixo da faixa do título */}
      {tela(j.carrocaY) < topo && (
        <span className="absolute w-[6%] max-w-[2.4rem] -translate-x-1/2 rounded bg-black/70 p-1" style={{ left: `${X_FAIXA[faixaCarroca]}%`, top: 'max(14%, 3.4rem)' }} aria-label="A carroça está lá na frente">
          <Icone nome="cima" className="piscar w-full" />
        </span>
      )}
      {/* o Cassius */}
      <div className="absolute w-[11%] -translate-x-1/2 -translate-y-[85%]" style={{ left: `${X_FAIXA[0]! + (X_FAIXA[2]! - X_FAIXA[0]!) * (j.xFaixa / 2)}%`, top: `${tela(j.y)}%`, opacity: j.t < j.tropecaAte && Math.floor(j.t * 10) % 2 ? 0.4 : 1 }}>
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
function Segurar({ j, forca, folga, chao, largura }: { j: Jogo; forca: boolean; folga: string; chao: number; largura: number }) {
  const falta = Math.max(0, MENINO - j.carrocaY);
  const p = puxao(j, j.t - j.tSegurar);
  const arrastado = j.avisos.some((a) => a.tipo === 'arrastado' && j.t - a.t < 1);
  const tr = trancoAvisando(j);
  const empina = tr ? Math.min(1, 1 - tr.falta / EMPINA) : 0;
  const desce = j.avisos.some((a) => (a.tipo === 'tranco' || a.tipo === 'aguentou') && j.t - a.t < 0.3);
  const aguentou = j.avisos.find((a) => a.tipo === 'aguentou' && j.t - a.t < 0.8);
  const inclina = Math.max(-1, Math.min(1, j.equilibrio)) * 9;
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
        <div className="absolute bottom-0 w-[22%] min-w-[2rem] max-w-[3.6rem]" style={{ left: `${Math.min(76, falta * 1.1)}%` }}>
          <div className={falta < 25 ? 'tremer-forte' : ''}>
            <Menino className="w-full" />
          </div>
          <span className="absolute -top-[30%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-1 font-pixel text-[9px] text-[#ffe08a]">{Math.ceil(falta)} m</span>
        </div>
      </div>
      {/* a carroça e os cavalos, depois o Cassius (à direita do joystick) */}
      <div className="absolute flex items-end" style={{ left: folga, bottom: `${chao}%`, width: `${largura}%` }}>
        <div className="w-[82%] shrink-0">
          <Parelha j={j} empina={empina} desce={desce} />
        </div>
        <div className={`relative w-[18%] shrink-0 ${arrastado ? 'tremer-forte' : ''}`}>
          {/* em cima da cabeça: o equilíbrio e o fôlego */}
          <div className="absolute bottom-[128%] left-1/2 w-[260%] -translate-x-1/2">
            <Equilibrio eq={j.equilibrio} puxa={p} arrastado={arrastado} tranco={tr ? tr.lado : 0} />
            <div className="mx-auto mt-[5%] w-[40%]">
              <Folego folego={j.folego} forca={forca} />
            </div>
          </div>
          {aguentou && <span className="pointer-events-none absolute -top-[4%] left-1/2 -translate-x-1/2 font-pixel text-[10px] text-[#4ad46a]">FIRME!</span>}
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

/** A dica do "perdeu", desenhada: o cavalo empina com o tranco para um lado; o Cassius inclina para o outro. */
function DicaDesenhada() {
  return (
    <div className="pixel-box flex items-end gap-2 bg-[#2a1e14] px-3 py-2" aria-label="Dica: quando o cavalo empinar, incline para o lado contrário do tranco">
      <div className="w-16 sm:w-20">
        <Desenho grade={empinar(CAVALO[0]!, 1)} cores={CORES_CAVALO} className="w-full" />
      </div>
      <div className="mb-3 w-6 sm:w-8">
        <Icone nome="dir" className="w-full" />
      </div>
      <div className="mb-3 w-6 sm:w-8">
        <Icone nome="esq" className="w-full" />
      </div>
      <div className="w-10 sm:w-12" style={{ transform: 'rotate(-8deg)', transformOrigin: '50% 100%' }}>
        <Retrato quem="cassius" espelhar />
      </div>
    </div>
  );
}

export function CarrocaDesgovernada({ lugar, antes, onFim }: { lugar: Lugar; antes?: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'parou'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => { const n = novoJogo(); /*DEV*/ return typeof sessionStorage !== 'undefined' && sessionStorage.getItem('dev.seg') ? { ...n, parte: 'segurar', carrocaY: 90, y: 88 } : n; });
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const ent = useRef<Entrada>({ lado: 0, trocar: 0, forca: false });
  const lados = useRef({ e: false, d: false });
  const [forca, setForca] = useState(false);
  const [toque, setToque] = useState(false);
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
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'bateu') tocar('dano');
        if (av.tipo === 'pegou') tocar('escudoMetal');
        if (av.tipo === 'arrastado') tocar('falha');
        if (av.tipo === 'aguentou') tocar('guarda');
        if (av.tipo === 'caiu') tocar('pesada');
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
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  useEffect(() => {
    if (etapa !== 'parou') return;
    const id = window.setTimeout(onFim, 2200);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const segurando = jogo.parte === 'segurar';
  const bateu = jogo.avisos.find((a) => a.tipo === 'bateu' && jogo.t - a.t < 0.8);
  const pegou = jogo.avisos.find((a) => a.tipo === 'pegou' && jogo.t - a.t < 1.6);
  const arrastado = jogo.avisos.find((a) => a.tipo === 'arrastado' && jogo.t - a.t < 1);
  const distancia = Math.max(0, Math.ceil(jogo.carrocaY - jogo.y));
  // no celular deitado os controles tomam mais da altura: o chão sobe
  const curto = typeof window !== 'undefined' && window.innerHeight < 560;
  const chao = !toque ? 16 : curto ? 23 : 17;

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void = () => {}, extra = '') => (
    <BotaoSegurar aria={aria} onDown={onDown} onUp={onUp} className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`} style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '3.6rem' }}>
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">{segurando ? 'SEGURE A CARROÇA!' : `ALCANCE A CARROÇA - ${distancia} m`}</p>
        <span className="inline-flex shrink-0 items-center gap-1 font-pixel text-[9px] text-[#ffb0a0]">
          <span className="inline-block w-3">
            <Menino className="w-full" />
          </span>
          {Math.max(0, Math.ceil(MENINO - jogo.carrocaY))} m
        </span>
      </div>
      <Palco lugar={lugar} className={bateu || arrastado ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa !== 'antes' && (
          <div className="absolute inset-0 z-[5]">
            {/* no toque, o joystick fica na esquerda: a rua e a carroça começam depois dele */}
            {!segurando && toque && <div className="absolute inset-0 bg-[#5a4a38]" style={{ backgroundImage: 'repeating-linear-gradient(#4a3a2a 0 3px, transparent 3px 24px)' }} aria-hidden />}
            {segurando ? <Segurar j={jogo} forca={forca} folga={toque ? 'max(2%, 10.5rem)' : '6%'} chao={chao} largura={curto ? 54 : 60} /> : <Rua j={jogo} folga={toque ? 'min(10.5rem, 30%)' : '0px'} topo={toque ? 15 : 4} />}
            {pegou && etapa === 'jogo' && <span className="pointer-events-none absolute left-1/2 top-[max(14%,3.4rem)] z-[8] -translate-x-1/2 rounded bg-black/75 px-3 py-1 font-pixel text-sm text-[#f2c14e]">PEGOU!</span>}
            {arrastado && etapa === 'jogo' && <span className="pointer-events-none absolute inset-0 z-[7] block bg-[#ff2a1a]/15" aria-hidden />}
            {etapa === 'parou' && (
              <div className="pointer-events-none absolute left-1/2 top-[max(18%,3.6rem)] z-[8] flex -translate-x-1/2 flex-col items-center gap-1 rounded bg-black/80 px-5 py-2">
                <span className="pulos-vitoria block w-8">
                  <Menino className="w-full" />
                </span>
                <span className="font-pixel text-base text-[#4ad46a]">PAROU!</span>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#120a06] p-3 text-center">
                <p className="font-pixel text-sm text-[#ff7a6a]">{segurando ? 'OS CAVALOS VENCERAM!' : 'NÃO ALCANÇOU!'}</p>
                {segurando ? (
                  <DicaDesenhada />
                ) : (
                  <p className="text-sm text-white/80">Desvie dos cestos que caem da carroça.</p>
                )}
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = novoJogo();
                    jogoRef.current = n;
                    setJogo(n);
                    darForca(false);
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent"
                >
                  TENTAR DE NOVO
                </button>
              </div>
            )}
          </div>
        )}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          <div className="flex gap-2">
            <JoystickLado onLado={(l) => ((lados.current.e = l < 0), (lados.current.d = l > 0), l !== 0 && (ent.current.trocar = l), atualizar())} />
          </div>
          {segurando && botao('FORÇA', 'Cravar os pés (segure)', () => darForca(true), () => darForca(false), `min-w-[6rem] ${forca ? 'border-[#f2c14e] bg-[#c8962a]/40 text-[#f2c14e]' : ''}`)}
        </div>
      )}
      {!toque && etapa === 'jogo' && (
        <p className="text-center text-[10px] text-muted">{segurando ? 'Teclado: setas inclinam (contra o puxão; cavalo empinou: para o outro lado quando ele desce) - espaço faz força' : 'Teclado: setas trocam de faixa'}</p>
      )}
    </div>
  );
}
