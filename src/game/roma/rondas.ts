import type { Direcao } from '../historia/mundo';
import { SALA, ehSala, ladrilho, livreRoma, type Andar, type PessoaRoma, type Roma } from './romaNova';

/**
 * AS RONDAS NA ROMA 3D (23/12/2026). Os inimigos de ronda das cenas da história (RONDAS em historia/mundos.ts), com
 * as MESMAS regras do mapa 2D (passoMundo e inimigoQueViu em historia/mundo.ts):
 * - a ronda vai e volta na rota dela, parando um pouco em cada ponta, olhando para a frente;
 * - viu o gladiador (perto, bem na frente dela, e ele não está escondido): corre atrás dele, um pouco mais devagar
 *   que ele; perde ele se ele se esconder, se afastar muito ou demorar demais (aí fica procurando e volta à ronda);
 * - encostou nele: começa a luta. Chegando por trás dela, sem ela correr atrás: ATAQUE SURPRESA;
 * - escondido = parado, colado num móvel (a estante, o nicho de ossos, a coluna, a caixa...).
 * Vencida, a ronda some (e fica vencida no CONTINUAR, como no mapa 2D).
 *
 * Feito para servir em qualquer cena: a ronda é uma pessoa da cidade com `inimigo` (romaNova.ts), e a tela só
 * chama passoRondas a cada quadro e rondaQuePegou para saber se começa a luta.
 */

/** A ronda andando (quadradinhos por segundo): a mesma do povo do mapa 2D. */
export const VELOCIDADE_RONDA = 1.2;
/** A ronda correndo atrás: um pouco mais devagar que o gladiador da Roma 3D (3,8), como no mapa 2D (2,7 de 3,4). */
export const VELOCIDADE_PERSEGUE_RONDA = 3.0;
/** Até onde ela vê (quadradinhos) e quanto tem que estar na frente dela (o cosseno: 0,9 é um leque estreito). */
export const VISTA_RONDA = 3;
export const LEQUE_RONDA = 0.9;
/** Encostou: a luta começa. */
export const ENCOSTA_RONDA = 0.85;

export interface EstadoRonda {
  x: number;
  y: number;
  dir: Direcao;
  andando: boolean;
  /** Para qual ponto da rota está indo, e até quando fica parada na ponta. */
  alvo: number;
  esperaAte: number;
  /** Correndo atrás do gladiador até esta hora; perdeu ele e fica procurando ("?") até esta hora. */
  persegue?: number;
  perdeu?: number;
  vencida?: boolean;
}

export interface HeroiNaRonda {
  x: number;
  y: number;
  andar: Andar;
  escondido: boolean;
}

const FRENTE: Record<Direcao, [number, number]> = { cima: [0, -1], baixo: [0, 1], esq: [-1, 0], dir: [1, 0] };
const virar = (dx: number, dy: number): Direcao => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'dir' : 'esq') : dy > 0 ? 'baixo' : 'cima');

/** As rondas da cidade (as pessoas com inimigo). */
export const rondasDe = (ro: Roma): PessoaRoma[] => ro.pessoas.filter((p) => !!p.inimigo);

export function novaRonda(p: PessoaRoma): EstadoRonda {
  const [x, y] = p.rota[0] ?? [0, 0];
  return { x: x + 0.5, y: y + 0.8, dir: 'baixo', andando: false, alvo: p.rota.length > 1 ? 1 : 0, esperaAte: 0 };
}

export const novasRondas = (rondas: PessoaRoma[], vencidas: readonly string[] = []): Record<string, EstadoRonda> =>
  Object.fromEntries(rondas.map((p) => [p.id, vencidas.includes(p.id) ? { ...novaRonda(p), vencida: true } : novaRonda(p)]));

/**
 * ESCONDIDO: parado e colado num móvel (dentro de uma sala). Na rua e no túnel de baixo não tem onde se esconder.
 */
export function escondidoNaRoma(ro: Roma, andar: Andar, x: number, y: number, andando: boolean): boolean {
  if (andando || !ehSala(andar)) return false;
  return ([[-0.75, -0.15], [0.75, -0.15], [0, -0.8], [0, 0.45]] as const).some(([dx, dy]) => ladrilho(ro, andar, x + dx, y + dy) === SALA.MOVEL);
}

/** Um passo das rondas (dt e tempo em ms; o tempo é o relógio das rondas, que não anda durante uma conversa). */
export function passoRondas(ro: Roma, rondas: PessoaRoma[], est: Record<string, EstadoRonda>, h: HeroiNaRonda, tempo: number, dt: number): Record<string, EstadoRonda> {
  const seg = dt / 1000;
  const novo = { ...est };
  const livre = (andar: Andar, x: number, y: number) => livreRoma(ro, andar, x, y);
  for (const p of rondas) {
    const at0 = est[p.id] ?? novaRonda(p);
    if (at0.vencida) continue;
    // o "?" (procurando) acaba quando ela volta para a ronda
    const at = at0.perdeu !== undefined && tempo >= at0.perdeu ? { ...at0, perdeu: undefined } : at0;
    if (at !== at0) novo[p.id] = at;
    const mesmoAndar = p.andar === h.andar;
    const hx = h.x - at.x;
    const hy = h.y - at.y;
    const d = Math.hypot(hx, hy);
    // correndo atrás do gladiador
    if (at.persegue !== undefined) {
      if (!mesmoAndar || (h.escondido && d > 1.2) || tempo > at.persegue || d > 7) {
        novo[p.id] = { ...at, persegue: undefined, perdeu: tempo + 1600, esperaAte: tempo + 1600, andando: false };
        continue;
      }
      const passo = Math.min(d, VELOCIDADE_PERSEGUE_RONDA * seg);
      let nx = at.x;
      let ny = at.y;
      if (d > 0 && livre(p.andar, at.x + (hx / d) * passo, at.y)) nx += (hx / d) * passo;
      if (d > 0 && livre(p.andar, nx, at.y + (hy / d) * passo)) ny += (hy / d) * passo;
      novo[p.id] = { ...at, x: nx, y: ny, dir: virar(hx, hy), andando: true };
      continue;
    }
    // viu o gladiador: bem na frente, perto, e ele não está escondido
    const [fx, fy] = FRENTE[at.dir];
    const olhando = d > 0 ? (hx * fx + hy * fy) / d : 1;
    if (mesmoAndar && !h.escondido && d < VISTA_RONDA && olhando > LEQUE_RONDA && tempo >= (at.perdeu ?? 0)) {
      novo[p.id] = { ...at, persegue: tempo + 6000 };
      continue;
    }
    // a ronda de sempre: vai e volta na rota, parando nas pontas
    if (p.rota.length < 2 || tempo < at.esperaAte) {
      if (at.andando) novo[p.id] = { ...at, andando: false };
      continue;
    }
    const [ax, ay] = p.rota[at.alvo]!;
    const tx = ax + 0.5;
    const ty = ay + 0.8;
    const ddx = tx - at.x;
    const ddy = ty - at.y;
    const dd = Math.hypot(ddx, ddy);
    if (dd < 0.05) {
      novo[p.id] = { ...at, alvo: (at.alvo + 1) % p.rota.length, esperaAte: tempo + 1400, andando: false };
      continue;
    }
    const passo = Math.min(dd, VELOCIDADE_RONDA * seg);
    let nx = at.x + (ddx / dd) * passo;
    let ny = at.y + (ddy / dd) * passo;
    // voltando de uma perseguição: desvia das paredes eixo por eixo; presa, volta direto para a rota
    if (!livre(p.andar, nx, ny)) {
      nx = livre(p.andar, nx, at.y) ? nx : at.x;
      ny = livre(p.andar, nx, ny) ? ny : at.y;
      if (nx === at.x && ny === at.y) {
        nx = tx;
        ny = ty;
      }
    }
    novo[p.id] = { ...at, x: nx, y: ny, dir: virar(ddx, ddy), andando: true };
  }
  return novo;
}

/** Alguma ronda encostou no gladiador? (Escondido, ela passa do lado sem pegar, a não ser que esteja correndo atrás.) */
export function rondaQuePegou(rondas: PessoaRoma[], est: Record<string, EstadoRonda>, h: HeroiNaRonda): { id: string; inimigo: string; pelasCostas: boolean } | null {
  for (const p of rondas) {
    const at = est[p.id];
    if (!at || at.vencida || !p.inimigo || p.andar !== h.andar) continue;
    const dx = h.x - at.x;
    const dy = h.y - at.y;
    const d = Math.hypot(dx, dy);
    const [fx, fy] = FRENTE[at.dir];
    const olhando = d > 0 ? (dx * fx + dy * fy) / d : 1;
    const correndo = at.persegue !== undefined;
    if (d < ENCOSTA_RONDA && (correndo || !h.escondido)) return { id: p.id, inimigo: p.inimigo, pelasCostas: !correndo && olhando < -0.3 };
  }
  return null;
}

/** Venceu a ronda: ela some. */
export function vencerRonda(est: Record<string, EstadoRonda>, id: string): Record<string, EstadoRonda> {
  const at = est[id];
  return at ? { ...est, [id]: { ...at, vencida: true, persegue: undefined, andando: false } } : est;
}

/** As rondas que ainda não foram vencidas. */
export const rondasVivas = (rondas: PessoaRoma[], est: Record<string, EstadoRonda>) => rondas.filter((p) => !est[p.id]?.vencida);
