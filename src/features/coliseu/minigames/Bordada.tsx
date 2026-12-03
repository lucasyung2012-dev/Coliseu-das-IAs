import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { CASCO, META, alcance, forcaDa, novoJogo, passo, posicao, type Bala, type Entrada, type Jogo, type Navio } from '@/game/historia/minigames/canhoes';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoSegurar } from './Controles';

/**
 * A BORDADA (refeito em 03/12/2026; eram os "canhões"). De lado: o nosso navio na esquerda, os
 * do Censor no mar. Segure FOGO (a força vai e volta), solte para atirar, um pouco à frente do
 * navio. Quando um deles soltar faísca, segure ABAIXAR. Lógica em game/historia/minigames/canhoes.ts.
 */
const MAR = 63; // % da altura onde os navios boiam
const HORIZONTE = 51; // % da altura onde o mar (nosso) começa; acima dele fica o cenário da batalha
/** Do x do jogo (X_MIN a X_MAX, e o alcance até 100) para a tela: os navios ficam à direita do nosso, inteiros. */
const telaX = (x: number) => 14 + x * 0.78;
/** Dois planos no mar: os navios de id ímpar ficam um pouco mais ao fundo. */
const FUNDO = 5;
const BOCA = 33; // % da largura: a boca do nosso canhão
const CONVES = 12; // onde a bala deles cai
/** A marca de onde a bala cai só aparece até essa força (depois, é no olho). */
const MARCA_ATE = 0.45;

/** Um navio de ferro do Censor, em pixels. O pequeno: canhoneira de 1 chaminé e 2 portinholas.
 * O grande: fragata de 2 chaminés e 2 fileiras de portinholas. `furos`: quantos tiros levou. */
function NavioCensor({ tam, furos, faisca }: { tam: 'pequeno' | 'grande'; furos: number; faisca: number }) {
  const g = tam === 'grande';
  const W = g ? 48 : 30;
  const portas = g ? [8, 15, 22, 29, 36] : [9, 18];
  const flashX = portas[Math.floor(portas.length / 2)]!;
  return (
    <svg viewBox={`0 0 ${W} 30`} className="w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      {/* mastro e bandeira */}
      <rect x={g ? 34 : 20} y="2" width="1" height="16" fill="#2a2a30" />
      <rect x={g ? 35 : 21} y="2" width="5" height="3" fill="#c83a2a" />
      <rect x={g ? 37 : 23} y="3" width="1" height="1" fill="#f4e2b4" />
      {/* chaminés */}
      {(g ? [12, 22] : [10]).map((x) => (
        <g key={x}>
          <rect x={x} y="8" width="4" height="9" fill="#1a1a20" />
          <rect x={x} y="8" width="4" height="1" fill="#c83a2a" />
        </g>
      ))}
      {/* a casa do convés */}
      <rect x={g ? 6 : 5} y="15" width={g ? 34 : 18} height="4" fill="#6a6a7a" />
      <rect x={g ? 6 : 5} y="15" width={g ? 34 : 18} height="1" fill="#9a9aae" />
      {/* o casco de ferro */}
      <rect x="0" y="19" width={W} height="2" fill="#2a2a30" />
      <rect x="1" y="21" width={W - 2} height={g ? 7 : 5} fill="#54546a" />
      <rect x="1" y="21" width={W - 2} height="1" fill="#8a8aa0" />
      <rect x="3" y={g ? 28 : 26} width={W - 6} height="2" fill="#2a2a30" />
      {/* rebites */}
      {Array.from({ length: Math.floor(W / 4) }, (_, k) => (
        <rect key={k} x={2 + k * 4} y="21" width="1" height="1" fill="#6a6a74" />
      ))}
      {/* as portinholas dos canhões (acesas quando vão atirar) */}
      {portas.map((x) => (
        <g key={x}>
          <rect x={x} y="23" width="3" height="2" fill={faisca > 0 ? '#ffb84a' : '#ff7a3a'} />
          {g && <rect x={x + 3} y="26" width="2" height="1" fill="#ff7a3a" />}
        </g>
      ))}
      {/* os furos do tiro que levou */}
      {furos > 0 && (
        <g>
          <rect x={W * 0.55} y="21" width="4" height="4" fill="#0a0a10" />
          <rect x={W * 0.55 - 1} y="22" width="1" height="2" fill="#6a6a74" />
          <rect x={W * 0.55 + 4} y="21" width="1" height="1" fill="#6a6a74" />
          <rect x={W * 0.55 + 1} y="17" width="2" height="2" fill="#ff7a3a" />
        </g>
      )}
      {/* o clarão do disparo, em pixels */}
      {faisca > 0 && (
        <g style={{ opacity: faisca }}>
          <rect x={flashX - 4} y="23" width="11" height="2" fill="#ffe08a" />
          <rect x={flashX} y="19" width="3" height="10" fill="#ffe08a" />
          <rect x={flashX - 2} y="21" width="7" height="6" fill="#ffb84a" />
          <rect x={flashX} y="22" width="3" height="4" fill="#ffffff" />
          <rect x={flashX - 6} y="20" width="2" height="2" fill="#ffe08a" />
          <rect x={flashX + 7} y="26" width="2" height="2" fill="#ffe08a" />
          <rect x={flashX - 5} y="27" width="2" height="2" fill="#ffb84a" />
          <rect x={flashX + 6} y="19" width="2" height="2" fill="#ffb84a" />
        </g>
      )}
    </svg>
  );
}

/** A bala em pixels, com o rastro de fumaça. */
function BalaPixel({ b, t, de }: { b: Bala; t: number; de: 'nos' | 'eles' }) {
  const pos = (dt: number) => {
    const { k } = posicao(b, t - dt);
    const altura = 14 + b.dura * 14;
    const y = (de === 'nos' ? MAR - 8 : MAR - 6) - Math.sin(Math.PI * k) * altura;
    // a nossa sai da boca do canhão; a deles cai no nosso convés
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
            style={{ left: `${p.x}%`, top: `${p.y}%`, opacity: 0.15 + n * 0.12, scale: `${1.6 - n * 0.2}` }}
          />
        );
      })}
      <svg viewBox="0 0 4 4" className="absolute w-[1.5%] min-w-[10px] -translate-x-1/2 -translate-y-1/2" shapeRendering="crispEdges" style={{ left: `${agora.x}%`, top: `${agora.y}%` }} aria-hidden>
        <rect x="1" y="0" width="2" height="4" fill="#1a1a1a" />
        <rect x="0" y="1" width="4" height="2" fill="#1a1a1a" />
        <rect x="1" y="1" width="1" height="1" fill={de === 'nos' ? '#ffe08a' : '#ff7a6a'} />
      </svg>
    </>
  );
}

/** Lascas de madeira voando (a bala acertou o nosso casco). */
function Lascas({ p }: { p: number }) {
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const ang = -Math.PI / 2 + (k - 2.5) * 0.45;
        const d = p * (24 + (k % 3) * 10);
        return (
          <span
            key={k}
            className="absolute h-[5%] w-[3%] bg-[#8a5a2a]"
            style={{ left: `${55 + Math.cos(ang) * d}%`, top: `${62 + Math.sin(ang) * d + p * p * 30}%`, rotate: `${k * 50 + p * 360}deg`, opacity: 1 - p, boxShadow: 'inset 0 0 0 1px #3a1e0c' }}
          />
        );
      })}
      <span className="absolute left-[48%] top-[56%] h-[16%] w-[16%] bg-[#ffb84a]" style={{ opacity: Math.max(0, 1 - p * 3), clipPath: 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)' }} />
    </>
  );
}

export function Bordada({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'ganhou' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const ent = useRef<Entrada>({ fogo: false, abaixar: false });
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  const celular = !!toque && typeof window !== 'undefined' && window.innerHeight < 560;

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
      const novo = passo(velho, ent.current, dt);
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
        tocar('fanfarra');
        setEtapa('ganhou');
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

  // a vitória: um instante de festa antes das falas
  useEffect(() => {
    if (etapa !== 'ganhou') return;
    const id = window.setTimeout(() => setEtapa('fim'), 1500);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const j = jogo;
  const jogando = etapa === 'jogo';
  const forca = j.carga !== null ? forcaDa(j.carga) : 0;
  const recente = (tipo: string, s: number) => j.avisos.filter((a) => a.tipo === tipo && j.t - a.t < s);
  const vindo = j.balas.some((b) => b.de !== 'nos');
  const agua = recente('agua', 1.1)[0];

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void, extra = '') => (
    <BotaoSegurar
      aria={aria}
      onDown={onDown}
      onUp={onUp}
      className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 bg-black/55 px-4 font-pixel text-[10px] active:bg-[#c8962a]/40 ${extra}`}
      style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '5.5rem' }}
    >
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      {etapa !== 'fim' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#9fd0ff] sm:text-[10px]">
            {!toque && 'A BORDADA - '}AFUNDADOS {j.afundados}/{META}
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
      )}
      <Palco lugar={lugar} className={recente('dano', 0.35).length ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'ganhou') && (
          <div className="absolute inset-0 z-[5] overflow-hidden">
            {/* em cima, o cenário da batalha (os navios queimando no horizonte, mais apagados: estão longe); embaixo, o nosso mar */}
            <div className="absolute inset-x-0 top-0 bg-[#0a0610]/75" style={{ height: `${HORIZONTE}%`, backdropFilter: 'grayscale(0.8)' }} />
            <div className="absolute inset-x-0 bottom-0" style={{ top: `${HORIZONTE}%`, background: 'linear-gradient(#1a3a54, #0e2a40 30%, #061826)' }} />
            <div className="absolute inset-x-0 h-[2px] bg-[#c86a3a]/70" style={{ top: `${HORIZONTE}%` }} />
            {[0, 1, 2, 3, 4, 5, 6].map((k) => (
              <span key={`o${k}`} className="absolute h-[3px] w-[12%] bg-[#5a90b8]/35" style={{ left: `${((k * 19 + j.t * (3 + (k % 3))) % 115) - 12}%`, top: `${HORIZONTE + 3 + k * 6.5}%` }} aria-hidden />
            ))}
            {/* reflexo do fogo na água */}
            <div className="pointer-events-none absolute inset-x-0 h-[8%]" style={{ top: `${HORIZONTE}%`, background: 'linear-gradient(rgba(220,110,50,0.25), transparent)' }} />
            {/* os navios do Censor */}
            {j.navios.map((n: Navio) => {
              const b = [...j.balas].reverse().find((x) => x.de === n.id);
              const faisca = b ? Math.max(0, 1 - (j.t - b.t0) / 0.35) : 0;
              const w = n.tam === 'grande' ? 'max(17%, 6.5rem)' : 'max(11%, 4.2rem)';
              const fundo = n.id % 2 === 1;
              return (
                <div
                  key={n.id}
                  className="absolute"
                  style={{
                    width: w,
                    left: `${telaX(n.x)}%`,
                    top: `${MAR + (n.tam === 'grande' ? 2 : 0) - (fundo ? FUNDO : 0)}%`,
                    transform: `translate(-50%, ${-85 + n.afundando * 60}%) rotate(${n.afundando * 25}deg) scale(${fundo ? 0.9 : 1})`,
                    opacity: n.afundando ? Math.max(0, 1 - n.afundando / 1.6) : 1,
                    zIndex: fundo ? 1 : 2,
                    filter: fundo ? 'brightness(0.85)' : undefined,
                  }}
                  aria-hidden
                >
                  <div style={{ transform: n.vx < 0 ? 'scaleX(-1)' : undefined }}>
                    <NavioCensor tam={n.tam} furos={n.tam === 'grande' ? 2 - n.vida : 0} faisca={faisca} />
                  </div>
                  {/* fumaça do disparo */}
                  {b && j.t - b.t0 < 1 && (
                    <span
                      className="absolute left-1/2 top-[70%] aspect-square w-[16%] -translate-x-1/2 bg-[#b8b0a8]"
                      style={{ opacity: 0.6 * (1 - (j.t - b.t0)), scale: `${1 + (j.t - b.t0) * 2}`, translate: `-50% ${-(j.t - b.t0) * 90}%` }}
                    />
                  )}
                </div>
              );
            })}
            {/* acertos e respingos */}
            {[...recente('acertou', 0.6), ...recente('afundou', 0.8)].map((a) => (
              <span key={`e${a.t}`} className="absolute w-[9%] -translate-x-1/2 -translate-y-full" style={{ left: `${telaX(a.x ?? 0)}%`, top: `${MAR}%` }} aria-hidden>
                <Icone nome="explosao" className="w-full" />
              </span>
            ))}
            {jogando &&
              recente('agua', 1.1).map((a) => (
                <span key={`r${a.t}`} className="absolute w-[6%] -translate-x-1/2 -translate-y-full" style={{ left: `${telaX(a.x ?? 0)}%`, top: `${MAR + 2}%` }} aria-hidden>
                  {j.t - a.t < 0.6 && <Icone nome="respingo" className="w-full" />}
                  {/* a seta diz para onde corrigir: mais longe (curta) ou mais perto (longa) */}
                  <span className="absolute bottom-full left-1/2 mb-1 flex -translate-x-1/2 items-center rounded border-2 border-[#ffe08a] bg-black/80 p-0.5">
                    <Icone nome={a.erro === 'longo' ? 'esq' : 'dir'} className="w-4 sm:w-5" />
                  </span>
                </span>
              ))}
            {/* onde a bala vai cair (enquanto carrega) */}
            {/* (só nos tiros fracos: dali para a frente, é no olho, pela força e pelo ângulo do canhão) */}
            {j.carga !== null && forca < MARCA_ATE && (
              <span className="absolute h-3 w-1 -translate-x-1/2 bg-[#ffe08a] sm:h-4" style={{ left: `${telaX(alcance(forca))}%`, top: `${MAR - 1}%`, opacity: Math.min(1, (MARCA_ATE - forca) / 0.1) }} aria-hidden>
                <span className="absolute -left-1.5 -top-1 h-1 w-4 bg-[#ffe08a]" />
              </span>
            )}
            {/* as balas no ar */}
            {j.balas.map((b, k) => (
              <BalaPixel key={k} b={b} t={j.t} de={b.de === 'nos' ? 'nos' : 'eles'} />
            ))}
            {/* o nosso navio: a amurada, o canhão e o Octavius (no celular, acima dos botões) */}
            <div className="absolute left-0 aspect-[3/2] w-[34%]" style={{ bottom: celular ? '1rem' : 0 }} aria-hidden>
              <div className="absolute bottom-[33%] left-[8%] w-[30%] transition-transform duration-150" style={{ transform: j.abaixado ? 'translateY(75%)' : undefined }}>
                <Retrato quem="octavius" />
              </div>
              <svg viewBox="0 0 60 40" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges">
                <g style={{ transform: `rotate(${-10 - forca * 25}deg)`, transformOrigin: '44px 20px' }}>
                  <rect x="40" y="17" width="18" height="6" fill="#0a0a10" />
                  <rect x="41" y="18" width="16" height="4" fill="#2a2a30" />
                  <rect x="41" y="18" width="16" height="1" fill="#4a4a54" />
                  <rect x="56" y="16" width="3" height="8" fill="#1a1a20" />
                </g>
                {recente('tiro', 0.2).length > 0 && (
                  <g style={{ transform: `rotate(${-10 - 25 * 0.5}deg)`, transformOrigin: '44px 20px' }}>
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
              {/* o casco continua até embaixo (no celular o navio fica mais alto) */}
              <div className="absolute left-0 top-full h-[60vh] w-full bg-[#6a3a1a]" />
              {recente('dano', 0.6).map((a) => (
                <Lascas key={a.t} p={(j.t - a.t) / 0.6} />
              ))}
              {/* a força */}
              {j.carga !== null && (
                <div className="absolute bottom-[42%] right-[2%] h-[45%] w-2.5 border border-black bg-black/60 sm:w-3.5">
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#ffb84a] to-[#ff5a4a]" style={{ height: `${forca * 100}%` }} />
                </div>
              )}
            </div>
            {jogando && recente('dano', 0.5).length > 0 && <div className="pointer-events-none absolute inset-0 bg-[#ff5a4a]/25" />}
            {jogando && (
              <p className="absolute inset-x-0 top-[13%] text-center font-pixel text-[10px] sm:text-xs" style={{ color: vindo && !j.abaixado ? '#ff8a6a' : '#f4e2b4' }}>
                {vindo && !j.abaixado ? 'ABAIXA!' : recente('defendeu', 1).length ? 'PASSOU POR CIMA!' : recente('afundou', 1.5).length ? 'AFUNDOU!' : agua ? (agua.erro === 'longo' ? 'LONGE DEMAIS!' : 'CURTO!') : ''}
              </p>
            )}
            {etapa === 'ganhou' && (
              <div className="pointer-events-none absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/45">
                <div className="surgir flex w-[30%] items-end gap-2">
                  {[0, 1, 2].map((k) => (
                    <span key={k} className="block flex-1">
                      <Icone nome="explosao" className="w-full" />
                    </span>
                  ))}
                </div>
                <p className="surgir rounded bg-black/80 px-4 py-2 font-pixel text-lg text-[#ffe08a] sm:text-2xl" style={{ textShadow: '3px 3px 0 #000' }}>
                  FROTA AFUNDADA!
                </p>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#0c0a10] p-3 text-center">
                <p className="font-pixel text-sm text-[#7ac8ff] sm:text-base">O CASCO NÃO AGUENTOU!</p>
                {/* a dica, desenhada: o navio deles solta faísca, a bala vem, e o Octavius abaixa (segurando o botão) */}
                <div className="flex items-end gap-3 rounded border-2 border-[#2a4a64] bg-[#0e2a40] px-3 py-2 sm:gap-5" aria-hidden>
                  <div className="relative h-14 w-16 overflow-hidden sm:h-20 sm:w-24">
                    <div className="absolute bottom-0 left-[8%] w-[34%] translate-y-[55%]">
                      <Retrato quem="octavius" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-[38%] border-t-4 border-[#8a5a2a] bg-[#6a3a1a]" />
                  </div>
                  <div className="mb-3 flex flex-col items-center gap-1">
                    <span className="flex h-7 items-center gap-0.5 rounded border-2 border-[#7ac8ff] px-1.5 text-[#9fd0ff]">
                      <Icone nome="baixo" className="w-3.5" />
                    </span>
                  </div>
                  <Icone nome="esq" className="mb-6 w-4 opacity-80" />
                  <div className="w-20 -scale-x-100 sm:w-28">
                    <NavioCensor tam="pequeno" furos={0} faisca={1} />
                  </div>
                </div>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = novoJogo();
                    jogoRef.current = n;
                    setJogo(n);
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent"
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
        <div className={`flex items-end gap-3 ${toque ? 'justify-end' : 'justify-between'}`}>
          {botao(
            'ABAIXAR',
            'Abaixar atrás da amurada (segure)',
            () => (ent.current.abaixar = true),
            () => (ent.current.abaixar = false),
            'border-[#7ac8ff] text-[#9fd0ff]',
          )}
          {botao(
            'FOGO',
            'Fogo: segure para carregar, solte para atirar',
            () => (ent.current.fogo = true),
            () => (ent.current.fogo = false),
            'border-[#f2c14e] text-[#f2c14e]',
          )}
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: segure espaço (ou seta p/ cima) para carregar e solte para atirar - segure seta p/ baixo para abaixar</p>}
    </div>
  );
}
