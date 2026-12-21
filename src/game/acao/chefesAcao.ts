import { ARENA, conhece, evento, golpearHeroi, naMarca, novoInimigo, zDasMarcas, type Adereco, type EstadoAcao, type Inimigo, type Projetil, marcarSombra, pertoNoChao, seguirSombra } from './motor';
import type { DefAdereco, TemaArena } from './temas';

/**
 * OS CHEFÕES FEITOS À MÃO (29/11/2026, o Lucas: "cada chefão personalizado, nada de só mudar o nome").
 * Cada um tem a arena dele, as coisas do cenário dele, 3 fases, os golpes dele e UM TRUQUE que é só dele:
 * - Pretor de Aço: o escudo segura tudo de frente; a investida para numa COLUNA (e ele fica tonto);
 * - Titã: pisões, o raio do olho que varre o chão e a RESPOSTA ÚNICA (golpe aprendido não entra e ele revida);
 * - ... (um por chefão, explicado em cima de cada um).
 * O jeito de andar é o mesmo para todos: chega na distância que gosta, escolhe o golpe da fase, AVISA (o chão
 * marca, ele brilha e o nome do golpe aparece), golpeia e descansa. O que muda é tudo o resto.
 */

// ---------- as peças que os chefões usam ----------
type Passo = (s: EstadoAcao, i: Inimigo, dt: number) => boolean | void;
export interface GolpeChefe {
  /** Quanto tempo avisa antes (segundos). */
  aviso: number;
  /** Quanto tempo dura o golpe depois do aviso. */
  dura: number;
  /** Na hora do aviso: marcar o chão, mirar. */
  prepara?: (s: EstadoAcao, i: Inimigo) => void;
  /** Quando o aviso acaba: o golpe acontece. */
  comeca: (s: EstadoAcao, i: Inimigo) => void;
  /** A cada quadro do golpe; devolve true quando acabou antes da hora. */
  passo?: Passo;
  /** Só pode quando... (senão pula para o próximo). */
  pode?: (s: EstadoAcao, i: Inimigo) => boolean;
}
export interface ChefeAcao {
  tema: TemaArena;
  escuro?: boolean;
  vida: number;
  tamanho: number;
  cor: string;
  /** A distância de que ele gosta e a velocidade de andar. */
  distancia: number;
  vel: number;
  /** A pausa depois de cada golpe. */
  pausa?: number;
  /** Os golpes de cada fase, na ordem (repete). */
  ordem: string[][];
  golpes: Record<string, GolpeChefe>;
  /** O texto do aviso de cada golpe. */
  avisos: Record<string, string>;
  /** As coisas do cenário (e onde ficam); sem isso, as do lugar. */
  aderecos?: [DefAdereco, number][];
  /** Uma barra a mais na tela (o ritmo do tambor, a cobiça do Cobrador...). */
  medidor?: { nome: string; cor: string; max: number };
  /** A cópia (ilusão): o desenho e o tiro fraco dela. */
  copia?: { forma?: string; tiro: (s: EstadoAcao, c: Inimigo) => void };
  /** Antes do jeito de sempre: devolve true quando cuidou do quadro (mergulhado, no ritmo...). */
  antes?: (s: EstadoAcao, i: Inimigo, dist: number, dt: number) => boolean;
  /** Quando apanha: devolve o dano (0 = não entrou) ou undefined (normal). */
  apanhou?: (s: EstadoAcao, i: Inimigo, dano: number, resposta: string) => number | undefined;
  /** Quando você usa uma coisa do cenário: devolve true se ele cuidou. */
  usouAdereco?: (s: EstadoAcao, i: Inimigo, a: Adereco) => boolean;
  /** Uma dica curta (aparece no protótipo). */
  dica: string;
}

const borda = (x: number) => Math.max(1, Math.min(ARENA.largura - 1, x));
const deFrente = (s: EstadoAcao, i: Inimigo) => Math.sign(s.heroi.x - i.x) === i.dir;
const QUEBRA = new Set(['forte', 'ar', 'giro', 'correndo', 'devolver', 'especial', 'cenario', 'reflexo']);

/** Marca lugares no chão (o golpe cai ali depois do aviso). */
export function marcar(i: Inimigo, xs: number[]) {
  i.alvos = xs.map(borda);
  i.alvosZ = zDasMarcas(i.alvos);
}
/** Sobe uma coluna (de fogo, água, pedra, sombra, luz) em cada marca. */
export function pilares(s: EstadoAcao, i: Inimigo, dano: number, forma: string, raio = 0.9) {
  (i.alvos ?? []).forEach((x, k) => pilarAqui(s, i, x, dano, forma, raio, false, i.alvosZ?.[k]));
  i.alvos = undefined;
  i.alvosZ = undefined;
}
/** Uma coisa despenca em cada marca (gaveta, âncora, pedra, moeda...). */
export function despencar(s: EstadoAcao, i: Inimigo, dano: number, forma: string, raio = 0.9) {
  (i.alvos ?? []).forEach((x, k) => {
    const z = i.alvosZ?.[k];
    evento(s, 'cai', x, 0, raio, forma, z);
    if (naMarca(s, x, z, raio) && s.heroi.y < 2.4) golpearHeroi(s, dano, x, false, i);
  });
  i.alvos = undefined;
  i.alvosZ = undefined;
}
/** Tiro reto na altura y (baixo: pule; alto: fique no chão). */
export function tiroReto(s: EstadoAcao, i: Inimigo, y: number, dano: number, forma: string, vel = 8, fogo = false) {
  const dir = s.heroi.x < i.x ? -1 : 1;
  s.seq += 1;
  s.projeteis.push({ id: s.seq, tipo: 'tiro', x: i.x + dir * 0.9, y, vx: dir * vel, vy: 0, dano, de: 'inimigo', resta: 24, acertou: [], forma, fogo });
}
/** Tiro em arco que cai em alvoX depois de `tempo` segundos. */
export function tiroArco(s: EstadoAcao, i: Inimigo, alvoX: number, dano: number, forma: string, tempo = 1.1, fogo = false, y0 = 2.6) {
  const g = 12;
  s.seq += 1;
  s.projeteis.push({ id: s.seq, tipo: 'tiro', x: i.x, y: y0, vx: (borda(alvoX) - i.x) / tempo, vy: (-y0 + 0.5 * g * tempo * tempo) / tempo, dano, de: 'inimigo', resta: 40, acertou: [], forma, gravidade: g, fogo });
}
/** Um raio que VARRE o chão (baixo: pule) ou o ar (alto: fique no chão) de `de` até `para`. */
export function varrer(s: EstadoAcao, i: Inimigo, de: number, para: number, dur: number, alto: boolean, dano: number, forma: string) {
  i.varre = { x: de, vx: (para - de) / dur, ate: s.t + dur, alto, dano, acertou: false, forma };
}
/** Fica cansado (o dano entra 50% mais). */
export function cansar(s: EstadoAcao, i: Inimigo, seg: number) {
  i.escondido = false;
  i.estado = 'atordoado';
  i.ataque = null;
  i.golpe = undefined;
  i.vx = 0;
  i.estadoAte = s.t + seg;
  evento(s, 'cansado', i.x, 3);
}
/** Some e aparece em vários lugares: só o verdadeiro tem sombra (as cópias somem com um golpe ou com luz). */
export function chamarCopias(s: EstadoAcao, i: Inimigo, n: number, dura = 7) {
  const h = s.heroi;
  const lugares = [3, 7.5, 12.5, 17].map((x) => ((x + i.vez * 1.9) % (ARENA.largura - 2)) + 1).filter((x) => Math.abs(x - h.x) > 2.4);
  while (lugares.length < n) lugares.push(h.x < ARENA.largura / 2 ? ARENA.largura - 1.5 - lugares.length : 1.5 + lugares.length);
  evento(s, 'sumiu', i.x, 1.4);
  const real = (i.vez * 7) % n;
  i.x = lugares[real]!;
  let k = 0;
  for (let c = 0; c < n; c++) {
    if (c === real) continue;
    s.seq += 1;
    k += 1;
    const x = lugares[c]!;
    s.inimigos.push({ ...novoInimigo(i.tipo, x, `copia-${s.seq}`, s.t + 0.8 + k * 0.5), chefe: i.chefe, vida: 1, vidaMax: 1, copia: true, alvoX: s.t + dura, dir: h.x < x ? -1 : 1, fase: i.fase });
    evento(s, 'sumiu', x, 1.4);
  }
  evento(s, 'sumiu', i.x, 1.4);
}
const vivos = (s: EstadoAcao, tipo: Inimigo['tipo']) => s.inimigos.filter((x) => x.tipo === tipo && x.estado !== 'morto').length;

/** Um tiro solto: sai de (x, y) com velocidade (vx, vy). `marca` vai em `acertou` (o golpe acha o tiro dele depois). */
function tiro(s: EstadoAcao, x: number, y: number, vx: number, vy: number, dano: number, forma: string, extra: Partial<Projetil> = {}) {
  s.seq += 1;
  s.projeteis.push({ id: s.seq, tipo: 'tiro', x, y, vx, vy, dano, de: 'inimigo', resta: 40, acertou: [], forma, ...extra });
}
const tirosCom = (s: EstadoAcao, marca: string) => s.projeteis.filter((p) => p.de === 'inimigo' && p.acertou.includes(marca));
/** Uma coluna que sobe só ali (pulo escapa quando `baixo`). */
function pilarAqui(s: EstadoAcao, i: Inimigo, x: number, dano: number, forma: string, raio: number, baixo = false, z?: number) {
  evento(s, 'pilar', x, 0, raio, forma, z);
  if (naMarca(s, x, z, raio) && s.heroi.y < (baixo ? 1.2 : 2.4)) golpearHeroi(s, dano, x, forma === 'fogo', i);
}

// ---------- os chefões ----------
const COLUNA: DefAdereco = { nome: 'COLUNA', efeito: 'coluna', desenho: 'coluna' };
const FONTE: DefAdereco = { nome: 'FONTE', efeito: 'cura', desenho: 'fonte' };
const FLORES: DefAdereco = { nome: 'FLORES DA PLATEIA', efeito: 'cura', desenho: 'flores' };
const JARRO: DefAdereco = { nome: 'JARRO DE ÓLEO', efeito: 'explode', desenho: 'barril' };
const ESPELHO: DefAdereco = { nome: 'ESPELHO DE BRONZE', efeito: 'clarao', desenho: 'espelho' };
const BARRIL: DefAdereco = { nome: 'BARRIL DE PÓLVORA', efeito: 'explode', desenho: 'barril' };
const CAIXOTES: DefAdereco = { nome: 'CAIXOTES', efeito: 'mastro', desenho: 'caixote' };
const GANCHO: DefAdereco = { nome: 'GANCHO DO GUINDASTE', efeito: 'cai', desenho: 'gancho' };
const TAMBOR: DefAdereco = { nome: 'TAMBOR DAS GALÉS', efeito: 'tambor', desenho: 'tambor' };
const AGUA_DOCE: DefAdereco = { nome: 'BARRIL DE ÁGUA', efeito: 'cura', desenho: 'barril' };
const MASTRO: DefAdereco = { nome: 'MASTRO', efeito: 'mastro', desenho: 'mastro' };
const CANHAO: DefAdereco = { nome: 'CANHÃO DO CONVÉS', efeito: 'explode', desenho: 'canhao' };
const BARRACA: DefAdereco = { nome: 'BARRIL DA FEIRA', efeito: 'explode', desenho: 'barril' };
const LANTERNA: DefAdereco = { nome: 'LANTERNA', efeito: 'clarao', desenho: 'tocha' };
const CHAMINE: DefAdereco = { nome: 'CHAMINÉ', efeito: 'chamine', desenho: 'chamine' };
const COMPORTA: DefAdereco = { nome: 'COMPORTA', efeito: 'comporta', desenho: 'comporta' };
const CANAL: DefAdereco = { nome: 'ÁGUA DO CANAL', efeito: 'cura', desenho: 'fonte' };
const BRASEIRO: DefAdereco = { nome: 'BRASEIRO', efeito: 'explode', desenho: 'tocha' };
const TOCHA: DefAdereco = { nome: 'TOCHA', efeito: 'clarao', desenho: 'tocha' };
const PEDRA_SOLTA: DefAdereco = { nome: 'PEDRA SOLTA', efeito: 'cai', desenho: 'pedra' };
/** Perto de um espelho aceso (a luz do Gigante)? */
const iluminado = (s: EstadoAcao, x: number) => s.aderecos.some((a) => (a.luzAte ?? 0) > s.t && Math.abs(a.x - x) < 3.5);

/** O golpe dele que acerta e ROUBA (o Cobrador): leva o seu Ânimo para a cobiça dele. */
function cobrar(s: EstadoAcao, i: Inimigo, dano: number) {
  if (golpearHeroi(s, dano, i.x, false, i) === 'acertou') {
    const leva = Math.min(s.heroi.animo, 25);
    s.heroi.animo -= leva;
    i.medidor = Math.min(100, (i.medidor ?? 0) + 20 + leva);
    evento(s, 'roubou', s.heroi.x, 2.8);
  }
}

/** Ondas pelo chão, saindo dele para os dois lados (pule). */
function ondas(s: EstadoAcao, i: Inimigo, dano: number, vel = 6.5) {
  for (const lado of [-1, 1]) {
    s.seq += 1;
    s.projeteis.push({ id: s.seq, tipo: 'onda', x: i.x + lado * 1.4, y: 0.3, vx: lado * vel, vy: 0, dano, de: 'inimigo', resta: 22, acertou: [] });
  }
}
/** Uma rajada de tiros retos, um atrás do outro (comboResta conta quantos faltam). */
function rajada(n: number, y: (k: number) => number, dano: number, forma: string, vel = 9, intervalo = 0.3): Pick<GolpeChefe, 'comeca' | 'passo'> {
  return {
    comeca: (s, i) => {
      i.comboResta = n;
      i.ate = s.t;
    },
    passo: (s, i) => {
      if ((i.comboResta ?? 0) > 0 && s.t >= (i.ate ?? 0)) {
        tiroReto(s, i, y(n - (i.comboResta ?? 0)), dano, forma, vel);
        i.comboResta = (i.comboResta ?? 0) - 1;
        i.ate = s.t + intervalo;
      }
    },
  };
}

/** O TITÃ (o Censor): um jeito para as três versões (Cassius, Octavius com correntes, Helios no escuro com cópias). */
function tita(versao: 'cassius' | 'octavius' | 'helios'): ChefeAcao {
  const correntes = versao === 'octavius';
  const copias = versao === 'helios';
  return {
    tema: 'coliseu',
    escuro: copias,
    vida: versao === 'cassius' ? 480 : 520,
    tamanho: 4,
    cor: '#ff3a3a',
    distancia: 4,
    vel: 1,
    pausa: 1,
    aderecos: copias ? [[ESPELHO, 4.5], [FLORES, 10], [ESPELHO, 15.5]] : [[FLORES, 4.5], [JARRO, 15]],
    ordem: [
      ['pisoes', 'punho', 'raio', ...(correntes ? ['correntes'] : [])],
      ['raio', 'pisoes', ...(copias ? ['reflexos'] : []), 'chuva', 'punho', ...(correntes ? ['correntes'] : [])],
      ['pisoes', ...(correntes ? ['correntes'] : []), 'raio', ...(copias ? ['reflexos'] : []), 'chuva', 'pisoes', 'punho'],
    ],
    golpes: {
      pisoes: {
        aviso: 1,
        dura: 0.6,
        prepara: (s, i) => marcar(i, [s.heroi.x, s.heroi.x + 2.4, s.heroi.x - 2.4]),
        comeca: (s, i) => {
          pilares(s, i, 18, 'pedra', 1);
          evento(s, 'impacto', i.x, 0, 1.6);
        },
      },
      punho: {
        aviso: 0.7,
        dura: 0.35,
        comeca: (s, i) => {
          if (deFrente(s, i) || true) if (pertoNoChao(s, i, 3.2) && s.heroi.y < 1.8) golpearHeroi(s, 20, i.x, false, i);
        },
      },
      raio: {
        // o olho acende e o raio varre o chão até o outro lado; depois ele PARA (cansado): é a hora de bater
        aviso: 1.1,
        dura: 1.6,
        comeca: (s, i) => varrer(s, i, i.x + i.dir * 1.2, i.dir < 0 ? 0 : ARENA.largura, 1.5, false, 18, 'olho'),
        passo: (s, i) => {
          if (s.t >= i.estadoAte - 0.05) {
            cansar(s, i, 1.8);
            return true;
          }
        },
      },
      chuva: {
        // as pedras da arquibancada caem (quatro marcas)
        aviso: 1,
        dura: 0.5,
        prepara: (s, i) => marcar(i, [s.heroi.x, s.heroi.x + 3, s.heroi.x - 3, s.heroi.x + (i.vez % 2 ? 5.5 : -5.5)]),
        comeca: (s, i) => despencar(s, i, 14, 'pedra', 0.9),
      },
      correntes: {
        // três correntes em leque: baixa (pule), alta (fique no chão), baixa (pule)
        aviso: 0.8,
        dura: 1,
        comeca: (s, i) => {
          i.comboResta = 3;
          i.ate = s.t;
        },
        passo: (s, i) => {
          if ((i.comboResta ?? 0) > 0 && s.t >= (i.ate ?? 0)) {
            const n = 3 - (i.comboResta ?? 0);
            tiroReto(s, i, n === 1 ? 1.9 : 0.6, 12, 'corrente', 9);
            i.comboResta = (i.comboResta ?? 0) - 1;
            i.ate = s.t + 0.35;
          }
        },
      },
      reflexos: {
        // os espelhos da arena devolvem a luz do olho: um reflexo baixo vem da esquerda e um alto vem da direita
        aviso: 0.9,
        dura: 1.4,
        comeca: (s) => {
          for (const [x, vx, y] of [[0.3, 8, 0.6], [ARENA.largura - 0.3, -8, 1.9]] as const) {
            s.seq += 1;
            s.projeteis.push({ id: s.seq, tipo: 'tiro', x, y, vx, vy: 0, dano: 12, de: 'inimigo', resta: 24, acertou: [], forma: 'luz' });
          }
        },
      },
    },
    avisos: {
      pisoes: 'PISÕES: SAIA DOS CÍRCULOS!',
      punho: 'PUNHO: DEFENDA OU SAIA DE PERTO!',
      raio: 'RAIO DO OLHO: PULE QUANDO ELE CHEGAR!',
      chuva: 'A ARQUIBANCADA CAI: SAIA DAS MARCAS!',
      correntes: 'CORRENTES: PULE A BAIXA, FIQUE NA ALTA!',
      reflexos: 'REFLEXOS DOS DOIS LADOS: PULE O BAIXO, FIQUE NO CHÃO NO ALTO!',
    },
    copia: { tiro: (s, c) => tiroReto(s, c, 0.6, 6, 'olho', 7) },
    // A RESPOSTA ÚNICA: o golpe que ele acabou de ver duas vezes (a memória, que esquece com o tempo) não entra,
    // e ele revida na hora
    apanhou: (s, i, dano, resposta) => {
      if (resposta !== 'especial' && resposta !== 'cenario' && conhece(s, resposta)) {
        evento(s, 'defendeu', i.x, 2.6);
        golpearHeroi(s, 10, i.x, false, i);
        return 0;
      }
      return dano;
    },
    dica: copias
      ? 'No escuro, bata nos espelhos para clarear. Os reflexos vêm dos dois lados: pule o baixo, fique no chão no alto. Varie os golpes.'
      : correntes
        ? 'Correntes: pule a baixa e fique no chão na alta. Varie os golpes: o que ele aprende não entra.'
        : 'Saia dos círculos, pule o raio do olho e bata quando ele parar. Varie os golpes: ele aprende.',
  };
}

export const CHEFES_ACAO: Record<string, ChefeAcao> = {
  /**
   * O PRETOR DE AÇO (Fórum): "o escudo que nunca ouviu". De frente, o escudo segura os golpes comuns (os que
   * quebram a guarda entram pela metade); pelas costas ou cansado, entra tudo. A INVESTIDA atravessa a arena:
   * se ele bater numa COLUNA, fica tonto (fique na frente de uma e saia na última hora). Fase 3: TESTUDO,
   * chama dois escudeiros.
   */
  'pretor-de-aco': {
    tema: 'forum',
    vida: 400,
    tamanho: 2.4,
    cor: '#c8c8d0',
    distancia: 3,
    vel: 1.6,
    aderecos: [[COLUNA, 5], [FONTE, 10], [COLUNA, 15]],
    ordem: [
      ['investida', 'lanca', 'pilum'],
      ['investida', 'pilum', 'lanca', 'investida'],
      ['testudo', 'investida', 'pilum', 'investida', 'lanca'],
    ],
    golpes: {
      investida: {
        aviso: 0.9,
        dura: 2.6,
        prepara: (s, i) => {
          i.dir = s.heroi.x < i.x ? -1 : 1;
        },
        comeca: (_s, i) => {
          i.vx = i.dir * 11;
          i.acertou = false;
        },
        passo: (s, i) => {
          i.vx = i.dir * 11;
          if (!i.acertou && pertoNoChao(s, i, 1.2) && s.heroi.y < 1.6) {
            i.acertou = true;
            golpearHeroi(s, 20, i.x, false, i);
          }
          const coluna = s.aderecos.find((a) => a.def.efeito === 'coluna' && Math.abs(a.x - i.x) < 0.9 && Math.sign(a.x - i.x) === i.dir);
          if (coluna) {
            i.vx = 0;
            i.x = coluna.x - i.dir * 0.9;
            evento(s, 'bateu', i.x, 3, undefined, 'BATEU NA COLUNA! AGORA!');
            evento(s, 'impacto', coluna.x, 0, 1.4);
            cansar(s, i, 3);
            return true;
          }
          if (i.x <= 1.2 || i.x >= ARENA.largura - 1.2) {
            i.vx = 0;
            evento(s, 'impacto', i.x, 0, 1);
            cansar(s, i, 0.7);
            return true;
          }
        },
      },
      lanca: {
        aviso: 0.6,
        dura: 0.35,
        comeca: (s, i) => {
          const dx = (s.heroi.x - i.x) * i.dir;
          if (dx > -0.2 && dx < 2.9 && s.heroi.y < 1.6) golpearHeroi(s, 16, i.x, false, i);
        },
      },
      pilum: {
        aviso: 0.7,
        dura: 0.4,
        comeca: (s, i) => tiroArco(s, i, s.heroi.x, 14, 'lanca', 1),
      },
      testudo: {
        aviso: 1,
        dura: 0.6,
        pode: (s) => vivos(s, 'pretoriano') < 2,
        comeca: (s) => {
          for (const x of [1.5, ARENA.largura - 1.5]) {
            s.seq += 1;
            s.inimigos.push({ ...novoInimigo('pretoriano', x, `escudeiro-${s.seq}`, s.t + 0.8), vida: 60, vidaMax: 60 });
            evento(s, 'sumiu', x, 1.4);
          }
        },
      },
    },
    avisos: {
      investida: 'INVESTIDA: FIQUE NA FRENTE DE UMA COLUNA E SAIA!',
      lanca: 'LANÇA: DEFENDA OU SAIA!',
      pilum: 'PILUM: CORRA DA SOMBRA!',
      testudo: 'TESTUDO: ELE CHAMOU OS ESCUDEIROS!',
    },
    apanhou: (s, i, dano, resposta) => {
      if (i.estado === 'atordoado' || !deFrente(s, i)) return dano;
      if (QUEBRA.has(resposta)) return Math.max(1, Math.round(dano / 2));
      evento(s, 'defendeu', i.x, 2.2);
      return 0;
    },
    dica: 'De frente o escudo segura. Faça a investida bater numa coluna (fique na frente e pule na hora) e bata nas costas.',
  },
  'censor-tita': tita('cassius'),
  'censor-tita-octavius': tita('octavius'),
  'censor-tita-helios': tita('helios'),

  /**
   * O ALMIRANTE FERRUGEM (porto): "o dono do porto". RAJADA de canhão na altura do peito (esconda atrás dos
   * CAIXOTES), ÂNCORA que despenca e fica presa no chão, e depois a CORRENTE da âncora: puxa você até ele (pule
   * ou segure com a defesa). Fase 2: CANHONAÇO em arco. O BARRIL DE PÓLVORA perto dele explode nele.
   */
  'almirante-ferrugem': {
    tema: 'porto',
    vida: 420,
    tamanho: 2.6,
    cor: '#c87a3a',
    distancia: 5,
    vel: 1.3,
    aderecos: [[CAIXOTES, 5], [BARRIL, 10.5], [GANCHO, 15]],
    ordem: [
      ['rajada', 'ancora', 'corrente'],
      ['rajada', 'canhonaco', 'ancora', 'corrente'],
      ['canhonaco', 'rajada', 'ancora', 'corrente', 'canhonaco'],
    ],
    golpes: {
      // O GANCHO (29/11/2026, golpe só dele): joga o gancho da âncora reto e ele VOLTA (pule na ida e na volta)
      rajada: {
        aviso: 0.8,
        dura: 1.7,
        comeca: (s, i) => {
          const dir = s.heroi.x < i.x ? -1 : 1;
          i.ate = s.t;
          tiro(s, i.x + dir * 0.9, 1, dir * 11, 0, 12, 'ancora', { resta: 60, acertou: ['gancho'] });
        },
        passo: (s, i) => {
          for (const p of tirosCom(s, 'gancho')) {
            if (!p.acertou.includes('volta') && s.t - (i.ate ?? 0) > 0.7) {
              p.vx = -p.vx;
              p.acertou.push('volta');
            }
            if (p.acertou.includes('volta') && Math.abs(p.x - i.x) < 0.8) p.resta = 0;
          }
        },
      },
      ancora: {
        aviso: 1,
        dura: 0.5,
        prepara: (s, i) => marcar(i, [s.heroi.x]),
        comeca: (s, i) => {
          const x = i.alvos?.[0];
          despencar(s, i, 22, 'ancora', 1.1);
          i.alvoX = x;
          evento(s, 'impacto', x ?? i.x, 0, 1.4);
        },
      },
      corrente: {
        aviso: 0.7,
        dura: 0.5,
        pode: (_s, i) => i.alvoX !== undefined,
        comeca: (s, i) => {
          const h = s.heroi;
          i.alvoX = undefined;
          if (h.y > 0.3 || s.t < h.esquivaAte) {
            evento(s, 'esquivou', h.x, 2.2);
            return;
          }
          if (h.defendendo) {
            evento(s, 'bloqueio', h.x, 2.2);
            return;
          }
          h.x = Math.max(0.5, Math.min(ARENA.largura - 0.5, i.x + (h.x < i.x ? -1.3 : 1.3)));
          evento(s, 'puxou', h.x, 2.2);
          golpearHeroi(s, 8, i.x, false, i);
        },
      },
      canhonaco: {
        aviso: 0.9,
        dura: 0.6,
        comeca: (s, i) => {
          for (const off of [0, -2.2, 2.2]) tiroArco(s, i, s.heroi.x + off, 14, 'bola', 1.1 + Math.abs(off) * 0.05);
        },
      },
    },
    avisos: {
      rajada: 'GANCHO: PULE NA IDA E NA VOLTA (OU ESCONDA NOS CAIXOTES)!',
      ancora: 'ÂNCORA: SAIA DA MARCA!',
      corrente: 'CORRENTE: PULE OU DEFENDA, SENÃO ELE PUXA!',
      canhonaco: 'CANHONAÇO: CORRA DAS SOMBRAS!',
    },
    dica: 'O gancho vai e volta: pule duas vezes (ou fique atrás dos caixotes), saia da âncora e pule quando ele puxar a corrente. O barril explode nele.',
  },

  /**
   * O FEITOR DO TAMBOR (galera na tempestade): "o ritmo das galés". Tudo acontece no RITMO do tambor: a cada
   * batida sai uma onda pequena; na TERCEIRA, uma onda grande. Perto dele, o CHICOTE. Fase 3: os RAIOS da
   * tempestade. Bata no TAMBOR DAS GALÉS: o ritmo quebra e ele fica perdido (cansado).
   */
  'feitor-tambor': {
    tema: 'navio',
    vida: 400,
    tamanho: 2.4,
    cor: '#e8d8b0',
    distancia: 3.5,
    vel: 1.4,
    aderecos: [[AGUA_DOCE, 4], [TAMBOR, 16]],
    medidor: { nome: 'RITMO', cor: '#e8d8b0', max: 3 },
    ordem: [
      ['chicote', 'avanco'],
      ['chicote', 'avanco', 'chicote'],
      ['raios', 'chicote', 'avanco', 'raios'],
    ],
    antes: (s, i) => {
      if (i.estado === 'atordoado' || i.escondido) return false;
      if (s.t >= (i.ate ?? 0)) {
        const fase = i.fase ?? 0;
        i.ate = s.t + (fase === 2 ? 0.85 : fase === 1 ? 1 : 1.15);
        i.medidor = ((i.medidor ?? 0) % 3) + 1;
        evento(s, 'batida', i.x, 3, i.medidor);
        ondas(s, i, i.medidor === 3 ? 16 : 7, i.medidor === 3 ? 8 : 6);
      }
      return false;
    },
    golpes: {
      chicote: {
        aviso: 0.6,
        dura: 0.35,
        comeca: (s, i) => {
          const dx = (s.heroi.x - i.x) * i.dir;
          if (dx > -0.2 && dx < 3.4 && s.heroi.y < 2) golpearHeroi(s, 15, i.x, false, i);
        },
      },
      avanco: {
        aviso: 0.7,
        dura: 0.9,
        comeca: (_s, i) => {
          i.vx = i.dir * 6;
          i.acertou = false;
        },
        passo: (s, i) => {
          if (!i.acertou && pertoNoChao(s, i, 1.1) && s.heroi.y < 1.4) {
            i.acertou = true;
            golpearHeroi(s, 13, i.x, false, i);
          }
        },
      },
      raios: {
        // NO COMPASSO (29/11/2026): a arena inteira marca e os raios caem um por um, de um lado ao outro, no ritmo
        aviso: 1.1,
        dura: 2.2,
        prepara: (s, i) => {
          const xs: number[] = [];
          for (let x = i.vez % 2 ? 1.4 : 2.8; x < ARENA.largura - 0.5; x += 2.8) xs.push(x);
          marcar(i, s.heroi.x < ARENA.largura / 2 ? xs : xs.reverse());
        },
        comeca: (s, i) => {
          i.comboResta = i.alvos?.length ?? 0;
          i.ate = s.t;
        },
        passo: (s, i) => {
          if ((i.comboResta ?? 0) > 0 && s.t >= (i.ate ?? 0) && i.alvos) {
            const k = i.alvos.length - (i.comboResta ?? 0);
            pilarAqui(s, i, i.alvos[k]!, 16, 'luz', 0.8, false, i.alvosZ?.[k]);
            i.comboResta = (i.comboResta ?? 0) - 1;
            i.ate = s.t + 0.24;
            if (i.comboResta === 0) i.alvos = undefined;
          }
        },
      },
    },
    avisos: {
      chicote: 'CHICOTE: SAIA DE PERTO OU DEFENDA!',
      avanco: 'AVANÇO: PULE OU ESQUIVE!',
      raios: 'RAIOS NO COMPASSO: FIQUE ENTRE AS MARCAS!',
    },
    usouAdereco: (s, i, a) => {
      if (a.def.efeito !== 'tambor') return false;
      i.ate = s.t + 3.2;
      i.medidor = 0;
      evento(s, 'quebrou', a.x, 2.6);
      cansar(s, i, 2.6);
      return true;
    },
    dica: 'As ondas vêm no ritmo: pule cada uma, a terceira é grande. Bata no tambor das galés para quebrar o ritmo dele.',
  },

  /**
   * O ALMIRANTE DE AÇO (convés): "o canhão que não dorme". RAJADAS longas na altura do peito: esconda atrás
   * dos MASTROS (o tiro bate na madeira). O TIRO QUE GIRA varre o convés de ponta a ponta (pule quando chegar).
   * ABORDAGEM: pula em cima de você. Fase 2: BOMBARDEIO em arco.
   */
  'almirante-aco': {
    tema: 'navio',
    vida: 440,
    tamanho: 2.6,
    cor: '#5ab0ff',
    distancia: 6,
    vel: 1.2,
    aderecos: [[MASTRO, 6], [CANHAO, 10], [MASTRO, 14]],
    ordem: [
      ['rajada', 'abordagem', 'gira'],
      ['rajada', 'gira', 'abordagem', 'bombardeio'],
      ['bombardeio', 'rajada', 'gira', 'abordagem', 'rajada'],
    ],
    golpes: {
      rajada: { aviso: 0.9, dura: 1.8, ...rajada(5, () => 1.1, 10, 'bola', 10, 0.28) },
      gira: {
        aviso: 1,
        dura: 2.4,
        // A BALA QUE QUICA (29/11/2026): quica pelo convés; passe por baixo quando ela subir
        comeca: (s, i) => {
          const dir = s.heroi.x < i.x ? -1 : 1;
          tiro(s, i.x + dir, 1.2, dir * 5.5, 6, 15, 'bola', { gravidade: 14, resta: 60, acertou: ['quica'], fogo: true });
        },
        passo: (s) => {
          for (const p of tirosCom(s, 'quica'))
            if (p.y <= 0.35 && p.vy < 0) {
              p.vy = 7.5;
              evento(s, 'impacto', p.x, 0, 0.6);
            }
        },
      },
      abordagem: {
        aviso: 0.9,
        dura: 0.7,
        prepara: (s, i) => marcar(i, [s.heroi.x]),
        comeca: (s, i) => {
          i.x = i.alvos?.[0] ?? i.x;
          if (i.alvosZ) i.z = i.alvosZ[0];
          pilares(s, i, 18, 'pedra', 1.3);
          evento(s, 'impacto', i.x, 0, 1.6);
          // o convés treme: sai uma onda pequena para cada lado (pule depois de sair da marca)
          ondas(s, i, 9, 6);
        },
      },
      // BOMBARDEIO EM LINHA (29/11/2026): as balas caem uma atrás da outra, vindo do fundo até ele (espere e entre atrás)
      bombardeio: {
        aviso: 1,
        dura: 2,
        comeca: (s, i) => {
          const fundo = i.x < ARENA.largura / 2 ? ARENA.largura - 1 : 1;
          const passo = fundo > i.x ? -2.2 : 2.2;
          for (let k = 0; k < 6; k++) tiroArco(s, i, fundo + passo * k, 12, 'bola', 0.9 + k * 0.25);
        },
      },
    },
    avisos: {
      rajada: 'RAJADA: ESCONDA ATRÁS DO MASTRO!',
      gira: 'BALA QUE QUICA: PASSE POR BAIXO QUANDO ELA SUBIR!',
      abordagem: 'ABORDAGEM: SAIA DA MARCA E PULE O TREMOR!',
      bombardeio: 'BOMBARDEIO EM LINHA: ESPERE A BALA CAIR E ENTRE ATRÁS!',
    },
    dica: 'Fique atrás de um mastro nas rajadas, passe por baixo da bala que quica e saia da marca da abordagem.',
  },

  /**
   * O LEVIATÃ (Coliseu inundado): "o monstro da Naumaquia". MERGULHA e some: só a SOMBRA dele aparece,
   * seguindo você embaixo da água; ela para, pisca e ele sai de baixo (corra!). Depois de sair, fica CANSADO.
   * Também: ONDAS pelo chão, JATO de água e, na fase 2, TENTÁCULOS que saem das marcas.
   */
  leviata: {
    tema: 'coliseu',
    vida: 460,
    tamanho: 3.4,
    cor: '#4a9ad8',
    distancia: 4,
    vel: 1,
    aderecos: [[FLORES, 4.5], [AGUA_DOCE, 15.5]],
    ordem: [
      ['ondas', 'mergulho', 'jato'],
      ['tentaculos', 'mergulho', 'ondas', 'jato'],
      ['mergulho', 'tentaculos', 'ondas', 'mergulho', 'jato'],
    ],
    golpes: {
      ondas: { aviso: 0.8, dura: 0.5, comeca: (s, i) => ondas(s, i, 12) },
      // A ONDA GIGANTE (29/11/2026): alta demais para pular e baixa demais para ficar: só ESQUIVANDO através dela
      jato: {
        aviso: 1,
        dura: 0.6,
        comeca: (s, i) => {
          const dir = s.heroi.x < i.x ? -1 : 1;
          s.seq += 1;
          s.projeteis.push({ id: s.seq, tipo: 'onda', x: i.x + dir * 1.4, y: 0.3, vx: dir * 7, vy: 0, dano: 14, de: 'inimigo', resta: 24, acertou: [] });
          for (const y of [1.5, 2.7]) tiro(s, i.x + dir * 1.4, y, dir * 7, 0, 14, 'agua', { resta: 24 });
        },
      },
      // OS TENTÁCULOS PELO CHÃO (29/11/2026): saem um atrás do outro, vindo dele até você (pule quando chegar)
      tentaculos: {
        aviso: 0.9,
        dura: 2,
        comeca: (s, i) => {
          i.comboResta = 8;
          i.ate = s.t;
          i.alvoX = i.x;
        },
        passo: (s, i) => {
          if ((i.comboResta ?? 0) > 0 && s.t >= (i.ate ?? 0)) {
            i.alvoX = (i.alvoX ?? i.x) + i.dir * 1.5;
            if (i.alvoX > 0.3 && i.alvoX < ARENA.largura - 0.3) pilarAqui(s, i, i.alvoX, 15, 'agua', 0.7, true);
            i.comboResta = (i.comboResta ?? 0) - 1;
            i.ate = s.t + 0.2;
          }
        },
      },
      mergulho: {
        aviso: 0.6,
        dura: 3.4,
        comeca: (s, i) => {
          i.escondido = true;
          i.alvoX = i.x;
          i.alvoZ = i.z;
          i.ate = s.t;
          evento(s, 'sumiu', i.x, 0.6);
        },
        passo: (s, i, dt) => {
          const passou = s.t - (i.ate ?? s.t);
          const x = i.alvoX ?? i.x;
          if (passou < 2.2) seguirSombra(s, i, 4.5, dt);
          else if (!i.alvos) marcarSombra(i);
          if (passou >= 2.9) {
            i.escondido = false;
            i.x = x;
            if (s.profundo && i.alvoZ !== undefined) i.z = i.alvoZ;
            pilares(s, i, 22, 'agua', 1.4);
            evento(s, 'impacto', x, 0, 1.6);
            cansar(s, i, 2.2);
            return true;
          }
        },
      },
    },
    avisos: {
      ondas: 'ONDAS: PULE!',
      jato: 'ONDA GIGANTE: ESQUIVE ATRAVÉS DELA!',
      tentaculos: 'TENTÁCULOS PELO CHÃO: PULE QUANDO CHEGAR!',
      mergulho: 'MERGULHOU: CORRA DA SOMBRA!',
    },
    apanhou: (_s, i, dano) => (i.escondido ? 0 : dano),
    dica: 'Quando ele mergulhar, a sombra segue você: espere ela parar e corra. Depois de sair da água, ele cansa.',
  },

  /**
   * O COBRADOR (Subura): "tudo tem preço". Cada golpe dele que acerta ROUBA o seu Ânimo e enche a COBIÇA dele;
   * bater nele devolve um pouco. O JATO DE MOEDAS abre em arcos (perto dele é seguro). SACOS FALSOS: ele se
   * esconde num de três sacos (só o verdadeiro tem sombra). COBIÇA cheia: CHUVA DE MOEDAS na arena inteira.
   */
  cobrador: {
    tema: 'rua',
    vida: 400,
    tamanho: 2.4,
    cor: '#f2c14e',
    distancia: 4,
    vel: 1.5,
    aderecos: [[FONTE, 4], [BARRACA, 15]],
    medidor: { nome: 'COBIÇA', cor: '#f2c14e', max: 100 },
    copia: { forma: 'saco', tiro: (s, c) => tiroArco(s, c, s.heroi.x, 6, 'moeda', 1) },
    ordem: [
      ['jato', 'cobranca', 'sacos'],
      ['jato', 'sacos', 'cobranca', 'jato'],
      ['chuva', 'jato', 'sacos', 'cobranca'],
    ],
    antes: (s, i) => {
      if (i.forma && !s.inimigos.some((c) => c.copia && c.chefe === i.chefe && c.estado !== 'morto')) i.forma = undefined;
      // a cobiça cheia: a próxima é a chuva de moedas, em qualquer fase
      if ((i.medidor ?? 0) >= 100 && i.estado === 'anda' && s.t >= i.estadoAte) {
        i.medidor = 0;
        i.estado = 'aviso';
        i.golpe = 'chuva';
        i.estadoAte = s.t + 1.1;
        CHEFES_ACAO.cobrador!.golpes.chuva!.prepara!(s, i);
        return true;
      }
      return false;
    },
    golpes: {
      jato: {
        aviso: 0.8,
        dura: 0.6,
        comeca: (s, i) => {
          const lado = Math.sign(s.heroi.x - i.x) || 1;
          for (const d of [2.4, 4.2, 6]) tiroArco(s, i, i.x + lado * d, 10, 'moeda', 0.8 + d * 0.06);
        },
      },
      cobranca: {
        aviso: 0.7,
        dura: 0.9,
        comeca: (_s, i) => {
          i.vx = i.dir * 8;
          i.acertou = false;
        },
        passo: (s, i) => {
          i.vx = i.dir * 8;
          if (!i.acertou && pertoNoChao(s, i, 1.1) && s.heroi.y < 1.5) {
            i.acertou = true;
            cobrar(s, i, 14);
          }
          if (i.x <= 1.2 || i.x >= ARENA.largura - 1.2) return true;
        },
      },
      sacos: {
        aviso: 0.9,
        dura: 0.4,
        pode: (s, i) => !s.inimigos.some((c) => c.copia && c.chefe === i.chefe && c.estado !== 'morto'),
        comeca: (s, i) => {
          chamarCopias(s, i, 3, 8);
          i.forma = 'saco';
        },
      },
      chuva: {
        aviso: 1.1,
        dura: 0.6,
        prepara: (_s, i) => marcar(i, [2, 5, 8, 11, 14, 17].map((x) => x + ((i.vez % 2) * 1.5 - 0.75))),
        comeca: (s, i) => despencar(s, i, 12, 'moeda', 0.9),
      },
    },
    avisos: {
      jato: 'JATO DE MOEDAS: FIQUE PERTO DELE!',
      cobranca: 'COBRANÇA: PULE OU ESQUIVE (ELE ROUBA SEU ÂNIMO)!',
      sacos: 'SACOS: ACHE O VERDADEIRO (TEM SOMBRA)!',
      chuva: 'CHUVA DE MOEDAS: FIQUE ENTRE AS MARCAS!',
    },
    apanhou: (s, i, dano) => {
      if ((i.medidor ?? 0) > 0) {
        i.medidor = Math.max(0, (i.medidor ?? 0) - 6);
        s.heroi.animo = Math.min(100, s.heroi.animo + 4);
      }
      return dano;
    },
    dica: 'Fique perto dele no jato de moedas. Nos sacos, o verdadeiro tem sombra. Não deixe a cobiça encher.',
  },

  /**
   * O ECLIPSE (observatório): "a sombra que come as estrelas". A arena é ESCURA e ele BRILHA (siga o brilho).
   * APAGAR: o brilho some, ele vai para trás de você e ataca (bata na LANTERNA enquanto ele está apagado: a luz
   * mostra ele e ele cansa). RAIO DE SOMBRA varre o chão. ESTRELAS caem nas marcas. ORBES de sombra.
   */
  eclipse: {
    tema: 'telhados',
    escuro: true,
    vida: 420,
    tamanho: 2.6,
    cor: '#c8a0ff',
    distancia: 5,
    vel: 1.2,
    aderecos: [[LANTERNA, 5], [LANTERNA, 15]],
    ordem: [
      ['orbes', 'apagar', 'raio'],
      ['raio', 'estrelas', 'apagar', 'orbes'],
      ['apagar', 'estrelas', 'raio', 'apagar', 'orbes'],
    ],
    golpes: {
      // ORBES QUE SEGUEM (29/11/2026): duas bolas de sombra lentas que vão atrás de você (esquive na hora)
      orbes: {
        aviso: 0.8,
        dura: 3,
        comeca: (s, i) => {
          for (const lado of [-1, 1]) tiro(s, i.x + lado * 0.9, 2.4, lado * 1.5, 1, 11, 'sombra', { resta: 14, acertou: ['segue'] });
        },
        passo: (s, _i, dt) => {
          const h = s.heroi;
          for (const p of tirosCom(s, 'segue')) {
            const dx = h.x - p.x;
            const dy = h.y + 1 - p.y;
            const d = Math.hypot(dx, dy) || 1;
            const k = Math.min(1, 2.2 * dt);
            p.vx += ((dx / d) * 4 - p.vx) * k;
            p.vy += ((dy / d) * 4 - p.vy) * k;
          }
        },
      },
      // O RAIO DO CÉU (29/11/2026): a marca persegue você (mais devagar que você) e o raio cai três vezes
      raio: {
        aviso: 0.6,
        dura: 3.6,
        comeca: (s, i) => {
          i.comboResta = 3;
          i.ate = s.t + 0.9;
          marcar(i, [s.heroi.x]);
        },
        passo: (s, i, dt) => {
          if (!i.alvos) return;
          const x = i.alvos[0]!;
          const z = i.alvosZ?.[0];
          if (z !== undefined && s.profundo) {
            // na diagonal a marca persegue você pelo chão todo
            const dx = s.heroi.x - x, dz = (s.heroi.z ?? 0) - z, d = Math.hypot(dx, dz), passo = Math.min(d, 3.4 * dt);
            i.alvos = [x + (d ? (dx / d) * passo : 0)];
            i.alvosZ = [z + (d ? (dz / d) * passo : 0)];
          } else i.alvos = [x + Math.sign(s.heroi.x - x) * Math.min(Math.abs(s.heroi.x - x), 3.4 * dt)];
          if (s.t < (i.ate ?? 0)) return;
          pilarAqui(s, i, i.alvos[0]!, 16, 'sombra', 0.9, false, i.alvosZ?.[0]);
          i.comboResta = (i.comboResta ?? 0) - 1;
          i.ate = s.t + 0.85;
          if ((i.comboResta ?? 0) <= 0) {
            i.alvos = undefined;
            cansar(s, i, 1.4);
            return true;
          }
        },
      },
      // AS ESTRELAS (29/11/2026): caem de fora para dentro, uma de cada vez (saia pelo lado de onde já caiu)
      estrelas: {
        aviso: 1,
        dura: 1.8,
        prepara: (s, i) => marcar(i, [s.heroi.x - 5.6, s.heroi.x + 5.6, s.heroi.x - 2.8, s.heroi.x + 2.8, s.heroi.x]),
        comeca: (s, i) => {
          i.comboResta = i.alvos?.length ?? 0;
          i.ate = s.t;
        },
        passo: (s, i) => {
          if ((i.comboResta ?? 0) > 0 && s.t >= (i.ate ?? 0) && i.alvos) {
            const k = i.alvos.length - (i.comboResta ?? 0);
            const x = i.alvos[k]!;
            evento(s, 'cai', x, 0, 0.9, 'luz', i.alvosZ?.[k]);
            if (naMarca(s, x, i.alvosZ?.[k], 0.9) && s.heroi.y < 2.4) golpearHeroi(s, 14, x, false, i);
            i.comboResta = (i.comboResta ?? 0) - 1;
            i.ate = s.t + 0.3;
            if (i.comboResta === 0) i.alvos = undefined;
          }
        },
      },
      apagar: {
        aviso: 0.6,
        dura: 2.6,
        comeca: (s, i) => {
          i.escondido = true;
          i.alvoX = undefined;
          i.ate = s.t;
          evento(s, 'sumiu', i.x, 1.4);
        },
        passo: (s, i) => {
          const passou = s.t - (i.ate ?? s.t);
          if (passou >= 1.6 && i.escondido) {
            // aparece atrás de você e ataca
            i.escondido = false;
            i.x = Math.max(1, Math.min(ARENA.largura - 1, s.heroi.x - s.heroi.dir * 1.6));
            i.dir = s.heroi.x < i.x ? -1 : 1;
            evento(s, 'sumiu', i.x, 1.4);
            i.ate = s.t;
            i.medidor = 1;
          }
          if (i.medidor === 1 && s.t - (i.ate ?? 0) >= 0.45) {
            i.medidor = 0;
            if (pertoNoChao(s, i, 2.2) && s.heroi.y < 1.8) golpearHeroi(s, 18, i.x, false, i);
            evento(s, 'impacto', i.x, 0, 1.2);
            return true;
          }
        },
      },
    },
    avisos: {
      orbes: 'ORBES QUE SEGUEM: CORRA E ESQUIVE NA HORA!',
      raio: 'O RAIO TE SEGUE: NÃO PARE DE ANDAR!',
      estrelas: 'ESTRELAS DE FORA PARA DENTRO: SAIA PELO LADO!',
      apagar: 'ELE APAGOU: BATA NA LANTERNA OU OLHE PARA TRÁS!',
    },
    apanhou: (_s, i, dano) => (i.escondido ? 0 : dano),
    usouAdereco: (s, i, a) => {
      if (a.def.efeito !== 'clarao' || !i.escondido) return false;
      i.escondido = false;
      i.medidor = 0;
      evento(s, 'clarao', a.x, 2.4, undefined, a.def.nome);
      cansar(s, i, 3);
      a.prontoEm = s.t + 6;
      return true;
    },
    dica: 'Siga o brilho dele no escuro. Quando ele apagar, bata na lanterna (ele aparece e cansa) ou vire para trás.',
  },

  /**
   * O CAÇADOR DE SOMBRAS (telhados): "ninguém escapa dos telhados". O BOTE cai onde você estava: se terminar
   * numa CHAMINÉ, ele bate nela e fica tonto (fique perto de uma e saia na hora). FACAS rápidas no peito,
   * SOMBRAS FALSAS (só o verdadeiro tem sombra; a LANTERNA desfaz). Fase 3: CAÇADA, dois botes seguidos.
   */
  'cacador-sombras': {
    tema: 'telhados',
    vida: 400,
    tamanho: 2.2,
    cor: '#8a8aaa',
    distancia: 5,
    vel: 2,
    aderecos: [[CHAMINE, 6], [LANTERNA, 10], [CHAMINE, 14]],
    copia: { tiro: (s, c) => tiroReto(s, c, 1, 6, 'faca', 11) },
    ordem: [
      ['bote', 'facas', 'telhas'],
      ['bote', 'telhas', 'facas', 'bote'],
      ['caca', 'facas', 'telhas', 'bote'],
    ],
    golpes: {
      bote: {
        aviso: 0.8,
        dura: 0.6,
        prepara: (s, i) => marcar(i, [s.heroi.x]),
        comeca: (s, i) => botar(s, i),
      },
      caca: {
        aviso: 0.7,
        dura: 1.4,
        prepara: (s, i) => marcar(i, [s.heroi.x]),
        comeca: (s, i) => {
          botar(s, i);
          i.ate = s.t;
          i.comboResta = 1;
        },
        passo: (s, i) => {
          if (i.estado !== 'ataca') return true;
          if (i.comboResta === 1 && s.t - (i.ate ?? 0) > 0.35 && !i.alvos) marcar(i, [s.heroi.x]);
          if (i.comboResta === 1 && s.t - (i.ate ?? 0) > 0.95) {
            i.comboResta = 0;
            botar(s, i);
            return true;
          }
        },
      },
      facas: { aviso: 0.6, dura: 1, ...rajada(3, () => 1, 10, 'faca', 12, 0.25) },
      telhas: {
        // ele pula para o alto do telhado (some), derruba telhas nas marcas e desce longe de você
        aviso: 0.8,
        dura: 1.6,
        prepara: (s, i) => marcar(i, [s.heroi.x, s.heroi.x + 2.2, s.heroi.x - 2.2, s.heroi.x + (i.vez % 2 ? 4.4 : -4.4)]),
        comeca: (s, i) => {
          i.escondido = true;
          i.ate = s.t;
          evento(s, 'sumiu', i.x, 1.4);
        },
        passo: (s, i) => {
          const passou = s.t - (i.ate ?? s.t);
          if (passou >= 0.5 && i.alvos) despencar(s, i, 13, 'pedra', 0.9);
          if (passou >= 1.2) {
            i.escondido = false;
            i.x = borda(s.heroi.x - s.heroi.dir * 3.5);
            evento(s, 'pousou', i.x, 0, 1);
            return true;
          }
        },
      },
    },
    avisos: {
      bote: 'BOTE: FIQUE PERTO DA CHAMINÉ E SAIA NA HORA!',
      caca: 'CAÇADA: DOIS BOTES!',
      facas: 'FACAS: PULE OU DEFENDA!',
      telhas: 'TELHAS: ELE SUBIU NO TELHADO! SAIA DAS MARCAS!',
    },
    dica: 'Fique perto de uma chaminé no bote e saia na hora: ele bate nela e fica tonto. Quando ele sobe no telhado, saia das marcas.',
  },

  /**
   * O GUARDIÃO DO AQUEDUTO: "a água de Roma é dele". O JATO DE ÁGUA varre o canal devagar (pule quando chegar).
   * Bata numa COMPORTA enquanto o jato corre: a água volta nele, ele apanha e cansa. ONDAS do canal, CASCATA
   * nas marcas e, na fase 3, o REDEMOINHO que puxa você para perto dele (corra para o outro lado).
   */
  'guardiao-aqueduto': {
    tema: 'aqueduto',
    vida: 440,
    tamanho: 3,
    cor: '#4ac8ff',
    distancia: 5,
    vel: 1,
    aderecos: [[COMPORTA, 4], [CANAL, 10], [COMPORTA, 16]],
    ordem: [
      ['jato', 'ondas', 'cascata'],
      ['jato', 'cascata', 'ondas', 'jato'],
      ['redemoinho', 'jato', 'cascata', 'ondas', 'jato'],
    ],
    golpes: {
      jato: {
        aviso: 1,
        dura: 3.2,
        comeca: (s, i) => varrer(s, i, i.x, i.dir < 0 ? 0 : ARENA.largura, 3, false, 16, 'agua'),
        passo: (_s, i) => !i.varre,
      },
      // A ONDA QUE VOLTA (29/11/2026): vai até a parede e volta (pule na ida e na volta)
      ondas: {
        aviso: 0.8,
        dura: 3.4,
        comeca: (s, i) => {
          const dir = s.heroi.x < i.x ? -1 : 1;
          const x0 = i.x + dir * 1.4;
          s.seq += 1;
          s.projeteis.push({ id: s.seq, tipo: 'onda', x: x0, y: 0.3, vx: dir * 6.5, vy: 0, dano: 12, de: 'inimigo', resta: 40, acertou: [] });
          i.comboResta = dir;
          i.ate = s.t + Math.abs((dir > 0 ? ARENA.largura : 0) - x0) / 6.5;
        },
        passo: (s, i) => {
          if (!i.comboResta || s.t < (i.ate ?? 0)) return;
          const dir = i.comboResta;
          s.seq += 1;
          s.projeteis.push({ id: s.seq, tipo: 'onda', x: dir > 0 ? ARENA.largura - 0.6 : 0.6, y: 0.3, vx: -dir * 6.5, vy: 0, dano: 12, de: 'inimigo', resta: 40, acertou: [] });
          evento(s, 'impacto', dir > 0 ? ARENA.largura - 0.6 : 0.6, 0, 1);
          i.comboResta = 0;
          return true;
        },
      },
      // A CASCATA DOS ARCOS (29/11/2026): a água cai embaixo de cada arco do aqueduto; fique ENTRE os arcos
      cascata: {
        aviso: 1.1,
        dura: 0.5,
        prepara: (_s, i) => {
          const xs: number[] = [];
          for (let x = i.vez % 2 ? 1.5 : 4; x < ARENA.largura - 0.5; x += 5) xs.push(x);
          marcar(i, xs);
        },
        comeca: (s, i) => pilares(s, i, 15, 'agua', 1.5),
      },
      redemoinho: {
        aviso: 0.9,
        dura: 2.6,
        comeca: (_s, i) => {
          i.acertou = false;
        },
        passo: (s, i, dt) => {
          const h = s.heroi;
          if (h.y < 0.3 && s.t >= h.esquivaAte) h.x += Math.sign(i.x - h.x) * 2.4 * dt;
          if (!i.acertou && pertoNoChao(s, i, 1.3) && h.y < 1.5) {
            i.acertou = true;
            golpearHeroi(s, 16, i.x, false, i);
          }
        },
      },
    },
    avisos: {
      jato: 'JATO DE ÁGUA: PULE OU BATA NA COMPORTA!',
      ondas: 'A ONDA VAI E VOLTA: PULE DUAS VEZES!',
      cascata: 'CASCATA DOS ARCOS: FIQUE ENTRE OS ARCOS!',
      redemoinho: 'REDEMOINHO: CORRA PARA LONGE DELE!',
    },
    usouAdereco: (s, i, a) => {
      if (a.def.efeito !== 'comporta' || !i.varre) return false;
      i.varre = undefined;
      evento(s, 'quebrou', a.x, 2.6, undefined, 'A ÁGUA VOLTOU NELE!');
      i.vida = Math.max(1, i.vida - 30);
      evento(s, 'acerto', i.x, 1.8, 30);
      cansar(s, i, 3);
      return true;
    },
    dica: 'Quando o jato vier, bata numa comporta: a água volta nele e ele cansa. No redemoinho, corra para longe.',
  },

  /**
   * A SIBILA CORROMPIDA (templo do oráculo): "a profecia errada". A PROFECIA mostra três marcas NUMERADAS e
   * depois a luz cai nelas, uma de cada vez, na ordem 1, 2, 3 (saia de cada uma na vez dela). Na fase 3, a
   * profecia fica ERRADA: cai na ordem contrária (3, 2, 1). VISÕES (cópias; o espelho desfaz), ORBES e, na
   * fase 3, a VOZ que sai em ondas.
   */
  'sibila-corrompida': {
    tema: 'templo',
    vida: 420,
    tamanho: 2.4,
    cor: '#a8f0d8',
    distancia: 5,
    vel: 1.2,
    aderecos: [[ESPELHO, 5], [BRASEIRO, 15]],
    copia: { tiro: (s, c) => tiroReto(s, c, 0.6, 6, 'visao', 7) },
    ordem: [
      ['profecia', 'orbes', 'visao'],
      ['profecia', 'visao', 'orbes', 'profecia'],
      ['profecia', 'voz', 'visao', 'profecia', 'orbes'],
    ],
    golpes: {
      profecia: {
        aviso: 1.4,
        dura: 1.6,
        prepara: (s, i) => {
          const h = s.heroi.x;
          const ordem = [[h - 2.6, h, h + 2.6], [h, h + 2.6, h - 2.6], [h + 2.6, h - 2.6, h]][i.vez % 3]!;
          marcar(i, ordem);
        },
        comeca: (s, i) => {
          i.comboResta = 3;
          i.ate = s.t;
        },
        passo: (s, i) => {
          if ((i.comboResta ?? 0) > 0 && s.t >= (i.ate ?? 0) && i.alvos) {
            const errada = (i.fase ?? 0) >= 2;
            const k = errada ? (i.comboResta ?? 1) - 1 : 3 - (i.comboResta ?? 0);
            const x = i.alvos[k]!;
            evento(s, 'pilar', x, 0, 1, 'luz', i.alvosZ?.[k]);
            if (naMarca(s, x, i.alvosZ?.[k], 1) && s.heroi.y < 2.4) golpearHeroi(s, 15, x, false, i);
            i.comboResta = (i.comboResta ?? 0) - 1;
            i.ate = s.t + 0.42;
            if (i.comboResta === 0) i.alvos = undefined;
          }
        },
      },
      // OLHOS DOS DOIS LADOS (29/11/2026): os olhos saem das duas pontas do templo ao mesmo tempo
      orbes: {
        aviso: 0.8,
        dura: 1.8,
        comeca: (s, i) => {
          i.comboResta = 3;
          i.ate = s.t;
        },
        passo: (s, i) => {
          if ((i.comboResta ?? 0) > 0 && s.t >= (i.ate ?? 0)) {
            const y = i.comboResta === 2 ? 1.9 : 0.6;
            tiro(s, 0.3, y, 8, 0, 10, 'visao', { resta: 24 });
            tiro(s, ARENA.largura - 0.3, y, -8, 0, 10, 'visao', { resta: 24 });
            i.comboResta = (i.comboResta ?? 0) - 1;
            i.ate = s.t + 0.5;
          }
        },
      },
      visao: {
        // o olho dela abre e a visão passa pela arena na altura da cabeça: quem fica no chão escapa
        aviso: 0.9,
        dura: 1.8,
        comeca: (s, i) => varrer(s, i, i.x, i.dir < 0 ? 0 : ARENA.largura, 1.6, true, 14, 'luz'),
      },
      // A VOZ QUE ECOA (29/11/2026): baixa, alta, baixa (pule, fique no chão, pule)
      voz: {
        aviso: 0.8,
        dura: 1.4,
        comeca: (s, i) => {
          i.comboResta = 3;
          i.ate = s.t;
        },
        passo: (s, i) => {
          if ((i.comboResta ?? 0) > 0 && s.t >= (i.ate ?? 0)) {
            if (i.comboResta === 2) for (const lado of [-1, 1]) tiro(s, i.x + lado * 1.2, 1.9, lado * 7, 0, 12, 'visao', { resta: 24 });
            else ondas(s, i, 12, 7);
            i.comboResta = (i.comboResta ?? 0) - 1;
            i.ate = s.t + 0.45;
          }
        },
      },
    },
    avisos: {
      profecia: 'PROFECIA: A LUZ CAI NA ORDEM 1, 2, 3!',
      orbes: 'OLHOS DOS DOIS LADOS: PULE O BAIXO, FIQUE NO CHÃO NO ALTO!',
      visao: 'A VISÃO: FIQUE NO CHÃO, NÃO PULE!',
      voz: 'A VOZ ECOA: PULE, FIQUE NO CHÃO, PULE!',
    },
    dica: 'Na profecia, saia de cada marca na vez dela (1, 2, 3; na fase 3 é ao contrário). Na visão, fique no chão: ela passa por cima.',
  },

  /**
   * O GIGANTE DE SOMBRAS (Coliseu no eclipse): no ESCURO, nada entra nele. Bata num ESPELHO: ele acende e
   * ilumina em volta por um tempo; com o Gigante dentro da luz, o golpe entra (e mais forte). Ele vem atrás de
   * você: espere perto do espelho aceso. PULO com a sombra no chão, CÍRCULOS escuros, PUNHO. Fase 3: SOPRO que
   * APAGA os espelhos.
   */
  'gigante-sombras': {
    tema: 'coliseu',
    escuro: true,
    vida: 500,
    tamanho: 4.2,
    cor: '#8a7ab8',
    distancia: 2.6,
    vel: 1.3,
    aderecos: [[ESPELHO, 4], [ESPELHO, 10], [ESPELHO, 16]],
    ordem: [
      ['pulo', 'punho', 'circulos'],
      ['pulo', 'circulos', 'punho', 'pulo'],
      ['sopro', 'pulo', 'circulos', 'punho', 'pulo'],
    ],
    golpes: {
      pulo: {
        aviso: 1,
        dura: 0.7,
        prepara: (s, i) => marcar(i, [s.heroi.x]),
        comeca: (s, i) => {
          i.x = i.alvos?.[0] ?? i.x;
          if (i.alvosZ) i.z = i.alvosZ[0];
          pilares(s, i, 20, 'sombra', 1.5);
          evento(s, 'impacto', i.x, 0, 2);
        },
      },
      punho: {
        aviso: 0.7,
        dura: 0.35,
        comeca: (s, i) => {
          if (pertoNoChao(s, i, 3.2) && s.heroi.y < 1.8) golpearHeroi(s, 20, i.x, false, i);
        },
      },
      circulos: {
        dura: 0.5,
        // A SOMBRA QUE ENGOLE (29/11/2026): a arena inteira escurece; só perto de um ESPELHO não pega
        aviso: 1.3,
        prepara: (s, i) => {
          const espelhos = s.aderecos.filter((a) => a.def.efeito === 'clarao').map((a) => a.x);
          const xs: number[] = [];
          for (let x = 1; x < ARENA.largura - 0.4; x += 1.7) if (!espelhos.some((e) => Math.abs(e - x) < 1.7)) xs.push(x);
          marcar(i, xs);
        },
        comeca: (s, i) => pilares(s, i, 14, 'sombra', 0.95),
      },
      sopro: {
        aviso: 1,
        dura: 1.8,
        // O SOPRO (29/11/2026): apaga os espelhos e EMPURRA você para a parede (defenda no chão para segurar)
        comeca: (s, i) => {
          for (const a of s.aderecos) a.luzAte = undefined;
          evento(s, 'apagao', i.x, 3);
          i.acertou = false;
        },
        passo: (s, i, dt) => {
          const h = s.heroi;
          if (h.defendendo && h.y < 0.3) return;
          const lado = Math.sign(h.x - i.x) || 1;
          h.x = Math.max(0.5, Math.min(ARENA.largura - 0.5, h.x + lado * 5 * dt));
          if (!i.acertou && (h.x <= 0.5 || h.x >= ARENA.largura - 0.5)) {
            i.acertou = true;
            golpearHeroi(s, 12, h.x - lado, false, i);
            evento(s, 'impacto', h.x, 0.6, 1);
          }
        },
      },
    },
    avisos: {
      pulo: 'PULO: SAIA DA SOMBRA!',
      punho: 'PUNHO: SAIA DE PERTO OU DEFENDA!',
      circulos: 'A SOMBRA ENGOLE A ARENA: CORRA PARA PERTO DE UM ESPELHO!',
      sopro: 'SOPRO: APAGOU OS ESPELHOS! DEFENDA PARA NÃO VOAR!',
    },
    apanhou: (s, i, dano) => {
      if (!iluminado(s, i.x)) {
        evento(s, 'escuro', i.x, 2.6);
        return 0;
      }
      return Math.round(dano * 1.3);
    },
    usouAdereco: (s, _i, a) => {
      if (a.def.efeito !== 'clarao') return false;
      a.luzAte = s.t + 6;
      evento(s, 'clarao', a.x, 2.4, undefined, a.def.nome);
      return true;
    },
    dica: 'No escuro nada entra nele. Bata num espelho para acender e espere ele chegar perto da luz: aí bata.',
  },
};

/**
 * O NÚCLEO (o segredo, no hipogeu): "ele muda de jeito a cada ataque". Cada golpe é o truque de outro chefão:
 * o BAFO da Fornalha, as PÁGINAS do Arquivista, a ÂNCORA do Ferrugem, o RAIO do Titã, o MERGULHO do Leviatã e
 * as CÓPIAS. Leia o aviso de cada um.
 */
CHEFES_ACAO.nucleo = {
  tema: 'subterraneo',
  vida: 520,
  tamanho: 3,
  cor: '#4ad4a8',
  distancia: 4.5,
  vel: 1.3,
  aderecos: [[TOCHA, 5], [PEDRA_SOLTA, 15]],
  copia: { tiro: (s, c) => tiroReto(s, c, 0.6, 6, 'olho', 7) },
  ordem: [
    ['bafo', 'paginas', 'ancora', 'raio'],
    ['raio', 'copias', 'bafo', 'mergulho', 'paginas'],
    ['mergulho', 'raio', 'copias', 'ancora', 'bafo', 'paginas'],
  ],
  golpes: {
    bafo: {
      aviso: 0.9,
      dura: 0.5,
      prepara: (s, i) => marcar(i, [s.heroi.x, s.heroi.x + (i.vez % 2 ? 2.4 : -2.4)]),
      comeca: (s, i) => pilares(s, i, 15, 'fogo', 0.9),
    },
    paginas: { aviso: 0.7, dura: 1.1, ...rajada(3, (k) => (k === 1 ? 1.9 : 0.6), 10, 'olho', 8, 0.32) },
    ancora: {
      aviso: 1,
      dura: 0.5,
      prepara: (s, i) => marcar(i, [s.heroi.x]),
      comeca: (s, i) => despencar(s, i, 20, 'ancora', 1.1),
    },
    raio: {
      aviso: 1.1,
      dura: 1.6,
      comeca: (s, i) => varrer(s, i, i.x, i.dir < 0 ? 0 : ARENA.largura, 1.5, false, 16, 'olho'),
      passo: (s, i) => {
        if (s.t >= i.estadoAte - 0.05) {
          cansar(s, i, 1.6);
          return true;
        }
      },
    },
    mergulho: CHEFES_ACAO.leviata!.golpes.mergulho!,
    copias: {
      aviso: 0.9,
      dura: 0.3,
      pode: (s, i) => !s.inimigos.some((c) => c.copia && c.chefe === i.chefe && c.estado !== 'morto'),
      comeca: (s, i) => chamarCopias(s, i, 3, 6),
    },
  },
  avisos: {
    bafo: 'BAFO (DA FORNALHA): SAIA DAS MARCAS!',
    paginas: 'PÁGINAS (DO ARQUIVISTA): PULE A BAIXA, FIQUE NA ALTA!',
    ancora: 'ÂNCORA (DO FERRUGEM): SAIA DA MARCA!',
    raio: 'RAIO (DO TITÃ): PULE QUANDO CHEGAR!',
    mergulho: 'MERGULHO (DO LEVIATÃ): CORRA DA SOMBRA!',
    copias: 'CÓPIAS: SÓ O VERDADEIRO TEM SOMBRA!',
  },
  apanhou: (_s, i, dano) => (i.escondido ? 0 : dano),
  dica: 'Ele usa o truque de cada chefão: leia o aviso e lembre como venceu cada um.',
};

/** O bote do Caçador: cai na marca; se tiver uma chaminé perto, bate nela e fica tonto. */
function botar(s: EstadoAcao, i: Inimigo) {
  const x = i.alvos?.[0] ?? s.heroi.x;
  const chamine = s.aderecos.find((a) => a.def.efeito === 'chamine' && Math.abs(a.x - x) < 1.3);
  if (chamine) {
    i.alvos = undefined;
    i.x = chamine.x + (i.x < chamine.x ? -0.9 : 0.9);
    evento(s, 'bateu', i.x, 3, undefined, 'BATEU NA CHAMINÉ! AGORA!');
    evento(s, 'impacto', chamine.x, 0, 1.2);
    cansar(s, i, 3);
    return;
  }
  i.x = x;
  if (i.alvosZ) i.z = i.alvosZ[0];
  pilares(s, i, 18, 'sombra', 1.1);
  evento(s, 'impacto', x, 0, 1.2);
}

// ---------- o jeito de sempre ----------
export function novoChefeFeito(id: string, x: number, idInst: string, espera = 2): Inimigo {
  const c = CHEFES_ACAO[id]!;
  return { ...novoInimigo('feito', x, idInst, espera), chefe: id, vida: c.vida, vidaMax: c.vida, fase: 0, medidor: 0 };
}

function passoCopia(s: EstadoAcao, i: Inimigo, dist: number, c: ChefeAcao) {
  const h = s.heroi;
  if (s.t >= (i.alvoX ?? 0)) {
    i.estado = 'morto';
    i.vida = 0;
    evento(s, 'sumiu', i.x, 1.4);
    return;
  }
  i.dir = h.x < i.x ? -1 : 1;
  i.vx = dist > 5 ? i.dir * 1 : dist < 2.5 ? -i.dir * 1 : 0;
  if (i.estado === 'anda' && s.t >= i.estadoAte) {
    i.estado = 'aviso';
    i.golpe = 'copia';
    i.estadoAte = s.t + 0.8;
  } else if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    c.copia?.tiro(s, i);
    i.estado = 'anda';
    i.golpe = undefined;
    i.estadoAte = s.t + 2.6;
  }
}

export function passoFeito(s: EstadoAcao, i: Inimigo, dist: number, dt: number) {
  const c = CHEFES_ACAO[i.chefe ?? ''];
  if (!c) return;
  const h = s.heroi;
  // o raio que varre
  const v = i.varre;
  if (v) {
    v.x += v.vx * dt;
    const pega = v.alto ? h.y > 0.35 && h.y < 3 : h.y < 1.1;
    if (!v.acertou && Math.abs(h.x - v.x) < 0.6 && pega) {
      v.acertou = true;
      golpearHeroi(s, v.dano, v.x - Math.sign(v.vx), false, i);
    }
    if (s.t >= v.ate || v.x < -0.5 || v.x > ARENA.largura + 0.5) i.varre = undefined;
  }
  if (i.copia) return passoCopia(s, i, dist, c);
  if (c.antes?.(s, i, dist, dt)) return;
  const fase = i.fase ?? 0;
  if (i.estado === 'atordoado') {
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.6;
    }
    return;
  }
  if (i.estado === 'anda') {
    i.dir = h.x < i.x ? -1 : 1;
    i.vx = dist > c.distancia + 1 ? i.dir * c.vel : dist < c.distancia - 1.2 ? -i.dir * c.vel * 0.8 : 0;
    if (s.t < i.estadoAte) return;
    const lista = c.ordem[Math.min(fase, c.ordem.length - 1)]!;
    let nome = lista[i.vez % lista.length]!;
    i.vez += 1;
    for (let k = 0; k < lista.length && c.golpes[nome]!.pode && !c.golpes[nome]!.pode!(s, i); k++) {
      nome = lista[i.vez % lista.length]!;
      i.vez += 1;
    }
    const g = c.golpes[nome]!;
    i.estado = 'aviso';
    i.golpe = nome;
    i.ataque = null;
    i.acertou = false;
    i.vx = 0;
    i.estadoAte = s.t + g.aviso * (fase === 2 ? 0.85 : 1);
    g.prepara?.(s, i);
    return;
  }
  const g = c.golpes[i.golpe ?? ''];
  if (!g) {
    i.estado = 'anda';
    return;
  }
  if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    i.estado = 'ataca';
    i.estadoAte = s.t + g.dura;
    g.comeca(s, i);
    return;
  }
  if (i.estado === 'ataca') {
    const acabou = g.passo?.(s, i, dt);
    if ((acabou || s.t >= i.estadoAte) && i.estado === 'ataca') {
      i.estado = 'anda';
      i.golpe = undefined;
      i.vx = 0;
      i.estadoAte = s.t + (c.pausa ?? 0.9) * (fase === 2 ? 0.8 : 1);
    }
  }
}
