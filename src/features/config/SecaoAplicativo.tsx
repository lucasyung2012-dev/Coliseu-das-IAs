import { useInstalar } from '@/ui/instalar';
import { desbloquear, tocar } from '@/ui/som';

/** Instalar o jogo como aplicativo e saber se ele já funciona sem internet (29/11/2026). */
export default function SecaoAplicativo() {
  const a = useInstalar();
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">
        {a.instalado ? (
          <strong className="text-accent">O Coliseu já está instalado neste aparelho.</strong>
        ) : (
          'Instalado, o Coliseu abre pela tela de início, em tela cheia, como um jogo de verdade.'
        )}
      </p>
      <p className={`font-pixel text-[9px] ${a.guardado ? 'text-[rgb(110_220_140)]' : 'text-muted'}`}>
        {a.guardado ? 'PRONTO PARA JOGAR SEM INTERNET' : 'AINDA GUARDANDO O JOGO NO APARELHO (ABRA COM INTERNET UMA VEZ)'}
        {!a.online && ' · VOCÊ ESTÁ SEM INTERNET AGORA'}
      </p>
      {!a.instalado && a.podeInstalar && (
        <button
          type="button"
          onClick={() => {
            desbloquear();
            tocar('start');
            void a.instalar();
          }}
          className="pixel-box pixel-hover self-start px-4 py-2 font-pixel text-[10px] text-accent"
        >
          INSTALAR O COLISEU
        </button>
      )}
      {!a.instalado && !a.podeInstalar && (
        <ol className="list-decimal space-y-1 pl-5 text-sm text-muted">
          {a.apple ? (
            <>
              <li>Abra o Coliseu no <strong className="text-fg">Safari</strong>.</li>
              <li>
                Toque em <strong className="text-fg">Compartilhar</strong> (o quadrado com a seta para cima).
              </li>
              <li>
                Escolha <strong className="text-fg">Adicionar à Tela de Início</strong> e depois <strong className="text-fg">Adicionar</strong>.
              </li>
              <li>Pronto: o ícone do Coliseu aparece na tela do iPad.</li>
            </>
          ) : (
            <>
              <li>Abra o Coliseu no Chrome ou no Edge.</li>
              <li>
                No menu do navegador, escolha <strong className="text-fg">Instalar o Coliseu</strong> (ou "Adicionar à tela inicial").
              </li>
            </>
          )}
        </ol>
      )}
      <p className="text-xs text-muted">Sem internet, dá para jogar a História, o Tribunal e o Duelo contra o robô. O progresso da conta sincroniza quando a internet voltar. O jogo online precisa de internet.</p>
    </div>
  );
}
