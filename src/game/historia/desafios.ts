import type { SaveHistoria } from './saves';

/**
 * O QUADRO DE DESAFIOS DO BRUTUS (plano, seção 5; 06/12/2026): 3 desafios novos por SEMANA DE VERDADE (a semana do
 * relógio, não a do jogo: dormindo, o dia do jogo passa em 3 segundos). Cada desafio conta o que você faz nas lutas
 * (as da história, os treinos da forja, a sala das batalhas e as Ondas do Coliseu). Cumpriu: o Brutus risca o
 * papel e paga as engrenagens (uma vez por desafio). Na semana seguinte, o quadro troca e a conta zera.
 * Os textos são rascunho (o Lucas reescreve).
 */
export interface DefDesafio {
  id: string;
  /** O que o Brutus escreveu no quadro. */
  texto: string;
  /** O que conta (as chaves da contagem da luta) e quantas vezes. */
  conta: string[];
  quantos: number;
  pecas: number;
}

/** A contagem de uma luta: quantas vezes cada coisa aconteceu. */
export type Contagem = Record<string, number>;

export const POOL: DefDesafio[] = [
  { id: 'perfeitas', texto: 'Quinze defesas perfeitas. Escudo, espelho ou rolada: na hora certa.', conta: ['perfeito'], quantos: 15, pecas: 20 },
  { id: 'derrubar', texto: 'Derrubem 25 máquinas. Qualquer uma serve.', conta: ['caiu'], quantos: 25, pecas: 20 },
  { id: 'especiais', texto: 'Soltem o golpe especial 5 vezes.', conta: ['especial'], quantos: 5, pecas: 15 },
  { id: 'esquivas', texto: 'Desviem de 20 golpes. Quem não apanha não precisa de enfermaria.', conta: ['esquivou'], quantos: 20, pecas: 15 },
  { id: 'trocas', texto: 'Troquem de gladiador no meio da luta 10 vezes. Time é time.', conta: ['troca'], quantos: 10, pecas: 15 },
  { id: 'cenario', texto: 'Usem o cenário 8 vezes: barril, estante, tocha, o que tiver.', conta: ['meta:adereco'], quantos: 8, pecas: 15 },
  { id: 'vitorias', texto: 'Vençam 6 lutas.', conta: ['vitoria'], quantos: 6, pecas: 20 },
  { id: 'inteiro', texto: 'Vençam 3 lutas com quase toda a vida (mais de 80%).', conta: ['vitoria-inteira'], quantos: 3, pecas: 25 },
  { id: 'treinos', texto: 'Passem 2 treinos da forja.', conta: ['treino'], quantos: 2, pecas: 25 },
  { id: 'engrenagens', texto: 'Peguem 60 engrenagens do chão antes que eu recolha.', conta: ['peca'], quantos: 60, pecas: 15 },
  { id: 'combo', texto: 'Um combo de 12 golpes seguidos, sem apanhar.', conta: ['combo12'], quantos: 1, pecas: 20 },
  { id: 'arvore', texto: 'Usem as habilidades da forja: 30 acertos com elas.', conta: ['habilidade'], quantos: 30, pecas: 20 },
];

/** Os acertos que vêm das habilidades da forja (os eventos e os nomes dos golpes da árvore). */
export const CHAVES_HABILIDADE = new Set(['ponto', 'contra', 'laco', 'gancho', 'quicou', 'costas', 'puxou', 'desabou', 'reflexo:DEVOLVEU!', 'cego:LAMPEJO', 'meta:INVESTIDA', 'meta:CONTRA-GOLPE', 'meta:GOLPE CARREGADO', 'meta:LANÇA LONGA', 'meta:GOLPE DA SOMBRA', 'meta:pagina', 'meta:rede-dupla']);

/** A semana de verdade (segunda a domingo), como "2026-S49". */
export function semanaDe(d: Date): string {
  const dia = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const n = dia.getUTCDay() || 7;
  dia.setUTCDate(dia.getUTCDate() + 4 - n);
  const ano = dia.getUTCFullYear();
  const semana = Math.ceil(((dia.getTime() - Date.UTC(ano, 0, 1)) / 86400000 + 1) / 7);
  return `${ano}-S${semana}`;
}

/** Os 3 desafios da semana: sempre os mesmos naquela semana (sorteio pelo nome da semana), nunca repetidos. */
export function desafiosDaSemana(semana: string): DefDesafio[] {
  let h = 2166136261;
  for (const c of semana) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const lista = [...POOL];
  const out: DefDesafio[] = [];
  while (out.length < 3) {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    out.push(lista.splice(h % lista.length, 1)[0]!);
  }
  return out;
}

export interface QuadroSave {
  semana: string;
  conta: Contagem;
  /** Os desafios já pagos nesta semana. */
  pagos: string[];
}

/** O quadro do save, já na semana de agora (outra semana: zera). */
export function quadroDe(s: SaveHistoria, agora = new Date()): QuadroSave {
  const semana = semanaDe(agora);
  const q = s.quadro;
  return q && q.semana === semana ? q : { semana, conta: {}, pagos: [] };
}

/** Quanto já foi feito de um desafio. */
export function feitoDe(q: QuadroSave, d: DefDesafio): number {
  return Math.min(d.quantos, d.conta.reduce((n, k) => n + (q.conta[k] ?? 0), 0));
}

/** Uma luta terminou: soma o que ela contou no quadro da semana. */
export function registrarLuta(s: SaveHistoria, c: Contagem, agora = new Date()): SaveHistoria {
  const q = quadroDe(s, agora);
  const conta = { ...q.conta };
  for (const [k, n] of Object.entries(c)) if (n > 0) conta[k] = (conta[k] ?? 0) + n;
  return { ...s, quadro: { ...q, conta } };
}

/** Tocou no papel cumprido: o Brutus risca e paga (uma vez). */
export function cobrarDoQuadro(s: SaveHistoria, id: string, agora = new Date()): SaveHistoria {
  const q = quadroDe(s, agora);
  const d = desafiosDaSemana(q.semana).find((x) => x.id === id);
  if (!d || q.pagos.includes(id) || feitoDe(q, d) < d.quantos) return s;
  return { ...s, pecas: (s.pecas ?? 0) + d.pecas, quadro: { ...q, pagos: [...q.pagos, id] } };
}

/** Quantos dias faltam para o quadro trocar (domingo à meia-noite). */
export function diasParaTrocar(agora = new Date()): number {
  const n = agora.getDay() || 7;
  return 8 - n;
}
