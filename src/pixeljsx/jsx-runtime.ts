import { Fragment, jsx as jsxReact, jsxs as jsxsReact } from 'react/jsx-runtime';
import { trocarEmoji } from './emoji';

/**
 * O JSX DO PROJETO (29/11/2026): igual ao do React, mas todo emoji nos textos vira ícone de pixel
 * (regra do Lucas: nunca emoji no jogo). Configurado em tsconfig.app.json e vite.config.ts (jsxImportSource).
 */
export type { JSX } from 'react/jsx-runtime';
export { Fragment };
export function jsx(tipo: Parameters<typeof jsxReact>[0], props: Parameters<typeof jsxReact>[1], chave?: Parameters<typeof jsxReact>[2]) {
  return jsxReact(tipo, trocarEmoji(tipo, props), chave);
}
export function jsxs(tipo: Parameters<typeof jsxsReact>[0], props: Parameters<typeof jsxsReact>[1], chave?: Parameters<typeof jsxsReact>[2]) {
  return jsxsReact(tipo, trocarEmoji(tipo, props), chave);
}
