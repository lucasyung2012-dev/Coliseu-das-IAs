import type { Fala, Falante, Lugar } from './roteiro';

/**
 * O MUNDO VISTO DE CIMA (22/11/2026, o Lucas quis "Undertale + Stardew Valley + Hollow
 * Knight"): um mapa de ladrilhos para andar livre, para todos os lados, com um botão
 * só para interagir (ler, examinar, falar). As pessoas andam sozinhas. Funções puras.
 *
 * Medidas em ladrilhos: x para a direita, y para baixo. O gladiador ocupa a parte de
 * baixo do ladrilho (os pés): uma caixa de 0,6 × 0,35.
 */

/** Os ladrilhos do mapa (um caractere cada). */
export type Ladrilho =
  | '#' // parede
  | 'J' // parede com janela
  | 'E' // estante de livros
  | '.' // chão de pedra
  | 'c' // tapete
  | 'T' // mesa
  | 'S' // estátua
  | 'p' // coluna
  | 'v' // castiçal (ou tocha)
  | 'P' // a saída (escada, porta)
  | 'o' // nicho de ossos (catacumbas)
  | 'm' // chão de mármore
  | 'f' // fonte
  | 't' // barraca de feira
  | 'g' // grade de ferro
  | 'x' // monte de sucata (ou caixotes)
  | 'M' // a máquina violeta do Arquivo
  | 'N' // parede com nomes gravados
  | 'a' // areia (o pátio do Ludus)
  | 'D' // boneco de treino
  | 'F' // a forja do ferreiro
  // O Ludus melhor (28/11/2026): troféu, pedestal vazio, quadro do Brutus e o poste do revezamento.
  | '+'
  | '-'
  | '!'
  | '|'

// Novos (22/11/2026, mapas do Octavius e do Helios): água, barril, caixote, amarra, farol, casco de navio,
// banco de remo, tambor, cartaz, telescópio, planetário, mapa do céu, janela acesa, chaminé, parapeito,
// tripé do oráculo, espelho, arquibancada, camarote e mural.
const SOLIDOS = new Set<string>(['#', 'J', 'E', 'T', 'S', 'p', 'v', 'o', 'f', 't', 'g', 'x', 'M', 'N', 'D', 'F', 'w', 'b', 'k', 'r', 'H', 'n', 'q', 'A', 'C', 'U', 'O', 'K', 'W', 'h', 'V', 'Q', 'Y', 'B', 'X', 'I', 'G', 'L', 'z', 'l', 'R', 'j', 'i', '1', '2', '3', '4', '5', '6', '7', '8', '9', 's', 'y', '*', '^', '%', '+', '-', '!', '|']);

export interface Coisa {
  id: string;
  /** Onde fica (ladrilho). */
  x: number;
  y: number;
  falas: Fala[];
  /** Precisa examinar para a saída abrir. */
  obrigatorio?: boolean;
  /** Pedaço da chave do capítulo secreto. */
  segredo?: string;
}

export interface Pessoa {
  id: string;
  quem: Falante;
  /** Onde começa e para onde anda (vai e volta entre os pontos). */
  rota: [number, number][];
  falas: Fala[];
  obrigatorio?: boolean;
  /** Segredo que esta pessoa dá quando você termina de conversar (um foragido de Roma à noite, por exemplo). */
  segredo?: string;
  /** Inimigo de ronda (22/11/2026): anda e olha para a frente; se vê o gladiador, começa o duelo. */
  inimigo?: string;
}

export interface Mundo {
  id: string;
  /** O mapa: uma linha por string. */
  mapa: string[];
  objetivo: string;
  /** Onde o gladiador começa. */
  inicio: [number, number];
  coisas: Coisa[];
  pessoas: Pessoa[];
  /** O tema das cores (biblioteca, porto, observatório...). */
  tema: TemaMundo;
  /** O lugar para a música e para o cartão do save. */
  lugar: Lugar;
  /**
   * Como se sai daqui (22/11/2026, pedido do Lucas: cada mapa com a sua saída, ou nenhuma).
   * Com `estilo`, o mapa tem o ladrilho P desenhado do jeito do lugar e com o nome dele.
   * Sem `estilo`, não há lugar de saída: depois de ver o que precisa, aparece um botão.
   */
  saida?: SaidaMundo;
  /** As fachadas dos lugares (Roma caminhável): 5 × 4 ladrilhos a partir de x, y, com o nome. */
  fachadas?: { id: string; x: number; y: number; nome: string }[];
  /** De dia (a Biblioteca reaberta): pouco escuro em volta e o sol nas janelas. */
  claro?: boolean;
  /** ROMA À NOITE: tudo escuro, a luz só em volta do gladiador e dos lampiões. */
  noite?: boolean;
  /** Os lampiões acesos (ladrilhos). */
  luzes?: [number, number][];
}

export type EstiloSaida = 'escada' | 'arco' | 'portao' | 'prancha' | 'escadaMao' | 'grade' | 'porta';
export interface SaidaMundo {
  rotulo: string;
  estilo?: EstiloSaida;
}

/** As cores do mapa: biblioteca, catacumbas (escuro, com tochas), Fórum (claro, ao ar livre) e o túnel. */
export type TemaMundo = 'biblioteca' | 'catacumbas' | 'forum' | 'tunel' | 'ludus' | 'porto' | 'navio' | 'mercado' | 'observatorio' | 'telhados' | 'aqueduto' | 'templo' | 'arena' | 'rua';

export type Direcao = 'cima' | 'baixo' | 'esq' | 'dir';

export interface EstadoMundo {
  tempo: number;
  x: number;
  y: number;
  dir: Direcao;
  andando: boolean;
  /** Quem e o que já viu ou falou. */
  vistos: string[];
  /** Onde cada pessoa está (vai e volta na rota). O inimigo de ronda: até quando PERSEGUE e até quando fica procurando ("?"). */
  pessoas: Record<string, { x: number; y: number; alvo: number; esperaAte: number; dir: Direcao; persegue?: number; perdeu?: number }>;
  fim: boolean;
  /** ESCONDIDO (29/11/2026): parado colado num barril, caixote, estante, coluna... a ronda não vê. */
  escondido?: boolean;
}

export interface EntradaMundo {
  cima: boolean;
  baixo: boolean;
  esq: boolean;
  dir: boolean;
  /** O JOYSTICK (29/11/2026): para qualquer lado, de -1 a 1 (y para baixo). Mais longe do meio = mais rápido. */
  vx?: number;
  vy?: number;
}

export const VELOCIDADE_MUNDO = 3.4; // ladrilhos por segundo
/** A ronda correndo atrás de você: um pouco mais devagar que você (dá para fugir e se esconder). */
export const VELOCIDADE_PERSEGUE = 2.7;
/** Onde dá para se esconder: colado num destes (barril, caixote, sucata, barraca, estante, ossos, estátua, coluna, mesa). */
const ESCONDE = new Set<string>(['b', 'k', 'x', 't', 'E', 'o', 'S', 'p', 'T', 'H']);
/** Parado aqui, dá para se esconder? (tem um esconderijo colado do lado, em cima ou embaixo) */
export function esconderijoEm(m: Mundo, x: number, y: number): boolean {
  return ([[-0.75, -0.15], [0.75, -0.15], [0, -0.8], [0, 0.45]] as const).some(([dx, dy]) => ESCONDE.has(ladrilhoEm(m, x + dx, y + dy)));
}
const VELOCIDADE_PESSOA = 1.2;
const PERTO = 1.25;

export function ladrilhoEm(m: Mundo, x: number, y: number): string {
  return m.mapa[Math.floor(y)]?.[Math.floor(x)] ?? '#';
}

/**
 * QUEM FICA NA FRENTE (23/12/2026, bug do Lucas na Biblioteca: o herói aparecia por cima das estantes). Tudo o que é
 * em pé (gente, a estante alta, a coluna) é desenhado na ordem do PÉ: quem tem o pé mais embaixo na tela fica
 * na frente. A estante tem o pé na beirada de baixo do ladrilho dela.
 */
export function zDoPe(y: number): number {
  return 5 + Math.floor(y * 10);
}

/** As peças do mapa que sobem acima do próprio ladrilho (a estante e a coluna): o gladiador passa atrás delas. */
export const PECAS_ALTAS = 'Ep';

/** Um pedaço de peças altas iguais lado a lado numa linha do mapa (de x0 a x1), com o z do pé delas. */
export interface PecaAlta {
  tipo: string;
  x0: number;
  x1: number;
  y: number;
  z: number;
}

/** As peças altas do mapa, juntando as iguais lado a lado (uma camada por fileira de estantes). */
export function pecasAltas(m: Pick<Mundo, 'mapa'>): PecaAlta[] {
  const lista: PecaAlta[] = [];
  m.mapa.forEach((linha, y) => {
    for (let x = 0; x < linha.length; x++) {
      const c = linha[x]!;
      if (!PECAS_ALTAS.includes(c)) continue;
      let x1 = x;
      while (linha[x1 + 1] === c) x1++;
      lista.push({ tipo: c, x0: x, x1, y, z: zDoPe(y + 1) });
      x = x1;
    }
  });
  return lista;
}

/** Dá para estar com os pés em (x, y)? (Paredes, móveis e pessoas seguram.) */
export function livre(m: Mundo, x: number, y: number, pessoas: EstadoMundo['pessoas'] = {}): boolean {
  const meio = 0.3;
  const fundo = 0.32;
  for (const [cx, cy] of [
    [x - meio, y - fundo],
    [x + meio, y - fundo],
    [x - meio, y - 0.02],
    [x + meio, y - 0.02],
  ] as const) {
    if (SOLIDOS.has(ladrilhoEm(m, cx, cy))) return false;
  }
  for (const p of Object.values(pessoas)) if (Math.abs(p.x - x) < 0.55 && Math.abs(p.y - y) < 0.35) return false;
  return true;
}

export function novoMundo(m: Mundo): EstadoMundo {
  return {
    tempo: 0,
    x: m.inicio[0] + 0.5,
    y: m.inicio[1] + 0.8,
    dir: 'baixo',
    andando: false,
    vistos: [],
    pessoas: Object.fromEntries(m.pessoas.map((p) => [p.id, { x: p.rota[0]![0] + 0.5, y: p.rota[0]![1] + 0.8, alvo: 0, esperaAte: 0, dir: 'baixo' as Direcao }])),
    fim: false,
  };
}

/** Um passo do mundo (dt em ms). `parado`: durante uma conversa ninguém anda. */
export function passoMundo(m: Mundo, s: EstadoMundo, e: EntradaMundo, dt: number, parado = false): EstadoMundo {
  if (s.fim) return s;
  const seg = dt / 1000;
  const tempo = s.tempo + dt;
  let { x, y, dir } = s;
  let andando = false;
  if (!parado) {
    let dx = (e.dir ? 1 : 0) - (e.esq ? 1 : 0);
    let dy = (e.baixo ? 1 : 0) - (e.cima ? 1 : 0);
    let n = dx && dy ? Math.SQRT1_2 : 1;
    const forca = Math.hypot(e.vx ?? 0, e.vy ?? 0);
    const joystick = forca > 0.05;
    if (joystick) {
      // o joystick: a direção exata; a velocidade cresce com a distância do meio (devagar até 45%, cheia no fim)
      dx = (e.vx ?? 0) / forca;
      dy = (e.vy ?? 0) / forca;
      n = Math.min(1, 0.45 + forca * 0.7);
    }
    if (dx || dy) {
      andando = true;
      const passo = VELOCIDADE_MUNDO * seg * n;
      // Anda em x e em y separados: encostando numa parede, desliza ao longo dela.
      if (dx && livre(m, x + dx * passo, y, s.pessoas)) x += dx * passo;
      if (dy && livre(m, x, y + dy * passo, s.pessoas)) y += dy * passo;
      dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'dir' : 'esq') : dy > 0 ? 'baixo' : 'cima';
      if (dx && dy && !joystick) dir = dx > 0 ? 'dir' : 'esq';
    }
  }
  const escondido = !andando && esconderijoEm(m, x, y);
  // As pessoas vão e voltam na rota, com uma pausa em cada ponto.
  const pessoas = { ...s.pessoas };
  if (!parado) {
    for (const p of m.pessoas) {
      const at = pessoas[p.id]!;
      // A RONDA QUE PERSEGUE (29/11/2026): viu você, corre atrás; perde você se você se esconder, correr longe
      // ou demorar demais (aí fica procurando um pouco e volta para a ronda).
      if (p.inimigo && !s.vistos.includes(p.id)) {
        const hx = x - at.x;
        const hy = y - at.y;
        const d = Math.hypot(hx, hy);
        if (at.persegue !== undefined) {
          if ((escondido && d > 1.2) || tempo > at.persegue || d > 7) {
            pessoas[p.id] = { ...at, persegue: undefined, perdeu: tempo + 1600, esperaAte: tempo + 1600 };
            continue;
          }
          const passo = Math.min(d, VELOCIDADE_PERSEGUE * seg);
          let nx = at.x;
          let ny = at.y;
          if (d > 0 && livre(m, at.x + (hx / d) * passo, at.y)) nx += (hx / d) * passo;
          if (d > 0 && livre(m, nx, at.y + (hy / d) * passo)) ny += (hy / d) * passo;
          pessoas[p.id] = { ...at, x: nx, y: ny, dir: Math.abs(hx) > Math.abs(hy) ? (hx > 0 ? 'dir' : 'esq') : hy > 0 ? 'baixo' : 'cima' };
          continue;
        }
        const [fx, fy] = { cima: [0, -1], baixo: [0, 1], esq: [-1, 0], dir: [1, 0] }[at.dir];
        const olhando = d > 0 ? (hx * fx! + hy * fy!) / d : 1;
        if (!escondido && d < 3 && olhando > 0.9 && tempo >= (at.perdeu ?? 0)) {
          pessoas[p.id] = { ...at, persegue: tempo + 6000 };
          continue;
        }
      }
      if ((p.rota.length < 2 && !p.inimigo) || p.rota.length === 0 || tempo < at.esperaAte || s.vistos.includes(p.id)) continue;
      // Perto do gladiador, a pessoa para e olha para ele (o inimigo de ronda não: segue a ronda).
      if (!p.inimigo && Math.hypot(at.x - x, at.y - y) < PERTO + 0.4) continue;
      const [ax, ay] = p.rota[at.alvo]!;
      const tx = ax + 0.5;
      const ty = ay + 0.8;
      const ddx = tx - at.x;
      const ddy = ty - at.y;
      const d = Math.hypot(ddx, ddy);
      if (d < 0.05) {
        pessoas[p.id] = { ...at, alvo: (at.alvo + 1) % p.rota.length, esperaAte: tempo + 1400 };
        continue;
      }
      const passo = Math.min(d, VELOCIDADE_PESSOA * seg);
      let nx = at.x + (ddx / d) * passo;
      let ny = at.y + (ddy / d) * passo;
      // a ronda que voltou de uma perseguição anda desviando das paredes (eixo por eixo); presa, volta direto
      if (p.inimigo && !livre(m, nx, ny)) {
        nx = livre(m, nx, at.y) ? nx : at.x;
        ny = livre(m, nx, ny) ? ny : at.y;
        if (nx === at.x && ny === at.y) {
          nx = tx;
          ny = ty;
        }
      }
      pessoas[p.id] = { ...at, x: nx, y: ny, dir: Math.abs(ddx) > Math.abs(ddy) ? (ddx > 0 ? 'dir' : 'esq') : ddy > 0 ? 'baixo' : 'cima' };
    }
  }
  let r: EstadoMundo = { ...s, tempo, x, y, dir, andando, pessoas, escondido };
  // A saída: pisou nela com tudo o que precisava visto.
  if (ladrilhoEm(m, x, y - 0.1) === 'P' && saidaAbertaMundo(m, r)) r = { ...r, fim: true };
  return r;
}

/** O que dá para interagir agora: a pessoa ou coisa mais perto, na frente do gladiador. */
export function pertoDe(m: Mundo, s: EstadoMundo): { tipo: 'coisa'; c: Coisa } | { tipo: 'pessoa'; p: Pessoa } | null {
  const frente = { cima: [0, -0.6], baixo: [0, 0.4], esq: [-0.6, 0], dir: [0.6, 0] }[s.dir];
  const fx = s.x + frente[0]!;
  const fy = s.y - 0.3 + frente[1]!;
  let melhor: { d: number; r: { tipo: 'coisa'; c: Coisa } | { tipo: 'pessoa'; p: Pessoa } } | null = null;
  for (const p of m.pessoas) {
    if (p.inimigo) continue;
    const at = s.pessoas[p.id]!;
    const d = Math.hypot(at.x - fx, at.y - 0.3 - fy);
    if (d < PERTO && (!melhor || d < melhor.d)) melhor = { d, r: { tipo: 'pessoa', p } };
  }
  for (const c of m.coisas) {
    const d = Math.hypot(c.x + 0.5 - fx, c.y + 0.5 - fy);
    if (d < PERTO && (!melhor || d < melhor.d)) melhor = { d, r: { tipo: 'coisa', c } };
  }
  return melhor?.r ?? null;
}

/**
 * Algum inimigo de ronda pegou o gladiador? Encostou (de frente ou de lado: ele te viu; por
 * trás: ATAQUE SURPRESA, você começa com vantagem). Desde 29/11/2026, ver de longe não começa o duelo:
 * ele PERSEGUE (passoMundo) e só pega encostando. Escondido, a ronda passa do lado sem te pegar.
 */
export function inimigoQueViu(m: Mundo, s: EstadoMundo): { id: string; inimigo: string; pelasCostas: boolean } | null {
  const frente = { cima: [0, -1], baixo: [0, 1], esq: [-1, 0], dir: [1, 0] } as const;
  for (const p of m.pessoas) {
    if (!p.inimigo || s.vistos.includes(p.id)) continue;
    const at = s.pessoas[p.id]!;
    const dx = s.x - at.x;
    const dy = s.y - at.y;
    const d = Math.hypot(dx, dy);
    const [fx, fy] = frente[at.dir];
    const olhando = d > 0 ? (dx * fx + dy * fy) / d : 1;
    const correndo = at.persegue !== undefined;
    if (d < 0.85 && (correndo || !s.escondido)) return { id: p.id, inimigo: p.inimigo, pelasCostas: !correndo && olhando < -0.3 };
  }
  return null;
}

/** Venceu o inimigo de ronda: ele some do mapa. */
export function vencerInimigo(s: EstadoMundo, id: string): EstadoMundo {
  const at = s.pessoas[id];
  return { ...marcarVisto(s, id), pessoas: at ? { ...s.pessoas, [id]: { ...at, x: -99, y: -99 } } : s.pessoas };
}

/** Marcou como visto (depois de ler ou conversar). */
export function marcarVisto(s: EstadoMundo, id: string): EstadoMundo {
  return s.vistos.includes(id) ? s : { ...s, vistos: [...s.vistos, id] };
}

export function saidaAbertaMundo(m: Mundo, s: EstadoMundo): boolean {
  return [...m.coisas.filter((c) => c.obrigatorio).map((c) => c.id), ...m.pessoas.filter((p) => p.obrigatorio).map((p) => p.id)].every((id) => s.vistos.includes(id));
}
