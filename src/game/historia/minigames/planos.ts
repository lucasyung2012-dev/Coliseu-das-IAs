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
 *  - O BARRIL (3ª parte) faz o guarda correr atrás dele na vaga seguinte.
 * A ronda do guarda é sorteada a cada noite (semente opcional para os testes), e cada plano que
 * falha custa uma hora: à meia-noite, a noite recomeça do começo. Chutar não dá tempo.
 *
 * (rodada 4) Mais o que pensar, tudo desenhado nas fichas (nada se aprende só errando):
 *  - O BALDE apaga as lanternas só por BALDE_DURA vagas: o acendedor passa e acende de novo. O carvão
 *    tem que sair nessa janela (a linha do tempo mostra as vagas escuras).
 *  - Parte 2: a BÚSSOLA (a gaivota do Octavius) leva o recado ao Marco para ABRIR O PORÃO: ela vai
 *    ANTES do carvão, e ocupa uma vaga.
 *  - Parte 3: a corrente só baixa com o leme amarrado; a Bússola avisa o Marco que o mar abriu.
 *  - Cada parte diz, em `antes`, o que cada ficha precisa (as fichas desenham isso).
 *
 * (rodada 5) Contra o plano decorado: mais vagas (5, 6, 6), a gaivota também não pousa no Esperança
 * com o guarda lá, e a resposta de cada noite é sorteada entre todas as possíveis (ver montarRodada).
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
  /** o que cada ferramenta precisa já feito antes (as fichas desenham isso) */
  antes: Partial<Record<Ferramenta, Ferramenta[]>>;
  /** onde o guarda está em cada vaga (null = longe, no fim do cais) */
  guarda: (Ponto | null)[];
}
export type Plano = (Ferramenta | null)[];

export const HORA_INICIO = 21;
export const MEIA_NOITE = 24;
/** quantas vagas o barril tira o guarda do caminho (as seguintes) */
export const BARRIL_DURA = 1;
/** quantas vagas as lanternas ficam apagadas depois do balde (as seguintes) */
export const BALDE_DURA = 2;

/** As vagas em que as lanternas estão apagadas (depois do balde, por BALDE_DURA vagas). */
export function apagadasEm(plano: Plano, v: number) {
  const b = plano.indexOf('gota');
  return b >= 0 && v > b && v <= b + BALDE_DURA;
}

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
    const precisa = r.antes[f] ?? [];
    if (alvo && guardaEm(r, plano, v) === alvo) falha = 'guarda';
    else if (precisa.includes('chave') && !feito.has('chave')) falha = 'trancado';
    // o carvão passa pelas lanternas: só com elas apagadas AGORA (o balde dura BALDE_DURA vagas)
    else if (precisa.includes('gota') && !apagadasEm(plano, v)) falha = 'luz';
    else if (precisa.some((x) => !feito.has(x))) falha = 'cedo';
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
const MOLDE: { ferramentas: Ferramenta[]; vagas: number; ronda: (Ponto | null)[]; maxSol: number; antes: Rodada['antes'] }[] = [
  // 1: a chave e o balde antes do carvão (e o carvão enquanto as lanternas estão apagadas)
  { ferramentas: ['chave', 'gota', 'saco'], vagas: 5, ronda: ['deposito', 'lanternas', 'esperanca'], maxSol: 3, antes: { saco: ['chave', 'gota'] } },
  // 2: a Bússola avisa o Marco para abrir o porão ANTES do carvão chegar
  { ferramentas: ['chave', 'gota', 'saco', 'ave'], vagas: 6, ronda: ['deposito', 'lanternas', 'esperanca'], maxSol: 3, antes: { saco: ['chave', 'gota', 'ave'] } },
  // 3: o barril tira o guarda do guincho; a corrente só com o leme amarrado; a Bússola avisa o Marco
  { ferramentas: ['barril', 'corrente', 'corda', 'ave'], vagas: 6, ronda: ['guincho', 'navio', 'esperanca', null], maxSol: 3, antes: { corrente: ['corda'], ave: ['corrente'] } },
];
export const PARTES = MOLDE.length;
/**
 * O que já está pronto no mapa quando a parte n começa: o que as partes anteriores fizeram, MENOS o
 * que esta parte vai refazer (a parte 2 refaz chave, balde e carvão: o mapa volta a mostrar a porta
 * trancada, as lanternas acesas e o carvão no depósito).
 */
export function feitosAoComecar(n: number): Set<Ferramenta> {
  const antes = new Set(MOLDE.slice(0, n).flatMap((m) => m.ferramentas));
  for (const f of MOLDE[n]?.ferramentas ?? []) antes.delete(f);
  return antes;
}
/** O que cada ferramenta precisa na parte n (para a tela desenhar nas fichas). */
export const antesDaParte = (n: number) => MOLDE[n]!.antes;

/** Todas as rondas boas de cada parte (calculadas uma vez): têm solução, poucas, e o óbvio falha. */
const BOAS: { guarda: (Ponto | null)[]; sol: string[] }[][] = [];
function rondasBoas(n: number) {
  if (BOAS[n]) return BOAS[n]!;
  const m = MOLDE[n]!;
  const obvio: Plano = Array.from({ length: m.vagas }, (_, k) => m.ferramentas[k] ?? null);
  const out: { guarda: (Ponto | null)[]; sol: string[] }[] = [];
  // só as ordens que respeitam as fichas podem dar certo (sem guarda nenhum)
  const livre: Rodada = { ferramentas: m.ferramentas, vagas: m.vagas, guarda: Array.from({ length: m.vagas }, () => null), antes: m.antes };
  const formas = solucoes(livre);
  const total = m.ronda.length ** m.vagas;
  const vistas = new Set<string>();
  for (let i = 0; i < total; i++) {
    const guarda = Array.from({ length: m.vagas }, (_, k) => m.ronda[Math.floor(i / m.ronda.length ** k) % m.ronda.length]!);
    const chave = guarda.join();
    if (vistas.has(chave)) continue;
    vistas.add(chave);
    const rod: Rodada = { ferramentas: m.ferramentas, vagas: m.vagas, guarda, antes: m.antes };
    if (executar(rod, obvio).ok) continue;
    const sol = formas.filter((p) => executar(rod, p).ok);
    if (!sol.length || sol.length > m.maxSol) continue;
    out.push({ guarda, sol: sol.map((p) => p.join()) });
  }
  return (BOAS[n] = out);
}

/**
 * Monta a parte n do plano com uma ronda sorteada: tem que ter solução, mas poucas, e o jeito
 * "óbvio" (as ferramentas na ordem da bandeja, uma em cada vaga) não pode funcionar.
 * (rodada 5) Primeiro sorteia QUAL ordem vai ser a resposta (entre todas as possíveis, por igual),
 * depois uma ronda que a aceita: decorar um plano não serve, cada noite pede outro.
 */
export function montarRodada(n: number, semente = Math.floor(Math.random() * 1e9)): Rodada {
  const m = MOLDE[n]!;
  const r = sorteio(semente);
  const boas = rondasBoas(n);
  const respostas = [...new Set(boas.flatMap((b) => b.sol))].sort();
  const alvo = respostas[Math.floor(r() * respostas.length)];
  const com = boas.filter((b) => alvo !== undefined && b.sol.includes(alvo));
  const escolhida = com[Math.floor(r() * com.length)];
  const guarda = escolhida ? escolhida.guarda : Array.from({ length: m.vagas }, () => null);
  return { ferramentas: m.ferramentas, vagas: m.vagas, guarda: [...guarda], antes: m.antes };
}
