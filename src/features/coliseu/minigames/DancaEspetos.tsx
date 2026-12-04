import { useEffect, useRef, useState } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import { COLS, LINHAS, PULO, naPlaca, novoJogo, ondaAtual, ondasFeitas, passo, temEspeto, totalOndas, type Direcao, type Jogo } from '@/game/historia/minigames/armadilhas';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoDeNovo } from './PixelTreino';

/**
 * A DANÇA DOS ESPETOS (refeito em 03/12/2026; eram "as armadilhas").
 * Piso de 4 x 3 placas; as que acendem viram espetos. O arauto mostra a próxima onda na placa
 * (rodada 2: no final o chão acende tarde demais para quem não leu a placa; cada tentativa sorteia).
 * Pulos de uma placa por vez: setas (aqui elas fazem falta: é um tabuleiro), teclado ou tocar
 * na placa vizinha. Lógica em game/historia/minigames/armadilhas.ts.
 */
const TECLAS: Record<string, Direcao> = {
  arrowleft: 'esq',
  a: 'esq',
  arrowright: 'dir',
  d: 'dir',
  arrowup: 'cima',
  w: 'cima',
  arrowdown: 'baixo',
  s: 'baixo',
};
// o piso na tela (em %)
const PISO_ESQ = 4;
const PISO_LARG = 64;
const PISO_TOPO = 26;
const PISO_ALT = 68;
const cx = (c: number) => PISO_ESQ + ((c + 0.5) / COLS) * PISO_LARG;
const cy = (r: number) => PISO_TOPO + ((r + 0.5) / LINHAS) * PISO_ALT;

function MiniPiso({ p, className }: { p: string; className?: string }) {
  return (
    <div className={`grid grid-cols-4 gap-[2px] ${className ?? ''}`}>
      {Array.from({ length: COLS * LINHAS }, (_, k) => (
        <span
          key={k}
          className="block aspect-square"
          style={{
            background: p[k] === 'X' ? '#ff4a3a' : '#5a5a64',
            boxShadow: p[k] === 'X' ? undefined : 'inset 0 0 0 2px #f4e2b4',
          }}
        />
      ))}
    </div>
  );
}

/** A seta de pixel da placa do arauto: aponta para o piso (é ali que essa onda vai cair). */
function SetaPlaca({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 8 7" className={className} shapeRendering="crispEdges" aria-hidden>
      <rect x={3} y={2} width={5} height={3} fill="#f2c14e" />
      <rect x={2} y={1} width={1} height={5} fill="#f2c14e" />
      <rect x={1} y={2} width={1} height={3} fill="#f2c14e" />
      <rect x={0} y={3} width={1} height={1} fill="#f2c14e" />
      <rect x={3} y={0} width={1} height={7} fill="#f2c14e" />
      <rect x={3} y={5} width={5} height={1} fill="#8a6a3a" />
    </svg>
  );
}

/** A dica da derrota por pulo: com os espetos em pé, espere na placa livre (não pule neles). */
/** Você, pequenininho (capacete, rosto, túnica, pernas), para as dicas da derrota. */
function MiniHeroi({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width={4} height={2} fill="#8a8aa0" />
      <rect x={x + 1} y={y - 1} width={2} height={1} fill="#c83a2a" />
      <rect x={x} y={y + 2} width={4} height={2} fill="#e0b088" />
      <rect x={x + 1} y={y + 2} width={1} height={1} fill="#140c22" />
      <rect x={x + 3} y={y + 2} width={1} height={1} fill="#140c22" />
      <rect x={x} y={y + 4} width={4} height={3} fill="#a83232" />
      <rect x={x} y={y + 6} width={4} height={1} fill="#3a2a1a" />
      <rect x={x} y={y + 7} width={1} height={2} fill="#5a3a2a" />
      <rect x={x + 3} y={y + 7} width={1} height={2} fill="#5a3a2a" />
    </g>
  );
}

function DicaEspera() {
  return (
    <svg viewBox="0 0 54 24" className="w-52 sm:w-64 lg:w-[28rem]" shapeRendering="crispEdges" aria-hidden>
      {/* a placa livre, com você */}
      <rect x={0} y={12} width={18} height={10} fill="#54545e" />
      <rect x={0} y={12} width={18} height={1} fill="#74747e" />
      <MiniHeroi x={7} y={3} />
      {/* o pulo cortado */}
      <rect x={21} y={8} width={2} height={2} fill="#f2c14e" />
      <rect x={25} y={6} width={2} height={2} fill="#f2c14e" />
      <rect x={29} y={8} width={2} height={2} fill="#f2c14e" />
      {[0, 1, 2, 3, 4, 5].map((d) => (
        <g key={d}>
          <rect x={23 + d} y={3 + d} width={1} height={1} fill="#ff4a3a" />
          <rect x={28 - d} y={3 + d} width={1} height={1} fill="#ff4a3a" />
        </g>
      ))}
      {/* a placa com os espetos em pé */}
      <rect x={36} y={12} width={18} height={10} fill="#4a1212" />
      {[38, 42, 46, 50].map((x) => (
        <g key={x}>
          <rect x={x + 1} y={3} width={1} height={10} fill="#f0f0f8" />
          <rect x={x} y={7} width={3} height={6} fill="#b8b8c4" />
        </g>
      ))}
    </svg>
  );
}

/** Um espeto em pixel (degraus de 1 px, sem curva). */
function EspetoPixel() {
  return (
    <svg viewBox="0 0 5 12" preserveAspectRatio="none" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={2} y={0} width={1} height={12} fill="#f0f0f8" />
      <rect x={1} y={4} width={1} height={8} fill="#b8b8c4" />
      <rect x={3} y={4} width={1} height={8} fill="#8a8a98" />
      <rect x={0} y={8} width={1} height={4} fill="#6a6a78" />
      <rect x={4} y={8} width={1} height={4} fill="#4a4a54" />
    </svg>
  );
}

/** A dica da derrota: a placa do arauto mostra o desenho; você já vai para a placa livre. */
function DicaPlaca() {
  const p = 'XXX..XXXXXXX';
  return (
    <svg viewBox="0 0 64 26" className="w-52 sm:w-64 lg:w-[28rem]" shapeRendering="crispEdges" aria-hidden>
      {/* a placa do arauto */}
      <rect x={0} y={2} width={24} height={20} fill="#f4e2b4" />
      <rect x={0} y={2} width={24} height={1} fill="#8a6a3a" />
      {[...p].map((x, k) => (
        <rect key={k} x={2 + (k % 4) * 5} y={5 + Math.floor(k / 4) * 5} width={4} height={4} fill={x === 'X' ? '#ff4a3a' : '#5a5a64'} />
      ))}
      {/* a seta de pixel: haste e ponta em degraus */}
      <rect x={26} y={11} width={8} height={2} fill="#f2c14e" />
      <rect x={34} y={8} width={1} height={8} fill="#f2c14e" />
      <rect x={35} y={9} width={1} height={6} fill="#f2c14e" />
      <rect x={36} y={10} width={1} height={4} fill="#f2c14e" />
      <rect x={37} y={11} width={1} height={2} fill="#f2c14e" />
      {/* o piso de verdade: você já está na placa livre */}
      {[...p].map((x, k) => (
        <rect key={`b${k}`} x={41 + (k % 4) * 6} y={4 + Math.floor(k / 4) * 6} width={5} height={5} fill={x === 'X' ? '#5a5a64' : '#7a7a84'} />
      ))}
      <rect x={41 + 3 * 6 + 1} y={4 + 1} width={3} height={4} fill="#f2c14e" />
      <rect x={41 + 3 * 6 + 1} y={4} width={3} height={1} fill="#ff8a4a" />
    </svg>
  );
}

/** A dica do primeiro trecho: placa vermelha vira espeto, pule para uma cinza antes. */
function DicaVermelho() {
  const p = 'XX..XX..XX..';
  return (
    <svg viewBox="0 0 44 32" className="w-48 sm:w-60 lg:w-[24rem]" shapeRendering="crispEdges" aria-hidden>
      {[...p].map((x, k) => (
        <g key={k}>
          <rect x={2 + (k % 4) * 10} y={10 + Math.floor(k / 4) * 7} width={9} height={6} fill={x === 'X' ? '#962828' : '#54545e'} />
          <rect x={2 + (k % 4) * 10} y={10 + Math.floor(k / 4) * 7} width={9} height={1} fill={x === 'X' ? '#ff5a4a' : '#74747e'} />
        </g>
      ))}
      {/* o pulo: da vermelha para a cinza, num arco de pontinhos por cima e a ponta descendo */}
      <rect x={10} y={6} width={2} height={2} fill="#f2c14e" />
      <rect x={13} y={3} width={2} height={2} fill="#f2c14e" />
      <rect x={17} y={2} width={2} height={2} fill="#f2c14e" />
      <rect x={21} y={3} width={2} height={2} fill="#f2c14e" />
      <rect x={22} y={6} width={5} height={1} fill="#f2c14e" />
      <rect x={23} y={7} width={3} height={1} fill="#f2c14e" />
      <rect x={24} y={8} width={1} height={1} fill="#f2c14e" />
      {/* você, já na placa cinza */}
      <MiniHeroi x={28} y={4} />
    </svg>
  );
}

export function DancaEspetos({ lugar, heroi, antes, depois, onFim }: { lugar: Lugar; heroi: Falante; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const pedido = useRef<Direcao>(null);
  // a tecla que estava apertada na hora de perder não pode clicar o TENTAR DE NOVO
  const perdeuEm = useRef(0);
  const pausado = usePausado();

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const d = TECLAS[ev.key.toLowerCase()];
      if (!d || ev.repeat) return;
      ev.preventDefault();
      desbloquear();
      pedido.current = d;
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
      const novo = passo(velho, pedido.current, dt);
      // o pedido espera o pulo anterior acabar (não se perde)
      if (pedido.current && (novo.pulo?.t === novo.t || !velho.pulo)) pedido.current = null;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'acende') tocar('clique');
        if (av.tipo === 'sobe') tocar('pesada');
        if (av.tipo === 'ai') tocar('dano');
        if (av.tipo === 'pulo') tocar('esquiva');
        if (av.tipo === 'trecho') tocar('plateia');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('venceu');
        return;
      }
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        perdeuEm.current = performance.now();
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // a batida da vitória: a plateia comemora e depois a conversa
  useEffect(() => {
    if (etapa !== 'venceu') return;
    tocar('plateia');
    const id = window.setTimeout(() => setEtapa('fim'), 1500);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const pedir = (d: Direcao) => {
    desbloquear();
    pedido.current = d;
  };
  const j = jogo;
  const onda = ondaAtual(j);
  // a placa do arauto: a primeira onda antes de começar; depois, sempre a próxima
  const prox = naPlaca(j);
  const acesa = j.fase === 'aviso';
  const emPe = j.fase === 'sobe';
  const ai = j.avisos.some((a) => a.tipo === 'ai' && j.t - a.t < 0.5);
  const piscando = j.t - j.machucou < 1;
  // o pulinho de dor: sobe e desce em meio segundo
  const dorPulo = Math.max(0, Math.sin(Math.min(1, (j.t - j.machucou) / 0.5) * Math.PI));
  const trechoNovo = j.avisos.find((a) => a.tipo === 'trecho' && j.t - a.t < 1.6);
  // a placa do arauto acabou de trocar: ela pisca para chamar o olho
  const placaNova = (j.fase === 'aviso' && j.t - j.faseT < 0.35) || j.fase === 'espera';
  const total = totalOndas(j);
  // posição do herói (no meio de um pulo, entre as duas placas, com um arco)
  const fr = j.pulo ? Math.min(1, (j.t - j.pulo.t) / PULO) : 1;
  const hc = j.pulo ? j.pulo.de[0] + (j.c - j.pulo.de[0]) * fr : j.c;
  const hr = j.pulo ? j.pulo.de[1] + (j.r - j.pulo.de[1]) * fr : j.r;
  const arco = j.pulo ? Math.sin(fr * Math.PI) * 6 : 0;
  // quase subindo: as pontas dos espetos aparecem nos furos
  const quase = acesa && j.t - j.faseT > onda.aviso * 0.55;

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            ONDA {Math.min(ondasFeitas(j) + 1, total)}/{total}
          </p>
          <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de 3`}>
            {[0, 1, 2].map((k) => (
              <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
                <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={ai ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'venceu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden">
            {/* o piso: placas de ferro furadas na areia */}
            <div
              className="absolute rounded-sm"
              style={{
                left: `${PISO_ESQ - 2}%`,
                top: `${PISO_TOPO - 2}%`,
                width: `${PISO_LARG + 4}%`,
                height: `${PISO_ALT + 4}%`,
                background: '#c8a46a',
                boxShadow: 'inset 0 0 0 3px #8a6a3a',
              }}
            />
            {Array.from({ length: LINHAS }, (_, r) =>
              Array.from({ length: COLS }, (_, c) => {
                const x = temEspeto(onda.p, c, r);
                // acesa: vermelho piscando; com os espetos em pé: vermelho escuro (não volta a ser cinza)
                const vermelho = x && acesa;
                const sangue = x && emPe;
                const pontas = x && quase;
                return (
                  <button
                    key={`${c}${r}`}
                    type="button"
                    tabIndex={-1}
                    aria-label={`Placa ${r * COLS + c + 1}`}
                    disabled={etapa !== 'jogo'}
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      const dc = c - j.c;
                      const dr = r - j.r;
                      if (!dc && !dr) return;
                      pedir(Math.abs(dc) >= Math.abs(dr) ? (dc > 0 ? 'dir' : 'esq') : dr > 0 ? 'baixo' : 'cima');
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 border-2 border-[#2a2a30]"
                    style={{
                      left: `${cx(c)}%`,
                      top: `${cy(r)}%`,
                      width: `${(PISO_LARG / COLS) * 0.92}%`,
                      height: `${(PISO_ALT / LINHAS) * 0.88}%`,
                      background: vermelho ? '#962828' : sangue ? '#4a1212' : '#54545e',
                      boxShadow: `inset 0 3px 0 ${vermelho ? '#c84a3a' : sangue ? '#6a2020' : '#74747e'}, 0 4px 0 #22222a`,
                      touchAction: 'none',
                    }}
                  >
                    {/* os furos: quadrados de pixel que nunca esticam (o SVG mantém a proporção) */}
                    <svg
                      viewBox="0 0 30 20"
                      preserveAspectRatio="xMidYMid meet"
                      className={`absolute inset-[12%] h-[76%] w-[76%] ${vermelho ? 'furo-alerta' : ''}`}
                      shapeRendering="crispEdges"
                      aria-hidden
                    >
                      {Array.from({ length: 6 }, (_, f) => {
                        const fx = 3 + (f % 3) * 9;
                        const fy = 3 + Math.floor(f / 3) * 9;
                        return (
                          <g key={f}>
                            <rect x={fx} y={fy} width={6} height={6} fill={vermelho ? '#ff5a4a' : sangue ? '#1a0404' : '#16161c'} />
                            {pontas && (
                              <>
                                <rect x={fx + 2} y={fy - 1} width={2} height={5} fill="#d8d8e0" />
                                <rect x={fx + 1} y={fy + 2} width={4} height={2} fill="#b8b8c4" />
                              </>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </button>
                );
              }),
            )}
            {/* os espetos em pé (desenhados por linha, de trás para a frente) */}
            {emPe &&
              Array.from({ length: LINHAS }, (_, r) =>
                Array.from({ length: COLS }, (_, c) =>
                  temEspeto(onda.p, c, r) ? (
                    <div
                      key={`e${c}${r}`}
                      className="espetos-sobem pointer-events-none absolute flex -translate-x-1/2 items-end justify-around"
                      style={{
                        left: `${cx(c)}%`,
                        top: `${cy(r) - (PISO_ALT / LINHAS) * 0.75}%`,
                        width: `${(PISO_LARG / COLS) * 0.8}%`,
                        height: `${(PISO_ALT / LINHAS) * 0.95}%`,
                        zIndex: 10 + r * 2,
                      }}
                    >
                      {Array.from({ length: 5 }, (_, f) => (
                        <span key={f} className="block w-[15%]" style={{ height: f % 2 ? '80%' : '100%' }}>
                          <EspetoPixel />
                        </span>
                      ))}
                    </div>
                  ) : null,
                ),
              )}
            {/* o herói (espetado: pula de dor, fica vermelho e pisca) */}
            <div
              data-pos={`${j.c},${j.r}`}
              className="pointer-events-none absolute -translate-x-1/2"
              style={{
                left: `${cx(hc)}%`,
                top: `${cy(hr) - arco - (ai ? dorPulo * 9 : 0)}%`,
                width: '9%',
                minWidth: '2.4rem',
                transform: 'translate(-50%, -88%)',
                zIndex: 11 + Math.round(hr) * 2,
              }}
              aria-hidden
            >
              <div
                style={{
                  transform: ai ? `rotate(${-14 * dorPulo}deg)` : undefined,
                  transformOrigin: 'bottom center',
                  filter: ai ? 'sepia(1) saturate(6) hue-rotate(-40deg) brightness(0.95)' : undefined,
                  opacity: piscando && !ai && Math.floor(j.t * 10) % 2 ? 0.35 : 1,
                }}
              >
                <Retrato quem={heroi} expressao={ai ? 'dor' : undefined} />
              </div>
              {ai && (
                <span className="absolute -top-[20%] left-1/2 w-[45%] -translate-x-1/2">
                  <Icone nome="explosao" className="w-full" />
                </span>
              )}
            </div>
            {/* o arauto, do lado do piso, levanta a placa com a PRÓXIMA onda (a seta aponta para o piso) */}
            <div
              className="pointer-events-none absolute flex flex-row items-start gap-[3%] lg:flex-col lg:items-center lg:gap-0"
              style={{
                left: `${PISO_ESQ + PISO_LARG + 2.5}%`,
                right: '1.5%',
                top: '11%',
              }}
              aria-hidden
            >
              <div className="flex min-w-0 flex-1 items-center gap-[4%] lg:w-full lg:flex-none">
                <SetaPlaca className={`w-[16%] shrink-0 ${placaNova ? 'furo-alerta' : ''}`} />
                <div className={`flex-1 border-[3px] bg-[#f4e2b4] p-[4%] ${placaNova ? 'border-[#ffe08a] shadow-[0_0_0_3px_#ff4a3a]' : 'border-[#8a6a3a]'}`}>
                  {prox ? <MiniPiso p={prox.p} className="w-full" /> : <Icone nome="trofeu" className="mx-auto w-1/2" />}
                </div>
              </div>
              {/* o cabo da placa e o arauto segurando */}
              <span className="ml-[20%] hidden h-2 w-[4%] min-w-[4px] bg-[#6a4020] lg:block" />
              <div className="w-[24%] shrink-0 lg:ml-[20%] lg:w-[28%] lg:max-w-[6.5rem]">
                <Retrato quem="arauto" />
              </div>
            </div>
            {etapa === 'jogo' && (trechoNovo || (j.fase === 'espera' && j.trecho === 0)) && (
              <p className="pointer-events-none absolute inset-x-0 top-[20%] text-center font-pixel text-[10px] text-white [text-shadow:2px_2px_0_#000] sm:text-sm">{j.trechos[j.trecho]!.nome}</p>
            )}
            {etapa === 'venceu' && (
              <div className="pointer-events-none absolute inset-0 z-[30] flex items-center justify-center">
                <div className="surgir flex flex-col items-center gap-2 border-4 border-[#8a6a3a] bg-[#f4e2b4] px-6 py-3 shadow-[6px_6px_0_#000a]">
                  <Icone nome="trofeu" className="w-14 sm:w-20" />
                  <p className="font-pixel text-xs text-[#8a2a1a] sm:text-base">DANÇOU!</p>
                </div>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#120c08] p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a] sm:text-base lg:text-xl">OS ESPETOS TE PEGARAM</p>
                {j.causa === 'pulou' ? <DicaEspera /> : j.trecho === 0 ? <DicaVermelho /> : <DicaPlaca />}
                <p className="font-pixel text-[9px] text-white/85 sm:text-[11px] lg:text-sm">
                  {j.causa === 'pulou' ? 'ESPETO EM PÉ: ESPERE ELE DESCER' : j.trecho === 0 ? 'ACENDEU VERMELHO: PULE PARA A CINZA' : 'OLHE A PLACA DO ARAUTO E JÁ VÁ'}
                </p>
                <BotaoDeNovo
                  onClick={() => {
                    if (performance.now() - perdeuEm.current < 400) return;
                    const n = novoJogo(j.trecho);
                    jogoRef.current = n;
                    pedido.current = null;
                    setJogo(n);
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent lg:px-7 lg:py-4 lg:text-sm"
                />
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex justify-end">
          <div className="grid grid-cols-3 gap-1" style={{ touchAction: 'none' }}>
            {(
              [
                [null, 'cima', null],
                ['esq', null, 'dir'],
                [null, 'baixo', null],
              ] as const
            ).flatMap((linha, r) =>
              linha.map((d, c) =>
                d ? (
                  <button
                    key={`${r}${c}`}
                    type="button"
                    aria-label={
                      {
                        cima: 'Pular para trás',
                        baixo: 'Pular para a frente',
                        esq: 'Pular para a esquerda',
                        dir: 'Pular para a direita',
                      }[d]
                    }
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      pedir(d);
                    }}
                    onContextMenu={(ev) => ev.preventDefault()}
                    className="controle-toque flex h-12 w-12 select-none items-center justify-center rounded-lg border-2 border-[#f2c14e] bg-black/55 active:bg-[#c8962a]/40 sm:h-14 sm:w-14 lg:h-20 lg:w-20"
                  >
                    <Icone nome={d} className="w-6 lg:w-9" />
                  </button>
                ) : (
                  <span key={`${r}${c}`} />
                ),
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
