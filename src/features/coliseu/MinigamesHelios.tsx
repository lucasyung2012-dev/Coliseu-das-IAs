import { useEffect, useState, type ReactNode } from 'react';
import Icone from '@/ui/pixel/Icones';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from './Cenas';
import { Retrato } from './Cenarios';

/**
 * Os minigames do Helios (docs/HISTORIA.md, seção 5.3), todos de luz e de céu:
 * - TELESCÓPIO (Cap. 1): achar no céu a constelação igual ao desenho do mapa;
 * - SALTOS (Cap. 2): segurar para carregar o pulo e soltar na força certa para cada vão;
 * - ESPELHOS (Ludus, Aqueduto, Eclipse): girar os espelhos para a luz do sol chegar no alvo;
 * - MAPA DO CÉU (Ludus): achar as estrelas que formam o desenho, sem tocar nas falsas;
 * - ENIGMAS (Cap. 5): as adivinhas da Sibila, com tempo.
 */

type Fase = 'antes' | 'jogo' | 'ok' | 'perdeu';

function Vidas({ n, max }: { n: number; max: number; icone?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5 font-pixel text-[10px] sm:text-xs" aria-label={`${n} chances`}>
      {Array.from({ length: max }, (_, k) => (
        <span key={k} className={k < n ? '' : 'opacity-25'}>
          <Icone nome="coracao" className="inline-block w-[1.1em] align-middle" />
        </span>
      ))}
    </span>
  );
}

function Perdeu({ titulo, dica, onDeNovo }: { titulo: string; dica: string; onDeNovo: () => void }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/80 p-3 text-center">
      <p className="font-pixel text-sm text-[#ff5a5a] sm:text-base">{titulo}</p>
      <p className="max-w-sm text-sm text-white/80">{dica}</p>
      <button type="button" autoFocus onClick={onDeNovo} className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent">
        ↻ TENTAR DE NOVO
      </button>
    </div>
  );
}


interface Base {
  lugar: Lugar;
  antes?: Fala[];
  depois: Fala[];
  onFim: () => void;
}

function Cabecalho({ children, vidas }: { children: ReactNode; vidas?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]">{children}</p>
      {vidas}
    </div>
  );
}

// ---------- TELESCÓPIO ----------
export type Ponto = [number, number];
const CONSTELACOES: { nome: string; pontos: Ponto[] }[] = [
  { nome: 'A COROA', pontos: [[0, 0.6], [0.25, 0.2], [0.5, 0.5], [0.75, 0.2], [1, 0.6]] },
  { nome: 'O ESCORPIÃO', pontos: [[0, 0.1], [0.2, 0.3], [0.35, 0.55], [0.55, 0.75], [0.75, 0.85], [0.95, 0.6]] },
  { nome: 'A LIRA', pontos: [[0.5, 0], [0.25, 0.4], [0.75, 0.4], [0.3, 0.95], [0.7, 0.95]] },
  { nome: 'A FLECHA', pontos: [[0, 0.5], [0.4, 0.5], [0.8, 0.5], [0.6, 0.25], [0.6, 0.75]] },
  { nome: 'O CISNE', pontos: [[0.5, 0], [0.5, 0.45], [0.5, 1], [0.05, 0.4], [0.95, 0.4]] },
  { nome: 'A BALANÇA', pontos: [[0.5, 0], [0.1, 0.5], [0.9, 0.5], [0.1, 0.9], [0.9, 0.9]] },
];

function Desenho({ pontos, tam = 1, linhas = true, cor = '#ffe08a' }: { pontos: Ponto[]; tam?: number; linhas?: boolean; cor?: string }) {
  return (
    <svg viewBox="-10 -10 120 120" className="h-full w-full overflow-visible" aria-hidden>
      {linhas && <polyline points={pontos.map(([x, y]) => `${x * 100},${y * 100}`).join(' ')} fill="none" stroke={cor} strokeOpacity={0.5} strokeWidth={2} />}
      {pontos.map(([x, y], k) => (
        <circle key={k} cx={x * 100} cy={y * 100} r={6 * tam} fill={cor} />
      ))}
    </svg>
  );
}

// ---------- MAPA DO CÉU ----------
const RODADAS_MAPA = 3;

export function MinigameMapaCeu({ lugar, antes, depois, onFim }: Base) {
  const [fase, setFase] = useState<Fase>(antes?.length ? 'antes' : 'jogo');
  const [rodada, setRodada] = useState(0);
  const [c, setC] = useState(0);
  const [falsas, setFalsas] = useState<Ponto[]>([]);
  const [achadas, setAchadas] = useState<number[]>([]);
  const [vidas, setVidas] = useState(3);
  // A constelação fica num quadrado no meio do céu.
  const caixa = { x: 22, y: 12, w: 56, h: 56 };
  const nova = (r: number) => {
    setC((r * 2 + 1) % CONSTELACOES.length);
    setFalsas(Array.from({ length: 5 + r * 2 }, () => [Math.random(), Math.random()] as Ponto));
    setAchadas([]);
  };
  useEffect(() => {
    if (fase === 'jogo') nova(rodada);
  }, [fase, rodada]);
  const pts = CONSTELACOES[c]!.pontos;

  const tocarVerdadeira = (k: number) => {
    if (fase !== 'jogo' || achadas.includes(k)) return;
    desbloquear();
    tocar('pergunta');
    const a = [...achadas, k];
    setAchadas(a);
    if (a.length === pts.length) {
      tocar('reflexo');
      window.setTimeout(() => {
        if (rodada + 1 >= RODADAS_MAPA) {
          tocar('fanfarra');
          setFase('ok');
        } else setRodada((r) => r + 1);
      }, 700);
    }
  };
  const tocarFalsa = () => {
    if (fase !== 'jogo') return;
    tocar('falha');
    if (vidas <= 1) setFase('perdeu');
    else setVidas((v) => v - 1);
  };

  return (
    <div className="flex flex-col gap-2">
      <Cabecalho vidas={<Vidas n={vidas} max={3} icone="" />}>
        O MAPA DO CÉU: toque só nas estrelas que formam {CONSTELACOES[c]!.nome} (o desenho apagado). {Math.min(rodada + 1, RODADAS_MAPA)}/{RODADAS_MAPA}
      </Cabecalho>
      <Palco lugar={lugar}>
        <div className="absolute inset-0 z-[5] bg-[#05061e]/80" aria-hidden />
        {fase === 'jogo' && (
          <>
            <div className="pointer-events-none absolute z-10 opacity-60" style={{ left: `${caixa.x}%`, top: `${caixa.y}%`, width: `${caixa.w}%`, height: `${caixa.h}%` }}>
              <Desenho pontos={pts} tam={0.01} cor="#9fe8ff" />
            </div>
            {falsas.map(([x, y], k) => (
              <button
                key={`f${rodada}-${k}`}
                type="button"
                onPointerDown={(ev) => {
                  ev.preventDefault();
                  tocarFalsa();
                }}
                className="absolute z-10 -translate-x-1/2 -translate-y-1/2 p-2 text-base sm:text-2xl"
                style={{ left: `${6 + x * 88}%`, top: `${6 + y * 70}%` }}
                aria-label="Estrela"
              >
                ✦
              </button>
            ))}
            {pts.map(([x, y], k) => (
              <button
                key={`v${rodada}-${k}`}
                type="button"
                onPointerDown={(ev) => {
                  ev.preventDefault();
                  tocarVerdadeira(k);
                }}
                className="absolute z-10 -translate-x-1/2 -translate-y-1/2 p-2 text-base sm:text-2xl"
                style={{
                  left: `${caixa.x + x * caixa.w}%`,
                  top: `${caixa.y + y * caixa.h}%`,
                  color: achadas.includes(k) ? '#ffe08a' : '#ffffff',
                  filter: achadas.includes(k) ? 'drop-shadow(0 0 8px #ffe08a)' : undefined,
                }}
                aria-label="Estrela"
              >
                ✦
              </button>
            ))}
          </>
        )}
        <div className="absolute bottom-[12%] left-[10%] z-10 w-[12%] -translate-x-1/2" aria-hidden>
          <Retrato quem="helios" />
        </div>
        {fase === 'antes' && antes && <Falas falas={antes} onFim={() => setFase('jogo')} />}
        {fase === 'perdeu' && (
          <Perdeu
            titulo="O MAPA ERROU O CÉU"
            dica="O desenho apagado mostra onde ficam as estrelas certas. As outras são de mentira."
            onDeNovo={() => {
              setVidas(3);
              setRodada(0);
              setFase('jogo');
              nova(0);
            }}
          />
        )}
        {fase === 'ok' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}

