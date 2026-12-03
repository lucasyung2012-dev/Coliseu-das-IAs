import { useEffect, useRef, useState, type ReactNode } from 'react';
import Icone from '@/ui/pixel/Icones';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from './Cenas';
import { Retrato } from './Cenarios';

/**
 * Os minigames dos capítulos 4 a 6 do Octavius (docs/HISTORIA.md, seção 5.2):
 * - PERSEGUIÇÃO (Cap. 4): a Guarda corre atrás; cada obstáculo pede a ação certa
 *   (muro: PULAR, carroça: DESLIZAR, toldo: ESCALAR);
 * - CANHÕES (Cap. 5): a mira balança sozinha; atire adiantado (a bala demora) e
 *   ABAIXE quando o navio inimigo disparar;
 * - ESTRELAS (Cap. 5): o Helios mostra as estrelas da rota; toque nelas na mesma ordem
 *   antes de as nuvens cobrirem;
 * - BARCOS (Cap. 6): na arena inundada, pule de barco em barco quando o barco de cima
 *   estiver bem na sua frente.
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

function useTique(ligado: boolean, ms: number, fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!ligado) return;
    const id = window.setInterval(() => ref.current(), ms);
    return () => window.clearInterval(id);
  }, [ligado, ms]);
}

function Botao({ children, onApertar, disabled, cor = '#f2c14e' }: { children: ReactNode; onApertar: () => void; disabled?: boolean; cor?: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(ev) => {
        ev.preventDefault();
        desbloquear();
        onApertar();
      }}
      className="pixel-box select-none py-4 font-pixel text-[10px] active:translate-y-0.5 disabled:opacity-40 sm:text-xs"
      style={{ color: cor, boxShadow: `0 0 0 2px ${cor}` }}
    >
      {children}
    </button>
  );
}

interface Base {
  lugar: Lugar;
  antes?: Fala[];
  depois: Fala[];
  onFim: () => void;
}

// ---------- CANHÕES ----------
const ACERTOS_CANHAO = 5;
const VOO_BALA = 700;

export function MinigameCanhoes({ lugar, antes, depois, onFim }: Base) {
  const [fase, setFase] = useState<Fase>(antes?.length ? 'antes' : 'jogo');
  const [t, setT] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [casco, setCasco] = useState(3);
  const [balas, setBalas] = useState<{ id: number; x: number; chega: number }[]>([]);
  const [explosao, setExplosao] = useState<{ x: number; ate: number; acertou: boolean } | null>(null);
  const [ataque, setAtaque] = useState<number | null>(null);
  const [abaixado, setAbaixado] = useState(0);
  const seq = useRef(0);
  const proximoAtaque = useRef(0);

  // O navio inimigo anda de um lado para o outro; a mira balança mais rápido.
  const navio = 50 + Math.sin(t * 0.018) * 32;
  const mira = 50 + Math.sin(t * 0.045 + 1) * 40;

  const comecar = () => {
    setAcertos(0);
    setCasco(3);
    setBalas([]);
    setAtaque(null);
    proximoAtaque.current = Date.now() + 3500;
    setFase('jogo');
  };
  useEffect(() => {
    if (fase === 'jogo') proximoAtaque.current = Date.now() + 3500;
  }, [fase]);

  useTique(fase === 'jogo', 30, () => {
    const agora = Date.now();
    setT((x) => x + 1);
    // Balas chegando.
    for (const b of balas) {
      if (agora >= b.chega) {
        const acertou = Math.abs(b.x - navio) < 8;
        setBalas((bs) => bs.filter((y) => y.id !== b.id));
        setExplosao({ x: b.x, ate: agora + 400, acertou });
        if (acertou) {
          tocar('catapulta');
          if (acertos + 1 >= ACERTOS_CANHAO) {
            tocar('fanfarra');
            setFase('ok');
            return;
          }
          setAcertos((a) => a + 1);
        } else tocar('onda');
      }
    }
    // O navio inimigo atira: ABAIXE em 1,1 s.
    if (ataque === null && agora >= proximoAtaque.current) {
      setAtaque(agora + 1100);
      tocar('contra');
    }
    if (ataque !== null && agora >= ataque) {
      setAtaque(null);
      proximoAtaque.current = agora + 3000 + Math.random() * 2000;
      if (agora > abaixado) {
        tocar('dano');
        if (casco <= 1) {
          setFase('perdeu');
          return;
        }
        setCasco((c) => c - 1);
      } else tocar('escudoMetal');
    }
  });

  const atirar = () => {
    if (fase !== 'jogo' || balas.length >= 2) return;
    tocar('pesada');
    seq.current += 1;
    setBalas((b) => [...b, { id: seq.current, x: mira, chega: Date.now() + VOO_BALA }]);
  };
  const abaixar = () => {
    if (fase !== 'jogo') return;
    setAbaixado(Date.now() + 700);
  };

  const ex = explosao && Date.now() < explosao.ate ? explosao : null;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          CANHÕES: atire um pouco ANTES do navio chegar na mira (a bala demora). Acertos {acertos}/{ACERTOS_CANHAO}
        </p>
        <Vidas n={casco} max={3} icone="" />
      </div>
      <Palco lugar={lugar} className={ataque !== null ? 'tremer' : ''}>
        {fase === 'jogo' && (
          <>
            <span className="absolute top-[34%] z-10 -translate-x-1/2 text-3xl sm:text-5xl" style={{ left: `${navio}%` }} aria-hidden>
              <Icone nome="navio" className="inline-block w-[100%] align-middle" />
            </span>
            <span className="absolute top-[30%] z-20 block w-[8%] -translate-x-1/2" style={{ left: `${mira}%`, filter: 'drop-shadow(0 0 4px #ff3a3a)' }} aria-hidden>
              <Icone nome="alvo" className="w-full" />
            </span>
            {/* o mar batendo e o nosso canhão, que dá coice e solta fumaça a cada tiro */}
            <div className="chuva-forte pointer-events-none absolute inset-x-0 bottom-[22%] z-[9] h-[10%] opacity-40" aria-hidden />
            <div key={balas.length} className="coice-canhao pointer-events-none absolute bottom-[14%] left-[32%] z-[11] h-[6%] w-[12%] rounded-r-full border-2 border-black bg-[linear-gradient(180deg,#5a5a64,#2a2a34)]" aria-hidden>
              {balas.length > 0 && <span className="fumaca-tiro absolute -right-[30%] top-1/2 block h-[160%] w-[50%] -translate-y-1/2 rounded-full bg-[#d8d8e0]/70" />}
            </div>
            {balas.map((b) => (
              <span key={b.id} className="absolute z-20 h-2 w-2 -translate-x-1/2 rounded-full bg-black shadow-[0_0_4px_#fff]" style={{ left: `${b.x}%`, top: `${70 - (1 - Math.max(0, b.chega - Date.now()) / VOO_BALA) * 32}%` }} />
            ))}
            {ex && (
              <span className="absolute top-[32%] z-20 -translate-x-1/2 text-3xl sm:text-5xl" style={{ left: `${ex.x}%` }} aria-hidden>
                <Icone nome={ex.acertou ? 'explosao' : 'respingo'} className="inline-block w-[1em]" />
              </span>
            )}
            {ataque !== null && (
              <span className="piscar absolute left-1/2 top-[12%] z-30 -translate-x-1/2 whitespace-nowrap border-2 border-black bg-[#ff3a3a] px-2 py-1 font-pixel text-[9px] text-black sm:text-sm">
                ELES VÃO ATIRAR: ABAIXE!
              </span>
            )}
          </>
        )}
        <div className="absolute bottom-[12%] left-[20%] z-10 w-[14%] -translate-x-1/2" aria-hidden style={{ scale: Date.now() < abaixado ? '1 0.6' : undefined, transformOrigin: 'bottom' }}>
          <Retrato quem="octavius" />
        </div>
        {fase === 'antes' && antes && <Falas falas={antes} onFim={() => setFase('jogo')} />}
        {fase === 'perdeu' && <Perdeu titulo="O NAVIO AFUNDOU" dica="A bala demora um pouco: atire ANTES do navio chegar na mira. E quando aparecer o aviso vermelho, ABAIXE logo." onDeNovo={comecar} />}
        {fase === 'ok' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      <div className="grid grid-cols-2 gap-2">
        <Botao disabled={fase !== 'jogo'} onApertar={atirar}>
          FOGO!
        </Botao>
        <Botao disabled={fase !== 'jogo'} onApertar={abaixar} cor="#ff5a5a">
          ABAIXAR
        </Botao>
      </div>
    </div>
  );
}

