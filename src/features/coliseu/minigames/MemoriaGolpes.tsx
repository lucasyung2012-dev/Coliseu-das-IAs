import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { SEQUENCIAS, VIDAS, mostrando, novoJogo, passo, type Golpe, type Jogo } from '@/game/historia/minigames/memoria';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar, type SomHistoria } from '@/ui/somHistoria';
import { BRUTUS, PALETA_BRUTUS } from '@/ui/pixel/historia';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { CenaPx, SpriteG, gladiadorSemArma, paletaDe } from './PixelTreino';

/**
 * A MEMÓRIA DOS GOLPES (refeito em 03/12/2026). O Brutus golpeia de um lado (cor e som de cada
 * lado); depois você repete na ordem com as quatro setas (aqui elas fazem falta: são 4 lados).
 * Lógica em game/historia/minigames/memoria.ts.
 */
const COR: Record<Golpe, string> = { cima: '#ffd04a', dir: '#e04a3a', baixo: '#4ad46a', esq: '#5ab0ff' };
const SOM: Record<Golpe, SomHistoria> = { cima: 'espadas', dir: 'escudoMetal', baixo: 'tambor', esq: 'martelo' };
const NOME: Record<Golpe, string> = { cima: 'de cima', dir: 'da direita', baixo: 'de baixo', esq: 'da esquerda' };
const TECLA: Record<string, Golpe> = { arrowup: 'cima', w: 'cima', arrowdown: 'baixo', s: 'baixo', arrowleft: 'esq', a: 'esq', arrowright: 'dir', d: 'dir' };
// o risco do golpe (um arco) em volta de quem bate, em volta do centro (0,0), raio 1
const ARCO: Record<Golpe, string> = { cima: 'M-1 -0.3 Q0 -1.7 1 -0.3', baixo: 'M-1 0.3 Q0 1.7 1 0.3', esq: 'M-0.3 -1 Q-1.7 0 -0.3 1', dir: 'M0.3 -1 Q1.7 0 0.3 1' };
const SETA = ['...KK...', '..KKKK..', '.KKKKKK.', 'KKKKKKKK', '..KKKK..', '..KKKK..', '..KKKK..', '..KKKK..'];
const ANGULO: Record<Golpe, number> = { cima: -90, dir: 0, baixo: 90, esq: 180 };

/** A espada de pau, deitada no eixo x a partir do punho; o golpe vira para o lado dele. */
function EspadaPau({ x, y, angulo, tam }: { x: number; y: number; angulo: number; tam: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angulo})`}>
      <rect x={-2} y={-1.5} width={tam + 3} height={3} fill="#3a2010" />
      <rect x={-1} y={-0.5} width={tam + 1} height={1} fill="#e0b070" />
      <rect x={-1} y={-0.5} width={3} height={1} fill="#7a4a24" />
      <rect x={2} y={-3} width={1.5} height={6} fill="#5a3418" />
      <rect x={-1.5} y={-1.5} width={2.5} height={3} fill="#c88a5a" />
    </g>
  );
}

/** Quem segura a espada (o punho em cx,cy) e o arco colorido do golpe em volta. */
function Golpeando({ cx, cy, g, tam, raio, chave }: { cx: number; cy: number; g: Golpe | null; tam: number; raio: number; chave: string }) {
  const ang = g ? ANGULO[g] : -55;
  const dx = g ? Math.cos((ang * Math.PI) / 180) * 1.5 : 0;
  const dy = g ? Math.sin((ang * Math.PI) / 180) * 1.5 : 0;
  return (
    <g>
      {g && (
        <g key={chave} transform={`translate(${cx} ${cy}) scale(${raio})`} opacity="0.9">
          <animate attributeName="opacity" from="0" to="0.9" dur="0.12s" fill="freeze" />
          <path d={ARCO[g]} fill="none" stroke={COR[g]} strokeWidth={5 / raio} strokeLinecap="round" opacity="0.85" shapeRendering="auto" />
          <path d={ARCO[g]} fill="none" stroke="#fff" strokeWidth={1.4 / raio} strokeLinecap="round" opacity="0.85" shapeRendering="auto" />
        </g>
      )}
      <EspadaPau x={cx + dx} y={cy + dy} angulo={ang} tam={tam} />
    </g>
  );
}

export function MemoriaGolpes({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const toque = useRef<Golpe | null>(null);
  const pausado = usePausado();
  const temToque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const g = TECLA[ev.key.toLowerCase()];
      if (!g || ev.repeat) return;
      ev.preventDefault();
      desbloquear();
      toque.current = g;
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
      // só vale apertar na sua vez (antes disso o toque é jogado fora)
      const novo = passo(velho, velho.etapa === 'vez' ? toque.current : null, dt);
      toque.current = null;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if ((av.tipo === 'mostra' || av.tipo === 'acertou') && av.g) tocar(SOM[av.g]);
        if (av.tipo === 'errou') tocar('falha');
        if (av.tipo === 'vez') tocar('pergunta');
        if (av.tipo === 'rodada') tocar('selecionar');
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
  const seq = SEQUENCIAS[j.rodada]!;
  const brutus = mostrando(j);
  const meu = j.avisos.filter((a) => a.tipo === 'acertou' && j.t - a.t < 0.35).pop()?.g ?? null;
  const errei = j.etapa === 'errou';
  const vez = j.etapa === 'vez';
  const apertar = (g: Golpe) => {
    desbloquear();
    toque.current = g;
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          MEMÓRIA - RODADA {j.rodada + 1}/{SEQUENCIAS.length}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
          {Array.from({ length: VIDAS }, (_, k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={errei && j.t - j.etapaT < 0.4 ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden bg-black/35">
            {/* as placas da sequência (acendem com o que você acertou), numa placa escura */}
            <div className="pointer-events-none absolute left-1/2 top-[12%] flex -translate-x-1/2 flex-col items-center gap-1 rounded-md border-2 border-[#6a5a48] bg-[#140e0a]/95 px-2 py-1.5 sm:px-3 sm:py-2">
              <div className="flex justify-center gap-1 sm:gap-2">
                {seq.map((g, k) => {
                  const feito = k < j.resposta.length;
                  const vista = j.etapa === 'mostra' && k < j.mostrado;
                  return (
                    <span key={k} className="flex aspect-square w-7 items-center justify-center rounded border-2 sm:w-10" style={{ borderColor: feito ? COR[g] : vista ? '#f4e2b4' : '#8a7a62', background: feito ? `${COR[g]}66` : vista ? '#f4e2b433' : '#000' }}>
                      {feito && <Icone nome={g} className="w-[70%]" />}
                    </span>
                  );
                })}
              </div>
              <p className="font-pixel text-[9px] sm:text-xs" style={{ color: errei ? '#ff7a6a' : j.etapa === 'certo' ? '#9fe8a0' : vez ? '#ffe08a' : '#f4e2b4' }}>
                {errei ? 'ERROU! OLHE DE NOVO.' : j.etapa === 'certo' ? 'ISSO!' : vez ? 'SUA VEZ!' : 'OLHE A ESPADA DO BRUTUS...'}
              </p>
            </div>
            {/* o Cassius e o Brutus, frente a frente, cada um com a sua espada de pau */}
            <div className="pointer-events-none absolute bottom-[3%] left-[2%] flex items-end justify-center" style={{ top: 'max(30%, 8rem)', right: temToque ? '11.5rem' : '2%' }}>
              <CenaPx vb="0 6 104 50" className="max-h-full max-w-full">
                <rect x="0" y="53" width="104" height="3" fill="#000" opacity="0.25" />
                <g opacity={errei && Math.floor((j.t - j.etapaT) * 10) % 2 === 0 ? 0.45 : 1}>
                  <SpriteG grade={gladiadorSemArma('claude')} paleta={paletaDe('claude')} x={10} y={22} escala={0.6} />
                </g>
                <Golpeando cx={23.5} cy={41} g={meu} tam={12} raio={13} chave={`m${j.resposta.length}`} />
                <SpriteG grade={BRUTUS} paleta={PALETA_BRUTUS} x={56} y={20} />
                <Golpeando cx={69} cy={38} g={brutus} tam={15} raio={19} chave={`b${j.rodada}-${j.mostrado}`} />
                {/* só na primeira rodada: a placa com a seta em cima do Brutus, para ensinar as cores */}
                {brutus && j.rodada === 0 && (
                  <g>
                    <rect x="86" y="12" width="14" height="13" fill="#000" />
                    <rect x="87" y="13" width="12" height="11" fill={COR[brutus]} />
                    <g transform={`rotate(${ANGULO[brutus] + 90} 93 18.5)`}>
                      <SpriteG grade={SETA} paleta={{ K: '#140c22' }} x={89} y={14.5} />
                    </g>
                  </g>
                )}
              </CenaPx>
            </div>
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a]">"ESQUECEU, LATA?"</p>
                <p className="max-w-sm text-sm text-white/80">Dica: cada lado tem uma cor e um som. Fale baixinho: "cima, direita, baixo..." enquanto o Brutus golpeia.</p>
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
        <div className="flex justify-end">
          <div className="grid grid-cols-3 gap-1" style={{ touchAction: 'none' }}>
            {(
              [
                [null, 'cima', null],
                ['esq', null, 'dir'],
                [null, 'baixo', null],
              ] as const
            ).flatMap((linha, r) =>
              linha.map((g, c) =>
                g ? (
                  <button
                    key={`${r}${c}`}
                    type="button"
                    aria-label={`Golpe ${NOME[g]}`}
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      apertar(g);
                    }}
                    onContextMenu={(ev) => ev.preventDefault()}
                    className="controle-toque flex h-12 w-12 select-none items-center justify-center rounded-lg border-2 bg-black/60 sm:h-14 sm:w-14"
                    style={{ borderColor: COR[g], opacity: vez ? 1 : 0.45, boxShadow: meu === g ? `0 0 12px ${COR[g]}` : undefined }}
                  >
                    <Icone nome={g} className="w-6" />
                  </button>
                ) : (
                  <span key={`${r}${c}`} />
                ),
              ),
            )}
          </div>
        </div>
      )}
      {!temToque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: setas ou WASD</p>}
    </div>
  );
}
