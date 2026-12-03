import { useEffect, useRef, useState } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import {
  ARMADILHA,
  ARMA_DE_NOVO,
  automatico,
  CLARAO_ALCANCE,
  CLARAO_RECARGA,
  ENTRADAS,
  ESCUDO,
  FAIXAS,
  MURO,
  novoJogo,
  passo,
  SEGURAR_DURA,
  EMPURRA_DURA,
  type Boneco,
  type Entrada,
  type Heroi,
  type Jogo,
} from '@/game/historia/minigames/trio';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';

/**
 * A MURALHA DE PALHA (refeito em 03/12/2026; era o "trio"): três faixas de bonecos de treino.
 * Cassius segura com o escudo, Octavius dispara a armadilha no X, Helios acende o clarão no
 * escuro. Na história única você joga os três. Lógica em game/historia/minigames/trio.ts.
 */

const TOPO = [6, 36, 66]; // onde começa cada faixa (% da altura)
const ALTURA = 28;
const COR: Record<Heroi, string> = { cassius: '#f08c50', octavius: '#4ef0dc', helios: '#5ab0ff' };
const ICONE: Record<Heroi, NomeIcone> = { cassius: 'escudo', octavius: 'corda', helios: 'sol' };
const ACAO: Record<Heroi, string> = { cassius: 'ESCUDO', octavius: 'ARMADILHA', helios: 'CLARÃO' };
const TECLAS: Record<Heroi, string[]> = { cassius: ['a', '1', 'q'], octavius: ['s', '2', 'w'], helios: ['d', '3', 'e'] };

/** Um boneco de palha (poste, saco de palha, cabeça com X nos olhos). */
function DesenhoBoneco({ apertado = 0 }: { apertado?: number }) {
  return (
    <svg viewBox="0 0 20 32" preserveAspectRatio="xMidYMax meet" className="h-full w-full overflow-visible" aria-hidden>
      <rect x="9" y="22" width="2" height="10" fill="#5a3418" />
      <rect x="2" y="12" width="16" height="2" fill="#6a4420" />
      <ellipse cx="10" cy="17" rx={6 - apertado * 1.5} ry="7" fill="#d8b860" stroke="#5a3418" strokeWidth="1" />
      {[13, 16, 19].map((y) => (
        <line key={y} x1="5" y1={y} x2="15" y2={y} stroke="#a88a40" strokeWidth="0.6" />
      ))}
      <circle cx="10" cy="7" r="4.5" fill="#e0c878" stroke="#5a3418" strokeWidth="1" />
      <path d="M7.5 5.5 l2 2 m0 -2 l-2 2 M10.5 5.5 l2 2 m0 -2 l-2 2" stroke="#3a2010" strokeWidth="0.8" />
      <path d="M6 3 l-1 -2 M10 2.5 l0 -2 M14 3 l1 -2" stroke="#d8b860" strokeWidth="1" />
    </svg>
  );
}

function Faixa({ j, k, minha }: { j: Jogo; k: number; minha: boolean }) {
  const quem = FAIXAS[k]!;
  const bs = j.bonecos.filter((b) => b.faixa === k);
  const clarao = quem === 'helios' ? Math.max(0, 1 - (j.t - j.claraoT) / 0.6) : 0;
  const armou = quem === 'octavius' ? Math.max(0, 1 - (j.t - j.armadilhaT) / 0.35) : 0;
  const derrubados = j.avisos.filter((a) => a.tipo === 'derrubou' && a.faixa === k && j.t - a.t < 0.7);
  const passou = j.avisos.find((a) => a.tipo === 'passou' && a.faixa === k && j.t - a.t < 0.6);
  const mostra = (b: Boneco) => quem !== 'helios' || clarao > 0.2 || b.x < 22;
  return (
    <div className={`absolute inset-x-[2%] overflow-hidden rounded border-2 ${minha ? '' : 'opacity-75'} ${passou ? 'tremer-forte' : ''}`} style={{ top: `${TOPO[k]}%`, height: `${ALTURA}%`, borderColor: COR[quem] }}>
      {/* o chão */}
      <div className="absolute inset-0" style={{ background: quem === 'helios' ? '#0a0c14' : '#5a4a30', backgroundImage: 'linear-gradient(90deg, #00000022 2px, transparent 2px)', backgroundSize: '36px 100%' }} />
      {/* o muro de cada faixa */}
      <div className="absolute inset-y-[8%] left-[1%] flex w-[3%] flex-col gap-[6%]">
        {Array.from({ length: MURO }, (_, m) => (
          <div key={m} className={`flex-1 rounded-sm border border-[#2a1408] ${m < j.muros[k]! ? 'bg-[#8a5a2a]' : 'bg-black/40'}`} />
        ))}
      </div>
      {/* a armadilha do Octavius */}
      {quem === 'octavius' && (
        <div className="absolute inset-y-[10%]" style={{ left: `${ARMADILHA[0]}%`, width: `${ARMADILHA[1] - ARMADILHA[0]}%` }}>
          <div className={`absolute inset-x-0 bottom-[8%] h-[18%] rounded border-2 border-dashed ${j.t >= j.armadilhaPronta ? 'border-[#4ef0dc] bg-[#4ef0dc]/15' : 'border-[#4ef0dc]/30'}`} />
          <span className="absolute bottom-[12%] left-1/2 -translate-x-1/2 font-pixel text-[10px] text-[#4ef0dc]">X</span>
          {armou > 0 && <div className="absolute inset-x-0 bottom-[8%] rounded bg-[#8a5a2a]" style={{ height: `${armou * 80}%` }} />}
        </div>
      )}
      {/* o alcance do clarão do Helios */}
      {quem === 'helios' && (
        <div className="pointer-events-none absolute inset-y-0 left-0" style={{ width: `${CLARAO_ALCANCE}%`, background: `radial-gradient(ellipse at 0% 50%, rgba(255,240,170,${0.08 + clarao * 0.7}), transparent 70%)` }} />
      )}
      {/* o herói */}
      <div className="absolute bottom-[4%] left-[6%] h-[92%]" style={{ aspectRatio: '0.7', maxWidth: '13%' }}>
        <div className="flex h-full items-end">
          <Retrato quem={quem} />
        </div>
      </div>
      {quem === 'cassius' && (
        <div className="absolute bottom-[10%] h-[55%]" style={{ left: `${ESCUDO - 6}%`, aspectRatio: '0.5', maxWidth: '6%' }}>
          <div className="flex h-full items-end"><Icone nome="escudo" className="w-full" /></div>
        </div>
      )}
      {/* os bonecos */}
      {bs.map((b) => (
        <div key={b.id} className="absolute bottom-[4%] h-[80%] -translate-x-1/2" style={{ left: `${b.x}%`, aspectRatio: '0.62', maxWidth: '10%', opacity: mostra(b) ? 1 : 0 }}>
          <DesenhoBoneco apertado={quem === 'cassius' ? b.contato / SEGURAR_DURA : 0} />
          {quem === 'cassius' && b.x <= ESCUDO + 0.1 && (
            <div className="absolute -bottom-1 left-0 right-0 h-1.5 overflow-hidden rounded bg-black/60">
              <div className="h-full bg-[#4ad46a]" style={{ width: `${(b.contato / SEGURAR_DURA) * 100}%` }} />
              <div className="absolute inset-y-0 right-0 bg-[#ff5a4a]" style={{ width: `${(b.empurrao / EMPURRA_DURA) * 100}%` }} />
            </div>
          )}
        </div>
      ))}
      {/* os olhinhos no escuro (a dica do Helios) */}
      {quem === 'helios' &&
        bs.filter((b) => !mostra(b)).map((b) => (
          <span key={`o${b.id}`} className="absolute top-[38%] flex -translate-x-1/2 gap-1" style={{ left: `${b.x}%`, opacity: Math.floor(j.t * 3 + b.id) % 3 ? 0.9 : 0.25 }}>
            <i className="block h-1 w-1 bg-[#ffe08a]" />
            <i className="block h-1 w-1 bg-[#ffe08a]" />
          </span>
        ))}
      {derrubados.map((a) => (
        <span key={`${a.t}${a.x}`} className="pointer-events-none absolute top-[10%] -translate-x-1/2 font-pixel text-[9px]" style={{ left: `${a.x}%`, color: COR[quem], translate: `-50% ${-(j.t - a.t) * 80}%` }}>
          PLOFT!
        </span>
      ))}
    </div>
  );
}

export function MuralhaPalha({ lugar, heroi, todos, antes, depois, onFim }: { lugar: Lugar; heroi: Falante; todos: boolean; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const meu: Heroi = (FAIXAS as string[]).includes(heroi) ? (heroi as Heroi) : 'cassius';
  const controla = (k: number) => todos || FAIXAS[k] === meu;
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const ent = useRef<Entrada>({ escudo: false, armadilha: false, clarao: false });
  const [escudo, setEscudo] = useState(false);
  const pausado = usePausado();
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);

  const acionar = (quem: Heroi, baixo: boolean) => {
    if (!controla(FAIXAS.indexOf(quem))) return;
    if (quem === 'cassius') {
      ent.current.escudo = baixo;
      setEscudo(baixo);
    } else if (baixo) ent.current[quem === 'octavius' ? 'armadilha' : 'clarao'] = true;
  };

  useEffect(() => {
    const achar = (k: string) => FAIXAS.find((h) => TECLAS[h].includes(k.toLowerCase()));
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const h = achar(ev.key);
      if (!h || ev.repeat) return;
      ev.preventDefault();
      desbloquear();
      acionar(h, true);
    };
    const cima = (ev: KeyboardEvent) => {
      const h = achar(ev.key);
      if (h) acionar(h, false);
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  });

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const e: Entrada = { ...ent.current };
      FAIXAS.forEach((_, k) => {
        if (!controla(k)) Object.assign(e, automatico(velho, k));
      });
      const novo = passo(velho, e, dt);
      ent.current.armadilha = false;
      ent.current.clarao = false;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo && v.faixa === av.faixa)) continue;
        if (av.tipo === 'derrubou') tocar(av.faixa === 0 ? 'escudoMetal' : 'martelo');
        if (av.tipo === 'passou') tocar('dano');
        if (av.tipo === 'errou') tocar('falha');
        if (av.tipo === 'clarao') tocar('esquiva');
      }
      setJogo(novo);
      if (novo.fim === 'ganhou') {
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

  const recarga = (quem: Heroi) =>
    quem === 'octavius' ? Math.max(0, (jogo.armadilhaPronta - jogo.t) / ARMA_DE_NOVO) : quem === 'helios' ? Math.max(0, (jogo.claraoPronto - jogo.t) / CLARAO_RECARGA) : 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          A MURALHA DE PALHA · {jogo.derrubados}/{ENTRADAS.length}
        </p>
        <span className="inline-flex shrink-0 items-center gap-2">
          {FAIXAS.map((h, k) => (
            <span key={h} className="inline-flex items-center gap-0.5" aria-label={`Muro do ${h}: ${jogo.muros[k]}`}>
              {Array.from({ length: MURO }, (_, m) => (
                <i key={m} className="block h-2.5 w-1.5" style={{ background: m < jogo.muros[k]! ? COR[h] : '#ffffff22' }} />
              ))}
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] bg-[#1a120c]/85">
            <div className="absolute inset-x-0" style={{ top: toque ? '3.2rem' : 0, bottom: toque ? '5.2rem' : 0 }}>
              {FAIXAS.map((h, k) => (
                <Faixa key={h} j={jogo} k={k} minha={controla(k)} />
              ))}
            </div>
            {!todos && (
              <p className="pointer-events-none absolute bottom-[1%] left-1/2 -translate-x-1/2 font-pixel text-[7px] text-[#f4e2b4]/70">AS OUTRAS FAIXAS SÃO DOS COMPANHEIROS</p>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff7a6a]">UMA FAIXA CAIU!</p>
                <p className="max-w-sm text-sm text-white/80">Cassius: segure até o boneco cair. Octavius: espere o boneco pisar no X. Helios: os olhinhos mostram onde eles estão; o clarão precisa recarregar.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setJogo(novoJogo());
                    acionar('cassius', false);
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
        <div className="flex items-stretch justify-center gap-2">
          {FAIXAS.map((h, k) =>
            controla(k) ? (
              <button
                key={h}
                type="button"
                aria-label={h === 'cassius' ? 'Escudo do Cassius (segure)' : h === 'octavius' ? 'Armadilha do Octavius' : 'Clarão do Helios'}
                className={`controle-toque relative flex min-w-[5.5rem] flex-1 select-none flex-col items-center justify-center gap-0.5 overflow-hidden rounded-lg border-2 bg-black/55 px-2 font-pixel text-[9px] sm:max-w-[10rem] ${h === 'cassius' && escudo ? 'bg-[#f08c50]/30' : ''}`}
                style={{ touchAction: 'none', minHeight: '3.8rem', borderColor: COR[h], color: COR[h] }}
                onPointerDown={(ev) => {
                  ev.preventDefault();
                  ev.currentTarget.setPointerCapture?.(ev.pointerId);
                  desbloquear();
                  acionar(h, true);
                }}
                onPointerUp={() => acionar(h, false)}
                onPointerCancel={() => acionar(h, false)}
                onLostPointerCapture={() => acionar(h, false)}
                onContextMenu={(ev) => ev.preventDefault()}
              >
                <span className="absolute inset-x-0 bottom-0 bg-white/15" style={{ height: `${recarga(h) * 100}%` }} />
                <Icone nome={ICONE[h]} className="w-5" />
                {ACAO[h]}
                {!toque && <span className="text-[7px] opacity-70">{TECLAS[h][0]!.toUpperCase()}</span>}
              </button>
            ) : null,
          )}
        </div>
      )}
      {!toque && etapa === 'jogo' && (
        <p className="text-center text-[10px] text-muted">
          {todos ? 'Teclado: A segura o escudo (Cassius) · S dispara a armadilha (Octavius) · D acende o clarão (Helios)' : 'Teclado: A, S ou D (a sua faixa)'}
        </p>
      )}
    </div>
  );
}
