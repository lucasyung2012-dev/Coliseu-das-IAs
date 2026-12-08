import { RUA, type CoisaRoma, type Enfeite } from './romaNova';

/**
 * OS MORROS E OS BOSQUES (05/12/2026, o Lucas: "cadê as montanhas, os vales? cadê a sensação de subir?" e
 * "não precisa ser escada ou rampa: subidas meio tortas, caminhos imperfeitos"). Nos espaços vazios entre os
 * bairros:
 * - quatro MORROS de verdade, cada um com a sua altura (o mais alto de Roma continua sendo o do
 *   Observatório): o Célio (entre o Coliseu e a Via Ápia), o Esquilino (atrás do Ludus, subindo para o
 *   aqueduto), o Aventino (embaixo das Termas) e o Janículo (do outro lado do rio, em cima das Máquinas);
 * - dois BOSQUES com LAGO: o Bosque do Lago (entre o Fórum e o Coliseu) e o Bosque do Norte (atrás do
 *   Campo de Marte).
 * Em cada um, uma TRILHA torta de terra sobe pelo meio do mato (o resto do morro é mato e pedra: não se
 * anda). Lá em cima, uma clareira com um banco e alguma coisa para ver. As falas são RASCUNHO para o Lucas.
 */

type Ponto = [number, number];

/**
 * O RELEVO DE VERDADE (06/12/2026, o Lucas: "isso é uma montanha? ... é uma rampa. A proporção não bate"):
 * todo o espaço escuro entre os bairros vira MONTANHA, em PATAMARES. Quanto mais longe das ruas, mais alto;
 * cada patamar sobe ALTO_DO_DEGRAU (quase dois gladiadores) e entre um e outro tem um PAREDÃO de rocha
 * (ninguém passa). Só se sobe pelas trilhas, que vão subindo devagar e entram na montanha entre paredões,
 * até as clareiras lá em cima. Os lagos ficam no fundo dos vales. O Observatório continua o mais alto.
 */
export const ALTO_DO_DEGRAU = 2.2;
const MAIS_ALTO = 7; // patamares no máximo (no meio dos morros grandes)
/** O raio da trilha em relação à largura (07/12/2026, o Lucas: "os caminhos estão muito estreitos"): era 0.62. */
const LARGO = 1.05;
const SUBIDA = 0.24; // quanto a trilha sobe por quadradinho (em patamares)

let NIVEL: Float32Array | null = null;
let CANTOS: Float32Array | null = null;
let NW = 0;
let NH = 0;

/** O patamar de um quadradinho (0 = a altura da rua; pode ser quebrado numa trilha que sobe). */
export function nivelDoQuadradinho(x: number, y: number): number {
  if (!NIVEL || x < 0 || y < 0 || x >= NW || y >= NH) return 0;
  return NIVEL[y * NW + x]!;
}

/** A altura que a montanha soma num ponto: cada canto pega o MENOR patamar em volta (assim o paredão fica
 * dentro do quadradinho de rocha, nunca no chão de andar), e entre os cantos o chão é liso. */
export function alturaDosMorros(x: number, y: number): number {
  if (!CANTOS) return 0;
  const fx = Math.max(0, Math.min(NW - 0.001, x));
  const fy = Math.max(0, Math.min(NH - 0.001, y));
  const i = Math.floor(fx);
  const j = Math.floor(fy);
  const tx = fx - i;
  const ty = fy - j;
  const c = (a: number, b: number) => CANTOS![b * (NW + 1) + a]!;
  return ((c(i, j) * (1 - tx) + c(i + 1, j) * tx) * (1 - ty) + (c(i, j + 1) * (1 - tx) + c(i + 1, j + 1) * tx) * ty) * ALTO_DO_DEGRAU;
}

/** É um quadradinho de paredão (mato mais alto que algum vizinho)? */
export function eParedao(x: number, y: number): boolean {
  const n = nivelDoQuadradinho(x, y);
  if (n < 0.5) return false;
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => n - nivelDoQuadradinho(x + dx!, y + dy!) >= 0.5);
}

/** Os lagos dos bosques. */
const LAGOS = [
  { id: 'lago-bosque', x: 196, y: 163, rx: 9, ry: 6, torto: 0.8 },
  { id: 'lago-norte', x: 140, y: 22, rx: 11, ry: 5.5, torto: 2.6 },
];

/** As trilhas: cada uma é uma fila de pontos (de onde se chega andando até lá em cima); o desenho entorta. */
const TRILHAS: { id: string; pontos: Ponto[]; largura: number }[] = [
  // o Célio: sai do caminho da Via Ápia, sobe em zigue-zague e desce pelo outro lado
  { id: 'celio-sobe', largura: 2.2, pontos: [[226, 169], [233, 166], [240, 171], [236, 176], [243, 180], [246, 177]] },
  { id: 'celio-desce', largura: 1.8, pontos: [[246, 177], [253, 182], [249, 187], [238, 185], [226, 187]] },
  // (08/12/2026, os recantos) do alto, um caminho para o vinhedo e outro para o bosque dos ciprestes
  { id: 'celio-vinhas', largura: 1.8, pontos: [[246, 177], [251, 172], [257, 169]] },
  { id: 'celio-ciprestes', largura: 1.6, pontos: [[253, 182], [257, 185], [259, 186]] },
  // o Esquilino: sai da rua do Ludus e sobe comprido, virando para lá e para cá, até o alto
  { id: 'esquilino', largura: 2.2, pontos: [[274, 129], [271, 123], [278, 117], [285, 112], [281, 105], [289, 100], [296, 95], [291, 91]] },
  { id: 'esquilino-pedra', largura: 1.6, pontos: [[291, 91], [299, 86], [297, 79]] },
  // o Aventino: desce das Termas, contorna e sobe até o topo
  { id: 'aventino', largura: 2, pontos: [[178, 201], [177, 207], [183, 212], [178, 217], [172, 220], [174, 223]] },
  // o Janículo: sai do Caminho dos Barqueiros e sobe para o oeste
  { id: 'janiculo', largura: 2, pontos: [[46, 38], [40, 35], [35, 30], [39, 25], [31, 21], [25, 22], [22, 19]] },
  // o Bosque do Lago: uma entrada pelo caminho da Ápia e outra pela rua do Fórum
  { id: 'bosque-leste', largura: 2, pontos: [[226, 166], [219, 165], [211, 168], [207, 171]] },
  { id: 'bosque-oeste', largura: 2, pontos: [[171, 150], [178, 152], [183, 157], [186, 160]] },
  // o Bosque do Norte: sobe do Campo de Marte do Norte até a beira do lago
  { id: 'bosque-norte', largura: 2, pontos: [[128, 41], [126, 36], [131, 31], [135, 28]] },
];

/** As clareiras lá em cima (e na beira dos lagos), com um banco e o que olhar. */
const CLAREIRAS: { id: string; x: number; y: number; raio: number; texto: string }[] = [
  { id: 'alto-celio', x: 246, y: 177, raio: 2.6, texto: 'O alto do Célio. De um lado, o Coliseu inteiro, redondo. Do outro, a Via Ápia sumindo entre os ciprestes. Alguém riscou no banco: "daqui dá para ver os dois portões".' },
  { id: 'alto-esquilino', x: 291, y: 91, raio: 3, texto: 'O alto do Esquilino. Daqui se vê o aqueduto chegando de longe, arco por arco, e o Ludus lá embaixo, pequenininho. O vento sopra forte e leva as vozes embora.' },
  { id: 'pedra-esquilino', x: 297, y: 79, raio: 1.8, texto: 'Uma pedra grande e chata na ponta do Esquilino, quente de sol. Tem três marcas de mão gravadas nela, uma maior, uma média e uma pequena.' },
  { id: 'vinhedo-celio', x: 257, y: 169, raio: 2.8, texto: 'O vinhedo do Célio, em cima do morro. As parreiras sobem pelas colunas e fazem sombra. As uvas ainda estão verdes. Um cesto vazio espera do lado, com um nome riscado: "Ápio".' },
  { id: 'ciprestes-celio', x: 259, y: 186, raio: 2.6, texto: 'O bosque dos ciprestes, quieto, do lado da Via Ápia. Entre as árvores, sarcófagos velhos de pedra, com nomes que a chuva já apagou. Só um ainda se lê: "aqui descansa quem perguntava muito".' },
  { id: 'alto-aventino', x: 174, y: 222, raio: 2.6, texto: 'O alto do Aventino. Lá embaixo, o vapor das Termas subindo devagar. Mais longe, o mar brilhando atrás de Óstia.' },
  { id: 'alto-janiculo', x: 22, y: 19, raio: 2.8, texto: 'O alto do Janículo, do outro lado do rio. Roma inteira aparece daqui: o Tibre em curva, a ilha, o Fórum, o Coliseu e, bem no alto, o Observatório.' },
];

/** Monta os morros e os bosques no mapa: as trilhas, as clareiras, os lagos e as árvores. */
export function montarMorros(rua: Uint8Array, W: number, H: number): { enfeites: Enfeite[]; coisas: CoisaRoma[]; marca: Uint8Array } {
  const em = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
  const v = (x: number, y: number) => (em(x, y) ? rua[y * W + x]! : -1);
  const pode = (x: number, y: number) => v(x, y) === RUA.FORA || v(x, y) === RUA.MURO || v(x, y) === RUA.MURETA;
  // o que é de cada morro: 1 = trilha e clareira, 2 = lago e a beira dele, 3 = árvore do mato
  const marca = new Uint8Array(W * H);
  const pinta = (x: number, y: number, t: number) => {
    if (em(x, y) && pode(x, y)) {
      rua[y * W + x] = t;
      marca[y * W + x] = t === RUA.LAGO || lagoAgora ? 2 : 1;
    }
  };
  let lagoAgora = false;
  const ruido = (x: number, y: number, k: number) => {
    const s = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453;
    return s - Math.floor(s);
  };
  const enfeites: Enfeite[] = [];
  const coisas: CoisaRoma[] = [];

  // 1. os lagos: a água com a beirada torta, e a margem de terra em volta (dá para dar a volta no lago)
  for (const l of LAGOS) {
    lagoAgora = true;
    for (let y = Math.floor(l.y - l.ry * 1.8); y <= Math.ceil(l.y + l.ry * 1.8); y++)
      for (let x = Math.floor(l.x - l.rx * 1.8); x <= Math.ceil(l.x + l.rx * 1.8); x++) {
        const a = Math.atan2(y + 0.5 - l.y, x + 0.5 - l.x);
        const torto = 1 + 0.12 * Math.sin(3 * a + l.torto) + 0.07 * Math.sin(7 * a + l.torto * 2);
        const d = Math.hypot((x + 0.5 - l.x) / l.rx, (y + 0.5 - l.y) / l.ry) / torto;
        if (d <= 1) pinta(x, y, RUA.LAGO);
        else if (d <= 1.55 + ruido(x, y, 1) * 0.12) pinta(x, y, RUA.TRILHA);
      }
    // os juncos na beira
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + l.torto;
      const x = Math.round(l.x + Math.cos(a) * l.rx * 1.02);
      const y = Math.round(l.y + Math.sin(a) * l.ry * 1.02);
      if (v(x, y) === RUA.LAGO) enfeites.push({ id: `${l.id}-junco-${k}`, tipo: 'junco', x, y });
    }
    coisas.push({
      id: l.id, andar: 'rua', x: Math.round(l.x), y: Math.round(l.y + l.ry * 1.18),
      falas: [{ quem: 'narrador', texto: l.id === 'lago-norte'
        ? 'O lago do Bosque do Norte, parado e frio. Na água, o reflexo do Observatório lá no alto. Dizem que quem joga uma pergunta aqui dentro ouve a resposta no dia seguinte.'
        : 'O lago do bosque, escondido entre o Fórum e o Coliseu. Um sapo mergulha quando você chega. No fundo, entre as folhas, brilha uma moedinha com uma estrela.' }],
    });
  }

  lagoAgora = false;
  // 2. as trilhas: entre um ponto e o outro o caminho entorta para os lados, e a largura muda um pouco
  for (const t of TRILHAS) {
    for (let i = 0; i + 1 < t.pontos.length; i++) {
      const [x0, y0] = t.pontos[i]!;
      const [x1, y1] = t.pontos[i + 1]!;
      const comp = Math.hypot(x1 - x0, y1 - y0);
      const nx = -(y1 - y0) / (comp || 1);
      const ny = (x1 - x0) / (comp || 1);
      const passos = Math.ceil(comp * 3);
      const onda = 0.9 + ruido(x0, y0, i) * 1.1;
      for (let k = 0; k <= passos; k++) {
        const f = k / passos;
        const lado = Math.sin(f * Math.PI) * Math.sin(f * Math.PI * 2 + i) * onda;
        const cx = x0 + (x1 - x0) * f + nx * lado;
        const cy = y0 + (y1 - y0) * f + ny * lado;
        const larg = t.largura * (0.85 + 0.3 * ruido(Math.round(cx), Math.round(cy), 7));
        for (let y = Math.floor(cy - larg); y <= Math.ceil(cy + larg); y++)
          for (let x = Math.floor(cx - larg); x <= Math.ceil(cx + larg); x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= larg * LARGO) pinta(x, y, RUA.TRILHA);
      }
    }
  }

  // 3. as clareiras lá em cima, com o banco e o que ver
  for (const c of CLAREIRAS) {
    for (let y = Math.floor(c.y - c.raio - 1); y <= Math.ceil(c.y + c.raio + 1); y++)
      for (let x = Math.floor(c.x - c.raio - 1); x <= Math.ceil(c.x + c.raio + 1); x++)
        if (Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y) <= c.raio * (0.85 + ruido(x, y, 3) * 0.3)) pinta(x, y, RUA.GRAMA);
    coisas.push({ id: c.id, andar: 'rua', x: Math.round(c.x), y: Math.round(c.y), falas: [{ quem: 'narrador', texto: c.texto }] });
  }

  // 3b. sem buraco no meio do caminho: um quadradinho de mato cercado de trilha vira trilha (senão vira um
  // pedaço de cerca viva no meio do caminho e fecha a passagem)
  const chao = (x: number, y: number) => v(x, y) === RUA.TRILHA || v(x, y) === RUA.GRAMA || v(x, y) === RUA.LAGO;
  for (let volta = 0; volta < 4; volta++)
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        if (v(x, y) !== RUA.FORA) continue;
        const lados = [chao(x - 1, y), chao(x + 1, y), chao(x, y - 1), chao(x, y + 1)];
        const n4 = lados.filter(Boolean).length;
        if (n4 >= 3 || (lados[0] && lados[1]) || (lados[2] && lados[3])) {
          rua[y * W + x] = RUA.TRILHA;
          marca[y * W + x] = 1;
        }
      }

  // 4. as árvores: dos lados das trilhas e em volta dos lagos, no mato (cipreste, pinheiro e loureiro)
  const tipos = ['cipreste', 'pinheiro', 'pinheiro', 'loureiro'] as const;
  const trilha = (x: number, y: number) => v(x, y) === RUA.TRILHA || v(x, y) === RUA.GRAMA;
  let n = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (v(x, y) !== RUA.FORA) continue;
      let perto = false;
      for (let dy = -2; dy <= 2 && !perto; dy++) for (let dx = -2; dx <= 2 && !perto; dx++) if (Math.abs(dx) + Math.abs(dy) >= 2 && trilha(x + dx, y + dy)) perto = true;
      if (!perto || trilha(x - 1, y) || trilha(x + 1, y) || trilha(x, y - 1) || trilha(x, y + 1)) continue;
      if (ruido(x, y, 11) > 0.22) continue;
      // logo embaixo da trilha, a copa da árvore tamparia o gladiador: ali não tem árvore
      let tampa = false;
      for (let dy = 1; dy <= 3 && !tampa; dy++) for (let dx = -1; dx <= 1 && !tampa; dx++) if (trilha(x + dx, y - dy)) tampa = true;
      if (tampa) continue;
      rua[y * W + x] = RUA.ARVORE;
      marca[y * W + x] = 3;
      enfeites.push({ id: `mato-${n++}`, tipo: tipos[Math.floor(ruido(x, y, 12) * tipos.length)]!, x, y });
    }
  // os bancos das clareiras
  for (const c of CLAREIRAS) {
    const bx = Math.round(c.x) - 1;
    const by = Math.round(c.y) - 2;
    if ([0, 1, 2].every((k) => v(bx + k, by) === RUA.GRAMA) && [0, 1, 2].every((k) => v(bx + k, by + 1) === RUA.GRAMA)) {
      for (let k = 0; k < 3; k++) {
        rua[by * W + bx + k] = RUA.BANCO;
        marca[by * W + bx + k] = 1;
      }
      enfeites.push({ id: `banco-${c.id}`, tipo: 'banco', x: bx, y: by });
    }
  }
  return { enfeites, coisas, marca };
}

/** A linha do meio de cada trilha, de meio em meio quadradinho (a mesma torta que o desenho). */
function amostrasDaTrilha(t: (typeof TRILHAS)[number]): Ponto[] {
  const ruido = (x: number, y: number, k: number) => {
    const s = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453;
    return s - Math.floor(s);
  };
  const lista: Ponto[] = [];
  for (let i = 0; i + 1 < t.pontos.length; i++) {
    const [x0, y0] = t.pontos[i]!;
    const [x1, y1] = t.pontos[i + 1]!;
    const comp = Math.hypot(x1 - x0, y1 - y0);
    const nx = -(y1 - y0) / (comp || 1);
    const ny = (x1 - x0) / (comp || 1);
    const passos = Math.max(1, Math.ceil(comp * 2));
    const onda = 0.9 + ruido(x0, y0, i) * 1.1;
    for (let k = i ? 1 : 0; k <= passos; k++) {
      const f = k / passos;
      const lado = Math.sin(f * Math.PI) * Math.sin(f * Math.PI * 2 + i) * onda;
      lista.push([x0 + (x1 - x0) * f + nx * lado, y0 + (y1 - y0) * f + ny * lado]);
    }
  }
  return lista;
}

/**
 * Monta os patamares de tudo (depois do muro em volta da cidade): a distância até a rua mais perto decide o
 * patamar do mato; as trilhas sobem devagar (nunca mais alto que o mato em volta); a beirada da trilha fica
 * na altura dela; os lagos ficam no fundo. `fora` diz onde não tem montanha (o morro do Observatório já
 * tem a altura dele).
 */
export function montarRelevoDosMorros(rua: Uint8Array, W: number, H: number, marca: Uint8Array, fora: (x: number, y: number) => boolean) {
  NW = W;
  NH = H;
  const nivel = new Float32Array(W * H);
  const mato = (v: number) => v === RUA.FORA || v === RUA.MURO || v === RUA.SEBE;
  const cidade = (k: number) => (marca[k] === 2 ? true : marca[k] ? false : !mato(rua[k]!));
  // a distância até a cidade (andando em 8 direções), com um pouco de torto
  const d = new Float32Array(W * H).fill(1e9);
  const fila: number[] = [];
  for (let k = 0; k < W * H; k++) if (cidade(k)) {
    d[k] = 0;
    fila.push(k);
  }
  for (let q = 0; q < fila.length; q++) {
    const k = fila[q]!;
    const x = k % W;
    const y = (k / W) | 0;
    for (const [dx, dy, c] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [-1, 1, 1.41], [1, -1, 1.41], [-1, -1, 1.41]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (d[j]! > d[k]! + c + 0.01) {
        d[j] = d[k]! + c;
        fila.push(j);
      }
    }
  }
  const ruido = (x: number, y: number) => Math.sin(x * 0.37 + Math.sin(y * 0.23) * 2) * 0.5 + Math.sin(y * 0.31 + x * 0.11) * 0.5;
  const patamar = (x: number, y: number) => {
    if (fora(x, y)) return 0;
    const k = y * W + x;
    const dd = d[k]! + ruido(x, y) * 1.6;
    return Math.max(0, Math.min(MAIS_ALTO, Math.floor((dd - 2) / 3.4)));
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (mato(rua[k]!) || marca[k] === 3) nivel[k] = patamar(x, y);
    }
  // as trilhas: sobem devagar a partir da rua; nunca passam do mato em volta; descem devagar também
  const perto = (x: number, y: number) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const nx = Math.round(x) + dx;
      const ny = Math.round(y) + dy;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H && cidade(ny * W + nx)) return true;
    }
    return false;
  };
  const melhor = new Float32Array(W * H).fill(1e9);
  for (const t of TRILHAS) {
    const a = amostrasDaTrilha(t);
    const teto = a.map(([x, y]) => patamar(Math.floor(x), Math.floor(y)));
    const n = teto.slice();
    if (perto(a[0]![0], a[0]![1])) n[0] = 0;
    if (perto(a[a.length - 1]![0], a[a.length - 1]![1])) n[n.length - 1] = 0;
    const passo = SUBIDA * 0.5;
    for (let i = 1; i < n.length; i++) n[i] = Math.min(n[i]!, n[i - 1]! + passo);
    for (let i = n.length - 2; i >= 0; i--) n[i] = Math.min(n[i]!, n[i + 1]! + passo);
    // cada quadradinho da trilha (e da clareira) pega a altura da amostra mais perto
    for (let i = 0; i < a.length; i++) {
      const [cx, cy] = a[i]!;
      for (let y = Math.floor(cy - 4); y <= Math.ceil(cy + 4); y++)
        for (let x = Math.floor(cx - 4); x <= Math.ceil(cx + 4); x++) {
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const k = y * W + x;
          if (marca[k] !== 1) continue;
          const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
          if (dist < melhor[k]!) {
            melhor[k] = dist;
            nivel[k] = n[i]!;
          }
        }
    }
  }
  // a beirada da trilha (a cerca viva) fica na altura da trilha do lado
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (rua[k] !== RUA.SEBE && rua[k] !== RUA.MURO) continue;
      let m = -1;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
        const j = (y + dy) * W + x + dx;
        if (x + dx < 0 || y + dy < 0 || x + dx >= W || y + dy >= H) continue;
        if (marca[j] === 1) m = Math.max(m, nivel[j]!);
      }
      if (m >= 0) nivel[k] = m;
    }
  NIVEL = nivel;
  // os cantos: o menor patamar dos quatro quadradinhos em volta
  const cantos = new Float32Array((W + 1) * (H + 1));
  for (let j = 0; j <= H; j++)
    for (let i = 0; i <= W; i++) {
      let m = 1e9;
      for (const [a, b] of [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]] as const) if (a >= 0 && b >= 0 && a < W && b < H) m = Math.min(m, nivel[b * W + a]!);
      cantos[j * (W + 1) + i] = m === 1e9 ? 0 : m;
    }
  CANTOS = cantos;
}
