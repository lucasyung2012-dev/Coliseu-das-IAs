/**
 * O ESCUDO DA TRIBUNA (Cap. 5, a leitura da Lívia no Fórum; refeito em 03/12/2026).
 * Você É o Cassius: ele fica numa das QUATRO TÁBUAS do andaime de madeira na frente da tribuna (a de
 * baixo, rente à rua, e três acima) e pula de uma para a outra (setas, ou arrastar/tocar na altura).
 * Cada coisa jogada mostra, logo que sai, um ALVO numa das tábuas: é ali que ela vai passar.
 *  - tomate (devagar, em arco), pedra (rápida), tocha (arco alto), flecha (reta e muito rápida)
 *    e barril (rola pela rua: Cassius lá embaixo).
 * (04/12/2026) Quem joga aparece: três guardas nos telhados e um na rua (o dos barris). Cada um se
 * prepara (PREPARO) antes de jogar.
 * Rodada 2: DUPLAS (duas coisas quase juntas em tábuas diferentes, dá para pegar as duas) e o escudo
 * "aperta" nas últimas perguntas. Cada tentativa sorteia as ondas de novo (semente opcional).
 * Rodada 3 (03/12/2026): ESCOLHAS. Cada coisa tira um tanto da VOZ da Lívia (em meios corações):
 * tomate só suja (1), pedra, barril e flecha doem (2), a tocha queima a página (3). Nos DILEMAS duas
 * coisas cruzam ao mesmo tempo em tábuas longe uma da outra: não dá para pegar as duas, e quase
 * sempre a mais leve chega um tiquinho antes (quem só reage pega o tomate e deixa a tocha passar).
 * A cada pergunta nova a Lívia toma fôlego (+1 coração).
 * Quatro ondas, uma por pergunta que a Lívia lê. Perdeu: volta na pergunta em que estava.
 */

export type Tipo = 'tomate' | 'pedra' | 'tocha' | 'flecha' | 'barril';
export const XLIVIA = 0.12;
export const XESCUDO = 0.32;
export const YLIVIA = 0.42;
/** As alturas das quatro tábuas do andaime (0 = a de baixo, rente à rua). */
export const NIVEIS = [0.06, 0.26, 0.46, 0.66];
export const VEL = 2.2; // altura por segundo (um degrau em ~0,09 s)
/** A voz da Lívia, em MEIOS corações (3 corações). */
export const VOZ = 6;
/** Quanto cada coisa tira da voz (meios corações). */
export const DANO: Record<Tipo, number> = { tomate: 1, pedra: 2, barril: 2, flecha: 2, tocha: 3 };
/** Fôlego a cada pergunta nova (meios corações). */
export const FOLEGO = 2;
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
  { x: 0.93, y: 0.06 },
  { x: 0.88, y: 0.2 },
  { x: 0.8, y: 0.42 },
  { x: 0.71, y: 0.56 },
];

/** Cada pergunta: quantas coisas, quais, o intervalo entre elas, quantas duplas, os dilemas (pesada x leve) e a folga do escudo. */
export const ONDAS: { n: number; tipos: Tipo[]; gap: [number, number]; duplas: number; dilemas: number; pares: [Tipo, Tipo][]; escudo: number }[] = [
  { n: 8, tipos: ['tomate', 'tomate', 'pedra', 'barril'], gap: [1.15, 1.5], duplas: 0, dilemas: 0, pares: [], escudo: 0.09 },
  { n: 10, tipos: ['tomate', 'pedra', 'barril', 'pedra'], gap: [0.9, 1.25], duplas: 1, dilemas: 1, pares: [['pedra', 'tomate'], ['barril', 'tomate']], escudo: 0.09 },
  { n: 12, tipos: ['pedra', 'tocha', 'barril', 'tomate', 'flecha'], gap: [0.8, 1.1], duplas: 1, dilemas: 2, pares: [['tocha', 'tomate'], ['flecha', 'tomate'], ['tocha', 'tomate']], escudo: 0.06 },
  { n: 14, tipos: ['flecha', 'pedra', 'tocha', 'barril', 'flecha'], gap: [0.65, 0.95], duplas: 2, dilemas: 2, pares: [['tocha', 'tomate'], ['tocha', 'pedra'], ['flecha', 'tomate']], escudo: 0.05 },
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
  /** Faz parte de um dilema (o número do dilema na onda). */
  dilema?: number;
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

/** Quem joga cada tipo (o barril, o guarda da rua). */
const quemJoga = (tipo: Tipo, r: () => number) => (tipo === 'barril' ? 0 : 1 + Math.floor(r() * 3));

/**
 * Monta a onda pela hora em que cada coisa CRUZA o escudo. Fora dos dilemas sempre dá tempo de ir de
 * um alvo ao outro (de qualquer uma das duas tábuas de um dilema, também).
 */
export function montarOnda(semente: number, k: number): Lancamento[] {
  const cfg = ONDAS[k]!;
  const r = sorteio(semente * 7 + k * 101 + 13);
  const out: Lancamento[] = [];
  let tCruza = 2.2;
  let antes = [1]; // as tábuas onde o Cassius pode estar (duas, depois de um dilema)
  // onde entram as duplas e os dilemas (nunca nos dois primeiros, nunca juntos)
  const duplas = new Set<number>();
  const dilemas = new Set<number>();
  const livre = (i: number) => !duplas.has(i) && !dilemas.has(i) && !dilemas.has(i - 1) && !dilemas.has(i + 1);
  while (dilemas.size < cfg.dilemas) {
    const i = 2 + Math.floor(r() * (cfg.n - 3));
    if (livre(i)) dilemas.add(i);
  }
  while (duplas.size < cfg.duplas) {
    const i = 2 + Math.floor(r() * (cfg.n - 3));
    if (livre(i)) duplas.add(i);
  }
  const ref = () => antes[0]!;
  const longeDe = (n: number) => Math.max(...antes.map((a) => viagem(a, n)));
  let nd = 0;
  for (let i = 0; i < cfg.n; i++) {
    if (dilemas.has(i)) {
      // DILEMA: pesada x leve, ao mesmo tempo, em tábuas a 2 ou 3 de distância
      const [pesada, leve] = cfg.pares[Math.floor(r() * cfg.pares.length)]!;
      const pares: [number, number][] = [];
      for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (Math.abs(a - b) >= 2 && (pesada !== 'barril' || a === 0) && (leve !== 'barril' || b === 0)) pares.push([a, b]);
      const [np, nl] = pares[Math.floor(r() * pares.length)]!;
      tCruza += Math.max(cfg.gap[0] + r() * (cfg.gap[1] - cfg.gap[0]), longeDe(np) + 0.3, longeDe(nl) + 0.3);
      // quase sempre a leve cruza um tiquinho antes
      const leveAntes = r() < 0.75;
      const tl = tCruza + (leveAntes ? 0 : 0.03);
      const tpz = tCruza + (leveAntes ? 0.03 : 0);
      for (const [tipo, nivel, tc] of [
        [pesada, np, tpz],
        [leve, nl, tl],
      ] as const) {
        const quem = quemJoga(tipo, r);
        out.push({ t: tc - TIPOS[tipo].dur * pEscudo(quem), tipo, quem, nivel, dilema: nd });
      }
      nd++;
      tCruza += 0.03;
      antes = [np, nl];
      continue;
    }
    const tipo = cfg.tipos[Math.floor(r() * cfg.tipos.length)]!;
    const quem = quemJoga(tipo, r);
    let nivel: number;
    if (tipo === 'barril') nivel = 0;
    else {
      // longe da tábua de antes (nada de ficar parado no meio)
      const opcoes = [0, 1, 2, 3].filter((n) => n !== ref());
      const longe = opcoes.filter((n) => Math.abs(n - ref()) >= 2);
      nivel = longe.length && r() < 0.45 ? longe[Math.floor(r() * longe.length)]! : opcoes[Math.floor(r() * opcoes.length)]!;
    }
    const dupla = duplas.has(i);
    const folga = dupla ? 0.42 + r() * 0.08 : cfg.gap[0] + r() * (cfg.gap[1] - cfg.gap[0]);
    if (dupla && tipo !== 'barril' && Math.abs(nivel - ref()) > 2) nivel = ref() > 1 ? 1 : 2;
    if (dupla && tipo !== 'barril' && nivel === ref()) nivel = ref() === 0 ? 1 : ref() - 1;
    tCruza += Math.max(folga, longeDe(nivel) + 0.25);
    out.push({ t: tCruza - TIPOS[tipo].dur * pEscudo(quem), tipo, quem, nivel });
    antes = [nivel];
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
  dilema?: number;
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
  voz: number; // meios corações
  /** O que acertou a Lívia (para a derrota contar o que deu errado). */
  dano: Record<Tipo, number>;
  /** Dilemas em que o escudo pegou a leve e deixou passar a pesada. */
  trocas: number;
  bloqueados: { id: number; tipo: Tipo; y: number; t: number; dilema?: number; chave: string }[];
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
    dano: { tomate: 0, pedra: 0, barril: 0, flecha: 0, tocha: 0 },
    trocas: 0,
    bloqueados: [],
    avisos: [{ tipo: 'pergunta', t: 0 }],
    fim: null,
  };
}

/** O que mais tirou voz da Lívia (para a derrota mostrar a causa de verdade). */
export function culpado(j: Jogo): Tipo {
  let pior: Tipo = 'tomate';
  for (const t of Object.keys(j.dano) as Tipo[]) if (j.dano[t] > j.dano[pior]) pior = t;
  return pior;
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
    j.voando = [...j.voando, { id: j.pergunta * 100 + j.saiu, tipo: l.tipo, quem: l.quem, nivel: l.nivel, t0: j.t, passou: false, dilema: l.dilema }];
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
        j.bloqueados = [...j.bloqueados, { id: v.id, tipo: v.tipo, y, t: j.t, dilema: v.dilema, chave: `${j.pergunta}-${v.dilema}` }];
        avisar('bloqueou');
        continue;
      }
      // dilema: o escudo pegou a leve e esta (a pesada) passou?
      if (v.dilema !== undefined && j.bloqueados.some((b) => b.chave === `${j.pergunta}-${v.dilema}` && DANO[b.tipo] < DANO[v.tipo])) j.trocas++;
      ficam.push({ ...v, passou: true });
      continue;
    }
    if (p >= 1) {
      j.voz -= DANO[v.tipo];
      j.dano = { ...j.dano, [v.tipo]: j.dano[v.tipo] + DANO[v.tipo] };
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
    j.voz = Math.min(VOZ, j.voz + FOLEGO);
    j.onda = montarOnda(j.semente, j.pergunta);
    j.saiu = 0;
    avisar('pergunta');
  }
  return j;
}
