/**
 * O RELEVO DE ROMA EM 3D (teste, 04/12/2026): a altura do chão em cada ponto e onde a câmera vira para a
 * diagonal. No teste, só o morro do Observatório, em DEGRAUS com paredes de rocha (como no desenho que o
 * Lucas aprovou): do Fórum lá embaixo até o Observatório lá em cima. A caminhada continua a mesma (o mapa do
 * jogo é plano); o morro é só o que se vê, e o gladiador sobe junto.
 */

import { BLOCOS } from '@/game/roma/blocos';
import { costa, noRio } from '@/game/roma/geografia';
import { alturaDosMorros } from '@/game/roma/morros';
import { NIVEL_DE_CADA_BAIRRO, RELEVO_DOS_BAIRROS } from '@/game/roma/patamares';
import { romaNova } from '@/game/roma/criarRoma';
import { ALTURA, LARGURA, RUA, baseDe } from '@/game/roma/romaNova';

const suave = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * O MORRO DO OBSERVATÓRIO (refeito em 05/12/2026, o Lucas: "ele tá meio que em blocos... você não sobe numa
 * rampa, você teleporta pra cima"). Agora é como no mapa: lá em cima, um platô inteiro (os jardins e o
 * Observatório); a frente do morro é rocha (ninguém passa); e o único caminho é a ESCADARIA de pedra do lado
 * oeste (x 67 a 70), que sobe do Campo de Marte devagar, como uma rampa de verdade.
 */
// (mapa novo: o Observatório foi para o nordeste; as medidas de antes andam junto com o bairro)
const [OX, OY] = BLOCOS.find((b) => b.id === 'observatorio')!.d;
export const MORRO = { x0: 67 + OX, x1: 130 + OX };
/** A altura do platô lá em cima (o ponto mais alto de Roma). */
export const ALTURA_DO_MORRO = 9;
/** A escadaria: as colunas dela e onde começa (embaixo) e termina (em cima). */
export const ESCADARIA = { x0: 58.8 + OX, x1: 71.5 + OX, baixo: 47.6 + OY, cima: 38.4 + OY };
/** A frente de rocha do morro: de onde começa (embaixo) até a beirada do platô. */
export const ENCOSTA = { baixo: 44 + OY, cima: 38.5 + OY };

const entre = (v: number) => Math.max(0, Math.min(1, v));

/** Só o morro do Observatório (de 0 lá embaixo até ALTURA_DO_MORRO no platô), sem o relevo da cidade. */
export function alturaDoMorro(x: number, y: number): number {
  if (y > ENCOSTA.baixo || x < ESCADARIA.x0 || x > MORRO.x1) return 0;
  if (x <= ESCADARIA.x1) return ALTURA_DO_MORRO * entre((ESCADARIA.baixo - y) / (ESCADARIA.baixo - ESCADARIA.cima));
  return ALTURA_DO_MORRO * entre((ENCOSTA.baixo - y) / (ENCOSTA.baixo - ENCOSTA.cima));
}

/**
 * O RELEVO DA CIDADE INTEIRA (05/12/2026; refeito em 14/12/2026, "relevo na cidade toda"). Antes cada bairro
 * era um bloco plano numa altura só, e entre eles o chão ia subindo devagar. Agora:
 * 1. cada bairro tem a sua altura e os seus PATAMARES por dentro (src/game/roma/patamares.ts): o Palatino lá
 *    em cima, a Baixada descendo para o Fórum, o Fórum no vale, a beira do rio embaixo...
 * 2. cada PRÉDIO fica num patamar plano só dele (o prédio, a calçada da frente e a faixa de trás), na altura
 *    do lugar. Prédios colados uns nos outros dividem o mesmo patamar. As fontes, as piscinas, os lagos e as
 *    escadas que descem para o porão também ficam no plano (água torta não existe).
 * 3. as subidas ficam nas RUAS: o chão entre um patamar e outro vira rampa, e onde sobe muito (mais de 0.34
 *    por quadradinho) vira degraus de pedra (ladeira3d.ts). Nunca sobe mais de 0.7 de um quadradinho para o
 *    outro. Na beira de um patamar, o chão da rua pode ficar até um degrau (0.35) mais alto ou mais baixo: ali
 *    aparece a pedra do pódio (o muro de arrimo em volta do patamar, desenhado junto com o chão).
 * A caminhada continua a mesma (o mapa do jogo é plano): é o que se vê, e o gladiador sobe e desce junto.
 */
export const NIVEL_DOS_BAIRROS: Record<string, number> = {
  ...NIVEL_DE_CADA_BAIRRO,
  // os nomes de antes (os blocos do mapa de antes)
  campo: NIVEL_DE_CADA_BAIRRO['campo-de-marte']!,
  leste: NIVEL_DE_CADA_BAIRRO.coliseu!,
  trastevere: NIVEL_DE_CADA_BAIRRO['margem-velha']!,
  porto: NIVEL_DE_CADA_BAIRRO.cais!,
};

/** O quanto o chão pode subir de um quadradinho para o outro (o teste deixa até 0.75). */
export const SUBIDA_MAXIMA = 0.7;
/** O quanto a rua pode ficar acima ou abaixo da beira de um patamar (um degrau: a pedra do pódio aparece). */
export const DEGRAU_DO_PATAMAR = 0.35;
/** Entre dois quadradinhos onde ninguém pisa (o mato, um muro, outro muro): o barranco pode ser mais alto. */
const BARRANCO = 1.5;
/** O quanto cada lugar puxa para a altura do patamar dele: bem forte (o chão fica plano no patamar e a subida
 * fica toda na passagem de um patamar para o outro, curta, com degraus). */
const PUXA = 1.2;

const RAMPA = new Set<number>([RUA.LADEIRA, RUA.ESCADA_MONTE, RUA.DEGRAU_TUFO, RUA.DEGRAU]);
const AGUA_PARADA = new Set<number>([RUA.FONTE, RUA.PISCINA, RUA.LAGO]);
/** Onde o teste do relevo confere a subida (o chão de andar, e o prédio, que é chão também). */
const andavel = (t: number) => t !== RUA.FORA && t !== RUA.MURO && t !== RUA.RIO;

interface Relevo {
  /** A altura de cada quadradinho (no meio dele). */
  v: Float32Array;
  /** A altura "lisa" (o patamar vira a altura da rua do lado): para o chão fora dos patamares. */
  liso: Float32Array;
  /** De qual patamar é cada quadradinho (-1 = de nenhum: rua, campo, rio). */
  dono: Int32Array;
  /** A altura de cada patamar. */
  nivel: number[];
  /** O alvo de cada quadradinho (a altura do bairro e dos patamares). */
  alvo: Float32Array;
  /** O patamar de cada prédio (pelo id). */
  predio: Map<string, number>;
  /** Onde não deu para subir sem passar do máximo (os testes conferem que não tem nenhum). */
  conflitos: { x: number; y: number; quanto: number }[];
}

let relevo: Relevo | null = null;

/** O alvo do chão: a altura de cada bairro e dos patamares dele (o que não é de bairro nenhum pega o mais perto). */
function montarAlvo(W: number, H: number): { alvo: Float32Array; fixo: Uint8Array } {
  const alvo = new Float32Array(W * H).fill(NaN);
  const fixo = new Uint8Array(W * H);
  const pinta = (x0: number, y0: number, x1: number, y1: number, nivel: number, cantos: [number, number, number, number] | undefined, ondula: number, plano: boolean) => {
    for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++)
      for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
        let h = nivel;
        if (cantos) {
          const tx = x1 > x0 ? (x - x0) / (x1 - x0) : 0;
          const ty = y1 > y0 ? (y - y0) / (y1 - y0) : 0;
          h = (cantos[0] * (1 - tx) + cantos[1] * tx) * (1 - ty) + (cantos[2] * (1 - tx) + cantos[3] * tx) * ty;
        }
        if (ondula) h += ondula * Math.sin(x * 0.33 + 0.7) * Math.cos(y * 0.29 - 0.4);
        const k = y * W + x;
        alvo[k] = h;
        fixo[k] = plano ? 1 : 0;
      }
  };
  for (const b of RELEVO_DOS_BAIRROS) {
    const [x0, y0, x1, y1] = b.ret;
    pinta(x0, y0, x1, y1, b.nivel, b.cantos, b.ondula ?? 0, false);
    for (const p of b.patamares ?? []) pinta(p.x0, p.y0, p.x1, p.y1, p.nivel ?? b.nivel, p.cantos, p.plano ? 0 : b.ondula ?? 0, !!p.plano);
  }
  // o rio, a praia e o mar: na altura da água (e fixos). A praia só do lado de Óstia (no leste, a linha da
  // praia passa embaixo das Termas: lá é o campo, não o mar)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (noRio(x, y) || (y >= costa(x) - 12 && (x < 70 || Number.isNaN(alvo[y * W + x]!)))) {
        alvo[y * W + x] = 0;
        fixo[y * W + x] = 1;
      }
  // o resto pega a altura do mais perto
  const fila: number[] = [];
  for (let k = 0; k < W * H; k++) if (!Number.isNaN(alvo[k]!)) fila.push(k);
  for (let i = 0; i < fila.length; i++) {
    const k = fila[i]!;
    const x = k % W;
    const y = (k / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (!Number.isNaN(alvo[j]!)) continue;
      alvo[j] = alvo[k]!;
      fila.push(j);
    }
  }
  return { alvo, fixo };
}

function montarRelevo(): Relevo {
  const W = LARGURA;
  const H = ALTURA;
  const ro = romaNova();
  const rua = ro.grades.rua;
  const { alvo, fixo } = montarAlvo(W, H);

  // 1. os patamares: cada prédio (com a calçada da frente e a faixa de trás), a água parada e as escadas do porão
  const marca = new Uint8Array(W * H);
  const podeMarcar = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    const t = rua[y * W + x]!;
    return t !== RUA.RIO && t !== RUA.FORA && !RAMPA.has(t);
  };
  for (const p of ro.predios) {
    for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) if (x >= 0 && y >= 0 && x < W && y < H) marca[y * W + x] = 1;
    for (const y of [p.y - 1, baseDe(p), baseDe(p) + 1]) for (let x = p.x; x < p.x + p.w; x++) if (podeMarcar(x, y)) marca[y * W + x] = 1;
  }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const t = rua[y * W + x]!;
      if (!AGUA_PARADA.has(t) && t !== RUA.ESCADARIA) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx === 0 && dy === 0) || podeMarcar(x + dx, y + dy)) marca[(y + dy) * W + x + dx] = 1;
    }
  // os pedaços que se encostam viram um patamar só, na altura média do alvo deles
  const dono = new Int32Array(W * H).fill(-1);
  const nivel: number[] = [];
  for (let k0 = 0; k0 < W * H; k0++) {
    if (!marca[k0] || dono[k0]! >= 0) continue;
    const id = nivel.length;
    const pilha = [k0];
    dono[k0] = id;
    const lista: number[] = [];
    let soma = 0;
    let fixoSoma = 0;
    let fixos = 0;
    while (pilha.length) {
      const k = pilha.pop()!;
      lista.push(k);
      soma += alvo[k]!;
      if (fixo[k]) {
        fixoSoma += alvo[k]!;
        fixos++;
      }
      const x = k % W;
      const y = (k / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (marca[j] && dono[j]! < 0) {
          dono[j] = id;
          pilha.push(j);
        }
      }
    }
    // um patamar que pisa num chão fixo (a praça, o pé do morro, a beira do mar) fica na altura dele
    const media = fixos ? fixoSoma / fixos : soma / lista.length;
    nivel.push(Math.round(media * 20) / 20);
  }
  const predio = new Map<string, number>();
  for (const p of ro.predios) {
    const k = Math.min(H - 1, Math.max(0, p.y)) * W + Math.min(W - 1, Math.max(0, p.x));
    if (dono[k]! >= 0) predio.set(p.id, nivel[dono[k]!]!);
  }

  // 2. os limites: quanto cada quadradinho pode subir ou descer em relação a tudo o que é fixo (os patamares,
  // as praças, o rio). Cada passo de um quadradinho para o outro sobe no máximo SUBIDA_MAXIMA; da beira de um
  // patamar para a rua do lado, no máximo DEGRAU_DO_PATAMAR.
  const preso = new Uint8Array(W * H);
  const v = new Float32Array(W * H);
  for (let k = 0; k < W * H; k++) {
    if (dono[k]! >= 0) {
      preso[k] = 1;
      v[k] = nivel[dono[k]!]!;
    } else if (fixo[k]) {
      preso[k] = 1;
      v[k] = alvo[k]!;
    }
  }
  // o quanto pode subir de cada quadradinho para o da direita (pD) e para o de baixo (pB)
  const passo = (a: number, b: number) => {
    const da = dono[a]!;
    const db = dono[b]!;
    if (da >= 0 && da === db) return 0;
    if ((da >= 0) !== (db >= 0) && andavel(rua[da >= 0 ? b : a]!)) return DEGRAU_DO_PATAMAR;
    // entre dois quadradinhos onde ninguém pisa (o mato, o muro), o chão pode cair mais: o barranco
    if (!andavel(rua[a]!) && !andavel(rua[b]!)) return BARRANCO;
    return SUBIDA_MAXIMA;
  };
  const pD = new Float32Array(W * H).fill(1e6);
  const pB = new Float32Array(W * H).fill(1e6);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (x < W - 1) pD[k] = passo(k, k + 1);
      if (y < H - 1) pB[k] = passo(k, k + W);
    }
  const baixo = new Float32Array(W * H);
  const alto = new Float32Array(W * H);
  for (let k = 0; k < W * H; k++) {
    baixo[k] = preso[k] ? v[k]! : -1e6;
    alto[k] = preso[k] ? v[k]! : 1e6;
  }
  // de ida (de cima para baixo, da esquerda para a direita) e de volta, até parar de mudar
  for (let volta = 0; volta < 60; volta++) {
    let mudou = false;
    for (let k = 0; k < W * H; k++) {
      if (preso[k]) continue;
      let lb = baixo[k]!;
      let ua = alto[k]!;
      if (k % W > 0) {
        lb = Math.max(lb, baixo[k - 1]! - pD[k - 1]!);
        ua = Math.min(ua, alto[k - 1]! + pD[k - 1]!);
      }
      if (k >= W) {
        lb = Math.max(lb, baixo[k - W]! - pB[k - W]!);
        ua = Math.min(ua, alto[k - W]! + pB[k - W]!);
      }
      if (lb > baixo[k]! + 1e-5 || ua < alto[k]! - 1e-5) mudou = true;
      baixo[k] = lb;
      alto[k] = ua;
    }
    for (let k = W * H - 1; k >= 0; k--) {
      if (preso[k]) continue;
      let lb = baixo[k]!;
      let ua = alto[k]!;
      if (k % W < W - 1) {
        lb = Math.max(lb, baixo[k + 1]! - pD[k]!);
        ua = Math.min(ua, alto[k + 1]! + pD[k]!);
      }
      if (k < W * (H - 1)) {
        lb = Math.max(lb, baixo[k + W]! - pB[k]!);
        ua = Math.min(ua, alto[k + W]! + pB[k]!);
      }
      if (lb > baixo[k]! + 1e-5 || ua < alto[k]! - 1e-5) mudou = true;
      baixo[k] = lb;
      alto[k] = ua;
    }
    if (!mudou) break;
  }
  // onde os limites se cruzam (dois fixos perto demais um do outro), anota
  const conflitos: Relevo['conflitos'] = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (!preso[k] && baixo[k]! > alto[k]! + 1e-4) conflitos.push({ x, y, quanto: baixo[k]! - alto[k]! });
      if (!preso[k]) continue;
      for (const [j, w] of [[k + 1, x < W - 1 ? pD[k]! : -1], [k + W, y < H - 1 ? pB[k]! : -1]] as const)
        if (w >= 0 && preso[j] && Math.abs(v[k]! - v[j]!) > w + 1e-4 && (andavel(rua[k]!) || andavel(rua[j]!))) conflitos.push({ x, y, quanto: Math.abs(v[k]! - v[j]!) - w });
    }

  // 3. o chão solto (as ruas, o campo): liso, puxado para a altura do patamar dele, sempre dentro dos limites
  for (let k = 0; k < W * H; k++) if (!preso[k]) v[k] = Math.max(Math.min(baixo[k]!, alto[k]!), Math.min(alto[k]!, alvo[k]!));
  for (let volta = 0; volta < 90; volta++)
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const k = y * W + x;
        if (preso[k]) continue;
        const soma = v[y * W + Math.max(0, x - 1)]! + v[y * W + Math.min(W - 1, x + 1)]! + v[Math.max(0, y - 1) * W + x]! + v[Math.min(H - 1, y + 1) * W + x]!;
        const n = (soma + PUXA * alvo[k]!) / (4 + PUXA);
        v[k] = Math.max(Math.min(baixo[k]!, alto[k]!), Math.min(alto[k]!, n));
      }
  // e a conferência final: nenhum passo entre dois quadradinhos passa do máximo (onde passa, os dois chegam
  // mais perto um do outro; o fixo não sai do lugar)
  const acerta = (k: number, j: number, w: number) => {
    const d = v[j]! - v[k]!;
    if (d <= w && d >= -w) return 0;
    if (preso[k] && preso[j]) return 0;
    const sobra = Math.abs(d) - w;
    const s = d > 0 ? 1 : -1;
    if (preso[k]) v[j] = v[j]! - s * sobra;
    else if (preso[j]) v[k] = v[k]! + s * sobra;
    else {
      v[k] = v[k]! + (s * sobra) / 2;
      v[j] = v[j]! - (s * sobra) / 2;
    }
    return sobra;
  };
  for (let volta = 0; volta < 80; volta++) {
    let pior = 0;
    for (let k = 0; k < W * H; k++) {
      if (k % W < W - 1) pior = Math.max(pior, acerta(k, k + 1, pD[k]!));
      if (k < W * (H - 1)) pior = Math.max(pior, acerta(k, k + W, pB[k]!));
    }
    if (pior < 1e-4) break;
  }

  // 4. o chão liso: no patamar, a altura da rua do lado (assim a rua não sobe junto até a beira: o patamar
  // fica com a beirada de pedra)
  const liso = new Float32Array(v);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (dono[k]! < 0) continue;
      let s = 0;
      let n = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (dono[j]! >= 0) continue;
        s += v[j]!;
        n++;
      }
      if (n) liso[k] = s / n;
    }
  return { v, liso, dono, nivel, alvo, predio, conflitos };
}

const pronto = () => (relevo ??= montarRelevo());

/** O chão liso num ponto (sem a beirada dos patamares), suave entre os quadradinhos. */
export function alturaLisa(x: number, y: number): number {
  const r = pronto();
  const W = LARGURA;
  const fx = Math.max(0, Math.min(W - 1.001, x - 0.5));
  const fy = Math.max(0, Math.min(ALTURA - 1.001, y - 0.5));
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const l = r.liso;
  const k = y0 * W + x0;
  return (l[k]! * (1 - tx) + l[k + 1]! * tx) * (1 - ty) + (l[k + W]! * (1 - tx) + l[k + W + 1]! * tx) * ty;
}

/** A altura do patamar de um quadradinho (ou NaN, se ele não é de patamar nenhum). */
export function nivelDoPatamar(xi: number, yi: number): number {
  if (xi < 0 || yi < 0 || xi >= LARGURA || yi >= ALTURA) return NaN;
  const r = pronto();
  const d = r.dono[yi * LARGURA + xi]!;
  return d < 0 ? NaN : r.nivel[d]!;
}

/** O número do patamar de um quadradinho (-1 = nenhum). */
export function patamarDe(xi: number, yi: number): number {
  if (xi < 0 || yi < 0 || xi >= LARGURA || yi >= ALTURA) return -1;
  return pronto().dono[yi * LARGURA + xi]!;
}

/** A altura do patamar de cada prédio (pelo id). */
export const patamarDoPredio = (id: string) => pronto().predio.get(id);

/** Onde o relevo não coube (dois lugares fixos perto demais): os testes conferem que é nenhum. */
export const conflitosDoRelevo = () => pronto().conflitos;

/** O alvo (a altura que o bairro pediu) num quadradinho. */
export const alvoDoRelevo = (xi: number, yi: number) => pronto().alvo[Math.max(0, Math.min(ALTURA - 1, yi)) * LARGURA + Math.max(0, Math.min(LARGURA - 1, xi))]!;

/** A altura da cidade (sem o morro) num ponto: plana no patamar, lisa no resto. */
export function alturaDaCidade(x: number, y: number): number {
  const p = nivelDoPatamar(Math.floor(x), Math.floor(y));
  return Number.isNaN(p) ? alturaLisa(x, y) : p;
}

/** A altura da cidade num ponto, vista de dentro de um quadradinho (na beira de um patamar, cada lado tem a sua). */
export function alturaDaCidadeNaCelula(x: number, y: number, xi: number, yi: number): number {
  const p = nivelDoPatamar(xi, yi);
  return Number.isNaN(p) ? alturaLisa(x, y) : p;
}

/** A altura do pé do morro (o morro em 3D é montado a partir dela). */
export const BASE_DO_MORRO = () => alturaDaCidade((ESCADARIA.x0 + MORRO.x1) / 2, ENCOSTA.baixo);

export function alturaDoChao(x: number, y: number): number {
  return alturaDaCidade(x, y) + alturaDoMorro(x, y) + alturaDosMorros(x, y);
}

/** A altura do chão num ponto, vista de dentro do quadradinho (xi, yi): na beira de um patamar, o lado do
 * patamar fica na altura dele e o lado da rua na altura da rua (entre os dois, a pedra do pódio). */
export function alturaDoChaoNaCelula(x: number, y: number, xi: number, yi: number): number {
  return alturaDaCidadeNaCelula(x, y, xi, yi) + alturaDoMorro(x, y) + alturaDosMorros(x, y);
}

/**
 * OS LUGARES ONDE A CÂMERA PODE FAZER A CURVA (o Lucas, 05/12/2026: "quando você tá nesses lugares que dá
 * pra ficar na curva, senão fica de frente"). Cada um tem o lado preferido: -1 = a câmera fica a oeste
 * (mostra o leste), 1 = a leste (mostra o oeste). Óstia e o rio entram aqui quando o mapa novo chegar.
 */
export interface ZonaDaCurva {
  id: string;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  lado: -1 | 1;
  /** A câmera vai mais para longe aqui (para caber uma coisa alta, como o farol). */
  longe?: number;
  /** A câmera olha mais para cima aqui (o gladiador fica mais embaixo na tela e o alto aparece). */
  olhaAlto?: number;
  /** A câmera vira para um lado fixo (em radianos; Math.PI = olhando para o sul, para o mar). */
  giro?: number;
  /** 14/12/2026: a inclinação da câmera aqui (em radianos; sem isso, a da diagonal). Mais alta = olha mais de cima. */
  elev?: number;
  /** 14/12/2026: um pedaço da zona (ao norte da linha y, entre x0 e x1) onde a câmera sobe até `elev` (o brejo
   * atrás dos arcos do aqueduto: de cima, ela vê por cima dos arcos e o brejo aparece inteiro). */
  sobeAoNorte?: { x0: number; x1: number; y: number; elev: number };
}
/** Uma zona medida no mapa de antes, levada junto com o bairro dela. */
const zona = (id: string, bloco: string, x0: number, x1: number, y0: number, y1: number, lado: -1 | 1): ZonaDaCurva => {
  const [dx, dy] = BLOCOS.find((b) => b.id === bloco)!.d;
  return { id, x0: x0 + dx, x1: x1 + dx, y0: y0 + dy, y1: y1 + dy, lado };
};
export const ZONAS_DA_CURVA: ZonaDaCurva[] = [
  // O AQUEDUTO (14/12/2026, caça aos bugs: "a câmera entra embaixo dos telhados"): a rua é uma faixa fina entre
  // os prédios do aqueduto e os telhados altos da Baixada, logo embaixo. A curva baixa da Baixada deitava a
  // câmera dentro desses telhados; aqui ela fica de frente e bem mais de cima, e a rua aparece inteira.
  // No brejo atrás dos arcos (14/12, "o brejo não se lê"), a câmera sobe quase até em cima: vê por cima dos
  // arcos e o brejo (a bica, a lavadeira, a mula, os juncos) aparece inteiro, sem os arcos na frente.
  { id: 'aqueduto', x0: 186, x1: 258, y0: 58, y1: 68, lado: 1, giro: 0, elev: (56 * Math.PI) / 180, sobeAoNorte: { x0: 233, x1: 258, y: 64, elev: (74 * Math.PI) / 180 } },
  zona('morro-observatorio', 'observatorio', 67, 130, 0, 44, -1),
  // o Palatino (o morro dos palácios), o Coliseu e o Circo Máximo: lugares grandes, que pedem a curva
  zona('palatino', 'sul', 96, 128, 89, 110, 1),
  zona('coliseu', 'leste', 160, 198, 70, 100, -1),
  zona('circo', 'sul', 70, 156, 112, 138, 1),
  zona('baixada', 'baixada', 128, 198, 2, 53, 1),
  // a beira do Tibre: a câmera vai para o leste e mostra o rio, a ilha e a Margem Velha do outro lado
  { id: 'beira-do-tibre', x0: 30, x1: 114, y0: 108, y1: 180, lado: 1 },
  // o farol de Óstia: a câmera deita e vai para o lado, para a torre aparecer inteira
  // (20/12/2026, o Lucas: "na praia a câmera sempre buga") o farol fica DENTRO de Óstia: sem o giro do mar, na
  // beirada sul da praia a câmera dava meia-volta (do lado da terra para o lado do mar) a cada passo. Agora ela
  // continua do lado da terra, olhando para o mar, e só se afasta um pouco perto da torre (olhando muito para
  // cima, como antes, o gladiador saía da tela por baixo).
  { id: 'farol', x0: 6, x1: 20, y0: 214, y1: 228, lado: 1, longe: 12, olhaAlto: 1, giro: Math.PI },
  // ÓSTIA VIRADA PARA O MAR (06/12/2026, combinado com o Lucas): na cidade de Óstia, na praia e no porto a
  // câmera fica do lado da terra e olha para o sul: o mar, a praia, o porto e o farol ficam na frente
  // (20/12) até a beirada do mapa (a oeste e ao sul não tem mais nada): antes a beirada oeste da praia (x 1 a 6)
  // ficava no "meio do caminho" e a câmera virava de lado ali; e a virada do norte termina antes da areia (y 192)
  { id: 'ostia-mar', x0: -10, x1: 46, y0: 188, y1: 245, lado: 1, giro: Math.PI },
];

/** A inclinação da câmera numa zona, nesse lugar (a da zona, ou a do pedaço onde ela sobe); sem nenhuma, undefined. */
export function elevDaZona(z: ZonaDaCurva, x: number, y: number): number | undefined {
  const s = z.sobeAoNorte;
  if (!s || z.elev === undefined) return z.elev;
  const t = suave(s.y + 2, s.y - 1, y) * suave(s.x0 - 2, s.x0 + 1, x) * suave(s.x1 + 2, s.x1 - 1, x);
  return z.elev + (s.elev - z.elev) * t;
}

const pesoNaZona = (z: ZonaDaCurva, x: number, y: number) => suave(z.y1 + 3, z.y1 - 4, y) * suave(z.y0 - 4, z.y0 + 3, y) * suave(z.x0 - 4, z.x0 + 4, x) * suave(z.x1 + 4, z.x1 - 4, x);

/**
 * A zona aqui (ou nenhuma) e o quanto já se está dentro dela (0 a 1, suave na beirada). `pesoGiro`: o quanto vale
 * o giro fixo dela; quando ela fica dentro de outra com o MESMO giro (o farol dentro de Óstia), é o maior dos dois
 * (entrando no farol, a câmera não volta para a frente no meio do caminho).
 */
export function zonaDaCurva(x: number, y: number): { zona: ZonaDaCurva; peso: number; pesoGiro: number } | null {
  for (let i = 0; i < ZONAS_DA_CURVA.length; i++) {
    const z = ZONAS_DA_CURVA[i]!;
    const peso = pesoNaZona(z, x, y);
    if (peso <= 0) continue;
    let pesoGiro = peso;
    if (z.giro !== undefined)
      for (const f of ZONAS_DA_CURVA.slice(i + 1)) if (f.giro === z.giro) pesoGiro = Math.max(pesoGiro, pesoNaZona(f, x, y));
    return { zona: z, peso, pesoGiro };
  }
  return null;
}

/** O quanto a câmera pode girar aqui (0 = de frente, 1 = curva inteira). */
export function quantoDiagonal(x: number, y: number): number {
  return zonaDaCurva(x, y)?.peso ?? 0;
}

/** Onde aparece o botão do mirante (o terraço do Observatório, lá no alto). */
export const ZONA_DO_MIRANTE = { x0: 71 + OX, x1: 128 + OX, y0: 0, y1: 37 + OY };
export const noMirante = (x: number, y: number) => x >= ZONA_DO_MIRANTE.x0 && x <= ZONA_DO_MIRANTE.x1 && y >= ZONA_DO_MIRANTE.y0 && y <= ZONA_DO_MIRANTE.y1;
