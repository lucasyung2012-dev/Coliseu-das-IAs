import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { alternarSom, tocar, useSomLigado, type NomeSom } from './som';
import Icone from './pixel/Icones';

/** Botão fixo no canto para ligar e desligar todos os sons. */
export default function BotaoSom() {
  const ligado = useSomLigado();
  // na tela inicial o som fica no alto, junto da engrenagem; nas Configurações o som já tem a sua chave
  // (e o botão fixo cobria botões no celular deitado)
  const caminho = useLocation().pathname;
  if (caminho === '/' || caminho === '/configuracoes') return null;
  return (
    <button
      type="button"
      onClick={() => {
        alternarSom();
        tocar('clique');
      }}
      aria-label={ligado ? 'Desligar sons' : 'Ligar sons'}
      aria-pressed={ligado}
      className="botao-som fixed z-40 inline-flex items-center gap-1.5 bg-black/70 px-2 py-1.5 font-pixel text-[10px] text-fg shadow-[0_0_0_2px_rgb(var(--line))] hover:text-accent"
      style={{ right: 'max(12px, env(safe-area-inset-right, 0px))', bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}
    >
      <Icone nome="som" className={`inline-block w-[1.2em] ${ligado ? '' : 'opacity-35'}`} />
      {ligado ? 'SOM' : 'MUDO'}
    </button>
  );
}

/** Toca o som de cada fase de um "filminho" quando ela começa. */
export function useSonsDaFase(fase: number, sons: Partial<Record<number, NomeSom | (() => void)>>) {
  useEffect(() => {
    const s = sons[fase];
    if (typeof s === 'function') s();
    else if (s) tocar(s);
    // Só a mudança de fase dispara o som; o mapa é fixo por tela.
  }, [fase]);
}
