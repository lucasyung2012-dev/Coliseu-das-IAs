import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { COMPRIMENTO, MEDIDA, novoJogo, passo, proximo, TRECHOS, type Entrada, type Jogo, type Obst } from '@/game/historia/minigames/perseguicao';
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

const HEROI_X = 24; // % da largura onde o Octavius fica
const S = 100 / 17; // % da largura por metro
/** % da altura onde fica o chão: no celular fica alto (embaixo ficam os botões, que cobriam os
 * guardas e os obstáculos); no iPad e no computador, mais embaixo. Definido pela tela, no começo. */
let CHAO = 80;
const H = 8.5; // % da altura por metro

const emX = (j: Jogo, x: number) => HEROI_X + (x - j.x) * S;
const emY = (y: number) => CHAO - y * H; // topo de uma coisa a y metros

function Obstaculo({ j, o, k }: { j: Jogo; o: Obst; k: number }) {
  const feito = j.feitos.includes(k);
  const x = emX(j, o.x);
  if (x < -40 || x > 130) return null;
  if (o.tipo === 'muro') {
    const m = MEDIDA.muro;
    return (
      <div
        className="absolute border-2 border-[#3a2a1a]"
        style={{ left: `${x}%`, width: `${m.largura * S}%`, top: `${emY(m.altura)}%`, height: `${m.altura * H}%`, background: '#9a8a70', backgroundImage: 'linear-gradient(#6a5a44 2px, transparent 2px), linear-gradient(90deg, #6a5a44 2px, transparent 2px)', backgroundSize: '100% 33%, 50% 100%' }}
      />
    );
  }
  if (o.tipo === 'carroca') {
    const m = MEDIDA.carroca;
    return (
      <div className="absolute" style={{ left: `${x}%`, width: `${m.largura * S}%`, top: `${emY(2.5)}%`, height: `${2.5 * H}%` }}>
        <svg viewBox="0 0 30 25" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
          {/* a carga */}
          <rect x="3" y="1" width="9" height="6" fill="#c8a050" stroke="#3a2a1a" />
          <rect x="13" y="2" width="8" height="5" fill="#a87840" stroke="#3a2a1a" />
          <rect x="22" y="0" width="6" height="7" fill="#c8a050" stroke="#3a2a1a" />
          {/* a caçamba (o vão embaixo é por onde desliza) */}
          <rect x="0" y="7" width="30" height="9" fill="#8a5a2a" stroke="#2a1408" strokeWidth="1.2" />
          <line x1="0" y1="11.5" x2="30" y2="11.5" stroke="#5a3418" />
          {/* rodas altas */}
          {[4, 26].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="19" r="5.5" fill="none" stroke="#3a2a1a" strokeWidth="1.6" />
              <line x1={cx - 5} y1="19" x2={cx + 5} y2="19" stroke="#3a2a1a" />
              <line x1={cx} y1="14" x2={cx} y2="24" stroke="#3a2a1a" />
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
      <div className="absolute flex flex-col items-center" style={{ left: `${x}%`, width: `${m.largura * S}%`, top: `${emY(m.altura)}%`, height: `${m.altura * H}%` }}>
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
      <div className="absolute" style={{ left: `${x}%`, width: `${t.largura * S}%`, top: `${emY(t.altura + 0.35)}%`, height: `${(t.altura + 0.35) * H}%` }}>
        <div className="absolute inset-x-0 top-0 h-[24%] -skew-y-3 border-2 border-[#3a1a10]" style={{ background: 'repeating-linear-gradient(90deg, #c8382a 0 10px, #f4e2b4 10px 20px)' }} />
        <div className="absolute bottom-0 left-[4%] top-[20%] w-[4%] bg-[#5a3418]" />
        <div className="absolute bottom-0 right-[4%] top-[20%] w-[4%] bg-[#5a3418]" />
      </div>
      {/* o muro alto atrás */}
      <div
        className="absolute border-2 border-[#3a2a1a]"
        style={{ left: `${emX(j, o.x + t.muroX)}%`, width: `${1 * S}%`, top: `${emY(t.muroAltura)}%`, height: `${t.muroAltura * H}%`, background: '#8a7a60', backgroundImage: 'linear-gradient(#5a4a34 2px, transparent 2px), linear-gradient(90deg, #5a4a34 2px, transparent 2px)', backgroundSize: '100% 14%, 50% 100%' }}
      />
    </>
  );
}

/** Uma fileira de prédios da Subura (gerada uma vez; repete sem emenda). */
type Predio = { w: number; h: number; cor: string; teto: string; janela: string; toldo?: string };
function fileira(semente: number, cores: string[], alturas: [number, number], comToldo: boolean): Predio[] {
  let r = semente;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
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
          <div
            className="absolute inset-x-[16%] bottom-[22%] top-[14%]"
            style={{ backgroundImage: `linear-gradient(${p.janela} 0 0)`, backgroundSize: '28% 18%', backgroundRepeat: 'space' }}
          />
          {p.toldo && <div className="absolute inset-x-[6%] bottom-[18%] h-[7%]" style={{ background: `repeating-linear-gradient(90deg, ${p.toldo} 0 6px, #f4e2b4 6px 12px)` }} />}
          {p.toldo && <div className="absolute bottom-0 left-[38%] h-[16%] w-[24%] bg-[#2a1a14]" />}
        </div>
      ))}
    </div>
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 overflow-hidden" style={{ top: `${topo}%`, height: `${altura}%` }} aria-hidden>
      <div className="flex h-full w-[200%]" style={{ transform: `translateX(${-((desloc % 100) + 100) % 100 / 2}%)`, filter: `brightness(${escuro})` }}>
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
          <div key={k} className="pointer-events-none absolute w-[4.5%]" style={{ left: `${x}%`, top: `${y}%`, rotate: `${-q * (300 + k * 120)}deg`, opacity: p > 0.95 ? 0 : 1 }}>
            <Icone nome="caixote" className="w-full" />
          </div>
        );
      })}
    </>
  );
}

const DICA: Record<Obst['tipo'], [string, string]> = { muro: ['cima', 'PULA!'], carroca: ['baixo', 'POR BAIXO!'], caixas: ['baixo', 'DERRUBA!'], toldo: ['cima', 'NO TOLDO!'] };

export function FugaSubura({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'fim'>(antes?.length ? 'antes' : 'jogo');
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
  CHAO = toque ? (typeof window !== 'undefined' && window.innerHeight < 560 ? 70 : 80) : 82;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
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
      if (novo.fim) {
        tocar('fanfarra');
        setEtapa('fim');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // durante a captura, a cena mostra o instante em que a Guarda alcançou
  const capP = captura ? Math.min(1, Math.max(0, (agoraMs - captura.ini) / 500)) : 0;
  const vj = captura ? captura.de : jogo;
  const deslizando = vj.t < vj.deslizaAte;
  const tropecando = vj.t < vj.tropecaAte;
  const trechoNovo = jogo.avisos.find((a) => a.tipo === 'trecho' && jogo.t - a.t < 1.6);
  const caixas = vj.avisos.find((a) => a.tipo === 'caixas' && vj.t - a.t < 0.9);
  const prox = proximo(vj);
  const dist = prox ? prox.x - vj.x : 99;
  const avisa = !captura && prox && dist < 9 && dist > -1;
  // a Guarda: longe, fica quase fora da tela; perto, encosta no Octavius
  const guardaLonge = -6 + vj.guarda * (HEROI_X - 6 + 6);
  const guardaX = guardaLonge + capP * (HEROI_X - 6 - guardaLonge);
  const tonta = !!caixas;
  const botao = (rotulo: ReactNode, aria: string, fazer: () => void, extra = '') => (
    <button
      type="button"
      aria-label={aria}
      className={`controle-toque flex min-w-[6rem] select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`}
      style={{ touchAction: 'none', minHeight: '3.8rem' }}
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
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          {!toque && 'FUGA PELA SUBURA - '}TRECHO {jogo.trecho + 1}/{TRECHOS.length}
        </p>
        <span className="inline-flex shrink-0 items-center gap-1 font-pixel text-[8px] text-[#ffb0a0]" aria-label={`A Guarda está a ${Math.round((1 - jogo.guarda) * 100)}%`}>
          GUARDA
          <span className="block h-2.5 w-20 overflow-hidden rounded-full border border-[#3a2a1a] bg-black/60 sm:w-28">
            <span className={`block h-full ${vj.guarda > 0.7 ? 'bg-[#ff5a4a]' : 'bg-[#c8862a]'}`} style={{ width: `${(captura ? 1 : vj.guarda) * 100}%` }} />
          </span>
        </span>
      </div>
      <Palco lugar={lugar} className={(tropecando && vj.t - (vj.tropecaAte - 0.7) < 0.3) || (captura && capP >= 1 && agoraMs - captura.ini < 900) ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa === 'jogo' && (
          <div className="absolute inset-0 z-[5] overflow-hidden bg-[#1a1420]/40">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden" style={{ height: 'min(100%, 75vw)' }}>
            {/* o céu, os prédios de longe e os de perto passando (parallax) */}
            <div className="absolute inset-0" style={{ background: 'linear-gradient(#5a7aa8, #9ab8d0 45%, #c8b898)' }} />
            <Predios lista={LONGE} desloc={vj.x * S * 0.15} topo={4} altura={CHAO - 4} escuro={0.8} />
            <Predios lista={PERTO} desloc={vj.x * S * 0.45} topo={14} altura={CHAO - 14} escuro={1} />
            {/* os varais com roupa, mais perto ainda */}
            <div className="pointer-events-none absolute inset-x-0 top-[8%] h-[8%]" style={{ backgroundImage: 'linear-gradient(#2a1a10 0 0), repeating-linear-gradient(90deg, transparent 0 30px, #c8382a 30px 44px, transparent 44px 70px, #f4e2b4 70px 82px, transparent 82px 120px, #3a7aa8 120px 136px, transparent 136px 180px)', backgroundSize: '100% 2px, 180px 60%', backgroundRepeat: 'repeat-x', backgroundPosition: `0 0, ${-vj.x * S * 0.7 * 7.5}px 2px` }} />
            {/* o chão (pedras da rua) */}
            <div className="absolute inset-x-0 bottom-0" style={{ top: `${CHAO}%`, background: '#7a6a52', backgroundImage: 'linear-gradient(#4a3a2a 0 0), linear-gradient(90deg, #5a4a34 2px, transparent 2px), linear-gradient(#5a4a34 2px, transparent 2px)', backgroundSize: '100% 4px, 40px 100%, 100% 24px', backgroundRepeat: 'repeat-x, repeat, repeat', backgroundPositionX: `0, ${-vj.x * S * 7.5}px, 0` }} />
            {TRECHOS[vj.trecho]!.map((o, k) => (
              <Obstaculo key={`${vj.trecho}-${k}`} j={vj} o={o} k={k} />
            ))}
            {/* a saída do trecho */}
            {emX(vj, COMPRIMENTO[vj.trecho]!) < 110 && (
              <div className="absolute w-[3%] bg-[#f2c14e]/40" style={{ left: `${emX(vj, COMPRIMENTO[vj.trecho]!)}%`, top: `${emY(3)}%`, height: `${3 * H}%` }} />
            )}
            {/* a Guarda (três guardas): quanto mais perto, mais vermelho na borda */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-[30%]" style={{ background: `linear-gradient(90deg, rgba(200,30,20,${Math.max(0, vj.guarda - 0.45) * 0.9}), transparent)` }} />
            {[0, 1, 2].map((g) => (
              <div
                key={g}
                className="absolute w-[9%]"
                style={{ left: `${guardaX - g * 5.5}%`, bottom: `${100 - CHAO}%`, transition: captura ? undefined : 'left 350ms ease-out', zIndex: 3 - g }}
              >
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
            {/* o Octavius */}
            <div
              className="absolute w-[9%]"
              style={{
                left: `${HEROI_X}%`,
                bottom: `${100 - CHAO + vj.y * H}%`,
                transform: captura ? `rotate(${capP * 12}deg)` : deslizando ? 'translateY(30%) rotate(-70deg) scale(0.9)' : undefined,
                transformOrigin: '50% 100%',
                opacity: tropecando && !captura && Math.floor(vj.t * 10) % 2 ? 0.5 : 1,
                zIndex: 4,
              }}
            >
              <div className={captura ? 'tremer-forte' : tropecando ? 'tremer-forte' : vj.y > 0 ? '' : 'andar'}>
                <Retrato quem="octavius" />
              </div>
            </div>
            {/* a Bússola avisando */}
            <div className="absolute w-[5%]" style={{ left: `${HEROI_X + 14 + Math.sin(vj.t * 3) * 1.5}%`, top: `${22 + Math.sin(vj.t * 5) * 2}%` }}>
              <Icone nome="ave" className="w-full" />
              {avisa && (
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-1.5 py-0.5 font-pixel text-[8px] text-[#ffe08a] sm:text-[9px]"><Icone nome={DICA[prox!.tipo][0]} className="inline-block w-3 align-middle" /> {DICA[prox!.tipo][1]}</span>
              )}
            </div>
            {captura && capP >= 1 && (
              <span className="pointer-events-none absolute left-1/2 top-[12%] -translate-x-1/2 rounded bg-[#3a1010]/85 px-3 py-1 text-center font-pixel text-[10px] text-[#ffb0a0]">PEGO!</span>
            )}
            {trechoNovo && !captura && <span className="pointer-events-none absolute left-1/2 top-[12%] -translate-x-1/2 rounded bg-black/70 px-3 py-1 font-pixel text-[10px] text-[#f2c14e]">TRECHO {jogo.trecho + 1}!</span>}
          </div>
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          {botao(<><Icone nome="baixo" className="inline-block w-4 align-middle" /> DESLIZAR</>, 'Deslizar', () => (ent.current.deslizar = true))}
          {botao(<><Icone nome="cima" className="inline-block w-4 align-middle" /> PULAR</>, 'Pular', () => (ent.current.pular = true), 'border-[#f2c14e] text-[#f2c14e]')}
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: seta p/ cima ou espaço pula - seta p/ baixo desliza (no ar, desce rápido) - pule NO toldo para quicar por cima do muro alto</p>}
    </div>
  );
}
