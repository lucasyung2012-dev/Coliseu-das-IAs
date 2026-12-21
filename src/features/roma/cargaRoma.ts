import { useSyncExternalStore } from 'react';

/**
 * A CARGA DA CIDADE (21/12/2026, a Dani: "demorou de 22 a 27 segundos até aparecer o painel, sem nenhum aviso").
 * A cidade abre por etapas: o mapa (criarRoma), o desenho 3D (o código do three.js), as coisas da rua e o céu,
 * o chão e os prédios por perto. Cada etapa marca aqui quando termina: a tela de carregamento mostra a barra
 * andando de verdade, e no modo de desenvolvimento o console mostra quanto cada uma levou ([carga]).
 */

export type EtapaCarga = 'inicio' | 'codigo' | 'mapa' | 'codigo3d' | 'rua' | 'chao' | 'predios' | 'pronto';

/** Em que ordem elas acontecem e quanto da barra cada uma vale (somam 1). */
export const ETAPAS_DA_CARGA: { id: Exclude<EtapaCarga, 'inicio'>; peso: number; nome: string }[] = [
  // RASCUNHO: os nomes das etapas
  { id: 'codigo', peso: 0.3, nome: 'O CÓDIGO DA CIDADE' },
  { id: 'mapa', peso: 0.15, nome: 'O MAPA DE ROMA' },
  { id: 'codigo3d', peso: 0.1, nome: 'O DESENHO 3D' },
  { id: 'rua', peso: 0.15, nome: 'AS COISAS DA RUA' },
  { id: 'chao', peso: 0.1, nome: 'O CHÃO E AS TEXTURAS' },
  { id: 'predios', peso: 0.15, nome: 'OS PRÉDIOS' },
  { id: 'pronto', peso: 0.05, nome: 'PRONTO' },
];

/** O quanto da barra (0 a 1) com estas etapas já feitas. */
export function progressoDaCarga(feitas: readonly EtapaCarga[]): number {
  let p = 0;
  for (const e of ETAPAS_DA_CARGA) if (feitas.includes(e.id)) p += e.peso;
  return Math.min(1, p);
}

/** O nome da próxima etapa (a que está acontecendo agora). */
export function etapaAgora(feitas: readonly EtapaCarga[]): string {
  return ETAPAS_DA_CARGA.find((e) => !feitas.includes(e.id))?.nome ?? 'PRONTO';
}

let feitas: EtapaCarga[] = [];
let inicio = 0;
let antes = 0;
let foto: { feitas: EtapaCarga[] } = { feitas };
const ouvintes = new Set<() => void>();

const agora = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Começa a contar de novo (cada vez que a cidade abre). */
export function comecarCarga() {
  feitas = [];
  inicio = antes = agora();
  foto = { feitas };
  ouvintes.forEach((f) => f());
}

/** Uma etapa terminou. `detalhe`: só para o console (o que dentro dela levou quanto). */
export function marcarEtapa(e: EtapaCarga, detalhe?: string) {
  const t = agora();
  if (import.meta.env.DEV && import.meta.env.MODE !== 'test') console.info(`[carga] ${e}: +${Math.round(t - antes)} ms (total ${Math.round(t - inicio)} ms)${detalhe ? ` ${detalhe}` : ''}`);
  antes = t;
  // para medir de fora (os scripts de teste leem isto, também no site publicado)
  try {
    const w = window as unknown as { __cargaRoma?: string[] };
    (w.__cargaRoma ??= []).push(`${e}@${Math.round(t - inicio)}${detalhe ? ` ${detalhe}` : ''}`);
  } catch {
    /* sem window (testes no node) */
  }
  if (feitas.includes(e)) return;
  feitas = [...feitas, e];
  foto = { feitas };
  ouvintes.forEach((f) => f());
}

export function useCarga(): { feitas: EtapaCarga[] } {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => foto,
    () => foto,
  );
}

/** Espera o navegador desenhar a tela (a barra aparece andando antes da próxima etapa pesada). */
export const esperarQuadro = () =>
  new Promise<void>((ok) => {
    if (typeof requestAnimationFrame === 'undefined') return void setTimeout(ok, 0);
    requestAnimationFrame(() => setTimeout(ok, 0));
  });
