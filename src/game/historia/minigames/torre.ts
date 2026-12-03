/**
 * A TORRE DE CAIXOTES (Cap. 3 do Octavius, a cela do Ludus; refeito em 03/12/2026).
 * Antes era o jogo do guindaste cortando o caixote (e na cela não tem guindaste).
 * Agora o Octavius empilha caixotes de mingau até a janela, de pé em cima da pilha, balançando.
 *  - Ele balança de um lado para o outro com o caixote na mão; você escolhe a hora de SOLTAR.
 *  - Física de pilha de verdade: o peso de tudo que está em cima de um caixote precisa ficar em cima
 *    dele. Se passar da beirada, a parte de cima DESABA (perde um coração e a pilha fica menor).
 *  - Caixotes diferentes: o grande (largo e pesado), o normal e o barrilzinho (estreito e leve).
 *  - O OCTAVIUS TAMBÉM PESA: lá em cima ele balança, e numa torre torta o balanço dele derruba tudo.
 *    Colocar do outro lado endireita a torre: o medidor de equilíbrio embaixo mostra para onde ela pende.
 *  - A RONDA: de tempos em tempos a luz do guarda passa pela porta (os passos avisam antes). Soltar
 *    caixote nessa hora faz barulho: o guarda grita e você perde um coração.
 * Chegar com ALTURA caixotes na janela: ganhou.
 */

export type Tipo = 'grande' | 'normal' | 'barril';
export const TIPOS: Record<Tipo, { w: number; peso: number }> = {
  grande: { w: 1.5, peso: 2 },
  normal: { w: 1.1, peso: 1 },
  barril: { w: 0.75, peso: 0.6 },
};
export const BASE = { x: 0, w: 1.7, peso: 3 };
export const ALTURA = 8;
export const VIDAS = 3;
export const PESO_OCTAVIUS = 1.2;
export const RONDA = { cada: 9, aviso: 1.6, dura: 2.6, primeira: 7 };
export const ORDEM: Tipo[] = ['grande', 'normal', 'normal', 'barril', 'grande', 'normal', 'barril', 'normal', 'grande', 'barril', 'normal', 'normal', 'barril', 'normal'];

export interface Caixote {
  tipo: Tipo | 'base';
  x: number; // centro
  w: number;
  peso: number;
}
export type Aviso = 'soltou' | 'desabou' | 'caiu-fora' | 'barulho' | 'passos' | 'acabou';
export interface Jogo {
  t: number;
  pilha: Caixote[]; // [0] é o chão de pedra (a base)
  proximo: number; // índice na ORDEM
  vidas: number;
  caindo: { caixotes: Caixote[]; de: number; t: number } | null;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(): Jogo {
  return { t: 0, pilha: [{ tipo: 'base', ...BASE }], proximo: 0, vidas: VIDAS, caindo: null, avisos: [], fim: null };
}

export const tipoAtual = (j: Jogo): Tipo => ORDEM[j.proximo % ORDEM.length]!;
export const subidos = (j: Jogo) => j.pilha.length - 1;

/** O balanço do Octavius lá em cima: onde está o caixote na mão agora. */
export function balanco(j: Jogo) {
  const n = subidos(j);
  const topo = j.pilha[j.pilha.length - 1]!;
  const amp = Math.min(0.45 + n * 0.06, topo.w * 0.48);
  const vel = 1.7 + n * 0.16;
  return topo.x + amp * Math.sin(j.t * vel);
}

/** O primeiro nível que não aguenta o que tem em cima (ou -1 se a pilha fica de pé). */
export function nivelQueCede(pilha: Caixote[]) {
  for (let k = 0; k < pilha.length - 1; k++) {
    let massa = 0;
    let soma = 0;
    for (let i = k + 1; i < pilha.length; i++) {
      massa += pilha[i]!.peso;
      soma += pilha[i]!.peso * pilha[i]!.x;
    }
    const cm = soma / massa;
    if (Math.abs(cm - pilha[k]!.x) > pilha[k]!.w / 2) return k;
  }
  return -1;
}
/** Quanto a torre pende (de -1 a 1, onde ±1 é a beirada do caixote mais apertado). */
export function pende(pilha: Caixote[]) {
  let pior = 0;
  for (let k = 0; k < pilha.length - 1; k++) {
    let massa = 0;
    let soma = 0;
    for (let i = k + 1; i < pilha.length; i++) {
      massa += pilha[i]!.peso;
      soma += pilha[i]!.peso * pilha[i]!.x;
    }
    const r = (soma / massa - pilha[k]!.x) / (pilha[k]!.w / 2);
    if (Math.abs(r) > Math.abs(pior)) pior = r;
  }
  return pior;
}

/** A ronda do guarda: 'longe', 'passos' (vindo) ou 'luz' (passando na porta). */
export function ronda(t: number): 'longe' | 'passos' | 'luz' {
  if (t < RONDA.primeira - RONDA.aviso) return 'longe';
  const fase = (t - (RONDA.primeira - RONDA.aviso)) % RONDA.cada;
  if (fase < RONDA.aviso) return 'passos';
  if (fase < RONDA.aviso + RONDA.dura) return 'luz';
  return 'longe';
}
const comOctavius = (j: Jogo): Caixote[] => [...j.pilha, { tipo: 'base', x: balanco(j), w: 0.4, peso: PESO_OCTAVIUS }];

export function passo(j0: Jogo, soltar: boolean, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  if (j.caindo && j.t - j.caindo.t > 1) j.caindo = null;
  const r = ronda(j.t);
  if (r === 'passos' && ronda(j0.t) === 'longe') avisar('passos');
  if (j.caindo) return j;

  // o peso do Octavius balançando lá em cima
  if (j.pilha.length > 1) {
    const k = nivelQueCede(comOctavius(j));
    if (k >= 0 && k < j.pilha.length - 1) {
      j.vidas--;
      j.caindo = { caixotes: j.pilha.slice(k + 1), de: k + 1, t: j.t };
      j.pilha = j.pilha.slice(0, k + 1);
      avisar('desabou');
      if (j.vidas <= 0) {
        j.fim = 'perdeu';
        avisar('acabou');
      }
      return j;
    }
  }
  if (!soltar) return j;
  if (r === 'luz') {
    j.vidas--;
    avisar('barulho');
    j.caindo = { caixotes: [], de: j.pilha.length, t: j.t };
    if (j.vidas <= 0) {
      j.fim = 'perdeu';
      avisar('acabou');
    }
    return j;
  }

  const tipo = tipoAtual(j);
  const x = balanco(j);
  const topo = j.pilha[j.pilha.length - 1]!;
  const novo: Caixote = { tipo, x, ...TIPOS[tipo] };
  j.proximo++;
  // o caixote precisa apoiar o meio em cima do de baixo
  if (Math.abs(x - topo.x) > topo.w / 2) {
    j.vidas--;
    j.caindo = { caixotes: [novo], de: j.pilha.length, t: j.t };
    avisar('caiu-fora');
  } else {
    const pilha = [...j.pilha, novo];
    const k = nivelQueCede(pilha);
    if (k >= 0) {
      j.vidas--;
      j.caindo = { caixotes: pilha.slice(k + 1), de: k + 1, t: j.t };
      j.pilha = pilha.slice(0, k + 1);
      avisar('desabou');
    } else {
      j.pilha = pilha;
      avisar('soltou');
    }
  }
  if (j.vidas <= 0) {
    j.fim = 'perdeu';
    avisar('acabou');
  } else if (subidos(j) >= ALTURA) {
    j.fim = 'ganhou';
    avisar('acabou');
  }
  return j;
}
