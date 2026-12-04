/**
 * O TAMBOR DO FEITOR (Cap. 2 do Octavius, o porão da galé; refeito em 03/12/2026).
 * Jogo de ritmo de 2 pistas: o Feitor bate o tambor, e as batidas descem.
 *  - TUM (grave, vermelho) é o remo da ESQUERDA; TA (agudo, azul) é o da DIREITA.
 *  - Os dois juntos: reme dos dois lados.
 *  - Como o Feitor falou: "errou quatro, vai limpar o casco por fora". Cada batida perdida, ou
 *    remada fora do tempo, é um ERRO (4 marcas). Uma boa sequência (ACERTOS_PERDOA seguidos)
 *    apaga uma marca: o Feitor esquece.
 *  - Antes de tudo, o Feitor toca um compasso de ENSAIO: dá para errar à vontade.
 * Quatro trechos, cada um mais rápido; as frases do Feitor são sorteadas a cada tentativa.
 * Perdeu? Volta do começo do trecho em que estava (não da música toda).
 */

export type Lado = 'e' | 'd';
export interface Nota {
  id: number;
  t: number;
  lado: Lado;
  trecho: number;
  /** o compasso de ensaio: errar não conta */
  ensaio?: boolean;
}

/** Cada letra é meio tempo: e = TUM, d = TA, b = os dois, . = nada. */
export const ENSAIO = 'e...d...e.d.e.d.';
/** Os trechos: cada um mais rápido, com frases de 8 meios-tempos sorteadas do nível dele. */
export const TRECHOS: { bpm: number; niveis: number[] }[] = [
  { bpm: 84, niveis: [0, 1, 0, 1, 1] },
  { bpm: 92, niveis: [1, 1, 2, 1, 2] },
  { bpm: 98, niveis: [1, 2, 2, 3, 2] },
  { bpm: 104, niveis: [2, 3, 2, 3, 3] },
];
/** As frases (8 meios-tempos) de cada nível. */
export const FRASES: string[][] = [
  ['e...d...', 'e...e...', 'd...d...', 'e...b...', 'd...e...', 'e.......'],
  ['e.d.e...', 'e.e.d...', 'd.d.e...', 'e.d.b...', 'd.e.d.e.', 'b...d.e.'],
  ['e.d.e.d.', 'eed.d.e.', 'e.dde.d.', 'ded.b.e.', 'e.e.d.b.', 'd.e.e.d.'],
  ['eded.b..', 'e.ddeed.', 'dde.e.b.', 'eedde.d.', 'e.d.ded.', 'b.eed.d.'],
];
/** O fim de cada trecho: os dois remos juntos e um respiro. */
export const FECHO = 'b.......';
export const ENTRADA = 2.2; // segundos antes da 1ª batida
export const PAUSA = 2.2; // entre os trechos

/** Um sorteio repetível (a mesma semente dá o mesmo tambor: os testes usam isso). */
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

/** Os ritmos de cada trecho (texto de meios-tempos), sorteados: cada tentativa toca outro. */
export function gerarRitmos(semente: number): string[] {
  const r = sorteador(semente);
  return TRECHOS.map((tr) => {
    let antes = '';
    const frases = tr.niveis.map((n) => {
      const opcoes = FRASES[n]!.filter((f) => f !== antes);
      antes = opcoes[Math.floor(r() * opcoes.length)]!;
      return antes;
    });
    return frases.join('') + FECHO;
  });
}

export function gerarNotas(semente: number): Nota[] {
  const out: Nota[] = [];
  let t = ENTRADA;
  gerarRitmos(semente).forEach((tr, k) => {
    const meio = 30 / TRECHOS[k]!.bpm;
    const ritmo = k === 0 ? ENSAIO + tr : tr;
    [...ritmo].forEach((c, i) => {
      const quando = t + i * meio;
      const ensaio = k === 0 && i < ENSAIO.length;
      if (c === 'e' || c === 'b') out.push({ id: out.length, t: quando, lado: 'e', trecho: k, ensaio });
      if (c === 'd' || c === 'b') out.push({ id: out.length, t: quando, lado: 'd', trecho: k, ensaio });
    });
    t += ritmo.length * meio + PAUSA;
  });
  return out;
}

/** As batidas do tempo (uma linha a cada tempo, para a pista ter compasso). */
export function gerarTempos(): number[] {
  const out: number[] = [];
  let t = ENTRADA;
  TRECHOS.forEach((tr, k) => {
    const meio = 30 / tr.bpm;
    const n = (k === 0 ? ENSAIO.length : 0) + FRASES[0]![0]!.length * (tr.niveis.length + 1);
    for (let i = 0; i < n; i += 2) out.push(t + i * meio);
    t += n * meio + PAUSA;
  });
  return out;
}
export const TEMPOS = gerarTempos();

/** Um tambor de exemplo (para os testes). */
export const NOTAS: Nota[] = gerarNotas(1);
/** O começo de cada trecho (para o aviso "ACELERA!"): não depende do sorteio. */
export const INICIO_TRECHO: number[] = (() => {
  const out: number[] = [];
  let t = ENTRADA;
  TRECHOS.forEach((tr, k) => {
    const meio = 30 / tr.bpm;
    const n = (k === 0 ? ENSAIO.length : 0) + FRASES[0]![0]!.length * (tr.niveis.length + 1);
    out.push(t + (k === 0 ? ENSAIO.length * meio : 0));
    t += n * meio + PAUSA;
  });
  return out;
})();
/** Quando acaba o ensaio. */
export const FIM_ENSAIO = INICIO_TRECHO[0]! - 0.2;

export const PERFEITO = 0.07;
export const BOM = 0.2;
export const ERROS = 4;
export const ACERTOS_PERDOA = 6;

export type Nota_ = 'perfeito' | 'bom' | 'errou' | 'atoa';
export type Aviso = Nota_ | 'tum' | 'ta' | 'trecho' | 'remou' | 'perdoou' | 'marca';

export interface Jogo {
  t: number;
  feitas: Record<number, Nota_>;
  /** as marcas de erro (4 = perdeu) */
  erros: number;
  /** acertos seguidos (para apagar uma marca) */
  seguidos: number;
  acertos: number;
  proxBatida: number; // índice da próxima nota que o tambor ainda vai tocar
  /** as batidas desta tentativa */
  notas: Nota[];
  duracao: number;
  avisos: { tipo: Aviso; t: number; lado?: Lado }[];
  fim: 'ganhou' | 'perdeu' | null;
  /** de que trecho esta tentativa começou */
  desde: number;
  /** as marcas por batida perdida e por remada fora do tempo (para dizer o que deu errado) */
  perdidas: number;
  foraTempo: number;
  ultimoErro: 'perdeu' | 'fora' | null;
  /** batidas que já custaram uma marca por remada adiantada (não cobram de novo quando passam) */
  cobradas?: Record<number, true>;
}

/** Em que trecho está o tempo t (o aviso começa um pouco antes). */
export const trechoEm = (t: number) => Math.max(0, INICIO_TRECHO.filter((x) => x - 1.5 <= t).length - 1);
/** Por que perdeu: mais batidas perdidas, ou mais remadas fora do tempo. */
export const causa = (j: Jogo): 'perdeu' | 'fora' => (j.perdidas === j.foraTempo ? (j.ultimoErro ?? 'perdeu') : j.perdidas > j.foraTempo ? 'perdeu' : 'fora');

/** `desde`: o trecho de onde começa (a nova tentativa volta ao começo do trecho em que perdeu). */
export function novoJogo(semente: number = Math.floor(Math.random() * 1e9), desde = 0): Jogo {
  const todas = gerarNotas(semente);
  const notas = todas.filter((n) => n.trecho >= desde);
  const t = desde > 0 ? INICIO_TRECHO[desde]! - ENTRADA : 0;
  return {
    t,
    feitas: {},
    erros: 0,
    seguidos: 0,
    acertos: 0,
    proxBatida: 0,
    notas,
    duracao: todas[todas.length - 1]!.t + 1,
    avisos: [],
    fim: null,
    desde,
    perdidas: 0,
    foraTempo: 0,
    ultimoErro: null,
  };
}

export interface Entrada {
  e: boolean; // apertou a esquerda neste quadro
  d: boolean;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = {
    ...j0,
    t: j0.t + dt,
    feitas: { ...j0.feitas },
    avisos: j0.avisos.filter((a) => j0.t - a.t < 1.5),
  };
  const avisar = (tipo: Aviso, lado?: Lado) => (j.avisos = [...j.avisos, { tipo, t: j.t, lado }]);
  const ensaio = j.t < FIM_ENSAIO;
  const errar = (lado: Lado, por: 'perdeu' | 'fora') => {
    j.seguidos = 0;
    if (ensaio) return;
    j.erros++;
    j.ultimoErro = por;
    if (por === 'perdeu') j.perdidas++;
    else j.foraTempo++;
    avisar('marca', lado);
  };

  // o tambor do Feitor toca cada batida no tempo dela
  const NOTAS = j.notas;
  while (j.proxBatida < NOTAS.length && NOTAS[j.proxBatida]!.t <= j.t) {
    const n = NOTAS[j.proxBatida]!;
    avisar(n.lado === 'e' ? 'tum' : 'ta', n.lado);
    const antes = NOTAS[j.proxBatida - 1];
    if (n.trecho > 0 && (!antes || antes.trecho !== n.trecho)) avisar('trecho');
    j.proxBatida++;
  }

  for (const lado of ['e', 'd'] as Lado[]) {
    if (!ent[lado]) continue;
    avisar('remou', lado);
    const alvo = NOTAS.find((n) => n.lado === lado && !j.feitas[n.id] && Math.abs(n.t - j.t) <= BOM);
    if (!alvo) {
      avisar('atoa', lado);
      errar(lado, 'fora');
      // remou cedo demais numa batida que vem logo: é UM erro só (a batida não cobra de novo quando passar)
      const logo = NOTAS.find((n) => n.lado === lado && !j.feitas[n.id] && n.t > j.t && n.t - j.t <= 0.35);
      if (logo) j.cobradas = { ...j.cobradas, [logo.id]: true };
      continue;
    }
    const nota: Nota_ = Math.abs(alvo.t - j.t) <= PERFEITO ? 'perfeito' : 'bom';
    j.feitas[alvo.id] = nota;
    j.acertos++;
    j.seguidos++;
    if (j.seguidos >= ACERTOS_PERDOA && j.erros > 0) {
      j.erros--;
      j.seguidos = 0;
      avisar('perdoou');
    }
    avisar(nota, lado);
  }

  // as batidas que passaram sem remo
  for (const n of NOTAS) {
    if (n.t > j.t - BOM) break;
    if (j.feitas[n.id]) continue;
    j.feitas[n.id] = 'errou';
    avisar('errou', n.lado);
    if (n.ensaio || j.cobradas?.[n.id]) continue;
    errar(n.lado, 'perdeu');
  }

  if (j.erros >= ERROS) {
    j.erros = ERROS;
    j.fim = 'perdeu';
  } else if (j.t >= j.duracao) j.fim = 'ganhou';
  return j;
}
