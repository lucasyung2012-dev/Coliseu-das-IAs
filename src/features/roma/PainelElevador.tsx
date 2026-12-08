import { useEffect, useRef, useState } from 'react';
import type { Elevador } from '@/game/roma/romaNova';
import Icone from '@/ui/pixel/Icones';
import { tocar } from '@/ui/somHistoria';

/**
 * O PAINEL DO ELEVADOR (08/12/2026, aprovado pelo Lucas: "elevador de verdade nos prédios altos"). A cidade
 * para e aparece a gaiola de bronze com a lista dos andares (o de agora marcado). Escolhendo um andar: a grade
 * fecha, as engrenagens giram, o ponteiro do mostrador anda até o andar e o sino toca na chegada; aí o
 * gladiador aparece na frente do elevador do andar escolhido. Com "menos movimento" ligado no aparelho, vai
 * direto (só o sino). Tocar no desenho durante a viagem pula a animação. Os textos são RASCUNHO.
 * Embaixo do nome de cada andar, quem mora nele (o `moradores` da planta, quando tem).
 */

const FECHA = 450;
const VIAJA = 1150;
const ABRE = 400;
const TOTAL = FECHA + VIAJA + ABRE + 100;

const menosMovimento = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

/** Uma engrenagem de pixel (dentes quadrados), girando `giro` graus em volta do meio. */
function Engrenagem({ x, y, r, dentes, giro, cor, escura }: { x: number; y: number; r: number; dentes: number; giro: number; cor: string; escura: string }) {
  return (
    <g transform={`rotate(${giro} ${x} ${y})`}>
      {Array.from({ length: dentes }, (_, k) => (
        <rect key={k} x={x - 2} y={y - r - 3} width={4} height={5} fill={cor} transform={`rotate(${(k * 360) / dentes} ${x} ${y})`} />
      ))}
      <circle cx={x} cy={y} r={r} fill={cor} />
      <rect x={x - r + 2} y={y - 1} width={r * 2 - 4} height={2} fill={escura} />
      <rect x={x - 1} y={y - r + 2} width={2} height={r * 2 - 4} fill={escura} />
      <circle cx={x} cy={y} r={2.5} fill="#2a2a30" />
    </g>
  );
}

/** O desenho da gaiola: `porta` de 0 (aberta) a 1 (fechada), `ponteiro` em andares (pode ser fracionado). */
function Gaiola({ n, porta, ponteiro, giro }: { n: number; porta: number; ponteiro: number; giro: number }) {
  // o mostrador: meia-lua, o térreo à esquerda e o último andar à direita
  const ang = (k: number) => Math.PI - (n <= 1 ? 0 : (k / (n - 1)) * Math.PI);
  const px = 60 + Math.cos(ang(ponteiro)) * 13;
  const py = 46 - Math.sin(ang(ponteiro)) * 13;
  const larguraFolha = 4 + porta * 22;
  return (
    <svg viewBox="0 0 120 170" className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {/* o poço de pedra */}
      <rect x="6" y="4" width="108" height="164" fill="#2a221c" />
      {Array.from({ length: 10 }, (_, k) => (
        <rect key={k} x="6" y={12 + k * 16} width="108" height="1" fill="#3a2e26" />
      ))}
      {/* as engrenagens e a roldana lá em cima, com a corrente */}
      <rect x="20" y="6" width="80" height="4" fill="#4a4a52" />
      <Engrenagem x={46} y={20} r={10} dentes={12} giro={giro} cor="#d8a838" escura="#9a6a24" />
      <Engrenagem x={70} y={24} r={6} dentes={8} giro={-giro * 1.6} cor="#f0c860" escura="#9a6a24" />
      <Engrenagem x={84} y={15} r={4} dentes={7} giro={giro * 2.4} cor="#9a6a24" escura="#5a4022" />
      {Array.from({ length: 4 }, (_, k) => (
        <rect key={k} x="45" y={30 + k * 2} width="2" height="2" fill={(k + Math.floor(giro / 20)) % 2 ? '#2a2a30' : '#6a6a72'} />
      ))}
      {/* a moldura de cima e o mostrador dos andares */}
      <rect x="14" y="36" width="92" height="16" fill="#9a6a24" />
      <rect x="15" y="37" width="90" height="14" fill="#c8963a" />
      <rect x="44" y="34" width="32" height="16" fill="#f0e4c4" />
      <rect x="44" y="33" width="32" height="2" fill="#f0c860" />
      {Array.from({ length: n }, (_, k) => (
        <rect key={k} x={60 + Math.cos(ang(k)) * 11 - 1} y={46 - Math.sin(ang(k)) * 11 - 1} width="2" height="2" fill={Math.round(ponteiro) === k ? '#a83a2a' : '#3a2414'} />
      ))}
      <line x1="60" y1="46" x2={px} y2={py} stroke="#1a1410" strokeWidth="2" shapeRendering="auto" />
      <rect x="58" y="44" width="4" height="4" fill="#f0c860" />
      {/* a cabine: os postes de bronze, o fundo com a grade, o piso de tábuas e a lamparina */}
      <rect x="14" y="52" width="92" height="110" fill="#1a1410" />
      {Array.from({ length: 11 }, (_, k) => (
        <rect key={k} x={20 + k * 8} y="54" width="2" height="104" fill="#7a5420" />
      ))}
      <rect x="16" y="90" width="88" height="2" fill="#9a6a24" />
      <rect x="16" y="120" width="88" height="2" fill="#9a6a24" />
      <rect x="22" y="104" width="76" height="3" fill="#f0c860" />
      <rect x="57" y="54" width="6" height="5" fill="#d8a838" />
      <rect x="58" y="59" width="4" height="3" fill="#ffd870" />
      <rect x="14" y="156" width="92" height="6" fill="#5a3a1e" />
      <rect x="10" y="50" width="6" height="114" fill="#d8a838" />
      <rect x="104" y="50" width="6" height="114" fill="#d8a838" />
      {/* a grade sanfonada da frente: as duas folhas correm do lado para o meio */}
      {[0, 1].map((lado) => {
        const x0 = lado === 0 ? 16 : 104 - larguraFolha * 2;
        const barras = Math.max(2, Math.round(larguraFolha / 3));
        return (
          <g key={lado}>
            {Array.from({ length: barras }, (_, k) => (
              <rect key={k} x={x0 + (k * (larguraFolha * 2 - 2)) / (barras - 1)} y="53" width="2" height="104" fill={k % 2 ? '#f0c860' : '#c8963a'} />
            ))}
            {porta > 0.15 &&
              Array.from({ length: 6 }, (_, k) => (
                <line key={`x${k}`} x1={x0} y1={56 + k * 17} x2={x0 + larguraFolha * 2} y2={64 + k * 17} stroke="#d8a838" strokeWidth="1" shapeRendering="auto" />
              ))}
          </g>
        );
      })}
      <rect x="10" y="160" width="100" height="4" fill="#9a6a24" />
    </svg>
  );
}

export default function PainelElevador({ e, de, onIr, onFechar }: { e: Elevador; de: number; onIr: (k: number) => void; onFechar: () => void }) {
  const n = e.andares.length;
  /** A viagem: para onde e quando começou. */
  const [viagem, setViagem] = useState<{ para: number; t0: number } | null>(null);
  const [agora, setAgora] = useState(0);
  const chegou = useRef(false);
  const sons = useRef({ eng: false, sino: false, abre: false });
  const onIrRef = useRef(onIr);
  onIrRef.current = onIr;

  const chegar = (para: number) => {
    if (chegou.current) return;
    chegou.current = true;
    onIrRef.current(para);
  };

  // a animação: um relógio a cada quadro, os sons na hora certa e a chegada no fim
  useEffect(() => {
    if (!viagem) return;
    let id = 0;
    const quadro = () => {
      const t = performance.now() - viagem.t0;
      setAgora(t);
      if (t >= FECHA && !sons.current.eng) {
        sons.current.eng = true;
        tocar('elevadorEngrenagem');
      }
      if (t >= FECHA + VIAJA && !sons.current.sino) {
        sons.current.sino = true;
        tocar('elevadorSino');
      }
      if (t >= FECHA + VIAJA + 60 && !sons.current.abre) {
        sons.current.abre = true;
        tocar('elevadorPorta');
      }
      if (t >= TOTAL) {
        chegar(viagem.para);
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [viagem]);

  const escolher = (k: number) => {
    if (viagem || k === de) return;
    if (menosMovimento()) {
      tocar('elevadorSino');
      chegar(k);
      return;
    }
    tocar('elevadorPorta');
    setViagem({ para: k, t0: performance.now() });
  };
  /** Pular a animação (tocar no desenho ou FECHAR durante a viagem): chega na hora. */
  const pular = () => {
    if (!viagem) return;
    if (!sons.current.sino) tocar('elevadorSino');
    chegar(viagem.para);
  };
  const fechar = () => (viagem ? pular() : onFechar());

  // teclado: Esc fecha (ou pula a viagem)
  const fecharRef = useRef(fechar);
  fecharRef.current = fechar;
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        fecharRef.current();
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  // o estado do desenho agora
  let porta = 0;
  let ponteiro = de;
  let giro = 0;
  if (viagem) {
    const t = agora;
    const suave = (v: number) => v * v * (3 - 2 * v);
    porta = t < FECHA ? t / FECHA : t < FECHA + VIAJA ? 1 : Math.max(0, 1 - (t - FECHA - VIAJA) / ABRE);
    const ida = Math.min(1, Math.max(0, (t - FECHA) / VIAJA));
    ponteiro = de + (viagem.para - de) * suave(ida);
    giro = (viagem.para > de ? 1 : -1) * Math.min(t - FECHA, VIAJA) * (t > FECHA ? 0.5 : 0);
  }
  const ordem = e.andares.map((a, k) => ({ ...a, k })).reverse();

  return (
    <div className="fixed inset-0 z-[600] flex flex-col items-center gap-1 p-2" style={{ background: 'radial-gradient(ellipse at 50% 45%, #4a3424 0%, #1a120c 60%, #0a0705 100%)', paddingTop: 'max(0.5rem, env(safe-area-inset-top))', paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))', paddingLeft: 'max(0.5rem, env(safe-area-inset-left))', paddingRight: 'max(0.5rem, env(safe-area-inset-right))' }} role="dialog" aria-label={`Elevador: ${e.predio}`}>
      <div className="flex w-full max-w-[720px] shrink-0 items-center justify-between gap-2">
        <p className="flex min-w-0 items-center gap-1.5 font-pixel text-[10px] text-[#f2c14e] lg:text-[13px]">
          <span className="block w-4 shrink-0 lg:w-5">
            <Icone nome="engrenagem" className="w-full" />
          </span>
          <span className="truncate">ELEVADOR: {e.predio.toUpperCase()}</span>
        </p>
        <button type="button" onClick={fechar} className="shrink-0 border-2 border-[#c8962a] bg-black/60 px-3 py-1 font-pixel text-[9px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:text-[11px]">
          FECHAR
        </button>
      </div>
      <div className="flex min-h-0 w-full max-w-[720px] flex-1 flex-col items-stretch gap-2 landscape:flex-row">
        <button type="button" onClick={pular} className="flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden" aria-label={viagem ? 'Pular a viagem' : 'O elevador'} tabIndex={viagem ? 0 : -1}>
          <Gaiola n={n} porta={porta} ponteiro={ponteiro} giro={giro} />
        </button>
        <div className="flex min-h-0 shrink-0 flex-col gap-1 landscape:w-[46%]">
          <p className="shrink-0 font-pixel text-[8px] text-[#c8b890] lg:text-[10px]">{viagem ? (agora >= FECHA + VIAJA ? 'CHEGAMOS!' : viagem.para > de ? 'SUBINDO...' : 'DESCENDO...') : 'PARA QUE ANDAR?'}</p>
          <div className="flex min-h-0 flex-col gap-1 overflow-y-auto pr-1">
            {ordem.map(({ nome, moradores, k }) => {
              const aqui = k === de;
              const indo = viagem?.para === k;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={aqui || !!viagem}
                  onClick={() => escolher(k)}
                  className={`flex min-h-[34px] shrink-0 items-center gap-2 border-2 px-2 py-1 text-left font-pixel text-[9px] lg:text-[11px] ${aqui ? 'border-[#f2c14e] bg-[#c8962a]/30 text-[#ffe9b0]' : indo ? 'border-[#f2c14e] bg-[#c8962a]/50 text-[#ffe9b0]' : 'border-[#8a6a3a] bg-black/60 text-[#f4e2b4] active:bg-[#c8962a]/40 disabled:opacity-50'}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#d8a838] bg-[#2a1e16] text-[9px] text-[#f0c860]">{k === 0 ? 'T' : k}</span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span>{nome.toUpperCase()}</span>
                    {/* quem mora no andar (RASCUNHO): a plaquinha da caixa de correio de cada um */}
                    {moradores?.length ? <span className="text-[7px] leading-[10px] text-[#c8b890] lg:text-[9px] lg:leading-3" data-moradores>{moradores.join(' · ')}</span> : null}
                  </span>
                  {aqui ? (
                    <span className="shrink-0 text-[7px] text-[#f2c14e] lg:text-[9px]">VOCÊ ESTÁ AQUI</span>
                  ) : (
                    <span className="block w-4 shrink-0">
                      <Icone nome={k > de ? 'cima' : 'baixo'} className="w-full" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
