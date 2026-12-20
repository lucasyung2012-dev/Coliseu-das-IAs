/**
 * O XADREZ DA MESA (20/12/2026, o Lucas: "tem um negócio de xadrez na mesa. Poder jogar xadrez"). O tabuleiro
 * que fica em cima da mesa da sala de algumas casas abre um jogo de verdade contra o dono da casa.
 *
 * O XADREZ DE VERDADE (20/12/2026, o Lucas: "ele conseguiu capturar meu rei, isso no xadrez é proibido... e
 * porque não tem roque"). Agora valem todas as regras:
 * - ninguém pode deixar o próprio rei em xeque (o lance que deixa não existe); o rei nunca é comido;
 * - xeque, xeque-mate (fim) e afogamento (empate);
 * - roque curto e longo (rei e torre sem mexer, casas livres, o rei não está em xeque e não passa por casa
 *   atacada), en passant e promoção (dama, torre, bispo ou cavalo, você escolhe);
 * - empate por material insuficiente, pela regra dos 50 lances e por repetição tripla.
 *
 * O computador tem 3 níveis (APRENDIZ, GLADIADOR e MESTRE; veja NIVEIS e lanceDoComputador).
 *
 * Aqui fica só a conta (sem desenho), para dar para testar (tests/xadrez.test.ts). As coordenadas de fora são
 * [x, y]: x = 0 é a coluna "a", y = 0 é a fileira 8 (o lado do preto) e y = 7 é a fileira 1 (o do branco).
 */

export type Cor = 'branco' | 'preto';
export type TipoPeca = 'rei' | 'rainha' | 'torre' | 'bispo' | 'cavalo' | 'peao';
export interface Peca {
  tipo: TipoPeca;
  cor: Cor;
}
/** O tabuleiro: 64 casas, linha por linha, de cima (y = 0, o lado do preto) para baixo (y = 7, o do branco). */
export type Tabuleiro = (Peca | null)[];
export interface Lance {
  de: [number, number];
  para: [number, number];
  /** Só na promoção: a peça que o peão vira (sem dizer, vira rainha). */
  promo?: TipoPeca;
}
export type MotivoFim = 'mate' | 'afogamento' | 'material' | 'cinquenta' | 'repeticao';
export interface Partida {
  t: Tabuleiro;
  vez: Cor;
  /** Quem ainda pode rocar, como no FEN: K e Q (branco curto e longo), k e q (preto); '-' ninguém. */
  roque: string;
  /** A casa do en passant (a que o peão pulou), ou null. */
  ep: [number, number] | null;
  /** Meios-lances desde a última captura ou lance de peão (regra dos 50 lances: 100). */
  meio: number;
  /** O número do lance (começa em 1 e sobe depois do lance do preto). */
  numero: number;
  /** As marcas das posições da partida (para a repetição tripla). */
  chaves: number[];
  /** As peças comidas de cada cor (para mostrar do lado do tabuleiro). */
  comidas: Peca[];
  /** O rei de quem joga agora está em xeque. */
  xeque: boolean;
  /** Por que a partida acabou (null: ainda não acabou). */
  fim: MotivoFim | null;
  /** Quem ganhou (só no xeque-mate; nos empates fica null). */
  vencedor: Cor | null;
}

export const VALOR: Record<TipoPeca, number> = { peao: 1, cavalo: 3, bispo: 3, torre: 5, rainha: 9, rei: 0 };

export const dentro = (x: number, y: number) => x >= 0 && y >= 0 && x < 8 && y < 8;
export const casa = (t: Tabuleiro, x: number, y: number): Peca | null => (dentro(x, y) ? t[y * 8 + x] ?? null : null);
export const outra = (c: Cor): Cor => (c === 'branco' ? 'preto' : 'branco');

// ---------------------------------------------------------------------------------------------------------
// A conta por dentro: o tabuleiro em números (rápido para o computador pensar).
// 0 vazio; 1 peão, 2 cavalo, 3 bispo, 4 torre, 5 dama, 6 rei; positivo é branco, negativo é preto.
// A casa é i = y * 8 + x (0 = a8, 63 = h1).
// ---------------------------------------------------------------------------------------------------------

const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
const TIPOS: TipoPeca[] = ['peao', 'peao', 'cavalo', 'bispo', 'torre', 'rainha', 'rei'];
const CODIGO: Record<TipoPeca, number> = { peao: P, cavalo: N, bispo: B, torre: R, rainha: Q, rei: K };
const ROQUE_BK = 1, ROQUE_BQ = 2, ROQUE_PK = 4, ROQUE_PQ = 8;

// lances codificados num número: de (6 bits) | para << 6 | promo << 12 (3 bits) | marca << 15
const F_DUPLO = 1, F_EP = 2, F_ROQUE = 3;
const mDe = (m: number) => m & 63;
const mPara = (m: number) => (m >> 6) & 63;
const mPromo = (m: number) => (m >> 12) & 7;
const mMarca = (m: number) => (m >> 15) & 3;
const lance = (de: number, para: number, promo = 0, marca = 0) => de | (para << 6) | (promo << 12) | (marca << 15);

// as casas vizinhas de cada casa (calculadas uma vez)
const CAVALO: number[][] = [];
const REI: number[][] = [];
/** RAIO[casa][direção]: as casas em linha até a borda (0-3 retas, 4-7 diagonais). */
const RAIO: number[][][] = [];
const DIRS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
for (let i = 0; i < 64; i++) {
  const x = i & 7, y = i >> 3;
  CAVALO.push(([[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] as const).filter(([dx, dy]) => dentro(x + dx, y + dy)).map(([dx, dy]) => (y + dy) * 8 + x + dx));
  REI.push(DIRS.filter(([dx, dy]) => dentro(x + dx, y + dy)).map(([dx, dy]) => (y + dy) * 8 + x + dx));
  RAIO.push(DIRS.map(([dx, dy]) => {
    const r: number[] = [];
    for (let k = 1; dentro(x + dx * k, y + dy * k); k++) r.push((y + dy * k) * 8 + x + dx * k);
    return r;
  }));
}

// as marcas das posições (Zobrist): um número sorteado (sempre o mesmo) para cada peça em cada casa
let semente = 0x2f6b1d3;
const sorteio32 = () => {
  semente = (semente + 0x6d2b79f5) | 0;
  let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return (t ^ (t >>> 14)) | 0;
};
const Z_PECA = Array.from({ length: 13 }, () => Array.from({ length: 64 }, sorteio32));
const Z_VEZ = sorteio32();
const Z_ROQUE = Array.from({ length: 16 }, sorteio32);
const Z_EP = Array.from({ length: 8 }, sorteio32);

/** A posição por dentro (muda no lugar: faz e desfaz o lance, para pensar rápido). */
class Pos {
  b = new Int8Array(64);
  vez = 1; // 1 branco, -1 preto
  roque = 0;
  ep = -1;
  meio = 0;
  hash = 0;
  reis = [60, 4]; // [branco, preto]
  /** as marcas das posições anteriores (da partida e da conta), para achar repetição */
  historia: number[] = [];
  private pilha: number[] = [];

  calcularHash() {
    let h = 0;
    for (let i = 0; i < 64; i++) if (this.b[i]) h ^= Z_PECA[this.b[i]! + 6]![i]!;
    if (this.vez === -1) h ^= Z_VEZ;
    h ^= Z_ROQUE[this.roque]!;
    if (this.ep >= 0) h ^= Z_EP[this.ep & 7]!;
    this.hash = h;
  }

  /** A casa i é atacada pela cor `por` (1 ou -1)? */
  atacada(i: number, por: number): boolean {
    const b = this.b;
    const x = i & 7;
    // peão: o branco come para cima (y - 1); então quem ataca i está uma fileira abaixo (i + 8)
    const pp = por === 1 ? i + 8 : i - 8;
    if (pp >= 0 && pp < 64) {
      if (x > 0 && b[pp - 1] === por * P) return true;
      if (x < 7 && b[pp + 1] === por * P) return true;
    }
    for (const j of CAVALO[i]!) if (b[j] === por * N) return true;
    for (const j of REI[i]!) if (b[j] === por * K) return true;
    const raios = RAIO[i]!;
    for (let d = 0; d < 8; d++) {
      const r = raios[d]!;
      for (let k = 0; k < r.length; k++) {
        const q = b[r[k]!]!;
        if (!q) continue;
        if (q * por > 0) {
          const t = q * por;
          if (t === Q || (d < 4 ? t === R : t === B)) return true;
        }
        break;
      }
    }
    return false;
  }

  emXeque(cor = this.vez) {
    return this.atacada(this.reis[cor === 1 ? 0 : 1]!, -cor);
  }

  /** Todos os lances que as peças sabem fazer (sem conferir se o rei fica em xeque). `soCapturas`: só comer e promover. */
  gerar(out: number[], soCapturas = false) {
    const b = this.b, v = this.vez;
    for (let i = 0; i < 64; i++) {
      const p = b[i]! * v;
      if (p <= 0) continue;
      const x = i & 7, y = i >> 3;
      if (p === P) {
        const f = v === 1 ? -8 : 8;
        const ultima = v === 1 ? 1 : 6; // a fileira de onde o próximo passo promove
        const inicio = v === 1 ? 6 : 1;
        const um = i + f;
        const promove = y === ultima;
        if (!b[um]) {
          if (promove) for (const pr of [Q, N, R, B]) out.push(lance(i, um, pr));
          else if (!soCapturas) {
            out.push(lance(i, um));
            if (y === inicio && !b[um + f]) out.push(lance(i, um + f, 0, F_DUPLO));
          }
        }
        for (const dx of [-1, 1]) {
          if (x + dx < 0 || x + dx > 7) continue;
          const j = um + dx;
          if (b[j]! * v < 0) {
            if (promove) for (const pr of [Q, N, R, B]) out.push(lance(i, j, pr));
            else out.push(lance(i, j));
          } else if (j === this.ep) out.push(lance(i, j, 0, F_EP));
        }
      } else if (p === N || p === K) {
        for (const j of (p === N ? CAVALO : REI)[i]!) {
          const q = b[j]! * v;
          if (q > 0 || (soCapturas && q === 0)) continue;
          out.push(lance(i, j));
        }
        if (p === K && !soCapturas) this.gerarRoque(out, i);
      } else {
        const d0 = p === B ? 4 : 0, d1 = p === R ? 4 : 8;
        const raios = RAIO[i]!;
        for (let d = d0; d < d1; d++) {
          const r = raios[d]!;
          for (let k = 0; k < r.length; k++) {
            const j = r[k]!;
            const q = b[j]! * v;
            if (q > 0) break;
            if (q < 0) {
              out.push(lance(i, j));
              break;
            }
            if (!soCapturas) out.push(lance(i, j));
          }
        }
      }
    }
  }

  private gerarRoque(out: number[], i: number) {
    const b = this.b, v = this.vez;
    const casaRei = v === 1 ? 60 : 4;
    if (i !== casaRei) return;
    const curto = v === 1 ? ROQUE_BK : ROQUE_PK;
    const longo = v === 1 ? ROQUE_BQ : ROQUE_PQ;
    if (!(this.roque & (curto | longo))) return;
    if (this.atacada(i, -v)) return; // não pode rocar em xeque
    // curto: f e g livres, a torre em h, e o rei não passa por f nem chega em g atacadas
    if (this.roque & curto && !b[i + 1] && !b[i + 2] && b[i + 3] === v * R && !this.atacada(i + 1, -v) && !this.atacada(i + 2, -v)) out.push(lance(i, i + 2, 0, F_ROQUE));
    // longo: d, c e b livres, a torre em a, e o rei não passa por d nem chega em c atacadas (b pode estar atacada)
    if (this.roque & longo && !b[i - 1] && !b[i - 2] && !b[i - 3] && b[i - 4] === v * R && !this.atacada(i - 1, -v) && !this.atacada(i - 2, -v)) out.push(lance(i, i - 2, 0, F_ROQUE));
  }

  /** Faz o lance. Devolve false (e desfaz) se ele deixar o próprio rei em xeque. */
  fazer(m: number): boolean {
    const b = this.b, v = this.vez;
    const de = mDe(m), para = mPara(m), promo = mPromo(m), marca = mMarca(m);
    const p = b[de]!;
    let comida = b[para]!;
    let casaComida = para;
    if (marca === F_EP) {
      casaComida = para + (v === 1 ? 8 : -8);
      comida = b[casaComida]!;
    }
    this.pilha.push(comida, casaComida, this.roque, this.ep, this.meio, this.hash);
    this.historia.push(this.hash);
    let h = this.hash ^ Z_ROQUE[this.roque]!;
    if (this.ep >= 0) h ^= Z_EP[this.ep & 7]!;
    // tira a peça de onde estava e a comida
    h ^= Z_PECA[p + 6]![de]!;
    b[de] = 0;
    if (comida) {
      h ^= Z_PECA[comida + 6]![casaComida]!;
      b[casaComida] = 0;
    }
    const nova = promo ? promo * v : p;
    b[para] = nova;
    h ^= Z_PECA[nova + 6]![para]!;
    if (p * v === K) {
      this.reis[v === 1 ? 0 : 1] = para;
      if (marca === F_ROQUE) {
        const [tDe, tPara] = para > de ? [de + 3, de + 1] : [de - 4, de - 1];
        b[tPara] = b[tDe]!;
        b[tDe] = 0;
        h ^= Z_PECA[v * R + 6]![tDe]! ^ Z_PECA[v * R + 6]![tPara]!;
      }
    }
    // quem mexe o rei ou a torre (ou tem a torre comida) perde o roque daquele lado
    this.roque &= DIREITOS[de]! & DIREITOS[para]!;
    this.ep = marca === F_DUPLO ? (de + para) >> 1 : -1;
    this.meio = p * v === P || comida ? 0 : this.meio + 1;
    this.vez = -v;
    h ^= Z_VEZ ^ Z_ROQUE[this.roque]!;
    if (this.ep >= 0) h ^= Z_EP[this.ep & 7]!;
    this.hash = h;
    if (this.atacada(this.reis[v === 1 ? 0 : 1]!, -v)) {
      this.desfazer(m);
      return false;
    }
    return true;
  }

  desfazer(m: number) {
    const b = this.b;
    const de = mDe(m), para = mPara(m), promo = mPromo(m), marca = mMarca(m);
    this.vez = -this.vez;
    const v = this.vez;
    const pi = this.pilha;
    this.hash = pi.pop()!;
    this.meio = pi.pop()!;
    this.ep = pi.pop()!;
    this.roque = pi.pop()!;
    const casaComida = pi.pop()!;
    const comida = pi.pop()!;
    this.historia.pop();
    const p = promo ? v * P : b[para]!;
    b[de] = p;
    b[para] = 0;
    if (comida) b[casaComida] = comida;
    if (p * v === K) {
      this.reis[v === 1 ? 0 : 1] = de;
      if (marca === F_ROQUE) {
        const [tDe, tPara] = para > de ? [de + 3, de + 1] : [de - 4, de - 1];
        b[tDe] = b[tPara]!;
        b[tPara] = 0;
      }
    }
  }

  legais(): number[] {
    const ps: number[] = [];
    this.gerar(ps);
    return ps.filter((m) => {
      if (!this.fazer(m)) return false;
      this.desfazer(m);
      return true;
    });
  }

  /** A posição já apareceu (desde o último lance de peão ou captura)? Na conta, uma vez já conta como empate. */
  repetiu(vezes = 1): boolean {
    const hs = this.historia;
    let n = 0;
    for (let k = hs.length - 2, lim = Math.max(0, hs.length - this.meio); k >= lim; k -= 2) if (hs[k] === this.hash && ++n >= vezes) return true;
    return false;
  }
}

/** DIREITOS[casa]: os roques que continuam valendo quando alguma peça sai ou chega nessa casa. */
const DIREITOS = Array.from({ length: 64 }, (_, i) =>
  i === 60 ? 15 & ~(ROQUE_BK | ROQUE_BQ) : i === 4 ? 15 & ~(ROQUE_PK | ROQUE_PQ) : i === 63 ? 15 & ~ROQUE_BK : i === 56 ? 15 & ~ROQUE_BQ : i === 7 ? 15 & ~ROQUE_PK : i === 0 ? 15 & ~ROQUE_PQ : 15,
);

// ---------------------------------------------------------------------------------------------------------
// De fora para dentro e de dentro para fora
// ---------------------------------------------------------------------------------------------------------

function posDe(pt: Partida): Pos {
  const s = new Pos();
  for (let i = 0; i < 64; i++) {
    const p = pt.t[i];
    if (!p) continue;
    const c = CODIGO[p.tipo] * (p.cor === 'branco' ? 1 : -1);
    s.b[i] = c;
    if (p.tipo === 'rei') s.reis[p.cor === 'branco' ? 0 : 1] = i;
  }
  s.vez = pt.vez === 'branco' ? 1 : -1;
  s.roque = (pt.roque.includes('K') ? ROQUE_BK : 0) | (pt.roque.includes('Q') ? ROQUE_BQ : 0) | (pt.roque.includes('k') ? ROQUE_PK : 0) | (pt.roque.includes('q') ? ROQUE_PQ : 0);
  s.ep = pt.ep ? pt.ep[1] * 8 + pt.ep[0] : -1;
  s.meio = pt.meio;
  s.calcularHash();
  s.historia = pt.chaves.slice(0, -1);
  return s;
}

const tabuleiroDe = (b: Int8Array): Tabuleiro => Array.from(b, (c) => (c ? { tipo: TIPOS[Math.abs(c)]!, cor: c > 0 ? 'branco' : 'preto' } : null));
const roqueTexto = (r: number) => (r & ROQUE_BK ? 'K' : '') + (r & ROQUE_BQ ? 'Q' : '') + (r & ROQUE_PK ? 'k' : '') + (r & ROQUE_PQ ? 'q' : '') || '-';

const paraLance = (m: number): Lance => {
  const l: Lance = { de: [mDe(m) & 7, mDe(m) >> 3], para: [mPara(m) & 7, mPara(m) >> 3] };
  if (mPromo(m)) l.promo = TIPOS[mPromo(m)];
  return l;
};
const igual = (m: number, l: Lance) =>
  mDe(m) === l.de[1] * 8 + l.de[0] && mPara(m) === l.para[1] * 8 + l.para[0] && (!mPromo(m) || mPromo(m) === CODIGO[l.promo ?? 'rainha']);

/** Só peças fracas: rei sozinho, rei e um cavalo ou bispo, ou reis com bispos todos na mesma cor de casa. */
function materialInsuficiente(b: Int8Array): boolean {
  let menores = 0, cavalos = 0;
  const coresBispo = new Set<number>();
  for (let i = 0; i < 64; i++) {
    const t = Math.abs(b[i]!);
    if (t === P || t === R || t === Q) return false;
    if (t === N) {
      menores++;
      cavalos++;
    }
    if (t === B) {
      menores++;
      coresBispo.add(((i & 7) + (i >> 3)) & 1);
    }
  }
  return menores <= 1 || (cavalos === 0 && coresBispo.size === 1);
}

function partidaDe(s: Pos, comidas: Peca[], numero: number, chaves: number[]): Partida {
  const xeque = s.emXeque();
  const semLances = s.legais().length === 0;
  const vez: Cor = s.vez === 1 ? 'branco' : 'preto';
  const repeticoes = chaves.filter((c) => c === s.hash).length;
  const fim: MotivoFim | null = semLances ? (xeque ? 'mate' : 'afogamento') : materialInsuficiente(s.b) ? 'material' : s.meio >= 100 ? 'cinquenta' : repeticoes >= 3 ? 'repeticao' : null;
  return {
    t: tabuleiroDe(s.b),
    vez,
    roque: roqueTexto(s.roque),
    ep: s.ep >= 0 ? [s.ep & 7, s.ep >> 3] : null,
    meio: s.meio,
    numero,
    chaves,
    comidas,
    xeque,
    fim,
    vencedor: fim === 'mate' ? outra(vez) : null,
  };
}

/** O tabuleiro do começo (o branco embaixo, que é você). */
export function tabuleiroInicial(): Tabuleiro {
  return deFen(FEN_INICIAL).t;
}

export const FEN_INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** Uma partida a partir de um FEN (o jeito de escrever posições de xadrez). */
export function deFen(fen: string): Partida {
  const [linhas = '', vez = 'w', roque = '-', ep = '-', meio = '0', numero = '1'] = fen.trim().split(/\s+/);
  const s = new Pos();
  const letras: Record<string, number> = { p: P, n: N, b: B, r: R, q: Q, k: K };
  linhas.split('/').forEach((l, y) => {
    let x = 0;
    for (const ch of l) {
      if (/\d/.test(ch)) x += Number(ch);
      else {
        const c = letras[ch.toLowerCase()]! * (ch === ch.toUpperCase() ? 1 : -1);
        s.b[y * 8 + x] = c;
        if (Math.abs(c) === K) s.reis[c > 0 ? 0 : 1] = y * 8 + x;
        x++;
      }
    }
  });
  s.vez = vez === 'b' ? -1 : 1;
  s.roque = (roque.includes('K') ? ROQUE_BK : 0) | (roque.includes('Q') ? ROQUE_BQ : 0) | (roque.includes('k') ? ROQUE_PK : 0) | (roque.includes('q') ? ROQUE_PQ : 0);
  s.ep = ep === '-' ? -1 : (8 - Number(ep[1])) * 8 + ep.charCodeAt(0) - 97;
  s.meio = Number(meio) || 0;
  s.calcularHash();
  return partidaDe(s, [], Number(numero) || 1, [s.hash]);
}

/** O FEN da partida (para mostrar e testar). */
export function paraFen(pt: Partida): string {
  const letra: Record<TipoPeca, string> = { peao: 'p', cavalo: 'n', bispo: 'b', torre: 'r', rainha: 'q', rei: 'k' };
  const linhas: string[] = [];
  for (let y = 0; y < 8; y++) {
    let l = '', vazio = 0;
    for (let x = 0; x < 8; x++) {
      const p = casa(pt.t, x, y);
      if (!p) vazio++;
      else {
        if (vazio) l += vazio;
        vazio = 0;
        l += p.cor === 'branco' ? letra[p.tipo].toUpperCase() : letra[p.tipo];
      }
    }
    linhas.push(l + (vazio || ''));
  }
  const ep = pt.ep ? String.fromCharCode(97 + pt.ep[0]) + (8 - pt.ep[1]) : '-';
  return `${linhas.join('/')} ${pt.vez === 'branco' ? 'w' : 'b'} ${pt.roque} ${ep} ${pt.meio} ${pt.numero}`;
}

export const novaPartida = (): Partida => deFen(FEN_INICIAL);

/** Todos os lances que valem agora (nenhum deixa o próprio rei em xeque). */
export function lancesLegais(pt: Partida): Lance[] {
  if (pt.fim) return [];
  return posDe(pt).legais().map(paraLance);
}

/** Os lances que valem para a peça da casa (x, y) (na promoção vem um lance para cada peça que dá para virar). */
export function lancesDe(pt: Partida, x: number, y: number): Lance[] {
  return lancesLegais(pt).filter((l) => l.de[0] === x && l.de[1] === y);
}

/** Quantos lances (todos, de todos os jeitos) existem até a profundidade d: o teste de quem faz motor de xadrez. */
export function perft(pt: Partida, d: number): number {
  const s = posDe(pt);
  const conta = (d: number): number => {
    const ps: number[] = [];
    s.gerar(ps);
    let n = 0;
    for (const m of ps) {
      if (!s.fazer(m)) continue;
      n += d <= 1 ? 1 : conta(d - 1);
      s.desfazer(m);
    }
    return n;
  };
  return d <= 0 ? 1 : conta(d);
}

/** O lance vale agora? (é a vez da peça, ela anda assim e não deixa o rei em xeque) */
export function lanceValido(pt: Partida, l: Lance): boolean {
  if (pt.fim) return false;
  return posDe(pt).legais().some((m) => igual(m, l));
}

/** O lance é de um peão chegando do outro lado (aí precisa escolher a peça)? */
export function ehPromocao(pt: Partida, l: Lance): boolean {
  return lancesLegais(pt).some((m) => m.promo && m.de[0] === l.de[0] && m.de[1] === l.de[1] && m.para[0] === l.para[0] && m.para[1] === l.para[1]);
}

/** Joga o lance. Devolve a partida nova (se o lance não vale, devolve a mesma partida). */
export function jogar(pt: Partida, l: Lance): Partida {
  if (pt.fim) return pt;
  const s = posDe(pt);
  const m = s.legais().find((m) => igual(m, l));
  if (m === undefined) return pt;
  const para = mPara(m);
  const casaComida = mMarca(m) === F_EP ? para + (s.vez === 1 ? 8 : -8) : para;
  const comida = s.b[casaComida] ? tabuleiroDe(s.b)[casaComida]! : null;
  s.fazer(m);
  return partidaDe(s, comida ? [...pt.comidas, comida] : pt.comidas, pt.numero + (pt.vez === 'preto' ? 1 : 0), [...pt.chaves, s.hash]);
}

/** O rei de quem joga está em xeque? (e onde ele está) */
export function reiEmXeque(pt: Partida): [number, number] | null {
  if (!pt.xeque) return null;
  const i = pt.t.findIndex((p) => p?.tipo === 'rei' && p.cor === pt.vez);
  return i < 0 ? null : [i & 7, i >> 3];
}

// ---------------------------------------------------------------------------------------------------------
// O computador
// ---------------------------------------------------------------------------------------------------------

export type Nivel = 'aprendiz' | 'gladiador' | 'mestre';
/**
 * Os níveis e o ELO aproximado de cada um. Como foi estimado (partidas de máquina contra máquina, 20/12/2026):
 * - APRENDIZ contra quem joga qualquer lance: 27 vitórias, 3 empates, 0 derrotas (95%, uns 500 pontos acima).
 *   Ficou como âncora em ~400 (o de quem acabou de aprender: come o que vê e deixa peça para ser comida).
 * - GLADIADOR contra o APRENDIZ: 30 a 0 (pelo menos +680). MESTRE (0,4 s por lance) contra o GLADIADOR:
 *   19 vitórias e 1 empate (98%, uns +640).
 * - Contra o Stockfish 16 com força limitada (UCI_Elo), 1,5 s por lance: o APRENDIZ perdeu 6 de 6 para o
 *   "1320"; o GLADIADOR fez 7 de 7 contra o "1320" e 6,5 de 8 contra o "1700"; o MESTRE ganhou 5 de 6 contra o
 *   "2100". Esses números de máquina contra máquina ficam altos demais para gente (o motor castiga todo erro do
 *   Stockfish fraco), então o que aparece na tela é o lado de baixo da conta: ~400, ~1100 e ~1700.
 */
export const NIVEIS: { id: Nivel; nome: string; elo: number; dica: string }[] = [
  { id: 'aprendiz', nome: 'APRENDIZ', elo: 400, dica: 'Erra bastante' },
  { id: 'gladiador', nome: 'GLADIADOR', elo: 1100, dica: 'Pensa 3 lances' },
  { id: 'mestre', nome: 'MESTRE', elo: 1700, dica: 'Pensa fundo' },
];

const VAL = [0, 100, 320, 330, 500, 900, 20000];
// as tabelas de onde cada peça fica melhor (do lado do branco, a fileira 8 em cima; "Simplified Evaluation Function")
const PST: number[][] = [
  [],
  [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
];
const REI_FINAL = [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50];
const FASE = [0, 0, 1, 1, 2, 4, 0];

/** A nota da posição (em centésimos de peão) para quem joga agora: peças + onde elas estão. */
function avaliar(s: Pos): number {
  const b = s.b;
  let mat = 0, fase = 0, reiMeio = 0, reiFim = 0;
  const pecas: [number, number] = [0, 0]; // material sem peões e rei, de cada lado
  const peoes: [number, number] = [0, 0];
  for (let i = 0; i < 64; i++) {
    const c = b[i]!;
    if (!c) continue;
    const t = c > 0 ? c : -c;
    const lado = c > 0 ? 1 : -1;
    const j = c > 0 ? i : (7 - (i >> 3)) * 8 + (i & 7); // o preto olha a tabela de cabeça para baixo
    fase += FASE[t]!;
    if (t === K) {
      reiMeio += lado * PST[K]![j]!;
      reiFim += lado * REI_FINAL[j]!;
      continue;
    }
    mat += lado * (VAL[t]! + PST[t]![j]!);
    const k = c > 0 ? 0 : 1;
    if (t === P) peoes[k]++;
    else pecas[k] += VAL[t]!;
  }
  const f = Math.min(24, fase);
  let nota = mat + (reiMeio * f + reiFim * (24 - f)) / 24;
  // no fim, quem está com muito mais empurra o rei sozinho para o canto e chega perto com o seu (para dar o mate)
  for (const forte of [0, 1]) {
    const fraco = 1 - forte;
    if (peoes[fraco] === 0 && pecas[fraco] === 0 && pecas[forte]! >= 500) {
      const rf = s.reis[fraco]!, rk = s.reis[forte]!;
      const borda = Math.max(3 - (rf & 7), (rf & 7) - 4) + Math.max(3 - (rf >> 3), (rf >> 3) - 4);
      const perto = 14 - Math.abs((rf & 7) - (rk & 7)) - Math.abs((rf >> 3) - (rk >> 3));
      nota += (forte === 0 ? 1 : -1) * (borda * 30 + perto * 10);
    }
  }
  return nota * s.vez;
}

const MATE = 100000;

interface Busca {
  s: Pos;
  fimEm: number;
  nos: number;
  parou: boolean;
  quiescencia: boolean;
  ordenar: boolean;
  assassinos: number[][];
  historico: Int32Array;
}

/** A nota de cada lance para pensar primeiro nos melhores (comer peça grande com peça pequena, promover, ...). */
function ordenarLances(bs: Busca, ps: number[], ply: number, primeiro = -1) {
  const b = bs.s.b;
  const notas: number[] = [];
  for (const m of ps) {
    let n = 0;
    if (m === primeiro) n = 1e9;
    else {
      const comida = mMarca(m) === F_EP ? P : Math.abs(b[mPara(m)]!);
      if (comida) n = 1e6 + VAL[comida]! * 10 - Math.abs(b[mDe(m)]!);
      if (mPromo(m)) n += 9e5 + VAL[mPromo(m)]!;
      if (!n) {
        const ks = bs.assassinos[ply];
        if (ks && (ks[0] === m || ks[1] === m)) n = 8e5;
        else n = bs.historico[m & 4095]!;
      }
    }
    notas.push(n);
  }
  const ordem = ps.map((_, k) => k).sort((a, c) => notas[c]! - notas[a]!);
  const copia = ps.slice();
  for (let k = 0; k < ordem.length; k++) ps[k] = copia[ordem[k]!]!;
}

function tempoAcabou(bs: Busca) {
  if ((++bs.nos & 1023) === 0 && Date.now() > bs.fimEm) bs.parou = true;
  return bs.parou;
}

function quiesce(bs: Busca, alfa: number, beta: number, ply: number): number {
  if (tempoAcabou(bs)) return 0;
  const s = bs.s;
  const parado = avaliar(s);
  if (!bs.quiescencia || ply > 40) return parado;
  if (parado >= beta) return parado;
  if (parado > alfa) alfa = parado;
  const ps: number[] = [];
  s.gerar(ps, true);
  ordenarLances(bs, ps, ply);
  for (const m of ps) {
    if (!s.fazer(m)) continue;
    const n = -quiesce(bs, -beta, -alfa, ply + 1);
    s.desfazer(m);
    if (bs.parou) return 0;
    if (n >= beta) return n;
    if (n > alfa) alfa = n;
  }
  return alfa;
}

function alfaBeta(bs: Busca, prof: number, alfa: number, beta: number, ply: number): number {
  if (tempoAcabou(bs)) return 0;
  const s = bs.s;
  if (s.meio >= 100 || s.repetiu()) return 0;
  const xeque = s.emXeque();
  if (xeque && ply < 20) prof++; // em xeque, pensa um lance a mais
  if (prof <= 0) return quiesce(bs, alfa, beta, ply);
  const ps: number[] = [];
  s.gerar(ps);
  if (bs.ordenar) ordenarLances(bs, ps, ply);
  let legais = 0;
  let melhor = -MATE * 2;
  for (const m of ps) {
    if (!s.fazer(m)) continue;
    legais++;
    const n = -alfaBeta(bs, prof - 1, -beta, -alfa, ply + 1);
    s.desfazer(m);
    if (bs.parou) return 0;
    if (n > melhor) melhor = n;
    if (n > alfa) alfa = n;
    if (alfa >= beta) {
      if (bs.ordenar && !s.b[mPara(m)] && !mPromo(m)) {
        const ks = (bs.assassinos[ply] ??= [0, 0]);
        if (ks[0] !== m) {
          ks[1] = ks[0]!;
          ks[0] = m;
        }
        bs.historico[m & 4095] = bs.historico[m & 4095]! + prof * prof;
      }
      break;
    }
  }
  if (!legais) return xeque ? -MATE + ply : 0;
  return melhor;
}

/** Embaralha (para o computador não jogar sempre igual quando dois lances são igualmente bons). */
function embaralhar<T>(xs: T[], sorte: () => number) {
  for (let i = xs.length - 1; i > 0; i--) {
    const j = Math.floor(sorte() * (i + 1));
    [xs[i], xs[j]] = [xs[j]!, xs[i]!];
  }
  return xs;
}

export interface OpcoesPensar {
  /** um número de 0 a 1 (Math.random no jogo; fixo nos testes) */
  sorte?: () => number;
  /** o tempo máximo para pensar, em milissegundos (MESTRE; o padrão é 1000) */
  tempoMs?: number;
  /** a profundidade máxima (o padrão: GLADIADOR 3, MESTRE 12) */
  profundidade?: number;
}

/** Pensa com alfa-beta, aprofundando de 1 em 1 até a profundidade ou o tempo acabarem. */
function pensar(pt: Partida, prof: number, tempoMs: number, completo: boolean, sorte: () => number): { m: number; nota: number; prof: number } | null {
  const s = posDe(pt);
  const raiz = embaralhar(s.legais(), sorte);
  if (!raiz.length) return null;
  const bs: Busca = { s, fimEm: Date.now() + tempoMs, nos: 0, parou: false, quiescencia: true, ordenar: completo, assassinos: [], historico: new Int32Array(4096) };
  let melhor = raiz[0]!;
  let notaMelhor = 0;
  let feita = 0;
  const inicio = completo ? 1 : prof;
  for (let d = inicio; d <= prof; d++) {
    // o melhor da volta anterior primeiro; depois comer e promover
    const ps = raiz.slice();
    ordenarLances(bs, ps, 0, melhor);
    let alfa = -MATE * 2;
    let melhorAqui = ps[0]!;
    for (const m of ps) {
      s.fazer(m);
      const n = -alfaBeta(bs, d - 1, -MATE * 2, -alfa, 1);
      s.desfazer(m);
      if (bs.parou) break;
      if (n > alfa) {
        alfa = n;
        melhorAqui = m;
      }
    }
    // a volta que não terminou ainda vale se o melhor dela já foi visto antes de parar
    if (bs.parou) {
      // o primeiro (o melhor da volta anterior) já foi visto por inteiro: o que passou dele é melhor de verdade
      if (alfa > -MATE * 2) {
        melhor = melhorAqui;
        notaMelhor = alfa;
      }
      break;
    }
    melhor = melhorAqui;
    notaMelhor = alfa;
    feita = d;
    if (alfa > MATE - 100) break; // já achou o mate
  }
  return { m: melhor, nota: notaMelhor, prof: feita };
}

/**
 * O lance do computador.
 * - APRENDIZ: erra de propósito. Muitas vezes joga qualquer lance; nas outras olha só um lance para frente
 *   (come o que vê, mas não percebe que a peça dele vai ser comida de volta) e ainda com um "chute" na nota.
 * - GLADIADOR: alfa-beta de 3 meios-lances (e olha as trocas até o fim), nota = peças + onde elas estão.
 * - MESTRE: o mesmo, mas aprofundando de 1 em 1 até ~1 s, com os melhores lances pensados primeiro.
 */
export function lanceDoComputador(pt: Partida, nivel: Nivel = 'gladiador', op: OpcoesPensar = {}): Lance | null {
  const sorte = op.sorte ?? Math.random;
  if (pt.fim) return null;
  const s = posDe(pt);
  const ls = s.legais();
  if (!ls.length) return null;
  if (nivel === 'aprendiz') {
    // o mate em 1 até o aprendiz enxerga (quase sempre)
    if (sorte() < 0.8) {
      for (const m of ls) {
        s.fazer(m);
        const mate = s.emXeque() && s.legais().length === 0;
        s.desfazer(m);
        if (mate) return paraLance(m);
      }
    }
    if (sorte() < 0.3) return paraLance(ls[Math.floor(sorte() * ls.length)]!);
    let melhor = ls[0]!, nota = -Infinity;
    for (const m of ls) {
      s.fazer(m);
      const n = -avaliar(s) + (sorte() - 0.5) * 240;
      s.desfazer(m);
      if (n > nota) {
        nota = n;
        melhor = m;
      }
    }
    return paraLance(melhor);
  }
  const r = nivel === 'gladiador' ? pensar(pt, op.profundidade ?? 3, op.tempoMs ?? 5000, false, sorte) : pensar(pt, op.profundidade ?? 12, op.tempoMs ?? 1000, true, sorte);
  return r ? paraLance(r.m) : null;
}

/** Para os testes e para a conta do ELO: a nota e a profundidade alcançada. */
export function analisar(pt: Partida, prof: number, tempoMs = 1000): { lance: Lance; nota: number; prof: number } | null {
  const r = pensar(pt, prof, tempoMs, true, () => 0);
  return r ? { lance: paraLance(r.m), nota: r.nota, prof: r.prof } : null;
}
