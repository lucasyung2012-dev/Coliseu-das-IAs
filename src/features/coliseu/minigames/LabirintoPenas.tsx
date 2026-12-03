import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  chave,
  estadoDaLuz,
  FALSA_NOVA,
  montarAndar,
  novoJogo,
  passo,
  posicaoNoRastro,
  raioDaLuz,
  type Andar,
  type Dir,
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

export function LabirintoPenas({ lugar, antes, onFim }: { lugar: Lugar; antes?: Fala[]; onFim: () => void }) {
  const [fase, setFase] = useState<'antes' | 'cartao' | 'jogo' | 'apagou' | 'fim'>(antes?.length ? 'antes' : 'cartao');
  const [numero, setNumero] = useState<1 | 2 | 3>(1);
  const [semente, setSemente] = useState(RODA_SEMENTE);
  const andar = useMemo(() => montarAndar(numero, semente), [numero, semente]);
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo(andar));
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  useEffect(() => setJogo(novoJogo(andar)), [andar]);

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
      if (ev.repeat) return;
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
        if (d < 0.03 || velho.t > al.ate || velho.ratos) alvo.current = null;
        else {
          const s = Math.max(0.06, Math.min(1, d / (VELOCIDADE * Math.max(dt, 0.001))));
          ent = { vx: (dx / d) * s, vy: (dy / d) * s };
        }
      }
      const novo = passo(velho, ent, dt);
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
        if (numero < 3) {
          setNumero((n) => (n + 1) as 2 | 3);
          setSemente(RODA_SEMENTE());
          setFase('cartao');
        } else {
          tocar('fanfarra');
          setFase('fim');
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

  // O cartão do começo de cada andar some sozinho (ou com um toque).
  useEffect(() => {
    if (fase !== 'cartao') return;
    const id = window.setTimeout(() => setFase('jogo'), 3200);
    return () => window.clearTimeout(id);
  }, [fase, numero]);

  // A câmera: uns 11 ladrilhos de largura (ou 6,5 de altura, o que couber), presa dentro do mapa
  // (nada de borda preta). No toque, o Cassius fica no meio do espaço à direita do joystick.
  const a = jogo.andar;
  const ladrilho = Math.max(24, tela.h > tela.w ? tela.w / 7 : Math.min(tela.w / 11.5, tela.h / 6.5));
  const visL = tela.w / ladrilho;
  const visA = tela.h / ladrilho;
  const folgaE = toque && tela.h <= tela.w ? Math.min(visL * 0.3, 172 / ladrilho) : 0;
  const prender = (c: number, min: number, max: number) => (max < min ? (min + max) / 2 : Math.max(min, Math.min(max, c)));
  const camX = prender(jogo.x - (folgaE + visL) / 2, -folgaE, a.largura - visL);
  const camY = prender(jogo.y - 0.3 - visA / 2, -0.55, a.altura - visA); // um respiro em cima, embaixo do placar
  const emTela = (x: number, y: number): CSSProperties => ({ left: `${((x - camX) / visL) * 100}%`, top: `${((y - camY) / visA) * 100}%` });
  const tam = (u: number) => `${(u / visL) * 100}%`;

  const raio = raioDaLuz(jogo.oleo) * ladrilho;
  const px = (jogo.x - camX) * ladrilho;
  const py = (jogo.y - 0.2 - camY) * ladrilho;
  const tremor = jogo.avisos.some((av) => (av.tipo === 'ratos' || av.tipo === 'visto' || av.tipo === 'mordida') && jogo.t - av.t < 0.4);
  const ultimoAviso = [...jogo.avisos].reverse().find((av) => av.tipo !== 'saida' && jogo.t - av.t < 1.4);

  const recomecarAndar = () => {
    setSemente(RODA_SEMENTE());
    setFase('cartao');
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">ANDAR {numero}/3</p>
        {/* o óleo da lamparina */}
        <span className="flex shrink-0 items-center gap-1.5" aria-label={`Óleo da lamparina: ${Math.round(jogo.oleo)}%`}>
          <Icone nome="lanterna" className="w-4" />
          <span className="block h-2 w-16 border border-[#c8962a] bg-black/60 sm:w-24">
            <span className="block h-full transition-[width] duration-200" style={{ width: `${jogo.oleo}%`, background: jogo.oleo < 25 ? '#ff5a3a' : '#ffc23a' }} />
          </span>
        </span>
      </div>
      <Palco lugar={lugar} className={tremor ? 'tremer-forte' : ''}>
        {fase === 'antes' && antes && <Falas falas={antes} onFim={() => setFase('cartao')} />}

        {fase !== 'antes' && fase !== 'fim' && (
          <div ref={palcoRef} className="absolute inset-0 z-[5] overflow-hidden bg-[#0a0807]">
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

            {/* as penas pintadas no chão */}
            {a.penas.map((p) => (
              <span key={chave(p.x, p.y)} className="pointer-events-none absolute z-[4] block" style={{ ...emTela(p.x + 0.08, p.y + 0.08), width: tam(0.84), height: `${(0.84 / visA) * 100}%` }} aria-hidden>
                <DesenhoPena tipo={p.tipo} dir={p.dir} riscada={p.ramo !== undefined && jogo.descobertos.includes(p.ramo)} />
              </span>
            ))}

            {/* os olhos dos ratos, lá no fundo de cada beco */}
            {a.fundoDoRamo.map((f, r) => {
              let fundo: [number, number] | null = null;
              for (const [k, [rr, d]] of a.ramoDe) if (rr === r && d === f) fundo = k.split(',').map(Number) as [number, number];
              if (!fundo) return null;
              return (
                <span key={`olhos-${r}`} className="olhos-ratos pointer-events-none absolute z-[4] flex justify-center gap-[30%]" style={{ ...emTela(fundo[0] + 0.25, fundo[1] + 0.45), width: tam(0.5) }} aria-hidden>
                  <span className="block aspect-square w-[22%] rounded-full bg-[#ff2a2a] shadow-[0_0_6px_#ff2a2a]" />
                  <span className="block aspect-square w-[22%] rounded-full bg-[#ff2a2a] shadow-[0_0_6px_#ff2a2a]" />
                </span>
              );
            })}

            {/* as tochas da parede: encoste para encher a lamparina */}
            {a.tochas.map((t) => (
              <span key={`tocha-${t.x},${t.y}`} className="pointer-events-none absolute z-[6] block" style={{ ...emTela(t.x + 0.5, t.y + 0.55), width: tam(0.36), translate: '-50% -50%' }} aria-hidden>
                {!t.usada && <span className="absolute -inset-[180%] rounded-full bg-[radial-gradient(circle,#ffb03a66,transparent_65%)]" />}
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
            {jogo.ratos && jogo.ratos.ramo >= 0 &&
              [0, 1, 2].map((k) => {
                const f = Math.min(1, 1 - (jogo.ratos!.ate - jogo.t) / 0.9 + k * 0.08);
                const x = jogo.ratos!.x + 0.5 + (jogo.x - jogo.ratos!.x - 0.5) * f + (k - 1) * 0.22;
                const y = jogo.ratos!.y + 0.5 + (jogo.y - jogo.ratos!.y - 0.5) * f + (k % 2) * 0.2;
                return (
                  <span key={`rato-${k}`} className="pointer-events-none absolute z-[9] block" style={{ ...emTela(x, y), width: tam(0.5), translate: '-50% -50%' }} aria-hidden>
                    <Rato virado={jogo.x < jogo.ratos!.x} />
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
            <div className="pointer-events-none absolute z-[10]" style={{ ...emTela(jogo.x, jogo.y + 0.32), width: tam(0.95), translate: '-50% -100%' }}>
              <div className={Math.hypot(entrada.current.vx, entrada.current.vy) > 0.1 || alvo.current ? 'andar' : 'respirar'}>
                <Retrato quem="cassius" espelhar={jogo.dir === 'e'} />
              </div>
            </div>

            {/* a escuridão: só a luz da lamparina (e as tochas acesas) deixam ver */}
            <div
              className="pointer-events-none absolute inset-0 z-[20]"
              style={{ background: `radial-gradient(circle ${raio}px at ${px}px ${py}px, transparent 0, transparent 55%, rgba(6,4,3,0.82) 85%, rgba(4,3,2,0.97) 100%)` }}
              aria-hidden
            />
            {a.tochas
              .filter((t) => !t.usada)
              .map((t) => (
                <span key={`brilho-${t.x},${t.y}`} className="pointer-events-none absolute z-[21] block" style={{ ...emTela(t.x + 0.5, t.y + 0.55), width: tam(0.4), translate: '-50% -50%' }} aria-hidden>
                  <span className="chama-vela absolute left-1/2 top-1/2 block aspect-square w-[260%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#ffd04a_0,#ff9a2a88_18%,#ff8a1a22_45%,transparent_70%)]" />
                </span>
              ))}

            {/* o que aconteceu (curtinho) */}
            {ultimoAviso && (
              <span className="pointer-events-none absolute left-1/2 top-[30%] z-[30] -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-2 py-1 font-pixel text-[9px] sm:text-xs" style={{ color: ultimoAviso.tipo === 'tocha' ? '#ffd04a' : '#ff6a4a' }}>
                {ultimoAviso.tipo === 'ratos' ? 'PENA FALSA! RATOS!' : ultimoAviso.tipo === 'visto' ? 'A PATRULHA VIU!' : ultimoAviso.tipo === 'mordida' ? 'O RATO TE ALCANÇOU!' : ultimoAviso.tipo === 'tocha' ? '+ ÓLEO' : ''}
              </span>
            )}

            {/* o cartão de cada andar: a pena verdadeira e a falsa nova, lado a lado */}
            {fase === 'cartao' && (
              <button type="button" autoFocus className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85" onClick={() => setFase('jogo')} aria-label="Começar o andar">
                <span className="font-pixel text-sm text-[#f2c14e] sm:text-lg">ANDAR {numero}</span>
                <span className="flex items-end gap-6 sm:gap-10">
                  <span className="flex flex-col items-center gap-1">
                    <span className="block w-20 sm:w-28">
                      <DesenhoPena tipo="verdadeira" />
                    </span>
                    <span className="font-pixel text-[9px] text-[#7ae07a] sm:text-[11px]">SIGA</span>
                  </span>
                  <span className="flex flex-col items-center gap-1">
                    <span className="block w-20 sm:w-28">
                      <DesenhoPena tipo={FALSA_NOVA[numero]} dir={FALSA_NOVA[numero] === 'virada' ? 'e' : 'd'} />
                    </span>
                    <span className="font-pixel text-[9px] text-[#ff6a4a] sm:text-[11px]">FALSA</span>
                  </span>
                </span>
                {numero > 1 && (
                  <span className="max-w-xs text-center text-xs text-white/70">
                    {numero === 2 ? 'Cuidado com a luz da patrulha nas encruzilhadas.' : 'Um rato fareja o seu rastro. Não fique parado.'}
                  </span>
                )}
              </button>
            )}

            {fase === 'apagou' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/90 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff5a5a]">A LAMPARINA APAGOU</p>
                <button type="button" autoFocus onClick={recomecarAndar} className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent">
                  TENTAR O ANDAR {numero} DE NOVO
                </button>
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
