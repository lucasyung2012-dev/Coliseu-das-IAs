import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ehGiravel, FASES, girar, montarFase, tracar, type Montada } from '@/game/historia/minigames/espelhos';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';

/**
 * FEIXE DE SOL (refeito em 03/12/2026, 2a rodada). O sol entra pela borda (no eclipse, a última luz
 * dele), o feixe aparece desenhado, e você gira os espelhos até acender todos os alvos. Cada toque
 * gira 1/8 de volta (4 posições): inclinado desvia, deitado deixa passar, de frente para.
 * GIROS CONTADOS (os sóis do alto): sobra pouco além do mínimo, então é preciso planejar antes de girar.
 * DESFAZER volta um giro (o giro gasto não volta); RECOMEÇAR volta a fase ao começo.
 * Tudo em pixels (retângulos). Lógica em game/historia/minigames/espelhos.ts.
 */

const ALVO: Record<number, NomeIcone> = { 1: 'brasa', 2: 'engrenagem', 3: 'estrela' };
/** um "pixel" dentro da casa (a casa tem 12 x 12) */
const P = 1 / 12;

/** O que o povo trouxe no eclipse: escudo, bandeja ou panela. Nos outros níveis, espelho de bronze. */
type Peca = 'bronze' | 'escudo' | 'bandeja' | 'panela' | 'fixo';
const pecaDe = (nivel: number, x: number, y: number, fixo: boolean): Peca => (fixo ? 'fixo' : nivel === 3 ? (['escudo', 'bandeja', 'panela'] as const)[(x * 2 + y) % 3]! : 'bronze');
const CORES: Record<Peca, { face: string; luz: string; borda: string }> = {
  bronze: { face: '#e8b04a', luz: '#fff0b0', borda: '#3a2008' },
  escudo: { face: '#b02a2a', luz: '#f2c14e', borda: '#3a0808' },
  bandeja: { face: '#c8d2dc', luz: '#ffffff', borda: '#3a4450' },
  panela: { face: '#c86a3a', luz: '#ffb07a', borda: '#3a1a08' },
  fixo: { face: '#8a7a5a', luz: '#b8a880', borda: '#1a1008' },
};

/** As casinhas (no grid 12x12) da face do espelho, conforme a posição. */
function faceDe(c: string): [number, number][] {
  const r: [number, number][] = [];
  if (c === '-') for (let i = 1; i <= 10; i++) r.push([i, 5], [i, 6]);
  else if (c === '|') for (let i = 1; i <= 10; i++) r.push([5, i], [6, i]);
  else if (c === '/' || c === 'f') for (let i = 1; i <= 10; i++) r.push([i, 11 - i], [i, 10 - i]);
  else for (let i = 1; i <= 10; i++) r.push([i, i], [i, i - 1]);
  return r;
}

/** Um espelho em pixels, na casa (x, y). */
function Espelho({ x, y, c, peca }: { x: number; y: number; c: string; peca: Peca }) {
  const fixo = peca === 'fixo';
  const cor = CORES[peca];
  const face = faceDe(c);
  return (
    <g shapeRendering="crispEdges">
      {/* a base: um prato escuro; o que gira tem cantos de bronze, o parafusado tem parafusos */}
      <rect x={x + 2 * P} y={y + 2 * P} width={8 * P} height={8 * P} fill={fixo ? '#3a3430' : '#24160a'} opacity={0.9} />
      {fixo
        ? [
            [2, 2],
            [9, 2],
            [2, 9],
            [9, 9],
          ].map(([bx, by]) => <rect key={`${bx}${by}`} x={x + bx! * P} y={y + by! * P} width={P} height={P} fill="#c8c8d0" />)
        : [
            [1, 1, 3, 1],
            [1, 1, 1, 3],
            [8, 1, 3, 1],
            [10, 1, 1, 3],
            [1, 10, 3, 1],
            [1, 8, 1, 3],
            [8, 10, 3, 1],
            [10, 8, 1, 3],
          ].map(([bx, by, bw, bh], k) => <rect key={k} x={x + bx! * P} y={y + by! * P} width={bw! * P} height={bh! * P} fill="#f2c14e" />)}
      {/* a sombra da face, um pixel abaixo */}
      {face.map(([fx, fy], k) => (
        <rect key={`s${k}`} x={x + fx * P} y={y + (fy + 1) * P} width={P} height={P} fill={cor.borda} />
      ))}
      {face.map(([fx, fy], k) => (
        <rect key={k} x={x + fx * P} y={y + fy * P} width={P} height={P} fill={k % 2 === 0 ? cor.face : cor.luz} />
      ))}
    </g>
  );
}

/** O cristal: um losango em degraus, com a "linha" que vira metade da luz. */
function Cristal({ x, y, c }: { x: number; y: number; c: string }) {
  const linhas: [number, number][] = [
    [5, 2],
    [4, 4],
    [3, 6],
    [2, 8],
    [2, 8],
    [3, 6],
    [4, 4],
    [5, 2],
  ];
  return (
    <g shapeRendering="crispEdges">
      {linhas.map(([x0, w], k) => (
        <rect key={k} x={x + x0 * P} y={y + (2 + k) * P} width={w * P} height={P} fill={k < 3 ? '#9ae0ff' : '#5ab0e0'} />
      ))}
      <rect x={x + 5 * P} y={y + 2 * P} width={P} height={P} fill="#ffffff" />
      {[3, 4, 5, 6, 7, 8].map((i) => (
        <rect key={`l${i}`} x={x + i * P} y={y + (c === 'p' ? 11 - i : i) * P} width={P} height={P} fill="#ffffff" />
      ))}
    </g>
  );
}

/** O sol, em pixels; no eclipse, com a lua comendo um pedaço. */
function SolPixel({ eclipse, t }: { eclipse: boolean; t: number }) {
  const r = Math.floor(t * 3) % 2;
  return (
    <svg viewBox="0 0 16 16" className="h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      <g fill="#ffd040">
        <rect x="7" y={r ? -1 : 0} width="2" height="3" />
        <rect x="7" y={r ? 14 : 13} width="2" height="3" />
        <rect x={r ? -1 : 0} y="7" width="3" height="2" />
        <rect x={r ? 14 : 13} y="7" width="3" height="2" />
        <rect x="2" y="2" width="2" height="2" />
        <rect x="12" y="2" width="2" height="2" />
        <rect x="2" y="12" width="2" height="2" />
        <rect x="12" y="12" width="2" height="2" />
      </g>
      <rect x="5" y="4" width="6" height="8" fill="#ffb020" />
      <rect x="4" y="5" width="8" height="6" fill="#ffb020" />
      <rect x="5" y="5" width="6" height="6" fill="#ffe08a" />
      <rect x="6" y="6" width="2" height="2" fill="#fff6c8" />
      {eclipse && (
        <g fill="#140c1c">
          <rect x="9" y="4" width="4" height="8" />
          <rect x="8" y="5" width="6" height="6" />
        </g>
      )}
    </svg>
  );
}

/** Ícone de recomeçar: uma seta dando a volta inteira (em pixels). */
function IconeRecomecar() {
  return (
    <svg viewBox="0 0 14 14" className="mx-auto w-6" shapeRendering="crispEdges" aria-hidden>
      <g fill="#f4e2b4">
        <rect x="4" y="1" width="6" height="2" />
        <rect x="10" y="3" width="2" height="2" />
        <rect x="11" y="5" width="2" height="4" />
        <rect x="10" y="9" width="2" height="2" />
        <rect x="4" y="11" width="6" height="2" />
        <rect x="2" y="9" width="2" height="2" />
        <rect x="1" y="5" width="2" height="4" />
        <rect x="0" y="3" width="5" height="1" />
        <rect x="2" y="1" width="1" height="5" />
      </g>
    </svg>
  );
}

/** Um desenho pequeno da legenda (as regras sem texto). */
function Mini({ children, rotulo }: { children: ReactNode; rotulo: string }) {
  return (
    <span className="flex items-center gap-1 bg-black/70 px-1 py-0.5" role="img" aria-label={rotulo}>
      {children}
    </span>
  );
}

/** A dica do fim: o caminho da luz traçado antes (pontilhado) e o espelho já virado para ele. */
function DicaPlanejar() {
  return (
    <svg viewBox="0 0 40 20" className="w-full" shapeRendering="crispEdges">
      <rect x="0" y="0" width="40" height="20" fill="#2a2018" />
      {/* o sol, o caminho pontilhado, o espelho já virado e o alvo */}
      <rect x="1" y="11" width="4" height="4" fill="#ffd040" />
      {[7, 11, 15].map((x) => (
        <rect key={x} x={x} y="12" width="2" height="2" fill="#fff6c8" />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={19 + k} y={14 - k} width="1" height="2" fill="#e8b04a" />
      ))}
      {[4, 8].map((y) => (
        <rect key={y} x="20" y={y} width="2" height="2" fill="#fff6c8" />
      ))}
      <rect x="18" y="0" width="6" height="3" fill="#ffe08a" />
      <rect x="19" y="1" width="4" height="1" fill="#ff8a4a" />
      {/* a mão esperando (pensa antes de tocar) */}
      <rect x="31" y="9" width="5" height="6" fill="#f4e2b4" />
      <rect x="32" y="5" width="2" height="4" fill="#f4e2b4" />
      <rect x="30" y="15" width="7" height="2" fill="#c8962a" />
    </svg>
  );
}

export function FeixeSol({ lugar, antes, depois, nivel = 1, titulo, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; nivel?: number; titulo?: string; onFim: () => void }) {
  const total = (FASES[nivel] ?? FASES[1]!).length;
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [n, setN] = useState(0);
  const [fase, setFase] = useState<Montada>(() => montarFase(nivel, 0, Math.random() * 1e9));
  const [grade, setGrade] = useState(fase.grade);
  const [historia, setHistoria] = useState<string[][]>([]);
  const [toques, setToques] = useState(0);
  const [acendeu, setAcendeu] = useState(false);
  const [t, setT] = useState(0);
  const toqueTela = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  const comecar = (idx: number) => {
    const m = montarFase(nivel, idx, Math.random() * 1e9);
    setN(idx);
    setFase(m);
    setGrade(m.grade);
    setHistoria([]);
    setToques(0);
    setAcendeu(false);
  };

  // o brilho andando na luz (e o sol piscando)
  useEffect(() => {
    if (etapa !== 'jogo') return;
    const id = window.setInterval(() => setT((x) => x + 0.1), 100);
    return () => window.clearInterval(id);
  }, [etapa]);

  const h = grade.length;
  const w = grade[0]!.length;
  // a borda só existe do lado onde há uma fonte de luz (sobra mais tela para as casas)
  const oe = fase.fontes.some((f) => f.x < 0) ? 1 : 0;
  const od = fase.fontes.some((f) => f.x >= w) ? 1 : 0;
  const oc = fase.fontes.some((f) => f.y < 0) ? 1 : 0;
  const ob = fase.fontes.some((f) => f.y >= h) ? 1 : 0;
  const W = w + oe + od;
  const Hh = h + oc + ob;
  const trajeto = useMemo(() => tracar(grade, fase.fontes), [grade, fase]);
  const tudo = trajeto.acesos.size === trajeto.alvos;
  const sobra = fase.limite - toques;
  const todas = fase.grade.join('');
  const temFixo = /[fg]/.test(todas);
  const temCristal = /[pq]/.test(todas);

  useEffect(() => {
    if (!tudo || acendeu || etapa !== 'jogo') return;
    setAcendeu(true);
    tocar('fanfarra');
    const id = window.setTimeout(() => {
      if (n + 1 < total) comecar(n + 1);
      else setEtapa('fim');
    }, 1700);
    return () => window.clearTimeout(id);
  }, [tudo, etapa]);

  // os giros acabaram e não acendeu: o sol passou
  useEffect(() => {
    if (tudo || sobra > 0 || etapa !== 'jogo') return;
    const id = window.setTimeout(() => {
      tocar('derrota');
      setEtapa('perdeu');
    }, 700);
    return () => window.clearTimeout(id);
  }, [sobra, tudo, etapa]);

  const toque = (x: number, y: number) => {
    if (acendeu || sobra <= 0) return;
    desbloquear();
    const nova = girar(grade, x, y);
    const antesAcesos = trajeto.acesos.size;
    const depoisAcesos = tracar(nova, fase.fontes).acesos.size;
    setHistoria((hs) => [...hs, grade]);
    setGrade(nova);
    setToques((v) => v + 1);
    tocar(depoisAcesos > antesAcesos ? 'selecionar' : 'escudoMetal');
  };
  const desfazer = () => {
    if (acendeu || !historia.length) return;
    setGrade(historia[historia.length - 1]!);
    setHistoria((hs) => hs.slice(0, -1));
    tocar('clique');
  };
  const recomecar = () => {
    if (acendeu) return;
    setGrade(fase.grade);
    setHistoria([]);
    tocar('clique');
  };
  const pos = (x: number, y: number) => ({ left: `${((x + oe) / W) * 100}%`, top: `${((y + oc) / Hh) * 100}%`, width: `${100 / W}%`, height: `${100 / Hh}%` });
  const icoAlvo = ALVO[nivel] ?? 'estrela';
  const jogando = etapa === 'jogo';

  return (
    <div className="flex flex-col gap-2">
      {etapa !== 'fim' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]" title={titulo}>
            {fase.nome} - {n + 1}/{total}
          </p>
          {/* os giros que sobram: um solzinho por giro */}
          <span className="inline-flex shrink-0 flex-wrap items-center justify-end gap-0.5" aria-label={`Giros: sobram ${Math.max(0, sobra)} de ${fase.limite}`}>
            {Array.from({ length: fase.limite }, (_, k) => (
              <span key={k} className={k < sobra ? '' : 'opacity-20 grayscale'}>
                <Icone nome="sol" className="inline-block w-3 align-middle sm:w-3.5" />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(jogando || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] flex items-center bg-[#120c08]/85" style={{ containerType: 'size', padding: toqueTela ? '2.6rem 6.8rem 0.5rem' : '0.6rem 5.5rem 0.6rem' }}>
            <div className="relative mx-auto" style={{ width: `min(100cqw, ${(W / Hh) * 100}cqh)`, aspectRatio: `${W} / ${Hh}` }}>
              <svg viewBox={`${-oe} ${-oc} ${W} ${Hh}`} className="absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden>
                {/* o chão de pedra */}
                {grade.map((l, y) =>
                  [...l].map((_, x) => (
                    <g key={`${x}-${y}`}>
                      <rect x={x} y={y} width={1} height={1} fill="#241a12" />
                      <rect x={x + P} y={y + P} width={1 - 2 * P} height={1 - 2 * P} fill={(x + y) % 2 ? '#3a2e24' : '#43362a'} />
                      <rect x={x + P} y={y + P} width={1 - 2 * P} height={P} fill={(x + y) % 2 ? '#463828' : '#504030'} />
                    </g>
                  )),
                )}
                {/* a luz: faixas retas (largura e miolo), com brilhos andando */}
                {trajeto.segmentos.map(([x1, y1, x2, y2], k) => {
                  const hz = y1 === y2;
                  const x = Math.min(x1, x2);
                  const y = Math.min(y1, y2);
                  const comp = Math.abs(hz ? x2 - x1 : y2 - y1);
                  const rect = (larg: number, cor: string, op: number) => (
                    <rect x={hz ? x : x - larg / 2} y={hz ? y - larg / 2 : y} width={hz ? comp : larg} height={hz ? larg : comp} fill={cor} opacity={op} />
                  );
                  const passos = Math.max(1, Math.floor(comp * 1.5));
                  const sentido = hz ? Math.sign(x2 - x1) : Math.sign(y2 - y1);
                  return (
                    <g key={k}>
                      {rect(6 * P, '#ffe08a', 0.3)}
                      {rect(2 * P, '#fff6c8', 1)}
                      {Array.from({ length: passos }, (_, i) => {
                        const q = (i + ((t * 3) % 1)) / passos;
                        const d = sentido > 0 ? q * comp : comp - q * comp;
                        const px = hz ? x + d : x;
                        const py = hz ? y : y + d;
                        return <rect key={i} x={px - 1.5 * P} y={py - 1.5 * P} width={3 * P} height={3 * P} fill="#ffffff" opacity={0.9} />;
                      })}
                    </g>
                  );
                })}
                {/* pedras, espelhos e cristais */}
                {grade.map((l, y) =>
                  [...l].map((c, x) => {
                    if (c === '#')
                      return (
                        <g key={`${x}-${y}`}>
                          <rect x={x + 1 * P} y={y + 2 * P} width={10 * P} height={9 * P} fill="#1a1a20" />
                          <rect x={x + 2 * P} y={y + 2 * P} width={8 * P} height={7 * P} fill="#6a6a72" />
                          <rect x={x + 3 * P} y={y + 3 * P} width={3 * P} height={2 * P} fill="#8a8a94" />
                          <rect x={x + 7 * P} y={y + 6 * P} width={2 * P} height={P} fill="#4a4a52" />
                        </g>
                      );
                    if (ehGiravel(c) || c === 'f' || c === 'g') return <Espelho key={`${x}-${y}`} x={x} y={y} c={c} peca={pecaDe(nivel, x, y, c === 'f' || c === 'g')} />;
                    if (c === 'p' || c === 'q') return <Cristal key={`${x}-${y}`} x={x} y={y} c={c} />;
                    return null;
                  }),
                )}
              </svg>
              {/* o sol (de onde vem a luz) */}
              {fase.fontes.map((f, k) => (
                <div key={k} className="absolute flex items-center justify-center p-[2%]" style={pos(f.x, f.y)}>
                  <div className="w-[78%]" style={{ aspectRatio: '1' }}>
                    <SolPixel eclipse={nivel === 3} t={t} />
                  </div>
                </div>
              ))}
              {/* os alvos */}
              {grade.map((l, y) =>
                [...l].map((c, x) =>
                  c === 'A' ? (
                    <div key={`a${x}-${y}`} className="absolute flex items-center justify-center" style={pos(x, y)}>
                      <span className={`absolute inset-[10%] ${trajeto.acesos.has(`${x},${y}`) ? 'border-[3px] border-[#ffe08a] bg-[#ffe08a]/35' : 'border-2 border-black/60 bg-black/40'}`} />
                      <Icone nome={icoAlvo} className={`relative w-[60%] ${trajeto.acesos.has(`${x},${y}`) ? 'respirar' : 'opacity-50 grayscale'}`} />
                    </div>
                  ) : null,
                ),
              )}
              {/* os toques nos espelhos que giram */}
              {jogando &&
                grade.map((l, y) =>
                  [...l].map((c, x) =>
                    ehGiravel(c) ? (
                      <button
                        key={`b${x}-${y}`}
                        type="button"
                        onClick={() => toque(x, y)}
                        aria-label={`Girar o espelho da coluna ${x + 1}, linha ${y + 1}`}
                        className="absolute outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a] active:bg-[#ffe08a]/20"
                        style={pos(x, y)}
                      />
                    ) : null,
                  ),
                )}
              {acendeu && (
                <span className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap bg-black/85 px-4 py-2 font-pixel text-sm text-[#ffe08a] sm:text-lg">
                  <Icone nome={icoAlvo} className="w-7 sm:w-9" />
                  ACENDEU!
                  {toques <= fase.minimo && <Icone nome="trofeu" className="w-7 sm:w-9" />}
                </span>
              )}
            </div>
            {/* os alvos acesos e as regras, em desenhos, só das peças que estão no tabuleiro */}
            <div className="absolute bottom-2 left-2 flex flex-col items-start gap-1" style={{ maxWidth: '8rem' }}>
              <Mini rotulo={`${trajeto.acesos.size} de ${trajeto.alvos} acesos`}>
                {Array.from({ length: trajeto.alvos }, (_, k) => (
                  <Icone key={k} nome={icoAlvo} className={`w-4 sm:w-5 lg:w-7 ${k < trajeto.acesos.size ? '' : 'opacity-40 grayscale'}`} />
                ))}
              </Mini>
              <Mini rotulo="Toque no espelho para girar">
                <Icone nome="mao" className="w-4 sm:w-5 lg:w-7" />
                <svg viewBox="0 0 1 1" className="w-5 sm:w-6 lg:w-8" aria-hidden>
                  <Espelho x={0} y={0} c="/" peca={nivel === 3 ? 'escudo' : 'bronze'} />
                </svg>
              </Mini>
              {temFixo && (
                <Mini rotulo="Espelho parafusado: não gira">
                  <svg viewBox="0 0 1 1" className="w-5 sm:w-6 lg:w-8" aria-hidden>
                    <Espelho x={0} y={0} c="g" peca="fixo" />
                  </svg>
                  <Icone nome="cadeado" className="w-4 sm:w-5 lg:w-7" />
                </Mini>
              )}
              {temCristal && (
                <Mini rotulo="Cristal: divide a luz em duas">
                  <svg viewBox="0 0 24 16" className="w-10 sm:w-12 lg:w-16" shapeRendering="crispEdges" aria-hidden>
                    <rect x="0" y="11" width="24" height="2" fill="#ffe08a" />
                    <rect x="7" y="0" width="2" height="12" fill="#ffe08a" />
                    <rect x="6" y="9" width="4" height="6" fill="#5ab0e0" />
                    <rect x="5" y="10" width="6" height="4" fill="#9ae0ff" />
                  </svg>
                </Mini>
              )}
            </div>
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#0c0806] p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a] sm:text-base">{nivel === 3 ? 'O SOL SUMIU!' : 'O SOL PASSOU!'}</p>
                <div className="w-40 sm:w-52" aria-hidden>
                  <DicaPlanejar />
                </div>
                <p className="font-pixel text-[9px] text-white/80 sm:text-[10px]">PLANEJE O CAMINHO ANTES DE GIRAR</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    comecar(n);
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent"
                >
                  TENTAR DE NOVO
                </button>
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {jogando && (
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={desfazer}
            disabled={!historia.length}
            className="controle-toque flex min-h-[3.4rem] min-w-[3.6rem] items-center justify-center rounded-lg border-2 border-[#c8962a] bg-black/60 px-3 py-2 disabled:opacity-40"
            aria-label="Desfazer o último giro"
          >
            <Icone nome="voltar" className="w-6" />
          </button>
          <button
            type="button"
            onClick={recomecar}
            disabled={!historia.length}
            className="controle-toque flex min-h-[3.4rem] min-w-[3.6rem] items-center justify-center rounded-lg border-2 border-[#8a5a2a] bg-black/60 px-3 py-2 disabled:opacity-40"
            aria-label="Desfazer tudo"
          >
            <IconeRecomecar />
          </button>
        </div>
      )}
    </div>
  );
}
