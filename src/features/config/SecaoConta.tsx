import { useEffect, useState } from 'react';
import {
  concluirLogin,
  contaConfigurada,
  desconectar,
  dropboxConfigurado,
  entrarNoDropbox,
  entrarNoGoogle,
  googleConfigurado,
  modoRanqueado,
  NOME_PROVEDOR,
  prepararGoogle,
  provedorDa,
  reconectar,
  roboLigado,
  sincronizar,
  useConta,
} from '@/game/conta';
import { pegarVolta } from '@/services/dropbox';
import { desbloquear, tocar } from '@/ui/som';
import Icone from '@/ui/pixel/Icones';

const hora = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

const botao = 'pixel-box pixel-hover px-3 py-2 font-pixel text-[9px]';

/**
 * A conta na nuvem: conectar, trocar, salvar agora e desconectar. O Google Drive vem primeiro (22/12/2026);
 * o Dropbox continua em "Outras opções" para quem já usava.
 */
export default function SecaoConta() {
  const c = useConta();
  const ranqueado = modoRanqueado(c);
  const [codigo, setCodigo] = useState('');
  const [esperandoCodigo, setEsperandoCodigo] = useState(false);
  const [outras, setOutras] = useState(false);
  const provedor = c.conta ? provedorDa(c.conta) : null;

  // Voltou do login do Dropbox (ele devolve para esta tela): termina sozinho.
  useEffect(() => {
    const volta = pegarVolta();
    if (volta?.code) void concluirLogin(volta.code);
  }, []);

  // Conectado ao Google: deixa a janelinha pronta, para o "reconectar" abrir na hora do toque.
  useEffect(() => {
    if (provedor === 'google') prepararGoogle();
  }, [provedor]);

  if (!contaConfigurada()) return <p className="text-sm text-muted">A conta ainda não está disponível neste jogo.</p>;

  const clique = (f: () => void) => () => {
    desbloquear();
    tocar('clique');
    f();
  };

  const formDoCodigo = esperandoCodigo && (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (codigo.trim()) void concluirLogin(codigo);
      }}
    >
      <label htmlFor="codigo-dropbox" className="w-full text-xs text-muted">
        O Dropbox abriu em outra aba e mostrou um código. Copie e cole aqui:
      </label>
      <input
        id="codigo-dropbox"
        value={codigo}
        onChange={(ev) => setCodigo(ev.target.value)}
        autoComplete="off"
        className="min-w-0 flex-1 border-2 border-line bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-accent"
      />
      <button type="submit" className={`${botao} text-accent`}>
        CONFIRMAR
      </button>
    </form>
  );

  const botoesDropbox = (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={clique(() => void entrarNoDropbox('voltar'))} className={botao}>
        ENTRAR COM O DROPBOX
      </button>
      <button
        type="button"
        onClick={clique(() => {
          setEsperandoCodigo(true);
          void entrarNoDropbox('codigo');
        })}
        className={botao}
      >
        ENTRAR COM CÓDIGO
      </button>
    </div>
  );

  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className={`flex items-center gap-2 font-pixel text-[10px] ${ranqueado ? 'text-accent' : 'text-[rgb(242_193_78)]'}`}>
        <span className="block w-4 shrink-0">
          <Icone nome={ranqueado ? 'trofeu' : 'alvo'} className="w-full" />
        </span>
        {ranqueado ? 'VALENDO TROFÉUS' : 'MODO TREINO · SEM TROFÉUS'}
      </p>

      {c.conta && provedor ? (
        <>
          <p className="flex items-center gap-2">
            <span className="block w-5 shrink-0 text-accent">
              <Icone nome="nuvem" className="w-full" />
            </span>
            <span>
              {provedor === 'google' ? (
                <>
                  <strong>Google Drive conectado</strong>
                  {c.conta.nome && <span className="text-muted"> ({c.conta.nome})</span>}.
                </>
              ) : (
                <>
                  Conectado ao Dropbox como <strong>{c.conta.nome || 'você'}</strong>
                  {c.conta.email && <span className="text-muted"> ({c.conta.email})</span>}.
                </>
              )}
            </span>
          </p>
          {c.situacao === 'reconectar' ? (
            <div className="flex flex-col gap-2 border-2 border-[rgb(242_193_78)] p-3">
              <p className="text-xs">
                {roboLigado()
                  ? 'O Google pediu para você entrar de novo.'
                  : 'O Google pede para confirmar de vez em quando.'}{' '}
                Pode continuar jogando: o progresso fica salvo aqui e vai para a nuvem quando você reconectar.
              </p>
              <button type="button" onClick={clique(() => void reconectar())} className={`${botao} self-start text-[rgb(242_193_78)]`}>
                TOQUE PARA RECONECTAR
              </button>
            </div>
          ) : (
            <p className="text-xs text-muted">
              {c.situacao === 'sincronizando' ? 'Salvando…' : c.sincronizadoEm ? `Salvo na nuvem às ${hora(c.sincronizadoEm)}.` : 'Ainda não salvo nesta visita.'}{' '}
              {provedor === 'google'
                ? 'O jogo só usa uma pasta escondida dele no seu Google Drive. Nenhum outro arquivo é lido.'
                : 'O jogo só usa a pasta do app no seu Dropbox. Nenhum outro arquivo é lido.'}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={clique(() => void sincronizar(true))} className={`${botao} text-accent`}>
              ↻ SALVAR AGORA
            </button>
            <button
              type="button"
              onClick={clique(() => {
                if (provedor === 'google') void entrarNoGoogle(true);
                else void desconectar().then(() => entrarNoDropbox('voltar'));
              })}
              className={botao}
            >
              ⇄ TROCAR DE CONTA
            </button>
            <button type="button" onClick={clique(() => void desconectar())} className={botao}>
              DESCONECTAR
            </button>
          </div>
          <p className="text-xs text-muted">
            Desconectar não apaga nada: o progresso continua neste aparelho e no {NOME_PROVEDOR[provedor]}. As próximas partidas aqui viram treino, até
            alguém conectar uma conta.
          </p>
        </>
      ) : (
        <>
          {googleConfigurado() && (
            <>
              <p>
                Entre com a sua conta do Google para jogar <strong>valendo troféus</strong> e salvar o progresso no Google Drive. Se você já jogou em
                outro aparelho, o jogo junta os dois sem perder nada.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={clique(() => void entrarNoGoogle())} className={`${botao} flex items-center gap-2 text-accent`}>
                  <span className="block w-4 shrink-0">
                    <Icone nome="nuvem" className="w-full" />
                  </span>
                  ENTRAR COM GOOGLE
                </button>
              </div>
            </>
          )}
          {dropboxConfigurado() &&
            (googleConfigurado() ? (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  aria-expanded={outras || esperandoCodigo}
                  onClick={clique(() => setOutras((v) => !v))}
                  className="self-start font-pixel text-[9px] text-muted underline underline-offset-4 hover:text-fg"
                >
                  {outras || esperandoCodigo ? '▼' : '▶'} OUTRAS OPÇÕES
                </button>
                {(outras || esperandoCodigo) && (
                  <div className="flex flex-col gap-2 border-l-2 border-line pl-3">
                    <p className="text-xs text-muted">Já salvava no Dropbox? Continue por lá (a conta do Dropbox é grátis).</p>
                    {botoesDropbox}
                    {formDoCodigo}
                  </div>
                )}
              </div>
            ) : (
              <>
                <p>
                  Conecte a sua conta do Dropbox para jogar <strong>valendo troféus</strong> e salvar o progresso na nuvem. Conta do Dropbox é grátis.
                </p>
                {botoesDropbox}
                {formDoCodigo}
              </>
            ))}
        </>
      )}
      {c.erro && <p className="text-xs text-[rgb(255_74_90)]">{c.erro}</p>}
      <OndeFicaSalvo conectado={!!c.conta} />
    </div>
  );
}

/** O que é salvo onde: o progresso vai para a nuvem (com conta); as preferências ficam em cada aparelho. */
function OndeFicaSalvo({ conectado }: { conectado: boolean }) {
  return (
    <div className="flex flex-col gap-2 border-t-2 border-line pt-3 text-xs">
      <p className="font-pixel text-[9px] text-accent-2">O QUE FICA SALVO ONDE</p>
      <p>
        <strong>Progresso</strong>: troféus, Maestria, saves da História e, na Roma, caderno, missões, pedidos, objetos, baú, treinos, portas abertas e
        explicações já vistas.{' '}
        {conectado ? 'Fica neste aparelho e vai para a nuvem sozinho.' : 'Fica só neste aparelho. Com a conta, vai também para a nuvem.'}
      </p>
      <p>
        <strong>Preferências</strong>: volume, sons, música, vozes, animações, tipo de luta e dificuldade do treino. Ficam só neste aparelho: cada
        aparelho tem as suas.
      </p>
      <p className="text-muted">Limpar os dados do navegador apaga o que está só no aparelho. Ao entrar na conta num aparelho novo, o jogo junta os dois sem perder nada.</p>
    </div>
  );
}
