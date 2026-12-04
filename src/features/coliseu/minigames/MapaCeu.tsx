import { useEffect, useMemo, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { AVISO_ESPELHO, BRILHOS, CONSTELACOES, LARG, PRIMEIRO_ESPELHO, RODADAS, alturaCeu, colocar, deriva, livre, montarCeu, noCeu, novoJogo, passo, tamanho, type Jogo, type Ponto } from '@/game/historia/minigames/mapaceu';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { DerrotaTreino, VitoriaTreino } from './PixelTreino';

/**
 * O MAPA DO CÉU (refeito em 03/12/2026). O Helios segura o cartão com a constelação em pé; no céu ela
 * está girada, de outro tamanho, no meio de muitas estrelas. O Octavius (você) acha e toca as estrelas.
 * Lógica em game/historia/minigames/mapaceu.ts.
 */
const px = (x: number) => (x / LARG) * 100;

/** Linha de pixel (passo a passo, sem traço liso) entre dois pontos de uma grade. */
function linhaGrade(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  const out: [number, number][] = [];
  let x = Math.round(x0);
  let y = Math.round(y0);
  const xf = Math.round(x1);
  const yf = Math.round(y1);
  const dx = Math.abs(xf - x);
  const dy = -Math.abs(yf - y);
  const sx = x < xf ? 1 : -1;
  const sy = y < yf ? 1 : -1;
  let err = dx + dy;
  for (let k = 0; k < 200; k++) {
    out.push([x, y]);
    if (x === xf && y === yf) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
  return out;
}

/** O cartão do Helios: a constelação em pé (ou girando, no começo, para ensinar), toda em pixel. */
function Cartao({ c, achadas, giro = 0, avesso = false, riscado = false }: { c: (typeof CONSTELACOES)[number]; achadas: number[]; giro?: number; avesso?: boolean; riscado?: boolean }) {
  const G = 26;
  const p = colocar(c.pontos, giro, giro ? 15 : 19, [G / 2, G / 2], avesso);
  return (
    <svg viewBox={`0 0 ${G} ${G}`} className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {c.linhas.flatMap(([a, b]) => linhaGrade(p[a]![0], p[a]![1], p[b]![0], p[b]![1]).map(([x, y]) => <rect key={`${a}-${b}-${x}-${y}`} x={x} y={y} width={1} height={1} fill="#8a6a3a" />))}
      {p.map(([x, y], k) => (
        <rect key={`p${k}`} x={Math.round(x) - 1} y={Math.round(y) - 1} width={2} height={2} fill={achadas.includes(k) ? '#c8901a' : '#2a1a0a'} />
      ))}
      {/* riscado: um X pequeno de pixels vermelhos no canto (o desenho do avesso não vale), sem tapar o desenho */}
      {riscado &&
        [0, 1, 2, 3, 4].flatMap((i) => [
          <rect key={`xa${i}`} x={G - 7 + i} y={1 + i} width={2} height={2} fill="#c82a2a" />,
          <rect key={`xb${i}`} x={G - 3 - i} y={1 + i} width={2} height={2} fill="#c82a2a" />,
        ])}
    </svg>
  );
}

/** Um anel de pixels em volta da estrela (o achado e a dica do Helios). */
function Anel({ cor, longe, ponto = 'h-[3px] w-[3px] lg:h-1 lg:w-1' }: { cor: string; longe: number; ponto?: string }) {
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      {[
        [50, 50 - longe],
        [50, 50 + longe],
        [50 - longe, 50],
        [50 + longe, 50],
        [50 - longe * 0.7, 50 - longe * 0.7],
        [50 + longe * 0.7, 50 + longe * 0.7],
        [50 - longe * 0.7, 50 + longe * 0.7],
        [50 + longe * 0.7, 50 - longe * 0.7],
      ].map(([x, y], k) => (
        <span key={k} className={`absolute block -translate-x-1/2 -translate-y-1/2 ${ponto}`} style={{ left: `${x}%`, top: `${y}%`, background: cor }} />
      ))}
    </span>
  );
}

/** Estrela de pixel: uma cruzinha com o miolo claro. */
function Estrela({ cor, tam, miolo = '#ffffff' }: { cor: string; tam: number; miolo?: string }) {
  const u = tam / 3;
  return (
    <span className="relative block" style={{ width: tam, height: tam }}>
      <span className="absolute" style={{ left: u, top: 0, width: u, height: tam, background: cor }} />
      <span className="absolute" style={{ left: 0, top: u, width: tam, height: u, background: cor }} />
      <span className="absolute" style={{ left: u, top: u, width: u, height: u, background: miolo }} />
    </span>
  );
}

/**
 * O pátio do ludus de madrugada: o muro com ameias, as duas torres (uma janela acesa), o portão e as
 * tochas tremendo. Fica embaixo do céu; as estrelas ficam por cima dele.
 */
function PatioNoite() {
  const ameias = (x0: number, x1: number, y: number) =>
    Array.from({ length: Math.floor((x1 - x0) / 6) }, (_, k) => <rect key={`${x0}-${k}`} x={x0 + k * 6} y={y - 3} width={3.4} height={3.2} fill="#241c28" />);
  const tocha = (x: number) => (
    <g key={x}>
      <rect x={x - 4} y={12} width={10} height={8} fill="#ff9a3a" opacity={0.08} />
      <rect x={x - 2} y={13} width={6} height={6} fill="#ff9a3a" opacity={0.1} />
      <rect x={x} y={18} width={2} height={7} fill="#4a3020" />
      <rect x={x - 0.6} y={17.4} width={3.2} height={1.2} fill="#6a4a2a" />
      <g className="tocha">
        <rect x={x - 0.4} y={14.4} width={2.8} height={3} fill="#ff7a2a" />
        <rect x={x + 0.3} y={12.6} width={1.4} height={2} fill="#ffd04a" />
      </g>
    </g>
  );
  return (
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] w-full" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden shapeRendering="crispEdges">
      {/* as torres */}
      {[64, 138].map((x) => (
        <g key={x}>
          <rect x={x} y={4} width={16} height={36} fill="#2a2230" />
          {ameias(x - 1, x + 18, 4)}
          {/* (a janela fica acima das ameias do muro, senão elas a cortam num "L") */}
          <rect x={x + 6} y={6.5} width={4} height={4.5} fill={x < 100 ? '#f2a03a' : '#120e16'} />
          <rect x={x + 6} y={22} width={4} height={5} fill="#120e16" />
        </g>
      ))}
      {/* o muro */}
      <rect x={0} y={15} width={200} height={25} fill="#3a3036" />
      {ameias(0, 200, 15)}
      {Array.from({ length: 5 }, (_, k) => (
        <rect key={`l${k}`} x={0} y={20 + k * 4} width={200} height={0.5} fill="#2a2226" />
      ))}
      {Array.from({ length: 34 }, (_, k) => (
        <rect key={`v${k}`} x={(k * 6 + (k % 2) * 3) % 200} y={20 + (k % 5) * 4} width={0.5} height={4} fill="#2a2226" />
      ))}
      {/* os arcos do pátio (uns com luz de lamparina lá dentro) */}
      {Array.from({ length: 14 }, (_, k) => 6 + k * 14)
        .filter((x) => x < 82 || x > 112)
        .map((x, k) => {
          const luz = k % 3 === 1;
          return (
            <g key={`a${x}`}>
              <rect x={x} y={25} width={7} height={11} fill={luz ? '#5a3a22' : '#161218'} />
              <rect x={x + 1} y={24} width={5} height={1} fill={luz ? '#5a3a22' : '#161218'} />
              <rect x={x + 2} y={23} width={3} height={1} fill={luz ? '#5a3a22' : '#161218'} />
              {luz && <rect x={x + 2} y={29} width={3} height={7} fill="#f2a03a" opacity={0.55} />}
            </g>
          );
        })}
      {/* o portão */}
      <rect x={91} y={21} width={18} height={19} fill="#120e16" />
      <rect x={93} y={19} width={14} height={2} fill="#120e16" />
      {[94, 98, 102, 106].map((x) => (
        <rect key={x} x={x} y={21} width={0.8} height={19} fill="#4a3a2a" />
      ))}
      {[84, 114, 162].map(tocha)}
    </svg>
  );
}

export function MapaCeu({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const [errada, setErrada] = useState<{ k: number; t: number } | null>(null);
  const [aspecto, setAspecto] = useState(0.56);
  const caixa = useRef<HTMLDivElement | null>(null);
  const jogoRef = useRef(jogo);
  const toque = useRef<{ v: number } | { f: number; espelho?: boolean } | null>(null);
  const pausado = usePausado();

  // o céu é montado para o formato da tela (nada estica: o desenho do céu é o do cartão, girado)
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setAspecto(Math.round((r.height / r.width) * 100) / 100);
    };
    medir();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [etapa]);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, toque.current, dt);
      toque.current = null;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'achou') tocar('selecionar');
        if (av.tipo === 'errou') tocar('falha');
        if (av.tipo === 'completou') tocar('vitoria');
        if (av.tipo === 'dica') tocar('pagina');
        if (av.tipo === 'dica-paga') tocar('falha');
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
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const j = jogo;
  const R = RODADAS[j.rodada]!;
  const C = CONSTELACOES[R.c]!;
  const H = alturaCeu(aspecto);
  const py = (y: number) => (y / H) * 100;
  const ceu = useMemo(() => montarCeu(j.rodada, j.semente, aspecto), [j.rodada, j.semente, aspecto]);
  // nas últimas o céu gira devagar (vai e volta); as estrelas da beirada se escondem atrás do muro
  const ang = R.deriva ? deriva(j.rodada, j.t) : 0;
  const v = ceu.verdadeiras.map((p) => noCeu(p, ang, aspecto));
  const f = ceu.falsas.map((p) => noCeu(p, ang, aspecto));
  // o Octavius reage: pula quando liga uma estrela, encolhe quando erra
  const achouAgora = j.avisos.some((a) => a.tipo === 'achou' && j.t - a.t < 0.7);
  const errouAgora = j.avisos.some((a) => a.tipo === 'errou' && j.t - a.t < 0.6);
  const completa = j.completouEm !== null;
  const erroVivo = errada && j.t - errada.t < 0.6 ? errada.k : null;
  // o mesmo sorteio de tamanho e de cor para todas (as verdadeiras não se entregam)
  const tamV = (k: number) => tamanho(j.semente, j.rodada, k);
  const tamF = (k: number) => tamanho(j.semente, j.rodada, 100 + k);
  const corDe = (k: number) => (tamanho(j.semente + 7, j.rodada, k) % 3 === 0 ? '#bcd0ff' : '#e8e8f0');
  // no começo o cartão gira (em degraus) até o jeito do céu: ensina sem texto
  const ensinando = etapa === 'jogo' && j.rodada === 0 && j.achadas.length === 0;
  const fase = (j.t % 4) / 4;
  const giroCartao = ensinando ? Math.round((fase < 0.25 ? 0 : fase < 0.5 ? (fase - 0.25) * 4 : fase < 0.75 ? 1 : 1 - (fase - 0.75) * 4) * 4) / 4 : 0;
  const venceu = etapa === 'venceu';
  const avisoEspelho = etapa === 'jogo' && j.rodada === PRIMEIRO_ESPELHO && j.completouEm === null && j.t - j.inicio < AVISO_ESPELHO;
  // nas rodadas com espelho, o cartão do avesso fica ao lado a rodada inteira (do mesmo tamanho, com um X no canto)
  const mostraEspelho = (etapa === 'jogo' || etapa === 'perdeu') && ceu.espelho > 0;

  const tocarEstrela = (alvo: { v: number } | { f: number; espelho?: boolean }) => {
    if (etapa !== 'jogo' || completa) return;
    desbloquear();
    toque.current = alvo;
    if ('f' in alvo) setErrada({ k: alvo.f, t: jogoRef.current.t });
  };
  // as linhas: pontinhos de pixel (tracejados enquanto liga; cheios quando completa)
  const pontos: { x: number; y: number; k: string }[] = [];
  for (const [a, b] of C.linhas) {
    if (!(j.achadas.includes(a) && j.achadas.includes(b))) continue;
    const p: Ponto = v[a]!;
    const q: Ponto = v[b]!;
    const n = Math.max(2, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 9));
    for (let i = 1; i < n; i++) {
      if (!completa && i % 2) continue;
      pontos.push({
        x: p[0] + ((q[0] - p[0]) * i) / n,
        y: p[1] + ((q[1] - p[1]) * i) / n,
        k: `${a}-${b}-${i}`,
      });
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            {C.nome} - {Math.min(j.rodada + 1, RODADAS.length)}/{RODADAS.length}
          </p>
          <span className="inline-flex items-center gap-0.5" aria-label={`Brilhos: ${j.brilhos} de ${BRILHOS}`}>
            {Array.from({ length: BRILHOS }, (_, k) => (
              <span key={k} className={k < j.brilhos ? '' : 'opacity-25 grayscale'}>
                <Icone nome="estrela" className="inline-block w-3.5 align-middle" />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={erroVivo !== null ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || venceu) && (
          <div
            ref={caixa}
            className="absolute inset-0 z-[5] overflow-hidden"
            style={{
              // o céu em faixas de cor (degraus de pixel, sem degradê liso)
              background: 'linear-gradient(#05081a 0 16%, #070c22 16% 31%, #0a112c 31% 45%, #0d1636 45% 58%, #111c40 58% 70%, #16224a 70% 81%, #1c2a52 81%)',
            }}
          >
            {/* a lua */}
            <span className="pointer-events-none absolute right-[3%] top-[3%] block w-[4%] min-w-[1.2rem] opacity-90" aria-hidden>
              <Icone nome="lua" className="w-full" />
            </span>
            {/* a poeira de estrelas do fundo (não dá para tocar) */}
            {Array.from({ length: 60 }, (_, k) => (
              <span
                key={`p${k}`}
                className="pointer-events-none absolute block h-[2px] w-[2px] bg-white/35"
                style={{
                  left: `${(k * 37.3) % 100}%`,
                  top: `${(k * 23.7) % 74}%`,
                }}
              />
            ))}
            <PatioNoite />
            {/* as linhas que já ligaram (pontinhos de pixel) */}
            {pontos.map((p) => (
              <span
                key={p.k}
                className="pointer-events-none absolute block h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 lg:h-1 lg:w-1"
                style={{
                  left: `${px(p.x)}%`,
                  top: `${py(p.y)}%`,
                  background: completa ? '#ffe08a' : '#f2c14e',
                }}
              />
            ))}
            {/* as falsas (as da beirada somem atrás do muro quando o céu gira) */}
            {f.map(([x, y], k) => {
              const aVista = livre([x, y], aspecto);
              return (
                <button
                  key={`f${j.rodada}-${k}`}
                  type="button"
                  aria-label="Estrela"
                  disabled={etapa !== 'jogo' || !aVista}
                  onClick={() => tocarEstrela({ f: k, espelho: k < ceu.espelho })}
                  className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center lg:h-12 lg:w-12 [&>span:last-child]:lg:scale-150"
                  style={{
                    left: `${px(x)}%`,
                    top: `${py(y)}%`,
                    opacity: completa ? 0.35 : aVista ? 1 : 0,
                    transition: 'opacity 0.3s steps(3)',
                  }}
                >
                  <Estrela cor={erroVivo === k ? '#ff5a4a' : corDe(100 + k)} tam={tamF(k)} />
                </button>
              );
            })}
            {/* as verdadeiras */}
            {v.map(([x, y], k) => {
              const achada = j.achadas.includes(k);
              const dica = !achada && j.dicas.includes(k);
              const aVista = livre([x, y], aspecto);
              return (
                <button
                  key={`v${j.rodada}-${k}`}
                  type="button"
                  aria-label="Estrela"
                  disabled={etapa !== 'jogo' || !aVista}
                  onClick={() => tocarEstrela({ v: k })}
                  className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center lg:h-12 lg:w-12 [&>span:last-child]:lg:scale-150"
                  style={{
                    left: `${px(x)}%`,
                    top: `${py(y)}%`,
                    opacity: aVista ? 1 : 0,
                    transition: 'opacity 0.3s steps(3)',
                  }}
                >
                  {achada && <Anel cor="#ffe08a" longe={44} />}
                  {dica && (
                    <>
                      {/* a dica do Helios: um clarão dourado de pixels e dois anéis piscando (bem visível no celular) */}
                      <span className="pointer-events-none absolute left-1/2 top-1/2 block h-[60%] w-[60%] -translate-x-1/2 -translate-y-1/2 bg-[#ffd04a]/25" aria-hidden />
                      <span className="pointer-events-none absolute left-1/2 top-1/2 block h-[30%] w-[100%] -translate-x-1/2 -translate-y-1/2 bg-[#ffd04a]/20" aria-hidden />
                      <span className="pointer-events-none absolute left-1/2 top-1/2 block h-[100%] w-[30%] -translate-x-1/2 -translate-y-1/2 bg-[#ffd04a]/20" aria-hidden />
                      <span className="piscar pointer-events-none absolute inset-[-55%]">
                        <Anel cor="#ffe08a" longe={46} ponto="h-1 w-1 lg:h-1.5 lg:w-1.5" />
                      </span>
                      <span className="pointer-events-none absolute inset-[-15%]">
                        <Anel cor="#ffd04a" longe={46} />
                      </span>
                    </>
                  )}
                  <Estrela cor={achada ? '#f2c14e' : dica ? '#ffd04a' : corDe(k)} miolo={achada ? '#fff6c8' : '#ffffff'} tam={dica ? Math.max(14, tamV(k)) : tamV(k)} />
                </button>
              );
            })}
            {completa && !venceu && (
              <p className="surgir pointer-events-none absolute inset-x-0 top-[13%] text-center font-pixel text-xs text-[#ffe08a] [text-shadow:2px_2px_0_#000] sm:text-base">{C.nome}!</p>
            )}
            {/* o Helios com o cartão e o Octavius olhando para cima */}
            <div
              className="pointer-events-none absolute flex items-end gap-[1%]"
              style={{
                left: '1.5%',
                bottom: '3%',
                height: 'clamp(30%, 150px, 40%)',
              }}
            >
              {!mostraEspelho && (
                <div className="h-[80%]" style={{ aspectRatio: '3 / 4' }}>
                  <Retrato quem="helios" />
                </div>
              )}
              {/* o cartão: a constelação em pé */}
              <div className={`relative mb-[2%] aspect-square rounded-sm border-2 bg-[#e8d6a8] p-[3%] shadow-[2px_2px_0_#000] ${mostraEspelho ? 'h-[82%]' : 'h-[92%]'} ${ensinando ? 'border-[#ffd04a]' : 'border-[#6a4a24]'}`}>
                <Cartao c={C} achadas={j.achadas} giro={giroCartao * ceu.giro} />
              </div>
              {/* com espelho: o mesmo desenho do avesso, do mesmo tamanho (esse não vale). Na primeira vez ele nasce virando do cartão certo. */}
              {mostraEspelho && (
                <div className="relative mb-[2%] aspect-square h-[82%] rounded-sm border-2 border-[#a83030] bg-[#d8c69a] p-[3%] shadow-[2px_2px_0_#000]" aria-hidden>
                  <div className={`h-full w-full ${avisoEspelho ? 'virar-espelho' : ''}`}>
                    <Cartao c={C} achadas={[]} avesso riscado />
                  </div>
                </div>
              )}
            </div>
            <div
              className="pointer-events-none absolute"
              style={{
                right: '3%',
                bottom: '3%',
                height: '28%',
                aspectRatio: '3 / 4',
              }}
            >
              <div className={completa || achouAgora || venceu ? 'pulos-vitoria' : errouAgora ? 'tremer' : 'respirar'}>
                <Retrato quem="octavius" espelhar />
              </div>
              {(achouAgora || completa) && (
                <span key={j.achadas.length} className="surgir absolute -top-[22%] left-[30%] block w-[40%]" aria-hidden>
                  <Icone nome="estrela" className="w-full" />
                </span>
              )}
            </div>
            {venceu && <VitoriaTreino titulo="CÉU LIDO!" onFim={() => setEtapa('fim')} />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo={j.erro === 'dicas' ? 'O HELIOS CANSOU' : 'O CÉU EMBARALHOU'}
                linha={j.erro === 'dicas' ? 'A DICA GASTA BRILHO: PROCURE PELO CARTÃO.' : j.erro === 'espelho' ? 'ERA O ESPELHO. GIRADO VALE; DO AVESSO, NÃO.' : 'COMPARE COM O CARTÃO ANTES DE TOCAR.'}
                desenho={
                  j.erro === 'dicas' ? (
                    <div className="flex items-center gap-[3cqh]">
                      <div className="h-[24cqh] w-[24cqh] rounded-sm border-2 border-[#f2c14e] bg-[#e8d6a8] p-[2cqh]">
                        <Cartao c={C} achadas={[]} />
                      </div>
                      <Icone nome="lupa" className="w-[16cqh] min-w-12" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-[3cqh]">
                      {[
                        { giro: 0, avesso: false, icone: null },
                        { giro: ceu.giro, avesso: false, icone: 'check' as const },
                        ...(j.erro === 'espelho' ? [{ giro: ceu.giro, avesso: true, icone: 'xis' as const }] : []),
                      ].map((d, k) => (
                        <div key={k} className="flex flex-col items-center gap-[1.5cqh]">
                          <div
                            className="h-[18cqh] w-[18cqh] rounded-sm border-2 bg-[#e8d6a8] p-[1.5cqh]"
                            style={{
                              borderColor: k === 0 ? '#f2c14e' : k === 2 ? '#a83030' : '#6a4a24',
                            }}
                          >
                            <Cartao
                              c={{
                                ...C,
                                pontos: d.avesso ? C.pontos.map(([x, y]) => [1 - x, y] as Ponto) : C.pontos,
                              }}
                              achadas={[]}
                              giro={d.giro}
                            />
                          </div>
                          <span className="block h-[6cqh] w-[6cqh]">{d.icone && <Icone nome={d.icone} className="w-full" />}</span>
                        </div>
                      ))}
                    </div>
                  )
                }
                onDeNovo={() => {
                  const n = novoJogo(undefined, jogoRef.current.rodada);
                  jogoRef.current = n;
                  setJogo(n);
                  setErrada(null);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}
