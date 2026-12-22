/**
 * O PROGRESSO QUE FICAVA SÓ NO APARELHO (20/12/2026). Para nunca mexer num save, cada sistema novo da Roma 3D
 * guardou o que é seu numa chave própria do navegador (caderno, missões, objetos, treinos, cenas vistas, portas
 * abertas, dia da semana...). Esse progresso não ia para o Dropbox. Agora ele vai num pedaço opcional `roma`
 * dentro do progresso.json da nuvem.
 *
 * Regras (o Lucas: "nunca mexa nos saves de ninguém"):
 * - As chaves continuam as mesmas, no mesmo formato: o jogo lê e grava como antes. O pacote só copia o texto
 *   delas para a nuvem e de volta.
 * - O pedaço `roma` é opcional: progresso antigo (sem ele) continua abrindo igual.
 * - Ao juntar o aparelho com a nuvem, nada se perde: listas somam, contadores ficam com o maior, e o que não dá
 *   para somar fica com o lado mais adiantado.
 * - Só entram as chaves desta lista. Uma nuvem estranha não escreve outra chave (nem a conta, nem preferências).
 * - Preferências do aparelho (volume, som, música, vozes, animações, modo da luta, dificuldade do treino, cenas
 *   automáticas) ficam fora: cada aparelho tem as suas.
 * - APAGAR PROGRESSO zera estas chaves e marca a hora (`zeradoEm`): cópias mais velhas que isso não voltam.
 */

type Juntar = 'lista' | 'tarefas' | 'treinos' | 'objetos' | 'caminhos' | 'aparelho' | 'maior' | 'visto';

/** As chaves de progresso que vão para a nuvem, e como juntar cada uma. */
export const CHAVES_SINCRONIZADAS: Readonly<Record<string, Juntar>> = {
  'coliseu.roma-nova.caderno': 'lista',
  'coliseu.roma-nova.cenas': 'lista',
  'coliseu.roma-nova.missoes': 'lista',
  'coliseu.roma-nova.missoes-pedidas': 'lista',
  'coliseu-tutoriais-vistos': 'lista',
  'coliseu.roma-nova.tarefas': 'tarefas',
  'coliseu.roma-nova.treinos': 'treinos',
  'coliseu.roma-nova.objetos': 'objetos',
  'coliseu.roma-nova.caminhos': 'caminhos',
  'coliseu.roma-nova.dia': 'aparelho',
  'coliseu.roma-nova.marca': 'aparelho',
};

/** Famílias de chaves com um pedaço no fim (o modo do Arcade, a IA do mapa). */
export const PREFIXOS_SINCRONIZADOS: Readonly<Record<string, Juntar>> = {
  'coliseu.tutorial.': 'visto',
  'coliseu.mapa.visto.': 'maior',
};

/**
 * O que fica SÓ neste aparelho, de propósito (para a tela de Configurações e para os testes não deixarem
 * nenhuma escapar para a nuvem).
 */
export const CHAVES_DO_APARELHO: readonly string[] = [
  'coliseu.som.desligado',
  'coliseu.som.volume',
  'coliseu.musica.desligada',
  'coliseu.vozes',
  'coliseu.preferencias',
  'coliseu.cutscene.auto',
  'coliseu.luta.modo',
  'coliseu.dificuldade',
  'coliseu.conta',
  'coliseu.dbx.pendente',
  'coliseu.gd.arquivos',
  'coliseu.partida.aberta',
  'coliseu.boot.vista',
  'ludios.vinheta.vista',
  'coliseu.teste.ok',
  'coliseu.teste.erros',
];

/** O pedaço `roma` do progresso na nuvem: o texto de cada chave, igual ao do navegador. */
export interface PacoteRoma {
  versao: 1;
  chaves: Record<string, string>;
  /** Quando o progresso foi apagado pela última vez (ISO). O que é de antes disso não volta. */
  zeradoEm?: string;
}

const CHAVE_ZERADO = 'coliseu.roma-nova.zerado-em';

type Guardado = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

function jeitoDe(chave: string): Juntar | null {
  if (Object.prototype.hasOwnProperty.call(CHAVES_SINCRONIZADAS, chave)) return CHAVES_SINCRONIZADAS[chave]!;
  for (const [p, j] of Object.entries(PREFIXOS_SINCRONIZADOS)) if (chave.startsWith(p) && chave.length > p.length && chave.length < p.length + 40) return j;
  return null;
}
export const ehSincronizada = (chave: string) => jeitoDe(chave) !== null;

function guardado(): Guardado | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Todas as chaves sincronizadas que existem neste navegador. */
function chavesPresentes(g: Guardado): string[] {
  const fixas = Object.keys(CHAVES_SINCRONIZADAS).filter((k) => g.getItem(k) !== null);
  const outras: string[] = [];
  for (let i = 0; i < g.length; i++) {
    const k = g.key(i);
    if (k && !(k in CHAVES_SINCRONIZADAS) && ehSincronizada(k)) outras.push(k);
  }
  return [...fixas, ...outras.sort()];
}

/** Junta o progresso guardado neste aparelho num pacote para a nuvem (só lê; não muda nada). */
export function empacotarRoma(g: Guardado | null = guardado()): PacoteRoma {
  const p: PacoteRoma = { versao: 1, chaves: {} };
  if (!g) return p;
  try {
    for (const k of chavesPresentes(g)) {
      const v = g.getItem(k);
      if (v !== null) p.chaves[k] = v;
    }
    const z = g.getItem(CHAVE_ZERADO);
    if (z) p.zeradoEm = z;
  } catch {
    /* sem armazenamento: pacote vazio */
  }
  return p;
}

/** Confere um pacote vindo da nuvem: só fica o que é texto e de uma chave da lista. null se não for pacote. */
export function validarPacoteRoma(bruto: unknown): PacoteRoma | null {
  const b = bruto as Partial<PacoteRoma> | null;
  if (!b || typeof b !== 'object' || b.versao !== 1 || !b.chaves || typeof b.chaves !== 'object' || Array.isArray(b.chaves)) return null;
  const chaves: Record<string, string> = {};
  for (const [k, v] of Object.entries(b.chaves)) if (typeof v === 'string' && v.length < 200_000 && ehSincronizada(k)) chaves[k] = v;
  return { versao: 1, chaves, ...(typeof b.zeradoEm === 'string' ? { zeradoEm: b.zeradoEm } : {}) };
}

// ---------------------------------------------------------------------------------------------- juntar
function json(t: string | undefined): unknown {
  if (t === undefined) return undefined;
  try {
    return JSON.parse(t);
  } catch {
    return undefined;
  }
}
const textos = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const uniao = (a: unknown, b: unknown): string[] => [...new Set([...textos(a), ...textos(b)])];
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Quanto o estado dos objetos da história já andou (para escolher o lado mais adiantado). */
function andouObjetos(v: unknown): number {
  const o = obj(v);
  const vezes = Object.values(obj(o.vezes)).reduce<number>((s, n) => s + (typeof n === 'number' ? n : 0), 0);
  return textos(o.marcos).length * 100 + textos(o.foram).length * 10 + textos(o.tem).length * 10 + Object.keys(obj(o.bau)).length * 10 + vezes;
}

/** Junta uma chave que existe nos dois lados (o texto do aparelho e o da nuvem). */
function juntarChave(jeito: Juntar, aqui: string, la: string): string {
  if (aqui === la) return aqui;
  const a = json(aqui);
  const b = json(la);
  // Um dos lados está estragado: fica o outro (o do aparelho, se os dois estiverem).
  if (a === undefined) return b === undefined ? aqui : la;
  if (b === undefined) return aqui;
  switch (jeito) {
    case 'lista': {
      const u = uniao(a, b);
      return u.length === textos(a).length && Array.isArray(a) ? aqui : JSON.stringify(u);
    }
    case 'tarefas': {
      const oa = obj(a);
      const ob = obj(b);
      return JSON.stringify({ ...ob, ...oa, pedidas: uniao(oa.pedidas, ob.pedidas), passos: uniao(oa.passos, ob.passos), feitas: uniao(oa.feitas, ob.feitas) });
    }
    case 'treinos': {
      const oa = obj(a);
      const ob = obj(b);
      const r: Record<string, number> = {};
      for (const k of new Set([...Object.keys(oa), ...Object.keys(ob)])) {
        const n = Math.max(typeof oa[k] === 'number' ? (oa[k] as number) : 0, typeof ob[k] === 'number' ? (ob[k] as number) : 0);
        if (n > 0) r[k] = n;
      }
      return JSON.stringify(r);
    }
    case 'objetos':
      // A mochila, o baú e o que já foi devolvido dependem uns dos outros: somar pedaços poderia pôr a mesma
      // coisa em dois lugares. Fica a cópia inteira que andou mais (empate: a do aparelho).
      return andouObjetos(b) > andouObjetos(a) ? la : aqui;
    case 'caminhos': {
      const oa = obj(a);
      const ob = obj(b);
      return JSON.stringify({ ...ob, ...oa, ...(oa.quem ?? ob.quem ? { quem: oa.quem ?? ob.quem } : {}), abertos: uniao(oa.abertos, ob.abertos) });
    }
    case 'maior':
      return Number(b) > Number(a) ? la : aqui;
    case 'visto':
      return aqui === '1' || la !== '1' ? aqui : la;
    case 'aparelho':
      return aqui;
  }
}

/**
 * Junta o pacote do aparelho com o da nuvem, chave por chave, sem perder nada. Só o que foi APAGAR PROGRESSO
 * (zeradoEm mais novo de um lado) descarta o lado que ficou de antes.
 */
export function mesclarRoma(aqui: PacoteRoma, la: PacoteRoma | null, primeiraVez = false): PacoteRoma {
  if (!la) return aqui;
  const za = aqui.zeradoEm ?? '';
  const zl = la.zeradoEm ?? '';
  // O outro lado ainda não sabe que o progresso foi apagado: o que ele tem é de antes, e não volta.
  // Menos na primeira vez de um aparelho: aí soma tudo (o que ele jogou antes de entrar na conta não some).
  if (!primeiraVez && za > zl) return aqui;
  if (!primeiraVez && zl > za) return la;
  const z = za > zl ? za : zl;
  const chaves: Record<string, string> = {};
  // "aparelho" (dia da semana, marca do mapa): é de quem está jogando. Só vem da nuvem num aparelho novo.
  const aparelhoNovo = Object.keys(aqui.chaves).length === 0;
  for (const k of new Set([...Object.keys(aqui.chaves), ...Object.keys(la.chaves)])) {
    const jeito = jeitoDe(k);
    if (!jeito) continue;
    const a = aqui.chaves[k];
    const b = la.chaves[k];
    if (a !== undefined && b !== undefined) chaves[k] = juntarChave(jeito, a, b);
    else if (a !== undefined) chaves[k] = a;
    else if (b !== undefined && (jeito !== 'aparelho' || aparelhoNovo)) chaves[k] = b;
  }
  return { versao: 1, chaves, ...(z ? { zeradoEm: z } : {}) };
}

export function pacotesIguais(a: PacoteRoma | null, b: PacoteRoma | null): boolean {
  if (!a || !b) return a === b;
  if ((a.zeradoEm ?? '') !== (b.zeradoEm ?? '')) return false;
  const ka = Object.keys(a.chaves);
  return ka.length === Object.keys(b.chaves).length && ka.every((k) => a.chaves[k] === b.chaves[k]);
}

/**
 * Grava no aparelho o pacote juntado. Só escreve as chaves que mudaram; só apaga uma chave quando o progresso
 * foi zerado (pacote com zeradoEm mais novo que o do aparelho). Devolve se mudou alguma coisa.
 */
export function desempacotarRoma(p: PacoteRoma, g: Guardado | null = guardado()): boolean {
  if (!g) return false;
  let mudou = false;
  try {
    const antes = empacotarRoma(g);
    if ((p.zeradoEm ?? '') > (antes.zeradoEm ?? '')) {
      for (const k of Object.keys(antes.chaves)) if (!(k in p.chaves)) g.removeItem(k);
      g.setItem(CHAVE_ZERADO, p.zeradoEm!);
      mudou = true;
    }
    for (const [k, v] of Object.entries(p.chaves)) {
      if (!ehSincronizada(k) || antes.chaves[k] === v) continue;
      g.setItem(k, v);
      mudou = true;
    }
  } catch {
    /* sem lugar para guardar: fica como estava */
  }
  if (mudou) avisos.forEach((f) => f(true));
  return mudou;
}

/**
 * APAGAR PROGRESSO: zera as chaves de progresso deste aparelho e marca a hora. As preferências ficam, e o
 * "como jogar" do Arcade já visto também (é explicação de botão, não progresso).
 */
export function zerarRoma(g: Guardado | null = guardado(), agora = new Date().toISOString()) {
  if (!g) return;
  try {
    for (const k of chavesPresentes(g)) if (jeitoDe(k) !== 'visto') g.removeItem(k);
    g.setItem(CHAVE_ZERADO, agora);
  } catch {
    /* nada a fazer */
  }
  avisos.forEach((f) => f(true));
}

// ---------------------------------------------------------------------------------------------- avisos
// Cada sistema da Roma avisa aqui quando grava. A conta escuta e manda para a nuvem (com uma espera).
// `deFora` = veio da nuvem (a tela precisa reler, mas não precisa mandar de volta).
const avisos = new Set<(deFora: boolean) => void>();
export function avisarMudancaRoma() {
  avisos.forEach((f) => f(false));
}
export function aoMudarRoma(f: (deFora: boolean) => void): () => void {
  avisos.add(f);
  return () => avisos.delete(f);
}
