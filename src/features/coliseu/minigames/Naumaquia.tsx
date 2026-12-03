import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { INIMIGOS } from '@/game/historia/inimigos';
import { novaLuta } from '@/game/historia/luta';
import { SpriteInimigo } from '../Luta';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  ANEIS,
  anguloDoBarco,
  anguloDoHeroi,
  barcoEm,
  estadoDoBarco,
  novoJogo,
  passo,
  pousaria,
  PULO_DURA,
  raioDoAnel,
  raioDoHeroi,
  RAIO_BEIRA,
  RAIO_CENTRO,
  type Entrada,
  type Jogo,
} from '@/game/historia/minigames/naumaquia';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { BotaoSegurar } from './Controles';

/**
 * OS ANÉIS DA NAUMAQUIA (refeito em 03/12/2026, o Lucas pediu para refazer): a arena inundada vista
 * de cima, com o barco do campeão no meio e três anéis de barcos girando. A câmera gira junto com
 * você (você fica sempre embaixo; pular é sempre "para cima", para o centro).
 * Lógica em game/historia/minigames/naumaquia.ts.
 */

const V = 12.2; // metade do tamanho da vista (unidades)

const pt = (r: number, a: number) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)] as const;
function arco(r: number, a: number, tam: number) {
  const [x1, y1] = pt(r, a);
  const [x2, y2] = pt(r, a + tam);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${tam > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}

/** A arena parada: a plateia, o muro, a beira de pedra e a água. */
const Arena = memo(function Arena() {
  const povo: ReactNode[] = [];
  const cores = ['#c0283c', '#f2c14e', '#4aa0e0', '#e8dcc0', '#8a5ad8', '#4ad46a', '#e07a3a'];
  for (let k = 0; k < 220; k++) {
    const a = (k * 137.5) % 360;
    const r = 10.9 + ((k * 7) % 13) / 10;
    const [x, y] = pt(r, a);
    povo.push(<rect key={k} x={x - 0.17} y={y - 0.17} width={0.34} height={0.34} fill={cores[k % cores.length]} />);
  }
  return (
    <g>
      <circle r={12.4} fill="#5a4a3a" />
      {[10.85, 11.45, 12.05].map((r) => (
        <circle key={r} r={r} fill="none" stroke="#6e5c48" strokeWidth={0.5} />
      ))}
      {povo}
      {/* o muro do pódio */}
      <circle r={10.4} fill="#8a7a64" />
      <circle r={10.4} fill="none" stroke="#5a4c3c" strokeWidth={0.12} />
      {/* a beira de pedra onde você começa */}
      <circle r={RAIO_BEIRA} fill="none" stroke="#a89878" strokeWidth={1.2} />
      {Array.from({ length: 48 }, (_, k) => {
        const [x1, y1] = pt(RAIO_BEIRA - 0.6, k * 7.5);
        const [x2, y2] = pt(RAIO_BEIRA + 0.6, k * 7.5);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7a6a52" strokeWidth={0.06} />;
      })}
      {/* a água */}
      <circle r={RAIO_BEIRA - 0.6} fill="#1a5a8a" />
      <circle r={RAIO_BEIRA - 0.6} fill="none" stroke="#0e3a5e" strokeWidth={0.3} />
      {[6.4, 4.4, 2.6].map((r) => (
        <circle key={r} r={r} fill="none" stroke="#2a74a8" strokeWidth={0.08} strokeDasharray="0.6 0.9" />
      ))}
    </g>
  );
});

/** alvo: o barco que vai pegar você se pular agora (ganha um contorno dourado; laranja se vai afundar). */
function Barcos({ t, alvo }: { t: number; alvo: { k: number; i: number; cor: string } | null }) {
  return (
    <g>
      {ANEIS.map((anel, k) =>
        anel.barcos.map((b, i) => {
          const a = anguloDoBarco(anel, b, t);
          const e = estadoDoBarco(b, t);
          const r = anel.raio;
          if (e === 'afundado')
            return (
              <g key={`${k}-${i}`} opacity={0.6}>
                <path d={arco(r, a + b.tam * 0.2, b.tam * 0.6)} fill="none" stroke="#4a9ad0" strokeWidth={0.3} strokeDasharray="0.3 0.5" />
              </g>
            );
          return (
            <g key={`${k}-${i}`} className={e === 'avisa' ? 'piscar' : undefined}>
              {alvo && alvo.k === k && alvo.i === i && <path d={arco(r, a - 1, b.tam + 2)} fill="none" stroke={alvo.cor} strokeWidth={2.1} strokeOpacity={0.9} />}
              {/* os remos */}
              {Array.from({ length: Math.max(2, Math.floor(b.tam / 9)) }, (_, n) => {
                const ra = a + ((n + 0.5) * b.tam) / Math.max(2, Math.floor(b.tam / 9));
                const [x1, y1] = pt(r + 0.5, ra);
                const [x2, y2] = pt(r + 1.05, ra - 2);
                const [x3, y3] = pt(r - 0.5, ra);
                const [x4, y4] = pt(r - 1.05, ra - 2);
                return (
                  <g key={n}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c8a070" strokeWidth={0.12} />
                    <line x1={x3} y1={y3} x2={x4} y2={y4} stroke="#c8a070" strokeWidth={0.12} />
                  </g>
                );
              })}
              <path d={arco(r, a, b.tam)} fill="none" stroke="#3a220e" strokeWidth={1.25} />
              <path d={arco(r, a + 0.5, b.tam - 1)} fill="none" stroke={e === 'avisa' ? '#a0603a' : '#7a4a24'} strokeWidth={1.0} />
              <path d={arco(r, a + 1, b.tam - 2)} fill="none" stroke="#5a3418" strokeWidth={0.06} strokeDasharray="0.12 0.7" />
              <path d={arco(r + 0.3, a + 1, b.tam - 2)} fill="none" stroke="#a87a48" strokeWidth={0.08} />
              {/* a proa pintada */}
              {(() => {
                const [x, y] = pt(r, a + b.tam - 1.5);
                return <circle cx={x} cy={y} r={0.28} fill={k === 1 ? '#c0283c' : '#f2c14e'} />;
              })()}
              {e === 'avisa' &&
                [0.25, 0.5, 0.75].map((f) => {
                  const [x, y] = pt(r + 0.75, a + b.tam * f);
                  return <circle key={f} cx={x} cy={y} r={0.18} fill="#bfe6ff" className="piscar" />;
                })}
            </g>
          );
        }),
      )}
      {/* o barco do campeão */}
      <circle r={RAIO_CENTRO} fill="#7a4a24" stroke="#3a220e" strokeWidth={0.25} />
      <circle r={RAIO_CENTRO - 0.45} fill="none" stroke="#a87a48" strokeWidth={0.1} />
    </g>
  );
}

/** O Mergulhador, esperando no barco do meio. */
function Campeao() {
  const e = useMemo(() => (INIMIGOS.mergulhador ? novaLuta(INIMIGOS.mergulhador) : null), []);
  return e ? <SpriteInimigo e={e} /> : null;
}

export function Naumaquia({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const ent = useRef<Entrada>({ andar: 0, dentro: false, fora: false });
  const lados = useRef({ esq: false, dir: false });
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const atualizar = () => (ent.current.andar = (lados.current.dir ? 1 : 0) - (lados.current.esq ? 1 : 0));

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.esq = true;
      else if (['arrowright', 'd'].includes(k)) lados.current.dir = true;
      else if (['arrowup', 'w', ' '].includes(k)) ent.current.dentro = true;
      else if (['arrowdown', 's'].includes(k)) ent.current.fora = true;
      else return;
      ev.preventDefault();
      desbloquear();
      atualizar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.esq = false;
      if (['arrowright', 'd'].includes(k)) lados.current.dir = false;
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
      ent.current.dentro = false;
      ent.current.fora = false;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'caiu') tocar('onda');
        if (av.tipo === 'pulou') tocar('esquiva');
        if (av.tipo === 'anel') tocar('selecionar');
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

  const giro = 90 - anguloDoHeroi(jogo);
  const r = raioDoHeroi(jogo);
  const pulando = jogo.pulo ? Math.sin(Math.min(1, (jogo.t - jogo.pulo.t0) / PULO_DURA) * Math.PI) : 0;
  const caiu = jogo.avisos.find((a) => a.tipo === 'caiu' && jogo.t - a.t < 1.1);
  const anelAviso = jogo.avisos.find((a) => a.tipo === 'anel' && jogo.t - a.t < 1.4);
  const proximo = jogo.anel + 1;
  const pouso = pousaria(jogo);
  const pegaBarco =
    !jogo.pulo && pouso !== 'nao' && proximo < ANEIS.length ? barcoEm(ANEIS[proximo]!, anguloDoHeroi(jogo), jogo.t + PULO_DURA, 3) : null;
  const alvoBarco = pegaBarco ? { k: proximo, i: pegaBarco.i, cor: pouso === 'sim' ? '#f2c14e' : '#ff8a5a' } : null;
  const emY = (raio: number) => `${50 + (raio / (2 * V)) * 100}%`;

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void = () => {}, extra = '') => (
    <BotaoSegurar aria={aria} onDown={onDown} onUp={onUp} className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`} style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '3.6rem' }}>
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          ATÉ O BARCO DO CAMPEÃO
          {/* onde você está agora (não o melhor que já chegou): um barquinho por anel */}
          <span className="inline-flex items-center gap-0.5" aria-label={`Anel ${Math.max(0, Math.min(3, jogo.anel + 1))} de 3`}>
            {[0, 1, 2].map((k) => (
              <span key={k} className={k <= jogo.anel ? '' : 'opacity-25 grayscale'}>
                <Icone nome="barco" className="inline-block w-3.5 align-middle" />
              </span>
            ))}
          </span>
        </p>
        <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`${jogo.vidas} chances`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={k < jogo.vidas ? '' : 'opacity-25'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={caiu ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa !== 'antes' && etapa !== 'fim' && (
          <div className="absolute inset-0 z-[5] flex items-center justify-center overflow-hidden bg-[#3a2e24]">
            <div className="relative aspect-square h-[min(100%,100vw)] max-h-full max-w-full" style={{ height: 'min(100%, 100vw)' }}>
              <svg viewBox={`${-V} ${-V} ${2 * V} ${2 * V}`} className="absolute inset-0 h-full w-full" aria-hidden>
                <g transform={`rotate(${giro})`}>
                  <Arena />
                  <Barcos t={jogo.t} alvo={alvoBarco} />
                </g>
              </svg>
              {/* o campeão esperando no meio */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 w-[9%] -translate-x-1/2 -translate-y-[80%]" aria-hidden>
                <div className="respirar">
                  <Campeao />
                </div>
              </div>
              {/* onde você cai se pular agora: a sombra fica firme e dourada quando um barco vai estar ali */}
              {!jogo.pulo && proximo <= ANEIS.length && (
                <span
                  className={`pointer-events-none absolute left-1/2 block w-[7%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] ${pouso === 'sim' ? 'piscar-suave' : ''}`}
                  style={{
                    top: emY(raioDoAnel(proximo)),
                    aspectRatio: '2 / 1',
                    background: pouso === 'sim' ? 'rgba(0,0,0,0.45)' : 'transparent',
                    border: pouso === 'sim' ? '3px solid #f2c14e' : pouso === 'afunda' ? '3px dashed #ff8a5a' : '2px dashed rgba(255,255,255,0.45)',
                    boxShadow: pouso === 'sim' ? '0 0 8px #f2c14e' : undefined,
                  }}
                  aria-hidden
                />
              )}
              {/* o Octavius (sempre embaixo; a arena gira em volta dele) */}
              <div
                className="pointer-events-none absolute left-1/2 z-[5] w-[10%]"
                style={{ top: emY(r), translate: `-50% calc(-90% - ${pulando * 40}%)`, scale: `${1 + pulando * 0.25}`, opacity: jogo.t < jogo.imuneAte && Math.floor(jogo.t * 8) % 2 ? 0.4 : 1 }}
              >
                <div className={ent.current.andar ? 'andar' : 'respirar'}>
                  <Retrato quem="octavius" espelhar={ent.current.andar < 0} />
                </div>
              </div>
              {caiu && (
                <span className="pointer-events-none absolute left-1/2 block aspect-square w-[12%] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[#bfe6ff] opacity-70" style={{ top: emY(RAIO_BEIRA - 1) }} aria-hidden />
              )}
            </div>
            {caiu && etapa === 'jogo' && <span className="pointer-events-none absolute left-1/2 top-[30%] z-[30] -translate-x-1/2 rounded bg-black/80 px-3 py-1 font-pixel text-sm text-[#7ac8ff]">TCHIBUM!</span>}
            {anelAviso && !caiu && etapa === 'jogo' && <span className="pointer-events-none absolute left-1/2 top-[30%] z-[30] -translate-x-1/2 rounded bg-black/70 px-3 py-1 font-pixel text-[10px] text-[#f2c14e]">ANEL {jogo.melhor + 1}!</span>}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#7ac8ff]">ENSOPADO!</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setJogo(novoJogo());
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
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          <span />
          <div className="flex gap-2">
            {jogo.anel >= 0 && botao('VOLTAR', 'Pular para fora', () => (ent.current.fora = true), undefined, 'opacity-80')}
            {botao('PULAR', 'Pular para dentro', () => (ent.current.dentro = true), undefined, 'border-[#f2c14e] text-[#f2c14e]')}
          </div>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: seta p/ cima ou espaço pula para dentro - seta p/ baixo pula para fora - setas de lado andam no barco</p>}
    </div>
  );
}
