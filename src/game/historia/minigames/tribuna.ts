/**
 * O ESCUDO DA TRIBUNA (Cap. 5, a leitura da Lívia no Fórum; refeito em 03/12/2026).
 * Você É o Cassius: ele fica num dos QUATRO DEGRAUS (o chão e três patamares de mármore na frente da
 * tribuna) e pula de um para o outro (setas, ou arrastar/tocar na altura). Ele sempre pisa em algum.
 * Cada coisa jogada mostra, logo que sai, um ALVO num dos degraus: é ali que ela vai passar.
 *  - tomate (devagar, em arco), pedra (rápida), tocha (arco alto), flecha (reta e muito rápida)
 *    e barril (rola pelo chão: Cassius lá embaixo).
 * (04/12/2026) Quem joga aparece: três guardas nos telhados e um na rua (o dos barris). Cada um se
 * prepara (PREPARO) antes de jogar.
 * Rodada 2 (03/12/2026): degraus (ele não flutua mais), alvos espalhados nos quatro degraus, DUPLAS
 * (duas coisas quase juntas em degraus diferentes) e o escudo "aperta" nas últimas perguntas (precisa
 * ter pousado). Cada tentativa sorteia as ondas de novo (semente opcional para os testes).
 * Quatro ondas, uma por pergunta que a Lívia lê. O que passa acerta a Lívia: ela perde a VOZ (3).
 * Perdeu: volta na pergunta em que estava.
 */

export type Tipo = 'tomate' | 'pedra' | 'tocha' | 'flecha' | 'barril';
export const XLIVIA = 0.12;
export const XESCUDO = 0.32;
export const YLIVIA = 0.42;
/** As alturas dos quatro degraus (0 = o chão). */
export const NIVEIS = [0.06, 0.26, 0.46, 0.66];
export const VEL = 2.2; // altura por segundo (um degrau em ~0,09 s)
export const VOZ = 3;
export const PAUSA = 2.4; // entre uma pergunta e outra (a Lívia lê a pergunta)
export const YMAX = NIVEIS[NIVEIS.length - 1]!;
export const PREPARO = 0.7; // segundos do guarda se preparando antes de jogar

export const TIPOS: Record<Tipo, { dur: number; arco: number }> = {
  tomate: { dur: 2.4, arco: 0.16 },
  pedra: { dur: 1.7, arco: 0.1 },
  tocha: { dur: 2.0, arco: 0.22 },
  flecha: { dur: 1.0, arco: 0.02 },
  barril: { dur: 2.2, arco: 0 },
};

/** Quem joga: 0 é o guarda da rua (rola os barris); 1 a 3, os guardas nos telhados. */
export const LANCADORES: { x: number; y: number }[] = [
  { x: 0.96, y: 0.06 },
  { x: 0.88, y: 0.2 },
  { x: 0.8, y: 0.42 },
  { x: 0.71, y: 0.56 },
];

/** Cada pergunta: quantas coisas, quais, o intervalo entre elas, quantas duplas e a folga do escudo. */
export const ONDAS: { n: number; tipos: Tipo[]; gap: [number, number]; duplas: number; escudo: number }[] = [
  { n: 8, tipos: ['tomate', 'tomate', 'pedra', 'barril'], gap: [1.15, 1.5], duplas: 0, escudo: 0.09 },
  { n: 10, tipos: ['tomate', 'pedra', 'barril', 'pedra'], gap: [0.9, 1.25], duplas: 1, escudo: 0.09 },
  { n: 12, tipos: ['pedra', 'tocha', 'barril', 'tomate', 'flecha'], gap: [0.75, 1.05], duplas: 2, escudo: 0.06 },
  { n: 14, tipos: ['flecha', 'pedra', 'tocha', 'barril', 'flecha'], gap: [0.6, 0.9], duplas: 3, escudo: 0.05 },
];
export const PERGUNTAS_N = ONDAS.length;

/** Em que fração do voo a coisa passa na linha do escudo. */
export const pEscudo = (quem: number) => (LANCADORES[quem]!.x - XESCUDO) / (LANCADORES[quem]!.x - XLIVIA);

/** Onde a coisa está na fração p do voo (0 = saiu da mão do guarda, 1 = chegou na Lívia). Cruza o escudo em `nivel`. */
export function posicao(tipo: Tipo, quem: number, nivel: number, p: number) {
  const l = LANCADORES[quem]!;
  const x = l.x - (l.x - XLIVIA) * p;
  const ya = NIVEIS[nivel]!;
  if (tipo === 'barril') return { x, y: NIVEIS[0]! };
  const pe = pEscudo(quem);
  if (p <= pe) {
    const q = p / pe;
    return { x, y: l.y + (ya - l.y) * q + TIPOS[tipo].arco * Math.sin(Math.PI * q) };
  }
  const q = (p - pe) / (1 - pe);
  return { x, y: ya + (YLIVIA - ya) * q };
}
/** A altura do alvo de um degrau. */
export const alvoY = (nivel: number) => NIVEIS[nivel]!;

export interface Lancamento {
  t: number; // quando sai da mão do guarda (desde o começo da onda)
  tipo: Tipo;
  quem: number;
  nivel: number;
}
/** Quando a coisa cruza a linha do escudo (desde o começo da onda). */
export const cruza = (l: Lancamento) => l.t + TIPOS[l.tipo].dur * pEscudo(l.quem);

function sorteio(semente: number) {
  let s = Math.floor(Math.abs(semente)) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Quanto tempo leva para ir de um degrau ao outro (com folga de quem pousa). */
export const viagem = (de: number, para: number) => Math.abs(NIVEIS[para]! - NIVEIS[de]!) / VEL;

/** Monta a onda pela hora em que cada coisa CRUZA o escudo (sempre dá tempo de ir de um alvo ao outro). */
export function montarOnda(semente: number, k: number): Lancamento[] {
  const cfg = ONDAS[k]!;
  const r = sorteio(semente * 7 + k * 101 + 13);
  const out: Lancamento[] = [];
  let tCruza = 2.2;
  let nivelAntes = 1;
  // onde entram as duplas (nunca na primeira)
  const duplas = new Set<number>();
  while (duplas.size < cfg.duplas) duplas.add(2 + Math.floor(r() * (cfg.n - 3)));
  for (let i = 0; i < cfg.n; i++) {
    const tipo = cfg.tipos[Math.floor(r() * cfg.tipos.length)]!;
    const quem = tipo === 'barril' ? 0 : 1 + Math.floor(r() * 3);
    let nivel: number;
    if (tipo === 'barril') nivel = 0;
    else {
      // longe do degrau de antes (nada de ficar parado no meio)
      const opcoes = [0, 1, 2, 3].filter((n) => n !== nivelAntes);
      const longe = opcoes.filter((n) => Math.abs(n - nivelAntes) >= 2);
      nivel = longe.length && r() < 0.45 ? longe[Math.floor(r() * longe.length)]! : opcoes[Math.floor(r() * opcoes.length)]!;
    }
    const dupla = duplas.has(i);
    const folga = dupla ? 0.42 + r() * 0.08 : cfg.gap[0] + r() * (cfg.gap[1] - cfg.gap[0]);
    if (dupla && Math.abs(nivel - nivelAntes) > 2) nivel = nivelAntes > 1 ? 1 : 2;
    if (dupla && nivel === nivelAntes) nivel = nivelAntes === 0 ? 1 : nivelAntes - 1;
    tCruza += Math.max(folga, viagem(nivelAntes, nivel) + 0.25);
    const t = tCruza - TIPOS[tipo].dur * pEscudo(quem);
    out.push({ t, tipo, quem, nivel });
    nivelAntes = nivel;
  }
  // ninguém joga antes de o guarda se preparar
  const menor = Math.min(...out.map((l) => l.t));
  if (menor < PREPARO) for (const l of out) l.t += PREPARO - menor;
  return out.sort((a, b) => a.t - b.t);
}

export type Aviso = 'jogou' | 'bloqueou' | 'acertou' | 'pergunta' | 'acabou';
export interface Voando {
  id: number;
  tipo: Tipo;
  quem: number;
  nivel: number;
  t0: number;
  passou: boolean; // já passou do escudo sem ser bloqueada
}
export interface Jogo {
  t: number;
  semente: number;
  pergunta: number;
  perguntaT: number;
  onda: Lancamento[];
  saiu: number;
  voando: Voando[];
  y: number; // altura do Cassius (do escudo)
  nivel: number; // o degrau para onde ele vai (ou onde está)
  voz: number;
  bloqueados: { id: number; tipo: Tipo; y: number; t: number }[];
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(pergunta = 0, semente = Math.floor(Math.random() * 1e6)): Jogo {
  return {
    t: 0,
    semente,
    pergunta,
    perguntaT: 0,
    onda: montarOnda(semente, pergunta),
    saiu: 0,
    voando: [],
    y: NIVEIS[0]!,
    nivel: 0,
    voz: VOZ,
    bloqueados: [],
    avisos: [{ tipo: 'pergunta', t: 0 }],
    fim: null,
  };
}

/** O degrau mais perto de uma altura (o dedo). */
export const nivelDe = (y: number) => {
  let melhor = 0;
  for (let n = 1; n < NIVEIS.length; n++) if (Math.abs(NIVEIS[n]! - y) < Math.abs(NIVEIS[melhor]! - y)) melhor = n;
  return melhor;
};

/** `nivel`: o degrau que o jogador quer (dedo ou setas). */
export function passo(j0: Jogo, nivel: number, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5), bloqueados: j0.bloqueados.filter((b) => j0.t - b.t < 0.8) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const folgaEscudo = ONDAS[j.pergunta]!.escudo;

  // o Cassius pula para o degrau
  j.nivel = Math.max(0, Math.min(NIVEIS.length - 1, Math.round(nivel)));
  const quer = NIVEIS[j.nivel]!;
  const passoMax = VEL * dt;
  j.y += Math.max(-passoMax, Math.min(passoMax, quer - j.y));

  // as coisas saem
  const lista = j.onda;
  const tp = j.t - j.perguntaT - PAUSA;
  while (j.saiu < lista.length && tp >= lista[j.saiu]!.t) {
    const l = lista[j.saiu]!;
    j.voando = [...j.voando, { id: j.pergunta * 100 + j.saiu, tipo: l.tipo, quem: l.quem, nivel: l.nivel, t0: j.t, passou: false }];
    j.saiu++;
    avisar('jogou');
  }

  // voam: no escudo, bloqueia ou passa; na Lívia, acerta
  const ficam: Voando[] = [];
  for (const v of j.voando) {
    const p = (j.t - v.t0) / TIPOS[v.tipo].dur;
    if (!v.passou && p >= pEscudo(v.quem)) {
      const y = alvoY(v.nivel);
      if (Math.abs(y - j.y) <= folgaEscudo) {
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
    if (j.pergunta + 1 >= ONDAS.length) {
      j.fim = 'ganhou';
      avisar('acabou');
      return j;
    }
    j.pergunta++;
    j.perguntaT = j.t;
    j.onda = montarOnda(j.semente, j.pergunta);
    j.saiu = 0;
    avisar('pergunta');
  }
  return j;
}
