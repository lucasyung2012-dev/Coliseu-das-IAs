import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ERROS, FIM_ENSAIO, INICIO_TRECHO, NOTAS, TRECHOS, novoJogo, passo, type Entrada, type Jogo, type Lado } from '@/game/historia/minigames/remar';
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
const QUEDA = 1.7; // segundos que a batida leva descendo
const LINHA = 52; // % da altura (alto: embaixo ficam o banco dos remadores e os botões)
const TOPO_PISTA = 4;

const COR: Record<Lado, { fundo: string; borda: string; nome: string }> = {
  e: { fundo: '#c83a2a', borda: '#ff8a6a', nome: 'TUM' },
  d: { fundo: '#2a6ac8', borda: '#8ac8ff', nome: 'TA' },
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
      <g style={{ transform: `rotate(${tum ? 0 : -38}deg)`, transformOrigin: '26px 2px', transition: 'transform 60ms' }}>
        <rect x="25" y="0" width="2" height="12" fill="#6a3a1a" />
        <rect x="21" y="8" width="10" height="5" fill="#c83a2a" />
        <rect x="22" y="9" width="8" height="2" fill="#ff8a6a" />
      </g>
      {/* a baqueta do TA (azul), na borda */}
      <g style={{ transform: `rotate(${ta ? 0 : 34}deg)`, transformOrigin: '44px 0px', transition: 'transform 60ms' }}>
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
      <div className="absolute inset-y-[20%] w-[78%] bg-[#8a5a2a]" style={{ [lado === 'e' ? 'right' : 'left']: 0, boxShadow: 'inset 0 -2px 0 #5a3418' }} />
      <div className="absolute inset-y-[-60%] w-[24%] bg-[#6a3a1a]" style={{ [lado === 'e' ? 'left' : 'right']: 0, boxShadow: 'inset 0 0 0 2px #3a1e0c' }} />
    </div>
  );
}

/** Um remador no banco (com o remo de um lado só, ou dos dois). */
function Remador({ quem, lados, puxou, className }: { quem: 'octavius' | 'pistao' | 'povo'; lados: Lado[]; puxou: (l: Lado) => boolean; className: string }) {
  const p = lados.some(puxou);
  return (
    <div className={`absolute bottom-0 ${className}`} aria-hidden>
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

export function TamborFeitor({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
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

  const j = jogo;
  const trecho = Math.max(0, INICIO_TRECHO.filter((t) => t - 1.5 <= j.t).length - 1);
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
      style={{ touchAction: 'none', minHeight: '4rem', borderColor: COR[lado].borda, color: COR[lado].borda, background: remou(lado) ? `${COR[lado].fundo}cc` : '#000000a0' }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        desbloquear();
        ent.current[lado] = true;
      }}
      onContextMenu={(ev) => ev.preventDefault()}
    >
      {lado === 'e' ? <><Icone nome="esq" className="inline-block w-4 align-middle" /> {COR.e.nome}</> : <>{COR.d.nome} <Icone nome="dir" className="inline-block w-4 align-middle" /></>}
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          {!toque && 'O TAMBOR DO FEITOR - '}
          {ensaio ? 'ENSAIO' : `TRECHO ${trecho + 1}/${TRECHOS.length}`}
        </p>
      </div>
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className={`absolute inset-0 z-[5] overflow-hidden bg-black/55 ${bronca ? 'tremer' : ''}`} style={{ containerType: 'size' }}>
            {/* o Feitor e o tambor (à direita das pistas) */}
            <div className="absolute bottom-[46%] left-[calc(50%+min(13rem,26cqh))] flex h-[30%] items-end" aria-hidden>
              <div className={`h-[62%] ${batida ? 'translate-y-[4%]' : ''}`} style={{ aspectRatio: '1' }}>
                <Tambor tum={bateu('e')} ta={bateu('d')} />
              </div>
              <div className="h-full" style={{ aspectRatio: '0.8' }}>
                <div className="flex h-full items-end">
                  <Retrato quem="feitor" espelhar />
                </div>
              </div>
            </div>
            {/* as 4 marcas de giz do Feitor (à esquerda das pistas) */}
            <div
              className={`absolute top-[14%] flex h-[13%] -translate-x-full items-stretch gap-[0.35rem] border-2 border-[#3a1e0c] bg-[#5a3a22] p-[0.35rem] ${bronca ? 'brightness-150' : ''}`}
              style={{ left: 'calc(50% - min(13rem, 26cqh) - 0.6rem)' }}
              aria-label={`Erros: ${j.erros} de ${ERROS}`}
            >
              {Array.from({ length: ERROS }, (_, k) => (
                <Marca key={k} cheia={k < j.erros} />
              ))}
            </div>
            {perdoou && (
              <p className="pointer-events-none absolute top-[29%] -translate-x-full font-pixel text-[8px] text-[#9fe8a0]" style={{ left: 'calc(50% - min(13rem, 26cqh) - 0.6rem)', translate: `0 ${-(j.t - perdoou.t) * 40}%` }}>
                -1
              </p>
            )}
            {/* as duas pistas, no meio da tela */}
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2" style={{ width: 'min(26rem, 52cqh)' }}>
              {(['e', 'd'] as Lado[]).map((lado) => {
                const nota = ultimo(lado, ['perfeito', 'bom', 'errou', 'atoa'], 0.6);
                return (
                  <div key={lado} className="absolute top-0 h-full w-1/2" style={{ left: lado === 'e' ? 0 : '50%' }}>
                    <div className="absolute inset-x-[14%] rounded-sm" style={{ top: `${TOPO_PISTA}%`, height: `${LINHA - TOPO_PISTA + 6}%`, background: `linear-gradient(transparent, ${COR[lado].fundo}55)` }} />
                    {/* a linha de remar */}
                    <div
                      className="absolute left-1/2 aspect-square w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full border-4"
                      style={{ top: `${LINHA}%`, borderColor: COR[lado].borda, background: remou(lado) ? `${COR[lado].borda}88` : '#00000088' }}
                    />
                    {NOTAS.filter((n) => n.lado === lado && !j.feitas[n.id] && n.t - j.t < QUEDA && n.t - j.t > -0.3).map((n) => (
                      <div
                        key={n.id}
                        className="absolute left-1/2 flex aspect-square w-[54%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 font-pixel text-[8px] text-white sm:text-[11px]"
                        style={{ top: `${LINHA - ((n.t - j.t) / QUEDA) * (LINHA - TOPO_PISTA)}%`, background: COR[lado].fundo, borderColor: COR[lado].borda, opacity: n.ensaio ? 0.75 : 1 }}
                      >
                        {COR[lado].nome}
                      </div>
                    ))}
                    {nota && (
                      <span
                        className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-pixel text-[8px] sm:text-[10px]"
                        style={{ top: `${LINHA - 22}%`, color: nota.tipo === 'perfeito' ? '#ffe08a' : nota.tipo === 'bom' ? '#9fe8a0' : '#ff8a6a', translate: `-50% ${-(j.t - nota.t) * 60}%` }}
                      >
                        {nota.tipo === 'perfeito' ? 'PERFEITO!' : nota.tipo === 'bom' ? 'BOM' : nota.tipo === 'errou' ? 'PERDEU' : 'FORA!'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            {/* o banco da galé: o Pistão rema no TUM, o outro no TA, o Octavius nos dois */}
            <div className="absolute inset-x-0 bottom-0 h-[40%]" aria-hidden>
              <div className="absolute inset-x-[30%] bottom-[24%] h-[8%] bg-[#5a3418]" style={{ boxShadow: 'inset 0 3px 0 #8a5a2a, 0 4px 0 #2a1408' }} />
              <Remador quem="pistao" lados={['e']} puxou={remadorBate} className="left-[39%] h-[52%] -translate-x-1/2 [aspect-ratio:0.8]" />
              <Remador quem="povo" lados={['d']} puxou={remadorBate} className="left-[61%] h-[52%] -translate-x-1/2 [aspect-ratio:0.8]" />
              <Remador quem="octavius" lados={['e', 'd']} puxou={remou} className="left-1/2 h-[66%] -translate-x-1/2 [aspect-ratio:0.75]" />
            </div>
            {(ensaio || valendo || acelera) && etapa === 'jogo' && (
              <p
                className="pointer-events-none absolute top-[32%] -translate-x-full whitespace-nowrap font-pixel text-[9px] sm:text-sm"
                style={{ left: 'calc(50% - min(13rem, 26cqh) - 0.6rem)', color: ensaio ? '#f4e2b4' : '#ffe08a' }}
              >
                {ensaio ? 'ENSAIO' : valendo ? 'VALENDO!' : 'ACELERA!'}
              </p>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff8a6a]">"VAI LIMPAR O CASCO POR FORA!"</p>
                <div className="flex h-8 gap-1.5" aria-hidden>
                  {Array.from({ length: ERROS }, (_, k) => (
                    <Marca key={k} cheia />
                  ))}
                </div>
                {/* a dica, desenhada: a batida vermelha é o remo da esquerda, a azul é o da direita */}
                <div className="flex items-center gap-6" aria-hidden>
                  {(['e', 'd'] as Lado[]).map((lado) => (
                    <div key={lado} className="flex items-center gap-2">
                      {lado === 'd' && <span className="flex h-10 w-10 items-center justify-center rounded-full border-4" style={{ borderColor: COR.d.borda, background: COR.d.fundo }} />}
                      <span className="flex h-9 items-center gap-1 rounded border-2 px-2 font-pixel text-[9px]" style={{ borderColor: COR[lado].borda, color: COR[lado].borda }}>
                        {lado === 'e' && <Icone nome="esq" className="w-3" />}
                        {COR[lado].nome}
                        {lado === 'd' && <Icone nome="dir" className="w-3" />}
                      </span>
                      {lado === 'e' && <span className="flex h-10 w-10 items-center justify-center rounded-full border-4" style={{ borderColor: COR.e.borda, background: COR.e.fundo }} />}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = novoJogo();
                    jogoRef.current = n;
                    setJogo(n);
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
          {remo('e')}
          {remo('d')}
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: seta esq. (ou A) remo da esquerda - seta dir. (ou D) remo da direita</p>}
    </div>
  );
}
