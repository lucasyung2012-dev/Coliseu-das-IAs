/**
 * A MURALHA DE PALHA (o "trio", Cap. 3 no Ludus; refeito em 03/12/2026). Antes eram 3 botões
 * iguais. Agora são três faixas de bonecos de treino vindo da direita, e cada herói tem um jeito:
 *  - CASSIUS (em cima): o boneco encosta no escudo e empurra. SEGURE até ele cair.
 *    Soltou cedo, ele vai empurrando; empurrou demais, passa.
 *  - OCTAVIUS (meio): há uma armadilha marcada no chão (o X). TOQUE quando o boneco pisar
 *    no X. A armadilha demora para armar de novo.
 *  - HELIOS (embaixo): a faixa é escura; os bonecos só aparecem com o clarão. TOQUE para o
 *    clarão: derruba os bonecos perto. O clarão tem recarga, e só dá para ver os olhinhos.
 * Cada faixa aguenta 3 bonecos passando. Se uma cair, caem os três.
 * ERRAR CUSTA (03/12/2026): armadilha disparada no vazio enrosca (demora muito mais para armar);
 * clarão no vazio cansa o Helios (recarga longa); e o escudo do Cassius tem fôlego: segurar o
 * tempo todo cansa o braço, e o escudo cai até ele recuperar.
 * Quando você não controla uma faixa, o companheiro joga ela sozinho (sem errar).
 */

export type Heroi = 'cassius' | 'octavius' | 'helios';
export const FAIXAS: Heroi[] = ['cassius', 'octavius', 'helios'];

export const FIM = 6; // o boneco que chega aqui passou
export const ESCUDO = 18; // onde o boneco encosta no escudo do Cassius
export const SEGURAR_DURA = 0.55;
export const EMPURRA_DURA = 1.3;
export const ARMADILHA: [number, number] = [29, 44];
export const ARMA_DE_NOVO = 0.7;
/** armadilha disparada sem boneco no X: a corda enrosca */
export const ARMA_ENROSCOU = 2.2;
export const CLARAO_ALCANCE = 46;
export const CLARAO_RECARGA = 1.4;
/** clarão no vazio: o Helios fica ofuscado */
export const CLARAO_CANSOU = 3;
/** o fôlego do escudo: gasta segurando, volta solto; zerou, o escudo cai até voltar a VOLTA_ESCUDO */
export const FOLEGO_GASTA = 0.4;
export const FOLEGO_VOLTA = 0.5;
export const VOLTA_ESCUDO = 0.9;
/** cansado de verdade (o braço caiu), o fôlego volta mais devagar */
export const FOLEGO_VOLTA_CANSADO = 0.32;
export const MURO = 3;

export interface Boneco {
  id: number;
  faixa: number;
  x: number;
  vel: number;
  /** Cassius: segurando / empurrando */
  contato: number;
  empurrao: number;
}

/** Um sorteio repetível (a mesma semente dá a mesma muralha: os testes usam isso). */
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

/** o menor intervalo entre dois bonecos da mesma faixa (s) */
export const MESMA_FAIXA = 1.45;

/** quantos bonecos por faixa (são três faixas) */
export const POR_FAIXA = 14;
export const TOTAL = POR_FAIXA * 3;
/** onde começa cada leva nova (índice do boneco) e o respiro antes dela (s) */
export const LEVAS = [12, 27];
export const RESPIRO = 1.6;

export type EntradaBoneco = { t: number; faixa: number; vel: number };

/**
 * Os 42 bonecos (14 por faixa), em três levas: quando entram e em que faixa. Cada tentativa sorteia outra
 * ordem (nunca 3 seguidos na mesma faixa), outros intervalos e velocidades um pouco diferentes.
 * Começa já com movimento (o primeiro entra logo) e vai ficando cada vez mais junto.
 */
export function gerarEntradas(semente: number): EntradaBoneco[] {
  const r = sorteador(semente);
  let resta = [POR_FAIXA, POR_FAIXA, POR_FAIXA];
  let ordem: number[] = [];
  while (ordem.length < TOTAL) {
    const n = ordem.length;
    const proibida = n >= 2 && ordem[n - 1] === ordem[n - 2] ? ordem[n - 1] : -1;
    const opcoes = [0, 1, 2].filter((f) => resta[f]! > 0 && f !== proibida);
    if (!opcoes.length) {
      // sobrou só a faixa proibida: sorteia de novo
      resta = [POR_FAIXA, POR_FAIXA, POR_FAIXA];
      ordem = [];
      continue;
    }
    const pesos = opcoes.map((f) => resta[f]!);
    let x = r() * pesos.reduce((a, b) => a + b, 0);
    let f = opcoes[opcoes.length - 1]!;
    for (let k = 0; k < opcoes.length; k++) {
      x -= pesos[k]!;
      if (x < 0) {
        f = opcoes[k]!;
        break;
      }
    }
    ordem.push(f);
    resta[f]!--;
  }
  const out: EntradaBoneco[] = [];
  let t = 0.6;
  const ultima = [-9, -9, -9];
  ordem.forEach((faixa, k) => {
    const f = k / (TOTAL - 1); // 0 no começo, 1 no último
    // na mesma faixa, sempre um respiro (a armadilha e o clarão precisam recarregar)
    t = Math.max(t, ultima[faixa]! + MESMA_FAIXA);
    ultima[faixa] = t;
    out.push({ t, faixa, vel: (15 + f * 11) * (0.92 + r() * 0.16) });
    // às vezes dois quase juntos em faixas diferentes (aí tem que dar conta dos dois)
    const junto = k > 3 && r() < 0.14 + f * 0.2 && ordem[k + 1] !== faixa;
    t += junto ? 0.4 + r() * 0.25 : Math.max(0.9, 1.55 - f * 0.7) * (0.85 + r() * 0.3);
    // entre uma leva e outra, um respiro curto (a muralha vem em três levas)
    if (LEVAS.includes(k + 1)) t += RESPIRO;
  });
  return out;
}

/** Uma muralha de exemplo (para contar e para os testes). */
export const ENTRADAS: EntradaBoneco[] = gerarEntradas(1);

/** Por que o boneco passou (a tela de quando perde mostra isso). */
export type Motivo = 'soltou' | 'cansou' | 'atrasou' | 'enroscou' | 'escuro' | 'ofuscado';

export type Aviso = 'derrubou' | 'passou' | 'errou' | 'clarao' | 'armadilha' | 'escudo' | 'cansou';

export interface Jogo {
  t: number;
  /** os bonecos desta tentativa */
  entradas: EntradaBoneco[];
  bonecos: Boneco[];
  prox: number;
  muros: number[];
  derrubados: number;
  armadilhaPronta: number; // quando pode de novo
  armadilhaT: number; // quando disparou (para o desenho)
  claraoPronto: number;
  claraoT: number;
  /** o fôlego do Cassius (0 a 1) e se o escudo caiu de cansaço */
  folego: number;
  cansado: boolean;
  avisos: { tipo: Aviso; t: number; faixa: number; x?: number }[];
  /** o último boneco que passou: em que faixa e por quê */
  causa: { faixa: number; motivo: Motivo } | null;
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(semente: number = Math.floor(Math.random() * 1e9)): Jogo {
  return {
    t: 0,
    entradas: gerarEntradas(semente),
    bonecos: [],
    prox: 0,
    muros: [MURO, MURO, MURO],
    derrubados: 0,
    armadilhaPronta: 0,
    armadilhaT: -9,
    claraoPronto: 0,
    claraoT: -9,
    folego: 1,
    cansado: false,
    avisos: [],
    causa: null,
    fim: null,
  };
}

export interface Entrada {
  /** Cassius: segurando o escudo */
  escudo: boolean;
  /** Octavius: tocou na armadilha neste quadro */
  armadilha: boolean;
  /** Helios: tocou no clarão neste quadro */
  clarao: boolean;
}

/** O que o companheiro faria (joga sem errar) numa faixa que você não controla. */
export function automatico(j: Jogo, faixa: number): Partial<Entrada> {
  const bs = j.bonecos.filter((b) => b.faixa === faixa);
  if (faixa === 0) return { escudo: bs.some((b) => b.x <= ESCUDO + 0.5) };
  if (faixa === 1) return { armadilha: j.t >= j.armadilhaPronta && bs.some((b) => b.x >= ARMADILHA[0] + 2 && b.x <= ARMADILHA[1] - 2) };
  return { clarao: j.t >= j.claraoPronto && bs.some((b) => b.x < CLARAO_ALCANCE - 8) };
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso, faixa: number, x?: number) => (j.avisos = [...j.avisos, { tipo, t: j.t, faixa, x }]);

  while (j.prox < j.entradas.length && j.t >= j.entradas[j.prox]!.t) {
    const e = j.entradas[j.prox]!;
    j.bonecos = [...j.bonecos, { id: j.prox, faixa: e.faixa, x: 100, vel: e.vel, contato: 0, empurrao: 0 }];
    j.prox++;
  }

  const derrubar = new Set<number>();
  const passaram: Boneco[] = [];

  // Octavius: a armadilha
  if (ent.armadilha && j.t >= j.armadilhaPronta) {
    j.armadilhaT = j.t;
    const pegos = j.bonecos.filter((b) => b.faixa === 1 && b.x >= ARMADILHA[0] && b.x <= ARMADILHA[1]);
    j.armadilhaPronta = j.t + (pegos.length ? ARMA_DE_NOVO : ARMA_ENROSCOU);
    pegos.forEach((b) => derrubar.add(b.id));
    avisar(pegos.length ? 'armadilha' : 'errou', 1);
  }
  // Helios: o clarão
  if (ent.clarao && j.t >= j.claraoPronto) {
    j.claraoT = j.t;
    const pegos = j.bonecos.filter((b) => b.faixa === 2 && b.x < CLARAO_ALCANCE);
    j.claraoPronto = j.t + (pegos.length ? CLARAO_RECARGA : CLARAO_CANSOU);
    pegos.forEach((b) => derrubar.add(b.id));
    avisar(pegos.length ? 'clarao' : 'errou', 2);
  }

  // Cassius: o fôlego do escudo
  if (j.cansado) {
    j.folego = Math.min(1, j.folego + FOLEGO_VOLTA_CANSADO * dt);
    if (j.folego >= VOLTA_ESCUDO) j.cansado = false;
  } else if (ent.escudo) {
    j.folego = Math.max(0, j.folego - FOLEGO_GASTA * dt);
    if (j.folego <= 0) {
      j.cansado = true;
      avisar('cansou', 0);
    }
  } else j.folego = Math.min(1, j.folego + FOLEGO_VOLTA * dt);
  const escudo = ent.escudo && !j.cansado;

  j.bonecos = j.bonecos.map((b0) => {
    const b = { ...b0 };
    if (b.faixa === 0 && b.x <= ESCUDO) {
      b.x = ESCUDO;
      if (escudo) {
        b.contato += dt;
        if (b.contato >= SEGURAR_DURA) derrubar.add(b.id);
      } else {
        b.empurrao += dt;
        b.contato = Math.max(0, b.contato - dt * 2);
        if (b.empurrao >= EMPURRA_DURA) passaram.push(b);
      }
    } else {
      b.x -= b.vel * dt;
      if (b.x <= FIM) passaram.push(b);
    }
    return b;
  });

  for (const b of passaram) {
    if (derrubar.has(b.id)) continue;
    j.causa = {
      faixa: b.faixa,
      motivo:
        b.faixa === 0 ? (j.cansado || j.avisos.some((a) => a.tipo === 'cansou') ? 'cansou' : 'soltou') : b.faixa === 1 ? (j.armadilhaPronta - j.t > ARMA_DE_NOVO ? 'enroscou' : 'atrasou') : j.claraoPronto - j.t > CLARAO_RECARGA ? 'ofuscado' : 'escuro',
    };
    j.muros = j.muros.map((m, k) => (k === b.faixa ? m - 1 : m));
    avisar('passou', b.faixa);
  }
  for (const b of j.bonecos) if (derrubar.has(b.id)) avisar('derrubou', b.faixa, b.x);
  j.derrubados += j.bonecos.filter((b) => derrubar.has(b.id)).length;
  const fora = new Set([...derrubar, ...passaram.map((b) => b.id)]);
  j.bonecos = j.bonecos.filter((b) => !fora.has(b.id));

  if (j.muros.some((m) => m <= 0)) j.fim = 'perdeu';
  else if (j.prox >= j.entradas.length && j.bonecos.length === 0) j.fim = 'ganhou';
  return j;
}
