import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { VOO, acesa, forcaDa, novoJogo, passo, telhados, type Jogo } from '@/game/historia/minigames/saltos';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoSegurar } from './Controles';

/**
 * OS SALTOS DO HELIOS (refeito em 03/12/2026). De lado, a câmera anda junto. Segure (a força sobe e
 * desce), solte e o Helios pula em arco. Vento empurra; a lanterna do vigia ilumina alguns telhados.
 * Lógica em game/historia/minigames/saltos.ts.
 */
const TOPO = 62; // % da altura onde fica o telhado de altura 0

export function SaltosHelios({ lugar, antes, depois, nivel = 1, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; nivel?: number; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo(nivel));
  const jogoRef = useRef(jogo);
  const segura = useRef(false);
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  const caixa = useRef<HTMLDivElement>(null);
  const [tela, setTela] = useState({ w: 800, h: 450 });
  const pedra = lugar === 'aqueduto';

  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => el.clientWidth > 0 && setTela({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa]);

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (![' ', 'arrowup', 'w'].includes(ev.key.toLowerCase())) return;
      ev.preventDefault();
      desbloquear();
      segura.current = true;
    };
    const cima = (ev: KeyboardEvent) => {
      if ([' ', 'arrowup', 'w'].includes(ev.key.toLowerCase())) segura.current = false;
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, segura.current, dt);
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'pulou') tocar('esquiva');
        if (av.tipo === 'pousou') tocar('passos');
        if (av.tipo === 'caiu' || av.tipo === 'passou') tocar('falha');
        if (av.tipo === 'visto') tocar('refuta');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('fim');
        return;
      }
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const j = jogo;
  const ts = telhados(j);
  // a escala vem da altura: cabem ~9 unidades de altura; de lado, o que couber
  const u = Math.min(tela.h / 9, tela.w / 11.5);
  const VIS = tela.w / u;
  const camX = Math.max(-1, j.x - VIS * 0.32);
  const px = (x: number) => `${((x - camX) / VIS) * 100}%`;
  const larg = (w: number) => `${(w / VIS) * 100}%`;
  const topoDe = (y: number) => TOPO - y * 7;
  const forca = j.carga !== null ? forcaDa(j.carga) : 0;
  const aqui = ts[j.telhado]!;
  const vento = aqui.vento ?? 0;
  const recente = (tipo: string, s: number) => j.avisos.some((a) => a.tipo === tipo && j.t - a.t < s);

  // a altura do Helios: no telhado, no arco do pulo, ou caindo
  let hy = topoDe(aqui.y);
  if (j.pulo) {
    const k = Math.min(1, (j.t - j.pulo.t0) / VOO);
    const prox = ts[j.telhado + 1]!;
    hy = topoDe(aqui.y + (prox.y - aqui.y) * k) - Math.sin(Math.PI * k) * (12 + j.pulo.f * 14);
  }
  if (j.caindo) hy += j.caindo * j.caindo * 90;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]">
          {pedra ? 'O AQUEDUTO' : 'OS TELHADOS'} · {j.telhado}/{ts.length - 1}
        </p>
        <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`${j.vidas} corações`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={recente('visto', 0.4) ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div ref={caixa} className="absolute inset-0 z-[5] overflow-hidden" style={{ background: 'linear-gradient(#060818cc, #101a3acc 60%, #05060fee)' }}>
            {/* as luzes da cidade, longe (andam devagar: parece fundo) */}
            {Array.from({ length: 24 }, (_, k) => (
              <span key={k} className="absolute h-1 w-1 bg-[#ffd07a]/50" style={{ left: `${(((k * 61 - camX * 6) % 140) + 140) % 140 - 20}%`, top: `${TOPO + 4 + ((k * 37) % 30)}%` }} aria-hidden />
            ))}
            {/* os telhados (ou os arcos do aqueduto) */}
            {ts.map((t, k) => (
              <div key={k} className="absolute bottom-0" style={{ left: px(t.x), width: larg(t.w), top: `${topoDe(t.y)}%` }} aria-hidden>
                {pedra ? (
                  <div className="absolute inset-0 border-x-2 border-t-4 border-[#4a4038] bg-[#7a6a58]" style={{ backgroundImage: 'linear-gradient(#5a4c40 2px, transparent 2px)', backgroundSize: '100% 14px' }}>
                    <span className="absolute inset-x-[18%] bottom-0 top-[35%] rounded-t-full bg-[#0a0c1a]" />
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-[#3a2a2a]">
                    <span className="absolute inset-x-[-4%] -top-2 h-3 rounded-t-sm bg-[#a04a2a] sm:h-4" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #a04a2a 0 10px, #7a3420 10px 12px)' }} />
                    <span className="absolute left-[30%] top-[25%] h-[16%] w-[18%] bg-[#ffd07a]/40" />
                  </div>
                )}
                {/* a lanterna do vigia */}
                {t.lanterna && (
                  <>
                    <span className="absolute -top-24 left-1/2 w-6 -translate-x-1/2 sm:-top-32 sm:w-8">
                      <Icone nome="lanterna" className="w-full" />
                    </span>
                    {acesa(t, j.t) && <span className="absolute inset-x-[-15%] -top-20 h-20 sm:-top-28 sm:h-28" style={{ background: 'linear-gradient(#ffe08a00, #ffe08a66)', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)' }} />}
                  </>
                )}
                {k === ts.length - 1 && (
                  <span className="absolute -top-10 right-[10%] w-8 sm:-top-12 sm:w-10">
                    <Icone nome="bandeira" className="w-full" />
                  </span>
                )}
              </div>
            ))}
            {/* o vento: a bandeirinha no telhado de agora */}
            {vento !== 0 && !j.pulo && (
              <div className="absolute flex items-center gap-1" style={{ left: px(aqui.x + 0.3), top: `${topoDe(aqui.y) - 16}%` }} aria-hidden>
                <span className="w-6 sm:w-8" style={{ transform: vento < 0 ? 'scaleX(-1)' : undefined }}>
                  <Icone nome="bandeira" className="w-full" />
                </span>
                <span className="whitespace-nowrap rounded bg-black/50 px-1 font-pixel text-[10px] text-[#9fd0ff] sm:text-xs">
                  VENTO {Array.from({ length: Math.ceil(Math.abs(vento) * 3) }, (_, k) => <Icone key={k} nome={vento > 0 ? 'dir' : 'esq'} className="inline-block w-3 align-middle" />)}
                </span>
              </div>
            )}
            {/* o Helios */}
            <div
              className="absolute -translate-x-1/2 -translate-y-full"
              style={{ left: px(j.x), top: `${hy}%`, width: `${(1.1 / VIS) * 100}%`, minWidth: '2.6rem', opacity: j.caindo ? Math.max(0, 1 - j.caindo) : 1 }}
              aria-hidden
            >
              <div style={{ transform: j.carga !== null ? `scaleY(${1 - forca * 0.18})` : undefined, transformOrigin: 'bottom' }} className={j.pulo || j.carga !== null ? '' : 'respirar'}>
                <Retrato quem="helios" />
              </div>
            </div>
            {/* a força */}
            {j.carga !== null || j.ultimaForca !== null ? (
              <div className="absolute bottom-2 left-1/2 h-3 w-[46%] -translate-x-1/2 rounded-sm border border-black bg-black/60 sm:w-[34%]" aria-label="Força do pulo">
                <div className="absolute inset-y-0 left-0 rounded-sm bg-gradient-to-r from-[#ffe08a] to-[#ff8a4a]" style={{ width: `${forca * 100}%` }} />
                {j.ultimaForca !== null && <span className="absolute -top-1 bottom-[-4px] w-0.5 bg-white/80" style={{ left: `${j.ultimaForca * 100}%` }} title="o último pulo" />}
              </div>
            ) : null}
            <p className="absolute inset-x-0 top-[14%] text-center font-pixel text-[9px] sm:text-[11px]" style={{ color: recente('pousou', 1) ? '#9fe8a0' : '#ff8a6a' }}>
              {recente('caiu', 1.4) ? 'CURTO DEMAIS!' : recente('passou', 1.4) ? 'FORTE DEMAIS: PASSOU DO TELHADO!' : recente('visto', 1.4) ? 'A LANTERNA VIU! ESPERE ELA APAGAR.' : recente('pousou', 0.8) ? 'BOA!' : ''}
            </p>
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff8a6a]">O HELIOS CAIU!</p>
                <p className="max-w-sm text-sm text-white/80">Dica: o risquinho branco na barra é a força do último pulo. Caiu curto? Solte um pouco depois dele.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = novoJogo(nivel);
                    jogoRef.current = n;
                    setJogo(n);
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent"
                >
                  TENTAR DE NOVO
                </button>
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-end gap-3">
          <BotaoSegurar
            aria="Pular: segure para carregar, solte para pular"
            onDown={() => (segura.current = true)}
            onUp={() => (segura.current = false)}
            className="controle-toque flex select-none items-center justify-center rounded-lg border-2 border-[#f2c14e] bg-black/55 px-5 font-pixel text-[10px] text-[#f2c14e] active:bg-[#c8962a]/40"
            style={{ touchAction: 'none', minHeight: '4rem', minWidth: '7rem' }}
          >
            SEGURE E SOLTE
          </BotaoSegurar>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: segure espaço (ou seta p/ cima) para carregar e solte para pular</p>}
    </div>
  );
}
