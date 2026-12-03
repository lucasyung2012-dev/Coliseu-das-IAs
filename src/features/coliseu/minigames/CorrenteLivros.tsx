import { useEffect, useMemo, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  ALCAPAO,
  COLUNAS,
  LARGURA,
  PRATELEIRAS,
  RAIO_BRASA,
  brasaAvisando,
  fogoNa,
  novoJogo,
  ourosSalvos,
  passo,
  queimaEm,
  tremendo,
  type Jogo,
  type TipoLivro,
} from '@/game/historia/minigames/livros';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * A CORRENTE DE LIVROS (refeito em 03/12/2026; era "esconder os livros").
 * Toque num livro: o Cassius corre a escada, pega e leva ao alçapão (no alto, à direita), onde a
 * Lívia recebe. O fogo sobe de baixo, cada coluna da estante num ritmo; a brasa mira o livro que
 * você vai buscar (o ponto pisca antes). Lógica em game/historia/minigames/livros.ts.
 */
const CORES = ['#a83a2a', '#3a6a9a', '#4a8a3a', '#7a3a8a', '#c8b890', '#2a6a6a'];
// posição na tela (em %): x de 0 a LARGURA, y de 0 (chão) a ALCAPAO.y
const ESQ = 7;
const DIR = 93;
const BAIXO = 11;
const ALTO = 84;
const px = (x: number) => ESQ + (x / LARGURA) * (DIR - ESQ);
const py = (y: number) => BAIXO + (y / ALCAPAO.y) * (ALTO - BAIXO);
const ALTURA_PRAT = (1 / ALCAPAO.y) * (ALTO - BAIXO);

/** A capa de um livro em pixels (de frente). */
function CapaLivro({ tipo, cor, queimado }: { tipo: TipoLivro; cor: string; queimado?: boolean }) {
  const w = tipo === 'tomo' ? 10 : 7;
  const h = tipo === 'tomo' ? 11 : 10;
  if (queimado)
    return (
      <svg viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className="block h-full w-full" aria-hidden>
        <rect x={0} y={3} width={w} height={h - 3} fill="#1a1414" />
        <rect x={1} y={5} width={2} height={1} fill="#3a2a2a" />
        <rect x={w - 3} y={7} width={2} height={1} fill="#3a2a2a" />
      </svg>
    );
  const ouro = tipo === 'ouro';
  const base = ouro ? '#ffd04a' : cor;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className="block h-full w-full" aria-hidden>
      <rect x={0} y={0} width={w} height={h} fill="#140c08" />
      <rect x={1} y={1} width={w - 2} height={h - 2} fill={base} />
      <rect x={1} y={1} width={1} height={h - 2} fill="#00000040" />
      <rect x={2} y={2} width={w - 4} height={1} fill="#ffffff50" />
      <rect x={2} y={h - 3} width={w - 4} height={1} fill="#00000040" />
      {ouro ? (
        <>
          <rect x={Math.floor(w / 2) - 1} y={4} width={2} height={2} fill="#c0283c" />
          <rect x={Math.floor(w / 2) - 1} y={3} width={2} height={1} fill="#fff6c0" />
        </>
      ) : (
        <rect x={2} y={4} width={w - 4} height={2} fill="#00000033" />
      )}
      {tipo === 'tomo' && <rect x={w - 2} y={1} width={1} height={h - 2} fill="#d8c8a0" />}
    </svg>
  );
}

/** O fogo de uma coluna: um bloco com a borda de cima em dentes de pixel, mexendo. */
function FogoColuna({ col, alto, t }: { col: number; alto: number; t: number }) {
  const dentes = 10;
  const esq = col === 0 ? 0 : px((col * LARGURA) / COLUNAS);
  const dir = col === COLUNAS - 1 ? 100 : px(((col + 1) * LARGURA) / COLUNAS);
  return (
    <div className="pointer-events-none absolute bottom-0" style={{ left: `${esq}%`, width: `${dir - esq}%`, height: `${alto}%` }}>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #ff5014 0 40%, #ff8a2a 40% 75%, #ffb03a 75%)', opacity: 0.88 }} />
      <svg viewBox={`0 0 ${dentes * 4} 6`} preserveAspectRatio="none" shapeRendering="crispEdges" className="absolute inset-x-0 bottom-full block h-[clamp(10px,4vh,26px)] w-full" aria-hidden>
        {Array.from({ length: dentes }, (_, k) => {
          const h = 2 + Math.round((Math.sin(t * 9 + k * 1.7 + col) + 1) * 1.8);
          return (
            <g key={k}>
              <rect x={k * 4} y={6 - h} width={3} height={h} fill="#ffb03a" />
              <rect x={k * 4 + 1} y={6 - Math.max(1, h - 2)} width={1} height={Math.max(1, h - 2)} fill="#ffe08a" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * A dica do "perdeu", desenhada: à esquerda, a estante com o fogo alto numa coluna e a mão no livro
 * de cima dela (bom); à direita, o Cassius no ponto que pisca com a brasa caindo (ruim).
 */
function DicaDesenhada() {
  const prat = (bottom: string) => <div className="absolute inset-x-0 h-[6%] bg-[#7a4a26]" style={{ bottom }} />;
  const livro = (left: string, bottom: string, cor: string) => <div className="absolute h-[18%] w-[12%]" style={{ left, bottom, background: cor, boxShadow: '0 0 0 2px #140c08' }} />;
  return (
    <div className="flex items-stretch gap-3" aria-label="Dica: salve primeiro o livro que o fogo alcança antes, e fique longe do ponto que pisca">
      <div className="pixel-box relative h-24 w-28 overflow-hidden bg-[#3a2416] sm:h-28 sm:w-32">
        {prat('22%')}
        {prat('52%')}
        {prat('82%')}
        {livro('12%', '28%', '#3a6a9a')}
        {livro('70%', '58%', '#ffd04a')}
        {livro('40%', '28%', '#a83a2a')}
        {livro('15%', '88%', '#4a8a3a')}
        <div className="absolute bottom-0 left-0 h-[18%] w-[34%] bg-[#ff5014]" />
        <div className="absolute bottom-0 left-[34%] h-[14%] w-[32%] bg-[#ff5014]" />
        <div className="absolute bottom-0 right-0 h-[50%] w-[34%] bg-[#ff5014]" />
        <div className="marchar absolute right-[10%] top-[26%] w-[24%]">
          <Icone nome="mao" className="w-full" />
        </div>
        <span className="absolute left-1 top-1 w-[22%]">
          <Icone nome="check" className="w-full" />
        </span>
      </div>
      <div className="pixel-box relative h-24 w-28 overflow-hidden bg-[#3a2416] sm:h-28 sm:w-32">
        {prat('22%')}
        <div className="piscar absolute left-[22%] h-[30%] w-[56%]" style={{ bottom: '28%', background: 'rgba(255,90,40,0.4)', boxShadow: 'inset 0 0 0 3px #ff6a3a' }} />
        <div className="absolute bottom-[28%] left-[34%] w-[32%]">
          <Retrato quem="cassius" />
        </div>
        <div className="absolute left-[38%] top-[6%] w-[24%]">
          <Icone nome="brasa" className="w-full" />
        </div>
        <span className="absolute right-1 top-1 w-[22%]">
          <Icone nome="xis" className="w-full" />
        </span>
      </div>
    </div>
  );
}

export function CorrenteLivros({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois?: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'ganhou' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const escolha = useRef<number | null>(null);
  const pausado = usePausado();
  const livros = jogo.estante.livros;
  /** O livro que a mão mostra no começo: o que o fogo alcança primeiro. */
  const dica = useMemo(() => [...livros].sort((a, b) => queimaEm(jogo.estante, a) - queimaEm(jogo.estante, b))[0]!, [jogo.estante]);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, escolha.current, dt);
      escolha.current = null;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'pegou') tocar('pagina');
        if (av.tipo === 'salvou') tocar('selecionar');
        if (av.tipo === 'queimou') tocar('falha');
        if (av.tipo === 'ai') tocar('dano');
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

  // a vitória: um instante para ver os livros salvos antes de seguir
  useEffect(() => {
    if (etapa !== 'ganhou') return;
    const id = window.setTimeout(() => (depois?.length ? setEtapa('fim') : onFim()), 1600);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const j = jogo;
  const e = j.estante;
  const aviso = brasaAvisando(j);
  const recente = (tipo: string, s: number) => j.avisos.find((a) => a.tipo === tipo && j.t - a.t < s);
  const brasaAgora = recente('brasa', 0.5);
  const ai = recente('ai', 0.6);
  const ouroPerdido = j.perdidos.some((id) => livros[id]!.tipo === 'ouro');
  const carregando = j.carregando !== null ? livros[j.carregando]! : null;
  const andando = j.alvo !== null || j.carregando !== null;
  const motivo = j.vidas <= 0 ? 'A BRASA PEGOU!' : ouroPerdido ? 'UM DOURADO QUEIMOU!' : 'QUEIMOU LIVRO DEMAIS!';
  const naTela = etapa === 'jogo' || etapa === 'perdeu' || etapa === 'ganhou';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="font-pixel text-[9px] text-[#ffb84a] sm:text-[10px]">
          SALVOS {j.salvos.length}/{e.meta}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Livros dourados salvos: ${ourosSalvos(j)} de 3`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={`inline-block h-4 w-3 ${k < ourosSalvos(j) ? '' : 'opacity-30 grayscale'}`}>
              <CapaLivro tipo="ouro" cor="" />
            </span>
          ))}
        </span>
        <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de 3`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={ai ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {naTela && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: '#1c1210' }}>
            {/* a estante: fundo de madeira, as três colunas e as prateleiras */}
            <div className="absolute" style={{ left: `${ESQ - 2}%`, right: `${100 - DIR - 2}%`, bottom: `${BAIXO}%`, top: `${100 - py(PRATELEIRAS)}%`, background: '#3a2416', boxShadow: 'inset 0 0 0 3px #22140c' }} />
            {[1, 2].map((k) => (
              <div key={k} className="absolute w-[1.2%] bg-[#5a3418]" style={{ left: `${px((k * LARGURA) / COLUNAS) - 0.6}%`, bottom: `${BAIXO}%`, top: `${100 - py(PRATELEIRAS)}%`, boxShadow: '2px 0 0 #22140c' }} />
            ))}
            {Array.from({ length: PRATELEIRAS }, (_, r) => (
              <div key={r} className="absolute" style={{ left: `${ESQ - 2}%`, right: `${100 - DIR - 2}%`, bottom: `${py(r) - 1}%`, height: '2%', background: '#7a4a26', boxShadow: '0 2px 0 #22140c' }} />
            ))}
            {/* a brasa que vai cair: o ponto pisca antes */}
            {aviso && (
              <div
                className="piscar absolute -translate-x-1/2"
                style={{ left: `${px(aviso.c)}%`, bottom: `${py(aviso.r)}%`, width: `${((RAIO_BRASA * 2) / LARGURA) * (DIR - ESQ)}%`, height: `${ALTURA_PRAT}%`, background: 'rgba(255,90,40,0.35)', boxShadow: 'inset 0 0 0 3px #ff6a3a' }}
              >
                <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-full">
                  <Icone nome="brasa" className="w-6 sm:w-8" />
                </span>
              </div>
            )}
            {brasaAgora && brasaAgora.r !== undefined && (
              <div className="pointer-events-none absolute flex -translate-x-1/2 justify-center gap-1" style={{ left: `${px(brasaAgora.c ?? 0)}%`, bottom: `${py(brasaAgora.r) + 1}%` }}>
                {[0, 1, 2].map((k) => (
                  <Icone key={k} nome="brasa" className="w-6 sm:w-8" />
                ))}
              </div>
            )}
            {/* a escada de correr (anda com o Cassius) */}
            <div className="absolute" style={{ left: `${px(j.x)}%`, bottom: `${BAIXO}%`, top: `${100 - ALTO}%`, width: '4.5%', transform: 'translateX(-50%)', borderLeft: '4px solid #a8743a', borderRight: '4px solid #a8743a', backgroundImage: 'repeating-linear-gradient(to top, transparent 0 9%, #a8743a 9% 12%)' }} />
            {/* os livros (o botão é largo: o dedo acerta fácil) */}
            {livros.map((l) => {
              const salvo = j.salvos.includes(l.id);
              const perdido = j.perdidos.includes(l.id);
              const levado = j.carregando === l.id;
              if (salvo || levado) return null;
              const treme = !perdido && tremendo(e, l, j.t);
              const alvo = j.alvo === l.id;
              const cor = CORES[l.id % CORES.length]!;
              return (
                <button
                  key={l.id}
                  type="button"
                  disabled={perdido || etapa !== 'jogo'}
                  aria-label={`${l.tipo === 'ouro' ? 'Livro dourado' : l.tipo === 'tomo' ? 'Tomo pesado' : 'Livro'} na prateleira ${l.r + 1}`}
                  onPointerDown={(ev) => {
                    ev.preventDefault();
                    desbloquear();
                    escolha.current = l.id;
                  }}
                  onClick={() => (escolha.current = l.id)}
                  className="absolute flex -translate-x-1/2 items-end justify-center"
                  style={{ left: `${px(l.c)}%`, bottom: `${py(l.r) + 0.5}%`, width: '15%', height: `${ALTURA_PRAT * 0.98}%`, touchAction: 'none' }}
                >
                  <span
                    className={`relative block ${treme ? 'lutando' : ''}`}
                    style={{ height: l.tipo === 'tomo' ? '86%' : '78%', aspectRatio: l.tipo === 'tomo' ? '10 / 11' : '7 / 10', outline: alvo ? '3px solid #ffffff' : undefined, outlineOffset: 1 }}
                  >
                    <CapaLivro tipo={l.tipo} cor={cor} queimado={perdido} />
                    {l.tipo === 'ouro' && !perdido && (
                      <>
                        <span className="brilho-x absolute -left-[22%] top-[8%] block h-[12%] w-[16%] bg-[#fff6c0]" />
                        <span className="brilho-x absolute -right-[22%] top-[50%] block h-[12%] w-[16%] bg-[#fff6c0]" style={{ animationDelay: '0.8s' }} />
                      </>
                    )}
                  </span>
                </button>
              );
            })}
            {/* o fogo subindo, cada coluna no seu ritmo */}
            {Array.from({ length: COLUNAS }, (_, col) => (
              <FogoColuna key={col} col={col} t={j.t} alto={Math.max(BAIXO * 0.45, py(Math.max(0, fogoNa(e, col, j.t))) - ALTURA_PRAT * 0.5)} />
            ))}
            {/* o alçapão (no alto, à direita) e a Lívia */}
            <div className="absolute -translate-x-1/2" style={{ left: `${px(ALCAPAO.x)}%`, top: 0, width: '13%', height: `${100 - ALTO + 3}%`, background: '#0c0806', boxShadow: 'inset 0 -4px 0 #a8743a' }} />
            <div className="absolute -translate-x-1/2" style={{ left: `${px(ALCAPAO.x) - 11}%`, top: `${100 - ALTO - 12}%`, width: '5.5%', minWidth: '1.8rem' }} aria-hidden>
              <div className={etapa === 'ganhou' ? 'pulos-vitoria' : ''}>
                <Retrato quem="livia" espelhar />
              </div>
            </div>
            {/* o Cassius na escada */}
            <div className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${px(j.x)}%`, bottom: `${py(j.y) - ALTURA_PRAT * 0.5}%`, width: '6%', minWidth: '2.1rem' }} aria-hidden>
              <div className={andando ? 'marchar' : ''}>
                <Retrato quem="cassius" />
              </div>
              {carregando && (
                <span className="absolute left-1/2 top-[-22%] block -translate-x-1/2" style={{ width: carregando.tipo === 'tomo' ? '62%' : '46%', aspectRatio: carregando.tipo === 'tomo' ? '10 / 11' : '7 / 10' }}>
                  <CapaLivro tipo={carregando.tipo} cor={CORES[carregando.id % CORES.length]!} />
                </span>
              )}
            </div>
            {/* a dica do começo, sem texto: a mão toca no livro que o fogo alcança primeiro */}
            {etapa === 'jogo' && j.salvos.length === 0 && j.carregando === null && j.alvo === null && (
              <div className="pointer-events-none absolute z-[6] -translate-x-1/2" style={{ left: `${px(dica.c) + 3}%`, bottom: `${py(dica.r) - ALTURA_PRAT * 0.3}%`, width: '5%', minWidth: '1.8rem' }} aria-hidden>
                <div className="marchar">
                  <Icone nome="mao" className="w-full" />
                </div>
              </div>
            )}
            {etapa === 'ganhou' && (
              <div className="pointer-events-none absolute left-1/2 top-[max(20%,3.6rem)] z-[30] flex -translate-x-1/2 flex-col items-center gap-2 rounded bg-black/80 px-5 py-3">
                <span className="flex gap-2">
                  {[0, 1, 2].map((k) => (
                    <span key={k} className="pulos-vitoria block h-8 w-6" style={{ animationDelay: `${k * 0.12}s` }}>
                      <CapaLivro tipo="ouro" cor="" />
                    </span>
                  ))}
                </span>
                <span className="font-pixel text-sm text-[#ffd04a]">SALVOS!</span>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#120a06] p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a]">{motivo}</p>
                <DicaDesenhada />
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
        {etapa === 'fim' && depois && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}

