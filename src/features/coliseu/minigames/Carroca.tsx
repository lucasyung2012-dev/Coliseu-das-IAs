import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  faixaDaCarroca,
  LIMITE_EQUILIBRIO,
  MENINO,
  novoJogo,
  OBSTACULOS,
  passo,
  puxao,
  type Entrada,
  type Jogo,
  type TipoObstaculo,
} from '@/game/historia/minigames/carroca';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { BotaoSegurar, JoystickLado } from './Controles';

/**
 * A CARROÇA DESGOVERNADA (refeito em 03/12/2026): primeiro a rua do mercado vista de cima, correndo
 * atrás da carroça e desviando das barracas; depois, de lado, o Cassius segurando o varal com os
 * pés cravados no chão, se equilibrando contra o puxão dos cavalos.
 * Lógica em game/historia/minigames/carroca.ts.
 */

const X_FAIXA = [31, 50, 69];
const M = 4.8; // % da altura por metro (na rua vista de cima)
const ICONE_OBST: Record<TipoObstaculo, NomeIcone> = { barraca: 'toldo', cesto: 'caixote', galinha: 'ave', anfora: 'barril' };
const TOLDOS = ['#c8382a', '#2a6a9a', '#c8962a', '#3a8a4a', '#8a3a8a'];

/** A rua do mercado vista de cima, rolando com você. */
function Rua({ j, folga }: { j: Jogo; folga: string }) {
  const desl = (j.y * M) % 12.8;
  const tela = (y: number) => 84 - (y - j.y) * M;
  return (
    <div className="absolute inset-y-0 right-0 overflow-hidden bg-[#7a6a52]" style={{ left: folga }}>
      {/* pedras da rua */}
      <div
        className="absolute inset-x-[16%] -top-[13%] bottom-0"
        style={{
          transform: `translateY(${desl}%)`,
          backgroundImage: 'linear-gradient(#6a5a44 1px, transparent 1px), linear-gradient(90deg, #6a5a44 1px, transparent 1px)',
          backgroundSize: '18px 12px',
          backgroundColor: '#8f7d60',
        }}
      />
      {/* as faixas */}
      {[40.5, 59.5].map((x) => (
        <div key={x} className="absolute inset-y-0 w-[2px] opacity-30" style={{ left: `${x}%`, backgroundImage: 'linear-gradient(#f4e2b4 50%, transparent 50%)', backgroundSize: '2px 26px', backgroundPositionY: `${desl * 4}px` }} />
      ))}
      {/* as barracas dos dois lados */}
      {Array.from({ length: 12 }, (_, k) => {
        const y = Math.floor(j.y / 6) * 6 + (k - 2) * 6;
        const lado = k % 2;
        return (
          <div key={y + lado * 1000} className="absolute w-[15%]" style={{ top: `${tela(y)}%`, [lado ? 'right' : 'left']: 0, height: `${5.6 * M}%` }}>
            <div className="h-full w-full border-y-2 border-[#3a2a1a]" style={{ background: `repeating-linear-gradient(${lado ? 90 : -90}deg, ${TOLDOS[(Math.abs(y / 6) + lado) % TOLDOS.length]} 0 8px, #f4e2b4 8px 16px)` }} />
          </div>
        );
      })}
      {/* os obstáculos */}
      {OBSTACULOS.filter((o) => o.y > j.y - 4 && o.y < j.y + 19).map((o, k) => (
        <div key={`${o.y}-${o.faixa}-${k}`} className="absolute w-[11%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${X_FAIXA[o.faixa]}%`, top: `${tela(o.y)}%` }}>
          <Icone nome={ICONE_OBST[o.tipo]} className={`w-full ${o.tipo === 'galinha' ? 'respirar' : ''}`} />
        </div>
      ))}
      {/* o menino lá na frente */}
      {MENINO - j.y < 19 && (
        <div className="absolute w-[9%] -translate-x-1/2 -translate-y-full" style={{ left: '50%', top: `${tela(MENINO)}%` }}>
          <Retrato quem="crianca" />
        </div>
      )}
      {/* a carroça e os cavalos */}
      <div className="absolute w-[15%] -translate-x-1/2 -translate-y-1/2 transition-[left] duration-500" style={{ left: `${X_FAIXA[faixaDaCarroca(j.t)]}%`, top: `${tela(j.carrocaY)}%` }}>
        <div className="flex flex-col items-center">
          <div className="flex w-full justify-center gap-0.5">
            <Icone nome="cavalo" className="w-1/2 andar" />
            <Icone nome="cavalo" className="w-1/2 andar" />
          </div>
          <Icone nome="carroca" className="-mt-1 w-full" />
        </div>
      </div>
      {/* a carroça lá na frente, fora da vista */}
      {tela(j.carrocaY) < 4 && (
        <span className="absolute top-1 -translate-x-1/2 rounded bg-black/70 px-2 py-0.5 font-pixel text-[9px] text-[#f2c14e]" style={{ left: `${X_FAIXA[faixaDaCarroca(j.t)]}%` }}>
          <Icone nome="cima" className="inline-block w-3 align-middle" /> CARROÇA
        </span>
      )}
      {/* o Cassius */}
      <div className="absolute w-[11%] -translate-x-1/2 -translate-y-[85%]" style={{ left: `${X_FAIXA[0]! + (X_FAIXA[2]! - X_FAIXA[0]!) * (j.xFaixa / 2)}%`, top: `${tela(j.y)}%`, opacity: j.t < j.tropecaAte && Math.floor(j.t * 10) % 2 ? 0.4 : 1 }}>
        <div className={j.t < j.tropecaAte ? 'tremer-forte' : 'andar'}>
          <Retrato quem="cassius" />
        </div>
      </div>
    </div>
  );
}

/**
 * O medidor de equilíbrio EM CIMA do Cassius: um arco de blocos (verde no meio, vermelho nas
 * pontas) com um ponteiro. As setas dos lados acendem do lado para onde os cavalos puxam.
 */
function Equilibrio({ eq, puxa, arrastado }: { eq: number; puxa: number; arrastado: boolean }) {
  const blocos = 11;
  const ang = Math.max(-1, Math.min(1, eq)) * 80; // graus
  return (
    <div className="relative w-full" aria-label={`Equilíbrio ${Math.round(eq * 100)}`}>
      <svg viewBox="-24 -22 48 24" className="block w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
        {Array.from({ length: blocos }, (_, k) => {
          const f = k / (blocos - 1) - 0.5; // -0.5 .. 0.5
          const a = (f * 160 * Math.PI) / 180;
          const x = Math.round(Math.sin(a) * 18) - 2;
          const y = -Math.round(Math.cos(a) * 18) - 2;
          const verde = Math.abs(f * 2) < LIMITE_EQUILIBRIO;
          return <rect key={k} x={x} y={y} width={4} height={4} fill={arrastado ? '#ff3a2a' : verde ? '#4ad46a' : '#c83a2a'} stroke="#1a0e08" strokeWidth={0.6} />;
        })}
        {/* o ponteiro */}
        <g transform={`rotate(${ang})`}>
          <rect x={-1} y={-15} width={2} height={15} fill="#ffe08a" stroke="#1a0e08" strokeWidth={0.5} />
        </g>
        <rect x={-2.5} y={-2.5} width={5} height={5} fill="#c8962a" stroke="#1a0e08" strokeWidth={0.6} />
      </svg>
      {/* para onde os cavalos estão puxando */}
      <span className={`absolute -left-[22%] top-[30%] block w-[22%] ${puxa < -0.5 ? 'piscar' : ''}`} style={{ opacity: puxa < -0.2 ? 1 : 0.15 }}>
        <Icone nome="esq" className="w-full" />
      </span>
      <span className={`absolute -right-[22%] top-[30%] block w-[22%] ${puxa > 0.5 ? 'piscar' : ''}`} style={{ opacity: puxa > 0.2 ? 1 : 0.15 }}>
        <Icone nome="dir" className="w-full" />
      </span>
    </div>
  );
}

/** O fôlego: 5 bolhinhas de ar que somem enquanto ele faz força. */
function Folego({ folego, forca }: { folego: number; forca: boolean }) {
  const n = 5;
  const cheias = Math.ceil(folego * n - 0.001);
  return (
    <svg viewBox={`0 0 ${n * 6} 6`} className={`block w-full ${folego < 0.2 && forca ? 'piscar' : ''}`} shapeRendering="crispEdges" aria-label={`Fôlego ${Math.round(folego * 100)}%`}>
      {Array.from({ length: n }, (_, k) => (
        <g key={k}>
          <rect x={k * 6 + 1} y={0} width={4} height={6} fill={k < cheias ? '#7ad0ff' : '#1a2a3a'} />
          <rect x={k * 6} y={1} width={6} height={4} fill={k < cheias ? '#7ad0ff' : '#1a2a3a'} />
          {k < cheias && <rect x={k * 6 + 1} y={1} width={2} height={2} fill="#e8f8ff" />}
        </g>
      ))}
    </svg>
  );
}

/** De lado: o Cassius cravando os pés na frente dos cavalos. */
function Segurar({ j, forca, folga }: { j: Jogo; forca: boolean; folga: string }) {
  const falta = Math.max(0, MENINO - j.carrocaY);
  const inclina = j.equilibrio * 16;
  const p = puxao(j.t - j.tSegurar);
  const arrastado = j.avisos.some((a) => a.tipo === 'arrastado' && j.t - a.t < 1);
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-black/25" />
      {/* o chão andando (mais rápido = carroça mais rápida) */}
      <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#8f7d60]" style={{ backgroundImage: 'linear-gradient(90deg, #6a5a44 2px, transparent 2px)', backgroundSize: '40px 100%', backgroundPositionX: `${-(j.carrocaY * 60) % 40}px` }} />
      {/* o menino (chega mais perto conforme a carroça anda) */}
      <div className="absolute bottom-[20%] w-[8%]" style={{ left: `${Math.min(90, 62 + falta * 1.4)}%` }}>
        <Retrato quem="crianca" />
        {falta < 40 && <span className="absolute -top-[22%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/70 px-1 font-pixel text-[9px] text-[#ffe08a]">{Math.ceil(falta)} m</span>}
      </div>
      {/* carroça, cavalos e Cassius, inclinando juntos (à direita do joystick) */}
      <div className="absolute bottom-[18%] flex w-[56%] origin-bottom items-end" style={{ left: folga, transform: `rotate(${inclina}deg)`, transition: 'transform 80ms linear' }}>
        <Icone nome="carroca" className="w-[40%]" />
        <div className={`-ml-[4%] flex w-[36%] ${j.vel > 0.5 ? 'andar' : ''}`}>
          <Icone nome="cavalo" className="w-full" />
        </div>
        <div className={`relative -ml-[6%] w-[26%] ${arrastado ? 'tremer-forte' : ''}`}>
          {/* em cima da cabeça: o equilíbrio e o fôlego (sem girar junto) */}
          <div className="absolute bottom-[104%] left-1/2 w-[130%] -translate-x-1/2" style={{ transform: `translateX(-50%) rotate(${-inclina}deg)`, translate: 'none' }}>
            <Equilibrio eq={j.equilibrio} puxa={p} arrastado={arrastado} />
            <div className="mx-auto mt-[6%] w-[62%]">
              <Folego folego={j.folego} forca={forca} />
            </div>
          </div>
          <div style={{ transform: `rotate(${-12 + (forca ? -8 : 0)}deg)`, transformOrigin: '50% 100%' }}>
            <Retrato quem="cassius" espelhar />
          </div>
          {/* a poeira: pés cravados (força) ou sendo arrastado */}
          {((forca && j.vel > 0) || arrastado) && (
            <div className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 gap-1" aria-hidden>
              {[0, 1, 2, 3].map((k) => (
                <span key={k} className="block h-2 w-2 bg-[#c8b890] opacity-70" style={{ transform: `translate(${((j.t * 90 + k * 30) % 40) - 20}px, ${-((j.t * 50 + k * 13) % 10)}px)` }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CarrocaDesgovernada({ lugar, antes, onFim }: { lugar: Lugar; antes?: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'parou'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const ent = useRef<Entrada>({ lado: 0, trocar: 0, forca: false });
  const lados = useRef({ e: false, d: false });
  const [forca, setForca] = useState(false);
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const atualizar = () => (ent.current.lado = (lados.current.d ? 1 : 0) - (lados.current.e ? 1 : 0));
  const darForca = (v: boolean) => {
    ent.current.forca = v;
    setForca(v);
  };

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) {
        if (!lados.current.e) ent.current.trocar = -1;
        lados.current.e = true;
      } else if (['arrowright', 'd'].includes(k)) {
        if (!lados.current.d) ent.current.trocar = 1;
        lados.current.d = true;
      } else if ([' ', 'arrowup', 'w', 'arrowdown', 's'].includes(k)) {
        if (!ent.current.forca) darForca(true);
      } else return;
      ev.preventDefault();
      desbloquear();
      atualizar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.e = false;
      if (['arrowright', 'd'].includes(k)) lados.current.d = false;
      if ([' ', 'arrowup', 'w', 'arrowdown', 's'].includes(k)) darForca(false);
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
    let passos = 0;
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, ent.current, dt);
      ent.current.trocar = 0;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'bateu') tocar('dano');
        if (av.tipo === 'pegou') tocar('escudoMetal');
        if (av.tipo === 'arrastado') tocar('falha');
      }
      if (novo.parte === 'correr' && (passos += dt) > 0.32) {
        passos = 0;
        tocar('passos');
      }
      setJogo(novo);
      if (novo.fim === 'parou') {
        tocar('fanfarra');
        setEtapa('parou');
        return;
      }
      if (novo.fim === 'menino') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  useEffect(() => {
    if (etapa !== 'parou') return;
    const id = window.setTimeout(onFim, 2200);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const segurando = jogo.parte === 'segurar';
  const bateu = jogo.avisos.find((a) => a.tipo === 'bateu' && jogo.t - a.t < 0.8);
  const pegou = jogo.avisos.find((a) => a.tipo === 'pegou' && jogo.t - a.t < 1.6);
  const arrastado = jogo.avisos.find((a) => a.tipo === 'arrastado' && jogo.t - a.t < 1);
  const distancia = Math.max(0, Math.ceil(jogo.carrocaY - jogo.y));

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void = () => {}, extra = '') => (
    <BotaoSegurar aria={aria} onDown={onDown} onUp={onUp} className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`} style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '3.6rem' }}>
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          {segurando ? 'SEGURE A CARROÇA!' : `ALCANCE A CARROÇA - ${distancia} m`}
        </p>
        <span className="inline-flex shrink-0 items-center gap-1 font-pixel text-[9px] text-[#ffb0a0]">
          <Icone nome="aviso" className="inline-block w-3.5 align-middle" />
          MENINO A {Math.max(0, Math.ceil(MENINO - jogo.carrocaY))} m
        </span>
      </div>
      <Palco lugar={lugar} className={bateu || arrastado ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa !== 'antes' && (
          <div className="absolute inset-0 z-[5]">
            {/* no toque, o joystick fica na esquerda: a rua e a carroça começam depois dele */}
            {!segurando && toque && <div className="absolute inset-0 bg-[#5a4a38]" style={{ backgroundImage: 'repeating-linear-gradient(#4a3a2a 0 3px, transparent 3px 24px)' }} aria-hidden />}
            {segurando ? <Segurar j={jogo} forca={forca} folga={toque ? 'max(2%, 10.5rem)' : '4%'} /> : <Rua j={jogo} folga={toque ? 'min(10.5rem, 30%)' : '0px'} />}
            {pegou && etapa === 'jogo' && <span className="pointer-events-none absolute left-1/2 top-[max(12%,2.6rem)] z-[8] -translate-x-1/2 rounded bg-black/75 px-3 py-1 font-pixel text-sm text-[#f2c14e]">PEGOU O VARAL!</span>}
            {arrastado && etapa === 'jogo' && <span className="pointer-events-none absolute inset-0 z-[7] block bg-[#ff2a1a]/15" aria-hidden />}
            {etapa === 'parou' && <span className="pointer-events-none absolute left-1/2 top-[34%] z-[8] -translate-x-1/2 rounded bg-black/80 px-4 py-2 font-pixel text-sm text-[#4ad46a]">PAROU!</span>}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff7a6a]">QUASE!</p>
                <p className="max-w-sm text-sm text-white/80">O Fio puxou o menino no último segundo. Desvie das barracas para alcançar a carroça logo, e na hora de segurar, incline CONTRA o puxão dos cavalos.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setJogo(novoJogo());
                    darForca(false);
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
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          <div className="flex gap-2">
            <JoystickLado onLado={(l) => ((lados.current.e = l < 0), (lados.current.d = l > 0), l !== 0 && (ent.current.trocar = l), atualizar())} />
          </div>
          {segurando && botao('FORÇA', 'Cravar os pés (segure)', () => darForca(true), () => darForca(false), `min-w-[6rem] ${forca ? 'border-[#f2c14e] bg-[#c8962a]/40 text-[#f2c14e]' : ''}`)}
        </div>
      )}
      {!toque && etapa === 'jogo' && (
        <p className="text-center text-[10px] text-muted">
          {segurando ? 'Teclado: setas inclinam (contra o puxão), espaço faz força (só freia no verde)' : 'Teclado: setas trocam de faixa'}
        </p>
      )}
    </div>
  );
}
