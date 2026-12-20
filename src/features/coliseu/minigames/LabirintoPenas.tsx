import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  chave,
  estadoDaLuz,
  FALSA_NOVA,
  ladrilhosDaRonda,
  maiorGasto,
  montarAndar,
  novoJogo,
  passo,
  posicaoDaRonda,
  posicaoNoRastro,
  raioDaLuz,
  type Andar,
  type Dir,
  type Gasto,
  type Jogo,
  type TipoPena,
  VELOCIDADE,
} from '@/game/historia/minigames/labirinto';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { Joystick } from '@/ui/Joystick';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { BrilhoPx } from './PixelTreino';

/**
 * O LABIRINTO DAS PENAS (Capítulo 4, catacumbas). Refeito em 03/12/2026: antes era escolher uma
 * figurinha entre 2 a 4 arcos, seis vezes, lendo uma regra escrita. Agora é andar de verdade
 * pelos túneis, de lamparina, e ler as penas pintadas no chão de cada encruzilhada.
 * A lógica fica em game/historia/minigames/labirinto.ts.
 */

const COR_CARVAO = '#15110e';
const COR_VERMELHA = '#b4281c';
const GIRO: Record<Dir, string> = { d: '', e: 'scale(-1 1)', b: 'rotate(90)', c: 'rotate(-90)' };

/** A pena em pixel (16 × 16), apontando para a direita antes de girar. */
export function DesenhoPena({ tipo, dir = 'd', riscada = false }: { tipo: TipoPena; dir?: Dir; riscada?: boolean }) {
  const cor = tipo === 'vermelha' ? COR_VERMELHA : COR_CARVAO;
  const riscos = tipo === 'dois-riscos' ? [6, 10] : [5, 8, 11];
  const g = GIRO[tipo === 'virada' ? dir : dir];
  return (
    <svg viewBox="0 0 16 16" className="block h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      <g transform={g ? `translate(8 8) ${g} translate(-8 -8)` : undefined}>
        {/* a mancha clara onde ela foi pintada */}
        <rect x={0} y={2} width={16} height={12} fill="#9a9282" opacity={0.55} />
        <rect x={1} y={1} width={14} height={14} fill="#9a9282" opacity={0.35} />
        {/* as barbas da pena: risquinhos inclinados para trás, dos dois lados da haste */}
        {[3, 5, 7, 9, 11].map((x, i) => {
          const comp = [3, 3, 3, 2, 1][i]!;
          return Array.from({ length: comp }, (_, k) => (
            <g key={`${x}-${k}`}>
              <rect x={x - k} y={7 - k} width={1} height={1} fill={cor} />
              <rect x={x - k} y={9 + k} width={1} height={1} fill={cor} />
              <rect x={x - k + 1} y={7 - k} width={1} height={1} fill={cor} opacity={0.55} />
              <rect x={x - k + 1} y={9 + k} width={1} height={1} fill={cor} opacity={0.55} />
            </g>
          ));
        })}
        {/* a haste, a pontinha e o cálamo (a parte sem barbas, atrás) */}
        <rect x={0} y={8} width={14} height={1} fill={cor} />
        <rect x={12} y={7} width={2} height={3} fill={cor} />
        <rect x={14} y={8} width={2} height={1} fill={cor} />
        <rect x={0} y={7} width={1} height={3} fill={cor} opacity={0.7} />
        {/* os riscos, em cima */}
        {riscos.map((x) => (
          <rect key={x} x={x} y={1} width={1} height={3} fill={cor} />
        ))}
      </g>
      {riscada && (
        <g opacity={0.9}>
          {Array.from({ length: 12 }, (_, k) => (
            <rect key={`a${k}`} x={2 + k} y={2 + k} width={1} height={1} fill="#e8dcc0" />
          ))}
          {Array.from({ length: 12 }, (_, k) => (
            <rect key={`b${k}`} x={13 - k} y={2 + k} width={1} height={1} fill="#e8dcc0" />
          ))}
        </g>
      )}
    </svg>
  );
}

/** As paredes, o chão, os nichos com ossos, a escada da saída: desenhados uma vez por andar. */
const MapaDoAndar = memo(function MapaDoAndar({ a }: { a: Andar }) {
  const pecas: ReactNode[] = [];
  const h = (x: number, y: number, s = 0) => ((x * 73856093) ^ (y * 19349663) ^ (s * 83492791)) >>> 0;
  for (let y = 0; y < a.altura; y++)
    for (let x = 0; x < a.largura; x++) {
      const k = `${x},${y}`;
      if (a.parede[y]![x]) {
        const chaoEmbaixo = y + 1 < a.altura && !a.parede[y + 1]![x];
        pecas.push(<rect key={k} x={x} y={y} width={1} height={1} fill={h(x, y) % 3 ? '#1b1815' : '#211d19'} />);
        // a face da parede que dá para o corredor (de cima vê-se a pedra da frente)
        if (chaoEmbaixo) {
          pecas.push(<rect key={`${k}f`} x={x} y={y + 0.45} width={1} height={0.55} fill="#3a342d" />);
          pecas.push(<rect key={`${k}fl`} x={x} y={y + 0.45} width={1} height={0.06} fill="#544b40" />);
          pecas.push(<rect key={`${k}fj`} x={x + (h(x, y, 1) % 2 ? 0.45 : 0.2)} y={y + 0.5} width={0.05} height={0.25} fill="#2a2520" />);
          pecas.push(<rect key={`${k}fj2`} x={x} y={y + 0.74} width={1} height={0.04} fill="#2a2520" />);
          // os nichos das catacumbas, com ossos e crânios
          if (h(x, y, 2) % 5 === 0) {
            pecas.push(<rect key={`${k}n`} x={x + 0.18} y={y + 0.52} width={0.64} height={0.32} fill="#0e0c0a" />);
            pecas.push(<rect key={`${k}c`} x={x + 0.4} y={y + 0.62} width={0.2} height={0.16} fill="#cfc4aa" />);
            pecas.push(<rect key={`${k}co`} x={x + 0.44} y={y + 0.67} width={0.04} height={0.04} fill="#0e0c0a" />);
            pecas.push(<rect key={`${k}co2`} x={x + 0.52} y={y + 0.67} width={0.04} height={0.04} fill="#0e0c0a" />);
            pecas.push(<rect key={`${k}o`} x={x + 0.22} y={y + 0.76} width={0.16} height={0.05} fill="#b8ad94" />);
            pecas.push(<rect key={`${k}o2`} x={x + 0.62} y={y + 0.76} width={0.16} height={0.05} fill="#b8ad94" />);
          }
        }
      } else {
        pecas.push(<rect key={k} x={x} y={y} width={1} height={1} fill={(x + y) % 2 ? '#3d3833' : '#38332e'} />);
        pecas.push(<rect key={`${k}j`} x={x} y={y} width={1} height={0.03} fill="#2c2824" />);
        pecas.push(<rect key={`${k}j2`} x={x} y={y} width={0.03} height={1} fill="#2c2824" />);
        const s = h(x, y, 3) % 9;
        if (s === 0) pecas.push(<rect key={`${k}p`} x={x + 0.3} y={y + 0.6} width={0.12} height={0.08} fill="#57504a" />);
        if (s === 1) pecas.push(<rect key={`${k}os`} x={x + 0.55} y={y + 0.3} width={0.22} height={0.05} fill="#a89e88" />);
        if (s === 2) pecas.push(<rect key={`${k}r`} x={x + 0.15} y={y + 0.2} width={0.07} height={0.07} fill="#2a2622" />);
      }
    }
  // a escada que desce para o próximo andar
  const [sx, sy] = a.saida;
  for (let d = 0; d < 4; d++) pecas.push(<rect key={`esc${d}`} x={sx + 0.12 + d * 0.06} y={sy + 0.15 + d * 0.18} width={0.76 - d * 0.12} height={0.16} fill={['#6a6054', '#544c42', '#3c362f', '#221e1a'][d]} />);
  return (
    <svg viewBox={`0 0 ${a.largura} ${a.altura}`} className="absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {pecas}
    </svg>
  );
});

/** Um ratinho de engrenagem (de cima). */
function Rato({ virado = false }: { virado?: boolean }) {
  return (
    <svg viewBox="0 0 12 8" className="block w-full" shapeRendering="crispEdges" style={{ transform: virado ? 'scaleX(-1)' : undefined }} aria-hidden>
      <rect x={0} y={4} width={3} height={1} fill="#5a5048" />
      <rect x={2} y={2} width={7} height={4} fill="#6e6458" />
      <rect x={3} y={1} width={4} height={1} fill="#8a7e6e" />
      <rect x={9} y={3} width={2} height={2} fill="#6e6458" />
      <rect x={11} y={4} width={1} height={1} fill="#4a4038" />
      <rect x={9} y={3} width={1} height={1} fill="#ff2a2a" />
      <rect x={4} y={3} width={2} height={2} fill="#c8962a" />
      <rect x={4} y={6} width={1} height={1} fill="#3a322c" />
      <rect x={7} y={6} width={1} height={1} fill="#3a322c" />
    </svg>
  );
}

const RODA_SEMENTE = () => Math.floor(Math.random() * 100000);

/**
 * A escuridão em pixel: a tela em quadradinhos de meio ladrilho, cada um com 5 tons de escuro
 * conforme a distância da lamparina (e das tochas acesas). Nada de degradê redondo.
 */
function Escuridao({ camX, camY, visL, visA, lado, luzes, vistos }: { camX: number; camY: number; visL: number; visA: number; lado: number; luzes: { x: number; y: number; r: number }[]; vistos?: Set<string> }) {
  const C = 0.5;
  const tons = [0, 0.32, 0.58, 0.8, 0.95];
  const x0 = Math.floor(camX / C) * C;
  const y0 = Math.floor(camY / C) * C;
  const rects: ReactNode[] = [];
  for (let y = y0; y < camY + visA; y += C) {
    let ini = x0;
    let tomIni = -1;
    const fechar = (xf: number) => {
      if (tomIni > 0) rects.push(<rect key={`${ini},${y}`} x={(ini - camX) * lado} y={(y - camY) * lado} width={(xf - ini) * lado + 0.5} height={C * lado + 0.5} fill={`rgba(5,4,3,${tons[tomIni]})`} />);
    };
    for (let x = x0; x < camX + visL + C; x += C) {
      let tom = 4;
      for (const l of luzes) {
        const d = Math.hypot(x + C / 2 - l.x, y + C / 2 - l.y) / l.r;
        const t = d < 0.62 ? 0 : d < 0.78 ? 1 : d < 0.9 ? 2 : d < 1 ? 3 : 4;
        tom = Math.min(tom, t);
      }
      // o que você já viu fica na lembrança: bem fraquinho, mas dá para saber por onde passou
      if (tom === 4 && vistos?.has(`${Math.floor(x + C / 2)},${Math.floor(y + C / 2)}`)) tom = 3;
      if (tom !== tomIni) {
        fechar(x);
        ini = x;
        tomIni = tom;
      }
    }
    fechar(camX + visL + C);
  }
  return (
    <svg className="pointer-events-none absolute inset-0 z-[20] h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {rects}
    </svg>
  );
}

/** O que a derrota mostra: o que mais gastou o óleo. */
const GASTO: Record<Gasto, string> = {
  ratos: 'As penas falsas gastaram o óleo.',
  ronda: 'A lanterna da ronda gastou o óleo.',
  mordida: 'Com a luz fraca, o rato vem morder.',
  tempo: 'Demorou demais. Siga as penas sem parar.',
};
function DicaGasto({ g, tam }: { g: Gasto; tam: number }) {
  const caixa = (no: ReactNode, f = 1, extra = '') => (
    <span className={`block ${extra}`} style={{ width: tam * f }}>
      {no}
    </span>
  );
  return (
    <span className="flex items-end" style={{ gap: tam * 0.3 }} aria-hidden>
      {caixa(<Icone nome="lanterna" className="w-full" />, 0.9, 'opacity-50 grayscale')}
      {g === 'ratos' && (
        <>
          {caixa(<DesenhoPena tipo="vermelha" riscada />, 1.1)}
          {caixa(<Rato />)}
        </>
      )}
      {g === 'ronda' && (
        <>
          {caixa(<Retrato quem="guarda" />)}
          {caixa(<Icone nome="lanterna" className="w-full" />, 0.7)}
        </>
      )}
      {g === 'mordida' && caixa(<Rato />, 1.1)}
      {g === 'tempo' && caixa(<Icone nome="relogio" className="w-full" />)}
    </span>
  );
}

/** O cartão do 2º/3º andar: a ronda vem pelo corredor com a lanterna; o Cassius espera na BOCA do
 *  beco (um passo só: mais fundo, os ratos acordam) até ela passar. No 3º, o rato fareja atrás. */
function CartaoRonda({ rato, tam }: { rato: boolean; tam: number }) {
  // (rodada 10) redesenhado: corredor mais alto, a luz da lanterna em degraus na frente do guarda,
  // a seta grande do caminho dele e os dois do mesmo tamanho (antes: guarda enorme, lanterna mínima)
  return (
    <span className="relative block" style={{ width: tam * 3.2, height: tam * 1.9 }} aria-hidden>
      <svg viewBox="0 0 32 19" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges">
        <rect x={0} y={0} width={32} height={19} fill="#1b1815" />
        {/* o corredor e a boca do beco (para cima) */}
        <rect x={0} y={10} width={32} height={8} fill="#3d3833" />
        <rect x={0} y={10} width={32} height={1} fill="#4d4740" />
        <rect x={9} y={3} width={7} height={7} fill="#3d3833" />
        <rect x={9} y={1} width={7} height={2} fill="#2a2622" />
        {/* a luz da lanterna no corredor, abrindo à frente do guarda (não entra no beco) */}
        <rect x={16} y={11} width={5} height={6} fill="#ffd66e" opacity={0.5} />
        <rect x={11} y={10} width={5} height={8} fill="#ffd66e" opacity={0.36} />
        <rect x={6} y={10} width={5} height={8} fill="#ffd66e" opacity={0.18} />
        {/* o caminho da ronda: seta grande para a esquerda, em cima do corredor */}
        <rect x={20} y={6} width={9} height={2} fill="#f2c14e" />
        <rect x={19} y={4} width={1} height={6} fill="#f2c14e" />
        <rect x={18} y={5} width={1} height={4} fill="#f2c14e" />
        <rect x={17} y={6} width={1} height={2} fill="#f2c14e" />
        {/* os olhos dos ratos lá no fundo do beco */}
        <rect x={11} y={1} width={1} height={1} fill="#ff2a2a" />
        <rect x={13} y={1} width={1} height={1} fill="#ff2a2a" />
      </svg>
      <span className="absolute block" style={{ left: '28.5%', top: '17%', width: tam * 0.5 }}>
        <Retrato quem="cassius" />
      </span>
      <span className="absolute block" style={{ left: '68%', top: '50%', width: tam * 0.5 }}>
        <span className="andar block">
          <Retrato quem="guarda" espelhar />
        </span>
        <span className="absolute block" style={{ left: '-22%', top: '38%', width: '40%' }}>
          <Icone nome="lanterna" className="w-full" />
        </span>
      </span>
      {rato && (
        <>
          {/* o rato vem quando a lamparina enfraquece (a lanterna apagada ao lado dele) */}
          <span className="absolute block" style={{ left: '4%', top: '64%', width: tam * 0.55 }}>
            <Rato />
          </span>
          <span className="absolute block opacity-60 grayscale" style={{ left: '0%', top: '30%', width: tam * 0.3 }}>
            <Icone nome="lanterna" className="w-full" />
          </span>
        </>
      )}
    </span>
  );
}

/** Um pouquinho de óleo caindo (âmbar) e a lamparina com o pedaço que se foi. */
function PerdaOleo({ oleo, q }: { oleo: number; q: number }) {
  return (
    <span className="flex items-center gap-[3px] rounded-sm bg-black/80 px-[3px] py-[2px]" aria-hidden>
      <svg viewBox="0 0 4 6" className="block w-[18%]" shapeRendering="crispEdges">
        <rect x={1} y={0} width={2} height={1} fill="#ffc23a" />
        <rect x={0} y={1} width={4} height={4} fill="#ffc23a" />
        <rect x={1} y={5} width={2} height={1} fill="#c8862a" />
        <rect x={1} y={2} width={1} height={1} fill="#fff0b0" />
      </svg>
      <span className="relative block h-[7px] flex-1 border border-[#c8962a] bg-black sm:h-[10px]">
        <span className="absolute inset-y-0 left-0 block bg-[#ffc23a]" style={{ width: `${oleo}%` }} />
        <span className="absolute inset-y-0 block bg-[#ff3a2a]" style={{ left: `${oleo}%`, width: `${Math.min(q, 100 - oleo)}%` }} />
      </span>
    </span>
  );
}

/** TENTAR DE NOVO: com o foco, mas ignora o clique dos primeiros 400 ms e o soltar da tecla que já
 *  estava presa quando perdeu (o espaço segurado, ao soltar, "clicaria" o botão com foco). */
function BotaoDeNovo({ onClick, rotulo }: { onClick: () => void; rotulo: string }) {
  const t0 = useRef(performance.now());
  const presa = useRef(false);
  return (
    <button
      type="button"
      autoFocus
      onKeyDown={(ev) => (presa.current = ev.repeat)}
      onClick={(ev) => {
        if (performance.now() - t0.current < 400) return;
        if (ev.detail === 0 && presa.current) return;
        onClick();
      }}
      className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent sm:text-[13px]"
    >
      {rotulo}
    </button>
  );
}

export function LabirintoPenas({ lugar, antes, onFim }: { lugar: Lugar; antes?: Fala[]; onFim: () => void }) {
  const [fase, setFase] = useState<'antes' | 'cartao' | 'jogo' | 'descendo' | 'apagou' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'cartao');
  const faseRef = useRef(fase);
  faseRef.current = fase;
  const [numero, setNumero] = useState<1 | 2 | 3>(1);
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo(montarAndar(1, RODA_SEMENTE())));
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  /** os ladrilhos que a lamparina já mostrou neste andar (ficam fraquinhos na lembrança) */
  const vistos = useRef(new Set<string>());
  /** a vitória: de 0 a 1, o Cassius descendo a escada e a luz de tocha lá de baixo subindo */
  const [fimT, setFimT] = useState(0);
  /** um andar novo (o próximo, ou o mesmo de novo com outro desenho): o jogo zera NA HORA */
  const novoAndar = (n: 1 | 2 | 3) => {
    vistos.current = new Set();
    const j = novoJogo(montarAndar(n, RODA_SEMENTE()));
    jogoRef.current = j;
    setJogo(j);
    setNumero(n);
    alvo.current = null;
    setFimT(0);
    setFase('cartao');
  };

  const pausado = usePausado();
  const entrada = useRef({ vx: 0, vy: 0 });
  const teclas = useRef(new Set<string>());
  /** um toque rápido na seta anda um ladrilho: o centro do ladrilho para onde ele vai (e até quando tenta) */
  const alvo = useRef<{ x: number; y: number; ate: number } | null>(null);
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);

  // O tamanho da tela (a câmera mostra uns 9 ladrilhos de largura; em pé, menos).
  const palcoRef = useRef<HTMLDivElement>(null);
  const [tela, setTela] = useState({ w: 800, h: 450 });
  useEffect(() => {
    const el = palcoRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => el.clientWidth > 0 && setTela({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fase]);

  // O teclado: setas ou WASD.
  useEffect(() => {
    const MAPA: Record<string, [number, number]> = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] };
    const atualizar = () => {
      let vx = 0;
      let vy = 0;
      for (const t of teclas.current) {
        vx += MAPA[t]![0];
        vy += MAPA[t]![1];
      }
      entrada.current = { vx, vy };
    };
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o espaço passa a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (!MAPA[k]) return;
      ev.preventDefault();
      // seta no cartão do andar: já começa (e a seta segurada vale)
      if (faseRef.current === 'cartao') setFase('jogo');
      if (ev.repeat && teclas.current.has(k)) return;
      desbloquear();
      alvo.current = null;
      teclas.current.add(k);
      atualizar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (!teclas.current.delete(k)) return;
      atualizar();
      // soltou: termina o passo no centro do próximo ladrilho (um toque = um ladrilho)
      if (teclas.current.size === 0 && MAPA[k]) {
        const j = jogoRef.current;
        const [dx, dy] = MAPA[k]!;
        const livre = (x: number, y: number) => x >= 0 && y >= 0 && x < j.andar.largura && y < j.andar.altura && !j.andar.parede[y]![x];
        const cx = Math.floor(j.x) + 0.5;
        const cy = Math.floor(j.y) + 0.5;
        let x = cx;
        let y = cy;
        if (dx && (j.x - cx) * dx >= -0.02 && livre(Math.floor(cx + dx), Math.floor(cy))) x = cx + dx;
        if (dy && (j.y - cy) * dy >= -0.02 && livre(Math.floor(cx), Math.floor(cy + dy))) y = cy + dy;
        alvo.current = { x, y, ate: j.t + 0.9 };
      }
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  }, []);

  // O relógio do jogo.
  useEffect(() => {
    if (fase !== 'jogo' || pausado) return;
    let id = 0;
    let antes = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - antes) / 1000);
      antes = agora;
      const velho = jogoRef.current;
      let ent = entrada.current;
      const al = alvo.current;
      if (al && Math.hypot(ent.vx, ent.vy) < 0.05) {
        const dx = al.x - velho.x;
        const dy = al.y - velho.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.03 || velho.t > al.ate || velho.empurrao) alvo.current = null;
        else {
          const s = Math.max(0.06, Math.min(1, d / (VELOCIDADE * Math.max(dt, 0.001))));
          ent = { vx: (dx / d) * s, vy: (dy / d) * s };
        }
      }
      const novo = passo(velho, ent, dt);
      {
        const r = raioDaLuz(novo.oleo) * 0.7;
        for (let y = Math.floor(novo.y - r); y <= Math.floor(novo.y + r); y++)
          for (let x = Math.floor(novo.x - r); x <= Math.floor(novo.x + r); x++) if (Math.hypot(x + 0.5 - novo.x, y + 0.5 - novo.y) <= r) vistos.current.add(`${x},${y}`);
      }
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'ratos') tocar('falha');
        if (av.tipo === 'visto') tocar('guarda');
        if (av.tipo === 'mordida') tocar('dano');
        if (av.tipo === 'tocha') tocar('pagina');
      }
      setJogo(novo);
      if (novo.fim === 'saiu') {
        tocar('portao');
        // (rodada 10) um instante descendo a escada antes do cartão do próximo andar
        if (numero < 3) setFase('descendo');
        else {
          tocar('fanfarra');
          setFase('venceu');
        }
        return;
      }
      if (novo.fim === 'apagou') {
        tocar('derrota');
        setFase('apagou');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [fase, pausado, numero]);

  // O cartão do começo de cada andar some sozinho (ou com um toque). A vitória: um instante de festa.
  useEffect(() => {
    if (fase !== 'cartao') return;
    // o 2º e o 3º andar mostram a ronda (e o rato): um pouco mais de tempo para ver
    const id = window.setTimeout(() => setFase('jogo'), numero > 1 ? 4200 : 3000);
    return () => window.clearTimeout(id);
  }, [fase, numero]);
  useEffect(() => {
    if ((fase !== 'venceu' && fase !== 'descendo') || pausado) return;
    let id = 0;
    // entre andares, a descida é curta (1,1 s); no fim, a festa inteira (2,2 s)
    const dura = fase === 'descendo' ? 1100 : 2200;
    const t0 = performance.now() - fimT * dura;
    const quadro = (agora: number) => {
      const f = (agora - t0) / dura;
      setFimT(Math.min(1, f));
      if (f >= 1) {
        if (fase === 'descendo') novoAndar((numero + 1) as 2 | 3);
        else setFase('fim');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [fase, pausado]);

  // A câmera: uns 11 ladrilhos de largura (ou 6,5 de altura, o que couber), presa dentro do mapa
  // (nada de borda preta). No toque, o Cassius fica no meio do espaço à direita do joystick.
  const a = jogo.andar;
  /** o Cassius descendo a escada da saída: entre andares e na vitória */
  const desce = fase === 'venceu' || fase === 'descendo';
  // (rodada 4) no iPad cabe mais labirinto: uns 15 x 8,6 ladrilhos (antes, 11 x 7 e quase tudo escuro)
  const grande = tela.w >= 900 && tela.h >= 520;
  const ladrilho = Math.max(24, tela.h > tela.w ? tela.w / 7 : grande ? Math.min(tela.w / 15, tela.h / 8.6) : Math.min(tela.w / 11.5, tela.h / 6.5));
  const visL = tela.w / ladrilho;
  const visA = tela.h / ladrilho;
  const folgaE = toque && tela.h <= tela.w ? Math.min(visL * 0.3, 172 / ladrilho) : 0;
  // a câmera fica sempre com o Cassius no meio (fora do mapa é pedra escura, como a escuridão)
  const camX = jogo.x - (folgaE + visL) / 2;
  const camY = jogo.y - 0.3 - visA / 2;
  const emTela = (x: number, y: number): CSSProperties => ({ left: `${((x - camX) / visL) * 100}%`, top: `${((y - camY) / visA) * 100}%` });
  const tam = (u: number) => `${(u / visL) * 100}%`;

  // o que ilumina: a lamparina, as tochas acesas, a lanterna das rondas e a luz da patrulha acesa
  const luzesDaCena = [
    { x: jogo.x, y: jogo.y - 0.2, r: raioDaLuz(jogo.oleo) },
    ...a.tochas.filter((t) => !t.usada).map((t) => ({ x: t.x + 0.5, y: t.y + 0.55, r: 1.7 })),
    ...a.rondas.flatMap((rd) => ladrilhosDaRonda(a, rd, jogo.t).map(([x, y]) => ({ x: x + 0.5, y: y + 0.5, r: 1.1 }))),
    ...a.luzes.filter((l) => estadoDaLuz(l, jogo.t) !== 'apagada').map((l) => ({ x: l.x + 0.5, y: l.y + 0.5, r: 2 })),
    // a vitória: a luz de tocha sobe pela escada da saída e clareia o andar
    ...(desce ? [{ x: a.saida[0] + 0.5, y: a.saida[1] + 0.5, r: 1.5 + fimT * (fase === 'venceu' ? 6 : 3) }] : []),
  ];
  const perdaViva = jogo.perda && jogo.t - jogo.perda.t < 1.3 && fase === 'jogo' ? jogo.perda : null;
  const tremor = jogo.avisos.some((av) => (av.tipo === 'ratos' || av.tipo === 'visto' || av.tipo === 'mordida') && jogo.t - av.t < 0.4);
  const ultimoAviso = [...jogo.avisos].reverse().find((av) => av.tipo !== 'saida' && jogo.t - av.t < 1.4);

  const recomecarAndar = () => novoAndar(numero);

  return (
    <div className="flex flex-col gap-2">
      {(fase === 'jogo' || fase === 'descendo') && (
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px] lg:text-sm">SIGA A PENA DE VERDADE · {numero}/3</p>
        {/* o óleo da lamparina */}
        <span className="flex shrink-0 items-center gap-1.5" aria-label={`Óleo da lamparina: ${Math.round(jogo.oleo)}%`}>
          <Icone nome="lanterna" className="w-4 lg:w-6" />
          <span className="relative block h-2 w-16 border border-[#c8962a] bg-black/60 sm:w-24 lg:h-3 lg:w-36">
            <span className="block h-full transition-[width] duration-200" style={{ width: `${jogo.oleo}%`, background: jogo.oleo < 25 ? '#ff5a3a' : '#ffc23a' }} />
            {/* o pedaço de óleo que acabou de ir embora (pisca vermelho) */}
            {perdaViva && <span className="absolute inset-y-0 block bg-[#ff3a2a]" style={{ left: `${jogo.oleo}%`, width: `${Math.min(perdaViva.q, 100 - jogo.oleo)}%` }} />}
          </span>
        </span>
      </div>
      )}
      <Palco lugar={lugar} className={tremor ? 'tremer-forte' : ''}>
        {fase === 'antes' && antes && <Falas falas={antes} onFim={() => setFase('cartao')} />}

        {fase !== 'antes' && fase !== 'fim' && (
          <div ref={palcoRef} className="absolute inset-0 z-[5] overflow-hidden bg-[#1b1815]">
            {/* o andar inteiro, andando com a câmera */}
            <div className="absolute" style={{ left: `${(-camX / visL) * 100}%`, top: `${(-camY / visA) * 100}%`, width: `${(a.largura / visL) * 100}%`, height: `${(a.altura / visA) * 100}%` }}>
              <MapaDoAndar a={a} />
            </div>

            {/* a luz da patrulha: avisa piscando, depois acende os ladrilhos */}
            {a.luzes.map((l, i) => {
              const e = estadoDaLuz(l, jogo.t);
              return (
                <div key={`luz-${i}`}>
                  {e !== 'apagada' &&
                    l.ladrilhos.map(([x, y]) => (
                      <span
                        key={`${x},${y}`}
                        className={`pointer-events-none absolute z-[3] block ${e === 'vindo' ? 'piscar' : ''}`}
                        style={{ ...emTela(x, y), width: tam(1), height: `${(1 / visA) * 100}%`, background: e === 'acesa' ? 'rgba(255,214,110,0.42)' : 'rgba(255,214,110,0.16)' }}
                        aria-hidden
                      />
                    ))}
                  <span className="pointer-events-none absolute z-[8] block" style={{ ...emTela(l.x + 0.5, l.y + 0.5), width: tam(0.7), translate: '-50% -50%', opacity: e === 'apagada' ? 0.25 : 1 }} aria-hidden>
                    <Icone nome="lanterna" className="w-full" />
                  </span>
                </div>
              );
            })}

            {/* as rondas: o guarda andando no caminho, com a lanterna iluminando à frente */}
            {a.rondas.map((rd, k) => {
              const { i, dir } = posicaoDaRonda(rd, jogo.t);
              const i0 = Math.floor(i);
              const p0 = a.caminho[i0]!;
              const p1 = a.caminho[Math.min(a.caminho.length - 1, i0 + 1)]!;
              const f = i - i0;
              const gx = p0[0] + (p1[0] - p0[0]) * f + 0.5;
              const gy = p0[1] + (p1[1] - p0[1]) * f + 0.5;
              const prox = a.caminho[Math.max(0, Math.min(a.caminho.length - 1, Math.round(i) + dir))]!;
              const praEsq = prox[0] < Math.round(gx - 0.5);
              return (
                <div key={`ronda-${k}`}>
                  {ladrilhosDaRonda(a, rd, jogo.t).map(([x, y]) => (
                    <span key={`${x},${y}`} className="pointer-events-none absolute z-[3] block" style={{ ...emTela(x, y), width: tam(1), height: `${(1 / visA) * 100}%`, background: 'rgba(255,214,110,0.4)' }} aria-hidden />
                  ))}
                  <div className="pointer-events-none absolute z-[22]" style={{ ...emTela(gx, gy + 0.32), width: tam(0.8), translate: '-50% -100%' }} aria-hidden>
                    <div className="andar">
                      <Retrato quem="guarda" espelhar={praEsq} />
                    </div>
                    <span className="absolute top-[36%] block w-[36%]" style={{ [praEsq ? 'left' : 'right']: '-16%' } as CSSProperties}>
                      <Icone nome="lanterna" className="w-full" />
                    </span>
                  </div>
                </div>
              );
            })}

            {/* as penas pintadas no chão */}
            {a.penas.map((p) => (
              <span key={chave(p.x, p.y)} className="pointer-events-none absolute z-[4] block" style={{ ...emTela(p.x + 0.08, p.y + 0.08), width: tam(0.84), height: `${(0.84 / visA) * 100}%` }} aria-hidden>
                <DesenhoPena tipo={p.tipo} dir={p.dir} riscada={p.ramo !== undefined && jogo.descobertos.includes(p.ramo)} />
              </span>
            ))}

            {/* os olhos dos ratos, lá no fundo de cada beco (só dos becos já descobertos: antes, os
                olhos entregavam qual túnel é beco sem precisar ler a pena) */}
            {a.fundoDoRamo.map((f, r) => {
              if (!jogo.descobertos.includes(r)) return null;
              let fundo: [number, number] | null = null;
              for (const [k, [rr, d]] of a.ramoDe) if (rr === r && d === f) fundo = k.split(',').map(Number) as [number, number];
              if (!fundo) return null;
              return (
                <span key={`olhos-${r}`} className="olhos-ratos pointer-events-none absolute z-[4] flex justify-center gap-[30%]" style={{ ...emTela(fundo[0] + 0.25, fundo[1] + 0.45), width: tam(0.5) }} aria-hidden>
                  <span className="block aspect-square w-[22%] bg-[#ff2a2a]" />
                  <span className="block aspect-square w-[22%] bg-[#ff2a2a]" />
                </span>
              );
            })}

            {/* as tochas da parede: encoste para encher a lamparina */}
            {a.tochas.map((t) => (
              <span key={`tocha-${t.x},${t.y}`} className="pointer-events-none absolute z-[6] block" style={{ ...emTela(t.x + 0.5, t.y + 0.55), width: tam(0.36), translate: '-50% -50%' }} aria-hidden>
                <svg viewBox="0 0 6 10" className="relative block w-full" shapeRendering="crispEdges">
                  <rect x={2} y={4} width={2} height={6} fill="#5a3a1c" />
                  <rect x={1} y={4} width={4} height={1} fill="#7a7068" />
                  {!t.usada ? (
                    <g className="chama-vela">
                      <rect x={1} y={1} width={4} height={3} fill="#ff8a1a" />
                      <rect x={2} y={0} width={2} height={3} fill="#ffd04a" />
                    </g>
                  ) : (
                    <rect x={2} y={3} width={2} height={1} fill="#3a3028" />
                  )}
                </svg>
              </span>
            ))}

            {/* os ratos saindo do beco atrás de você */}
            {jogo.empurrao?.motivo === 'ratos' &&
              [0, 1, 2].map((k) => {
                const e = jogo.empurrao!;
                const f = Math.min(1, 1 - (e.ate - jogo.t) / 0.9 + k * 0.08);
                const x = e.x + 0.5 + (jogo.x - e.x - 0.5) * f + (k - 1) * 0.22;
                const y = e.y + 0.5 + (jogo.y - e.y - 0.5) * f + (k % 2) * 0.2;
                return (
                  <span key={`rato-${k}`} className="pointer-events-none absolute z-[9] block" style={{ ...emTela(x, y), width: tam(0.5), translate: '-50% -50%' }} aria-hidden>
                    <Rato virado={jogo.x < e.x} />
                  </span>
                );
              })}

            {/* o rato que fareja o seu rastro (3º andar) */}
            {jogo.seguidor?.ativo &&
              (() => {
                const [x, y] = posicaoNoRastro(jogo.rastro, jogo.seguidor.i);
                const [nx] = posicaoNoRastro(jogo.rastro, jogo.seguidor.i + 0.5);
                return (
                  <span className="pointer-events-none absolute z-[9] block" style={{ ...emTela(x, y), width: tam(0.62), translate: '-50% -50%' }} aria-hidden>
                    <Rato virado={nx < x} />
                  </span>
                );
              })()}

            {/* o Cassius de lamparina */}
            <div
              className="pointer-events-none absolute z-[10]"
              style={{
                ...emTela(desce ? jogo.x + (a.saida[0] + 0.5 - jogo.x) * Math.min(1, fimT * 3) : jogo.x, jogo.y + 0.32 + (desce ? Math.max(0, fimT - 0.35) * 0.5 : 0)),
                width: tam(0.95 * (desce ? 1 - Math.max(0, fimT - 0.35) * 0.6 : 1)),
                translate: '-50% -100%',
                opacity: desce ? Math.max(0, 1 - Math.max(0, fimT - 0.55) * 2.4) : 1,
              }}
            >
              <div className={desce || Math.hypot(entrada.current.vx, entrada.current.vy) > 0.1 || alvo.current ? 'andar' : 'respirar'}>
                <Retrato quem="cassius" espelhar={jogo.dir === 'e'} />
              </div>
              {/* a lamparina na mão do Cassius (o óleo que ilumina o caminho) */}
              <span className="pointer-events-none absolute bottom-[26%] block w-[30%]" style={{ [jogo.dir === 'e' ? 'left' : 'right']: '-14%' }} aria-hidden>
                <Icone nome="lanterna" className="w-full" />
              </span>
            </div>
            {/* quanto óleo aquilo custou, na hora (em cima da cabeça) */}
            {perdaViva && (
              <span className="pointer-events-none absolute z-[24] block" style={{ ...emTela(jogo.x, jogo.y - 0.85 - (jogo.t - perdaViva.t) * 0.3), width: tam(1.7), translate: '-50% -100%' }}>
                <PerdaOleo oleo={jogo.oleo} q={perdaViva.q} />
              </span>
            )}

            {/* a escuridão: só a luz da lamparina (e as tochas acesas) deixam ver */}
            <Escuridao camX={camX} camY={camY} visL={visL} visA={visA} lado={ladrilho} luzes={luzesDaCena} vistos={vistos.current} />
            {/* a vitória: a escada da saída acesa por baixo (a luz de tocha do próximo salão) */}
            {desce && (
              <span className="pointer-events-none absolute z-[21] block" style={{ ...emTela(a.saida[0], a.saida[1]), width: tam(1), height: `${(1 / visA) * 100}%`, background: `rgba(255,170,60,${0.25 + fimT * 0.35})` }} aria-hidden />
            )}

            {/* o que aconteceu (curtinho) */}
            {ultimoAviso && fase === 'jogo' && (
              <span className="pointer-events-none absolute left-1/2 top-[24%] z-[30] -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-2 py-1 font-pixel text-[10px] sm:text-xs" style={{ color: ultimoAviso.tipo === 'tocha' ? '#ffd04a' : '#ff6a4a' }}>
                {ultimoAviso.tipo === 'ratos' ? 'RATOS!' : ultimoAviso.tipo === 'visto' ? 'A RONDA VIU!' : ultimoAviso.tipo === 'mordida' ? 'MORDIDA!' : ultimoAviso.tipo === 'tocha' ? '+ ÓLEO' : ''}
              </span>
            )}
            {fase === 'venceu' && (
              <div className="pointer-events-none absolute inset-x-0 top-[12%] z-[40] flex flex-col items-center" aria-live="polite">
                {[
                  [14, 0, 0],
                  [84, 10, 1],
                  [26, 140, 2],
                  [74, 130, 3],
                ].map(([x, y, k]) => (
                  <span key={k} className="surgir absolute block w-[3.5%] min-w-4" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${k! * 120}ms` }}>
                    <BrilhoPx cor={k! % 2 ? '#ffffff' : '#ffb84a'} className="pulos-vitoria w-full" />
                  </span>
                ))}
                <p className="surgir rounded bg-black/75 px-4 py-2 font-pixel text-base text-[#ffd66e] sm:text-2xl" style={{ textShadow: '3px 3px 0 #000' }}>
                  TRÊS ANDARES!
                </p>
              </div>
            )}

            {/* o cartão de cada andar: a pena verdadeira e a falsa nova, lado a lado */}
            {fase === 'cartao' && (
              <div role="button" tabIndex={-1} className="absolute inset-0 z-[40] flex cursor-pointer flex-col items-center justify-center gap-3 bg-[#0a0807]" onPointerDown={() => setFase('jogo')} aria-label="Começar o andar">
                <span className="font-pixel text-sm text-[#f2c14e] sm:text-lg">ANDAR {numero}</span>
                <span className="flex items-end gap-6 sm:gap-10">
                  <span className="flex flex-col items-center gap-2">
                    <span className="block" style={{ width: Math.max(64, tela.h * 0.26) }}>
                      <DesenhoPena tipo="verdadeira" />
                    </span>
                    <span className="block" style={{ width: Math.max(30, tela.h * 0.075) }}>
                      <Icone nome="check" className="w-full" />
                    </span>
                  </span>
                  <span className="flex flex-col items-center gap-2">
                    <span className="block" style={{ width: Math.max(64, tela.h * 0.26) }}>
                      <DesenhoPena tipo={FALSA_NOVA[numero]} dir={FALSA_NOVA[numero] === 'virada' ? 'e' : 'd'} />
                    </span>
                    <span className="block" style={{ width: Math.max(30, tela.h * 0.075) }}>
                      <Icone nome="proibido" className="w-full" />
                    </span>
                  </span>
                  {/* o perigo novo do andar, desenhado: a ronda de lanterna (2º) e o rato que fareja (3º) */}
                  {numero > 1 && (
                    <span className="flex flex-col items-center gap-2 border-l-2 border-[#3a2a1a] pl-6 sm:pl-10">
                      <CartaoRonda rato={numero === 3} tam={Math.max(40, tela.h * 0.17)} />
                      <span className="block" style={{ width: Math.max(30, tela.h * 0.075) }}>
                        <Icone nome="aviso" className="w-full" />
                      </span>
                    </span>
                  )}
                </span>
              </div>
            )}

            {fase === 'apagou' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[3cqh] bg-[#0a0807] p-3 text-center" style={{ containerType: 'size' }}>
                <p className="font-pixel text-sm text-[#ff5a5a] sm:text-xl">A LAMPARINA APAGOU</p>
                <DicaGasto g={maiorGasto(jogo)} tam={Math.max(40, tela.h * 0.17)} />
                <p className="max-w-md font-pixel text-[9px] leading-relaxed text-white/85 sm:text-[13px]">{GASTO[maiorGasto(jogo)]}</p>
                <BotaoDeNovo onClick={recomecarAndar} rotulo={`TENTAR O ANDAR ${numero} DE NOVO`} />
              </div>
            )}
          </div>
        )}

        {fase === 'fim' && (
          <Falas
            falas={[
              { quem: 'cassius', texto: 'Três andares para baixo. E a lamparina ainda acesa.' },
              { quem: 'cassius', texto: 'Ali na frente... vozes. E luz de tocha.' },
            ]}
            onFim={onFim}
          />
        )}
      </Palco>
      {toque && fase === 'jogo' && (
        <div className="flex">
          <Joystick
            tamanho="7.5rem"
            onMover={(x, y) => {
              entrada.current = { vx: x, vy: y };
              alvo.current = null;
            }}
          />
        </div>
      )}
      {!toque && <p className="text-center text-[10px] text-muted">Teclado: setas ou WASD para andar.</p>}
    </div>
  );
}
