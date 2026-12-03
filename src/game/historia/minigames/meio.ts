/**
 * O MEIO DA MURALHA (Cap. 3 do Octavius, o pátio do Ludus de noite; 03/12/2026). A lógica pura.
 *
 * A muralha do Brutus: trinta bonecos de treino em três faixas. O Cassius segura a de cima com o
 * escudo, o Helios ilumina a de baixo e o Octavius fica com o MEIO, "o lugar dos planos".
 * É um jogo de PLANEJAR:
 *  - A faixa do meio é uma grade de COLS x LINHAS ladrilhos. Antes de cada onda, o caminho de cada
 *    boneco aparece na grade (e um "fantasma" anda por ele no ritmo certo: quem chega antes em cada
 *    ladrilho).
 *  - Você tem um punhado de armadilhas e põe cada uma num ladrilho. Depois a onda anda sozinha.
 *  - Cada boneco é de um jeito: o de PALHA cai em tudo; o PESADO (de ferro) arrebenta a corda e
 *    passa; o LIGEIRO pula a poça de óleo (e anda bem mais rápido).
 *  - CORDA e REDE servem uma vez só (a primeira que pisar leva). A corda que o pesado arrebentou
 *    também acabou. O ÓLEO fica a onda inteira. A CATAPULTA de tábua é a única que você dispara
 *    na hora: derruba quem estiver em cima dela quando você toca; disparou no vazio, gastou.
 *  - Boneco que chega na muralha derruba um bloco do meio (são MURO). Acabou o muro: perdeu.
 * As ondas são sorteadas a cada tentativa (semente opcional para os testes) e cada uma tem solução
 * com as armadilhas que vêm nela (a primeira traz uma corda a mais). Na segunda vem UMA ARMADILHA A
 * MENOS que bonecos: uma poça de óleo tem de pegar dois (palha/pesado) num ladrilho por onde os dois
 * passam; na terceira, DUAS a menos: uma poça pega três. Então o jeito óbvio (uma armadilha para cada
 * um, logo no começo do caminho) deixa passar 1 e depois 2: derruba o muro (3 blocos). O TENTAR DE
 * NOVO volta para a onda com o muro que você tinha quando ela começou (sem conserto).
 */

export type TipoBoneco = 'palha' | 'pesado' | 'ligeiro';
export type TipoArmadilha = 'corda' | 'oleo' | 'rede' | 'catapulta';
export const TIPOS_ARMADILHA: TipoArmadilha[] = ['corda', 'oleo', 'rede', 'catapulta'];
export const COLS = 8;
export const LINHAS = 3;
export const MURO = 3;
export const ONDAS = 3;
export const TEMPO_PLANO = [35, 35, 40];
/** ladrilhos por segundo */
export const VEL: Record<TipoBoneco, number> = { palha: 1.9, pesado: 1.35, ligeiro: 2.9 };
/** quem cada armadilha derruba */
export const DERRUBA: Record<TipoArmadilha, TipoBoneco[]> = {
  corda: ['palha', 'ligeiro'],
  oleo: ['palha', 'pesado'],
  rede: ['palha', 'pesado', 'ligeiro'],
  catapulta: ['palha', 'pesado', 'ligeiro'],
};
/** depois que o último boneco cai ou passa, quanto tempo até a próxima onda */
export const PAUSA_FIM_ONDA = 1.2;

export interface Celula {
  c: number;
  r: number;
}
export interface Boneco {
  id: number;
  tipo: TipoBoneco;
  caminho: Celula[];
  atraso: number;
  s: number; // 0 = na fila (fora da grade, à direita); k+1 = no meio do ladrilho k; caminho.length+1 = na muralha
  estado: 'anda' | 'caiu' | 'passou';
  fimEm: number; // quando caiu ou passou (tempo da onda)
  por: TipoArmadilha | null;
}
export interface Armadilha {
  tipo: TipoArmadilha;
  c: number;
  r: number;
  estado: 'armada' | 'usada' | 'quebrada';
  em: number; // quando foi usada (tempo da onda)
}
export interface Plano {
  tipo: TipoArmadilha;
  c: number;
  r: number;
}
export interface Onda {
  bonecos: Boneco[];
  kit: Record<TipoArmadilha, number>;
  solucao: Plano[];
  /** na solução, a catapulta é para este boneco */
  alvoCatapulta: number | null;
}
export type Motivo = 'corda-pesado' | 'oleo-ligeiro' | 'catapulta' | 'vazio' | 'nada' | 'poca';
export type Aviso = 'derrubou' | 'quebrou' | 'pulou' | 'passou' | 'disparou' | 'falhou' | 'onda' | 'comecou';
export interface Jogo {
  t: number;
  fase: 'plano' | 'anda';
  onda: number;
  ondas: Onda[];
  tFase: number;
  kit: Record<TipoArmadilha, number>;
  armadilhas: Armadilha[];
  bonecos: Boneco[];
  muro: number;
  /** o muro quando esta onda começou (o TENTAR DE NOVO volta com ele) */
  muroOnda: number;
  resolvidoEm: number | null;
  /** o que deixou passar o último boneco (a dica da derrota) */
  motivo: Motivo | null;
  avisos: { tipo: Aviso; t: number; c?: number; r?: number; id?: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

function rng(semente: number) {
  let s = semente >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type R = () => number;
const pegar = <T>(r: R, xs: T[]): T => xs[Math.floor(r() * xs.length)]!;
function embaralhar<T>(r: R, xs: T[]): T[] {
  const a = [...xs];
  for (let k = a.length - 1; k > 0; k--) {
    const m = Math.floor(r() * (k + 1));
    [a[k], a[m]] = [a[m]!, a[k]!];
  }
  return a;
}

const kitVazio = (): Record<TipoArmadilha, number> => ({ corda: 0, oleo: 0, rede: 0, catapulta: 0 });

/** O caminho: da direita (coluna COLS-1) até a muralha (coluna 0), trocando de linha em `trocas` colunas. */
function gerarCaminho(r: R, linha0: number, trocas: number): Celula[] {
  const cols = embaralhar(r, [1, 2, 3, 4, 5, 6]).slice(0, trocas);
  const out: Celula[] = [];
  let linha = linha0;
  for (let c = COLS - 1; c >= 0; c--) {
    out.push({ c, r: linha });
    if (cols.includes(c)) {
      const opcoes = [linha - 1, linha + 1].filter((v) => v >= 0 && v < LINHAS);
      linha = pegar(r, opcoes);
      out.push({ c, r: linha });
    }
  }
  return out;
}

/** Onde está o boneco (em coordenadas da grade, frações): c = COLS é a fila, c = -1 é a muralha. */
export function pontoEm(caminho: Celula[], s: number): { c: number; r: number } {
  const n = caminho.length;
  const p = (k: number): Celula => (k < 0 ? { c: COLS, r: caminho[0]!.r } : k >= n ? { c: -1, r: caminho[n - 1]!.r } : caminho[k]!);
  const ss = Math.max(0, Math.min(n + 1, s));
  const i = Math.min(n, Math.floor(ss));
  const f = ss - i;
  const a = p(i - 1);
  const b = p(i);
  return { c: a.c + (b.c - a.c) * f, r: a.r + (b.r - a.r) * f };
}
/** Em que ladrilho do caminho o boneco está pisando (-1: fora da grade). */
export const ladrilho = (b: Pick<Boneco, 's' | 'caminho'>) => {
  const k = Math.floor(b.s - 0.5);
  return k >= 0 && k < b.caminho.length ? k : -1;
};
/** Quanto tempo a onda leva andando sem armadilha nenhuma (o fantasma da prévia dá a volta nisso). */
export const duracaoOnda = (o: Pick<Onda, 'bonecos'>) => Math.max(...o.bonecos.map((b) => b.atraso + (b.caminho.length + 1) / VEL[b.tipo])) + 0.6;

function jogoDaOnda(ondas: Onda[], onda: number, muro: number, t: number, avisos: Jogo['avisos']): Jogo {
  const o = ondas[onda]!;
  return {
    t,
    fase: 'plano',
    onda,
    ondas,
    tFase: 0,
    kit: { ...o.kit },
    armadilhas: [],
    bonecos: o.bonecos.map((b) => ({ ...b, caminho: b.caminho.map((c) => ({ ...c })) })),
    muro,
    muroOnda: muro,
    resolvidoEm: null,
    motivo: null,
    avisos,
    fim: null,
  };
}

export const armadilhaEm = (j: Pick<Jogo, 'armadilhas'>, c: number, r: number) => j.armadilhas.find((a) => a.c === c && a.r === r);

/** Pôr uma armadilha (só no plano, se ainda tiver dela e o ladrilho estiver livre). */
export function colocar(j: Jogo, tipo: TipoArmadilha, c: number, r: number): Jogo {
  if (j.fim || j.fase !== 'plano' || j.kit[tipo] <= 0 || c < 0 || c >= COLS || r < 0 || r >= LINHAS || armadilhaEm(j, c, r)) return j;
  return { ...j, kit: { ...j.kit, [tipo]: j.kit[tipo] - 1 }, armadilhas: [...j.armadilhas, { tipo, c, r, estado: 'armada', em: 0 }] };
}
/** Tirar a armadilha de um ladrilho (volta para a mão). */
export function tirar(j: Jogo, c: number, r: number): Jogo {
  const a = armadilhaEm(j, c, r);
  if (j.fim || j.fase !== 'plano' || !a) return j;
  return { ...j, kit: { ...j.kit, [a.tipo]: j.kit[a.tipo] + 1 }, armadilhas: j.armadilhas.filter((x) => x !== a) };
}
/** PRONTO: a onda começa a andar. */
export function comecar(j: Jogo): Jogo {
  if (j.fim || j.fase !== 'plano') return j;
  return { ...j, fase: 'anda', tFase: 0, avisos: [...j.avisos, { tipo: 'comecou', t: j.t }] };
}

/** A tábua da catapulta alcança quem está em cima dela ou chegando/saindo (meio ladrilho de folga). */
export const FOLGA_CATAPULTA = 1.05;
export function naCatapulta(b: Pick<Boneco, 's' | 'caminho'>, cat: Pick<Armadilha, 'c' | 'r'>): boolean {
  return b.caminho.some((c, k) => c.c === cat.c && c.r === cat.r && Math.abs(b.s - (k + 1)) <= FOLGA_CATAPULTA);
}

export interface Entrada {
  disparar?: boolean;
}

function pisou(j: Jogo, b: Boneco, k: number) {
  const cel = b.caminho[k]!;
  const a = j.armadilhas.find((x) => x.c === cel.c && x.r === cel.r && x.estado === 'armada');
  if (!a || a.tipo === 'catapulta') return;
  const tf = j.tFase;
  if (a.tipo === 'corda' && b.tipo === 'pesado') {
    a.estado = 'quebrada';
    a.em = tf;
    j.avisos.push({ tipo: 'quebrou', t: j.t, c: cel.c, r: cel.r, id: b.id });
    return;
  }
  if (a.tipo === 'oleo' && b.tipo === 'ligeiro') {
    j.avisos.push({ tipo: 'pulou', t: j.t, c: cel.c, r: cel.r, id: b.id });
    return;
  }
  b.estado = 'caiu';
  b.fimEm = tf;
  b.por = a.tipo;
  if (a.tipo !== 'oleo') {
    a.estado = 'usada';
    a.em = tf;
  }
  j.avisos.push({ tipo: 'derrubou', t: j.t, c: cel.c, r: cel.r, id: b.id });
}

/** O motivo de um boneco ter passado: o que ele pisou no caminho (para a dica da derrota). */
function motivoDe(j: Jogo, b: Boneco): Motivo {
  const noCaminho = (a: Armadilha) => b.caminho.some((c) => c.c === a.c && c.r === a.r);
  if (j.armadilhas.some((a) => a.tipo === 'corda' && a.estado === 'quebrada' && noCaminho(a)) && b.tipo === 'pesado') return 'corda-pesado';
  if (j.armadilhas.some((a) => a.tipo === 'oleo' && noCaminho(a)) && b.tipo === 'ligeiro') return 'oleo-ligeiro';
  if (j.armadilhas.some((a) => a.tipo === 'catapulta' && noCaminho(a))) return 'catapulta';
  if (j.armadilhas.some(noCaminho)) return 'vazio';
  // da segunda onda em diante vem uma armadilha a menos: faltou a poça que pega dois
  return j.onda > 0 && b.tipo !== 'ligeiro' ? 'poca' : 'nada';
}

function andar(j: Jogo, dt: number, disparar: boolean) {
  j.tFase += dt;
  if (disparar) {
    const cat = j.armadilhas.find((a) => a.tipo === 'catapulta' && a.estado === 'armada');
    if (cat) {
      cat.estado = 'usada';
      cat.em = j.tFase;
      const alvos = j.bonecos.filter((b) => b.estado === 'anda' && naCatapulta(b, cat));
      for (const b of alvos) {
        b.estado = 'caiu';
        b.fimEm = j.tFase;
        b.por = 'catapulta';
      }
      j.avisos.push({ tipo: alvos.length ? 'disparou' : 'falhou', t: j.t, c: cat.c, r: cat.r });
    }
  }
  // quem vai na frente pisa antes
  const andando = j.bonecos.filter((b) => b.estado === 'anda' && j.tFase > b.atraso).sort((a, b) => b.s - a.s);
  for (const b of andando) {
    const antes = b.s;
    b.s = Math.min(b.caminho.length + 1, b.s + VEL[b.tipo] * Math.min(dt, j.tFase - b.atraso));
    const k0 = Math.floor(antes - 0.5);
    const k1 = Math.floor(b.s - 0.5);
    for (let k = k0 + 1; k <= k1 && b.estado === 'anda'; k++) if (k >= 0 && k < b.caminho.length) pisou(j, b, k);
    if (b.estado === 'anda' && b.s >= b.caminho.length + 1) {
      b.estado = 'passou';
      b.fimEm = j.tFase;
      j.muro -= 1;
      j.motivo = motivoDe(j, b);
      j.avisos.push({ tipo: 'passou', t: j.t, id: b.id });
    }
  }
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = {
    ...j0,
    t: j0.t + dt,
    bonecos: j0.bonecos.map((b) => ({ ...b })),
    armadilhas: j0.armadilhas.map((a) => ({ ...a })),
    avisos: j0.avisos.filter((a) => j0.t + dt - a.t < 3),
  };
  if (j.fase === 'plano') {
    j.tFase += dt;
    if (j.tFase >= TEMPO_PLANO[j.onda]!) return comecar(j);
    return j;
  }
  // em passinhos (ninguém pula um ladrilho)
  let resta = dt;
  let disparar = !!ent.disparar;
  while (resta > 1e-9) {
    const d = Math.min(0.02, resta);
    andar(j, d, disparar);
    disparar = false;
    resta -= d;
  }
  if (j.muro <= 0) return { ...j, muro: 0, fim: 'perdeu' };
  if (j.bonecos.every((b) => b.estado !== 'anda')) {
    if (j.resolvidoEm === null) j.resolvidoEm = j.tFase;
    if (j.tFase - j.resolvidoEm >= PAUSA_FIM_ONDA) {
      if (j.onda >= j.ondas.length - 1) return { ...j, fim: 'ganhou' };
      return jogoDaOnda(j.ondas, j.onda + 1, j.muro, j.t, [...j.avisos, { tipo: 'onda', t: j.t }]);
    }
  }
  return j;
}

/** O bot da solução: dispara a catapulta quando `alvo` está no meio dela. */
export function disparoNaHora(j: Jogo, alvo: number | null): boolean {
  if (alvo === null || j.fase !== 'anda') return false;
  const cat = j.armadilhas.find((a) => a.tipo === 'catapulta' && a.estado === 'armada');
  const b = j.bonecos.find((x) => x.id === alvo);
  if (!cat || !b || b.estado !== 'anda') return false;
  const k = ladrilho(b);
  return k >= 0 && b.caminho[k]!.c === cat.c && b.caminho[k]!.r === cat.r && b.s - (k + 1) > -0.1;
}
/** Disparo de gente: quando o alvo passa do meio da catapulta + um atraso (segundos; pode ser negativo, adiantado). */
export function disparoComAtraso(j: Jogo, alvo: number | null, atraso: number): boolean {
  if (alvo === null || j.fase !== 'anda') return false;
  const cat = j.armadilhas.find((a) => a.tipo === 'catapulta' && a.estado === 'armada');
  const b = j.bonecos.find((x) => x.id === alvo);
  if (!cat || !b || b.estado !== 'anda') return false;
  const k = b.caminho.findIndex((c) => c.c === cat.c && c.r === cat.r);
  return k >= 0 && b.s >= k + 1 + atraso * VEL[b.tipo];
}

/** Joga uma onda inteira com um plano (para o sorteio e os testes): quantos bonecos passaram. */
export function simularOnda(o: Onda, plano: Plano[], disparo: (j: Jogo) => boolean): number {
  let j = jogoDaOnda([o], 0, 99, 0, []);
  for (const p of plano) j = colocar(j, p.tipo, p.c, p.r);
  j = comecar(j);
  for (let k = 0; k < 4000 && j.fase === 'anda' && !j.fim && j.bonecos.some((b) => b.estado === 'anda'); k++) j = passo(j, { disparar: disparo(j) }, 0.02);
  return j.bonecos.filter((b) => b.estado === 'passou').length;
}

/** O plano "óbvio": cada boneco, na ordem em que sai, leva uma armadilha que derruba ele, logo no começo do caminho. */
export function planoObvio(o: Onda): Plano[] {
  const kit = { ...o.kit };
  const usados = new Set<string>();
  const plano: Plano[] = [];
  for (const b of [...o.bonecos].sort((a, b) => a.atraso - b.atraso)) {
    const tipo = (['corda', 'oleo', 'rede', 'catapulta'] as TipoArmadilha[]).find((t) => kit[t] > 0 && DERRUBA[t].includes(b.tipo));
    if (!tipo) continue;
    const cel = b.caminho.find((c) => !usados.has(`${c.c},${c.r}`));
    if (!cel) continue;
    kit[tipo]--;
    usados.add(`${cel.c},${cel.r}`);
    plano.push({ tipo, c: cel.c, r: cel.r });
  }
  return plano;
}
/** O disparo "óbvio": a catapulta dispara assim que qualquer boneco pisa nela. */
export function disparoObvio(j: Jogo): boolean {
  const cat = j.armadilhas.find((a) => a.tipo === 'catapulta' && a.estado === 'armada');
  return !!cat && j.bonecos.some((b) => b.estado === 'anda' && ladrilho(b) >= 0 && b.caminho[ladrilho(b)]!.c === cat.c && b.caminho[ladrilho(b)]!.r === cat.r);
}

export function tentarOnda(n: number, r: R, exigirTruque: number): Onda | null {
  const qtd = n === 2 ? 4 : 3;
  const tipos: TipoBoneco[] =
    n === 0 ? embaralhar(r, ['palha', 'palha', 'pesado']) : n === 1 ? embaralhar(r, ['ligeiro', 'pesado', pegar(r, ['palha', 'pesado'] as TipoBoneco[])]) : embaralhar(r, ['palha', 'pesado', 'ligeiro', pegar(r, ['palha', 'pesado'] as TipoBoneco[])]);
  let linhas: number[];
  if (n === 0) linhas = embaralhar(r, [0, 1, 2]);
  else {
    // pelo menos dois saem da mesma linha (um alcança o outro, ou dividem ladrilhos)
    const a = Math.floor(r() * LINHAS);
    linhas = embaralhar(r, [a, a, ...Array.from({ length: qtd - 2 }, () => Math.floor(r() * LINHAS))]);
  }
  const trocas = n === 0 ? embaralhar(r, [0, 0, 1]) : Array.from({ length: qtd }, () => (n === 1 ? Math.floor(r() * 2) : 1 + Math.floor(r() * 2)));
  const passoAtraso = n === 0 ? 0.9 : n === 1 ? 0.8 : 0.7;
  const atrasos = embaralhar(r, Array.from({ length: qtd }, (_, k) => k * passoAtraso));
  const bonecos: Boneco[] = tipos.map((tipo, id) => ({ id, tipo, caminho: gerarCaminho(r, linhas[id]!, trocas[id]!), atraso: atrasos[id]!, s: 0, estado: 'anda', fimEm: 0, por: null }));

  // uma solução
  const sol: Plano[] = [];
  let catIdx = -1;
  const livresDe = (b: Boneco) => b.caminho.filter((c) => !sol.some((p) => p.c === c.c && p.r === c.r));
  if (n === 0) {
    for (const b of bonecos) {
      const livres = livresDe(b);
      if (!livres.length) return null;
      const cel = pegar(r, livres);
      sol.push({ tipo: b.tipo === 'pesado' ? 'oleo' : 'corda', c: cel.c, r: cel.r });
    }
  } else {
    // o truque: o ÓLEO fica a onda inteira, então UMA poça pega dois (palha e pesado) num ladrilho
    // por onde os dois passam. Vem uma armadilha a menos que bonecos: quem dá uma para cada um fica sem.
    // (na terceira onda, três que caem no óleo passam pelo mesmo ladrilho: uma poça pega os três)
    const nl = bonecos.filter((b) => b.tipo !== 'ligeiro');
    const quantos = n === 1 ? 2 : 3;
    if (nl.length < quantos) return null;
    const comuns: Celula[] = [];
    for (const c of nl.flatMap((b) => b.caminho)) {
      if (comuns.some((x) => x.c === c.c && x.r === c.r)) continue;
      if (nl.filter((b) => b.caminho.some((d) => d.c === c.c && d.r === c.r)).length === quantos) comuns.push(c);
    }
    if (!comuns.length) return null;
    const poca = pegar(r, comuns);
    sol.push({ tipo: 'oleo', c: poca.c, r: poca.r });
    const pegos = (b: Boneco) => b.tipo !== 'ligeiro' && b.caminho.some((c) => c.c === poca.c && c.r === poca.r);
    const resto = embaralhar(
      r,
      bonecos.filter((b) => !pegos(b)),
    );
    if (resto.length !== bonecos.length - quantos) return null;
    // a catapulta (a única de tocar na hora): sempre na terceira onda, metade das vezes na segunda
    if (resto.length && (n === 2 || r() < 0.5)) catIdx = resto[0]!.id;
    let redes = 0;
    for (const b of resto) {
      let tipo: TipoArmadilha;
      if (b.id === catIdx) tipo = 'catapulta';
      else if (b.tipo === 'pesado') tipo = redes === 0 && r() < 0.5 ? 'rede' : 'oleo';
      else tipo = redes === 0 && r() < 0.25 ? 'rede' : 'corda';
      const livres = livresDe(b);
      if (!livres.length) return null;
      const cel = pegar(r, livres);
      if (tipo === 'rede') redes++;
      sol.push({ tipo, c: cel.c, r: cel.r });
    }
  }
  const alvo = catIdx >= 0 ? catIdx : null;
  const kit = kitVazio();
  for (const p of sol) kit[p.tipo]++;
  if (n === 0) kit.corda++;
  const onda: Onda = { bonecos, kit, solucao: sol, alvoCatapulta: alvo };
  if (simularOnda(onda, sol, (j) => disparoNaHora(j, alvo)) > 0) return null;
  // o jeito óbvio precisa falhar (deixar passar alguém)
  if (exigirTruque && simularOnda(onda, planoObvio(onda), disparoObvio) < exigirTruque) return null;
  return onda;
}

export function montarOnda(n: number, r: R): Onda {
  for (let k = 0; k < 2000; k++) {
    const o = tentarOnda(n, r, n === 0 ? 0 : k < 1900 ? n : 0);
    if (o) return o;
  }
  throw new Error('sem onda');
}

export function novoJogo(semente: number = Math.floor(Math.random() * 1e9)): Jogo {
  const r = rng(semente);
  const ondas = Array.from({ length: ONDAS }, (_, n) => montarOnda(n, r));
  return jogoDaOnda(ondas, 0, MURO, 0, []);
}

/** TENTAR DE NOVO: volta para o planejamento da onda em que estava (sorteada de novo), com o muro do começo dela. */
export function recomecarOnda(j: Jogo, semente: number = Math.floor(Math.random() * 1e9)): Jogo {
  const r = rng(semente);
  const ondas = j.ondas.map((o, n) => (n === j.onda ? montarOnda(n, r) : o));
  return jogoDaOnda(ondas, j.onda, j.muroOnda, 0, []);
}
