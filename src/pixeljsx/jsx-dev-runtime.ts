import { Fragment, jsxDEV as jsxDEVReact } from 'react/jsx-dev-runtime';
import { trocarEmoji } from './emoji';

/** O JSX do projeto no modo de desenvolvimento e nos testes (o mesmo de jsx-runtime.ts: emoji vira pixel). */
export type { JSX } from 'react/jsx-dev-runtime';
export { Fragment };
export function jsxDEV(
  tipo: Parameters<typeof jsxDEVReact>[0],
  props: Parameters<typeof jsxDEVReact>[1],
  chave: Parameters<typeof jsxDEVReact>[2],
  estatico: Parameters<typeof jsxDEVReact>[3],
  fonte?: Parameters<typeof jsxDEVReact>[4],
  eu?: Parameters<typeof jsxDEVReact>[5],
) {
  return jsxDEVReact(tipo, trocarEmoji(tipo, props), chave, estatico, fonte, eu);
}
