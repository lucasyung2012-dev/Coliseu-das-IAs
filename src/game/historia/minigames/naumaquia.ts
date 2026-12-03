/**
 * OS ANÉIS DA NAUMAQUIA (refeito em 03/12/2026): a arena inundada vista de cima. No centro, o barco
 * do campeão; em volta, três anéis de barcos girando (cada anel para um lado). Você anda pela beira
 * (ou em cima do barco onde está) e pula para o anel de dentro quando um barco passa na sua frente.
 * No 3º anel os barcos afundam de tempos em tempos: dá para pular de volta para fora.
 * Ângulos em graus; 90° é "embaixo" (a câmera gira para você ficar sempre embaixo).
 */

export interface Barco {
  /** onde começa (graus) no tempo 0 */
  a0: number;
  /** o tamanho do barco (graus) */
  tam: number;
  /** de quanto em quanto tempo ele afunda (0 = nunca) */
  afunda?: { periodo: number; fase: number };
}
export interface Anel {
  raio: number;
  vel: number; // graus por segundo (positivo = sentido horário na tela)
  barcos: Barco[];
}

export const RAIO_BEIRA = 9.3;
export const RAIO_CENTRO = 1.5;
export const ANEIS: Anel[] = [
  {
    raio: 7.4,
    vel: 13,
    barcos: [0, 90, 180, 270].map((a0) => ({ a0, tam: 36 })),
  },
  {
    raio: 5.4,
    vel: -24,
    barcos: [20, 140, 260].map((a0) => ({ a0, tam: 40 })),
  },
  {
    raio: 3.5,
    vel: 34,
    barcos: [0, 120, 240].map((a0, k) => ({ a0, tam: 58, afunda: { periodo: 6.5, fase: k * 2.1 } })),
  },
];

export const VEL_ANDAR = 2.6; // unidades por segundo
export const PULO_DURA = 0.5;
/** quanto tempo o barco fica afundado, e quanto tempo antes ele avisa (borbulha) */
export const AFUNDADO = 2.2;
export const AVISO_AFUNDA = 1.3;

/** O ângulo normalizado para 0..360. */
export const norm = (a: number) => ((a % 360) + 360) % 360;

export function anguloDoBarco(anel: Anel, b: Barco, t: number) {
  return norm(b.a0 + anel.vel * t);
}

/** Como está o barco: boiando, avisando (borbulhando) ou afundado. */
export function estadoDoBarco(b: Barco, t: number): 'boia' | 'avisa' | 'afundado' {
  if (!b.afunda) return 'boia';
  const f = (((t + b.afunda.fase) % b.afunda.periodo) + b.afunda.periodo) % b.afunda.periodo;
  if (f > b.afunda.periodo - AFUNDADO) return 'afundado';
  if (f > b.afunda.periodo - AFUNDADO - AVISO_AFUNDA) return 'avisa';
  return 'boia';
}

/** Qual barco do anel está embaixo do ângulo a (e a que distância do começo dele, em graus). */
export function barcoEm(anel: Anel, a: number, t: number, margem = 3): { i: number; dentro: number } | null {
  for (let i = 0; i < anel.barcos.length; i++) {
    const b = anel.barcos[i]!;
    if (estadoDoBarco(b, t) === 'afundado') continue;
    const d = norm(a - anguloDoBarco(anel, b, t));
    if (d >= margem && d <= b.tam - margem) return { i, dentro: d };
  }
  return null;
}

export type Aviso = 'caiu' | 'pulou' | 'anel' | 'chegou';

export interface Jogo {
  t: number;
  /** -1 = na beira; 0..2 = nos anéis; 3 = no barco do campeão */
  anel: number;
  /** na beira: o ângulo; num barco: qual barco e quanto para dentro dele */
  angulo: number;
  barco: { i: number; dentro: number } | null;
  pulo: { de: number; para: number; t0: number; angulo: number } | null;
  vidas: number;
  /** o anel mais de dentro já alcançado (para o aviso) */
  melhor: number;
  imuneAte: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'chegou' | 'perdeu' | null;
}

export function novoJogo(): Jogo {
  return { t: 0, anel: -1, angulo: 90, barco: null, pulo: null, vidas: 3, melhor: -1, imuneAte: 0, avisos: [], fim: null };
}

export const raioDoAnel = (k: number) => (k < 0 ? RAIO_BEIRA : k >= ANEIS.length ? RAIO_CENTRO : ANEIS[k]!.raio);

/** O ângulo onde o herói está agora (no barco, ele gira junto). */
export function anguloDoHeroi(j: Jogo): number {
  if (j.pulo) return j.pulo.angulo;
  if (j.anel >= 0 && j.anel < ANEIS.length && j.barco) {
    const anel = ANEIS[j.anel]!;
    return norm(anguloDoBarco(anel, anel.barcos[j.barco.i]!, j.t) + j.barco.dentro);
  }
  return j.angulo;
}

/** O raio onde o herói está (no meio do pulo, entre os dois anéis). */
export function raioDoHeroi(j: Jogo): number {
  if (!j.pulo) return raioDoAnel(j.anel);
  const k = Math.min(1, (j.t - j.pulo.t0) / PULO_DURA);
  return raioDoAnel(j.pulo.de) + (raioDoAnel(j.pulo.para) - raioDoAnel(j.pulo.de)) * k;
}

export interface Entrada {
  andar: number; // -1 esquerda, 1 direita (na tela)
  dentro: boolean; // pular para dentro
  fora: boolean; // pular para fora
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);

  if (j.pulo) {
    if (j.t - j.pulo.t0 >= PULO_DURA) {
      const para = j.pulo.para;
      const a = j.pulo.angulo;
      j.pulo = null;
      if (para < 0) {
        j.anel = -1;
        j.angulo = a;
        j.barco = null;
      } else if (para >= ANEIS.length) {
        j.anel = para;
        j.fim = 'chegou';
        avisar('chegou');
        return j;
      } else {
        const b = barcoEm(ANEIS[para]!, a, j.t, 1.5);
        if (!b) return caiu(j, a);
        j.anel = para;
        j.barco = b;
        if (para > j.melhor) {
          j.melhor = para;
          avisar('anel');
        }
      }
    }
    return j;
  }

  // em cima de um barco que afundou: água!
  if (j.anel >= 0 && j.anel < ANEIS.length && j.barco) {
    const anel = ANEIS[j.anel]!;
    if (estadoDoBarco(anel.barcos[j.barco.i]!, j.t) === 'afundado') return caiu(j, anguloDoHeroi(j));
  }

  // andar (na tela: para a esquerda = sentido horário, porque o herói fica embaixo)
  if (ent.andar) {
    const r = raioDoAnel(j.anel);
    const graus = ((VEL_ANDAR * dt) / r) * (180 / Math.PI) * ent.andar * -1;
    if (j.anel < 0) j.angulo = norm(j.angulo + graus);
    else if (j.barco) {
      const b = ANEIS[j.anel]!.barcos[j.barco.i]!;
      j.barco = { ...j.barco, dentro: Math.max(2, Math.min(b.tam - 2, j.barco.dentro + graus)) };
    }
  }

  if (ent.dentro && j.anel < ANEIS.length) {
    j.pulo = { de: j.anel, para: j.anel + 1, t0: j.t, angulo: anguloDoHeroi(j) };
    avisar('pulou');
  } else if (ent.fora && j.anel >= 0) {
    j.pulo = { de: j.anel, para: j.anel - 1, t0: j.t, angulo: anguloDoHeroi(j) };
    avisar('pulou');
  }
  return j;
}

function caiu(j: Jogo, angulo: number): Jogo {
  j.avisos = [...j.avisos, { tipo: 'caiu', t: j.t }];
  j.vidas--;
  // a água leva de volta para a beira, no mesmo lugar
  j.angulo = angulo;
  j.anel = -1;
  j.barco = null;
  j.pulo = null;
  j.imuneAte = j.t + 1;
  if (j.vidas <= 0) j.fim = 'perdeu';
  return j;
}

/**
 * Pular para dentro agora daria certo? Olha onde o barco do anel de dentro vai estar quando o pulo
 * terminar. 'sim': cai num barco; 'afunda': cai num barco que vai afundar logo; 'nao': cai na água.
 * A tela usa isso para desenhar a sombra de onde você vai cair.
 */
export function pousaria(j: Jogo, folga = 3): 'sim' | 'afunda' | 'nao' {
  const para = j.anel + 1;
  if (para >= ANEIS.length) return 'sim';
  const t = j.t + PULO_DURA;
  const b = barcoEm(ANEIS[para]!, anguloDoHeroi(j), t, folga);
  if (!b) return 'nao';
  const barco = ANEIS[para]!.barcos[b.i]!;
  for (let s = 0; s < 1.2; s += 0.1) if (estadoDoBarco(barco, t + s) === 'afundado') return 'afunda';
  return 'sim';
}
