import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ERROS, FIM_ENSAIO, INICIO_TRECHO, TEMPOS, TRECHOS, causa, novoJogo, passo, trechoEm, type Entrada, type Jogo, type Lado } from '@/game/historia/minigames/remar';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * O TAMBOR DO FEITOR (refeito em 03/12/2026; era o "remar"). Ritmo de 2 pistas: TUM (esquerda) e
 * TA (direita) descem até a linha; reme no tempo. Embaixo, o banco da galé: o Pistão rema no TUM,
 * o outro remador no TA, e o Octavius no meio com os dois remos. Quatro erros, e o Feitor manda
 * limpar o casco (as 4 marcas de giz). Lógica em game/historia/minigames/remar.ts.
 */
const QUEDA = 2.1; // segundos que a batida leva descendo
const LINHA = 74; // % da altura: a linha de remar (embaixo, entre os botões, fica o Octavius)
const TOPO_PISTA = 13; // abaixo do letreiro do topo
const LARG = 'min(26rem, 52cqh)'; // a largura das duas pistas juntas
const COLUNA = 'calc((50% - min(13rem, 26cqh)) / 2)'; // o meio das colunas dos lados

const COR: Record<Lado, { fundo: string; borda: string; nome: string; pista: string }> = {
  e: { fundo: '#c83a2a', borda: '#ff8a6a', nome: 'TUM', pista: '#24100e' },
  d: { fundo: '#2a6ac8', borda: '#8ac8ff', nome: 'TA', pista: '#0e1626' },
};

/** O tambor do Feitor, com a maça (TUM, no couro) e a baqueta (TA, na borda). */
function Tambor({ tum, ta }: { tum: boolean; ta: boolean }) {
  return (
    <svg viewBox="0 0 44 44" className="h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      {/* o corpo */}
      <rect x="4" y="16" width="36" height="24" fill="#3a1e0c" />
      <rect x="5" y="17" width="34" height="22" fill="#8a5226" />
      <rect x="5" y="17" width="34" height="3" fill="#5a3016" />
      <rect x="5" y="36" width="34" height="3" fill="#5a3016" />
      {/* as cordas em zigue-zague */}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <g key={k} fill="#e0c890">
          <rect x={7 + k * 5.5} y="21" width="1" height="2" />
          <rect x={8 + k * 5.5} y="23" width="1" height="3" />
          <rect x={9 + k * 5.5} y="26" width="1" height="3" />
          <rect x={10 + k * 5.5} y="29" width="1" height="3" />
          <rect x={11 + k * 5.5} y="32" width="1" height="3" />
        </g>
      ))}
      {/* o couro */}
      <rect x="3" y="12" width="38" height="5" fill="#3a1e0c" />
      <rect x="5" y="13" width="34" height="3" fill={tum ? '#fff4d0' : '#e8d4a8'} />
      {/* os pés */}
      <rect x="6" y="40" width="4" height="4" fill="#3a1e0c" />
      <rect x="34" y="40" width="4" height="4" fill="#3a1e0c" />
      {/* a maça do TUM (vermelha), no meio do couro */}
      <g
        style={{
          transform: `rotate(${tum ? 0 : -38}deg)`,
          transformOrigin: '26px 2px',
          transition: 'transform 60ms',
        }}
      >
        <rect x="25" y="0" width="2" height="12" fill="#6a3a1a" />
        <rect x="21" y="8" width="10" height="5" fill="#c83a2a" />
        <rect x="22" y="9" width="8" height="2" fill="#ff8a6a" />
      </g>
      {/* a baqueta do TA (azul), na borda */}
      <g
        style={{
          transform: `rotate(${ta ? 0 : 34}deg)`,
          transformOrigin: '44px 0px',
          transition: 'transform 60ms',
        }}
      >
        <rect x="40" y="0" width="2" height="2" fill="#6a3a1a" />
        <rect x="38" y="2" width="2" height="3" fill="#6a3a1a" />
        <rect x="36" y="5" width="2" height="3" fill="#6a3a1a" />
        <rect x="34" y="8" width="3" height="3" fill="#8ac8ff" />
      </g>
      {tum && <rect x="10" y="6" width="2" height="3" fill="#ffe08a" />}
      {tum && <rect x="32" y="6" width="2" height="3" fill="#ffe08a" />}
      {ta && <rect x="40" y="10" width="3" height="2" fill="#8ac8ff" />}
    </svg>
  );
}

/** A batida do TUM: um tamborzinho vermelho (largo). */
function NotaTum({ apagada = false }: { apagada?: boolean }) {
  return (
    <svg viewBox="0 0 14 12" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="1" y="1" width="12" height="3" fill="#3a1e0c" />
      <rect x="2" y="2" width="10" height="1" fill={apagada ? '#a89878' : '#fff4d0'} />
      <rect x="1" y="4" width="12" height="7" fill="#3a1e0c" />
      <rect x="2" y="4" width="10" height="6" fill={apagada ? '#8a4a3a' : '#c83a2a'} />
      <rect x="2" y="4" width="10" height="1" fill="#ff8a6a" />
      {[3, 6, 9].map((x) => (
        <g key={x} fill="#e0c890">
          <rect x={x} y="5" width="1" height="2" />
          <rect x={x + 1} y="7" width="1" height="2" />
        </g>
      ))}
      <rect x="0" y="10" width="14" height="1" fill="#2a1408" />
    </svg>
  );
}

/** A batida do TA: um bloco de madeira azul (estreito e alto). */
function NotaTa({ apagada = false }: { apagada?: boolean }) {
  return (
    <svg viewBox="0 0 14 12" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="4" y="0" width="6" height="12" fill="#10203a" />
      <rect x="3" y="2" width="8" height="8" fill="#10203a" />
      <rect x="5" y="1" width="4" height="10" fill={apagada ? '#4a6a8a' : '#2a6ac8'} />
      <rect x="4" y="3" width="6" height="6" fill={apagada ? '#4a6a8a' : '#2a6ac8'} />
      <rect x="5" y="1" width="4" height="1" fill="#8ac8ff" />
      <rect x="4" y="3" width="1" height="3" fill="#8ac8ff" />
      <rect x="6" y="5" width="2" height="2" fill="#10203a" />
    </svg>
  );
}

/** O alvo na linha de remar: um aro quadrado em pixel (aceso quando você rema). */
function Alvo({ cor, aceso }: { cor: string; aceso: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="0" width="12" height="16" fill={cor} />
      <rect x="0" y="2" width="16" height="12" fill={cor} />
      <rect x="2" y="2" width="12" height="12" fill={aceso ? `${cor}aa` : '#0a0608'} />
      <rect x="3" y="3" width="10" height="10" fill={aceso ? `${cor}66` : '#1a1014'} />
      <rect x="0" y="7" width="2" height="2" fill="#0a0608" />
      <rect x="14" y="7" width="2" height="2" fill="#0a0608" />
    </svg>
  );
}

/** Uma marca de giz do Feitor (riscada quando é um erro). */
function Marca({ cheia }: { cheia: boolean }) {
  return (
    <svg viewBox="0 0 8 12" className="h-full w-auto" shapeRendering="crispEdges" aria-hidden>
      <rect x="0" y="0" width="8" height="12" fill={cheia ? '#5a1a12' : '#2a1a10'} />
      {cheia ? (
        [0, 1, 2, 3, 4, 5].map((k) => (
          <g key={k} fill="#ff8a6a">
            <rect x={1 + k} y={3 + k} width="1" height="1" />
            <rect x={6 - k} y={3 + k} width="1" height="1" />
            <rect x={1 + k} y={2 + k} width="1" height="1" />
            <rect x={6 - k} y={2 + k} width="1" height="1" />
          </g>
        ))
      ) : (
        <rect x="3" y="2" width="2" height="8" fill="#ffffff22" />
      )}
    </svg>
  );
}

/** Um remo visto de frente: o cabo sai da mão e a pá desce para o lado. */
function Remo({ lado, puxou }: { lado: Lado; puxou: boolean }) {
  const s = lado === 'e' ? -1 : 1;
  return (
    <div
      className="absolute top-[52%] h-[8%] w-[150%]"
      style={{
        [lado === 'e' ? 'right' : 'left']: '50%',
        transformOrigin: lado === 'e' ? '100% 50%' : '0% 50%',
        rotate: `${s * (puxou ? -8 : 22)}deg`,
        transition: 'rotate 110ms',
      }}
      aria-hidden
    >
      <div
        className="absolute inset-y-[20%] w-[78%] bg-[#8a5a2a]"
        style={{
          [lado === 'e' ? 'right' : 'left']: 0,
          boxShadow: 'inset 0 -2px 0 #5a3418',
        }}
      />
      <div
        className="absolute inset-y-[-60%] w-[24%] bg-[#6a3a1a]"
        style={{
          [lado === 'e' ? 'left' : 'right']: 0,
          boxShadow: 'inset 0 0 0 2px #3a1e0c',
        }}
      />
    </div>
  );
}

/** Um remador no banco (com o remo de um lado só, ou dos dois). */
function Remador({ quem, lados, puxou, className, style }: { quem: 'octavius' | 'pistao' | 'povo'; lados: Lado[]; puxou: (l: Lado) => boolean; className: string; style?: CSSProperties }) {
  const p = lados.some(puxou);
  return (
    <div className={`absolute ${className}`} style={style} aria-hidden>
      {lados.map((l) => (
        <Remo key={l} lado={l} puxou={puxou(l)} />
      ))}
      <div className="relative h-full transition-transform duration-100" style={{ translate: p ? '0 6%' : '0 0' }}>
        <div className="flex h-full items-end">
          <Retrato quem={quem} />
        </div>
      </div>
    </div>
  );
}

/** O TENTAR DE NOVO: com foco, mas ignora o clique nos primeiros 400 ms (a tecla que você apertava ao perder). */
function BotaoDeNovo({ onClick }: { onClick: () => void }) {
  const desde = useRef(performance.now());
  return (
    <button
      type="button"
      autoFocus
      onClick={() => {
        if (performance.now() - desde.current < 400) return;
        onClick();
      }}
      className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent sm:px-7 sm:py-4 sm:text-sm"
    >
      TENTAR DE NOVO
    </button>
  );
}

export function TamborFeitor({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'ganhou' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const ent = useRef<Entrada>({ e: false, d: false });
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (ev.repeat) return;
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a', 'f'].includes(k)) ent.current.e = true;
      else if (['arrowright', 'd', 'l', 'j'].includes(k)) ent.current.d = true;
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
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, ent.current, dt);
      ent.current = { e: false, d: false };
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo && v.lado === av.lado)) continue;
        if (av.tipo === 'tum') tocar('tambor');
        if (av.tipo === 'ta') tocar('martelo');
        if (av.tipo === 'remou') tocar('remo');
        if (av.tipo === 'marca') tocar('dano');
        else if ((av.tipo === 'errou' || av.tipo === 'atoa') && !novo.avisos.some((x) => x.tipo === 'marca' && x.t === av.t)) tocar('falha');
        if (av.tipo === 'perdoou') tocar('aliado');
        if (av.tipo === 'trecho') tocar('trombeta');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('ganhou');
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

  // a vitória: um instante de festa antes das falas
  useEffect(() => {
    if (etapa !== 'ganhou') return;
    const id = window.setTimeout(() => setEtapa('fim'), 1800);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const j = jogo;
  const NOTAS = j.notas;
  const jogando = etapa === 'jogo';
  const trecho = trechoEm(j.t);
  const ultimo = (lado: Lado | undefined, tipos: string[], s: number) => [...j.avisos].reverse().find((a) => (lado === undefined || a.lado === lado) && tipos.includes(a.tipo) && j.t - a.t < s);
  const remou = (lado: Lado) => !!ultimo(lado, ['remou'], 0.22);
  const bateu = (lado: Lado) => !!ultimo(lado, [lado === 'e' ? 'tum' : 'ta'], 0.14);
  const remadorBate = (lado: Lado) => !!ultimo(lado, [lado === 'e' ? 'tum' : 'ta'], 0.25);
  const batida = j.avisos.some((a) => (a.tipo === 'tum' || a.tipo === 'ta') && j.t - a.t < 0.12);
  const acelera = j.avisos.some((a) => a.tipo === 'trecho' && j.t - a.t < 1.5) || INICIO_TRECHO.some((t, k) => k > 0 && j.t > t - 2 && j.t < t);
  const ensaio = j.t < FIM_ENSAIO;
  const valendo = !ensaio && j.t < FIM_ENSAIO + 1.2;
  const bronca = ultimo(undefined, ['marca'], 0.5);
  const perdoou = ultimo(undefined, ['perdoou'], 1);

  const remo = (lado: Lado) => (
    <button
      type="button"
      aria-label={lado === 'e' ? 'Remo da esquerda (TUM)' : 'Remo da direita (TA)'}
      className="controle-toque flex w-[30%] max-w-[16rem] select-none items-center justify-center gap-2 rounded-lg border-2 font-pixel text-xs"
      style={{
        touchAction: 'none',
        minHeight: '4rem',
        borderColor: COR[lado].borda,
        color: COR[lado].borda,
        background: remou(lado) ? `${COR[lado].fundo}cc` : '#000000a0',
      }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        desbloquear();
        ent.current[lado] = true;
      }}
      onContextMenu={(ev) => ev.preventDefault()}
    >
      {lado === 'e' ? (
        <>
          <Icone nome="esq" className="inline-block w-4 align-middle sm:w-6" />
          <span className="block h-6 w-7 sm:h-9 sm:w-10">
            <NotaTum />
          </span>
        </>
      ) : (
        <>
          <span className="block h-6 w-7 sm:h-9 sm:w-10">
            <NotaTa />
          </span>
          <Icone nome="dir" className="inline-block w-4 align-middle sm:w-6" />
        </>
      )}
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            {!toque && 'O TAMBOR DO FEITOR - '}
            {`TRECHO ${trecho + 1}/${TRECHOS.length}`}
          </p>
        </div>
      )}
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'ganhou') && (
          <div className={`absolute inset-0 z-[5] overflow-hidden bg-black/55 ${bronca && jogando ? 'tremer' : ''}`} style={{ containerType: 'size' }}>
            {/* o Feitor e o tambor (na coluna da direita, em cima) */}
            <div className="absolute top-[14%] flex h-[34%] -translate-x-1/2 items-end" style={{ left: `calc(100% - ${COLUNA})` }} aria-hidden>
              <div className={`h-[62%] ${batida ? 'translate-y-[4%]' : ''}`} style={{ aspectRatio: '1' }}>
                <Tambor tum={bateu('e')} ta={bateu('d')} />
              </div>
              <div className="h-full" style={{ aspectRatio: '0.8' }}>
                <div className="flex h-full items-end">
                  <Retrato quem="feitor" espelhar />
                </div>
              </div>
            </div>
            {/* as 4 marcas de giz do Feitor (na coluna da esquerda, em cima) */}
            <div
              className={`absolute top-[16%] flex h-[13%] -translate-x-1/2 items-stretch gap-[0.35rem] border-2 border-[#3a1e0c] bg-[#5a3a22] p-[0.35rem] ${bronca ? 'brightness-150' : ''}`}
              style={{ left: COLUNA }}
              aria-label={`Erros: ${j.erros} de ${ERROS}`}
            >
              {Array.from({ length: ERROS }, (_, k) => (
                <Marca key={k} cheia={k < j.erros} />
              ))}
            </div>
            {perdoou && jogando && (
              <p
                className="pointer-events-none absolute top-[31%] -translate-x-1/2 font-pixel text-[9px] text-[#9fe8a0] sm:text-xs"
                style={{
                  left: COLUNA,
                  translate: `-50% ${-(j.t - perdoou.t) * 40}%`,
                }}
              >
                -1
              </p>
            )}
            {(ensaio || valendo || acelera) && jogando && (
              <p className="pointer-events-none absolute top-[33%] -translate-x-1/2 whitespace-nowrap font-pixel text-[9px] sm:text-sm lg:text-lg" style={{ left: COLUNA, color: ensaio ? '#f4e2b4' : '#ffe08a' }}>
                {ensaio ? 'ENSAIO' : valendo ? 'VALENDO!' : 'ACELERA!'}
              </p>
            )}
            {/* os remadores dos lados: o Pistão no TUM (esquerda), o outro no TA (direita) */}
            <Remador quem="pistao" lados={['e']} puxou={remadorBate} className="top-[42%] h-[28%] -translate-x-1/2 [aspect-ratio:0.8]" style={{ left: COLUNA }} />
            <Remador quem="povo" lados={['d']} puxou={remadorBate} className="top-[50%] h-[24%] -translate-x-1/2 [aspect-ratio:0.8]" style={{ left: `calc(100% - ${COLUNA})` }} />
            {/* as duas pistas (a estrada das batidas), no meio da tela */}
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2" style={{ width: LARG }}>
              <div
                className="absolute inset-x-0 bg-[#0a0608]"
                style={{
                  top: `${TOPO_PISTA}%`,
                  height: `${LINHA - TOPO_PISTA + 9}%`,
                  boxShadow: 'inset 0 0 0 2px #2a1408',
                }}
              />
              {/* as linhas do compasso, descendo junto com as batidas */}
              {jogando &&
                TEMPOS.filter((t) => t - j.t < QUEDA && t - j.t > -0.05).map((t) => {
                  const y = LINHA - ((t - j.t) / QUEDA) * (LINHA - TOPO_PISTA);
                  return (
                    <div
                      key={t}
                      className="absolute inset-x-[4%] h-[2px] bg-[#f4e2b4]"
                      style={{
                        top: `${y}%`,
                        opacity: 0.18 * Math.min(1, (y - TOPO_PISTA) / 8),
                      }}
                    />
                  );
                })}
              {(['e', 'd'] as Lado[]).map((lado) => {
                const nota = ultimo(lado, ['perfeito', 'bom', 'errou', 'atoa'], 0.6);
                return (
                  <div key={lado} className="absolute top-0 h-full w-1/2" style={{ left: lado === 'e' ? 0 : '50%' }}>
                    {/* os trilhos da pista */}
                    <div
                      className="absolute inset-x-[10%]"
                      style={{
                        top: `${TOPO_PISTA}%`,
                        height: `${LINHA - TOPO_PISTA + 9}%`,
                        background: COR[lado].pista,
                        borderLeft: `2px solid ${COR[lado].fundo}88`,
                        borderRight: `2px solid ${COR[lado].fundo}88`,
                      }}
                    />
                    {/* a linha de remar */}
                    <div className="absolute left-1/2 aspect-square w-[66%] -translate-x-1/2 -translate-y-1/2" style={{ top: `${LINHA}%` }}>
                      <Alvo cor={COR[lado].borda} aceso={remou(lado)} />
                    </div>
                    {jogando &&
                      NOTAS.filter((n) => n.lado === lado && !j.feitas[n.id] && n.t - j.t < QUEDA && n.t - j.t > -0.3).map((n) => {
                        const y = LINHA - ((n.t - j.t) / QUEDA) * (LINHA - TOPO_PISTA);
                        return (
                          <div
                            key={n.id}
                            className="absolute left-1/2 aspect-[14/12] w-[54%] -translate-x-1/2 -translate-y-1/2"
                            style={{
                              top: `${y}%`,
                              opacity: Math.min(1, (y - TOPO_PISTA) / 7) * (n.ensaio ? 0.75 : 1),
                            }}
                          >
                            {lado === 'e' ? <NotaTum /> : <NotaTa />}
                          </div>
                        );
                      })}
                    {nota && jogando && (
                      <span
                        className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-pixel text-[9px] [text-shadow:1px_1px_0_#000] sm:text-[11px] lg:text-base"
                        style={{
                          top: `${LINHA + 5}%`,
                          color: nota.tipo === 'perfeito' ? '#ffe08a' : nota.tipo === 'bom' ? '#9fe8a0' : '#ff8a6a',
                          translate: `-50% ${(j.t - nota.t) * 40}%`,
                        }}
                      >
                        {nota.tipo === 'perfeito' ? 'PERFEITO!' : nota.tipo === 'bom' ? 'BOM' : nota.tipo === 'errou' ? 'PASSOU' : 'FORA!'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            {/* o banco do Octavius, embaixo no meio (entre os botões): ele rema dos dois lados */}
            <div className="absolute bottom-0 left-1/2 h-[22%] -translate-x-1/2" style={{ width: LARG }} aria-hidden>
              <div className="absolute inset-x-[18%] bottom-[18%] h-[14%] bg-[#5a3418]" style={{ boxShadow: 'inset 0 3px 0 #8a5a2a, 0 4px 0 #2a1408' }} />
              <Remador quem="octavius" lados={['e', 'd']} puxou={remou} className="bottom-[4%] left-1/2 h-[94%] -translate-x-1/2 [aspect-ratio:0.75]" />
            </div>
            {etapa === 'ganhou' && (
              <div className="pointer-events-none absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/55">
                <div className="surgir flex h-[30cqh] items-end gap-[2cqh]">
                  <div className="h-[70%]" style={{ aspectRatio: '14/12' }}>
                    <NotaTum />
                  </div>
                  <div className="h-full" style={{ aspectRatio: '1' }}>
                    <Tambor tum ta />
                  </div>
                  <div className="h-[70%]" style={{ aspectRatio: '14/12' }}>
                    <NotaTa />
                  </div>
                </div>
                <p className="surgir rounded border-2 border-[#ffe08a] bg-black/85 px-5 py-3 font-pixel text-xl text-[#ffe08a] sm:text-3xl" style={{ textShadow: '3px 3px 0 #000' }}>
                  BOA REMADA!
                </p>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[4cqh] bg-[#0c0a10] p-3 text-center">
                <p className="font-pixel text-sm text-[#ff8a6a] sm:text-xl">{causa(j) === 'perdeu' ? 'DEIXOU A BATIDA PASSAR!' : 'REMOU FORA DO TEMPO!'}</p>
                <div className="flex h-[9cqh] gap-1.5" aria-hidden>
                  {Array.from({ length: ERROS }, (_, k) => (
                    <Marca key={k} cheia />
                  ))}
                </div>
                {/* a dica, desenhada: a batida em cima do quadrado, e o botão do lado dela */}
                <div className="flex h-[24cqh] items-center gap-[8cqh]" aria-hidden>
                  {(['e', 'd'] as Lado[]).map((lado) => (
                    <div key={lado} className={`flex h-full items-center gap-[2cqh] ${lado === 'd' ? 'flex-row-reverse' : ''}`}>
                      <div className="relative h-full" style={{ aspectRatio: '1' }}>
                        <Alvo cor={COR[lado].borda} aceso={false} />
                        <div className="absolute inset-[18%]">{lado === 'e' ? <NotaTum /> : <NotaTa />}</div>
                      </div>
                      <span
                        className="flex h-[70%] items-center rounded-lg border-2 px-[4cqh]"
                        style={{
                          borderColor: COR[lado].borda,
                          color: COR[lado].borda,
                          background: '#000',
                        }}
                      >
                        <Icone nome={lado === 'e' ? 'esq' : 'dir'} className="w-[6cqh] min-w-4" />
                      </span>
                    </div>
                  ))}
                </div>
                <p className="max-w-md font-pixel text-[9px] leading-relaxed text-white/85 sm:text-xs">
                  {causa(j) === 'perdeu' ? 'Reme quando a batida chegar no quadrado.' : 'Espere a batida chegar no quadrado.'}
                  {trechoEm(j.t) > 0 && <span className="block text-[#ffe08a]">Volta do trecho {trechoEm(j.t) + 1}.</span>}
                </p>
                <BotaoDeNovo
                  onClick={() => {
                    const n = novoJogo(undefined, trechoEm(jogoRef.current.t));
                    jogoRef.current = n;
                    ent.current = { e: false, d: false };
                    setJogo(n);
                    setEtapa('jogo');
                  }}
                />
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          {remo('e')}
          {remo('d')}
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: seta esq. (ou A) remo da esquerda - seta dir. (ou D) remo da direita</p>}
    </div>
  );
}
