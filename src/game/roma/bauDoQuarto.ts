import type { Heroi } from './romaNova';

/**
 * ONDE FICA O BAÚ DE CADA GLADIADOR (16/12/2026, bau.ts): no quarto dele, no andar de cima da casa de cada um no
 * Ludus (o móvel "bau-cassius", "bau-octavius" e "bau-helios", os de antes). Arquivo pequeno, sem nada pesado,
 * para as plantas (plantas.ts) marcarem o móvel sem puxar o resto.
 */
export const BAU_DO_QUARTO: Record<Heroi, { predio: string; andar: number; movel: string }> = {
  cassius: { predio: 'quarto-cassius', andar: 1, movel: 'bau-cassius' },
  octavius: { predio: 'quarto-octavius', andar: 1, movel: 'bau-octavius' },
  helios: { predio: 'quarto-helios', andar: 1, movel: 'bau-helios' },
};
/** Este móvel, neste prédio e andar, é o baú de um gladiador? (O baú do Cassius no esconderijo do Fórum não é.) */
export function bauDoMovel(predio: string, andar: number, movel: string): Heroi | undefined {
  return (Object.keys(BAU_DO_QUARTO) as Heroi[]).find((h) => BAU_DO_QUARTO[h].predio === predio && BAU_DO_QUARTO[h].andar === andar && BAU_DO_QUARTO[h].movel === movel);
}
