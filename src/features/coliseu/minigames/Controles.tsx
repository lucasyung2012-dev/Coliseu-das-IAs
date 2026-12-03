import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Joystick } from '@/ui/Joystick';
import { desbloquear } from '@/ui/som';

/**
 * Os controles de toque dos minigames (03/12/2026).
 *
 * BOTÃO DE SEGURAR: o Lucas viu o herói "andando sozinho". Era o dedo em cima do botão quando a tela
 * mudava (DESCOBERTO!, TENTAR DE NOVO): o botão sumia sem o "soltou", e o jogo achava que o dedo
 * ainda estava lá. Agora o botão avisa que soltou quando some, quando o app sai da tela e quando o
 * navegador perde o foco.
 *
 * JOYSTICK DE LADO: para andar (ou virar o leme), o mesmo joystick dos mapas, só esquerda e direita.
 * As setinhas ficam só onde elas são o jogo (as batidas do tambor, por exemplo).
 */
export function BotaoSegurar({
  aria,
  onDown,
  onUp = () => {},
  className,
  style,
  children,
}: {
  aria: string;
  onDown: () => void;
  onUp?: () => void;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const preso = useRef(false);
  const soltarRef = useRef(onUp);
  soltarRef.current = onUp;
  const soltar = () => {
    if (!preso.current) return;
    preso.current = false;
    soltarRef.current();
  };
  useEffect(() => {
    const sair = () => soltar();
    window.addEventListener('blur', sair);
    document.addEventListener('visibilitychange', sair);
    return () => {
      window.removeEventListener('blur', sair);
      document.removeEventListener('visibilitychange', sair);
      soltar();
    };
  }, []);
  return (
    <button
      type="button"
      aria-label={aria}
      className={className}
      style={style}
      onPointerDown={(ev) => {
        ev.preventDefault();
        ev.currentTarget.setPointerCapture?.(ev.pointerId);
        desbloquear();
        preso.current = true;
        onDown();
      }}
      onPointerUp={soltar}
      onPointerCancel={soltar}
      onLostPointerCapture={soltar}
      onContextMenu={(ev) => ev.preventDefault()}
    >
      {children}
    </button>
  );
}

/** O joystick só de lado: manda -1 (esquerda), 0 ou 1 (direita). Some da tela: manda 0. */
export function JoystickLado({ onLado, tamanho = '7.5rem' }: { onLado: (lado: -1 | 0 | 1) => void; tamanho?: string }) {
  const ultimo = useRef<-1 | 0 | 1>(0);
  useEffect(() => {
    const sair = () => {
      ultimo.current = 0;
      onLado(0);
    };
    window.addEventListener('blur', sair);
    document.addEventListener('visibilitychange', sair);
    return () => {
      window.removeEventListener('blur', sair);
      document.removeEventListener('visibilitychange', sair);
    };
  }, []);
  return (
    <Joystick
      tamanho={tamanho}
      onMover={(x) => {
        const lado: -1 | 0 | 1 = x < -0.3 ? -1 : x > 0.3 ? 1 : 0;
        if (lado !== ultimo.current) {
          ultimo.current = lado;
          onLado(lado);
        }
      }}
    />
  );
}
