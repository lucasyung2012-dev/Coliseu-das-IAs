import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import {
  alturaDoPulo,
  centroDoFacho,
  esconderijoAqui,
  FASES,
  novoJogo,
  passo,
  posicaoDaPatrulha,
  type Entrada,
  type Esconderijo,
  type Jogo,
  type Variante,
} from '@/game/historia/minigames/furtivo';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { BotaoSegurar, JoystickLado } from './Controles';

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
const CHAO = 80; // % da altura onde fica o chão (no toque, mais alto: os botões ficam embaixo)
const CHAO_TOQUE = 70;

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
  const fase = FASES[variante];
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo(fase));
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const ent = useRef<Entrada>({ andar: 0, esconder: false, pular: false, gaivota: false });
  const dir = useRef({ esq: false, dir: false });
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const chao = toque ? CHAO_TOQUE : CHAO;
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
        setEtapa('fim');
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

  // A câmera: o herói um pouco à esquerda do meio (para ver o que vem).
  // o tamanho das coisas vem da altura da tela (no celular deitado, cabe mais fase de lado)
  const VIS = tela.w / Math.min(tela.h / 6.2, tela.w / 6.5);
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

  const botaoSegurar = (rotulo: ReactNode, onDown: () => void, onUp: () => void, extra = '', aria = '') => (
    <BotaoSegurar aria={aria} onDown={onDown} onUp={onUp} className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`} style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '3.6rem' }}>
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">{TITULO[variante]}</p>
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
                <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
              </span>
            ))}
          </span>
        </span>
      </div>
      <Palco lugar={lugar} className={visto ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa !== 'antes' && etapa !== 'fim' && (
          <div ref={palcoRef} className="absolute inset-0 z-[5] overflow-hidden">
            {/* a noite em cima do cenário */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: variante === 'porto' ? 'linear-gradient(#060a1ee6, #0a1430cc 60%, #050814ee)' : variante === 'catacumbas' ? 'linear-gradient(#050403f0, #0e0b09e6)' : 'linear-gradient(#05081899, #0a0c1c88)' }}
              aria-hidden
            />
            {/* a lua (porto e telhados) e o farol lá no fundo */}
            {variante !== 'catacumbas' && <span className="pointer-events-none absolute right-[12%] top-[10%] block aspect-square w-[6%] rounded-full bg-[#f4ecd0] shadow-[0_0_24px_#f4ecd088]" aria-hidden />}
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
                {e.tipo === 'chamine' && <span className="absolute -bottom-[2%] left-[40%] block h-[10%] w-[220%] bg-black/55" style={{ clipPath: 'polygon(0 0, 100% 30%, 100% 100%, 0 100%)' }} />}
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
                <svg key={`facho-${k}`} className="pointer-events-none absolute inset-0 z-[8] h-full w-full" aria-hidden>
                  <polygon points={`${topoX - 4},${topoY} ${topoX + 4},${topoY} ${cx + meia},${chaoPx} ${cx - meia},${chaoPx}`} fill={variante === 'porto' ? 'rgba(255,244,190,0.22)' : 'rgba(255,190,90,0.22)'} />
                  <ellipse cx={cx} cy={chaoPx} rx={meia} ry={u * 0.18} fill={variante === 'porto' ? 'rgba(255,248,210,0.55)' : 'rgba(255,200,110,0.5)'} />
                </svg>
              );
            })}

            {/* as patrulhas, com a lanterna iluminando à frente */}
            {fase.patrulhas.map((p, k) => {
              const g = posicaoDaPatrulha(p, jogo.t);
              const distraido = jogo.t < jogo.distraidoAte;
              const d = distraido ? -g.dir : g.dir;
              const gx = (g.x - camX) * u;
              const fimX = gx + d * p.alcance * u;
              const alturaLuz = chaoPx - u * 0.9;
              return (
                <div key={`pat-${k}`}>
                  <svg className="pointer-events-none absolute inset-0 z-[7] h-full w-full" aria-hidden>
                    <polygon points={`${gx + d * u * 0.3},${alturaLuz} ${fimX},${chaoPx - u * 1.6} ${fimX},${chaoPx} ${gx + d * u * 0.3},${chaoPx - u * 0.4}`} fill="rgba(255,214,110,0.24)" />
                  </svg>
                  <div className="pointer-events-none absolute z-[9]" style={{ left: xs(g.x), bottom: `${100 - chao}%`, width: larg(1.15), translate: '-50% 0' }}>
                    <div className={g.parado ? 'respirar' : 'andar'}>
                      <Retrato quem={GUARDA[variante]} espelhar={d < 0} />
                    </div>
                    <span className="absolute top-[38%] block w-[34%]" style={{ [d > 0 ? 'right' : 'left']: '-14%' } as CSSProperties}>
                      <Icone nome="lanterna" className="w-full" />
                    </span>
                    {distraido && <span className="absolute -top-[18%] left-1/2 -translate-x-1/2 font-pixel text-[11px] text-[#f2c14e]">?</span>}
                  </div>
                </div>
              );
            })}

            {/* o Caçador, de longe: a lanterna vermelha no alto */}
            {fase.cacador && (
              <>
                <span
                  className={`pointer-events-none absolute right-[4%] top-[18%] z-[8] block w-[5%] ${cac.etapa === 'avisando' || cac.etapa === 'fingindo' ? 'piscar' : ''}`}
                  style={{ filter: cac.etapa === 'calmo' ? 'brightness(0.5) hue-rotate(-40deg)' : 'hue-rotate(-40deg) saturate(2) drop-shadow(0 0 8px #ff2a2a)' }}
                  aria-hidden
                >
                  <Icone nome="lanterna" className="w-full" />
                </span>
                {cac.etapa !== 'calmo' && (
                  <span
                    className="pointer-events-none absolute inset-0 z-[11] block transition-opacity duration-200"
                    style={{ background: cac.etapa === 'olhando' ? 'radial-gradient(ellipse at 92% 20%, rgba(255,40,40,0.34), rgba(255,30,30,0.16) 60%)' : 'radial-gradient(ellipse at 92% 20%, rgba(255,40,40,0.28), transparent 45%)' }}
                    aria-hidden
                  />
                )}
                {/* a coruja: só pia quando ele vai olhar DE VERDADE */}
                <div className={`pointer-events-none absolute left-[3%] top-[22%] z-[13] w-[8%] transition-opacity ${corujaPia ? 'opacity-100' : 'opacity-40'}`} aria-hidden>
                  <div className={corujaPia ? 'tremer' : ''}>
                    <Retrato quem="lumen" />
                  </div>
                  {corujaPia && <span className="absolute -right-[70%] top-0 rounded bg-black/80 px-1 font-pixel text-[9px] text-[#f2c14e]">UUH!</span>}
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
                opacity: jogo.t < jogo.imuneAte && Math.floor(jogo.t * 8) % 2 ? 0.4 : 1,
              }}
            >
              <div className={jogo.escondido ? 'origin-bottom scale-y-[0.82]' : andando ? 'andar' : 'respirar'}>
                <Retrato quem={heroi} espelhar={jogo.dir < 0} />
              </div>
            </div>

            {/* a gaivota voando até o guarda */}
            {gaivota && (
              <span className="pointer-events-none absolute z-[14] block w-[6%]" style={{ left: `${30 + (jogo.t - gaivota.t) * 40}%`, top: `${40 - (jogo.t - gaivota.t) * 15}%` }} aria-hidden>
                <Icone nome="ave" className="w-full" />
              </span>
            )}

            {visto && etapa === 'jogo' && (
              <span className="pointer-events-none absolute left-1/2 top-[32%] z-[30] -translate-x-1/2 rounded bg-black/80 px-3 py-1 font-pixel text-sm text-[#ff5a4a]">
                {visto.tipo === 'caiu' ? 'CAIU!' : 'VISTO!'}
              </span>
            )}
            {trechoAviso && !visto && etapa === 'jogo' && (
              <span className="pointer-events-none absolute left-1/2 top-[32%] z-[30] -translate-x-1/2 rounded bg-black/70 px-3 py-1 font-pixel text-[10px] text-[#f2c14e]">TRECHO {jogo.trecho + 1}</span>
            )}

            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff5a5a]">DESCOBERTO!</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setJogo(novoJogo(fase, jogo.trecho, jogo.vistos));
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent"
                >
                  TENTAR O TRECHO {jogo.trecho + 1} DE NOVO
                </button>
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>

      {etapa === 'jogo' && (
        <div className="controles-sombras flex items-end justify-between gap-3">
          <div className="flex gap-2">
            <JoystickLado onLado={(l) => ((dir.current.esq = l < 0), (dir.current.dir = l > 0), atualizarAndar())} />
          </div>
          <div className="flex gap-2">
            {fase.gaivota && !jogo.gaivotaUsada && botaoSegurar(<><Icone nome="ave" className="w-5" />GAIVOTA</>, () => (ent.current.gaivota = true), () => {}, '', 'Soltar a gaivota para distrair o guarda')}
            {fase.vaos.length > 0 && botaoSegurar('PULAR', () => (ent.current.pular = true), () => {}, '', 'Pular')}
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
