/**
 * AS FORMAS DOS CHEFÕES FEITOS À MÃO (29/11/2026): o desenho de cada tiro e de cada coisa que despenca
 * (bola de canhão, pilum, corrente, moeda, faca, âncora, pedra...) e a cor de cada pilar e raio.
 */
export const FORMA_PILAR: Record<string, string> = {
  fogo: 'linear-gradient(#fff6c0, #ffb04a 30%, #ff5a1acc 70%, #c0283c00)',
  agua: 'linear-gradient(#ffffff, #8ad0ff 30%, #2a6aa0cc 70%, #1a3a6a00)',
  pedra: 'linear-gradient(#e8e0d0, #a89a84 30%, #6a5e4ccc 70%, #3a322800)',
  sombra: 'linear-gradient(#c8a0ff, #5a2a8a 30%, #1a0a2acc 70%, #0a041000)',
  luz: 'linear-gradient(#ffffff, #fff0a0 30%, #ffd04acc 70%, #c8962a00)',
  olho: 'linear-gradient(#ffffff, #ff8a8a 25%, #ff2a2acc 65%, #8a0a0a00)',
  tinta: 'linear-gradient(#a86ad8, #3a1a5a 40%, #0a0410cc 75%, #00000000)',
  moeda: 'linear-gradient(#fff6c0, #f2c14e 35%, #a8761acc 70%, #5a3a0a00)',
  vento: 'linear-gradient(#ffffff, #d8f0ff 35%, #a8d0e8aa 70%, #ffffff00)',
};

export function DesenhoForma({ forma }: { forma: string }) {
  const base = 'block w-full';
  switch (forma) {
    case 'lanca':
      return (
        <svg viewBox="0 0 30 8" className={base} aria-hidden>
          <rect x="0" y="3" width="22" height="2" fill="#8a5a2a" />
          <path d="M22 1 L30 4 L22 7 Z" fill="#d8dce8" stroke="#140c22" strokeWidth="0.6" />
        </svg>
      );
    case 'corrente':
      return (
        <svg viewBox="0 0 30 8" className={base} aria-hidden>
          {[2, 9, 16, 23].map((x) => (
            <ellipse key={x} cx={x + 2.5} cy="4" rx="3.2" ry="2.2" fill="none" stroke="#9aa0b0" strokeWidth="1.4" />
          ))}
        </svg>
      );
    case 'rede':
      return (
        <svg viewBox="0 0 12 12" className={base} aria-hidden>
          <rect x="0.5" y="0.5" width="11" height="11" rx="1" fill="#d8cfb422" stroke="#d8cfb4" strokeWidth="0.8" />
          {[3, 6, 9].map((k) => (
            <g key={k}>
              <line x1={k} y1="0.5" x2={k} y2="11.5" stroke="#d8cfb4" strokeWidth="0.6" />
              <line x1="0.5" y1={k} x2="11.5" y2={k} stroke="#d8cfb4" strokeWidth="0.6" />
            </g>
          ))}
        </svg>
      );
    case 'moeda':
      return (
        <svg viewBox="0 0 10 10" className={base} aria-hidden>
          <circle cx="5" cy="5" r="4.2" fill="#f2c14e" stroke="#7a5418" strokeWidth="1" />
          <rect x="4.3" y="2.5" width="1.4" height="5" fill="#a8761a" />
        </svg>
      );
    case 'faca':
      return (
        <svg viewBox="0 0 30 6" className={base} aria-hidden>
          <rect x="0" y="2" width="8" height="2" fill="#3a2a1a" />
          <path d="M8 1 L28 3 L8 5 Z" fill="#c8d0e0" stroke="#140c22" strokeWidth="0.5" />
        </svg>
      );
    case 'visao':
    case 'olho':
      return (
        <svg viewBox="0 0 10 10" className={base} aria-hidden>
          <circle cx="5" cy="5" r="4.4" fill={forma === 'olho' ? '#ff4a3a' : '#a86ad8'} opacity="0.85" />
          <circle cx="5" cy="5" r="2" fill="#fff" />
        </svg>
      );
    case 'agua':
      return (
        <svg viewBox="0 0 10 12" className={base} aria-hidden>
          <path d="M5 0 Q 10 7 7.5 10 Q 5 12 2.5 10 Q 0 7 5 0" fill="#8ad0ff" stroke="#2a6aa0" strokeWidth="0.8" />
        </svg>
      );
    case 'ancora':
      return (
        <svg viewBox="0 0 20 24" className={base} aria-hidden>
          <rect x="9" y="2" width="2" height="18" fill="#5a5e6a" />
          <circle cx="10" cy="3" r="2.4" fill="none" stroke="#5a5e6a" strokeWidth="1.6" />
          <rect x="5" y="6" width="10" height="2" fill="#5a5e6a" />
          <path d="M2 14 Q 4 22 10 21 Q 16 22 18 14" fill="none" stroke="#5a5e6a" strokeWidth="2.2" />
        </svg>
      );
    case 'gaveta':
      return (
        <svg viewBox="0 0 20 14" className={base} aria-hidden>
          <rect x="1" y="1" width="18" height="12" rx="1" fill="#b8862a" stroke="#140c22" strokeWidth="1" />
          <rect x="7" y="5" width="6" height="2.4" fill="#3a2410" />
        </svg>
      );
    case 'saco':
      return (
        <svg viewBox="0 0 20 24" className={base} aria-hidden>
          <path d="M6 4 Q 10 0 14 4 L 13 6 Q 19 10 18 18 Q 17 23 10 23 Q 3 23 2 18 Q 1 10 7 6 Z" fill="#a8864a" stroke="#140c22" strokeWidth="1" />
          <rect x="6" y="5" width="8" height="1.6" fill="#5a3a1a" />
          <text x="10" y="17" textAnchor="middle" fontSize="7" fill="#f2c14e" fontFamily="monospace">$</text>
        </svg>
      );
    case 'tentaculo':
      return (
        <svg viewBox="0 0 12 30" className={base} aria-hidden>
          <path d="M6 30 Q 0 20 6 12 Q 11 5 5 0" fill="none" stroke="#3a6a5a" strokeWidth="4" strokeLinecap="round" />
          {[24, 17, 10].map((y) => (
            <circle key={y} cx={y === 17 ? 7 : 5} cy={y} r="0.9" fill="#a8e0c8" />
          ))}
        </svg>
      );
    case 'pedra':
      return (
        <svg viewBox="0 0 20 16" className={base} shapeRendering="crispEdges" aria-hidden>
          <path d="M2 14 L 4 4 L 12 2 L 18 6 L 17 14 Z" fill="#8a7a6a" stroke="#140c22" strokeWidth="1" />
          <path d="M6 6 L 10 5" stroke="#b8a898" strokeWidth="1" />
        </svg>
      );
    case 'sombra':
      return (
        <svg viewBox="0 0 10 10" className={base} aria-hidden>
          <circle cx="5" cy="5" r="4.4" fill="#1a0a2a" stroke="#a86ad8" strokeWidth="0.8" />
        </svg>
      );
    case 'luz':
      return (
        <svg viewBox="0 0 10 10" className={base} aria-hidden>
          <circle cx="5" cy="5" r="4.4" fill="#fff0a0" />
          <circle cx="5" cy="5" r="2.2" fill="#fff" />
        </svg>
      );
    case 'tambor':
      return (
        <svg viewBox="0 0 30 6" className={base} aria-hidden>
          <rect x="0" y="1" width="30" height="4" rx="2" fill="#e8d8b0" opacity="0.8" />
        </svg>
      );
    default:
      // bola de canhão
      return (
        <svg viewBox="0 0 10 10" className={base} aria-hidden>
          <circle cx="5" cy="5" r="4.2" fill="#2a2a32" stroke="#000" strokeWidth="0.8" />
          <circle cx="3.6" cy="3.6" r="1.2" fill="#6a6a7a" />
        </svg>
      );
  }
}
