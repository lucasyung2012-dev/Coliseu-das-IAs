import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { CASCO, CEU, COMPRIMENTO, FOV, NOITE, RECARGA, ROCHA_LARGURA, alvo, dif, novoJogo, passo, piscando, trechoDe, type Entrada, type Jogo } from '@/game/historia/minigames/estrelas';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoSegurar } from './Controles';

/**
 * A ROTA DE ÓSTIA (refeito em 03/12/2026, 2a rodada). Você vê o céu pela proa e gira o leme.
 * O Helios pisca o espelho e uma estrela brilha: decore e aponte a proa para ela. Depois do sinal
 * nada acende na rota certa: só o mar passa mais depressa. Rochas largas na neblina: escolha o vão.
 * O sol nasce em NOITE segundos. Lógica em game/historia/minigames/estrelas.ts.
 */
const HORIZONTE = 56; // % da altura
/** O Templo fica na costa, à esquerda da saída do porto. */
const TEMPLO_AZ = -40;
/** As rochas: só aparecem de verdade quando saem da neblina (antes, uma sombra fraca). */
const VE_ROCHA = 6.5;
const SOMBRA_ROCHA = 10;
/** Onde fica a ponta da proa (a rocha "chega" aqui). */
const PROA_Y = 80;
/** A altura das estrelas no céu (longe do HUD de cima). */
const yCeu = (y: number) => 12 + y * (HORIZONTE - 20);

const mistura = (a: string, b: string, f: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i]! - v) * f).toString(16).padStart(2, '0')).join('')}`;
};

/** Uma estrela em pixels: uma cruzinha (maior conforme o tamanho); a do sinal ganha raios piscando. */
function EstrelaPixel({ tam, cor, brilha, t }: { tam: number; cor: string; brilha: boolean; t: number }) {
  if (brilha) {
    const r = Math.floor(t * 8) % 2;
    return (
      <svg viewBox="0 0 15 15" className="h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
        <rect x="6" y={r ? -2 : 0} width="3" height={r ? 19 : 15} fill="#ffe08a" />
        <rect x={r ? -2 : 0} y="6" width={r ? 19 : 15} height="3" fill="#ffe08a" />
        <rect x="4" y="4" width="7" height="7" fill="#fff6c8" />
        <rect x="6" y="6" width="3" height="3" fill="#ffffff" />
        {r === 0 && (
          <g fill="#ffe08a">
            <rect x="2" y="2" width="2" height="2" />
            <rect x="11" y="2" width="2" height="2" />
            <rect x="2" y="11" width="2" height="2" />
            <rect x="11" y="11" width="2" height="2" />
          </g>
        )}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 5 5" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="2" width="1" height="1" fill="#ffffff" />
      {tam >= 2 && (
        <g fill={cor}>
          <rect x="2" y="1" width="1" height="1" />
          <rect x="2" y="3" width="1" height="1" />
          <rect x="1" y="2" width="1" height="1" />
          <rect x="3" y="2" width="1" height="1" />
        </g>
      )}
      {tam >= 3 && (
        <g fill={cor} opacity="0.6">
          <rect x="2" y="0" width="1" height="1" />
          <rect x="2" y="4" width="1" height="1" />
          <rect x="0" y="2" width="1" height="1" />
          <rect x="4" y="2" width="1" height="1" />
        </g>
      )}
    </svg>
  );
}

/** O Templo, longe, no alto do morro da costa; no topo, o espelho do Helios. */
function Templo({ pisca, t }: { pisca: boolean; t: number }) {
  const brilho = pisca && Math.floor(t * 6) % 2 === 0;
  return (
    <svg viewBox="0 0 40 26" className="h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      <rect x="0" y="20" width="40" height="6" fill="#0c1426" />
      <rect x="4" y="16" width="32" height="4" fill="#0c1426" />
      <rect x="4" y="16" width="32" height="1" fill="#1a2640" />
      <rect x="11" y="9" width="18" height="2" fill="#3a4258" />
      <rect x="13" y="7" width="14" height="2" fill="#3a4258" />
      <rect x="16" y="5" width="8" height="2" fill="#3a4258" />
      {[12, 16, 20, 24, 27].map((x) => (
        <rect key={x} x={x} y="11" width="1" height="5" fill="#4a5470" />
      ))}
      <rect x="11" y="15" width="18" height="1" fill="#3a4258" />
      <rect x="19" y="12" width="2" height="2" fill="#ffb84a" />
      <rect x="19" y="2" width="2" height="3" fill={pisca ? '#fff6c8' : '#8aa0c8'} />
      {pisca && (
        <g fill="#ffe08a" opacity={brilho ? 1 : 0.5}>
          <rect x="19" y="-5" width="2" height="5" />
          <rect x="13" y="3" width="5" height="1" />
          <rect x="22" y="3" width="5" height="1" />
          <rect x="16" y="0" width="1" height="1" />
          <rect x="23" y="0" width="1" height="1" />
        </g>
      )}
    </svg>
  );
}

/** Um banco de neblina em pixels: topo claro, corpo em degraus e a barra de baixo pontilhada. */
function Neblina({ x, y, w, op }: { x: number; y: number; w: number; op: number }) {
  return (
    <div className="pointer-events-none absolute" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, aspectRatio: '40 / 12', opacity: op }} aria-hidden>
      <svg viewBox="0 0 40 12" className="h-full w-full" preserveAspectRatio="none" shapeRendering="crispEdges">
        <rect x="13" y="0" width="10" height="2" fill="#b4c2d4" />
        <rect x="24" y="1" width="6" height="2" fill="#a4b4c8" />
        <rect x="6" y="2" width="27" height="2" fill="#a4b4c8" />
        <rect x="2" y="4" width="36" height="3" fill="#8a9ab0" />
        <rect x="0" y="7" width="40" height="3" fill="#7a8aa0" />
        <rect x="8" y="3" width="4" height="1" fill="#c4d0de" />
        {Array.from({ length: 10 }, (_, k) => (
          <rect key={k} x={k * 4 + (k % 2) * 2} y="10" width="2" height="1" fill="#7a8aa0" />
        ))}
        {Array.from({ length: 7 }, (_, k) => (
          <rect key={`b${k}`} x={k * 6 + 3} y="11" width="1" height="1" fill="#7a8aa0" />
        ))}
      </svg>
    </div>
  );
}

/** Uma rocha saindo do mar, com a espuma em volta (a espuma mexe). Longe, só a silhueta. */
function Rocha({ sombra, t }: { sombra: boolean; t: number }) {
  const f = Math.floor(t * 4) % 2;
  if (sombra)
    return (
      <svg viewBox="0 0 24 14" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
        <path d="M8 2h6v2h4v3h3v5h3v2H0v-2h2V7h3V4h3z" fill="#0a1220" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 14" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <path d="M8 2h6v2h4v3h3v5h3v2H0v-2h2V7h3V4h3z" fill="#2a2c38" />
      <path d="M8 2h6v2h-2v2H9v2H6v3H3V7h2V4h3z" fill="#4a4c5e" />
      <rect x="9" y="2" width="3" height="1" fill="#6a6c80" />
      <rect x="14" y="5" width="2" height="1" fill="#3a3c4c" />
      <rect x="16" y="8" width="3" height="1" fill="#3a3c4c" />
      <rect x="11" y="9" width="2" height="1" fill="#1c1e28" />
      <rect x="0" y="12" width="24" height="2" fill="#cfe4f4" opacity="0.85" />
      <g fill="#ffffff">
        <rect x={f ? 1 : 3} y="11" width="3" height="1" />
        <rect x={f ? 18 : 20} y="11" width="3" height="1" />
        <rect x={f ? 9 : 7} y="13" width="4" height="1" />
      </g>
    </svg>
  );
}

/** Um navio da frota, longe, seguindo a lanterna do Octavius. */
function NavioFrota({ t, fase }: { t: number; fase: number }) {
  const acesa = Math.floor(t * 2 + fase) % 3 !== 0;
  return (
    <svg viewBox="0 0 18 12" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="8" y="0" width="1" height="9" fill="#1a1e2c" />
      <rect x="4" y="1" width="9" height="6" fill="#3a3e52" />
      <rect x="4" y="1" width="9" height="1" fill="#4e5470" />
      <rect x="1" y="9" width="16" height="2" fill="#1a1e2c" />
      <rect x="3" y="11" width="12" height="1" fill="#1a1e2c" />
      <rect x="0" y="8" width="2" height="1" fill="#1a1e2c" />
      <rect x="16" y="8" width="2" height="1" fill="#1a1e2c" />
      <rect x="15" y="6" width="2" height="2" fill={acesa ? '#ffb84a' : '#6a4a20'} />
    </svg>
  );
}

/** O convés da proa, visto de quem pilota: tábuas, amurada, gurupés, cordas, a lanterna e um rolo de corda. */
function Conves({ t, bateu, vel }: { t: number; bateu: boolean; vel: number }) {
  // a espuma na proa: quanto mais depressa o navio, mais espuma (o único jeito de sentir o rumo certo)
  const forca = Math.max(0, Math.min(1, (vel - 0.6) / 2.4));
  const espuma = Math.round(forca * 7);
  const pulo = Math.floor(t * 10) % 2;
  const chama = Math.floor(t * 5) % 3;
  const linhas = Array.from({ length: 17 }, (_, k) => 6 + k * 2);
  const larg = (y: number) => 40 + (y - 6) * 10.6;
  const corda = (x1: number, y1: number, x2: number, y2: number) =>
    Array.from({ length: 24 }, (_, k) => {
      const q = k / 24;
      return <rect key={k} x={Math.round(x1 + (x2 - x1) * q)} y={Math.round(y1 + (y2 - y1) * q)} width={Math.ceil(Math.abs(x2 - x1) / 24) + 1} height="1" fill="#2a1808" />;
    });
  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="xMidYMax meet" className={`h-full w-full overflow-visible ${bateu ? 'tremer-forte' : ''}`} shapeRendering="crispEdges" aria-hidden>
      {/* a espuma que a proa levanta, abrindo em V para os lados */}
      {Array.from({ length: espuma }, (_, k) =>
        [-1, 1].map((lado) => (
          <rect
            key={`e${k}${lado}`}
            x={200 + lado * (5 + k * 6) - (lado < 0 ? 4 : 0) + ((k + pulo) % 2) * lado}
            y={-1 - k * 0.9 + ((k + pulo) % 2) * 0.6}
            width={k < 2 ? 5 : 4}
            height={k < 3 ? 2 : 1}
            fill={k % 3 === 2 ? '#9fd0ff' : '#e8f4ff'}
            opacity={0.95 - k * 0.1}
          />
        )),
      )}
      {linhas.map((y, k) => {
        const w = larg(y);
        return <rect key={k} x={200 - w / 2} y={y} width={w} height="2" fill={k % 2 ? '#6a3a1a' : '#5e341a'} />;
      })}
      {/* as juntas das tábuas, que se encontram na ponta da proa */}
      {[-3, -2, -1, 1, 2, 3].map((s) =>
        linhas.map((y) => <rect key={`${s}-${y}`} x={Math.round(200 + (s * larg(y)) / 8)} y={y} width="1" height="2" fill="#3a1e0c" />),
      )}
      {linhas
        .filter((_, k) => k % 3 === 1)
        .map((y) => [-2, 2].map((s) => <rect key={`p${s}${y}`} x={Math.round(200 + (s * larg(y)) / 8) + (s > 0 ? -2 : 2)} y={y} width="1" height="1" fill="#c89a5a" />))}
      {/* a amurada, com os postes */}
      {linhas.map((y) => {
        const w = larg(y);
        return (
          <g key={`a${y}`}>
            <rect x={200 - w / 2 - 2} y={y} width="5" height="2" fill="#8a5a2a" />
            <rect x={200 + w / 2 - 3} y={y} width="5" height="2" fill="#8a5a2a" />
            <rect x={200 - w / 2 - 2} y={y} width="2" height="2" fill="#b07a3a" />
            <rect x={200 + w / 2 + 1} y={y} width="2" height="2" fill="#b07a3a" />
          </g>
        );
      })}
      {[14, 24, 34].map((y) => {
        const w = larg(y);
        return (
          <g key={`po${y}`} fill="#4a2a10">
            <rect x={200 - w / 2 - 2} y={y - 4} width="3" height="4" />
            <rect x={200 + w / 2 - 1} y={y - 4} width="3" height="4" />
          </g>
        );
      })}
      {/* as cordas do gurupés até a amurada */}
      {corda(200, 0, 200 - larg(28) / 2, 28)}
      {corda(200, 0, 200 + larg(28) / 2, 28)}
      {/* o gurupés e a figura de proa (uma cabeça de águia em madeira; não muda de cor) */}
      <rect x="198" y="0" width="4" height="8" fill="#3a1e0c" />
      <rect x="197" y="0" width="6" height="2" fill="#a08a60" />
      <rect x="199" y="-1" width="2" height="1" fill="#c8b080" />
      {/* a lanterna da proa (a frota segue esta luz) */}
      <rect x="246" y="8" width="2" height="14" fill="#3a1e0c" />
      <rect x="243" y="7" width="8" height="2" fill="#3a1e0c" />
      <rect x="243" y="9" width="8" height="7" fill="#2a1808" />
      <rect x="244" y="10" width="6" height="5" fill={chama === 0 ? '#ffe08a' : chama === 1 ? '#ffb84a' : '#ffd070'} />
      <rect x="246" y="11" width="2" height="3" fill="#fff6c8" />
      {/* um rolo de corda e um balde */}
      <g>
        <rect x="128" y="28" width="18" height="8" fill="#8a6a3a" />
        <rect x="131" y="30" width="12" height="4" fill="#5e341a" />
        <rect x="134" y="31" width="6" height="2" fill="#8a6a3a" />
        <rect x="128" y="28" width="18" height="1" fill="#b0905a" />
      </g>
      <g>
        <rect x="262" y="26" width="10" height="9" fill="#4a5060" />
        <rect x="262" y="26" width="10" height="2" fill="#6a7080" />
        <rect x="263" y="29" width="8" height="1" fill="#2a2e38" />
        <rect x="263" y="33" width="8" height="1" fill="#2a2e38" />
      </g>
    </svg>
  );
}

/** O farol de Óstia aparecendo no horizonte (a vitória). */
function FarolOstia({ t }: { t: number }) {
  const r = Math.floor(t * 4) % 2;
  return (
    <svg viewBox="0 0 60 40" className="h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      <g fill="#ffe08a" opacity={r ? 0.9 : 0.55}>
        <rect x={r ? -20 : -10} y="7" width={r ? 46 : 36} height="2" />
        <rect x="34" y="7" width={r ? 46 : 36} height="2" />
      </g>
      {/* o brilho da lanterna, em degraus */}
      <rect x="22" y="1" width="16" height="12" fill="#ffe08a" opacity={r ? 0.18 : 0.1} />
      <rect x="19" y="3" width="22" height="8" fill="#ffe08a" opacity={r ? 0.12 : 0.06} />
      {/* o molhe do porto, com as lamparinas acesas, e o reflexo da luz na água */}
      <rect x="-30" y="34" width="120" height="6" fill="#0c1426" />
      <rect x="6" y="31" width="48" height="3" fill="#0c1426" />
      {[-24, -14, 66, 76].map((x) => (
        <rect key={x} x={x} y="32" width="2" height="2" fill="#ffb84a" opacity={Math.floor(t * 3 + x) % 3 ? 1 : 0.5} />
      ))}
      {[0, 1, 2].map((k) => (
        <rect key={`r${k}`} x={28 - k + (k === 1 && r ? 1 : 0)} y={36 + k} width={4 + k * 2} height="1" fill="#ffe08a" opacity={0.6 - k * 0.15} />
      ))}
      <rect x="24" y="12" width="12" height="20" fill="#3a4258" />
      <rect x="26" y="12" width="3" height="20" fill="#4e5874" />
      <rect x="24" y="18" width="12" height="2" fill="#2a3044" />
      <rect x="24" y="25" width="12" height="2" fill="#2a3044" />
      <rect x="22" y="10" width="16" height="2" fill="#2a3044" />
      <rect x="26" y="4" width="8" height="6" fill="#ffe08a" />
      <rect x="28" y="5" width="4" height="4" fill="#fff6c8" />
      <rect x="25" y="2" width="10" height="2" fill="#2a3044" />
      <rect x="28" y="0" width="4" height="2" fill="#2a3044" />
      {[4, 10, 44, 50].map((x) => (
        <rect key={x} x={x} y="29" width="2" height="2" fill="#ffb84a" />
      ))}
    </svg>
  );
}

/** A costa e as ilhas no horizonte (em graus), para dar onde se apoiar. */
const COSTA: { az: number; w: number; h: number }[] = [
  ...Array.from({ length: 14 }, (_, k) => ({ az: -150 + k * 8, w: 8, h: [1.4, 2.2, 2.8, 2, 3.2, 4, 3.4, 2.4, 3, 2, 1.6, 2.4, 1.8, 1.2][k]! })),
  { az: 58, w: 6, h: 1.2 },
  { az: 64, w: 5, h: 2.2 },
  { az: 69, w: 6, h: 1.4 },
  { az: 150, w: 8, h: 1.6 },
  { az: 158, w: 6, h: 2.6 },
  { az: 164, w: 7, h: 1.4 },
];
/** Os bancos de neblina (x em %, y = distância de 0 a 30, vel = quanto chegam com o barco, deriva com o vento). */
const NEBLINAS = Array.from({ length: 8 }, (_, k) => ({ x: (k * 47) % 160, y: (k * 13) % 30, vel: 2.2 + (k % 3) * 0.4, deriva: k % 2 ? 2.5 : -1.8 }));
/** estrelinhas de fundo (só enfeite: mostram o céu girando) */
const POEIRA = Array.from({ length: 130 }, (_, k) => ({ az: -180 + ((k * 137.5) % 360), y: ((k * 53) % 100) / 100 }));
/** a Via Láctea: uma faixa torta de pontinhos fracos atravessando o céu */
const VIA = Array.from({ length: 160 }, (_, k) => {
  const az = -180 + ((k * 97.3) % 360);
  return { az, y: Math.min(0.95, Math.max(0.02, 0.45 + Math.sin((az * Math.PI) / 180) * 0.35 + (((k * 31) % 17) - 8) / 60)) };
});
/** onde fica a lua (baixa, quase se pondo) */
const LUA_AZ = 125;
const ONDAS = 11;

type Etapa = 'antes' | 'jogo' | 'chegou' | 'perdeu' | 'fim';

export function RotaOstia({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<Etapa>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const ent = useRef<Entrada>({ leme: 0, sinal: false });
  const lados = useRef({ e: false, d: false });
  const embalado = useRef(false);
  const [tFesta, setTFesta] = useState(0);
  const pausado = usePausado();
  const podeDeNovo = useCarencia(etapa === 'perdeu');
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  const atualizar = () => (ent.current.leme = (lados.current.d ? 1 : 0) - (lados.current.e ? 1 : 0));

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.e = true;
      else if (['arrowright', 'd'].includes(k)) lados.current.d = true;
      else if (['l', ' ', 'arrowup', 'w'].includes(k)) {
        if (!ev.repeat) ent.current.sinal = true;
      } else return;
      ev.preventDefault();
      desbloquear();
      atualizar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.e = false;
      if (['arrowright', 'd'].includes(k)) lados.current.d = false;
      atualizar();
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, ent.current, dt);
      ent.current.sinal = false;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'sinal') tocar('pergunta');
        if (av.tipo === 'bateu') tocar('quebra');
        if (av.tipo === 'trecho') tocar('trombeta');
      }
      // pegou o vento: o navio chegou na velocidade máxima (um som de onda, uma vez)
      if (!embalado.current && novo.v > 2.7) {
        embalado.current = true;
        tocar('onda');
      } else if (embalado.current && novo.v < 2.2) embalado.current = false;
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'chegou') {
        tocar('fanfarra');
        setEtapa('chegou');
        return;
      }
      if (novo.fim) {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // a chegada: o farol de Óstia aparece um instante antes da conversa
  useEffect(() => {
    if (etapa !== 'chegou') return;
    const t0 = performance.now();
    const iv = window.setInterval(() => setTFesta((performance.now() - t0) / 1000), 60);
    const fim = window.setTimeout(() => setEtapa('fim'), 2300);
    return () => {
      window.clearInterval(iv);
      window.clearTimeout(fim);
    };
  }, [etapa]);

  const recomecar = () => {
    const n = novoJogo();
    jogoRef.current = n;
    setJogo(n);
    lados.current = { e: false, d: false };
    ent.current = { leme: 0, sinal: false };
    setEtapa('jogo');
  };

  const j = jogo;
  const jogando = etapa === 'jogo';
  const pisca = piscando(j) && jogando;
  const est = alvo(j);
  const tr = trechoDe(j);
  const xDe = (az: number) => 50 + (dif(az, j.rumo) / FOV) * 50;
  const recente = (tipo: string, s = 1.2) => jogando && j.avisos.some((a) => a.tipo === tipo && j.t - a.t < s);
  const falta = Math.max(0, j.prontoEm - j.t);
  const carga = pisca ? 0 : 1 - Math.min(1, falta / RECARGA);
  const xEst = xDe(est.az);
  const yEst = yCeu(est.y);
  const xTemploReal = xDe(TEMPLO_AZ);
  const xTemplo = Math.min(92, Math.max(8, xTemploReal));
  const yTemplo = HORIZONTE - 7;
  const madrugada = Math.min(1, Math.max(0, (j.t / NOITE - 0.55) / 0.45));
  const noite = Math.max(0, 1 - j.t / NOITE);
  // o céu em faixas (sem degradê liso); clareia quando o sol está para nascer
  const faixas = Array.from({ length: 7 }, (_, k) => mistura(mistura('#03041a', '#2a2050', madrugada), mistura('#1a2440', '#b8604a', madrugada), k / 6));
  const ceu = faixas.map((c, k) => `${c} ${(k * HORIZONTE) / 7}% ${((k + 1) * HORIZONTE) / 7}%`).join(', ');
  // o mar também em faixas: mais claro no horizonte, escurecendo para perto
  const MAR = ['#0e2234', '#0c1e2e', '#0a1a2a', '#091726', '#081422', '#07111e', '#06101a'];
  const mar = MAR.map((c, k) => {
    const a = HORIZONTE + ((100 - HORIZONTE) * (k * k)) / (MAR.length * MAR.length);
    const b = HORIZONTE + ((100 - HORIZONTE) * ((k + 1) * (k + 1))) / (MAR.length * MAR.length);
    return `${c} ${a}% ${b}%`;
  }).join(', ');
  const fase = (j.p * 0.55) % 1;

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void = () => {}, extra = '') => (
    <BotaoSegurar aria={aria} onDown={onDown} onUp={onUp} className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 min-h-[3.6rem] min-w-[3.6rem] px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`} style={{ touchAction: 'none' }}>
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[10px] text-[#9fd0ff] sm:text-xs lg:text-sm">
            {!toque && 'A ROTA DE ÓSTIA - '}TRECHO {j.trecho + 1}/{j.rota.length}
          </p>
          <span className="inline-flex shrink-0 items-center gap-2 sm:gap-3">
            {/* o caminho até o fim do trecho */}
            <span className="inline-flex items-center gap-1" aria-label="Caminho do trecho">
              <span className="relative inline-block h-2 w-12 border border-[#7ac8ff]/60 bg-black/60 sm:h-2.5 sm:w-20">
                <span className="absolute inset-y-0 left-0 bg-[#7ac8ff]" style={{ width: `${(j.p / COMPRIMENTO) * 100}%` }} />
              </span>
              <Icone nome="bandeira" className="inline-block w-3.5 align-middle sm:w-5" />
            </span>
            <span className="inline-flex items-center gap-1" aria-label="Tempo até o sol nascer">
              <Icone nome="lua" className="inline-block w-3.5 align-middle sm:w-5" />
              <span className="relative inline-block h-2 w-12 border border-[#9fd0ff]/60 bg-black/60 sm:h-2.5 sm:w-20">
                <span className="absolute inset-y-0 left-0" style={{ width: `${noite * 100}%`, background: noite < 0.2 ? '#ff8a4a' : '#9fd0ff' }} />
              </span>
            </span>
            <span className="inline-flex items-center gap-0.5" aria-label={`Casco: ${j.casco} de ${CASCO}`}>
              {Array.from({ length: CASCO }, (_, k) => (
                <span key={k} className={k < j.casco ? '' : 'opacity-25 grayscale'}>
                  <Icone nome="barco" className="inline-block w-3.5 align-middle sm:w-5" />
                </span>
              ))}
            </span>
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={recente('bateu', 0.4) ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(jogando || etapa === 'chegou' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: `linear-gradient(${ceu}, ${mar})` }}>
            {POEIRA.map((e, k) => {
              const x = xDe(e.az);
              if (x < 0 || x > 100) return null;
              return <span key={`p${k}`} className="absolute h-px w-px bg-white/50 sm:h-0.5 sm:w-0.5 lg:h-[3px] lg:w-[3px]" style={{ left: `${x}%`, top: `${yCeu(e.y)}%`, opacity: 1 - madrugada * 0.7 }} aria-hidden />;
            })}
            {VIA.map((e, k) => {
              const x = xDe(e.az);
              if (x < 0 || x > 100) return null;
              return <span key={`via${k}`} className="absolute h-px w-px bg-[#9fb8ff]/30 sm:h-0.5 sm:w-0.5 lg:h-[3px] lg:w-[3px] lg:bg-[#9fb8ff]/40" style={{ left: `${x}%`, top: `${yCeu(e.y)}%` }} aria-hidden />;
            })}
            {Math.abs(dif(LUA_AZ, j.rumo)) < FOV + 8 && (
              <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${xDe(LUA_AZ)}%`, top: `${yCeu(0.62) + madrugada * 12}%`, width: 'min(6vw, 10vh)', aspectRatio: '1' }} aria-hidden>
                <svg viewBox="0 0 10 10" className="h-full w-full" shapeRendering="crispEdges">
                  <g fill="#e8e4c8">
                    <rect x="3" y="0" width="3" height="1" />
                    <rect x="1" y="1" width="3" height="1" />
                    <rect x="1" y="2" width="2" height="1" />
                    <rect x="0" y="3" width="2" height="4" />
                    <rect x="1" y="7" width="2" height="1" />
                    <rect x="1" y="8" width="3" height="1" />
                    <rect x="3" y="9" width="3" height="1" />
                  </g>
                  <rect x="1" y="4" width="1" height="1" fill="#c8c4a8" />
                </svg>
              </span>
            )}
            {/* o vento (nos trechos com correnteza): riscos passando para o lado que a proa escorrega */}
            {jogando &&
              tr.corrente !== 0 &&
              [0, 1, 2, 3, 4, 5].map((k) => {
                const x = (((k * 37 + j.t * 28 * Math.sign(tr.corrente)) % 120) + 120) % 120 - 10;
                return <span key={`v${k}`} className="absolute h-0.5 w-[4%] bg-white/25" style={{ left: `${x}%`, top: `${16 + ((k * 23) % 34)}%` }} aria-hidden />;
              })}
            {/* o feixe do espelho: do Templo até a estrela (enquanto pisca) */}
            {pisca && xEst > -5 && xEst < 105 && (
              <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden>
                {Array.from({ length: 18 }, (_, k) => {
                  const q = (k + ((j.t * 6) % 1)) / 18;
                  const x = xTemplo + (xEst - xTemplo) * q;
                  const y = yTemplo + (yEst - yTemplo) * q;
                  return <rect key={k} x={x - 0.3} y={y - 0.5} width="0.6" height="1" fill="#ffe08a" opacity={0.25 + 0.5 * q} />;
                })}
              </svg>
            )}
            {/* o céu: as estrelas se movem quando o navio vira */}
            {CEU.map((e, k) => {
              const x = xDe(e.az);
              if (x < -5 || x > 105) return null;
              const brilha = pisca && k === tr.estrela;
              const w = brilha ? 2.6 : [0, 0.5, 0.8, 1.1][e.tam]!;
              return (
                <span key={k} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${yCeu(e.y)}%`, width: `calc(${w} * min(3.2vw, 5.6vh))`, aspectRatio: '1', opacity: brilha ? 1 : 1 - madrugada * 0.5 }}>
                  <EstrelaPixel tam={e.tam} cor={e.cor} brilha={brilha} t={j.t} />
                </span>
              );
            })}
            {/* a estrela do sinal fora da vista: uma seta na borda (só enquanto pisca) */}
            {pisca && Math.abs(dif(est.az, j.rumo)) > FOV && (
              <span className={`absolute top-[24%] w-8 sm:w-12 ${dif(est.az, j.rumo) < 0 ? 'left-[3%]' : 'right-[3%]'} respirar`}>
                <Icone nome={dif(est.az, j.rumo) < 0 ? 'esq' : 'dir'} />
              </span>
            )}
            {/* a costa e as ilhas no horizonte */}
            {COSTA.map((c, k) => {
              const x = xDe(c.az);
              const w = (c.w / FOV) * 50;
              if (x + w < 0 || x > 100) return null;
              return (
                <span key={`c${k}`} className="absolute border-t border-[#1e2a44] bg-[#0c1426]" style={{ left: `${x}%`, width: `${w + 0.2}%`, top: `${HORIZONTE - c.h}%`, height: `${c.h}%` }} aria-hidden />
              );
            })}
            {/* o Templo na costa, longe, com o espelho do Helios (fora da vista: fica na borda) */}
            <div className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${xTemplo}%`, top: `${HORIZONTE + 0.5}%`, width: 'max(9%, 4.5rem)', aspectRatio: '40 / 26', opacity: xTemplo === xTemploReal ? 1 : 0.6 }}>
              <Templo pisca={pisca} t={j.t} />
            </div>
            {/* a névoa baixa no horizonte (faixas) */}
            <div className="absolute inset-x-0 h-[3%] bg-[#8aa0b8]/25" style={{ top: `${HORIZONTE - 2}%` }} aria-hidden />
            <div className="absolute inset-x-0 h-[3%] bg-[#8aa0b8]/15" style={{ top: `${HORIZONTE + 1}%` }} aria-hidden />
            {/* o mar: fileiras de cristas que chegam (mais depressa quando o navio está no rumo) */}
            {Array.from({ length: ONDAS }, (_, k) => {
              const z = (k + fase) / ONDAS;
              const y = HORIZONTE + 1 + z * z * (100 - HORIZONTE);
              const tam = 3 + z * 16;
              const desloca = -dif(j.rumo, 0) * (1 + z * 4) + (k % 2) * tam * 1.7;
              return (
                <span
                  key={`o${k}`}
                  className="absolute inset-x-0"
                  style={{
                    top: `${y}%`,
                    height: `${1 + z * 3}px`,
                    opacity: 0.25 + z * 0.55,
                    backgroundImage: `linear-gradient(90deg, #3a6a90 0 ${tam}px, transparent ${tam}px)`,
                    backgroundSize: `${tam * 3.4}px 100%`,
                    backgroundPosition: `${desloca}px 0`,
                  }}
                  aria-hidden
                />
              );
            })}
            {/* a frota que segue a lanterna do Octavius */}
            {[
              { x: 9, w: 5, f: 0 },
              { x: 17, w: 3.4, f: 1 },
              { x: 83, w: 4.2, f: 2 },
            ].map((n, k) => (
              <span key={`f${k}`} className="absolute -translate-x-1/2" style={{ left: `${n.x}%`, top: `${HORIZONTE + 2 + n.w * 0.8 + Math.sin(j.t * 1.3 + k) * 0.4}%`, width: `${n.w}%`, aspectRatio: '18 / 12', opacity: 0.85 }} aria-hidden>
                <NavioFrota t={j.t} fase={n.f} />
              </span>
            ))}
            {/* as sombras das rochas, longe, atrás da neblina */}
            {jogando &&
              tr.rochas.map((r, k) => {
                if ((r.p - j.p < VE_ROCHA) !== false) return null;
                const d = r.p - j.p;
                if (j.rochasFeitas.includes(k) || d > SOMBRA_ROCHA || d < -0.3) return null;
                const perto = 1 - Math.max(0, d) / SOMBRA_ROCHA;
                const meia = ROCHA_LARGURA * Math.min(1, 1.4 / (Math.max(0, d) + 0.4));
                const x = xDe(est.az + r.desvio);
                const w = (meia / FOV) * 100;
                if (x + w / 2 < -5 || x - w / 2 > 105) return null;
                const ve = d < VE_ROCHA;
                return (
                  <div key={k} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${x}%`, top: `${HORIZONTE + 1 + perto * perto * (PROA_Y - HORIZONTE - 1)}%`, width: `${w}%`, aspectRatio: '24 / 14', opacity: ve ? 1 : 0.45 }} aria-hidden>
                    <Rocha sombra={!ve} t={j.t} />
                  </div>
                );
              })}
            {/* os bancos de neblina passando (escondem as rochas até elas chegarem perto) */}
            {NEBLINAS.map((n, k) => {
              const y = HORIZONTE + ((n.y + j.p * n.vel) % 30);
              const perto = (y - HORIZONTE) / 30;
              const x = ((((n.x - dif(j.rumo, 0) * 0.9 + j.t * n.deriva) % 160) + 160) % 160) - 30;
              return <Neblina key={k} x={x} y={y - 6 * (0.5 + perto)} w={18 + perto * 30} op={0.5 * (1 - perto) + 0.15} />;
            })}
            {/* as rochas que saíram da neblina (do tamanho exato do perigo) */}
            {jogando &&
              tr.rochas.map((r, k) => {
                if ((r.p - j.p < VE_ROCHA) !== true) return null;
                const d = r.p - j.p;
                if (j.rochasFeitas.includes(k) || d > SOMBRA_ROCHA || d < -0.3) return null;
                const perto = 1 - Math.max(0, d) / SOMBRA_ROCHA;
                const meia = ROCHA_LARGURA * Math.min(1, 1.4 / (Math.max(0, d) + 0.4));
                const x = xDe(est.az + r.desvio);
                const w = (meia / FOV) * 100;
                if (x + w / 2 < -5 || x - w / 2 > 105) return null;
                const ve = d < VE_ROCHA;
                return (
                  <div key={k} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${x}%`, top: `${HORIZONTE + 1 + perto * perto * (PROA_Y - HORIZONTE - 1)}%`, width: `${w}%`, aspectRatio: '24 / 14', opacity: ve ? 1 : 0.45 }} aria-hidden>
                    <Rocha sombra={!ve} t={j.t} />
                  </div>
                );
              })}
            {recente('bateu', 0.6) && <div className="pointer-events-none absolute inset-0 bg-[#ff5a4a]/25" />}
            {/* a mira da proa: um fio fixo, sempre igual (não diz se o rumo está certo) */}
            {etapa !== 'chegou' && <div className="absolute w-px -translate-x-1/2 border-l border-dashed border-white/20" style={{ left: '50%', top: '14%', bottom: `${100 - PROA_Y}%` }} aria-hidden />}
            {/* o convés da proa */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%]">
              <Conves t={j.t} bateu={recente('bateu', 0.35)} vel={jogando ? j.v : 0.6} />
            </div>
            {recente('trecho', 1.8) && !pisca && (
              <div className="pointer-events-none absolute left-1/2 top-[22%] flex -translate-x-1/2 items-center gap-2 bg-black/70 px-3 py-1.5" aria-hidden>
                <Icone nome="bandeira" className="w-6 sm:w-8" />
                <span className="font-pixel text-[11px] text-[#ffe08a] sm:text-sm">
                  {j.trecho}/{j.rota.length}
                </span>
              </div>
            )}
            {/* a chegada */}
            {etapa === 'chegou' && (
              <>
                <div className="absolute left-1/2 -translate-x-1/2 -translate-y-full" style={{ top: `${HORIZONTE + 1}%`, width: 'min(30%, 36vh)', aspectRatio: '60 / 40', scale: `${Math.min(1, 0.7 + tFesta * 0.6)}`, transformOrigin: '50% 100%' }}>
                  <FarolOstia t={tFesta} />
                </div>
                <p className="absolute left-1/2 top-[18%] -translate-x-1/2 bg-black/70 px-4 py-2 font-pixel text-lg text-[#ffe08a] sm:text-2xl" style={{ scale: `${Math.min(1, 0.6 + tFesta * 1.5)}` }}>
                  ÓSTIA!
                </p>
              </>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[3%] bg-[#05070f] p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a] sm:text-2xl">{j.fim === 'amanheceu' ? 'O SOL NASCEU: A FROTA FOI VISTA!' : 'TRÊS BATIDAS: O CASCO RACHOU!'}</p>
                <div style={{ width: 'min(44%, 30rem)' }} aria-hidden>
                  {j.fim === 'amanheceu' ? <DicaEstrela /> : <DicaVao />}
                </div>
                <p className="font-pixel text-[10px] text-white/85 sm:text-base">{j.fim === 'amanheceu' ? 'DECORE A ESTRELA DO SINAL E SIGA ELA' : 'NAS ROCHAS, PASSE PELO VÃO'}</p>
                <button type="button" autoFocus onClick={() => podeDeNovo.current && recomecar()} className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent sm:px-8 sm:py-4 sm:text-base">
                  TENTAR DE NOVO
                </button>
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {jogando && (
        <div className="flex items-end justify-between gap-3">
          {botao(
            <>
              <Icone nome="esq" className="w-5 lg:w-7" /> LEME
            </>,
            'Virar o leme para a esquerda (segure)',
            () => ((lados.current.e = true), atualizar()),
            () => ((lados.current.e = false), atualizar()),
            'min-w-[7rem] sm:min-w-[11rem] sm:min-h-[4.6rem] sm:text-sm lg:min-w-[15rem] lg:min-h-[5.6rem] lg:text-base',
          )}
          {/* o sinal do Helios de novo, no meio (o céu fica todo livre); baixinho, para a ponta da proa e a espuma aparecerem */}
          {botao(
            <span className="flex items-center gap-2">
              <Icone nome="espelho" className="w-6 sm:w-8" />
              <span className="relative block h-1.5 w-8 bg-black/70 sm:w-12 lg:h-2 lg:w-16">
                <span className="absolute inset-y-0 left-0 bg-[#f2c14e]" style={{ width: `${carga * 100}%` }} />
              </span>
            </span>,
            'Pedir o sinal do Helios de novo',
            () => (ent.current.sinal = true),
            undefined,
            `!min-h-[2.75rem] min-w-[5rem] sm:min-w-[7rem] lg:!min-h-[3.4rem] ${falta > 0 ? 'opacity-50' : 'border-[#f2c14e] respirar'}`,
          )}
          {botao(
            <>
              LEME <Icone nome="dir" className="w-5 lg:w-7" />
            </>,
            'Virar o leme para a direita (segure)',
            () => ((lados.current.d = true), atualizar()),
            () => ((lados.current.d = false), atualizar()),
            'min-w-[7rem] sm:min-w-[11rem] sm:min-h-[4.6rem] sm:text-sm lg:min-w-[15rem] lg:min-h-[5.6rem] lg:text-base',
          )}
        </div>
      )}
      {!toque && jogando && <p className="text-center text-[10px] text-muted">Teclado: setas giram o leme - L ou espaço pede o sinal do Helios de novo</p>}
    </div>
  );
}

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

/** A dica de quem bateu: duas rochas, o vão e o barquinho passando por ele. */
function DicaVao() {
  return (
    <svg viewBox="0 0 48 24" className="w-full" shapeRendering="crispEdges">
      <rect x="0" y="0" width="48" height="24" fill="#0a1a2a" />
      <path d="M4 6h8v2h3v8H2v-8h2z" fill="#4a4c5e" />
      <path d="M30 4h9v2h3v10H28V8h2z" fill="#4a4c5e" />
      <rect x="2" y="15" width="14" height="1" fill="#cfe4f4" />
      <rect x="28" y="15" width="15" height="1" fill="#cfe4f4" />
      {[3, 7, 11, 15].map((y) => (
        <rect key={y} x="21" y={y} width="2" height="2" fill="#ffe08a" />
      ))}
      <rect x="20" y="17" width="4" height="5" fill="#8a5a2a" />
      <rect x="21" y="16" width="2" height="1" fill="#8a5a2a" />
      <rect x="21" y="19" width="2" height="2" fill="#ffb84a" />
    </svg>
  );
}

/** A dica de quem demorou: o espelho do Templo apontando a estrela, e a proa indo para ela. */
function DicaEstrela() {
  return (
    <svg viewBox="0 0 48 24" className="w-full" shapeRendering="crispEdges">
      <rect x="0" y="0" width="48" height="24" fill="#0a1030" />
      <rect x="0" y="17" width="48" height="7" fill="#0a1a2a" />
      <rect x="2" y="14" width="10" height="3" fill="#0c1426" />
      <rect x="5" y="11" width="4" height="3" fill="#3a4258" />
      <rect x="6" y="9" width="2" height="2" fill="#fff6c8" />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <rect key={k} x={10 + k * 4} y={8 - k} width="2" height="1" fill="#ffe08a" />
      ))}
      <rect x="35" y="0" width="3" height="7" fill="#ffe08a" />
      <rect x="33" y="2" width="7" height="3" fill="#ffe08a" />
      <rect x="35" y="2" width="3" height="3" fill="#ffffff" />
      {[10, 16, 44].map((x) => (
        <rect key={x} x={x} y={x % 7} width="1" height="1" fill="#ffffff" />
      ))}
      {[9, 12, 15].map((y) => (
        <rect key={y} x="36" y={y} width="1" height="2" fill="#ffffff80" />
      ))}
      <rect x="34" y="19" width="5" height="5" fill="#6a3a1a" />
      <rect x="35" y="18" width="3" height="1" fill="#6a3a1a" />
      <rect x="36" y="17" width="1" height="1" fill="#a08a60" />
    </svg>
  );
}
