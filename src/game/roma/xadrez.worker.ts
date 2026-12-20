/**
 * O computador do xadrez pensando num canto separado (Web Worker), para a tela não travar enquanto o MESTRE
 * pensa (até ~1 s). A tela manda a partida e o nível; aqui devolve o lance.
 */
import { lanceDoComputador, type Nivel, type Partida } from './xadrez';

interface Pedido {
  id: number;
  pt: Partida;
  nivel: Nivel;
}

self.onmessage = (e: MessageEvent<Pedido>) => {
  const { id, pt, nivel } = e.data;
  const lance = lanceDoComputador(pt, nivel);
  (self as unknown as { postMessage: (m: unknown) => void }).postMessage({ id, lance });
};
