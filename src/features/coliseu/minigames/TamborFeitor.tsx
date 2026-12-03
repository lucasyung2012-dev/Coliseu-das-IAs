import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { INICIO_TRECHO, NOTAS, TRECHOS, novoJogo, passo, type Entrada, type Jogo, type Lado } from '@/game/historia/minigames/remar';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * O TAMBOR DO FEITOR (refeito em 03/12/2026; era o "remar"). Ritmo de 2 pistas: TUM (esquerda) e
 * TÁ (direita) descem até a linha; reme no tempo. Lógica em game/historia/minigames/remar.ts.
 */
const QUEDA = 1.7; // segundos que a batida leva descendo
const LINHA = 74; // % da altura

const COR: Record<Lado, { fundo: string; borda: string; nome: string }> = {
  e: { fundo: '#c83a2a', borda: '#ff8a6a', nome: 'TUM' },
  d: { fundo: '#2a6ac8', borda: '#8ac8ff', nome: 'TÁ' },
};

export function TamborFeitor({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const ent = useRef<Entrada>({ e: false, d: false });
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (ev.repeat) return;
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a', 'f'].includes(k)) ent.current.e = true;
      else if (['arrowright', 'd', 'l', 'j'].includes(k)) ent.current.d = true;
      else return;
      ev.preventDefault();
      desbloquear();
    };
    window.addEventListener('keydown', baixo);
    return () => window.removeEventListener('keydown', baixo);
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, ent.current, dt);
      ent.current = { e: false, d: false };
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo && v.lado === av.lado)) continue;
        if (av.tipo === 'tum') tocar('tambor');
        if (av.tipo === 'ta') tocar('martelo');
        if (av.tipo === 'remou') tocar('remo');
        if (av.tipo === 'errou' || av.tipo === 'atoa') tocar('falha');
        if (av.tipo === 'trecho') tocar('trombeta');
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
  const trecho = Math.max(0, INICIO_TRECHO.filter((t) => t - 1.5 <= j.t).length - 1);
  const ultimo = (lado: Lado, tipos: string[], s: number) => [...j.avisos].reverse().find((a) => a.lado === lado && tipos.includes(a.tipo) && j.t - a.t < s);
  const remou = (lado: Lado) => !!ultimo(lado, ['remou'], 0.25);
  const batida = j.avisos.some((a) => (a.tipo === 'tum' || a.tipo === 'ta') && j.t - a.t < 0.12);
  const maisRapido = j.avisos.some((a) => a.tipo === 'trecho' && j.t - a.t < 1.5) || INICIO_TRECHO.some((t, k) => k > 0 && j.t > t - 2 && j.t < t);

  const remo = (lado: Lado) => (
    <button
      type="button"
      aria-label={lado === 'e' ? 'Remo da esquerda (TUM)' : 'Remo da direita (TÁ)'}
      className="controle-toque flex flex-1 select-none items-center justify-center gap-2 rounded-lg border-2 bg-black/55 font-pixel text-xs active:brightness-150"
      style={{ touchAction: 'none', minHeight: '4rem', borderColor: COR[lado].borda, color: COR[lado].borda }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        desbloquear();
        ent.current[lado] = true;
      }}
      onContextMenu={(ev) => ev.preventDefault()}
    >
      {lado === 'e' ? <><Icone nome="esq" className="inline-block w-4 align-middle" /> {COR.e.nome}</> : <>{COR.d.nome} <Icone nome="dir" className="inline-block w-4 align-middle" /></>}
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          O TAMBOR DO FEITOR · TRECHO {trecho + 1}/{TRECHOS.length}
        </p>
        <span className="inline-flex shrink-0 items-center gap-1" aria-label={`Ritmo da galé: ${Math.round(j.ritmo * 100)}%`}>
          <span className="font-pixel text-[8px] text-[#f4e2b4]">RITMO</span>
          <span className="relative h-2.5 w-20 rounded-sm border border-black bg-black/60 sm:w-28">
            <span className="absolute inset-y-0 left-0 rounded-sm" style={{ width: `${j.ritmo * 100}%`, background: j.ritmo < 0.3 ? '#ff5a4a' : '#7ad06a' }} />
          </span>
        </span>
      </div>
      <Palco lugar={lugar} className={batida ? 'brightness-110' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden bg-black/65">
            {/* o Feitor e o tambor */}
            <div className="absolute right-[3%] top-[10%] flex w-[22%] max-w-36 items-end gap-1 sm:w-[16%]" aria-hidden>
              <div className={`w-[60%] ${batida ? 'tremer' : ''}`}>
                <Retrato quem="feitor" />
              </div>
              <div className={`w-[40%] transition-transform duration-75 ${batida ? 'scale-110' : ''}`}>
                <Icone nome="tambor" className="w-full" />
              </div>
            </div>
            {/* o Octavius no remo */}
            <div className="absolute bottom-[6%] left-[2%] w-[22%] max-w-40 sm:w-[16%]" aria-hidden>
              <Retrato quem="octavius" />
              <svg viewBox="0 0 40 20" className="absolute -bottom-[8%] left-[20%] w-[140%]">
                <g style={{ transform: `rotate(${remou('e') || remou('d') ? -18 : 8}deg)`, transformOrigin: '6px 10px', transition: 'transform 120ms' }}>
                  <rect x="4" y="9" width="30" height="2" fill="#8a5a2a" />
                  <rect x="30" y="7" width="8" height="6" rx="1" fill="#6a3a1a" />
                </g>
              </svg>
            </div>
            {/* as duas pistas */}
            {(['e', 'd'] as Lado[]).map((lado) => {
              const nota = ultimo(lado, ['perfeito', 'bom', 'errou', 'atoa'], 0.6);
              return (
                <div key={lado} className="absolute top-0 h-full w-[17%] sm:w-[11%]" style={{ left: lado === 'e' ? '33%' : '50%' }}>
                  <div className="absolute inset-x-[10%] inset-y-0 rounded-sm" style={{ background: `linear-gradient(transparent, ${COR[lado].fundo}33)` }} />
                  {/* a linha de remar */}
                  <div
                    className="absolute left-1/2 aspect-square w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full border-4"
                    style={{ top: `${LINHA}%`, borderColor: COR[lado].borda, background: remou(lado) ? `${COR[lado].borda}88` : '#00000066' }}
                  />
                  {NOTAS.filter((n) => n.lado === lado && !j.feitas[n.id] && n.t - j.t < QUEDA && n.t - j.t > -0.3).map((n) => (
                    <div
                      key={n.id}
                      className="absolute left-1/2 flex aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 font-pixel text-[8px] text-white sm:text-[10px]"
                      style={{ top: `${LINHA - ((n.t - j.t) / QUEDA) * (LINHA - 4)}%`, background: COR[lado].fundo, borderColor: COR[lado].borda }}
                    >
                      {COR[lado].nome}
                    </div>
                  ))}
                  {nota && (
                    <span
                      className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-pixel text-[8px] sm:text-[10px]"
                      style={{ top: `${LINHA + 8}%`, color: nota.tipo === 'perfeito' ? '#ffe08a' : nota.tipo === 'bom' ? '#9fe8a0' : '#ff8a6a' }}
                    >
                      {nota.tipo === 'perfeito' ? 'PERFEITO!' : nota.tipo === 'bom' ? 'BOM' : nota.tipo === 'errou' ? 'PERDEU' : 'À TOA'}
                    </span>
                  )}
                </div>
              );
            })}
            {maisRapido && <p className="absolute inset-x-0 top-[40%] text-center font-pixel text-xs text-[#f2c14e] sm:text-sm">MAIS RÁPIDO!</p>}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff8a6a]">"VAI LIMPAR O CASCO POR FORA!"</p>
                <p className="max-w-sm text-sm text-white/80">Dica: escute o tambor. TUM grave é a esquerda, TÁ agudo é a direita. Reme quando a batida encostar no círculo.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = novoJogo();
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
        <div className="flex items-end justify-between gap-3">
          {remo('e')}
          {remo('d')}
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: seta esq. (ou A) remo da esquerda · seta dir. (ou D) remo da direita</p>}
    </div>
  );
}
