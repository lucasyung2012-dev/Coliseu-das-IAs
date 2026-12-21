/**
 * O SITE MAIS LEVE (20/12/2026): cada tela grande só baixa quando abre. Para o jogador não esperar, a próxima tela
 * provável baixa quieta enquanto ele está parado (o navegador sem nada para fazer). Com "economia de dados" ligada
 * ou internet muito lenta, não baixa nada antes da hora.
 */

/**
 * A cidade 3D: o código da Roma e o desenho 3D (com o three.js) baixam juntos, sem um esperar o outro. A tela que
 * abre é a pequena da carga (CidadeComCarga.tsx): a barra aparece antes do código pesado chegar.
 */
export const carregarCidade = () => import('@/features/roma/CidadeComCarga');
/** Para baixar antes da hora (o navegador parado): a tela da carga e o código pesado da cidade. */
export const carregarRoma = () => {
  void import('@/features/roma/Mundo3D');
  void import('@/features/roma/RomaNova');
  return carregarCidade();
};

export const carregarHistoria = () => import('@/features/coliseu/ColiseuHistoria');

function internetBoa(): boolean {
  try {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (!c) return true;
    return !c.saveData && !/(^|-)2g$/.test(c.effectiveType ?? '');
  } catch {
    return true;
  }
}

const jaPedidos = new Set<() => Promise<unknown>>();

/** Baixa `carregar` quando o navegador ficar ocioso, depois de `espera` ms. Devolve como cancelar. */
export function preCarregarQuandoOcioso(carregar: () => Promise<unknown>, espera = 2500): () => void {
  // nos testes não baixa nada antes da hora (cada teste espera só o que ele abriu)
  if (import.meta.env.MODE === 'test' || jaPedidos.has(carregar) || !internetBoa()) return () => {};
  let ocioso = 0;
  const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (n: number) => void };
  const relogio = window.setTimeout(() => {
    const ir = () => {
      if (jaPedidos.has(carregar)) return;
      jaPedidos.add(carregar);
      carregar().catch(() => jaPedidos.delete(carregar));
    };
    ocioso = w.requestIdleCallback ? w.requestIdleCallback(ir, { timeout: 4000 }) : window.setTimeout(ir, 200);
  }, espera);
  return () => {
    window.clearTimeout(relogio);
    if (ocioso) (w.cancelIdleCallback ?? window.clearTimeout)(ocioso);
  };
}
