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

/** A forma de cada morro (para o relevo): o meio, o tamanho, a altura e o jeito torto da beirada. */
export interface Morro {
  id: string;
  x: number;
  y: number;
  raio: number;
  altura: number;
  torto: number;
}

export const MORROS: Morro[] = [
  { id: 'celio', x: 246, y: 177, raio: 12, altura: 3.2, torto: 1.3 },
  { id: 'esquilino', x: 291, y: 93, raio: 22, altura: 4.4, torto: 2.1 },
  { id: 'aventino', x: 174, y: 221, raio: 14, altura: 3.0, torto: 3.4 },
  { id: 'janiculo', x: 22, y: 20, raio: 19, altura: 3.6, torto: 4.7 },
];

/** A altura que os morros somam num ponto (a beirada é torta e o topo é quase plano, como morro de verdade). */
export function alturaDosMorros(x: number, y: number): number {
  let h = 0;
  for (const m of MORROS) {
    const dx = x - m.x;
    const dy = y - m.y;
    const d = Math.hypot(dx, dy);
    if (d > m.raio * 1.35) continue;
    const a = Math.atan2(dy, dx);
    const r = m.raio * (1 + 0.16 * Math.sin(3 * a + m.torto) + 0.09 * Math.sin(5 * a + m.torto * 2.3) + 0.05 * Math.sin(9 * a + m.torto * 0.7));
    const t = Math.max(0, Math.min(1, (1 - d / r) / 0.72));
    // a encosta sobe devagar no começo, mais forte no meio e acalma no topo; umas ondinhas no chão
    const forma = t * t * (3 - 2 * t);
    h += m.altura * forma + (forma > 0 && forma < 1 ? 0.18 * Math.sin(x * 0.9 + y * 0.7 + m.torto) * forma * (1 - forma) * 4 : 0);
  }
  return h;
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
  { id: 'alto-aventino', x: 174, y: 222, raio: 2.6, texto: 'O alto do Aventino. Lá embaixo, o vapor das Termas subindo devagar. Mais longe, o mar brilhando atrás de Óstia.' },
  { id: 'alto-janiculo', x: 22, y: 19, raio: 2.8, texto: 'O alto do Janículo, do outro lado do rio. Roma inteira aparece daqui: o Tibre em curva, a ilha, o Fórum, o Coliseu e, bem no alto, o Observatório.' },
];

/** Monta os morros e os bosques no mapa: as trilhas, as clareiras, os lagos e as árvores. */
export function montarMorros(rua: Uint8Array, W: number, H: number): { enfeites: Enfeite[]; coisas: CoisaRoma[] } {
  const em = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
  const v = (x: number, y: number) => (em(x, y) ? rua[y * W + x]! : -1);
  const pode = (x: number, y: number) => v(x, y) === RUA.FORA || v(x, y) === RUA.MURO || v(x, y) === RUA.MURETA;
  const pinta = (x: number, y: number, t: number) => {
    if (em(x, y) && pode(x, y)) rua[y * W + x] = t;
  };
  const ruido = (x: number, y: number, k: number) => {
    const s = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453;
    return s - Math.floor(s);
  };
  const enfeites: Enfeite[] = [];
  const coisas: CoisaRoma[] = [];

  // 1. os lagos: a água com a beirada torta, e a margem de terra em volta (dá para dar a volta no lago)
  for (const l of LAGOS) {
    for (let y = Math.floor(l.y - l.ry * 1.8); y <= Math.ceil(l.y + l.ry * 1.8); y++)
      for (let x = Math.floor(l.x - l.rx * 1.8); x <= Math.ceil(l.x + l.rx * 1.8); x++) {
        const a = Math.atan2(y + 0.5 - l.y, x + 0.5 - l.x);
        const torto = 1 + 0.12 * Math.sin(3 * a + l.torto) + 0.07 * Math.sin(7 * a + l.torto * 2);
        const d = Math.hypot((x + 0.5 - l.x) / l.rx, (y + 0.5 - l.y) / l.ry) / torto;
        if (d <= 1) pinta(x, y, RUA.LAGO);
        else if (d <= 1.32 + ruido(x, y, 1) * 0.12) pinta(x, y, RUA.TRILHA);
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
          for (let x = Math.floor(cx - larg); x <= Math.ceil(cx + larg); x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= larg * 0.62) pinta(x, y, RUA.TRILHA);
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
      enfeites.push({ id: `mato-${n++}`, tipo: tipos[Math.floor(ruido(x, y, 12) * tipos.length)]!, x, y });
    }
  // os bancos das clareiras
  for (const c of CLAREIRAS) {
    const bx = Math.round(c.x) - 1;
    const by = Math.round(c.y) - 2;
    if ([0, 1, 2].every((k) => v(bx + k, by) === RUA.GRAMA) && [0, 1, 2].every((k) => v(bx + k, by + 1) === RUA.GRAMA)) {
      for (let k = 0; k < 3; k++) rua[by * W + bx + k] = RUA.BANCO;
      enfeites.push({ id: `banco-${c.id}`, tipo: 'banco', x: bx, y: by });
    }
  }
  return { enfeites, coisas };
}
