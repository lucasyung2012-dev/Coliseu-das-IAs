import type { DefAdereco } from '@/game/acao/temas';

/** O desenho de cada coisa do cenário (28/11/2026): barril, estante, lustre, balde, flores, gancho, canhão... */
export function DesenhoAdereco({ desenho }: { desenho: DefAdereco['desenho'] }) {
  const base = 'block w-full';
  switch (desenho) {
    case 'barril':
      return (
        <svg viewBox="0 0 20 24" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="3" y="2" width="14" height="20" rx="3" fill="#8a5a2a" stroke="#140c22" strokeWidth="1.2" />
          <rect x="3" y="6" width="14" height="2" fill="#3a3a44" />
          <rect x="3" y="16" width="14" height="2" fill="#3a3a44" />
          <rect x="5" y="9" width="2" height="6" fill="#b8864a" />
        </svg>
      );
    case 'estante':
      return (
        <svg viewBox="0 0 20 40" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="1" y="1" width="18" height="38" fill="#5a3418" stroke="#140c22" strokeWidth="1.2" />
          {[4, 13, 22, 31].map((y) => (
            <g key={y}>
              <rect x="3" y={y} width="3" height="7" fill="#c0283c" />
              <rect x="6" y={y + 1} width="3" height="6" fill="#2a6aa0" />
              <rect x="9" y={y} width="3" height="7" fill="#d0a040" />
              <rect x="12" y={y + 1} width="4" height="6" fill="#3a8a4a" />
              <rect x="2" y={y + 7} width="16" height="1.5" fill="#3a1e0e" />
            </g>
          ))}
        </svg>
      );
    case 'lustre':
      return (
        <svg viewBox="0 0 24 40" className={base} aria-hidden>
          <line x1="12" y1="0" x2="12" y2="26" stroke="#3a3a44" strokeWidth="1" />
          <rect x="3" y="26" width="18" height="3" fill="#c8962a" stroke="#140c22" strokeWidth="0.8" />
          {[4, 12, 20].map((x) => (
            <g key={x}>
              <rect x={x - 1} y="21" width="2" height="5" fill="#f0e6cc" />
              <circle cx={x} cy="19.5" r="1.6" fill="#ffcf6a" />
            </g>
          ))}
        </svg>
      );
    case 'balde':
      return (
        <svg viewBox="0 0 20 20" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="4" y="6" width="12" height="12" fill="#6a4a2a" stroke="#140c22" strokeWidth="1" />
          <rect x="4" y="9" width="12" height="1.5" fill="#3a3a44" />
          <ellipse cx="10" cy="6.5" rx="6" ry="1.6" fill="#4a7ab8" />
          <path d="M4 6 Q 10 -2 16 6" fill="none" stroke="#3a3a44" strokeWidth="1" />
        </svg>
      );
    case 'flores':
      return (
        <svg viewBox="0 0 20 20" className={base} aria-hidden>
          {[4, 8, 12, 16].map((x, k) => (
            <g key={x}>
              <line x1={x} y1="20" x2={x + (k % 2 ? 1 : -1)} y2="10" stroke="#3a8a4a" strokeWidth="1" />
              <circle cx={x + (k % 2 ? 1 : -1)} cy="9" r="2.4" fill={['#f07a8a', '#f2c14e', '#ffffff', '#c0283c'][k]} />
            </g>
          ))}
        </svg>
      );
    case 'grade':
      return (
        <svg viewBox="0 0 24 48" className={base} aria-hidden>
          <rect x="0" y="0" width="24" height="4" fill="#4a3a2a" stroke="#140c22" strokeWidth="0.8" />
          {[3, 9, 15, 21].map((x) => (
            <g key={x}>
              <rect x={x - 1} y="4" width="2" height="38" fill="#7a808e" stroke="#140c22" strokeWidth="0.5" />
              <path d={`M${x - 2} 42 L${x} 47 L${x + 2} 42 Z`} fill="#b9c2dc" stroke="#140c22" strokeWidth="0.5" />
            </g>
          ))}
          <rect x="0" y="16" width="24" height="2" fill="#5a606e" />
          <rect x="0" y="30" width="24" height="2" fill="#5a606e" />
        </svg>
      );
    case 'gancho':
      return (
        <svg viewBox="0 0 20 40" className={base} aria-hidden>
          <line x1="10" y1="0" x2="10" y2="28" stroke="#3a3a44" strokeWidth="1.4" />
          <path d="M10 28 Q 4 30 6 35 Q 9 38 12 34" fill="none" stroke="#b9c2dc" strokeWidth="2.2" />
          <rect x="6" y="18" width="8" height="6" fill="#6a4220" stroke="#140c22" strokeWidth="0.8" />
        </svg>
      );
    case 'canhao':
      return (
        <svg viewBox="0 0 28 20" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="6" y="5" width="20" height="7" rx="2" fill="#3a3a44" stroke="#140c22" strokeWidth="1" />
          <rect x="24" y="4" width="3" height="9" fill="#24242c" />
          <circle cx="9" cy="15" r="4" fill="#6a4220" stroke="#140c22" strokeWidth="1" />
          <circle cx="19" cy="15" r="4" fill="#6a4220" stroke="#140c22" strokeWidth="1" />
        </svg>
      );
    case 'telha':
      return (
        <svg viewBox="0 0 20 14" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="1" y="3" width="18" height="8" fill="#a84a32" stroke="#140c22" strokeWidth="1" />
          <rect x="1" y="3" width="18" height="2" fill="#c8664a" />
        </svg>
      );
    case 'tocha':
      return (
        <svg viewBox="0 0 12 30" className={base} aria-hidden>
          <rect x="5" y="10" width="2" height="20" fill="#6a4220" />
          <path d="M6 1 Q 10 6 8 10 Q 6 12 4 10 Q 2 6 6 1" fill="#ff9a3a" />
          <path d="M6 4 Q 8 7 7 9 Q 6 10 5 9 Q 4 7 6 4" fill="#fff0a8" />
        </svg>
      );
    case 'fonte':
      return (
        <svg viewBox="0 0 24 20" className={base} aria-hidden>
          <rect x="2" y="12" width="20" height="7" fill="#b8b0a2" stroke="#140c22" strokeWidth="1" />
          <rect x="10" y="4" width="4" height="9" fill="#d8d0c0" stroke="#140c22" strokeWidth="0.8" />
          <path d="M12 4 Q 6 2 5 12 M12 4 Q 18 2 19 12" fill="none" stroke="#7ab8f0" strokeWidth="1.2" />
          <rect x="3" y="13" width="18" height="2" fill="#4a7ab8" />
        </svg>
      );
    case 'espelho':
      return (
        <svg viewBox="0 0 16 30" className={base} aria-hidden>
          <rect x="7" y="18" width="2" height="12" fill="#c8962a" />
          <ellipse cx="8" cy="10" rx="7" ry="9" fill="#e8f0f8" stroke="#c8962a" strokeWidth="1.6" />
          <path d="M4 6 L 7 4" stroke="#fff" strokeWidth="1.2" />
        </svg>
      );
    case 'caixote':
      return (
        <svg viewBox="0 0 20 40" className={base} shapeRendering="crispEdges" aria-hidden>
          {[22, 4].map((y) => (
            <g key={y}>
              <rect x="1" y={y} width="18" height="17" fill="#8a5a2a" stroke="#140c22" strokeWidth="1" />
              <path d={`M1 ${y} L 19 ${y + 17} M19 ${y} L 1 ${y + 17}`} stroke="#5a3418" strokeWidth="1.4" />
            </g>
          ))}
        </svg>
      );
    case 'coluna':
      return (
        <svg viewBox="0 0 20 80" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="1" y="2" width="18" height="6" fill="#e8e0d0" stroke="#140c22" strokeWidth="1" />
          <rect x="3" y="8" width="14" height="64" fill="#d8ccb4" stroke="#140c22" strokeWidth="1" />
          {[6, 10, 14].map((x) => (
            <rect key={x} x={x} y="10" width="1.2" height="60" fill="#b8ac94" />
          ))}
          <rect x="1" y="72" width="18" height="7" fill="#e8e0d0" stroke="#140c22" strokeWidth="1" />
        </svg>
      );
    case 'mastro':
      return (
        <svg viewBox="0 0 20 90" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="7" y="0" width="6" height="90" fill="#6a4220" stroke="#140c22" strokeWidth="1" />
          <rect x="0" y="14" width="20" height="3" fill="#5a3418" />
          <path d="M2 17 L 18 17 L 16 46 L 4 46 Z" fill="#e8dcc0" stroke="#140c22" strokeWidth="0.8" />
          {[30, 60, 78].map((y) => (
            <rect key={y} x="6" y={y} width="8" height="1.6" fill="#3a3a44" />
          ))}
        </svg>
      );
    case 'chamine':
      return (
        <svg viewBox="0 0 24 40" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="3" y="6" width="18" height="34" fill="#a84a32" stroke="#140c22" strokeWidth="1" />
          {[10, 16, 22, 28, 34].map((y) => (
            <rect key={y} x="3" y={y} width="18" height="1" fill="#6a2a1a" />
          ))}
          <rect x="1" y="2" width="22" height="5" fill="#7a3422" stroke="#140c22" strokeWidth="1" />
          <circle cx="12" cy="0" r="3" fill="#8a8a9a" opacity="0.5" />
        </svg>
      );
    case 'tambor':
      return (
        <svg viewBox="0 0 24 24" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="2" y="6" width="20" height="16" fill="#8a3a2a" stroke="#140c22" strokeWidth="1" />
          <ellipse cx="12" cy="6" rx="10" ry="3" fill="#e8d8b0" stroke="#140c22" strokeWidth="1" />
          <path d="M2 10 L 12 20 L 22 10" fill="none" stroke="#e8d8b0" strokeWidth="1" />
          <rect x="16" y="0" width="1.4" height="7" fill="#6a4220" />
        </svg>
      );
    case 'comporta':
      return (
        <svg viewBox="0 0 24 30" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="1" y="0" width="3" height="30" fill="#6a6a7a" stroke="#140c22" strokeWidth="0.8" />
          <rect x="20" y="0" width="3" height="30" fill="#6a6a7a" stroke="#140c22" strokeWidth="0.8" />
          <rect x="4" y="8" width="16" height="20" fill="#6a4a2a" stroke="#140c22" strokeWidth="1" />
          <circle cx="12" cy="4" r="3.4" fill="none" stroke="#c8962a" strokeWidth="1.4" />
          <rect x="4" y="22" width="16" height="6" fill="#4a7ab8" opacity="0.8" />
        </svg>
      );
    case 'pedra':
      return (
        <svg viewBox="0 0 20 16" className={base} shapeRendering="crispEdges" aria-hidden>
          <path d="M2 14 L 4 4 L 12 2 L 18 6 L 17 14 Z" fill="#8a7a6a" stroke="#140c22" strokeWidth="1" />
          <path d="M6 6 L 10 5" stroke="#b8a898" strokeWidth="1" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 20 34" className={base} shapeRendering="crispEdges" aria-hidden>
          <rect x="2" y="30" width="16" height="3" fill="#6a4220" />
          {[4, 9, 14].map((x) => (
            <g key={x}>
              <rect x={x} y="4" width="1.6" height="26" fill="#6a4220" />
              <path d={`M${x - 1} 6 L ${x + 0.8} 0 L ${x + 2.6} 6 Z`} fill="#b9c2dc" />
            </g>
          ))}
        </svg>
      );
  }
}
