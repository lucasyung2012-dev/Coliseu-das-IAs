import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { escolherDificuldade, estadoDaConta, modoRanqueado, NOMES_DIFICULDADE, useConta, useDificuldade, type Dificuldade } from '@/game/conta';
import { gravarSaveHistoria } from '@/game/progresso';
import { DIFICULDADES_LUTA, escolherDificuldadeLuta, EXPLICA_DIFICULDADE_LUTA, NOMES_DIFICULDADE_LUTA, useDificuldadeLuta } from '@/game/acao/dificuldade';
import { alternarSom, desbloquear, tocar, useSomLigado } from '@/ui/som';
import { ControlesDeVolume } from '@/ui/ControlesDeVolume';
import { corAviso, mudarPreferencia, usePreferencias, type TamanhoTexto, type VelocidadeTexto } from '@/ui/preferencias';
import ApagarProgresso from '../arcade/ApagarProgresso';
import { ModoTeste } from '../coliseu/ModoTeste';
import SecaoConta from './SecaoConta';
import SecaoAplicativo from './SecaoAplicativo';
import { MarcaLudios } from '@/brand/MarcaLudios';
import Icone from '@/ui/pixel/Icones';
import BarraPixel from '@/ui/pixel/BarraPixel';

const VERSAO = '0.3';

/**
 * AS CONFIGURAÇÕES EM ABAS (20/12/2026, o Lucas: "deixe mais organizado e mais fácil de eu achar"). Cada aba é
 * um assunto. Todas ficam montadas (só as outras escondidas).
 */
export type Aba = 'som' | 'lutas' | 'acessibilidade' | 'salvar' | 'arcade' | 'assistir' | 'testes' | 'sobre';
export const ABAS: { id: Aba; nome: string; icone: string }[] = [
  { id: 'som', nome: 'SOM E TELA', icone: 'som' },
  { id: 'lutas', nome: 'LUTAS', icone: 'gladio' },
  { id: 'acessibilidade', nome: 'ACESSIBILIDADE', icone: 'mao' },
  { id: 'salvar', nome: 'SALVAR E NUVEM', icone: 'nuvem' },
  { id: 'arcade', nome: 'ARCADE', icone: 'trofeu' },
  { id: 'assistir', nome: 'ASSISTIR DE NOVO', icone: 'olho' },
  { id: 'testes', nome: 'PROTÓTIPOS E TESTES', icone: 'engrenagem' },
  { id: 'sobre', nome: 'SOBRE', icone: 'interrogacao' },
];
const CHAVE_ABA = 'coliseu.config.aba';
const ehAba = (x: unknown): x is Aba => ABAS.some((a) => a.id === x);

function abaInicial(pedida: unknown): Aba {
  if (ehAba(pedida)) return pedida;
  // Quem salvava no Dropbox abre direto em SALVAR E NUVEM, onde está o aviso de que ele saiu.
  if (estadoDaConta().avisoDropbox) return 'salvar';
  try {
    const salva = localStorage.getItem(CHAVE_ABA);
    if (ehAba(salva)) return salva;
  } catch {
    /* sem armazenamento */
  }
  return 'som';
}

const VOLTAS: Record<string, string> = { '/': 'INÍCIO', '/arena': 'ARCADE', '/coliseu': 'HISTÓRIA' };

/** Tela de Configurações: som e tela, lutas (a dificuldade), salvar, arcade, assistir de novo, protótipos e sobre. */
export default function Configuracoes() {
  const ranqueado = modoRanqueado(useConta());
  const dificuldade = useDificuldade();
  const dificuldadeLuta = useDificuldadeLuta();
  const somLigado = useSomLigado();
  const pref = usePreferencias();
  const navegar = useNavigate();

  const estado = useLocation().state as { de?: string; aba?: string } | null;
  const de = estado?.de && VOLTAS[estado.de] ? estado.de : '/arena';
  const [aba, setAba] = useState<Aba>(() => abaInicial(estado?.aba));
  const escolher = (a: Aba) => {
    desbloquear();
    tocar('clique');
    setAba(a);
    try {
      localStorage.setItem(CHAVE_ABA, a);
    } catch {
      /* sem armazenamento */
    }
  };

  return (
    <main data-area="arcade" data-menu="jogo" className="fundo-arcade relative min-h-screen text-fg">
      <div className="crt-overlay" />
      <div className="relative mx-auto flex max-w-4xl flex-col gap-4 px-4 pb-16 pt-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* volta para onde veio: tela inicial, Arcade ou História */}
          <Link to={de} onClick={() => tocar('clique')} className="font-pixel text-[10px] text-muted hover:text-accent">
            ◀ {VOLTAS[de]}
          </Link>
          <h1 className="neon flex items-center gap-2 font-pixel text-lg text-accent sm:text-2xl">
            <span className="block w-5 shrink-0 sm:w-6">
              <Icone nome="engrenagem" className="w-full" />
            </span>
            Configurações
          </h1>
        </div>

        <div className="flex flex-col gap-4 sm:grid sm:grid-cols-[12rem_1fr] sm:items-start">
          {/* As abas: em pé, uma grade em cima; deitado, uma coluna do lado */}
          <nav aria-label="Assuntos" className="grid grid-cols-2 gap-2 sm:sticky sm:top-4 sm:grid-cols-1" role="tablist">
            {ABAS.map((a) => (
              <button
                key={a.id}
                type="button"
                role="tab"
                id={`aba-${a.id}`}
                aria-selected={aba === a.id}
                aria-controls={`painel-${a.id}`}
                onClick={() => escolher(a.id)}
                className={`flex items-center gap-2 px-2 py-2 text-left font-pixel text-[8px] leading-tight sm:text-[9px] ${aba === a.id ? 'bg-[rgb(242_193_78)] text-black' : 'pixel-box pixel-hover text-muted'}`}
              >
                <span className="block w-4 shrink-0">
                  <Icone nome={a.icone} className="w-full" />
                </span>
                {a.nome}
              </button>
            ))}
          </nav>

          <div className="min-w-0">
            <Painel id="som" aba={aba}>
              <Secao titulo="SOM" icone="som">
                <Chave
                  id="som-ligado"
                  rotulo="Sons do jogo"
                  ligado={somLigado}
                  onMudar={() => {
                    alternarSom();
                    tocar('clique');
                  }}
                />
                <ControlesDeVolume />
              </Secao>
              <Secao titulo="ANIMAÇÕES" icone="estrela">
                <Chave
                  id="entrada-fliperama"
                  rotulo="Entrada do fliperama (moeda, máquina ligando e zoom)"
                  ligado={pref.entradaFliperama}
                  onMudar={() => mudarPreferencia('entradaFliperama', !pref.entradaFliperama)}
                />
              </Secao>
            </Painel>

            <Painel id="lutas" aba={aba}>
              <Secao titulo="DIFICULDADE DAS LUTAS" icone="gladio">
                {/* RASCUNHO: o Lucas reescreve */}
                <p className="text-sm text-muted">Vale para as lutas da História, as Ondas e o modo ação. Fica só neste aparelho e não muda o seu progresso.</p>
                <div className="flex flex-col gap-2" role="radiogroup" aria-label="Dificuldade das lutas">
                  {DIFICULDADES_LUTA.map((d) => (
                    <button
                      key={d}
                      type="button"
                      role="radio"
                      aria-checked={dificuldadeLuta === d}
                      onClick={() => {
                        desbloquear();
                        tocar('clique');
                        escolherDificuldadeLuta(d);
                      }}
                      className={`flex flex-col gap-1 px-3 py-2 text-left ${dificuldadeLuta === d ? 'bg-[rgb(242_193_78)] text-black' : 'pixel-box pixel-hover text-muted'}`}
                    >
                      <span className="font-pixel text-[10px]">{NOMES_DIFICULDADE_LUTA[d]}{d === 'normal' ? ' (PADRÃO)' : ''}</span>
                      <span className="text-xs">{EXPLICA_DIFICULDADE_LUTA[d]}</span>
                    </button>
                  ))}
                </div>
              </Secao>
            </Painel>

            <Painel id="acessibilidade" aba={aba}>
              <Secao titulo="ACESSIBILIDADE" icone="mao">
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
            </Painel>

            <Painel id="salvar" aba={aba}>
              <Secao titulo="CONTA" icone="nuvem">
                <SecaoConta />
              </Secao>
              <Secao titulo="INSTALAR E JOGAR SEM INTERNET" icone="celular">
                <SecaoAplicativo />
              </Secao>
              <Secao titulo="PROGRESSO" icone="lixo">
                <p className="text-sm text-muted">Apaga troféus, ligas, Maestria, saves da História e o progresso da Roma. Pede duas confirmações.</p>
                <ApagarProgresso />
              </Secao>
            </Painel>

            <Painel id="arcade" aba={aba}>
              <Secao titulo="MODO TREINO" icone="alvo">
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
            </Painel>

            <Painel id="assistir" aba={aba}>
              <Secao titulo="ASSISTIR DE NOVO" icone="olho">
                <p className="text-sm text-muted">As aberturas, para ver outra vez.</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Atalho
                    icone="estadio"
                    nome="A abertura do jogo"
                    texto="O Coliseu, a cidade e o título."
                    onClick={() => {
                      window.location.hash = '#/';
                      window.location.reload();
                    }}
                  />
                  <Atalho icone="templo" nome="A entrada da História" texto="O túnel e os portões abrindo." onClick={() => navegar('/coliseu', { state: { portao: true } })} />
                </div>
              </Secao>
            </Painel>

            <Painel id="testes" aba={aba}>
              <Secao titulo="PROTÓTIPOS" icone="engrenagem">
                <p className="text-sm text-muted">Coisas novas que ainda estão sendo feitas. Nada aqui mexe nos seus saves.</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Atalho icone="gladio" nome="A luta de ação" texto="Os três contra a arena, com os golpes novos." onClick={() => navegar('/luta-acao')} />
                  <Atalho icone="mapa" nome="Andar pela cidade" texto="Roma inteira, para passear." onClick={() => navegar('/roma-nova')} />
                  <Atalho icone="gongo" nome="As Ondas do Coliseu" texto="Onda atrás de onda de inimigos." onClick={() => navegar('/ondas')} />
                  <Atalho icone="alvo" nome="Todos os minigames" texto="Escolha qualquer minigame da história." onClick={() => navegar('/coliseu', { state: { minigames: true } })} />
                </div>
              </Secao>
              <Secao titulo="MODO TESTE DA HISTÓRIA" icone="cadeado">
                <ModoTeste
                  onIr={(s) => {
                    gravarSaveHistoria(s);
                    navegar('/coliseu', { state: { abrir: s.id } });
                  }}
                />
              </Secao>
            </Painel>

            <Painel id="sobre" aba={aba}>
              <Secao titulo="SOBRE" icone="interrogacao">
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
            </Painel>
          </div>
        </div>
      </div>
    </main>
  );
}

/** Uma aba: fica montada sempre, só escondida quando não é a escolhida. */
function Painel({ id, aba, children }: { id: Aba; aba: Aba; children: ReactNode }) {
  return (
    <div id={`painel-${id}`} role="tabpanel" aria-labelledby={`aba-${id}`} hidden={aba !== id} className={aba === id ? 'flex flex-col gap-4' : 'hidden'}>
      {children}
    </div>
  );
}

function Secao({ titulo, icone, children }: { titulo: string; icone: string; children: ReactNode }) {
  return (
    <section aria-label={titulo} className="pixel-box flex flex-col gap-3 p-4">
      <h2 className="flex items-center gap-2 font-pixel text-[10px] text-accent-2">
        <span className="block w-4 shrink-0">
          <Icone nome={icone} className="w-full" />
        </span>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

/** Um botão grande que leva a outra tela (protótipos, aberturas). */
function Atalho({ icone, nome, texto, onClick }: { icone: string; nome: string; texto: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        desbloquear();
        tocar('selecionar');
        onClick();
      }}
      className="pixel-box pixel-hover flex items-center gap-3 p-3 text-left"
    >
      <span className="block w-7 shrink-0">
        <Icone nome={icone} className="w-full" />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">{nome}</span>
        <span className="text-xs text-muted">{texto}</span>
      </span>
    </button>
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
