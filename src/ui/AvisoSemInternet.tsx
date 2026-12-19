import { useEffect, useState } from 'react';
import Icone from './pixel/Icones';

/**
 * Aviso quando o aparelho fica sem internet: o jogo continua funcionando (fica guardado no
 * aparelho), e o progresso vai para a conta quando a conexão voltar.
 * (19/12/2026) O Lucas reclamou que o aviso ficava por cima de tudo e não saía. Agora ele
 * aparece 5 segundos no alto e some sozinho (um toque fecha antes). Se a internet voltar e
 * cair de novo, ele aparece outra vez. Ele nunca segura os toques do jogo.
 */
export default function AvisoSemInternet() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));
  const [fechado, setFechado] = useState(false);
  useEffect(() => {
    const atualizar = () => {
      const on = navigator.onLine !== false;
      setOnline(on);
      if (!on) {
        setFechado(false);
      }
    };
    window.addEventListener('online', atualizar);
    window.addEventListener('offline', atualizar);
    return () => {
      window.removeEventListener('online', atualizar);
      window.removeEventListener('offline', atualizar);
    };
  }, []);
  useEffect(() => {
    if (online || fechado) return;
    const t = window.setTimeout(() => setFechado(true), 5000);
    return () => window.clearTimeout(t);
  }, [online, fechado]);
  if (online || fechado) return null;
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 z-50 flex justify-center"
      style={{ top: 'calc(env(safe-area-inset-top, 0px) + 3.2rem)' }}
    >
      <button
        type="button"
        aria-label="Sem internet. Toque para fechar o aviso."
        onClick={() => setFechado(true)}
        className="pointer-events-auto flex items-center gap-2 border-2 border-[rgb(242_193_78)] bg-black/80 font-pixel text-[7px] leading-relaxed text-[rgb(242_193_78)] transition-all"
        style={{ padding: '6px 10px', maxWidth: '15rem' }}
      >
        <span className="block w-5 shrink-0 opacity-80"><Icone nome="nuvem" className="w-full" /></span>
        <span className="text-left">SEM INTERNET · O JOGO CONTINUA. O PROGRESSO VAI PARA A CONTA QUANDO A CONEXÃO VOLTAR.</span>
      </button>
    </div>
  );
}
