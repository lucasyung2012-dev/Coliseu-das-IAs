import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { barrilChegando, CASCO, desfiando, ESTACOES, estacaoPerto, inclinacao, novoJogo, ondaAvisando, passo, PULO_DURA, type Entrada, type Jogo } from '@/game/historia/minigames/tempestade';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { BotaoSegurar, JoystickLado } from './Controles';
import { DerrotaTreino, VitoriaTreino } from './PixelTreino';

/**
 * A TEMPESTADE (refeito em 03/12/2026): o convés da galé de lado, balançando na chuva. A onda
 * avisa quais cordas vai pegar (a onda cresce daquele lado e as cordas piscam); o Octavius corre
 * (morro acima é devagar), segura para amarrar e pula os barris soltos. Nó amarrado cedo demais
 * desfia e se solta. Tudo em pixels (retângulos). Lógica em game/historia/minigames/tempestade.ts.
 */

/** Uma linha de "pixels" (quadradinhos) entre dois pontos: corda e estais. */
function Pontilhado({ x1, y1, x2, y2, cor, passo: p = 1.6, tam = 0.7 }: { x1: number; y1: number; x2: number; y2: number; cor: string; passo?: number; tam?: number }) {
  const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / p));
  return (
    <>
      {Array.from({ length: n + 1 }, (_, k) => (
        <rect key={k} x={x1 + ((x2 - x1) * k) / n - tam / 2} y={y1 + ((y2 - y1) * k) / n - tam / 2} width={tam} height={tam} fill={cor} />
      ))}
    </>
  );
}

/** O navio de lado (convés de 0 a 100 de largura), só com retângulos. */
function Navio({ j }: { j: Jogo }) {
  return (
    <svg viewBox="0 -60 100 80" preserveAspectRatio="none" shapeRendering="crispEdges" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {/* o mastro e a vela recolhida (em degraus) */}
      <rect x="49" y="-58" width="2" height="58" fill="#5a3418" />
      <rect x="49.5" y="-58" width="0.6" height="58" fill="#7a4a24" />
      <rect x="38" y="-50" width="24" height="1.6" fill="#5a3418" />
      <rect x="39" y="-48.4" width="22" height="2" fill="#d8c8a0" />
      <rect x="41" y="-46.4" width="18" height="1.6" fill="#c8b890" />
      <rect x="44" y="-44.8" width="12" height="1.2" fill="#b8a880" />
      <Pontilhado x1={50} y1={-58} x2={2} y2={-2} cor="#3a2a1a" passo={2} tam={0.6} />
      <Pontilhado x1={50} y1={-58} x2={98} y2={-2} cor="#3a2a1a" passo={2} tam={0.6} />
      {/* o casco: tábuas em degraus */}
      {Array.from({ length: 8 }, (_, r) => {
        const recuo = r < 4 ? r * 0.6 : 2.4 + (r - 4) * 2.2;
        return <rect key={r} x={-4 + recuo} y={r * 2} width={108 - 2 * recuo} height={2} fill={r % 2 ? '#5a3018' : '#6a3a1a'} />;
      })}
      {[20, 32, 44, 56, 68, 80].map((x) => (
        <rect key={x} x={x - 1} y={5.5} width={2} height={2.4} fill="#1a0a04" />
      ))}
      <rect x="-4" y="-1.2" width="108" height="1.6" fill="#8a5a2a" />
      {/* a amurada */}
      {Array.from({ length: 22 }, (_, k) => (
        <rect key={k} x={-3 + k * 5} y="-4" width="0.8" height="3" fill="#5a3418" />
      ))}
      <rect x="-4" y="-4.6" width="108" height="0.9" fill="#8a5a2a" />
      {/* as cordas: do convés até o mastro. Amarrada: dourada e cheia; solta: pontilhada */}
      {ESTACOES.map((e, i) => {
        const amarrada = j.nos[i] !== null;
        const desfia = desfiando(j, i);
        const pisca = Math.floor(j.t * 6) % 2;
        return (
          <g key={e.id}>
            <Pontilhado
              x1={e.x}
              y1={-1.5}
              x2={50 + (e.x - 50) * 0.3}
              y2={-40}
              cor={amarrada ? (desfia && pisca ? '#a08a60' : '#e8c060') : '#a08a60'}
              passo={amarrada ? 0.8 : 2.2}
              tam={amarrada ? 0.9 : 0.6}
            />
            <rect x={e.x - 1.8} y="-3" width="3.6" height="2" fill="#3a2a1a" />
          </g>
        );
      })}
    </svg>
  );
}

/** O barril solto, em pixels, claro e contornado (para ver bem no convés escuro). */
function BarrilPx({ alerta = false }: { alerta?: boolean }) {
  const borda = alerta ? '#fff0a0' : '#120804';
  return (
    <svg viewBox="0 0 10 12" shapeRendering="crispEdges" className="block w-full" aria-hidden>
      <rect x={2} y={0} width={6} height={12} fill={borda} />
      <rect x={1} y={1} width={8} height={10} fill={borda} />
      <rect x={0} y={2} width={10} height={8} fill={borda} />
      <rect x={2} y={1} width={6} height={10} fill="#d08a3a" />
      <rect x={1} y={2} width={8} height={8} fill="#d08a3a" />
      <rect x={3} y={1} width={1} height={10} fill="#f0b45a" />
      <rect x={6} y={1} width={1} height={10} fill="#a8642a" />
      <rect x={1} y={3} width={8} height={1} fill="#c8d0d8" />
      <rect x={1} y={8} width={8} height={1} fill="#c8d0d8" />
      <rect x={2} y={3} width={2} height={1} fill="#ffffff" />
    </svg>
  );
}

/** O cunho (o pino de madeira na amurada onde a corda é amarrada), em pixels. */
function Cunho({ amarrada, desfia, alvo, pisca }: { amarrada: boolean; desfia: boolean; alvo: boolean; pisca: boolean }) {
  const madeira = alvo && !amarrada && pisca ? '#ff5a3a' : '#8a5a2a';
  const escura = alvo && !amarrada && pisca ? '#a8281a' : '#5a3418';
  const corda = desfia && pisca ? '#a08a60' : '#e8c060';
  return (
    <svg viewBox="0 0 16 14" shapeRendering="crispEdges" className="block w-full" aria-hidden>
      {/* o poste e o pino atravessado */}
      <rect x={6} y={2} width={4} height={12} fill={escura} />
      <rect x={7} y={2} width={2} height={12} fill={madeira} />
      <rect x={1} y={3} width={14} height={2} fill={escura} />
      <rect x={1} y={3} width={14} height={1} fill={madeira} />
      <rect x={6} y={0} width={4} height={2} fill={madeira} />
      {amarrada ? (
        <>
          {/* a corda bem enrolada no pino (em oito) */}
          <rect x={4} y={5} width={8} height={1} fill={corda} />
          <rect x={5} y={7} width={6} height={1} fill={corda} />
          <rect x={4} y={9} width={8} height={1} fill={corda} />
          <rect x={5} y={6} width={1} height={1} fill={corda} />
          <rect x={10} y={8} width={1} height={1} fill={corda} />
          <rect x={7} y={0} width={2} height={1} fill={corda} />
          {desfia && (
            <>
              <rect x={12} y={6} width={2} height={1} fill="#e8c060" />
              <rect x={2} y={10} width={2} height={1} fill="#e8c060" />
              <rect x={13} y={9} width={1} height={1} fill="#e8c060" />
            </>
          )}
        </>
      ) : (
        <>
          {/* a corda solta, caída no convés */}
          <rect x={10} y={12} width={5} height={1} fill="#a08a60" />
          <rect x={14} y={11} width={1} height={1} fill="#a08a60" />
          <rect x={11} y={13} width={3} height={1} fill="#806a40" />
        </>
      )}
    </svg>
  );
}

/** Cada corda no convés: o cunho na amurada, o nome embaixo, a mira da onda (piscando) e o progresso do nó. */
function Marcador({ j, i, perto }: { j: Jogo; i: number; perto: boolean }) {
  const aviso = ondaAvisando(j);
  const alvo = !!aviso?.onda.alvos.includes(i);
  const amarrada = j.nos[i] !== null;
  const desfia = desfiando(j, i);
  const prog = j.amarrando?.i === i ? j.amarrando.prog : 0;
  const pisca = Math.floor(j.t * 6) % 2 === 0;
  const perigo = alvo && (!amarrada || desfia);
  return (
    <div
      className="absolute bottom-[23%] w-[9%] min-w-[2.6rem] max-w-[5rem] -translate-x-1/2"
      style={{ left: `${ESTACOES[i]!.x}%` }}
      aria-label={`${ESTACOES[i]!.nome}: ${amarrada ? 'amarrada' : 'solta'}${alvo ? ', a onda vem' : ''}`}
    >
      {/* a mira da onda: uma seta de pixels vermelha piscando em cima do cunho */}
      {perigo && (
        <svg
          viewBox="0 0 7 5"
          shapeRendering="crispEdges"
          className="pointer-events-none absolute bottom-[115%] left-1/2 block w-[60%] -translate-x-1/2"
          style={{ translate: `-50% ${pisca ? 0 : -20}%` }}
          aria-hidden
        >
          <rect x={0} y={0} width={7} height={1} fill="#ff3a2a" />
          <rect x={1} y={1} width={5} height={1} fill="#ff3a2a" />
          <rect x={2} y={2} width={3} height={1} fill="#ff3a2a" />
          <rect x={3} y={3} width={1} height={1} fill="#ff3a2a" />
          <rect x={0} y={0} width={7} height={1} fill={pisca ? '#ffb0a0' : '#ff3a2a'} />
        </svg>
      )}
      {perto && !amarrada && <div className="pointer-events-none absolute -inset-x-[10%] bottom-0 top-[10%] border-2 border-dashed border-[#f4e2b4]/70" aria-hidden />}
      <Cunho amarrada={amarrada} desfia={desfia} alvo={alvo} pisca={pisca} />
      {prog > 0 && (
        <div className="absolute -top-[30%] left-0 h-[0.45rem] w-full border border-black bg-black/70">
          <div
            className="h-full bg-[#ffe08a]"
            style={{
              width: `${Math.min(100, (Math.round(prog * 6) / 6) * 100)}%`,
            }}
          />
        </div>
      )}
    </div>
  );
}

/** A onda chegando, em degraus de pixel (12x20), virada para o navio. */
const ONDA_PX = [
  '......wwww..',
  '....wwbbbbw.',
  '...wbbbbbbbw',
  '..wbbbbbb.bw',
  '..bbbbbb...w',
  '.bbbbbb.....',
  '.bbbbb......',
  'bbbbbb......',
  'bbbbbb......',
  'bbbbbbb.....',
  'bbbbbbbb....',
  'bbbbbbbbb...',
  'bbbbbbbbbb..',
  'bbbbbbbbbbb.',
  'bbbbbbbbbbbb',
  'bbbbbbbbbbbb',
  'bbbbbbbbbbbb',
  'bbbbbbbbbbbb',
  'bbbbbbbbbbbb',
  'bbbbbbbbbbbb',
];
function OndaPixel({ forte }: { forte: boolean }) {
  return (
    <svg viewBox="0 0 12 20" preserveAspectRatio="none" shapeRendering="crispEdges" className="h-full w-full" aria-hidden>
      {ONDA_PX.flatMap((l, y) =>
        [...l].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={c === 'w' ? '#e8f4ff' : forte ? '#3a6a9a' : '#2a5a8a'} />)),
      )}
    </svg>
  );
}

/** O mar na frente: colunas em degraus que sobem e descem. */
function Mar({ t }: { t: number }) {
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" shapeRendering="crispEdges" className="h-full w-full" aria-hidden>
      {Array.from({ length: 25 }, (_, k) => {
        const h1 = 12 + Math.round(Math.sin(k * 0.7 + t * 2.2) * 2);
        const h2 = 8 + Math.round(Math.sin(k * 0.9 - t * 3) * 2);
        return (
          <g key={k}>
            <rect x={k * 4} y={20 - h1} width={4.05} height={h1} fill="#1a3a5a" />
            <rect x={k * 4} y={20 - h1} width={4.05} height={1} fill="#4a7aa8" />
            <rect x={k * 4} y={20 - h2} width={4.05} height={h2} fill="#0f2a44" />
          </g>
        );
      })}
    </svg>
  );
}

/** A chuva: tracinhos de pixel caindo. */
function Chuva({ t }: { t: number }) {
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="none" shapeRendering="crispEdges" className="pointer-events-none absolute inset-0 h-full w-full opacity-60" aria-hidden>
      {Array.from({ length: 46 }, (_, k) => {
        const x = (k * 37.3 + t * 14) % 102;
        const y = ((k * 23.7 + t * 70) % 64) - 4;
        return <rect key={k} x={x} y={y} width={0.35} height={3} fill="#9fc0ff" />;
      })}
    </svg>
  );
}

/** A dica do "perdeu", desenhada: a onda vem, a corda que pisca amarrada a tempo (ou: pule o barril). */
function DicaDesenhada({ barris }: { barris: boolean }) {
  if (barris)
    return (
      <div className="flex w-[min(60cqw,90cqh)] items-end justify-center gap-[4cqw]" aria-label="Pule os barris quando a ponta do convés piscar">
        <div className="relative w-[26%]">
          <div className="-translate-y-[22%]">
            <Retrato quem="octavius" />
          </div>
          <div className="absolute bottom-0 left-1/2 w-[70%] -translate-x-1/2">
            <Icone nome="barril" className="w-full" />
          </div>
        </div>
        <div className="w-[20%]">
          <Cunho amarrada desfia={false} alvo pisca={false} />
        </div>
      </div>
    );
  return (
    <div className="flex w-[min(70cqw,100cqh)] items-end justify-center gap-[2cqw]" aria-label="Amarre as cordas que piscam antes de a onda bater">
      <div className="h-[min(30cqh,22cqw)] w-[18%] -scale-x-100">
        <OndaPixel forte />
      </div>
      <div className="relative w-[18%]">
        <svg viewBox="0 0 7 5" shapeRendering="crispEdges" className="piscar absolute bottom-[110%] left-1/2 block w-[60%] -translate-x-1/2" aria-hidden>
          <rect x={0} y={0} width={7} height={1} fill="#ff3a2a" />
          <rect x={1} y={1} width={5} height={1} fill="#ff3a2a" />
          <rect x={2} y={2} width={3} height={1} fill="#ff3a2a" />
          <rect x={3} y={3} width={1} height={1} fill="#ff3a2a" />
        </svg>
        <Cunho amarrada desfia={false} alvo pisca={false} />
      </div>
      <div className="w-[20%]">
        <Retrato quem="octavius" espelhar />
      </div>
    </div>
  );
}

/** As nuvens pesadas da tempestade: blocos de pixel em camadas, andando devagar, com um relâmpago às vezes. */
function NuvensTempestade({ t }: { t: number }) {
  const relampago = Math.floor(t * 10) % 97 < 2;
  return (
    <svg viewBox="0 0 160 40" preserveAspectRatio="none" shapeRendering="crispEdges" className="pointer-events-none absolute inset-x-0 top-0 block h-[34%] w-full" aria-hidden>
      {relampago && <rect x="0" y="0" width="160" height="40" fill="#c8d8ff" opacity={0.25} />}
      {[0, 1, 2].map((camada) => {
        const vel = [1.5, 2.5, 4][camada]!;
        const cor = ['#1a2238', '#232c46', '#2c3654'][camada]!;
        const base = [6, 13, 20][camada]!;
        const off = Math.round((t * vel) % 40);
        return (
          <g key={camada}>
            {Array.from({ length: 7 }, (_, k) => {
              const x = ((k * 29 + camada * 11 - off + 200) % 200) - 20;
              const w = 22 + ((k * 7 + camada * 5) % 14);
              return (
                <g key={k}>
                  <rect x={x} y={base} width={w} height={6} fill={cor} />
                  <rect x={x + 4} y={base - 3} width={w - 10} height={3} fill={cor} />
                  <rect x={x + 8} y={base - 5} width={Math.max(4, w - 18)} height={2} fill={cor} />
                  <rect x={x} y={base + 6} width={w} height={1} fill="#0a1020" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

export function Tempestade({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'ganhou' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const ent = useRef<Entrada>({ andar: 0, amarrar: false, pular: false });
  const lados = useRef({ e: false, d: false });
  const olhar = useRef(1);
  const quedas = useRef(0);
  const rachas = useRef(0);
  const nos = useRef(0);
  const [toque, setToque] = useState(false);
  const [raio, setRaio] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  // no toque, o convés fica acima do joystick e dos botões (no celular deitado eles tomam mais da altura)
  const curto = typeof window !== 'undefined' && window.innerHeight < 560;
  const navioBase = !toque ? 8 : curto ? 34 : 22;
  const marAlto = !toque ? 20 : curto ? 37 : 25;
  const navioAlt = toque && curto ? 60 : 66;
  const convesPct = navioBase + navioAlt * 0.25; // onde fica o convés (% de baixo)
  const atualizar = () => {
    ent.current.andar = (lados.current.d ? 1 : 0) - (lados.current.e ? 1 : 0);
    if (ent.current.andar) olhar.current = ent.current.andar;
  };

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.e = true;
      else if (['arrowright', 'd'].includes(k)) lados.current.d = true;
      else if (['arrowdown', 's', 'e'].includes(k)) ent.current.amarrar = true;
      else if (['arrowup', 'w', ' '].includes(k)) {
        if (!ev.repeat) ent.current.pular = true;
      } else return;
      ev.preventDefault();
      desbloquear();
      atualizar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.e = false;
      if (['arrowright', 'd'].includes(k)) lados.current.d = false;
      if (['arrowdown', 's', 'e'].includes(k)) ent.current.amarrar = false;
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
      ent.current.pular = false;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo && v.i === av.i)) continue;
        if (av.tipo === 'amarrou') {
          tocar('selecionar');
          nos.current++;
        }
        if (av.tipo === 'onda') tocar('onda');
        if (av.tipo === 'dano') {
          tocar('dano');
          rachas.current++;
        }
        if (av.tipo === 'barril') {
          tocar('pesada');
          tocar('dano');
          quedas.current++;
        }
        if (av.tipo === 'pulou') tocar('esquiva');
        if (av.tipo === 'soltou') tocar('finta');
      }
      // um raio de vez em quando
      if (Math.floor(novo.t / 7.3) !== Math.floor(velho.t / 7.3)) {
        setRaio(true);
        window.setTimeout(() => setRaio(false), 120);
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'aguentou') {
        tocar('fanfarra');
        setEtapa('ganhou');
        return;
      }
      if (novo.fim === 'afundou') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const incl = inclinacao(jogo.t);
  const aviso = ondaAvisando(jogo);
  const emJogo = etapa === 'jogo';
  const bateu = emJogo && jogo.avisos.find((a) => a.tipo === 'onda' && jogo.t - a.t < 0.9);
  const danos = jogo.avisos.filter((a) => a.tipo === 'dano' && jogo.t - a.t < 1.4);
  const segurou = jogo.avisos.filter((a) => a.tipo === 'segurou' && jogo.t - a.t < 1.4);
  const noAr = jogo.pulo !== null && jogo.t - jogo.pulo < PULO_DURA ? Math.sin(((jogo.t - jogo.pulo) / PULO_DURA) * Math.PI) : 0;
  const caido = jogo.t < jogo.caidoAte;
  const perto = estacaoPerto(jogo.x);
  // o barril que vem: o aviso pisca até ele aparecer no convés
  const chegando = barrilChegando(jogo);
  const foraDoConves = jogo.barris.find((b) => b.x <= -1 || b.x >= 101);
  const ladoBarril = chegando ? chegando.lado : foraDoConves ? (foraDoConves.x < 50 ? -1 : 1) : 0;
  // perdeu mais casco nos barris do que nas ondas: a dica é pular
  const barrisCulpa = quedas.current > rachas.current;
  const batidaBarril = jogo.avisos.some((a) => a.tipo === 'barril' && jogo.t - a.t < 0.9);
  // a onda vem do lado das cordas que ela pega
  const ladosOnda = aviso ? (['esq', 'dir'] as const).filter((l) => aviso.onda.alvos.some((i) => ESTACOES[i]!.x < 50 === (l === 'esq'))) : [];
  const cresce = aviso ? 1 - aviso.falta / aviso.onda.aviso : 0;

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void = () => {}, extra = '') => (
    <BotaoSegurar
      aria={aria}
      onDown={onDown}
      onUp={onUp}
      className={`controle-toque flex select-none items-center justify-center gap-1 border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`}
      style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '3.6rem' }}
    >
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#9fd0ff] sm:text-[10px] lg:text-[14px]">
            ONDA {Math.min(jogo.proxOnda + 1, jogo.ondas.length)}/{jogo.ondas.length}
          </p>
          <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`Casco: ${jogo.casco} de ${CASCO}`}>
            {Array.from({ length: CASCO }, (_, k) => (
              <span key={k} className={k < jogo.casco ? '' : 'opacity-25'}>
                <Icone nome="barco" className="inline-block w-3.5 align-middle lg:w-5" />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={bateu ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'ganhou') && (
          <div
            className="absolute inset-0 z-[5] overflow-hidden"
            style={{
              background: 'linear-gradient(#0a1020 0 30%, #121c30 30% 55%, #1a2a3c 55%)',
            }}
          >
            <NuvensTempestade t={jogo.t} />
            <Chuva t={jogo.t} />
            {/* a onda chegando: cresce do lado (ou dos lados) das cordas que ela vai pegar. É o relógio dela. */}
            {aviso &&
              emJogo &&
              ladosOnda.map((lado) => (
                <div
                  key={lado}
                  className="pointer-events-none absolute bottom-0 w-[26%]"
                  style={{
                    [lado === 'esq' ? 'left' : 'right']: '-4%',
                    height: `${convesPct + 6 + (Math.round(cresce * 8) / 8) * (82 - convesPct)}%`,
                    transform: lado === 'esq' ? 'scaleX(-1)' : undefined,
                  }}
                  aria-hidden
                >
                  <OndaPixel forte={cresce > 0.75} />
                </div>
              ))}
            {/* o navio, balançando */}
            <div
              className="absolute inset-x-[4%]"
              style={{
                bottom: `${navioBase}%`,
                height: `${navioAlt}%`,
                // o balanço em 3 poses fixas (como quadros de um sprite), não um giro contínuo que borra os pixels
                transform: `rotate(${incl > 0.25 ? 3 : incl < -0.25 ? -3 : 0}deg)`,
                transformOrigin: '50% 100%',
              }}
            >
              <div className="absolute inset-0">
                <Navio j={jogo} />
              </div>
              {ESTACOES.map((_, i) => (
                <Marcador key={i} j={jogo} i={i} perto={perto === i} />
              ))}
              {/* os nomes das cordas, pintados no casco */}
              {ESTACOES.map((e) => (
                <span
                  key={e.id}
                  className="pointer-events-none absolute bottom-[13%] -translate-x-1/2 bg-black/45 px-1 font-pixel text-[9px] text-[#f4e2b4] lg:text-[11px]"
                  style={{ left: `${e.x}%` }}
                >
                  {e.nome}
                </span>
              ))}
              {/* barris soltos (giram de 90 em 90 graus) */}
              {jogo.barris
                .filter((b) => b.x > -1 && b.x < 101)
                .map((b, k) => (
                  <div
                    key={k}
                    className="absolute bottom-[25%] w-[6%] min-w-[1.8rem] max-w-[3.4rem]"
                    style={{
                      left: `${b.x}%`,
                      transform: `translateX(-50%) rotate(${(((Math.floor(b.x / 3) % 4) + 4) % 4) * 90}deg)`,
                    }}
                  >
                    <BarrilPx />
                  </div>
                ))}
              {/* o aviso do barril: ele aparece piscando na ponta do convés por onde vai entrar */}
              {emJogo && ladoBarril !== 0 && (
                <div
                  className="pointer-events-none absolute bottom-[25%] w-[6%] min-w-[1.8rem] max-w-[3.4rem]"
                  style={{ [ladoBarril < 0 ? 'left' : 'right']: '-1%', opacity: Math.floor(jogo.t * 8) % 2 ? 1 : 0.45 }}
                  aria-label="Barril vindo"
                >
                  <svg viewBox="0 0 7 5" shapeRendering="crispEdges" className="absolute bottom-[120%] left-1/2 block w-[70%] -translate-x-1/2" aria-hidden>
                    <rect x={0} y={0} width={7} height={1} fill="#ffd84a" />
                    <rect x={1} y={1} width={5} height={1} fill="#ffd84a" />
                    <rect x={2} y={2} width={3} height={1} fill="#ffd84a" />
                    <rect x={3} y={3} width={1} height={1} fill="#ffd84a" />
                  </svg>
                  <BarrilPx alerta />
                </div>
              )}
              {emJogo && batidaBarril && (
                <span
                  className="pointer-events-none absolute bottom-[62%] -translate-x-1/2 bg-black/70 px-1 font-pixel text-[9px] text-[#ff7a6a]"
                  style={{ left: `${jogo.x}%` }}
                >
                  CRACK!
                </span>
              )}
              {/* o Octavius */}
              <div
                className={`absolute bottom-[25%] -translate-x-1/2 ${toque && curto ? 'w-[11%]' : 'w-[8%]'}`}
                style={{
                  left: `${jogo.x}%`,
                  translate: `-50% ${-noAr * 70}%`,
                  opacity: caido && Math.floor(jogo.t * 10) % 2 ? 0.5 : 1,
                }}
              >
                <div
                  className={caido ? '' : jogo.amarrando ? 'respirar' : ent.current.andar ? 'andar' : 'respirar'}
                  style={
                    caido
                      ? {
                          transform: `rotate(${olhar.current < 0 ? 90 : -90}deg) translateX(30%)`,
                          transformOrigin: '50% 100%',
                        }
                      : undefined
                  }
                >
                  <Retrato quem="octavius" espelhar={olhar.current < 0} />
                </div>
              </div>
              {emJogo &&
                [...danos, ...segurou].map((a) => (
                  <span
                    key={`${a.tipo}${a.i}${a.t}`}
                    className={`pointer-events-none absolute bottom-[58%] -translate-x-1/2 bg-black/70 px-1 font-pixel text-[9px] ${a.tipo === 'dano' ? 'text-[#ff7a6a]' : 'text-[#4ad46a]'}`}
                    style={{
                      left: `${ESTACOES[a.i!]!.x}%`,
                      translate: `-50% ${-Math.round((jogo.t - a.t) * 6) * 10}%`,
                    }}
                  >
                    {a.tipo === 'dano' ? 'CRACK!' : 'OK!'}
                  </span>
                ))}
            </div>
            {/* o mar na frente */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0" style={{ height: `${marAlto}%` }} aria-hidden>
              <Mar t={jogo.t} />
            </div>
            {bateu && <div className="pointer-events-none absolute inset-0 bg-[#bfe6ff]/30" aria-hidden />}
            {raio && emJogo && <div className="pointer-events-none absolute inset-0 bg-white/50" aria-hidden />}
            {etapa === 'ganhou' && (
              <VitoriaTreino titulo="AGUENTOU!" onFim={() => setEtapa('fim')} ms={1600} cor="#4ad46a">
                <span className="pulos-vitoria surgir block w-[10%] min-w-10 max-w-[6rem]">
                  <Icone nome="navio" className="w-full" />
                </span>
              </VitoriaTreino>
            )}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo="O CASCO RACHOU!"
                cor="#7ac8ff"
                desenho={<DicaDesenhada barris={barrisCulpa} />}
                linha={barrisCulpa ? 'Pule quando o barril chegar em você.' : 'Amarre as cordas que piscam antes da onda.'}
                onDeNovo={() => {
                  const n = novoJogo();
                  jogoRef.current = n;
                  quedas.current = 0;
                  rachas.current = 0;
                  nos.current = 0;
                  setJogo(n);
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
          <div className="flex gap-2">
            <JoystickLado onLado={(l) => ((lados.current.e = l < 0), (lados.current.d = l > 0), atualizar())} />
          </div>
          <div className="flex gap-2">
            {botao('PULAR', 'Pular', () => (ent.current.pular = true), undefined, 'opacity-90')}
            {botao(
              <>
                <Icone nome="corda" className="w-5" />
                AMARRAR
              </>,
              'Amarrar a corda (segure)',
              () => (ent.current.amarrar = true),
              () => (ent.current.amarrar = false),
              'border-[#f2c14e] text-[#f2c14e]',
            )}
          </div>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Setas: andar - Seta p/ baixo (segure): amarrar - Espaço: pular</p>}
    </div>
  );
}
