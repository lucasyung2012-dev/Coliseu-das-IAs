import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  CASCO,
  ESTACOES,
  estacaoPerto,
  inclinacao,
  novoJogo,
  ONDAS,
  ondaAvisando,
  passo,
  PULO_DURA,
  type Entrada,
  type Jogo,
} from '@/game/historia/minigames/tempestade';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';

/**
 * A TEMPESTADE (refeito em 03/12/2026): o convés da galé de lado, balançando na chuva. A onda
 * avisa quais cordas vai pegar; o Octavius corre (morro acima é devagar), segura para amarrar e
 * pula os barris soltos. Lógica em game/historia/minigames/tempestade.ts.
 */

const nomes = (alvos: number[]) => {
  const n = alvos.map((i) => ESTACOES[i]!.nome);
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} E ${n[n.length - 1]}` : n[0]!;
};

/** O navio de lado (convés de 0 a 100 de largura). */
function Navio({ j }: { j: Jogo }) {
  const aviso = ondaAvisando(j);
  return (
    <svg viewBox="0 -60 100 80" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {/* o mastro e a vela recolhida */}
      <rect x="49" y="-58" width="2" height="58" fill="#5a3418" />
      <rect x="38" y="-50" width="24" height="1.6" fill="#5a3418" />
      <path d="M39 -48.4 Q50 -42 61 -48.4 L61 -46 Q50 -38 39 -46 Z" fill="#d8c8a0" stroke="#5a3418" strokeWidth="0.4" />
      <line x1="50" y1="-58" x2="2" y2="-2" stroke="#3a2a1a" strokeWidth="0.35" />
      <line x1="50" y1="-58" x2="98" y2="-2" stroke="#3a2a1a" strokeWidth="0.35" />
      {/* o casco */}
      <path d="M-4 0 L104 0 L96 16 Q50 22 4 16 Z" fill="#6a3a1a" stroke="#2a1408" strokeWidth="0.6" />
      {[4, 8, 12].map((y) => (
        <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="#4a2410" strokeWidth="0.4" />
      ))}
      {[20, 32, 44, 56, 68, 80].map((x) => (
        <circle key={x} cx={x} cy="7" r="1.1" fill="#1a0a04" />
      ))}
      <rect x="-4" y="-1.2" width="108" height="1.6" fill="#8a5a2a" />
      {/* a amurada */}
      {Array.from({ length: 22 }, (_, k) => (
        <rect key={k} x={-3 + k * 5} y="-4" width="0.8" height="3" fill="#5a3418" />
      ))}
      <rect x="-4" y="-4.6" width="108" height="0.9" fill="#8a5a2a" />
      {/* as cordas */}
      {ESTACOES.map((e, i) => {
        const alvo = aviso?.onda.alvos.includes(i);
        const amarrada = j.amarradas[i];
        const prog = j.amarrando?.i === i ? j.amarrando.prog : 0;
        return (
          <g key={e.id}>
            <line x1={e.x} y1="-1" x2={50 + (e.x - 50) * 0.3} y2="-40" stroke={amarrada ? '#e8c060' : '#a08a60'} strokeWidth={amarrada ? 0.7 : 0.35} strokeDasharray={amarrada ? undefined : '1.2 1'} />
            <rect x={e.x - 1.6} y="-3" width="3.2" height="2" fill="#3a2a1a" />
            {amarrada ? (
              <g fill="#e8c060" stroke="#5a3418" strokeWidth="0.25">
                <ellipse cx={e.x} cy="-2.6" rx="2" ry="1" />
                <ellipse cx={e.x} cy="-3.6" rx="1.7" ry="0.9" />
              </g>
            ) : (
              <path d={`M${e.x} -2 q3 -1 2 1 q-1 2 3 1`} fill="none" stroke="#a08a60" strokeWidth="0.5" />
            )}
            {alvo && !amarrada && (
              <circle cx={e.x} cy="-3" r="5" fill="none" stroke="#ff5a4a" strokeWidth="0.7" opacity={Math.floor(j.t * 6) % 2 ? 1 : 0.35} />
            )}
            {prog > 0 && <circle cx={e.x} cy="-3" r="4" fill="none" stroke="#ffe08a" strokeWidth="0.9" strokeDasharray={`${prog * 25.1} 30`} transform={`rotate(-90 ${e.x} -3)`} />}
          </g>
        );
      })}
    </svg>
  );
}

export function Tempestade({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const ent = useRef<Entrada>({ andar: 0, amarrar: false, pular: false });
  const lados = useRef({ e: false, d: false });
  const olhar = useRef(1);
  const [toque, setToque] = useState(false);
  const [raio, setRaio] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const atualizar = () => {
    ent.current.andar = (lados.current.d ? 1 : 0) - (lados.current.e ? 1 : 0);
    if (ent.current.andar) olhar.current = ent.current.andar;
  };

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.e = true;
      else if (['arrowright', 'd'].includes(k)) lados.current.d = true;
      else if (['arrowdown', 's', 'e'].includes(k)) ent.current.amarrar = true;
      else if (['arrowup', 'w', ' '].includes(k)) ent.current.pular = true;
      else return;
      ev.preventDefault();
      desbloquear();
      atualizar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.e = false;
      if (['arrowright', 'd'].includes(k)) lados.current.d = false;
      if (['arrowdown', 's', 'e'].includes(k)) ent.current.amarrar = false;
      atualizar();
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
      const novo = passo(velho, ent.current, dt);
      ent.current.pular = false;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo && v.i === av.i)) continue;
        if (av.tipo === 'amarrou') tocar('selecionar');
        if (av.tipo === 'onda') tocar('onda');
        if (av.tipo === 'dano') tocar('dano');
        if (av.tipo === 'barril') tocar('falha');
        if (av.tipo === 'pulou') tocar('esquiva');
      }
      // um raio de vez em quando
      if (Math.floor(novo.t / 7.3) !== Math.floor(velho.t / 7.3)) {
        setRaio(true);
        window.setTimeout(() => setRaio(false), 120);
      }
      setJogo(novo);
      if (novo.fim === 'aguentou') {
        tocar('fanfarra');
        setEtapa('fim');
        return;
      }
      if (novo.fim === 'afundou') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const incl = inclinacao(jogo.t);
  const aviso = ondaAvisando(jogo);
  const bateu = jogo.avisos.find((a) => a.tipo === 'onda' && jogo.t - a.t < 0.9);
  const danos = jogo.avisos.filter((a) => a.tipo === 'dano' && jogo.t - a.t < 1.4);
  const segurou = jogo.avisos.filter((a) => a.tipo === 'segurou' && jogo.t - a.t < 1.4);
  const noAr = jogo.pulo !== null && jogo.t - jogo.pulo < PULO_DURA ? Math.sin(((jogo.t - jogo.pulo) / PULO_DURA) * Math.PI) : 0;
  const tonto = jogo.t < jogo.tontoAte;
  const perto = estacaoPerto(jogo.x);
  // a onda vem do lado das cordas que ela pega
  const ladoOnda = aviso ? (aviso.onda.alvos.reduce((s, i) => s + ESTACOES[i]!.x, 0) / aviso.onda.alvos.length < 50 ? 'esq' : 'dir') : 'esq';
  const cresce = aviso ? 1 - aviso.falta / aviso.onda.aviso : 0;

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void = () => {}, extra = '') => (
    <button
      type="button"
      aria-label={aria}
      className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`}
      style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '3.6rem' }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        ev.currentTarget.setPointerCapture?.(ev.pointerId);
        desbloquear();
        onDown();
      }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onLostPointerCapture={onUp}
      onContextMenu={(ev) => ev.preventDefault()}
    >
      {rotulo}
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#9fd0ff] sm:text-[10px]">
          A TEMPESTADE · ONDA {Math.min(jogo.proxOnda + 1, ONDAS.length)}/{ONDAS.length}
        </p>
        <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`Casco: ${jogo.casco} de ${CASCO}`}>
          <span className="mr-1 font-pixel text-[8px] text-[#f4e2b4]">CASCO</span>
          {Array.from({ length: CASCO }, (_, k) => (
            <span key={k} className={k < jogo.casco ? '' : 'opacity-25'}>
              <Icone nome="barco" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={bateu ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: 'linear-gradient(#0a1020ee, #1a2a3cee 60%, #0a1a2a)' }}>
            {/* chuva */}
            <div
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{ backgroundImage: 'repeating-linear-gradient(105deg, transparent 0 14px, #9fc0ff55 14px 15px)', backgroundPositionY: `${(jogo.t * 900) % 300}px`, backgroundPositionX: `${(jogo.t * 200) % 300}px` }}
              aria-hidden
            />
            {/* a onda chegando (do lado das cordas que ela vai pegar) */}
            {aviso && (
              <div
                className="pointer-events-none absolute bottom-0 w-[30%]"
                style={{ [ladoOnda === 'esq' ? 'left' : 'right']: '-6%', height: `${20 + cresce * 60}%`, transition: 'height 100ms linear' }}
                aria-hidden
              >
                <svg viewBox="0 0 30 100" preserveAspectRatio="none" className="h-full w-full" style={{ transform: ladoOnda === 'dir' ? 'scaleX(-1)' : undefined }}>
                  <path d="M0 100 L0 10 Q10 -4 22 8 Q30 16 24 22 Q18 16 14 24 L30 100 Z" fill="#2a5a8a" opacity="0.9" />
                  <path d="M0 14 Q10 0 22 10 Q28 15 24 20" fill="none" stroke="#e8f4ff" strokeWidth="2" />
                </svg>
              </div>
            )}
            {/* o navio, balançando */}
            <div className="absolute inset-x-[4%] bottom-[8%] h-[66%]" style={{ transform: `rotate(${incl * 7}deg)`, transformOrigin: '50% 100%' }}>
              <div className="absolute inset-0">
                <Navio j={jogo} />
              </div>
              {/* barris soltos */}
              {jogo.barris.map((b, k) => (
                <div key={k} className="absolute bottom-[25%] w-[8%] -translate-x-1/2 sm:w-[5%]" style={{ left: `${b.x}%`, transform: `translateX(-50%) rotate(${b.x * 14}deg)` }}>
                  <Icone nome="barril" className="w-full" />
                </div>
              ))}
              {/* o Octavius */}
              <div
                className="absolute bottom-[25%] w-[13%] -translate-x-1/2 sm:w-[8%]"
                style={{ left: `${jogo.x}%`, translate: `-50% ${-noAr * 70}%`, opacity: tonto && Math.floor(jogo.t * 10) % 2 ? 0.45 : 1 }}
              >
                <div className={tonto ? 'tremer-forte' : jogo.amarrando ? 'respirar' : ent.current.andar ? 'andar' : 'respirar'}>
                  <Retrato quem="octavius" espelhar={olhar.current < 0} />
                </div>
              </div>
              {perto >= 0 && !jogo.amarradas[perto] && !jogo.amarrando && (
                <span className="pointer-events-none absolute bottom-[45%] -translate-x-1/2 rounded bg-black/70 px-1 font-pixel text-[7px] text-[#ffe08a]" style={{ left: `${ESTACOES[perto]!.x}%` }}>
                  {toque ? 'SEGURE AMARRAR' : 'SEGURE ↓'}
                </span>
              )}
              {[...danos, ...segurou].map((a) => (
                <span
                  key={`${a.tipo}${a.i}${a.t}`}
                  className={`pointer-events-none absolute bottom-[40%] -translate-x-1/2 font-pixel text-[9px] ${a.tipo === 'dano' ? 'text-[#ff7a6a]' : 'text-[#4ad46a]'}`}
                  style={{ left: `${ESTACOES[a.i!]!.x}%`, translate: `-50% ${-(jogo.t - a.t) * 60}%` }}
                >
                  {a.tipo === 'dano' ? 'CRACK!' : 'SEGUROU!'}
                </span>
              ))}
            </div>
            {/* o mar na frente */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[20%]" aria-hidden>
              <svg viewBox="0 0 200 20" preserveAspectRatio="none" className="h-full w-full">
                <path d={`M${-((jogo.t * 18) % 40)} 6 ${Array.from({ length: 7 }, () => `q10 -5 20 0 t20 0`).join(' ')} L240 20 L-40 20 Z`} fill="#1a3a5a" />
                <path d={`M${-((jogo.t * 30) % 40) - 10} 10 ${Array.from({ length: 7 }, () => 'q10 -4 20 0 t20 0').join(' ')} L240 20 L-40 20 Z`} fill="#0f2a44" />
              </svg>
            </div>
            {bateu && <div className="pointer-events-none absolute inset-0 bg-[#bfe6ff]/30" aria-hidden />}
            {raio && <div className="pointer-events-none absolute inset-0 bg-white/50" aria-hidden />}
            {aviso && (
              <p className="pointer-events-none absolute left-1/2 top-[10%] z-[7] -translate-x-1/2 whitespace-nowrap rounded bg-black/70 px-3 py-1 text-center font-pixel text-[9px] text-[#ff9a8a] sm:text-[11px]">
                ONDA NA {nomes(aviso.onda.alvos)}! {Math.ceil(aviso.falta)}
              </p>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#7ac8ff]">O CASCO RACHOU!</p>
                <p className="max-w-sm text-sm text-white/80">Dica: entre uma onda e outra, já vá amarrando as cordas. Corda amarrada fica até uma onda bater nela.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setJogo(novoJogo());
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
          <div className="flex gap-2">
            {botao(<span className="text-base">◀</span>, 'Andar para a esquerda', () => ((lados.current.e = true), atualizar()), () => ((lados.current.e = false), atualizar()))}
            {botao(<span className="text-base">▶</span>, 'Andar para a direita', () => ((lados.current.d = true), atualizar()), () => ((lados.current.d = false), atualizar()))}
          </div>
          <div className="flex gap-2">
            {botao('PULAR', 'Pular', () => (ent.current.pular = true), undefined, 'opacity-90')}
            {botao('AMARRAR', 'Amarrar a corda (segure)', () => (ent.current.amarrar = true), () => (ent.current.amarrar = false), 'border-[#f2c14e] text-[#f2c14e]')}
          </div>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: ← → andam · segure ↓ (ou E) perto da corda para amarrar · ↑ ou espaço pula os barris</p>}
    </div>
  );
}
