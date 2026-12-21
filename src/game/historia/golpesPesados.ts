import type { AtaqueInimigo, DefInimigo, GolpePesado } from './luta';

/**
 * OS TRÊS TIPOS DE ATAQUE DE CADA INIMIGO (21/12/2026, o Lucas: "todos os inimigos devem ter mais ataques: um
 * ataque fraco, que é o normal, e um ataque forte... não um especial como o do herói"). Jeito dos jogos de luta
 * de ação (Hollow Knight, Sekiro, Dark Souls): cada golpe avisa de um jeito, e o aviso diz o que fazer.
 * - ATAQUE FRACO: os golpes de sempre do inimigo (as fases). Rápido, pouco dano, pouco aviso; o escudo segura.
 * - ATAQUE FORTE: mais lento, o inimigo BRILHA AMARELO antes. Quebra a defesa comum: só a defesa NA HORA CERTA
 *   (perfeita) segura, ou a esquiva.
 * - GOLPE TERRÍVEL: raro. Brilha VERMELHO, faz um som e o inimigo fica parado se preparando. Não dá para
 *   defender: só pular ou esquivar. Tira muito. Depois ele fica CANSADO um instante (a hora do golpe carregado).
 *
 * Os inimigos feitos à mão têm `forte` e `terrivel` na ficha (inimigos.ts). Os outros ganham um forte e um terrível
 * tirados do golpe mais forte deles, com nomes de rascunho.
 */
export interface GolpesDoInimigo {
  fraco: AtaqueInimigo[];
  forte: GolpePesado;
  terrivel: GolpePesado;
}

/** O golpe mais forte dele (de corpo ou investida; se não tiver, o tiro mais forte). */
function maisForte(def: DefInimigo): AtaqueInimigo | undefined {
  const todos = def.fases.flatMap((f) => f.ataques).filter((a) => a.tipo !== 'finta');
  const perto = todos.filter((a) => a.tipo !== 'fogo');
  const lista = perto.length ? perto : todos;
  return [...lista].sort((a, b) => b.dano - a.dano)[0];
}

// RASCUNHO: os nomes dos golpes tirados do golpe mais forte (o Lucas troca)
const NOME_FORTE: Record<AtaqueInimigo['tipo'], string> = {
  corpo: 'Golpe pesado',
  fogo: 'Rajada forte',
  investida: 'Trombada forte',
  finta: 'Golpe pesado',
};
const NOME_TERRIVEL: Record<AtaqueInimigo['tipo'], string> = {
  corpo: 'Golpe terrível',
  fogo: 'Explosão terrível',
  investida: 'Pisão terrível',
  finta: 'Golpe terrível',
};

/** O forte e o terrível do inimigo (os da ficha ou tirados do golpe mais forte dele). */
export function golpesPesados(def: DefInimigo): GolpesDoInimigo {
  const fraco = def.fases.flatMap((f) => f.ataques).filter((a) => a.tipo !== 'finta');
  const base = maisForte(def);
  const dano = Math.max(6, base?.dano ?? 10);
  const tipo = base?.tipo ?? 'corpo';
  const forte: GolpePesado = def.forte ?? { nome: NOME_FORTE[tipo], dano: Math.round(dano * 1.5), sinalMs: Math.max(850, Math.round((base?.sinalMs ?? 800) * 1.15)) };
  const terrivel: GolpePesado = def.terrivel ?? { nome: NOME_TERRIVEL[tipo], dano: Math.round(dano * 2.2), sinalMs: 1350 };
  return { fraco, forte, terrivel };
}
