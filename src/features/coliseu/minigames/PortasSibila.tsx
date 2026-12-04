import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ABRINDO, COM_NOME, NUM_PORTAS, VELA, abertos, cadeados, nivelDa, novoJogo, passo, portaDe, tentarDeNovo, tocarCarta, type Jogo } from '@/game/historia/minigames/enigmas';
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
 * A primeira carta errada derrete um pedaço da vela, a segunda apaga; a vela queima mais depressa a cada
 * porta; apagou, perdeu (volta para a mesma porta). Tudo em pixels. Lógica em game/historia/minigames/enigmas.ts.
 */

/** A vela em pixel: a cera desce, a chama tremula, marcas no castiçal (retângulos, sem brilho borrado). */
function VelaPixel({ vela, t, apagada = false }: { vela: number; t: number; apagada?: boolean }) {
  const cera = Math.max(2, Math.round(vela * 26));
  const topo = 36 - cera;
  const f = Math.floor(t * 7) % 3;
  const fraca = vela < 0.3;
  return (
    <svg viewBox="0 0 12 40" className="h-full w-auto" shapeRendering="crispEdges" aria-hidden>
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

/** Retângulos [cor, x, y, largura, altura] numa grade de 14x14. */
type Px = [string, number, number, number, number];
/**
 * Desenhos próprios das cartas (não mexem nos ícones comuns): o SACO de pano amarrado e o BARRIL de
 * aduelas e aros (sem nada amarelo: não parecem lampião), o FOGO de fogueira (chamas em cima da lenha),
 * a BRASA (carvões em brasa, sem chama), a LANÇA e o GLÁDIO claros (no fundo escuro da carta).
 */
const PROPRIOS: Record<string, Px[]> = {
  saco: [
    ['#8a6a3a', 4, 1, 2, 2],
    ['#8a6a3a', 8, 1, 2, 2],
    ['#c8a06a', 5, 2, 4, 2],
    ['#5a3a1a', 4, 4, 6, 1],
    ['#c8a06a', 3, 5, 8, 1],
    ['#c8a06a', 2, 6, 10, 6],
    ['#e8c890', 3, 6, 2, 4],
    ['#8a6a3a', 9, 7, 2, 5],
    ['#8a6a3a', 3, 12, 8, 1],
    ['#5a3a1a', 7, 5, 1, 2],
  ],
  barril: [
    ['#8a5a2a', 3, 1, 8, 1],
    ['#a86a34', 2, 2, 10, 10],
    ['#8a5a2a', 3, 12, 8, 1],
    ['#c8884a', 4, 2, 1, 10],
    ['#6a4020', 7, 2, 1, 10],
    ['#6a4020', 10, 2, 1, 10],
    ['#9a9aa4', 2, 3, 10, 1],
    ['#9a9aa4', 2, 10, 10, 1],
    ['#d0d0d8', 3, 3, 2, 1],
    ['#d0d0d8', 3, 10, 2, 1],
  ],
  fogo: [
    ['#ff8a2a', 6, 0, 1, 2],
    ['#ff8a2a', 9, 1, 1, 2],
    ['#ff8a2a', 3, 2, 1, 2],
    ['#d83a1a', 3, 4, 8, 6],
    ['#d83a1a', 5, 2, 4, 2],
    ['#ff8a2a', 4, 5, 6, 5],
    ['#ff8a2a', 6, 3, 2, 2],
    ['#ffd060', 5, 7, 4, 3],
    ['#fff6c8', 6, 8, 2, 2],
    ['#6a3a1a', 1, 10, 12, 2],
    ['#8a5a2a', 2, 12, 10, 2],
    ['#4a2810', 4, 10, 1, 2],
    ['#4a2810', 9, 12, 1, 2],
  ],
  brasa: [
    ['#ffb84a', 4, 3, 1, 1],
    ['#ff8a2a', 9, 2, 1, 1],
    ['#ffd060', 7, 5, 1, 1],
    ['#2a1a1a', 2, 9, 10, 4],
    ['#3a2424', 4, 7, 6, 3],
    ['#2a1a1a', 1, 11, 12, 2],
    ['#ff3a1a', 5, 8, 2, 1],
    ['#ff8a2a', 3, 10, 3, 1],
    ['#ffd060', 4, 10, 1, 1],
    ['#ff3a1a', 8, 10, 3, 1],
    ['#ff8a2a', 7, 12, 2, 1],
    ['#ffd060', 8, 9, 1, 1],
    ['#4a3434', 1, 13, 12, 1],
  ],
  lanca: [
    ['#d8b070', 1, 12, 1, 1],
    ['#d8b070', 2, 11, 1, 1],
    ['#d8b070', 3, 10, 1, 1],
    ['#d8b070', 4, 9, 1, 1],
    ['#d8b070', 5, 8, 1, 1],
    ['#d8b070', 6, 7, 1, 1],
    ['#d8b070', 7, 6, 1, 1],
    ['#d8b070', 8, 5, 1, 1],
    ['#8a5a2a', 2, 12, 1, 1],
    ['#8a5a2a', 4, 10, 1, 1],
    ['#8a5a2a', 6, 8, 1, 1],
    ['#c8c8d0', 9, 3, 2, 2],
    ['#c8c8d0', 10, 2, 2, 2],
    ['#ffffff', 12, 1, 1, 1],
    ['#c8962a', 8, 4, 1, 1],
  ],
  gladio: [
    ['#d0d0d8', 6, 0, 2, 9],
    ['#ffffff', 6, 1, 1, 7],
    ['#8a8a94', 7, 1, 1, 8],
    ['#c8962a', 3, 9, 8, 1],
    ['#6a3a1a', 6, 10, 2, 3],
    ['#c8962a', 5, 13, 4, 1],
  ],
  flecha: [
    // a ponta (triângulo de ferro apontando para cima e para a direita)
    ['#e8e8f0', 8, 1, 5, 1],
    ['#c8c8d0', 9, 2, 4, 1],
    ['#c8c8d0', 10, 3, 3, 1],
    ['#c8c8d0', 11, 4, 2, 1],
    ['#c8c8d0', 12, 5, 1, 1],
    ['#ffffff', 12, 1, 1, 1],
    ['#8a8a94', 9, 2, 1, 1],
    ['#8a8a94', 11, 4, 1, 1],
    // a haste
    ['#d8b070', 3, 10, 1, 1],
    ['#d8b070', 4, 9, 1, 1],
    ['#d8b070', 5, 8, 1, 1],
    ['#d8b070', 6, 7, 1, 1],
    ['#d8b070', 7, 6, 1, 1],
    ['#d8b070', 8, 5, 1, 1],
    ['#d8b070', 9, 4, 1, 1],
    ['#8a5a2a', 4, 10, 1, 1],
    ['#8a5a2a', 6, 8, 1, 1],
    ['#8a5a2a', 8, 6, 1, 1],
    // o fim da haste (o encaixe na corda)
    ['#d8b070', 2, 11, 1, 1],
    ['#d8b070', 1, 12, 1, 1],
    // as penas: duas faixas vermelhas, uma de cada lado do fim da haste
    ['#ff5a4a', 1, 9, 1, 1],
    ['#ff5a4a', 2, 8, 1, 1],
    ['#ff5a4a', 3, 7, 1, 1],
    ['#d83a2a', 1, 10, 1, 1],
    ['#d83a2a', 2, 9, 1, 1],
    ['#d83a2a', 3, 8, 1, 1],
    ['#d83a2a', 3, 12, 1, 1],
    ['#d83a2a', 4, 11, 1, 1],
    ['#d83a2a', 5, 10, 1, 1],
    ['#ff5a4a', 4, 12, 1, 1],
    ['#ff5a4a', 5, 11, 1, 1],
    ['#ff5a4a', 6, 10, 1, 1],
  ],
  ave: [
    // um passarinho de perfil, virado para a direita: rabo, asa, olho e bico
    ['#5ab0ff', 8, 2, 3, 1],
    ['#5ab0ff', 7, 3, 5, 3],
    ['#5ab0ff', 3, 5, 6, 1],
    ['#5ab0ff', 2, 6, 9, 2],
    ['#5ab0ff', 3, 8, 7, 1],
    ['#5ab0ff', 4, 9, 5, 1],
    ['#f4e2b4', 7, 6, 4, 2],
    ['#f4e2b4', 5, 8, 4, 1],
    ['#f4e2b4', 6, 9, 2, 1],
    ['#2a6ac0', 3, 6, 4, 1],
    ['#2a6ac0', 2, 7, 4, 1],
    ['#1a4a90', 4, 5, 3, 1],
    ['#2a6ac0', 0, 4, 2, 1],
    ['#2a6ac0', 0, 5, 3, 1],
    ['#2a6ac0', 1, 6, 1, 1],
    ['#140c08', 9, 3, 2, 2],
    ['#ffffff', 10, 3, 1, 1],
    ['#ffb030', 12, 4, 2, 1],
    ['#d87a10', 12, 5, 1, 1],
    ['#ff9a30', 5, 10, 1, 2],
    ['#ff9a30', 8, 10, 1, 2],
    ['#ff9a30', 4, 12, 3, 1],
    ['#ff9a30', 7, 12, 3, 1],
  ],
};

export function IconeCarta({ nome, className = '' }: { nome: string; className?: string }) {
  const px = PROPRIOS[nome];
  if (nome === 'funda' || px)
    return (
      <span className={`inline-block aspect-square ${className}`}>
        {px ? (
          <svg viewBox="0 0 14 14" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
            {px.map(([c, x, y, w, h], k) => (
              <rect key={k} x={x} y={y} width={w} height={h} fill={c} />
            ))}
          </svg>
        ) : (
          <Funda />
        )}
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
          <div className="absolute inset-0 z-[5] flex flex-col gap-2 bg-[#0e0a14]/45 px-2 pb-2 pt-11 sm:px-4 sm:pt-11 lg:gap-4 lg:px-8 lg:pb-6 lg:pt-16">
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
                    <IconeCarta nome={carta.icone} className={`w-11 sm:w-12 lg:w-20 ${virada && !carta.certa ? 'grayscale' : ''}`} />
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
                <p className="font-pixel text-[9px] text-white/80 sm:text-xs">{jogo.causa === 'duas' && nivelDa(jogo.porta) > 0 ? 'Cuidado com a que QUASE serve.' : jogo.causa !== 'vela' ? 'Cada errada derrete a vela.' : 'Não demore: a vela corre mais a cada porta.'}</p>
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
