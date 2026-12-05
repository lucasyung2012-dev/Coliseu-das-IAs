import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { GRAVIDADE, MEDIDA, novoJogo, passo, PEGOS_MAX, proximo, VEL, type Entrada, type Jogo, type Obst, type TipoObst } from '@/game/historia/minigames/perseguicao';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';

/**
 * A FUGA PELA SUBURA (refeito em 03/12/2026; era a "perseguição"): corrida de lado pelos becos.
 * Pular muros, deslizar sob carroças, quicar no toldo por cima do muro alto, derrubar caixotes
 * para atrasar a Guarda. Lógica em game/historia/minigames/perseguicao.ts.
 */

const HEROI_X = 20; // % da largura onde o Octavius fica
const S = 100 / 17; // % da largura por metro
/** % da altura onde fica o chão: no celular fica alto (embaixo ficam os botões, que cobriam os
 * guardas e os obstáculos); no iPad e no computador, mais embaixo. Definido pela tela, no começo. */
let CHAO = 80;
let H = 8.5; // % da altura por metro (no celular, maior: os bonecos ficam grandes)
let ATOR = 9; // largura do Octavius e dos guardas (% da largura)

/** Um ladrilho em pixels (SVG em data URI). Cada item: [x, y, l, a, cor]. */
function ladrilho(l: number, a: number, rects: [number, number, number, number, string][]) {
  const corpo = rects.map(([x, y, w, h, c]) => `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='${c}'/>`).join('');
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${l}' height='${a}' shape-rendering='crispEdges'>${corpo}</svg>`)}")`;
}
/** As pedras da rua, de tamanhos diferentes, com brilho e musgo (repete sem emenda). */
const PEDRAS = ladrilho(32, 16, [
  [0, 0, 32, 16, '#4a3a2a'],
  [1, 1, 9, 6, '#8a7a5e'],
  [11, 1, 6, 6, '#7a6a52'],
  [18, 1, 13, 6, '#857458'],
  [1, 1, 9, 1, '#a49274'],
  [18, 1, 13, 1, '#a08e70'],
  [0, 9, 5, 6, '#7a6a52'],
  [6, 9, 11, 6, '#8a7a5e'],
  [18, 9, 7, 6, '#7e6e54'],
  [26, 9, 6, 6, '#8a7a5e'],
  [6, 9, 11, 1, '#a49274'],
  [26, 9, 6, 1, '#a49274'],
  [3, 6, 2, 1, '#5a6a3a'],
  [22, 14, 2, 1, '#5a6a3a'],
  [13, 4, 1, 1, '#6a5a44'],
]);
/** O meio-fio (pedras grandes e claras na beira da rua). */
const MEIO_FIO = ladrilho(24, 6, [
  [0, 0, 24, 6, '#3a2a1a'],
  [0, 0, 11, 5, '#b0a080'],
  [12, 0, 12, 5, '#a89878'],
  [0, 0, 11, 1, '#d0c0a0'],
  [12, 0, 12, 1, '#c8b898'],
]);

/** a altura em que o muro baixo é desenhado (m) */
const VISTO_MURO = 0.85;
const emX = (j: Jogo, x: number) => HEROI_X + (x - j.x) * S;
/** No alto, a altura aparece achatada (o quique no toldo não some debaixo do placar). */
const ALTO = 1.5;
const vis = (y: number) => (y <= ALTO ? y : ALTO + (y - ALTO) * 0.5);
const emY = (y: number) => CHAO - vis(y) * H; // topo de uma coisa a y metros

/** Um muro de tijolos em pixels (`fileiras` fileiras, tijolos desencontrados). */
function Tijolos({ fileiras, cor, junta }: { fileiras: number; cor: string; junta: string }) {
  const a = fileiras * 4;
  return (
    <svg viewBox={`0 0 8 ${a}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="0" y="0" width="8" height={a} fill={junta} />
      {Array.from({ length: fileiras }, (_, f) =>
        [-4, 0, 4, 8].map((d) => {
          const ini = d + (f % 2 ? 2 : 0);
          const x = Math.max(0, ini + 0.25);
          const w = Math.min(8, ini + 3.75) - x;
          return w > 0 ? <rect key={`${f}:${d}`} x={x} y={f * 4 + 0.6} width={w} height="3.4" fill={cor} /> : null;
        }),
      )}
      {Array.from({ length: fileiras }, (_, f) => (
        <rect key={`l${f}`} x="0" y={f * 4 + 0.6} width="8" height="0.6" fill="#ffffff22" />
      ))}
    </svg>
  );
}

/** O toldo listrado em pixels: lona em degraus (inclinada), franja recortada e duas estacas. */
function DesenhoToldo() {
  return (
    <svg viewBox="0 0 56 16" preserveAspectRatio="none" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {/* as estacas */}
      <rect x="2" y="5" width="3" height="11" fill="#3a1a10" />
      <rect x="3" y="5" width="1" height="11" fill="#7a4a24" />
      <rect x="51" y="7" width="3" height="9" fill="#3a1a10" />
      <rect x="52" y="7" width="1" height="9" fill="#7a4a24" />
      {/* a lona: quatro degraus, cada um um pouco mais baixo */}
      {[0, 1, 2, 3].map((d) => (
        <g key={d}>
          <rect x={d * 14} y={d * 0.75} width="14" height="5" fill="#3a1a10" />
          {[0, 1, 2, 3, 4, 5, 6].map((n) => (
            <rect key={n} x={d * 14 + n * 2} y={d * 0.75 + 1} width="2" height="3" fill={(d * 7 + n) % 2 ? '#f4e2b4' : '#c8382a'} />
          ))}
        </g>
      ))}
      {/* a franja recortada na ponta de baixo */}
      {Array.from({ length: 14 }, (_, n) => (
        <rect key={`f${n}`} x={n * 4} y={4.5 + Math.floor(n / 3.5) * 0.75} width="2" height="1.5" fill={n % 2 ? '#f4e2b4' : '#c8382a'} />
      ))}
    </svg>
  );
}

function Obstaculo({ j, o, k }: { j: Jogo; o: Obst; k: number }) {
  const feito = j.feitos.includes(k);
  const x = emX(j, o.x);
  if (x < -40 || x > 130) return null;
  if (o.tipo === 'muro') {
    const m = MEDIDA.muro;
    return (
      <div
        className="absolute border-2 border-[#3a2a1a]"
        data-obst="muro"
        style={{
          left: `${x}%`,
          width: `${m.largura * S}%`,
          // desenhado um pouco mais alto que a batida (0,6 m): no celular, 0,6 m ficava pequeno demais para ler
          top: `${emY(VISTO_MURO)}%`,
          height: `${vis(VISTO_MURO) * H}%`,
        }}
      >
        <Tijolos fileiras={3} cor="#9a8a70" junta="#6a5a44" />
      </div>
    );
  }
  if (o.tipo === 'carroca') {
    const m = MEDIDA.carroca;
    return (
      <div className="absolute" data-obst="carroca" style={{ left: `${x}%`, width: `${m.largura * S}%`, top: `${emY(2.5)}%`, height: `${vis(2.5) * H}%`, zIndex: 5 }}>
        <svg viewBox="0 0 30 25" preserveAspectRatio="none" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
          {/* a carga */}
          <rect x="3" y="1" width="9" height="6" fill="#3a2a1a" />
          <rect x="4" y="2" width="7" height="4" fill="#c8a050" />
          <rect x="13" y="2" width="8" height="5" fill="#3a2a1a" />
          <rect x="14" y="3" width="6" height="3" fill="#a87840" />
          <rect x="22" y="0" width="6" height="7" fill="#3a2a1a" />
          <rect x="23" y="1" width="4" height="5" fill="#c8a050" />
          {/* a caçamba (o vão embaixo é por onde desliza) */}
          <rect x="0" y="7" width="30" height="9" fill="#2a1408" />
          <rect x="1" y="8" width="28" height="7" fill="#8a5a2a" />
          <rect x="1" y="11" width="28" height="1" fill="#5a3418" />
          {[6, 12, 18, 24].map((x) => (
            <rect key={x} x={x} y="8" width="1" height="7" fill="#6a4020" />
          ))}
          {/* rodas altas, em pixels: aro, raios e cubo */}
          {[4, 26].map((cx) => (
            <g key={cx} fill="#3a2a1a">
              <rect x={cx - 2} y="14" width="5" height="1" />
              <rect x={cx - 2} y="24" width="5" height="1" />
              <rect x={cx - 5} y="17" width="1" height="5" />
              <rect x={cx + 5} y="17" width="1" height="5" />
              <rect x={cx - 4} y="15" width="2" height="2" />
              <rect x={cx + 3} y="15" width="2" height="2" />
              <rect x={cx - 4} y="22" width="2" height="2" />
              <rect x={cx + 3} y="22" width="2" height="2" />
              <rect x={cx} y="15" width="1" height="9" />
              <rect x={cx - 4} y="19" width="9" height="1" />
              <rect x={cx - 1} y="18" width="3" height="3" fill="#6a4020" />
            </g>
          ))}
        </svg>
      </div>
    );
  }
  if (o.tipo === 'caixas') {
    const m = MEDIDA.caixas;
    if (feito) return null;
    return (
      <div className="absolute flex flex-col items-center" data-obst="caixas" style={{ left: `${x}%`, width: `${m.largura * S}%`, top: `${emY(m.altura)}%`, height: `${m.altura * H}%` }}>
        <Icone nome="caixote" className="h-1/2" />
        <div className="flex h-1/2">
          <Icone nome="caixote" className="h-full" />
          <Icone nome="caixote" className="h-full" />
        </div>
      </div>
    );
  }
  const t = MEDIDA.toldo;
  return (
    <>
      {/* o toldo listrado (inclinado) e as estacas */}
      <div className="absolute" data-obst="toldo" style={{ left: `${x}%`, width: `${t.largura * S}%`, top: `${emY(t.altura + 0.35)}%`, height: `${vis(t.altura + 0.35) * H}%` }}>
        <DesenhoToldo />
      </div>
      {/* o muro alto atrás */}
      <div
        className="absolute border-2 border-[#3a2a1a]"
        style={{
          left: `${emX(j, o.x + t.muroX)}%`,
          width: `${1 * S}%`,
          top: `${emY(t.muroAltura)}%`,
          height: `${vis(t.muroAltura) * H}%`,
        }}
      >
        <Tijolos fileiras={6} cor="#8a7a60" junta="#5a4a34" />
      </div>
    </>
  );
}

/** Uma fileira de prédios da Subura (gerada uma vez; repete sem emenda). */
type Predio = { w: number; h: number; cor: string; teto: string; janela: string; toldo?: string };
function fileira(semente: number, cores: string[], alturas: [number, number], comToldo: boolean): Predio[] {
  let r = semente;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const out: Predio[] = [];
  let soma = 0;
  while (soma < 100) {
    const w = Math.min(100 - soma, 9 + Math.floor(rnd() * 9));
    soma += w;
    out.push({
      w,
      h: alturas[0] + rnd() * (alturas[1] - alturas[0]),
      cor: cores[Math.floor(rnd() * cores.length)]!,
      teto: '#5a2a1a',
      janela: '#2a1a24',
      toldo: comToldo && rnd() < 0.5 ? (rnd() < 0.5 ? '#c8382a' : '#3a7a5a') : undefined,
    });
  }
  return out;
}
const LONGE = fileira(7, ['#6a5a6a', '#5a4a5a', '#7a6a6a', '#4a4054'], [45, 90], false);
const PERTO = fileira(31, ['#b8784a', '#c89060', '#a86040', '#d0a070', '#9a6a48'], [55, 95], true);

/** Os prédios passando (parallax): `desloc` em % da largura. */
function Predios({ lista, desloc, topo, altura, escuro }: { lista: Predio[]; desloc: number; topo: number; altura: number; escuro: number }) {
  const copia = (c: number) => (
    <div key={c} className="flex h-full w-1/2 items-end">
      {lista.map((p, k) => (
        <div key={k} className="relative" style={{ width: `${p.w}%`, height: `${p.h}%`, background: p.cor, boxShadow: 'inset -3px 0 0 #00000033, inset 0 4px 0 #00000022' }}>
          <div className="absolute inset-x-[-4%] top-0 h-[6%] min-h-1" style={{ background: p.teto }} />
          {/* as janelas em pixels */}
          <div className="absolute inset-x-[16%] bottom-[22%] top-[14%]" style={{ backgroundImage: `linear-gradient(${p.janela} 0 0)`, backgroundSize: '28% 18%', backgroundRepeat: 'space' }} />
          {p.toldo && <div className="absolute inset-x-[6%] bottom-[18%] h-[7%]" style={{ background: `repeating-linear-gradient(90deg, ${p.toldo} 0 6px, #f4e2b4 6px 12px)` }} />}
          {p.toldo && <div className="absolute bottom-0 left-[38%] h-[16%] w-[24%] bg-[#2a1a14]" />}
        </div>
      ))}
    </div>
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 overflow-hidden" style={{ top: `${topo}%`, height: `${altura}%` }} aria-hidden>
      <div className="flex h-full w-[200%]" style={{ transform: `translateX(${(-((desloc % 100) + 100) % 100) / 2}%)`, filter: `brightness(${escuro})` }}>
        {copia(0)}
        {copia(1)}
      </div>
    </div>
  );
}

/** Os caixotes derrubados voando para trás, na cara da Guarda. */
function CaixotesVoando({ de, ate, p }: { de: number; ate: number; p: number }) {
  return (
    <>
      {[0, 1, 2].map((k) => {
        const q = Math.min(1, p * (1.25 - k * 0.12));
        const x = de + (ate - de) * q;
        const y = emY(0) - Math.sin(q * Math.PI) * (14 + k * 4) - 6;
        return (
          <div key={k} className="pointer-events-none absolute w-[4.5%]" style={{ left: `${x}%`, top: `${y}%`, rotate: `${-Math.round((q * (300 + k * 120)) / 90) * 90}deg`, opacity: p > 0.95 ? 0 : 1 }}>
            <Icone nome="caixote" className="w-full" />
          </div>
        );
      })}
    </>
  );
}

const DICA: Record<Obst['tipo'], 'cima' | 'baixo'> = { muro: 'cima', carroca: 'baixo', caixas: 'baixo', toldo: 'cima' };

/** Um obstáculo pequeno, desenhado (para a dica da Bússola e a tela de quando perde). */
function MiniObst({ tipo }: { tipo: Obst['tipo'] }) {
  return (
    <svg viewBox="0 0 12 10" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {tipo === 'muro' && (
        <>
          <rect x="3" y="4" width="6" height="6" fill="#3a2a1a" />
          <rect x="4" y="5" width="4" height="5" fill="#9a8a70" />
          <rect x="4" y="7" width="4" height="1" fill="#6a5a44" />
        </>
      )}
      {tipo === 'carroca' && (
        <>
          <rect x="0" y="2" width="12" height="4" fill="#2a1408" />
          <rect x="1" y="3" width="10" height="2" fill="#8a5a2a" />
          <rect x="1" y="6" width="2" height="4" fill="#3a2a1a" />
          <rect x="9" y="6" width="2" height="4" fill="#3a2a1a" />
        </>
      )}
      {tipo === 'caixas' && (
        <>
          <rect x="3" y="2" width="5" height="4" fill="#5a3418" />
          <rect x="4" y="3" width="3" height="2" fill="#c8964a" />
          <rect x="1" y="6" width="5" height="4" fill="#5a3418" />
          <rect x="2" y="7" width="3" height="2" fill="#c8964a" />
          <rect x="6" y="6" width="5" height="4" fill="#5a3418" />
          <rect x="7" y="7" width="3" height="2" fill="#c8964a" />
        </>
      )}
      {tipo === 'toldo' && (
        <>
          <rect x="0" y="4" width="7" height="2" fill="#c8382a" />
          <rect x="2" y="4" width="2" height="2" fill="#f4e2b4" />
          <rect x="6" y="4" width="1" height="2" fill="#f4e2b4" />
          <rect x="1" y="6" width="1" height="4" fill="#5a3418" />
          <rect x="5" y="6" width="1" height="4" fill="#5a3418" />
          <rect x="9" y="0" width="3" height="10" fill="#3a2a1a" />
          <rect x="10" y="1" width="1" height="9" fill="#8a7a60" />
        </>
      )}
    </svg>
  );
}

/** O que te derrubou, e o jeito certo (a tela de quando perde). */
const CULPA: Record<TipoObst, string> = {
  muro: 'TROPEÇOU NO MURO BAIXO: PULE',
  carroca: 'BATEU NA CARROÇA: DESLIZE POR BAIXO',
  caixas: 'TROMBOU NOS CAIXOTES: DESLIZE NELES',
  toldo: 'BATEU NO MURO ALTO: PULE NO TOLDO',
};

/** O botão de tentar de novo só vale depois de um instante (a tecla que estava apertada, solta, não clica nele). */
function useCarencia(ativo: boolean) {
  const pronto = useRef(false);
  useEffect(() => {
    pronto.current = false;
    if (!ativo) return;
    const id = window.setTimeout(() => (pronto.current = true), 400);
    return () => window.clearTimeout(id);
  }, [ativo]);
  return pronto;
}

/** É a primeira vez desse tipo de obstáculo nesta fuga? (a Bússola só avisa a primeira) */
function primeiraVez(j: Jogo, o: Obst) {
  for (let t = 0; t <= j.trecho; t++) {
    for (const x of j.trechos[t]!) {
      if (x === o) return true;
      if (x.tipo === o.tipo) return false;
    }
  }
  return false;
}

/** Onde o Octavius vai cair, se está no ar: no toldo (se cair em cima dele) ou no chão. */
function pouso(j: Jogo): { x: number; y: number } | null {
  if (j.y <= 0.02 && j.vy <= 0) return null;
  const v = VEL[j.trecho]!;
  const g = GRAVIDADE;
  const t = MEDIDA.toldo;
  const delta = j.vy * j.vy + 2 * g * (j.y - t.altura);
  if (j.y >= t.altura - 0.01 && delta >= 0) {
    const th = (j.vy + Math.sqrt(delta)) / g;
    const xh = j.x + v * th;
    if (j.trechos[j.trecho]!.some((o) => o.tipo === 'toldo' && xh > o.x && xh < o.x + t.largura)) return { x: xh, y: t.altura };
  }
  const tc = (j.vy + Math.sqrt(j.vy * j.vy + 2 * g * j.y)) / g;
  return { x: j.x + v * tc, y: 0 };
}

export function FugaSubura({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'ganhou' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const ent = useRef<Entrada>({ pular: false, deslizar: false });
  const pausado = usePausado();
  /** A Guarda alcançou: a cena congela um pouco com os guardas agarrando o Octavius. */
  const [captura, setCaptura] = useState<{ de: Jogo; ate: number; ini: number } | null>(null);
  const capturaRef = useRef(captura);
  capturaRef.current = captura;
  const [agoraMs, setAgoraMs] = useState(0);
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const baixinho = typeof window !== 'undefined' && window.innerHeight < 560;
  // no celular o chão sobe (os botões ficam embaixo) e tudo fica maior; no iPad, um pouco maior também
  CHAO = toque ? (baixinho ? 78 : 84) : 82;
  H = toque ? (baixinho ? 10.5 : 10.5) : 9.5;
  ATOR = toque ? (baixinho ? 11.5 : 12) : 11;
  const podeDeNovo = useCarencia(etapa === 'perdeu');

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (ev.repeat) return;
      const k = ev.key.toLowerCase();
      if (['arrowup', 'w', ' '].includes(k)) ent.current.pular = true;
      else if (['arrowdown', 's'].includes(k)) ent.current.deslizar = true;
      else return;
      ev.preventDefault();
      desbloquear();
    };
    window.addEventListener('keydown', baixo);
    return () => window.removeEventListener('keydown', baixo);
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    let passos = 0;
    const quadro = (agora: number) => {
      const dt = Math.min(0.04, (agora - t0) / 1000);
      t0 = agora;
      const cap = capturaRef.current;
      if (cap) {
        if (agora < cap.ate) {
          setAgoraMs(agora);
          ent.current = { pular: false, deslizar: false };
          id = requestAnimationFrame(quadro);
          return;
        }
        setCaptura(null);
        capturaRef.current = null;
      }
      const velho = jogoRef.current;
      const novo = passo(velho, ent.current, dt);
      ent.current = { pular: false, deslizar: false };
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'pulou') tocar('esquiva');
        if (av.tipo === 'deslizou') tocar('passos');
        if (av.tipo === 'quicou') tocar('selecionar');
        if (av.tipo === 'bateu') tocar('dano');
        if (av.tipo === 'caixas') tocar('martelo');
        if (av.tipo === 'pego') {
          tocar('derrota');
          const c = { de: velho, ini: agora, ate: agora + 1600 };
          capturaRef.current = c;
          setCaptura(c);
        }
        if (av.tipo === 'trecho') tocar('pagina');
      }
      if ((passos += dt) > 0.28 && novo.y === 0) {
        passos = 0;
        tocar('passos');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'fugiu') {
        tocar('fanfarra');
        setEtapa('ganhou');
        return;
      }
      if (novo.fim === 'pego') {
        // deixa a captura aparecer um instante antes da tela de quando perde
        window.setTimeout(() => setEtapa((e) => (e === 'jogo' ? 'perdeu' : e)), 1300);
        id = requestAnimationFrame(function espera(a: number) {
          setAgoraMs(a);
          if (capturaRef.current && a < capturaRef.current.ate) id = requestAnimationFrame(espera);
        });
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // a vitória: o Octavius some na esquina, a Guarda fica tonta para trás; depois as falas
  const [festa, setFesta] = useState(0);
  useEffect(() => {
    if (etapa !== 'ganhou') return;
    let id = 0;
    const t0 = performance.now();
    const anima = (a: number) => {
      setFesta((a - t0) / 1000);
      id = requestAnimationFrame(anima);
    };
    id = requestAnimationFrame(anima);
    const sino = window.setTimeout(() => tocar('vitoria'), 900);
    const fim = window.setTimeout(() => setEtapa('fim'), 2300);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(sino);
      window.clearTimeout(fim);
    };
  }, [etapa]);
  const ganhou = etapa === 'ganhou';
  const fugindo = ganhou ? festa * 42 : 0;
  const deNovo = () => {
    const n = novoJogo();
    jogoRef.current = n;
    capturaRef.current = null;
    setCaptura(null);
    setJogo(n);
    setEtapa('jogo');
  };

  // durante a captura, a cena mostra o instante em que a Guarda alcançou
  const capP = captura ? Math.min(1, Math.max(0, (agoraMs - captura.ini) / 500)) : 0;
  const vj = captura ? captura.de : jogo;
  const deslizando = vj.t < vj.deslizaAte;
  const tropecando = vj.t < vj.tropecaAte;
  const tranco = (tropecando && vj.t - (vj.tropecaAte - 0.7) < 0.3) || (!!captura && capP >= 1 && agoraMs - captura.ini < 900);
  const trechoNovo = jogo.avisos.find((a) => a.tipo === 'trecho' && jogo.t - a.t < 1.6);
  const caixas = vj.avisos.find((a) => a.tipo === 'caixas' && vj.t - a.t < 0.9);
  const prox = proximo(vj);
  const dist = prox ? prox.x - vj.x : 99;
  const avisa = !captura && prox && dist < 10 && dist > 0 && primeiraVez(vj, prox);
  const cai = captura ? null : pouso(vj);
  // a Guarda: longe, fica quase fora da tela; perto, encosta no Octavius
  const guardaLonge = -7 + vj.guarda * (HEROI_X - 7 + 7);
  const guardaX = guardaLonge + capP * (HEROI_X - 7 - guardaLonge);
  const tonta = !!caixas || etapa === 'ganhou';
  const botao = (rotulo: ReactNode, aria: string, fazer: () => void, extra = '') => (
    <button
      type="button"
      aria-label={aria}
      className={`controle-toque flex min-h-[3.8rem] min-w-[6rem] select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:min-h-[4.8rem] lg:min-w-[11rem] lg:gap-2 lg:text-sm ${extra}`}
      style={{ touchAction: 'none' }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        desbloquear();
        fazer();
      }}
      onContextMenu={(ev) => ev.preventDefault()}
    >
      {rotulo}
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            {!toque && 'FUGA PELA BAIXADA - '}TRECHO {jogo.trecho + 1}/{jogo.trechos.length}
          </p>
          <span className="inline-flex shrink-0 items-center gap-2 font-pixel text-[9px] text-[#ffb0a0]">
            {/* as chances: cada vez que a Guarda alcança, apaga uma */}
            <span className="inline-flex items-center gap-0.5" aria-label={`Chances: ${PEGOS_MAX - jogo.pegos} de ${PEGOS_MAX}`}>
              {Array.from({ length: PEGOS_MAX }, (_, k) => (
                <Icone key={k} nome="coracao" className={`w-3 sm:w-4 ${k < PEGOS_MAX - jogo.pegos ? '' : 'opacity-25 grayscale'}`} />
              ))}
            </span>
            <span className="inline-flex items-center gap-1" aria-label={`A Guarda está a ${Math.round((1 - jogo.guarda) * 100)}%`}>
              GUARDA
              <span className="block h-2.5 w-16 overflow-hidden border border-[#3a2a1a] bg-black/60 sm:w-28">
                <span className={`block h-full ${vj.guarda > 0.7 ? 'bg-[#ff5a4a]' : 'bg-[#c8862a]'}`} style={{ width: `${(captura ? 1 : vj.guarda) * 100}%` }} />
              </span>
            </span>
          </span>
        </div>
      )}
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'ganhou') && (
          <div className="absolute inset-0 z-[5] overflow-hidden bg-[#1a1420]/40">
            {/* o tranco treme só o desenho da rua, um pouco ampliado (a borda da tela nunca aparece) */}
            <div
              className={`absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden ${tranco ? 'tremer-forte' : ''}`}
              style={{ height: 'min(100%, 75vw)', scale: tranco ? '1.05' : undefined }}
            >
              {/* o céu, os prédios de longe e os de perto passando (parallax) */}
              {/* o céu em faixas (pixel, sem degradê) */}
              <div className="absolute inset-0 flex flex-col">
                {['#5a7aa8', '#6a8ab4', '#7a9ac0', '#8aaac8', '#9ab8d0', '#aebcc4', '#c0bcac', '#c8b898'].map((c) => (
                  <div key={c} className="flex-1" style={{ background: c }} />
                ))}
              </div>
              <Predios lista={LONGE} desloc={vj.x * S * 0.15} topo={4} altura={CHAO - 4} escuro={0.8} />
              <Predios lista={PERTO} desloc={vj.x * S * 0.45} topo={14} altura={CHAO - 14} escuro={1} />
              {/* os varais com roupa, mais perto ainda */}
              <div
                className="pointer-events-none absolute inset-x-0 top-[8%] h-[8%]"
                style={{
                  backgroundImage:
                    'linear-gradient(#2a1a10 0 0), repeating-linear-gradient(90deg, transparent 0 30px, #c8382a 30px 44px, transparent 44px 70px, #f4e2b4 70px 82px, transparent 82px 120px, #3a7aa8 120px 136px, transparent 136px 180px)',
                  backgroundSize: '100% 2px, 180px 60%',
                  backgroundRepeat: 'repeat-x',
                  backgroundPosition: `0 0, ${-vj.x * S * 0.7 * 7.5}px 2px`,
                }}
              />
              {/* o chão (pedras da rua) */}
              <div
                className="absolute inset-x-0 bottom-0"
                style={{
                  top: `${CHAO}%`,
                  backgroundImage: `${MEIO_FIO}, ${PEDRAS}`,
                  backgroundSize: '48px 12px, 64px 32px',
                  backgroundRepeat: 'repeat-x, repeat',
                  backgroundPosition: `${-vj.x * S * 7.5}px 0, ${-vj.x * S * 7.5}px 12px`,
                }}
              />
              {vj.trechos[vj.trecho]!.map((o, k) => (
                <Obstaculo key={`${vj.trecho}-${k}`} j={vj} o={o} k={k} />
              ))}
              {/* a saída do trecho */}
              {emX(vj, vj.comprimento[vj.trecho]!) < 110 && <div className="absolute w-[3%] bg-[#f2c14e]/40" style={{ left: `${emX(vj, vj.comprimento[vj.trecho]!)}%`, top: `${emY(3)}%`, height: `${vis(3) * H}%` }} />}
              {/* onde ele vai cair: uma sombra no chão, ou uma marca amarela em cima do toldo */}
              {cai && emX(vj, cai.x) < 104 && (
                <div
                  className="pointer-events-none absolute h-[2.2%] min-h-1 -translate-x-1/2"
                  style={{
                    left: `${emX(vj, cai.x) + ATOR / 2}%`,
                    top: `${emY(cai.y) - (cai.y > 0 ? 2.2 : 1)}%`,
                    width: '6%',
                    background: cai.y > 0 ? '#ffe08a' : '#000000aa',
                    boxShadow: cai.y > 0 ? '0 0 0 2px #3a1a10' : undefined,
                  }}
                  aria-hidden
                />
              )}
              {/* a Guarda (três guardas): quanto mais perto, mais vermelho na borda */}
              <div className="pointer-events-none absolute inset-y-0 left-0 flex w-[24%]" aria-hidden>
                {[1, 0.6, 0.3].map((a) => (
                  <div key={a} className="h-full flex-1" style={{ background: `rgba(200,30,20,${Math.max(0, vj.guarda - 0.45) * 0.8 * a})` }} />
                ))}
              </div>
              {[0, 1, 2].map((g) => (
                <div key={g} className="absolute" style={{ width: `${ATOR}%`, left: `${guardaX - g * 5.5 - (ganhou ? Math.min(1, festa) * 6 : 0)}%`, bottom: `${100 - CHAO}%`, transition: captura || ganhou ? undefined : 'left 350ms ease-out', zIndex: 3 - g }}>
                  <div className={tonta ? 'tremer-forte' : captura && capP >= 1 ? '' : 'andar'}>
                    <Retrato quem="guarda" />
                  </div>
                  {tonta && (
                    <div className="absolute -top-[14%] left-[20%] flex w-[60%] justify-between" aria-hidden>
                      {[0, 1, 2].map((n) => (
                        <i key={n} className="block h-1.5 w-1.5 bg-[#ffe08a]" style={{ translate: `0 ${Math.sin(vj.t * 14 + n * 2) * 4}px` }} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {caixas && <CaixotesVoando de={HEROI_X + 2} ate={Math.max(3, guardaX + 3)} p={(vj.t - caixas.t) / 0.7} />}
              {/* a poeira do deslize, em pixels, atrás dele */}
              {deslizando && !captura && (
                <div className="pointer-events-none absolute flex items-end gap-[3px]" style={{ left: `${HEROI_X - 4}%`, bottom: `${100 - CHAO}%`, zIndex: 4 }} aria-hidden>
                  {[0, 1, 2, 3].map((n) => (
                    <i key={n} className="block bg-[#c8b898]" style={{ width: 6 - n, height: 6 - n, opacity: 0.9 - n * 0.2, translate: `0 ${-((Math.floor(vj.t * 12) + n) % 3) * 3}px` }} />
                  ))}
                </div>
              )}
              {/* o Octavius */}
              <div
                className="absolute"
                style={{
                  width: `${ATOR}%`,
                  left: `${HEROI_X + fugindo}%`,
                  bottom: `${100 - CHAO + vis(vj.y) * H}%`,
                  // deslizando: deitado de costas no chão, pés na frente (gira no pé de trás e anda para a frente)
                  transform: captura ? `rotate(${capP * 12}deg)` : deslizando ? 'translateX(100%) translateY(16%) rotate(-90deg) scale(0.74, 0.92)' : undefined,
                  transformOrigin: captura || !deslizando ? '50% 100%' : '0% 100%',
                  opacity: tropecando && !captura && Math.floor(vj.t * 10) % 2 ? 0.5 : 1,
                  // batendo, ele fica na frente da carroça (dá para ver o tombo); deslizando, passa por baixo dela
                  zIndex: tropecando || captura ? 6 : 4,
                }}
              >
                <div className={captura ? 'tremer-forte' : tropecando ? 'tremer-forte' : vj.y > 0 ? '' : 'andar'}>
                  <Retrato quem="octavius" />
                </div>
              </div>
              {/* a Bússola avisando */}
              <div className="absolute w-[5%]" style={{ left: `${HEROI_X + 14 + fugindo * 1.1 + Math.sin(vj.t * 3) * 1.5}%`, top: `${22 + Math.sin(vj.t * 5) * 2}%` }}>
                <Icone nome="ave" className="w-full" />
                {avisa && (
                  <span className="absolute left-1/2 top-full mt-1 flex -translate-x-1/2 items-center gap-0.5 rounded border-2 border-[#ffe08a] bg-black/80 p-0.5" aria-hidden>
                    <span className="block h-5 w-6 sm:h-10 sm:w-12">
                      <MiniObst tipo={prox!.tipo} />
                    </span>
                    <Icone nome={DICA[prox!.tipo]} className="w-3.5 sm:w-6" />
                  </span>
                )}
              </div>
              {captura && capP >= 1 && <span className="pointer-events-none absolute left-1/2 top-[12%] -translate-x-1/2 rounded bg-[#3a1010]/85 px-3 py-1 text-center font-pixel text-[10px] text-[#ffb0a0]">PEGO!</span>}
              {ganhou && (
                <div className="pointer-events-none absolute inset-0 z-[40] flex flex-col items-center justify-start gap-[3%] overflow-hidden pt-[11%]" aria-hidden={false}>
                  {Array.from({ length: 20 }, (_, k) => (
                    <span
                      key={k}
                      className="comemora-cair absolute top-0 h-2 w-2"
                      style={{ left: `${(k * 37 + 11) % 100}%`, animationDelay: `${(k * 173) % 1100}ms`, background: ['#c8382a', '#f4e2b4', '#3a7aa8', '#ffe08a'][k % 4] }}
                      aria-hidden
                    />
                  ))}
                  <p
                    className="surgir border-4 border-[#3a1a10] bg-[#c8382a] px-5 py-2 font-pixel text-xl text-[#ffe08a] sm:px-8 sm:py-3 sm:text-4xl"
                    style={{ textShadow: '3px 3px 0 #3a1a10', boxShadow: '0 0 0 3px #ffe08a, 6px 6px 0 3px #00000088' }}
                  >
                    ESCAPOU!
                  </p>
                  {/* as chances que sobraram, grandes */}
                  <span className="surgir flex items-center gap-2 rounded bg-black/70 px-3 py-1.5" style={{ animationDelay: '500ms' }} aria-label={`Sobraram ${PEGOS_MAX - jogo.pegos} chances`}>
                    {Array.from({ length: PEGOS_MAX }, (_, k) => (
                      <Icone key={k} nome="coracao" className={`w-6 sm:w-10 ${k < PEGOS_MAX - jogo.pegos ? '' : 'opacity-25 grayscale'}`} />
                    ))}
                  </span>
                </div>
              )}
              {trechoNovo && !captura && etapa === 'jogo' && (
                <span className="pointer-events-none absolute left-1/2 top-[12%] -translate-x-1/2 rounded bg-black/70 px-3 py-1 font-pixel text-[10px] text-[#f2c14e]">TRECHO {jogo.trecho + 1}!</span>
              )}
            </div>
          </div>
        )}
        {etapa === 'perdeu' && (
          <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[3%] bg-[#0c0a10] p-3 text-center">
            <p className="font-pixel text-sm text-[#ff8a6a] sm:text-2xl">A GUARDA PEGOU!</p>
            <p className="font-pixel text-[10px] leading-relaxed text-[#f4e2b4] sm:text-base">{jogo.ultimaBatida ? CULPA[jogo.ultimaBatida] : 'NÃO PARE DE CORRER'}</p>
            {/* a dica, desenhada: o que te derrubou, grande e em vermelho; os outros, pequenos */}
            <div className="flex shrink-0 items-end justify-center gap-[2%]" style={{ width: 'min(64%, 48rem)' }} aria-hidden>
              {(['muro', 'toldo', 'carroca', 'caixas'] as const).map((t) => {
                const foi = t === jogo.ultimaBatida;
                return (
                  <div
                    key={t}
                    className={`relative flex flex-col items-center gap-1.5 rounded border-[3px] p-[1.5%] sm:gap-3 ${foi ? 'bg-[#3a1418]' : 'bg-[#1a1420] opacity-45'}`}
                    style={{ borderColor: foi ? '#ff5a4a' : '#5a4a34', width: foi ? '30%' : '17%' }}
                  >
                    <span className="block w-full shrink-0" style={{ aspectRatio: '1.2' }}>
                      <MiniObst tipo={t} />
                    </span>
                    {/* o chão embaixo do obstáculo */}
                    <span className="-mt-1.5 block h-1 w-full shrink-0 bg-[#6a5a44] sm:-mt-3" />
                    <span className="flex w-[60%] items-center justify-center rounded border-2 py-[6%]" style={{ borderColor: DICA[t] === 'cima' ? '#f2c14e' : '#c8962a' }}>
                      <Icone nome={DICA[t]} className="w-[38%]" />
                    </span>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => podeDeNovo.current && deNovo()}
              className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent sm:px-8 sm:py-4 sm:text-base"
            >
              TENTAR DE NOVO
            </button>
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          {botao(
            <>
              <Icone nome="baixo" className="inline-block w-4 align-middle lg:w-6" /> DESLIZAR
            </>,
            'Deslizar',
            () => (ent.current.deslizar = true),
          )}
          {botao(
            <>
              <Icone nome="cima" className="inline-block w-4 align-middle lg:w-6" /> PULAR
            </>,
            'Pular',
            () => (ent.current.pular = true),
            'border-[#f2c14e] text-[#f2c14e]',
          )}
        </div>
      )}
      {!toque && etapa === 'jogo' && (
        <p className="text-center text-[10px] text-muted">Teclado: seta p/ cima ou espaço pula - seta p/ baixo desliza (no ar, desce rápido) - pule NO toldo para quicar por cima do muro alto</p>
      )}
    </div>
  );
}
