import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { COMPRIMENTO, MEDIDA, novoJogo, passo, proximo, TRECHOS, type Entrada, type Jogo, type Obst } from '@/game/historia/minigames/perseguicao';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';

/**
 * A FUGA PELA SUBURA (refeito em 03/12/2026; era a "perseguição"): corrida de lado pelos becos.
 * Pular muros, deslizar sob carroças, quicar no toldo por cima do muro alto, derrubar caixotes
 * para atrasar a Guarda. Lógica em game/historia/minigames/perseguicao.ts.
 */

const HEROI_X = 24; // % da largura onde o Octavius fica
const S = 100 / 17; // % da largura por metro
const CHAO = 84; // % da altura onde fica o chão
const H = 8.5; // % da altura por metro

const emX = (j: Jogo, x: number) => HEROI_X + (x - j.x) * S;
const emY = (y: number) => CHAO - y * H; // topo de uma coisa a y metros

function Obstaculo({ j, o, k }: { j: Jogo; o: Obst; k: number }) {
  const feito = j.feitos.includes(k);
  const x = emX(j, o.x);
  if (x < -40 || x > 130) return null;
  if (o.tipo === 'muro') {
    const m = MEDIDA.muro;
    return (
      <div
        className="absolute border-2 border-[#3a2a1a]"
        style={{ left: `${x}%`, width: `${m.largura * S}%`, top: `${emY(m.altura)}%`, height: `${m.altura * H}%`, background: '#9a8a70', backgroundImage: 'linear-gradient(#6a5a44 2px, transparent 2px), linear-gradient(90deg, #6a5a44 2px, transparent 2px)', backgroundSize: '100% 33%, 50% 100%' }}
      />
    );
  }
  if (o.tipo === 'carroca') {
    const m = MEDIDA.carroca;
    return (
      <div className="absolute" style={{ left: `${x}%`, width: `${m.largura * S}%`, top: `${emY(2.5)}%`, height: `${2.5 * H}%` }}>
        <svg viewBox="0 0 30 25" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
          {/* a carga */}
          <rect x="3" y="1" width="9" height="6" fill="#c8a050" stroke="#3a2a1a" />
          <rect x="13" y="2" width="8" height="5" fill="#a87840" stroke="#3a2a1a" />
          <rect x="22" y="0" width="6" height="7" fill="#c8a050" stroke="#3a2a1a" />
          {/* a caçamba (o vão embaixo é por onde desliza) */}
          <rect x="0" y="7" width="30" height="9" fill="#8a5a2a" stroke="#2a1408" strokeWidth="1.2" />
          <line x1="0" y1="11.5" x2="30" y2="11.5" stroke="#5a3418" />
          {/* rodas altas */}
          {[4, 26].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="19" r="5.5" fill="none" stroke="#3a2a1a" strokeWidth="1.6" />
              <line x1={cx - 5} y1="19" x2={cx + 5} y2="19" stroke="#3a2a1a" />
              <line x1={cx} y1="14" x2={cx} y2="24" stroke="#3a2a1a" />
            </g>
          ))}
        </svg>
      </div>
    );
  }
  if (o.tipo === 'caixas') {
    const m = MEDIDA.caixas;
    if (feito && j.avisos.some((a) => a.tipo === 'caixas')) {
      // derrubados, rolando para trás
      return (
        <div className="absolute flex gap-1" style={{ left: `${x - 2}%`, width: `${m.largura * S * 1.6}%`, top: `${emY(0.45)}%`, height: `${0.45 * H}%` }}>
          <Icone nome="caixote" className="h-full rotate-45" />
          <Icone nome="caixote" className="h-full -rotate-12" />
        </div>
      );
    }
    if (feito) return null;
    return (
      <div className="absolute flex flex-col items-center" style={{ left: `${x}%`, width: `${m.largura * S}%`, top: `${emY(m.altura)}%`, height: `${m.altura * H}%` }}>
        <Icone nome="caixote" className="h-1/2" />
        <div className="flex h-1/2">
          <Icone nome="caixote" className="h-full" />
          <Icone nome="caixote" className="h-full" />
        </div>
      </div>
    );
  }
  const t = MEDIDA.toldo;
  return (
    <>
      {/* o toldo listrado (inclinado) e as estacas */}
      <div className="absolute" style={{ left: `${x}%`, width: `${t.largura * S}%`, top: `${emY(t.altura + 0.35)}%`, height: `${(t.altura + 0.35) * H}%` }}>
        <div className="absolute inset-x-0 top-0 h-[24%] -skew-y-3 border-2 border-[#3a1a10]" style={{ background: 'repeating-linear-gradient(90deg, #c8382a 0 10px, #f4e2b4 10px 20px)' }} />
        <div className="absolute bottom-0 left-[4%] top-[20%] w-[4%] bg-[#5a3418]" />
        <div className="absolute bottom-0 right-[4%] top-[20%] w-[4%] bg-[#5a3418]" />
      </div>
      {/* o muro alto atrás */}
      <div
        className="absolute border-2 border-[#3a2a1a]"
        style={{ left: `${emX(j, o.x + t.muroX)}%`, width: `${1 * S}%`, top: `${emY(t.muroAltura)}%`, height: `${t.muroAltura * H}%`, background: '#8a7a60', backgroundImage: 'linear-gradient(#5a4a34 2px, transparent 2px), linear-gradient(90deg, #5a4a34 2px, transparent 2px)', backgroundSize: '100% 14%, 50% 100%' }}
      />
    </>
  );
}

const DICA: Record<Obst['tipo'], [string, string]> = { muro: ['cima', 'PULA!'], carroca: ['baixo', 'POR BAIXO!'], caixas: ['baixo', 'DERRUBA!'], toldo: ['cima', 'NO TOLDO!'] };

export function FugaSubura({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const ent = useRef<Entrada>({ pular: false, deslizar: false });
  const pausado = usePausado();
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (['arrowup', 'w', ' '].includes(k)) ent.current.pular = true;
      else if (['arrowdown', 's'].includes(k)) ent.current.deslizar = true;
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
    let passos = 0;
    const quadro = (agora: number) => {
      const dt = Math.min(0.04, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, ent.current, dt);
      ent.current = { pular: false, deslizar: false };
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'pulou') tocar('esquiva');
        if (av.tipo === 'deslizou') tocar('passos');
        if (av.tipo === 'quicou') tocar('selecionar');
        if (av.tipo === 'bateu') tocar('dano');
        if (av.tipo === 'caixas') tocar('martelo');
        if (av.tipo === 'pego') tocar('derrota');
        if (av.tipo === 'trecho') tocar('pagina');
      }
      if ((passos += dt) > 0.28 && novo.y === 0) {
        passos = 0;
        tocar('passos');
      }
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

  const deslizando = jogo.t < jogo.deslizaAte;
  const tropecando = jogo.t < jogo.tropecaAte;
  const pego = jogo.avisos.find((a) => a.tipo === 'pego' && jogo.t - a.t < 1.8);
  const trechoNovo = jogo.avisos.find((a) => a.tipo === 'trecho' && jogo.t - a.t < 1.6);
  const caixas = jogo.avisos.find((a) => a.tipo === 'caixas' && jogo.t - a.t < 1.2);
  const prox = proximo(jogo);
  const dist = prox ? prox.x - jogo.x : 99;
  const avisa = prox && dist < 9 && dist > -1;
  const guardaX = 1 + jogo.guarda * (HEROI_X - 9);

  const botao = (rotulo: ReactNode, aria: string, fazer: () => void, extra = '') => (
    <button
      type="button"
      aria-label={aria}
      className={`controle-toque flex min-w-[6rem] select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`}
      style={{ touchAction: 'none', minHeight: '3.8rem' }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        desbloquear();
        fazer();
      }}
      onContextMenu={(ev) => ev.preventDefault()}
    >
      {rotulo}
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          FUGA PELA SUBURA · TRECHO {jogo.trecho + 1}/{TRECHOS.length}
        </p>
        <span className="inline-flex shrink-0 items-center gap-1 font-pixel text-[8px] text-[#ffb0a0]" aria-label={`A Guarda está a ${Math.round((1 - jogo.guarda) * 100)}%`}>
          GUARDA
          <span className="block h-2.5 w-20 overflow-hidden rounded-full border border-[#3a2a1a] bg-black/60 sm:w-28">
            <span className={`block h-full ${jogo.guarda > 0.7 ? 'bg-[#ff5a4a]' : 'bg-[#c8862a]'}`} style={{ width: `${jogo.guarda * 100}%` }} />
          </span>
        </span>
      </div>
      <Palco lugar={lugar} className={tropecando && jogo.t - (jogo.tropecaAte - 0.7) < 0.3 ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa === 'jogo' && (
          <div className="absolute inset-0 z-[5] overflow-hidden bg-[#1a1420]/40">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden" style={{ height: 'min(100%, 75vw)' }}>
            {/* postes e varais passando (dá a sensação de correr) */}
            <div className="absolute inset-x-0 top-[18%] h-[66%] opacity-50" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 160px, #2a1a10 160px 168px, transparent 168px 320px)', backgroundPositionX: `${-jogo.x * 18}px` }} />
            {/* o chão */}
            <div className="absolute inset-x-0 bottom-0" style={{ top: `${CHAO}%`, background: '#7a6a52', backgroundImage: 'linear-gradient(90deg, #5a4a34 2px, transparent 2px)', backgroundSize: '40px 100%', backgroundPositionX: `${-jogo.x * S * 8}px` }} />
            {TRECHOS[jogo.trecho]!.map((o, k) => (
              <Obstaculo key={`${jogo.trecho}-${k}`} j={jogo} o={o} k={k} />
            ))}
            {/* a saída do trecho */}
            {emX(jogo, COMPRIMENTO[jogo.trecho]!) < 110 && (
              <div className="absolute w-[3%] bg-[#f2c14e]/40" style={{ left: `${emX(jogo, COMPRIMENTO[jogo.trecho]!)}%`, top: `${emY(3)}%`, height: `${3 * H}%` }} />
            )}
            {/* a Guarda */}
            {[0, 1].map((g) => (
              <div key={g} className="absolute w-[9%]" style={{ left: `${guardaX - g * 6}%`, bottom: `${100 - CHAO}%` }}>
                <div className="andar">
                  <Retrato quem="guarda" />
                </div>
              </div>
            ))}
            {/* o Octavius */}
            <div
              className="absolute w-[9%]"
              style={{
                left: `${HEROI_X}%`,
                bottom: `${100 - CHAO + jogo.y * H}%`,
                transform: deslizando ? 'translateY(30%) rotate(-70deg) scale(0.9)' : undefined,
                transformOrigin: '50% 100%',
                opacity: tropecando && Math.floor(jogo.t * 10) % 2 ? 0.5 : 1,
              }}
            >
              <div className={tropecando ? 'tremer-forte' : jogo.y > 0 ? '' : 'andar'}>
                <Retrato quem="octavius" />
              </div>
            </div>
            {/* a Bússola avisando */}
            <div className="absolute w-[5%]" style={{ left: `${HEROI_X + 14 + Math.sin(jogo.t * 3) * 1.5}%`, top: `${22 + Math.sin(jogo.t * 5) * 2}%` }}>
              <Icone nome="ave" className="w-full" />
              {avisa && (
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-1.5 py-0.5 font-pixel text-[8px] text-[#ffe08a] sm:text-[9px]"><Icone nome={DICA[prox!.tipo][0]} className="inline-block w-3 align-middle" /> {DICA[prox!.tipo][1]}</span>
              )}
            </div>
            {caixas && <span className="pointer-events-none absolute left-[10%] top-[40%] font-pixel text-[9px] text-[#4ad46a]">CAIXOTES! A GUARDA TROPEÇOU</span>}
            {trechoNovo && <span className="pointer-events-none absolute left-1/2 top-[12%] -translate-x-1/2 rounded bg-black/70 px-3 py-1 font-pixel text-[10px] text-[#f2c14e]">TRECHO {jogo.trecho + 1}!</span>}
            {pego && (
              <span className="pointer-events-none absolute left-1/2 top-[12%] -translate-x-1/2 rounded bg-[#3a1010]/85 px-3 py-1 text-center font-pixel text-[10px] text-[#ffb0a0]">
                PEGO! DE NOVO DO COMEÇO DO TRECHO
              </span>
            )}
          </div>
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          {botao(<><Icone nome="baixo" className="inline-block w-4 align-middle" /> DESLIZAR</>, 'Deslizar', () => (ent.current.deslizar = true))}
          {botao(<><Icone nome="cima" className="inline-block w-4 align-middle" /> PULAR</>, 'Pular', () => (ent.current.pular = true), 'border-[#f2c14e] text-[#f2c14e]')}
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: seta p/ cima ou espaço pula · seta p/ baixo desliza (no ar, desce rápido) · pule NO toldo para quicar por cima do muro alto</p>}
    </div>
  );
}
