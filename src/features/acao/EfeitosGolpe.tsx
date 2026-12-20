import type { CSSProperties } from 'react';
import type { Momento, Quem } from '@/game/acao/golpes';

/**
 * MAIS DETALHE NOS GOLPES (29/11/2026, o Lucas: "quero tudo mais detalhado, os ataques, os golpes, tudo").
 * - O RASTRO de cada golpe tem o jeito da arma de cada gladiador:
 *   Cassius corta com o gládio (meia-lua dourada, com faíscas na ponta) e bate com o escudo (onda em forma de
 *   escudo); Octavius varre com o tridente (três riscos paralelos, as três pontas) e Helios fura com a lança de luz
 *   (um feixe reto, com estrelinhas). O rastro "desenha" junto com o golpe (começa fino e abre).
 * - O ACERTO: um clarão branco, faíscas que espirram para o lado do golpe, pedacinhos de engrenagem caindo (os
 *   inimigos são máquinas) e o risco do corte em cima do inimigo. Golpe forte = tudo maior e a tela pisca.
 * - A DEFESA PERFEITA: um anel dourado e estrelas.
 */

/** O rastro do golpe, por cima do gladiador. `k` vai de 0 (começo do golpe) a 1 (fim). */
export function RastroGolpe({ quem, momento, k, cor, alcance, ambos, avanco, dir, t }: { quem: Quem; momento: Momento; k: number; cor: string; alcance: number; ambos?: boolean; avanco?: boolean; dir: number; t: number }) {
  const abre = Math.min(1, k * 1.6);
  const some = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
  const forte = momento === 'forte' || momento === 'devolver' || momento === 'seq3';
  const largura = ambos ? 230 : 70 + alcance * 45;
  const estilo: CSSProperties = {
    top: ambos ? '5%' : '-4%',
    height: ambos ? '95%' : '100%',
    width: `${largura}%`,
    [ambos ? 'left' : dir > 0 ? 'left' : 'right']: ambos ? '-65%' : '45%',
    transform: dir < 0 && !ambos ? 'scaleX(-1)' : undefined,
    opacity: some,
  };
  const id = `g-${quem}-${momento}`;
  // O GIRO: um anel inteiro girando (Cassius: o gládio; Helios: o lampejo de luz; Octavius: a rasteira, rente ao chão)
  if (ambos || momento === 'giro') {
    const rasteira = quem === 'octavius';
    return (
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute" style={{ ...estilo, top: rasteira ? '55%' : estilo.top, height: rasteira ? '45%' : estilo.height }} aria-hidden>
        <defs>
          <radialGradient id={`${id}-luz`}>
            <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="0.6" stopColor={cor} stopOpacity="0.4" />
            <stop offset="1" stopColor={cor} stopOpacity="0" />
          </radialGradient>
        </defs>
        {quem === 'helios' && <circle cx="50" cy="55" r={20 + abre * 30} fill={`url(#${id}-luz)`} />}
        <ellipse cx="50" cy="55" rx={30 + abre * 18} ry={rasteira ? 30 : 14 + abre * 8} fill="none" stroke={cor} strokeWidth="9" opacity="0.45" strokeDasharray="70 25" style={{ transform: `rotate(${t * 900}deg)`, transformOrigin: '50px 55px' }} />
        <ellipse cx="50" cy="55" rx={30 + abre * 18} ry={rasteira ? 30 : 14 + abre * 8} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="50 45" style={{ transform: `rotate(${t * 900 + 40}deg)`, transformOrigin: '50px 55px' }} />
        {[0, 1, 2, 3, 4, 5].map((n) => {
          const a = t * 14 + n * 1.05;
          return <circle key={n} cx={50 + Math.cos(a) * (36 + abre * 10)} cy={55 + Math.sin(a) * 18} r="2.2" fill="#fff6c0" />;
        })}
      </svg>
    );
  }
  // HELIOS: a lança de luz (um feixe reto que estica, a ponta brilhando, estrelinhas saindo)
  if (quem === 'helios') {
    const ponta = 10 + abre * 85;
    return (
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute" style={estilo} aria-hidden>
        <defs>
          <linearGradient id={`${id}-feixe`} x1="0" x2="1">
            <stop offset="0" stopColor={cor} stopOpacity="0" />
            <stop offset="0.6" stopColor="#fff6c0" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
        </defs>
        <rect x="5" y={forte ? 40 : 44} width={ponta - 5} height={forte ? 14 : 8} rx="4" fill={`url(#${id}-feixe)`} />
        <rect x="5" y="46" width={ponta - 5} height="3" fill="#fff" />
        <polygon points={`${ponta},38 ${ponta + 10},47 ${ponta},56`} fill="#fff" />
        <circle cx={ponta} cy="47" r={forte ? 12 : 8} fill="#fff6c0" opacity="0.55" />
        {[0, 1, 2, 3].map((n) => (
          <path key={n} d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1 Z" fill="#fff6c0" transform={`translate(${ponta - 14 - n * 14} ${47 + Math.sin(t * 30 + n * 2) * 12}) scale(${0.9 - n * 0.15})`} />
        ))}
      </svg>
    );
  }
  // OCTAVIUS: o tridente (três riscos paralelos; na estocada eles saem retos, na varredura fazem uma curva)
  if (quem === 'octavius') {
    const reto = !!avanco || momento === 'devolver';
    return (
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute" style={estilo} aria-hidden>
        {[-9, 0, 9].map((dy, n) => (
          <g key={n}>
            {reto ? (
              <>
                <line x1="8" y1={47 + dy} x2={12 + abre * 80} y2={47 + dy} stroke={cor} strokeWidth="6" strokeLinecap="round" opacity="0.5" />
                <line x1="14" y1={47 + dy} x2={12 + abre * 80} y2={47 + dy} stroke="#e8f4ff" strokeWidth="2.4" strokeLinecap="round" />
                <polygon points={`${12 + abre * 80},${43 + dy} ${20 + abre * 80},${47 + dy} ${12 + abre * 80},${51 + dy}`} fill="#e8f4ff" />
              </>
            ) : (
              <>
                <path d={`M 6 ${22 + dy} Q 70 ${18 + dy} 96 ${62 + dy}`} fill="none" stroke={cor} strokeWidth="7" strokeLinecap="round" opacity="0.45" pathLength={100} strokeDasharray={`${abre * 100} 100`} />
                <path d={`M 6 ${22 + dy} Q 70 ${18 + dy} 96 ${62 + dy}`} fill="none" stroke="#e8f4ff" strokeWidth="2.2" strokeLinecap="round" pathLength={100} strokeDasharray={`${abre * 100} 100`} />
              </>
            )}
          </g>
        ))}
        {/* gotinhas de água (o pescador) */}
        {[0, 1, 2].map((n) => (
          <circle key={n} cx={30 + n * 20 + abre * 20} cy={30 + n * 12 + Math.sin(t * 20 + n) * 6} r="2.4" fill="#9fd8ff" opacity={0.8 * abre} />
        ))}
      </svg>
    );
  }
  // CASSIUS: o escudo (onda em forma de escudo que empurra) ou o gládio (meia-lua dourada)
  if (momento === 'forte' || momento === 'correndo') {
    return (
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute" style={estilo} aria-hidden>
        {[0, 1, 2].map((n) => {
          const x = 15 + abre * 55 + n * 9;
          return <path key={n} d={`M ${x} 20 Q ${x + 16} 22 ${x + 18} 50 Q ${x + 16} 78 ${x} 82`} fill="none" stroke={n === 0 ? '#fff' : cor} strokeWidth={n === 0 ? 5 : 3} opacity={(1 - n * 0.3) * some} strokeLinecap="round" />;
        })}
        {[0, 1, 2, 3, 4].map((n) => (
          <rect key={`p-${n}`} x={30 + abre * 50 + n * 3} y={20 + n * 14} width="5" height="3" fill="#f4e2b4" transform={`rotate(${t * 600 + n * 60} ${32 + abre * 50} ${21 + n * 14})`} opacity={abre} />
        ))}
      </svg>
    );
  }
  const grosso = forte ? 1.5 : 1;
  return (
    <svg viewBox="0 0 100 100" className="pointer-events-none absolute" style={estilo} aria-hidden>
      <defs>
        <linearGradient id={`${id}-lua`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={cor} stopOpacity="0" />
          <stop offset="0.5" stopColor="#f2c14e" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
      </defs>
      {/* a meia-lua cheia (a lâmina passando) */}
      <path d={`M 4 ${momento === 'seq2' ? 70 : 22} Q 75 ${momento === 'seq2' ? 80 : 12} 96 ${momento === 'seq2' ? 35 : 64} Q 70 ${momento === 'seq2' ? 62 : 32} 4 ${momento === 'seq2' ? 70 : 22} Z`} fill={`url(#${id}-lua)`} opacity={0.85 * abre} />
      <path d={`M 4 ${momento === 'seq2' ? 70 : 22} Q 75 ${momento === 'seq2' ? 80 : 12} 96 ${momento === 'seq2' ? 35 : 64}`} fill="none" stroke="#fff" strokeWidth={3.5 * grosso} strokeLinecap="round" pathLength={100} strokeDasharray={`${abre * 100} 100`} />
      {/* faíscas na ponta da lâmina */}
      {[0, 1, 2, 3].map((n) => (
        <line key={n} x1="92" y1={momento === 'seq2' ? 38 : 60} x2={92 + Math.cos(n * 1.4 + t * 9) * 8} y2={(momento === 'seq2' ? 38 : 60) + Math.sin(n * 1.4 + t * 9) * 8} stroke="#fff6c0" strokeWidth="1.8" opacity={abre} />
      ))}
    </svg>
  );
}

/** O ACERTO: clarão, faíscas para o lado do golpe, pedacinhos de engrenagem e o risco do corte. */
export function FaiscasAcerto({ x, y, idade, dano, lado, cor }: { x: string; y: string; idade: number; dano: number; lado: number; cor: string }) {
  const k = idade / 0.45;
  if (k < 0 || k > 1) return null;
  const forte = dano >= 12;
  const tam = forte ? 1.5 : 1;
  return (
    <span className="pointer-events-none absolute z-[32] block" style={{ left: x, bottom: y, width: 0, height: 0 }} aria-hidden>
      {/* o clarão (só no começo) */}
      {k < 0.35 && <span className="absolute block aspect-square -translate-x-1/2 translate-y-1/2 rounded-full" style={{ width: `${(5 + k * 10) * tam}vmin`, background: 'radial-gradient(circle, #fff 0 25%, #fff6c0aa 45%, transparent 70%)', opacity: 1 - k * 2.5 }} />}
      {/* a estrela do impacto */}
      {k < 0.3 && (
        <svg viewBox="-10 -10 20 20" className="absolute block -translate-x-1/2 translate-y-1/2" style={{ width: `${7 * tam}vmin`, rotate: `${lado * 15}deg` }}>
          <path d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2 Z" fill="#fff" />
          <path d="M0 -6 L1 -1 L6 0 L1 1 L0 6 L-1 1 L-6 0 L-1 -1 Z" fill={cor} />
        </svg>
      )}
      {/* as faíscas: espirram para o lado do golpe */}
      {Array.from({ length: forte ? 10 : 7 }, (_, n) => {
        const ang = (lado > 0 ? 0 : Math.PI) + (n / (forte ? 9 : 6) - 0.5) * 2.2;
        const d = k * (5 + (n % 3) * 2.4) * tam;
        return <span key={n} className="absolute block h-[0.45vmin]" style={{ width: `${(2.4 - k * 1.8) * tam}vmin`, left: `${Math.cos(ang) * d}vmin`, bottom: `${Math.sin(ang) * d - k * k * 3}vmin`, rotate: `${-ang}rad`, background: n % 2 ? '#fff6c0' : '#ffb04a', opacity: 1 - k }} />;
      })}
      {/* (20/12/2026) as faíscas em PIXEL: quadradinhos que pulam em passos (sem borrão), caindo com o peso */}
      {Array.from({ length: forte ? 8 : 5 }, (_, n) => {
        const ang = (lado > 0 ? 0.15 : Math.PI - 0.15) + ((n * 0.61) % 1 - 0.5) * 2.6;
        const d = k * (4 + (n % 4) * 1.8) * tam;
        const px = (v: number) => Math.round(v / 0.6) * 0.6;
        return <span key={`px-${n}`} className="absolute block aspect-square" style={{ width: `${(n % 3 ? 0.8 : 1.2) * tam}vmin`, left: `${px(Math.cos(ang) * d)}vmin`, bottom: `${px(Math.sin(ang) * d + 2 * k - k * k * 6)}vmin`, background: n % 3 === 0 ? '#fff' : n % 2 ? cor : '#ffd04a', opacity: k > 0.75 ? (Math.floor(k * 20) % 2 ? 1 : 0) : 1 }} />;
      })}
      {/* os pedacinhos de máquina: saem voando e caem */}
      {Array.from({ length: forte ? 5 : 3 }, (_, n) => {
        const vx = lado * (2 + n * 1.3);
        const vy = 5 - n;
        return <span key={`e-${n}`} className="absolute block aspect-square w-[1vmin] rounded-[0.2vmin] border border-black" style={{ left: `${vx * k * 2}vmin`, bottom: `${(vy * k - 9 * k * k) * 2}vmin`, background: n % 2 ? '#b9c2dc' : '#8a6a3a', rotate: `${k * 720 * lado}deg`, opacity: 1 - k * 0.7 }} />;
      })}
      {/* o risco do corte, atravessado em cima do inimigo */}
      {k < 0.5 && <span className="absolute block h-[0.6vmin] -translate-x-1/2 rounded-full bg-white" style={{ width: `${(8 - k * 6) * tam}vmin`, rotate: `${lado * -30}deg`, boxShadow: `0 0 1vmin ${cor}`, opacity: 1 - k * 2 }} />}
    </span>
  );
}

/** A DEFESA PERFEITA: anel dourado que abre e estrelas em volta. */
export function BrilhoPerfeito({ x, y, idade }: { x: string; y: string; idade: number }) {
  const k = idade / 0.5;
  if (k < 0 || k > 1) return null;
  return (
    <span className="pointer-events-none absolute z-[32] block" style={{ left: x, bottom: y, width: 0, height: 0 }} aria-hidden>
      <span className="absolute block aspect-square -translate-x-1/2 translate-y-1/2 rounded-full border-[0.6vmin] border-[#f2c14e]" style={{ width: `${4 + k * 14}vmin`, opacity: 1 - k, boxShadow: '0 0 2vmin #f2c14e, inset 0 0 1vmin #fff6c0' }} />
      {Array.from({ length: 6 }, (_, n) => {
        const a = (n / 6) * Math.PI * 2 + k;
        return (
          <svg key={n} viewBox="-5 -5 10 10" className="absolute block w-[2.2vmin] -translate-x-1/2 translate-y-1/2" style={{ left: `${Math.cos(a) * k * 9}vmin`, bottom: `${Math.sin(a) * k * 9}vmin`, opacity: 1 - k }}>
            <path d="M0 -5 L1 -1 L5 0 L1 1 L0 5 L-1 1 L-5 0 L-1 -1 Z" fill="#fff6c0" />
          </svg>
        );
      })}
    </span>
  );
}

/**
 * A FAÍSCA NA DEFESA (20/12/2026): o golpe bateu no escudo (ou no espelho). Faíscas quadradinhas, em pixel,
 * espirram para frente e caem; na defesa perfeita são mais e maiores.
 */
export function FaiscaDefesa({ x, y, idade, lado, perfeita, cor = '#f2c14e' }: { x: string; y: string; idade: number; lado: number; perfeita?: boolean; cor?: string }) {
  const k = idade / 0.35;
  if (k < 0 || k > 1) return null;
  const n = perfeita ? 12 : 8;
  const tam = perfeita ? 1.7 : 1.3;
  return (
    <span className="pointer-events-none absolute z-[32] block" style={{ left: x, bottom: y, width: 0, height: 0 }} aria-hidden>
      {k < 0.3 && <span className="absolute block aspect-square -translate-x-1/2 translate-y-1/2" style={{ width: `${(4 + k * 10) * tam}vmin`, background: 'radial-gradient(circle, #fff 0 30%, #fff6c0aa 50%, transparent 72%)', opacity: 1 - k * 3.3 }} />}
      {Array.from({ length: n }, (_, i) => {
        const ang = (lado > 0 ? 0 : Math.PI) + ((i / (n - 1)) - 0.5) * 2.6 * lado;
        const d = k * (4 + (i % 3) * 2.4) * tam;
        const lado2 = i % 3 === 0 ? 1.1 : 0.8;
        return <span key={i} className="absolute block" style={{ width: `${lado2 * tam}vmin`, height: `${lado2 * tam}vmin`, left: `${Math.cos(ang) * d}vmin`, bottom: `${Math.sin(ang) * d - k * k * 4}vmin`, background: i % 2 ? '#fff6c0' : cor, boxShadow: `0 0 0.5vmin ${cor}`, opacity: 1 - k }} />;
      })}
    </span>
  );
}

/**
 * O PODER DO INIMIGO (20/12/2026, "os poderes quase não se mexem"): o PREPARO (telegraph) e o SOLTAR.
 * - Preparo (`k` de 0 a 1 até a hora): um anel em pixel no chão que fecha em volta dele, pontinhos subindo e, no
 *   finalzinho, o brilho de "vai agora" em cima da cabeça.
 * - Soltar (`k` de 0 a 1 logo depois): um anel que abre de uma vez e quadradinhos espirrando para a frente dele.
 * Tudo dentro da caixa do inimigo (as posições em % dele), para servir na luta de lado e na diagonal.
 */
export function PreparoInimigo({ k, cor, t }: { k: number; cor: string; t: number }) {
  const passo = Math.floor(t * 12);
  const anel = 150 - k * 70;
  return (
    <>
      <span className="pointer-events-none absolute left-1/2 block -translate-x-1/2 translate-y-1/2 rounded-[50%]" style={{ bottom: '0%', width: `${anel}%`, aspectRatio: '3 / 1', border: `0.5vmin dashed ${cor}`, opacity: 0.35 + k * 0.55, rotate: `${(passo % 4) * 6}deg`, zIndex: -1 }} />
      {Array.from({ length: 5 }, (_, n) => {
        const sobe = ((t * 1.6 + n * 0.21) % 1);
        return <span key={n} className="pointer-events-none absolute block aspect-square w-[7%] min-w-[2px]" style={{ left: `${12 + n * 19}%`, bottom: `${Math.round(sobe * 8) * 10}%`, background: n % 2 ? '#fff' : cor, opacity: (1 - sobe) * (0.3 + k * 0.7) }} />;
      })}
      {k > 0.82 && (
        <svg viewBox="-5 -5 10 10" className="pointer-events-none absolute left-1/2 block -translate-x-1/2" style={{ top: '-14%', width: `${26 + (passo % 2) * 8}%`, zIndex: 3 }} shapeRendering="crispEdges" aria-hidden>
          <rect x="-0.5" y="-5" width="1" height="10" fill="#fff" />
          <rect x="-5" y="-0.5" width="10" height="1" fill="#fff" />
          <rect x="-1.5" y="-1.5" width="3" height="3" fill={cor} />
        </svg>
      )}
    </>
  );
}

export function SoltaInimigo({ k, cor, dir }: { k: number; cor: string; dir: number }) {
  if (k <= 0 || k >= 1) return null;
  return (
    <>
      <span className="pointer-events-none absolute left-1/2 top-1/2 block aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ width: `${60 + k * 120}%`, border: `${(1 - k) * 1.2 + 0.2}vmin solid ${cor}`, opacity: 1 - k, zIndex: 4 }} />
      {k < 0.3 && <span className="pointer-events-none absolute left-1/2 top-1/2 block aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ width: '70%', background: `radial-gradient(circle, #fff 0 20%, ${cor}aa 45%, transparent 70%)`, opacity: 1 - k / 0.3, zIndex: 4 }} />}
      {Array.from({ length: 6 }, (_, n) => {
        const ang = (n / 5 - 0.5) * 1.8;
        const d = Math.round(k * 9) * 10;
        return <span key={n} className="pointer-events-none absolute block aspect-square w-[9%] min-w-[2px]" style={{ left: `${50 + dir * Math.cos(ang) * d}%`, top: `${45 + Math.sin(ang) * d * 0.6}%`, background: n % 2 ? '#fff' : cor, opacity: 1 - k, zIndex: 4 }} />;
      })}
    </>
  );
}
