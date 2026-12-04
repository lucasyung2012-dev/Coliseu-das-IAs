import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import {
  COLS,
  LINHAS,
  MURO,
  ONDAS,
  TEMPO_PLANO,
  TIPOS_ARMADILHA,
  VEL,
  armadilhaEm,
  colocar,
  comecar,
  duracaoOnda,
  novoJogo,
  passo,
  pontoEm,
  recomecarOnda,
  tirar,
  type Boneco,
  type Jogo,
  type Motivo,
  type TipoArmadilha,
  type TipoBoneco,
} from '@/game/historia/minigames/meio';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { gradeGladiador } from '@/ui/pixel/sprites';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { DerrotaTreino, SpriteG, VitoriaTreino, paletaDe } from './PixelTreino';

/**
 * O MEIO DA MURALHA (03/12/2026): o Octavius planeja a faixa do meio da muralha de bonecos do Brutus.
 * Antes de cada onda, o caminho de cada boneco aparece na grade (com um fantasma andando no ritmo
 * dele); você põe as armadilhas e aperta PRONTO. A catapulta é a única que se dispara na hora.
 * O Cassius (em cima) e o Helios (embaixo) seguram as faixas deles sozinhos, nas beiradas.
 * Lógica em game/historia/minigames/meio.ts.
 *
 * Tudo num <svg> de pixel só, com a largura medida do palco (a altura vale 100): enche o celular
 * deitado e o iPad sem faixa vazia. As armadilhas ficam numa fileira de botões embaixo.
 */

// ---------- peças de desenho (também usadas nos Bonecos no Escuro) ----------

/** Mede o palco: a largura do svg é 100 x (largura / altura). */
export function useTamanho(): [(el: HTMLDivElement | null) => void, number, number] {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [tam, setTam] = useState<[number, number]>([16, 9]);
  useLayoutEffect(() => {
    if (!el) return;
    const medir = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) setTam([el.clientWidth, el.clientHeight]);
    };
    medir();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [el]);
  return [setEl, tam[0], tam[1]];
}

const PALETA_BONECO: Record<string, string> = { K: '#2a1408', y: '#e0c070', Y: '#a8823a', w: '#6a4420', i: '#a8aeb8', I: '#5a6070' };
export const GRADES_BONECO: Record<TipoBoneco, string[]> = {
  palha: [
    '....KKKK....',
    '...KyyyyK...',
    '...KyKyKK...',
    '...BBBBBB...',
    '...KyyyyK...',
    '....KKKK....',
    'wwwwwwwwwwww',
    'w..KyyyyK..w',
    '...KyYyyK...',
    '...KyyyyK...',
    '...KyyYyK...',
    '...KyyyyK...',
    '...KYyyyK...',
    '....KKKK....',
    '.....ww.....',
    '.....ww.....',
    '.....ww.....',
    '...wwwwww...',
  ],
  pesado: [
    '....KKKKKK....',
    '...KiiiiiiK...',
    '...KiKiiKiK...',
    '...BBBBBBBB...',
    '...KiiiiiiK...',
    '....KKKKKK....',
    'wwwwwwwwwwwwww',
    'w.KIIIIIIIIK.w',
    '..KiiiiiiiiK..',
    '..KIIIIIIIIK..',
    '..KiiiiiiiiK..',
    '..KIIIIIIIIK..',
    '..KiiiiiiiiK..',
    '...KKKKKKKK...',
    '......ww......',
    '......ww......',
    '......ww......',
    '....wwwwww....',
  ],
  ligeiro: [
    '....KKKK....',
    '...KyyyyK...',
    '...KyKyKK...',
    '...BBBBBBBBB',
    '...KyyyyK.BB',
    '....KKKK...B',
    '..wwwwwwww..',
    '....KyyK....',
    '....KyYK....',
    '....KyyK....',
    '....KYyK....',
    '....KyyK....',
    '....KKKK....',
    '.....ww.....',
    '....w..w....',
    '...w....w...',
    '...w....w...',
    '..ww....ww..',
  ],
};
export const CORES_BONECO = ['#ff5a4a', '#4ab8ff', '#ffd23a', '#c47aff'];

/** Um boneco de treino em pixel, com os pés em (x, y) e altura h. */
export function BonecoPx({ tipo, cor, x, y, h, opacidade, rot = 0, paleta }: { tipo: TipoBoneco; cor: string; x: number; y: number; h: number; opacidade?: number; rot?: number; paleta?: Record<string, string> }) {
  const g = GRADES_BONECO[tipo];
  const esc = h / g.length;
  const w = g[0]!.length * esc;
  return (
    <g transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} opacity={opacidade}>
      <SpriteG grade={g} paleta={{ ...PALETA_BONECO, ...paleta, B: cor }} x={x - w / 2} y={y - h} escala={esc} />
    </g>
  );
}

const GRADES_ARMADILHA: Record<TipoArmadilha | 'corda-quebrada', string[]> = {
  corda: ['........', '........', 'w......w', 'wrrrrrrw', 'wRrRrRrw', 'w......w', '........', '........'],
  'corda-quebrada': ['........', '........', 'w......w', 'wrr...rw', 'w.R..R.w', 'w......w', '........', '........'],
  oleo: ['........', '..oooo..', '.oossooo', 'oooooooo', 'oosooooo', '.oooooo.', '..oo.oo.', '........'],
  rede: ['NnnNnnNn', 'n..n..n.', 'n..n..n.', 'NnnNnnNn', 'n..n..n.', 'n..n..n.', 'NnnNnnNn', 'n..n..n.'],
  catapulta: ['........', '......pp', '.....pP.', '...pp...', '.pP.....', 'pp.ss...', '..SSSS..', '........'],
};
const PALETA_ARMADILHA = { w: '#5a3418', r: '#d8b070', R: '#a8803a', o: '#140c06', s: '#6a6050', N: '#e8d8a8', n: '#b8a878', p: '#b07a3a', P: '#7a4a1a', S: '#5a5a64' };

function ArmadilhaPx({ tipo, x, y, t, opacidade }: { tipo: TipoArmadilha | 'corda-quebrada'; x: number; y: number; t: number; opacidade?: number }) {
  return <SpriteG grade={GRADES_ARMADILHA[tipo]} paleta={PALETA_ARMADILHA} x={x} y={y} escala={t / 8} opacidade={opacidade} />;
}
function IconeArmadilha({ tipo, className }: { tipo: TipoArmadilha | 'corda-quebrada'; className?: string }) {
  return (
    <svg viewBox="-1 -1 10 10" className={className} shapeRendering="crispEdges" aria-hidden>
      <rect x={-1} y={-1} width={10} height={10} fill="#64503a" />
      <ArmadilhaPx tipo={tipo} x={0} y={0} t={8} />
    </svg>
  );
}
/** Um X de pixel vermelho (desenhado, não letra) por cima de alguma coisa. */
function Cruz({ x, y, t, cor = '#ff4a3a' }: { x: number; y: number; t: number; cor?: string }) {
  const p = t / 7;
  return (
    <g fill={cor}>
      {Array.from({ length: 7 }, (_, k) => (
        <g key={k}>
          <rect x={x + k * p} y={y + k * p} width={p * 1.4} height={p * 1.4} />
          <rect x={x + (6 - k) * p} y={y + k * p} width={p * 1.4} height={p * 1.4} />
        </g>
      ))}
    </g>
  );
}
function Visto({ x, y, t, cor = '#5ae06a' }: { x: number; y: number; t: number; cor?: string }) {
  const p = t / 7;
  const pts = [
    [0, 3],
    [1, 4],
    [2, 5],
    [3, 4],
    [4, 3],
    [5, 2],
    [6, 1],
  ];
  return (
    <g fill={cor}>
      {pts.map(([a, b]) => (
        <rect key={a} x={x + a! * p} y={y + b! * p} width={p * 1.5} height={p * 1.5} />
      ))}
    </g>
  );
}

const PAL_CASSIUS = paletaDe('claude');
const PAL_OCT = paletaDe('chatgpt');
const PAL_HELIOS = paletaDe('gemini');
const G_CASSIUS = gradeGladiador('claude');
const G_OCT = gradeGladiador('chatgpt');
const G_HELIOS = gradeGladiador('gemini');

const COR_FAIXA = { cassius: '#f08c50', octavius: '#4ef0dc', helios: '#5ab0ff' };
/** As faixas dos companheiros, que se viram sozinhas (só enfeite, nunca caem). */
export function FaixaCompanheiro({ quem, x0, x1, y0, y1, t }: { quem: 'cassius' | 'helios' | 'octavius'; x0: number; x1: number; y0: number; y1: number; t: number }) {
  const h = y1 - y0;
  const heroiH = h * 0.92;
  const heroiX = x0 + 2;
  const contato = quem === 'octavius' ? heroiX + heroiH * 3 : heroiX + heroiH * 0.85;
  const vel = quem === 'cassius' ? 22 : quem === 'octavius' ? 24 : 26;
  const periodo = quem === 'cassius' ? 2.3 : quem === 'octavius' ? 2.6 : 2.9;
  const caminho = x1 - contato;
  const chega = caminho / vel;
  const bonecos: ReactNode[] = [];
  const n0 = Math.max(0, Math.floor((t - chega - 1) / periodo));
  let flash = 0;
  for (let k = n0; k <= Math.floor(t / periodo); k++) {
    const dt = t - k * periodo;
    if (dt < 0) continue;
    const andou = Math.min(caminho, dt * vel);
    const caido = dt - chega;
    if (caido > 0.7) continue;
    if (quem === 'helios' && caido > 0 && caido < 0.3) flash = Math.max(flash, 1 - caido / 0.3);
    const x = x1 - andou;
    bonecos.push(
      <g key={k}>
        <BonecoPx tipo={k % 3 === 2 ? 'pesado' : 'palha'} cor="#8a8a8a" x={x} y={y1 - h * 0.06} h={h * 0.7} rot={caido > 0 ? Math.min(90, caido * 400) : 0} opacidade={quem === 'helios' && caido <= 0 ? 0.25 : caido > 0.4 ? 1 - (caido - 0.4) / 0.3 : 1} />
        {quem === 'helios' && caido <= 0 && (
          <g fill="#ffe08a">
            <rect x={x - h * 0.08} y={y1 - h * 0.62} width={h * 0.05} height={h * 0.05} />
            <rect x={x + h * 0.03} y={y1 - h * 0.62} width={h * 0.05} height={h * 0.05} />
          </g>
        )}
      </g>,
    );
  }
  const empurra = quem === 'cassius' && bonecos.length > 0 && (t % periodo) > chega - 0.15 && (t % periodo) < chega + 0.25;
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={h} fill={quem === 'helios' ? '#07080e' : quem === 'octavius' ? '#3e3222' : '#4a3a26'} />
      {quem === 'octavius' && <ArmadilhaPx tipo={Math.floor(t / periodo) % 2 ? 'corda' : 'oleo'} x={contato - h * 0.35} y={y1 - h * 0.6} t={h * 0.7} />}
      {quem !== 'helios' && Array.from({ length: Math.ceil((x1 - x0) / 9) }, (_, k) => <rect key={k} x={x0 + k * 9} y={y0} width={0.6} height={h} fill="#3a2c1c" />)}
      {quem === 'helios' && <rect x={x0} y={y0} width={(x1 - x0) * 0.45} height={h} fill="#fff0aa" opacity={0.04 + flash * 0.45} />}
      <rect x={x0} y={y0} width={x1 - x0} height={0.7} fill={COR_FAIXA[quem]} opacity={0.8} />
      <rect x={x0} y={y1 - 0.7} width={x1 - x0} height={0.7} fill={COR_FAIXA[quem]} opacity={0.8} />
      {bonecos}
      <SpriteG grade={quem === 'cassius' ? G_CASSIUS : quem === 'octavius' ? G_OCT : G_HELIOS} paleta={quem === 'cassius' ? PAL_CASSIUS : quem === 'octavius' ? PAL_OCT : PAL_HELIOS} x={heroiX + (empurra ? 1.2 : 0)} y={y1 - heroiH - h * 0.03} escala={heroiH / 52} espelhar={quem === 'cassius'} />
    </g>
  );
}

// ---------- o jogo ----------

const NOME: Record<TipoArmadilha, string> = { corda: 'Corda', oleo: 'Óleo', rede: 'Rede', catapulta: 'Catapulta' };
const TECLA: Record<string, TipoArmadilha> = { '1': 'corda', '2': 'oleo', '3': 'rede', '4': 'catapulta' };

function layout(W: number) {
  const t = Math.max(9, Math.min(15, (W - 40) / (COLS + 1.6)));
  const total = 8 + 1.6 * t + COLS * t + 30;
  const ox = Math.max(0, (W - total) / 2);
  const wx = ox + 2; // a muralha
  const gx = wx + 8 + 1.6 * t; // a grade (entre as duas, o Octavius)
  const gy = 27 + (45 - LINHAS * t) / 2;
  return { t, wx, gx, gy, yTop: [10, gy - 2] as const, yBaixo: [gy + LINHAS * t + 2, 85] as const };
}

/** Onde o boneco está desenhado (pés), e se está pulando o óleo. */
function ondeBoneco(j: Jogo, b: Boneco, s: number, L: ReturnType<typeof layout>) {
  const p = pontoEm(b.caminho, s);
  let pulo = 0;
  if (b.tipo === 'ligeiro') {
    const k = Math.floor(s - 0.5);
    const cel = b.caminho[k];
    if (cel && j.armadilhas.some((a) => a.tipo === 'oleo' && a.c === cel.c && a.r === cel.r)) pulo = Math.sin(Math.PI * Math.min(1, Math.max(0, s - 0.5 - k))) * L.t * 0.5;
  }
  return { x: L.gx + (p.c + 0.5) * L.t, y: L.gy + (p.r + 0.86) * L.t - pulo };
}

export function MeioMuralha({ lugar, antes, depois, onFim }: { lugar: Lugar; heroi?: Falante; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const disparar = useRef(false);
  const [sel, setSel] = useState<TipoArmadilha>('corda');
  const [cursor, setCursor] = useState<{ c: number; r: number } | null>(null);
  const [relogio, setRelogio] = useState(0); // as faixas dos companheiros andam sempre
  const [falhas, setFalhas] = useState<number[]>([]);
  const pausado = usePausado();
  const [medir, largura, altura] = useTamanho();
  const W = Math.max(130, (100 * largura) / altura);
  const L = layout(W);
  const toque = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

  const mudar = (f: (j: Jogo) => Jogo) => {
    const novo = f(jogoRef.current);
    if (novo === jogoRef.current) return false;
    jogoRef.current = novo;
    setJogo(novo);
    return true;
  };
  // escolhida acabou: passa para a próxima que ainda tem
  useEffect(() => {
    if (jogo.kit[sel] > 0) return;
    const outra = TIPOS_ARMADILHA.find((t) => jogo.kit[t] > 0);
    if (outra) setSel(outra);
  }, [jogo.kit, sel]);
  // uma onda nova começa com a corda (se tiver)
  useEffect(() => {
    setSel(TIPOS_ARMADILHA.find((t) => jogoRef.current.kit[t] > 0) ?? 'corda');
  }, [jogo.onda]);

  const noLadrilho = (c: number, r: number) => {
    const j = jogoRef.current;
    if (j.fase === 'anda') {
      const a = armadilhaEm(j, c, r);
      if (a?.tipo === 'catapulta' && a.estado === 'armada') disparar.current = true;
      return;
    }
    if (armadilhaEm(j, c, r)) {
      if (mudar((x) => tirar(x, c, r))) tocar('pagina');
      return;
    }
    const tipo = j.kit[sel] > 0 ? sel : TIPOS_ARMADILHA.find((t) => j.kit[t] > 0);
    if (!tipo) {
      tocar('falha');
      return;
    }
    if (mudar((x) => colocar(x, tipo, c, r))) tocar(tipo === 'catapulta' ? 'pesada' : 'clique');
  };
  const pronto = () => {
    if (mudar(comecar)) tocar('start');
  };

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (etapa !== 'jogo' || ev.repeat) return;
      const k = ev.key.toLowerCase();
      const j = jogoRef.current;
      if (TECLA[k]) {
        ev.preventDefault();
        if (j.kit[TECLA[k]!] > 0) setSel(TECLA[k]!);
        return;
      }
      const mov: Record<string, [number, number]> = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] };
      if (mov[k]) {
        ev.preventDefault();
        setCursor((c) => {
          const base = c ?? { c: 4, r: 1 };
          return c ? { c: Math.max(0, Math.min(COLS - 1, base.c + mov[k]![0])), r: Math.max(0, Math.min(LINHAS - 1, base.r + mov[k]![1])) } : base;
        });
        return;
      }
      if (k === ' ') {
        ev.preventDefault();
        desbloquear();
        if (j.fase === 'anda') disparar.current = true;
        else if (cursor) noLadrilho(cursor.c, cursor.r);
        else setCursor({ c: 4, r: 1 });
        return;
      }
      if (k === 'g' || k === 'p') {
        ev.preventDefault();
        desbloquear();
        pronto();
      }
    };
    window.addEventListener('keydown', baixo);
    return () => window.removeEventListener('keydown', baixo);
  });

  useEffect(() => {
    if ((etapa !== 'jogo' && etapa !== 'venceu') || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      setRelogio((r) => r + dt);
      if (etapa === 'venceu') {
        id = requestAnimationFrame(quadro);
        return;
      }
      const velho = jogoRef.current;
      const novo = passo(velho, { disparar: disparar.current }, dt);
      disparar.current = false;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'derrubou') tocar('martelo');
        if (av.tipo === 'quebrou') tocar('quebra');
        if (av.tipo === 'pulou') tocar('esquiva');
        if (av.tipo === 'passou') tocar('dano');
        if (av.tipo === 'disparou') tocar('catapulta');
        if (av.tipo === 'falhou') tocar('falha');
        if (av.tipo === 'onda') tocar('fase');
        if (av.tipo === 'comecou' && velho.fase === 'plano') tocar('start');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('venceu');
      } else if (novo.fim === 'perdeu') {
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
  const plano = j.fase === 'plano';
  const resta = Math.max(0, TEMPO_PLANO[j.onda]! - j.tFase);
  const catArmada = j.armadilhas.find((a) => a.tipo === 'catapulta' && a.estado === 'armada');
  const tremeu = j.avisos.some((a) => a.tipo === 'passou' && j.t - a.t < 0.45);
  const ondaNova = plano && j.tFase < 1.6;
  const dur = duracaoOnda(j);
  const tl = j.tFase % (dur + 0.8);

  const tocarGrade = (ev: React.PointerEvent<SVGSVGElement>) => {
    if (etapa !== 'jogo') return;
    const r = ev.currentTarget.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * W;
    const y = ((ev.clientY - r.top) / r.height) * 100;
    const c = Math.floor((x - L.gx) / L.t);
    const lin = Math.floor((y - L.gy) / L.t);
    if (c < 0 || c >= COLS || lin < 0 || lin >= LINHAS) return;
    ev.preventDefault();
    desbloquear();
    setCursor(null);
    noLadrilho(c, lin);
  };

  // a fila: quem espera na mesma linha fica um atrás do outro
  const naFila = (b: Boneco) => {
    const mesma = j.bonecos.filter((x) => x.caminho[0]!.r === b.caminho[0]!.r).sort((a, c) => a.atraso - c.atraso);
    return mesma.indexOf(b);
  };
  const dica = etapa === 'jogo' && plano && j.onda === 0 && j.armadilhas.length === 0;
  // perdeu nesta onda: os ladrilhos por onde passam vários que caem no óleo piscam (onde vai a poça)
  const cruzes: { c: number; r: number }[] = [];
  if (etapa === 'jogo' && plano && j.onda > 0 && falhas.includes(j.onda)) {
    const nl = j.bonecos.filter((b) => b.tipo !== 'ligeiro');
    for (let c = 0; c < COLS; c++)
      for (let r = 0; r < LINHAS; r++) if (nl.filter((b) => b.caminho.some((x) => x.c === c && x.r === r)).length >= (j.onda === 1 ? 2 : 3)) cruzes.push({ c, r });
  }
  const alvoDica = j.bonecos[0]?.caminho[3];

  return (
    <div className="flex flex-col gap-2">
      {etapa !== 'fim' && etapa !== 'antes' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            {!toque && 'O MEIO DA MURALHA - '}ONDA {Math.min(ONDAS, j.onda + 1)}/{ONDAS}
          </p>
          <span className="inline-flex items-center gap-0.5" aria-label={`Muro do meio: ${j.muro} de ${MURO}`}>
            {Array.from({ length: MURO }, (_, k) => (
              <i key={k} className="block h-2.5 w-3.5 border border-[#2a1408]" style={{ background: k < j.muro ? '#4ef0dc' : '#ffffff22' }} />
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={tremeu ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'venceu') && (
          <div ref={medir} className="absolute inset-0 z-[5] overflow-hidden" style={{ containerType: 'size', background: '#120c08' }}>
            <svg viewBox={`0 0 ${W} 100`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges" onPointerDown={tocarGrade} style={{ touchAction: 'none' }} aria-label="A faixa do meio">
              {/* o céu da noite e o chão do pátio */}
              <rect width={W} height={100} fill="#1a1420" />
              <rect y={8} width={W} height={92} fill="#2a2018" />
              <FaixaCompanheiro quem="cassius" x0={L.wx + 6} x1={W} y0={L.yTop[0]} y1={L.yTop[1]} t={relogio} />
              <FaixaCompanheiro quem="helios" x0={L.wx + 6} x1={W} y0={L.yBaixo[0]} y1={L.yBaixo[1]} t={relogio + 1.1} />
              {/* a muralha, de cima a baixo; no meio, os blocos que você protege */}
              <rect x={L.wx} y={L.yTop[0]} width={6} height={L.yBaixo[1] - L.yTop[0]} fill="#5a4a3a" />
              {Array.from({ length: Math.ceil((L.yBaixo[1] - L.yTop[0]) / 4) }, (_, k) => (
                <rect key={k} x={L.wx + (k % 2 ? 0 : 3)} y={L.yTop[0] + k * 4} width={3} height={0.5} fill="#3a2c20" />
              ))}
              {Array.from({ length: MURO }, (_, k) => {
                const h = (LINHAS * L.t) / MURO;
                const y = L.gy + k * h;
                const de = k < j.muro;
                return (
                  <g key={k}>
                    <rect x={L.wx - 1} y={y + 0.4} width={8} height={h - 0.8} fill={de ? '#8a6a3a' : '#2a1e14'} />
                    {de && <rect x={L.wx - 1} y={y + 0.4} width={8} height={1} fill="#b08a50" />}
                    {de && <rect x={L.wx + 2.5} y={y + h / 2} width={3} height={0.6} fill="#5a4020" />}
                    {!de && <rect x={L.wx + 6} y={y + h - 2.4} width={2} height={1.6} fill="#5a4a3a" />}
                  </g>
                );
              })}
              {/* a grade do meio */}
              <rect x={L.gx - 1} y={L.gy - 1} width={COLS * L.t + 2} height={LINHAS * L.t + 2} fill="#4ef0dc" opacity={0.75} />
              {Array.from({ length: COLS * LINHAS }, (_, k) => {
                const c = k % COLS;
                const r = Math.floor(k / COLS);
                return <rect key={k} x={L.gx + c * L.t} y={L.gy + r * L.t} width={L.t - 0.4} height={L.t - 0.4} fill={(c + r) % 2 ? '#5a4630' : '#64503a'} />;
              })}
              {/* os caminhos (pontilhados, na cor de cada boneco) */}
              {j.bonecos.map((b, i) => {
                  const off = (i - (j.bonecos.length - 1) / 2) * L.t * 0.13;
                  const pts: ReactNode[] = [];
                  for (let s = 0; s <= b.caminho.length + 1; s += 1 / 3) {
                    const p = pontoEm(b.caminho, s);
                    if (p.c < -0.45) continue; // para na beira da grade (não passa por cima do Octavius)
                    pts.push(<rect key={s} x={L.gx + (p.c + 0.5) * L.t + off - L.t * 0.06} y={L.gy + (p.r + 0.5) * L.t + off - L.t * 0.06} width={L.t * 0.12} height={L.t * 0.12} fill={CORES_BONECO[b.id % 4]} />);
                  }
                  return (
                    <g key={b.id} opacity={plano ? 1 : 0.3}>
                      {pts}
                    </g>
                  );
                })}
              {/* as armadilhas */}
              {j.armadilhas.map((a) => {
                const x = L.gx + a.c * L.t;
                const y = L.gy + a.r * L.t;
                const usadaHa = j.tFase - a.em;
                if (a.estado === 'usada' && a.tipo !== 'catapulta' && usadaHa > 0.6) return null;
                return (
                  <g key={`${a.c}-${a.r}`}>
                    <ArmadilhaPx tipo={a.estado === 'quebrada' ? 'corda-quebrada' : a.tipo} x={x + L.t * 0.06} y={y + L.t * 0.06} t={L.t * 0.88} opacidade={a.estado === 'usada' && a.tipo !== 'catapulta' ? 1 - usadaHa / 0.6 : a.estado === 'usada' ? 0.45 : 1} />
                    {a.tipo === 'catapulta' && a.estado === 'armada' && !plano && <rect x={x + 0.3} y={y + 0.3} width={L.t - 1} height={L.t - 1} fill="none" stroke="#ffe08a" strokeWidth={0.5} opacity={Math.floor(j.t * 4) % 2 ? 1 : 0.4} />}
                  </g>
                );
              })}
              {/* o cursor do teclado */}
              {cursor && etapa === 'jogo' && <rect x={L.gx + cursor.c * L.t + 0.3} y={L.gy + cursor.r * L.t + 0.3} width={L.t - 1} height={L.t - 1} fill="none" stroke="#ffffff" strokeWidth={0.6} />}
              {/* o Octavius, na frente do meio da muralha */}
              <SpriteG grade={G_OCT} paleta={PAL_OCT} x={L.wx + 7} y={L.gy + LINHAS * L.t * 0.5 - L.t * 0.8 - (etapa === 'venceu' ? Math.abs(Math.sin(relogio * 7)) * 3 : 0)} escala={(L.t * 1.75) / 52} />
              {/* os bonecos */}
              {j.bonecos.map((b) => {
                const cor = CORES_BONECO[b.id % 4]!;
                const h = L.t * (b.tipo === 'pesado' ? 0.98 : 0.9);
                if (plano) {
                  // na fila, e o fantasma andando pelo caminho no ritmo certo
                  const q = naFila(b);
                  const pf = { x: L.gx + (COLS + 0.55 + q * 0.75) * L.t, y: L.gy + (b.caminho[0]!.r + 0.86) * L.t };
                  const sg = Math.max(0, Math.min(b.caminho.length + 1, (tl - b.atraso) * VEL[b.tipo]));
                  const g = ondeBoneco(j, b, sg, L);
                  return (
                    <g key={b.id}>
                      {sg > 0 && sg < b.caminho.length + 1 && <BonecoPx tipo={b.tipo} cor={cor} x={g.x} y={g.y} h={h} opacidade={0.42} />}
                      <BonecoPx tipo={b.tipo} cor={cor} x={pf.x} y={pf.y} h={h} />
                    </g>
                  );
                }
                if (b.estado === 'passou' && j.tFase - b.fimEm > 0.3) return null;
                if (b.estado === 'caiu' && j.tFase - b.fimEm > 1.1) return null;
                if (b.s <= 0) {
                  const q = naFila(b);
                  return <BonecoPx key={b.id} tipo={b.tipo} cor={cor} x={L.gx + (COLS + 0.55 + q * 0.75) * L.t} y={L.gy + (b.caminho[0]!.r + 0.86) * L.t} h={h} />;
                }
                const p = ondeBoneco(j, b, b.s, L);
                const ha = j.tFase - b.fimEm;
                if (b.estado === 'caiu' && b.por === 'catapulta') {
                  return <BonecoPx key={b.id} tipo={b.tipo} cor={cor} x={p.x + ha * L.t * 2} y={p.y - Math.sin(Math.min(1, ha) * Math.PI * 0.9) * L.t * 3 - ha * L.t} h={h} rot={ha * 720} opacidade={1 - ha / 1.1} />;
                }
                const rot = b.estado === 'caiu' ? Math.min(90, ha * 500) * (b.por === 'oleo' ? -1 : 1) : 0;
                return <BonecoPx key={b.id} tipo={b.tipo} cor={cor} x={p.x} y={p.y} h={h} rot={rot} opacidade={b.estado === 'caiu' && ha > 0.6 ? 1 - (ha - 0.6) / 0.5 : 1} />;
              })}
              {/* poeira de quem caiu */}
              {j.avisos
                .filter((a) => (a.tipo === 'derrubou' || a.tipo === 'disparou' || a.tipo === 'quebrou') && j.t - a.t < 0.5 && a.c !== undefined)
                .map((a) => {
                  const k = (j.t - a.t) / 0.5;
                  const cx = L.gx + (a.c! + 0.5) * L.t;
                  const cy = L.gy + (a.r! + 0.8) * L.t;
                  return (
                    <g key={`${a.t}-${a.c}`} fill={a.tipo === 'quebrou' ? '#ff7a4a' : '#e8d8b0'} opacity={1 - k}>
                      {[-1, -0.5, 0.5, 1].map((d) => (
                        <rect key={d} x={cx + d * L.t * 0.3 * (0.5 + k)} y={cy - Math.abs(d) * L.t * 0.2 * k} width={L.t * 0.1} height={L.t * 0.1} />
                      ))}
                    </g>
                  );
                })}
              {cruzes.map((x) => (
                <g key={`x${x.c}-${x.r}`} fill="#ffe08a" opacity={Math.floor(relogio * 2.5) % 2 ? 0.9 : 0.25}>
                  {[0.15, 0.35, 0.55, 0.75].map((f) => (
                    <g key={f}>
                      <rect x={L.gx + (x.c + f) * L.t} y={L.gy + x.r * L.t + 0.5} width={L.t * 0.1} height={0.6} />
                      <rect x={L.gx + (x.c + f) * L.t} y={L.gy + (x.r + 1) * L.t - 1.1} width={L.t * 0.1} height={0.6} />
                      <rect x={L.gx + x.c * L.t + 0.5} y={L.gy + (x.r + f) * L.t} width={0.6} height={L.t * 0.1} />
                      <rect x={L.gx + (x.c + 1) * L.t - 1.1} y={L.gy + (x.r + f) * L.t} width={0.6} height={L.t * 0.1} />
                    </g>
                  ))}
                </g>
              ))}
              {/* primeira vez: a mãozinha mostra onde pôr */}
              {dica && alvoDica && <rect x={L.gx + alvoDica.c * L.t + 0.4} y={L.gy + alvoDica.r * L.t + 0.4} width={L.t - 1.2} height={L.t - 1.2} fill="none" stroke="#ffe08a" strokeWidth={0.7} opacity={Math.floor(relogio * 3) % 2 ? 1 : 0.3} />}
            </svg>
            {dica && alvoDica && (
              <span className="piscar pointer-events-none absolute block" style={{ left: `${((L.gx + (alvoDica.c + 0.55) * L.t) / W) * 100}%`, top: `${L.gy + (alvoDica.r + 0.45) * L.t}%`, width: `${(L.t / W) * 70}%` }} aria-hidden>
                <Icone nome="mao" className="w-full" />
              </span>
            )}
            {ondaNova && etapa === 'jogo' && j.onda > 0 && (
              <div className="surgir pointer-events-none absolute left-1/2 flex -translate-x-1/2 items-center gap-3 rounded bg-black/80 px-3 py-1" style={{ top: `${L.gy + LINHAS * L.t * 0.5 - 8}%` }}>
                <p className="font-pixel text-sm text-[#4ef0dc] sm:text-lg">ONDA {j.onda + 1}</p>
                <svg viewBox="0 0 60 22" className="h-[11cqh] w-auto" shapeRendering="crispEdges" aria-hidden>
                  <PocaPx />
                </svg>
              </div>
            )}
            {/* as armadilhas na mão e o PRONTO */}
            {etapa === 'jogo' && (
              <div className="absolute inset-x-0 bottom-[1.2%] flex items-stretch justify-center gap-[1.2cqw] px-2" style={{ height: 'max(13cqh, 2.9rem)' }}>
                {plano &&
                  TIPOS_ARMADILHA.filter((t) => j.ondas[j.onda]!.kit[t] > 0).map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-label={`${NOME[t]} (${j.kit[t]})`}
                      onPointerDown={(ev) => {
                        ev.preventDefault();
                        desbloquear();
                        if (j.kit[t] > 0) setSel(t);
                      }}
                      onClick={() => j.kit[t] > 0 && setSel(t)}
                      className={`controle-toque relative flex min-w-[3.4rem] max-w-[9rem] flex-1 items-center justify-center gap-[0.8cqh] rounded border-2 px-1 font-pixel text-[11px] sm:text-[13px] ${sel === t && j.kit[t] > 0 ? 'border-[#4ef0dc] bg-[#4ef0dc33] text-white' : 'border-white/25 bg-black/70 text-white/80'} ${j.kit[t] === 0 ? 'opacity-35' : ''}`}
                      style={{ touchAction: 'none' }}
                    >
                      <IconeArmadilha tipo={t} className="h-[70%] max-h-12 w-auto" />
                      <span>{j.kit[t]}</span>
                      {t === 'corda' && <MiniNao tipo="pesado" />}
                      {t === 'oleo' && <MiniNao tipo="ligeiro" />}
                      {t === 'catapulta' && <Icone nome="mao" className="h-[45%] w-auto" />}
                    </button>
                  ))}
                {plano ? (
                  <button type="button" onClick={pronto} className="controle-toque relative min-w-[5.5rem] overflow-hidden rounded border-2 border-[#f2c14e] bg-black/75 px-3 font-pixel text-[11px] text-[#f2c14e] sm:text-[13px]">
                    <span className="absolute inset-y-0 left-0 bg-[#f2c14e33]" style={{ width: `${(resta / TEMPO_PLANO[j.onda]!) * 100}%` }} />
                    <span className="relative">PRONTO</span>
                  </button>
                ) : catArmada ? (
                  <button
                    type="button"
                    aria-label="Catapulta"
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      desbloquear();
                      disparar.current = true;
                    }}
                    className="controle-toque flex min-w-[8rem] items-center justify-center gap-2 rounded border-2 border-[#ffe08a] bg-[#ffe08a26] px-4 font-pixel text-[11px] text-[#ffe08a] sm:text-[13px]"
                    style={{ touchAction: 'none' }}
                  >
                    <IconeArmadilha tipo="catapulta" className="h-[70%] max-h-12 w-auto" />
                    JÁ!
                  </button>
                ) : null}
              </div>
            )}
            {etapa === 'venceu' && <VitoriaTreino titulo="O MEIO SEGUROU!" onFim={() => setEtapa('fim')} cor="#4ef0dc" />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo="O MEIO CAIU"
                linha={LINHA_MOTIVO[j.motivo ?? 'vazio']}
                desenho={<DicaMotivo motivo={j.motivo ?? 'vazio'} />}
                onDeNovo={() => {
                  setFalhas((f) => [...f, jogoRef.current.onda]);
                  const nj = recomecarOnda(jogoRef.current);
                  jogoRef.current = nj;
                  setJogo(nj);
                  setCursor(null);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Toque num ladrilho para pôr ou tirar - 1 a 4 escolhem - setas e Espaço - G: pronto - Espaço dispara a catapulta</p>}
    </div>
  );
}

/** Dois caminhos que se cruzam numa poça de óleo, e os dois caem nela (viewBox 0 0 60 22). */
function PocaPx() {
  const pts = Array.from({ length: 10 }, (_, k) => k);
  return (
    <>
      {pts.map((k) => (
        <rect key={`a${k}`} x={4 + k * 5.2} y={2 + k * 1.9} width={1.5} height={1.5} fill={CORES_BONECO[1]} />
      ))}
      {pts.map((k) => (
        <rect key={`b${k}`} x={4 + k * 5.2} y={19 - k * 1.9} width={1.5} height={1.5} fill={CORES_BONECO[0]} />
      ))}
      <ArmadilhaPx tipo="oleo" x={23} y={5} t={14} />
      <BonecoPx tipo="palha" cor={CORES_BONECO[1]!} x={20} y={21} h={14} rot={-80} />
      <BonecoPx tipo="pesado" cor={CORES_BONECO[0]!} x={40} y={21} h={14} rot={80} />
      <Visto x={50} y={1} t={8} />
    </>
  );
}

/** Um bonequinho com um X vermelho: "neste não funciona". */
function MiniNao({ tipo }: { tipo: TipoBoneco }) {
  return (
    <svg viewBox="0 0 14 18" className="h-[55%] w-auto" shapeRendering="crispEdges" aria-hidden>
      <BonecoPx tipo={tipo} cor="#888888" x={7} y={18} h={18} />
      <Cruz x={0} y={2} t={14} />
    </svg>
  );
}

const LINHA_MOTIVO: Record<Motivo, string> = {
  'corda-pesado': 'O PESADO ARREBENTA A CORDA. NELE, ÓLEO.',
  'oleo-ligeiro': 'O LIGEIRO PULA O ÓLEO. NELE, CORDA.',
  catapulta: 'A CATAPULTA: TOQUE COM ELE EM CIMA.',
  poca: 'UMA POÇA PEGA VÁRIOS: ONDE OS CAMINHOS SE CRUZAM.',
  vazio: 'CORDA E REDE SÓ PEGAM O PRIMEIRO QUE PISA.',
  nada: 'UM PASSOU LIVRE. POÇA E CATAPULTA PEGAM MAIS DE UM.',
};
function DicaMotivo({ motivo }: { motivo: Motivo }) {
  const quadro = (filhos: ReactNode, vb = '0 0 60 22') => (
    <svg viewBox={vb} className="h-[26cqh] w-auto" shapeRendering="crispEdges" aria-hidden>
      {filhos}
    </svg>
  );
  if (motivo === 'corda-pesado' || motivo === 'oleo-ligeiro') {
    const quem: TipoBoneco = motivo === 'corda-pesado' ? 'pesado' : 'ligeiro';
    const nao: TipoArmadilha = motivo === 'corda-pesado' ? 'corda' : 'oleo';
    const sim: TipoArmadilha = motivo === 'corda-pesado' ? 'oleo' : 'corda';
    return quadro(
      <>
        <BonecoPx tipo={quem} cor={CORES_BONECO[0]!} x={8} y={21} h={19} />
        <ArmadilhaPx tipo={nao} x={19} y={6} t={14} />
        <Cruz x={21} y={8} t={10} />
        <ArmadilhaPx tipo={sim} x={39} y={6} t={14} />
        <Visto x={53} y={4} t={7} />
      </>,
    );
  }
  if (motivo === 'catapulta')
    return (
      <div className="flex items-center gap-[2cqh]">
        {quadro(
          <>
            <ArmadilhaPx tipo="catapulta" x={2} y={8} t={14} />
            <BonecoPx tipo="palha" cor={CORES_BONECO[1]!} x={9} y={18} h={16} />
          </>,
          '0 0 20 22',
        )}
        <Icone nome="mao" className="h-[14cqh] w-auto" />
      </div>
    );
  if (motivo === 'poca') return quadro(<PocaPx />);
  if (motivo === 'nada')
    return (
      <div className="flex items-center gap-[2cqh]">
        {quadro(
          <>
            {[2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54].map((x) => (
              <rect key={x} x={x} y={15} width={1.5} height={1.5} fill={CORES_BONECO[1]} />
            ))}
            <ArmadilhaPx tipo="corda" x={22} y={7} t={14} />
            <BonecoPx tipo="palha" cor={CORES_BONECO[1]!} x={48} y={20} h={16} />
          </>,
        )}
        <Icone nome="mao" className="h-[12cqh] w-auto" />
      </div>
    );
  // dois no mesmo caminho: a corda pega só o primeiro
  return quadro(
    <>
      {[2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54].map((x) => (
        <rect key={x} x={x} y={18} width={1.5} height={1.5} fill={CORES_BONECO[2]} />
      ))}
      <ArmadilhaPx tipo="corda" x={12} y={10} t={12} />
      <BonecoPx tipo="palha" cor={CORES_BONECO[2]!} x={18} y={20} h={15} rot={80} />
      <BonecoPx tipo="palha" cor={CORES_BONECO[3]!} x={38} y={20} h={15} />
      <ArmadilhaPx tipo="corda" x={26} y={10} t={12} />
      <Visto x={28} y={2} t={7} />
    </>,
  );
}
