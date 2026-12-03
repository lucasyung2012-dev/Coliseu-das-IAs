import { useEffect, useRef, useState } from 'react';
import { desbloquear } from './som';

/**
 * O JOYSTICK (29/11/2026, o Lucas: "trocar pelo mesmo negócio da luta"): no lugar das quatro setas, um círculo
 * em que você arrasta o dedo para qualquer lado. Quanto mais longe do meio, mais rápido anda (perto do meio,
 * devagar). Solta o dedo: para. Manda x e y de -1 a 1 (y para baixo é positivo, como na tela).
 */
export function Joystick({ onMover, tamanho = '9rem' }: { onMover: (x: number, y: number) => void; tamanho?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const arrastando = useRef(false);
  const [polegar, setPolegar] = useState<[number, number]>([0, 0]);
  // Sumiu da tela com o dedo em cima (começou uma luta): para de andar.
  useEffect(() => () => onMover(0, 0), []);
  const mover = (cx: number, cy: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    let x = (cx - (r.left + r.width / 2)) / (r.width / 2);
    let y = (cy - (r.top + r.height / 2)) / (r.height / 2);
    const m = Math.hypot(x, y);
    if (m > 1) {
      x /= m;
      y /= m;
    }
    setPolegar([x, y]);
    // um pouquinho no meio não anda (o dedo parado não faz o gladiador escorregar)
    if (Math.hypot(x, y) < 0.18) onMover(0, 0);
    else onMover(x, y);
  };
  const soltar = () => {
    arrastando.current = false;
    setPolegar([0, 0]);
    onMover(0, 0);
  };
  return (
    <div
      ref={ref}
      className="joystick controle-toque relative aspect-square shrink-0"
      style={{ width: tamanho, touchAction: 'none' }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        ev.currentTarget.setPointerCapture?.(ev.pointerId);
        arrastando.current = true;
        desbloquear();
        mover(ev.clientX, ev.clientY);
      }}
      onPointerMove={(ev) => {
        if (arrastando.current) mover(ev.clientX, ev.clientY);
      }}
      onPointerUp={soltar}
      onPointerCancel={soltar}
      onLostPointerCapture={soltar}
      onContextMenu={(ev) => ev.preventDefault()}
      role="slider"
      aria-label="Andar: arraste para qualquer lado"
      aria-valuenow={0}
    >
      {/* a base em pixel: um disco em degraus (16 x 16), com as quatro setinhas */}
      <svg viewBox="0 0 16 16" className="pointer-events-none absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden>
        <path d="M5 0h6v1h2v1h1v2h1v1h1v6h-1v1h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1v-1H0V5h1V4h1V2h1V1h2z" fill="#c8962a" fillOpacity="0.85" />
        <path d="M5 1h6v1h2v2h1v1h1v6h-1v1h-1v2h-2v1H5v-1H3v-2H2v-1H1V5h1V4h1V2h2z" fill="#140c08" fillOpacity="0.9" />
        <path d="M7 2h2v1h1v1H6V3h1z M7 14h2v-1h1v-1H6v1h1z M2 7v2h1v1h1V6H3v1z M14 7v2h-1v1h-1V6h1v1z" fill="#f4e2b4" fillOpacity="0.75" />
      </svg>
      {/* o polegar: um botão em degraus (8 x 8) */}
      <svg
        viewBox="0 0 8 8"
        className="pointer-events-none absolute left-1/2 top-1/2 block aspect-square w-[44%]"
        shapeRendering="crispEdges"
        style={{ translate: `calc(-50% + ${polegar[0] * 70}%) calc(-50% + ${polegar[1] * 70}%)` }}
        aria-hidden
      >
        <path d="M2 0h4v1h1v1h1v4H7v1H6v1H2V7H1V6H0V2h1V1h1z" fill="#140c22" />
        <path d="M2 1h4v1h1v4H6v1H2V6H1V2h1z" fill="#c8962a" />
        <path d="M2 1h3v1H3v1H2v1H1V2h1z" fill="#ffe8a0" />
        <path d="M6 5h1v1H6v1H4V6h2z" fill="#7a5418" />
      </svg>
    </div>
  );
}
