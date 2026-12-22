import { useEffect } from 'react';
import {
  avisoDropboxVisto,
  contaConfigurada,
  desconectar,
  entrarNoGoogle,
  fecharAvisoDropbox,
  modoRanqueado,
  prepararGoogle,
  reconectar,
  roboLigado,
  sincronizar,
  useConta,
} from '@/game/conta';
import { desbloquear, tocar } from '@/ui/som';
import Icone from '@/ui/pixel/Icones';

const hora = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

const botao = 'pixel-box pixel-hover px-3 py-2 font-pixel text-[9px]';

/** A conta na nuvem: conectar, trocar, salvar agora e desconectar. Só o Google Drive (o Dropbox saiu em 22/12/2026). */
export default function SecaoConta() {
  const c = useConta();
  const ranqueado = modoRanqueado(c);
  const conectado = !!c.conta;

  // Conectado: deixa a janelinha do Google pronta, para o "reconectar" abrir na hora do toque.
  useEffect(() => {
    if (conectado) prepararGoogle();
  }, [conectado]);

  // O aviso de que o Dropbox saiu aparece uma vez: visto aqui, não volta nas próximas visitas.
  useEffect(() => {
    if (c.avisoDropbox) avisoDropboxVisto();
  }, [c.avisoDropbox]);

  if (!contaConfigurada()) return <p className="text-sm text-muted">A conta ainda não está disponível neste jogo.</p>;

  const clique = (f: () => void) => () => {
    desbloquear();
    tocar('clique');
    f();
  };

  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className={`flex items-center gap-2 font-pixel text-[10px] ${ranqueado ? 'text-accent' : 'text-[rgb(242_193_78)]'}`}>
        <span className="block w-4 shrink-0">
          <Icone nome={ranqueado ? 'trofeu' : 'alvo'} className="w-full" />
        </span>
        {ranqueado ? 'VALENDO TROFÉUS' : 'MODO TREINO · SEM TROFÉUS'}
      </p>

      {c.avisoDropbox && !c.conta && (
        <div role="status" className="flex flex-col gap-2 border-2 border-[rgb(242_193_78)] p-3">
          {/* RASCUNHO: texto do aviso para quem salvava no Dropbox (revisar com o Lucas). */}
          <p className="text-xs">
            O Dropbox saiu do jogo. Seu progresso continua aqui. Toque em <strong>ENTRAR COM GOOGLE</strong> para salvar na nuvem de novo.
          </p>
          <button type="button" onClick={clique(fecharAvisoDropbox)} className={`${botao} self-start`}>
            ENTENDI
          </button>
        </div>
      )}

      {c.conta ? (
        <>
          <p className="flex items-center gap-2">
            <span className="block w-5 shrink-0 text-accent">
              <Icone nome="nuvem" className="w-full" />
            </span>
            <span>
              <strong>Google Drive conectado</strong>
              {c.conta.nome && <span className="text-muted"> ({c.conta.nome})</span>}.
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
              O jogo só usa uma pasta escondida dele no seu Google Drive. Nenhum outro arquivo é lido.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={clique(() => void sincronizar(true))} className={`${botao} text-accent`}>
              ↻ SALVAR AGORA
            </button>
            <button
              type="button"
              onClick={clique(() => void entrarNoGoogle(true))}
              className={botao}
            >
              ⇄ TROCAR DE CONTA
            </button>
            <button type="button" onClick={clique(() => void desconectar())} className={botao}>
              DESCONECTAR
            </button>
          </div>
          <p className="text-xs text-muted">
            Desconectar não apaga nada: o progresso continua neste aparelho e no Google Drive. As próximas partidas aqui viram treino, até
            alguém conectar uma conta.
          </p>
        </>
      ) : (
        <>
          <p>
            Entre com a sua conta do Google para jogar <strong>valendo troféus</strong> e salvar o progresso no Google Drive. Se você já jogou em outro
            aparelho, o jogo junta os dois sem perder nada.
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
