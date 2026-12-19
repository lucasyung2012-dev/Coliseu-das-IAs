import { useId } from 'react';
import { COR_ESTRELA, DEGRADE_L, ESTRELA, ESTRELA_ONDE, L_MAO } from './ludios';

/** O L da L. YUDIOS parado (Configurações, créditos). Fundo transparente. */
export function MarcaLudios({ tamanho = 40, className }: { tamanho?: number; className?: string }) {
  const id = `ld${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="15 4 75 80" width={tamanho} height={tamanho} className={className} role="img" aria-label="Logo L. YUDIOS">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={DEGRADE_L.x1} y1={DEGRADE_L.y1} x2={DEGRADE_L.x2} y2={DEGRADE_L.y2}>
          {DEGRADE_L.paradas.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <path d={L_MAO} fill={`url(#${id})`} />
      <g transform={`translate(${ESTRELA_ONDE.x} ${ESTRELA_ONDE.y}) scale(${ESTRELA_ONDE.escala})`}>
        <path d={ESTRELA} fill={COR_ESTRELA} />
      </g>
    </svg>
  );
}
