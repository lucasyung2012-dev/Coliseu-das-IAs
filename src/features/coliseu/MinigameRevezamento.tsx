import { useEffect, useRef, useState } from 'react';
import Icone from '@/ui/pixel/Icones';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from './Cenas';
import { Retrato } from './Cenarios';
import { VEM_NO_REVEZAMENTO, OBSTACULOS, passoRevezamento, novoRevezamento, agirRevezamento, trocarRevezamento, type QuemRevezamento } from '@/game/historia/revezamento';

/**
 * O REVEZAMENTO DAS TRÊS TRANCAS (29/11/2026, docs/REVISAO-PARTE1.md, item 7: "um minigame novo que obrigue a
 * trocar de gladiador"). O túnel até a grade só tem lugar para UM na frente. Vem uma coisa de cada vez e cada uma
 * só um resolve: a PEDRA ROLANDO, o Cassius SEGURA com o escudo; o RATO DE ENGRENAGEM, o Octavius PRENDE na rede;
 * a SOMBRA (um buraco no escuro), o Helios ILUMINA. Troque ANTES de chegar (a troca demora um pouquinho).
 * Teclado: 1, 2 e 3 trocam; espaço (ou Enter) age. Toque: os três retratos e o botão de agir ficam DENTRO da cena.
 */
const COR: Record<QuemRevezamento, string> = { cassius: '#f08c50', octavius: '#4ef0dc', helios: '#5ab0ff' };
const ACAO: Record<QuemRevezamento, string> = { cassius: 'SEGURAR', octavius: 'PRENDER', helios: 'ILUMINAR' };
const ORDEM: QuemRevezamento[] = ['cassius', 'octavius', 'helios'];

export function MinigameRevezamento({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [fase, setFase] = useState<'antes' | 'jogo' | 'ok' | 'perdeu'>(antes?.length ? 'antes' : 'jogo');
  const [s, setS] = useState(novoRevezamento);
  const estado = useRef(s);
  estado.current = s;
  const vistos = useRef(0);

  // o relógio do jogo
  useEffect(() => {
    if (fase !== 'jogo') return;
    let ultimo = performance.now();
    let id = 0;
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      const novo = passoRevezamento(estado.current, dt);
      estado.current = novo;
      setS(novo);
      if (novo.fim === 'ok') {
        tocar('fanfarra');
        setFase('ok');
        return;
      }
      if (novo.fim === 'perdeu') {
        tocar('falha');
        setFase('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [fase]);

  // os sons do que aconteceu
  useEffect(() => {
    for (const ev of s.eventos) {
      if (ev.id <= vistos.current) continue;
      vistos.current = ev.id;
      tocar(ev.tipo === 'certo' ? 'espadas' : ev.tipo === 'troca' ? 'clique' : 'falha');
    }
  }, [s.eventos]);

  const agir = () => fase === 'jogo' && setS((x) => (estado.current = agirRevezamento(x)));
  const trocar = (q: QuemRevezamento) => fase === 'jogo' && setS((x) => (estado.current = trocarRevezamento(x, q)));

  // teclado: 1, 2, 3 trocam; espaço ou Enter age
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (fase !== 'jogo') return;
      const k = ['1', '2', '3'].indexOf(ev.key);
      if (k >= 0) trocar(ORDEM[k]!);
      else if (ev.key === ' ' || ev.key === 'Enter') {
        ev.preventDefault();
        agir();
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  const naFrente = s.trocandoAte > s.t ? null : s.frente;
  return (
    <div className="flex flex-col gap-2">
      <Palco lugar={lugar}>
        {/* o túnel: escuro dos lados, o chão de pedra, a ZONA na frente do gladiador */}
        <div className="absolute inset-0 z-[5]" style={{ background: 'linear-gradient(90deg, #000000cc, #00000033 30%, #00000033 70%, #000000ee)' }} aria-hidden />
        <div className="absolute inset-x-0 bottom-0 z-[5] h-[24%] bg-[#2a2420]" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3430 0 9%, #2a2420 9% 10%)' }} aria-hidden />
        <div className="zona-trio absolute bottom-[8%] z-[6] h-[16%] w-[14%] rounded-[50%] border-2" style={{ left: '22%', borderColor: naFrente ? COR[naFrente] : '#ffffff55', boxShadow: naFrente ? `0 0 14px ${COR[naFrente]}` : undefined }} aria-hidden />
        {/* quem está na frente (grande) e os outros dois atrás, esperando */}
        {ORDEM.map((q) => {
          const frente = q === s.frente;
          return (
            <div key={q} className="absolute z-[8] transition-all duration-300" style={{ left: frente ? '12%' : q === ORDEM.filter((x) => x !== s.frente)[0] ? '2%' : '6.5%', bottom: frente ? '10%' : '16%', width: frente ? '14%' : '9%', opacity: frente ? 1 : 0.55, filter: frente ? `drop-shadow(0 0 8px ${COR[q]})` : 'brightness(0.6)' }}>
              <div key={frente ? s.acertos : 0} className={frente && s.acertos ? 'pose-golpe' : 'respirar'}>
                <Retrato quem={q} />
              </div>
            </div>
          );
        })}
        {/* as coisas vindo pelo túnel, cada uma com a cor de quem resolve */}
        {s.vindo.map((o) => {
          const def = OBSTACULOS[o.tipo];
          const sombra = o.tipo === 'sombra';
          return (
            <div key={o.id} className="absolute z-[9]" style={{ left: `${o.x}%`, bottom: '10%', width: '9%', translate: '-50% 0' }}>
              <span className="absolute -top-[55%] left-1/2 block w-[60%] -translate-x-1/2 rounded-full border-2 bg-black/70 p-[6%]" style={{ borderColor: COR[def.quem] }}>
                <Icone nome={def.icone} className="w-full" />
              </span>
              {sombra ? (
                <span className="block aspect-[2/1] w-full rounded-[50%]" style={{ background: 'radial-gradient(ellipse, #000 40%, #1a0a2a 60%, transparent 72%)' }} />
              ) : (
                <span className={`block w-full ${o.tipo === 'pedra' ? '' : 'andar'}`} style={{ rotate: o.tipo === 'pedra' ? `${-o.x * 12}deg` : undefined }}>
                  <Icone nome={o.tipo === 'pedra' ? 'pedra' : 'engrenagem'} className="w-full" />
                </span>
              )}
            </div>
          );
        })}
        {/* o que acabou de acontecer */}
        {s.eventos
          .filter((ev) => s.t - ev.t < 0.6 && ev.tipo !== 'troca')
          .map((ev) => (
            <span key={`ev-${ev.id}`} className="tang absolute z-[12] font-pixel text-[9px] [text-shadow:1px_1px_0_#000] sm:text-sm" style={{ left: '30%', bottom: '42%', color: ev.tipo === 'certo' ? '#f2c14e' : '#ff5a5a' }}>
              {ev.texto}
            </span>
          ))}
        {/* o placar, dentro da cena */}
        <div className="absolute left-[2%] top-[3%] z-[12] flex items-center gap-2 rounded bg-black/60 px-2 py-1 font-pixel text-[7px] text-[#f2c14e] sm:text-[10px]">
          <span>AS TRÊS TRANCAS {Math.min(s.acertos, VEM_NO_REVEZAMENTO)}/{VEM_NO_REVEZAMENTO}</span>
          <span>
            {Array.from({ length: 3 }, (_, k) => (
              <span key={k} className={k < s.vidas ? '' : 'opacity-25'}>
                <Icone nome="coracao" className="inline-block w-[1.1em] align-middle" />
              </span>
            ))}
          </span>
        </div>
        {/* SEM BOTÕES EMBAIXO: os três retratos (trocar) e o AGIR ficam dentro da cena */}
        {fase === 'jogo' && (
          <>
            <div className="absolute right-[2%] top-[3%] z-[12] flex gap-[1%]" style={{ width: '30%' }}>
              {ORDEM.map((q, k) => (
                <button
                  key={q}
                  type="button"
                  onPointerDown={(ev) => {
                    ev.preventDefault();
                    trocar(q);
                  }}
                  className="pixel-box relative flex-1 p-[3%]"
                  style={{ borderColor: q === s.frente ? COR[q] : undefined, background: q === s.frente ? `${COR[q]}44` : '#00000088' }}
                  aria-label={`Trocar para ${q}`}
                >
                  <Retrato quem={q} />
                  <span className="absolute bottom-0 right-[4%] font-pixel text-[6px] text-white sm:text-[8px]">{k + 1}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onPointerDown={(ev) => {
                ev.preventDefault();
                agir();
              }}
              className="botao-seguir pixel-box absolute bottom-[4%] right-[3%] z-[12] px-3 py-2 font-pixel text-[9px] sm:text-xs"
              style={{ color: COR[s.frente] }}
            >
              {ACAO[s.frente]}!
            </button>
          </>
        )}
        {fase === 'antes' && antes && <Falas falas={antes} onFim={() => setFase('jogo')} />}
        {fase === 'perdeu' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/80 p-3 text-center">
            <p className="font-pixel text-sm text-[#ff5a5a] sm:text-base">O TÚNEL FECHOU</p>
            <p className="max-w-sm text-sm text-white/80">Olhe a cor em cima de cada coisa e troque ANTES de ela chegar: pedra é do Cassius, rato do Octavius, sombra do Helios.</p>
            <button
              type="button"
              autoFocus
              onClick={() => {
                setS(novoRevezamento());
                vistos.current = 0;
                setFase('jogo');
              }}
              className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent"
            >
              TENTAR DE NOVO
            </button>
          </div>
        )}
        {fase === 'ok' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}
