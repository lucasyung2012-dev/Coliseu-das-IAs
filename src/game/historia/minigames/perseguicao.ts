/**
 * A FUGA PELA SUBURA (Capítulo 4 do Octavius; refeito em 03/12/2026). Antes ninguém corria.
 * Agora é uma corrida de lado: o Octavius corre sozinho e a Guarda vem atrás.
 *  - MURO baixo: PULE.
 *  - CARROÇA alta: DESLIZE por baixo (pulando, bate nela).
 *  - TOLDO com muro alto atrás: pule NO toldo; ele quica você por cima do muro.
 *  - CAIXOTES: deslize por eles; caem atrás e atrasam a Guarda.
 * Bater tropeça e a Guarda chega mais perto. Se ela alcançar, volta para o começo do trecho;
 * na 3ª vez que ela alcança, acabou (perdeu). Cada tentativa sorteia outros becos.
 * A Bússola voa na frente e avisa (só a primeira vez de cada coisa).
 */

export type TipoObst = 'muro' | 'carroca' | 'toldo' | 'caixas';
export interface Obst {
  x: number;
  tipo: TipoObst;
}

export const GRAVIDADE = 26;
export const PULO = 8.8;
export const QUIQUE = 13;
export const DESLIZA_DURA = 0.85;
/** a velocidade de cada trecho (o 3º é a reta final: mais rápido) */
export const VEL = [9, 10.5, 12.5];
/** quanto a Guarda chega mais perto a cada batida */
export const BATIDA = 0.3;

/** O tamanho de cada coisa (metros). */
export const MEDIDA = {
  muro: { largura: 1, altura: 0.6 },
  carroca: { largura: 3, vao: 0.9 }, // abaixo do vão dá para passar deslizando
  toldo: { largura: 5.6, altura: 1.15, muroX: 7, muroAltura: 2.8 },
  caixas: { largura: 1.2, altura: 0.8 },
};

/** Quantas vezes a Guarda pode alcançar antes de acabar. */
export const PEGOS_MAX = 3;

/** Um sorteio repetível (a mesma semente dá os mesmos becos: os testes usam isso). */
export function sorteador(semente: number) {
  let a = semente >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Quantos obstáculos em cada trecho, e quais podem sair (cada trecho tem mais toldos e caixotes). */
const QUANTOS = [7, 9, 11];
const SACOS: TipoObst[][] = [
  ['muro', 'muro', 'carroca', 'carroca', 'caixas', 'toldo'],
  ['muro', 'muro', 'carroca', 'carroca', 'caixas', 'toldo', 'toldo'],
  ['muro', 'muro', 'carroca', 'carroca', 'caixas', 'caixas', 'toldo', 'toldo'],
];

/**
 * Os três trechos da fuga, sorteados: cada trecho começa com algo conhecido e põe ao menos um
 * toldo e uma carroça; nunca três iguais seguidos. O espaço depois de cada coisa dá tempo de
 * reagir (depois do toldo, o quique leva longe).
 */
export function gerarTrechos(semente: number): Obst[][] {
  const r = sorteador(semente);
  return QUANTOS.map((n, k) => {
    const tipos: TipoObst[] = [];
    while (tipos.length < n) {
      const saco = SACOS[k]!;
      let t = saco[Math.floor(r() * saco.length)]!;
      const m = tipos.length;
      if (m >= 2 && tipos[m - 1] === t && tipos[m - 2] === t) continue;
      if (m === 0 && t === 'toldo') t = 'muro';
      tipos.push(t);
    }
    if (!tipos.includes('toldo')) tipos[n - 1] = 'toldo';
    if (!tipos.includes('carroca')) tipos[1] = 'carroca';
    const out: Obst[] = [];
    let x = 16;
    tipos.forEach((tipo, i) => {
      out.push({ x: Math.round(x), tipo });
      const base = tipo === 'toldo' ? (k === 2 ? 24 : 21) : tipo === 'muro' ? 11 - k * 0.5 : 10 - k * 0.5;
      // na reta final, às vezes um par colado: carroça e logo depois um muro (sai deslizando e já pula)
      const par = k === 2 && tipo === 'carroca' && tipos[i + 1] === 'muro' && r() < 0.75;
      x += par ? 8.5 : (base + r() * (5 - k)) * (k === 2 ? 1.08 : 1);
    });
    return out;
  });
}

/** Uns becos de exemplo (para os testes). */
export const TRECHOS: Obst[][] = gerarTrechos(1);
const comprimentos = (tr: Obst[][]) => tr.map((o) => o[o.length - 1]!.x + 16);
export const COMPRIMENTO = comprimentos(TRECHOS);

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
  /** os becos desta tentativa, e quantas vezes a Guarda já alcançou */
  trechos: Obst[][];
  comprimento: number[];
  pegos: number;
  /** a última coisa em que ele bateu (a tela de quando perde mostra) e quantas vezes em cada */
  ultimaBatida: TipoObst | null;
  batidas: Record<TipoObst, number>;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'fugiu' | 'pego' | null;
}

export function novoJogo(semente: number = Math.floor(Math.random() * 1e9)): Jogo {
  const trechos = gerarTrechos(semente);
  return { t: 0, trecho: 0, x: 0, y: 0, vy: 0, deslizaAte: 0, tropecaAte: 0, guarda: 0.25, feitos: [], trechos, comprimento: comprimentos(trechos), pegos: 0, ultimaBatida: null, batidas: { muro: 0, carroca: 0, toldo: 0, caixas: 0 }, avisos: [], fim: null };
}

/** Volta ao começo de um trecho (mantendo os becos e os pegos). */
function recomecar(j: Jogo, trecho: number): Jogo {
  return { ...j, trecho, x: 0, y: 0, vy: 0, deslizaAte: 0, tropecaAte: 0, guarda: 0.25, feitos: [] };
}

export interface Entrada {
  pular: boolean;
  deslizar: boolean;
}

/** O próximo obstáculo à frente (para a Bússola avisar). */
export function proximo(j: Jogo): Obst | null {
  return j.trechos[j.trecho]!.find((o, k) => !j.feitos.includes(k) && o.x + 0.5 > j.x) ?? null;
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
    const tipo = j.trechos[j.trecho]![k]!.tipo;
    j.feitos = [...j.feitos, k];
    j.tropecaAte = j.t + 0.7;
    j.guarda = Math.min(1, j.guarda + BATIDA);
    j.ultimaBatida = tipo;
    j.batidas = { ...j.batidas, [tipo]: j.batidas[tipo] + 1 };
    avisar('bateu');
  };

  j.trechos[j.trecho]!.forEach((o, k) => {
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
    const pegos = j.pegos + 1;
    if (pegos >= PEGOS_MAX) return { ...j, guarda: 1, pegos, fim: 'pego' };
    return { ...recomecar(j, j.trecho), pegos };
  }
  if (j.x >= j.comprimento[j.trecho]!) {
    if (j.trecho + 1 >= j.trechos.length) j.fim = 'fugiu';
    else {
      const g = Math.max(0.2, j.guarda - 0.1);
      return { ...recomecar(j, j.trecho + 1), guarda: g, avisos: [...j.avisos, { tipo: 'trecho', t: j.t }] };
    }
  }
  return j;
}
