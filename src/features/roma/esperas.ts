import { useCallback, useEffect, useRef } from 'react';

/**
 * Um setTimeout que para sozinho quando a tela fecha: se o jogador sai da Roma no meio de uma espera
 * (o desmaio, o barco, o pulo para ver uma coisa no alto), o que viria depois não acontece mais.
 */
export function useEsperas(): (f: () => void, ms: number) => void {
  const ids = useRef(new Set<number>());
  useEffect(() => {
    const lista = ids.current;
    return () => {
      lista.forEach((id) => window.clearTimeout(id));
      lista.clear();
    };
  }, []);
  return useCallback((f: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      ids.current.delete(id);
      f();
    }, ms);
    ids.current.add(id);
  }, []);
}
