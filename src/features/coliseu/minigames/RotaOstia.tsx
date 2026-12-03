import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { CASCO, CEU, COMPRIMENTO, FOV, MIRA, TRECHOS, alvo, dif, novoJogo, passo, piscando, type Entrada, type Jogo } from '@/game/historia/minigames/estrelas';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * A ROTA DE ÓSTIA (refeito em 03/12/2026; eram as "estrelas"). Você vê o céu pela proa e gira o
 * leme. O Helios pisca o espelho e uma estrela brilha: decore e aponte a proa para ela. Rochas na
 * neblina: desvie e volte. Lógica em game/historia/minigames/estrelas.ts.
 */
const HORIZONTE = 58; // % da altura
/** estrelinhas de fundo (só enfeite: mostram o céu girando) */
const POEIRA = Array.from({ length: 60 }, (_, k) => ({ az: -180 + ((k * 137) % 360), y: ((k * 53) % 100) / 100 }));

export function RotaOstia({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const ent = useRef<Entrada>({ leme: 0, sinal: false });
  const lados = useRef({ e: false, d: false });
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  const atualizar = () => (ent.current.leme = (lados.current.d ? 1 : 0) - (lados.current.e ? 1 : 0));

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.e = true;
      else if (['arrowright', 'd'].includes(k)) lados.current.d = true;
      else if (['l', ' ', 'arrowup', 'w'].includes(k)) ent.current.sinal = true;
      else return;
      ev.preventDefault();
      desbloquear();
      atualizar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.e = false;
      if (['arrowright', 'd'].includes(k)) lados.current.d = false;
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
      ent.current.sinal = false;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'sinal') tocar('pergunta');
        if (av.tipo === 'bateu') tocar('dano');
        if (av.tipo === 'certo') tocar('selecionar');
        if (av.tipo === 'trecho') tocar('trombeta');
        if (av.tipo === 'afundou') tocar('derrota');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim) {
        tocar('fanfarra');
        setEtapa('fim');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const j = jogo;
  const pisca = piscando(j);
  const est = alvo(j);
  const erro = dif(j.rumo, est.az);
  const naMira = Math.abs(erro) < MIRA;
  const xDe = (az: number) => 50 + (dif(az, j.rumo) / FOV) * 50;
  const recente = (tipo: string, s = 1.2) => j.avisos.some((a) => a.tipo === tipo && j.t - a.t < s);
  const tr = TRECHOS[j.trecho]!;
  const falta = Math.max(0, j.prontoEm - j.t);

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
          A ROTA DE ÓSTIA · TRECHO {j.trecho + 1}/{TRECHOS.length}
        </p>
        <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`Casco: ${j.casco} de ${CASCO}`}>
          <span className="mr-1 font-pixel text-[8px] text-[#f4e2b4]">CASCO</span>
          {Array.from({ length: CASCO }, (_, k) => (
            <span key={k} className={k < j.casco ? '' : 'opacity-25'}>
              <Icone nome="barco" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={recente('bateu', 0.4) ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa === 'jogo' && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: 'linear-gradient(#03041a 0%, #0a1030 50%, #1a2440 58%, #0a1a2a 58%, #06121c 100%)' }}>
            {POEIRA.map((e, k) => {
              const x = xDe(e.az);
              if (x < 0 || x > 100) return null;
              return <span key={`p${k}`} className="absolute h-px w-px bg-white/50 sm:h-0.5 sm:w-0.5" style={{ left: `${x}%`, top: `${3 + e.y * (HORIZONTE - 10)}%` }} aria-hidden />;
            })}
            {/* o céu: as estrelas se movem quando o navio vira */}
            {CEU.map((e, k) => {
              const x = xDe(e.az);
              if (x < -5 || x > 105) return null;
              const brilha = pisca && k === tr.estrela;
              const w = [0, 0.9, 1.4, 2][e.tam]!;
              return (
                <span
                  key={k}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    left: `${x}%`,
                    top: `${4 + e.y * (HORIZONTE - 12)}%`,
                    width: `calc(${brilha ? w * 2.4 : w} * min(2.6vw, 4.2vh))`,
                    height: `calc(${brilha ? w * 2.4 : w} * min(2.6vw, 4.2vh))`,
                    background: `radial-gradient(circle, ${brilha ? '#fff6c8' : e.cor} 0%, ${brilha ? '#ffe08a' : e.cor}55 35%, transparent 70%)`,
                    transition: 'width 200ms, height 200ms',
                    filter: brilha ? 'drop-shadow(0 0 10px #ffe08a)' : undefined,
                  }}
                />
              );
            })}
            {/* a estrela do sinal fora da vista: uma seta na borda (só enquanto pisca) */}
            {pisca && Math.abs(dif(est.az, j.rumo)) > FOV && (
              <span className={`absolute top-[22%] w-8 sm:w-10 ${dif(est.az, j.rumo) < 0 ? 'left-2' : 'right-2'} respirar`}>
                <Icone nome={dif(est.az, j.rumo) < 0 ? 'esq' : 'dir'} />
              </span>
            )}
            {/* o Helios no Templo, longe, piscando o espelho */}
            <div className="absolute left-[3%] top-[11%] flex items-center gap-1" aria-hidden>
              <div className={`w-9 sm:w-14 ${pisca ? 'brilho-heroi' : 'opacity-70'}`}>
                <Retrato quem="helios" />
              </div>
              {pisca && <span className="font-pixel text-[8px] text-[#ffe08a] sm:text-[9px]">AQUELA!</span>}
            </div>
            {/* a neblina no horizonte */}
            <div className="absolute inset-x-0 h-[14%]" style={{ top: `${HORIZONTE - 8}%`, background: 'linear-gradient(transparent, #8aa0b866 50%, transparent)' }} aria-hidden />
            {/* o mar e as rochas que chegam */}
            {[0, 1, 2, 3, 4].map((k) => {
              const y = HORIZONTE + 3 + (((k * 9 + j.p * 6) % 45) / 45) * 40;
              return <span key={k} className="absolute inset-x-0 h-px bg-[#2a4a6a]/70" style={{ top: `${y}%` }} aria-hidden />;
            })}
            {tr.rochas.map((r, k) => {
              const d = r.p - j.p;
              if (j.rochasFeitas.includes(k) || d > 9 || d < -0.5) return null;
              const perto = 1 - d / 9;
              const x = xDe(est.az + r.desvio);
              return (
                <div
                  key={k}
                  className="absolute -translate-x-1/2 -translate-y-full"
                  style={{ left: `${50 + (x - 50) * (0.4 + perto * 1.6)}%`, top: `${HORIZONTE + 2 + perto * perto * 34}%`, width: `${2 + perto * perto * 9}rem`, opacity: Math.min(1, perto * 1.6) }}
                  aria-hidden
                >
                  <Icone nome="pedra" className="w-full" />
                  <span className="absolute inset-x-[-10%] -bottom-1 h-1.5 rounded-full bg-white/50" />
                </div>
              );
            })}
            {recente('bateu', 0.6) && <div className="pointer-events-none absolute inset-0 bg-[#ff5a4a]/25" />}
            {/* a proa do navio */}
            <svg viewBox="0 0 100 40" preserveAspectRatio="xMidYMax meet" className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] w-full" aria-hidden>
              <path d="M20 40 Q50 0 80 40 Z" fill="#5a3418" stroke="#2a1408" strokeWidth="0.8" />
              <path d="M30 40 Q50 10 70 40 Z" fill="#6a3a1a" />
              <line x1="50" y1="4" x2="50" y2="40" stroke="#2a1408" strokeWidth="0.8" />
              <path d="M50 2 L46 8 L54 8 Z" fill={naMira ? '#ffe08a' : '#a08a60'} />
            </svg>
            {/* a mira da proa */}
            <div className="absolute bottom-[30%] top-[6%] w-px -translate-x-1/2 border-l border-dashed" style={{ left: '50%', borderColor: naMira ? '#ffe08aaa' : '#ffffff33' }} aria-hidden />
            {/* o caminho até o fim do trecho */}
            <div className="absolute bottom-2 left-1/2 h-2 w-[40%] -translate-x-1/2 rounded-full border border-black bg-black/60" aria-label="Caminho do trecho">
              <div className="h-full rounded-full bg-[#7ac8ff]" style={{ width: `${(j.p / COMPRIMENTO) * 100}%` }} />
            </div>
            <p className="absolute inset-x-0 top-[46%] text-center font-pixel text-[9px] sm:text-[10px]" style={{ color: naMira ? '#ffe08a' : '#f4e2b4aa' }}>
              {recente('afundou', 2) ? 'O CASCO NÃO AGUENTOU. DE NOVO, DO COMEÇO DO TRECHO!' : recente('trecho', 2) ? 'TRECHO VENCIDO! OLHE O SINAL NOVO.' : pisca ? 'DECORE A ESTRELA QUE BRILHA!' : naMira ? 'NA ROTA! A TODA VELA!' : ''}
            </p>
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          <div className="flex gap-2">
            {botao(<span className="text-base">◀</span>, 'Leme para a esquerda', () => ((lados.current.e = true), atualizar()), () => ((lados.current.e = false), atualizar()))}
            {botao(<span className="text-base">▶</span>, 'Leme para a direita', () => ((lados.current.d = true), atualizar()), () => ((lados.current.d = false), atualizar()))}
          </div>
          {botao(
            falta > 0 && !pisca ? `SINAL ${Math.ceil(falta)}` : 'SINAL DO HELIOS',
            'Pedir o sinal do Helios de novo',
            () => (ent.current.sinal = true),
            undefined,
            falta > 0 ? 'opacity-50' : 'border-[#f2c14e] text-[#f2c14e]',
          )}
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: ← → giram o leme · L ou espaço pede o sinal do Helios de novo</p>}
    </div>
  );
}
