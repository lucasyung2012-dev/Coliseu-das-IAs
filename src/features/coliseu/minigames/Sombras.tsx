import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import {
  alturaDoPulo,
  centroDoFacho,
  distraida,
  esconderijoAqui,
  GAIVOTA_VOO,
  montarFase,
  novoJogo,
  passo,
  posicaoDaPatrulha,
  sentinelaDaGaivota,
  type Entrada,
  type Esconderijo,
  type Fase,
  type Jogo,
  type PegoPor,
  type Variante,
} from '@/game/historia/minigames/furtivo';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { Joystick } from '@/ui/Joystick';
import { BotaoSegurar } from './Controles';
import { BrilhoPx } from './PixelTreino';

/**
 * SOMBRAS (refeito em 03/12/2026): passar sem ser visto, numa fase de lado que anda com a câmera.
 * Antes era uma faixa escrita "ANDE!"/"PARADO!" e o mesmo cais nos três capítulos. Agora cada
 * lugar tem o seu jeito: o facho do farol no porto, a lanterna do Caçador (que finge) nos telhados,
 * as patrulhas com lanterna nas catacumbas. Lógica em game/historia/minigames/furtivo.ts.
 */

const TITULO: Record<Variante, string> = {
  porto: 'ATÉ O GUINCHO, SEM O FAROL TE VER',
  telhados: 'PELAS SOMBRAS DAS CHAMINÉS',
  catacumbas: 'PASSE PELA PATRULHA',
};
const GUARDA: Record<Variante, Falante> = { porto: 'marinheiro', telhados: 'guarda', catacumbas: 'guarda' };
const CHAO = 82; // % da altura onde fica o chão (no toque, mais alto: os botões ficam embaixo)
/** no toque, quanto fica livre embaixo do chão para os botões (px) */
const LIVRE_TOQUE = 132;

/** O que a tela de derrota diz (e desenha) sobre quem pegou. */
const PEGO: Record<PegoPor, { titulo: string; dica: string }> = {
  farol: { titulo: 'O FAROL TE VIU!', dica: 'Espere a luz passar atrás de um caixote.' },
  ronda: { titulo: 'A RONDA TE ALCANÇOU!', dica: 'Não espere demais: a ronda vem atrás.' },
  sentinela: { titulo: 'A SENTINELA TE VIU!', dica: 'Solte a gaivota e passe enquanto ele olha para ela.' },
  patrulha: { titulo: 'A PATRULHA TE VIU!', dica: 'Passe pelas costas da lanterna.' },
  cacador: { titulo: 'O CAÇADOR TE VIU!', dica: 'A coruja piou: fique atrás da chaminé.' },
  caiu: { titulo: 'CAIU NO VÃO!', dica: 'Pule da beirada do telhado.' },
};

/** A faixa de crânios do ossuário (12 x 4 pixels, repete). */
const OSSOS = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 6" shape-rendering="crispEdges"><rect width="14" height="6" fill="#14110f"/><rect x="1" y="1" width="1" height="1" fill="#a89e88"/><rect x="2" y="1" width="1" height="1" fill="#a89e88"/><rect x="3" y="1" width="1" height="1" fill="#a89e88"/><rect x="10" y="1" width="1" height="1" fill="#a89e88"/><rect x="11" y="1" width="1" height="1" fill="#a89e88"/><rect x="12" y="1" width="1" height="1" fill="#a89e88"/><rect x="0" y="2" width="1" height="1" fill="#a89e88"/><rect x="2" y="2" width="1" height="1" fill="#a89e88"/><rect x="4" y="2" width="1" height="1" fill="#a89e88"/><rect x="9" y="2" width="1" height="1" fill="#a89e88"/><rect x="11" y="2" width="1" height="1" fill="#a89e88"/><rect x="13" y="2" width="1" height="1" fill="#a89e88"/><rect x="0" y="3" width="1" height="1" fill="#a89e88"/><rect x="1" y="3" width="1" height="1" fill="#a89e88"/><rect x="2" y="3" width="1" height="1" fill="#a89e88"/><rect x="3" y="3" width="1" height="1" fill="#a89e88"/><rect x="4" y="3" width="1" height="1" fill="#a89e88"/><rect x="6" y="3" width="1" height="1" fill="#a89e88"/><rect x="7" y="3" width="1" height="1" fill="#a89e88"/><rect x="9" y="3" width="1" height="1" fill="#a89e88"/><rect x="10" y="3" width="1" height="1" fill="#a89e88"/><rect x="11" y="3" width="1" height="1" fill="#a89e88"/><rect x="12" y="3" width="1" height="1" fill="#a89e88"/><rect x="13" y="3" width="1" height="1" fill="#a89e88"/><rect x="1" y="4" width="1" height="1" fill="#a89e88"/><rect x="3" y="4" width="1" height="1" fill="#a89e88"/><rect x="5" y="4" width="1" height="1" fill="#a89e88"/><rect x="6" y="4" width="1" height="1" fill="#a89e88"/><rect x="7" y="4" width="1" height="1" fill="#a89e88"/><rect x="8" y="4" width="1" height="1" fill="#a89e88"/><rect x="10" y="4" width="1" height="1" fill="#a89e88"/><rect x="12" y="4" width="1" height="1" fill="#a89e88"/><rect x="5" y="5" width="1" height="1" fill="#a89e88"/><rect x="8" y="5" width="1" height="1" fill="#a89e88"/></svg>',
)}`;

/** As prateleiras de crânios (lóculos) da parede de cima das catacumbas (24 x 12, repete). */
const LOCULOS = (() => {
  const r: string[] = ['<rect width="24" height="12" fill="#1a1714"/>'];
  const px = (x: number, y: number, w: number, h: number, c: string) => r.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
  for (const [lx, cranios] of [
    [1, 2],
    [13, 1],
  ] as const) {
    px(lx, 2, 10, 8, '#0a0807');
    px(lx, 10, 10, 1, '#3a342c');
    for (let k = 0; k < cranios; k++) {
      // um crânio de 4 x 4: a calota, os dois olhos fundos e os dentes
      const cx = lx + 1 + k * 5;
      px(cx, 4, 4, 4, '#8a806c');
      px(cx, 4, 1, 1, '#1a1714');
      px(cx + 3, 4, 1, 1, '#1a1714');
      px(cx + 1, 5, 1, 1, '#0a0807');
      px(cx + 2, 5, 1, 1, '#0a0807');
      px(cx, 7, 1, 1, '#0a0807');
      px(cx + 3, 7, 1, 1, '#0a0807');
      px(cx + 1, 8, 2, 1, '#6a604e');
    }
    if (cranios === 1) px(lx + 5, 9, 4, 1, '#6a604e');
  }
  px(0, 0, 24, 1, '#24201b');
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 12" shape-rendering="crispEdges">${r.join('')}</svg>`)}`;
})();
/** O teto em abóbada das catacumbas: pedras e as nervuras dos arcos (32 x 16, repete). */
const ABOBADA = (() => {
  const r: string[] = ['<rect width="32" height="16" fill="#110e0c"/>'];
  const px = (x: number, y: number, w: number, h: number, c: string) => r.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
  for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 ? 0 : 4; x < 32; x += 8) px(x, y, 7, 3, '#17130f');
  // o arco: desce em degraus dos dois lados até o pilar
  [
    [0, 10, 3],
    [3, 12, 3],
    [6, 13, 4],
    [10, 14, 12],
    [22, 13, 4],
    [26, 12, 3],
    [29, 10, 3],
  ].forEach(([x, y, w]) => px(x!, y!, w!, 2, '#2a241e'));
  px(0, 0, 2, 16, '#2a241e');
  px(30, 0, 2, 16, '#2a241e');
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 16" shape-rendering="crispEdges">${r.join('')}</svg>`)}`;
})();

/** A lua em pixel (só no porto: os telhados já têm a do cenário). */
function LuaPixel() {
  const g = ['..WWWW..', '.WWWWWW.', 'WWWGWWWW', 'WWWWWGWW', 'WGWWWWWW', 'WWWWWWWW', '.WWWGWW.', '..WWWW..'];
  return (
    <svg viewBox="0 0 8 8" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      {g.flatMap((l, y) => [...l].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={c === 'G' ? '#cfc6a8' : '#f4ecd0'} />)))}
    </svg>
  );
}

/** O piado da coruja: três risquinhos saindo do bico. */
function Piado() {
  return (
    <svg viewBox="0 0 8 8" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={1} width={2} height={1} fill="#f2c14e" />
      <rect x={2} y={0} width={1} height={1} fill="#f2c14e" />
      <rect x={1} y={4} width={4} height={1} fill="#f2c14e" />
      <rect x={0} y={7} width={2} height={1} fill="#f2c14e" />
      <rect x={2} y={8} width={1} height={1} fill="#f2c14e" />
    </svg>
  );
}

/** O desenho da dica da derrota: quem pegou e o que fazer (cresce com a tela: `tam` px por figura). */
function DicaPego({ por, heroi, variante, tam }: { por: PegoPor; heroi: Falante; variante: Variante; tam: number }) {
  const ic = (nome: Parameters<typeof Icone>[0]['nome'], f = 1) => (
    <span className="block" style={{ width: tam * 0.8 * f }}>
      <Icone nome={nome} className="w-full" />
    </span>
  );
  const quem = (escuro = false) => (
    <span className="block" style={{ width: tam, filter: escuro ? 'brightness(0.35) saturate(0.5)' : undefined }}>
      <Retrato quem={heroi} />
    </span>
  );
  const nicho = (dentro: boolean) => (
    <span className="relative block" style={{ width: tam * 1.1 }}>
      <Nicho />
      {dentro && <span className="absolute bottom-0 left-[8%] block w-[84%]">{quem(true)}</span>}
    </span>
  );
  const guarda = (cego = false) => (
    <span className="relative block" style={{ width: tam, filter: cego ? 'brightness(0.6)' : undefined }}>
      <Retrato quem={GUARDA[variante]} espelhar />
      <span className="absolute block w-[34%]" style={{ top: cego ? '4%' : '38%', left: '-14%' }}>
        <Icone nome="lanterna" className="w-full" />
      </span>
    </span>
  );
  if (variante === 'catacumbas') {
    // o vigia: passe quando ele vira a lanterna para o túnel do lado
    if (por === 'sentinela') return <div className="flex items-end" style={{ gap: tam * 0.25 }}>{guarda(true)}{quem()}{ic('dir', 0.6)}</div>;
    // a ronda de trás: ela vem andando atrás, não fique parado
    if (por === 'ronda')
      return (
        <div className="flex items-end" style={{ gap: tam * 0.25 }}>
          <span className="relative block" style={{ width: tam }}>
            <Retrato quem={GUARDA[variante]} />
            <span className="absolute block w-[34%]" style={{ top: '38%', right: '-14%' }}>
              <Icone nome="lanterna" className="w-full" />
            </span>
          </span>
          {ic('dir', 0.6)}
          {quem()}
          {ic('dir', 0.6)}
        </div>
      );
    // a patrulha: espere no nicho a luz passar
    return <div className="flex items-end" style={{ gap: tam * 0.25 }}>{guarda()}{ic('esq', 0.6)}{nicho(true)}</div>;
  }
  if (por === 'sentinela') return <div className="flex items-end" style={{ gap: tam * 0.25 }}>{ic('ave')}{quem()}<span className="block opacity-70" style={{ width: tam }}><Retrato quem="marinheiro" espelhar /></span></div>;
  if (por === 'caiu') return <div className="flex items-end" style={{ gap: tam * 0.25 }}>{quem()}{ic('pular')}<span className="block bg-[#03040a]" style={{ width: tam, height: tam * 0.5 }} /></div>;
  if (por === 'cacador') return <div className="flex items-end" style={{ gap: tam * 0.25 }}><span className="block" style={{ width: tam }}><Retrato quem="lumen" /></span>{ic('lanterna')}{quem()}</div>;
  return <div className="flex items-end" style={{ gap: tam * 0.25 }}>{ic(por === 'farol' ? 'torre' : 'lanterna')}{quem()}{ic('caixote')}</div>;
}

/** O que a tela de derrota diz nas catacumbas (lá a "sentinela" é o vigia que vira). */
const PEGO_CATACUMBAS: Partial<Record<PegoPor, { titulo: string; dica: string }>> = {
  ronda: { titulo: 'A RONDA TE ALCANÇOU!', dica: 'Não espere demais: a ronda vem atrás.' },
  sentinela: { titulo: 'O VIGIA TE VIU!', dica: 'Passe quando ele virar a lanterna para o lado.' },
  patrulha: { titulo: 'A PATRULHA TE VIU!', dica: 'Espere no nicho a luz passar.' },
};

/** Um cone de luz em degraus de pixel (sem borda lisa): do guarda (x0) até x1, abrindo para baixo. */
function ConePx({ x0, x1, yTop0, yTop1, yBot0, yBot1, ps, cor, forte }: { x0: number; x1: number; yTop0: number; yTop1: number; yBot0: number; yBot1: number; ps: number; cor: string; forte: string }) {
  const n = Math.max(1, Math.round(Math.abs(x1 - x0) / (ps * 2)));
  const passo = (x1 - x0) / n;
  const q = (v: number) => Math.round(v / ps) * ps;
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const f = (k + 0.5) / n;
        const xa = q(x0 + passo * k);
        const xb = q(x0 + passo * (k + 1));
        const top = q(yTop0 + (yTop1 - yTop0) * f);
        const bot = q(yBot0 + (yBot1 - yBot0) * f);
        return <rect key={k} x={Math.min(xa, xb)} y={top} width={Math.abs(xb - xa)} height={Math.max(ps, bot - top)} fill={k < n * 0.45 ? forte : cor} />;
      })}
    </>
  );
}

/** Qual jeito usar, pelo lugar e por quem vigia. */
export function varianteDoFurtivo(lugar: Lugar, vigia: string): Variante {
  if (vigia.toLowerCase().includes('caçador') || lugar.includes('telhado')) return 'telhados';
  if (lugar.includes('catacumba')) return 'catacumbas';
  return 'porto';
}

function Caixote() {
  return (
    <svg viewBox="0 0 16 14" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={0} width={16} height={14} fill="#6a4424" />
      <rect x={0} y={0} width={16} height={2} fill="#8a5a30" />
      <rect x={0} y={6} width={16} height={2} fill="#8a5a30" />
      <rect x={0} y={12} width={16} height={2} fill="#4a2e18" />
      <rect x={0} y={0} width={2} height={14} fill="#4a2e18" />
      <rect x={14} y={0} width={2} height={14} fill="#4a2e18" />
      {[3, 5, 7, 9, 11].map((k) => (
        <rect key={k} x={k} y={k - 1} width={2} height={2} fill="#4a2e18" />
      ))}
      <rect x={3} y={3} width={4} height={1} fill="#c8a070" opacity={0.5} />
    </svg>
  );
}
function Barril() {
  return (
    <svg viewBox="0 0 12 16" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={1} y={1} width={10} height={14} fill="#7a4a24" />
      <rect x={0} y={3} width={12} height={10} fill="#7a4a24" />
      <rect x={0} y={3} width={12} height={1} fill="#3a3a44" />
      <rect x={0} y={12} width={12} height={1} fill="#3a3a44" />
      <rect x={1} y={7} width={10} height={1} fill="#3a3a44" />
      <rect x={3} y={1} width={1} height={14} fill="#5a3418" />
      <rect x={7} y={1} width={1} height={14} fill="#5a3418" />
      <rect x={2} y={0} width={8} height={1} fill="#a87a48" />
    </svg>
  );
}
function Chamine() {
  return (
    <svg viewBox="0 0 12 24" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={1} y={3} width={10} height={21} fill="#6a3a2a" />
      {Array.from({ length: 10 }, (_, r) => (
        <g key={r}>
          <rect x={1} y={4 + r * 2} width={10} height={1} fill="#4a261a" />
          <rect x={r % 2 ? 4 : 7} y={3 + r * 2} width={1} height={1} fill="#4a261a" />
        </g>
      ))}
      <rect x={0} y={1} width={12} height={3} fill="#8a5040" />
      <rect x={3} y={0} width={6} height={1} fill="#2a1a14" />
    </svg>
  );
}
function Nicho() {
  return (
    <svg viewBox="0 0 14 22" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={2} width={14} height={20} fill="#2a2622" />
      <rect x={2} y={0} width={10} height={2} fill="#2a2622" />
      <rect x={2} y={3} width={10} height={19} fill="#0c0a09" />
      <rect x={3} y={2} width={8} height={1} fill="#0c0a09" />
      {/* os ossos no fundo do nicho */}
      <rect x={3} y={18} width={4} height={1} fill="#8a806c" />
      <rect x={8} y={19} width={3} height={1} fill="#8a806c" />
      <rect x={4} y={15} width={3} height={2} fill="#a89e88" />
      <rect x={5} y={16} width={1} height={1} fill="#0c0a09" />
    </svg>
  );
}

/**
 * O anel do ESCONDER: mostra que é de SEGURAR. Vazio, com um tracinho girando quando há esconderijo
 * aqui; segurando, ele enche; escondido de verdade, fica verde e cheio.
 */
function AnelSegurar({ cheio, escondido, chama }: { cheio: boolean; escondido: boolean; chama: boolean }) {
  // um anel de 12 blocos em pixel (de cima, no sentido do relógio)
  const blocos: [number, number][] = [
    [5, 0], [7, 1], [9, 3], [10, 5], [9, 7], [7, 9], [5, 10], [3, 9], [1, 7], [0, 5], [1, 3], [3, 1],
  ];
  const cor = escondido ? '#7ae07a' : '#f2c14e';
  return (
    <svg viewBox="0 0 12 12" className="block w-5 shrink-0" shapeRendering="crispEdges" aria-hidden>
      {blocos.map(([x, y], k) => (
        <rect
          key={k}
          x={x}
          y={y}
          width={2}
          height={2}
          fill={cheio || escondido ? cor : '#5a4a2a'}
          style={{ transition: `fill 0.05s linear ${cheio ? k * 0.02 : 0}s` }}
          className={chama && !cheio && k % 3 === 0 ? 'piscar' : undefined}
        />
      ))}
      {/* o dedo segurando: um ponto no meio */}
      <rect x={4} y={4} width={4} height={4} fill={cheio || escondido ? cor : '#8a7a4a'} />
    </svg>
  );
}

function DesenhoEsconderijo({ e }: { e: Esconderijo }) {
  if (e.tipo === 'caixote') return <Caixote />;
  if (e.tipo === 'barril') return <Barril />;
  if (e.tipo === 'chamine') return <Chamine />;
  return <Nicho />;
}
/** A altura de cada esconderijo, em unidades do chão. */
const ALTURA: Record<Esconderijo['tipo'], number> = { caixote: 1.25, barril: 1.4, chamine: 2.6, nicho: 2.5 };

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

export function Sombras({
  lugar,
  heroi,
  vigia,
  antes,
  depois,
  onFim,
}: {
  lugar: Lugar;
  heroi: Falante;
  vigia: string;
  antes?: Fala[];
  depois: Fala[];
  onFim: () => void;
}) {
  const variante = varianteDoFurtivo(lugar, vigia);
  const [fase, setFase] = useState<Fase>(() => montarFase(variante));
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo(fase));
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const ent = useRef<Entrada>({ andar: 0, esconder: false, pular: false, gaivota: false });
  const dir = useRef({ esq: false, dir: false });
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const joy = useRef({ cima: false, baixo: false });
  /** segurando o ESCONDER (o anel do botão enche) */
  const [segurando, setSegurando] = useState(false);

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
  }, [etapa]);

  const chao = toque ? Math.max(66, Math.min(84, 100 - (LIVRE_TOQUE / Math.max(1, tela.h)) * 100)) : CHAO;
  const atualizarAndar = () => (ent.current.andar = (dir.current.dir ? 1 : 0) - (dir.current.esq ? 1 : 0));

  // Teclado: setas andam, seta p/ baixo esconde (segurando), seta p/ cima ou espaço pula, G solta a gaivota.
  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (ev.repeat && ['arrowup', 'w', ' ', 'g', 'e'].includes(k)) return void ev.preventDefault();
      if (['arrowleft', 'a'].includes(k)) dir.current.esq = true;
      else if (['arrowright', 'd'].includes(k)) dir.current.dir = true;
      else if (['arrowdown', 's'].includes(k)) {
        ent.current.esconder = true;
        setSegurando(true);
      }
      else if (['arrowup', 'w', ' '].includes(k)) ent.current.pular = true;
      else if (k === 'g' || k === 'e') ent.current.gaivota = true;
      else return;
      ev.preventDefault();
      desbloquear();
      atualizarAndar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) dir.current.esq = false;
      if (['arrowright', 'd'].includes(k)) dir.current.dir = false;
      if (['arrowdown', 's'].includes(k)) {
        ent.current.esconder = false;
        setSegurando(false);
      }
      atualizarAndar();
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  }, []);

  // O relógio.
  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, ent.current, dt);
      ent.current.pular = false;
      ent.current.gaivota = false;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'visto' || av.tipo === 'caiu') tocar('falha');
        if (av.tipo === 'trecho') tocar('selecionar');
        if (av.tipo === 'gaivota') tocar('esquiva');
        if (av.tipo === 'coruja') tocar('pergunta');
      }
      setJogo(novo);
      if (novo.fim === 'chegou') {
        tocar('fanfarra');
        setEtapa('venceu');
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

  // o momento da vitória: um instante de festa antes das falas
  useEffect(() => {
    if (etapa !== 'venceu' || pausado) return;
    const id = window.setTimeout(() => setEtapa('fim'), 1400);
    return () => window.clearTimeout(id);
  }, [etapa, pausado]);

  // A câmera: o herói um pouco à esquerda do meio (para ver o que vem).
  // o tamanho das coisas vem da ALTURA da tela, e sempre cabem uns 13 de fase de lado (no iPad, o
  // herói não fica gigante; no celular deitado, cabe mais fase)
  // (rodada 5) na tela alta (iPad) as coisas crescem: cabem ~10,5 de fase de lado em vez de 13
  const VIS = tela.w / Math.min(tela.h / (tela.w / tela.h < 1.8 ? 6.4 : 7.4), tela.w / 10.5);
  const u = tela.w / VIS; // pixels por unidade
  // no toque, a faixa da esquerda é do joystick: o herói (e o farol) ficam à direita dela
  const folga = toque && tela.w > tela.h ? Math.min(VIS * 0.3, 176 / u) : 0;
  const camX = Math.max(-folga, Math.min(fase.comprimento + 1 - VIS, jogo.x - folga - (VIS - folga) * 0.34));
  const farolX = folga ? Math.min(0.4, (folga * u) / tela.w + 0.04) : 0.06; // fração da largura
  const xs = (x: number) => `${((x - camX) / VIS) * 100}%`;
  const larg = (w: number) => `${(w / VIS) * 100}%`;
  const alto = (h: number) => `${((h * u) / tela.h) * 100}%`;
  const chaoPx = (tela.h * chao) / 100;

  const visto = jogo.avisos.find((a) => (a.tipo === 'visto' || a.tipo === 'caiu') && jogo.t - a.t < 1.2);
  const trechoAviso = jogo.avisos.find((a) => a.tipo === 'trecho' && jogo.t - a.t < 1.6);
  const gaivota = jogo.avisos.find((a) => a.tipo === 'gaivota' && jogo.t - a.t < 1.6);
  const cac = jogo.cacador;
  const corujaPia = fase.cacador && cac.etapa === 'avisando' && cac.verdade;
  const aqui = esconderijoAqui(fase, jogo.x);
  const andando = ent.current.andar !== 0 && !jogo.escondido && jogo.t >= jogo.paradoAte;
  const gaivotaUtil = fase.gaivota && !jogo.gaivotaUsada && (() => {
    const k = sentinelaDaGaivota(fase, jogo.x);
    return k >= 0 && fase.patrulhas[k]!.a - jogo.x < 6.5;
  })();
  const naBeira = fase.vaos.some((v) => jogo.x < v.x && v.x - jogo.x < 0.4);

  const botaoSegurar = (rotulo: ReactNode, onDown: () => void, onUp: () => void, extra = '', aria = '') => (
    <BotaoSegurar aria={aria} onDown={onDown} onUp={onUp} className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`} style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '3.6rem' }}>
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px] lg:text-sm">{TITULO[variante]}</p>
        <span className="flex shrink-0 items-center gap-2">
          {/* os 3 trechos */}
          <span className="flex gap-1" aria-label={`Trecho ${jogo.trecho + 1} de 3`}>
            {[0, 1, 2].map((k) => (
              <span key={k} className={`block h-2 w-4 border border-[#c8962a] ${k < jogo.trecho ? 'bg-[#c8962a]' : k === jogo.trecho ? 'bg-[#c8962a]/50' : 'bg-black/50'}`} />
            ))}
          </span>
          <span className="inline-flex items-center gap-0.5" aria-label={`${jogo.vidas} chances`}>
            {[0, 1, 2].map((k) => (
              <span key={k} className={k < jogo.vidas ? '' : 'opacity-25'}>
                <Icone nome="coracao" className="inline-block w-3.5 align-middle lg:w-5" />
              </span>
            ))}
          </span>
        </span>
      </div>
      )}
      <Palco lugar={lugar} className={visto && etapa === 'jogo' ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa !== 'antes' && etapa !== 'fim' && (
          <div ref={palcoRef} className="absolute inset-0 z-[5] overflow-hidden">
            {/* a noite em cima do cenário */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: variante === 'porto' ? '#070c22e0' : variante === 'catacumbas' ? '#080605f0' : '#070a1a90' }}
              aria-hidden
            />
            {/* a lua (porto e telhados) e o farol lá no fundo */}
            {variante === 'porto' && (
              <span className="pointer-events-none absolute right-[14%] top-[14%] block w-[4%]" aria-hidden>
                <LuaPixel />
              </span>
            )}
            {variante === 'porto' && (
              <svg viewBox="0 0 10 30" className="pointer-events-none absolute w-[4%]" style={{ left: `${farolX * 100}%`, bottom: `${100 - chao + 20}%` }} shapeRendering="crispEdges" aria-hidden>
                <rect x={2} y={8} width={6} height={22} fill="#d8d0c0" />
                {[10, 16, 22].map((y) => (
                  <rect key={y} x={2} y={y} width={6} height={3} fill="#a83224" />
                ))}
                <rect x={1} y={4} width={8} height={4} fill="#3a3a44" />
                <rect x={2} y={5} width={6} height={2} fill="#fff4b0" />
                <rect x={0} y={3} width={10} height={1} fill="#2a2a34" />
              </svg>
            )}

            {/* o chão de cada lugar */}
            <div className="absolute inset-x-0 bottom-0" style={{ top: `${chao}%` }}>
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor: variante === 'porto' ? '#4a3220' : variante === 'telhados' ? '#7a3a26' : '#2e2a25',
                  backgroundImage:
                    variante === 'porto'
                      ? 'repeating-linear-gradient(90deg, #00000055 0 2px, transparent 2px 100%), linear-gradient(#6a4a2c 0 10%, transparent 10%)'
                      : variante === 'telhados'
                        ? 'repeating-linear-gradient(90deg, #00000040 0 3px, transparent 3px 100%), repeating-linear-gradient(#a0503400 0 40%, #5a281a 40% 50%)'
                        : 'repeating-linear-gradient(90deg, #00000060 0 2px, transparent 2px 100%), linear-gradient(#4a443c 0 8%, transparent 8%)',
                  backgroundSize: `${u * (variante === 'telhados' ? 0.6 : 1.2)}px 100%, 100% ${variante === 'telhados' ? u * 0.5 : 100}px`,
                  backgroundPosition: `${-camX * u}px 0, 0 0`,
                }}
              />
            </div>
            {/* a parede de trás das catacumbas */}
            {variante === 'catacumbas' && (
              <div
                className="pointer-events-none absolute inset-x-0"
                style={{ top: '18%', bottom: `${100 - chao}%`, backgroundColor: '#1e1b18', backgroundImage: 'repeating-linear-gradient(#00000055 0 2px, transparent 2px 100%), repeating-linear-gradient(90deg, #00000044 0 2px, transparent 2px 100%)', backgroundSize: `100% ${u * 0.5}px, ${u * 0.9}px 100%`, backgroundPosition: `0 0, ${-camX * u}px 0` }}
                aria-hidden
              />
            )}
            {/* o teto em abóbada e, na parede de cima, as prateleiras de crânios (andam com a câmera) */}
            {variante === 'catacumbas' && (
              <>
                <div className="pointer-events-none absolute inset-x-0 top-0" style={{ height: '18%', backgroundImage: `url("${ABOBADA}")`, backgroundSize: `${u * 3.2}px 100%`, backgroundPosition: `${-camX * u * 0.8}px 0`, imageRendering: 'pixelated' }} aria-hidden />
                <div className="pointer-events-none absolute inset-x-0" style={{ top: '18%', height: `max(0px, ${chao - ((u * 3.1) / tela.h) * 100 - 18}%)`, backgroundImage: `url("${LOCULOS}")`, backgroundSize: `${u * 2.4}px ${u * 1.2}px`, backgroundPosition: `${-camX * u}px bottom`, imageRendering: 'pixelated', opacity: 0.8 }} aria-hidden />
              </>
            )}
            {/* o ossuário: uma faixa de crânios e ossos na parede (anda com a câmera) */}
            {variante === 'catacumbas' && (
              <div
                className="pointer-events-none absolute inset-x-0"
                style={{ top: `${chao - ((u * 3.1) / tela.h) * 100}%`, height: u * 0.45, backgroundImage: `url("${OSSOS}")`, backgroundSize: `${u * 1.05}px ${u * 0.45}px`, backgroundPosition: `${-camX * u}px 0`, imageRendering: 'pixelated', opacity: 0.75 }}
                aria-hidden
              />
            )}
            {/* os vãos entre os telhados */}
            {fase.vaos.map((v) => (
              <span key={`vao-${v.x}`} className="absolute bottom-0 block bg-[#03040a]" style={{ left: xs(v.x), width: larg(v.w), top: `${chao}%` }} aria-hidden>
                <span className="absolute inset-x-0 top-0 block h-[3px] bg-[#000]" />
              </span>
            ))}
            {/* a chegada */}
            <div className="pointer-events-none absolute" style={{ left: xs(fase.comprimento - 0.6), bottom: `${100 - chao}%`, width: larg(1.6) }} aria-hidden>
              {variante === 'porto' ? (
                <svg viewBox="0 0 16 18" className="block w-full" shapeRendering="crispEdges">
                  <rect x={7} y={6} width={2} height={12} fill="#5a3a1c" />
                  <rect x={2} y={1} width={12} height={12} fill="none" stroke="#8a6a3a" strokeWidth={2} />
                  <rect x={7} y={1} width={2} height={12} fill="#8a6a3a" />
                  <rect x={2} y={6} width={12} height={2} fill="#8a6a3a" />
                  <rect x={6} y={5} width={4} height={4} fill="#c8962a" />
                </svg>
              ) : variante === 'telhados' ? (
                <svg viewBox="0 0 16 20" className="block w-full" shapeRendering="crispEdges">
                  <rect x={2} y={4} width={12} height={16} fill="#5a4a5a" />
                  <rect x={0} y={2} width={16} height={3} fill="#3a2a3a" />
                  <rect x={6} y={10} width={4} height={10} fill="#ffd04a" opacity={0.85} />
                </svg>
              ) : (
                <svg viewBox="0 0 16 22" className="block w-full" shapeRendering="crispEdges">
                  <rect x={0} y={0} width={16} height={22} fill="#3a342e" />
                  <rect x={3} y={4} width={10} height={18} fill="#ffb84a" opacity={0.8} />
                  <rect x={4} y={2} width={8} height={2} fill="#ffb84a" opacity={0.6} />
                </svg>
              )}
            </div>

            {/* os esconderijos (o nicho fica atrás do herói; o resto, na frente quando ele se esconde) */}
            {fase.esconderijos.map((e) => (
              <div
                key={`esc-${e.x}`}
                className="pointer-events-none absolute"
                style={{ left: xs(e.x), bottom: `${100 - chao}%`, width: larg(e.w), height: alto(ALTURA[e.tipo]), translate: '-50% 0', zIndex: e.tipo === 'nicho' ? 2 : jogo.escondido && aqui === e ? 12 : 6 }}
                aria-hidden
              >
                {e.tipo === 'chamine' && <span className="absolute -bottom-[2%] left-[40%] block h-[8%] w-[220%] bg-black/55" />}
                <div className="absolute inset-x-0 bottom-0 flex h-full items-end">
                  <DesenhoEsconderijo e={e} />
                </div>
                {aqui === e && !jogo.escondido && <span className="absolute -top-[16%] left-1/2 block w-[40%] -translate-x-1/2 animate-bounce font-pixel text-[9px] "><Icone nome="baixo" className="block w-full" /></span>}
              </div>
            ))}

            {/* os fachos de luz */}
            {fase.fachos.map((f, k) => {
              const c = centroDoFacho(f, jogo.t);
              const cx = (c - camX) * u;
              const meia = (f.w / 2) * u;
              const topoX = variante === 'porto' ? tela.w * (farolX + 0.02) : cx;
              const topoY = variante === 'porto' ? tela.h * ((chao - 20) / 100) - tela.w * 0.04 * 2.5 : tela.h * 0.2;
              return (
                <svg key={`facho-${k}`} className="pointer-events-none absolute inset-0 z-[8] h-full w-full" shapeRendering="crispEdges" aria-hidden>
                  {Array.from({ length: 12 }, (_, b) => {
                    // o facho em 12 degraus retos, do farol até o chão
                    const ps = Math.max(2, Math.round(u / 10));
                    const q = (v: number) => Math.round(v / ps) * ps;
                    const fa = b / 12;
                    const fb = (b + 1) / 12;
                    const ya = q(topoY + (chaoPx - topoY) * fa);
                    const yb = q(topoY + (chaoPx - topoY) * fb);
                    const meio = topoX + (cx - topoX) * ((fa + fb) / 2);
                    const lw = q(8 + (meia * 2 - 8) * ((fa + fb) / 2));
                    return <rect key={b} x={q(meio - lw / 2)} y={ya} width={lw} height={Math.max(ps, yb - ya)} fill={variante === 'porto' ? 'rgba(255,244,190,0.22)' : 'rgba(255,190,90,0.22)'} />;
                  })}
                  <rect x={cx - meia} y={chaoPx - u * 0.14} width={meia * 2} height={u * 0.28} fill={variante === 'porto' ? 'rgba(255,248,210,0.55)' : 'rgba(255,200,110,0.5)'} />
                </svg>
              );
            })}

            {/* as patrulhas, com a lanterna iluminando à frente */}
            {fase.patrulhas.map((p, k) => {
              const g = posicaoDaPatrulha(p, jogo.t);
              const distraido = distraida(jogo, k);
              const sentinela = p.a === p.b;
              const d = distraido ? -g.dir : g.dir;
              const gx = (g.x - camX) * u;
              if (gx < -u * 5 || gx > tela.w + u * 5) return null;
              const fimX = gx + d * p.alcance * u;
              const alturaLuz = chaoPx - u * 0.9;
              const apagada = distraido || g.cego;
              return (
                <div key={`pat-${k}`}>
                  {!apagada && (
                    <svg className={`pointer-events-none absolute inset-0 z-[7] h-full w-full ${g.volta ? 'piscar' : ''}`} shapeRendering="crispEdges" aria-hidden>
                      <ConePx
                        x0={gx + d * u * 0.3}
                        x1={fimX}
                        yTop0={alturaLuz}
                        yTop1={chaoPx - u * 1.6}
                        yBot0={chaoPx - u * 0.4}
                        yBot1={chaoPx}
                        ps={Math.max(2, Math.round(u / 10))}
                        cor={sentinela ? 'rgba(255,190,90,0.26)' : 'rgba(255,214,110,0.2)'}
                        forte={sentinela ? 'rgba(255,200,100,0.36)' : 'rgba(255,220,120,0.3)'}
                      />
                    </svg>
                  )}
                  {/* o vigia que vira: a luz sobe para o túnel do lado (e o corredor fica escuro) */}
                  {g.volta && (
                    <svg className="piscar pointer-events-none absolute inset-0 z-[7] h-full w-full" shapeRendering="crispEdges" aria-hidden>
                      <ConePx x0={gx - u * 0.3} x1={gx - p.alcance * u} yTop0={chaoPx - u * 0.9} yTop1={chaoPx - u * 1.6} yBot0={chaoPx - u * 0.4} yBot1={chaoPx} ps={Math.max(2, Math.round(u / 10))} cor="rgba(255,120,80,0.14)" forte="rgba(255,120,80,0.2)" />
                    </svg>
                  )}
                  {g.cego && <span className="pointer-events-none absolute z-[7] block bg-[#ffd66e]/25" style={{ left: `calc(${xs(g.x)} - ${u * 0.25}px)`, width: u * 0.5, top: '16%', bottom: `${100 - chao + ((u * 1.2) / tela.h) * 100}%` }} aria-hidden />}
                  <div className="pointer-events-none absolute z-[9]" style={{ left: xs(g.x), bottom: `${100 - chao}%`, width: larg(1.15), translate: '-50% 0', filter: g.cego ? 'brightness(0.6)' : undefined }}>
                    <div className={g.parado ? 'respirar' : 'andar'}>
                      <Retrato quem={GUARDA[variante]} espelhar={d < 0} />
                    </div>
                    <span className={`absolute block w-[34%] ${g.volta ? 'tremer' : ''}`} style={{ top: g.cego ? '6%' : '38%', [d > 0 ? 'right' : 'left']: '-14%' } as CSSProperties}>
                      <Icone nome="lanterna" className="w-full" />
                    </span>
                  </div>
                </div>
              );
            })}

            {/* a ronda de trás (catacumbas): a luz vem varrendo o túnel e olha dentro dos nichos */}
            {fase.ronda && (() => {
              const frente = (jogo.ronda - camX) * u;
              const ps = Math.max(2, Math.round(u / 10));
              if (frente < -u * 7) return null;
              if (frente < 0) {
                // ainda fora da tela: um brilho na beirada esquerda que cresce quando ela chega perto
                const perto = 1 - Math.min(1, -frente / (u * 7));
                // (rodada 10) e a lanterna da ronda balançando na beirada, maior quanto mais perto
                return (
                  <>
                    <span className={`pointer-events-none absolute left-0 z-[8] block ${perto > 0.6 ? 'piscar' : ''}`} style={{ top: '18%', bottom: `${100 - chao}%`, width: Math.max(ps * 2, u * 0.5 * perto), background: `rgba(255,190,90,${0.12 + perto * 0.3})` }} aria-hidden />
                    <span className={`pointer-events-none absolute z-[8] block ${perto > 0.6 ? 'piscar' : 'respirar'}`} style={{ left: ps * 2, bottom: `calc(${100 - chao}% + ${u * 0.55}px)`, width: u * (0.22 + perto * 0.2), opacity: 0.45 + perto * 0.55 }} aria-hidden>
                      <Icone nome="lanterna" className="w-full" />
                    </span>
                  </>
                );
              }
              return (
                <>
                  <svg className="pointer-events-none absolute inset-0 z-[8] h-full w-full" shapeRendering="crispEdges" aria-hidden>
                    <rect x={0} y={tela.h * 0.18} width={Math.max(0, frente - u * 0.6)} height={chaoPx - tela.h * 0.18} fill="rgba(255,190,90,0.2)" />
                    {[0, 1, 2].map((k) => (
                      <rect key={k} x={Math.round((frente - u * 0.6 + k * u * 0.2) / ps) * ps} y={tela.h * 0.18 + k * ps * 2} width={Math.round((u * 0.2) / ps) * ps} height={chaoPx - tela.h * 0.18 - k * ps * 2} fill={`rgba(255,200,100,${0.16 - k * 0.04})`} />
                    ))}
                  </svg>
                  {[0, 1.3].map((d) => (
                    <div key={d} className="pointer-events-none absolute z-[9]" style={{ left: xs(jogo.ronda - 0.7 - d), bottom: `${100 - chao}%`, width: larg(1.15), translate: '-50% 0', filter: d ? 'brightness(0.7)' : undefined }} aria-hidden>
                      <div className="andar">
                        <Retrato quem={GUARDA[variante]} />
                      </div>
                      <span className="absolute block w-[34%]" style={{ top: '38%', right: '-14%' }}>
                        <Icone nome="lanterna" className="w-full" />
                      </span>
                    </div>
                  ))}
                </>
              );
            })()}

            {/* o Caçador, de longe: a lanterna vermelha no alto */}
            {fase.cacador && (
              <>
                <span
                  className={`pointer-events-none absolute right-[4%] top-[18%] z-[8] block w-[5%] ${cac.etapa === 'avisando' || cac.etapa === 'fingindo' ? 'piscar' : ''}`}
                  style={{ filter: cac.etapa === 'calmo' ? 'brightness(0.5) hue-rotate(-40deg)' : 'hue-rotate(-40deg) saturate(2)' }}
                  aria-hidden
                >
                  <Icone nome="lanterna" className="w-full" />
                </span>
                {cac.etapa !== 'calmo' && (
                  <>
                    {/* a luz vermelha em faixas retas: olhando, cobre o telhado todo; fingindo, só perto dele */}
                    {(cac.etapa === 'olhando' ? [0, 1, 2] : [0]).map((b) => (
                      <span
                        key={b}
                        className="pointer-events-none absolute right-0 top-0 z-[11] block"
                        style={{ width: cac.etapa === 'olhando' ? `${100 - b * 30}%` : '22%', height: cac.etapa === 'olhando' ? '100%' : '40%', background: `rgba(255,40,40,${cac.etapa === 'olhando' ? 0.12 : 0.18})` }}
                        aria-hidden
                      />
                    ))}
                  </>
                )}
                {/* a coruja: só pia quando ele vai olhar DE VERDADE */}
                <div className={`pointer-events-none absolute left-[3%] top-[22%] z-[13] w-[8%] transition-opacity ${corujaPia ? 'opacity-100' : 'opacity-40'}`} aria-hidden>
                  <div className={corujaPia ? 'tremer' : ''}>
                    <Retrato quem="lumen" />
                  </div>
                  {corujaPia && (
                    <span className="absolute -right-[40%] top-[6%] block w-[36%]">
                      <Piado />
                    </span>
                  )}
                </div>
              </>
            )}

            {/* o herói */}
            <div
              className="pointer-events-none absolute z-[10]"
              style={{
                left: xs(jogo.x),
                bottom: `calc(${100 - chao}% + ${alturaDoPulo(jogo) * u * 1.1}px)`,
                width: larg(1.15),
                translate: '-50% 0',
                filter: jogo.escondido ? 'brightness(0.35) saturate(0.5)' : undefined,
                opacity: jogo.seguro && jogo.pegoPor && !jogo.escondido && Math.floor(jogo.t * 6) % 2 ? 0.45 : 1,
              }}
            >
              <div className={jogo.escondido ? 'origin-bottom scale-y-[0.82]' : andando ? 'andar' : 'respirar'}>
                <Retrato quem={heroi} espelhar={jogo.dir < 0} />
              </div>
            </div>

            {/* a gaivota voando até o guarda */}
            {jogo.distraido && jogo.t < jogo.distraido.ate && (() => {
              const alvo = fase.patrulhas[jogo.distraido.p]!;
              const voo = Math.min(1, (jogo.t - (jogo.distraido.de - GAIVOTA_VOO)) / GAIVOTA_VOO);
              const de = (gaivota ? jogo.x : alvo.a) - camX;
              const x = de + (alvo.a - camX - de) * voo + (voo >= 1 ? Math.sin(jogo.t * 5) * 0.5 - 0.3 : 0);
              const yUn = 1.9 + Math.sin(voo * Math.PI) * 1.2 + (voo >= 1 ? Math.abs(Math.sin(jogo.t * 7)) * 0.3 : 0);
              const resta = jogo.distraido.ate - jogo.t;
              return (
                <span className={`pointer-events-none absolute z-[14] block ${resta < 0.9 ? 'piscar' : ''}`} style={{ left: `${(x / VIS) * 100}%`, bottom: `calc(${100 - chao}% + ${yUn * u}px)`, width: u * 0.7, translate: '-50% 0' }} aria-hidden>
                  <Icone nome="ave" className="w-full" />
                </span>
              );
            })()}

            {visto && etapa === 'jogo' && (
              <span className="pointer-events-none absolute left-1/2 top-[32%] z-[30] -translate-x-1/2 rounded bg-black/80 px-3 py-1 font-pixel text-sm text-[#ff5a4a]">
                {visto.tipo === 'caiu' ? 'CAIU!' : 'VISTO!'}
              </span>
            )}
            {trechoAviso && !visto && etapa === 'jogo' && (
              <span className="pointer-events-none absolute left-1/2 top-[32%] z-[30] -translate-x-1/2 rounded bg-black/70 px-3 py-1 font-pixel text-[10px] text-[#f2c14e]">TRECHO {jogo.trecho + 1}</span>
            )}

            {etapa === 'venceu' && (
              <div className="pointer-events-none absolute inset-x-0 top-[14%] z-[40] flex flex-col items-center" aria-live="polite">
                {[
                  [12, 4, 0],
                  [86, 0, 1],
                  [24, 120, 2],
                  [76, 110, 3],
                ].map(([x, y, k]) => (
                  <span key={k} className="surgir absolute block w-[3.5%] min-w-4" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${k! * 110}ms` }}>
                    <BrilhoPx cor={k! % 2 ? '#ffffff' : '#ffd66e'} className="pulos-vitoria w-full" />
                  </span>
                ))}
                <p className="surgir rounded bg-black/75 px-4 py-2 font-pixel text-base text-[#ffd66e] sm:text-2xl" style={{ textShadow: '3px 3px 0 #000' }}>
                  NINGUÉM VIU!
                </p>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[3cqh] bg-[#07060a] p-3 text-center" style={{ containerType: 'size' }}>
                <p className="font-pixel text-sm text-[#ff5a5a] sm:text-xl">{((variante === 'catacumbas' ? PEGO_CATACUMBAS[jogo.pegoPor ?? 'patrulha'] : undefined) ?? PEGO[jogo.pegoPor ?? 'patrulha']).titulo}</p>
                <DicaPego por={jogo.pegoPor ?? 'patrulha'} heroi={heroi} variante={variante} tam={Math.max(40, tela.h * 0.2)} />
                <p className="max-w-md font-pixel text-[9px] leading-relaxed text-white/85 sm:text-[13px]">{((variante === 'catacumbas' ? PEGO_CATACUMBAS[jogo.pegoPor ?? 'patrulha'] : undefined) ?? PEGO[jogo.pegoPor ?? 'patrulha']).dica}</p>
                <BotaoDeNovo
                  rotulo={`TENTAR O TRECHO ${jogo.trecho + 1} DE NOVO`}
                  onClick={() => {
                    const nova = montarFase(variante);
                    setFase(nova);
                    setJogo(novoJogo(nova, jogo.trecho, jogo.vistos));
                    setEtapa('jogo');
                  }}
                />
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={jogo.vistos > 0 && depois[0]?.texto.includes('nem viram') ? [{ ...depois[0], texto: 'Passei. Por pouco: quase me pegaram.' }, ...depois.slice(1)] : depois} onFim={onFim} />}
      </Palco>

      {etapa === 'jogo' && (
        <div className="controles-sombras flex items-end justify-between gap-3">
          <div className="flex gap-2">
            {/* o joystick: para os lados anda, para cima pula, para baixo se esconde */}
            <Joystick
              tamanho="7.5rem"
              onMover={(x, y) => {
                dir.current.esq = x < -0.35;
                dir.current.dir = x > 0.35;
                atualizarAndar();
                const cima = y < -0.6 && Math.abs(x) < 0.75;
                const baixo = y > 0.6 && Math.abs(x) < 0.75;
                if (cima && !joy.current.cima && fase.vaos.length) ent.current.pular = true;
                if (baixo !== joy.current.baixo) {
                  ent.current.esconder = baixo;
                  setSegurando(baixo);
                }
                joy.current = { cima, baixo };
              }}
            />
          </div>
          <div className="flex gap-2">
            {fase.gaivota &&
              botaoSegurar(
                <>
                  <Icone nome="ave" className="w-6" />
                  GAIVOTA
                </>,
                () => (ent.current.gaivota = true),
                () => {},
                jogo.gaivotaUsada ? 'opacity-35' : gaivotaUtil ? 'border-[#f2c14e] text-[#f2c14e] shadow-[0_0_12px_#f2c14e88]' : '',
                'Soltar a gaivota para distrair o guarda',
              )}
            {fase.vaos.length > 0 &&
              botaoSegurar(
                <>
                  <Icone nome="pular" className="w-6" />
                  PULAR
                </>,
                () => (ent.current.pular = true),
                () => {},
                naBeira ? 'border-[#f2c14e] text-[#f2c14e]' : '',
                'Pular',
              )}
            {botaoSegurar(
              <>
                <AnelSegurar cheio={segurando} escondido={jogo.escondido} chama={!!aqui && !jogo.escondido} />
                ESCONDER
              </>,
              () => {
                ent.current.esconder = true;
                setSegurando(true);
              },
              () => {
                ent.current.esconder = false;
                setSegurando(false);
              },
              jogo.escondido ? 'border-[#7ae07a] bg-[#1a3a20]/70 text-[#bff0c8]' : aqui ? 'border-[#f2c14e] text-[#f2c14e] shadow-[0_0_12px_#f2c14e88]' : '',
              'Esconder (segure)',
            )}
          </div>
        </div>
      )}
      {!toque && etapa === 'jogo' && (
        <p className="text-center text-[10px] text-muted">
          Teclado: setas andam - seta p/ baixo esconde (segure){fase.vaos.length ? ' - seta p/ cima ou espaço pula' : ''}{fase.gaivota ? ' - G solta a gaivota' : ''}
        </p>
      )}
    </div>
  );
}
