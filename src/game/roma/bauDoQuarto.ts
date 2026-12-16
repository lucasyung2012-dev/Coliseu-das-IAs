import type { CoisaRoma, Heroi, Passagem } from './romaNova';
import { MORADAS_IMPORTANTES } from './moradasImportantes';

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

/*
 * ONDE ESTÁ O MEU BAÚ? (16/12/2026, o Lucas: "onde estão os baús"). O baú fica no quarto, no andar de cima da casa
 * de cada gladiador no Ludus, e ninguém achava. Agora ele aparece no mapa como SEU BAÚ: na rua, na porta da casa
 * dele; no térreo da casa, na escada que sobe; no quarto, em cima do baú. (E brilha até a primeira vez que ele abre:
 * brilhoDosObjetos.ts. E o Brutus explica nos PEDIDOS: lembreteDoBau.)
 */

/** O lugar do baú deste gladiador na cidade (a coisa de abrir, na frente do móvel). */
export function ondeFicaOBau(ro: { coisas: readonly CoisaRoma[] }, h: Heroi): { andar: string; x: number; y: number } | null {
  const c = ro.coisas.find((q) => q.bauDe === h);
  return c ? { andar: c.andar, x: c.x, y: c.y } : null;
}

/** Uma marca do baú no mapa (em quadradinhos do que o mapa mostra) e o que escrever do lado. */
export interface MarcaDoBau {
  x: number;
  y: number;
  rotulo: string;
}

/**
 * A marca do baú no mapa que mostra `vista` ('rua' ou 'sala:...'): no quarto, o baú; noutro andar da casa, a escada
 * que leva até ele; na rua, a porta da casa. Noutro lugar, nenhuma.
 */
export function marcaDoBau(ro: { coisas: readonly CoisaRoma[]; passagens: readonly Passagem[] }, h: Heroi, vista: string): MarcaDoBau | null {
  const bau = ondeFicaOBau(ro, h);
  if (!bau) return null;
  if (vista === bau.andar) return { x: bau.x + 0.5, y: bau.y + 0.5, rotulo: 'SEU BAÚ' };
  if (vista === 'rua') {
    const porta = MORADAS_IMPORTANTES.find((m) => m.predio === BAU_DO_QUARTO[h].predio);
    // na porta (o mapa põe a marca do lado da cabeça dele, que fica bem ali)
    return porta ? { x: porta.x + 0.5, y: porta.y + 0.2, rotulo: 'SEU BAÚ' } : null;
  }
  // noutro andar da mesma casa: a escada (ou o caminho) daqui até o andar do baú
  const g = ro.passagens.find((q) => (q.a.andar === vista && q.b.andar === bau.andar) || (q.b.andar === vista && q.a.andar === bau.andar));
  if (!g) return null;
  const aqui = g.a.andar === vista ? g.a : g.b;
  // o número do andar fica no fim do nome da sala (casa-quarto-cassius é o térreo, casa-quarto-cassius-1 o de cima)
  const n = (a: string) => Number(/-(\d+)$/.exec(a)?.[1] ?? 0);
  return { x: aqui.x + 0.5, y: aqui.y + 0.5, rotulo: n(vista) < n(bau.andar) ? 'SEU BAÚ: SUBA' : 'SEU BAÚ: DESÇA' };
}
