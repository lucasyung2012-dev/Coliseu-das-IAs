/**
 * A ROTA DE ÓSTIA (Cap. 5 do Octavius, a frota na neblina; refeito em 03/12/2026).
 * Antes era um "Simon" de estrelas, com o Helios no lugar errado.
 * Agora o Octavius pilota: você vê o céu pela proa do navio e gira o leme.
 *  - O Helios, no Templo, pisca um espelho e uma estrela do céu brilha forte por um instante.
 *    Decore qual é e vire a proa até ela. Na rota certa o navio anda depressa.
 *  - Rochas aparecem na neblina à frente: desvie um pouco e volte para a estrela.
 *  - Pedir o sinal de novo pode, mas demora para o Helios recarregar o espelho.
 * Cada trecho termina numa estrela nova. Bateu 3 vezes: volta ao começo do trecho.
 */

export interface Estrela {
  az: number; // graus (0 = norte)
  y: number; // altura no céu (0 = topo, 1 = horizonte)
  tam: number; // 1, 2 ou 3
  cor: string;
}

export const CEU: Estrela[] = [
  { az: -150, y: 0.3, tam: 2, cor: '#ffffff' },
  { az: -120, y: 0.6, tam: 1, cor: '#9fd8ff' },
  { az: -95, y: 0.25, tam: 3, cor: '#ffe08a' },
  { az: -70, y: 0.55, tam: 1, cor: '#ffffff' },
  { az: -48, y: 0.35, tam: 2, cor: '#9fd8ff' },
  { az: -25, y: 0.7, tam: 1, cor: '#ffffff' },
  { az: -8, y: 0.3, tam: 2, cor: '#ffffff' },
  { az: 12, y: 0.5, tam: 1, cor: '#ffb0a0' },
  { az: 30, y: 0.2, tam: 3, cor: '#ffffff' },
  { az: 52, y: 0.62, tam: 2, cor: '#ffe08a' },
  { az: 75, y: 0.4, tam: 1, cor: '#9fd8ff' },
  { az: 98, y: 0.2, tam: 2, cor: '#ffffff' },
  { az: 122, y: 0.58, tam: 1, cor: '#ffffff' },
  { az: 145, y: 0.3, tam: 3, cor: '#9fd8ff' },
  { az: 168, y: 0.65, tam: 1, cor: '#ffe08a' },
];

export interface Trecho {
  estrela: number;
  rochas: { p: number; desvio: number }[]; // p = onde (0..COMPRIMENTO); desvio = graus em relação à estrela
}

export const COMPRIMENTO = 30;
export const TRECHOS: Trecho[] = [
  { estrela: 8, rochas: [{ p: 18, desvio: 0 }] },
  { estrela: 4, rochas: [{ p: 12, desvio: 0 }, { p: 24, desvio: -8 }] },
  { estrela: 11, rochas: [{ p: 10, desvio: 4 }, { p: 19, desvio: -4 }, { p: 27, desvio: 0 }] },
  { estrela: 2, rochas: [{ p: 9, desvio: 0 }, { p: 16, desvio: 8 }, { p: 22, desvio: -6 }, { p: 28, desvio: 2 }] },
];

export const FOV = 50; // metade da visão (graus para cada lado)
export const GIRO = 70; // graus por segundo no máximo
export const ACEL = 260;
export const PISCA = 2.6;
export const ESPERA = 1; // um instante antes do sinal, para olhar o céu
export const RECARGA = 7;
export const MIRA = 9; // dentro disto: rota certa
export const ROCHA_LARGURA = 6;
export const CASCO = 3;

export const dif = (a: number, b: number) => ((((a - b) % 360) + 540) % 360) - 180;

export type Aviso = 'sinal' | 'bateu' | 'trecho' | 'afundou' | 'certo';

export interface Jogo {
  t: number;
  trecho: number;
  rumo: number;
  giro: number;
  p: number;
  casco: number;
  piscaAte: number;
  prontoEm: number;
  rochasFeitas: number[];
  noRumo: boolean;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'chegou' | null;
}

export function novoJogo(): Jogo {
  return comecarTrecho({ t: 0, trecho: 0, rumo: 0, giro: 0, p: 0, casco: CASCO, piscaAte: 0, prontoEm: 0, rochasFeitas: [], noRumo: false, avisos: [], fim: null }, 0);
}

function comecarTrecho(j: Jogo, k: number): Jogo {
  return { ...j, trecho: k, p: 0, casco: CASCO, rochasFeitas: [], piscaAte: j.t + ESPERA + PISCA, prontoEm: j.t + ESPERA + PISCA + RECARGA, avisos: [...j.avisos, { tipo: 'sinal', t: j.t + ESPERA }] };
}

export const alvo = (j: Jogo) => CEU[TRECHOS[j.trecho]!.estrela]!;
export const piscando = (j: Jogo) => j.t < j.piscaAte && j.t >= j.piscaAte - PISCA;

export interface Entrada {
  leme: number; // -1 esquerda, 0, 1 direita
  sinal: boolean;
}

/** A velocidade conforme o quanto a proa aponta para a estrela. */
export function velocidade(erro: number): number {
  const e = Math.abs(erro);
  if (e < MIRA) return 3;
  if (e < 22) return 1.2;
  return 0.35;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);

  if (ent.sinal && j.t >= j.prontoEm) {
    j.piscaAte = j.t + PISCA;
    j.prontoEm = j.t + PISCA + RECARGA;
    avisar('sinal');
  }

  const quer = ent.leme * GIRO;
  const d = quer - j.giro;
  j.giro += Math.sign(d) * Math.min(Math.abs(d), ACEL * dt);
  j.rumo = dif(j.rumo + j.giro * dt, 0);

  const est = alvo(j);
  const erro = dif(j.rumo, est.az);
  const noRumo = Math.abs(erro) < MIRA;
  if (noRumo && !j.noRumo) avisar('certo');
  j.noRumo = noRumo;
  const p0 = j.p;
  j.p += velocidade(erro) * dt;

  const tr = TRECHOS[j.trecho]!;
  tr.rochas.forEach((r, k) => {
    if (j.rochasFeitas.includes(k) || !(p0 < r.p && j.p >= r.p)) return;
    j.rochasFeitas = [...j.rochasFeitas, k];
    if (Math.abs(dif(j.rumo, est.az + r.desvio)) < ROCHA_LARGURA) {
      j.casco -= 1;
      avisar('bateu');
    }
  });
  if (j.casco <= 0) {
    avisar('afundou');
    return comecarTrecho({ ...j, rumo: j.rumo }, j.trecho);
  }
  if (j.p >= COMPRIMENTO) {
    if (j.trecho + 1 >= TRECHOS.length) j.fim = 'chegou';
    else {
      avisar('trecho');
      return comecarTrecho(j, j.trecho + 1);
    }
  }
  return j;
}
