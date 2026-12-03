/**
 * O ESCUDO DA TRIBUNA (Cap. 4, a leitura da Lívia no Fórum; refeito em 03/12/2026).
 * Antes você tocava nas coisas voando e nem era o Cassius. Agora você É o Cassius: arraste (ou setas
 * para cima e para baixo) e ele leva o escudo até a altura certa, na frente da tribuna.
 * Cada coisa jogada mostra, logo que sai, um ALVO na linha do escudo: é ali que ela vai passar.
 *  - tomate (devagar, em arco), pedra (rápida), tocha (gira, arco alto), flecha (reta e muito rápida)
 *    e barril (rola pelo chão: escudo lá embaixo).
 * (04/12/2026) Quem joga aparece: três guardas nos telhados e um na rua (o dos barris). Cada um se
 * prepara (PREPARO) antes de jogar. O Cassius pula, mas só até a altura da tribuna (YMAX).
 * Quatro ondas, uma por pergunta que a Lívia lê. O que passa acerta a Lívia: ela perde a VOZ (3).
 * Perdeu: volta na pergunta em que estava.
 */

export type Tipo = 'tomate' | 'pedra' | 'tocha' | 'flecha' | 'barril';
export const XLIVIA = 0.12;
export const XESCUDO = 0.32;
export const YLIVIA = 0.42;
export const ESCUDO = 0.09; // meia altura do escudo
export const VEL = 2.4; // altura por segundo
export const VOZ = 3;
export const PAUSA = 2.2; // entre uma pergunta e outra
export const YMAX = 0.7; // o pulo mais alto do Cassius
export const PREPARO = 0.7; // segundos do guarda se preparando antes de jogar

export const TIPOS: Record<Tipo, { dur: number; arco: number }> = {
  tomate: { dur: 2.6, arco: 0.18 },
  pedra: { dur: 1.9, arco: 0.14 },
  tocha: { dur: 2.2, arco: 0.22 },
  flecha: { dur: 1.15, arco: 0.02 },
  barril: { dur: 2.4, arco: 0 },
};

/** Quem joga: 0 é o guarda da rua (rola os barris); 1 a 3, os guardas nos telhados. */
export const LANCADORES: { x: number; y: number }[] = [
  { x: 0.96, y: 0.06 },
  { x: 0.88, y: 0.2 },
  { x: 0.8, y: 0.42 },
  { x: 0.71, y: 0.56 },
];

/** Onde a coisa está na fração p do voo (0 = saiu da mão do guarda, 1 = chegou na Lívia). */
export function posicao(tipo: Tipo, quem: number, p: number) {
  const l = LANCADORES[quem]!;
  const x = l.x - (l.x - XLIVIA) * p;
  if (tipo === 'barril') return { x, y: 0.06 };
  const y = l.y + (YLIVIA - l.y) * p + TIPOS[tipo].arco * Math.sin(Math.PI * p);
  return { x, y };
}
/** Em que fração do voo a coisa passa na linha do escudo. */
export const pEscudo = (quem: number) => (LANCADORES[quem]!.x - XESCUDO) / (LANCADORES[quem]!.x - XLIVIA);
/** A altura em que a coisa cruza a linha do escudo (o alvo que aparece). */
export const alvo = (tipo: Tipo, quem: number) => posicao(tipo, quem, pEscudo(quem)).y;

export interface Lancamento {
  t: number;
  tipo: Tipo;
  quem: number;
}
// sorteio fixo (todo mundo joga o mesmo Fórum)
function sorteio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
/** Monta a onda pela hora em que cada coisa CHEGA no escudo (com folga para ir de um alvo ao outro). */
function onda(semente: number, n: number, tipos: Tipo[], gap: [number, number]): Lancamento[] {
  const r = sorteio(semente);
  const out: Lancamento[] = [];
  let cruza = 2.4;
  let yAntes = YLIVIA;
  for (let k = 0; k < n; k++) {
    const tipo = tipos[Math.floor(r() * tipos.length)]!;
    const quem = tipo === 'barril' ? 0 : 1 + Math.floor(r() * 3);
    const y = alvo(tipo, quem);
    cruza += gap[0] + r() * (gap[1] - gap[0]) + Math.abs(y - yAntes) / VEL;
    yAntes = y;
    out.push({ t: cruza - TIPOS[tipo].dur * pEscudo(quem), tipo, quem });
  }
  return out.sort((a, b) => a.t - b.t);
}
export const PERGUNTAS: Lancamento[][] = [
  onda(7, 8, ['tomate', 'tomate', 'pedra'], [1.3, 1.8]),
  onda(21, 10, ['tomate', 'pedra', 'barril'], [1.0, 1.5]),
  onda(33, 11, ['pedra', 'tocha', 'barril', 'tomate'], [0.85, 1.3]),
  onda(48, 12, ['flecha', 'pedra', 'tocha', 'barril', 'flecha'], [0.8, 1.2]),
];

export type Aviso = 'jogou' | 'bloqueou' | 'acertou' | 'pergunta' | 'acabou';
export interface Voando {
  id: number;
  tipo: Tipo;
  quem: number;
  t0: number;
  passou: boolean; // já passou do escudo sem ser bloqueada
}
export interface Jogo {
  t: number;
  pergunta: number;
  perguntaT: number;
  saiu: number;
  voando: Voando[];
  y: number; // altura do escudo
  voz: number;
  bloqueados: { id: number; tipo: Tipo; y: number; t: number }[];
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(pergunta = 0): Jogo {
  return { t: 0, pergunta, perguntaT: 0, saiu: 0, voando: [], y: YLIVIA, voz: VOZ, bloqueados: [], avisos: [{ tipo: 'pergunta', t: 0 }], fim: null };
}

/** `quer`: a altura que o jogador quer (dedo), ou null; `mexe`: -1/0/1 pelas setas. */
export function passo(j0: Jogo, quer: number | null, mexe: number, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5), bloqueados: j0.bloqueados.filter((b) => j0.t - b.t < 0.8) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);

  // o escudo anda
  const passoMax = VEL * dt;
  if (quer !== null) j.y += Math.max(-passoMax, Math.min(passoMax, quer - j.y));
  else j.y += mexe * passoMax;
  j.y = Math.max(0.04, Math.min(YMAX, j.y));

  // as coisas saem
  const lista = PERGUNTAS[j.pergunta]!;
  const tp = j.t - j.perguntaT - PAUSA;
  while (j.saiu < lista.length && tp >= lista[j.saiu]!.t) {
    const l = lista[j.saiu]!;
    j.voando = [...j.voando, { id: j.pergunta * 100 + j.saiu, tipo: l.tipo, quem: l.quem, t0: j.t, passou: false }];
    j.saiu++;
    avisar('jogou');
  }

  // voam: no escudo, bloqueia ou passa; na Lívia, acerta
  const ficam: Voando[] = [];
  for (const v of j.voando) {
    const p = (j.t - v.t0) / TIPOS[v.tipo].dur;
    if (!v.passou && p >= pEscudo(v.quem)) {
      const y = alvo(v.tipo, v.quem);
      if (Math.abs(y - j.y) <= ESCUDO) {
        j.bloqueados = [...j.bloqueados, { id: v.id, tipo: v.tipo, y, t: j.t }];
        avisar('bloqueou');
        continue;
      }
      ficam.push({ ...v, passou: true });
      continue;
    }
    if (p >= 1) {
      j.voz--;
      avisar('acertou');
      continue;
    }
    ficam.push(v);
  }
  j.voando = ficam;

  if (j.voz <= 0) {
    j.fim = 'perdeu';
    avisar('acabou');
    return j;
  }
  if (j.saiu >= lista.length && j.voando.length === 0) {
    if (j.pergunta + 1 >= PERGUNTAS.length) {
      j.fim = 'ganhou';
      avisar('acabou');
      return j;
    }
    j.pergunta++;
    j.perguntaT = j.t;
    j.saiu = 0;
    avisar('pergunta');
  }
  return j;
}
