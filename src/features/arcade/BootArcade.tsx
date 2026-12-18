import { useEffect, useRef, useState } from 'react';
import Sprite from '@/ui/pixel/Sprite';
import { LOUROS, PALETA_OURO } from '@/ui/pixel/sprites';
import { IAS } from '@/game/personagens';
import { GladiadorPixel } from '@/ui/pixel/Personagens';
import { prefereMenosMovimento } from '@/ui/movimento';
import { desbloquear, tocar } from '@/ui/som';

/**
 * Entrada do Arcade (refeita em 18/12/2026, o Lucas queria mais curta e mais forte, e que
 * combinasse com a máquina rosa da tela inicial). Uns 3 segundos, sozinha:
 *   0,0 s  a máquina rosa no escuro; a moeda de ouro cai na fenda (tlim)
 *   0,8 s  ESTALO: a tela liga como TV antiga (um risco branco que abre)
 *   1,2 s  a câmera mergulha na tela
 *   1,6 s  IMPERIUM ARCADE com linhas de TV e um tremido; PRESS START
 *   3,4 s  entra sozinha (um toque entra antes; dois toques pulam desde o começo)
 */
type Fase = 'moeda' | 'estalo' | 'mergulho' | 'tela' | 'saindo';
const DOIS_TOQUES_MS = 380;

export default function BootArcade({ onFim }: { onFim: () => void }) {
  const [fase, setFase] = useState<Fase>(() => (prefereMenosMovimento() ? 'tela' : 'moeda'));
  const timers = useRef<number[]>([]);
  const ultimoToque = useRef(-Infinity);
  const faseRef = useRef(fase);
  faseRef.current = fase;

  const entrar = () => {
    if (faseRef.current === 'saindo') return;
    desbloquear();
    tocar('start');
    setFase('saindo');
    timers.current.push(window.setTimeout(onFim, 380));
  };

  useEffect(() => {
    const ag = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
    if (!prefereMenosMovimento()) {
      ag(80, () => tocar('moeda'));
      ag(800, () => {
        tocar('ligar');
        setFase('estalo');
      });
      ag(1200, () => setFase('mergulho'));
      ag(1600, () => {
        tocar('falha');
        setFase('tela');
      });
      ag(3400, entrar);
    }
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, []);

  const toque = () => {
    desbloquear();
    const agora = performance.now();
    const duplo = agora - ultimoToque.current < DOIS_TOQUES_MS;
    ultimoToque.current = agora;
    if (duplo || faseRef.current === 'tela') entrar();
  };

  const naTela = fase === 'tela' || fase === 'saindo';

  return (
    <div data-area="arcade" className="fixed inset-0 z-50 select-none overflow-hidden bg-[#07040f]" role="dialog" aria-label="Entrada do Imperium Arcade" onPointerDown={toque}>
      {/* a máquina no escuro, com a luz rosa no chão */}
      {!naTela && (
        <div className="absolute inset-0 flex items-end justify-center" aria-hidden>
          <div className="absolute inset-x-0 bottom-0 h-[30%] bg-[radial-gradient(ellipse_at_50%_100%,rgb(255_79_216/0.35),transparent_65%)]" />
          <div className={`boot-maquina relative mb-[4vh] h-[86vh] ${fase === 'mergulho' ? 'boot-mergulho' : ''}`} style={{ aspectRatio: '24 / 30' }}>
            <svg viewBox="0 0 24 30" shapeRendering="crispEdges" className="absolute inset-0 h-full w-full">
              <rect x="0" y="0" width="24" height="30" fill="#3a1a5a" />
              <rect x="0" y="0" width="1" height="30" fill="#5a2a80" />
              <rect x="23" y="0" width="1" height="30" fill="#24103a" />
              <rect x="1" y="1" width="22" height="4" fill="#ff4fd8" />
              <rect x="2" y="2" width="20" height="2" fill="#ff9af0" opacity="0.5" />
              <rect x="3" y="6" width="18" height="13" fill="#050310" />
              <rect x="1" y="20" width="22" height="4" fill="#2a1240" />
              <rect x="4" y="21" width="3" height="2" fill="#140a20" />
              <rect x="5" y="20" width="1" height="2" fill="#d0383c" />
              <rect x="14" y="21" width="2" height="2" fill="#f2c14e" />
              <rect x="17" y="21" width="2" height="2" fill="#ff5a5a" />
              <rect x="20" y="21" width="2" height="2" fill="#53e6d2" />
              {/* a porta da moeda */}
              <rect x="8" y="25" width="8" height="4" fill="#24103a" />
              <rect x="11" y="26" width="2" height="2" fill="#f2c14e" className={fase === 'moeda' ? 'piscar' : ''} />
              <rect x="11.5" y="26.3" width="1" height="1.4" fill="#140a20" />
            </svg>
            {/* a tela: apagada, depois o risco branco que abre */}
            <div className="absolute left-[12.5%] top-[20%] h-[43.3%] w-[75%] overflow-hidden bg-[#050310]">
              {fase !== 'moeda' && <div className="boot-ligar absolute inset-0 bg-[#e8f8ff]" />}
              {fase !== 'moeda' && (
                <div className="absolute inset-0 flex items-end justify-center gap-[4%] bg-[#1e3a6a] pb-[10%] opacity-0 [animation:boot-aparece_0.2s_0.25s_forwards]">
                  {IAS.map((ia, i) => (
                    <div key={ia} className="w-[27%]">
                      <GladiadorPixel ia={ia} espelhar={i === 2} />
                    </div>
                  ))}
                </div>
              )}
              <div className="crt-overlay" />
            </div>
            {/* a moeda caindo na fenda */}
            {fase === 'moeda' && (
              <div className="boot-moeda absolute left-[45.8%] top-[-12%] w-[8.4%]">
                <svg viewBox="0 0 8 8" shapeRendering="crispEdges" className="block w-full">
                  <rect x="2" y="0" width="4" height="8" fill="#c8862a" />
                  <rect x="0" y="2" width="8" height="4" fill="#c8862a" />
                  <rect x="1" y="1" width="6" height="6" fill="#f2c14e" />
                  <rect x="3" y="2" width="2" height="4" fill="#c8862a" />
                  <rect x="2" y="1" width="1" height="1" fill="#fff6c8" />
                </svg>
              </div>
            )}
          </div>
          {fase === 'estalo' && <div className="boot-estalo absolute inset-0 bg-white" />}
        </div>
      )}

      {/* a tela da máquina ocupando tudo */}
      {naTela && (
        <div className={`absolute inset-0 flex items-center justify-center bg-black ${fase === 'saindo' ? 'sumir' : ''}`}>
          <div className="crt-falha flex w-full flex-col items-center gap-6 px-4 text-center" style={{ animationDuration: '480ms' }}>
            <div className="flex items-center gap-3 sm:gap-6">
              <Sprite grade={LOUROS} paleta={PALETA_OURO} escala={5} />
              <div>
                <p className="font-pixel text-[10px] tracking-[0.3em] text-accent-2 sm:text-xs">S.P.Q.R. · MMXXVI</p>
                <h1 className="neon mt-3 font-pixel text-2xl leading-tight text-accent sm:text-5xl">
                  IMPERIUM
                  <br />
                  ARCADE
                </h1>
              </div>
              <Sprite grade={LOUROS} paleta={PALETA_OURO} escala={5} espelhar />
            </div>
            <button type="button" autoFocus onClick={entrar} className="piscar font-pixel text-sm text-[rgb(242_193_78)] outline-none focus-visible:underline sm:text-lg">
              ▶ PRESS START
            </button>
          </div>
          <div className="crt-overlay" />
          <div className="boot-linhas pointer-events-none absolute inset-0" aria-hidden />
        </div>
      )}

      {fase !== 'saindo' && (
        <button
          type="button"
          onClick={onFim}
          className="absolute right-3 top-3 z-10 bg-black/60 px-2 py-1 font-pixel text-[9px] text-muted hover:text-accent"
          style={{ marginTop: 'env(safe-area-inset-top, 0px)' }}
        >
          PULAR ▶▶
        </button>
      )}
    </div>
  );
}
