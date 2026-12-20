import { useEffect, useState } from 'react';
import Icone from '@/ui/pixel/Icones';
import { dicaJaVista, guardarDicaVista } from '@/game/roma/dicasCidade';
import { dica, temToque } from '@/ui/toque';

/**
 * Os textos da dica: no celular e no iPad falam do dedo; no computador, do teclado e do mouse (20/12/2026, o Caio
 * no notebook: "ela só fala de roda da esquerda e arraste o dedo").
 */
export function textosDaDica(toque: boolean = temToque()) {
  return toque
    ? {
        andar: 'ANDAR: ARRASTE A RODA DA ESQUERDA (TECLADO: WASD OU SETAS)',
        camera: 'GIRAR A CÂMERA: ARRASTE O DEDO NA TELA',
        usar: 'O BOTÃO DA DIREITA ACENDE PERTO DE PESSOAS E PORTAS',
        fechar: dica('TOQUE PARA FECHAR', true),
      }
    : {
        andar: 'ANDAR: WASD OU SETAS (SHIFT CORRE, ESPAÇO PULA)',
        camera: 'GIRAR A CÂMERA: SEGURE O BOTÃO DIREITO DO MOUSE E ARRASTE',
        usar: 'PERTO DE PESSOAS E PORTAS, APERTE E (OU O BOTÃO DA DIREITA)',
        fechar: dica('APERTE UMA TECLA OU TOQUE PARA FECHAR', false),
      };
}

/**
 * A DICA DA PRIMEIRA VEZ NA CIDADE (20/12/2026, dicasCidade.ts): três desenhos pequenos (andar, girar a câmera,
 * o botão de usar). Não tapa o jogo: qualquer toque ou tecla (Esc, Enter, andar) fecha, e não volta mais.
 * Os textos são RASCUNHO para o Lucas.
 */
export function DicaDaCidade({ pausada = false, depoisDe = 2600 }: { pausada?: boolean; depoisDe?: number }) {
  const [textos] = useState(() => textosDaDica());
  const [fase, setFase] = useState<'esperando' | 'mostrando' | 'fim'>(() => (dicaJaVista() ? 'fim' : 'esperando'));
  // espera a cidade aparecer (o desenho 3D demora um pouco para montar) e a câmera da entrada terminar
  const [pronta, setPronta] = useState(false);
  useEffect(() => {
    if (fase !== 'esperando' || pronta) return;
    const id = window.setInterval(() => {
      if (document.querySelector('.mundo-aberto canvas[data-pronto]')) setPronta(true);
    }, 250);
    return () => window.clearInterval(id);
  }, [fase, pronta]);
  useEffect(() => {
    if (fase !== 'esperando' || pausada || !pronta) return;
    const id = window.setTimeout(() => setFase('mostrando'), depoisDe);
    return () => window.clearTimeout(id);
  }, [fase, pausada, depoisDe, pronta]);
  useEffect(() => {
    if (fase !== 'mostrando') return;
    let ligado = false;
    const pronto = window.setTimeout(() => (ligado = true), 500);
    const fechar = () => {
      if (!ligado) return;
      guardarDicaVista();
      setFase('fim');
    };
    // Esc e Enter só fecham a dica (não abrem mais nada atrás dela); as outras teclas fecham e já andam
    const tecla = (ev: KeyboardEvent) => {
      if (ligado && (ev.key === 'Escape' || ev.key === 'Enter')) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
      }
      fechar();
    };
    window.addEventListener('pointerdown', fechar, true);
    window.addEventListener('keydown', tecla, true);
    return () => {
      window.clearTimeout(pronto);
      window.removeEventListener('pointerdown', fechar, true);
      window.removeEventListener('keydown', tecla, true);
    };
  }, [fase]);
  if (fase !== 'mostrando' || pausada) return null;
  const linha = 'flex items-center gap-2';
  const texto = 'font-pixel text-[7px] leading-[1.5] text-[#f4e2b4] sm:text-[9px] lg:text-[11px]';
  return (
    <div className="dica-cidade pointer-events-none absolute left-1/2 top-[11%] z-[490] w-[min(80%,21rem)] -translate-x-1/2 rounded border-2 border-[#c8962a] bg-[#140e08]/90 px-2 py-1.5 shadow-[0_3px_0_#000] lg:p-3" role="note" aria-label="Como jogar na cidade">
      <p className="mb-1 text-center font-pixel text-[8px] text-[#f2c14e] sm:text-[10px] lg:text-xs">ROMA: COMO ANDAR</p>
      <div className="flex flex-col gap-1">
        <div className={linha}>
          {/* o joystick desenhado: a roda e a bolinha puxada para cima */}
          <span className="relative block h-6 w-6 shrink-0 rounded-full border-2 border-[#c8962a] bg-black/60 lg:h-9 lg:w-9" aria-hidden>
            <span className="dica-joystick absolute left-1/2 top-[18%] block h-3 w-3 -translate-x-1/2 rounded-full border border-[#5a3a10] bg-[#f2c14e] lg:h-4 lg:w-4" />
          </span>
          <span className={texto}>{textos.andar}</span>
        </div>
        <div className={linha}>
          <span className="relative flex h-6 w-6 shrink-0 items-center justify-center lg:h-9 lg:w-9" aria-hidden>
            <span className="absolute left-0 top-1/2 block w-2.5 -translate-y-1/2 lg:w-3">
              <Icone nome="esq" className="w-full" />
            </span>
            <span className="dica-mao block w-4 lg:w-5">
              <Icone nome="mao" className="w-full" />
            </span>
            <span className="absolute right-0 top-1/2 block w-2.5 -translate-y-1/2 lg:w-3">
              <Icone nome="dir" className="w-full" />
            </span>
          </span>
          <span className={texto}>{textos.camera}</span>
        </div>
        <div className={linha}>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#f2c14e] bg-black/60 lg:h-9 lg:w-9" aria-hidden>
            <span className="block w-3.5 lg:w-4">
              <Icone nome="balao" className="w-full" />
            </span>
          </span>
          <span className={texto}>{textos.usar}</span>
        </div>
      </div>
      <p className="mt-1 text-center font-pixel text-[6px] text-[#c8b890] sm:text-[8px]">{textos.fechar}</p>
    </div>
  );
}
