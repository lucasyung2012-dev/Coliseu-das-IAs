/**
 * A CARROÇA DESGOVERNADA (Capítulo 2 do Cassius, rua do mercado; refeito em 03/12/2026). Antes
 * era um ponteiro para tocar no verde. Agora são duas partes:
 *  1. CORRER: a rua vista de cima, 3 faixas. A carroça vai na frente, trocando de faixa; você
 *     corre atrás desviando das barracas, cestos e galinhas. Encostou na carroça (mesma faixa,
 *     bem perto): agarra o varal.
 *  2. SEGURAR: os cavalos puxam para um lado e para o outro. Incline para o lado contrário (o
 *     ponteiro vai para o lado que você inclina; contra o puxão, ele fica no meio) e segure FORÇA para cravar os pés. Força só freia com equilíbrio;
 *     sem fôlego, não freia. Se o equilíbrio estoura, a carroça te arrasta e acelera.
 * O menino está parado no meio da rua lá na frente: se a carroça chegar nele, recomeça.
 */

export const FAIXAS = 3;
export const MENINO = 150; // onde o menino está (metros)
export const VEL_CARROCA = 7;
export const VEL_CORRER = 10.5;
export const TROPECO = 0.8; // segundos devagar depois de bater
export const PEGAR = 2.2; // a distância para agarrar o varal

export type TipoObstaculo = 'barraca' | 'cesto' | 'galinha' | 'anfora';
export interface Obstaculo {
  y: number;
  faixa: number;
  tipo: TipoObstaculo;
}

/** Os obstáculos da rua (sempre os mesmos; sempre há uma faixa livre). */
export const OBSTACULOS: Obstaculo[] = (() => {
  const out: Obstaculo[] = [];
  const tipos: TipoObstaculo[] = ['barraca', 'cesto', 'galinha', 'anfora'];
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 14; y < MENINO - 10; y += 7 + rnd() * 5) {
    const f = Math.floor(rnd() * FAIXAS);
    out.push({ y, faixa: f, tipo: tipos[Math.floor(rnd() * tipos.length)]! });
    if (rnd() < 0.3) out.push({ y: y + 0.5, faixa: (f + 1 + Math.floor(rnd() * 2)) % FAIXAS, tipo: 'cesto' });
  }
  return out;
})();

/** A faixa da carroça (ela desvia sozinha de tempos em tempos). */
export function faixaDaCarroca(t: number): number {
  const k = Math.floor(t / 2.6);
  return [1, 0, 1, 2, 2, 1, 0, 0, 2, 1, 2, 0][k % 12]!;
}

// ---- parte 2: segurar ----
export const FREIO = 1.9; // m/s² com força e equilíbrio
export const ACELERA_ARRASTO = 2.2;
export const FOLEGO_GASTO = 0.32; // por segundo segurando força
export const FOLEGO_VOLTA = 0.45;
export const LIMITE_EQUILIBRIO = 0.45; // dentro disso a força freia

/** O puxão dos cavalos (-1 esquerda .. 1 direita), muda com o tempo. */
export function puxao(t: number): number {
  return Math.max(-1, Math.min(1, Math.sin(t * 0.9) * 0.7 + Math.sin(t * 2.3 + 1) * 0.35));
}

export type Aviso = 'bateu' | 'pegou' | 'arrastado' | 'menino' | 'parou';

export interface Jogo {
  t: number;
  parte: 'correr' | 'segurar';
  // correr
  y: number; // onde você está
  faixa: number;
  /** a faixa onde você está indo (troca suave) */
  xFaixa: number;
  carrocaY: number;
  tropecaAte: number;
  // segurar
  vel: number;
  equilibrio: number; // -1..1 (0 = no meio)
  folego: number; // 0..1
  tSegurar: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'parou' | 'menino' | null;
}

export function novoJogo(): Jogo {
  return {
    t: 0,
    parte: 'correr',
    y: 0,
    faixa: 1,
    xFaixa: 1,
    carrocaY: 22,
    tropecaAte: 0,
    vel: VEL_CARROCA,
    equilibrio: 0,
    folego: 1,
    tSegurar: 0,
    avisos: [],
    fim: null,
  };
}

export interface Entrada {
  /** correr: -1/1 troca de faixa (um toque); segurar: inclinar (segurando) */
  lado: number;
  trocar: number;
  forca: boolean;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);

  if (j.parte === 'correr') {
    if (ent.trocar) j.faixa = Math.max(0, Math.min(FAIXAS - 1, j.faixa + ent.trocar));
    j.xFaixa += Math.sign(j.faixa - j.xFaixa) * Math.min(Math.abs(j.faixa - j.xFaixa), dt * 7);
    const vel = j.t < j.tropecaAte ? 3.5 : VEL_CORRER;
    const antes = j.y;
    j.y += vel * dt;
    j.carrocaY += VEL_CARROCA * dt;
    // bateu num obstáculo (na faixa onde você está de verdade)
    const faixaReal = Math.round(j.xFaixa);
    if (j.t >= j.tropecaAte && OBSTACULOS.some((o) => o.faixa === faixaReal && o.y > antes && o.y <= j.y + 0.6)) {
      j.tropecaAte = j.t + TROPECO;
      avisar('bateu');
    }
    if (j.carrocaY >= MENINO) {
      j.fim = 'menino';
      avisar('menino');
      return j;
    }
    if (j.carrocaY - j.y <= PEGAR && Math.round(j.xFaixa) === faixaDaCarroca(j.t)) {
      j.parte = 'segurar';
      j.tSegurar = j.t;
      j.vel = VEL_CARROCA;
      avisar('pegou');
    }
    // passou da carroça sem pegar (outra faixa): fica do lado, não passa na frente
    if (j.y > j.carrocaY - 0.5) j.y = j.carrocaY - 0.5;
    return j;
  }

  // segurar
  const p = puxao(j.t - j.tSegurar);
  // (03/12/2026) inclinar para um lado leva o ponteiro para esse lado: contra o puxão, ele volta ao meio
  j.equilibrio += (p * 0.9 + ent.lado * 1.15) * dt * 1.3;
  const firme = Math.abs(j.equilibrio) < LIMITE_EQUILIBRIO;
  if (ent.forca && j.folego > 0) {
    j.folego = Math.max(0, j.folego - FOLEGO_GASTO * dt);
    if (firme) j.vel = Math.max(0, j.vel - FREIO * dt);
  } else j.folego = Math.min(1, j.folego + FOLEGO_VOLTA * dt);
  if (Math.abs(j.equilibrio) >= 1) {
    j.equilibrio = 0;
    j.vel = Math.min(VEL_CARROCA, j.vel + ACELERA_ARRASTO);
    avisar('arrastado');
  }
  j.carrocaY += j.vel * dt;
  if (j.vel <= 0) {
    j.fim = 'parou';
    avisar('parou');
  } else if (j.carrocaY >= MENINO) {
    j.fim = 'menino';
    avisar('menino');
  }
  return j;
}
