/**
 * A MESA DO ESTRATEGISTA (Capítulo 1, porto; refeito em 03/12/2026, rodada 2).
 *
 * O plano da noite numa LINHA DO TEMPO em cima do mapa do porto. Cada ferramenta age num lugar
 * fixo (a chave no depósito, o balde nas lanternas, o saco de carvão no Esperança...). O que você
 * decide é QUANDO: em que vaga da noite cada uma vai.
 *  - Um GUARDA faz a ronda e em cada vaga está num lugar (a faixa embaixo da linha do tempo mostra
 *    onde). Agir onde o guarda está naquela vaga: pego.
 *  - Há dependências que o mapa mostra: o carvão só sai com o depósito aberto e as lanternas
 *    apagadas; o Marco só pode ser avisado depois (do carvão a bordo / da corrente baixada); a
 *    corrente só baixa com o leme do navio de guerra já amarrado.
 *  - O BARRIL (3ª parte) faz o guarda correr atrás dele nas duas vagas seguintes.
 * A ronda do guarda é sorteada a cada noite (semente opcional para os testes), e cada plano que
 * falha custa uma hora: à meia-noite, a noite recomeça do começo. Chutar não dá tempo.
 */

export type Ferramenta = 'chave' | 'gota' | 'saco' | 'ave' | 'barril' | 'corrente' | 'corda';
export type Ponto = 'deposito' | 'lanternas' | 'esperanca' | 'guincho' | 'navio';
/** por que um passo falhou */
export type Falha = 'guarda' | 'trancado' | 'luz' | 'cedo';

/** Onde cada ferramenta age (o barril age no guarda, onde ele estiver). */
export const ALVO: Record<Ferramenta, Ponto | null> = {
  chave: 'deposito',
  gota: 'lanternas',
  saco: 'esperanca',
  ave: 'esperanca',
  barril: null,
  corrente: 'guincho',
  corda: 'navio',
};

/** Os lugares do mapa (% da largura e da altura). */
export const LUGARES: Record<Ponto | 'cais', { x: number; y: number }> = {
  esperanca: { x: 22, y: 66 },
  deposito: { x: 47, y: 24 },
  lanternas: { x: 62, y: 46 },
  guincho: { x: 86, y: 30 },
  navio: { x: 80, y: 78 },
  cais: { x: 34, y: 50 },
};

export interface Rodada {
  ferramentas: Ferramenta[];
  vagas: number;
  /** onde o guarda está em cada vaga (null = longe, no fim do cais) */
  guarda: (Ponto | null)[];
}
export type Plano = (Ferramenta | null)[];

export const HORA_INICIO = 21;
export const MEIA_NOITE = 24;
/** quantas vagas o barril tira o guarda do caminho (as seguintes) */
export const BARRIL_DURA = 1;

/** Onde o guarda está na vaga v, com o plano (o barril o leva para longe). */
export function guardaEm(r: Rodada, plano: Plano, v: number): Ponto | null {
  const b = plano.indexOf('barril');
  if (b >= 0 && v > b && v <= b + BARRIL_DURA) return null;
  return r.guarda[v] ?? null;
}

export interface Passo {
  vaga: number;
  f: Ferramenta;
  ok: boolean;
  falha?: Falha;
}

/** Roda o plano vaga por vaga; para no primeiro passo que falha. */
export function executar(r: Rodada, plano: Plano): { ok: boolean; passos: Passo[] } {
  const feito = new Set<Ferramenta>();
  const passos: Passo[] = [];
  for (let v = 0; v < r.vagas; v++) {
    const f = plano[v];
    if (!f) continue;
    let falha: Falha | undefined;
    const alvo = ALVO[f];
    if (alvo && f !== 'ave' && guardaEm(r, plano, v) === alvo) falha = 'guarda';
    else if (f === 'saco' && !feito.has('chave')) falha = 'trancado';
    else if (f === 'saco' && !feito.has('gota')) falha = 'luz';
    else if (f === 'ave' && r.ferramentas.includes('saco') && !feito.has('saco')) falha = 'cedo';
    // baixar a corrente com o navio de guerra solto: ele sai atrás do Esperança
    else if (f === 'corrente' && r.ferramentas.includes('corda') && !feito.has('corda')) falha = 'cedo';
    else if (f === 'ave' && r.ferramentas.includes('corrente') && !feito.has('corrente')) falha = 'cedo';
    passos.push({ vaga: v, f, ok: !falha, falha });
    if (falha) return { ok: false, passos };
    feito.add(f);
  }
  const completo = r.ferramentas.every((f) => feito.has(f));
  return { ok: completo, passos };
}

/** Todos os planos que funcionam (cada ferramenta numa vaga, uma vez). */
export function solucoes(r: Rodada): Plano[] {
  const out: Plano[] = [];
  const plano: Plano = Array.from({ length: r.vagas }, () => null);
  const por = (k: number) => {
    if (k === r.ferramentas.length) {
      if (executar(r, plano).ok) out.push([...plano]);
      return;
    }
    for (let v = 0; v < r.vagas; v++) {
      if (plano[v]) continue;
      plano[v] = r.ferramentas[k]!;
      por(k + 1);
      plano[v] = null;
    }
  };
  por(0);
  return out;
}

function sorteio(semente: number) {
  let a = semente >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** As três partes do plano: cada uma com mais vagas e uma coisa nova. */
const MOLDE: { ferramentas: Ferramenta[]; vagas: number; ronda: (Ponto | null)[]; maxSol: number }[] = [
  { ferramentas: ['chave', 'gota', 'saco'], vagas: 4, ronda: ['deposito', 'lanternas', 'esperanca', null], maxSol: 3 },
  { ferramentas: ['chave', 'gota', 'saco', 'ave'], vagas: 5, ronda: ['deposito', 'lanternas', 'esperanca', null], maxSol: 4 },
  { ferramentas: ['barril', 'corrente', 'corda', 'ave'], vagas: 5, ronda: ['guincho', 'guincho', 'navio'], maxSol: 4 },
];
export const PARTES = MOLDE.length;

/**
 * Monta a parte n do plano com uma ronda sorteada: tem que ter solução, mas poucas, e o jeito
 * "óbvio" (as ferramentas na ordem da bandeja, uma em cada vaga) não pode funcionar.
 */
export function montarRodada(n: number, semente = Math.floor(Math.random() * 1e9)): Rodada {
  const m = MOLDE[n]!;
  const r = sorteio(semente);
  let melhor: Rodada | null = null;
  for (let t = 0; t < 400; t++) {
    const guarda = Array.from({ length: m.vagas }, () => m.ronda[Math.floor(r() * m.ronda.length)]!);
    // o guarda anda: não fica no mesmo lugar duas vagas seguidas (menos no guincho)
    if (guarda.some((g, k) => k > 0 && g && g === guarda[k - 1] && g !== 'guincho')) continue;
    const rod: Rodada = { ferramentas: m.ferramentas, vagas: m.vagas, guarda };
    const sol = solucoes(rod);
    if (!sol.length || sol.length > m.maxSol) continue;
    const obvio: Plano = Array.from({ length: m.vagas }, (_, k) => m.ferramentas[k] ?? null);
    if (executar(rod, obvio).ok) continue;
    melhor = rod;
    break;
  }
  if (melhor) return melhor;
  // (nunca deveria chegar aqui) uma ronda que sempre tem solução
  return { ferramentas: m.ferramentas, vagas: m.vagas, guarda: Array.from({ length: m.vagas }, () => null) };
}
