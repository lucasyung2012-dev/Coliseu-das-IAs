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
      className="joystick controle-toque relative aspect-square shrink-0 rounded-full"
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
      <span className="absolute inset-0 rounded-full border-[3px] border-[#c8962a]/80 bg-black/45 shadow-[inset_0_0_0_3px_#00000088]" />
      {[0, 90, 180, 270].map((g) => (
        <span
          key={g}
          className="absolute block h-0 w-0 border-y-[6px] border-l-[8px] border-y-transparent border-l-[#f4e2b4]/70"
          style={{ left: `${50 + Math.cos((g * Math.PI) / 180) * 40}%`, top: `${50 + Math.sin((g * Math.PI) / 180) * 40}%`, translate: '-50% -50%', rotate: `${g}deg` }}
        />
      ))}
      <span
        className="absolute left-1/2 top-1/2 block aspect-square w-[44%] rounded-full border-[3px] border-[#140c22] shadow-[0_3px_0_#000]"
        style={{ translate: `calc(-50% + ${polegar[0] * 70}%) calc(-50% + ${polegar[1] * 70}%)`, background: 'radial-gradient(circle at 35% 30%, #ffe8a0, #c8962a 60%, #7a5418)' }}
      />
    </div>
  );
}
