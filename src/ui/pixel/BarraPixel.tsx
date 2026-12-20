import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Icone from './Icones';
import { usePreferencias } from '../preferencias';

/**
 * AS BARRAS EM PIXEL (12/12/2026, o Lucas: "destacar mais o fôlego, a barra do fôlego, a do especial, deixar
 * mais bonito e mais visual"). Uma barra grande com o ícone do lado (coração, pulmões, estrela), os pedacinhos
 * marcados, o enchimento que anda macio e o "fantasma": quando a barra cai, o pedaço que saiu fica branco um
 * instante e vai sumindo (dá para ver quanto custou). Fôlego no fim pisca laranja; acabou, fica vermelho e
 * escreve SEM FÔLEGO!; o especial cheio brilha e escreve ESPECIAL PRONTO.
 */
export type TipoBarra = 'vida' | 'folego' | 'especial';

const ICONE: Record<TipoBarra, string> = { vida: 'coracao', folego: 'pulmao', especial: 'estrela' };

/** A cor de cada barra agora (muda quando está no fim). */
export function corDaBarra(tipo: TipoBarra, frac: number, cansado = false, daltonico = false): string {
  // modo para daltônicos (Configurações): sem verde/vermelho; azul cheia, clara no meio, laranja (e listrada) no fim
  if (daltonico && tipo === 'vida') return frac < 0.25 ? '#ff8a1a' : frac < 0.5 ? '#d8e4f0' : '#3a8cff';
  if (daltonico && tipo === 'folego' && cansado) return '#ff8a1a';
  if (tipo === 'vida') return frac < 0.25 ? '#e0402c' : frac < 0.5 ? '#e8c040' : '#4ad46a';
  if (tipo === 'folego') return cansado ? '#e0402c' : frac < 0.25 ? '#ff9a3a' : '#5ab0ff';
  return frac >= 1 ? '#f2c14e' : '#b8902a';
}

/** O pedaço "fantasma": fica no valor de antes um instante quando a barra cai e depois desce devagar. */
export function useFantasma(frac: number): number {
  const r = useRef({ v: frac, desde: 0, ultimo: 0 });
  const [, setN] = useState(0);
  const agora = typeof performance !== 'undefined' ? performance.now() : 0;
  const g = r.current;
  if (frac >= g.v) {
    g.v = frac;
    g.desde = agora;
  } else if (agora - g.desde > 420) {
    g.v = Math.max(frac, g.v - (agora - Math.max(g.ultimo, g.desde + 420)) * 0.0013);
  }
  g.ultimo = agora;
  const falta = g.v > frac + 0.001;
  useEffect(() => {
    if (!falta) return;
    const id = requestAnimationFrame(() => setN((n) => n + 1));
    return () => cancelAnimationFrame(id);
  });
  return g.v;
}

/** Os 3 tons duros de uma barra: claro (em cima), a cor, e a sombra (embaixo). Paradas iguais = sem degradê. */
export function degraus(cor: string): string {
  const claro = `color-mix(in srgb, ${cor} 55%, #fff)`;
  const escuro = `color-mix(in srgb, ${cor} 62%, #000)`;
  return `linear-gradient(180deg, ${claro} 0 22%, ${cor} 22% 62%, ${escuro} 62% 100%)`;
}

export default function BarraPixel({
  tipo,
  valor,
  max,
  alto = '2.4vmin',
  cansado = false,
  rotulo,
  pedacos = 10,
  className = '',
  style,
}: {
  tipo: TipoBarra;
  valor: number;
  max: number;
  /** A altura da barra (o ícone acompanha). */
  alto?: string;
  /** Só o fôlego: acabou e ainda não voltou o bastante. */
  cansado?: boolean;
  /** Um texto dentro da barra (sem isso: SEM FÔLEGO! / ESPECIAL PRONTO quando for a hora). */
  rotulo?: string;
  /** Quantos pedacinhos marcados. */
  pedacos?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const frac = Math.max(0, Math.min(1, max > 0 ? valor / max : 0));
  const fantasma = useFantasma(frac);
  const { daltonico } = usePreferencias();
  const cor = corDaBarra(tipo, frac, cansado, daltonico);
  const pronto = tipo === 'especial' && frac >= 1;
  const fim = (tipo === 'folego' && (cansado || frac < 0.25)) || (tipo === 'vida' && frac < 0.25);
  const texto = rotulo ?? (tipo === 'folego' && cansado ? 'SEM FÔLEGO!' : pronto ? 'ESPECIAL PRONTO' : '');
  const nome = tipo === 'vida' ? 'Vida' : tipo === 'folego' ? 'Fôlego' : 'Especial';
  return (
    <div
      className={`barra-pixel flex items-center gap-[0.6vmin] ${fim ? 'barra-no-fim' : ''} ${pronto ? 'barra-pronta' : ''} ${tipo === 'folego' && cansado ? 'barra-cansado' : ''} ${className}`}
      style={style}
      role="meter"
      aria-label={`${nome} ${Math.round(frac * 100)}%`}
      aria-valuenow={Math.round(frac * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span className="barra-icone relative block shrink-0" style={{ width: `calc(${alto} * 1.45)` }}>
        <Icone nome={ICONE[tipo]} className="w-full" />
      </span>
      <div
        className="barra-trilho relative min-w-0 flex-1 overflow-hidden"
        style={{ height: alto, background: '#140e18', border: 'max(2px, 0.35vmin) solid #000', boxShadow: `0 0 0 max(1px, 0.18vmin) ${fim || pronto ? cor : '#5a4a3a'}` }}
      >
        {/* o pedaço que acabou de sair (fica branco um instante e desce) */}
        <div className="absolute inset-y-0 left-0" style={{ width: `${fantasma * 100}%`, background: tipo === 'vida' ? '#f0dcc8' : '#f0e6b0' }} />
        {/* o enchimento em 3 tons duros, como pixel (o Igor: "brilho liso por cima quebra o flat pixel"): a faixa
            clara em cima, a cor no meio e a sombra embaixo, sem degradê nem transparência */}
        <div className="barra-enche absolute inset-y-0 left-0" style={{ width: `${frac * 100}%`, background: `${daltonico && fim ? 'repeating-linear-gradient(135deg, #0007 0 0.5vmin, #0000 0.5vmin 1.2vmin), ' : ''}${degraus(cor)}` }}>
          {pronto && <span className="barra-brilho absolute inset-y-0 block w-[12%]" />}
        </div>
        {/* os pedacinhos */}
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: `repeating-linear-gradient(90deg, transparent 0 calc(${100 / pedacos}% - max(1px, 0.25vmin)), #000 calc(${100 / pedacos}% - max(1px, 0.25vmin)) ${100 / pedacos}%)` }} />
        {texto && (
          <span className="absolute inset-0 flex items-center justify-center whitespace-nowrap font-pixel leading-none text-white" style={{ fontSize: `calc(${alto} * 0.62)`, textShadow: '1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000' }}>
            <span className="texto-acess">{texto}</span>
          </span>
        )}
      </div>
    </div>
  );
}
