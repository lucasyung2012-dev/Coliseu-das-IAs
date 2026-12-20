import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { escolherDificuldade, modoRanqueado, NOMES_DIFICULDADE, useConta, useDificuldade, type Dificuldade } from '@/game/conta';
import { alternarSom, desbloquear, mudarVolume, tocar, useSomLigado, useVolume } from '@/ui/som';
import { corAviso, mudarPreferencia, usePreferencias, type TamanhoTexto, type VelocidadeTexto } from '@/ui/preferencias';
import ApagarProgresso from '../arcade/ApagarProgresso';
import SecaoConta from './SecaoConta';
import SecaoAplicativo from './SecaoAplicativo';
import { MarcaLudios } from '@/brand/MarcaLudios';
import Icone from '@/ui/pixel/Icones';
import BarraPixel from '@/ui/pixel/BarraPixel';

const VERSAO = '0.3';

/** Aba de Configurações: conta, treino, som, animações, progresso e sobre. */
export default function Configuracoes() {
  const ranqueado = modoRanqueado(useConta());
  const dificuldade = useDificuldade();
  const somLigado = useSomLigado();
  const volume = useVolume();
  const pref = usePreferencias();

  const de = (useLocation().state as { de?: string } | null)?.de === '/' ? '/' : '/arena';
  return (
    <main data-area="arcade" className="fundo-arcade relative min-h-screen text-fg">
      <div className="crt-overlay" />
      <div className="relative mx-auto flex max-w-2xl flex-col gap-5 px-4 pb-16 pt-6 sm:px-8">
        {/* volta para onde veio: da tela inicial volta para ela; do Arcade, para o Arcade */}
        <Link to={de} onClick={() => tocar('clique')} className="self-start font-pixel text-[10px] text-muted hover:text-accent">
          ◀ {de === '/' ? 'INÍCIO' : 'ARCADE'}
        </Link>
        <h1 className="neon font-pixel text-xl text-accent sm:text-2xl">⚙ Configurações</h1>

        <Secao titulo="☁ CONTA">
          <SecaoConta />
        </Secao>

        <Secao titulo="📱 INSTALAR E JOGAR SEM INTERNET">
          <SecaoAplicativo />
        </Secao>

        <Secao titulo="🎯 MODO TREINO">
          <p className="text-sm text-muted">
            {ranqueado
              ? 'Com a conta conectada, as partidas valem troféus e o rival joga pela sua liga. A dificuldade abaixo vale quando você jogar sem conta.'
              : 'Sem conta, as partidas são treino: não valem troféus nem XP. Escolha o quanto o rival é esperto.'}
          </p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Dificuldade do treino">
            {(['facil', 'medio', 'dificil'] as Dificuldade[]).map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={dificuldade === d}
                onClick={() => {
                  desbloquear();
                  tocar('clique');
                  escolherDificuldade(d);
                }}
                className={`px-3 py-2 font-pixel text-[9px] ${dificuldade === d ? 'bg-[rgb(242_193_78)] text-black' : 'pixel-box pixel-hover text-muted'}`}
              >
                {NOMES_DIFICULDADE[d].toUpperCase()}
              </button>
            ))}
          </div>
        </Secao>

        <Secao titulo="🔊 SOM">
          <Chave
            id="som-ligado"
            rotulo="Sons do jogo"
            ligado={somLigado}
            onMudar={() => {
              alternarSom();
              tocar('clique');
            }}
          />
          <label htmlFor="volume" className="flex items-center gap-3 text-sm">
            Volume
            <input
              id="volume"
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              disabled={!somLigado}
              onChange={(ev) => mudarVolume(Number(ev.target.value) / 100)}
              onPointerUp={() => tocar('moeda')}
              className="flex-1 accent-[rgb(var(--accent))]"
            />
            <span className="w-10 text-right font-pixel text-[9px] tabular-nums">{Math.round(volume * 100)}</span>
          </label>
        </Secao>

        <Secao titulo="✨ ANIMAÇÕES">
          <Chave
            id="entrada-fliperama"
            rotulo="Entrada do fliperama (moeda, máquina ligando e zoom)"
            ligado={pref.entradaFliperama}
            onMudar={() => mudarPreferencia('entradaFliperama', !pref.entradaFliperama)}
          />
        </Secao>

        <Secao titulo="ACESSIBILIDADE">
          <p className="text-sm text-muted">Vale só neste aparelho. Não muda o seu progresso.</p>
          <Escolha<TamanhoTexto>
            rotulo="Tamanho do texto"
            valor={pref.tamanhoTexto}
            opcoes={[
              ['normal', 'NORMAL'],
              ['grande', 'GRANDE'],
            ]}
            onMudar={(v) => mudarPreferencia('tamanhoTexto', v)}
          />
          <Escolha<VelocidadeTexto>
            rotulo="Velocidade das falas"
            valor={pref.velocidadeTexto}
            opcoes={[
              ['lenta', 'LENTA'],
              ['normal', 'NORMAL'],
              ['rapida', 'RÁPIDA'],
            ]}
            onMudar={(v) => mudarPreferencia('velocidadeTexto', v)}
          />
          <Chave id="avanco-auto" rotulo="Falas seguem sozinhas" ligado={pref.avancoAuto} onMudar={() => mudarPreferencia('avancoAuto', !pref.avancoAuto)} />
          <Chave id="daltonico" rotulo="Modo para daltônicos (avisos com forma e cores azul/laranja)" ligado={pref.daltonico} onMudar={() => mudarPreferencia('daltonico', !pref.daltonico)} />
          <Chave id="sem-flashes" rotulo="Sem clarões na tela" ligado={pref.semFlashes} onMudar={() => mudarPreferencia('semFlashes', !pref.semFlashes)} />
          <Chave id="menos-movimento" rotulo="Reduzir animações (sem tremor, sem clarões, câmera calma)" ligado={pref.menosMovimento} onMudar={() => mudarPreferencia('menosMovimento', !pref.menosMovimento)} />
          <Chave id="botoes-grandes" rotulo="Botões de toque maiores" ligado={pref.botoesGrandes} onMudar={() => mudarPreferencia('botoesGrandes', !pref.botoesGrandes)} />
          <Chave id="lados-trocados" rotulo="Trocar lados (joystick na direita, botões na esquerda)" ligado={pref.ladosTrocados} onMudar={() => mudarPreferencia('ladosTrocados', !pref.ladosTrocados)} />
          {/* o exemplo: mostra como fica com o que está ligado */}
          <ExemploAcessibilidade />
        </Secao>

        <Secao titulo="🗑 PROGRESSO">
          <p className="text-sm text-muted">Apaga troféus, ligas, Maestria e histórico. Pede duas confirmações.</p>
          <ApagarProgresso />
        </Secao>

        <Secao titulo="ℹ SOBRE">
          <p className="text-sm">
            <strong>Coliseu das IAs</strong> · versão {VERSAO}
          </p>
          <div className="flex items-center gap-3">
            <MarcaLudios tamanho={44} />
            <p className="text-sm text-muted">
              Criado por Lucas Yung · <strong className="tracking-[0.2em]">LYUDIOS</strong>
            </p>
          </div>
        </Secao>
      </div>
    </main>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section aria-label={titulo.replace(/^[^A-Za-zÀ-ÿ\s]+\s/, '')} className="pixel-box flex flex-col gap-3 p-4">
      <h2 className="font-pixel text-[10px] text-accent-2">{titulo}</h2>
      {children}
    </section>
  );
}

/** Escolher uma entre poucas opções (os botões do modo treino). */
function Escolha<T extends string>({ rotulo, valor, opcoes, onMudar }: { rotulo: string; valor: T; opcoes: [T, string][]; onMudar: (v: T) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <span>{rotulo}</span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={rotulo}>
        {opcoes.map(([v, nome]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={valor === v}
            onClick={() => {
              desbloquear();
              tocar('clique');
              onMudar(v);
            }}
            className={`px-3 py-2 font-pixel text-[9px] ${valor === v ? 'bg-[rgb(242_193_78)] text-black' : 'pixel-box pixel-hover text-muted'}`}
          >
            {nome}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Uma fala e um aviso de exemplo, com o tamanho do texto e as cores escolhidas. */
function ExemploAcessibilidade() {
  const pref = usePreferencias();
  return (
    <div className="flex flex-col gap-2 border-2 border-dashed border-white/20 p-2" aria-hidden>
      <span className="font-pixel text-[8px] text-muted">EXEMPLO</span>
      <div className="border-4 border-double border-[#e8d8b0] bg-black/90 p-2 text-left">
        <span className="block font-pixel text-[8px] text-[#f2c14e] sm:text-[10px]">
          <span className="texto-acess">BRUTUS</span>
        </span>
        <span className="mt-1 block text-sm leading-snug text-white sm:text-base">
          <span className="texto-acess">Olhe o aviso em cima do inimigo antes de agir.</span>
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2 font-pixel text-[8px] sm:text-[10px]">
        <span className="border-2 border-black px-1 text-black" style={{ background: corAviso('cuidado', pref.daltonico) }}>
          <span className="texto-acess">{pref.daltonico ? <Icone nome="escudo" className="mr-0.5 inline-block w-3 align-middle" /> : '! '}DEFENDA</span>
        </span>
        <span className="border-2 border-black px-1 text-black" style={{ background: corAviso('perigo', pref.daltonico) }}>
          <span className="texto-acess">{pref.daltonico ? <Icone nome="esquiva" className="mr-0.5 inline-block w-3 align-middle" /> : '! '}ESQUIVE</span>
        </span>
        <span className="aviso-listrado inline-block h-4 w-16 rounded-[50%] border-2 border-transparent" style={{ backgroundColor: `${corAviso('perigo', pref.daltonico)}aa`, borderColor: pref.daltonico ? corAviso('perigo', true) : undefined }} />
      </div>
      <BarraPixel tipo="vida" valor={2} max={10} alto="12px" />
    </div>
  );
}

/** Interruptor liga/desliga no estilo do jogo. */
function Chave({ id, rotulo, ligado, onMudar }: { id: string; rotulo: string; ligado: boolean; onMudar: () => void }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={ligado}
      onClick={() => {
        desbloquear();
        onMudar();
      }}
      className="flex items-center justify-between gap-3 text-left text-sm"
    >
      <span>{rotulo}</span>
      <span className={`shrink-0 px-2 py-1 font-pixel text-[9px] ${ligado ? 'bg-accent text-black' : 'pixel-box text-muted'}`}>{ligado ? 'LIGADO' : 'DESLIGADO'}</span>
    </button>
  );
}
