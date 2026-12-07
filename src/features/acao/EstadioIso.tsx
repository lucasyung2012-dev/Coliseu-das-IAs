import { memo, useMemo, type ReactNode } from 'react';
import { portoesDaArena } from '@/game/acao/motor';

/**
 * O ESTÁDIO NA DIAGONAL (as Ondas, 07/12/2026, o Lucas: "a areia grande, bonita e funcional").
 * O chão de areia em blocos, os muros de pedra do fundo com os PORTÕES (de onde os inimigos saem), tochas e
 * faixas, e a plateia em degraus atrás dos muros (pula quando a luta fica bonita).
 *
 * Tudo é desenhado no "mundo" (x para a direita-baixo, z para o fundo, alto para cima) e cada plano ganha uma
 * matriz que leva o mundo para a tela; os desenhos de cada plano ficam prontos (memo) e só a matriz muda
 * quando a câmera anda.
 */
export const A_ISO = 0.72;
export const B_ISO = 0.4;
export const BASE_ISO = 27;

const MURO = 2.4;
const DEGRAUS = 5;
const FUNDO_DEGRAU = 1.1;
const ALTO_DEGRAU = 0.9;

type Cam = { x: number; y: number; kx: number; ky: number };

/** Matriz do plano do chão na altura `alto` (coordenadas x, z). */
const noChao = (c: Cam, alto = 0) => `matrix(${c.kx * A_ISO} ${-c.ky * B_ISO} ${-c.kx * A_ISO} ${-c.ky * B_ISO} ${-c.kx * c.x} ${100 - BASE_ISO - c.ky * (alto - c.y)})`;
/** Matriz de uma parede em pé no fundo, em z = Z (coordenadas x, alto). */
const noFundo = (c: Cam, Z: number) => `matrix(${c.kx * A_ISO} ${-c.ky * B_ISO} 0 ${-c.ky} ${c.kx * (-A_ISO * Z - c.x)} ${100 - BASE_ISO - c.ky * (Z * B_ISO - c.y)})`;
/** Matriz de uma parede em pé do lado direito, em x = X (coordenadas z, alto). */
const noLado = (c: Cam, X: number) => `matrix(${-c.kx * A_ISO} ${-c.ky * B_ISO} 0 ${-c.ky} ${c.kx * (A_ISO * X - c.x)} ${100 - BASE_ISO - c.ky * (X * B_ISO - c.y)})`;

const ROUPAS = ['#c0283c', '#2a6ab8', '#e8b030', '#3a9a5a', '#8a4ab8', '#d86a2a', '#e8e0d0', '#5a3a2a', '#2a8a9a', '#b83a8a'];
const PELES = ['#f0c8a0', '#c8946a', '#8a5a3a', '#e8b890', '#6a4028'];

/** Uma fileira de gente (no plano da parede do degrau): corpo, cabeça e às vezes um braço para cima. */
function Gente({ comprimento, semente }: { comprimento: number; semente: number }) {
  const n = Math.floor(comprimento / 0.42);
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const r = (k * 7919 + semente * 104729) % 997;
        if (r % 9 === 0) return null; // um lugar vazio de vez em quando
        const x = 0.2 + k * 0.42 + ((r % 5) - 2) * 0.03;
        const roupa = ROUPAS[r % ROUPAS.length]!;
        const pele = PELES[(r >> 3) % PELES.length]!;
        return (
          <g key={k} className={r % 3 === 0 ? 'plateia-pula-a' : r % 3 === 1 ? 'plateia-pula-b' : 'plateia-pula-c'}>
            <rect x={x - 0.18} y={0} width={0.36} height={0.5} fill={roupa} />
            <rect x={x - 0.14} y={0.5} width={0.28} height={0.3} fill={pele} />
            <rect x={x - 0.14} y={0.72} width={0.28} height={0.08} fill="#2a1a10" />
            {r % 4 === 0 && <rect x={x + 0.16} y={0.42} width={0.09} height={0.42} fill={pele} />}
          </g>
        );
      })}
    </>
  );
}

/** Uma parede de pedra em blocos (no plano da parede), de comprimento `c` e altura `alto`. */
function Pedras({ c, alto, cor, escura }: { c: number; alto: number; cor: string; escura: string }) {
  const linhas = Math.round(alto / 0.6);
  return (
    <>
      <rect x={0} y={0} width={c} height={alto} fill={cor} />
      {Array.from({ length: linhas }, (_, l) => (
        <g key={l}>
          <line x1={0} x2={c} y1={l * 0.6} y2={l * 0.6} stroke={escura} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          {Array.from({ length: Math.ceil(c / 1.2) + 1 }, (_, k) => {
            const x = k * 1.2 + (l % 2 ? 0.6 : 0);
            return x < c ? <line key={k} x1={x} x2={x} y1={l * 0.6} y2={l * 0.6 + 0.6} stroke={escura} strokeWidth={1} vectorEffect="non-scaling-stroke" /> : null;
          })}
        </g>
      ))}
    </>
  );
}

/** Um portão em arco com a grade levantada (escuro por dentro). */
function Portao({ x }: { x: number }) {
  const w = 2.2;
  const h = 2;
  return (
    <g>
      <path d={`M${x - w / 2},0 L${x - w / 2},${h - w / 2} A${w / 2},${w / 2} 0 0 0 ${x + w / 2},${h - w / 2} L${x + w / 2},0 Z`} transform={`translate(0 0)`} fill="#0c0806" stroke="#2a1e14" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      {/* a grade levantada lá em cima, com as pontas para baixo */}
      {Array.from({ length: 5 }, (_, k) => (
        <rect key={k} x={x - w / 2 + 0.25 + k * 0.42} y={h - 0.5} width={0.08} height={0.42} fill="#5a4a3a" />
      ))}
      <rect x={x - w / 2} y={h - 0.12} width={w} height={0.1} fill="#5a4a3a" />
      {/* a pedra do arco */}
      <path d={`M${x - w / 2 - 0.25},${h - w / 2} A${w / 2 + 0.25},${w / 2 + 0.25} 0 0 0 ${x + w / 2 + 0.25},${h - w / 2}`} fill="none" stroke="#b8a888" strokeWidth={3} vectorEffect="non-scaling-stroke" />
    </g>
  );
}

/** Uma faixa vermelha pendurada no muro. */
function Faixa({ x }: { x: number }) {
  return (
    <g>
      <path d={`M${x - 0.35},${MURO - 0.1} L${x + 0.35},${MURO - 0.1} L${x + 0.35},${MURO - 1.2} L${x},${MURO - 1.45} L${x - 0.35},${MURO - 1.2} Z`} fill="#a8202e" stroke="#4a0a12" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <rect x={x - 0.12} y={MURO - 0.75} width={0.24} height={0.24} fill="#e8b030" />
    </g>
  );
}

/** Uma tocha no muro (a chama mexe). */
function Tocha({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 0.06} y={1.1} width={0.12} height={0.5} fill="#3a2a1a" />
      <ellipse className="tocha-chama" cx={x} cy={1.78} rx={0.16} ry={0.26} fill="#ffb03a" />
      <ellipse className="tocha-chama" cx={x} cy={1.74} rx={0.08} ry={0.14} fill="#fff0a0" />
    </g>
  );
}

/** Um muro inteiro (pedras, faixas, tochas, portões) de comprimento `c`, com os portões em `portoes`. */
function Muro({ c, portoes, cor, escura }: { c: number; portoes: number[]; cor: string; escura: string }) {
  const livres = (x: number) => portoes.every((p) => Math.abs(p - x) > 1.8);
  return (
    <>
      <Pedras c={c} alto={MURO} cor={cor} escura={escura} />
      {/* a pedra de cima (a beirada do muro) */}
      <rect x={0} y={MURO - 0.18} width={c} height={0.22} fill="#d8c8a8" />
      {portoes.map((p) => (
        <Portao key={p} x={p} />
      ))}
      {Array.from({ length: Math.floor(c / 3.5) }, (_, k) => 1.75 + k * 3.5)
        .filter(livres)
        .map((x, k) => (k % 2 ? <Tocha key={x} x={x} /> : <Faixa key={x} x={x} />))}
    </>
  );
}

/** A plateia: degraus que sobem para trás do muro, cada um com uma fileira de gente. */
function Degraus({ c, semente }: { c: number; semente: number }) {
  return (
    <>
      <Pedras c={c} alto={ALTO_DEGRAU} cor="#6a5a48" escura="#3a2e22" />
      <g transform={`translate(0 ${ALTO_DEGRAU - 0.05})`}>
        <Gente comprimento={c} semente={semente} />
      </g>
    </>
  );
}

const EstaticoChao = memo(function EstaticoChao({ L, P }: { L: number; P: number }) {
  return (
    <>
      {/* os blocos de areia (2 x 2), um mais claro e outro mais escuro, com um pouco de variação */}
      {Array.from({ length: Math.ceil(L / 2) * Math.ceil(P / 2) }, (_, k) => {
        const bx = (k % Math.ceil(L / 2)) * 2;
        const bz = Math.floor(k / Math.ceil(L / 2)) * 2;
        const claro = (bx / 2 + bz / 2) % 2 === 0;
        const v = ((bx * 7 + bz * 13) % 5) * 3;
        return <rect key={k} x={bx} y={bz} width={Math.min(2, L - bx)} height={Math.min(2, P - bz)} fill={claro ? `rgb(${206 - v},${166 - v},${108 - v})` : `rgb(${188 - v},${148 - v},${92 - v})`} stroke="#6a4a2a" strokeOpacity={0.3} strokeWidth={1} vectorEffect="non-scaling-stroke" />;
      })}
      {/* o círculo pintado no meio da arena */}
      <ellipse cx={L / 2} cy={P / 2} rx={Math.min(L, P) * 0.32} ry={Math.min(L, P) * 0.32} fill="none" stroke="#8a5a2a" strokeOpacity={0.45} strokeWidth={3} vectorEffect="non-scaling-stroke" />
      <ellipse cx={L / 2} cy={P / 2} rx={Math.min(L, P) * 0.12} ry={Math.min(L, P) * 0.12} fill="#8a5a2a" fillOpacity={0.18} />
      {/* marcas de luta na areia */}
      {Array.from({ length: 26 }, (_, k) => {
        const x = ((k * 7.31) % (L - 1)) + 0.5;
        const z = ((k * 3.77) % (P - 1)) + 0.5;
        return <ellipse key={`m${k}`} cx={x} cy={z} rx={0.3 + (k % 3) * 0.2} ry={0.18 + (k % 2) * 0.12} fill="#7a5530" fillOpacity={0.22} />;
      })}
      {/* a sombra dos muros no chão */}
      <rect x={0} y={P - 1.2} width={L} height={1.2} fill="url(#sombra-muro-fundo)" />
      <rect x={L - 1.2} y={0} width={1.2} height={P} fill="url(#sombra-muro-lado)" />
    </>
  );
});

const EstaticoFundo = memo(function EstaticoFundo({ L, portoes }: { L: number; portoes: number[] }) {
  return <Muro c={L + 0.01} portoes={portoes} cor="#9a8a70" escura="#5a4a3a" />;
});
const EstaticoLado = memo(function EstaticoLado({ P, portoes }: { P: number; portoes: number[] }) {
  return <Muro c={P} portoes={portoes} cor="#7e705a" escura="#4a3c2e" />;
});
const EstaticoDegrausFundo = memo(function EstaticoDegrausFundo({ c, k }: { c: number; k: number }) {
  return <Degraus c={c} semente={k * 31 + 1} />;
});
const EstaticoDegrausLado = memo(function EstaticoDegrausLado({ c, k }: { c: number; k: number }) {
  return <Degraus c={c} semente={k * 17 + 5} />;
});

export function EstadioIso({ L, P, cam, festa, escuro }: { L: number; P: number; cam: Cam; festa: number; escuro?: boolean }) {
  const portoes = useMemo(() => portoesDaArena(L, P), [L, P]);
  const noFundoX = useMemo(() => portoes.filter((p) => p.iz === -1).map((p) => p.x), [portoes]);
  const noLadoZ = useMemo(() => portoes.filter((p) => p.ix === -1).map((p) => p.z), [portoes]);
  const c = cam;
  // o canto de trás: em cima do muro há uma passarela; depois os degraus sobem
  const degraus = Array.from({ length: DEGRAUS }, (_, k) => k);
  return (
    <svg className={`pointer-events-none absolute inset-0 z-[5] h-full w-full ${festa > 0.2 ? 'plateia-festa' : ''}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden style={{ filter: escuro ? 'brightness(0.45) saturate(0.7)' : undefined }}>
      <defs>
        <linearGradient id="sombra-muro-fundo" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#2a1a0a" stopOpacity="0.45" />
          <stop offset="1" stopColor="#2a1a0a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sombra-muro-lado" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#2a1a0a" stopOpacity="0.4" />
          <stop offset="1" stopColor="#2a1a0a" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* a plateia: de trás para a frente (o degrau mais alto primeiro) */}
      {degraus
        .slice()
        .reverse()
        .map((k) => {
          const zk = P + 0.6 + k * FUNDO_DEGRAU;
          const xk = L + 0.6 + k * FUNDO_DEGRAU;
          const alto = MURO + k * ALTO_DEGRAU;
          return (
            <g key={k}>
              {/* o assento (o chão do degrau, em cima) */}
              <g transform={noChao(c, alto + ALTO_DEGRAU)}>
                <rect x={-4} y={zk} width={xk + 4} height={FUNDO_DEGRAU} fill="#8a7a62" />
                <rect x={xk} y={-4} width={FUNDO_DEGRAU} height={zk + FUNDO_DEGRAU + 4} fill="#7a6a54" />
              </g>
              <g transform={`${noFundo(c, zk)} translate(0 ${alto})`}>
                <g transform="translate(-4 0)">
                  <EstaticoDegrausFundo c={xk + 4} k={k} />
                </g>
              </g>
              <g transform={`${noLado(c, xk)} translate(0 ${alto})`}>
                <g transform="translate(-4 0)">
                  <EstaticoDegrausLado c={zk + 4} k={k} />
                </g>
              </g>
            </g>
          );
        })}
      {/* a passarela em cima do muro */}
      <g transform={noChao(c, MURO)}>
        <rect x={-4} y={P} width={L + 4.6} height={0.6} fill="#b8a888" />
        <rect x={L} y={-4} width={0.6} height={P + 4.6} fill="#a89878" />
      </g>
      {/* fora da arena, na frente: o fosso escuro */}
      <g transform={noChao(c, -1.4)}>
        <rect x={-30} y={-30} width={L + 30} height={30} fill="#120a06" />
        <rect x={-30} y={-30} width={30} height={P + 30} fill="#120a06" />
      </g>
      {/* a beirada da frente: o chão de areia é um bloco grosso de pedra */}
      <g transform={`${noFundo(c, 0)} translate(0 -1.4)`}>
        <Pedras c={L} alto={1.4} cor="#5a4632" escura="#2e2216" />
      </g>
      <g transform={`${noLado(c, 0)} translate(0 -1.4)`}>
        <Pedras c={P} alto={1.4} cor="#4a3a2a" escura="#261c12" />
      </g>
      {/* o chão */}
      <g transform={noChao(c, 0)}>
        <EstaticoChao L={L} P={P} />
      </g>
      {/* os muros do fundo e da direita, com os portões */}
      <g transform={noFundo(c, P)}>
        <EstaticoFundo L={L} portoes={noFundoX} />
      </g>
      <g transform={noLado(c, L)}>
        <EstaticoLado P={P} portoes={noLadoZ} />
      </g>
    </svg>
  );
}

/** Uma camada desenhada NO CHÃO da arena (coordenadas x, z do mundo): avisos, o arco do golpe, a seta do gladiador. */
export function ChaoIso({ cam, children }: { cam: Cam; children: ReactNode }) {
  return (
    <svg className="pointer-events-none absolute inset-0 z-[8] h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <g transform={noChao(cam, 0)}>{children}</g>
    </svg>
  );
}

/** Um pedaço de círculo no chão (de `a0` a `a1`, em radianos), em volta de (x, z). */
export function fatia(x: number, z: number, r: number, a0: number, a1: number, r0 = 0): string {
  const p = (a: number, rr: number) => `${x + Math.cos(a) * rr},${z + Math.sin(a) * rr}`;
  const grande = a1 - a0 > Math.PI ? 1 : 0;
  return r0 > 0
    ? `M${p(a0, r0)} L${p(a0, r)} A${r},${r} 0 ${grande} 1 ${p(a1, r)} L${p(a1, r0)} A${r0},${r0} 0 ${grande} 0 ${p(a0, r0)} Z`
    : `M${x},${z} L${p(a0, r)} A${r},${r} 0 ${grande} 1 ${p(a1, r)} Z`;
}
