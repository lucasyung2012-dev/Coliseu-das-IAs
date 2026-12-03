/**
 * O LABIRINTO DAS PENAS (catacumbas, Capítulo 4): a lógica pura, sem desenho.
 *
 * Os túneis são um labirinto de verdade, visto de cima. Em cada encruzilhada do caminho certo,
 * cada boca de túnel tem uma pena pintada no chão. A verdadeira é de carvão preto, tem três riscos
 * e aponta para onde o caminho segue. As falsas têm um erro (tinta vermelha, dois riscos, ou a
 * ponta virada para trás) e levam a um beco cheio de ratos.
 *
 * O tempo é o ÓLEO da lamparina: ele acaba devagar, as tochas da parede enchem de novo, e cada
 * erro (rato, luz da patrulha) gasta um pedaço. Óleo zerado: a luz apaga e o andar recomeça.
 */

export type TipoPena = 'verdadeira' | 'vermelha' | 'dois-riscos' | 'virada';
export type Dir = 'c' | 'b' | 'e' | 'd'; // cima, baixo, esquerda, direita

export interface Pena {
  x: number;
  y: number;
  tipo: TipoPena;
  /** para onde a ponta aponta, já com o erro da "virada" aplicado */
  dir: Dir;
  /** o ramo falso que ela abre (as verdadeiras não têm) */
  ramo?: number;
}

export interface Tocha {
  x: number;
  y: number;
  /** a parede onde ela está pendurada fica deste lado do ladrilho do caminho */
  usada: boolean;
}

/** A luz da patrulha: um lampião que varre uma encruzilhada, apaga e volta. */
export interface LuzPatrulha {
  x: number;
  y: number;
  /** os ladrilhos que ficam iluminados */
  ladrilhos: [number, number][];
  periodo: number;
  defasagem: number;
}

export interface Andar {
  numero: 1 | 2 | 3;
  largura: number;
  altura: number;
  /** true = parede */
  parede: boolean[][];
  inicio: [number, number];
  saida: [number, number];
  caminho: [number, number][];
  penas: Pena[];
  /** para cada ladrilho de um ramo falso: [qual ramo, a que distância da boca] */
  ramoDe: Map<string, [number, number]>;
  fundoDoRamo: number[];
  tochas: Tocha[];
  luzes: LuzPatrulha[];
  /** o rato que segue o seu rastro (3º andar) */
  ratoSeguidor: boolean;
  /** quantos segundos de óleo uma lamparina cheia dura */
  duracaoOleo: number;
}

export const chave = (x: number, y: number) => `${x},${y}`;

/** Aleatório com semente (o mesmo andar para a mesma semente: dá para testar). */
export function aleatorio(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VIZ: [number, number, Dir][] = [
  [0, -1, 'c'],
  [0, 1, 'b'],
  [-1, 0, 'e'],
  [1, 0, 'd'],
];
const OPOSTA: Record<Dir, Dir> = { c: 'b', b: 'c', e: 'd', d: 'e' };

/** As falsas que aparecem em cada andar (cada andar ensina uma nova). */
export const FALSAS_DO_ANDAR: Record<1 | 2 | 3, TipoPena[]> = {
  1: ['vermelha'],
  2: ['vermelha', 'dois-riscos'],
  3: ['vermelha', 'dois-riscos', 'virada'],
};
/** A falsa nova de cada andar (a que o cartão do começo mostra). */
export const FALSA_NOVA: Record<1 | 2 | 3, TipoPena> = { 1: 'vermelha', 2: 'dois-riscos', 3: 'virada' };

const TAMANHO: Record<1 | 2 | 3, [number, number]> = { 1: [7, 5], 2: [8, 6], 3: [9, 6] };
const ENCRUZILHADAS: Record<1 | 2 | 3, [number, number]> = { 1: [3, 5], 2: [4, 7], 3: [5, 8] };

/** Monta um andar. Tenta sementes seguidas até o caminho ter o número certo de encruzilhadas. */
export function montarAndar(numero: 1 | 2 | 3, semente: number): Andar {
  for (let tentativa = 0; tentativa < 400; tentativa++) {
    const a = tentarAndar(numero, semente + tentativa * 7919);
    if (a) return a;
  }
  throw new Error('labirinto: nenhum andar serviu');
}

function tentarAndar(numero: 1 | 2 | 3, semente: number): Andar | null {
  const r = aleatorio(semente);
  const [cw, ch] = TAMANHO[numero];
  const W = cw * 2 + 1;
  const H = ch * 2 + 1;
  const parede = Array.from({ length: H }, () => Array.from({ length: W }, () => true));
  // O labirinto: cava a partir de uma célula, sempre para um vizinho ainda fechado.
  const visto = Array.from({ length: ch }, () => Array.from({ length: cw }, () => false));
  const pilha: [number, number][] = [[0, Math.floor(r() * ch)]];
  visto[pilha[0]![1]]![pilha[0]![0]] = true;
  parede[pilha[0]![1] * 2 + 1]![pilha[0]![0] * 2 + 1] = false;
  while (pilha.length) {
    const [cx, cy] = pilha[pilha.length - 1]!;
    const livres = VIZ.filter(([dx, dy]) => {
      const nx = cx + dx;
      const ny = cy + dy;
      return nx >= 0 && ny >= 0 && nx < cw && ny < ch && !visto[ny]![nx];
    });
    if (!livres.length) {
      pilha.pop();
      continue;
    }
    const [dx, dy] = livres[Math.floor(r() * livres.length)]!;
    const nx = cx + dx;
    const ny = cy + dy;
    visto[ny]![nx] = true;
    parede[cy * 2 + 1 + dy]![cx * 2 + 1 + dx] = false;
    parede[ny * 2 + 1]![nx * 2 + 1] = false;
    pilha.push([nx, ny]);
  }
  // Algumas paredes a mais abertas viram laços? Não: num labirinto sem laços, todo ramo falso
  // termina num beco, e a pena falsa sempre mente de verdade.
  const livre = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !parede[y]![x];
  const inicio: [number, number] = [1, pilha.length ? 1 : 1];
  // o começo: a célula da esquerda onde o cavar começou
  for (let y = 1; y < H; y += 2) if (livre(1, y)) {
    inicio[1] = y;
    break;
  }
  // a saída: a célula da coluna da direita mais longe do começo
  const dist = bfs(inicio, livre, W, H);
  let saida: [number, number] = [W - 2, 1];
  for (let y = 1; y < H; y += 2) if ((dist.d.get(chave(W - 2, y)) ?? -1) > (dist.d.get(chave(saida[0], saida[1])) ?? -1)) saida = [W - 2, y];
  // o caminho certo, da saída de volta ao começo
  const caminho: [number, number][] = [];
  let at: [number, number] | undefined = saida;
  while (at) {
    caminho.unshift(at);
    at = dist.pai.get(chave(at[0], at[1]));
  }
  const noCaminho = new Map(caminho.map(([x, y], i) => [chave(x, y), i]));
  const grau = (x: number, y: number) => VIZ.filter(([dx, dy]) => livre(x + dx, y + dy)).length;

  // As penas: em cada encruzilhada do caminho, uma em cada boca (a do caminho certo, verdadeira).
  const penas: Pena[] = [];
  const ramoDe = new Map<string, [number, number]>();
  const fundoDoRamo: number[] = [];
  const falsas = FALSAS_DO_ANDAR[numero];
  let encruzilhadas = 0;
  let ultimaNova = -1;
  caminho.forEach(([x, y], i) => {
    if (i === 0 || grau(x, y) < 3) return;
    encruzilhadas++;
    const [px, py] = caminho[i + 1]!;
    for (const [dx, dy, d] of VIZ) {
      const nx = x + dx;
      const ny = y + dy;
      if (!livre(nx, ny)) continue;
      const k = noCaminho.get(chave(nx, ny));
      if (k !== undefined && k < i) continue; // de onde você veio
      if (nx === px && ny === py) {
        penas.push({ x: nx, y: ny, tipo: 'verdadeira', dir: d });
        continue;
      }
      // um ramo falso: a falsa nova do andar aparece bastante (é a que ele ensina)
      let tipo = falsas[Math.floor(r() * falsas.length)]!;
      if (numero > 1 && r() < 0.5) tipo = FALSA_NOVA[numero];
      if (ultimaNova < 0 && numero > 1) {
        tipo = FALSA_NOVA[numero];
        ultimaNova = i;
      }
      const ramo = fundoDoRamo.length;
      // o ramo inteiro, sem voltar pela encruzilhada
      const fila: [number, number, number][] = [[nx, ny, 0]];
      const marcado = new Set([chave(x, y), chave(nx, ny)]);
      let fundo = 0;
      while (fila.length) {
        const [qx, qy, qd] = fila.shift()!;
        ramoDe.set(chave(qx, qy), [ramo, qd]);
        fundo = Math.max(fundo, qd);
        for (const [ex, ey] of VIZ) {
          const sx = qx + ex;
          const sy = qy + ey;
          if (livre(sx, sy) && !marcado.has(chave(sx, sy))) {
            marcado.add(chave(sx, sy));
            fila.push([sx, sy, qd + 1]);
          }
        }
      }
      fundoDoRamo.push(fundo);
      penas.push({ x: nx, y: ny, tipo, dir: tipo === 'virada' ? OPOSTA[d] : d, ramo });
    }
  });
  const [minE, maxE] = ENCRUZILHADAS[numero];
  if (encruzilhadas < minE || encruzilhadas > maxE) return null;
  if (numero > 1 && !penas.some((p) => p.tipo === FALSA_NOVA[numero])) return null;

  // As tochas: penduradas numa parede do caminho, mais ou menos a cada 11 passos.
  const tochas: Tocha[] = [];
  for (let i = 9; i < caminho.length - 3; i += 11) {
    const [x, y] = caminho[i]!;
    const p = VIZ.map(([dx, dy]) => [x + dx, y + dy] as [number, number]).find(([px, py]) => px > 0 && py > 0 && px < W - 1 && py < H - 1 && !livre(px, py));
    if (p) tochas.push({ x: p[0], y: p[1], usada: false });
  }

  // A luz da patrulha (2º e 3º andar): varre uma encruzilhada do meio do caminho.
  const luzes: LuzPatrulha[] = [];
  if (numero > 1) {
    const cruz = caminho.map((c, i) => [c, i] as const).filter(([[x, y], i]) => i > 4 && i < caminho.length - 4 && grau(x, y) >= 3);
    const quantas = numero === 2 ? 1 : 2;
    for (let q = 0; q < quantas && cruz.length; q++) {
      const [[x, y]] = cruz.splice(Math.floor(((q + 0.5) / quantas) * cruz.length), 1)[0]!;
      const ladrilhos: [number, number][] = [[x, y]];
      for (const [dx, dy] of VIZ) if (livre(x + dx, y + dy)) ladrilhos.push([x + dx, y + dy]);
      luzes.push({ x, y, ladrilhos, periodo: 4.2 - numero * 0.3, defasagem: r() * 3 });
    }
  }

  return {
    numero,
    largura: W,
    altura: H,
    parede,
    inicio,
    saida,
    caminho,
    penas,
    ramoDe,
    fundoDoRamo,
    tochas,
    luzes,
    ratoSeguidor: numero === 3,
    duracaoOleo: numero === 1 ? 85 : numero === 2 ? 80 : 80,
  };
}

function bfs(de: [number, number], livre: (x: number, y: number) => boolean, W: number, H: number) {
  const d = new Map<string, number>([[chave(de[0], de[1]), 0]]);
  const pai = new Map<string, [number, number]>();
  const fila: [number, number][] = [de];
  while (fila.length) {
    const [x, y] = fila.shift()!;
    for (const [dx, dy] of VIZ) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || !livre(nx, ny) || d.has(chave(nx, ny))) continue;
      d.set(chave(nx, ny), d.get(chave(x, y))! + 1);
      pai.set(chave(nx, ny), [x, y]);
      fila.push([nx, ny]);
    }
  }
  return { d, pai };
}

// ---------------- o jogo andando ----------------

export const VELOCIDADE = 3.4; // ladrilhos por segundo
const RAIO = 0.28;
export const VELOCIDADE_RATO = 2.55;

export type Aviso = 'ratos' | 'visto' | 'mordida' | 'tocha' | 'saida' | 'apagou';

export interface Jogo {
  andar: Andar;
  x: number;
  y: number;
  dir: Dir;
  oleo: number; // 0 a 100
  t: number;
  /** os ramos falsos já descobertos (a pena ganha um risco por cima) */
  descobertos: number[];
  /** a corrida dos ratos saindo do beco: de onde, até quando */
  ratos: { ramo: number; x: number; y: number; ate: number; alvo: [number, number] } | null;
  /** o último lugar seguro (a última encruzilhada certa por onde você passou) */
  seguro: [number, number];
  /** o rastro (para o rato seguidor) */
  rastro: [number, number][];
  seguidor: { i: number; ativo: boolean } | null;
  /** depois de um susto, um instante sem poder ser pego de novo */
  imuneAte: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'saiu' | 'apagou' | null;
}

export function novoJogo(andar: Andar): Jogo {
  const [x, y] = andar.inicio;
  return {
    andar,
    x: x + 0.5,
    y: y + 0.5,
    dir: 'd',
    oleo: 100,
    t: 0,
    descobertos: [],
    ratos: null,
    seguro: [x, y],
    rastro: [[x + 0.5, y + 0.5]],
    seguidor: andar.ratoSeguidor ? { i: 0, ativo: false } : null,
    imuneAte: 0,
    avisos: [],
    fim: null,
  };
}

/** A luz da patrulha está acesa agora? (e prestes a acender: o aviso) */
export function estadoDaLuz(l: LuzPatrulha, t: number): 'apagada' | 'vindo' | 'acesa' {
  const f = ((t + l.defasagem) % l.periodo) / l.periodo;
  if (f < 0.45) return 'apagada';
  if (f < 0.62) return 'vindo';
  return 'acesa';
}

/** O raio da luz da lamparina, em ladrilhos: menos óleo, menos luz. */
export const raioDaLuz = (oleo: number) => 1.5 + 2.7 * Math.max(0, Math.min(1, oleo / 100));

export function passo(j0: Jogo, ent: { vx: number; vy: number }, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const a = j.andar;
  const livre = (x: number, y: number) => x >= 0 && y >= 0 && x < a.largura && y < a.altura && !a.parede[y]![x];
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);

  // o óleo queima
  j.oleo = Math.max(0, j.oleo - (100 / a.duracaoOleo) * dt);

  // os ratos empurrando você de volta: durante a corrida, você não anda
  if (j.ratos) {
    if (j.t >= j.ratos.ate) {
      j.x = j.ratos.alvo[0] + 0.5;
      j.y = j.ratos.alvo[1] + 0.5;
      j.ratos = null;
    } else {
      const k = Math.min(1, dt * 6);
      j.x += (j.ratos.alvo[0] + 0.5 - j.x) * k;
      j.y += (j.ratos.alvo[1] + 0.5 - j.y) * k;
    }
  } else {
    // andar, escorregando nas paredes
    const m = Math.hypot(ent.vx, ent.vy);
    if (m > 0.05) {
      const vx = (ent.vx / Math.max(1, m)) * VELOCIDADE * dt;
      const vy = (ent.vy / Math.max(1, m)) * VELOCIDADE * dt;
      if (Math.abs(vx) > Math.abs(vy)) j.dir = vx > 0 ? 'd' : 'e';
      else j.dir = vy > 0 ? 'b' : 'c';
      const bate = (x: number, y: number) =>
        !livre(Math.floor(x - RAIO), Math.floor(y - RAIO)) || !livre(Math.floor(x + RAIO), Math.floor(y - RAIO)) || !livre(Math.floor(x - RAIO), Math.floor(y + RAIO)) || !livre(Math.floor(x + RAIO), Math.floor(y + RAIO));
      if (!bate(j.x + vx, j.y)) j.x += vx;
      else {
        // encosta no meio do corredor (fica fácil entrar nas curvas)
        const cy = Math.floor(j.y) + 0.5;
        j.y += Math.sign(cy - j.y) * Math.min(Math.abs(cy - j.y), Math.abs(vx) * 0.8);
      }
      if (!bate(j.x, j.y + vy)) j.y += vy;
      else {
        const cx = Math.floor(j.x) + 0.5;
        j.x += Math.sign(cx - j.x) * Math.min(Math.abs(cx - j.x), Math.abs(vy) * 0.8);
      }
      const ult = j.rastro[j.rastro.length - 1]!;
      if (Math.hypot(ult[0] - j.x, ult[1] - j.y) > 0.25) j.rastro = [...j.rastro, [j.x, j.y]];
    }
  }

  const tx = Math.floor(j.x);
  const ty = Math.floor(j.y);
  const aqui = chave(tx, ty);

  // passou por uma encruzilhada certa: vira o lugar seguro
  const iCam = a.caminho.findIndex(([x, y]) => x === tx && y === ty);
  if (iCam >= 0) {
    const [sx, sy] = j.seguro;
    const iSeg = a.caminho.findIndex(([x, y]) => x === sx && y === sy);
    if (iCam > iSeg) j.seguro = [tx, ty];
  }

  // entrou fundo num ramo falso: os ratos acordam e empurram você de volta
  const ramo = a.ramoDe.get(aqui);
  if (ramo && !j.ratos) {
    const [r, prof] = ramo;
    if (prof >= Math.min(2, a.fundoDoRamo[r]!)) {
      if (!j.descobertos.includes(r)) j.descobertos = [...j.descobertos, r];
      j.oleo = Math.max(0, j.oleo - 14);
      j.ratos = { ramo: r, x: tx, y: ty, ate: j.t + 0.9, alvo: j.seguro };
      avisar('ratos');
    }
  }

  // a luz da patrulha
  if (j.t > j.imuneAte && !j.ratos)
    for (const l of a.luzes)
      if (estadoDaLuz(l, j.t) === 'acesa' && l.ladrilhos.some(([x, y]) => x === tx && y === ty)) {
        j.oleo = Math.max(0, j.oleo - 20);
        // volta para o último lugar seguro ANTES da luz
        const iLuz = a.caminho.findIndex(([x, y]) => x === l.x && y === l.y);
        const volta = a.caminho[Math.max(0, iLuz - 3)]!;
        j.ratos = { ramo: -1, x: tx, y: ty, ate: j.t + 0.7, alvo: volta };
        j.imuneAte = j.t + 2;
        avisar('visto');
        break;
      }

  // as tochas: encostou, enche o óleo
  j.andar = a;
  const tochas = a.tochas.map((t) => {
    if (!t.usada && Math.hypot(t.x + 0.5 - j.x, t.y + 0.5 - j.y) < 1.25) {
      j.oleo = Math.min(100, j.oleo + 45);
      avisar('tocha');
      return { ...t, usada: true };
    }
    return t;
  });
  if (tochas.some((t, i) => t !== a.tochas[i])) j.andar = { ...a, tochas };

  // o rato que segue o rastro (3º andar): acorda depois de 6 s e vem atrás
  if (j.seguidor) {
    const s = { ...j.seguidor };
    if (!s.ativo && j.t > 6) s.ativo = true;
    if (s.ativo && !j.ratos) {
      let anda = VELOCIDADE_RATO * dt;
      while (anda > 0 && s.i < j.rastro.length - 1) {
        const [ax, ay] = j.rastro[Math.floor(s.i)]!;
        const [bx, by] = j.rastro[Math.floor(s.i) + 1]!;
        const seg = Math.max(0.01, Math.hypot(bx - ax, by - ay));
        const falta = (1 - (s.i % 1)) * seg;
        if (anda >= falta) {
          s.i = Math.floor(s.i) + 1;
          anda -= falta;
        } else {
          s.i += anda / seg;
          anda = 0;
        }
      }
      const p = posicaoNoRastro(j.rastro, s.i);
      if (j.t > j.imuneAte && Math.hypot(p[0] - j.x, p[1] - j.y) < 0.55) {
        j.oleo = Math.max(0, j.oleo - 16);
        s.i = Math.max(0, s.i - 14);
        j.imuneAte = j.t + 1.5;
        avisar('mordida');
      }
    }
    j.seguidor = s;
  }

  if (tx === a.saida[0] && ty === a.saida[1]) {
    j.fim = 'saiu';
    avisar('saida');
  } else if (j.oleo <= 0) {
    j.fim = 'apagou';
    avisar('apagou');
  }
  return j;
}

export function posicaoNoRastro(rastro: [number, number][], i: number): [number, number] {
  const a = rastro[Math.floor(i)] ?? rastro[0]!;
  const b = rastro[Math.floor(i) + 1] ?? a;
  const f = i % 1;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
