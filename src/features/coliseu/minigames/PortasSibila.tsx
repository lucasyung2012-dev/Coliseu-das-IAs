import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ABRINDO, COM_NOME, NUM_PORTAS, VELA, abertos, cadeados, novoJogo, passo, portaDe, tentarDeNovo, tocarCarta, type Jogo } from '@/game/historia/minigames/enigmas';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoDeNovo } from './PixelTreino';

/**
 * AS PORTAS DA SIBILA (refeito em 03/12/2026, 2a rodada). Cada porta: um enigma curto, 6 cartas com
 * desenho (sorteadas e embaralhadas a cada tentativa) e vários cadeados. MAIS DE UMA carta serve.
 * Carta errada derrete meia vela; a vela queima mais depressa a cada porta; apagou, perdeu (volta
 * para a mesma porta). Tudo em pixels. Lógica em game/historia/minigames/enigmas.ts.
 */

/** A vela em pixel: a cera desce, a chama tremula, marcas no castiçal (retângulos, sem brilho borrado). */
function VelaPixel({ vela, t, apagada = false }: { vela: number; t: number; apagada?: boolean }) {
  const cera = Math.max(2, Math.round(vela * 26));
  const topo = 36 - cera;
  const f = Math.floor(t * 7) % 3;
  const fraca = vela < 0.3;
  return (
    <svg viewBox="0 0 12 40" className="h-full w-auto" shapeRendering="crispEdges" aria-hidden>
      {/* as marcas de meia vela (o que uma carta errada derrete) */}
      <rect x={0} y={10} width={2} height={1} fill="#c8962a" />
      <rect x={0} y={23} width={2} height={1} fill="#c8962a" />
      {apagada && (
        <>
          {/* a fumacinha do pavio apagado */}
          <rect x={5} y={topo - 6} width={1} height={2} fill="#8a8494" />
          <rect x={6} y={topo - 9} width={1} height={3} fill="#8a8494" opacity={0.8} />
          <rect x={5} y={topo - 12} width={1} height={3} fill="#8a8494" opacity={0.55} />
          <rect x={6} y={topo - 14} width={1} height={2} fill="#8a8494" opacity={0.35} />
        </>
      )}
      {vela > 0.02 && !apagada && (
        <>
          <rect x={4 + (f === 1 ? 1 : 0)} y={topo - 9} width={2} height={1} fill="#ffb84a" />
          <rect x={4} y={topo - 8} width={4} height={2} fill="#ff8a2a" />
          <rect x={3} y={topo - 6} width={6} height={3} fill={fraca ? '#c85a2a' : '#ff8a2a'} />
          <rect x={4} y={topo - 6} width={4} height={3} fill="#ffd060" />
          <rect x={5} y={topo - 5 - (f === 2 ? 1 : 0)} width={2} height={2} fill="#fff6c8" />
        </>
      )}
      <rect x={5} y={topo - 3} width={1} height={3} fill="#2a1a10" />
      <rect x={3} y={topo} width={6} height={cera} fill="#efe4c8" />
      <rect x={3} y={topo} width={1} height={cera} fill="#c8bca0" />
      <rect x={8} y={topo + 1} width={1} height={Math.min(4, cera - 1)} fill="#ffffff" />
      <rect x={1} y={36} width={10} height={2} fill="#c8962a" />
      <rect x={0} y={38} width={12} height={2} fill="#8a5a2a" />
    </svg>
  );
}

/** A funda (com a pedra no couro): desenho próprio, para não confundir com a PEDRA. */
function Funda() {
  return (
    <svg viewBox="0 0 14 14" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <g fill="#c8a06a">
        <rect x="1" y="1" width="2" height="2" />
        <rect x="2" y="3" width="1" height="2" />
        <rect x="3" y="5" width="1" height="2" />
        <rect x="11" y="1" width="2" height="2" />
        <rect x="11" y="3" width="1" height="2" />
        <rect x="10" y="5" width="1" height="2" />
      </g>
      <rect x="1" y="1" width="1" height="1" fill="#6a4a2a" />
      <rect x="12" y="1" width="1" height="1" fill="#6a4a2a" />
      <rect x="3" y="7" width="8" height="2" fill="#8a5a2a" />
      <rect x="4" y="9" width="6" height="2" fill="#8a5a2a" />
      <rect x="5" y="11" width="4" height="1" fill="#6a3a1a" />
      <rect x="5" y="6" width="4" height="4" fill="#9a9aa4" />
      <rect x="5" y="6" width="2" height="1" fill="#c8c8d0" />
      <rect x="8" y="8" width="1" height="2" fill="#6a6a74" />
    </svg>
  );
}

function IconeCarta({ nome, className = '' }: { nome: string; className?: string }) {
  if (nome === 'funda')
    return (
      <span className={`inline-block aspect-square ${className}`}>
        <Funda />
      </span>
    );
  return <Icone nome={nome} className={className} />;
}

/** A porta do templo em pixels: arco em degraus, moldura dourada, duas folhas que abrem. */
function PortaPixel({ abrindo }: { abrindo: number }) {
  const arco = [
    [11, 0, 8],
    [8, 1, 14],
    [6, 2, 18],
    [4, 3, 22],
    [3, 4, 24],
    [2, 6, 26],
    [1, 8, 28],
  ];
  const abre = Math.round(abrindo * 11);
  return (
    <svg viewBox="0 0 30 40" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {/* a moldura (pedra e ouro) */}
      {arco.map(([x, y, w], k) => (
        <rect key={k} x={x! - 1} y={y} width={w! + 2} height={(arco[k + 1]?.[1] ?? 10) - y!} fill="#c8962a" />
      ))}
      <rect x={0} y={10} width={30} height={30} fill="#c8962a" />
      <rect x={0} y={10} width={1} height={30} fill="#8a5a2a" />
      <rect x={29} y={10} width={1} height={30} fill="#8a5a2a" />
      {/* o vão (a luz atrás, quando abre) */}
      {arco.map(([x, y, w], k) => (
        <rect key={`v${k}`} x={x! + 1} y={y! + 1} width={w! - 2} height={(arco[k + 1]?.[1] ?? 10) - y!} fill={abrindo > 0 ? '#ffe08a' : '#140c08'} />
      ))}
      <rect x={2} y={10} width={26} height={30} fill={abrindo > 0 ? '#ffe08a' : '#140c08'} />
      {abrindo > 0 && <rect x={6} y={14} width={18} height={26} fill="#fff6c8" opacity={abrindo} />}
      {/* as duas folhas */}
      <g transform={`translate(${-abre} 0)`}>
        <rect x={2} y={8} width={13} height={32} fill="#6a3a1a" />
        <rect x={5} y={3} width={10} height={5} fill="#6a3a1a" />
        <rect x={3} y={5} width={12} height={3} fill="#6a3a1a" />
        {[12, 20, 28, 36].map((y) => (
          <rect key={y} x={2} y={y} width={13} height={1} fill="#4a2810" />
        ))}
        <rect x={13} y={22} width={2} height={3} fill="#c8962a" />
      </g>
      <g transform={`translate(${abre} 0)`}>
        <rect x={15} y={8} width={13} height={32} fill="#5e3416" />
        <rect x={15} y={3} width={10} height={5} fill="#5e3416" />
        <rect x={15} y={5} width={12} height={3} fill="#5e3416" />
        {[12, 20, 28, 36].map((y) => (
          <rect key={y} x={15} y={y} width={13} height={1} fill="#3a2010" />
        ))}
        <rect x={15} y={22} width={2} height={3} fill="#c8962a" />
      </g>
      <rect x={14} y={3} width={2} height={37} fill="#2a1408" opacity={1 - abrindo} />
    </svg>
  );
}

/**
 * A dica do fim, desenhada: as cartas erradas (duas, uma ou nenhuma) ao lado da vela apagada
 * (fumaça no pavio); sem errar, o relógio: demorou.
 */
function DicaVela({ erros }: { erros: number }) {
  return (
    <div className="flex h-[36cqh] items-end justify-center gap-[3cqh]">
      {Array.from({ length: erros }, (_, k) => (
        <span key={k} className="relative flex h-[70%] items-center justify-center border-2 border-[#7a2a2a] bg-[#2a1010]" style={{ aspectRatio: '3 / 4' }}>
          <Icone nome="xis" className="w-[55%]" />
        </span>
      ))}
      <span className="block h-full">
        <VelaPixel vela={erros >= 2 ? 0.5 : 0.22} t={0} apagada />
      </span>
      {erros < 2 && (
        <span className="mb-[4cqh] block h-[48%]" style={{ aspectRatio: '1' }}>
          <Icone nome="relogio" className="w-full" />
        </span>
      )}
    </div>
  );
}

/** As seis portas, pequenas: as abertas acesas, a de agora marcada (é para lá que volta). */
function PortasMini({ atual }: { atual: number }) {
  return (
    <svg viewBox={`0 0 ${NUM_PORTAS * 8 - 2} 9`} className="h-[7cqh] min-h-4 w-auto" shapeRendering="crispEdges" aria-label={`Volta na porta ${atual + 1}`}>
      {Array.from({ length: NUM_PORTAS }, (_, k) => (
        <g key={k} transform={`translate(${k * 8} 0)`}>
          <rect x="1" y="0" width="4" height="1" fill={k === atual ? '#ffe08a' : '#8a5a2a'} />
          <rect x="0" y="1" width="6" height="8" fill={k === atual ? '#ffe08a' : '#8a5a2a'} />
          <rect x="1" y="2" width="4" height="7" fill={k < atual ? '#ffe08a' : k === atual ? '#6a3a1a' : '#2a1810'} />
          {k === atual && <rect x="2" y="5" width="2" height="2" fill="#ffe08a" />}
        </g>
      ))}
    </svg>
  );
}

export function PortasSibila({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'venceu' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();

  const escolher = (k: number) => {
    if (etapa !== 'jogo') return;
    desbloquear();
    const velho = jogoRef.current;
    const novo = tocarCarta(velho, k);
    if (novo === velho) return;
    const ultimo = novo.avisos[novo.avisos.length - 1];
    if (ultimo?.tipo === 'abriu') tocar('portao');
    else if (ultimo?.tipo === 'certa') tocar('selecionar');
    else if (ultimo?.tipo === 'apagou') tocar('derrota');
    else tocar('falha');
    jogoRef.current = novo;
    setJogo(novo);
    if (novo.fim === 'perdeu') setEtapa('perdeu');
  };

  useEffect(() => {
    if (etapa !== 'jogo') return;
    const tecla = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (ev.repeat) return;
      const n = Number(ev.key);
      if (n >= 1 && n <= portaDe(jogoRef.current).cartas.length) escolher(n - 1);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [etapa]);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, dt);
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      if (novo.fim) {
        tocar('fanfarra');
        setEtapa('venceu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // a última porta aberta: um instante de festa antes da conversa
  useEffect(() => {
    if (etapa !== 'venceu') return;
    const id = window.setTimeout(() => setEtapa('fim'), 2000);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const porta = portaDe(jogo);
  const total = cadeados(porta);
  const feitos = abertos(jogo);
  const abrindo = etapa === 'venceu' ? 1 : jogo.abrindo > 0 ? 1 - jogo.abrindo / ABRINDO : 0;
  const errouAgora = etapa === 'jogo' && jogo.avisos.some((a) => a.tipo === 'errada' && jogo.t - a.t < 0.4);
  const vela = jogo.vela / VELA;

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]">
            AS PORTAS DA SIBILA - {Math.min(jogo.porta + 1, NUM_PORTAS)}/{NUM_PORTAS}
          </p>
        </div>
      )}
      <Palco lugar={lugar} className={errouAgora ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'venceu' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] flex flex-col gap-2 bg-[#0e0a14]/80 px-2 pb-2 pt-11 sm:px-4 sm:pt-11 lg:gap-4 lg:px-8 lg:pb-6 lg:pt-16">
            {/* o enigma */}
            <div className="mx-auto flex w-full max-w-2xl items-center gap-2 lg:max-w-4xl lg:gap-4">
              <div className="w-10 shrink-0 sm:w-12 lg:w-24" aria-hidden>
                <Retrato quem="sibila" />
              </div>
              <p className="flex-1 border-2 border-[#c8962a] bg-black/85 px-3 py-2 text-center font-pixel text-[11px] leading-relaxed text-white sm:text-sm lg:py-4 lg:text-2xl">{porta.enigma}</p>
            </div>
            {/* a vela (grande, à esquerda) e a porta */}
            <div className="relative flex min-h-0 flex-1 items-stretch justify-center gap-4 sm:gap-8 lg:gap-14">
              <div className="flex h-full items-end" style={{ opacity: 0.45 + vela * 0.55 }} role="img" aria-label={`Vela: ${Math.round(vela * 100)}%`}>
                <div className={`h-full ${vela < 0.3 && etapa === 'jogo' ? 'tremer' : ''}`}>
                  <VelaPixel vela={vela} t={jogo.t} />
                </div>
              </div>
              <div className="relative aspect-[3/4] h-full">
                <PortaPixel abrindo={abrindo} />
                <div className="absolute inset-x-[16%] top-[36%] grid grid-cols-2 gap-1 lg:gap-2" style={{ opacity: 1 - abrindo }} aria-label={`${feitos} de ${total} cadeados abertos`}>
                  {Array.from({ length: total }, (_, k) => (
                    <div key={k} className={`p-0.5 ${k < feitos ? 'bg-[#ffe08a]/40' : 'bg-black/60'}`}>
                      <Icone nome={k < feitos ? 'chave' : 'cadeado'} className={`mx-auto w-full max-w-9 lg:max-w-16 ${k < feitos ? 'respirar' : ''}`} />
                    </div>
                  ))}
                </div>
              </div>
              {jogo.abrindo > 0 && etapa === 'jogo' && (
                <span className="absolute bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-1 bg-black/85 px-2 py-1">
                  {Array.from({ length: total }, (_, k) => (
                    <Icone key={k} nome="chave" className="w-5 sm:w-7 lg:w-9" />
                  ))}
                  <Icone nome="check" className="w-5 sm:w-7 lg:w-9" />
                </span>
              )}
            </div>
            {/* as cartas */}
            <div className={`mx-auto grid w-full gap-1.5 sm:gap-2 lg:gap-3 ${porta.cartas.length > 6 ? 'max-w-4xl grid-cols-8 lg:max-w-6xl' : 'max-w-3xl grid-cols-6 lg:max-w-5xl'}`}>
              {porta.cartas.map((carta, k) => {
                const virada = jogo.viradas.includes(k);
                const cor = !virada ? 'border-[#c8962a] bg-[#2a1a10]/95' : carta.certa ? 'border-[#ffe08a] bg-[#6a5014]/95' : 'border-[#7a2a2a] bg-[#2a1010]/80 opacity-50';
                return (
                  <button
                    key={`${jogo.porta}-${k}-${carta.icone}`}
                    type="button"
                    onClick={() => escolher(k)}
                    // o clique não deixa o foco na carta (assim as teclas 1-8 continuam valendo)
                    onMouseDown={(ev) => ev.preventDefault()}
                    disabled={virada || jogo.abrindo > 0 || etapa !== 'jogo'}
                    aria-label={carta.nome}
                    className={`relative flex min-h-[3.6rem] flex-col items-center justify-center gap-1 border-2 px-0.5 py-1 sm:py-1.5 lg:gap-2 lg:py-4 ${cor}`}
                  >
                    <IconeCarta nome={carta.icone} className={`w-8 sm:w-10 lg:w-16 ${virada && !carta.certa ? 'grayscale' : ''}`} />
                    {/* o nome só nos desenhos que dá para confundir (RODA, CHUVA, BRASA...) */}
                    {COM_NOME.has(carta.icone) && <span className="font-pixel text-[9px] leading-tight text-[#f4e2b4] lg:text-xs">{carta.nome}</span>}
                    {virada && (
                      <span className="absolute right-0.5 top-0.5 w-3 sm:w-4 lg:w-6">
                        <Icone nome={carta.certa ? 'check' : 'xis'} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {etapa === 'venceu' && (
              <div
                className="pointer-events-none absolute inset-0 z-[30] flex flex-col items-center justify-center gap-[3cqh]"
                style={{
                  background: 'rgba(255,224,138,0.12)',
                  containerType: 'size',
                }}
              >
                <div className="surgir flex items-end gap-[1.5cqh] border-2 border-[#ffe08a] bg-black/85 px-[3cqh] py-[2cqh]">
                  {Array.from({ length: NUM_PORTAS }, (_, k) => (
                    <span key={k} className="block w-[9cqh] min-w-6" style={{ translate: `0 ${k % 2 ? -12 : 0}%` }}>
                      <Icone nome="chave" className="w-full" />
                    </span>
                  ))}
                </div>
                <p className="surgir border-2 border-[#ffe08a] bg-black/90 px-5 py-3 font-pixel text-xl text-[#ffe08a] sm:text-3xl lg:text-5xl" style={{ textShadow: '3px 3px 0 #000' }}>
                  AS SEIS ABERTAS!
                </p>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[4cqh] bg-[#0a0710] p-3 text-center" style={{ containerType: 'size' }}>
                <p className="font-pixel text-sm text-[#ff8a6a] sm:text-xl">{jogo.causa === 'duas' ? 'DUAS ERRADAS: A VELA APAGOU!' : jogo.causa === 'misto' ? 'A VELA APAGOU!' : 'A VELA QUEIMOU ATÉ O FIM!'}</p>
                <DicaVela erros={jogo.causa === 'duas' ? 2 : jogo.causa === 'misto' ? 1 : 0} />
                <p className="font-pixel text-[9px] text-white/80 sm:text-xs">{jogo.causa === 'duas' ? 'Cuidado com a que QUASE serve.' : jogo.causa === 'misto' ? 'Errada derrete meia vela. Não demore.' : 'Não demore: a vela corre mais a cada porta.'}</p>
                <PortasMini atual={jogo.porta} />
                <BotaoDeNovo
                  onClick={() => {
                    const n = tentarDeNovo(jogoRef.current);
                    jogoRef.current = n;
                    setJogo(n);
                    setEtapa('jogo');
                  }}
                />
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}
