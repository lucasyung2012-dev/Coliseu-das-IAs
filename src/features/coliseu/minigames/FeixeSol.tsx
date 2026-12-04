import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ehGiravel, faltaNoMinimo, FASES, girar, montarFase, tracar, type Montada } from '@/game/historia/minigames/espelhos';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';

/**
 * FEIXE DE SOL (refeito em 03/12/2026, 2a rodada). O sol entra pela borda (no eclipse, a última luz
 * dele), o feixe aparece desenhado, e você gira os espelhos até acender todos os alvos. Cada toque
 * gira 1/8 de volta (4 posições): inclinado desvia, deitado deixa passar, de frente para.
 * GIROS CONTADOS (os sóis do alto): sobra pouco além do mínimo, então é preciso planejar antes de girar.
 * DESFAZER volta um giro (o giro gasto não volta). Se os giros que sobram já não chegam à solução
 * (nem desfazendo), a fase acaba na hora: nada de girar à toa numa fase sem jeito.
 * Na forja (nível 1), o forno do cenário fica FRIO (boca preta, cinza, sem brasa) até a última luz
 * acender; aí ele ruge de volta antes da conversa do fim.
 * Tudo em pixels (retângulos). Lógica em game/historia/minigames/espelhos.ts.
 */

const ALVO: Record<number, NomeIcone> = { 1: 'brasa', 2: 'engrenagem', 3: 'estrela' };
/** um "pixel" dentro da casa (a casa tem 12 x 12) */
const P = 1 / 12;

/** O que o povo trouxe no eclipse: escudo, bandeja ou panela. Nos outros níveis, espelho de bronze. */
type Peca = 'bronze' | 'escudo' | 'bandeja' | 'panela' | 'fixo';
const pecaDe = (nivel: number, x: number, y: number, fixo: boolean): Peca => (fixo ? 'fixo' : nivel === 3 ? (['escudo', 'bandeja', 'panela'] as const)[(x * 2 + y) % 3]! : 'bronze');
const CORES: Record<Peca, { face: string; luz: string; borda: string }> = {
  bronze: { face: '#e8b04a', luz: '#fff0b0', borda: '#3a2008' },
  escudo: { face: '#b02a2a', luz: '#f2c14e', borda: '#3a0808' },
  bandeja: { face: '#c8d2dc', luz: '#ffffff', borda: '#3a4450' },
  panela: { face: '#c86a3a', luz: '#ffb07a', borda: '#3a1a08' },
  fixo: { face: '#8a7a5a', luz: '#b8a880', borda: '#1a1008' },
};

/** As casinhas (no grid 12x12) da face do espelho, conforme a posição. */
function faceDe(c: string): [number, number][] {
  const r: [number, number][] = [];
  if (c === '-') for (let i = 1; i <= 10; i++) r.push([i, 5], [i, 6]);
  else if (c === '|') for (let i = 1; i <= 10; i++) r.push([5, i], [6, i]);
  else if (c === '/' || c === 'f') for (let i = 1; i <= 10; i++) r.push([i, 11 - i], [i, 10 - i]);
  else for (let i = 1; i <= 10; i++) r.push([i, i], [i, i - 1]);
  return r;
}

/** O ângulo de cada posição (graus, anti-horário; o giro anda no sentido do relógio: -45 por toque). */
const ANG: Record<string, number> = { '/': 45, '-': 0, '\\': -45, '|': -90 };
/** A face no meio do giro (meio caminho entre a posição de antes e `c`): um quadro de ~80 ms. */
function faceMeio(c: string): [number, number][] {
  const a = (((ANG[c] ?? 0) + 22.5) * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const r: [number, number][] = [];
  if (Math.abs(cos) >= Math.abs(sin))
    for (let x = 1; x <= 10; x++) {
      const cy = Math.round(6 - ((x + 0.5 - 6) * sin) / cos);
      r.push([x, cy - 1], [x, cy]);
    }
  else
    for (let y = 1; y <= 10; y++) {
      const cx = Math.round(6 - ((y + 0.5 - 6) * cos) / sin);
      r.push([cx - 1, y], [cx, y]);
    }
  return r;
}

/** Um espelho em pixels, na casa (x, y). `meio`: o quadro do meio do giro. */
function Espelho({ x, y, c, peca, meio }: { x: number; y: number; c: string; peca: Peca; meio?: boolean }) {
  const fixo = peca === 'fixo';
  const cor = CORES[peca];
  const face = meio ? faceMeio(c) : faceDe(c);
  return (
    <g shapeRendering="crispEdges">
      {/* a base: um prato escuro; o que gira tem cantos de bronze, o parafusado tem parafusos */}
      <rect x={x + 2 * P} y={y + 2 * P} width={8 * P} height={8 * P} fill={fixo ? '#3a3430' : '#24160a'} opacity={0.9} />
      {fixo
        ? [
            [2, 2],
            [9, 2],
            [2, 9],
            [9, 9],
          ].map(([bx, by]) => <rect key={`${bx}${by}`} x={x + bx! * P} y={y + by! * P} width={P} height={P} fill="#c8c8d0" />)
        : [
            [1, 1, 3, 1],
            [1, 1, 1, 3],
            [8, 1, 3, 1],
            [10, 1, 1, 3],
            [1, 10, 3, 1],
            [1, 8, 1, 3],
            [8, 10, 3, 1],
            [10, 8, 1, 3],
          ].map(([bx, by, bw, bh], k) => <rect key={k} x={x + bx! * P} y={y + by! * P} width={bw! * P} height={bh! * P} fill="#f2c14e" />)}
      {/* a sombra da face, um pixel abaixo */}
      {face.map(([fx, fy], k) => (
        <rect key={`s${k}`} x={x + fx * P} y={y + (fy + 1) * P} width={P} height={P} fill={cor.borda} />
      ))}
      {face.map(([fx, fy], k) => (
        <rect key={k} x={x + fx * P} y={y + fy * P} width={P} height={P} fill={k % 2 === 0 ? cor.face : cor.luz} />
      ))}
    </g>
  );
}

/** O cristal: um losango em degraus, com a "linha" que vira metade da luz. */
function Cristal({ x, y, c }: { x: number; y: number; c: string }) {
  const linhas: [number, number][] = [
    [5, 2],
    [4, 4],
    [3, 6],
    [2, 8],
    [2, 8],
    [3, 6],
    [4, 4],
    [5, 2],
  ];
  return (
    <g shapeRendering="crispEdges">
      {linhas.map(([x0, w], k) => (
        <rect key={k} x={x + x0 * P} y={y + (2 + k) * P} width={w * P} height={P} fill={k < 3 ? '#9ae0ff' : '#5ab0e0'} />
      ))}
      <rect x={x + 5 * P} y={y + 2 * P} width={P} height={P} fill="#ffffff" />
      {[3, 4, 5, 6, 7, 8].map((i) => (
        <rect key={`l${i}`} x={x + i * P} y={y + (c === 'p' ? 11 - i : i) * P} width={P} height={P} fill="#ffffff" />
      ))}
    </g>
  );
}

/** O sol, em pixels; no eclipse, com a lua comendo um pedaço. */
function SolPixel({ eclipse, t }: { eclipse: boolean; t: number }) {
  const r = Math.floor(t * 3) % 2;
  return (
    <svg viewBox="0 0 16 16" className="h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      <g fill="#ffd040">
        <rect x="7" y={r ? -1 : 0} width="2" height="3" />
        <rect x="7" y={r ? 14 : 13} width="2" height="3" />
        <rect x={r ? -1 : 0} y="7" width="3" height="2" />
        <rect x={r ? 14 : 13} y="7" width="3" height="2" />
        <rect x="2" y="2" width="2" height="2" />
        <rect x="12" y="2" width="2" height="2" />
        <rect x="2" y="12" width="2" height="2" />
        <rect x="12" y="12" width="2" height="2" />
      </g>
      <rect x="5" y="4" width="6" height="8" fill="#ffb020" />
      <rect x="4" y="5" width="8" height="6" fill="#ffb020" />
      <rect x="5" y="5" width="6" height="6" fill="#ffe08a" />
      <rect x="6" y="6" width="2" height="2" fill="#fff6c8" />
      {eclipse && (
        <g fill="#140c1c">
          <rect x="9" y="4" width="4" height="8" />
          <rect x="8" y="5" width="6" height="6" />
        </g>
      )}
    </svg>
  );
}

/**
 * A boca da forja (o alvo do nível 1): um forno de tijolos com a chaminé. Apagada, a boca é preta
 * e fria; acesa, o fogo sobe em pixels e a boca brilha.
 */
function ForjaPixel({ acesa, t }: { acesa: boolean; t: number }) {
  const f = Math.floor(t * 6) % 2;
  return (
    <svg viewBox="0 0 12 12" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {/* a chaminé */}
      <rect x="4" y="0" width="4" height="2" fill="#4a3428" />
      <rect x="4" y="0" width="4" height="1" fill="#6a4a38" />
      {acesa && <rect x={f ? 5 : 6} y="-1" width="1" height="1" fill="#ffb020" />}
      {/* o forno de tijolos */}
      <rect x="1" y="2" width="10" height="10" fill="#2a1a12" />
      <rect x="2" y="2" width="8" height="9" fill="#8a4a2a" />
      {[
        [2, 4, 3],
        [6, 4, 4],
        [2, 9, 2],
        [8, 9, 2],
      ].map(([x, y, w]) => (
        <rect key={`${x}${y}`} x={x} y={y} width={w} height="1" fill="#6a3418" />
      ))}
      <rect x="2" y="2" width="8" height="1" fill="#b86a3a" />
      {/* a boca em arco */}
      <rect x="4" y="5" width="4" height="6" fill={acesa ? '#ff8a2a' : '#0a0606'} />
      <rect x="3" y="6" width="6" height="5" fill={acesa ? '#ff8a2a' : '#0a0606'} />
      {acesa ? (
        <>
          <rect x="3" y="9" width="6" height="2" fill="#ffd040" />
          <rect x={f ? 4 : 5} y="7" width="1" height="2" fill="#ffd040" />
          <rect x={f ? 6 : 7} y="6" width="1" height="3" fill="#ffd040" />
          <rect x="5" y="9" width="2" height="1" fill="#fff6c8" />
          <rect x={f ? 5 : 4} y={f ? 6 : 7} width="1" height="1" fill="#fff6c8" />
        </>
      ) : (
        <>
          <rect x="3" y="10" width="6" height="1" fill="#2a2420" />
          <rect x="4" y="10" width="1" height="1" fill="#4a3a30" />
          <rect x="7" y="10" width="1" height="1" fill="#4a3a30" />
        </>
      )}
      <rect x="1" y="11" width="10" height="1" fill="#1a100a" />
    </svg>
  );
}

/** "O giro não volta": um solzinho apagado com um risco em pixels (vai nos botões de desfazer). */
function SolGasto() {
  return (
    <svg viewBox="0 0 8 8" className="w-3.5 sm:w-4" shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="2" width="4" height="4" fill="#6a5a3a" />
      <rect x="3" y="0" width="2" height="1" fill="#6a5a3a" />
      <rect x="3" y="7" width="2" height="1" fill="#6a5a3a" />
      <rect x="0" y="3" width="1" height="2" fill="#6a5a3a" />
      <rect x="7" y="3" width="1" height="2" fill="#6a5a3a" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <rect key={k} x={k} y={k} width="1" height="1" fill="#ff5a4a" />
      ))}
    </svg>
  );
}

/** Arco em degraus (o mesmo jeito do cenário): meia-lua de raio r em (cx, y) e a base reta abaixo. */
function arcoPx(cx: number, y: number, r: number, base: number, cor: string, chave: string) {
  const out: JSX.Element[] = [];
  for (let dy = 0; dy < r; dy += 2) {
    const h = Math.min(2, r - dy);
    const meio = Math.round(Math.sqrt(Math.max(0, r * r - (r - dy - h / 2) ** 2)));
    if (meio > 0) out.push(<rect key={`${chave}${dy}`} x={cx - meio} y={y + dy} width={meio * 2} height={h} fill={cor} />);
  }
  if (base > 0) out.push(<rect key={`${chave}b`} x={cx - r} y={y + r} width={r * 2} height={base} fill={cor} />);
  return out;
}

/**
 * A forja APAGADA, por cima do cenário 'ludus-forja' (mesmo desenho de 320 x 180): a boca do forno
 * preta com cinza fria, a barra da bigorna de ferro frio, o ar um pouco mais escuro. O fogo, as
 * brasas, as faíscas, o brilho e o vapor do cenário somem enquanto este desenho estiver no Palco
 * (a regra :has só vale com ele lá; os outros cenários não mudam).
 */
const FORJA_FRIA_CSS =
  '.palco-historia:has(> .forja-fria) :is(.c2-brasa,.c2-chama,.c2-faisca-1,.c2-faisca-2,.c2-faisca-3,.c2-pulsar,.c2-vapor){visibility:hidden}' +
  '.palco-historia:has(> .forja-fria) .c2-fole{animation:none}';
function ForjaFriaCenario() {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" className="forja-fria pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <style>{FORJA_FRIA_CSS}</style>
      {/* o ar frio da manhã antes do fogo */}
      <rect x="0" y="0" width="320" height="180" fill="#0a1020" opacity="0.22" />
      {/* a pedra acima da boca, sem o reflexo do fogo */}
      <rect x="32" y="92" width="36" height="2" fill="#5a4846" />
      {/* a boca do forno: preta e fria */}
      {arcoPx(50, 94, 18, 24, '#0c0908', 'a')}
      {arcoPx(50, 100, 14, 22, '#14100e', 'b')}
      {/* a grelha e a cinza fria no fundo, com carvão apagado */}
      <rect x="34" y="126" width="32" height="1" fill="#2a2420" />
      <rect x="36" y="129" width="28" height="7" fill="#3a3430" />
      <rect x="38" y="128" width="24" height="2" fill="#4a4440" />
      <rect x="42" y="127" width="14" height="1" fill="#5a524c" />
      {[
        [39, 130],
        [46, 129],
        [52, 131],
        [58, 129],
        [43, 133],
        [55, 133],
      ].map(([x, y]) => (
        <rect key={`c${x}`} x={x} y={y} width="3" height="2" fill="#1c1816" />
      ))}
      <rect x="47" y="129" width="1" height="1" fill="#6a625a" />
      <rect x="60" y="130" width="1" height="1" fill="#6a625a" />
      {/* teia no canto da boca: faz tempo que ninguém acende */}
      <rect x="37" y="104" width="1" height="5" fill="#3a3634" />
      <rect x="37" y="104" width="5" height="1" fill="#3a3634" />
      <rect x="38" y="107" width="1" height="1" fill="#3a3634" />
      <rect x="39" y="106" width="1" height="1" fill="#3a3634" />
      <rect x="40" y="105" width="1" height="1" fill="#3a3634" />
      {/* a barra na bigorna: ferro frio */}
      <rect x="124" y="120" width="16" height="2" fill="#4a4a56" />
      <rect x="124" y="120" width="16" height="1" fill="#6a6a78" />
    </svg>
  );
}

/** A forja RUGINDO de volta (o fim do nível 1): o fogo sobe da boca, alto, e o brilho toma a sala. */
function ForjaRugindo({ k }: { k: number }) {
  // k: segundos desde que acendeu
  const sobe = Math.min(1, k / 0.6);
  const f = Math.floor(k * 10) % 2;
  const brilho = Math.max(0, 0.45 - k * 0.35);
  const lingua = (x: number, larg: number, alt: number, cor: string, d: number) => {
    // a língua de fogo em degraus: larga embaixo, afinando para cima (sem bloco reto)
    const h = Math.round(alt * sobe * (f === d ? 1 : 0.85));
    const degraus = [1, 0.7, 0.4];
    return (
      <g key={`${x}${cor}`}>
        {degraus.map((q, i) => {
          const w = Math.max(2, Math.round(larg * q));
          const hh = Math.round(h * (1 - i * 0.3));
          return <rect key={i} x={x + Math.round((larg - w) / 2) + (i === 2 ? (f === d ? 1 : -1) : 0)} y={134 - hh} width={w} height={hh} fill={cor} />;
        })}
      </g>
    );
  };
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" className="pointer-events-none absolute inset-0 z-[6] h-full w-full" aria-hidden>
      <rect x="0" y="0" width="320" height="180" fill="#ff9a3a" opacity={brilho} />
      {/* luz quente no chão e nas paredes */}
      {/* em degraus que encolhem em volta da boca (sem uma borda reta forte cortando a cena) */}
      {[
        [0, 138, 118, 42],
        [0, 141, 96, 39],
        [8, 144, 76, 36],
        [18, 147, 56, 33],
      ].map(([x, y, w, hh], i) => (
        <rect key={`c${i}`} x={x} y={y} width={w} height={hh} fill="#ff8a2a" opacity={0.035 * sobe} />
      ))}
      {[
        [14, 62, 72, 74],
        [20, 74, 60, 62],
        [26, 86, 48, 50],
      ].map(([x, y, w, hh], i) => (
        <rect key={`p${i}`} x={x} y={y} width={w} height={hh} fill="#ff7a1a" opacity={0.03 * sobe} />
      ))}
      {lingua(34, 32, 30, '#b8201a', 0)}
      {lingua(36, 28, 38, '#e0401a', 1)}
      {lingua(39, 9, 46, '#ff7a2a', 0)}
      {lingua(52, 10, 42, '#ff7a2a', 1)}
      {lingua(42, 6, 34, '#ffc04a', 1)}
      {lingua(54, 6, 30, '#ffc04a', 0)}
      {lingua(46, 6, 18, '#fff0b0', 0)}
      {/* linguinhas soltas nas pontas, piscando (o fogo dança) */}
      {lingua(31, 5, 22, '#e0401a', 1)}
      {lingua(63, 5, 20, '#e0401a', 0)}
      {lingua(48, 4, 50, '#ff9a3a', 1)}
      {/* faíscas saindo da boca */}
      {Array.from({ length: 10 }, (_, i) => {
        const fase = (k * 1.4 + i * 0.13) % 1;
        return <rect key={`s${i}`} x={38 + ((i * 7) % 24) + Math.round(Math.sin(i + k * 3) * 3)} y={Math.round(110 - fase * 80)} width="2" height="2" fill={i % 2 ? '#ffd060' : '#ff8a2a'} opacity={sobe * (1 - fase)} />;
      })}
    </svg>
  );
}

/** Como o espelho trata a luz, em desenho: inclinado vira, deitado deixa passar, de frente para. */
function RegraLuz({ c, peca }: { c: '/' | '-' | '|'; peca: Peca }) {
  const faixa = (x: number, y: number, w: number, h: number) => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#c86a10" />
      <rect x={x + (h > w ? P : 0)} y={y + (w > h ? P : 0)} width={h > w ? w - 2 * P : w} height={w > h ? h - 2 * P : h} fill="#ffc040" />
    </g>
  );
  const fim = c === '|';
  return (
    <svg viewBox="0 0 3 1.5" className="w-[4.2rem] sm:w-[4.5rem] lg:w-[8.4rem]" shapeRendering="crispEdges" aria-hidden>
      {[0, 1, 2].map((x) => (
        <rect key={x} x={x + P} y={0.5 + P} width={1 - 2 * P} height={1 - 2 * P} fill={x === 2 && fim ? '#1e1610' : '#3a2e24'} />
      ))}
      {c === '/' && (
        <>
          {faixa(0, 1 - 2 * P, 1.5, 4 * P)}
          {faixa(1.5 - 2 * P, 0, 4 * P, 1)}
          <rect x={1.5 - P} y={0} width={2 * P} height={2 * P} fill="#fff6c8" />
        </>
      )}
      {c === '-' && (
        <>
          {faixa(0, 1 - 2 * P, 3, 4 * P)}
          <rect x={3 - 2 * P} y={1 - P} width={2 * P} height={2 * P} fill="#fff6c8" />
        </>
      )}
      {fim && faixa(0, 1 - 2 * P, 1.5 - 2 * P, 4 * P)}
      <Espelho x={1} y={0.5} c={c} peca={peca} />
      {fim && (
        <g>
          <rect x={2 + 3 * P} y={1 - P} width={2 * P} height={2 * P} fill="#4a3a30" />
          <rect x={2 + 7 * P} y={1 - P} width={2 * P} height={2 * P} fill="#4a3a30" />
        </g>
      )}
    </svg>
  );
}

/** O botão de tentar de novo só vale depois de um instante (a tecla que estava apertada, solta, não clica nele). */
function useCarencia(ativo: boolean) {
  const pronto = useRef(false);
  useEffect(() => {
    pronto.current = false;
    if (!ativo) return;
    const id = window.setTimeout(() => (pronto.current = true), 400);
    return () => window.clearTimeout(id);
  }, [ativo]);
  return pronto;
}

/** Um desenho pequeno da legenda (as regras sem texto). */
function Mini({ children, rotulo }: { children: ReactNode; rotulo: string }) {
  return (
    <span className="flex items-center gap-1 bg-black/70 px-1 py-0.5" role="img" aria-label={rotulo}>
      {children}
    </span>
  );
}

/** O que deu errado, desenhado: os giros (sóis) todos gastos e o alvo ainda apagado. */
function DicaGiros({ limite, sobra, falta, nivel, t }: { limite: number; sobra: number; falta: number; nivel: number; t: number }) {
  // sobraram giros, mas não bastam: os sóis que sobraram e, em vermelho, os que faltariam
  const naoChegam = sobra > 0 && falta > sobra;
  const n = naoChegam ? Math.min(12, falta) : Math.min(limite, 12);
  return (
    <div className="flex flex-col items-center gap-[6%] rounded border-[3px] border-[#5a3a1a] bg-[#2a2018] p-[4%]">
      <div className="flex flex-wrap items-center justify-center gap-[3%]">
        {Array.from({ length: n }, (_, k) =>
          naoChegam && k >= sobra ? (
            <span key={k} className="w-[9%] min-w-4 border-2 border-dashed border-[#ff5a4a] bg-[#ff5a4a]/15" style={{ aspectRatio: '1' }} />
          ) : (
            <span key={k} className={`w-[9%] min-w-4 ${k < sobra ? '' : 'opacity-30 grayscale'}`}>
              <Icone nome="sol" className="w-full" />
            </span>
          ),
        )}
      </div>
      <div className="w-[34%]" style={{ aspectRatio: '1' }}>
        {nivel === 1 ? <ForjaPixel acesa={false} t={t} /> : <Icone nome={ALVO[nivel] ?? 'estrela'} className="w-full opacity-40 grayscale" />}
      </div>
    </div>
  );
}

export function FeixeSol({ lugar, antes, depois, nivel = 1, titulo, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; nivel?: number; titulo?: string; onFim: () => void }) {
  const total = (FASES[nivel] ?? FASES[1]!).length;
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [n, setN] = useState(0);
  const [fase, setFase] = useState<Montada>(() => montarFase(nivel, 0, Math.random() * 1e9));
  const [grade, setGrade] = useState(fase.grade);
  const [historia, setHistoria] = useState<string[][]>([]);
  const [toques, setToques] = useState(0);
  const [acendeu, setAcendeu] = useState(false);
  /** o momento (em t) em que a última luz acendeu: a forja ruge e a fase some antes do fim */
  const [rugiu, setRugiu] = useState<number | null>(null);
  const [t, setT] = useState(0);
  /** o espelho que acabou de girar (desenhado no meio do giro por ~80 ms) */
  const [girando, setGirando] = useState<string | null>(null);
  const toqueTela = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  const podeDeNovo = useCarencia(etapa === 'perdeu');
  /** tela grande (iPad, desktop): a legenda cresce */
  const grande = typeof window !== 'undefined' && !!window.matchMedia?.('(min-width: 1024px)').matches;

  /** o mínimo de toques de cada fase jogada (a fase 2 nunca sai mais curta que a 1 que você jogou) */
  const minimos = useRef<number[]>([fase.minimo]);
  const comecar = (idx: number) => {
    const m = montarFase(nivel, idx, Math.random() * 1e9, idx > 0 ? minimos.current[idx - 1] : undefined);
    minimos.current[idx] = m.minimo;
    setN(idx);
    setFase(m);
    setGrade(m.grade);
    setHistoria([]);
    setToques(0);
    setAcendeu(false);
  };

  // o brilho andando na luz (e o sol piscando)
  useEffect(() => {
    if (etapa !== 'jogo') return;
    const id = window.setInterval(() => setT((x) => x + 0.1), 100);
    return () => window.clearInterval(id);
  }, [etapa]);

  const h = grade.length;
  const w = grade[0]!.length;
  // a borda só existe do lado onde há uma fonte de luz (sobra mais tela para as casas)
  const oe = fase.fontes.some((f) => f.x < 0) ? 1 : 0;
  const od = fase.fontes.some((f) => f.x >= w) ? 1 : 0;
  const oc = fase.fontes.some((f) => f.y < 0) ? 1 : 0;
  const ob = fase.fontes.some((f) => f.y >= h) ? 1 : 0;
  const W = w + oe + od;
  const Hh = h + oc + ob;
  const trajeto = useMemo(() => tracar(grade, fase.fontes), [grade, fase]);
  const tudo = trajeto.acesos.size === trajeto.alvos;
  const sobra = fase.limite - toques;
  const todas = fase.grade.join('');
  const temFixo = /[fg]/.test(todas);
  const temCristal = /[pq]/.test(todas);
  const falta = useMemo(() => faltaNoMinimo([grade, ...historia], fase.sols), [grade, historia, fase]);
  const forjaDoCenario = nivel === 1 && lugar === 'ludus-forja';
  const forjaFria = forjaDoCenario && etapa !== 'fim' && rugiu === null;

  useEffect(() => {
    if (!tudo || acendeu || etapa !== 'jogo') return;
    setAcendeu(true);
    tocar('fanfarra');
    const ultima = n + 1 >= total;
    if (!ultima || !forjaDoCenario) {
      const id = window.setTimeout(() => (ultima ? setEtapa('fim') : comecar(n + 1)), 1700);
      return () => window.clearTimeout(id);
    }
    // a última luz: o banner, e então a forja ruge de verdade (o tabuleiro some) antes da conversa
    const ids = [
      window.setTimeout(() => {
        setRugiu(-1);
        tocar('onda');
      }, 700),
      window.setTimeout(() => tocar('vitoria'), 1000),
      window.setTimeout(() => setEtapa('fim'), 2400),
    ];
    return () => ids.forEach((i) => window.clearTimeout(i));
  }, [tudo, etapa]);
  // marca em t o começo do rugido (para animar o fogo subindo)
  useEffect(() => {
    if (rugiu === -1) setRugiu(t);
  }, [rugiu, t]);

  // os giros acabaram (ou os que sobram já não chegam lá, nem desfazendo) e não acendeu: o sol passou
  useEffect(() => {
    if (tudo || acendeu || falta <= sobra || etapa !== 'jogo') return;
    const id = window.setTimeout(() => {
      tocar('derrota');
      setEtapa('perdeu');
    }, 800);
    return () => window.clearTimeout(id);
  }, [sobra, falta, tudo, etapa, acendeu]);

  const toque = (x: number, y: number) => {
    // sem giros, ou com os que sobram já sem chegar lá (a tela de derrota vem já): não gira mais
    if (acendeu || sobra <= 0 || falta > sobra) return;
    desbloquear();
    const nova = girar(grade, x, y);
    const antesAcesos = trajeto.acesos.size;
    const depoisAcesos = tracar(nova, fase.fontes).acesos.size;
    setHistoria((hs) => [...hs, grade]);
    setGrade(nova);
    setToques((v) => v + 1);
    setGirando(`${x},${y}`);
    tocar(depoisAcesos > antesAcesos ? 'selecionar' : 'escudoMetal');
  };
  useEffect(() => {
    if (!girando) return;
    const id = window.setTimeout(() => setGirando(null), 80);
    return () => window.clearTimeout(id);
  }, [girando, grade]);
  const desfazer = () => {
    if (acendeu || !historia.length || falta > sobra) return;
    setGirando(null);
    setGrade(historia[historia.length - 1]!);
    setHistoria((hs) => hs.slice(0, -1));
    tocar('clique');
  };
  const pos = (x: number, y: number) => ({ left: `${((x + oe) / W) * 100}%`, top: `${((y + oc) / Hh) * 100}%`, width: `${100 / W}%`, height: `${100 / Hh}%` });
  const icoAlvo = ALVO[nivel] ?? 'estrela';
  const jogando = etapa === 'jogo';
  const comHud = jogando && rugiu === null;

  return (
    <div className="flex flex-col gap-2">
      {comHud && (
        // na hora do ACENDEU! o placar some (o letreiro fica sozinho no alto, sem caixa sobre caixa)
        <div className={`flex items-center justify-between gap-3 ${acendeu ? 'invisible' : ''}`}>
          <p className="min-w-0 shrink-0 whitespace-nowrap font-pixel text-[9px] text-[#ffe08a] sm:text-[10px] lg:text-sm" title={titulo}>
            {fase.nome} - {n + 1}/{total}
          </p>
          {/* os giros que sobram: um solzinho por giro */}
          {fase.limite <= 12 ? (
            <span className="inline-flex shrink items-center justify-end gap-0.5 overflow-hidden" aria-label={`Giros: sobram ${Math.max(0, sobra)} de ${fase.limite}`}>
              {Array.from({ length: fase.limite }, (_, k) => (
                <span key={k} className={`shrink-0 ${k < sobra ? '' : 'opacity-20 grayscale'}`}>
                  <Icone nome="sol" className="inline-block w-4 align-middle sm:w-5 lg:w-7" />
                </span>
              ))}
            </span>
          ) : (
            // muitos giros: um sol só e o número (a fileira não cabe no celular)
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap" aria-label={`Giros: sobram ${Math.max(0, sobra)} de ${fase.limite}`}>
              <Icone nome="sol" className={`inline-block w-5 align-middle sm:w-6 lg:w-8 ${sobra > 0 ? '' : 'opacity-30 grayscale'}`} />
              <span className="font-pixel text-xs text-[#ffe08a] sm:text-sm lg:text-xl">
                {Math.max(0, sobra)}
                <span className="text-[9px] text-white/60 sm:text-[10px] lg:text-sm"> /{fase.limite}</span>
              </span>
            </span>
          )}
        </div>
      )}
      <Palco lugar={lugar}>
        {forjaFria && <ForjaFriaCenario />}
        {jogando && rugiu !== null && rugiu >= 0 && <ForjaRugindo k={t - rugiu} />}
        {jogando && rugiu !== null && (
          <div className="pointer-events-none absolute inset-x-0 top-[12%] z-[7] flex justify-center">
            <span className="flex items-center gap-3 bg-black/85 px-4 py-2 font-pixel text-base text-[#ffe08a] sm:text-2xl lg:px-6 lg:py-3 lg:text-3xl">
              <span className="block w-10 sm:w-14 lg:w-20" style={{ aspectRatio: '1' }}>
                <ForjaPixel acesa t={t} />
              </span>
              A FORJA ACENDEU!
            </span>
          </div>
        )}
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(jogando || etapa === 'perdeu') && (
          <div
            className={`absolute inset-0 z-[5] flex items-center bg-[#120c08]/85 transition-opacity duration-500 ${rugiu !== null ? 'pointer-events-none opacity-0' : ''}`}
            style={{ containerType: 'size', padding: toqueTela ? `2.6rem ${grande ? '9.6rem' : '6.8rem'} 0.5rem` : `0.6rem ${grande ? '9.6rem' : '5.5rem'} 0.6rem` }}
          >
            <div className="relative mx-auto" style={{ width: `min(100cqw, ${(W / Hh) * 100}cqh)`, aspectRatio: `${W} / ${Hh}` }}>
              <svg viewBox={`${-oe} ${-oc} ${W} ${Hh}`} className="absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden>
                {/* o chão de pedra */}
                {grade.map((l, y) =>
                  [...l].map((_, x) => (
                    <g key={`${x}-${y}`}>
                      <rect x={x} y={y} width={1} height={1} fill="#241a12" />
                      <rect x={x + P} y={y + P} width={1 - 2 * P} height={1 - 2 * P} fill={(x + y) % 2 ? '#3a2e24' : '#43362a'} />
                      <rect x={x + P} y={y + P} width={1 - 2 * P} height={P} fill={(x + y) % 2 ? '#463828' : '#504030'} />
                    </g>
                  )),
                )}
                {/* a luz: faixas retas (largura e miolo), com brilhos andando */}
                {trajeto.segmentos.map(([x1, y1, x2, y2], k) => {
                  const hz = y1 === y2;
                  const x = Math.min(x1, x2);
                  const y = Math.min(y1, y2);
                  const comp = Math.abs(hz ? x2 - x1 : y2 - y1);
                  const rect = (larg: number, cor: string, op: number) => (
                    <rect x={hz ? x : x - larg / 2} y={hz ? y - larg / 2 : y} width={hz ? comp : larg} height={hz ? larg : comp} fill={cor} opacity={op} />
                  );
                  const passos = Math.max(1, Math.floor(comp * 1.5));
                  const sentido = hz ? Math.sign(x2 - x1) : Math.sign(y2 - y1);
                  return (
                    <g key={k}>
                      {/* a luz em degraus: borda laranja, meio amarelo, miolo quase branco (sem brilho borrado) */}
                      {rect(6 * P, '#c86a10', 1)}
                      {rect(4 * P, '#ffc040', 1)}
                      {rect(2 * P, '#fff6c8', 1)}
                      {Array.from({ length: passos }, (_, i) => {
                        const q = (i + ((t * 3) % 1)) / passos;
                        const d = sentido > 0 ? q * comp : comp - q * comp;
                        const px = hz ? x + d : x;
                        const py = hz ? y : y + d;
                        return <rect key={i} x={px - 1.5 * P} y={py - 1.5 * P} width={3 * P} height={3 * P} fill="#ffffff" opacity={0.9} />;
                      })}
                    </g>
                  );
                })}
                {/* pedras, espelhos e cristais */}
                {grade.map((l, y) =>
                  [...l].map((c, x) => {
                    if (c === '#')
                      return (
                        <g key={`${x}-${y}`}>
                          <rect x={x + 1 * P} y={y + 2 * P} width={10 * P} height={9 * P} fill="#1a1a20" />
                          <rect x={x + 2 * P} y={y + 2 * P} width={8 * P} height={7 * P} fill="#6a6a72" />
                          <rect x={x + 3 * P} y={y + 3 * P} width={3 * P} height={2 * P} fill="#8a8a94" />
                          <rect x={x + 7 * P} y={y + 6 * P} width={2 * P} height={P} fill="#4a4a52" />
                        </g>
                      );
                    if (ehGiravel(c) || c === 'f' || c === 'g') return <Espelho key={`${x}-${y}`} x={x} y={y} c={c} meio={girando === `${x},${y}`} peca={pecaDe(nivel, x, y, c === 'f' || c === 'g')} />;
                    if (c === 'p' || c === 'q') return <Cristal key={`${x}-${y}`} x={x} y={y} c={c} />;
                    return null;
                  }),
                )}
              </svg>
              {/* o sol (de onde vem a luz) */}
              {fase.fontes.map((f, k) => (
                <div key={k} className="absolute flex items-center justify-center p-[2%]" style={pos(f.x, f.y)}>
                  <div className="w-[78%]" style={{ aspectRatio: '1' }}>
                    <SolPixel eclipse={nivel === 3} t={t} />
                  </div>
                </div>
              ))}
              {/* os alvos */}
              {grade.map((l, y) =>
                [...l].map((c, x) =>
                  c === 'A' ? (
                    <div key={`a${x}-${y}`} className="absolute flex items-center justify-center" style={pos(x, y)}>
                      {nivel === 1 ? (
                        <div className="relative h-[92%] w-[92%]">
                          <ForjaPixel acesa={trajeto.acesos.has(`${x},${y}`)} t={t} />
                        </div>
                      ) : (
                        <>
                          <span className={`absolute inset-[10%] ${trajeto.acesos.has(`${x},${y}`) ? 'border-[3px] border-[#ffe08a] bg-[#ffe08a]/35' : 'border-2 border-black/60 bg-black/40'}`} />
                          <Icone nome={icoAlvo} className={`relative w-[60%] ${trajeto.acesos.has(`${x},${y}`) ? 'respirar' : 'opacity-50 grayscale'}`} />
                        </>
                      )}
                    </div>
                  ) : null,
                ),
              )}
              {/* os toques nos espelhos que giram */}
              {jogando &&
                grade.map((l, y) =>
                  [...l].map((c, x) =>
                    ehGiravel(c) ? (
                      <button
                        key={`b${x}-${y}`}
                        type="button"
                        onClick={() => toque(x, y)}
                        aria-label={`Girar o espelho da coluna ${x + 1}, linha ${y + 1}`}
                        className="absolute outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a] active:bg-[#ffe08a]/20"
                        style={pos(x, y)}
                      />
                    ) : null,
                  ),
                )}
              {/* ACENDEU! na borda de cima do tabuleiro (não cobre o alvo aceso nem a luz) */}
              {acendeu && (
                <span className="pointer-events-none absolute left-1/2 top-0 z-[8] flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap border-2 border-[#ffe08a] bg-black/85 px-4 py-2 font-pixel text-sm text-[#ffe08a] sm:text-lg">
                  {nivel === 1 ? (
                    <span className="block w-8 sm:w-11" style={{ aspectRatio: '1' }}>
                      <ForjaPixel acesa t={t} />
                    </span>
                  ) : (
                    <Icone nome={icoAlvo} className="w-7 sm:w-9" />
                  )}
                  ACENDEU!
                  {toques <= fase.minimo && <Icone nome="trofeu" className="w-7 sm:w-9" />}
                </span>
              )}
            </div>
            {/* os alvos acesos e as regras, em desenhos, só das peças que estão no tabuleiro */}
            <div className="absolute bottom-2 left-2 flex flex-col items-start gap-1" style={{ maxWidth: grande ? '9.4rem' : toqueTela ? '6.6rem' : '7.4rem' }}>
              <Mini rotulo={`${trajeto.acesos.size} de ${trajeto.alvos} acesos`}>
                {Array.from({ length: trajeto.alvos }, (_, k) =>
                  nivel === 1 ? (
                    <span key={k} className="block w-6 sm:w-7 lg:w-11" style={{ aspectRatio: '1' }}>
                      <ForjaPixel acesa={k < trajeto.acesos.size} t={t} />
                    </span>
                  ) : (
                    <Icone key={k} nome={icoAlvo} className={`w-6 sm:w-7 lg:w-11 ${k < trajeto.acesos.size ? '' : 'opacity-40 grayscale'}`} />
                  ),
                )}
              </Mini>
              <Mini rotulo="Toque no espelho para girar">
                <Icone nome="mao" className="w-6 sm:w-7 lg:w-11" />
                <svg viewBox="0 0 1 1" className="w-7 sm:w-8 lg:w-14" aria-hidden>
                  <Espelho x={0} y={0} c="/" peca={nivel === 3 ? 'escudo' : 'bronze'} />
                </svg>
              </Mini>
              <span className="flex flex-col gap-0.5 bg-black/70 px-1 py-1" role="img" aria-label="Inclinado, o espelho vira a luz; deitado, deixa passar; de frente, para a luz">
                {(['/', '-', '|'] as const).map((c) => (
                  <RegraLuz key={c} c={c} peca={nivel === 3 ? 'escudo' : 'bronze'} />
                ))}
              </span>
              {temFixo && (
                <Mini rotulo="Espelho parafusado: não gira">
                  <svg viewBox="0 0 1 1" className="w-7 sm:w-8 lg:w-14" aria-hidden>
                    <Espelho x={0} y={0} c="g" peca="fixo" />
                  </svg>
                  <Icone nome="cadeado" className="w-6 sm:w-7 lg:w-11" />
                </Mini>
              )}
              {temCristal && (
                <Mini rotulo="Cristal: divide a luz em duas">
                  <svg viewBox="0 0 24 16" className="w-12 sm:w-14 lg:w-24" shapeRendering="crispEdges" aria-hidden>
                    <rect x="0" y="11" width="24" height="2" fill="#ffe08a" />
                    <rect x="7" y="0" width="2" height="12" fill="#ffe08a" />
                    <rect x="6" y="9" width="4" height="6" fill="#5ab0e0" />
                    <rect x="5" y="10" width="6" height="4" fill="#9ae0ff" />
                  </svg>
                </Mini>
              )}
            </div>
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[3%] bg-[#0c0806] p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a] sm:text-2xl">{nivel === 3 ? 'O SOL SUMIU!' : sobra > 0 ? 'OS GIROS NÃO CHEGAM!' : 'OS GIROS ACABARAM!'}</p>
                <div style={{ width: 'min(40%, 26rem)' }} aria-hidden>
                  <DicaGiros limite={fase.limite} sobra={Math.max(0, sobra)} falta={falta} nivel={nivel} t={t} />
                </div>
                <p className="font-pixel text-[10px] text-white/85 sm:text-base">PLANEJE ANTES DE GIRAR</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    if (!podeDeNovo.current) return;
                    comecar(n);
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent sm:px-8 sm:py-4 sm:text-base"
                >
                  TENTAR DE NOVO
                </button>
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {comHud && (
        <div className={toqueTela ? 'flex flex-col items-end gap-1.5' : 'flex justify-end gap-2'}>
          <button
            type="button"
            onClick={desfazer}
            disabled={!historia.length}
            className="controle-toque flex min-h-[3.2rem] min-w-[5.6rem] flex-col items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/60 px-2 py-1 disabled:opacity-40 lg:min-h-[4.2rem] lg:min-w-[7.4rem]"
            aria-label="Desfazer o último giro (o giro gasto não volta)"
          >
            <span className="flex items-center gap-1.5">
              <Icone nome="voltar" className="w-6" />
              <SolGasto />
            </span>
            <span className="font-pixel text-[9px] text-[#f4e2b4] sm:text-[10px] lg:text-xs">DESFAZER</span>
          </button>
        </div>
      )}
    </div>
  );
}
