import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import { DEIXOU_MAX, FASES, TROCA, VIDAS, altura, novoJogo, passo, proximoTum, veiaEco, veias, type Jogo, type Quem } from '@/game/historia/minigames/comporta';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { gradeGladiador } from '@/ui/pixel/sprites';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { BotaoSegurar } from './Controles';
import { DerrotaTreino, SpriteG, VitoriaTreino, gladiadorSemArma, paletaDe } from './PixelTreino';

/**
 * A COMPORTA DO TUM (novo em 03/12/2026). No fundo do hipogeu, o coração de pedra bate; as veias da
 * parede enchem de luz antes de cada TUM de verdade (cada luz na sua velocidade: o TUM é quando ela
 * chega no coração). O Octavius puxa a alavanca da catraca da comporta em cada TUM (toque), e não no
 * eco das pedras do lado (que tem a sua veia falsa). A água no chão (e as quatro gotas em cima da
 * comporta) mostram os TUM perdidos. O Cassius e o Helios olham (e torcem).
 * Lógica em game/historia/minigames/comporta.ts.
 * (Rodada 3, 20/12/2026) A alavanca a três: a luz de cada TUM tem a cor de um herói e só ele puxa.
 * Os três botões de retrato (ou 1, 2, 3) escolhem quem vai na alavanca; os outros dois esperam no canto.
 *
 * Um <svg> só, em pixels de arte: altura 180, largura acompanhando a tela. O chão (e a base da
 * comporta) fica acima da faixa do botão de toque.
 */
const VH = 180;
const CHAO = 132;
const OCT = gladiadorSemArma('chatgpt');
const CAS = gradeGladiador('claude');
const HEL = gradeGladiador('gemini');
const PAL_OCT = paletaDe('chatgpt');
const PAL_CAS = paletaDe('claude');
const PAL_HEL = paletaDe('gemini');
/** Os três, na ordem do jogo (0 Cassius, 1 Octavius, 2 Helios): sem arma na alavanca, com arma esperando. */
const LIVRE = [gladiadorSemArma('claude'), OCT, gladiadorSemArma('gemini')];
const ARMADO = [CAS, gradeGladiador('chatgpt'), HEL];
const PALS = [PAL_CAS, PAL_OCT, PAL_HEL];
const NOMES = ['Cassius', 'Octavius', 'Helios'] as const;
const QUEM_FALA = ['cassius', 'octavius', 'helios'] as const;
/** A cor de cada um na luz das veias (acesa e apagada). */
const COR = ['#ff9a3a', '#3ae0a0', '#6ab8ff'];
const COR_ESCURA = ['#5a2a10', '#0e4a34', '#1a3a6a'];
/** O eco é roxo: não é a cor de ninguém. */
const ECO = '#b07aff';

/** A proporção da caixa do jogo (ref de callback: a caixa só aparece no jogo). */
function useTamanho() {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [ar, setAr] = useState(1.8);
  useEffect(() => {
    if (!el) return;
    const medir = () => el.clientHeight > 0 && setAr(el.clientWidth / el.clientHeight);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, ar] as const;
}

// o coração de pedra (em grade de pixel): K contorno, P pedra, p sombra, R racha (acende), r racha apagada
const CORACAO = [
  '....KKKKK.....KKKKK....',
  '..KKPPPPPKK.KKPPPPPKK..',
  '.KPPPPPPPPPKPPPPPPPPPK.',
  'KPPPpPPPPPPPPPPPPpPPPPK',
  'KPPPPPRRPPPPPPPPRPPPPPK',
  'KPPPPPPRRPPPPPPRRPPPPPK',
  'KPPPPPPPRRPPPPRRPPPPPPK',
  'KPPPPPPPPRRRRRRPPPPPPPK',
  '.KPPPPPPPPPRRPPPPPPPPK.',
  '..KPPPPPPPPRPPPPPPPPK..',
  '...KPPPPPPPRRPPPPPPK...',
  '....KPPPPPPPRPPPPPK....',
  '.....KPPPPPPRPPPPK.....',
  '......KPPPPPRPPPK......',
  '.......KPPPPPPPK.......',
  '........KPPPPPK........',
  '.........KPPPK.........',
  '..........KPK..........',
  '...........K...........',
];

/** As veias da parede: caminhos em degraus (de fora até o coração). Cada uma é uma lista de pontos. */
function caminhosVeias(cx: number, cy: number, W: number): [number, number][][] {
  const passos = (pts: [number, number][]) => {
    const out: [number, number][] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i]!;
      const [x1, y1] = pts[i + 1]!;
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2;
      for (let k = 0; k < n; k++) out.push([Math.round((x0 + ((x1 - x0) * k) / n) / 2) * 2, Math.round((y0 + ((y1 - y0) * k) / n) / 2) * 2]);
    }
    return out;
  };
  return [
    passos([[4, 30], [cx - 60, 36], [cx - 34, 50], [cx - 14, cy]]),
    passos([[4, 110], [cx - 70, 100], [cx - 40, 80], [cx - 10, cy + 10]]),
    passos([[W - 4, 26], [cx + 70, 30], [cx + 40, 46], [cx + 14, cy]]),
    passos([[cx + 4, 0], [cx + 10, 14], [cx, cy - 18]]),
    passos([[W - 4, 96], [cx + 80, 92], [cx + 44, 76], [cx + 10, cy + 10]]),
  ];
}

/** As veias falsas: uma de cada lado, de baixo até a pedra do eco (a luz corre nelas antes do eco). */
function caminhosEco(cx: number): [number, number][][] {
  const passos = (pts: [number, number][]) => {
    const out: [number, number][] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i]!;
      const [x1, y1] = pts[i + 1]!;
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2;
      for (let k = 0; k < n; k++) out.push([Math.round((x0 + ((x1 - x0) * k) / n) / 2) * 2, Math.round((y0 + ((y1 - y0) * k) / n) / 2) * 2]);
    }
    return out;
  };
  return [passos([[cx - 30, CHAO - 2], [cx - 30, 96], [cx - 54, 84], [cx - 54, 72]]), passos([[cx + 30, CHAO - 2], [cx + 30, 96], [cx + 54, 84], [cx + 54, 72]])];
}

/** Uma linha de pixels quadrados do ponto (x, y) no ângulo a, de d0 até d1. */
function linhaPx(x: number, y: number, a: number, d0: number, d1: number, lado: number, cor: string, chave: string) {
  const out: ReactNode[] = [];
  for (let d = d0; d <= d1; d += 1.5) out.push(<rect key={`${chave}${d}`} x={Math.round(x + Math.cos(a) * d - lado / 2)} y={Math.round(y + Math.sin(a) * d - lado / 2)} width={lado} height={lado} fill={cor} />);
  return out;
}

/**
 * A alavanca da catraca, num bloco de pedra: em pé (inclinada para a direita) esperando; no puxão
 * desce para a esquerda (para o Octavius) e volta. Escapou: treme vermelha. Atrasada: desce pela metade.
 */
function Alavanca({ x, y, puxou, escapou, tarde, t }: { x: number; y: number; puxou: number; escapou: number; tarde: number; t: number }) {
  const solta = escapou < 0.6;
  const tremor = solta ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0;
  // o ângulo: em pé -70 graus; puxada -165 graus
  const ida = (k: number) => (k < 0.12 ? k / 0.12 : k < 0.45 ? 1 - (k - 0.12) / 0.33 : 0);
  const f = Math.max(ida(puxou), ida(tarde) * 0.45);
  const a = ((-70 - f * 95) * Math.PI) / 180;
  const ax = x + tremor;
  const cabo = solta ? '#c83a2a' : '#8a6a42';
  return (
    <g>
      {/* o bloco de pedra com a fenda */}
      <rect x={x - 10} y={y} width={20} height={CHAO - y} fill="#3e3640" />
      <rect x={x - 10} y={y} width={20} height={2} fill="#5a4e54" />
      <rect x={x + 8} y={y} width={2} height={CHAO - y} fill="#221c26" />
      <rect x={x - 6} y={y + 6} width={12} height={2} fill="#221c26" />
      {/* o braço e o punho */}
      {linhaPx(ax, y, a, 0, 28, 4, '#2a1a10', 'c')}
      {linhaPx(ax, y, a, 0, 28, 3, cabo, 'b')}
      {linhaPx(ax, y, a, 2, 28, 1, solta ? '#ff8a6a' : '#c8a070', 'l')}
      <rect x={Math.round(ax + Math.cos(a) * 31) - 4} y={Math.round(y + Math.sin(a) * 31) - 4} width={8} height={8} fill="#2a1a10" />
      <rect x={Math.round(ax + Math.cos(a) * 31) - 3} y={Math.round(y + Math.sin(a) * 31) - 3} width={6} height={6} fill={solta ? '#ff5a3a' : '#d84a2a'} />
      <rect x={Math.round(ax + Math.cos(a) * 31) - 2} y={Math.round(y + Math.sin(a) * 31) - 2} width={3} height={1} fill={solta ? '#ffb0a0' : '#ff9a6a'} />
      {/* o eixo */}
      <rect x={ax - 3} y={y - 3} width={6} height={6} fill="#2a2228" />
      <rect x={ax - 1} y={y - 1} width={2} height={2} fill="#c8a868" />
    </g>
  );
}

/** O desenho da alavanca no botão de toque (em pixel). */
function IconeAlavanca({ puxada }: { puxada: boolean }) {
  return (
    <svg viewBox="0 0 14 14" className="w-6" shapeRendering="crispEdges" aria-hidden>
      <rect x={3} y={10} width={8} height={4} fill="currentColor" opacity={0.6} />
      {(puxada ? [[6, 9], [5, 8], [4, 7], [3, 6], [2, 5]] : [[7, 9], [8, 8], [8, 7], [9, 6], [9, 5]]).map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={2} height={2} fill="currentColor" />
      ))}
      <rect x={puxada ? 0 : 8} y={puxada ? 2 : 1} width={4} height={4} fill="currentColor" />
    </svg>
  );
}

/** Uma pedra do eco: um bloco esculpido com uma espiral; no eco, acende azul e solta ondinhas para fora. */
function PedraEco({ x, eco, lado }: { x: number; eco: number; lado: 1 | -1 }) {
  const aceso = eco < 0.3;
  const f = aceso ? 1 - eco / 0.3 : 0;
  const y = 26;
  return (
    <g>
      <rect x={x - 9} y={y} width={18} height={44} fill="#0e0a10" />
      <rect x={x - 8} y={y + 1} width={16} height={42} fill={aceso ? '#4a3a7a' : '#3a3240'} />
      <rect x={x - 8} y={y + 1} width={16} height={2} fill={aceso ? '#c8a0ff' : '#55495c'} />
      <rect x={x - 8} y={y + 41} width={16} height={2} fill="#221c26" />
      {/* a espiral entalhada */}
      {[[-4, 10, 8, 2], [2, 10, 2, 10], [-4, 18, 8, 2], [-4, 14, 2, 6], [-1, 14, 3, 2], [-4, 26, 8, 2], [-4, 26, 2, 8], [-4, 32, 8, 2]].map(([dx, dy, w, h], k) => (
        <rect key={k} x={x + dx!} y={y + dy!} width={w} height={h} fill={aceso ? '#e8d8ff' : '#251e2a'} />
      ))}
      {/* as ondas do eco saindo para o lado de fora */}
      {aceso &&
        [0, 1, 2].map((k) => {
          const d = 12 + (1 - f) * 22 + k * 6;
          return <rect key={k} x={x + lado * d - 1} y={y + 8 + k * 10} width={2} height={10 - k * 2} fill="#c8a0ff" opacity={f} />;
        })}
    </g>
  );
}

/** O hipogeu atrás de tudo: vigas, correntes penduradas, canos vermelhos, tochas, jaulas e a água no chão. */
function Hipogeu({ W, t, gateX, cx }: { W: number; t: number; gateX: number; cx: number }) {
  const out: ReactNode[] = [];
  // os canos vermelhos (como no resto do hipogeu), atrás das pedras
  out.push(<rect key="cano1" x={0} y={18} width={W} height={3} fill="#5a1414" />, <rect key="cano1b" x={0} y={18} width={W} height={1} fill="#8a2a22" />);
  out.push(<rect key="cano2" x={0} y={84} width={cx - 70} height={2} fill="#4a1212" />);
  for (let x = 30; x < W; x += 64) out.push(<rect key={`ab${x}`} x={x} y={16} width={4} height={7} fill="#2a1a18" />);
  // a viga de madeira em cima e os postes
  out.push(<rect key="viga" x={0} y={0} width={W} height={8} fill="#3a2414" />, <rect key="vigab" x={0} y={7} width={W} height={1} fill="#1a0e08" />);
  for (let x = 6; x < W; x += 24) out.push(<rect key={`vl${x}`} x={x} y={2} width={10} height={1} fill="#5a3a20" />);
  // correntes penduradas (longe do coração e da comporta)
  for (const cxh of [cx - 100, Math.round(cx + 80)]) {
    if (cxh < 6 || cxh > gateX - 20 || Math.abs(cxh - cx) < 70) continue;
    for (let y = 8; y < 54; y += 5) out.push(<rect key={`ch${cxh}-${y}`} x={cxh} y={y} width={2} height={3} fill="#6a6a78" />);
    out.push(<rect key={`gancho${cxh}`} x={cxh - 2} y={54} width={2} height={4} fill="#8a8a98" />, <rect key={`gancho2${cxh}`} x={cxh - 2} y={58} width={5} height={2} fill="#8a8a98" />);
  }
  // as tochas: perto da comporta e na parede da esquerda (a chama pisca)
  // uma coluna de pedra entre a pedra do eco e a comporta (atrás do Octavius)
  const colX = Math.round((cx + 64 + gateX - 22) / 2);
  out.push(
    <g key="coluna">
      <rect x={colX - 7} y={8} width={14} height={CHAO - 8} fill="#2e2830" />
      <rect x={colX - 7} y={8} width={2} height={CHAO - 8} fill="#3e3640" />
      <rect x={colX + 5} y={8} width={2} height={CHAO - 8} fill="#1e1a22" />
      <rect x={colX - 9} y={8} width={18} height={5} fill="#3e3640" />
      <rect x={colX - 9} y={CHAO - 6} width={18} height={6} fill="#3e3640" />
      {[30, 60, 90, 120].map((y) => (
        <rect key={y} x={colX - 7} y={y} width={14} height={1} fill="#1e1a22" />
      ))}
    </g>,
  );
  // as engrenagens na viga (giram devagar)
  for (const [gx, k] of [[Math.round(cx + 26), 0], [gateX + 22, 1]] as const) {
    const fase = Math.floor(t * 2 + k) % 2;
    out.push(
      <g key={`eng${k}`}>
        <rect x={gx - 6} y={1} width={12} height={12} fill="#6a4a22" />
        {(fase ? [[-2, -8, 4, 3], [-2, 5, 4, 3], [-8, -2, 3, 4], [5, -2, 3, 4]] : [[-7, -7, 3, 3], [4, -7, 3, 3], [-7, 4, 3, 3], [4, 4, 3, 3]]).map(([dx, dy, w, h], q) => (
          <rect key={q} x={gx + dx!} y={7 + dy!} width={w} height={h} fill="#6a4a22" />
        ))}
        <rect x={gx - 2} y={5} width={4} height={4} fill="#2a1a10" />
      </g>,
    );
  }
  for (const [tx, k] of [[gateX - 14, 0], [cx - 82, 1]] as const) {
    if (tx < 6) continue;
    const ch = Math.floor(t * 9 + k * 3) % 3;
    out.push(
      <g key={`tocha${k}`}>
        <rect x={tx - 10} y={38} width={20} height={20} fill="#2a1e1a" opacity={0.35} />
        <rect x={tx - 1} y={46} width={3} height={10} fill="#4a3020" />
        <rect x={tx - 2} y={44} width={5} height={2} fill="#6a4a2a" />
        <rect x={tx - 2} y={39} width={5} height={5} fill="#ff7a2a" />
        <rect x={tx - 1 + (ch === 1 ? 1 : 0)} y={36 + (ch === 2 ? 1 : 0)} width={3} height={4} fill="#ffd060" />
        <rect x={tx} y={35} width={1} height={1} fill="#fff0b0" />
      </g>,
    );
  }
  // uma jaula enferrujada no canto (atrás do Cassius e do Helios)
  const jx = 2;
  out.push(<rect key="jaula" x={jx} y={96} width={18} height={2} fill="#5a4a3a" />);
  for (let k = 0; k < 4; k++) out.push(<rect key={`jb${k}`} x={jx + 1 + k * 5} y={98} width={1} height={46} fill="#4a4040" />);
  // musgo e gotas na parede
  for (let k = 0; k < Math.floor(W / 30); k++) {
    const x = 8 + k * 30 + ((k * 13) % 11);
    out.push(<rect key={`mg${k}`} x={x} y={CHAO - 3 - (k % 3)} width={6} height={3 + (k % 3)} fill="#2a3a24" />);
  }
  const gota = (t * 0.8) % 1;
  out.push(<rect key="gota" x={Math.round(W * 0.3)} y={22 + Math.round(gota * (CHAO - 26))} width={1} height={2} fill="#8ac8f0" opacity={0.7} />);
  return <g>{out}</g>;
}

export function ComportaTum({ lugar, antes, depois, onFim }: { lugar: Lugar; heroi?: Falante; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const puxar = useRef(false);
  const trocar = useRef<Quem | null>(null);
  const causa = useRef<'escapou' | 'enchente' | 'errado'>('escapou');
  const pausado = usePausado();
  const [caixa, ar] = useTamanho();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      const q = ({ '1': 0, z: 0, '2': 1, x: 1, '3': 2, c: 2 } as Record<string, Quem>)[k];
      if (!ev.repeat && q !== undefined) {
        ev.preventDefault();
        trocar.current = q;
        return;
      }
      if (ev.repeat || ![' ', 'arrowdown', 'arrowup', 's', 'j'].includes(k)) return;
      ev.preventDefault();
      desbloquear();
      puxar.current = true;
    };
    window.addEventListener('keydown', baixo);
    return () => window.removeEventListener('keydown', baixo);
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    let perdeuEm = 0;
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      if (perdeuEm) {
        const extra = (agora - perdeuEm) / 1000;
        setJogo({ ...jogoRef.current, t: jogoRef.current.t + extra });
        if (extra > 0.8) {
          setEtapa('perdeu');
          return;
        }
        id = requestAnimationFrame(quadro);
        return;
      }
      const velho = jogoRef.current;
      const novo = passo(velho, puxar.current, dt, trocar.current);
      puxar.current = false;
      trocar.current = null;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'tum') tocar('tambor');
        if (av.tipo === 'eco') tocar('remo');
        if (av.tipo === 'puxou') tocar('martelo');
        if (av.tipo === 'tarde') tocar('finta');
        if (av.tipo === 'deixou') tocar('cansado');
        if (av.tipo === 'fase') tocar('portao');
        if (av.tipo === 'trocou') tocar('passos');
        if (av.tipo === 'errado') {
          tocar('quebra');
          causa.current = 'errado';
        }
        if (av.tipo === 'escapou') {
          tocar('quebra');
          causa.current = 'escapou';
        }
        if (av.tipo === 'enchente') {
          tocar('onda');
          causa.current = 'enchente';
        }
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
        perdeuEm = agora;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const j = jogo;
  const W = Math.round(VH * ar);
  const v = veias(j);
  const prox = proximoTum(j);
  const q = prox?.quem ?? j.naAlavanca;
  const chegando = Math.max(0, j.trocaAte - j.t) / TROCA; // 1 quando acabou de trocar, 0 quando chegou
  const idade = (tipo: string) => {
    const a = [...j.avisos].reverse().find((x) => x.tipo === tipo);
    return a ? j.t - a.t : 99;
  };
  const tum = idade('tum');
  const eco = idade('eco');
  const puxou = idade('puxou');
  const escapou = Math.min(idade('escapou'), idade('errado'));
  const tarde = idade('tarde');
  const deixouIdade = idade('deixou');
  const enchente = idade('enchente');
  const ve = veiaEco(j);
  const subindoFase = j.t < j.pausaAte && j.fase > 0;
  const h = altura(j);
  const fimJogo = etapa === 'venceu';
  const morreu = etapa === 'perdeu';

  // onde fica cada coisa (o iPad é mais estreito: tudo se aperta um pouco)
  const cx = Math.round(W * 0.4);
  const cy = 54;
  const gateX = W - 64;
  const alavX = gateX - 30;
  const octX = alavX - 36;
  const pulsa = tum < 0.25 ? 1 - tum / 0.25 : 0;
  const esc = 2 + pulsa * 0.35 + (v.luz > 0.6 ? (v.luz - 0.6) * 0.3 : 0);
  const tremor = v.treme && !v.apagada ? (Math.floor(j.t * 24) % 2 ? 1 : -1) : 0;
  const corRacha = v.apagada ? '#3a3a40' : pulsa > 0 ? '#fff0a0' : v.treme ? (Math.floor(j.t * 10) % 2 ? '#ff2a2a' : '#5a1010') : v.luz > 0.05 ? COR[q]! : COR_ESCURA[q]!;
  const palCor = { K: '#140c10', P: v.apagada ? '#3a3a42' : pulsa > 0 ? '#9a4a3a' : '#6a3a34', p: '#4a2a26', R: corRacha };
  const solta = escapou < 0.6;
  const caminhos = caminhosVeias(cx, cy, W);
  const falsas = caminhosEco(cx);
  // a água no chão: sobe um tanto a cada TUM perdido (some com um puxão certo)
  const agua = morreu ? 0 : j.deixou;
  const gateTopo = 58;
  const gateAlto = CHAO - gateTopo;
  const abre = Math.round(h * (gateAlto - 10));

  const tocarTela = (ev: React.PointerEvent) => {
    if (etapa !== 'jogo') return;
    ev.preventDefault();
    desbloquear();
    puxar.current = true;
  };

  return (
    <div className="flex flex-col gap-2">
      {etapa !== 'antes' && etapa !== 'fim' && (
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px] lg:text-xs">
          PUXE NO TUM COM QUEM TEM A COR · {Math.min(j.fase + 1, FASES.length)}/{FASES.length}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
          {Array.from({ length: VIDAS }, (_, k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 lg:w-5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      )}
      <Palco lugar={lugar} className={escapou < 0.25 || enchente < 0.3 ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || morreu || fimJogo) && (
          <div ref={caixa} className="absolute inset-0 z-[5] touch-none overflow-hidden bg-black" style={{ containerType: 'size' }} onPointerDown={tocarTela}>
            <svg viewBox={`0 0 ${W} ${VH}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden>
              {/* a parede da câmara: blocos de pedra escura */}
              <rect x={0} y={0} width={W} height={VH} fill="#16121a" />
              {Array.from({ length: Math.ceil(CHAO / 14) }, (_, r) =>
                Array.from({ length: Math.ceil(W / 24) + 1 }, (_, c) => (
                  <rect key={`${r}-${c}`} x={c * 24 - (r % 2) * 12} y={r * 14} width={23} height={13} fill={(r * 7 + c * 3) % 5 === 0 ? '#221c26' : '#1c1820'} />
                )),
              )}
              <Hipogeu W={W} t={j.t} gateX={gateX} cx={cx} />
              {/* as pedras do eco, uma de cada lado do coração: acendem azul no eco (e o eco sai delas) */}
              {[cx - 54, cx + 54].map((px, i) => (
                <PedraEco key={i} x={px} eco={eco} lado={i ? 1 : -1} />
              ))}
              {/* as veias falsas: a luz corre até a pedra do eco (não até o coração) */}
              {falsas.map((cam, i) => {
                const acesas = ve.lado === i ? Math.round(cam.length * ve.luz) : 0;
                return cam.map(([px, py], k) => {
                  const cabeca = acesas > 0 && k >= acesas - 3 && k < acesas;
                  return <rect key={`f${i}-${k}`} x={px} y={py} width={2} height={2} fill={cabeca ? '#f0e0ff' : k < acesas ? ECO : '#2a1a3a'} />;
                });
              })}
              {/* as veias: a luz corre de fora para dentro e o TUM é quando ela chega no coração */}
              {caminhos.map((cam, i) => {
                const acesas = v.apagada ? 0 : Math.round(cam.length * v.luz);
                return cam.map(([px, py], k) => {
                  const acesa = pulsa > 0 || k < acesas;
                  const cabeca = !v.apagada && pulsa === 0 && acesas > 0 && k >= acesas - 3 && k < acesas;
                  const cor = v.apagada
                    ? '#2e2e34'
                    : cabeca
                      ? v.parada ? (Math.floor(j.t * 12) % 2 ? '#ff2a2a' : '#ffffff') : '#fff0b0'
                      : acesa ? (v.treme ? (Math.floor(j.t * 10 + k) % 2 ? '#ff3a2a' : '#7a1a10') : pulsa > 0 ? '#ffd07a' : COR[q]!) : COR_ESCURA[q]!;
                  return <rect key={`${i}-${k}`} x={px} y={py} width={2} height={2} fill={cor} />;
                });
              })}
              {/* o coração de pedra (pulsa no TUM, treme antes do tropeço, fica cinza quando vai faltar) */}
              <g transform={`translate(${cx + tremor - (CORACAO[0]!.length * esc) / 2} ${cy - (CORACAO.length * esc) / 2})`}>
                <SpriteG grade={CORACAO} paleta={palCor} x={0} y={0} escala={esc} />
              </g>
              {/* o anel de luz do TUM */}
              {pulsa > 0 &&
                Array.from({ length: 16 }, (_, k) => {
                  const a = (k / 16) * Math.PI * 2;
                  const d = 26 + (1 - pulsa) * 30;
                  return <rect key={k} x={Math.round(cx + Math.cos(a) * d * 1.3)} y={Math.round(cy + Math.sin(a) * d)} width={3} height={3} fill="#ffb04a" opacity={pulsa} />;
                })}
              {/* o chão */}
              <rect x={0} y={CHAO} width={W} height={VH - CHAO} fill="#2a2228" />
              <rect x={0} y={CHAO} width={W} height={2} fill="#4a3e44" />
              {Array.from({ length: Math.ceil(W / 18) }, (_, k) => (
                <rect key={k} x={k * 18 + (k % 3) * 3} y={CHAO + 6 + (k % 2) * 6} width={6} height={1} fill="#1a1418" />
              ))}
              {/* a comporta: o arco de pedra, a água atrás e a grade de ferro subindo */}
              <rect x={gateX - 8} y={gateTopo - 12} width={60} height={gateAlto + 12} fill="#3a3238" />
              <rect x={gateX - 8} y={gateTopo - 12} width={60} height={3} fill="#5a4e54" />
              <rect x={gateX} y={gateTopo} width={44} height={gateAlto} fill="#0a1a3a" />
              {/* a água do outro lado, aparecendo por baixo da grade conforme ela sobe */}
              {abre > 0 && (
                <g>
                  <rect x={gateX} y={CHAO - abre} width={44} height={abre} fill="#2a6a9a" />
                  {Array.from({ length: 6 }, (_, k) => (
                    <rect key={k} x={gateX + 2 + k * 7} y={CHAO - abre + ((j.t * 40 + k * 9) % Math.max(4, abre))} width={4} height={1} fill="#8ac8f0" />
                  ))}
                  {/* a água escorrendo pelo chão */}
                  <rect x={gateX - 20 - abre * 0.6} y={CHAO} width={64 + abre * 0.6} height={3} fill="#2a6a9a" opacity={0.8} />
                </g>
              )}
              <g transform={`translate(0 ${-abre})`}>
                <rect x={gateX} y={gateTopo} width={44} height={gateAlto - 2} fill="#4a4a54" />
                {Array.from({ length: 6 }, (_, k) => (
                  <rect key={k} x={gateX + 3 + k * 7} y={gateTopo} width={3} height={gateAlto - 2} fill="#6a6a78" />
                ))}
                {[10, 40, 70].map((yy) => (
                  <rect key={yy} x={gateX} y={gateTopo + yy} width={44} height={3} fill="#2a2a32" />
                ))}
                <rect x={gateX} y={gateTopo + gateAlto - 4} width={44} height={2} fill="#8a8a98" />
              </g>
              {/* a parede em cima da comporta: a grade sobe e some dentro dela */}
              <rect x={gateX - 8} y={8} width={60} height={gateTopo - 8} fill="#2a2228" />
              {[0, 1, 2, 3].map((r) =>
                [0, 1, 2].map((c) => <rect key={`l${r}-${c}`} x={gateX - 8 + c * 20 + (r % 2) * 10 - 5} y={10 + r * 12} width={18} height={10} fill={(r + c) % 2 ? '#3a3238' : '#342c32'} />),
              )}
              <rect x={gateX - 8} y={gateTopo - 4} width={60} height={4} fill="#5a4e54" />
              <rect x={gateX + 16} y={gateTopo - 10} width={12} height={8} fill="#6a5e64" />
              {/* o medidor da comporta: os quatro quartos (marcas) e quanto já subiu */}
              <rect x={gateX + 48} y={gateTopo} width={6} height={gateAlto} fill="#0a0a10" />
              <rect x={gateX + 49} y={CHAO - Math.round(h * gateAlto)} width={4} height={Math.round(h * gateAlto)} fill="#4a9ad8" />
              {[1, 2, 3, 4].map((k) => (
                <rect key={k} x={gateX + 46} y={CHAO - Math.round((k / 4) * gateAlto)} width={10} height={1} fill={h >= k / 4 - 0.001 ? '#9fe8a0' : '#f2c14e'} />
              ))}
              {/* a catraca: os dentes no batente da comporta e a lingueta (vermelha quando escapa) */}
              {Array.from({ length: 9 }, (_, k) => (
                <rect key={`dente${k}`} x={gateX - 6} y={gateTopo + 4 + k * 8 - (abre % 8)} width={4} height={3} fill="#8a8a98" />
              ))}
              <rect x={gateX - 12} y={gateTopo + 2} width={8} height={4} fill={solta ? '#ff4a3a' : puxou < 0.15 ? '#fff0b0' : '#c8a868'} transform={solta ? `rotate(-30 ${gateX - 12} ${gateTopo + 4})` : undefined} />
              {/* as quatro gotas em cima da comporta: os TUM perdidos (a quarta é a água passando por cima) */}
              {Array.from({ length: DEIXOU_MAX }, (_, k) => {
                const cheia = k < agua;
                const pisca = k === agua - 1 && deixouIdade < 0.5 && Math.floor(deixouIdade * 12) % 2 === 0;
                const gx = gateX + 1 + k * 11;
                const borda = k === DEIXOU_MAX - 1 ? '#ff5a4a' : cheia ? '#8ac8f0' : '#4a4652';
                return (
                  <g key={`gota${k}`}>
                    <rect x={gx + 3} y={gateTopo - 30} width={2} height={2} fill={borda} />
                    <rect x={gx + 2} y={gateTopo - 28} width={4} height={2} fill={borda} />
                    <rect x={gx + 1} y={gateTopo - 26} width={6} height={5} fill={borda} />
                    <rect x={gx + 2} y={gateTopo - 21} width={4} height={1} fill={borda} />
                    <rect x={gx + 2} y={gateTopo - 26} width={4} height={4} fill={pisca ? '#ffffff' : cheia ? '#3a98e8' : '#141218'} />
                  </g>
                );
              })}
              {/* a água no chão, subindo a cada TUM perdido (e o respingo na hora) */}
              {agua > 0 && (
                <g>
                  <rect x={0} y={CHAO - agua * 4} width={W} height={agua * 4 + 2} fill="#2a6a9a" opacity={0.55} />
                  {Array.from({ length: Math.ceil(W / 22) }, (_, k) => (
                    <rect key={`ag${k}`} x={k * 22 + Math.round((j.t * 14 + k * 5) % 12)} y={CHAO - agua * 4} width={6} height={1} fill="#8ac8f0" opacity={0.8} />
                  ))}
                </g>
              )}
              {deixouIdade < 0.5 &&
                Array.from({ length: 6 }, (_, k) => (
                  <rect key={`resp${k}`} x={gateX + 4 + k * 7} y={CHAO - 6 - Math.round(Math.sin((deixouIdade / 0.5) * Math.PI) * (8 + (k % 3) * 5))} width={3} height={3} fill="#8ac8f0" />
                ))}
              {/* o cabo de ferro da alavanca até a lingueta da catraca */}
              {Array.from({ length: 7 }, (_, k) => (
                <rect key={`cabo${k}`} x={alavX + 6 + k * 4} y={CHAO - 22 - Math.round(k * ((CHAO - 22 - gateTopo - 6) / 6))} width={2} height={3} fill="#8a8a98" />
              ))}
              {/* a alavanca */}
              <Alavanca x={alavX} y={CHAO - 20} puxou={puxou} escapou={escapou} tarde={tarde} t={j.t} />
              {solta &&
                Array.from({ length: 8 }, (_, k) => {
                  const a = (k / 8) * Math.PI * 2;
                  return <rect key={k} x={Math.round(gateX - 8 + Math.cos(a) * (6 + escapou * 40))} y={Math.round(gateTopo + 4 + Math.sin(a) * (6 + escapou * 40))} width={2} height={2} fill={k % 2 ? '#ff5a3a' : '#ffd04a'} opacity={1 - escapou / 0.6} />;
                })}
              {/* quem está na alavanca (dá o puxão no TUM); acabou de trocar: ainda vem chegando */}
              <SpriteG grade={LIVRE[j.naAlavanca]!} paleta={PALS[j.naAlavanca]!} x={Math.round(octX - 15 - (puxou < 0.15 ? 2 : 0) - chegando * 40)} y={CHAO - 52 + (puxou < 0.15 ? 2 : 0)} />
              <rect x={Math.round(octX - 3 - chegando * 40)} y={CHAO - 60} width={6} height={4} fill={COR[j.naAlavanca]} />
              {/* os outros dois esperando no canto (cada um com a sua cor em cima da cabeça) */}
              {([0, 1, 2] as Quem[])
                .filter((k) => k !== j.naAlavanca)
                .map((k, i) => {
                  const x = Math.round(W * 0.06) + i * 34;
                  const vez = prox?.quem === k;
                  return (
                    <g key={k}>
                      <SpriteG grade={ARMADO[k]!} paleta={PALS[k]!} x={x} y={CHAO - 52 + (vez && Math.floor(j.t * 6) % 2 ? -2 : 0)} />
                      <rect x={x + 12} y={CHAO - 60} width={6} height={4} fill={COR[k]} opacity={vez ? 1 : 0.5} />
                    </g>
                  );
                })}
              {/* a enchente: a água passa por cima */}
              {enchente < 0.6 && <rect x={0} y={CHAO - 20 + enchente * 30} width={W} height={40} fill="#2a6a9a" opacity={0.7 * (1 - enchente / 0.6)} />}
              {/* subindo um terço: a comporta range e o TUM respira */}
              {subindoFase && (
                <g className="piscar">
                  {[0, 1, 2].map((k) => (
                    <rect key={k} x={gateX + 12 + k * 8} y={gateTopo - 46} width={4} height={6} fill="#9fe8a0" />
                  ))}
                  <rect x={gateX + 10} y={gateTopo - 40} width={24} height={2} fill="#9fe8a0" />
                </g>
              )}
            </svg>
            {fimJogo && <VitoriaTreino titulo="ABRIU!" onFim={() => setEtapa('fim')} />}
            {morreu && (
              <DerrotaTreino
                titulo={causa.current === 'errado' ? 'ERA A VEZ DE OUTRO' : causa.current === 'escapou' ? 'A CATRACA ESCAPOU' : 'A ÁGUA VENCEU'}
                linha={causa.current === 'errado' ? 'TROQUE PARA QUEM TEM A COR DA LUZ.' : causa.current === 'escapou' ? 'PUXE QUANDO A LUZ CHEGAR NO CORAÇÃO.' : 'NÃO DEIXE O TUM PASSAR.'}
                desenho={causa.current === 'errado' ? <DicaTroca /> : causa.current === 'escapou' ? <DicaComporta /> : <DicaEnchente />}
                onDeNovo={() => {
                  // volta do começo da parte em que estava (a comporta não desce o que subiu)
                  const nj = novoJogo(undefined, j.fase);
                  jogoRef.current = nj;
                  setJogo(nj);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          <div className="flex gap-1.5" role="group" aria-label="Quem vai na alavanca">
            {([0, 1, 2] as Quem[]).map((k) => {
              const ativo = j.naAlavanca === k;
              const vez = prox?.quem === k && !ativo;
              return (
                <button
                  key={k}
                  type="button"
                  aria-label={`${NOMES[k]} na alavanca`}
                  aria-pressed={ativo}
                  onPointerDown={(ev) => {
                    ev.preventDefault();
                    desbloquear();
                    trocar.current = k;
                  }}
                  className={`controle-toque relative flex select-none flex-col items-center justify-end border-4 bg-black/60 p-1 ${vez ? 'piscar' : ''}`}
                  style={{ touchAction: 'none', borderColor: ativo ? COR[k] : COR_ESCURA[k], minHeight: '3.75rem', width: '3.4rem', background: ativo ? `${COR_ESCURA[k]}` : undefined }}
                >
                  <span className="block w-8">
                    <Retrato quem={QUEM_FALA[k]} />
                  </span>
                  {!toque && <span className="absolute left-0.5 top-0 font-pixel text-[9px] text-white/80">{k + 1}</span>}
                </button>
              );
            })}
          </div>
          <BotaoSegurar
            aria="Puxar"
            onDown={() => (puxar.current = true)}
            className={`controle-toque relative flex select-none items-center justify-center gap-2 rounded-lg border-2 bg-black/55 px-4 font-pixel text-xs ${v.luz > 0.5 && !v.apagada ? 'border-[#ff7a3a] text-[#ff7a3a]' : 'border-[#f2c14e] text-[#f2c14e]'}`}
            style={{ touchAction: 'none', minHeight: '3.75rem', minWidth: '6.5rem' }}
          >
            <IconeAlavanca puxada={puxou < 0.2} /> PUXAR
            {j.fase === 0 && j.progresso < 2 && (
              <span className="piscar absolute -top-9 left-1/2 block w-7 -translate-x-1/2 -scale-y-100" aria-hidden>
                <Icone nome="mao" className="w-full" />
              </span>
            )}
          </BotaoSegurar>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">1, 2, 3: quem vai na alavanca - Espaço (ou clique): puxar no TUM</p>}
    </div>
  );
}

/** A dica da derrota: as veias acesas chegando no coração (gire) e o eco azul das pedras (não). */
function DicaComporta() {
  return (
    <svg viewBox="0 0 96 40" className="h-[30cqh] w-auto" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={0} width={96} height={40} fill="#16121a" />
      {Array.from({ length: 10 }, (_, k) => (
        <rect key={k} x={4 + k * 2} y={8 + k} width={2} height={2} fill="#ff6a3a" />
      ))}
      {Array.from({ length: 10 }, (_, k) => (
        <rect key={`b${k}`} x={44 - k * 2} y={30 - k} width={2} height={2} fill="#ff6a3a" />
      ))}
      <g transform="translate(14 8)">
        <SpriteG grade={CORACAO} paleta={{ K: '#140c10', P: '#9a4a3a', p: '#4a2a26', R: '#fff0a0' }} x={0} y={0} escala={1.2} />
      </g>
      {[[48, 20], [50, 22], [52, 24], [54, 22], [56, 20], [58, 18], [60, 16]].map(([px, py]) => (
        <rect key={`v${px}`} x={px} y={py} width={3} height={3} fill="#9fe8a0" />
      ))}
      {/* o eco azul: não */}
      <rect x={70} y={6} width={10} height={30} fill="#4a3a7a" />
      {[[72, 9, 6, 1], [77, 9, 1, 6], [72, 14, 6, 1], [72, 11, 1, 4], [72, 24, 6, 1], [72, 24, 1, 6], [72, 29, 6, 1]].map(([x, y, w, h], k) => (
        <rect key={`e${k}`} x={x} y={y} width={w} height={h} fill="#e8d8ff" />
      ))}
      <rect x={84} y={14} width={2} height={8} fill="#c8a0ff" />
      <rect x={88} y={12} width={2} height={12} fill="#c8a0ff" opacity={0.6} />
      <rect x={66} y={18} width={22} height={3} fill="#ff5a4a" />
    </svg>
  );
}

/** A dica do herói errado: a luz azul chega no coração e quem puxa é o Helios (o azul), não o Cassius. */
function DicaTroca() {
  return (
    <div className="flex items-end justify-center gap-[3cqw]" aria-label="A luz azul é do Helios: troque para ele antes do TUM">
      <svg viewBox="0 0 40 24" className="h-[24cqh] w-auto" shapeRendering="crispEdges" aria-hidden>
        <rect x={0} y={0} width={40} height={24} fill="#16121a" />
        {Array.from({ length: 9 }, (_, k) => (
          <rect key={k} x={2 + k * 2} y={4 + k} width={2} height={2} fill={COR[2]} />
        ))}
        <g transform="translate(16 2)">
          <SpriteG grade={CORACAO} paleta={{ K: '#140c10', P: '#6a3a34', p: '#4a2a26', R: COR[2]! }} x={0} y={0} escala={0.9} />
        </g>
      </svg>
      <div className="relative w-[9cqh] opacity-60 grayscale">
        <Retrato quem="cassius" />
        <span className="absolute inset-0 flex items-center justify-center font-pixel text-[6cqh] text-[#ff4a3a]">X</span>
      </div>
      <div className="w-[9cqh] border-4 p-0.5" style={{ borderColor: COR[2] }}>
        <Retrato quem="helios" />
      </div>
    </div>
  );
}

/** A dica da enchente: a comporta baixa e a água passando por cima dela. */
function DicaEnchente() {
  return (
    <svg viewBox="0 0 64 40" className="h-[30cqh] w-auto" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={0} width={64} height={40} fill="#16121a" />
      {/* o chão de pedra */}
      <rect x={0} y={34} width={64} height={6} fill="#3a3440" />
      <rect x={0} y={34} width={64} height={1} fill="#5a5260" />
      {/* a comporta, baixa demais */}
      <rect x={28} y={22} width={8} height={12} fill="#6a4a2a" />
      {[24, 27, 30].map((y) => <rect key={y} x={28} y={y} width={8} height={1} fill="#3a2a1a" />)}
      <rect x={27} y={4} width={1} height={30} fill="#5a5a64" />
      <rect x={36} y={4} width={1} height={30} fill="#5a5a64" />
      {/* a água da esquerda subindo e caindo por cima */}
      <rect x={0} y={14} width={28} height={20} fill="#2a6a9a" />
      <rect x={0} y={14} width={28} height={1} fill="#8ac8ff" />
      {[0, 6, 12, 18].map((x) => <rect key={x} x={x + 2} y={16} width={3} height={1} fill="#4a8aba" />)}
      <rect x={28} y={16} width={10} height={6} fill="#2a6a9a" />
      <rect x={38} y={18} width={3} height={16} fill="#2a6a9a" />
      <rect x={41} y={26} width={3} height={8} fill="#2a6a9a" opacity={0.7} />
      <rect x={38} y={18} width={1} height={16} fill="#8ac8ff" />
      {/* respingos */}
      <rect x={45} y={30} width={2} height={2} fill="#8ac8ff" />
      <rect x={48} y={28} width={1} height={1} fill="#8ac8ff" />
      {/* o X vermelho */}
      {[0, 1, 2, 3, 4, 5, 6].map((d) => (
        <g key={`x${d}`}>
          <rect x={50 + d} y={4 + d} width={2} height={2} fill="#ff4a3a" />
          <rect x={56 - d} y={4 + d} width={2} height={2} fill="#ff4a3a" />
        </g>
      ))}
    </svg>
  );
}
