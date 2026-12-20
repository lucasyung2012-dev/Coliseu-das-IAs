import type { SaveHistoria } from './saves';

/**
 * O CONTINUAR E O SAVE QUE NASCE NA HORA (20/12/2026, os jogadores de teste):
 * - a Sofia jogou o começo e o treino do Brutus, voltou e estava "Nenhuma história ainda": o save só nascia no FIM
 *   do começo (o filme, as quatro lições e a explosão). Agora ele nasce ao tocar em NOVA HISTÓRIA, já na lista como
 *   "Parte 1, começo"; quem sai no meio do começo volta para o começo (a lista de quem ainda não terminou o começo
 *   fica neste aparelho, fora do save).
 * - a Dani apertou NOVA HISTÓRIA duas vezes e ficou com dois saves iguais: um save que ainda não saiu do lugar é usado
 *   de novo em vez de nascer outro.
 * - a Dani achou a Lívia, saiu, e o CONTINUAR voltou para antes: o que já foi visto no mapa da cena fica guardado
 *   (neste aparelho, fora do save) e volta junto.
 * Nada aqui muda o formato do save nem apaga save de ninguém.
 */

/** A lista na ordem da tela: o jogado por último primeiro (empate: o criado por último). */
export function ordenarSaves(saves: readonly SaveHistoria[]): SaveHistoria[] {
  return [...saves].sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm) || b.criadoEm.localeCompare(a.criadoEm));
}

/** O save que o cartão da Parte 1 continua: o da história única jogado por último que ainda não terminou. */
export function saveParaContinuar(saves: readonly SaveHistoria[], terminou: (s: SaveHistoria) => boolean): SaveHistoria | undefined {
  return ordenarSaves(saves).find((s) => s.unica && !s.secreto && !s.teste && !terminou(s));
}

/** Um save da história única que ainda não saiu do lugar (nada jogado nem ganho): o NOVA HISTÓRIA usa ele de novo. */
export function saveIntocado(s: SaveHistoria): boolean {
  if (!s.unica || s.secreto || s.teste) return false;
  if (s.capitulo !== 1 || s.cena !== 0 || s.concluidos.length > 0) return false;
  return !s.pecas && !s.escolhas && !s.raras?.length && !s.arvore && !s.quadro && !s.ondas && !s.roma && !s.treinos && !s.tecnicas?.length && !s.equipamento?.length && !s.notas && !s.lembrou?.length;
}

// ---------- o que fica neste aparelho (fora do save) ----------

const CHAVE_PROLOGO = 'coliseu.historia.comeco-pendente';
const CHAVE_EXPLORAR = 'coliseu.historia.explorar';

function ler<T>(chave: string, vazio: T): T {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : vazio;
  } catch {
    return vazio;
  }
}
function escrever(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem armazenamento (aba anônima): segue sem lembrar */
  }
}

/** O save acabou de nascer e o começo (o filme e o treino do Brutus) ainda não terminou. */
export function marcarComecoPendente(id: string) {
  const lista = ler<string[]>(CHAVE_PROLOGO, []);
  if (!lista.includes(id)) escrever(CHAVE_PROLOGO, [...lista, id].slice(-20));
}
export function comecoPendente(id: string): boolean {
  const lista = ler<unknown>(CHAVE_PROLOGO, []);
  return Array.isArray(lista) && lista.includes(id);
}
export function tirarComecoPendente(id: string) {
  const lista = ler<string[]>(CHAVE_PROLOGO, []);
  if (Array.isArray(lista) && lista.includes(id)) escrever(CHAVE_PROLOGO, lista.filter((x) => x !== id));
}

type Explorado = Record<string, { cena: string; vistos: string[] }>;
/** O que já foi visto (falado, examinado) no mapa desta cena, neste save. */
export function vistosDaCena(saveId: string, cenaId: string): string[] {
  const tudo = ler<Explorado>(CHAVE_EXPLORAR, {});
  const e = tudo && typeof tudo === 'object' ? tudo[saveId] : undefined;
  return e && e.cena === cenaId && Array.isArray(e.vistos) ? e.vistos.filter((x) => typeof x === 'string') : [];
}
export function lembrarVistos(saveId: string, cenaId: string, vistos: readonly string[]) {
  const tudo = ler<Explorado>(CHAVE_EXPLORAR, {});
  const base = tudo && typeof tudo === 'object' ? tudo : {};
  // um registro por save (só a cena de agora); os mais antigos saem para não crescer sem fim
  const resto = Object.entries(base).filter(([id]) => id !== saveId).slice(-19);
  escrever(CHAVE_EXPLORAR, Object.fromEntries([...resto, [saveId, { cena: cenaId, vistos: [...vistos] }]]));
}
