import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PERSONAGENS } from '@/game/personagens';
import { escolherBaralho, useProgresso } from '@/game/progresso';
import { baralhoInicial, CARTAS, ESTILO_PREFERIDO, ESTILOS, PAPEIS, TAMANHO_BARALHO, TODAS_AS_CARTAS, validarBaralho, type Papel, type TipoCarta } from '@/game/duelo/motor';
import GladiadorEnfeitado from '@/ui/pixel/GladiadorEnfeitado';
import { paletaTropa } from '@/ui/pixel/tropas';
import { desbloquear, tocar } from '@/ui/som';
import { CartaVisual } from './CartaVisual';

const OURO = '#f2c14e';
type Ordem = 'classe' | 'folego';

/** As cores do baralho são as da IA que você está usando. */
function coresDe(cor: string) {
  const [r, g, b] = cor.split(' ').map(Number) as [number, number, number];
  const forte = `rgb(${r} ${g} ${b})`;
  return { forte, paleta: paletaTropa(forte, `rgb(${Math.round(r * 0.55)} ${Math.round(g * 0.55)} ${Math.round(b * 0.55)})`) };
}

/**
 * Sala do Duelo (pedido do Lucas): à esquerda, grande, o seu baralho (organizado
 * por classe ou por fôlego); à direita, JOGAR (contra a IA) e 2 JOGADORES.
 * O baralho se salva sozinho quando tem as 8 cartas e vale para os próximos duelos.
 */
export default function SalaDoDuelo() {
  const p = useProgresso();
  const navegar = useNavigate();
  const ia = PERSONAGENS[p.iaAtual];
  const { forte, paleta } = coresDe(ia.cor);
  const inicial = baralhoInicial(p.iaAtual);
  const estilo = ESTILOS[ESTILO_PREFERIDO[p.iaAtual]].nome;
  const salvo = validarBaralho(p.baralhoDuelo, inicial);
  const [escolhidas, setEscolhidas] = useState<TipoCarta[]>(salvo);
  const [ordem, setOrdem] = useState<Ordem>('classe');
  const [mensagem, setMensagem] = useState('');
  const completo = escolhidas.length === TAMANHO_BARALHO;
  const media = escolhidas.length ? escolhidas.reduce((t, c) => t + CARTAS[c].custo, 0) / escolhidas.length : 0;

  // Salva sozinho quando o baralho fica completo e diferente do salvo.
  useEffect(() => {
    if (completo && escolhidas.join() !== salvo.join()) {
      escolherBaralho(escolhidas);
      setMensagem('✔ Baralho salvo!');
    }
  }, [escolhidas]);

  /** Tirar do baralho: só tocando na carta lá em cima, em "Seu baralho". */
  const tirar = (c: TipoCarta) => {
    desbloquear();
    setMensagem('');
    tocar('clique');
    setEscolhidas((l) => l.filter((x) => x !== c));
  };
  /** Na coleção: põe no baralho. Se já está, não tira (para não tirar sem querer). */
  const alternar = (c: TipoCarta) => {
    desbloquear();
    setMensagem('');
    if (escolhidas.includes(c)) {
      tocar('falha');
      setMensagem(`${CARTAS[c].nome} já está no seu baralho. Para tirar, toque nela lá em cima.`);
    } else if (!completo) {
      tocar('selecionar');
      setEscolhidas((l) => [...l, c]);
    } else {
      tocar('falha');
      setMensagem('Seu baralho já tem 8 cartas: toque numa dele para tirar.');
    }
  };

  const papeis = Object.keys(PAPEIS) as Papel[];
  const grupos: { titulo: string; cartas: TipoCarta[] }[] =
    ordem === 'classe'
      ? papeis.map((papel) => ({ titulo: PAPEIS[papel], cartas: TODAS_AS_CARTAS.filter((c) => CARTAS[c].papel === papel) }))
      : [{ titulo: 'Do mais barato ao mais caro', cartas: [...TODAS_AS_CARTAS].sort((a, b) => CARTAS[a].custo - CARTAS[b].custo || CARTAS[a].nome.localeCompare(CARTAS[b].nome)) }];

  return (
    <main data-area="arcade" data-menu="jogo" className="fundo-arcade relative min-h-screen text-fg">
      <div className="crt-overlay" />
      <div className="relative mx-auto flex max-w-6xl flex-col gap-5 px-4 pb-16 pt-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Link to="/arena" onClick={() => tocar('clique')} className="font-pixel text-[10px] text-muted hover:text-accent">
            ◀ ARCADE
          </Link>
          <p className="font-pixel text-[10px] text-accent-2">⚔ DUELO</p>
        </div>
        <header className="text-center">
          <h1 className="neon font-pixel text-xl text-accent sm:text-3xl">⚔ SALA DO DUELO</h1>
          <p className="mt-2 text-sm text-muted">
            Monte o seu baralho e escolha como jogar. <span style={{ color: forte }}>{ia.gladiador}</span> gosta de jogar com{' '}
            <strong className="text-[rgb(242_193_78)]">{estilo}</strong>: o baralho inicial dele é desse estilo.
          </p>
        </header>

        <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
          {/* Esquerda: o baralho */}
          <div className="flex min-w-0 flex-col gap-4">
            <section aria-label="Seu baralho" className="pixel-box flex flex-col gap-3 p-4" style={{ boxShadow: `0 0 0 3px ${forte}, 0 0 30px -8px ${forte}` }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-pixel text-[10px] sm:text-xs" style={{ color: forte }}>
                  🃏 SEU BARALHO · {escolhidas.length}/{TAMANHO_BARALHO}
                </p>
                <p className="font-pixel text-[9px] text-muted">GOTAS EM MÉDIA {media.toFixed(1)}</p>
              </div>
              {/* A dica fica em cima das cartas, numa linha própria (20/12/2026: embaixo ela ficava por cima das cartas) */}
              <p className="min-h-[1.25rem] text-xs sm:text-sm" aria-live="polite" style={{ color: mensagem.startsWith('✔') ? OURO : undefined }}>
                {mensagem || (completo ? 'Toque numa carta do seu baralho para tirar.' : `Faltam ${TAMANHO_BARALHO - escolhidas.length} cartas: escolha embaixo.`)}
              </p>
              {/* As 8 cartas do baralho, grandes (2 fileiras de 4) para dar para ler */}
              <ul className="grid grid-cols-4 gap-2 sm:gap-3">
                {Array.from({ length: TAMANHO_BARALHO }, (_, i) => {
                  const c = escolhidas[i];
                  return (
                    <li key={c ?? `vazio-${i}`} className="min-h-[8rem]">
                      {c ? (
                        <button type="button" onClick={() => tirar(c)} aria-label={`Tirar ${CARTAS[c].nome}`} className="surgir h-full w-full transition hover:-translate-y-1">
                          <CartaVisual tipo={c} paleta={paleta} corNome={forte} />
                        </button>
                      ) : (
                        <div className="flex h-full items-center justify-center rounded-md border-2 border-dashed border-white/20 font-pixel text-xs text-white/30">+</div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    tocar('clique');
                    setEscolhidas([...inicial]);
                  }}
                  className="font-pixel text-[9px] text-muted hover:text-accent"
                >
                  ↺ BARALHO INICIAL DO {ia.gladiador.toUpperCase()} ({estilo.toUpperCase()})
                </button>
              </div>
            </section>

            {/* Organizar a coleção */}
            <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Organizar as cartas">
              <span className="font-pixel text-[9px] text-muted">ORGANIZAR:</span>
              {(
                [
                  ['classe', 'POR CLASSE'],
                  ['folego', 'POR GOTAS'],
                ] as [Ordem, string][]
              ).map(([o, nome]) => (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={ordem === o}
                  onClick={() => {
                    tocar('clique');
                    setOrdem(o);
                  }}
                  className={`px-3 py-1.5 font-pixel text-[9px] ${ordem === o ? 'bg-[rgb(242_193_78)] text-black' : 'pixel-box pixel-hover text-muted'}`}
                >
                  {nome}
                </button>
              ))}
            </div>

            {grupos.map((g) => (
              <section key={g.titulo} aria-label={g.titulo} className="flex flex-col gap-2">
                <h2 className="font-pixel text-[10px] text-accent-2 sm:text-xs">{g.titulo.toUpperCase()}</h2>
                <ul className="grid grid-cols-2 gap-3 min-[400px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5">
                  {g.cartas.map((c) => {
                    const no = escolhidas.includes(c);
                    return (
                      <li key={c}>
                        <button
                          type="button"
                          onClick={() => alternar(c)}
                          aria-pressed={no}
                          aria-label={`${CARTAS[c].nome}: ${CARTAS[c].dica}`}
                          className="relative block h-full w-full rounded-md transition hover:-translate-y-1"
                          style={
                            no
                              ? { boxShadow: `0 0 0 4px ${forte}, 0 0 22px ${forte}`, transform: 'translateY(-4px)' }
                              : { opacity: completo ? 0.45 : 0.85 }
                          }
                        >
                          <CartaVisual tipo={c} paleta={paleta} corNome={forte} mostrarDica />
                          {/* Escolhida: faixa bem visível atravessando a carta */}
                          {no && (
                            <span
                              className="pointer-events-none absolute inset-x-0 top-[38%] z-20 -rotate-6 py-1 text-center font-pixel text-[9px] text-black shadow-[0_3px_0_rgb(0_0_0/0.5)] sm:text-xs"
                              style={{ background: forte }}
                            >
                              ✔ NO BARALHO
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>

          {/* Direita: como jogar */}
          {/* No celular e no iPad em pé, os botões de jogar vêm ANTES do baralho (20/12/2026: antes era preciso
              rolar a tela inteira para achar o JOGAR); no computador e no iPad deitado ficam à direita, sempre à vista. */}
          <aside className="order-first grid grid-cols-2 gap-3 sm:grid-cols-4 lg:sticky lg:top-6 lg:order-none lg:flex lg:flex-col lg:gap-4 lg:self-start">
            <section aria-label="Seu combatente" className="pixel-box flex items-center gap-3 p-3 lg:p-4">
              <div className="w-16 shrink-0">
                <GladiadorEnfeitado ia={p.iaAtual} parado />
              </div>
              <div className="min-w-0">
                <p className="font-pixel text-[9px]" style={{ color: forte }}>
                  {ia.ia.toUpperCase()}
                </p>
                <p className="font-pixel text-sm">{ia.gladiador.toUpperCase()}</p>
                <Link to="/arena" className="font-pixel text-[8px] text-muted hover:text-accent">
                  ↺ TROCAR DE IA
                </Link>
              </div>
            </section>
            <button
              type="button"
              disabled={!completo}
              onClick={() => {
                desbloquear();
                tocar('start');
                navegar('/arena/duelo/jogar');
              }}
              className="pixel-box pixel-hover flex flex-col items-center justify-center gap-1 px-3 py-3 disabled:opacity-40 lg:px-4 lg:py-6"
              style={completo ? { boxShadow: `0 0 0 3px ${OURO}, 0 0 28px -6px ${OURO}` } : undefined}
            >
              <span className="neon font-pixel text-xl text-accent sm:text-2xl">▶ JOGAR</span>
              <span className="text-xs text-muted">{completo ? 'Contra uma IA rival' : 'Complete o baralho com 8 cartas'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                desbloquear();
                tocar('start');
                navegar('/arena/duelo/2j');
              }}
              className="pixel-box pixel-hover flex flex-col items-center justify-center gap-1 px-3 py-3 lg:px-4 lg:py-4"
              aria-label="2 jogadores no mesmo aparelho"
            >
              <span className="font-pixel text-sm text-fg">👥 2 JOGADORES</span>
              <span className="text-center font-pixel text-[8px] leading-relaxed text-[rgb(242_193_78)]">NO MESMO APARELHO · AMISTOSO</span>
            </button>
            <button
              type="button"
              disabled={!completo}
              onClick={() => {
                desbloquear();
                tocar('start');
                navegar('/arena/duelo/online');
              }}
              className="pixel-box pixel-hover flex flex-col items-center justify-center gap-1 px-3 py-3 disabled:opacity-40 lg:px-4 lg:py-4"
              aria-label="Duelo online com um amigo"
            >
              <span className="font-pixel text-sm text-fg">🌐 ONLINE</span>
              <span className="text-center font-pixel text-[8px] leading-relaxed text-[rgb(242_193_78)]">CADA UM NO SEU APARELHO · AMISTOSO</span>
            </button>
            <p className="col-span-full text-center text-xs text-muted">Sair no meio de uma partida conta como derrota.</p>
          </aside>
        </div>
      </div>
    </main>
  );
}
