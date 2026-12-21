import { useEffect, useState } from 'react';
import Icone from '@/ui/pixel/Icones';
import { etapaAgora, progressoDaCarga, type EtapaCarga } from './cargaRoma';

/**
 * A TELA DE CARREGAMENTO DA CIDADE (21/12/2026): o Coliseu pequeno em pixel, a barra em degraus (20 pedacinhos)
 * que acende conforme as etapas terminam de verdade (cargaRoma.ts), o nome da etapa de agora e uma dica curta
 * que troca de tempos em tempos. Fica por cima de tudo até a cidade ficar pronta.
 */

// RASCUNHO: as dicas da carga (para o Lucas reescrever)
export const DICAS_DA_CARGA = [
  'PERTO DE UMA PORTA, DE UM BARRIL OU DE UMA MESA DE XADREZ, APARECE UM DESENHO PEQUENO EM CIMA DELE.',
  'TOQUE NO MINIMAPA (OU APERTE M) PARA VER ROMA INTEIRA. TOCAR NUM LUGAR MARCA O CAMINHO ATÉ ELE.',
  'OS BUEIROS DESCEM PARA OS ESGOTOS. LÁ EMBAIXO TEM OUTRA ROMA.',
  'CANSOU? SENTE NUM BANCO E ESPERE A HORA PASSAR.',
];

const PEDACOS = 20;

export default function TelaDeCarga({ feitas }: { feitas: readonly EtapaCarga[] }) {
  const p = progressoDaCarga(feitas);
  const acesos = Math.round(p * PEDACOS);
  const [dica, setDica] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setDica((d) => (d + 1) % DICAS_DA_CARGA.length), 4500);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="carga-roma fixed inset-0 z-[1500] flex flex-col items-center justify-center gap-3 bg-[#0a0604] px-4" role="status" aria-busy="true" aria-label={`Carregando Roma: ${Math.round(p * 100)}%`}>
      <span className="block w-10 sm:w-14" aria-hidden>
        <Icone nome="estadio" className="w-full" />
      </span>
      <p className="font-pixel text-sm text-[#f2c14e] [text-shadow:2px_2px_0_#5a2a12] sm:text-lg">ROMA</p>
      {/* a barra em degraus: cada pedacinho acende quando a carga passa dele */}
      <div className="flex w-[min(80vw,22rem)] gap-[3px] border-2 border-[#c8962a] bg-black p-[3px] shadow-[3px_3px_0_#000]" aria-hidden>
        {Array.from({ length: PEDACOS }, (_, i) => (
          <span key={i} className={`block h-3 flex-1 sm:h-4 ${i < acesos ? (i === acesos - 1 ? 'bg-[#ffe9a0]' : 'bg-[#f2c14e]') : 'bg-[#2a1a0c]'}`} />
        ))}
      </div>
      <p className="font-pixel text-[8px] text-[#c8b890] sm:text-[10px]">
        {etapaAgora(feitas)}
        {p < 1 ? '...' : ''}
      </p>
      <p className="max-w-[min(86vw,26rem)] text-center font-pixel text-[7px] leading-[1.7] text-[#8a7a5a] sm:text-[9px]">{DICAS_DA_CARGA[dica]}</p>
    </div>
  );
}
