import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { DONO, FASES, ORDEM, TEMPO_TRANCA, VIDAS, ZONA, novoJogo, passo, tocar as tocarRetrato, type Coisa, type Jogo, type Quem } from '@/game/historia/minigames/tunel';
import Icone from '@/ui/pixel/Icones';
import Sprite from '@/ui/pixel/Sprite';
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
const NOME: Record<Quem, string> = { cassius: 'Cassius', octavius: 'Octavius', helios: 'Helios' };
const OBJETO: Record<Quem, string> = { cassius: 'escudo', octavius: 'rede', helios: 'sol' };
const TECLA: Record<string, Quem> = { '1': 'cassius', j: 'cassius', '2': 'octavius', k: 'octavius', '3': 'helios', l: 'helios' };
// os botões dos retratos (embaixo, à direita) e o chão logo acima deles
const BOTAO = 'min(24cqh, 7.5rem)';
const CHAO = `calc(${BOTAO} + 3cqh + 1rem)`;

/** O escudo laranja do Cassius (o mesmo do desenho dele), em pixel. */
const ESCUDO = [
  '.KKKKKKKK.',
  'KOOOOOOOOK',
  'KOOOWWOOOK',
  'KOOOWWOOOK',
  'KOWWWWWWOK',
  'KOWWWWWWOK',
  'KOOOWWOOOK',
  'KOOOWWOOOK',
  'KoOOOOOOoK',
  '.KoOOOOoK.',
  '..KooooK..',
  '...KKKK...',
];
const PALETA_ESCUDO = { K: '#3a1a0a', O: '#f08c50', o: '#c05a2a', W: '#ffe8c0' };
/** O que cada um usa: o escudo (desenhado aqui), a rede e o sol. */
function Ferramenta({ q, className = '' }: { q: Quem; className?: string }) {
  if (q === 'cassius')
    return (
      <span className={`block ${className}`}>
        <Sprite grade={ESCUDO} paleta={PALETA_ESCUDO} className="mx-auto w-[84%]" />
      </span>
    );
  return <Icone nome={q === 'octavius' ? 'rede' : 'sol'} className={className} />;
}

/** A tocha na parede: suporte de ferro e a chama que tremula. */
function Tocha() {
  return (
    <svg viewBox="0 0 8 14" className="w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="1" width="4" height="5" fill="#ff8a3a" className="tocha" />
      <rect x="3" y="0" width="2" height="2" fill="#ffd04a" className="tocha" />
      <rect x="3" y="3" width="2" height="3" fill="#ffe8a0" />
      <rect x="2" y="6" width="4" height="2" fill="#3a3a42" />
      <rect x="3" y="8" width="2" height="5" fill="#5a3a20" />
      <rect x="1" y="12" width="6" height="2" fill="#3a3a42" />
    </svg>
  );
}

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
const LARG: Record<Coisa, string> = { pedra: '13cqh', rato: '14cqh', buraco: '24cqh' };

export function TunelTrancas({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const andou = useRef(0);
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
  const escuro = j.fase === 0 ? 0.15 : j.fase === 1 ? 0.35 : 0.45;
  const atras = ORDEM.filter((q) => q !== j.frente);
  // a dica: só nas coisas que ensinam aparece o desenho de quem resolve
  const comDica = (id: number) => id === 0 || id === 1 || id === 100;
  // o túnel passando (as vigas andam com o grupo; param na tranca e quando alguém espera)
  if (!j.tranca && !j.esperando) andou.current = (j.t - j.faseT) * f.vel;
  const viga = 34; // cqw entre uma viga e outra
  const desloc = andou.current % viga;
  const tr = j.tranca;
  const mostrando = tr ? j.t < tr.mostraAte : false;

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
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: '#16120f', containerType: 'size' }}>
            {/* o túnel: parede de pedra, o teto baixo, as vigas de madeira com tochas passando */}
            <div className="absolute inset-x-0 top-0" style={{ bottom: CHAO, backgroundColor: '#2a2420', backgroundImage: 'linear-gradient(#1c1612 3px, transparent 3px), linear-gradient(90deg, #1c1612 3px, transparent 3px)', backgroundSize: '9cqh 6cqh', backgroundPosition: `${-desloc * 0.5}cqw 0` }} />
            <div className="absolute inset-x-0 top-0 h-[9cqh] border-b-4 border-[#3a2a1a] bg-[#120e0c]" />
            {[0, 1, 2, 3, 4].map((k) => {
              const x = k * viga - desloc + 6;
              return (
                <div key={k} className="absolute top-0" style={{ left: `${x}cqw`, bottom: CHAO, width: '3cqh' }} aria-hidden>
                  <div className="absolute inset-y-0 left-0 w-full border-x-2 border-[#2a1a0c] bg-[#5a3a20]" />
                  <div className="absolute left-[-140%] top-[7cqh] h-[3.5cqh] w-[380%] border-y-2 border-[#2a1a0c] bg-[#6a4426]" />
                  <div className="absolute left-[120%] top-[22cqh] w-[5cqh]">
                    <Tocha />
                  </div>
                </div>
              );
            })}
            <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${escuro})` }} />
            <div className="absolute inset-x-0 bottom-0" style={{ height: CHAO, background: '#3a3028', boxShadow: 'inset 0 4px 0 #5a4a3a', backgroundImage: 'linear-gradient(90deg, transparent 0 85%, #30261e 85%)', backgroundSize: '12cqh 100%', backgroundPosition: `${-desloc}cqw 0` }} />
            {/* as coisas vindo */}
            {j.vindo.map((v) => {
              const D = DESENHO[v.tipo];
              return (
                <div key={v.id} className="absolute -translate-x-1/2" style={{ left: `${v.x}%`, bottom: v.tipo === 'buraco' ? `calc(${CHAO} - 3cqh)` : CHAO, width: LARG[v.tipo] }}>
                  {comDica(v.id) && (
                    <span className={`absolute bottom-full left-1/2 mb-1 block w-[9cqh] -translate-x-1/2 rounded-full border-2 bg-black/80 p-[1.4cqh] ${j.esperando ? 'piscar-suave' : ''}`} style={{ borderColor: COR[DONO[v.tipo]] }}>
                      <Ferramenta q={DONO[v.tipo]} className="w-full" />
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
                <div key={`r${r.id}`} className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${ZONA + (r.certo ? 2 : -6)}%`, bottom: r.tipo === 'buraco' ? `calc(${CHAO} - 3cqh)` : CHAO, width: LARG[r.tipo], opacity: 1 - (j.t - r.t) / 0.7 }}>
                  {r.certo && r.tipo === 'rato' && <Icone nome="rede" className="absolute inset-0 z-[2] w-full" />}
                  {r.certo && r.tipo === 'buraco' && <span className="absolute -top-[300%] left-1/2 h-[300%] w-[60%] -translate-x-1/2" style={{ background: 'linear-gradient(to bottom, rgba(255,208,74,0), rgba(255,208,74,0.55))' }} />}
                  {r.tipo === 'pedra' ? <Pedra x={ZONA} /> : r.tipo === 'rato' ? <Rato x={ZONA} /> : <Buraco claro={r.certo} />}
                </div>
              ))}
            {/* os três: um na frente, dois atrás */}
            {atras.map((q, k) => (
              <div key={q} className="absolute transition-all duration-200" style={{ left: `calc(1cqw + ${k * 9}cqh)`, bottom: CHAO, height: '24cqh', aspectRatio: '46 / 52', filter: 'brightness(0.55)' }} aria-hidden>
                <Retrato quem={q} />
              </div>
            ))}
            <div className="absolute transition-all duration-200" style={{ left: `calc(${ZONA}% - 27cqh)`, bottom: CHAO, height: '31cqh', aspectRatio: '46 / 52', opacity: trocando ? 0.4 : 1, filter: `drop-shadow(0 0 6px ${COR[j.frente]})` }} aria-hidden>
              <div className={j.resolvidos.some((r) => r.certo && j.t - r.t < 0.25) ? 'pose-golpe' : ''}>
                <Retrato quem={j.frente} />
              </div>
              {/* o que ele usa, na mão da frente */}
              <span className="absolute right-[-6%] top-[38%] block w-[34%]">
                <Ferramenta q={j.frente} className="w-full" />
              </span>
            </div>
            {/* a tranca: o segredo pisca e some; os desenhos embaixo são os botões */}
            {tr && (
              <div className="absolute flex flex-col items-center justify-between gap-[1.5cqh] rounded border-4 border-[#5a4a3a] bg-[#2a2018] p-[1.5cqh]" style={{ left: '36%', right: '3%', top: '11cqh', bottom: CHAO }}>
                <div className="flex w-full items-center gap-2">
                  <Icone nome="cadeado" className="w-6 shrink-0 sm:w-9" />
                  <div className="h-2.5 flex-1 overflow-hidden rounded bg-black/60">
                    <div className="h-full bg-[#f2c14e]" style={{ width: `${Math.max(0, Math.min(1, (tr.ate - j.t) / TEMPO_TRANCA)) * 100}%` }} />
                  </div>
                  <span className="shrink-0 font-pixel text-[8px] sm:text-[10px]" style={{ color: mostrando ? '#ffe08a' : '#9fe8a0' }}>
                    {mostrando ? 'GUARDE!' : 'DE MEMÓRIA!'}
                  </span>
                </div>
                <div className="flex min-h-0 w-full flex-1 items-center justify-center gap-[2%]">
                  {f.tranca.map((q, k) => {
                    const feito = k < tr.feitos;
                    return (
                      <span key={k} className="flex h-[12cqh] w-[12cqh] max-w-[17%] shrink-0 items-center justify-center rounded border-2 p-[1cqh]" style={{ borderColor: feito ? '#9fe8a0' : mostrando ? COR[q] : '#6a5a48', background: feito ? '#2a5a2a' : '#000000aa' }}>
                        {(feito || mostrando) && <Ferramenta q={q} className="w-full" />}
                        {!feito && !mostrando && <span className="block h-[18%] w-[18%] bg-[#6a5a48]" />}
                      </span>
                    );
                  })}
                </div>
                <div className="flex w-full shrink-0 justify-center gap-[3%]">
                  {ORDEM.map((q) => (
                    <button
                      key={q}
                      type="button"
                      aria-label={`Desenho do ${OBJETO[q]}`}
                      disabled={etapa !== 'jogo'}
                      onPointerDown={(ev) => {
                        ev.preventDefault();
                        escolher(q);
                      }}
                      onContextMenu={(ev) => ev.preventDefault()}
                      className="flex h-[min(15cqh,5.5rem)] min-h-12 flex-1 select-none items-center justify-center rounded-lg border-2 bg-black/70 p-[1cqh] active:scale-95"
                      style={{ borderColor: COR[q], maxWidth: '7rem', opacity: mostrando ? 0.45 : 1, touchAction: 'none' }}
                    >
                      <Ferramenta q={q} className="h-full w-auto [&>svg]:h-full [&_svg]:h-full" />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {abriu && <p className="pointer-events-none absolute inset-x-0 top-[24%] text-center font-pixel text-xs text-[#9fe8a0] [text-shadow:2px_2px_0_#000] sm:text-base">TRANCA ABERTA!</p>}
            {/* os três retratos para escolher quem vai na frente */}
            {etapa === 'jogo' && (
              <div className="absolute bottom-[3cqh] right-[3%] flex gap-2" style={{ height: BOTAO }}>
                {ORDEM.map((q, k) => (
                  <button
                    key={q}
                    type="button"
                    aria-label={`${k + 1}: ${NOME[q]} na frente`}
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      escolher(q);
                    }}
                    onContextMenu={(ev) => ev.preventDefault()}
                    className={`controle-toque relative flex aspect-square h-full min-h-12 select-none items-end justify-center overflow-hidden rounded-lg border-2 bg-black/60 ${j.esperando === q ? 'piscar-suave' : ''}`}
                    style={{ borderColor: q === j.frente || j.esperando === q ? COR[q] : '#ffffff33', boxShadow: q === j.frente ? `0 0 10px ${COR[q]}` : j.esperando === q ? `0 0 18px 4px ${COR[q]}` : undefined, touchAction: 'none' }}
                  >
                    <span className="block w-[80%]">
                      <Retrato quem={q} />
                    </span>
                    <span className="absolute left-[4%] top-[4%] block w-[36%] rounded bg-black/70 p-[4%]">
                      <Ferramenta q={q} className="w-full" />
                    </span>
                  </button>
                ))}
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff5a5a]">O TÚNEL FECHOU</p>
                <p className="max-w-sm text-sm text-white/80">Troque ANTES de chegar: pedra é do Cassius, rato do Octavius, buraco do Helios. Na tranca, guarde os desenhos enquanto piscam. Você volta na tranca {j.fase + 1}.</p>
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
