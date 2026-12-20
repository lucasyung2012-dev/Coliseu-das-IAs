import { lazy, Suspense } from 'react';
import { ALTURA, LARGURA } from '@/game/roma/romaNova';

/**
 * O MINIMAPA SEM PESO (20/12/2026): o desenho de Roma precisa da cidade inteira (as plantas de todas as casas),
 * que é o pedaço mais pesado do site. Ele só baixa quando o minimapa aparece; até lá fica o quadro vazio do mesmo
 * tamanho (nada pula de lugar).
 */
const MiniRomaDesenhada = lazy(() =>
  Promise.all([import('./MapaRoma'), import('@/game/roma/criarRoma')]).then(([mapa, roma]) => ({
    default: (p: { onde?: string; proximo?: string | null }) => <mapa.MiniRoma ro={roma.romaNova} {...p} />,
  })),
);

export function MiniRomaLeve(p: { onde?: string; proximo?: string | null }) {
  return (
    <Suspense fallback={<span className="relative block w-full bg-[#1a1510]" style={{ aspectRatio: `${LARGURA} / ${ALTURA}` }} aria-hidden />}>
      <MiniRomaDesenhada {...p} />
    </Suspense>
  );
}

/**
 * O MAPA GRANDE DA HISTÓRIA (o minimapa no meio da história abre só o mapa, não a cidade de andar), também sem
 * peso: a cidade só baixa quando ele abre.
 */
type PropsMapaDaHistoria = { onde?: string; proximo?: string | null; onFechar: () => void; onAndar?: () => void };
const MapaDaHistoriaDesenhado = lazy(() =>
  Promise.all([import('./MapaRoma'), import('@/game/roma/criarRoma')]).then(([mapa, roma]) => ({
    default: (p: PropsMapaDaHistoria) => <mapa.MapaDaHistoria ro={roma.romaNova} {...p} />,
  })),
);

export function MapaDaHistoriaLeve(p: PropsMapaDaHistoria) {
  return (
    <Suspense fallback={null}>
      <MapaDaHistoriaDesenhado {...p} />
    </Suspense>
  );
}
