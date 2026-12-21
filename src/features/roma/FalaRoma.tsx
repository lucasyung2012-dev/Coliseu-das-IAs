import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NOMES, type Fala } from '@/game/historia/roteiro';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { fonteDe } from '@/ui/fontes';
import { esperaAvancoAuto, usePreferencias } from '@/ui/preferencias';
import { emocaoDa, TextoComEmocao, useDigitando } from '../coliseu/Cenas';

/**
 * A CAIXA DE FALA DE ROMA (05/12/2026, o Lucas: "essa caixa de texto é muito ruim, tá muito genérica").
 * Uma placa de madeira escura com moldura de bronze e rebites nos cantos, que sobe do chão quando a
 * conversa começa. Na esquerda, o retrato de QUEM FALA numa moldura (o mesmo desenho da pessoa na rua),
 * que balança enquanto ela fala; em cima, a plaquinha com o nome. O texto aparece letra por letra.
 */

const ESTILO = `
@keyframes fala-roma-sobe { from { transform: translateY(40%); opacity: 0 } to { transform: none; opacity: 1 } }
@keyframes fala-roma-fala { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-4%) } }
@keyframes fala-roma-seta { 0%,100% { transform: translateY(0) } 50% { transform: translateY(25%) } }
.fala-roma { animation: fala-roma-sobe 220ms ease-out both }
.fala-roma-falando { animation: fala-roma-fala 260ms steps(2) infinite }
.fala-roma-seta { animation: fala-roma-seta 600ms steps(2) infinite }
@media (prefers-reduced-motion: reduce) { .fala-roma, .fala-roma-falando, .fala-roma-seta { animation: none } }
.menos-movimento .fala-roma, .menos-movimento .fala-roma-falando, .menos-movimento .fala-roma-seta { animation: none }
`;

/** Os rebites de bronze nos quatro cantos. */
function Rebites() {
  return (
    <>
      {['left-1 top-1', 'right-1 top-1', 'left-1 bottom-1', 'right-1 bottom-1'].map((p) => (
        <span key={p} className={`absolute ${p} block h-1.5 w-1.5 bg-[#f2c14e] shadow-[1px_1px_0_#5a3a14] sm:h-2 sm:w-2`} aria-hidden />
      ))}
    </>
  );
}

/** (21/12/2026, a Dani: "uns 4 segundos para uma frase") quantos ms cada letra leva para aparecer: o dobro de rápido. */
export const MS_POR_LETRA_ROMA = { normal: 14, devagar: 34, grito: 11 };

function CaixaRoma({ fala, retrato, primeira, onSeguir, comJoystick }: { fala: Fala; retrato: ReactNode | null; primeira: boolean; onSeguir: () => void; comJoystick?: boolean }) {
  const { jeito } = emocaoDa(fala);
  const [mostrado, completo, completar] = useDigitando(fala.texto, 0, fala.quem, jeito === 'devagar' ? MS_POR_LETRA_ROMA.devagar : jeito === 'grito' ? MS_POR_LETRA_ROMA.grito : MS_POR_LETRA_ROMA.normal, { jeito });
  const nome = fala.nome ?? NOMES[fala.quem];
  const narrador = fala.quem === 'narrador';
  // o foco vai para a caixa (Enter/espaço seguem), mas sem rolar a página: com autoFocus, no celular deitado a
  // tela pulava para baixo e cortava o alto do jogo (10/12/2026)
  const caixa = useRef<HTMLButtonElement>(null);
  useEffect(() => caixa.current?.focus({ preventScroll: true }), []);
  // avanço automático (Configurações): depois de ler, a fala segue sozinha
  const { avancoAuto } = usePreferencias();
  // (21/12/2026, o Paulo e a Sofia: "tocar na tela não fechava, só tocando na própria caixa") um toque em
  // qualquer lugar (ou E, espaço, Enter) mostra a frase inteira; o próximo segue (ou fecha na última)
  const completoRef = useRef(completo);
  completoRef.current = completo;
  const ultimo = useRef(0);
  const avancar = () => {
    const t = performance.now();
    if (t - ultimo.current < 120) return;
    ultimo.current = t;
    desbloquear();
    if (!completoRef.current) return completar();
    tocar('pagina');
    onSeguir();
  };
  const avancarRef = useRef(avancar);
  avancarRef.current = avancar;
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (ev.repeat || !(k === 'e' || k === 'z' || k === 'enter' || k === ' ')) return;
      ev.preventDefault();
      avancarRef.current();
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);
  useEffect(() => {
    if (!avancoAuto || !completo) return;
    const id = window.setTimeout(onSeguir, esperaAvancoAuto(fala.texto));
    return () => window.clearTimeout(id);
  }, [avancoAuto, completo]);
  return (
    <>
    {/* a tela inteira em volta da caixa também segue a conversa */}
    <div className="fala-roma-fundo absolute inset-0 z-10" onClick={avancar} aria-hidden />
    <div className={`absolute inset-x-[3%] bottom-[4%] z-20 flex items-end gap-2 sm:gap-3 ${primeira ? 'fala-roma' : ''} ${comJoystick ? 'fala-roma-linha' : ''}`}>
      {retrato && !narrador && (
        <span className="relative block w-[17%] max-w-[9rem] shrink-0 border-4 border-[#c8962a] bg-[radial-gradient(circle_at_50%_40%,#5a4030,#24160e)] p-[3%] shadow-[3px_3px_0_#000]">
          <Rebites />
          <span className={`block ${completo ? '' : 'fala-roma-falando'}`}>{retrato}</span>
        </span>
      )}
      <button
        ref={caixa}
        type="button"
        onClick={avancar}
        className={`relative min-w-0 flex-1 border-4 bg-[linear-gradient(180deg,#2e1f16,#1a110b)] px-3 pb-2 pt-3 text-left shadow-[3px_3px_0_#000] sm:px-4 sm:pt-4 ${jeito === 'grito' ? 'border-[#e8603a]' : 'border-[#c8962a]'}`}
      >
        {/* a moldura de dentro, fininha */}
        <span className="pointer-events-none absolute inset-1 border border-[#7a5424]" aria-hidden />
        <Rebites />
        {nome && !narrador && (
          <span className="absolute -top-[0.9rem] left-3 border-2 border-[#c8962a] bg-[#5a2a1a] px-2 py-0.5 font-pixel text-[8px] text-[#f8e2a0] shadow-[2px_2px_0_#000] sm:-top-4 sm:text-[10px]">
            <span className="texto-acess">{nome.toUpperCase()}</span>
          </span>
        )}
        <span className={`relative block leading-snug ${narrador ? 'italic text-[#e8d8b0]/80' : 'text-[#fbf2dc]'} ${jeito === 'sussurro' ? 'text-xs italic sm:text-sm' : jeito === 'grito' ? 'text-base font-bold sm:text-lg' : 'text-sm sm:text-base'}`}>
          <span className={fonteDe(fala.quem)}><TextoComEmocao texto={fala.texto} n={mostrado.length} jeito={jeito} /></span>
        </span>
        <span className={`relative mt-1 flex justify-end ${completo ? '' : 'opacity-0'}`} aria-hidden>
          <svg viewBox="0 0 5 3" className="fala-roma-seta block w-3 sm:w-4" shapeRendering="crispEdges">
            <rect x={0} y={0} width={5} height={1} fill="#f2c14e" />
            <rect x={1} y={1} width={3} height={1} fill="#f2c14e" />
            <rect x={2} y={2} width={1} height={1} fill="#f2c14e" />
          </svg>
        </span>
      </button>
    </div>
    </>
  );
}

/** Uma conversa em Roma: uma fala depois da outra. `retratoDe` desenha quem fala (ou nada). */
export default function FalaRoma({ falas, onFim, retratoDe, comJoystick }: { falas: Fala[]; onFim: () => void; retratoDe: (f: Fala) => ReactNode | null; comJoystick?: boolean }) {
  const [i, setI] = useState(0);
  const fala = falas[i];
  return (
    <>
      <style>{ESTILO}</style>
      {fala && (
        <CaixaRoma
          key={i}
          fala={fala}
          primeira={i === 0}
          comJoystick={comJoystick}
          retrato={retratoDe(fala)}
          onSeguir={() => {
            if (i + 1 >= falas.length) onFim();
            else setI(i + 1);
          }}
        />
      )}
    </>
  );
}
