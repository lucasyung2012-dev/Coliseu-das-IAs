import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import {
  FAIXA,
  FASES,
  LANTERNA,
  MEIO_FACHO,
  MUNDO,
  MURO,
  PORTAO_X,
  RECARGA,
  VOO,
  alcance,
  atrasDoPoste,
  clarao,
  mirar,
  novoJogo,
  passo,
  recomecarFase,
  tontos,
  travado,
  type Boneco,
  type Entrada,
  type Jogo,
} from '@/game/historia/minigames/escuro';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { gradeGladiador } from '@/ui/pixel/sprites';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { DerrotaTreino, SpriteG, VitoriaTreino, paletaDe } from './PixelTreino';
import { BonecoPx, FaixaCompanheiro, useTamanho } from './MeioMuralha';

/**
 * BONECOS NO ESCURO (03/12/2026): o Helios, em cima da muralha, na faixa de baixo, com a lanterna.
 * Os bonecos só andam no escuro; no facho, congelam. Arraste (ou setas) para virar o facho; toque no
 * boneco ofuscado (o contorno amarelo) para o golpe de luz. Atrás dos postes a luz não pega.
 * O CLARÃO (botão no canto) acende tudo, mas gasta óleo. Lá em cima, de longe, o Cassius e o
 * Octavius cuidam das faixas deles. Lógica em game/historia/minigames/escuro.ts.
 */

const CELULA = 2.5;
const PAL_HELIOS = paletaDe('gemini');
const G_HELIOS = gradeGladiador('gemini');
const COR_TIPO = { palha: '#ffd23a', ligeiro: '#ff5a4a', pesado: '#8ab0ff' };
const ALT_BONECO = 13;

/** O facho, em quadradinhos: aceso onde a luz chega (e escuro na sombra dos postes). */
function Facho({ j }: { j: Jogo }) {
  const cel: ReactNode[] = [];
  const al = alcance(j);
  const a0 = ((j.ang - MEIO_FACHO) * Math.PI) / 180;
  const a1 = ((j.ang + MEIO_FACHO) * Math.PI) / 180;
  for (let x = LANTERNA.x + CELULA; x < LANTERNA.x + al; x += CELULA) {
    for (let y = FAIXA[0]; y < FAIXA[1]; y += CELULA) {
      const cx = x + CELULA / 2;
      const cy = y + CELULA / 2;
      const d = Math.hypot(cx - LANTERNA.x, cy - LANTERNA.y);
      if (d > al) continue;
      const a = Math.atan2(cy - LANTERNA.y, cx - LANTERNA.x);
      if (a < a0 || a > a1) continue;
      if (atrasDoPoste(j.postes, cx, cy)) continue;
      const faixa = d < al * 0.45 ? 0.44 : d < al * 0.75 ? 0.32 : 0.2;
      cel.push(<rect key={`${x}-${y}`} x={x} y={y} width={CELULA} height={CELULA} fill="#fff0b0" opacity={faixa} />);
    }
  }
  return <g>{cel}</g>;
}

/** O chão e as coisas do pátio de treino à noite (só enfeite, escuro, sem olhos: não confunde com boneco). */
function PatioEscuro({ W, t }: { W: number; t: number }) {
  const y0 = FAIXA[0];
  const alto = 100 - y0;
  const lajes: ReactNode[] = [];
  for (let l = 0; l < Math.ceil(alto / 7); l++) {
    const y = y0 + l * 7;
    lajes.push(<rect key={`h${l}`} x={PORTAO_X} y={y} width={W - PORTAO_X} height={0.5} fill="#11131b" />);
    for (let c = 0; c < Math.ceil(W / 11) + 1; c++) {
      const x = PORTAO_X + c * 11 + (l % 2) * 5.5;
      lajes.push(<rect key={`v${l}-${c}`} x={x} y={y} width={0.5} height={7} fill="#11131b" />);
      if ((l * 7 + c * 13) % 5 === 0) lajes.push(<rect key={`m${l}-${c}`} x={x + 2} y={y + 2} width={6} height={3.5} fill="#0d0e15" />);
    }
  }
  const tocha = (x: number, k: number) => {
    const f = Math.floor(t * 7 + k * 3) % 3;
    return (
      <g key={`t${k}`}>
        <rect x={x - 4} y={y0 - 3} width={8} height={6} fill="#ff9a3a" opacity={0.05} />
        <rect x={x - 2.5} y={y0 - 2} width={5} height={4} fill="#ff9a3a" opacity={0.08} />
        <rect x={x - 0.5} y={y0 + 0.5} width={1} height={3} fill="#3a2414" />
        <rect x={x - 1} y={y0 - 1.2 - f * 0.3} width={2} height={1.8} fill={f === 1 ? '#ffd23a' : '#ff8a2a'} />
      </g>
    );
  };
  // rack de armas, barris, fardo de palha, balde: nas beiradas de cima e de baixo
  const rack = (x: number) => (
    <g key="rack" fill="#2a1e14">
      <rect x={x} y={y0 + 1.5} width={12} height={0.8} />
      <rect x={x} y={y0 + 4.5} width={12} height={0.8} />
      <rect x={x} y={y0 + 1} width={0.8} height={5.5} />
      <rect x={x + 11.2} y={y0 + 1} width={0.8} height={5.5} />
      {[2, 4.5, 7, 9.5].map((d) => (
        <rect key={d} x={x + d} y={y0 + 0.5} width={0.6} height={6} fill="#3a3a44" />
      ))}
    </g>
  );
  const barril = (x: number, y: number, k: number) => (
    <g key={`b${k}`}>
      <rect x={x} y={y} width={5} height={5.5} fill="#2a1c10" />
      <rect x={x} y={y + 1} width={5} height={0.6} fill="#3a3a44" />
      <rect x={x} y={y + 4} width={5} height={0.6} fill="#3a3a44" />
      <rect x={x + 1} y={y} width={0.6} height={5.5} fill="#22160c" />
    </g>
  );
  const fardo = (x: number, y: number) => (
    <g key="fardo">
      <rect x={x} y={y} width={9} height={4} fill="#3a3016" />
      <rect x={x} y={y + 1.5} width={9} height={0.5} fill="#2a2210" />
      <rect x={x + 3} y={y} width={0.5} height={4} fill="#4a3c1a" />
      <rect x={x + 6} y={y} width={0.5} height={4} fill="#4a3c1a" />
    </g>
  );
  return (
    <g>
      <rect y={y0} width={W} height={alto} fill="#0a0b10" />
      {lajes}
      {/* a luz da lua que entra pela beirada do muro de cima */}
      {Array.from({ length: Math.ceil(W / 26) }, (_, k) => (
        <rect key={`l${k}`} x={PORTAO_X + 6 + k * 26} y={y0 + 0.7} width={13} height={2} fill="#3a4a78" opacity={0.12} />
      ))}
      {rack(W * 0.5)}
      {barril(W * 0.78, y0 + 1, 0)}
      {barril(W * 0.78 + 5.5, y0 + 1.6, 1)}
      {barril(W * 0.62, 94.2, 2)}
      {fardo(W * 0.38, 95.5)}
      {fardo(W * 0.86, 95)}
      {/* a cerca do fundo, por onde os bonecos entram */}
      {Array.from({ length: Math.ceil(alto / 5) }, (_, k) => (
        <rect key={`c${k}`} x={W - 2.2} y={y0 + k * 5 + 0.5} width={2.2} height={3.4} fill="#1c140c" />
      ))}
      {tocha(W * 0.42, 0)}
      {tocha(W * 0.9, 1)}
    </g>
  );
}

/** O céu de cima (estrelas e a lua de pixel): enche a altura que sobra no tablet. */
function CeuNoite({ x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }) {
  const h = y1 - y0;
  if (h < 3) return null;
  const est: ReactNode[] = [];
  for (let k = 0; k < 22; k++) {
    const x = x0 + ((k * 37) % 97) / 97 * (x1 - x0);
    const y = y0 + 0.8 + (((k * 53) % 89) / 89) * (h - 2);
    est.push(<rect key={k} x={x} y={y} width={0.7} height={0.7} fill="#c8d0ff" opacity={k % 3 ? 0.5 : 0.85} />);
  }
  const lr = Math.min(4, h * 0.3);
  const lx = x1 - 22;
  const ly = y0 + h * 0.45;
  return (
    <g>
      {est}
      <rect x={lx - lr} y={ly - lr * 0.6} width={lr * 2} height={lr * 1.2} fill="#e8e4c8" />
      <rect x={lx - lr * 0.6} y={ly - lr} width={lr * 1.2} height={lr * 2} fill="#e8e4c8" />
      <rect x={lx - lr * 0.2} y={ly - lr * 0.4} width={lr * 0.5} height={lr * 0.5} fill="#c8c4a8" />
    </g>
  );
}

function Poste({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 3} y={y + 2} width={6} height={1.5} fill="#000000" opacity={0.5} />
      <rect x={x - 1.6} y={y - 11} width={3.2} height={14} fill="#3a2414" />
      <rect x={x - 1.6} y={y - 11} width={1} height={14} fill="#5a3a20" />
      <rect x={x - 2.2} y={y - 12} width={4.4} height={1.6} fill="#2a1a0c" />
      <rect x={x - 1.6} y={y - 6} width={3.2} height={0.8} fill="#2a1a0c" />
    </g>
  );
}

/** Um boneco no pátio: no escuro só a silhueta e os olhinhos; na luz, inteiro (e o medidor do ofuscado). */
function BonecoEscuro({ j, b, dica }: { j: Jogo; b: Boneco; dica: boolean }) {
  const pes = b.y + ALT_BONECO * 0.42;
  const h = b.tipo === 'pesado' ? ALT_BONECO * 1.1 : ALT_BONECO;
  if (b.estado === 'caiu') {
    const ha = j.t - b.fimEm;
    if (ha > 0.9) return null;
    return <BonecoPx tipo={b.tipo} cor={COR_TIPO[b.tipo]} x={b.x} y={pes} h={h} rot={Math.min(90, ha * 450)} opacidade={ha > 0.5 ? 1 - (ha - 0.5) / 0.4 : 1} />;
  }
  if (b.estado !== 'anda') return null;
  const aceso = b.aceso;
  const pronto = travado(j, b);
  const tremor = b.amassado && j.t - b.amassado < 0.3 ? Math.sin(j.t * 80) * 0.8 : 0;
  // o bando, juntando no portão: bate o pé (pula no lugar) e levanta poeira
  const juntando = b.bando && b.idx === 0 && b.espera > 0;
  const pulo = juntando ? (Math.floor(j.t * 6 + b.id) % 2) * 1.2 : 0;
  const tonto = j.t < b.tontoAte;
  return (
    <g transform={pulo ? `translate(0 ${-pulo})` : undefined}>
      {b.bando && !aceso && (
        <g fill="#8a6a4a" opacity={0.7}>
          {[0, 1, 2].map((k) => (
            <rect key={k} x={b.x + 2 + k * 2.2 + ((j.t * 9 + k) % 2)} y={pes - 0.6 - (k % 2) * 0.8 + pulo} width={1} height={0.8} />
          ))}
        </g>
      )}
      <BonecoPx tipo={b.tipo} cor={COR_TIPO[b.tipo]} x={b.x + tremor} y={pes} h={h} opacidade={aceso ? 1 : 0.28} paleta={aceso ? undefined : { K: '#000000', y: '#1a1a24', Y: '#14141c', w: '#14141c', i: '#1a1a24', I: '#14141c' }} />
      {!aceso && (
        <g fill={b.bando ? '#ff2a2a' : b.tipo === 'ligeiro' ? '#ff8a6a' : '#ffe08a'} opacity={b.bando ? 1 : Math.floor(j.t * 3 + b.id) % 4 ? 0.95 : 0.35}>
          <rect x={b.x - 1.4} y={pes - h * 0.86} width={0.9} height={0.9} />
          <rect x={b.x + 0.5} y={pes - h * 0.86} width={0.9} height={0.9} />
        </g>
      )}
      {/* o medidor do ofuscado e, cheio, o contorno de "pode bater" */}
      {aceso && !pronto && (
        <g>
          <rect x={b.x - 4} y={pes - h - 2.6} width={8} height={1.4} fill="#000000" opacity={0.7} />
          <rect x={b.x - 4} y={pes - h - 2.6} width={8 * b.ofusca} height={1.4} fill="#ffe08a" />
        </g>
      )}
      {pronto && (
        <g fill="#ffe08a" opacity={Math.floor(j.t * 8) % 2 ? 1 : 0.6}>
          {[
            [-5, -h - 2, 2.5, 0.8],
            [-5, -h - 2, 0.8, 2.5],
            [2.5, -h - 2, 2.5, 0.8],
            [4.2, -h - 2, 0.8, 2.5],
            [-5, 0.6, 2.5, 0.8],
            [-5, -1.9, 0.8, 2.5],
            [2.5, 0.6, 2.5, 0.8],
            [4.2, -1.9, 0.8, 2.5],
          ].map(([dx, dy, w, hh], k) => (
            <rect key={k} x={b.x + dx!} y={pes + dy!} width={w} height={hh} />
          ))}
        </g>
      )}
      {/* tonto do clarão: estrelinhas de pixel girando na cabeça */}
      {tonto && (
        <g fill="#fff4a0">
          {[0, 1, 2].map((k) => {
            const a = j.t * 6 + (k * Math.PI * 2) / 3;
            return <rect key={k} x={b.x + Math.cos(a) * 3.2 - 0.5} y={pes - h - 1.2 + Math.sin(a) * 0.9} width={1} height={1} />;
          })}
        </g>
      )}
      {pronto && dica && (
        <svg x={b.x + 4} y={pes - h * 0.7} width={8} height={8} viewBox="0 0 14 14" overflow="visible">
          <MaoPx />
        </svg>
      )}
    </g>
  );
}
/** A mãozinha (a mesma do ícone "mao", em rects) para dentro do svg. */
function MaoPx() {
  return (
    <g fill="#f0c890" opacity={0.95}>
      <rect x={3} y={5} width={9} height={8} />
      <rect x={3} y={1} width={2} height={5} />
      <rect x={5} y={0} width={2} height={6} />
      <rect x={7} y={0} width={2} height={6} />
      <rect x={9} y={1} width={2} height={5} />
      <rect x={0} y={6} width={3} height={3} />
      <rect x={4} y={11} width={7} height={1} fill="#8a5a3a" />
    </g>
  );
}

const FRASCO = ['.KK.', '.yy.', 'KyyK', 'yooy', 'yooy', 'KyyK'];
function FrascoPx({ cheio, className }: { cheio: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 4 6" className={className} shapeRendering="crispEdges" aria-hidden>
      <SpriteG grade={FRASCO} paleta={{ K: '#5a4a30', y: cheio ? '#c8b070' : '#4a4a50', o: cheio ? '#ffb030' : '#2a2a30' }} x={0} y={0} />
    </svg>
  );
}

export function BonecosEscuro({ lugar, antes, depois, onFim }: { lugar: Lugar; heroi?: Falante; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [medir, largura, altura] = useTamanho();
  // o pátio é sempre MUNDO de largura: a tela escala o desenho; a altura que sobra vira céu (ou corta um pouco do céu)
  const altTela = Math.max(88, (MUNDO * altura) / largura);
  const vy0 = 100 - altTela;
  const folga = Math.max(0, -vy0);
  const ceu = vy0 + 8.5 + folga * 0.4;
  const meioFaixas = (ceu + FAIXA[0]) / 2;
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const ent = useRef<{ mira: number | null; golpe: Entrada['golpe']; clarao: boolean; cima: boolean; baixo: boolean }>({ mira: null, golpe: null, clarao: false, cima: false, baixo: false });
  const arrastando = useRef(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [relogio, setRelogio] = useState(0);
  const [jaBateu, setJaBateu] = useState(false);
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

  const etapaRef = useRef(etapa);
  etapaRef.current = etapa;
  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      // só durante o jogo (na conversa de antes, o Espaço não guarda golpe nenhum)
      if (etapaRef.current !== 'jogo') return;
      const k = ev.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') ent.current.cima = true;
      else if (k === 'arrowdown' || k === 's') ent.current.baixo = true;
      else if (ev.repeat) return;
      else if (k === ' ') ent.current.golpe = 'auto';
      else if (k === 'f' || k === 'x') ent.current.clarao = true;
      else return;
      ev.preventDefault();
      desbloquear();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') ent.current.cima = false;
      if (k === 'arrowdown' || k === 's') ent.current.baixo = false;
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  }, []);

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
      const e = ent.current;
      const girar: -1 | 0 | 1 = e.cima && !e.baixo ? -1 : e.baixo && !e.cima ? 1 : 0;
      if (girar) e.mira = null;
      const novo = passo(velho, { mira: e.mira, girar, golpe: e.golpe, clarao: e.clarao }, dt);
      e.golpe = null;
      e.clarao = false;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'golpe') tocar('reflexo');
        if (av.tipo === 'caiu') {
          tocar('martelo');
          setJaBateu(true);
        }
        if (av.tipo === 'amassou') tocar('escudoMetal');
        if (av.tipo === 'chegou') tocar('dano');
        if (av.tipo === 'clarao') tocar('especial');
        if (av.tipo === 'sem-oleo') tocar('falha');
        if (av.tipo === 'fase') tocar('fase');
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

  const noMundo = (ev: React.PointerEvent) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const p = svg.createSVGPoint();
    p.x = ev.clientX;
    p.y = ev.clientY;
    const q = p.matrixTransform(m.inverse());
    return { x: q.x, y: q.y };
  };
  const apontar = (ev: React.PointerEvent, bater: boolean) => {
    if (etapa !== 'jogo') return;
    const p = noMundo(ev);
    if (!p) return;
    ent.current.mira = mirar(p.x, p.y);
    if (bater) ent.current.golpe = { x: p.x, y: p.y };
  };

  const j = jogo;
  const W = j.W;
  const flash = clarao(j) ? Math.min(1, (j.claraoAte - j.t) / 0.4) : 0;
  const bateu = j.avisos.some((a) => a.tipo === 'chegou' && j.t - a.t < 0.5);
  const faseNova = j.intervalo !== null || j.tFase < 1.2;
  const lan = { x: LANTERNA.x, y: LANTERNA.y };
  const ponta = { x: lan.x + Math.cos((j.ang * Math.PI) / 180) * 4, y: lan.y + Math.sin((j.ang * Math.PI) / 180) * 4 };
  const recarga = Math.max(0, j.recargaAte - j.t);
  // o bando está vindo (juntando no portão ou correndo) e ainda dá para acender: o botão chama
  // pisca quando o bando já está ao alcance da luz (antes disso, o clarão chega antes deles e se perde)
  const chama = j.oleo > 0 && !clarao(j) && !tontos(j) && j.bonecos.some((b) => b.bando && b.estado === 'anda' && Math.hypot(b.x - LANTERNA.x, b.y - LANTERNA.y) < alcance(j) + 15);

  return (
    <div className="flex flex-col gap-2">
      {etapa !== 'fim' && etapa !== 'antes' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            {!toque && 'BONECOS NO ESCURO - '}FASE {j.fase + (j.intervalo !== null ? 2 : 1)}/{FASES}
          </p>
          <span className="inline-flex items-center gap-0.5" aria-label={`Muralha: ${j.muro} de ${MURO}`}>
            {Array.from({ length: MURO }, (_, k) => (
              <i key={k} className="block h-2.5 w-3.5 border border-[#2a1408]" style={{ background: k < j.muro ? '#5ab0ff' : '#ffffff22' }} />
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={bateu ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'venceu') && (
          <div ref={medir} className="absolute inset-0 z-[5] overflow-hidden" style={{ containerType: 'size', background: '#05060a' }}>
            <svg
              ref={svgRef}
              viewBox={`0 ${vy0} ${W} ${altTela}`}
              preserveAspectRatio="xMidYMax meet"
              className="absolute inset-0 h-full w-full"
              shapeRendering="crispEdges"
              style={{ touchAction: 'none' }}
              aria-label="O pátio escuro"
              onPointerDown={(ev) => {
                ev.preventDefault();
                desbloquear();
                arrastando.current = true;
                ev.currentTarget.setPointerCapture?.(ev.pointerId);
                apontar(ev, true);
              }}
              onPointerMove={(ev) => arrastando.current && apontar(ev, false)}
              onPointerUp={() => (arrastando.current = false)}
              onPointerCancel={() => (arrastando.current = false)}
            >
              {/* o céu e, lá no alto, as faixas do Cassius e do Octavius (de longe) */}
              <rect y={vy0} width={W} height={altTela} fill="#0c0a14" />
              <CeuNoite x0={PORTAO_X} x1={W} y0={vy0} y1={ceu} />
              <FaixaCompanheiro quem="cassius" x0={PORTAO_X - 1} x1={W} y0={ceu} y1={meioFaixas - 0.25} t={relogio} />
              <FaixaCompanheiro quem="octavius" x0={PORTAO_X - 1} x1={W} y0={meioFaixas + 0.25} y1={FAIXA[0] - 0.5} t={relogio + 0.8} />
              {/* o pátio escuro, com o que tem num pátio de treino */}
              <PatioEscuro W={W} t={relogio} />
              <rect y={FAIXA[0]} width={W} height={0.7} fill="#5ab0ff" opacity={0.8} />
              <Facho j={j} />
              {flash > 0 && <rect y={FAIXA[0]} width={W} height={100 - FAIXA[0]} fill="#fff4c8" opacity={0.15 + flash * 0.4} />}
              {j.postes.map((p, k) => (
                <Poste key={k} x={p.x} y={p.y} />
              ))}
              {[...j.bonecos].sort((a, b) => a.y - b.y).map((b) => (
                <BonecoEscuro key={b.id} j={j} b={b} dica={!jaBateu && j.fase === 0} />
              ))}
              {/* o golpe de luz voando da lanterna até o boneco */}
              {j.golpes.map((g) => {
                const k = Math.min(1, (j.t - g.t) / VOO);
                return (
                  <g key={g.t} fill="#fff8d0">
                    {[0, 0.15, 0.3].map((d) => {
                      const f = Math.max(0, k - d);
                      return <rect key={d} x={ponta.x + (g.x - ponta.x) * f - 1} y={ponta.y + (g.y - ponta.y) * f - 1} width={2} height={2} opacity={1 - d * 2} />;
                    })}
                  </g>
                );
              })}
              {/* a muralha (o Helios em cima dela) */}
              <rect x={0} y={ceu} width={PORTAO_X - 1} height={100 - ceu} fill="#4a3c30" />
              {Array.from({ length: 12 }, (_, k) => (
                <rect key={k} x={(k % 2) * 6} y={FAIXA[0] + k * 6.5} width={10} height={0.6} fill="#2e241c" />
              ))}
              {Array.from({ length: MURO }, (_, k) => {
                const h = (100 - FAIXA[0]) / MURO;
                const y = FAIXA[0] + k * h;
                const de = k < j.muro;
                return (
                  <g key={k}>
                    <rect x={PORTAO_X - 6} y={y + 0.6} width={5} height={h - 1.2} fill={de ? '#7a6a54' : '#1e1814'} />
                    {de && <rect x={PORTAO_X - 6} y={y + 0.6} width={5} height={1} fill="#9a8a70" />}
                    {!de && <rect x={PORTAO_X - 2} y={y + h - 4} width={3} height={2} fill="#4a3c30" />}
                  </g>
                );
              })}
              <SpriteG grade={G_HELIOS} paleta={PAL_HELIOS} x={-1} y={lan.y - 19 - (etapa === 'venceu' ? Math.abs(Math.sin(relogio * 7)) * 3 : 0)} escala={24 / 52} />
              {/* a lanterna na mão, apontando para o facho */}
              <rect x={lan.x - 1.5} y={lan.y - 1.5} width={3} height={3} fill="#ffe08a" />
              <rect x={ponta.x - 0.8} y={ponta.y - 0.8} width={1.6} height={1.6} fill="#fff8d0" />
              {/* a recarga do golpe, em cima da cabeça do Helios */}
              {etapa === 'jogo' && recarga > 0 && (
                <g>
                  <rect x={lan.x - 6} y={lan.y - 23} width={12} height={1.4} fill="#000000" opacity={0.6} />
                  <rect x={lan.x - 6} y={lan.y - 23} width={12 * (1 - recarga / RECARGA)} height={1.4} fill="#ffe08a" />
                </g>
              )}
            </svg>
            {faseNova && etapa === 'jogo' && (
              <p className="surgir pointer-events-none absolute left-1/2 top-[45%] -translate-x-1/2 rounded bg-black/75 px-3 py-1 font-pixel text-sm text-[#5ab0ff] sm:text-lg">FASE {j.fase + (j.intervalo !== null ? 2 : 1)}</p>
            )}
            {etapa === 'jogo' && (
              <button
                type="button"
                aria-label={`Clarão (${j.oleo})`}
                data-chama={chama ? '1' : undefined}
                onPointerDown={(ev) => {
                  ev.preventDefault();
                  desbloquear();
                  ent.current.clarao = true;
                }}
                className={`controle-toque absolute bottom-[2%] left-[1%] flex flex-col items-center justify-center gap-[0.5cqh] rounded border-2 px-2 font-pixel text-[10px] sm:text-[12px] ${j.oleo > 0 && !tontos(j) ? 'border-[#ffe08a] text-[#ffe08a]' : 'border-white/20 bg-black/70 text-white/40'}`}
                style={{ touchAction: 'none', height: 'max(17cqh, 3.4rem)', minWidth: 'max(15cqh, 4.4rem)', background: chama && Math.floor(relogio * 5) % 2 ? '#ffe08a55' : j.oleo > 0 ? '#000000bf' : undefined, boxShadow: chama && Math.floor(relogio * 5) % 2 ? '0 0 0 3px #ff2a2a' : undefined }}
              >
                <span className="flex items-end gap-1">
                  <Icone nome="sol" className="h-[6cqh] min-h-4 w-auto" />
                  {Array.from({ length: 2 }, (_, k) => (
                    <FrascoPx key={k} cheio={k < j.oleo} className="h-[5cqh] min-h-3.5 w-auto" />
                  ))}
                </span>
                CLARÃO
              </button>
            )}
            {etapa === 'venceu' && <VitoriaTreino titulo="A LUZ SEGUROU!" onFim={() => setEtapa('fim')} cor="#5ab0ff" />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo="A FAIXA DE BAIXO CAIU"
                linha={j.motivo === 'poste' ? 'ATRÁS DO POSTE A LUZ NÃO PEGA. ESPERE ELE SAIR.' : j.motivo === 'ligeiro' ? 'O LIGEIRO PRIMEIRO: ELE CORRE NO ESCURO.' : j.motivo === 'perto' ? 'O MAIS PERTO PRIMEIRO: LUZ NELE ATÉ CAIR.' : 'OLHOS VERMELHOS JUNTOS? GUARDE O CLARÃO PARA O BANDO.'}
                desenho={<DicaEscuro motivo={j.motivo ?? 'muitos'} />}
                onDeNovo={() => {
                  const nj = recomecarFase(jogoRef.current);
                  jogoRef.current = nj;
                  setJogo(nj);
                  ent.current = { mira: null, golpe: null, clarao: false, cima: false, baixo: false };
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Arraste (ou setas) para virar a luz - clique no boneco ofuscado (ou Espaço) - F: clarão</p>}
    </div>
  );
}

function DicaEscuro({ motivo }: { motivo: 'poste' | 'ligeiro' | 'muitos' | 'perto' }) {
  return (
    <svg viewBox="0 0 64 26" className="h-[26cqh] w-auto" shapeRendering="crispEdges" aria-hidden>
      <rect width={64} height={26} fill="#0a0b10" />
      <SpriteG grade={G_HELIOS} paleta={PAL_HELIOS} x={0} y={4} escala={18 / 52} />
      <rect x={13} y={10} width={2} height={2} fill="#ffe08a" />
      {motivo === 'muitos' ? (
        <>
          <rect x={14} y={0} width={50} height={26} fill="#fff4c8" opacity={0.35} />
          {[24, 38, 52].map((x, k) => (
            <g key={x}>
              <BonecoPx tipo={k === 1 ? 'ligeiro' : 'palha'} cor="#ffd23a" x={x} y={10 + k * 6} h={9} />
              <rect x={x + 3} y={k * 6 - 1} width={1} height={1} fill="#fff4a0" />
              <rect x={x - 4} y={k * 6} width={1} height={1} fill="#fff4a0" />
            </g>
          ))}
        </>
      ) : (
        <>
          {Array.from({ length: 12 }, (_, k) => (
            <rect key={k} x={16 + k * 2.5} y={9 - k * 0.35} width={2.5} height={2 + k * 0.7} fill="#fff0b0" opacity={motivo === 'poste' && k > 7 ? 0 : 0.3} />
          ))}
          {motivo === 'poste' ? (
            <>
              <Poste x={36} y={14} />
              <BonecoPx tipo="palha" cor="#ffd23a" x={44} y={17} h={10} opacidade={0.35} />
            </>
          ) : motivo === 'perto' ? (
            <>
              <BonecoPx tipo="palha" cor="#ffd23a" x={28} y={15} h={10} />
              <rect x={23} y={2} width={10} height={1.4} fill="#ffe08a" />
              <BonecoPx tipo="palha" cor="#ffd23a" x={56} y={21} h={10} opacidade={0.35} />
            </>
          ) : (
            <>
              <BonecoPx tipo="ligeiro" cor="#ff5a4a" x={40} y={17} h={10} />
              <BonecoPx tipo="palha" cor="#ffd23a" x={56} y={21} h={10} opacidade={0.35} />
            </>
          )}
        </>
      )}
    </svg>
  );
}
