import { useEffect, useRef, useState, type ReactNode } from 'react';
import Icone from '@/ui/pixel/Icones';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from './Cenas';
import { Retrato } from './Cenarios';

/**
 * Os minigames do Ludus no Capítulo 3 (docs/HISTORIA.md, seção 6), pedido do Lucas
 * em 21/11/2026: dois só de cada gladiador e um dos três juntos.
 * - Cassius: A FORJA DO BRUTUS (martelar no ritmo) e MEMÓRIA DOS GOLPES (repetir a sequência);
 * - Octavius: CORRIDA DO PÁTIO (pular e abaixar) e TORRE DE CAIXOTES (empilhar balançando);
 * - Os três: OS TRÊS CONTRA A MURALHA (cada um cuida de uma faixa; você joga a sua).
 */

type Fase = 'antes' | 'jogo' | 'ok' | 'perdeu';

function Vidas({ n, max }: { n: number; max: number; icone?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5 font-pixel text-[10px] sm:text-xs" aria-label={`${n} chances`}>
      {Array.from({ length: max }, (_, k) => (
        <span key={k} className={k < n ? '' : 'opacity-25'}>
          <Icone nome="coracao" className="inline-block w-[1.1em] align-middle" />
        </span>
      ))}
    </span>
  );
}

function Perdeu({ titulo, dica, onDeNovo }: { titulo: string; dica: string; onDeNovo: () => void }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/80 p-3 text-center">
      <p className="font-pixel text-sm text-[#ff5a5a] sm:text-base">{titulo}</p>
      <p className="max-w-sm text-sm text-white/80">{dica}</p>
      <button type="button" autoFocus onClick={onDeNovo} className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent">
        ↻ TENTAR DE NOVO
      </button>
    </div>
  );
}

function useTique(ligado: boolean, ms: number, fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!ligado) return;
    const id = window.setInterval(() => ref.current(), ms);
    return () => window.clearInterval(id);
  }, [ligado, ms]);
}

function BotaoGrande({ children, onApertar, disabled, cor = '#f2c14e' }: { children: ReactNode; onApertar: () => void; disabled?: boolean; cor?: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(ev) => {
        ev.preventDefault();
        desbloquear();
        onApertar();
      }}
      className="pixel-box select-none py-4 font-pixel text-xs active:translate-y-0.5 disabled:opacity-40"
      style={{ color: cor, boxShadow: `0 0 0 2px ${cor}` }}
    >
      {children}
    </button>
  );
}

interface Base {
  lugar: Lugar;
  antes?: Fala[];
  depois: Fala[];
  onFim: () => void;
}

// ---------- OCTAVIUS 1: CORRIDA DO PÁTIO ----------
// O Brutus joga coisas: barril rolando (PULE) e saco voando (ABAIXE).
interface Obstaculo {
  id: number;
  tipo: 'barril' | 'saco';
  nasceu: number;
}
const TOTAL_CORRIDA = 16;

export function MinigameCorrida({ lugar, antes, depois, onFim }: Base) {
  const [fase, setFase] = useState<Fase>(antes?.length ? 'antes' : 'jogo');
  const [obs, setObs] = useState<Obstaculo[]>([]);
  const [agora, setAgora] = useState(0);
  const [pose, setPose] = useState<'corre' | 'pulo' | 'abaixa'>('corre');
  const [passados, setPassados] = useState(0);
  const [vidas, setVidas] = useState(3);
  const seq = useRef(0);
  const proximo = useRef(0);
  const poseAte = useRef(0);
  const VOO = 2200;

  const comecar = () => {
    setObs([]);
    setPassados(0);
    setVidas(3);
    seq.current = 0;
    proximo.current = Date.now() + 1000;
    setFase('jogo');
  };
  useEffect(() => {
    if (fase === 'jogo' && seq.current === 0) proximo.current = Date.now() + 1000;
  }, [fase]);

  useTique(fase === 'jogo', 40, () => {
    const t = Date.now();
    setAgora(t);
    if (t > poseAte.current && pose !== 'corre') setPose('corre');
    if (seq.current < TOTAL_CORRIDA && t >= proximo.current) {
      seq.current += 1;
      setObs((o) => [...o, { id: seq.current, tipo: Math.random() < 0.5 ? 'barril' : 'saco', nasceu: t }]);
      proximo.current = t + Math.max(700, 1500 - seq.current * 45);
    }
    // Chegou no Octavius (posição 20%): ele estava na pose certa?
    for (const o of obs) {
      if (t - o.nasceu >= VOO * 0.86) {
        const certo = (o.tipo === 'barril' && pose === 'pulo') || (o.tipo === 'saco' && pose === 'abaixa');
        setObs((x) => x.filter((y) => y.id !== o.id));
        if (certo) {
          tocar('selecionar');
          setPassados((p) => p + 1);
        } else {
          tocar('falha');
          if (vidas <= 1) {
            setFase('perdeu');
            return;
          }
          setVidas((v) => v - 1);
          setPassados((p) => p + 1);
        }
      }
    }
    if (passados >= TOTAL_CORRIDA) {
      tocar('fanfarra');
      setFase('ok');
    }
  });

  const fazer = (p: 'pulo' | 'abaixa') => {
    if (fase !== 'jogo') return;
    setPose(p);
    poseAte.current = Date.now() + 450;
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          CORRIDA DO PÁTIO: barril, PULE! Saco voando, ABAIXE! {Math.min(passados, TOTAL_CORRIDA)}/{TOTAL_CORRIDA}
        </p>
        <Vidas n={vidas} max={3} icone="" />
      </div>
      <Palco lugar={lugar}>
        {/* A CORRIDA (redesenhada, 22/11/2026): a areia passando embaixo, a poeira dos pés, a sombra
            de cada coisa no chão e o Brutus arremessando. */}
        <div className="chao-corre pointer-events-none absolute inset-x-0 bottom-[6%] z-[5] h-[8%]" aria-hidden />
        <span className="pointer-events-none absolute bottom-[10%] left-[20%] z-[6] block h-[3%] w-[10%] -translate-x-1/2 rounded-[50%] bg-black/40" style={{ scale: pose === 'pulo' ? '0.6' : '1' }} aria-hidden />
        {pose === 'corre' && fase === 'jogo' && (
          <span className="poeira-corre pointer-events-none absolute bottom-[11%] left-[13%] z-[6] block h-[5%] w-[5%] rounded-full bg-[#d8c8a0]" aria-hidden />
        )}
        <div
          className="absolute left-[20%] z-10 w-[14%] -translate-x-1/2 transition-[bottom] duration-100"
          style={{ bottom: pose === 'pulo' ? '34%' : '12%', scale: pose === 'abaixa' ? '1 0.6' : undefined, transformOrigin: 'bottom' }}
          aria-hidden
        >
          <div className={pose === 'corre' ? 'andar' : ''}>
            <Retrato quem="octavius" />
          </div>
        </div>
        <div className="absolute bottom-[12%] right-[4%] z-10 w-[16%]" aria-hidden>
          <div key={obs.length ? obs[obs.length - 1]!.id : 0} className={obs.length ? 'arremessa' : 'respirar'}>
            <Retrato quem="brutus" espelhar />
          </div>
        </div>
        {fase === 'jogo' &&
          obs.map((o) => {
            const p = Math.min(1, (agora - o.nasceu) / VOO);
            return (
              <span
                key={o.id}
                className="absolute z-20 -translate-x-1/2 text-3xl sm:text-5xl"
                style={{ left: `${88 - p * 80}%`, bottom: o.tipo === 'barril' ? '12%' : '40%', rotate: o.tipo === 'barril' ? `${-p * 900}deg` : undefined }}
                aria-hidden
              >
                <Icone nome={o.tipo === 'barril' ? 'barril' : 'saco'} className="inline-block w-[1em]" />
              </span>
            );
          })}
        {/* a sombra de cada coisa no chão (o saco voa alto: a sombra fica pequena) */}
        {fase === 'jogo' &&
          obs.map((o) => {
            const p = Math.min(1, (agora - o.nasceu) / VOO);
            return (
              <span
                key={`s${o.id}`}
                className="pointer-events-none absolute bottom-[10%] z-[6] block h-[3%] -translate-x-1/2 rounded-[50%] bg-black/40"
                style={{ left: `${88 - p * 80}%`, width: o.tipo === 'barril' ? '7%' : '4%' }}
                aria-hidden
              />
            );
          })}
        {fase === 'antes' && antes && <Falas falas={antes} onFim={() => setFase('jogo')} />}
        {fase === 'perdeu' && <Perdeu titulo="DERRUBADO NA AREIA" dica="Barril rola no chão: PULE. Saco voa alto: ABAIXE. Aperte quando estiver bem perto." onDeNovo={comecar} />}
        {fase === 'ok' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      <div className="grid grid-cols-2 gap-2">
        <BotaoGrande disabled={fase !== 'jogo'} onApertar={() => fazer('pulo')}>
          PULAR
        </BotaoGrande>
        <BotaoGrande disabled={fase !== 'jogo'} onApertar={() => fazer('abaixa')} cor="#5ab0ff">
          ABAIXAR
        </BotaoGrande>
      </div>
    </div>
  );
}

// ---------- OCTAVIUS 2: TORRE DE CAIXOTES ----------
// O caixote balança no guindaste; solte em cima da torre. O que sobrar para fora, cai.
const ALTURA_TORRE = 8;

export function MinigameTorre({ lugar, antes, depois, onFim }: Base) {
  const [fase, setFase] = useState<Fase>(antes?.length ? 'antes' : 'jogo');
  const [torre, setTorre] = useState<{ x: number; w: number }[]>([{ x: 40, w: 20 }]);
  const [t, setT] = useState(0);
  const [caindo, setCaindo] = useState(false);
  // O pedaço que sobrou para fora e cai girando.
  const [pedaco, setPedaco] = useState<{ x: number; w: number; k: number; id: number } | null>(null);
  const topo = torre[torre.length - 1]!;
  const w = topo.w;
  // Balança de um lado para o outro, cada vez mais rápido.
  const x = 10 + (Math.sin(t * (0.05 + torre.length * 0.008)) + 1) * (80 - w) * 0.5;

  useTique(fase === 'jogo' && !caindo, 30, () => setT((v) => v + 1));

  const soltar = () => {
    if (fase !== 'jogo' || caindo) return;
    const esq = Math.max(x, topo.x);
    const dir = Math.min(x + w, topo.x + topo.w);
    const sobra = dir - esq;
    setCaindo(true);
    window.setTimeout(() => setCaindo(false), 250);
    if (sobra < 3) {
      tocar('falha');
      setFase('perdeu');
      return;
    }
    tocar('escudoMetal');
    // O pedaço que ficou para fora cai.
    if (w - sobra > 0.5) setPedaco({ x: x < topo.x ? x : esq + sobra, w: w - sobra, k: torre.length, id: Date.now() });
    const nova = [...torre, { x: esq, w: sobra }];
    setTorre(nova);
    if (nova.length - 1 >= ALTURA_TORRE) {
      tocar('fanfarra');
      setFase('ok');
    }
  };

  const altura = 8;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">TORRE DE CAIXOTES: solte o caixote em cima da torre até a janela.</p>
        <span className="font-pixel text-[10px]">
          {torre.length - 1}/{ALTURA_TORRE}
        </span>
      </div>
      <Palco lugar={lugar}>
        {/* A TORRE (redesenhada, 22/11/2026): a janela gradeada da cela lá no alto, com as estrelas;
            caixotes de madeira de verdade; o pedaço que fica para fora cai girando. */}
        <div className="pointer-events-none absolute left-1/2 top-[2%] z-10 h-[12%] w-[14%] -translate-x-1/2 border-4 border-[#3a3030] bg-[#14204a]" aria-hidden>
          {[20, 50, 80].map((px) => (
            <span key={px} className="absolute inset-y-0 block w-[8%] bg-[#4a4a54]" style={{ left: `${px}%` }} />
          ))}
          <span className="absolute left-[30%] top-[30%] block h-[2px] w-[2px] bg-white" />
          <span className="absolute left-[64%] top-[60%] block h-[2px] w-[2px] bg-white" />
          <span className="absolute -bottom-[60%] left-1/2 -translate-x-1/2 whitespace-nowrap font-pixel text-[7px] text-[#4ad46a] [text-shadow:1px_1px_0_#000] sm:text-[9px]">A JANELA</span>
        </div>
        {torre.map((c, k) => (
          <div
            key={k}
            className="caixote-torre absolute z-10"
            style={{ left: `${c.x}%`, width: `${c.w}%`, bottom: `${10 + k * altura}%`, height: `${altura}%`, opacity: k === 0 ? 0.6 : 1 }}
            aria-hidden
          />
        ))}
        {pedaco && (
          <div key={pedaco.id} className="caixote-torre pedaco-cai absolute z-[11]" style={{ left: `${pedaco.x}%`, width: `${pedaco.w}%`, bottom: `${10 + pedaco.k * altura}%`, height: `${altura}%` }} aria-hidden />
        )}
        {fase === 'jogo' && (
          <>
            <div className="absolute top-0 z-10 w-0.5 bg-[#3a3040]" style={{ left: `${x + w / 2}%`, height: `${Math.max(4, 86 - (10 + torre.length * altura) - altura)}%` }} aria-hidden />
            <div
              className="caixote-torre absolute z-10 brightness-125"
              style={{ left: `${x}%`, width: `${w}%`, bottom: `${Math.min(86 - altura, 10 + torre.length * altura + 10)}%`, height: `${altura}%` }}
              aria-hidden
            />
          </>
        )}
        <div className="absolute bottom-[12%] left-[10%] z-10 w-[10%] -translate-x-1/2" aria-hidden>
          <Retrato quem="octavius" />
        </div>
        {fase === 'antes' && antes && <Falas falas={antes} onFim={() => setFase('jogo')} />}
        {fase === 'perdeu' && (
          <Perdeu
            titulo="A TORRE DESABOU"
            dica="Solte quando o caixote estiver bem em cima da torre: o pedaço que fica para fora cai, e o próximo caixote fica menor."
            onDeNovo={() => {
              setTorre([{ x: 40, w: 20 }]);
              setT(0);
              setFase('jogo');
            }}
          />
        )}
        {fase === 'ok' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      <BotaoGrande disabled={fase !== 'jogo'} onApertar={soltar}>
        SOLTAR!
      </BotaoGrande>
    </div>
  );
}
