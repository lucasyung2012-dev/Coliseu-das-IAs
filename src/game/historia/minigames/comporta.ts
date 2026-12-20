/**
 * A COMPORTA DO TUM (o hipogeu, perto do fim da História Única; novo em 03/12/2026, refeito na rodada 2).
 * O túnel está fechado por uma comporta de água. A comporta sobe numa catraca: cada puxão na ALAVANCA
 * bem no TUM (o coração de pedra gigante que bate lá no fundo) sobe um dente. Puxar fora do TUM, a
 * lingueta escapa da catraca e a comporta desce.
 *  - LEIA A LUZ. Antes de cada TUM, uma luz corre pelas veias da parede até o coração; o TUM é quando
 *    ela CHEGA. Cada batida tem a sua velocidade (o coração não é um relógio): umas correm, outras se
 *    arrastam. Quem só reage quando a luz começa erra; quem acompanha a luz chegando acerta.
 *  - O toque vale um pouquinho antes ou bem em cima da chegada. Logo depois já passou: não conta (mas
 *    também não escapa).
 *  - O ECO: entre um TUM e outro, uma luz falsa corre por uma veia de lado até uma das pedras do eco,
 *    que devolve um "tum" mais fraco. Puxar no eco: a lingueta escapa (perde um coração, a comporta desce).
 *  - O TUM QUE FALTA: às vezes o coração segura a batida. As veias ficam apagadas e o coração cinza.
 *  - O TROPEÇO: às vezes a luz PARA no meio do caminho (o coração treme vermelho) e depois segue.
 *  - Cada TUM que passa sem puxão deixa a água subir um tanto no chão; 4 seguidos e a água passa por
 *    cima (perde um coração). Um puxão certo escoa a água.
 * Quatro partes (um quarto da comporta cada), cada vez mais traiçoeiras. Perdeu, volta para o começo
 * da parte em que estava (a comporta não desce o que já subiu nas partes anteriores).
 * As batidas são sorteadas a cada tentativa (semente opcional para os testes).
 *
 * (Rodada 3, 20/12/2026: o giro próprio, para não ser igual à Manivela e ao Tambor.) A ALAVANCA A TRÊS:
 * a alavanca tem três travas, uma de cada herói. A luz de cada TUM tem a COR de um deles (Cassius
 * laranja, Octavius verde, Helios azul) e só quem é daquela cor consegue puxar. Você escolhe quem vai
 * na alavanca (trocar leva TROCA segundos, e nesse tempo o puxão não sai) e puxa no TUM. Puxou com a
 * pessoa errada: a trava escapa, como no eco. O coração já brilha na cor do próximo TUM logo depois do
 * anterior, e quando a cor muda sempre sobra tempo para trocar (TROCA_FOLGA). A cor fica a mesma por
 * alguns TUM seguidos (o bloco), cada parte com blocos mais curtos.
 */

export const VIDAS = 3;
export const ANTES = 0.18; // o toque vale até este tanto antes do TUM
export const DEPOIS = 0.13; // e até este tanto depois
export const TARDE = 0.4; // puxar logo depois (já passou) não escapa: só não conta
export const ESCAPA = 0.6; // a lingueta escapada não pega
export const PAUSA_FASE = 2.2; // a comporta sobe um quarto (e o TUM dá um tempo)
export const DEIXOU_MAX = 4;
export const PARADA_EM = 0.5; // onde a luz para no tropeço (fração do caminho)
/** quanto leva para outro herói assumir a alavanca */
export const TROCA = 0.25;
/** quando a cor muda, o TUM novo vem pelo menos este tanto depois do anterior (dá tempo de trocar) */
export const TROCA_FOLGA = 0.85;

/** Quem está na alavanca: 0 Cassius, 1 Octavius, 2 Helios. */
export type Quem = 0 | 1 | 2;
export const QUEM_INICIO: Quem = 1;

export interface Fase {
  meta: number;
  enche: [number, number]; // quanto a luz leva para chegar ao coração (s)
  folga: [number, number]; // o descanso entre um TUM e a luz seguinte começar (s)
  eco: number;
  falta: number;
  tropeco: number;
  /** quantos TUM seguidos têm a mesma cor (sorteado entre os dois) */
  bloco: [number, number];
}
export const FASES: Fase[] = [
  { meta: 9, enche: [0.6, 1.1], folga: [0.3, 0.5], eco: 0.3, falta: 0, tropeco: 0, bloco: [3, 4] },
  { meta: 10, enche: [0.5, 1.05], folga: [0.22, 0.42], eco: 0.4, falta: 0.15, tropeco: 0, bloco: [2, 4] },
  { meta: 11, enche: [0.48, 1.1], folga: [0.18, 0.36], eco: 0.4, falta: 0.12, tropeco: 0.2, bloco: [2, 3] },
  { meta: 12, enche: [0.45, 1.1], folga: [0.15, 0.3], eco: 0.45, falta: 0.14, tropeco: 0.24, bloco: [1, 3] },
];

export type TipoBatida = 'tum' | 'eco' | 'falta';
export interface Batida {
  t: number; // quando a luz chega (o TUM, o eco ou a vaga da falta)
  tipo: TipoBatida;
  enche: number; // quanto tempo a luz corre até chegar (contando a parada do tropeço)
  parada: number; // quanto a luz fica parada no meio (tropeço); 0 se não tropeça
  lado: 0 | 1; // eco: qual pedra (0 esquerda, 1 direita)
  usada: boolean; // já puxou nela
  /** de quem é a cor da luz (só quem é dessa cor puxa) */
  quem: Quem;
}
export type Aviso = 'tum' | 'eco' | 'puxou' | 'tarde' | 'escapou' | 'errado' | 'trocou' | 'deixou' | 'enchente' | 'fase' | 'acabou';
export interface Jogo {
  t: number;
  fase: number;
  progresso: number; // dentes certos nesta parte
  batidas: Batida[];
  vidas: number;
  escapouAte: number;
  deixou: number; // TUM seguidos sem puxar (a água no chão)
  pausaAte: number; // entre uma parte e outra
  semente: number;
  /** quem está na alavanca agora, e até quando ainda está chegando nela */
  naAlavanca: Quem;
  trocaAte: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}
function gerador(semente: number) {
  let s = semente >>> 0;
  return () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
}

/**
 * O compasso de uma parte, começando em t0. As 3 primeiras batidas de cada parte são sempre simples,
 * e depois de um truque (falta ou tropeço) vem sempre um TUM simples.
 */
export function gerarBatidas(f: Fase, t0: number, semente: number, quem0: Quem = QUEM_INICIO): Batida[] {
  const r = gerador(semente);
  const entre = ([a, b]: [number, number]) => a + (b - a) * r();
  const out: Batida[] = [];
  const n = f.meta * 3 + 8;
  let t = t0; // quando a luz anterior chegou
  let antesFoiTruque = false;
  let ultEnche = 0;
  let semFalta = 0;
  let semTropeco = 0;
  let quem: Quem = quem0;
  let resta = Math.round(entre(f.bloco)); // TUM que ainda vêm com esta cor
  for (let k = 0; k < n; k++) {
    const simples = k < 3 || antesFoiTruque;
    let tipo: TipoBatida = 'tum';
    let parada = 0;
    // sorteados, mas sem passar muito tempo sem nenhum (cada parte mostra os seus truques)
    if (!simples && (r() < f.falta || (f.falta > 0 && semFalta >= 7))) tipo = 'falta';
    else if (!simples && (r() < f.tropeco || (f.tropeco > 0 && semTropeco >= 7))) parada = 0.3 + 0.15 * r();
    semFalta = tipo === 'falta' ? 0 : semFalta + 1;
    semTropeco = parada > 0 ? 0 : semTropeco + 1;
    // a velocidade de cada luz: sorteada, mas nunca quase igual à anterior (para não virar relógio)
    let enche = entre(f.enche);
    if (k > 0 && Math.abs(enche - ultEnche) < 0.15) enche = (enche < ultEnche && ultEnche - 0.2 >= f.enche[0]) || ultEnche + 0.2 > f.enche[1] ? ultEnche - 0.2 : ultEnche + 0.2;
    enche = Math.max(f.enche[0], Math.min(f.enche[1], enche));
    ultEnche = enche;
    let folga = entre(f.folga);
    // a cor do próximo TUM: acabou o bloco, passa para um dos outros dois (e sobra tempo para trocar)
    let mudou = false;
    if (tipo === 'tum') {
      if (resta <= 0) {
        quem = ((quem + 1 + Math.floor(r() * 2)) % 3) as Quem;
        resta = Math.round(entre(f.bloco));
        mudou = true;
      }
      resta--;
    }
    if (mudou && folga + enche + parada < TROCA_FOLGA) folga = TROCA_FOLGA - enche - parada;
    // o eco: uma luz falsa no descanso, que chega antes de a luz de verdade começar
    if (k >= 2 && tipo !== 'falta' && r() < f.eco && folga + enche > 0.75) {
      const te = t + Math.max(0.32, (folga + enche) * (0.3 + 0.2 * r()));
      if (te < t + folga + enche + parada - 0.35) out.push({ t: te, tipo: 'eco', enche: Math.min(0.55, te - t - 0.08), parada: 0, lado: r() < 0.5 ? 0 : 1, usada: false, quem });
    }
    t = t + folga + enche + parada;
    antesFoiTruque = tipo === 'falta' || parada > 0;
    out.push({ t, tipo, enche: enche + parada, parada, lado: 0, usada: false, quem });
  }
  return out.sort((a, b) => a.t - b.t);
}

export function novoJogo(semente?: number, fase = 0): Jogo {
  const s = (semente ?? Math.floor(Math.random() * 1e9)) >>> 0;
  const [, s2] = rnd(s ^ 0x7f4a7c15);
  return {
    t: 0,
    fase,
    progresso: 0,
    batidas: gerarBatidas(FASES[fase]!, 1.2, s2),
    vidas: VIDAS,
    escapouAte: -1,
    deixou: 0,
    pausaAte: 1.2,
    semente: s2,
    naAlavanca: QUEM_INICIO,
    trocaAte: -1,
    avisos: [],
    fim: null,
  };
}

/** A próxima batida do compasso (TUM ou falta, não o eco) depois de t. */
export function proximaVaga(j: Pick<Jogo, 'batidas'>, t: number): Batida | null {
  return j.batidas.find((b) => b.tipo !== 'eco' && b.t > t) ?? null;
}

/** O próximo TUM ainda por puxar (de quem é a cor que o coração mostra agora). */
export function proximoTum(j: Pick<Jogo, 'batidas' | 't'>): Batida | null {
  return j.batidas.find((b) => b.tipo === 'tum' && !b.usada && b.t + DEPOIS >= j.t) ?? null;
}

/** 0..1: quanto do caminho a luz de uma batida já correu no tempo t. */
export function luzDe(b: Batida, t: number): number {
  const ini = b.t - b.enche;
  if (t <= ini) return 0;
  if (t >= b.t) return 1;
  const anda = b.enche - b.parada;
  const e = t - ini;
  if (e < anda * PARADA_EM) return e / anda;
  if (e < anda * PARADA_EM + b.parada) return PARADA_EM;
  return (e - b.parada) / anda;
}

/**
 * As veias do coração: 0..1 o quanto a luz já correu até o próximo TUM (0 quando o próximo é falta).
 * `treme`: o próximo vai tropeçar (a luz já começou). `parada`: a luz está parada agora. `apagada`: falta.
 */
export function veias(j: Pick<Jogo, 'batidas' | 't'>): { luz: number; treme: boolean; parada: boolean; apagada: boolean } {
  const p = proximaVaga(j, j.t);
  if (!p) return { luz: 0, treme: false, parada: false, apagada: false };
  if (p.tipo === 'falta') return { luz: 0, treme: false, parada: false, apagada: true };
  const luz = luzDe(p, j.t);
  const e = j.t - (p.t - p.enche);
  const anda = p.enche - p.parada;
  const parada = p.parada > 0 && e >= anda * PARADA_EM && e < anda * PARADA_EM + p.parada;
  return { luz, treme: p.parada > 0 && luz > 0, parada, apagada: false };
}

/** A luz falsa do próximo eco (a veia de lado até a pedra): 0..1 e de que lado. */
export function veiaEco(j: Pick<Jogo, 'batidas' | 't'>): { luz: number; lado: 0 | 1 } {
  const e = j.batidas.find((b) => b.tipo === 'eco' && b.t > j.t);
  if (!e) return { luz: 0, lado: 0 };
  return { luz: luzDe(e, j.t), lado: e.lado };
}

/** Quanto da comporta já subiu (0..1). */
export const altura = (j: Pick<Jogo, 'fase' | 'progresso'>) => Math.min(1, (j.fase + j.progresso / FASES[Math.min(j.fase, FASES.length - 1)]!.meta) / FASES.length);

export function passo(j0: Jogo, puxar: boolean, dt: number, trocar: Quem | null = null): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const perderVida = () => {
    j.vidas--;
    if (j.vidas <= 0) {
      j.fim = 'perdeu';
      avisar('acabou');
    }
  };
  // trocar quem está na alavanca (vale até na pausa entre as partes)
  if (trocar !== null && trocar !== j.naAlavanca) {
    j.naAlavanca = trocar;
    j.trocaAte = j.t + TROCA;
    avisar('trocou');
  }
  if (j.t < j.pausaAte) return j;
  for (const b of j.batidas) {
    if (b.t > j.t) break;
    if (b.t > j0.t) {
      if (b.tipo === 'tum') avisar('tum');
      if (b.tipo === 'eco') avisar('eco');
    }
    // deixou passar um TUM: a água sobe
    if (b.tipo === 'tum' && !b.usada && b.t + DEPOIS < j.t && b.t + DEPOIS >= j0.t) {
      j.deixou++;
      avisar('deixou');
      if (j.deixou >= DEIXOU_MAX) {
        j.deixou = 0;
        avisar('enchente');
        perderVida();
        if (j.fim) return j;
      }
    }
  }
  // quem ainda está chegando na alavanca não puxa (e não erra)
  if (puxar && j.t >= j.escapouAte && j.t >= j.trocaAte) {
    const alvo = j.batidas.find((b) => b.tipo === 'tum' && !b.usada && j.t >= b.t - ANTES && j.t <= b.t + DEPOIS);
    if (alvo && alvo.quem !== j.naAlavanca) {
      // a cor era de outro: a trava dele não deixa, e a lingueta escapa
      j.batidas = j.batidas.map((b) => (b === alvo ? { ...b, usada: true } : b));
      j.escapouAte = j.t + ESCAPA;
      j.progresso = Math.max(0, j.progresso - 2);
      avisar('errado');
      perderVida();
    } else if (alvo) {
      j.batidas = j.batidas.map((b) => (b === alvo ? { ...b, usada: true } : b));
      j.progresso++;
      j.deixou = 0;
      avisar('puxou');
      const f = FASES[j.fase]!;
      if (j.progresso >= f.meta) {
        if (j.fase >= FASES.length - 1) {
          j.fim = 'ganhou';
          avisar('acabou');
          return j;
        }
        j.fase++;
        j.progresso = 0;
        j.pausaAte = j.t + PAUSA_FASE;
        const [, s] = rnd(j.semente + j.fase);
        j.semente = s;
        j.batidas = gerarBatidas(FASES[j.fase]!, j.pausaAte - 0.6, s, j.naAlavanca);
        avisar('fase');
      }
    } else if (j.batidas.some((b) => b.tipo === 'tum' && j.t > b.t && j.t <= b.t + TARDE)) {
      avisar('tarde'); // atrasado: a lingueta não pega, mas também não escapa
    } else {
      j.escapouAte = j.t + ESCAPA;
      j.progresso = Math.max(0, j.progresso - 2);
      avisar('escapou');
      perderVida();
    }
  }
  return j;
}
