import { ARENA, evento, golpearHeroi, novoInimigo, type Adereco, type EstadoAcao, type Inimigo } from './motor';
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
}
/** Sobe uma coluna (de fogo, água, pedra, sombra, luz) em cada marca. */
export function pilares(s: EstadoAcao, i: Inimigo, dano: number, forma: string, raio = 0.9) {
  for (const x of i.alvos ?? []) {
    evento(s, 'pilar', x, 0, raio, forma);
    if (Math.abs(s.heroi.x - x) < raio && s.heroi.y < 2.4) golpearHeroi(s, dano, x, forma === 'fogo', i);
  }
  i.alvos = undefined;
}
/** Uma coisa despenca em cada marca (gaveta, âncora, pedra, moeda...). */
export function despencar(s: EstadoAcao, i: Inimigo, dano: number, forma: string, raio = 0.9) {
  for (const x of i.alvos ?? []) {
    evento(s, 'cai', x, 0, raio, forma);
    if (Math.abs(s.heroi.x - x) < raio && s.heroi.y < 2.4) golpearHeroi(s, dano, x, false, i);
  }
  i.alvos = undefined;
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

// ---------- os chefões ----------
const COLUNA: DefAdereco = { nome: 'COLUNA', efeito: 'coluna', desenho: 'coluna' };
const FONTE: DefAdereco = { nome: 'FONTE', efeito: 'cura', desenho: 'fonte' };
const FLORES: DefAdereco = { nome: 'FLORES DA PLATEIA', efeito: 'cura', desenho: 'flores' };
const JARRO: DefAdereco = { nome: 'JARRO DE ÓLEO', efeito: 'explode', desenho: 'barril' };
const ESPELHO: DefAdereco = { nome: 'ESPELHO DE BRONZE', efeito: 'clarao', desenho: 'espelho' };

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
      ['raio', 'pisoes', ...(copias ? ['copias'] : []), 'chuva', 'punho', ...(correntes ? ['correntes'] : [])],
      ['pisoes', ...(correntes ? ['correntes'] : []), 'raio', ...(copias ? ['copias'] : []), 'chuva', 'pisoes', 'punho'],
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
          if (deFrente(s, i) || true) if (Math.abs(s.heroi.x - i.x) < 3.2 && s.heroi.y < 1.8) golpearHeroi(s, 20, i.x, false, i);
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
      copias: {
        aviso: 0.9,
        dura: 0.3,
        pode: (s, i) => !s.inimigos.some((c) => c.copia && c.chefe === i.chefe && c.estado !== 'morto'),
        comeca: (s, i) => chamarCopias(s, i, (i.fase ?? 0) >= 2 ? 3 : 2),
      },
    },
    avisos: {
      pisoes: 'PISÕES: SAIA DOS CÍRCULOS!',
      punho: 'PUNHO: DEFENDA OU SAIA DE PERTO!',
      raio: 'RAIO DO OLHO: PULE QUANDO ELE CHEGAR!',
      chuva: 'A ARQUIBANCADA CAI: SAIA DAS MARCAS!',
      correntes: 'CORRENTES: PULE A BAIXA, FIQUE NA ALTA!',
      copias: 'VÁRIOS TITÃS: SÓ O VERDADEIRO TEM SOMBRA!',
    },
    copia: { tiro: (s, c) => tiroReto(s, c, 0.6, 6, 'olho', 7) },
    // A RESPOSTA ÚNICA: o golpe que ele já aprendeu não entra, e ele revida na hora
    apanhou: (s, i, dano, resposta) => {
      if (s.memoria.aprendidos.includes(resposta)) {
        evento(s, 'previsto', i.x, 2.6);
        golpearHeroi(s, 10, i.x, false, i);
        return 0;
      }
      return dano;
    },
    dica: copias
      ? 'No escuro, bata nos espelhos para clarear: a luz desfaz as cópias. Varie os golpes (ele aprende).'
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
        comeca: (s, i) => {
          i.vx = i.dir * 11;
          i.acertou = false;
        },
        passo: (s, i) => {
          i.vx = i.dir * 11;
          if (!i.acertou && Math.abs(s.heroi.x - i.x) < 1.2 && s.heroi.y < 1.6) {
            i.acertou = true;
            golpearHeroi(s, 20, i.x, false, i);
          }
          const coluna = s.aderecos.find((a) => a.def.efeito === 'coluna' && Math.abs(a.x - i.x) < 0.9 && Math.sign(a.x - i.x) === i.dir);
          if (coluna) {
            i.vx = 0;
            i.x = coluna.x - i.dir * 0.9;
            evento(s, 'bateu', i.x, 3);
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
};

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
