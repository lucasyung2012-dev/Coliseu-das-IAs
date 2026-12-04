/**
 * A ROTA DE ÓSTIA (Cap. 5 do Octavius, a frota na neblina; refeito em 03/12/2026, 2a rodada).
 * O Octavius pilota: você vê o céu pela proa do navio e gira o leme.
 *  - O Helios, no Templo, pisca um espelho e uma estrela do céu brilha forte por um instante.
 *    Decore qual é e vire a proa até ela. Depois do sinal NADA mostra se a proa está certa:
 *    só o navio que, aos poucos, ganha velocidade (o mar passa mais rápido).
 *  - Rochas largas saem da neblina perto da rota: é preciso escolher por onde passar
 *    (pelo vão perto da rota, ou dar a volta larga, que é mais lenta).
 *  - Nos trechos de mar aberto há correnteza: a proa escorrega sozinha e é preciso corrigir.
 *  - A noite acaba: se o sol nascer antes de Óstia, a frota é vista (perdeu).
 *  - O casco aguenta 3 batidas na viagem inteira (perdeu).
 * As estrelas de cada trecho, as rochas e a correnteza mudam a cada tentativa (semente).
 */

export interface Estrela {
  az: number; // graus (0 = norte)
  y: number; // altura no céu (0 = topo, 1 = horizonte)
  tam: number; // 1, 2 ou 3
  cor: string;
}

export const CEU: Estrela[] = [
  { az: -165, y: 0.45, tam: 1, cor: '#ffe08a' },
  { az: -150, y: 0.3, tam: 2, cor: '#ffffff' },
  { az: -120, y: 0.6, tam: 1, cor: '#9fd8ff' },
  { az: -108, y: 0.15, tam: 1, cor: '#ffffff' },
  { az: -95, y: 0.25, tam: 3, cor: '#ffe08a' },
  { az: -70, y: 0.55, tam: 1, cor: '#ffffff' },
  { az: -60, y: 0.2, tam: 2, cor: '#ffb0a0' },
  { az: -48, y: 0.35, tam: 2, cor: '#9fd8ff' },
  { az: -25, y: 0.7, tam: 1, cor: '#ffffff' },
  { az: -8, y: 0.3, tam: 2, cor: '#ffffff' },
  { az: 12, y: 0.5, tam: 1, cor: '#ffb0a0' },
  { az: 30, y: 0.2, tam: 3, cor: '#ffffff' },
  { az: 41, y: 0.45, tam: 1, cor: '#ffffff' },
  { az: 52, y: 0.62, tam: 2, cor: '#ffe08a' },
  { az: 75, y: 0.4, tam: 1, cor: '#9fd8ff' },
  { az: 98, y: 0.2, tam: 2, cor: '#ffffff' },
  { az: 110, y: 0.5, tam: 2, cor: '#9fd8ff' },
  { az: 122, y: 0.58, tam: 1, cor: '#ffffff' },
  { az: 145, y: 0.3, tam: 3, cor: '#9fd8ff' },
  { az: 168, y: 0.65, tam: 1, cor: '#ffe08a' },
];

export interface Rocha {
  p: number; // onde (0..COMPRIMENTO)
  desvio: number; // graus em relação à estrela do trecho
}

export interface Trecho {
  estrela: number;
  rochas: Rocha[];
  corrente: number; // graus por segundo que a proa escorrega sozinha
}

export const NUM_TRECHOS = 4;
export const COMPRIMENTO = 34;
export const FOV = 50; // metade da visão (graus para cada lado)
export const GIRO = 70; // graus por segundo no máximo
export const ACEL = 400;
export const PISCA = 2.6;
export const ESPERA = 1; // um instante antes do sinal, para olhar o céu
export const RECARGA = 7;
export const MIRA = 6; // dentro disto: rota certa (velocidade máxima)
/** Meia largura de uma rocha, em graus: maior que a MIRA, então uma rocha na rota obriga a sair dela. */
export const ROCHA_LARGURA = 10;
/** Meio vão entre as duas rochas de uma "porta". */
export const VAO = 5.5;
export const CASCO = 3;
/** Segundos até o sol nascer (a viagem inteira). */
export const NOITE = 86;
/** Quanto a velocidade demora para mudar (por segundo): o navio é pesado. */
export const INERCIA = 1.1;

export const dif = (a: number, b: number) => ((((a - b) % 360) + 540) % 360) - 180;

/** Aleatório com semente (a mesma semente dá a mesma viagem: dá para testar). */
export function sorteio(semente: number) {
  let s = (Math.abs(Math.floor(semente)) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Monta a viagem: estrelas bem separadas uma da outra, rochas e correnteza cada vez mais fortes. */
export function novaRota(semente: number): Trecho[] {
  const rnd = sorteio(semente);
  const trechos: Trecho[] = [];
  let ultimo = 0;
  const usadas = new Set<number>();
  for (let k = 0; k < NUM_TRECHOS; k++) {
    // a estrela: longe do rumo de antes (pelo menos 45 graus), nunca repetida
    const opcoes = CEU.map((_, i) => i).filter((i) => !usadas.has(i) && Math.abs(dif(CEU[i]!.az, ultimo)) >= 45 && Math.abs(dif(CEU[i]!.az, ultimo)) <= 150);
    const estrela = opcoes[Math.floor(rnd() * opcoes.length)]!;
    usadas.add(estrela);
    ultimo = CEU[estrela]!.az;
    // as rochas: 1, 2, 3, 4 obstáculos; do 2o trecho em diante, "portas" (duas rochas e um vão)
    const n = [1, 2, 3, 4][k]!;
    const rochas: Rocha[] = [];
    const ini = 9;
    const passo = (COMPRIMENTO - 3 - ini) / n;
    for (let o = 0; o < n; o++) {
      const p = ini + o * passo + rnd() * Math.max(0, passo - 6);
      const porta = k >= 1 && (o % 2 === 1 || k >= 3) && rnd() < 0.85;
      if (porta) {
        // o vão fica fora da rota (de 9 a 15 graus para um lado): ou passa pelo vão, ou dá a volta larga
        const g = (rnd() < 0.5 ? -1 : 1) * (9 + rnd() * 6);
        rochas.push({ p, desvio: g - ROCHA_LARGURA - VAO }, { p, desvio: g + ROCHA_LARGURA + VAO });
      // uma rocha sozinha: na rota, mas não sempre no meio dela (não entrega onde está a estrela)
      } else rochas.push({ p, desvio: Math.round((rnd() - 0.5) * 16) });
    }
    const corrente = k < 2 ? 0 : (rnd() < 0.5 ? -1 : 1) * (k === 2 ? 6 : 9);
    trechos.push({ estrela, rochas, corrente });
  }
  return trechos;
}

export type Aviso = 'sinal' | 'bateu' | 'trecho' | 'afundou' | 'amanheceu';

export interface Jogo {
  t: number;
  rota: Trecho[];
  trecho: number;
  rumo: number;
  giro: number;
  v: number;
  p: number;
  casco: number;
  piscaAte: number;
  prontoEm: number;
  rochasFeitas: number[];
  avisos: { tipo: Aviso; t: number }[];
  fim: 'chegou' | 'afundou' | 'amanheceu' | null;
}

export function novoJogo(semente = Math.random() * 1e9): Jogo {
  const j: Jogo = { t: 0, rota: novaRota(semente), trecho: 0, rumo: 0, giro: 0, v: 0.6, p: 0, casco: CASCO, piscaAte: 0, prontoEm: 0, rochasFeitas: [], avisos: [], fim: null };
  return comecarTrecho(j, 0);
}

function comecarTrecho(j: Jogo, k: number): Jogo {
  return { ...j, trecho: k, p: 0, rochasFeitas: [], piscaAte: j.t + ESPERA + PISCA, prontoEm: j.t + ESPERA + PISCA + RECARGA, avisos: [...j.avisos, { tipo: 'sinal', t: j.t + ESPERA }] };
}

export const trechoDe = (j: Jogo) => j.rota[j.trecho]!;
export const alvo = (j: Jogo) => CEU[trechoDe(j).estrela]!;
export const piscando = (j: Jogo) => j.t < j.piscaAte && j.t >= j.piscaAte - PISCA;

export interface Entrada {
  leme: number; // -1 esquerda, 0, 1 direita
  sinal: boolean;
}

/** A velocidade que o navio busca conforme o quanto a proa aponta para a estrela. */
export function velocidade(erro: number): number {
  const e = Math.abs(erro);
  if (e < MIRA) return 3;
  if (e < 14) return 2.1;
  if (e < 26) return 1.3;
  return 0.5;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const tr = trechoDe(j);

  if (ent.sinal && j.t >= j.prontoEm) {
    j.piscaAte = j.t + PISCA;
    j.prontoEm = j.t + PISCA + RECARGA;
    avisar('sinal');
  }

  const quer = ent.leme * GIRO;
  const d = quer - j.giro;
  j.giro += Math.sign(d) * Math.min(Math.abs(d), ACEL * dt);
  j.rumo = dif(j.rumo + (j.giro + tr.corrente) * dt, 0);

  const est = alvo(j);
  const erro = dif(j.rumo, est.az);
  j.v += (velocidade(erro) - j.v) * Math.min(1, INERCIA * dt);
  const p0 = j.p;
  j.p += j.v * dt;

  tr.rochas.forEach((r, k) => {
    if (j.rochasFeitas.includes(k) || !(p0 < r.p && j.p >= r.p)) return;
    j.rochasFeitas = [...j.rochasFeitas, k];
    if (Math.abs(dif(j.rumo, est.az + r.desvio)) < ROCHA_LARGURA) {
      j.casco -= 1;
      j.v = 0.2;
      avisar('bateu');
    }
  });
  if (j.casco <= 0) {
    avisar('afundou');
    j.fim = 'afundou';
    return j;
  }
  if (j.p >= COMPRIMENTO) {
    if (j.trecho + 1 >= j.rota.length) {
      j.fim = 'chegou';
      return j;
    }
    avisar('trecho');
    return comecarTrecho(j, j.trecho + 1);
  }
  if (j.t >= NOITE) {
    avisar('amanheceu');
    j.fim = 'amanheceu';
  }
  return j;
}
