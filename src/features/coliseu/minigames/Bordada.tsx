import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { CASCO, META, RECARGA, X_MAX, X_MIN, alcance, forcaDa, novoJogo, passo, posicao, pronto, type Bala, type Entrada, type Jogo, type Navio } from '@/game/historia/minigames/canhoes';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoSegurar } from './Controles';
import { BotaoDeNovo } from './PixelTreino';

/**
 * A BORDADA (refeito em 03/12/2026, rodada 4). De lado: o nosso navio na esquerda, as galeras de
 * ferro do Censor no mar, em perspectiva (as de perto ficam embaixo e grandes; as de longe, perto do
 * horizonte e pequenas). Segure FOGO (a força vai e volta), solte para atirar, no mastro da galera
 * (só o meio conta). Uma bala por vez, o canhão recarrega e a pólvora é contada. Quando uma galera
 * brilha, segure ABAIXAR. Lógica em game/historia/minigames/canhoes.ts.
 */
const HORIZONTE = 40; // % da altura onde o mar (nosso) começa; acima dele fica o cenário da batalha
/** Do x do jogo (X_MIN a X_MAX, e o alcance até 100) para a tela: os navios ficam à direita do nosso, inteiros. */
const telaX = (x: number) => 21 + x * 0.71;
/** A perspectiva: quanto mais longe, mais perto do horizonte e menor. */
const longe = (x: number) => Math.min(1.15, Math.max(-0.2, (x - X_MIN) / (X_MAX - X_MIN)));
const marY = (x: number) => 84 - longe(x) * 30; // onde a galera boia (a linha d'água), em % da altura
const escala = (x: number) => 1.1 - longe(x) * 0.42;
const BOCA = 33; // % da largura: a boca do nosso canhão
const CONVES = 12; // onde a bala deles cai

/**
 * Uma galera de ferro do Censor, em pixels, virada para a direita: casco comprido e baixo com placas
 * rebitadas, o esporão na proa, a popa curva, uma vela quadrada com a faixa do Censor e os remos.
 * O mastro fica no meio (é onde a bala tem que cair). A grande tem duas fileiras de remos e escudos.
 * `parado`: os remos ficam para cima. `furos`: quantos tiros levou. `faisca`: o clarão do disparo.
 */
function Galera({ tam, furos, faisca, parado, t }: { tam: 'pequeno' | 'grande'; furos: number; faisca: number; parado: boolean; t: number }) {
  const g = tam === 'grande';
  const W = g ? 52 : 36;
  const m = W / 2; // o mastro, no meio
  const remos = Array.from({ length: g ? 9 : 6 }, (_, k) => 7 + k * ((W - 15) / ((g ? 9 : 6) - 1)));
  const portas = g ? [11, 19, 33, 41] : [10, 26];
  return (
    <svg viewBox={`0 0 ${W} 32`} className="w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      {/* a vela quadrada, com a verga, a faixa e o quadrado preto do Censor */}
      <rect x={m - (g ? 11 : 8)} y="2" width={g ? 22 : 16} height="1" fill="#3a2410" />
      <rect x={m - (g ? 10 : 7)} y="3" width={g ? 20 : 14} height={g ? 11 : 9} fill="#c83a2a" />
      <rect x={m - (g ? 10 : 7)} y={g ? 7 : 6} width={g ? 20 : 14} height="2" fill="#2a1418" />
      <rect x={m - 2} y={g ? 9 : 8} width="4" height="3" fill="#1a1a20" />
      <rect x={m - (g ? 10 : 7)} y="3" width="1" height={g ? 11 : 9} fill="#e85a3a" />
      <rect x={m} y="0" width="1" height="20" fill="#5a3418" />
      <rect x={m - 1} y="0" width="3" height="1" fill="#ffe08a" />
      {/* a popa curva (atrás, à esquerda) e o mastro de proa */}
      <rect x="1" y="12" width="2" height="2" fill="#3a3a48" />
      <rect x="0" y="13" width="2" height="5" fill="#4a4a58" />
      <rect x="1" y="17" width="3" height="4" fill="#4a4a58" />
      <rect x={W - 5} y="15" width="2" height="5" fill="#4a4a58" />
      {/* os escudos na amurada (a grande) */}
      {g && remos.slice(1, -1).map((x, k) => <rect key={k} x={x - 1} y="17" width="3" height="3" fill={k % 2 ? '#c8962a' : '#8a2a1a'} />)}
      {/* o casco de ferro: convés, placas, rebites */}
      <rect x="2" y="20" width={W - 6} height="1" fill="#9a9aae" />
      <rect x="2" y="21" width={W - 5} height={g ? 5 : 4} fill="#54546a" />
      <rect x="4" y={g ? 26 : 25} width={W - 9} height="2" fill="#3a3a48" />
      {Array.from({ length: Math.floor((W - 6) / 6) }, (_, k) => (
        <g key={k}>
          <rect x={4 + k * 6} y="21" width="1" height={g ? 5 : 4} fill="#3a3a48" />
          <rect x={6 + k * 6} y="22" width="1" height="1" fill="#8a8aa0" />
        </g>
      ))}
      {/* o esporão na proa, na linha d'água */}
      <rect x={W - 4} y={g ? 25 : 24} width="4" height="2" fill="#8a8aa0" />
      <rect x={W} y={g ? 25 : 24} width="2" height="1" fill="#b8b8c8" />
      {/* as portinholas dos canhões (acesas quando vão atirar) */}
      {portas.map((x) => (
        <rect key={x} x={x} y="22" width="3" height="2" fill={faisca > 0 ? '#ffe08a' : '#ff7a3a'} />
      ))}
      {/* os remos: na água, remando (vão e voltam); parados, para cima */}
      {remos.map((x, k) => {
        // parado: os remos ficam retos, fora da água
        if (parado) return <rect key={k} x={x - 2} y={g ? 26 : 25} width="4" height="1" fill="#e0b080" />;
        const p = Math.round(Math.sin(t * 7 + k * 0.6) * 1.5);
        return (
          <g key={k}>
            <rect x={x} y={g ? 26 : 25} width="1" height="2" fill="#c89060" />
            <rect x={x - 1 + p} y={g ? 28 : 27} width="1" height="2" fill="#c89060" />
            <rect x={x - 2 + p * 2} y={g ? 30 : 29} width="2" height="1" fill="#e0b080" />
          </g>
        );
      })}
      {/* a espuma atrás da popa (só remando) */}
      {!parado && [0, 1, 2].map((k) => <rect key={k} x={-3 - k * 3 - (Math.floor(t * 6 + k) % 2)} y={(g ? 27 : 26) + (k % 2)} width={3 - k} height="1" fill="#c8e0f0" opacity={0.8 - k * 0.2} />)}
      {/* os furos do tiro que levou */}
      {furos > 0 && (
        <g>
          <rect x={m + 4} y="21" width="4" height="4" fill="#0a0a10" />
          <rect x={m + 3} y="22" width="1" height="2" fill="#8a8aa0" />
          <rect x={m + 8} y="21" width="1" height="1" fill="#8a8aa0" />
          <rect x={m + 5} y="18" width="2" height="2" fill="#ff7a3a" />
          <rect x={m + 4} y="14" width="2" height="3" fill="#6a6a70" opacity="0.7" />
        </g>
      )}
      {/* o clarão do disparo, em pixels */}
      {faisca > 0 && (
        <g style={{ opacity: faisca }}>
          <rect x={m - 9} y="22" width="18" height="2" fill="#ffe08a" />
          <rect x={m - 2} y="17" width="4" height="10" fill="#ffe08a" />
          <rect x={m - 4} y="19" width="8" height="6" fill="#ffb84a" />
          <rect x={m - 1} y="20" width="2" height="4" fill="#ffffff" />
          <rect x={m - 11} y="18" width="2" height="2" fill="#ffe08a" />
          <rect x={m + 9} y="26" width="2" height="2" fill="#ffe08a" />
        </g>
      )}
    </svg>
  );
}

/** Uma bala de canhão, em pixels (para o placar e a dica). */
function BolaPx({ className = '', apagada = false }: { className?: string; apagada?: boolean }) {
  return (
    <svg viewBox="0 0 4 4" className={className} shapeRendering="crispEdges" aria-hidden>
      <rect x="1" y="0" width="2" height="4" fill={apagada ? '#3a3a40' : '#1a1a1a'} />
      <rect x="0" y="1" width="4" height="2" fill={apagada ? '#3a3a40' : '#1a1a1a'} />
      <rect x="1" y="1" width="1" height="1" fill={apagada ? '#4a4a50' : '#9a9aa8'} />
    </svg>
  );
}

/** O nosso canhão, pequeno (no botão FOGO). */
function CanhaoPx({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 8" className={className} shapeRendering="crispEdges" aria-hidden>
      <rect x="1" y="2" width="9" height="3" fill="currentColor" />
      <rect x="9" y="1" width="2" height="5" fill="currentColor" />
      <rect x="2" y="5" width="4" height="3" fill="#8a5a2a" />
      <rect x="3" y="6" width="2" height="1" fill="#3a1e0c" />
    </svg>
  );
}

/** A bala em pixels, com o rastro de fumaça. A nossa sai da boca do canhão; a deles cai no nosso convés. */
function BalaPixel({ b, t, de }: { b: Bala; t: number; de: 'nos' | 'eles' }) {
  const pos = (dt: number) => {
    const { k } = posicao(b, t - dt);
    const altura = 16 + b.dura * 16;
    const yIni = de === 'nos' ? 60 : marY(b.x0) - 6;
    const yFim = de === 'nos' ? marY(b.x1) - 1 : 62;
    const y = yIni + (yFim - yIni) * k - Math.sin(Math.PI * k) * altura;
    const x0 = de === 'nos' ? BOCA : telaX(b.x0);
    const x1 = de === 'nos' ? telaX(b.x1) : CONVES;
    return { x: x0 + (x1 - x0) * k, y };
  };
  const agora = pos(0);
  return (
    <>
      {[0.24, 0.17, 0.11, 0.05].map((dt, n) => {
        if (t - dt < b.t0) return null;
        const p = pos(dt);
        return (
          <span
            key={n}
            className="absolute aspect-square w-[1%] min-w-[6px] -translate-x-1/2 -translate-y-1/2 bg-[#c8c0b8]"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              opacity: 0.15 + n * 0.12,
              scale: `${1.6 - n * 0.2}`,
            }}
          />
        );
      })}
      <svg viewBox="0 0 4 4" className="absolute w-[1.6%] min-w-[11px] -translate-x-1/2 -translate-y-1/2" shapeRendering="crispEdges" style={{ left: `${agora.x}%`, top: `${agora.y}%` }} aria-hidden>
        <rect x="1" y="0" width="2" height="4" fill="#1a1a1a" />
        <rect x="0" y="1" width="4" height="2" fill="#1a1a1a" />
        <rect x="1" y="1" width="1" height="1" fill={de === 'nos' ? '#ffe08a' : '#ff7a6a'} />
      </svg>
    </>
  );
}

/** Lascas de madeira voando (a bala acertou o nosso casco), em quadradinhos de pixel, e o clarão em cruz. */
function Lascas({ p }: { p: number }) {
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const ang = -Math.PI / 2 + (k - 2.5) * 0.45;
        const d = p * (24 + (k % 3) * 10);
        return (
          <span
            key={k}
            className="absolute aspect-square w-[3%] min-w-[5px] bg-[#8a5a2a]"
            style={{
              left: `${55 + Math.cos(ang) * d}%`,
              top: `${62 + Math.sin(ang) * d + p * p * 30}%`,
              opacity: 1 - p,
              boxShadow: 'inset -2px -2px 0 #3a1e0c',
            }}
          />
        );
      })}
      <span className="absolute left-[50%] top-[56%] h-[16%] w-[5%] bg-[#ffb84a]" style={{ opacity: Math.max(0, 1 - p * 3) }} />
      <span className="absolute left-[46%] top-[61%] h-[6%] w-[13%] bg-[#ffb84a]" style={{ opacity: Math.max(0, 1 - p * 3) }} />
      <span className="absolute left-[51%] top-[61%] h-[6%] w-[3%] bg-[#ffffff]" style={{ opacity: Math.max(0, 1 - p * 3) }} />
    </>
  );
}

export function Bordada({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'ganhou' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const ganhouEm = useRef(0);
  const ent = useRef<Entrada>({ fogo: false, abaixar: false });
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if ([' ', 'arrowup', 'w', 'f'].includes(k)) ent.current.fogo = true;
      else if (['arrowdown', 's', 'shift'].includes(k)) ent.current.abaixar = true;
      else return;
      ev.preventDefault();
      desbloquear();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if ([' ', 'arrowup', 'w', 'f'].includes(k)) ent.current.fogo = false;
      if (['arrowdown', 's', 'shift'].includes(k)) ent.current.abaixar = false;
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
      // depois de ganhar, o tempo ainda corre um pouco: a última galera afunda antes da festa
      const novo = velho.fim === 'ganhou' ? { ...velho, t: velho.t + dt } : passo(velho, ent.current, dt);
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'tiro') tocar('catapulta');
        if (av.tipo === 'acertou') tocar('escudoMetal');
        if (av.tipo === 'afundou') tocar('palmas');
        if (av.tipo === 'agua') tocar('onda');
        if (av.tipo === 'faisca') tocar('pergunta');
        if (av.tipo === 'dano') tocar('dano');
        if (av.tipo === 'defendeu') tocar('escudoMetal');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        if (!velho.fim) {
          tocar('fanfarra');
          ganhouEm.current = novo.t;
        }
        if (novo.t - ganhouEm.current > 0.7) {
          setEtapa('ganhou');
          return;
        }
      }
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        ent.current = { fogo: false, abaixar: false };
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // a vitória: um instante de festa antes das falas
  useEffect(() => {
    if (etapa !== 'ganhou') return;
    const id = window.setTimeout(() => setEtapa('fim'), 1800);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const j = jogo;
  const jogando = etapa === 'jogo';
  const forca = j.carga !== null ? forcaDa(j.carga) : 0;
  const recente = (tipo: string, s: number) => j.avisos.filter((a) => a.tipo === tipo && j.t - a.t < s);
  const vindo = j.balas.some((b) => b.de !== 'nos');
  const agua = recente('agua', 1.1)[0];
  const canhaoPronto = pronto(j);
  const carregado = canhaoPronto ? 1 : j.balas.some((b) => b.de === 'nos') ? 0 : 1 - j.recarga / RECARGA;

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void, extra = '', style: CSSProperties = {}) => (
    <BotaoSegurar
      aria={aria}
      onDown={onDown}
      onUp={onUp}
      className={`controle-toque relative flex select-none items-center justify-center gap-2 overflow-hidden rounded-lg border-2 bg-black/60 px-4 font-pixel text-[10px] active:bg-[#c8962a]/40 sm:text-xs ${extra}`}
      style={{
        touchAction: 'none',
        minHeight: '3.6rem',
        minWidth: '6.2rem',
        ...style,
      }}
    >
      {rotulo}
    </BotaoSegurar>
  );

  const reiniciar = () => {
    const n = novoJogo();
    jogoRef.current = n;
    ent.current = { fogo: false, abaixar: false };
    setJogo(n);
    setEtapa('jogo');
  };

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#9fd0ff] sm:text-[10px]">
            {!toque && 'A BORDADA - '}AFUNDADOS {j.afundados}/{META}
          </p>
          <span className="inline-flex shrink-0 items-center gap-2">
            {/* a pólvora: quantas balas ainda */}
            <span className={`inline-flex items-center gap-1 font-pixel text-[10px] ${j.municao <= 3 ? 'text-[#ff8a6a]' : 'text-[#f4e2b4]'}`} aria-label={`Balas: ${j.municao}`}>
              <BolaPx className="inline-block w-3 align-middle" />
              {j.municao}
            </span>
            {/* o casco */}
            <span className="inline-flex items-center gap-0.5" aria-label={`Casco: ${j.casco} de ${CASCO}`}>
              {Array.from({ length: CASCO }, (_, k) => (
                <span key={k} className={k < j.casco ? '' : 'opacity-25'}>
                  <Icone nome="barco" className="inline-block w-3.5 align-middle" />
                </span>
              ))}
            </span>
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={recente('dano', 0.35).length ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'ganhou') && (
          <div className="absolute inset-0 z-[5] overflow-hidden">
            {/* em cima, o cenário da batalha (mais apagado: está longe); embaixo, o nosso mar, mais claro perto do horizonte */}
            <div
              className="absolute inset-x-0 top-0 bg-[#0a0610]/50"
              style={{
                height: `${HORIZONTE}%`,
                backdropFilter: 'grayscale(0.8)',
              }}
            />
            <div className="absolute inset-x-0 bottom-0" style={{ top: `${HORIZONTE}%`, background: '#0e2a40' }} />
            {[
              [0, 10, '#1e4664'],
              [10, 24, '#163a56'],
              [24, 40, '#103048'],
            ].map(([a, b, c]) => (
              <div
                key={String(a)}
                className="absolute inset-x-0"
                style={{
                  top: `${HORIZONTE + (a as number)}%`,
                  height: `${(b as number) - (a as number)}%`,
                  background: c as string,
                }}
              />
            ))}
            <div className="absolute inset-x-0 h-[2px] bg-[#c86a3a]/70" style={{ top: `${HORIZONTE}%` }} />
            <div className="absolute inset-x-0 h-[4%] bg-[#c86a3a]/15" style={{ top: `${HORIZONTE}%` }} />
            {/* as ondas: menores e mais devagar lá longe */}
            {Array.from({ length: 10 }, (_, k) => {
              const y = HORIZONTE + 2 + k * 5.8;
              const perto = k / 9;
              return (
                <span
                  key={`o${k}`}
                  className="absolute bg-[#5a90b8]/35"
                  style={{
                    height: `${2 + Math.round(perto * 2)}px`,
                    width: `${6 + perto * 8}%`,
                    left: `${((k * 23 + j.t * (2 + perto * 4)) % 118) - 14}%`,
                    top: `${y}%`,
                  }}
                  aria-hidden
                />
              );
            })}
            {/* as galeras do Censor (as de longe atrás das de perto) */}
            {[...j.navios]
              .sort((a, b) => b.x - a.x)
              .map((n: Navio) => {
                const b = [...j.balas].reverse().find((x) => x.de === n.id);
                const faisca = b ? Math.max(0, 1 - (j.t - b.t0) / 0.35) : 0;
                const s = escala(n.x);
                const w = n.tam === 'grande' ? `max(${19 * s}%, ${6.8 * s}rem)` : `max(${13 * s}%, ${4.6 * s}rem)`;
                const vem = j.balas.filter((x) => x.de === n.id).length + (n.rajada !== null ? 1 : 0);
                return (
                  <div
                    key={n.id}
                    className="absolute"
                    style={{
                      width: w,
                      left: `${telaX(n.x)}%`,
                      top: `${marY(n.x)}%`,
                      // afundando: desce reto, aos trancos, cortado na linha d'água (sem girar: o pixel fica nítido)
                      transform: `translate(-50%, ${-84 + Math.floor(n.afundando * 10) * 6}%)`,
                      clipPath: n.afundando ? `inset(0 -30% ${Math.floor(n.afundando * 10) * 6}% -30%)` : undefined,
                      filter: `brightness(${1 - longe(n.x) * 0.25})`,
                    }}
                    aria-hidden
                  >
                    <div style={{ transform: n.vx < 0 ? 'scaleX(-1)' : undefined }}>
                      <Galera tam={n.tam} furos={n.tam === 'grande' ? 2 - n.vida : 0} faisca={faisca} parado={n.parado} t={j.t + n.id} />
                    </div>
                    {/* fumaça do disparo */}
                    {b && j.t - b.t0 < 1 && (
                      <span
                        className="absolute left-1/2 top-[70%] aspect-square w-[16%] -translate-x-1/2 bg-[#b8b0a8]"
                        style={{
                          opacity: 0.6 * (1 - (j.t - b.t0)),
                          scale: `${1 + (j.t - b.t0) * 2}`,
                          translate: `-50% ${-(j.t - b.t0) * 90}%`,
                        }}
                      />
                    )}
                    {/* o aviso em cima de quem atirou: ABAIXA! (e quantas balas vêm) */}
                    {jogando && vem > 0 && !n.afundando && (
                      <span
                        className={`absolute bottom-[104%] left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded border-2 px-1 py-0.5 font-pixel text-[10px] sm:px-1.5 sm:text-xs ${j.abaixado ? 'border-[#7ac8ff] bg-[#0e2a40] text-[#9fd0ff]' : Math.floor(j.t * 6) % 2 ? 'border-[#ff5a4a] bg-[#3a0a08] text-[#ffb0a0]' : 'border-[#ffe08a] bg-[#5a1410] text-white'}`}
                        style={{ scale: `${1 / s}` }}
                      >
                        <Icone nome="baixo" className="w-3 sm:w-4" />
                        ABAIXA!
                        {vem > 1 && (
                          <span className="flex gap-0.5">
                            <BolaPx className="w-2 sm:w-2.5" />
                            <BolaPx className="w-2 sm:w-2.5" />
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                );
              })}
            {/* acertos e respingos */}
            {[...recente('acertou', 0.6), ...recente('afundou', 0.8)].map((a) => (
              <span
                key={`e${a.t}`}
                className="absolute -translate-x-1/2 -translate-y-full"
                style={{
                  width: `${9 * escala(a.x ?? 0)}%`,
                  left: `${telaX(a.x ?? 0)}%`,
                  top: `${marY(a.x ?? 0)}%`,
                }}
                aria-hidden
              >
                <Icone nome="explosao" className="w-full" />
              </span>
            ))}
            {jogando &&
              recente('agua', 1.1).map((a) => (
                <span
                  key={`r${a.t}`}
                  className="absolute -translate-x-1/2 -translate-y-full"
                  style={{
                    width: `${6 * escala(a.x ?? 0)}%`,
                    left: `${telaX(a.x ?? 0)}%`,
                    top: `${marY(a.x ?? 0) + 1}%`,
                  }}
                  aria-hidden
                >
                  {j.t - a.t < 0.6 && <Icone nome="respingo" className="w-full" />}
                  {/* a seta diz para onde corrigir: mais longe (curta) ou mais perto (longa) */}
                  <span className="absolute bottom-full left-1/2 mb-1 flex -translate-x-1/2 items-center rounded border-2 border-[#ffe08a] bg-black/80 p-0.5">
                    <Icone nome={a.erro === 'longo' ? 'esq' : 'dir'} className="w-4 sm:w-5" />
                  </span>
                </span>
              ))}
            {/* onde a bala vai cair, se soltar agora (a galera que rema anda até a bala chegar: mire à frente) */}
            {j.carga !== null && (
              <svg
                viewBox="0 0 13 8"
                className="absolute z-[2] -translate-x-1/2 -translate-y-[85%]"
                shapeRendering="crispEdges"
                style={{
                  width: `max(${4.2 * escala(alcance(forca))}%, ${1.7 * escala(alcance(forca))}rem)`,
                  left: `${telaX(alcance(forca))}%`,
                  top: `${marY(alcance(forca))}%`,
                }}
                aria-hidden
              >
                {/* a mira na água: o poste no meio e os cantos, com contorno escuro */}
                <rect x="5" y="0" width="3" height="7" fill="#1a1008" />
                <rect x="0" y="5" width="13" height="3" fill="#1a1008" />
                <rect x="0" y="3" width="3" height="5" fill="#1a1008" />
                <rect x="10" y="3" width="3" height="5" fill="#1a1008" />
                <rect x="6" y="1" width="1" height="5" fill="#ffe08a" />
                <rect x="1" y="6" width="11" height="1" fill="#ffe08a" />
                <rect x="1" y="4" width="1" height="2" fill="#ffe08a" />
                <rect x="11" y="4" width="1" height="2" fill="#ffe08a" />
                <rect x="6" y="1" width="1" height="1" fill="#ffffff" />
              </svg>
            )}
            {/* as balas no ar */}
            {j.balas.map((b, k) => (
              <BalaPixel key={k} b={b} t={j.t} de={b.de === 'nos' ? 'nos' : 'eles'} />
            ))}
            {/* o nosso navio: a amurada, o canhão e o Octavius */}
            <div className="absolute bottom-0 left-0 aspect-[3/2] w-[34%]" aria-hidden>
              <div
                className="absolute bottom-[33%] left-[8%] w-[30%] transition-transform duration-150"
                style={{
                  transform: j.abaixado ? 'translateY(75%)' : undefined,
                }}
              >
                <Retrato quem="octavius" />
              </div>
              <svg viewBox="0 0 60 40" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges">
                <g
                  style={{
                    transform: `rotate(${-10 - forca * 25}deg)`,
                    transformOrigin: '44px 20px',
                  }}
                >
                  <rect x="40" y="17" width="18" height="6" fill="#0a0a10" />
                  <rect x="41" y="18" width="16" height="4" fill={canhaoPronto ? '#2a2a30' : '#1a1a20'} />
                  <rect x="41" y="18" width="16" height="1" fill="#4a4a54" />
                  <rect x="56" y="16" width="3" height="8" fill="#1a1a20" />
                  {/* fumacinha saindo da boca enquanto recarrega */}
                  {!canhaoPronto && j.municao > 0 && <rect x="59" y={15 - ((j.t * 8) % 6)} width="2" height="2" fill="#8a8480" opacity="0.6" />}
                </g>
                {recente('tiro', 0.2).length > 0 && (
                  <g
                    style={{
                      transform: `rotate(${-10 - 25 * 0.5}deg)`,
                      transformOrigin: '44px 20px',
                    }}
                  >
                    <rect x="59" y="18" width="5" height="4" fill="#ffe08a" />
                    <rect x="60" y="16" width="2" height="8" fill="#ffb84a" />
                  </g>
                )}
                <rect x="41" y="22" width="6" height="5" fill="#5a3418" />
                <rect x="42" y="23" width="4" height="3" fill="#2a1408" />
                <rect x="0" y="26" width="60" height="14" fill="#6a3a1a" />
                <rect x="0" y="30" width="60" height="1" fill="#4a2810" />
                <rect x="0" y="35" width="60" height="1" fill="#4a2810" />
                <rect x="0" y="24" width="60" height="3" fill="#8a5a2a" />
                {[6, 18, 30, 52].map((x) => (
                  <rect key={x} x={x} y="20" width="2" height="5" fill="#5a3418" />
                ))}
                {/* os furos no casco (cada bala que pegou) */}
                {Array.from({ length: CASCO - j.casco }, (_, k) => (
                  <g key={k}>
                    <rect x={10 + k * 12} y={29 + (k % 2) * 4} width="5" height="4" fill="#0a0604" />
                    <rect x={9 + k * 12} y={30 + (k % 2) * 4} width="1" height="2" fill="#c89060" />
                    <rect x={15 + k * 12} y={29 + (k % 2) * 4} width="1" height="1" fill="#c89060" />
                    <rect x={12 + k * 12} y={33 + (k % 2) * 4} width="2" height="1" fill="#c89060" />
                  </g>
                ))}
              </svg>
              {recente('dano', 0.6).map((a) => (
                <Lascas key={a.t} p={(j.t - a.t) / 0.6} />
              ))}
              {/* a força: degraus de pixel */}
              {j.carga !== null && (
                <div className="absolute bottom-[42%] right-[2%] flex h-[45%] w-2.5 flex-col-reverse gap-[1px] border border-black bg-black/70 p-[1px] sm:w-3.5" style={{ zIndex: 3 }}>
                  {Array.from({ length: 8 }, (_, k) => (
                    <span
                      key={k}
                      className="flex-1"
                      style={{
                        background: forca * 8 > k + 0.25 ? (k < 3 ? '#ffe08a' : k < 6 ? '#ffb84a' : '#ff5a4a') : 'transparent',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
            {jogando && recente('dano', 0.5).length > 0 && <div className="pointer-events-none absolute inset-0 bg-[#ff5a4a]/25" />}
            {jogando && (
              <p className="absolute inset-x-0 top-[14%] text-center font-pixel text-[10px] text-[#f4e2b4] sm:text-sm" style={{ textShadow: '2px 2px 0 #000' }}>
                {recente('defendeu', 1).length
                  ? 'PASSOU POR CIMA!'
                  : recente('afundou', 1.5).length
                    ? 'AFUNDOU!'
                    : recente('acertou', 1.2).length
                      ? 'MAIS UM!'
                      : agua
                        ? agua.erro === 'longo'
                          ? 'LONGE DEMAIS!'
                          : 'CURTO!'
                        : ''}
              </p>
            )}
            {etapa === 'ganhou' && (
              <div className="pointer-events-none absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/50">
                <div className="surgir flex w-[34%] items-end gap-2">
                  {[0, 1, 2].map((k) => (
                    <span key={k} className="block flex-1" style={{ translate: `0 ${k === 1 ? -20 : 0}%` }}>
                      <Icone nome="explosao" className="w-full" />
                    </span>
                  ))}
                </div>
                <p className="surgir rounded border-2 border-[#ffe08a] bg-black/85 px-5 py-3 font-pixel text-xl text-[#ffe08a] sm:text-3xl" style={{ textShadow: '3px 3px 0 #000' }}>
                  FROTA AFUNDADA!
                </p>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[4cqh] bg-[#0c0a10] p-3 text-center" style={{ containerType: 'size' }}>
                <p className="font-pixel text-sm text-[#7ac8ff] sm:text-xl">{j.causa === 'polvora' ? 'ACABOU A PÓLVORA!' : 'O CASCO NÃO AGUENTOU!'}</p>
                {j.causa === 'polvora' ? (
                  // a dica, desenhada: a galera parada (remos para cima) e a bala caindo no mastro
                  <div className="flex h-[38cqh] items-end gap-[3cqh] rounded border-2 border-[#2a4a64] bg-[#0e2a40] px-[4cqh] py-[2cqh]" aria-hidden>
                    <div className="relative h-full" style={{ aspectRatio: '36 / 40' }}>
                      <span className="absolute left-1/2 top-0 w-[14%] -translate-x-1/2">
                        <BolaPx className="w-full" />
                      </span>
                      <span className="absolute left-1/2 top-[16%] h-[18%] w-[3%] -translate-x-1/2 bg-[#ffe08a]/60" />
                      <div className="absolute inset-x-0 bottom-[6%]">
                        <Galera tam="pequeno" furos={0} faisca={0} parado t={0} />
                      </div>
                      <div className="absolute inset-x-[-10%] bottom-0 h-[8%] bg-[#1e4664]" />
                    </div>
                  </div>
                ) : (
                  // a dica, desenhada: a galera solta faísca, a bala vem, e o Octavius abaixa
                  <div className="flex h-[38cqh] items-end overflow-hidden gap-[3cqh] rounded border-2 border-[#2a4a64] bg-[#0e2a40] px-[4cqh] py-[2cqh]" aria-hidden>
                    <div className="relative h-full overflow-hidden" style={{ aspectRatio: '1 / 1' }}>
                      <div className="absolute bottom-0 left-[10%] w-[56%] translate-y-[8%]">
                        <Retrato quem="octavius" />
                      </div>
                      <div className="absolute inset-x-0 bottom-0 h-[38%] border-t-4 border-[#8a5a2a] bg-[#6a3a1a]" />
                    </div>
                    <span className="mb-[8cqh] flex items-center rounded border-2 border-[#7ac8ff] p-1 text-[#9fd0ff]">
                      <Icone nome="baixo" className="w-[6cqh] min-w-3" />
                    </span>
                    <Icone nome="esq" className="mb-[14cqh] w-[5cqh] min-w-3 opacity-80" />
                    <div className="h-[80%] -scale-x-100" style={{ aspectRatio: '36 / 32' }}>
                      <Galera tam="pequeno" furos={0} faisca={1} parado={false} t={0} />
                    </div>
                  </div>
                )}
                <p className="max-w-md font-pixel text-[9px] leading-relaxed text-white/85 sm:text-xs">
                  {j.causa === 'polvora' ? 'Mire na galera PARADA, de remos para cima.' : 'Galera brilhou? Segure ABAIXAR.'}
                </p>
                <BotaoDeNovo onClick={reiniciar} />
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          {botao(
            <>
              <Icone nome="baixo" className="w-4 sm:w-5" />
              ABAIXAR
            </>,
            'Abaixar atrás da amurada (segure)',
            () => (ent.current.abaixar = true),
            () => (ent.current.abaixar = false),
            vindo && !j.abaixado ? (Math.floor(j.t * 6) % 2 ? 'border-[#ff5a4a] text-[#ffb0a0]' : 'border-[#ffe08a] bg-[#5a1410] text-white') : 'border-[#7ac8ff] text-[#9fd0ff]',
          )}
          {botao(
            <>
              <CanhaoPx className="w-6 sm:w-7" />
              FOGO
              {/* a recarga: enche por baixo; pronto, o botão acende */}
              <span className="absolute inset-x-0 bottom-0 h-[5px] bg-black/70">
                <span className="block h-full bg-[#f2c14e]" style={{ width: `${Math.round(carregado * 8) * 12.5}%` }} />
              </span>
            </>,
            'Fogo: segure para carregar, solte para atirar',
            () => (ent.current.fogo = true),
            () => (ent.current.fogo = false),
            canhaoPronto ? 'border-[#f2c14e] text-[#f2c14e]' : 'border-[#6a5a3a] text-[#8a7a5a]',
          )}
        </div>
      )}
      {!toque && etapa === 'jogo' && (
        <p className="text-center text-[10px] text-muted">Teclado: segure espaço (ou seta p/ cima) para carregar e solte para atirar - segure seta p/ baixo para abaixar</p>
      )}
    </div>
  );
}
