import type { Fala } from '@/game/historia/roteiro';
import { LinhaDeFala } from './DePerto';

/**
 * OLHAR PELA LUNETA DO SÓTÃO DA LÍVIA (10/12/2026, os objetos da história). A tela vira o círculo da lente,
 * desenhado em pixel: de noite, as três estrelas em fila em cima do Coliseu (o livro "O mapa do céu") e, seguindo a
 * fila para o norte, a luzinha piscando no alto do morro do Observatório; de dia, telhados, varais e um pombo.
 */
const ESTILO = `
@keyframes luneta-pisca { 0%,100% { opacity: 1 } 50% { opacity: .25 } }
.luneta-pisca { animation: luneta-pisca 1.4s steps(2) infinite }
.luneta-brilha { animation: luneta-pisca 2.6s steps(3) infinite }
@media (prefers-reduced-motion: reduce) { .luneta-pisca, .luneta-brilha { animation: none } }
`;

/** As estrelinhas de fundo (sempre as mesmas). */
const POEIRA: [number, number][] = [
  [12, 20], [20, 34], [26, 12], [34, 26], [40, 8], [62, 30], [70, 14], [74, 24], [82, 36], [16, 46], [30, 44], [66, 44], [58, 20], [86, 22], [22, 26], [48, 50], [78, 8], [38, 36],
];
/** As três estrelas, em fila, apontando para o norte (para o morro). */
const TRES: [number, number][] = [[42, 46], [50, 37], [58, 28]];

function Coliseu({ noite }: { noite: boolean }) {
  const pedra = noite ? '#2a2840' : '#d8c8a0';
  const sombra = noite ? '#1a1830' : '#a8946a';
  const janela = noite ? '#f2c14e' : '#6a5a40';
  return (
    <g>
      <rect x={28} y={60} width={40} height={18} fill={pedra} />
      <rect x={30} y={57} width={36} height={3} fill={pedra} />
      <rect x={28} y={60} width={40} height={2} fill={sombra} />
      {[0, 1, 2].map((fila) => Array.from({ length: 8 }, (_, k) => <rect key={`${fila}-${k}`} x={31 + k * 4.6} y={63 + fila * 5} width={2} height={3} fill={k % 3 === 1 && noite ? '#3a3858' : janela} />))}
      {/* o pedaço quebrado da parede, do lado direito */}
      <rect x={62} y={57} width={6} height={4} fill={noite ? '#0c1026' : '#8ac8f0'} />
    </g>
  );
}

export default function Luneta({ noite, texto, fala, onFechar }: { noite: boolean; texto: string; fala?: Fala; onFechar: () => void }) {
  return (
    <div className="fixed inset-0 z-[600] flex flex-col items-center justify-center gap-2 bg-[#05060c] p-2" role="dialog" aria-label="Olhando pela luneta">
      <style>{ESTILO}</style>
      <div className="relative aspect-square h-[62%] max-h-[420px] min-h-[150px]">
        <svg viewBox="0 0 96 96" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
          <defs>
            <clipPath id="lente-da-luneta">
              <circle cx={48} cy={48} r={42} />
            </clipPath>
          </defs>
          <g clipPath="url(#lente-da-luneta)">
            {noite ? (
              <>
                <rect width={96} height={96} fill="#0c1026" />
                <rect y={52} width={96} height={44} fill="#141a3a" />
                {POEIRA.map(([x, y], k) => (
                  <rect key={k} x={x} y={y} width={1} height={1} fill="#c8d0f0" className={k % 4 === 0 ? 'luneta-brilha' : undefined} />
                ))}
                {TRES.map(([x, y]) => (
                  <g key={x}>
                    <rect x={x - 1} y={y - 3} width={2} height={6} fill="#fff6c8" />
                    <rect x={x - 3} y={y - 1} width={6} height={2} fill="#fff6c8" />
                    <rect x={x - 1} y={y - 1} width={2} height={2} fill="#ffffff" />
                  </g>
                ))}
                {/* o morro do Observatório lá longe, com a torre e a luzinha piscando */}
                <rect x={60} y={46} width={36} height={12} fill="#10142c" />
                <rect x={64} y={42} width={22} height={6} fill="#10142c" />
                <rect x={72} y={32} width={4} height={11} fill="#1a1e3a" />
                <rect x={71} y={30} width={6} height={3} fill="#1a1e3a" />
                <rect x={73} y={33} width={2} height={2} fill="#f2c14e" className="luneta-pisca" />
              </>
            ) : (
              <>
                <rect width={96} height={96} fill="#8ac8f0" />
                <rect x={14} y={16} width={16} height={4} fill="#f4f0e8" />
                <rect x={18} y={13} width={8} height={3} fill="#f4f0e8" />
                <rect x={58} y={24} width={20} height={4} fill="#f4f0e8" />
                <rect x={62} y={21} width={10} height={3} fill="#f4f0e8" />
                <rect x={60} y={46} width={36} height={12} fill="#7a9a6a" />
                <rect x={64} y={42} width={22} height={6} fill="#7a9a6a" />
                <rect x={72} y={32} width={4} height={11} fill="#d8d0c0" />
              </>
            )}
            <Coliseu noite={noite} />
            {/* os telhados da Baixada na frente, com um varal */}
            <rect y={78} width={96} height={18} fill={noite ? '#1a1420' : '#a85a3a'} />
            <rect x={6} y={74} width={22} height={6} fill={noite ? '#221a28' : '#c06a44'} />
            <rect x={64} y={72} width={26} height={8} fill={noite ? '#221a28' : '#c06a44'} />
            <rect x={28} y={76} width={36} height={1} fill={noite ? '#3a3040' : '#5a3a20'} />
            {[32, 40, 50].map((x, k) => (
              <rect key={x} x={x} y={77} width={4} height={4} fill={noite ? '#2a2234' : ['#d0383c', '#f4f0e8', '#3a8ac0'][k]} />
            ))}
            {/* de dia, o pombo em cima do telhado, olhando de volta */}
            {!noite && (
              <g>
                <rect x={70} y={67} width={6} height={5} fill="#9a9aa8" />
                <rect x={75} y={65} width={3} height={3} fill="#9a9aa8" />
                <rect x={76} y={66} width={1} height={1} fill="#140c08" />
                <rect x={78} y={67} width={1} height={1} fill="#e0782c" />
              </g>
            )}
            {/* a sombra da borda da lente */}
            <circle cx={48} cy={48} r={41} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={6} />
          </g>
          {/* o aro de latão */}
          <circle cx={48} cy={48} r={44} fill="none" stroke="#c8962a" strokeWidth={4} />
          <circle cx={48} cy={48} r={46.5} fill="none" stroke="#5a3a10" strokeWidth={1.5} />
        </svg>
      </div>
      <div className="flex w-full max-w-[620px] flex-col gap-1.5 border-2 border-[#c8962a] bg-black/70 p-2">
        <p className="font-pixel text-[8px] leading-relaxed text-[#f4e2b4] lg:text-[11px]">{texto}</p>
        {fala && <LinhaDeFala fala={fala} />}
        <button type="button" autoFocus onClick={onFechar} className="self-end border-2 border-[#c8962a] bg-black/60 px-3 py-1 font-pixel text-[8px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:text-[11px]">
          TIRAR O OLHO DA LUNETA
        </button>
      </div>
    </div>
  );
}
