import { useEffect, useMemo, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ALT, BRILHOS, CONSTELACOES, LARG, RODADAS, deriva, falsas, noCeu, novoJogo, passo, verdadeiras, type Jogo } from '@/game/historia/minigames/mapaceu';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * O MAPA DO CÉU (refeito em 03/12/2026). O Helios segura o cartão com a constelação em pé; no céu ela
 * está girada, de outro tamanho, no meio de muitas estrelas. O Octavius (você) acha e toca as estrelas.
 * Lógica em game/historia/minigames/mapaceu.ts.
 */
const CEU = 76; // o céu ocupa os 76% de cima; embaixo é o muro do pátio
const px = (x: number) => (x / LARG) * 100;
const py = (y: number) => (y / ALT) * CEU;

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
      <ellipse cx={x + 1} cy={16} rx={6} ry={5} fill="#ff9a3a" opacity={0.13} />
      <rect x={x} y={18} width={2} height={7} fill="#4a3020" />
      <rect x={x - 0.6} y={17.4} width={3.2} height={1.2} fill="#6a4a2a" />
      <g className="tocha">
        <rect x={x - 0.4} y={14.4} width={2.8} height={3} fill="#ff7a2a" />
        <rect x={x + 0.3} y={12.6} width={1.4} height={2} fill="#ffd04a" />
      </g>
    </g>
  );
  return (
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] w-full" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden shapeRendering="crispEdges">
      {/* as torres */}
      {[64, 138].map((x) => (
        <g key={x}>
          <rect x={x} y={4} width={16} height={36} fill="#2a2230" />
          {ameias(x - 1, x + 18, 4)}
          <rect x={x + 6} y={10} width={4} height={5} fill={x < 100 ? '#f2a03a' : '#120e16'} />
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
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const [errada, setErrada] = useState<{ k: number; t: number } | null>(null);
  const jogoRef = useRef(jogo);
  const toque = useRef<{ v: number } | { f: number } | null>(null);
  const pausado = usePausado();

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
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('fim');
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
  const v0 = useMemo(() => verdadeiras(j.rodada), [j.rodada]);
  const f0 = useMemo(() => falsas(j.rodada), [j.rodada]);
  // na última rodada o céu gira devagar (vai e volta)
  const ang = R.deriva ? deriva(j.rodada, j.t) : 0;
  const v = ang ? v0.map((p) => noCeu(p, ang)) : v0;
  const f = ang ? f0.map((p) => noCeu(p, ang)) : f0;
  // o Octavius reage: pula quando liga uma estrela, encolhe quando erra
  const achouAgora = j.avisos.some((a) => a.tipo === 'achou' && j.t - a.t < 0.7);
  const errouAgora = j.avisos.some((a) => a.tipo === 'errou' && j.t - a.t < 0.6);
  // as estrelas falsas têm brilhos diferentes (umas grandes, outras miudinhas), as verdadeiras também
  const tamF = (k: number) => [10, 14, 8, 12, 16][k % 5]!;
  const tamV = (k: number) => [14, 12, 16, 12, 14, 12][k % 6]!;
  const completa = j.completouEm !== null;
  const erroVivo = errada && j.t - errada.t < 0.6 ? errada.k : null;

  const tocarEstrela = (alvo: { v: number } | { f: number }) => {
    if (etapa !== 'jogo' || completa) return;
    desbloquear();
    toque.current = alvo;
    if ('f' in alvo) setErrada({ k: alvo.f, t: jogoRef.current.t });
  };

  return (
    <div className="flex flex-col gap-2">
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
      <Palco lugar={lugar} className={erroVivo !== null ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: 'linear-gradient(#05081a, #0d1838 55%, #1c2a52)' }}>
            {/* a lua */}
            <span className="pointer-events-none absolute right-[4%] top-[12%] block w-[5%] min-w-[1.4rem] opacity-90" aria-hidden>
              <Icone nome="lua" className="w-full" />
            </span>
            <PatioNoite />
            {/* a poeira de estrelas do fundo (não dá para tocar) */}
            {Array.from({ length: 60 }, (_, k) => (
              <span key={`p${k}`} className="pointer-events-none absolute block h-[2px] w-[2px] bg-white/40" style={{ left: `${(k * 37.3) % 100}%`, top: `${(k * 23.7) % CEU}%` }} />
            ))}
            {/* as linhas que já ligaram */}
            <svg className="pointer-events-none absolute inset-x-0 top-0 h-full w-full" viewBox={`0 0 ${LARG} ${(ALT * 100) / CEU}`} preserveAspectRatio="none">
              {C.linhas.map(([a, b]) => {
                if (!(j.achadas.includes(a) && j.achadas.includes(b))) return null;
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={v[a]![0]}
                    y1={v[a]![1]}
                    x2={v[b]![0]}
                    y2={v[b]![1]}
                    stroke={completa ? '#ffe08a' : '#f2c14e'}
                    strokeOpacity={completa ? 0.95 : 0.7}
                    strokeWidth={completa ? 3 : 2}
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray={completa ? undefined : '6 4'}
                  />
                );
              })}
            </svg>
            {/* as falsas */}
            {f.map(([x, y], k) => (
              <button
                key={`f${k}`}
                type="button"
                aria-label="Estrela"
                disabled={etapa !== 'jogo'}
                onClick={() => tocarEstrela({ f: k })}
                className="absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center lg:h-12 lg:w-12 [&>span:last-child]:lg:scale-150"
                style={{ left: `${px(x)}%`, top: `${py(y)}%`, opacity: completa ? 0.35 : 1 }}
              >
                <Estrela cor={erroVivo === k ? '#ff5a4a' : k % 3 === 0 ? '#bcd0ff' : '#e8e8f0'} tam={tamF(k)} />
              </button>
            ))}
            {/* as verdadeiras */}
            {v.map(([x, y], k) => {
              const achada = j.achadas.includes(k);
              const dica = !achada && j.dicas.includes(k);
              return (
                <button
                  key={`v${j.rodada}-${k}`}
                  type="button"
                  aria-label="Estrela"
                  disabled={etapa !== 'jogo'}
                  onClick={() => tocarEstrela({ v: k })}
                  className={`absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center lg:h-12 lg:w-12 [&>span:last-child]:lg:scale-150`}
                  style={{ left: `${px(x)}%`, top: `${py(y)}%` }}
                >
                  {(achada || dica) && <span className={`absolute rounded-full ${dica ? '-inset-2 animate-pulse' : 'inset-1'}`} style={{ background: 'radial-gradient(circle, rgba(255,214,90,0.55), rgba(255,214,90,0) 70%)' }} />}
                  <Estrela cor={achada ? '#f2c14e' : dica ? '#ffd04a' : k % 2 ? '#e8e8f0' : '#bcd0ff'} miolo={achada ? '#fff6c8' : '#ffffff'} tam={achada ? tamV(k) + 4 : tamV(k)} />
                </button>
              );
            })}
            {completa && (
              <p className="surgir pointer-events-none absolute inset-x-0 top-[13%] text-center font-pixel text-xs text-[#ffe08a] [text-shadow:2px_2px_0_#000] sm:text-base">
                {C.nome}!
              </p>
            )}
            {/* o Helios com o cartão e o Octavius olhando para cima */}
            <div className="pointer-events-none absolute flex items-end gap-[1%]" style={{ left: '2%', bottom: '3%', height: '36%' }}>
              <div className="h-full" style={{ aspectRatio: '3 / 4' }}>
                <Retrato quem="helios" />
              </div>
              {/* o cartão: a constelação em pé */}
              <div className="mb-[4%] aspect-square h-[70%] rounded-sm border-2 border-[#6a4a24] bg-[#e8d6a8] p-1 shadow-[2px_2px_0_#000]">
                <svg viewBox="-0.15 -0.15 1.3 1.3" className="block h-full w-full">
                  {C.linhas.map(([a, b]) => (
                    <line key={`c${a}-${b}`} x1={C.pontos[a]![0]} y1={C.pontos[a]![1]} x2={C.pontos[b]![0]} y2={C.pontos[b]![1]} stroke="#6a4a24" strokeWidth={0.05} />
                  ))}
                  {C.pontos.map(([x, y], k) => (
                    <rect key={`p${k}`} x={x - 0.07} y={y - 0.07} width={0.14} height={0.14} fill={j.achadas.includes(k) ? '#c8901a' : '#2a1a0a'} />
                  ))}
                </svg>
              </div>
            </div>
            <div className="pointer-events-none absolute" style={{ right: '3%', bottom: '3%', height: '34%', aspectRatio: '3 / 4' }}>
              <div className={completa || achouAgora ? 'pulos-vitoria' : errouAgora ? 'tremer' : 'respirar'}>
                <Retrato quem="octavius" espelhar />
              </div>
              {(achouAgora || completa) && (
                <span key={j.achadas.length} className="surgir absolute -top-[22%] left-[30%] block w-[40%]" aria-hidden>
                  <Icone nome="estrela" className="w-full" />
                </span>
              )}
            </div>
            {etapa === 'jogo' && j.rodada === 0 && j.achadas.length === 0 && j.t < 6 && (
              <p className="pointer-events-none absolute inset-x-0 text-center font-pixel text-[9px] text-white [text-shadow:2px_2px_0_#000] sm:text-xs" style={{ top: '13%' }}>
                ACHE NO CÉU O DESENHO DO CARTÃO (ELE ESTÁ GIRADO)
              </p>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a]">O CÉU EMBARALHOU</p>
                <p className="max-w-sm text-sm text-white/80">Dica: ache primeiro a estrela mais forte do desenho e gire o cartão na cabeça. Se demorar, o Helios acende uma estrela para você.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = { ...novoJogo(), rodada: jogoRef.current.rodada };
                    jogoRef.current = n;
                    setJogo(n);
                    setErrada(null);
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
    </div>
  );
}
