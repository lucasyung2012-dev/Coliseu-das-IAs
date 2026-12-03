import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { DONO, FASES, ORDEM, TEMPO_TRANCA, VIDAS, ZONA, novoJogo, passo, tocar as tocarRetrato, type Coisa, type Jogo, type Quem } from '@/game/historia/minigames/tunel';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * O TÚNEL DAS TRÊS TRANCAS (refeito em 03/12/2026; era o "revezamento").
 * Você só escolhe quem vai na frente (os três retratos embaixo); quem está na frente resolve sozinho
 * a coisa dele. Cada fase acaba numa tranca: toque nos desenhos na ordem.
 * Lógica em game/historia/minigames/tunel.ts.
 */
const COR: Record<Quem, string> = { cassius: '#f08c50', octavius: '#4ef0dc', helios: '#ffd04a' };
const FERRAMENTA: Record<Quem, NomeIcone> = { cassius: 'escudo', octavius: 'rede', helios: 'sol' };
const TECLA: Record<string, Quem> = { '1': 'cassius', j: 'cassius', '2': 'octavius', k: 'octavius', '3': 'helios', l: 'helios' };
const CHAO = 34; // a linha do chão (em % de baixo)

function Pedra({ x }: { x: number }) {
  return (
    <svg viewBox="0 0 20 20" className="w-full" style={{ rotate: `${-x * 9}deg` }}>
      <circle cx="10" cy="10" r="9" fill="#7a7a84" stroke="#3a3a42" strokeWidth="1.2" />
      <circle cx="7" cy="7" r="2" fill="#5a5a64" />
      <circle cx="13" cy="12" r="2.6" fill="#5a5a64" />
      <circle cx="8" cy="14" r="1.2" fill="#9a9aa4" />
    </svg>
  );
}
function Rato({ x }: { x: number }) {
  const passo = Math.floor(x / 2) % 2;
  return (
    <svg viewBox="0 0 24 14" className="w-full">
      <path d="M22 9 C25 6 22 2 20 5" stroke="#8a6a2a" strokeWidth="1" fill="none" />
      <ellipse cx="13" cy="8" rx="8" ry="4.5" fill="#c8962a" stroke="#6a4a10" strokeWidth="0.8" />
      <circle cx="5.5" cy="7" r="3.2" fill="#c8962a" stroke="#6a4a10" strokeWidth="0.8" />
      <circle cx="6" cy="3.6" r="1.6" fill="#e8b84a" stroke="#6a4a10" strokeWidth="0.6" />
      <circle cx="4.4" cy="6.4" r="0.8" fill="#ff3a3a" />
      <rect x="12" y="1" width="2" height="3" fill="#8a8a94" />
      <rect x="10" y="0" width="6" height="1.6" rx="0.8" fill="#aaaab4" />
      <rect x={passo ? 8 : 9} y="11.5" width="1.4" height="2.5" fill="#6a4a10" />
      <rect x={passo ? 16 : 15} y="11.5" width="1.4" height="2.5" fill="#6a4a10" />
    </svg>
  );
}
function Buraco({ claro }: { claro?: boolean }) {
  return (
    <svg viewBox="0 0 30 8" className="w-full">
      <ellipse cx="15" cy="4" rx="14" ry="3.6" fill={claro ? '#3a2a1a' : '#000'} stroke="#2a1a3a" strokeWidth="1" />
      <ellipse cx="15" cy="4.6" rx="10" ry="2.2" fill="#000" />
      {claro && <ellipse cx="15" cy="3" rx="13" ry="1" fill="#ffd04a" opacity="0.35" />}
    </svg>
  );
}
const DESENHO: Record<Coisa, (p: { x: number; claro?: boolean }) => JSX.Element> = { pedra: Pedra, rato: Rato, buraco: Buraco };
const LARG: Record<Coisa, string> = { pedra: '8%', rato: '8%', buraco: '13%' };

export function TunelTrancas({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const pausado = usePausado();

  const escolher = (q: Quem) => {
    if (etapa !== 'jogo') return;
    desbloquear();
    const velho = jogoRef.current;
    const n = tocarRetrato(velho, q);
    for (const av of n.avisos.slice(velho.avisos.length)) {
      if (av.tipo === 'troca') tocar('clique');
      if (av.tipo === 'clique') tocar('selecionar');
      if (av.tipo === 'errou-tranca') tocar('dano');
      if (av.tipo === 'abriu') tocar('trombeta');
      if (av.tipo === 'acabou') tocar(n.fim === 'ganhou' ? 'fanfarra' : 'derrota');
    }
    jogoRef.current = n;
    if (n.fim) setEtapa(n.fim === 'ganhou' ? 'fim' : 'perdeu');
    setJogo(n);
  };
  const escolherRef = useRef(escolher);
  escolherRef.current = escolher;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const q = TECLA[ev.key.toLowerCase()];
      if (!q || ev.repeat) return;
      ev.preventDefault();
      escolherRef.current(q);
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
      const novo = passo(velho, dt);
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'certo') tocar('escudoMetal');
        if (av.tipo === 'ai' || av.tipo === 'errou-tranca') tocar('dano');
        if (av.tipo === 'tranca') tocar('portao');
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
  const f = FASES[j.fase]!;
  const trocando = j.t < j.trocandoAte;
  const ai = j.avisos.some((a) => (a.tipo === 'ai' || a.tipo === 'errou-tranca') && j.t - a.t < 0.45);
  const abriu = j.avisos.some((a) => a.tipo === 'abriu' && j.t - a.t < 1.4);
  const escuro = j.fase === 0 ? 0.25 : j.fase === 1 ? 0.45 : 0.55;
  const atras = ORDEM.filter((q) => q !== j.frente);
  // a dica: só na primeira de cada coisa nova aparece o desenho de quem resolve
  const comDica = (id: number, tipo: Coisa) => (j.fase === 0 && id < 2) || (j.fase === 1 && tipo === 'buraco' && id === 100);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          TRANCA {j.fase + 1}/{FASES.length}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
          {Array.from({ length: VIDAS }, (_, k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={ai ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: '#16120f' }}>
            {/* o túnel: parede de pedra, tochas, o chão */}
            <div className="absolute inset-x-0 top-0" style={{ bottom: `${CHAO}%`, backgroundImage: 'repeating-linear-gradient(0deg, #2a2420 0 18%, #201a16 18% 20%), repeating-linear-gradient(90deg, transparent 0 12%, #201a16 12% 12.6%)' }} />
            {[18, 50, 82].map((x) => (
              <span key={x} className="absolute" style={{ left: `${x}%`, top: '22%' }}>
                <Icone nome="fogo" className="tocha w-4 sm:w-6" />
              </span>
            ))}
            <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${escuro})` }} />
            <div className="absolute inset-x-0 bottom-0" style={{ height: `${CHAO}%`, background: '#3a3028', boxShadow: 'inset 0 4px 0 #5a4a3a' }} />
            {/* as coisas vindo */}
            {j.vindo.map((v) => {
              const D = DESENHO[v.tipo];
              return (
                <div key={v.id} className="absolute -translate-x-1/2" style={{ left: `${v.x}%`, bottom: `${v.tipo === 'buraco' ? CHAO - 3 : CHAO}%`, width: LARG[v.tipo] }}>
                  {comDica(v.id, v.tipo) && (
                    <span className="absolute bottom-full left-1/2 mb-1 block w-[70%] min-w-6 -translate-x-1/2 rounded-full border-2 bg-black/70 p-[8%]" style={{ borderColor: COR[DONO[v.tipo]] }}>
                      <Icone nome={FERRAMENTA[DONO[v.tipo]]} className="w-full" />
                    </span>
                  )}
                  <D x={v.x} />
                </div>
              );
            })}
            {/* o que acabou de acontecer na frente */}
            {j.resolvidos
              .filter((r) => j.t - r.t < 0.7)
              .map((r) => (
                <div key={`r${r.id}`} className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${ZONA + (r.certo ? 2 : -6)}%`, bottom: `${r.tipo === 'buraco' ? CHAO - 3 : CHAO}%`, width: LARG[r.tipo], opacity: 1 - (j.t - r.t) / 0.7 }}>
                  {r.certo && r.tipo === 'rato' && <Icone nome="rede" className="absolute inset-0 z-[2] w-full" />}
                  {r.certo && r.tipo === 'buraco' && <span className="absolute -top-[300%] left-1/2 h-[300%] w-[60%] -translate-x-1/2" style={{ background: 'linear-gradient(to bottom, rgba(255,208,74,0), rgba(255,208,74,0.55))' }} />}
                  {r.tipo === 'pedra' ? <Pedra x={ZONA} /> : r.tipo === 'rato' ? <Rato x={ZONA} /> : <Buraco claro={r.certo} />}
                </div>
              ))}
            {/* os três: um na frente, dois atrás */}
            {atras.map((q, k) => (
              <div key={q} className="absolute transition-all duration-200" style={{ left: `${2 + k * 5}%`, bottom: `${CHAO}%`, width: '8%', filter: 'brightness(0.55)' }} aria-hidden>
                <Retrato quem={q} />
              </div>
            ))}
            <div className="absolute transition-all duration-200" style={{ left: `${ZONA - 13}%`, bottom: `${CHAO}%`, width: '11%', opacity: trocando ? 0.4 : 1, filter: `drop-shadow(0 0 6px ${COR[j.frente]})` }} aria-hidden>
              <div className={j.resolvidos.some((r) => r.certo && j.t - r.t < 0.25) ? 'pose-golpe' : ''}>
                <Retrato quem={j.frente} />
              </div>
            </div>
            {/* a tranca */}
            {j.tranca && (
              <div className="absolute flex flex-col items-center gap-1 rounded border-4 border-[#5a4a3a] bg-[#2a2018] p-[1%]" style={{ left: '40%', right: '8%', bottom: `${CHAO}%`, top: '10%' }}>
                <div className="h-2 w-[80%] overflow-hidden rounded bg-black/60">
                  <div className="h-full bg-[#f2c14e]" style={{ width: `${Math.max(0, (j.tranca.ate - j.t) / TEMPO_TRANCA) * 100}%` }} />
                </div>
                <div className="flex flex-1 items-center justify-center gap-[3%]">
                  {f.tranca.map((q, k) => (
                    <span key={k} className={`flex aspect-square w-[16%] min-w-8 items-center justify-center rounded border-2 p-[2%] ${k === j.tranca!.feitos ? 'piscar-suave' : ''}`} style={{ borderColor: k < j.tranca!.feitos ? '#9fe8a0' : COR[q], background: k < j.tranca!.feitos ? '#2a5a2a' : '#000000aa', opacity: k < j.tranca!.feitos ? 0.6 : 1 }}>
                      <Icone nome={FERRAMENTA[q]} className="w-full" />
                    </span>
                  ))}
                </div>
                <Icone nome="cadeado" className="w-6 sm:w-9" />
              </div>
            )}
            {abriu && <p className="pointer-events-none absolute inset-x-0 top-[24%] text-center font-pixel text-xs text-[#9fe8a0] [text-shadow:2px_2px_0_#000] sm:text-base">TRANCA ABERTA!</p>}
            {/* os três retratos para escolher quem vai na frente */}
            {etapa === 'jogo' && (
              <div className="absolute bottom-[3%] right-[3%] flex gap-2" style={{ height: `${CHAO - 8}%` }}>
                {ORDEM.map((q, k) => (
                  <button
                    key={q}
                    type="button"
                    aria-label={`${k + 1}: ${q === 'cassius' ? 'Cassius' : q === 'octavius' ? 'Octavius' : 'Helios'} na frente`}
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      escolher(q);
                    }}
                    onContextMenu={(ev) => ev.preventDefault()}
                    className="controle-toque relative flex aspect-square h-full min-h-12 select-none items-end justify-center overflow-hidden rounded-lg border-2 bg-black/60"
                    style={{ borderColor: q === j.frente ? COR[q] : '#ffffff33', boxShadow: q === j.frente ? `0 0 10px ${COR[q]}` : undefined, touchAction: 'none' }}
                  >
                    <span className="block w-[80%]">
                      <Retrato quem={q} />
                    </span>
                    <span className="absolute left-[4%] top-[4%] block w-[36%] rounded bg-black/70 p-[4%]">
                      <Icone nome={FERRAMENTA[q]} className="w-full" />
                    </span>
                  </button>
                ))}
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff5a5a]">O TÚNEL FECHOU</p>
                <p className="max-w-sm text-sm text-white/80">Troque ANTES de chegar: pedra é do Cassius, rato do Octavius, buraco do Helios. Você volta na tranca {j.fase + 1}.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = novoJogo(j.fase);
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
    </div>
  );
}
