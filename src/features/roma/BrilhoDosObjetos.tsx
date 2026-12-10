import { useMemo, type MutableRefObject } from 'react';
import { brilhosPerto } from '@/game/roma/brilhoDosObjetos';
import type { EstadoObjetos } from '@/game/roma/objetosDaHistoria';
import { horaDe, type EstadoRoma, type Roma } from '@/game/roma/romaNova';
import type { Projetor } from './Mundo3D';

/**
 * O BRILHO DOS OBJETOS NA CENA 3D (10/12/2026): perto de um lugar onde ainda dá para pegar ou abrir um objeto da
 * história, uns poucos pixels dourados piscando devagar, em cima da coisa (a conta de quais lugares brilham está
 * em brilhoDosObjetos.ts). De longe, nada; o que já foi pego, nada.
 */

/** Os pixels do brilho em volta do ponto (em px da tela) e quando cada um pisca. */
const PIXELS: [number, number, number, number][] = [
  // [dx, dy, tamanho, atraso em s]
  [0, 0, 4, 0],
  [-7, 5, 3, 0.9],
  [6, -6, 3, 1.7],
  [5, 7, 2, 2.4],
];

export default function BrilhoDosObjetos({ ro, s, objetos, projetorRef }: { ro: Roma; s: EstadoRoma; objetos: EstadoObjetos; projetorRef: MutableRefObject<Projetor | null> }) {
  // (10/12) a conta de quem brilha olha a cidade inteira: só refaz quando ele anda meio quadradinho, muda de andar
  // ou de hora, ou a mochila muda (a tela desenha a cada quadro; a posição na tela, essa sim, é de cada quadro)
  const mx = Math.floor(s.x * 2);
  const my = Math.floor(s.y * 2);
  const hora = horaDe(s.relogio);
  const lugares = useMemo(
    () => brilhosPerto(ro, { andar: s.andar, x: (mx + 0.5) / 2, y: (my + 0.5) / 2, relogio: s.relogio, achados: s.achados }, objetos),
    [ro, s.andar, mx, my, hora, s.achados, objetos],
  );
  if (!lugares.length) return null;
  return (
    <>
      {lugares.map((l) => {
        const p = projetorRef.current?.(l.x + 0.5, l.y + 0.5, l.noAlto ? 2 : 0.9);
        if (!p) return null;
        return (
          <span key={l.id} className="pointer-events-none absolute z-[19] block" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden>
            {PIXELS.map(([dx, dy, t, atraso], k) => (
              <span key={k} className="brilho-objeto absolute block bg-[#ffd86a]" style={{ left: dx - t / 2, top: dy - t / 2, width: t, height: t, animationDelay: `${atraso}s` }} />
            ))}
          </span>
        );
      })}
    </>
  );
}
