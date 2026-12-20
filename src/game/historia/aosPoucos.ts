import { EMBLEMAS, nivelDe, rarasLivres } from './arvore';
import type { SaveHistoria } from './saves';
import { pedidosAtivos, type EstadoObjetos } from '../roma/objetosDaHistoria';
import type { Quem } from '../acao/golpes';

/**
 * UM SISTEMA DE CADA VEZ (20/12/2026, árvore: "Muitos sistemas ao mesmo tempo"). Quem está começando via de uma
 * vez engrenagens, peças raras, emblemas, equipamento, objetos e pedidos. Agora cada aba e cada contador só
 * aparece depois que o sistema foi usado pela primeira vez. Nada é gravado: tudo sai do que JÁ está no save,
 * então nenhum save muda e quem já tinha as coisas continua vendo tudo.
 */
export type AbaMochila = 'caderno' | 'objetos' | 'pedidos' | 'pecas' | 'emblemas' | 'equipamento';

export function abasDaMochila(info: { save: SaveHistoria | null; objetos: EstadoObjetos; pedidosExtras?: number }): AbaMochila[] {
  const { save, objetos } = info;
  // Sem save (o protótipo, só para ver): mostra tudo.
  if (!save) return ['caderno', 'objetos', 'pedidos', 'pecas', 'emblemas', 'equipamento'];
  const raras = save.raras ?? [];
  const abas: AbaMochila[] = ['caderno'];
  if (objetos.tem.length || objetos.foram.length || Object.keys(objetos.bau ?? {}).length) abas.push('objetos');
  if (pedidosAtivos(objetos).length || (info.pedidosExtras ?? 0) > 0) abas.push('pedidos');
  if ((save.pecas ?? 0) > 0 || raras.length || (save.rarasGastas ?? 0) > 0) abas.push('pecas');
  if (raras.some((r) => EMBLEMAS[r.replace(/\+$/, '')]) || Object.values(save.emblemas ?? {}).some((l) => (l ?? []).length)) abas.push('emblemas');
  // o equipamento também mostra o que cada um veste (as peças raras no ombro)
  if ((save.equipamento ?? []).length || raras.length || Object.values(save.vestidas ?? {}).some(Boolean)) abas.push('equipamento');
  return abas;
}

/** Os contadores do Ludus (peças, raras, nível): cada um só depois de existir. */
export function contadoresDoLudus(save: SaveHistoria, quem: Quem): { pecas: boolean; raras: boolean; nivel: boolean } {
  return {
    pecas: (save.pecas ?? 0) > 0 || (save.raras ?? []).length > 0,
    raras: rarasLivres(save) > 0 || (save.raras ?? []).length > 0,
    nivel: nivelDe(save, quem) > 0,
  };
}
