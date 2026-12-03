/**
 * A FUGA PELA SUBURA (Capítulo 4 do Octavius; refeito em 03/12/2026). Antes ninguém corria.
 * Agora é uma corrida de lado: o Octavius corre sozinho e a Guarda vem atrás.
 *  - MURO baixo: PULE.
 *  - CARROÇA alta: DESLIZE por baixo (pulando, bate nela).
 *  - TOLDO com muro alto atrás: pule NO toldo; ele quica você por cima do muro.
 *  - CAIXOTES: deslize por eles; caem atrás e atrasam a Guarda.
 * Bater tropeça e a Guarda chega mais perto. Se ela alcançar, volta para o começo do trecho.
 * A Bússola voa na frente e avisa o que vem.
 */

export type TipoObst = 'muro' | 'carroca' | 'toldo' | 'caixas';
export interface Obst {
  x: number;
  tipo: TipoObst;
}

export const GRAVIDADE = 26;
export const PULO = 8.8;
export const QUIQUE = 12.5;
export const DESLIZA_DURA = 0.75;
export const VEL = [9, 10.5, 12];

/** O tamanho de cada coisa (metros). */
export const MEDIDA = {
  muro: { largura: 1, altura: 1 },
  carroca: { largura: 3, vao: 0.9 }, // abaixo do vão dá para passar deslizando
  toldo: { largura: 3.2, altura: 1.3, muroX: 5.2, muroAltura: 2.8 },
  caixas: { largura: 1.2, altura: 0.8 },
};

/** Os três trechos da fuga (cada um com os seus obstáculos). */
export const TRECHOS: Obst[][] = [
  [
    { x: 18, tipo: 'muro' },
    { x: 32, tipo: 'muro' },
    { x: 46, tipo: 'carroca' },
    { x: 62, tipo: 'caixas' },
    { x: 76, tipo: 'muro' },
    { x: 90, tipo: 'carroca' },
    { x: 106, tipo: 'toldo' },
  ],
  [
    { x: 16, tipo: 'carroca' },
    { x: 28, tipo: 'muro' },
    { x: 38, tipo: 'muro' },
    { x: 52, tipo: 'toldo' },
    { x: 68, tipo: 'caixas' },
    { x: 78, tipo: 'carroca' },
    { x: 92, tipo: 'muro' },
    { x: 102, tipo: 'carroca' },
    { x: 116, tipo: 'toldo' },
  ],
  [
    { x: 16, tipo: 'muro' },
    { x: 25, tipo: 'carroca' },
    { x: 36, tipo: 'toldo' },
    { x: 52, tipo: 'caixas' },
    { x: 60, tipo: 'muro' },
    { x: 69, tipo: 'carroca' },
    { x: 80, tipo: 'muro' },
    { x: 89, tipo: 'toldo' },
    { x: 105, tipo: 'carroca' },
    { x: 114, tipo: 'muro' },
    { x: 124, tipo: 'caixas' },
  ],
];
export const COMPRIMENTO = [122, 132, 140];

export type Aviso = 'pulou' | 'deslizou' | 'quicou' | 'bateu' | 'caixas' | 'pego' | 'trecho';

export interface Jogo {
  t: number;
  trecho: number;
  x: number;
  y: number;
  vy: number;
  deslizaAte: number;
  tropecaAte: number;
  guarda: number; // 0 = longe, 1 = pegou
  feitos: number[]; // índices dos obstáculos já resolvidos (batidos ou derrubados) no trecho
  avisos: { tipo: Aviso; t: number }[];
  fim: 'fugiu' | null;
}

export function novoJogo(trecho = 0): Jogo {
  return { t: 0, trecho, x: 0, y: 0, vy: 0, deslizaAte: 0, tropecaAte: 0, guarda: 0.25, feitos: [], avisos: [], fim: null };
}

export interface Entrada {
  pular: boolean;
  deslizar: boolean;
}

/** O próximo obstáculo à frente (para a Bússola avisar). */
export function proximo(j: Jogo): Obst | null {
  return TRECHOS[j.trecho]!.find((o, k) => !j.feitos.includes(k) && o.x + 0.5 > j.x) ?? null;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const noChao = j.y <= 0 && j.vy <= 0;
  const deslizando = j.t < j.deslizaAte;
  const tropecando = j.t < j.tropecaAte;

  if (ent.pular && noChao && !tropecando) {
    j.vy = PULO;
    j.deslizaAte = 0;
    avisar('pulou');
  } else if (ent.deslizar && noChao && !deslizando && !tropecando) {
    j.deslizaAte = j.t + DESLIZA_DURA;
    avisar('deslizou');
  } else if (ent.deslizar && !noChao) {
    j.vy = Math.min(j.vy, -10); // descer rápido
  }

  const vel = tropecando ? 3 : VEL[j.trecho]!;
  const x0 = j.x;
  j.x += vel * dt;
  const yAntes = j.y;
  j.vy -= GRAVIDADE * dt;
  j.y = Math.max(0, j.y + j.vy * dt);
  if (j.y === 0 && j.vy < 0) j.vy = 0;
  const baixo = j.t < j.deslizaAte;

  const bater = (k: number) => {
    j.feitos = [...j.feitos, k];
    j.tropecaAte = j.t + 0.7;
    j.guarda = Math.min(1, j.guarda + 0.24);
    avisar('bateu');
  };

  TRECHOS[j.trecho]!.forEach((o, k) => {
    if (j.feitos.includes(k)) return;
    if (o.tipo === 'muro') {
      if (j.x > o.x && x0 < o.x + MEDIDA.muro.largura && j.y < MEDIDA.muro.altura) bater(k);
    } else if (o.tipo === 'carroca') {
      if (j.x > o.x && x0 < o.x + MEDIDA.carroca.largura && !(baixo && j.y < 0.05)) bater(k);
    } else if (o.tipo === 'caixas') {
      if (j.x > o.x && x0 < o.x + MEDIDA.caixas.largura && j.y < MEDIDA.caixas.altura) {
        if (baixo) {
          j.feitos = [...j.feitos, k];
          j.guarda = Math.max(0, j.guarda - 0.18);
          avisar('caixas');
        } else bater(k);
      }
    } else {
      const t = MEDIDA.toldo;
      // caiu em cima do toldo: quica
      if (j.x > o.x && j.x < o.x + t.largura && yAntes >= t.altura && j.y < t.altura && j.vy < 0) {
        j.y = t.altura;
        j.vy = QUIQUE;
        avisar('quicou');
      }
      // o muro alto atrás do toldo
      const mx = o.x + t.muroX;
      if (j.x > mx && x0 < mx + 1 && j.y < t.muroAltura) bater(k);
      if (x0 >= mx + 1) j.feitos = [...j.feitos, k];
    }
  });

  // a Guarda chega mais perto devagar (e mais depressa se você para)
  j.guarda = Math.min(1, j.guarda + (tropecando ? 0.05 : 0.012) * dt);
  if (j.guarda >= 1) {
    avisar('pego');
    const t = j.t;
    return { ...novoJogo(j.trecho), t, avisos: [...j.avisos] };
  }
  if (j.x >= COMPRIMENTO[j.trecho]!) {
    if (j.trecho + 1 >= TRECHOS.length) j.fim = 'fugiu';
    else {
      const t = j.t;
      const g = Math.max(0.2, j.guarda - 0.1);
      return { ...novoJogo(j.trecho + 1), t, guarda: g, avisos: [...j.avisos, { tipo: 'trecho', t }] };
    }
  }
  return j;
}
