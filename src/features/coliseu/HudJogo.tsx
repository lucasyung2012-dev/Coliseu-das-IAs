import { createContext, useContext, useEffect, type ReactNode } from 'react';
import Icone from '@/ui/pixel/Icones';

/**
 * O HUD DENTRO DA TELA (02/12/2026, o Lucas: "o minimapa e o menu não podem ficar fora da tela, na faixa
 * preta"). Cada tela de jogo (a luta, o mapa aberto, as fases e os chefões no mapa) põe o HudNoQuadro dentro
 * do próprio quadro: o MENU num canto e o minimapa no outro, pequenos e meio transparentes. Enquanto alguma
 * tela estiver mostrando o HUD, a barra de cima (a antiga, fora do quadro) some.
 * Na luta, só o MENU (em cima, entre a vida do herói e o contador): o minimapa de Roma não serve no meio da luta.
 */
export interface Hud {
  /** Avisa que uma tela está mostrando o HUD; devolve a função que tira o aviso. */
  registrar: () => () => void;
  abrirMenu: () => void;
  abrirMapa?: () => void;
  mini?: ReactNode;
  /** Algo abriu por cima (o menu, o mapa grande, o Ludus): o HUD some, mas a barra de fora continua escondida. */
  oculto?: boolean;
}
export const HudContexto = createContext<Hud | null>(null);

export function HudNoQuadro({ luta = false }: { luta?: boolean }) {
  const hud = useContext(HudContexto);
  const registrar = hud?.registrar;
  useEffect(() => registrar?.(), [registrar]);
  if (!hud || hud.oculto) return null;
  return (
    <>
      <button
        type="button"
        onPointerDown={(ev) => ev.stopPropagation()}
        onClick={(ev) => {
          ev.stopPropagation();
          ev.currentTarget.blur();
          hud.abrirMenu();
        }}
        className={`hud-menu absolute z-[480] flex items-center gap-1 rounded border-2 border-[#c8962a] bg-black/60 font-pixel text-[#f2c14e] opacity-85 hover:opacity-100 ${
          luta ? 'left-[37%] top-[2.5%] p-[0.7vmin]' : 'left-[2%] top-[2.5%] px-1.5 py-1 text-[8px] sm:text-[10px]'
        }`}
        aria-label="Abrir o menu (pausa)"
      >
        <span className={`block ${luta ? 'w-[2.6vmin]' : 'w-3 sm:w-3.5'}`}>
          <Icone nome="pausa" className="w-full" />
        </span>
        {!luta && 'MENU'}
      </button>
      {!luta && hud.abrirMapa && hud.mini && (
        <button
          type="button"
          onPointerDown={(ev) => ev.stopPropagation()}
          onClick={(ev) => {
            ev.stopPropagation();
            ev.currentTarget.blur();
            hud.abrirMapa?.();
          }}
          className="hud-minimapa absolute right-[2%] top-[2.5%] z-[480] w-[17%] min-w-[4.5rem] max-w-[9rem] rounded border-2 border-[#c8962a] bg-black/50 p-0.5 opacity-80 hover:opacity-100"
          aria-label="Abrir o mapa de Roma"
        >
          {hud.mini}
        </button>
      )}
    </>
  );
}

/**
 * (23/12/2026) A cena da história dentro da Roma 3D (cenasNaRoma.ts): a cidade desenha o próprio MENU (no lugar do
 * VOLTAR). Aqui ela só avisa que o HUD está no quadro (a barra de cima some) e recebe o abrir da pausa.
 */
export function HudJogoNaRoma({ children }: { children: (abrirMenu: () => void) => ReactNode }) {
  const hud = useContext(HudContexto);
  const registrar = hud?.registrar;
  useEffect(() => registrar?.(), [registrar]);
  return <>{children(() => hud?.abrirMenu())}</>;
}
