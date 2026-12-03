import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { CASCO, CEU, COMPRIMENTO, FOV, MIRA, TRECHOS, alvo, dif, novoJogo, passo, piscando, type Entrada, type Jogo } from '@/game/historia/minigames/estrelas';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoSegurar } from './Controles';

/**
 * A ROTA DE ÓSTIA (refeito em 03/12/2026; eram as "estrelas"). Você vê o céu pela proa e gira o
 * leme. O Helios pisca o espelho e uma estrela brilha: decore e aponte a proa para ela. Rochas na
 * neblina: desvie e volte. Lógica em game/historia/minigames/estrelas.ts.
 */
const HORIZONTE = 58; // % da altura
/** O Templo fica na costa, longe: gira menos que o céu quando o navio vira (está à esquerda da rota). */
const TEMPLO_AZ = -40;
/** As rochas: só aparecem de verdade quando saem da neblina (antes, uma sombra fraca). */
const VE_ROCHA = 4.5;
const SOMBRA_ROCHA = 7.5;

/** Uma estrela em pixels: uma cruzinha (maior conforme o tamanho); a do sinal ganha raios. */
function EstrelaPixel({ tam, cor, brilha, t }: { tam: number; cor: string; brilha: boolean; t: number }) {
  if (brilha) {
    const r = Math.floor(t * 8) % 2;
    return (
      <svg viewBox="0 0 15 15" className="h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
        <rect x="6" y="0" width="3" height="15" fill="#ffe08a" />
        <rect x="0" y="6" width="15" height="3" fill="#ffe08a" />
        <rect x="4" y="4" width="7" height="7" fill="#fff6c8" />
        <rect x="6" y="6" width="3" height="3" fill="#ffffff" />
        {r === 0 && (
          <g fill="#ffe08a">
            <rect x="2" y="2" width="2" height="2" />
            <rect x="11" y="2" width="2" height="2" />
            <rect x="2" y="11" width="2" height="2" />
            <rect x="11" y="11" width="2" height="2" />
          </g>
        )}
        <rect x="-3" y="-3" width="21" height="21" fill="none" stroke="#ffe08a" strokeWidth="1" opacity={0.3 + r * 0.4} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 5 5" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="2" width="1" height="1" fill="#ffffff" />
      {tam >= 2 && (
        <g fill={cor}>
          <rect x="2" y="1" width="1" height="1" />
          <rect x="2" y="3" width="1" height="1" />
          <rect x="1" y="2" width="1" height="1" />
          <rect x="3" y="2" width="1" height="1" />
        </g>
      )}
      {tam >= 3 && (
        <g fill={cor} opacity="0.6">
          <rect x="2" y="0" width="1" height="1" />
          <rect x="2" y="4" width="1" height="1" />
          <rect x="0" y="2" width="1" height="1" />
          <rect x="4" y="2" width="1" height="1" />
        </g>
      )}
    </svg>
  );
}

/** O Templo, longe, no alto do morro da costa; no topo, o espelho do Helios. */
function Templo({ pisca, t }: { pisca: boolean; t: number }) {
  const brilho = pisca && Math.floor(t * 6) % 2 === 0;
  return (
    <svg viewBox="0 0 40 26" className="h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      {/* o morro */}
      <rect x="0" y="20" width="40" height="6" fill="#0e1628" />
      <rect x="4" y="16" width="32" height="4" fill="#0e1628" />
      {/* o templo */}
      <rect x="11" y="9" width="18" height="2" fill="#3a4258" />
      <rect x="13" y="7" width="14" height="2" fill="#3a4258" />
      <rect x="16" y="5" width="8" height="2" fill="#3a4258" />
      {[12, 16, 20, 24, 27].map((x) => (
        <rect key={x} x={x} y="11" width="1.5" height="5" fill="#4a5470" />
      ))}
      <rect x="11" y="15" width="18" height="1" fill="#3a4258" />
      {/* uma janelinha acesa */}
      <rect x="19" y="12" width="2" height="2" fill="#ffb84a" />
      {/* o espelho do Helios no topo */}
      <rect x="19" y="2" width="2" height="3" fill={pisca ? '#fff6c8' : '#8aa0c8'} />
      {pisca && (
        <g fill="#ffe08a" opacity={brilho ? 1 : 0.5}>
          <rect x="19.5" y="-5" width="1" height="5" />
          <rect x="19.5" y="6" width="1" height="0" />
          <rect x="14" y="3" width="5" height="1" />
          <rect x="21" y="3" width="5" height="1" />
          <rect x="16" y="0" width="1" height="1" />
          <rect x="23" y="0" width="1" height="1" />
        </g>
      )}
    </svg>
  );
}

/** Um banco de neblina: blocos em degraus, cinza-azulado (em pixels, sem borrão). */
function Neblina({ x, y, w, h, op }: { x: number; y: number; w: number; h: number; op: number }) {
  return (
    <div className="pointer-events-none absolute" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, opacity: op }} aria-hidden>
      <div className="absolute inset-x-[18%] top-0 h-[40%] bg-[#8a9ab0]" />
      <div className="absolute inset-x-[6%] top-[25%] h-[45%] bg-[#8a9ab0]" />
      <div className="absolute inset-x-0 top-[50%] h-[50%] bg-[#7a8aa0]" />
      <div className="absolute left-[30%] right-[40%] top-[-18%] h-[30%] bg-[#9aaac0]" />
    </div>
  );
}

/** A proa do navio, em pixels (vista do convés): o bico, a amurada dos dois lados e a figura de proa. */
function Proa({ naMira }: { naMira: boolean }) {
  return (
    <svg viewBox="0 0 120 40" preserveAspectRatio="xMidYMax meet" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {Array.from({ length: 10 }, (_, k) => {
        const w = 12 + k * 9;
        return <rect key={k} x={60 - w / 2} y={4 + k * 4} width={w} height="4" fill={k % 2 ? '#6a3a1a' : '#5a3418'} />;
      })}
      {/* a amurada */}
      {Array.from({ length: 10 }, (_, k) => {
        const w = 12 + k * 9;
        return (
          <g key={`a${k}`} fill="#8a5a2a">
            <rect x={60 - w / 2} y={4 + k * 4} width="3" height="4" />
            <rect x={60 + w / 2 - 3} y={4 + k * 4} width="3" height="4" />
          </g>
        );
      })}
      {/* as tábuas do convés */}
      <rect x="59" y="6" width="2" height="34" fill="#3a1e0c" />
      {/* o gurupés e a figura de proa (acende na rota certa) */}
      <rect x="58" y="0" width="4" height="6" fill="#3a1e0c" />
      <rect x="57" y="0" width="6" height="2" fill={naMira ? '#ffe08a' : '#a08a60'} />
    </svg>
  );
}

/** Os bancos de neblina (x em %, y = distância de 0 a 30, vel = quanto chegam com o barco, deriva com o vento). */
const NEBLINAS = Array.from({ length: 7 }, (_, k) => ({ x: (k * 47) % 160, y: (k * 13) % 30, vel: 2.2 + (k % 3) * 0.4, deriva: k % 2 ? 2.5 : -1.8 }));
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
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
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
  const xEst = xDe(est.az);
  const yEst = 4 + est.y * (HORIZONTE - 12);
  const xTemplo = Math.min(92, Math.max(8, 50 + (dif(TEMPLO_AZ, j.rumo) / FOV) * 50 * 0.35));
  const yTemplo = HORIZONTE - 8;

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void = () => {}, extra = '') => (
    <BotaoSegurar aria={aria} onDown={onDown} onUp={onUp} className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`} style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '3.6rem' }}>
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#9fd0ff] sm:text-[10px]">
          {!toque && 'A ROTA DE ÓSTIA - '}TRECHO {j.trecho + 1}/{TRECHOS.length}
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
            {/* o feixe do espelho: do Templo até a estrela (enquanto pisca) */}
            {pisca && xEst > -5 && xEst < 105 && (
              <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                {Array.from({ length: 18 }, (_, k) => {
                  const q = (k + ((j.t * 6) % 1)) / 18;
                  const x = xTemplo + (xEst - xTemplo) * q;
                  const y = yTemplo + (yEst - yTemplo) * q;
                  return <rect key={k} x={x - 0.3} y={y - 0.5} width="0.6" height="1" fill="#ffe08a" opacity={0.25 + 0.5 * q} />;
                })}
              </svg>
            )}
            {/* o céu: as estrelas se movem quando o navio vira */}
            {CEU.map((e, k) => {
              const x = xDe(e.az);
              if (x < -5 || x > 105) return null;
              const brilha = pisca && k === tr.estrela;
              const w = brilha ? 2.6 : [0, 0.5, 0.8, 1.1][e.tam]!;
              return (
                <span
                  key={k}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${x}%`, top: `${4 + e.y * (HORIZONTE - 12)}%`, width: `calc(${w} * min(2.6vw, 4.2vh))`, aspectRatio: '1' }}
                >
                  <EstrelaPixel tam={e.tam} cor={e.cor} brilha={brilha} t={j.t} />
                </span>
              );
            })}
            {/* a estrela do sinal fora da vista: uma seta na borda (só enquanto pisca) */}
            {pisca && Math.abs(dif(est.az, j.rumo)) > FOV && (
              <span className={`absolute top-[22%] w-8 sm:w-10 ${dif(est.az, j.rumo) < 0 ? 'left-2' : 'right-2'} respirar`}>
                <Icone nome={dif(est.az, j.rumo) < 0 ? 'esq' : 'dir'} />
              </span>
            )}
            {/* o Templo na costa, longe, com o espelho do Helios */}
            <div className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${xTemplo}%`, top: `${HORIZONTE + 0.5}%`, width: 'max(9%, 4.5rem)', aspectRatio: '40 / 26' }}>
              <Templo pisca={pisca} t={j.t} />
            </div>
            {/* a neblina no horizonte */}
            <div className="absolute inset-x-0 h-[10%]" style={{ top: `${HORIZONTE - 4}%`, background: '#8aa0b8', opacity: 0.28 }} aria-hidden />
            {/* o mar */}
            {[0, 1, 2, 3, 4].map((k) => {
              const y = HORIZONTE + 3 + (((k * 9 + j.p * 6) % 45) / 45) * 40;
              return <span key={k} className="absolute inset-x-0 h-px bg-[#2a4a6a]/70" style={{ top: `${y}%` }} aria-hidden />;
            })}
            {/* as rochas que chegam (sombra fraca na neblina; de perto, a rocha inteira) */}
            {tr.rochas.map((r, k) => {
              const d = r.p - j.p;
              if (j.rochasFeitas.includes(k) || d > SOMBRA_ROCHA || d < -0.5) return null;
              const perto = 1 - d / 9;
              const x = xDe(est.az + r.desvio);
              const ve = d < VE_ROCHA;
              return (
                <div
                  key={k}
                  className="absolute -translate-x-1/2 -translate-y-full"
                  style={{
                    left: `${50 + (x - 50) * (0.4 + perto * 1.6)}%`,
                    top: `${HORIZONTE + 2 + perto * perto * 34}%`,
                    width: `${2 + perto * perto * 9}rem`,
                    opacity: ve ? 1 : 0.22,
                    filter: ve ? undefined : 'brightness(0) opacity(0.8)',
                  }}
                  aria-hidden
                >
                  <Icone nome="pedra" className="w-full" />
                  <span className="absolute inset-x-[-10%] -bottom-1 h-1.5 bg-white/50" />
                </div>
              );
            })}
            {/* os bancos de neblina passando (escondem as rochas até elas chegarem perto) */}
            {NEBLINAS.map((n, k) => {
              const y = HORIZONTE + ((n.y + j.p * n.vel) % 30);
              const perto = (y - HORIZONTE) / 30;
              const x = ((((n.x - dif(j.rumo, 0) * 0.9 + j.t * n.deriva) % 160) + 160) % 160) - 30;
              return <Neblina key={k} x={x} y={y - 6 * (0.5 + perto)} w={18 + perto * 30} h={6 + perto * 8} op={0.5 * (1 - perto) + 0.15} />;
            })}
            {recente('bateu', 0.6) && <div className="pointer-events-none absolute inset-0 bg-[#ff5a4a]/25" />}
            {/* a mira da proa */}
            <div className="absolute bottom-[24%] top-[14%] w-px -translate-x-1/2 border-l border-dashed" style={{ left: '50%', borderColor: naMira ? '#ffe08aaa' : '#ffffff33' }} aria-hidden />
            {/* a proa do navio */}
            <div className="pointer-events-none absolute bottom-0 left-1/2 h-[24%] w-[60%] -translate-x-1/2">
              <Proa naMira={naMira} />
            </div>
            {/* o caminho até o fim do trecho (de pé, na borda direita: longe da proa e do céu do meio) */}
            <div className="absolute right-[2.5%] flex w-4 flex-col items-center gap-1" style={{ top: 'max(4.8rem, 16%)', bottom: 'max(5.2rem, 22%)' }} aria-label="Caminho do trecho">
              <Icone nome="bandeira" className="w-4 shrink-0" />
              <div className="relative w-2 flex-1 border border-black bg-black/60">
                <div className="absolute inset-x-0 bottom-0 bg-[#7ac8ff]" style={{ height: `${(j.p / COMPRIMENTO) * 100}%` }} />
              </div>
              <Icone nome="barco" className="w-4 shrink-0" />
            </div>
            {/* o sinal do Helios de novo (no alto, à direita: os controles de baixo são do leme) */}
            {botao(
              <>
                <Icone nome="espelho" className="w-5" />
                {falta > 0 && !pisca ? Math.ceil(falta) : ''}
              </>,
              'Pedir o sinal do Helios de novo',
              () => (ent.current.sinal = true),
              undefined,
              `absolute right-[2%] top-[max(0.6rem,2.5%)] z-10 ${falta > 0 ? 'opacity-50' : 'border-[#f2c14e] text-[#f2c14e]'}`,
            )}
            {(recente('afundou', 2) || recente('trecho', 2)) && (
              <p className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded bg-black/70 px-3 py-1 text-center font-pixel text-[9px] sm:text-[10px]" style={{ top: 'max(2.6rem, 7%)', color: recente('afundou', 2) ? '#ff8a6a' : '#ffe08a' }}>
                {recente('afundou', 2) ? 'BATEU 3 VEZES! DO COMEÇO DO TRECHO' : 'TRECHO VENCIDO!'}
              </p>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          {botao(
            <>
              <Icone nome="esq" className="w-5" /> LEME
            </>,
            'Virar o leme para a esquerda (segure)',
            () => ((lados.current.e = true), atualizar()),
            () => ((lados.current.e = false), atualizar()),
            'min-w-[7rem]',
          )}
          {botao(
            <>
              LEME <Icone nome="dir" className="w-5" />
            </>,
            'Virar o leme para a direita (segure)',
            () => ((lados.current.d = true), atualizar()),
            () => ((lados.current.d = false), atualizar()),
            'min-w-[7rem]',
          )}
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: setas giram o leme - L ou espaço pede o sinal do Helios de novo</p>}
    </div>
  );
}
