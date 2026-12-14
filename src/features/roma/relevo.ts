/**
 * O RELEVO DE ROMA EM 3D (teste, 04/12/2026): a altura do chão em cada ponto e onde a câmera vira para a
 * diagonal. No teste, só o morro do Observatório, em DEGRAUS com paredes de rocha (como no desenho que o
 * Lucas aprovou): do Fórum lá embaixo até o Observatório lá em cima. A caminhada continua a mesma (o mapa do
 * jogo é plano); o morro é só o que se vê, e o gladiador sobe junto.
 */

import { BLOCOS } from '@/game/roma/blocos';
import { costa, noRio } from '@/game/roma/geografia';
import { alturaDosMorros } from '@/game/roma/morros';
import { ALTURA, LARGURA } from '@/game/roma/romaNova';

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
 * O RELEVO DA CIDADE INTEIRA (05/12/2026, o Lucas: "meu objetivo é chegar no relevo pra poder aplicar no
 * mapa inteiro"). Cada bairro fica na sua altura: o rio, a ilha, o Trastevere, a Margem Velha e Óstia lá
 * embaixo, na altura da água; o Campo de Marte um pouco acima; o Fórum, o Coliseu e a Via Ápia no meio;
 * a Baixada mais alta, subindo para o morro do Observatório; e o Palatino, o monte dos palácios, bem lá em
 * cima, com o Circo Máximo no vale embaixo dele. Entre um bairro e o outro o chão vai subindo devagar
 * (rampas compridas pelas ruas que ligam os bairros), nunca um degrau de repente. A caminhada continua a
 * mesma (o mapa do jogo é plano): é o que se vê, e o gladiador sobe e desce junto.
 */
export const NIVEL_DOS_BAIRROS: Record<string, number> = {
  // 07/12/2026, o Lucas: "relevo, a gente tem que botar relevo": as alturas dobraram (Roma em cima das colinas)
  observatorio: 5,
  baixada: 5,
  campo: 1,
  forum: 2.2,
  leste: 3.4,
  ludus: 3.4,
  apia: 2.6,
  palatino: 6.2,
  circo: 1.6,
  trastevere: 0,
  ilha: 0,
  porto: 0,
};
/** A linha (no mapa de antes) que separa o Palatino (em cima) do Circo (embaixo), dentro do bloco do sul. */
const FIM_DO_PALATINO = 110;

let campo: Float32Array | null = null;
function montarRelevo(): Float32Array {
  const W = LARGURA;
  const H = ALTURA;
  const alvo = new Float32Array(W * H).fill(NaN);
  for (const b of BLOCOS)
    for (const [x0, y0, x1, y1] of b.partes)
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const nivel = b.id === 'sul' ? (y <= FIM_DO_PALATINO ? NIVEL_DOS_BAIRROS.palatino! : NIVEL_DOS_BAIRROS.circo!) : NIVEL_DOS_BAIRROS[b.id]!;
          alvo[(y + b.d[1]) * W + x + b.d[0]] = nivel;
        }
  // o rio, a Margem Velha, Óstia e a praia: na altura da água
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (noRio(x, y) || y >= costa(x) - 12) alvo[k] = 0;
      else if (Number.isNaN(alvo[k]!) && x < 50) alvo[k] = 0;
    }
  // o miolo de cada bairro fica plano (onde tudo em volta, até 7 quadradinhos, é o mesmo bairro); a beira
  // dos bairros, as ruas que ligam um no outro e o campo entre eles ficam livres para virar rampa
  const fixo = new Uint8Array(W * H);
  const M = 7;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      const v = alvo[k]!;
      if (Number.isNaN(v)) continue;
      if (v === 0 && (noRio(x, y) || y >= costa(x) - 12 || x < 50)) {
        fixo[k] = 1;
        continue;
      }
      let igual = true;
      for (let dy = -M; dy <= M && igual; dy++)
        for (let dx = -M; dx <= M; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H || alvo[ny * W + nx] !== v) {
            igual = false;
            break;
          }
        }
      if (igual) fixo[k] = 1;
    }
  // para começar, cada quadradinho solto pega a altura do miolo mais perto
  const a = new Float32Array(W * H);
  const visto = new Uint8Array(W * H);
  const fila: number[] = [];
  for (let k = 0; k < W * H; k++)
    if (fixo[k]) {
      a[k] = alvo[k]!;
      visto[k] = 1;
      fila.push(k);
    }
  for (let i = 0; i < fila.length; i++) {
    const k = fila[i]!;
    const x = k % W;
    const y = (k / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (visto[j]) continue;
      visto[j] = 1;
      a[j] = a[k]!;
      fila.push(j);
    }
  }
  // e depois as rampas: cada quadradinho solto vira a média dos vizinhos, muitas vezes, até o chão ficar
  // liso, subindo por igual de um miolo para o outro
  for (let volta = 0; volta < 260; volta++)
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const k = y * W + x;
        if (fixo[k]) continue;
        const media = (a[y * W + Math.max(0, x - 1)]! + a[y * W + Math.min(W - 1, x + 1)]! + a[Math.max(0, y - 1) * W + x]! + a[Math.min(H - 1, y + 1) * W + x]!) / 4;
        a[k] = a[k]! + 1.85 * (media - a[k]!);
      }
  return a;
}

/** A altura da cidade (sem o morro) num ponto qualquer, suave entre os quadradinhos. */
export function alturaDaCidade(x: number, y: number): number {
  campo ??= montarRelevo();
  const W = LARGURA;
  const fx = Math.max(0, Math.min(W - 1.001, x - 0.5));
  const fy = Math.max(0, Math.min(ALTURA - 1.001, y - 0.5));
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const v = (xx: number, yy: number) => campo![yy * W + xx]!;
  return (v(x0, y0) * (1 - tx) + v(x0 + 1, y0) * tx) * (1 - ty) + (v(x0, y0 + 1) * (1 - tx) + v(x0 + 1, y0 + 1) * tx) * ty;
}

/** A altura do pé do morro (o morro em 3D é montado a partir dela). */
export const BASE_DO_MORRO = () => alturaDaCidade((ESCADARIA.x0 + MORRO.x1) / 2, ENCOSTA.baixo);

export function alturaDoChao(x: number, y: number): number {
  return alturaDaCidade(x, y) + alturaDoMorro(x, y) + alturaDosMorros(x, y);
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
  { id: 'farol', x0: 6, x1: 20, y0: 214, y1: 228, lado: 1, longe: 22, olhaAlto: 15 },
  // ÓSTIA VIRADA PARA O MAR (06/12/2026, combinado com o Lucas): na cidade de Óstia, na praia e no porto a
  // câmera fica do lado da terra e olha para o sul: o mar, a praia, o porto e o farol ficam na frente
  { id: 'ostia-mar', x0: 2, x1: 46, y0: 190, y1: 231, lado: 1, giro: Math.PI },
];

/** A inclinação da câmera numa zona, nesse lugar (a da zona, ou a do pedaço onde ela sobe); sem nenhuma, undefined. */
export function elevDaZona(z: ZonaDaCurva, x: number, y: number): number | undefined {
  const s = z.sobeAoNorte;
  if (!s || z.elev === undefined) return z.elev;
  const t = suave(s.y + 2, s.y - 1, y) * suave(s.x0 - 2, s.x0 + 1, x) * suave(s.x1 + 2, s.x1 - 1, x);
  return z.elev + (s.elev - z.elev) * t;
}

/** A zona aqui (ou nenhuma) e o quanto já se está dentro dela (0 a 1, suave na beirada). */
export function zonaDaCurva(x: number, y: number): { zona: ZonaDaCurva; peso: number } | null {
  for (const z of ZONAS_DA_CURVA) {
    const peso = suave(z.y1 + 3, z.y1 - 4, y) * suave(z.y0 - 4, z.y0 + 3, y) * suave(z.x0 - 4, z.x0 + 4, x) * suave(z.x1 + 4, z.x1 - 4, x);
    if (peso > 0) return { zona: z, peso };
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
