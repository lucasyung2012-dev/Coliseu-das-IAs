import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ALCAPAO, LARGURA, LIVROS, META, PRATELEIRAS, RAIO_BRASA, brasaAvisando, fogo, novoJogo, ourosSalvos, passo, tremendo, type Jogo } from '@/game/historia/minigames/livros';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * A CORRENTE DE LIVROS (refeito em 03/12/2026; era "esconder os livros").
 * Toque num livro: o Cassius corre a escada, pega e leva ao alçapão, onde a Lívia recebe.
 * O fogo sobe de baixo; brasas pulam numa prateleira que pisca antes.
 * Lógica em game/historia/minigames/livros.ts.
 */
const CORES = ['#a83a2a', '#3a6a9a', '#4a8a3a', '#7a3a8a', '#d8c8a0', '#2a6a6a'];
// posição na tela (em %): x de 0 a LARGURA, y de 0 (chão) a ALCAPAO.y
const ESQ = 9;
const DIR = 91;
const BAIXO = 12;
const ALTO = 80;
const px = (x: number) => ESQ + (x / LARGURA) * (DIR - ESQ);
const py = (y: number) => BAIXO + (y / ALCAPAO.y) * (ALTO - BAIXO);
const ALTURA_PRAT = (1 / ALCAPAO.y) * (ALTO - BAIXO);
/** O livro que a mão mostra no começo: o dourado mais baixo. */
const DICA = LIVROS.filter((l) => l.tipo === 'ouro').sort((a, b) => a.r - b.r)[0]!;

/**
 * A dica do "perdeu", desenhada: à esquerda, a estante com o fogo embaixo e a mão no livro de baixo
 * (bom); à direita, o Cassius no ponto que pisca com a brasa caindo (ruim).
 */
function DicaDesenhada() {
  const prat = (bottom: string) => <div className="absolute inset-x-0 h-[6%] bg-[#7a4a26]" style={{ bottom }} />;
  const livro = (left: string, bottom: string, cor: string) => <div className="absolute h-[18%] w-[12%] rounded-sm" style={{ left, bottom, background: cor, boxShadow: '0 0 0 1px #140c08' }} />;
  return (
    <div className="flex items-stretch gap-3" aria-label="Dica: salve primeiro os livros de baixo, e fique longe do ponto que pisca">
      <div className="pixel-box relative h-24 w-28 overflow-hidden bg-[#3a2416] sm:h-28 sm:w-32">
        {prat('22%')}
        {prat('52%')}
        {prat('82%')}
        {livro('18%', '28%', '#ffd04a')}
        {livro('55%', '28%', '#3a6a9a')}
        {livro('30%', '58%', '#a83a2a')}
        {livro('62%', '88%', '#4a8a3a')}
        <div className="absolute inset-x-0 bottom-0 h-[22%]" style={{ background: 'linear-gradient(to top, #ff5014, #ffb03a)' }} />
        <div className="marchar absolute left-[22%] top-[60%] w-[26%]">
          <Icone nome="mao" className="w-full" />
        </div>
        <span className="absolute right-1 top-1 w-[22%]">
          <Icone nome="check" className="w-full" />
        </span>
      </div>
      <div className="pixel-box relative h-24 w-28 overflow-hidden bg-[#3a2416] sm:h-28 sm:w-32">
        {prat('22%')}
        <div className="piscar-suave absolute left-[25%] h-[30%] w-[50%] rounded-full" style={{ bottom: '28%', background: 'rgba(255,90,40,0.5)', boxShadow: '0 0 0 2px #ff6a3a' }} />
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
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const escolha = useRef<number | null>(null);
  const pausado = usePausado();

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
        if (depois?.length) setEtapa('fim');
        else onFim();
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
  }, [etapa, pausado, depois, onFim]);

  const j = jogo;
  const nivelFogo = fogo(j.t);
  const aviso = brasaAvisando(j);
  const recente = (tipo: string, s: number) => j.avisos.find((a) => a.tipo === tipo && j.t - a.t < s);
  const brasaAgora = recente('brasa', 0.5);
  const ai = recente('ai', 0.6);
  const ouroPerdido = j.perdidos.some((id) => LIVROS[id]!.tipo === 'ouro');
  const carregando = j.carregando !== null ? LIVROS[j.carregando]! : null;
  const andando = j.alvo !== null || j.carregando !== null;
  const motivo = j.vidas <= 0 ? 'AS BRASAS PEGARAM O CASSIUS.' : ouroPerdido ? 'UM LIVRO DOURADO QUEIMOU.' : 'QUEIMARAM LIVROS DEMAIS.';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="font-pixel text-[9px] text-[#ffb84a] sm:text-[10px]">
          SALVOS {j.salvos.length}/{META}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Livros dourados salvos: ${ourosSalvos(j)} de 3`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={k < ourosSalvos(j) ? '' : 'opacity-25 grayscale'}>
              <Icone nome="livro" className="inline-block w-3.5 align-middle" />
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
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: '#1c1210' }}>
            {/* a estante: fundo de madeira e as prateleiras */}
            <div className="absolute" style={{ left: `${ESQ - 3}%`, right: `${100 - DIR - 3}%`, bottom: `${BAIXO}%`, top: `${100 - py(PRATELEIRAS)}%`, background: '#3a2416', boxShadow: 'inset 0 0 0 3px #22140c' }} />
            {Array.from({ length: PRATELEIRAS }, (_, r) => (
              <div key={r} className="absolute" style={{ left: `${ESQ - 3}%`, right: `${100 - DIR - 3}%`, bottom: `${py(r) - 1}%`, height: '2%', background: '#7a4a26', boxShadow: '0 2px 0 #22140c' }} />
            ))}
            {/* a brasa que vai cair: o ponto pisca antes */}
            {aviso && (
              <div className="piscar-suave absolute -translate-x-1/2 rounded-full" style={{ left: `${px(aviso.c)}%`, bottom: `${py(aviso.r)}%`, width: `${((RAIO_BRASA * 2) / LARGURA) * (DIR - ESQ)}%`, height: `${ALTURA_PRAT}%`, background: 'radial-gradient(rgba(255,90,40,0.55), rgba(255,90,40,0.1))', boxShadow: '0 0 0 2px #ff6a3a' }}>
                <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-full">
                  <Icone nome="brasa" className="w-5 sm:w-7" />
                </span>
              </div>
            )}
            {brasaAgora && brasaAgora.r !== undefined && (
              <div className="pointer-events-none absolute flex -translate-x-1/2 justify-center gap-1" style={{ left: `${px(brasaAgora.c ?? 0)}%`, bottom: `${py(brasaAgora.r) + 1}%` }}>
                {[0, 1, 2].map((k) => (
                  <Icone key={k} nome="brasa" className="w-5 sm:w-8" />
                ))}
              </div>
            )}
            {/* a escada de correr (anda com o Cassius) */}
            <div className="absolute" style={{ left: `${px(j.x)}%`, bottom: `${BAIXO}%`, top: `${100 - ALTO}%`, width: '5%', transform: 'translateX(-50%)', borderLeft: '3px solid #a8743a', borderRight: '3px solid #a8743a', backgroundImage: 'repeating-linear-gradient(to top, transparent 0 9%, #a8743a 9% 11%)' }} />
            {/* os livros */}
            {LIVROS.map((l) => {
              const salvo = j.salvos.includes(l.id);
              const perdido = j.perdidos.includes(l.id);
              const levado = j.carregando === l.id;
              if (salvo || levado) return null;
              const treme = !perdido && tremendo(l.r, j.t);
              const alvo = j.alvo === l.id;
              const larg = l.tipo === 'tomo' ? 6.5 : 4;
              const alt = l.tipo === 'tomo' ? 0.78 : 0.62;
              const cor = l.tipo === 'ouro' ? '#ffd04a' : CORES[l.id % CORES.length]!;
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
                  style={{ left: `${px(l.c)}%`, bottom: `${py(l.r) + 0.5}%`, width: '11%', height: `${ALTURA_PRAT * 0.95}%`, touchAction: 'none' }}
                >
                  <span
                    className={`relative block rounded-sm ${treme ? 'lutando' : ''}`}
                    style={{
                      width: `${(larg / 11) * 100}%`,
                      height: `${alt * 100}%`,
                      minWidth: l.tipo === 'tomo' ? '1.4rem' : '0.9rem',
                      background: perdido ? '#1a1414' : cor,
                      boxShadow: perdido ? 'inset 0 0 0 2px #3a2a2a' : `inset -3px 0 0 rgba(0,0,0,0.3), inset 0 3px 0 rgba(255,255,255,0.15), 0 0 0 ${alvo ? 2 : 1}px ${alvo ? '#fff' : '#140c08'}`,
                      filter: l.tipo === 'ouro' && !perdido ? 'drop-shadow(0 0 4px #ffd04a)' : undefined,
                    }}
                  >
                    {!perdido && <span className="absolute inset-x-[20%] top-[22%] h-[8%] bg-black/25" />}
                    {!perdido && <span className="absolute inset-x-[20%] bottom-[22%] h-[8%] bg-black/25" />}
                    {l.tipo === 'ouro' && !perdido && <span className="brilho-x absolute inset-x-[30%] top-[40%] h-[14%] bg-white/80" />}
                  </span>
                </button>
              );
            })}
            {/* o fogo subindo */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0" style={{ height: `${Math.max(BAIXO * 0.6, py(nivelFogo))}%`, background: 'linear-gradient(to top, rgba(255,80,20,0.9), rgba(255,130,40,0.6) 75%, rgba(255,190,80,0.35))' }}>
              <svg viewBox="0 0 120 12" preserveAspectRatio="none" className="tocha absolute inset-x-0 bottom-full h-[5vh] min-h-4 w-full">
                <path d={`M0 12 ${Array.from({ length: 12 }, (_, k) => `L${k * 10 + 5} ${k % 3 === 1 ? 0 : 4} L${k * 10 + 10} 12`).join(' ')} Z`} fill="#ff7a2a" opacity="0.9" />
                <path d={`M0 12 ${Array.from({ length: 12 }, (_, k) => `L${k * 10 + 5} ${k % 2 ? 6 : 8} L${k * 10 + 10} 12`).join(' ')} Z`} fill="#ffd04a" />
              </svg>
            </div>
            {/* o alçapão e a Lívia */}
            <div className="absolute -translate-x-1/2" style={{ left: `${px(ALCAPAO.x)}%`, top: 0, width: '16%', height: `${100 - ALTO + 3}%`, background: '#0c0806', boxShadow: 'inset 0 -3px 0 #a8743a' }} />
            <div className="absolute -translate-x-1/2" style={{ left: `${px(ALCAPAO.x) + 10}%`, top: `${100 - ALTO - 12}%`, width: '6%', minWidth: '1.8rem' }} aria-hidden>
              <Retrato quem="livia" />
            </div>
            {/* o Cassius na escada */}
            <div className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${px(j.x)}%`, bottom: `${py(j.y) - ALTURA_PRAT * 0.5}%`, width: '6%', minWidth: '1.9rem' }} aria-hidden>
              <div className={andando ? 'marchar' : ''}>
                <Retrato quem="cassius" />
              </div>
              {carregando && (
                <span
                  className="absolute left-1/2 top-[-12%] block -translate-x-1/2 rounded-sm"
                  style={{ width: carregando.tipo === 'tomo' ? '70%' : '42%', height: '30%', background: carregando.tipo === 'ouro' ? '#ffd04a' : CORES[carregando.id % CORES.length], boxShadow: '0 0 0 1px #140c08' }}
                />
              )}
            </div>
            {/* a dica do começo, sem texto: a mão toca no livro dourado de baixo */}
            {etapa === 'jogo' && j.salvos.length === 0 && j.carregando === null && j.alvo === null && (
              <div className="pointer-events-none absolute z-[6] -translate-x-1/2" style={{ left: `${px(DICA.c) + 2}%`, bottom: `${py(DICA.r) - ALTURA_PRAT * 0.4}%`, width: '5%', minWidth: '1.6rem' }} aria-hidden>
                <div className="marchar">
                  <Icone nome="mao" className="w-full" />
                </div>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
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
