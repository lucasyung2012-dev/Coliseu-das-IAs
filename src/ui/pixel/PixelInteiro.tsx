import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/**
 * PIXEL INTEIRO (20/12/2026, o Igor, artista de pixel: "pixels de tamanhos misturados é o sinal nº 1 de IA").
 * O desenho que ocupa a largura do espaço fica com pixel quebrado (4,3 px, que a tela arredonda para 4 e 5
 * misturados). Aqui a largura vira um múltiplo inteiro das colunas do desenho (3x, 4x...), em pixels de verdade
 * da tela. Se o inteiro de baixo encolher demais, usa o de cima (passa um pouquinho do espaço).
 */
export function larguraInteira(espaco: number, colunas: number, dpr = 1, maxPx = Infinity): number {
  if (espaco <= 0 || colunas <= 0) return espaco;
  const vezes = (espaco * dpr) / colunas;
  const baixo = Math.max(1, Math.floor(vezes));
  const k = Math.max(1, Math.min(maxPx, baixo / vezes < 0.88 ? Math.ceil(vezes) : baixo));
  return (k * colunas) / dpr;
}

/** O maior pixel permitido (em pixels da tela) para um retrato em cima de um cenário: no máximo o dobro do pixel
 *  do cenário (o Igor viu o Albino com pixel de 10 px na frente de uma torcida de 5 px). */
function pixelMaximoNoPalco(el: HTMLElement, dpr: number): number {
  const palco = el.closest('.palco-historia');
  const cena = palco?.querySelector('svg');
  const colunasCena = Number(cena?.getAttribute('viewBox')?.split(/\s+/)[2]);
  if (!palco || !colunasCena) return Infinity;
  return Math.max(1, Math.round((2 * palco.clientWidth * dpr) / colunasCena));
}

/** Embrulha um desenho em pixel (o primeiro <svg> de dentro diz quantas colunas tem, pelo viewBox). */
export function PixelInteiro({ children }: { children: ReactNode }) {
  const caixa = useRef<HTMLSpanElement>(null);
  const [largura, setLargura] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = caixa.current;
    const pai = el?.parentElement;
    if (!el || !pai || typeof ResizeObserver === 'undefined') return;
    const medir = () => {
      const colunas = Number(el.querySelector('svg')?.getAttribute('viewBox')?.split(/\s+/)[2]);
      if (!colunas) return;
      const dpr = window.devicePixelRatio || 1;
      const nova = larguraInteira(pai.clientWidth, colunas, dpr, pixelMaximoNoPalco(el, dpr));
      setLargura((v) => (v === nova ? v : nova));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(pai);
    return () => ro.disconnect();
  }, []);
  return (
    <span ref={caixa} className="relative mx-auto block" style={largura ? { width: largura, maxWidth: 'none' } : undefined}>
      {children}
    </span>
  );
}
