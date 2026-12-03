/**
 * A CORRIDA DO PÁTIO (Cap. 3 do Octavius, no Ludus; refeito em 03/12/2026).
 * Antes: dois botões e coisas sorteadas passando, sem sair do lugar.
 * Agora o Octavius corre de verdade de um lado do pátio até o Brutus, que está no outro lado jogando coisas.
 *  - ANTES de cada arremesso o Brutus faz a pose: AGACHADO com o barril = vem barril rolando (PULE);
 *    BRAÇOS PARA CIMA com o saco = vem saco voando na altura da cabeça (ABAIXE, e não pule!).
 *  - Quanto mais perto do Brutus, menos tempo para reagir.
 *  - Levou: tropeça, perde um coração e volta uns passos. Chegou no Brutus: ganhou.
 */

export type Coisa = 'barril' | 'saco';
export const META = 90; // metros do pátio (o Brutus está lá)
export const VEL = 3.8; // metros por segundo do Octavius
export const VEL_COISA: Record<Coisa, number> = { barril: 9, saco: 12 };
export const POSE = 0.7; // o Brutus mostra a pose antes de jogar
export const PULO = 0.62; // tempo no ar
export const ALTURA_PULO = 1.3; // metros
export const ALTURA_LIVRE = 0.55; // acima disso o barril passa por baixo
export const VOLTA = 4; // metros que o tropeço devolve
export const TROPECO = 0.9;
export const VIDAS = 3;
export const PARA_DE_JOGAR = 9; // perto assim, o Brutus para e espera

/** A ordem do Brutus (fixa). 'pausa' = ele respira um pouco. */
export const ORDEM: (Coisa | 'pausa')[] = ['barril', 'pausa', 'saco', 'barril', 'saco', 'pausa', 'barril', 'barril', 'saco', 'saco', 'barril', 'saco', 'pausa', 'barril', 'saco', 'barril', 'saco', 'saco', 'barril', 'barril', 'saco', 'barril'];

export type Aviso = 'pose' | 'jogou' | 'pulou' | 'passou' | 'ai' | 'acabou';
export interface Voando {
  id: number;
  tipo: Coisa;
  x: number;
}
export interface Jogo {
  t: number;
  x: number; // onde o Octavius está (metros)
  puloT: number | null; // quando pulou
  abaixado: boolean;
  tropecoAte: number;
  voando: Voando[];
  proxima: number; // índice na ORDEM
  poseDe: { tipo: Coisa; t: number } | null; // o Brutus fazendo a pose
  proximaEm: number; // quando começa a próxima pose
  vidas: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(): Jogo {
  return { t: 0, x: 0, puloT: null, abaixado: false, tropecoAte: 0, voando: [], proxima: 0, poseDe: null, proximaEm: 1.2, vidas: VIDAS, avisos: [], fim: null };
}

export function altura(j: Jogo) {
  if (j.puloT === null) return 0;
  const p = (j.t - j.puloT) / PULO;
  return p >= 1 ? 0 : Math.sin(Math.PI * p) * ALTURA_PULO;
}
/** Intervalo entre arremessos: diminui conforme ele chega perto. */
export const intervalo = (gap: number) => 0.5 + Math.min(1, gap / META) * 0.75;

export function passo(j0: Jogo, ent: { pular: boolean; abaixar: boolean }, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const tropecando = j.t < j.tropecoAte;

  // o corpo
  if (j.puloT !== null && j.t - j.puloT >= PULO) j.puloT = null;
  j.abaixado = ent.abaixar && j.puloT === null && !tropecando;
  if (ent.pular && j.puloT === null && !j.abaixado && !tropecando) {
    j.puloT = j.t;
    avisar('pulou');
  }
  if (!tropecando) j.x = Math.min(META, j.x + VEL * (j.abaixado ? 0.6 : 1) * dt);

  // o Brutus: pose, depois arremesso
  const gap = META - j.x;
  if (j.poseDe && j.t - j.poseDe.t >= POSE) {
    j.voando = [...j.voando, { id: j.proxima, tipo: j.poseDe.tipo, x: META - 0.8 }];
    j.poseDe = null;
    avisar('jogou');
  }
  if (!j.poseDe && j.t >= j.proximaEm && j.proxima < ORDEM.length && gap > PARA_DE_JOGAR) {
    const o = ORDEM[j.proxima]!;
    j.proxima++;
    if (o === 'pausa') j.proximaEm = j.t + 1.2;
    else {
      j.poseDe = { tipo: o, t: j.t };
      j.proximaEm = j.t + POSE + intervalo(gap);
      avisar('pose');
    }
  }

  // as coisas vêm
  const ficam: Voando[] = [];
  for (const v of j.voando) {
    const x = v.x - VEL_COISA[v.tipo] * dt;
    if (x <= j.x + 0.3) {
      const h = altura(j);
      const livre = v.tipo === 'barril' ? h > ALTURA_LIVRE : j.abaixado;
      if (livre) avisar('passou');
      else if (j.t >= j.tropecoAte) {
        j.vidas--;
        j.tropecoAte = j.t + TROPECO;
        j.x = Math.max(0, j.x - VOLTA);
        j.puloT = null;
        avisar('ai');
      }
      continue;
    }
    ficam.push({ ...v, x });
  }
  j.voando = ficam;

  if (j.vidas <= 0) {
    j.fim = 'perdeu';
    avisar('acabou');
  } else if (j.x >= META - 1.2) {
    j.fim = 'ganhou';
    avisar('acabou');
  }
  return j;
}
