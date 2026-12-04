import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { FINTAS, MODOS, VIDAS, intervalo, mostrando, novoJogo, passo, relogio, resposta, type Golpe, type Jogo } from '@/game/historia/minigames/memoria';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar, type SomHistoria } from '@/ui/somHistoria';
import { BRUTUS, PALETA_BRUTUS } from '@/ui/pixel/historia';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { CenaPx, DerrotaTreino, SpriteG, VitoriaTreino, gladiadorSemArma, paletaDe } from './PixelTreino';

/**
 * A MEMÓRIA DOS GOLPES (refeito em 03/12/2026). O Brutus golpeia de um lado (cor e som de cada
 * lado); depois você repete na ordem com as quatro setas (aqui elas fazem falta: são 4 lados).
 * Rodada 2: arcos em pixel, sequências sorteadas, relógio por golpe e FINTAS cinzas no fim.
 * Lógica em game/historia/minigames/memoria.ts.
 */
const COR: Record<Golpe, string> = {
  cima: '#ffd04a',
  dir: '#e04a3a',
  baixo: '#4ad46a',
  esq: '#5ab0ff',
};
const SOM: Record<Golpe, SomHistoria> = {
  cima: 'espadas',
  dir: 'escudoMetal',
  baixo: 'tambor',
  esq: 'martelo',
};
const NOME: Record<Golpe, string> = {
  cima: 'de cima',
  dir: 'da direita',
  baixo: 'de baixo',
  esq: 'da esquerda',
};
const TECLA: Record<string, Golpe> = {
  arrowup: 'cima',
  w: 'cima',
  arrowdown: 'baixo',
  s: 'baixo',
  arrowleft: 'esq',
  a: 'esq',
  arrowright: 'dir',
  d: 'dir',
};
const CINZA = '#9a9aa8';
const SETA = ['...KK...', '..KKKK..', '.KKKKKK.', 'KKKKKKKK', '..KKKK..', '..KKKK..', '..KKKK..', '..KKKK..'];
const ANGULO: Record<Golpe, number> = {
  cima: -90,
  dir: 0,
  baixo: 90,
  esq: 180,
};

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

/**
 * O risco do golpe em PIXEL: blocos de 2 x 2 na grade, num arco em volta de quem bate (miolo branco).
 * A finta é cinza e falhada (um bloco sim, um não).
 */
function ArcoPx({ cx, cy, g, raio, finta }: { cx: number; cy: number; g: Golpe; raio: number; finta: boolean }) {
  const blocos = new Map<string, [number, number, boolean]>();
  const meio = (ANGULO[g] * Math.PI) / 180;
  const passos = Math.ceil(raio * 1.6);
  for (let k = 0; k <= passos; k++) {
    const a = meio - 1.15 + (2.3 * k) / passos;
    for (const [rr, miolo] of [
      [raio, false],
      [raio - 2, true],
    ] as const) {
      const x = Math.round((cx + Math.cos(a) * rr) / 2) * 2;
      const y = Math.round((cy + Math.sin(a) * rr) / 2) * 2;
      const chave = `${x},${y}`;
      if (!blocos.has(chave) || miolo) blocos.set(chave, [x, y, miolo]);
    }
  }
  const lista = [...blocos.values()];
  return (
    <g>
      {lista.map(([x, y, miolo], k) =>
        finta && k % 2 ? null : <rect key={`${x},${y}`} x={x - 1} y={y - 1} width={2} height={2} fill={finta ? CINZA : miolo ? '#ffffff' : COR[g]} opacity={finta ? 0.8 : 1} />,
      )}
    </g>
  );
}

/**
 * Quem segura a espada: o arco do golpe vai ATRÁS do corpo (centrado em ax,ay, maior que a silhueta,
 * para não tapar o rosto) e a espada sai da mão (mx,my), na frente. `corpo` é o sprite.
 */
function Golpeando({ ax, ay, mx, my, g, finta = false, tam, raio, corpo, repouso = -55 }: { ax: number; ay: number; mx: number; my: number; g: Golpe | null; finta?: boolean; tam: number; raio: number; corpo: ReactNode; repouso?: number }) {
  const ang = g ? ANGULO[g] : repouso;
  const dx = g ? Math.cos((ang * Math.PI) / 180) * 1.5 : 0;
  const dy = g ? Math.sin((ang * Math.PI) / 180) * 1.5 : 0;
  return (
    <g>
      {g && <ArcoPx cx={ax} cy={ay} g={g} raio={raio} finta={finta} />}
      {corpo}
      <EspadaPau x={mx + dx} y={my + dy} angulo={ang} tam={tam} />
    </g>
  );
}

/** A dica da derrota: as cores na ordem; a cinza (finta) não se repete. */
function DicaCores() {
  const cores = [COR.cima, COR.dir, CINZA, COR.baixo, COR.esq];
  return (
    <svg viewBox="0 0 54 14" className="w-52 sm:w-64 lg:w-96" shapeRendering="crispEdges" aria-hidden>
      {cores.map((c, k) => (
        <g key={k}>
          <rect x={1 + k * 11} y={2} width={9} height={9} fill="#000" />
          <rect x={2 + k * 11} y={3} width={7} height={7} fill={c} />
          {c === CINZA && (
            <>
              {[0, 1, 2, 3, 4].map((d) => (
                <g key={d}>
                  <rect x={3 + k * 11 + d} y={4 + d} width={1} height={1} fill="#e0282c" />
                  <rect x={7 + k * 11 - d} y={4 + d} width={1} height={1} fill="#e0282c" />
                </g>
              ))}
            </>
          )}
        </g>
      ))}
    </svg>
  );
}

/** A dica da derrota por lado errado: cada lado, a sua cor. */
function DicaLados() {
  return (
    <div className="flex gap-2" aria-hidden>
      {(['cima', 'dir', 'baixo', 'esq'] as const).map((g) => (
        <span key={g} className="flex aspect-square w-12 items-center justify-center border-[3px] bg-black sm:w-14 lg:w-20" style={{ borderColor: COR[g], background: `${COR[g]}55` }}>
          <Icone nome={g} className="w-[65%]" />
        </span>
      ))}
    </div>
  );
}

/** A dica da rodada ao contrário: a fila do Brutus e, embaixo, a sua, de trás para a frente. */
function DicaOrdem() {
  const fila: Golpe[] = ['cima', 'dir', 'baixo'];
  const linha = (l: Golpe[]) => (
    <div className="flex gap-1.5">
      {l.map((g, k) => (
        <span key={k} className="flex aspect-square w-10 items-center justify-center border-[3px] sm:w-12 lg:w-16" style={{ borderColor: COR[g], background: `${COR[g]}55` }}>
          <Icone nome={g} className="w-[65%]" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="flex items-center gap-3" aria-hidden>
      <div className="flex flex-col gap-2">
        {linha(fila)}
        {linha([...fila].reverse())}
      </div>
      <Icone nome="voltar" className="w-10 sm:w-12 lg:w-16" />
    </div>
  );
}

export function MemoriaGolpes({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const toque = useRef<Golpe | null>(null);
  // a tecla que estava apertada na hora de perder não pode clicar o TENTAR DE NOVO
  const perdeuEm = useRef(0);
  const pausado = usePausado();
  const temToque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  // iPad e telas largas: o D-pad cresce (lg), então a cena abre mais espaço à direita
  const largo = typeof window !== 'undefined' && window.matchMedia?.('(min-width: 1024px)').matches;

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
        if (av.tipo === 'finta') tocar('finta');
        if (av.tipo === 'errou') tocar('falha');
        if (av.tipo === 'vez') tocar('pergunta');
        if (av.tipo === 'rodada') tocar('selecionar');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('venceu');
        return;
      }
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        perdeuEm.current = performance.now();
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const j = jogo;
  const lances = j.sequencias[j.rodada]!;
  const seq = resposta(lances, j.rodada);
  const reverso = MODOS[j.rodada] === 'reverso';
  const lance = mostrando(j);
  const brutus = lance?.g ?? null;
  // cada golpe novo do Brutus pisca (até dois iguais seguidos ficam claros)
  const desdeLance = j.etapa === 'mostra' && j.mostrado > 0 ? j.t - (j.etapaT + (j.mostrado - 1) * intervalo(j.rodada)) : 9;
  // as casinhas não contam quantos golpes valem: na vez do Brutus, uma por golpe mostrado (fintas
  // também); na sua, as que você já acertou e a próxima
  const casas: { g: Golpe | null; feito: boolean }[] =
    j.etapa === 'mostra'
      ? lances.slice(0, j.mostrado).map(() => ({ g: null, feito: false }))
      : j.etapa === 'certo'
        ? seq.map((g) => ({ g, feito: true }))
        : [...j.resposta.map((g) => ({ g: g as Golpe | null, feito: true })), { g: null, feito: false }];
  const meu = j.avisos.filter((a) => a.tipo === 'acertou' && j.t - a.t < 0.35).pop()?.g ?? null;
  const errei = j.etapa === 'errou';
  const vez = j.etapa === 'vez';
  const apertar = (g: Golpe) => {
    desbloquear();
    toque.current = g;
  };

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            MEMÓRIA - RODADA {j.rodada + 1}/{j.sequencias.length}
          </p>
          <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
            {Array.from({ length: VIDAS }, (_, k) => (
              <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
                <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={errei && j.t - j.etapaT < 0.4 ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'venceu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden bg-black/35">
            {/* as placas da sequência (acendem com o que você acertou) e, embaixo, o estado em pixel */}
            <div className="pointer-events-none absolute left-1/2 top-[12%] flex -translate-x-1/2 flex-col items-center gap-1 border-[3px] border-[#6a5a48] bg-[#140e0a] px-2 py-1.5 sm:px-3 sm:py-2">
              <div className="flex items-center justify-center gap-1 sm:gap-2">
                {/* quem está jogando: o olho (olhe o Brutus) ou o resultado */}
                <span className="mr-1 flex w-6 items-center justify-center sm:w-9 lg:w-16" aria-label={errei ? 'Errou' : j.etapa === 'certo' ? 'Certo' : vez ? 'Sua vez' : 'Olhe o Brutus'}>
                  {errei ? (
                    <Icone nome="xis" className="w-[85%]" />
                  ) : j.etapa === 'certo' ? (
                    <Icone nome="check" className="w-full" />
                  ) : vez ? (
                    <Icone nome="mao" className="w-full" />
                  ) : (
                    <Icone nome="olho" className="w-full" />
                  )}
                </span>
                {reverso && <Icone nome="voltar" className="w-6 sm:w-9 lg:w-16" />}
                <div className={`flex items-center gap-1 sm:gap-2 ${reverso ? 'flex-row-reverse' : ''}`}>
                  {casas.map((c, k) => (
                    <span
                      key={k}
                      className="flex aspect-square w-7 items-center justify-center border-[3px] sm:w-10 lg:w-[4.5rem]"
                      style={{
                        borderColor: c.g ? COR[c.g] : j.etapa === 'mostra' ? '#f4e2b4' : '#8a7a62',
                        background: c.g ? `${COR[c.g]}66` : j.etapa === 'mostra' ? '#f4e2b433' : '#000',
                      }}
                    >
                      {c.g && c.feito && <Icone nome={c.g} className="w-[70%]" />}
                    </span>
                  ))}
                </div>
              </div>
              {/* o relógio do golpe: blocos que apagam (na sua vez) */}
              <div className="flex h-2 w-full gap-[2px] sm:h-2.5 lg:h-4" aria-hidden>
                {Array.from({ length: 12 }, (_, k) => {
                  const resta = vez ? 1 - relogio(j) : j.etapa === 'mostra' ? 1 : 0;
                  const acesa = k < Math.ceil(resta * 12);
                  return (
                    <span
                      key={k}
                      className="block h-full flex-1"
                      style={{
                        background: acesa ? (resta < 0.34 ? '#ff5a4a' : vez ? '#ffe08a' : '#4a3a2a') : '#2a2018',
                      }}
                    />
                  );
                })}
              </div>
            </div>
            {/* a rodada ao contrário: o aviso enquanto o Brutus mostra */}
            {reverso && j.etapa === 'mostra' && etapa === 'jogo' && (
              <div
                className="surgir pointer-events-none absolute right-[3%] top-[12%] z-[6] flex items-center gap-2 border-[3px] border-[#f2c14e] bg-[#140e0a] px-2 py-1.5"
                aria-label="Repita ao contrário"
              >
                <Icone nome="voltar" className="w-7 sm:w-10" />
                <span className="font-pixel text-[9px] text-[#f2c14e] sm:text-xs">AO CONTRÁRIO</span>
              </div>
            )}
            {/* a primeira rodada com fintas: o aviso de que o golpe cinza não vale */}
            {FINTAS[j.rodada]! > 0 && (j.rodada === 0 || FINTAS[j.rodada - 1] === 0) && j.etapa === 'mostra' && etapa === 'jogo' && (
              <div className="surgir pointer-events-none absolute right-[3%] top-[12%] z-[6] flex items-center gap-2 border-[3px] border-[#9a9aa8] bg-[#140e0a] px-2 py-1.5" aria-label="Golpe cinza é finta">
                <svg viewBox="0 0 9 9" className="w-7 sm:w-10" shapeRendering="crispEdges" aria-hidden>
                  <rect x={0} y={0} width={9} height={9} fill="#000" />
                  <rect x={1} y={1} width={7} height={7} fill={CINZA} />
                  {[0, 1, 2, 3, 4].map((d) => (
                    <g key={d}>
                      <rect x={2 + d} y={2 + d} width={1} height={1} fill="#e0282c" />
                      <rect x={6 - d} y={2 + d} width={1} height={1} fill="#e0282c" />
                    </g>
                  ))}
                </svg>
                <span className="font-pixel text-[9px] text-[#c8c8d4] sm:text-xs">FINTA</span>
              </div>
            )}
            {/* o Cassius e o Brutus, frente a frente, cada um com a sua espada de pau */}
            <div
              className="pointer-events-none absolute bottom-[3%] left-[2%] flex items-end justify-center"
              style={{
                top: 'max(30%, 8rem)',
                right: temToque ? (largo ? '17.5rem' : '11.5rem') : '2%',
              }}
            >
              <CenaPx vb="0 4 104 56" className="max-h-full max-w-full">
                <rect x="0" y="53" width="104" height="3" fill="#000" opacity="0.25" />
                <Golpeando
                  ax={23.5}
                  ay={37}
                  mx={31}
                  my={40}
                  g={meu}
                  tam={12}
                  raio={18}
                  corpo={
                    <g opacity={errei && Math.floor((j.t - j.etapaT) * 10) % 2 === 0 ? 0.45 : 1}>
                      <SpriteG grade={gladiadorSemArma('claude')} paleta={paletaDe('claude')} x={10} y={22} escala={0.6} />
                    </g>
                  }
                />
                <Golpeando
                  ax={69}
                  ay={37}
                  mx={59}
                  my={40}
                  g={brutus}
                  finta={!!lance?.finta}
                  tam={15}
                  raio={21}
                  repouso={-125}
                  corpo={<SpriteG grade={BRUTUS} paleta={PALETA_BRUTUS} x={56} y={20} />}
                />
                {lance && desdeLance < 0.12 && (
                  <g aria-hidden>
                    {[[52, 18], [74, 16], [50, 30], [76, 28], [63, 13]].map(([x, y]) => (
                      <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2" fill="#fff6c8" />
                    ))}
                  </g>
                )}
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
            {etapa === 'venceu' && <VitoriaTreino titulo="DE CABEÇA!" onFim={() => setEtapa('fim')} />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo={j.causa === 'demorou' ? 'DEVAGAR DEMAIS, LATA!' : 'ESQUECEU, LATA?'}
                desenho={j.causa === 'demorou' ? <Icone nome="relogio" className="w-20 sm:w-24 lg:w-36" /> : j.causa === 'finta' ? <DicaCores /> : j.causa === 'ordem' ? <DicaOrdem /> : <DicaLados />}
                linha={
                  j.causa === 'demorou'
                    ? 'RESPONDA ANTES DO RELÓGIO APAGAR'
                    : j.causa === 'finta'
                      ? 'O GOLPE CINZA É FINTA: NÃO REPITA'
                      : j.causa === 'ordem'
                        ? 'AO CONTRÁRIO: DO ÚLTIMO PARA O PRIMEIRO'
                        : 'CADA LADO TEM UMA COR E UM SOM'
                }
                onDeNovo={() => {
                  if (performance.now() - perdeuEm.current < 400) return;
                  const n = novoJogo();
                  jogoRef.current = n;
                  setJogo(n);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex justify-end">
          <div className="grid grid-cols-3 gap-1 lg:gap-2" style={{ touchAction: 'none' }}>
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
                    aria-disabled={!vez}
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      apertar(g);
                    }}
                    onContextMenu={(ev) => ev.preventDefault()}
                    className="controle-toque flex h-12 w-12 select-none items-center justify-center rounded-lg border-[3px] sm:h-14 sm:w-14 lg:h-20 lg:w-20"
                    style={{
                      borderColor: vez ? COR[g] : '#5a4a3a',
                      background: vez ? '#000000b0' : '#1a1410e0',
                      boxShadow: meu === g ? `0 0 0 3px ${COR[g]}` : undefined,
                    }}
                  >
                    <span style={{ opacity: vez ? 1 : 0.3 }}>
                      <Icone nome={g} className="w-6 lg:w-10" />
                    </span>
                  </button>
                ) : r === 1 && c === 1 ? (
                  // o meio do D-pad: o olho enquanto o Brutus mostra (espere), nada na sua vez
                  <span key="meio" className="flex items-center justify-center" aria-hidden>
                    {!vez && <Icone nome="olho" className="w-7 sm:w-8 lg:w-12" />}
                  </span>
                ) : (
                  <span key={`${r}${c}`} />
                ),
              ),
            )}
          </div>
        </div>
      )}
      {!temToque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Setas ou WASD</p>}
    </div>
  );
}
