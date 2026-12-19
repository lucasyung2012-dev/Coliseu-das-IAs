import { useEffect, useId, useRef } from 'react';
import { COR_ESTRELA, DEGRADE_L, ESTRELA, ESTRELA_ONDE, FUNDO_MARCA, L_CENTRO, L_MAO, NOME_MARCA } from '@/brand/ludios';
import { prefereMenosMovimento } from '@/ui/movimento';

/*
 * A VINHETA DA L. YUDIOS (19/12/2026, pedido do Lucas): o logo dele aparece antes da abertura,
 * como o logo do estúdio no começo dos jogos grandes.
 * - Primeira vez neste aparelho: versão longa (4 s), o L se desenha de cima até a ponta da onda,
 *   a estrela gira e o nome L. YUDIOS aparece. NÃO dá para pular.
 * - Nas próximas vezes: versão curta (1 s), o logo só acende e apaga. Um toque pula.
 * Depois some no preto e começa a abertura.
 */
const CHAVE_VISTA = 'ludios.vinheta.vista';
const LONGA = 4000;
const CURTA = 1000;

export function precisaVinheta(): boolean {
  return import.meta.env.MODE !== 'test';
}

function jaViu(): boolean {
  try {
    return localStorage.getItem(CHAVE_VISTA) === '1';
  } catch {
    return true;
  }
}

export default function VinhetaLudios({ onFim }: { onFim: () => void }) {
  const ids = useId().replace(/:/g, '');
  const raiz = useRef<SVGSVGElement>(null);
  const longa = useRef(!jaViu() && !prefereMenosMovimento());
  const anims = useRef<Animation[]>([]);
  const acabou = useRef(false);

  useEffect(() => {
    const svg = raiz.current;
    if (!svg) return;
    const q = (s: string) => svg.querySelector(`[data-v="${s}"]`) as SVGElement;
    const ease = 'cubic-bezier(.45,0,.2,1)';
    const a = (el: Element, kf: Keyframe[], duration: number, delay: number) => {
      if (typeof el.animate === 'function') anims.current.push(el.animate(kf, { duration, delay, fill: 'both', easing: ease }));
    };
    const fim = () => {
      if (acabou.current) return;
      acabou.current = true;
      onFim();
    };
    if (longa.current) {
      try {
        localStorage.setItem(CHAVE_VISTA, '1');
      } catch {
        /* sem armazenamento: mostra a longa de novo na próxima, tudo bem */
      }
      a(q('fundo'), [{ opacity: 0 }, { opacity: 1 }], 1400, 0);
      a(q('risco'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 1300, 350);
      a(q('sombra'), [{ opacity: 0 }, { opacity: 0.5 }, { opacity: 0.3 }], 900, 1400);
      a(q('estrela'), [{ opacity: 0, transform: 'scale(0) rotate(-90deg)' }, { opacity: 1, transform: 'scale(1.3) rotate(10deg)', offset: 0.7 }, { opacity: 1, transform: 'scale(1) rotate(0deg)' }], 550, 1550);
      a(q('nome'), [{ opacity: 0, letterSpacing: '0.9em' }, { opacity: 1, letterSpacing: '0.3em' }], 1000, 1900);
      a(q('preto'), [{ opacity: 0 }, { opacity: 1 }], 700, 3300);
    } else {
      a(q('fundo'), [{ opacity: 0 }, { opacity: 1 }], 300, 0);
      a(q('risco'), [{ strokeDashoffset: 0 }, { strokeDashoffset: 0 }], 1, 0);
      a(q('logo'), [{ opacity: 0 }, { opacity: 1 }], 300, 0);
      a(q('sombra'), [{ opacity: 0 }, { opacity: 0.3 }], 300, 0);
      a(q('estrela'), [{ opacity: 0 }, { opacity: 1 }], 300, 100);
      a(q('nome'), [{ opacity: 0, letterSpacing: '0.3em' }, { opacity: 1, letterSpacing: '0.3em' }], 300, 100);
      a(q('preto'), [{ opacity: 0 }, { opacity: 1 }], 300, 700);
    }
    const t = window.setTimeout(fim, longa.current ? LONGA : CURTA);
    return () => {
      window.clearTimeout(t);
      anims.current.forEach((x) => x.cancel());
      anims.current = [];
    };
  }, [onFim]);

  const pular = () => {
    if (longa.current || acabou.current) return; // a primeira vez não pula
    acabou.current = true;
    onFim();
  };

  const g = `vg${ids}`,
    b = `vb${ids}`,
    m = `vm${ids}`,
    f = `vf${ids}`;
  return (
    <div className="fixed inset-0 z-[110] bg-black" onClick={pular} onKeyDown={pular} role="presentation">
      <svg ref={raiz} viewBox="-100 -60 300 220" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-label={`Logo ${NOME_MARCA}`}>
        <defs>
          <radialGradient id={b} cx="50" cy="50" r="125" gradientUnits="userSpaceOnUse">
            {FUNDO_MARCA.map(([o, c]) => (
              <stop key={o} offset={o} stopColor={c} />
            ))}
          </radialGradient>
          <linearGradient id={g} gradientUnits="userSpaceOnUse" x1={DEGRADE_L.x1} y1={DEGRADE_L.y1} x2={DEGRADE_L.x2} y2={DEGRADE_L.y2}>
            {DEGRADE_L.paradas.map(([o, c]) => (
              <stop key={o} offset={o} stopColor={c} />
            ))}
          </linearGradient>
          <mask id={m} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
            <path data-v="risco" d={L_CENTRO} fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset="1" />
          </mask>
          <filter id={f} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <rect data-v="fundo" x="-100" y="-60" width="300" height="220" fill={`url(#${b})`} opacity="0" />
        <g transform="translate(0 -8)">
          <g data-v="logo">
            <path data-v="sombra" d={L_MAO} fill={`url(#${g})`} filter={`url(#${f})`} opacity="0" />
            <path d={L_MAO} fill={`url(#${g})`} mask={`url(#${m})`} />
          </g>
          <g transform={`translate(${ESTRELA_ONDE.x} ${ESTRELA_ONDE.y}) scale(${ESTRELA_ONDE.escala})`}>
            <path data-v="estrela" d={ESTRELA} fill={COR_ESTRELA} opacity="0" />
          </g>
          <text data-v="nome" x="52" y="100" textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize="9.5" fill="#f3eedf" opacity="0">
            {NOME_MARCA}
          </text>
        </g>
        <rect data-v="preto" x="-100" y="-60" width="300" height="220" fill="#000" opacity="0" pointerEvents="none" />
      </svg>
    </div>
  );
}
