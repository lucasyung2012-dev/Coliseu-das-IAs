import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IAS, PERSONAGENS, type IaId } from '@/game/personagens';
import { useProgresso } from '@/game/progresso';
import { CARTAS } from '@/game/duelo/motor';
import { cartasDaEscolha, ESCOLHAS_BARALHO, lerPlacar, nomeDaEscolha, PLACAR_VAZIO, salvarPlacar, somarResultado, type EscolhaBaralho, type Placar2J } from '@/game/duelo/doisJogadores';
import { GladiadorPixel } from '@/ui/pixel/Personagens';
import { paletaTropa } from '@/ui/pixel/tropas';
import { desbloquear, tocar } from '@/ui/som';
import { Arte } from './CartaVisual';
import PartidaDuelo from './PartidaDuelo';

interface Jogador {
  ia: IaId;
  baralho: EscolhaBaralho;
}

function paletaDe(ia: IaId) {
  const [r, g, b] = PERSONAGENS[ia].cor.split(' ').map(Number) as [number, number, number];
  return paletaTropa(`rgb(${r} ${g} ${b})`, `rgb(${Math.round(r * 0.55)} ${Math.round(g * 0.55)} ${Math.round(b * 0.55)})`);
}

/**
 * Duelo de 2 jogadores no mesmo aparelho (pedido do Lucas). Os DOIS escolhem o herói e o baralho do
 * mesmo jeito (20/12/2026: antes o Jogador 2 ficava com um baralho fixo). Partida amistosa: não vale
 * troféus nem entra no histórico, mas tem um placar da sessão entre os dois.
 */
export default function DoisJogadores() {
  const p = useProgresso();
  const outraIa = (ia: IaId) => IAS.find((x) => x !== ia)!;
  const [j1, setJ1] = useState<Jogador>(() => ({ ia: p.iaAtual, baralho: 'salvo' }));
  const [j2, setJ2] = useState<Jogador>(() => ({ ia: outraIa(p.iaAtual), baralho: 'salvo' }));
  const [jogando, setJogando] = useState(false);
  const [rodada, setRodada] = useState(0);
  const [placar, setPlacar] = useState<Placar2J>(() => lerPlacar());

  const mudarPlacar = (novo: Placar2J) => {
    setPlacar(novo);
    salvarPlacar(novo);
  };
  /** Trocar o herói de um: se ficar igual ao do outro, o outro troca (cada um com a sua cor). */
  const escolherIa = (quem: 1 | 2, ia: IaId) => {
    tocar('selecionar');
    const [eu, setEu, outro, setOutro] = quem === 1 ? ([j1, setJ1, j2, setJ2] as const) : ([j2, setJ2, j1, setJ1] as const);
    if (outro.ia === ia) setOutro({ ...outro, ia: eu.ia });
    setEu({ ...eu, ia });
  };

  const placarTexto = (
    <p className="font-pixel text-[10px] sm:text-xs" aria-label={`Placar: Jogador 1 ${placar.j1}, Jogador 2 ${placar.j2}`}>
      <span style={{ color: `rgb(${PERSONAGENS[j1.ia].cor})` }}>J1 {placar.j1}</span>
      <span className="text-muted"> × </span>
      <span style={{ color: `rgb(${PERSONAGENS[j2.ia].cor})` }}>{placar.j2} J2</span>
      {placar.empates > 0 && <span className="text-muted"> · {placar.empates} EMPATE{placar.empates > 1 ? 'S' : ''}</span>}
    </p>
  );

  const painel = (quem: 1 | 2, j: Jogador, setJ: (j: Jogador) => void) => {
    const cor = `rgb(${PERSONAGENS[j.ia].cor})`;
    const cartas = cartasDaEscolha(j.baralho, p.baralhoDuelo, p.iaAtual);
    const paleta = paletaDe(j.ia);
    return (
      <section aria-label={`Jogador ${quem}`} className="pixel-box flex min-w-0 flex-col gap-3 p-3 sm:p-4" style={{ boxShadow: `0 0 0 3px ${cor}` }}>
        <p className="font-pixel text-xs sm:text-sm" style={{ color: cor }}>
          JOGADOR {quem}
        </p>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={`Herói do Jogador ${quem}`}>
          {IAS.map((id) => {
            const marcado = j.ia === id;
            const c = `rgb(${PERSONAGENS[id].cor})`;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={marcado}
                onClick={() => {
                  desbloquear();
                  escolherIa(quem, id);
                }}
                aria-label={`Jogador ${quem} com ${PERSONAGENS[id].gladiador}`}
                className={`pixel-box pixel-hover flex flex-col items-center gap-1 p-2 ${marcado ? '' : 'opacity-60'}`}
                style={{ boxShadow: marcado ? `0 0 0 3px ${c}, 0 0 16px -4px ${c}` : `0 0 0 1px ${c}` }}
              >
                <span className="w-10 sm:w-12">
                  <GladiadorPixel ia={id} espelhar={quem === 2} />
                </span>
                <span className="font-pixel text-[9px] sm:text-[10px]" style={{ color: c }}>
                  {PERSONAGENS[id].gladiador.toUpperCase()}
                </span>
              </button>
            );
          })}
        </div>
        <p className="font-pixel text-[9px] text-muted sm:text-[10px]">BARALHO</p>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Baralho do Jogador ${quem}`}>
          {ESCOLHAS_BARALHO.map((b) => (
            <button
              key={b}
              type="button"
              role="radio"
              aria-checked={j.baralho === b}
              onClick={() => {
                tocar('clique');
                setJ({ ...j, baralho: b });
              }}
              className={`px-2 py-1.5 font-pixel text-[9px] sm:text-[10px] ${j.baralho === b ? 'text-black' : 'pixel-box pixel-hover text-muted'}`}
              style={j.baralho === b ? { background: cor } : undefined}
            >
              {nomeDaEscolha(b).toUpperCase()}
            </button>
          ))}
        </div>
        <ul className="grid grid-cols-8 gap-1" aria-label={`Cartas do Jogador ${quem}`}>
          {cartas.map((c) => (
            <li key={c} className="flex flex-col items-center" title={`${CARTAS[c].nome}: ${CARTAS[c].dica}`}>
              <Arte tipo={c} paleta={paleta} pequena />
            </li>
          ))}
        </ul>
      </section>
    );
  };

  return (
    <main data-area="arcade" className="fundo-arcade relative min-h-screen text-fg">
      <div className="crt-overlay" />
      <div className={`relative mx-auto flex ${jogando ? 'pagina-duelo-jogo max-w-[1600px]' : 'max-w-4xl'} flex-col gap-4 px-4 pb-10 pt-4 sm:px-8 sm:pt-6`}>
        <div className="flex items-center justify-between gap-3">
          {jogando ? (
            <button type="button" onClick={() => setJogando(false)} className="font-pixel text-[10px] text-muted hover:text-accent">
              ◀ TROCAR HERÓIS
            </button>
          ) : (
            <Link to="/arena/duelo" onClick={() => tocar('clique')} className="font-pixel text-[10px] text-muted hover:text-accent">
              ◀ SALA DO DUELO
            </Link>
          )}
          {placarTexto}
        </div>

        {jogando ? (
          <PartidaDuelo
            key={rodada}
            ia={j1.ia}
            rival={j2.ia}
            doisJogadores
            baralhos2j={{
              eu: cartasDaEscolha(j1.baralho, p.baralhoDuelo, p.iaAtual),
              rival: cartasDaEscolha(j2.baralho, p.baralhoDuelo, p.iaAtual),
              nomeEu: nomeDaEscolha(j1.baralho),
              nomeRival: nomeDaEscolha(j2.baralho),
            }}
            onFim={(v) =>
              setPlacar((antes) => {
                const novo = somarResultado(antes, v);
                salvarPlacar(novo);
                return novo;
              })
            }
            onDeNovo={() => setRodada((r) => r + 1)}
            onSair={() => setJogando(false)}
            rotuloSair="TROCAR HERÓIS"
          />
        ) : (
          <>
            <header className="text-center">
              <h1 className="neon font-pixel text-lg text-accent sm:text-2xl">👥 DUELO DE 2 JOGADORES</h1>
              <p className="mt-2 text-sm text-muted">Deitem o aparelho na mesa, um de cada lado. Cada um escolhe o herói e o baralho.</p>
            </header>
            <div className="grid gap-4 md:grid-cols-2">
              {painel(1, j1, setJ1)}
              {painel(2, j2, setJ2)}
            </div>
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  desbloquear();
                  tocar('start');
                  setRodada((r) => r + 1);
                  setJogando(true);
                }}
                className="pixel-box pixel-hover px-8 py-3 font-pixel text-sm text-accent sm:text-base"
                style={{ boxShadow: '0 0 0 3px #f2c14e, 0 0 24px -6px #f2c14e' }}
              >
                ▶ COMEÇAR
              </button>
              {(placar.j1 > 0 || placar.j2 > 0 || placar.empates > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    tocar('clique');
                    mudarPlacar({ ...PLACAR_VAZIO });
                  }}
                  className="font-pixel text-[9px] text-muted hover:text-accent"
                >
                  ↺ ZERAR PLACAR
                </button>
              )}
              <p className="text-center text-xs text-muted">Amistoso: não vale troféus. No teclado: Jogador 1 usa 1 a 4 e G; Jogador 2 usa 7, 8, 9, 0 e H.</p>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
