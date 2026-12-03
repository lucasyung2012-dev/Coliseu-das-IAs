/**
 * A CORRIDA DO PÁTIO (Cap. 3 do Octavius, no Ludus; refeito em 03/12/2026, rodada 2).
 * O Octavius corre de um lado do pátio até o Brutus, que está no outro lado jogando coisas.
 *  - ANTES de cada arremesso o Brutus faz a pose: AGACHADO com o barril = vem barril rolando (PULE);
 *    BRAÇOS PARA CIMA com o saco = vem saco voando na altura da cabeça (ABAIXE, e não pule!).
 *  - Quanto mais perto do Brutus, menos tempo para reagir; e ele joga até o fim.
 *  - FINTA: depois das primeiras, às vezes ele começa uma pose e troca no último instante.
 *    Vale a pose FINAL (a de quando a coisa sai da mão).
 *  - Cada corrida é diferente: a ordem, a velocidade das coisas, as fintas e as rajadas são sorteadas.
 *  - POEIRA (rodada 3): o Brutus chuta areia junto com o arremesso. A coisa vem dentro de uma nuvem de
 *    poeira da altura de um homem, e só aparece colada no Octavius (tarde demais para reagir). A nuvem
 *    diz QUANDO; só a pose final diz O QUÊ. Nas duas primeiras a poeira é rala (para aprender).
 *  - Levou: tropeça, perde um coração e volta uns passos. Chegou no Brutus: ganhou.
 */

export type Coisa = 'barril' | 'saco';
export const META = 165; // metros do pátio (o Brutus está lá)
export const VEL = 3.6; // metros por segundo do Octavius
/** Quanto tempo (s) a coisa leva da mão do Brutus até o Octavius: [longe, perto]. O saco é um pouco mais rápido. */
export const VIAGEM: Record<Coisa, [number, number]> = { barril: [1.55, 1.0], saco: [1.4, 0.9] };
/** A coisa só sai da poeira quando falta isto (s) para chegar: ninguém reage a tempo, vale a pose. */
export const REVELA = 0.15;
/** Nas primeiras (as de aprender) a poeira é rala: a coisa aparece com tempo. */
export const REVELA_APRENDER = 0.75;
export const APRENDER = 2;
export const POSE = 0.75; // o Brutus mostra a pose antes de jogar
export const FINTA_TROCA = 0.42; // na finta, a primeira pose dura isto; depois vem a de verdade
export const POSE_FINTA = 0.6; // e a de verdade dura isto antes de jogar
export const PULO = 0.6; // tempo no ar
export const ALTURA_PULO = 0.9; // metros
export const ALTURA_LIVRE = 0.45; // acima disso o barril passa por baixo
export const VOLTA = 5; // metros que o tropeço devolve
export const TROPECO = 0.9;
export const VIDAS = 3;
export const PARA_DE_JOGAR = 3.5; // só colado nele o Brutus para
/** De onde as coisas saem (as mãos do Brutus). */
export const SAIDA = META + 3;
/** Quantos arremessos antes da primeira finta. */
export const SEM_FINTA = 4;
/** Duas coisas chegam pelo menos isto (segundos) uma depois da outra. */
export const ESPACO = 0.9;

/** Desviou de tantas seguidas sem tropeçar: recupera o fôlego (um coração de volta). */
export const SEGUIDAS_CURA = 6;

export type Aviso = 'pose' | 'finta' | 'jogou' | 'pulou' | 'passou' | 'ai' | 'cura' | 'acabou';
export interface Voando {
  id: number;
  tipo: Coisa;
  x: number;
  vel: number;
  finta?: boolean; // veio de uma pose trocada
}
/** O que deu errado num tropeço: o que veio, o que o Octavius fez e se era finta. */
export interface Erro {
  tipo: Coisa;
  fez: 'pulou' | 'abaixou' | 'nada';
  finta: boolean;
}
export interface Pose {
  tipo: Coisa; // a que aparece agora
  real: Coisa; // a que ele vai jogar
  t: number; // quando começou
  trocaEm: number | null; // finta: quando troca para a real
  jogaEm: number; // quando a coisa sai da mão
}
export interface Jogo {
  t: number;
  x: number; // onde o Octavius está (metros)
  puloT: number | null; // quando pulou
  abaixado: boolean;
  tropecoAte: number;
  voando: Voando[];
  jogadas: number; // quantos arremessos já começaram
  poseDe: Pose | null; // o Brutus fazendo a pose
  proximaEm: number; // quando começa a próxima pose
  vidas: number;
  /** Quantas desviou seguidas desde o último tropeço (ou a última cura). */
  seguidas: number;
  /** Quando a última coisa jogada chega no Octavius (para duas nunca chegarem juntas). */
  ultimaChegada: number;
  semente: number;
  erros: Erro[];
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

/** Sorteio com semente (o mesmo em todo lugar: dá para repetir nos testes). */
function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}

export function novoJogo(semente?: number): Jogo {
  const s = semente ?? Math.floor(Math.random() * 1e9);
  return { t: 0, x: 0, puloT: null, abaixado: false, tropecoAte: 0, voando: [], jogadas: 0, poseDe: null, proximaEm: 1.2, vidas: VIDAS, seguidas: 0, ultimaChegada: 0, semente: s >>> 0, erros: [], avisos: [], fim: null };
}

export function altura(j: Jogo) {
  if (j.puloT === null) return 0;
  const p = (j.t - j.puloT) / PULO;
  return p >= 1 ? 0 : Math.sin(Math.PI * p) * ALTURA_PULO;
}
/** Intervalo entre arremessos: diminui conforme ele chega perto. */
export const intervalo = (gap: number) => 0.5 + Math.min(1, gap / META) * 0.8;
/** A coisa que o Brutus vai jogar de verdade agora (a pose final), ou null. */
export const poseFinal = (j: Jogo): Coisa | null => j.poseDe?.real ?? null;
/** Quanto falta (s) para a coisa chegar no Octavius. */
export const falta = (j: Jogo, v: Voando) => (v.x - j.x) / (v.vel + VEL);
/** A coisa já saiu da poeira (dá para ver o que é)? */
export const revelado = (j: Jogo, v: Voando) => falta(j, v) < (v.id <= APRENDER ? REVELA_APRENDER : REVELA);

export function passo(j0: Jogo, ent: { pular: boolean; abaixar: boolean }, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const sorte = () => {
    const [r, s] = rnd(j.semente);
    j.semente = s;
    return r;
  };
  const tropecando = j.t < j.tropecoAte;

  // o corpo
  if (j.puloT !== null && j.t - j.puloT >= PULO) j.puloT = null;
  j.abaixado = ent.abaixar && j.puloT === null && !tropecando;
  if (ent.pular && j.puloT === null && !j.abaixado && !tropecando) {
    j.puloT = j.t;
    avisar('pulou');
  }
  if (!tropecando) j.x = Math.min(META, j.x + VEL * (j.abaixado ? 0.55 : 1) * dt);

  // o Brutus: pose (às vezes uma finta), depois arremesso
  const gap = META - j.x;
  const p = j.x / META;
  if (j.poseDe) {
    const ps = j.poseDe;
    if (ps.trocaEm !== null && j.t >= ps.trocaEm && ps.tipo !== ps.real) {
      j.poseDe = { ...ps, tipo: ps.real };
      avisar('finta');
    }
    // nunca duas chegando juntas: se precisar, a de agora vem mais devagar (ou ele segura a pose um pouco)
    const d = SAIDA - j.x;
    const vMax = d / Math.max(0.05, j.ultimaChegada + ESPACO - j.t) - VEL;
    if (j.t >= ps.jogaEm && vMax < 4) j.poseDe = { ...j.poseDe!, jogaEm: j.t + 0.05 };
    else if (j.t >= ps.jogaEm) {
      const [longe, perto] = VIAGEM[ps.real];
      const viagem = (longe + (perto - longe) * p) * (0.88 + sorte() * 0.24);
      const vel = Math.min(d / viagem - VEL, vMax);
      j.ultimaChegada = j.t + d / (vel + VEL);
      j.voando = [...j.voando, { id: j.jogadas, tipo: ps.real, x: SAIDA, vel, finta: ps.trocaEm !== null }];
      j.poseDe = null;
      // às vezes uma rajada: a próxima vem logo em seguida
      const rajada = j.jogadas > SEM_FINTA && sorte() < 0.12 + p * 0.2;
      j.proximaEm = j.t + (rajada ? 0.2 : intervalo(gap) * (0.75 + sorte() * 0.5));
      avisar('jogou');
    }
  }
  if (!j.poseDe && j.t >= j.proximaEm && gap > PARA_DE_JOGAR) {
    if (j.jogadas > 1 && p < 0.7 && sorte() < 0.1) j.proximaEm = j.t + 0.9; // ele respira
    else {
      const real: Coisa = sorte() < 0.5 ? 'barril' : 'saco';
      const finta = j.jogadas >= SEM_FINTA && sorte() < 0.18 + p * 0.22;
      j.jogadas++;
      j.poseDe = finta
        ? { tipo: real === 'barril' ? 'saco' : 'barril', real, t: j.t, trocaEm: j.t + FINTA_TROCA, jogaEm: j.t + FINTA_TROCA + POSE_FINTA }
        : { tipo: real, real, t: j.t, trocaEm: null, jogaEm: j.t + POSE };
      avisar('pose');
    }
  }

  // as coisas vêm
  const ficam: Voando[] = [];
  for (const v of j.voando) {
    const x = v.x - v.vel * dt;
    if (x <= j.x + 0.3) {
      const h = altura(j);
      const livre = v.tipo === 'barril' ? h > ALTURA_LIVRE : j.abaixado;
      if (livre) {
        avisar('passou');
        j.seguidas++;
        if (j.seguidas >= SEGUIDAS_CURA && j.vidas < VIDAS) {
          j.vidas++;
          j.seguidas = 0;
          avisar('cura');
        }
      }
      else if (j.t >= j.tropecoAte) {
        j.erros = [...j.erros, { tipo: v.tipo, fez: h > 0 ? 'pulou' : j.abaixado ? 'abaixou' : 'nada', finta: !!v.finta }];
        j.vidas--;
        j.seguidas = 0;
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
  } else if (j.x >= META) {
    j.fim = 'ganhou';
    avisar('acabou');
  }
  return j;
}
