/**
 * A DANÇA DOS ESPETOS (Cap. 6, intervalo surpresa na arena; refeito em 03/12/2026).
 * Um piso de 4 x 3 placas de ferro. Em cada onda algumas placas ACENDEM (vermelho) e logo os espetos
 * sobem nelas. Você pula de placa em placa (uma por vez) para uma que não acendeu.
 * O ARAUTO, no canto da plateia, levanta uma plaquinha com o desenho da PRÓXIMA onda.
 * Rodada 2 (03/12/2026): a placa do arauto passou a ser NECESSÁRIA. No último trecho o chão acende
 * tarde demais para quem só reage ao vermelho (0,4 s) e a placa livre fica a 2 ou 3 pulos de onde
 * você está; quem leu a placa já foi andando na pausa. No meio, a VARREDURA: a fileira livre anda
 * uma coluna por onda, quase sem pausa. Cada tentativa sorteia (e espelha) as ondas de novo.
 * Rodada 3: o final dá 1 s de pausa para quem leu a placa ir andando (um jogador de verdade chega);
 * `causa` diz se o último espeto pegou quem ficou parado ou quem pulou neles já em pé.
 * Perdeu = recomeça no trecho em que estava.
 */

export const COLS = 4;
export const LINHAS = 3;
export const PULO = 0.16; // segundos no ar entre uma placa e outra
export const SOBE = 0.7; // tempo dos espetos em pé
export const ESPERA_INICIO = 1.4;
export const INVULNERAVEL = 1;

/** Desenho de uma onda: 3 linhas de 4 letras, X = espeto. */
const P = (...l: string[]) => l.join('');
const BASE_A = [P('XXXX', '....', '....'), P('....', 'XXXX', '....'), P('XX..', 'XX..', 'XX..'), P('XXXX', 'XXXX', '....'), P('X...', 'XX..', 'XXX.')];
const BASE_B = [P('X.X.', '.X.X', 'X.X.'), P('XXXX', 'X..X', 'XXXX'), P('.XX.', '.XX.', '.XX.'), P('XXXX', '....', 'XXXX'), P('XXX.', '.X..', '..XX'), P('XX.X', '....', 'X.XX'), P('XXXX', 'X..X', 'X..X')];

export interface Onda {
  p: string;
  aviso: number; // quanto tempo o chão fica aceso antes dos espetos
  pausa: number; // antes de ela acender (depois que os espetos da anterior descem)
  tipo?: 'varre' | 'longe';
}
export interface Trecho {
  nome: string;
  ondas: Onda[];
}

export const temEspeto = (p: string, c: number, r: number) => p[r * COLS + c] === 'X';
const livres = (p: string) => [...p].flatMap((x, k) => (x === '.' ? [k] : []));
const dist = (a: number, b: number) => Math.abs((a % COLS) - (b % COLS)) + Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS));
/** A menor distância (em pulos) de alguma placa livre de `de` até alguma placa livre de `para`. */
export const distancia = (de: string, para: string) => Math.min(...livres(de).flatMap((a) => livres(para).map((b) => dist(a, b))));

function sorteio(semente: number) {
  let s = Math.floor(Math.abs(semente)) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
/** Espelha o desenho (de lado e/ou de frente para trás). */
function espelhar(p: string, h: boolean, v: boolean) {
  let out = '';
  for (let r = 0; r < LINHAS; r++)
    for (let c = 0; c < COLS; c++) {
      const rr = v ? LINHAS - 1 - r : r;
      const cc = h ? COLS - 1 - c : c;
      out += p[rr * COLS + cc];
    }
  return out;
}
const soLivre = (ks: number[]) => Array.from({ length: COLS * LINHAS }, (_, k) => (ks.includes(k) ? '.' : 'X')).join('');

/** Monta os três trechos (cada tentativa, um sorteio). */
export function montarTrechos(semente: number): Trecho[] {
  const r = sorteio(semente * 13 + 7);
  const pega = <T,>(l: T[]) => l[Math.floor(r() * l.length)]!;
  const embaralha = <T,>(l: T[]) => {
    const a = [...l];
    for (let k = a.length - 1; k > 0; k--) {
      const i = Math.floor(r() * (k + 1));
      [a[k], a[i]] = [a[i]!, a[k]!];
    }
    return a;
  };
  const vira = (p: string) => espelhar(p, r() < 0.5, r() < 0.5);
  let antes = P('....', '....', '....');
  const nova = (p: string, aviso: number, pausa: number, tipo?: Onda['tipo']): Onda => {
    // nunca repete o mesmo desenho seguido
    if (p === antes) p = espelhar(p, true, true) === p ? espelhar(p, false, true) : espelhar(p, true, true);
    antes = p;
    return { p, aviso, pausa, tipo };
  };

  // 1) aquecimento: muita placa livre, bastante aviso
  const t1 = embaralha(BASE_A).map((p) => nova(vira(p), 1.3, 0.5));

  // 2) a plateia quer mais: três desenhos e a VARREDURA (a fileira livre anda uma coluna por onda)
  const t2 = embaralha(BASE_B)
    .slice(0, 3)
    .map((p) => nova(vira(p), 0.85, 0.45));
  const daEsq = r() < 0.5;
  for (let k = 0; k < COLS; k++) {
    const c = daEsq ? k : COLS - 1 - k;
    const ks = [0, 1, 2].map((rr) => rr * COLS + c);
    t2.push(nova(soLivre(ks), 0.6, k === 0 ? 0.5 : 0.3, 'varre'));
  }

  // 3) grande final: uma ou duas placas livres, LONGE de onde você está; o chão acende tarde
  const t3: Onda[] = [];
  let anterior = t2[t2.length - 1]!.p;
  for (let k = 0; k < 7; k++) {
    const ant = livres(anterior);
    const longe = (min: number) => Array.from({ length: COLS * LINHAS }, (_, i) => i).filter((i) => Math.min(...ant.map((a) => dist(a, i))) === min);
    const tres = longe(3);
    const lista = tres.length && r() < 0.45 ? tres : longe(2).length ? longe(2) : tres.length ? tres : longe(1);
    const a = pega(lista);
    const ks = [a];
    if (r() < 0.35) {
      const viz = lista.filter((i) => dist(i, a) === 1);
      if (viz.length) ks.push(pega(viz));
    }
    const o = nova(soLivre(ks), 0.4, 1.0, 'longe');
    t3.push(o);
    anterior = o.p;
  }
  return [
    { nome: 'AQUECIMENTO', ondas: t1 },
    { nome: 'A PLATEIA QUER MAIS', ondas: t2 },
    { nome: 'GRANDE FINAL', ondas: t3 },
  ];
}

export type Aviso = 'acende' | 'sobe' | 'ai' | 'pulo' | 'trecho' | 'acabou';
export interface Jogo {
  t: number;
  trechos: Trecho[];
  trecho: number;
  onda: number;
  fase: 'espera' | 'aviso' | 'sobe' | 'pausa';
  faseT: number; // quando a fase começou
  c: number;
  r: number;
  pulo: { de: [number, number]; t: number } | null;
  vidas: number;
  machucou: number; // quando levou o último espeto
  ultimoPulo: number; // quando pulou pela última vez
  /** O último espeto: ficou parado na placa acesa, ou pulou nos espetos já em pé. */
  causa: 'parado' | 'pulou' | null;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

/** `trecho`: de onde começa (TENTAR DE NOVO volta para o começo do trecho em que perdeu). */
export function novoJogo(trecho = 0, semente = Math.floor(Math.random() * 1e6)): Jogo {
  return { t: 0, trechos: montarTrechos(semente), trecho, onda: 0, fase: 'espera', faseT: 0, c: 1, r: 1, pulo: null, vidas: 3, machucou: -9, ultimoPulo: -9, causa: null, avisos: [], fim: null };
}

export const ondaAtual = (j: Jogo) => j.trechos[j.trecho]!.ondas[j.onda]!;
/** A próxima onda (a que o arauto mostra na placa). */
export function proxima(j: Jogo): Onda | null {
  const tr = j.trechos[j.trecho]!;
  if (j.onda + 1 < tr.ondas.length) return tr.ondas[j.onda + 1]!;
  return j.trechos[j.trecho + 1]?.ondas[0] ?? null;
}
/** A onda que vem a seguir (a que vai acender agora, ou a que está acesa). */
export const aSeguir = (j: Jogo): Onda | null => (j.fase === 'espera' || j.fase === 'aviso' ? ondaAtual(j) : j.fase === 'pausa' ? proxima(j) : ondaAtual(j));
/**
 * O desenho que a placa do arauto mostra: antes da primeira onda, a primeira (é ela que vai acender);
 * daí em diante, sempre a PRÓXIMA (troca quando a atual acende, para dar tempo de ir andando).
 */
export const naPlaca = (j: Jogo): Onda | null => (j.fase === 'espera' ? ondaAtual(j) : proxima(j));
export const totalOndas = (j: Jogo) => j.trechos.reduce((s, t) => s + t.ondas.length, 0);
export const ondasFeitas = (j: Jogo) => j.trechos.slice(0, j.trecho).reduce((s, t) => s + t.ondas.length, 0) + j.onda;

export type Direcao = 'cima' | 'baixo' | 'esq' | 'dir' | null;

export function passo(j0: Jogo, dir: Direcao, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);

  // o pulo
  if (j.pulo && j.t - j.pulo.t >= PULO) j.pulo = null;
  if (dir && !j.pulo) {
    const [dc, dr] = dir === 'esq' ? [-1, 0] : dir === 'dir' ? [1, 0] : dir === 'cima' ? [0, -1] : [0, 1];
    const c = j.c + dc;
    const r = j.r + dr;
    if (c >= 0 && c < COLS && r >= 0 && r < LINHAS) {
      j.pulo = { de: [j.c, j.r], t: j.t };
      j.ultimoPulo = j.t;
      j.c = c;
      j.r = r;
      avisar('pulo');
    }
  }

  // as fases da onda
  const onda = ondaAtual(j);
  const dur = j.fase === 'espera' ? ESPERA_INICIO : j.fase === 'aviso' ? onda.aviso : j.fase === 'sobe' ? SOBE : (proxima(j)?.pausa ?? 0.3);
  if (j.t - j.faseT >= dur) {
    j.faseT = j.t;
    if (j.fase === 'espera') {
      j.fase = 'aviso';
      avisar('acende');
    } else if (j.fase === 'aviso') {
      j.fase = 'sobe';
      avisar('sobe');
    } else if (j.fase === 'sobe') {
      j.fase = 'pausa';
    } else {
      // próxima onda
      if (j.onda + 1 < j.trechos[j.trecho]!.ondas.length) j.onda++;
      else if (j.trecho + 1 < j.trechos.length) {
        j.trecho++;
        j.onda = 0;
        avisar('trecho');
      } else {
        j.fim = 'ganhou';
        avisar('acabou');
        return j;
      }
      j.fase = 'aviso';
      avisar('acende');
    }
  }

  // os espetos em pé machucam quem está (ou cai) na placa
  if (j.fase === 'sobe' && temEspeto(ondaAtual(j).p, j.c, j.r) && j.t - j.machucou >= INVULNERAVEL) {
    j.machucou = j.t;
    j.causa = j.ultimoPulo > j.faseT ? 'pulou' : 'parado';
    j.vidas--;
    avisar('ai');
    if (j.vidas <= 0) {
      j.fim = 'perdeu';
      avisar('acabou');
    }
  }
  return j;
}

/** Passos até a placa livre mais perto (para a ajuda e para os testes). */
export function caminho(p: string, c: number, r: number): Direcao[] {
  const fila: { c: number; r: number; d: Direcao[] }[] = [{ c, r, d: [] }];
  const visto = new Set([`${c},${r}`]);
  while (fila.length) {
    const n = fila.shift()!;
    if (!temEspeto(p, n.c, n.r)) return n.d;
    for (const [d, dc, dr] of [['esq', -1, 0], ['dir', 1, 0], ['cima', 0, -1], ['baixo', 0, 1]] as const) {
      const nc = n.c + dc;
      const nr = n.r + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= LINHAS || visto.has(`${nc},${nr}`)) continue;
      visto.add(`${nc},${nr}`);
      fila.push({ c: nc, r: nr, d: [...n.d, d] });
    }
  }
  return [];
}
