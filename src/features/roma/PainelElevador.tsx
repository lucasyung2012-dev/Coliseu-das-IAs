import { useEffect, useRef, useState } from 'react';
import { prefereMenosMovimento } from '@/ui/movimento';
import type { Elevador } from '@/game/roma/romaNova';
import Icone from '@/ui/pixel/Icones';
import { tocar } from '@/ui/somHistoria';

/**
 * O PAINEL DO ELEVADOR (08/12/2026, aprovado pelo Lucas: "elevador de verdade nos prédios altos"). A cidade
 * para e aparece o elevador (09/12: o mesmo de dentro do prédio, com os pilares de pedra, as portas de bronze
 * e o mostrador de meia-lua; antes era a gaiola dourada com engrenagens) com a lista dos andares (o de agora
 * marcado). Escolhendo um andar: as portas fecham, a roldana gira, o ponteiro do mostrador anda até o andar,
 * o botão da direção acende e o sino toca na chegada; aí o
 * gladiador aparece na frente do elevador do andar escolhido. Com "menos movimento" ligado no aparelho, vai
 * direto (só o sino). Tocar no desenho durante a viagem pula a animação. Os textos são RASCUNHO.
 * Embaixo do nome de cada andar, quem mora nele (o `moradores` da planta, quando tem).
 */

const FECHA = 450;
const VIAJA = 1150;
const ABRE = 400;
const TOTAL = FECHA + VIAJA + ABRE + 100;

// (20/12/2026) também a opção "Reduzir animações" das Configurações
const menosMovimento = () => {
  try {
    return prefereMenosMovimento();
  } catch {
    return false;
  }
};

const BRONZE = '#c8963a';
const BRONZE_ESC = '#8a6224';
const BRONZE_CL = '#e8c060';
const PEDRA = '#b8ae9c';
const PEDRA_ESC = '#8a8070';

/** Uma folha da porta de bronze de correr: os dois quadros em relevo e os rebites (x0 é a borda de fora). */
function Folha({ x, w, lado }: { x: number; w: number; lado: 0 | 1 }) {
  const y0 = 66;
  const h = 94;
  const q = (yy: number, hh: number) => (
    <g>
      <rect x={x + 4} y={yy} width={w - 8} height={hh} fill={BRONZE_ESC} />
      <rect x={x + 5} y={yy + 1} width={w - 10} height={hh - 2} fill={BRONZE_CL} />
      <rect x={x + 6} y={yy + 2} width={w - 12} height={hh - 4} fill={BRONZE} />
    </g>
  );
  return (
    <g>
      <rect x={x} y={y0} width={w} height={h} fill={BRONZE} />
      <rect x={x} y={y0} width={w} height={2} fill={BRONZE_CL} />
      {/* a borda do meio (onde as duas folhas se encontram) mais escura */}
      <rect x={lado === 0 ? x + w - 2 : x} y={y0} width={2} height={h} fill={BRONZE_ESC} />
      {q(y0 + 6, 38)}
      {q(y0 + 50, 38)}
      {/* os rebites nos cantos dos quadros */}
      {[y0 + 3, y0 + 46, y0 + 90].map((yy) =>
        [x + 2, x + w - 4].map((xx) => <rect key={`${xx}-${yy}`} x={xx} y={yy} width={2} height={2} fill={BRONZE_ESC} />),
      )}
      {/* o puxador */}
      <rect x={lado === 0 ? x + w - 6 : x + 4} y={y0 + 44} width={2} height={8} fill="#5a3a14" />
    </g>
  );
}

/**
 * O desenho do elevador igual ao de dentro do prédio (o 3D, moveis3d/elevador.ts): os dois pilares de
 * pedra, a verga com o mostrador de meia-lua e a placa ELEVADOR, a grade de ferro lá em cima com a roldana e
 * os cabos, a cabine de madeira atrás e as duas portas de bronze de correr. `porta` de 0 (aberta) a 1
 * (fechada), `ponteiro` em andares (pode ser fracionado), `giro` em graus (a roldana gira na viagem).
 */
function Poco({ n, porta, ponteiro, giro, sobe }: { n: number; porta: number; ponteiro: number; giro: number; sobe: boolean | null }) {
  // o mostrador: meia-lua, o térreo à esquerda e o último andar à direita
  const ang = (k: number) => Math.PI - (n <= 1 ? 0 : (k / (n - 1)) * Math.PI);
  const cx0 = 60;
  const cy0 = 52;
  const px = cx0 + Math.cos(ang(ponteiro)) * 13;
  const py = cy0 - Math.sin(ang(ponteiro)) * 13;
  const meia = 28 * porta;
  // os cabos andam na viagem (os risquinhos sobem ou descem)
  const passo = Math.floor(giro / 15);
  return (
    <svg viewBox="0 0 120 170" className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <defs>
        <clipPath id="vao-elevador">
          <rect x="32" y="66" width="56" height="94" />
        </clipPath>
      </defs>
      {/* a parede da casa em volta */}
      <rect x="0" y="0" width="120" height="170" fill="#d8c8a8" />
      {Array.from({ length: 8 }, (_, k) => (
        <rect key={k} x={(k * 37) % 113} y={8 + k * 20} width="6" height="1" fill="#c4b494" />
      ))}
      {/* lá em cima: a grade de ferro e, atrás dela, a roldana e os cabos */}
      <rect x="22" y="4" width="76" height="24" fill="#1a1410" />
      <g transform={`rotate(${giro} 60 13)`}>
        <circle cx="60" cy="13" r="7" fill="#4a4a52" />
        <circle cx="60" cy="13" r="5" fill="#2a2a30" />
        <rect x="53" y="12" width="14" height="2" fill="#6a6a72" />
        <rect x="59" y="6" width="2" height="14" fill="#6a6a72" />
      </g>
      <circle cx="60" cy="13" r="1.5" fill={BRONZE_CL} />
      {[52, 67].map((x) => (
        <g key={x}>
          <rect x={x} y="13" width="1" height="15" fill="#8a8a92" />
          {Array.from({ length: 4 }, (_, k) => (
            <rect key={k} x={x} y={14 + ((k * 4 + passo * (sobe === false ? -1 : 1)) % 16 + 16) % 16} width="1" height="1" fill="#2a2a30" />
          ))}
        </g>
      ))}
      {/* o contrapeso, do lado */}
      <rect x="80" y={10 + ((ponteiro * 5) % 10)} width="6" height="8" fill="#3a3a42" />
      {Array.from({ length: 10 }, (_, k) => (
        <rect key={k} x={24 + k * 8} y="4" width="2" height="24" fill="#4a4a52" />
      ))}
      <rect x="22" y="15" width="76" height="2" fill="#4a4a52" />
      {/* os pilares de pedra e a verga (os blocos com as juntas) */}
      <rect x="8" y="28" width="104" height="38" fill={PEDRA} />
      <rect x="8" y="28" width="26" height="138" fill={PEDRA} />
      <rect x="86" y="28" width="26" height="138" fill={PEDRA} />
      <rect x="6" y="26" width="108" height="4" fill="#d0c8b8" />
      {Array.from({ length: 9 }, (_, k) => (
        <g key={k}>
          <rect x="8" y={44 + k * 14} width="26" height="1" fill={PEDRA_ESC} />
          <rect x="86" y={44 + k * 14} width="26" height="1" fill={PEDRA_ESC} />
          <rect x={k % 2 ? 20 : 14} y={44 + k * 14} width="1" height="14" fill={PEDRA_ESC} />
          <rect x={k % 2 ? 98 : 104} y={44 + k * 14} width="1" height="14" fill={PEDRA_ESC} />
        </g>
      ))}
      <rect x="34" y="30" width="1" height="36" fill={PEDRA_ESC} />
      <rect x="85" y="30" width="1" height="36" fill={PEDRA_ESC} />
      {/* o mostrador de meia-lua, com os andares e o ponteiro */}
      <path d={`M ${cx0 - 19} ${cy0} A 19 19 0 0 1 ${cx0 + 19} ${cy0} Z`} fill={BRONZE_ESC} shapeRendering="auto" />
      <path d={`M ${cx0 - 17} ${cy0} A 17 17 0 0 1 ${cx0 + 17} ${cy0} Z`} fill="#f0e4c4" shapeRendering="auto" />
      <rect x={cx0 - 20} y={cy0} width="40" height="2" fill={BRONZE_CL} />
      {Array.from({ length: n }, (_, k) => (
        <g key={k}>
          <rect x={cx0 + Math.cos(ang(k)) * 15 - 1} y={cy0 - Math.sin(ang(k)) * 15 - 1} width="2" height="2" fill={Math.round(ponteiro) === k ? '#a83a2a' : '#3a2414'} />
          <text x={cx0 + Math.cos(ang(k)) * 10.5} y={cy0 - Math.sin(ang(k)) * 10.5 + 1.5} fontSize="4.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#3a2414">
            {k === 0 ? 'T' : k}
          </text>
        </g>
      ))}
      <line x1={cx0} y1={cy0} x2={px} y2={py} stroke="#1a1410" strokeWidth="1.5" shapeRendering="auto" />
      <rect x={cx0 - 1.5} y={cy0 - 1.5} width="3" height="3" fill={BRONZE_CL} />
      {/* a placa ELEVADOR */}
      <rect x="40" y="56" width="40" height="8" fill={BRONZE_ESC} />
      <rect x="41" y="56" width="38" height="7" fill={BRONZE} />
      <text x="60" y="61.8" fontSize="5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#3a2410">
        ELEVADOR
      </text>
      {/* a cabine atrás das portas: as tábuas, o corrimão de bronze, a lamparina e o piso */}
      <rect x="32" y="66" width="56" height="94" fill="#6a4424" />
      {Array.from({ length: 7 }, (_, k) => (
        <rect key={k} x={36 + k * 8} y="66" width="1" height="86" fill="#4a2e16" />
      ))}
      <rect x="32" y="66" width="56" height="4" fill="#2a1a0e" />
      <rect x="34" y="118" width="52" height="2" fill={BRONZE_CL} />
      <rect x="36" y="120" width="2" height="4" fill={BRONZE_ESC} />
      <rect x="82" y="120" width="2" height="4" fill={BRONZE_ESC} />
      <rect x="57" y="70" width="6" height="5" fill={BRONZE} />
      <rect x="58" y="75" width="4" height="3" fill="#ffd870" />
      <rect x="32" y="150" width="56" height="10" fill="#8a5a32" />
      {[153, 157].map((y) => (
        <rect key={y} x="32" y={y} width="56" height="1" fill="#5a3a1e" />
      ))}
      {/* as duas portas de bronze: correm de dentro dos pilares para o meio */}
      <g clipPath="url(#vao-elevador)">
        <Folha x={32 - 28 + meia} w={28} lado={0} />
        <Folha x={88 - meia} w={28} lado={1} />
      </g>
      {/* a soleira de bronze */}
      <rect x="30" y="160" width="60" height="3" fill={BRONZE} />
      <rect x="30" y="160" width="60" height="1" fill={BRONZE_CL} />
      {/* no pilar da esquerda, a plaquinha de latão; no da direita, os botões de chamar (acendem na viagem) */}
      <rect x="12" y="96" width="18" height="12" fill={BRONZE_ESC} />
      <rect x="13" y="97" width="16" height="10" fill="#e0b850" />
      {[100, 103].map((y) => (
        <rect key={y} x="15" y={y} width="12" height="1" fill="#5a3a14" />
      ))}
      <rect x="94" y="96" width="10" height="18" fill={BRONZE_ESC} />
      <rect x="95" y="97" width="8" height="16" fill={BRONZE} />
      <circle cx="99" cy="101" r="2.5" fill={sobe === true ? '#ffd870' : '#5a3a14'} />
      <circle cx="99" cy="109" r="2.5" fill={sobe === false ? '#ffd870' : '#5a3a14'} />
      <rect x="98" y="100" width="2" height="1" fill={sobe === true ? '#a86a10' : '#8a6224'} />
      <rect x="98" y="109" width="2" height="1" fill={sobe === false ? '#a86a10' : '#8a6224'} />
      {/* o rodapé */}
      <rect x="0" y="163" width="120" height="7" fill="#8a7458" />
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
          <Poco n={n} porta={porta} ponteiro={ponteiro} giro={giro} sobe={viagem ? viagem.para > de : null} />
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
