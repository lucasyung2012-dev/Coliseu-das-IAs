import type { MarcaRoma } from './MapaRoma';
import { avisarMudancaRoma } from '@/game/dadosRoma';

/**
 * A MARCA DO DESTINO no mapa de Roma: uma chave só da Roma nova, no aparelho (não mexe em nenhum save).
 * Some sozinha quando o gladiador chega lá.
 */
const CHAVE_MARCA = 'coliseu.roma-nova.marca';
export function lerMarca(): MarcaRoma | null {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_MARCA) ?? 'null') as MarcaRoma | null;
    return v && Number.isFinite(v.x) && Number.isFinite(v.y) && (v.andar === 'rua' || v.andar === 'baixo') ? v : null;
  } catch {
    return null;
  }
}
export function guardarMarca(m: MarcaRoma | null) {
  try {
    if (m) localStorage.setItem(CHAVE_MARCA, JSON.stringify(m));
    else localStorage.removeItem(CHAVE_MARCA);
    avisarMudancaRoma();
  } catch {
    /* sem guardar: tudo bem */
  }
}

/** O portão do Ludus na cidade. */
export const MARCA_LUDUS: MarcaRoma = { x: 289, y: 139, andar: 'rua' };

/** A história pede uma marca (o Brutus no Ato 3 marca o Ludus): só se o jogador não marcou outra coisa. */
export function marcarSeVazio(m: MarcaRoma) {
  if (!lerMarca()) guardarMarca(m);
}
