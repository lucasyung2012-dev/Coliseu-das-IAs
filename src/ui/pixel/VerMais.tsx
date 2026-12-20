/** @jsxImportSource react */
import { useState, type ReactNode } from 'react';
import Icone from './Icones';

/**
 * MENOS TEXTO NA CARA (20/12/2026, árvore: "Texto demais"). Em vez de um parágrafo, um ícone em pixel e uma
 * frase curta. O texto completo continua lá, guardado atrás do VER MAIS: quem quiser ler, lê; quem não quiser,
 * não precisa.
 */
export default function VerMais({
  icone,
  curto,
  children,
  tema = 'escuro',
  className = '',
}: {
  icone: string;
  /** A frase curta (o que aparece sempre). */
  curto: ReactNode;
  /** O texto completo de antes (só aparece no VER MAIS). Sem ele, não tem botão. */
  children?: ReactNode;
  /** 'escuro' para os menus de pedra; 'papel' para a mochila, o caderno e o baú. */
  tema?: 'escuro' | 'papel';
  className?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const papel = tema === 'papel';
  return (
    <div className={`ver-mais ${className}`} data-aberto={aberto || undefined}>
      <p className="flex items-center gap-1.5">
        <span className="block w-4 shrink-0 sm:w-5" aria-hidden>
          <Icone nome={icone} className="w-full" />
        </span>
        <span className="min-w-0 flex-1">{curto}</span>
        {children !== undefined && children !== null && children !== false && (
          <button
            type="button"
            aria-expanded={aberto}
            onClick={(ev) => {
              ev.stopPropagation();
              setAberto((a) => !a);
            }}
            className={`shrink-0 whitespace-nowrap rounded-[3px] border px-1.5 py-0.5 font-pixel text-[8px] leading-none sm:text-[9px] ${
              papel ? 'border-[#8a5a2a] bg-[#f8f0d8] text-[#7a3a1a]' : 'border-[rgb(var(--line))] bg-black/30 text-[#f2c14e]'
            }`}
          >
            {aberto ? 'MENOS' : 'VER MAIS'}
          </button>
        )}
      </p>
      {aberto && <div className={`surgir mt-1 ${papel ? 'text-[#6a4a2a]' : 'text-white/75'}`}>{children}</div>}
    </div>
  );
}
