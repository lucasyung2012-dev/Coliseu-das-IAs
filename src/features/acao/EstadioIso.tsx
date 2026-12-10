import { memo, type CSSProperties, type ReactNode } from 'react';
import { ANGULOS_PORTOES, ovalDaArena } from '@/game/acao/motor';
import type { ReacaoPlateia } from '@/game/acao/plateia';

/**
 * O COLISEU NA DIAGONAL (as Ondas, 07/12/2026, o Lucas: "Eu quero uma arena realmente grande. Tipo, um coliseu").
 * A arena é uma oval fechada: o chão de areia com relevo (o pódio no meio, dois tablados de pedra, os alçapões),
 * o muro do pódio em volta com os portões no fundo, a plateia subindo em degraus em volta toda (cheia de gente),
 * o camarote do imperador no meio do fundo, o toldo (velário) lá em cima e, na frente, a fachada de arcos.
 *
 * Como a oval fica deitada na tela, tudo é desenhado direto na tela: u (para a direita) e v (para o fundo) viram
 * su = KU·u e sv = -(KV·v + alto). O desenho grande fica pronto uma vez só (memo) e a câmera só arrasta e
 * aproxima a camada inteira (transform), sem desenhar de novo.
 */
export const A_ISO = 0.72;
export const B_ISO = 0.4;
export const BASE_ISO = 27;

const KU = Math.SQRT2 * A_ISO;
const KV = Math.SQRT2 * B_ISO;

/** Os degraus da plateia: quantos, a fundura de cada um, a altura (no fundo) e a do muro do pódio. */
const NT = 6;
const FUNDO_DEGRAU = 1.35;
const ALTO_DEGRAU = 0.95;
const MURO = 2.4;
const PASSARELA = 0.9;
const R_FORA = PASSARELA + NT * FUNDO_DEGRAU;
const ATICO = 3.2;
const CHAO_FORA = -3;
/** Na frente a plateia é baixinha (para não tapar a luta); no fundo, alta. */
const fAlto = (t: number) => 0.25 + 0.375 * (1 + Math.sin(t));
const altoMuro = (t: number) => MURO * fAlto(t);
const altoDegrau = (t: number, k: number) => fAlto(t) * (MURO + ALTO_DEGRAU * (k + 1));
const altoTopo = (t: number) => fAlto(t) * (MURO + ALTO_DEGRAU * NT);

/** O RELEVO DO CHÃO: o pódio redondo no meio e os dois tablados (só o desenho; dá para andar por cima). */
const PODIO = { r1: 4, h1: 0.25, r2: 3.1, h2: 0.5 };
const TABLADOS = [
  { u0: -15.5, u1: -11, v0: -1, v1: 3, h: 0.45 },
  { u0: 11, u1: 15.5, v0: -4.5, v1: -0.5, h: 0.45 },
];
/** A altura do chão em (x, z): em cima do pódio e dos tablados o gladiador (e quem for) fica mais alto. */
export function alturaDoChao(L: number, P: number, x: number, z: number): number {
  const o = ovalDaArena(L, P);
  const dx = x - o.cx;
  const dz = z - o.cz;
  const d = Math.hypot(dx, dz);
  if (d < PODIO.r2) return PODIO.h2;
  if (d < PODIO.r1) return PODIO.h1;
  const u = (dx - dz) * Math.SQRT1_2;
  const v = (dx + dz) * Math.SQRT1_2;
  for (const t of TABLADOS) if (u > t.u0 && u < t.u1 && v > t.v0 && v < t.v1) return t.h;
  return 0;
}

/** Os alçapões do subterrâneo (u, v em volta do meio): os bichos da água sobem por eles. */
export const ALCAPOES: [number, number][] = [
  [-7, 4.5],
  [7, 4.5],
  [-7, -5.5],
  [7, -5.5],
  [0, 8.2],
];
/** Um ponto (u, v) da oval no chão do mundo (x, z). */
export function noMundo(L: number, P: number, u: number, v: number): { x: number; z: number } {
  const o = ovalDaArena(L, P);
  return { x: o.cx + (u + v) * Math.SQRT1_2, z: o.cz + (v - u) * Math.SQRT1_2 };
}

type Cam = { x: number; y: number; kx: number; ky: number };
type Pt = [number, number];

const ROUPAS = ['#c0283c', '#2a6ab8', '#e8b030', '#3a9a5a', '#8a4ab8', '#d86a2a', '#e8e0d0', '#7a4a2a', '#2a8a9a', '#b83a8a'];
const PELES = ['#f0c8a0', '#c8946a', '#8a5a3a', '#e8b890', '#6a4028'];
const CABELOS = ['#2a1a10', '#5a3a1a', '#1a1a1a', '#8a6a3a', '#c8c0b0'];

const n2 = (v: number) => Math.round(v * 100) / 100;
const pts = (ps: Pt[]) => ps.map(([a, b]) => `${n2(a)},${n2(b)}`).join(' ');

function geometria(L: number, P: number) {
  const o = ovalDaArena(L, P);
  /** Um ponto da oval: ângulo t, crescida r para fora, na altura alto. */
  const em = (t: number, r: number, alto: number): Pt => [KU * (o.ru + r) * Math.cos(t), -(KV * (o.rv + r) * Math.sin(t) + alto)];
  const angulos = (a0: number, a1: number, n: number) => Array.from({ length: n + 1 }, (_, k) => a0 + ((a1 - a0) * k) / n);
  /** Uma faixa em volta da oval entre (r1, alto1) e (r2, alto2), de a0 a a1. */
  const faixa = (a0: number, a1: number, r1: number, h1: (t: number) => number, r2: number, h2: (t: number) => number, n = 64) => {
    const ts = angulos(a0, a1, n);
    return pts([...ts.map((t) => em(t, r1, h1(t))), ...ts.reverse().map((t) => em(t, r2, h2(t)))]);
  };
  /** O comprimento de um pedaço da beirada (para espaçar gente, arcos e portões). */
  const passo = (t: number, r: number) => Math.hypot((o.ru + r) * Math.sin(t), (o.rv + r) * Math.cos(t)) || 1;
  return { o, em, angulos, faixa, passo };
}
type Geo = ReturnType<typeof geometria>;

/** Os limites do desenho (na tela, em volta do meio da arena). */
function caixa(L: number, P: number) {
  const o = ovalDaArena(L, P);
  const x1 = KU * (o.ru + R_FORA + 12);
  const y0 = -(KV * (o.rv + R_FORA) + MURO + ALTO_DEGRAU * NT + ATICO + 3);
  const y1 = KV * (o.rv + R_FORA + 8) + 6;
  return { x0: -x1, x1, y0, y1 };
}

/** A gente de uma fileira: corpos, cabeças e braços juntos (um desenho por cor), em três turmas que pulam juntas. */
function Gente({ g, k, a0, a1, deFrente, semente }: { g: Geo; k: number; a0: number; a1: number; deFrente: boolean; semente: number }) {
  const r = PASSARELA + k * FUNDO_DEGRAU + FUNDO_DEGRAU * 0.42;
  // em pedaços pela volta (para a OLA passar de um em um) e em três turmas (que pulam juntas na festa)
  const SETORES = 32;
  const pedacos = new Map<number, Map<string, string>[]>();
  // os braços para cima (um desenho por turma; só aparecem na festa, com o chefão e na ola: arcade.css .col-braco)
  const bracos = new Map<number, string[]>();
  const poe = (m: Map<string, string>, cor: string, d: string) => m.set(cor, (m.get(cor) ?? '') + d);
  let t = a0;
  let n = 0;
  while (t < a1) {
    const s = (n * 7919 + semente * 104729 + k * 31) % 997;
    n++;
    const tt = t;
    t += 0.5 / g.passo(t, r);
    if (s % 11 === 0) continue; // um lugar vazio de vez em quando
    // o camarote do imperador (no meio do fundo) não tem gente comum
    if (!deFrente && Math.abs(tt - Math.PI / 2) < 0.12 && k < 4) continue;
    const [x, y] = g.em(tt, r, altoDegrau(tt, k));
    const setor = Math.floor(((((tt % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI)) * SETORES);
    if (!pedacos.has(setor)) {
      pedacos.set(setor, [new Map(), new Map(), new Map()]);
      bracos.set(setor, ['', '', '']);
    }
    const bs = bracos.get(setor)!;
    // os dois braços em V, para cima
    bs[s % 3] += `M${n2(x - 0.27)} ${n2(y - 1.08)}h0.09v0.6h-0.09ZM${n2(x + 0.18)} ${n2(y - 1.08)}h0.09v0.6h-0.09Z`;
    const m = pedacos.get(setor)![s % 3]!;
    const roupa = ROUPAS[s % ROUPAS.length]!;
    const pele = PELES[(s >> 3) % PELES.length]!;
    const cabelo = CABELOS[(s >> 5) % CABELOS.length]!;
    const w = 0.34;
    poe(m, roupa, `M${n2(x - w / 2)} ${n2(y - 0.5)}h${w}v0.5h${-w}Z`);
    if (deFrente) {
      // de costas (a plateia da frente olha para a arena): só o cabelo
      poe(m, cabelo, `M${n2(x - 0.14)} ${n2(y - 0.8)}h0.28v0.3h-0.28Z`);
    } else {
      poe(m, pele, `M${n2(x - 0.14)} ${n2(y - 0.8)}h0.28v0.3h-0.28Z`);
      poe(m, cabelo, `M${n2(x - 0.14)} ${n2(y - 0.82)}h0.28v0.09h-0.28Z`);
    }
    // uns com o braço para cima, uns com um paninho
    if (s % 4 === 0) poe(m, pele, `M${n2(x + 0.15)} ${n2(y - 0.86)}h0.08v0.42h-0.08Z`);
    if (s % 23 === 0) poe(m, s % 2 ? '#f4f0e0' : '#c0283c', `M${n2(x + 0.15)} ${n2(y - 1.12)}h0.3v0.22h-0.3Z`);
  }
  return (
    <>
      {[...pedacos].map(([setor, turmas]) => (
        <g key={setor} className="col-setor" style={{ '--d': `${((setor / SETORES) * 2.6).toFixed(2)}s` } as CSSProperties}>
          {turmas.map((m, q) => (
            <g key={q} className={`col-pula-${'abc'[q]}`}>
              {[...m].map(([cor, d]) => (
                <path key={cor} d={d} fill={cor} />
              ))}
              <path className="col-braco" d={bracos.get(setor)![q]} fill={PELES[(q * 2 + setor) % PELES.length]} />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

/** O número romano de um portão (I, II, III, IV...), riscado com traços (sem letra de fonte). */
const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI'];
function riscoRomano(n: number, x: number, y: number, h: number): string {
  const txt = ROMANOS[n] ?? 'I';
  const w = h * 0.55;
  let d = '';
  let cx = x - (txt.length * w * 0.9) / 2;
  for (const ch of txt) {
    if (ch === 'I') d += `M${n2(cx + w * 0.45)} ${n2(y)}v${n2(h)}`;
    else if (ch === 'V') d += `M${n2(cx)} ${n2(y)}L${n2(cx + w * 0.45)} ${n2(y + h)}L${n2(cx + w * 0.9)} ${n2(y)}`;
    cx += w * 0.9;
  }
  return d;
}

/** Um portão do muro do pódio: o arco escuro com a grade levantada, a pedra do meio do arco e a placa com o número. */
function Portao({ g, a, n }: { g: Geo; a: number; n: number }) {
  const d = 1.25 / g.passo(a, 0);
  const alto = Math.min(1.9, altoMuro(a) - 0.35);
  const ts = g.angulos(a - d, a + d, 12);
  const curva = (t: number) => alto - 0.55 + 0.55 * Math.sqrt(Math.max(0, 1 - ((t - a) / d) ** 2));
  const boca: Pt[] = [g.em(a - d, -0.02, 0), ...ts.map((t) => g.em(t, -0.02, curva(t))), g.em(a + d, -0.02, 0)];
  const arco: Pt[] = g.angulos(a - d * 1.25, a + d * 1.25, 12).map((t) => g.em(t, -0.03, alto - 0.55 + 0.75 * Math.sqrt(Math.max(0, 1 - ((t - a) / (d * 1.25)) ** 2))));
  return (
    <g>
      <polygon points={pts(boca)} fill="#0c0806" />
      {/* a grade levantada: as pontas aparecem lá em cima */}
      {g.angulos(a - d * 0.8, a + d * 0.8, 6).map((t, k) => {
        const [x, y] = g.em(t, -0.02, curva(t));
        return <rect key={k} x={x - 0.05} y={y} width={0.1} height={0.45} fill="#6a5a48" />;
      })}
      <polyline points={pts(arco)} fill="none" stroke="#e8dcc0" strokeWidth={0.18} />
      {/* os rebites de ferro da grade, a pedra do meio do arco (a chave) e a placa de bronze com o número */}
      {(() => {
        const [kx, ky] = g.em(a, -0.03, alto + 0.2);
        const [px, py] = g.em(a, -0.03, Math.min(altoMuro(a) - 0.3, alto + 0.62));
        return (
          <>
            <polygon points={pts([[kx - 0.22, ky - 0.05], [kx + 0.22, ky - 0.05], [kx + 0.15, ky + 0.38], [kx - 0.15, ky + 0.38]])} fill="#d8ccb0" stroke="#8a7a62" strokeWidth={0.04} />
            {altoMuro(a) - alto > 0.75 && (
              <>
                <rect x={px - 0.45} y={py - 0.22} width={0.9} height={0.44} fill="#b8862e" stroke="#5a3a12" strokeWidth={0.05} />
                <path d={riscoRomano(n, px, py - 0.13, 0.26)} stroke="#3a2410" strokeWidth={0.07} fill="none" />
              </>
            )}
          </>
        );
      })()}
      {g.angulos(a - d * 0.8, a + d * 0.8, 6).map((t, k) => {
        const [x, y] = g.em(t, -0.02, curva(t) - 0.28);
        return <rect key={`r${k}`} x={x - 0.07} y={y} width={0.14} height={0.1} fill="#3a3028" />;
      })}
      {/* a luz que sai de dentro (os inimigos esperam ali) */}
      <polygon points={pts([g.em(a - d * 0.7, -0.6, 0), g.em(a + d * 0.7, -0.6, 0), g.em(a + d, -0.02, 0), g.em(a - d, -0.02, 0)])} fill="#000" fillOpacity={0.25} />
    </g>
  );
}

/** O camarote do imperador, no meio do fundo, em cima do muro: colunas, a cortina roxa, o frontão e o imperador. */
function Camarote({ g }: { g: Geo }) {
  const [, yb] = g.em(Math.PI / 2, PASSARELA * 0.5, altoMuro(Math.PI / 2));
  const w = 2.3;
  const base = yb;
  const alto = 3.1;
  return (
    <g>
      {/* a sombra e o fundo escuro */}
      <rect x={-w} y={base - alto} width={2 * w} height={alto} fill="#2a1a1a" />
      <rect x={-w} y={base - alto} width={2 * w} height={0.7} fill="#5a1a4a" />
      {/* a cortina roxa dos lados */}
      <path d={`M${-w + 0.3} ${base - alto + 0.7} q0.6 1.1 0 2.1 h0.5 q0.3 -1.1 0.2 -2.1 Z`} fill="#7a2a7a" />
      <path d={`M${w - 0.3} ${base - alto + 0.7} q-0.6 1.1 0 2.1 h-0.5 q-0.3 -1.1 -0.2 -2.1 Z`} fill="#7a2a7a" />
      {/* o imperador (de roxo e coroa de louros) e dois guardas */}
      <rect x={-0.3} y={base - 1.55} width={0.6} height={0.95} fill="#8a2a8a" />
      <rect x={-0.2} y={base - 1.95} width={0.4} height={0.4} fill="#e8b890" />
      <rect x={-0.24} y={base - 2.02} width={0.48} height={0.1} fill="#3a9a3a" />
      <rect x={-0.42} y={base - 0.75} width={0.84} height={0.15} fill="#e8b030" />
      {[-1.3, 1.3].map((x) => (
        <g key={x}>
          <rect x={x - 0.2} y={base - 1.4} width={0.4} height={0.8} fill="#a8202e" />
          <rect x={x - 0.15} y={base - 1.75} width={0.3} height={0.35} fill="#b8b8c8" />
          <rect x={x + 0.22} y={base - 2.1} width={0.06} height={1.5} fill="#6a4220" />
        </g>
      ))}
      {/* as colunas e o parapeito de mármore */}
      {[-w, -w / 3, w / 3, w].map((x) => (
        <rect key={x} x={x - 0.18} y={base - alto} width={0.36} height={alto} fill="#efe6d0" stroke="#a89878" strokeWidth={0.05} />
      ))}
      <rect x={-w - 0.3} y={base - 0.6} width={2 * w + 0.6} height={0.6} fill="#e8dcc0" stroke="#a89878" strokeWidth={0.05} />
      <rect x={-1} y={base - 0.5} width={2} height={0.4} fill="#a8202e" />
      <rect x={-0.2} y={base - 0.46} width={0.4} height={0.32} fill="#e8b030" />
      {/* o toldo roxo do imperador, com a franja dourada */}
      <polygon points={pts([[-w - 0.2, base - alto + 0.05], [w + 0.2, base - alto + 0.05], [w + 0.7, base - alto + 0.85], [-w - 0.7, base - alto + 0.85]])} fill="#6a1a6a" />
      <path d={`M${-w - 0.2} ${base - alto + 0.3}L${w + 0.2} ${base - alto + 0.3}`} stroke="#8a3a8a" strokeWidth={0.12} />
      {Array.from({ length: 12 }, (_, k) => (
        <circle key={`fr${k}`} cx={-w - 0.55 + ((2 * w + 1.1) * (k + 0.5)) / 12} cy={base - alto + 0.88} r={0.13} fill="#e8b030" />
      ))}
      {/* os estandartes dos dois lados: a haste, a águia e o pano vermelho */}
      {[-w - 1.1, w + 1.1].map((x) => (
        <g key={`est${x}`}>
          <rect x={x - 0.06} y={base - alto - 0.9} width={0.12} height={alto + 0.9} fill="#7a5a2a" />
          <path d={`M${x - 0.35} ${base - alto - 0.85} h0.7 l-0.15 -0.2 h-0.12 l-0.08 -0.22 l-0.08 0.22 h-0.12 Z`} fill="#e8b030" />
          <rect x={x - 0.45} y={base - alto - 0.55} width={0.9} height={0.06} fill="#e8b030" />
          <path d={`M${x - 0.42} ${base - alto - 0.5} h0.84 v1.3 l-0.42 -0.25 l-0.42 0.25 Z`} fill="#a8202e" />
          <rect x={x - 0.22} y={base - alto - 0.2} width={0.44} height={0.44} fill="none" stroke="#e8b030" strokeWidth={0.07} />
        </g>
      ))}
      {/* o frontão com a águia dourada */}
      <polygon points={pts([[-w - 0.45, base - alto], [w + 0.45, base - alto], [0, base - alto - 1.2]])} fill="#efe6d0" stroke="#a89878" strokeWidth={0.06} />
      <path d={`M-0.5 ${base - alto - 0.35} h1 l-0.2 -0.25 h-0.2 l-0.1 -0.25 l-0.1 0.25 h-0.2 Z`} fill="#e8b030" />
    </g>
  );
}

/** Uma estátua em cima do muro (no pedestal): de bronze, com a lança e o escudo, ou de mármore, com a coroa de louros. */
function Estatua({ g, t, bronze }: { g: Geo; t: number; bronze: boolean }) {
  const [x, y] = g.em(t, PASSARELA * 0.5, altoMuro(t));
  const cor = bronze ? '#7a8a5a' : '#e4dccb';
  const sombra = bronze ? '#4a5a3a' : '#b0a68e';
  const lado = x < 0 ? 1 : -1; // olha para o meio
  return (
    <g>
      <rect x={x - 0.4} y={y - 0.55} width={0.8} height={0.55} fill="#d8ccb0" stroke="#8a7a62" strokeWidth={0.04} />
      <rect x={x - 0.48} y={y - 0.62} width={0.96} height={0.1} fill="#efe6d0" />
      {/* o corpo de toga (mais largo embaixo), as dobras, o pescoço e a cabeça redonda */}
      <polygon points={pts([[x - 0.2, y - 1.75], [x + 0.2, y - 1.75], [x + 0.3, y - 0.62], [x - 0.3, y - 0.62]])} fill={cor} stroke={sombra} strokeWidth={0.04} />
      <path d={`M${n2(x - 0.05)} ${n2(y - 1.6)}l-0.1 0.95M${n2(x + 0.08)} ${n2(y - 1.5)}l0.06 0.85`} stroke={sombra} strokeWidth={0.04} />
      <rect x={x - 0.06} y={y - 1.86} width={0.12} height={0.12} fill={sombra} />
      <circle cx={x} cy={y - 2.02} r={0.17} fill={cor} stroke={sombra} strokeWidth={0.04} />
      {/* o braço levantado, para o meio da arena */}
      <path d={`M${n2(x + lado * 0.16)} ${n2(y - 1.68)}l${n2(lado * 0.22)} -0.5`} stroke={cor} strokeWidth={0.12} strokeLinecap="round" />
      {bronze ? (
        <>
          <path d={`M${n2(x - 0.19)} ${n2(y - 2.08)}a0.19 0.19 0 0 1 0.38 0Z`} fill={sombra} />
          <rect x={x + lado * 0.38 - 0.04} y={y - 2.6} width={0.08} height={1.98} fill="#5a4a2a" />
          <path d={`M${n2(x + lado * 0.38 - 0.1)} ${n2(y - 2.6)}l0.1 -0.25l0.1 0.25Z`} fill="#c8c8b8" />
          <ellipse cx={x - lado * 0.3} cy={y - 1.2} rx={0.2} ry={0.36} fill={sombra} stroke="#c8a040" strokeWidth={0.04} />
        </>
      ) : (
        <>
          <path d={`M${n2(x - 0.18)} ${n2(y - 2.12)}h0.36`} stroke="#9aba6a" strokeWidth={0.08} />
          <circle cx={x + lado * 0.4} cy={y - 2.3} r={0.13} fill="none" stroke="#9aba6a" strokeWidth={0.06} />
        </>
      )}
    </g>
  );
}

/**
 * AS MARCAS NA AREIA (10/12): o rastelo em volta do pódio, as pegadas que vão dos portões para o meio, o risco
 * de algo arrastado e uns arranhões. Tudo num desenho só por cor (fica leve).
 */
function MarcasNaAreia({ o }: { o: { ru: number; rv: number } }) {
  const tela = (u: number, v: number): Pt => [KU * u, -KV * v];
  let rastelo = '';
  for (const r of [5.2, 5.9, 6.6]) {
    const ps = Array.from({ length: 49 }, (_, k) => tela(r * 1.15 * Math.cos((k / 48) * 2 * Math.PI), r * 0.95 * Math.sin((k / 48) * 2 * Math.PI)));
    rastelo += `M${pts(ps).replace(/ /g, 'L')}`;
  }
  let pegadas = '';
  ANGULOS_PORTOES.forEach((a, n) => {
    const u0 = (o.ru - 1.5) * Math.cos(a);
    const v0 = (o.rv - 1.5) * Math.sin(a);
    const passos = 9 + n;
    for (let k = 0; k < passos; k++) {
      const f = k / passos;
      const curva = Math.sin(f * Math.PI) * (n % 2 ? 1.5 : -1.5);
      const u = u0 * (1 - f * 0.6) + curva * Math.sin(a);
      const v = v0 * (1 - f * 0.6) - curva * Math.cos(a) * 0.5;
      const lado = k % 2 ? 0.22 : -0.22;
      const [x, y] = tela(u + lado * Math.sin(a), v - lado * Math.cos(a));
      pegadas += `M${n2(x - 0.11)} ${n2(y - 0.05)}h0.22v0.1h-0.22Z`;
    }
  });
  // algo arrastado (dois riscos juntos) do portão da esquerda e uns arranhões de garra
  const [ax, ay] = tela(-o.ru * 0.75, o.rv * 0.15);
  const [bx, by] = tela(-o.ru * 0.35, -o.rv * 0.2);
  const arrasto = `M${n2(ax)} ${n2(ay)}Q${n2((ax + bx) / 2)} ${n2(ay + 1)} ${n2(bx)} ${n2(by)}M${n2(ax)} ${n2(ay + 0.25)}Q${n2((ax + bx) / 2)} ${n2(ay + 1.25)} ${n2(bx)} ${n2(by + 0.25)}`;
  let arranhoes = '';
  for (const [u, v] of [[9, 7], [-10, -6], [4, -9], [-3, 9.5], [14, -2]] as Pt[]) {
    const [x, y] = tela(u, v);
    for (let k = 0; k < 3; k++) arranhoes += `M${n2(x + k * 0.22)} ${n2(y)}l0.45 0.3`;
  }
  return (
    <g>
      <path d={rastelo} fill="none" stroke="#e8c890" strokeOpacity={0.45} strokeWidth={0.1} strokeDasharray="0.6 0.3" />
      <path d={pegadas} fill="#9a7444" fillOpacity={0.4} />
      <path d={arrasto} fill="none" stroke="#a07a48" strokeOpacity={0.45} strokeWidth={0.1} />
      <path d={arranhoes} fill="none" stroke="#8a6a3a" strokeOpacity={0.5} strokeWidth={0.08} />
    </g>
  );
}

/** O COLISEU inteiro (só o que não mexe). */
const Coliseu = memo(function Coliseu({ L, P }: { L: number; P: number }) {
  const g = geometria(L, P);
  const { o, em, faixa, angulos } = g;
  const cx = caixa(L, P);
  const TRAS: [number, number] = [-0.02, Math.PI + 0.02];
  const FRENTE: [number, number] = [Math.PI, 2 * Math.PI];
  const degraus = Array.from({ length: NT }, (_, k) => k);
  const rDe = (k: number) => PASSARELA + k * FUNDO_DEGRAU;
  // um degrau inteiro (a parede do degrau e o assento) num pedaço da oval
  const degrau = (k: number, [a0, a1]: [number, number], frente: boolean) => (
    <g key={`d${k}${frente ? 'f' : 't'}`}>
      <polygon points={faixa(a0, a1, rDe(k), (t) => (k === 0 ? altoMuro(t) : altoDegrau(t, k - 1)), rDe(k), (t) => altoDegrau(t, k))} fill="url(#col-pedra)" />
      <polygon points={faixa(a0, a1, rDe(k), (t) => altoDegrau(t, k), rDe(k + 1), (t) => altoDegrau(t, k))} fill={k % 2 ? '#c4ad84' : '#baa279'} />
      <polygon points={faixa(a0, a1, rDe(k), (t) => altoDegrau(t, k), rDe(k + 1), (t) => altoDegrau(t, k))} fill="url(#col-luz)" />
      {/* a beirada do assento */}
      <polyline points={pts(angulos(a0, a1, 64).map((t) => em(t, rDe(k) + 0.02, altoDegrau(t, k))))} fill="none" stroke="#efe2c4" strokeWidth={0.07} />
      <Gente g={g} k={k} a0={a0} a1={a1} deFrente={frente} semente={k * 13 + (frente ? 7 : 1)} />
    </g>
  );
  // os mastros do toldo, lá no alto do fundo
  const mastros = angulos(0.12, Math.PI - 0.12, 22);
  const portoes = ANGULOS_PORTOES.map((a) => Math.round(a * 1000) / 1000);
  const livreDePortao = (t: number) => portoes.every((p) => Math.abs(p - t) > 0.16) && Math.abs(t - Math.PI / 2) > 0.14;
  // os arcos da fachada da frente (dois andares) e as janelinhas do ático
  const arcos = (k: number) => {
    const out: Pt[][] = [];
    let t = Math.PI + 0.01;
    while (t < 2 * Math.PI - 0.01) {
      const d = 0.55 / g.passo(t, R_FORA);
      const y0 = CHAO_FORA + 0.25 + k * 2.3;
      out.push([em(t - d, R_FORA + 0.01, y0), ...angulos(t - d, t + d, 6).map((s) => em(s, R_FORA + 0.01, y0 + 1.35 + 0.45 * Math.sqrt(Math.max(0, 1 - ((s - t) / d) ** 2)))), em(t + d, R_FORA + 0.01, y0)]);
      t += 1.75 / g.passo(t, R_FORA);
    }
    return out;
  };
  return (
    <svg className="h-full w-full" viewBox={`${n2(cx.x0)} ${n2(cx.y0)} ${n2(cx.x1 - cx.x0)} ${n2(cx.y1 - cx.y0)}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <pattern id="col-pedra" patternUnits="userSpaceOnUse" width={1.4} height={0.6}>
          <rect width={1.4} height={0.6} fill="#9a8466" />
          <path d="M0 0.3h1.4M0.35 0v0.3M1.05 0.3v0.3" stroke="#6a5640" strokeWidth={0.05} />
        </pattern>
        <pattern id="col-marmore" patternUnits="userSpaceOnUse" width={1.6} height={0.6}>
          <rect width={1.6} height={0.6} fill="#d8ccb0" />
          <path d="M0 0.3h1.6M0.4 0v0.3M1.2 0.3v0.3" stroke="#a89878" strokeWidth={0.04} />
        </pattern>
        <pattern id="col-fachada" patternUnits="userSpaceOnUse" width={2} height={0.7}>
          <rect width={2} height={0.7} fill="#c8b088" />
          <path d="M0 0.35h2M0.5 0v0.35M1.5 0.35v0.35" stroke="#94805e" strokeWidth={0.05} />
        </pattern>
        {/* a areia em blocos (do tamanho de 2 x 2 no chão), já deitada na diagonal */}
        <pattern id="col-areia" patternUnits="userSpaceOnUse" width={4} height={4} patternTransform={`matrix(${A_ISO} ${-B_ISO} ${-A_ISO} ${-B_ISO} 0 0)`}>
          <rect width={4} height={4} fill="#c9a26a" />
          <rect width={2} height={2} fill="#d4ae74" />
          <rect x={2} y={2} width={2} height={2} fill="#d0a970" />
          <path d="M0 0h4M0 2h4M0 0v4M2 0v4" stroke="#8a6a3a" strokeOpacity={0.35} strokeWidth={0.05} />
          <circle cx={1.3} cy={0.7} r={0.12} fill="#a07a48" fillOpacity={0.4} />
          <circle cx={3.1} cy={2.6} r={0.09} fill="#a07a48" fillOpacity={0.4} />
          <circle cx={0.6} cy={3.2} r={0.1} fill="#e8c890" fillOpacity={0.5} />
        </pattern>
        {/* a luz: mais clara no meio do fundo, mais escura nas pontas */}
        <linearGradient id="col-luz" gradientUnits="userSpaceOnUse" x1={cx.x0} y1={0} x2={cx.x1} y2={0}>
          <stop offset="0" stopColor="#2a1a0a" stopOpacity={0.45} />
          <stop offset="0.35" stopColor="#2a1a0a" stopOpacity={0} />
          <stop offset="0.65" stopColor="#2a1a0a" stopOpacity={0} />
          <stop offset="1" stopColor="#2a1a0a" stopOpacity={0.5} />
        </linearGradient>
        <radialGradient id="col-sombra-muro" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.86" stopColor="#2a1a0a" stopOpacity={0} />
          <stop offset="1" stopColor="#2a1a0a" stopOpacity={0.4} />
        </radialGradient>
        <linearGradient id="col-toldo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4ead0" />
          <stop offset="1" stopColor="#d8c8a0" />
        </linearGradient>
      </defs>

      {/* a praça de pedra em volta do Coliseu, lá embaixo */}
      <polygon points={faixa(0, 2 * Math.PI, R_FORA + 11, () => CHAO_FORA, R_FORA + 11, () => CHAO_FORA, 96)} fill="#7a7060" />
      <polygon points={faixa(Math.PI, 2 * Math.PI, R_FORA + 0.5, () => CHAO_FORA, R_FORA + 11, () => CHAO_FORA, 64)} fill="#8a8070" />
      {angulos(Math.PI + 0.1, 2 * Math.PI - 0.1, 14).map((t, k) => {
        const [x, y] = em(t, R_FORA + 3 + (k % 3) * 2.2, CHAO_FORA);
        return <rect key={`p${k}`} x={x - 0.7} y={y - 0.12} width={1.4} height={0.24} fill="#6a6050" />;
      })}

      {/* O FUNDO: o ático (o muro alto de fora) com as janelas, os mastros e o toldo */}
      <polygon points={faixa(TRAS[0] - 0.25, TRAS[1] + 0.25, R_FORA, (t) => altoTopo(t), R_FORA, (t) => altoTopo(t) + ATICO * Math.max(0.35, fAlto(t)), 96)} fill="url(#col-fachada)" />
      <polygon points={faixa(TRAS[0] - 0.25, TRAS[1] + 0.25, R_FORA, (t) => altoTopo(t), R_FORA, (t) => altoTopo(t) + ATICO * Math.max(0.35, fAlto(t)), 96)} fill="url(#col-luz)" />
      <polyline points={pts(angulos(TRAS[0] - 0.25, TRAS[1] + 0.25, 96).map((t) => em(t, R_FORA, altoTopo(t) + ATICO * Math.max(0.35, fAlto(t)))))} fill="none" stroke="#efe2c4" strokeWidth={0.2} />
      {angulos(0.05, Math.PI - 0.05, 30).map((t, k) =>
        k % 2 ? null : (
          (() => {
            const [x, y] = em(t, R_FORA, altoTopo(t) + ATICO * fAlto(t) * 0.45);
            return <rect key={`j${k}`} x={x - 0.3} y={y - 0.5} width={0.6} height={0.7} fill="#3a2e22" />;
          })()
        ),
      )}
      {mastros.map((t, k) => {
        const [x, y] = em(t, R_FORA, altoTopo(t) + ATICO * fAlto(t));
        return <rect key={`m${k}`} x={x - 0.07} y={y - 2.2} width={0.14} height={2.2} fill="#6a4a2a" />;
      })}
      {/* o velário: o toldo listrado entre os mastros, puxado para dentro */}
      {mastros.slice(0, -1).map((t, k) => {
        const t2 = mastros[k + 1]!;
        const alto = (s: number) => altoTopo(s) + ATICO * fAlto(s) + 2.1;
        const p: Pt[] = [em(t, R_FORA, alto(t)), em(t2, R_FORA, alto(t2)), em(t2, R_FORA - 3.6, alto(t2) - 0.6), em(t, R_FORA - 3.6, alto(t) - 0.6)];
        return <polygon key={`v${k}`} points={pts(p)} fill={k % 2 ? '#b83a3a' : 'url(#col-toldo)'} fillOpacity={0.92} stroke="#8a6a4a" strokeWidth={0.04} />;
      })}

      {/* a plateia do fundo: do degrau mais alto (mais longe) para o mais baixo */}
      {degraus.slice().reverse().map((k) => degrau(k, TRAS, false))}
      {/* a passarela em cima do muro do pódio */}
      <polygon points={faixa(TRAS[0], TRAS[1], 0, altoMuro, PASSARELA, altoMuro)} fill="#e8dcc0" />
      {/* as estátuas em cima do muro, entre os portões e do lado do camarote */}
      {[0.56, 1.24, Math.PI - 1.24, Math.PI - 0.56].map((t, k) => (
        <Estatua key={`es${k}`} g={g} t={t} bronze={k % 3 === 0} />
      ))}
      <Camarote g={g} />
      {/* o muro do pódio no fundo (de mármore, com a faixa vermelha em cima) e os portões */}
      <polygon points={faixa(TRAS[0], TRAS[1], 0, () => 0, 0, altoMuro, 96)} fill="url(#col-marmore)" />
      <polygon points={faixa(TRAS[0], TRAS[1], 0, (t) => altoMuro(t) - 0.42, 0, (t) => altoMuro(t) - 0.12, 96)} fill="#9a2a2a" />
      <polygon points={faixa(TRAS[0], TRAS[1], 0, () => 0, 0, altoMuro, 96)} fill="url(#col-luz)" />
      {portoes.map((a, k) => (
        <Portao key={a} g={g} a={a} n={k} />
      ))}
      {/* as faixas penduradas no muro, entre os portões */}
      {angulos(0.15, Math.PI - 0.15, 16)
        .filter(livreDePortao)
        .map((t, k) => {
          const [x, y] = em(t, -0.03, altoMuro(t) - 0.12);
          return (
            <g key={`f${k}`}>
              <path d={`M${n2(x - 0.32)} ${n2(y)}h0.64v1h-0.32l-0.32-0.22Z`} fill={k % 3 === 1 ? '#2a4a8a' : '#a8202e'} />
              <rect x={x - 0.1} y={y + 0.42} width={0.2} height={0.2} fill="#e8b030" />
            </g>
          );
        })}

      {/* O CHÃO: a areia em blocos, a sombra do muro e o relevo */}
      <ellipse cx={0} cy={0} rx={KU * o.ru} ry={KV * o.rv} fill="url(#col-areia)" />
      <ellipse cx={0} cy={0} rx={KU * o.ru} ry={KV * o.rv} fill="url(#col-sombra-muro)" />
      {/* a areia mexida (manchas mais claras e mais escuras) */}
      {Array.from({ length: 34 }, (_, k) => {
        const a = k * 2.399;
        const rr = Math.sqrt((k + 0.5) / 34) * 0.88;
        const x = KU * o.ru * rr * Math.cos(a);
        const y = -KV * o.rv * rr * Math.sin(a);
        return <ellipse key={`a${k}`} cx={x} cy={y} rx={0.7 + (k % 4) * 0.35} ry={0.25 + (k % 3) * 0.1} fill={k % 2 ? '#a8804c' : '#e8c890'} fillOpacity={0.3} />;
      })}
      <MarcasNaAreia o={o} />
      {/* os alçapões do subterrâneo (de madeira, com grade) */}
      {ALCAPOES.map(([u, v], k) => {
        const x = KU * u!;
        const y = -KV * v!;
        return (
          <g key={`al${k}`}>
            <polygon points={pts([[x - 1, y], [x, y - 0.55], [x + 1, y], [x, y + 0.55]])} fill="#5a3a1e" stroke="#2a1a0a" strokeWidth={0.08} />
            <path d={`M${x - 0.5} ${y - 0.27}L${x + 0.5} ${y + 0.27}M${x + 0.5} ${y - 0.27}L${x - 0.5} ${y + 0.27}`} stroke="#3a2412" strokeWidth={0.07} />
          </g>
        );
      })}
      {/* os dois tablados de pedra */}
      {TABLADOS.map((t, k) => (
        <g key={`t${k}`}>
          <rect x={KU * t.u0} y={-KV * t.v0 - t.h} width={KU * (t.u1 - t.u0)} height={t.h} fill="url(#col-pedra)" />
          <rect x={KU * t.u0} y={-KV * t.v1 - t.h} width={KU * (t.u1 - t.u0)} height={KV * (t.v1 - t.v0)} fill="#b8a888" stroke="#7a6a52" strokeWidth={0.06} />
          <path d={`M${KU * t.u0} ${-KV * ((t.v0 + t.v1) / 2) - t.h}h${KU * (t.u1 - t.u0)}`} stroke="#9a8a6e" strokeWidth={0.05} />
        </g>
      ))}
      {/* o pódio redondo no meio (dois degraus de pedra) */}
      <ellipse cx={0} cy={0} rx={KU * PODIO.r1} ry={KV * PODIO.r1} fill="#7a6a52" />
      <rect x={-KU * PODIO.r1} y={-PODIO.h1} width={2 * KU * PODIO.r1} height={PODIO.h1} fill="#7a6a52" />
      <ellipse cx={0} cy={-PODIO.h1} rx={KU * PODIO.r1} ry={KV * PODIO.r1} fill="#b8a888" stroke="#8a7a62" strokeWidth={0.06} />
      <ellipse cx={0} cy={-PODIO.h1} rx={KU * PODIO.r2} ry={KV * PODIO.r2} fill="#8a7a62" />
      <rect x={-KU * PODIO.r2} y={-PODIO.h2} width={2 * KU * PODIO.r2} height={PODIO.h2 - PODIO.h1} fill="#8a7a62" />
      <ellipse cx={0} cy={-PODIO.h2} rx={KU * PODIO.r2} ry={KV * PODIO.r2} fill="#d0c0a0" stroke="#9a8a6e" strokeWidth={0.06} />
      <ellipse cx={0} cy={-PODIO.h2} rx={KU * PODIO.r2 * 0.62} ry={KV * PODIO.r2 * 0.62} fill="none" stroke="#a8202e" strokeOpacity={0.6} strokeWidth={0.12} />

      {/* A FRENTE: o muro baixinho do pódio, a plateia baixa e a fachada de arcos */}
      <polygon points={faixa(FRENTE[0], FRENTE[1], 0, () => 0, 0, altoMuro, 64)} fill="url(#col-marmore)" />
      <polygon points={faixa(FRENTE[0], FRENTE[1], 0, altoMuro, PASSARELA, altoMuro, 64)} fill="#e8dcc0" />
      {degraus.map((k) => degrau(k, FRENTE, true))}
      <polygon points={faixa(FRENTE[0] - 0.02, FRENTE[1] + 0.02, R_FORA, () => CHAO_FORA, R_FORA, altoTopo, 96)} fill="url(#col-fachada)" />
      {[0, 1].map((k) => arcos(k).map((p, n) => <polygon key={`ar${k}-${n}`} points={pts(p)} fill="#3a2a1e" />))}
      {[0, 1].map((k) => (
        <polyline key={`cor${k}`} points={pts(angulos(FRENTE[0], FRENTE[1], 96).map((t) => em(t, R_FORA + 0.02, CHAO_FORA + 2.3 * (k + 1) - 0.2)))} fill="none" stroke="#e8dcc0" strokeWidth={0.16} />
      ))}
      <polygon points={faixa(FRENTE[0] - 0.02, FRENTE[1] + 0.02, R_FORA, () => CHAO_FORA, R_FORA, altoTopo, 96)} fill="url(#col-luz)" />
      <polyline points={pts(angulos(FRENTE[0], FRENTE[1], 96).map((t) => em(t, R_FORA + 0.02, altoTopo(t))))} fill="none" stroke="#efe2c4" strokeWidth={0.18} />
    </svg>
  );
});

/** As tochas (a chama mexe): numa camada à parte, para a camada grande não desenhar de novo. */
const Tochas = memo(function Tochas({ L, P }: { L: number; P: number }) {
  const g = geometria(L, P);
  const cx = caixa(L, P);
  const portoes = ANGULOS_PORTOES;
  const lugares = g.angulos(0.3, Math.PI - 0.3, 14).filter((t) => portoes.every((p) => Math.abs(p - t) > 0.2) && Math.abs(t - Math.PI / 2) > 0.2);
  return (
    <svg className="h-full w-full" viewBox={`${n2(cx.x0)} ${n2(cx.y0)} ${n2(cx.x1 - cx.x0)} ${n2(cx.y1 - cx.y0)}`} preserveAspectRatio="none" aria-hidden>
      {/* as flâmulas no alto dos mastros do toldo, balançando no vento (uma sim, uma não) */}
      {g.angulos(0.12, Math.PI - 0.12, 22).map((t, k) => {
        if (k % 2) return null;
        const [x, y] = g.em(t, R_FORA, altoTopo(t) + ATICO * fAlto(t));
        return <path key={`fl${k}`} className={`col-flamula col-flamula-${k % 3}`} d={`M${n2(x + 0.07)} ${n2(y - 2.2)}l1.1 0.22l-1.1 0.25Z`} fill={k % 4 ? '#c0283c' : '#e8b030'} />;
      })}
      {/* os dois braseiros grandes do lado do camarote (o tripé de bronze e o fogo) */}
      {[-1, 1].map((lado) => {
        const t = Math.PI / 2 - lado * 0.2;
        const [x0, y] = g.em(t, PASSARELA * 0.5, altoMuro(t));
        const x = lado * Math.max(Math.abs(x0), 4.6);
        return (
          <g key={`br${lado}`}>
            <ellipse cx={x} cy={y - 1.3} rx={1.3} ry={1} fill="#ffb03a" fillOpacity={0.16} />
            <path d={`M${n2(x - 0.4)} ${n2(y)}L${n2(x - 0.1)} ${n2(y - 0.9)}M${n2(x + 0.4)} ${n2(y)}L${n2(x + 0.1)} ${n2(y - 0.9)}M${n2(x)} ${n2(y)}V${n2(y - 0.9)}`} stroke="#6a4a2a" strokeWidth={0.09} />
            <path d={`M${n2(x - 0.45)} ${n2(y - 1.05)}h0.9l-0.15 0.2h-0.6Z`} fill="#a8742e" />
            <ellipse className="tocha-chama" cx={x} cy={y - 1.4} rx={0.32} ry={0.45} fill="#ff8a2a" />
            <ellipse className="tocha-chama" cx={x} cy={y - 1.35} rx={0.18} ry={0.3} fill="#ffd060" />
          </g>
        );
      })}
      {lugares.map((t, k) => {
        const [x, y] = g.em(t, -0.05, altoMuro(t) * 0.55);
        return (
          <g key={k}>
            <ellipse cx={x} cy={y - 0.3} rx={0.9} ry={0.7} fill="#ffb03a" fillOpacity={0.18} />
            <rect x={x - 0.06} y={y - 0.1} width={0.12} height={0.5} fill="#3a2a1a" />
            <ellipse className="tocha-chama" cx={x} cy={y - 0.3} rx={0.16} ry={0.26} fill="#ffb03a" />
            <ellipse className="tocha-chama" cx={x} cy={y - 0.34} rx={0.08} ry={0.14} fill="#fff0a0" />
          </g>
        );
      })}
    </svg>
  );
});

/** A camada do Coliseu, posta no lugar certo pela câmera (só arrasta e aproxima; o desenho não muda). */
const VISTA_REF = 28;
/** A classe da plateia para cada reação (arcade.css): pula, fica de pé, leva a mão na cabeça, faz a ola. */
export function classeDaPlateia(reacao: ReacaoPlateia, olas: number): string {
  if (reacao === 'vibra' || reacao === 'aplaude') return 'plateia-festa plateia-bracos';
  if (reacao === 'empe') return 'plateia-empe plateia-bracos';
  if (reacao === 'oh') return 'plateia-oh';
  if (reacao === 'ola') return `plateia-ola plateia-ola-${olas % 2}`;
  return '';
}
export function EstadioIso({ L, P, cam, reacao, olas, escuro }: { L: number; P: number; cam: Cam; reacao: ReacaoPlateia; olas: number; escuro?: boolean }) {
  const o = ovalDaArena(L, P);
  const cx = caixa(L, P);
  // onde fica o meio da arena na tela (nas mesmas contas da câmera do LutaAcao)
  const Uc = (o.cx - o.cz) * A_ISO;
  const Yc = (o.cx + o.cz) * B_ISO;
  const esq = (Uc + cx.x0 - cam.x) * cam.kx;
  const topo = 100 - BASE_ISO - (Yc - cx.y0 - cam.y) * cam.ky;
  const k0 = 100 / VISTA_REF;
  const s = cam.kx / k0;
  const w0 = (cx.x1 - cx.x0) * k0;
  const h0 = (cx.y1 - cx.y0) * cam.ky / s;
  const camada = (filho: ReactNode, z: number, extra = '') => (
    <div
      className={`pointer-events-none absolute left-0 top-0 ${extra}`}
      style={{ width: `${w0}%`, height: `${h0}%`, transformOrigin: '0 0', transform: `translate(${(esq / w0) * 100}%, ${(topo / h0) * 100}%) scale(${s})`, willChange: 'transform', zIndex: z, filter: escuro ? 'brightness(0.45) saturate(0.7)' : undefined }}
    >
      {filho}
    </div>
  );
  return (
    <>
      {camada(<Coliseu L={L} P={P} />, 5, classeDaPlateia(reacao, olas))}
      {camada(<Tochas L={L} P={P} />, 5)}
    </>
  );
}

/** Uma camada desenhada NO CHÃO da arena (coordenadas x, z do mundo): avisos, o arco do golpe, a seta do gladiador. */
const noChao = (c: Cam, alto = 0) => `matrix(${c.kx * A_ISO} ${-c.ky * B_ISO} ${-c.kx * A_ISO} ${-c.ky * B_ISO} ${-c.kx * c.x} ${100 - BASE_ISO - c.ky * (alto - c.y)})`;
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
