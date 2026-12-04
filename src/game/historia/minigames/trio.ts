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
 * O ESCUDO DE VERDADE (03/12/2026, rodada 2): o boneco só cai com o escudo segurado SEM SOLTAR
 * (soltou, ele se levanta e a barra zera); os bonecos PESADOS (maiores, com a cinta de ferro)
 * precisam do dobro; segurar sem boneco encostado cansa muito mais rápido; e soltar com o boneco
 * encostado deixa ele empurrar (o empurrão só desce devagar enquanto segura). Um boneco atrás do
 * outro espera a vez (não encosta dois de uma vez). No capítulo do Cassius (só o escudo), a faixa
 * de cima tem mais bonecos, pares colados e pesados: é preciso olhar quem vem, e não bater no ritmo.
 */

export type Heroi = 'cassius' | 'octavius' | 'helios';
export const FAIXAS: Heroi[] = ['cassius', 'octavius', 'helios'];

export const FIM = 6; // o boneco que chega aqui passou
export const ESCUDO = 18; // onde o boneco encosta no escudo do Cassius
export const SEGURAR_DURA = 0.55;
/** o boneco pesado precisa do escudo segurado por mais tempo, sem soltar */
export const SEGURAR_PESADO = 1.6;
export const EMPURRA_DURA = 1.0;
/** o pesado empurra com mais força: passa bem mais rápido se pegar o escudo baixado */
export const EMPURRA_PESADO = 0.25;
/** enquanto segura, o empurrão acumulado desce devagar (por segundo) */
export const EMPURRA_DESCE = 0.2;
/** um boneco atrás do outro espera a esta distância (não encostam dois de uma vez) */
export const FILA = 7;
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
/** segurando com boneco encostado, gasta pouco; segurando no vazio, gasta muito */
export const FOLEGO_GASTA_EMPURRANDO = 0.08;
export const FOLEGO_GASTA_VAZIO = 1.8;
/** segurar no vazio só pesa depois deste tempo (dá para apertar um tiquinho antes e soltar um pouco depois) */
export const VAZIO_FOLGA = 0.4;
export const FOLEGO_VOLTA = 0.6;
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
  /** Cassius: o boneco pesado (precisa de SEGURAR_PESADO) */
  pesado: boolean;
  /** Cassius: o escudo chegou a segurar este boneco, e quanto ele empurrou antes disso (escudo tarde) */
  segurou?: boolean;
  atraso?: number;
}

/** quanto tempo segurando, sem soltar, derruba este boneco */
export const segurarDe = (b: { pesado?: boolean }) => (b.pesado ? SEGURAR_PESADO : SEGURAR_DURA);
/** quanto tempo empurrando (escudo baixado) este boneco leva para passar */
export const empurraDe = (b: { pesado?: boolean }) => (b.pesado ? EMPURRA_PESADO : EMPURRA_DURA);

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

export type EntradaBoneco = { t: number; faixa: number; vel: number; pesado?: boolean; /** de onde entra (padrão 100: o monte de palha) */ x0?: number };

/** No capítulo do Cassius (só o escudo): quantos bonecos em cada faixa (somam os mesmos 42). */
export const POR_FAIXA_SOLO = [20, 11, 11];

/**
 * Os 42 bonecos (14 por faixa), em três levas: quando entram e em que faixa. Cada tentativa sorteia outra
 * ordem (nunca 3 seguidos na mesma faixa), outros intervalos e velocidades um pouco diferentes.
 * Começa já com movimento (o primeiro entra logo) e vai ficando cada vez mais junto.
 */
export function gerarEntradas(semente: number, solo = false): EntradaBoneco[] {
  if (solo) return gerarSolo(semente);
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

/**
 * O capítulo do Cassius: você só tem o escudo, então a faixa de cima é a que importa. 20 bonecos
 * nela (11 em cada uma das outras, que os companheiros cuidam), com ritmo quebrado: às vezes um
 * colado no outro (não solte entre eles!), às vezes uma pausa longa (solte e descanse), e bonecos
 * pesados cada vez mais (segure o dobro). Nenhum ritmo fixo dá conta: tem que olhar.
 */
function gerarSolo(semente: number): EntradaBoneco[] {
  const r = sorteador(semente);
  const out: EntradaBoneco[] = [];
  const n = POR_FAIXA_SOLO[0]!;
  // a faixa de cima: os tempos de chegada
  let t = 0.8;
  for (let k = 0; k < n; k++) {
    const f = k / (n - 1);
    const pesado = k >= 3 && r() < 0.2 + f * 0.35;
    const vel = (14 + f * 8) * (0.9 + r() * 0.2) * (pesado ? 0.8 : 1);
    // o primeiro já sai andando de perto do monte (o jogo começa logo)
    out.push({ t, faixa: 0, vel, pesado, ...(k === 0 ? { x0: 62 } : {}) });
    const sorte = r();
    const colado = k >= 2 && sorte < 0.18 + f * 0.17;
    const pausa = !colado && sorte > 0.74;
    t += colado ? 0.35 + r() * 0.25 : pausa ? 3.2 + r() * 1.0 : (2.0 - f * 0.5) * (0.75 + r() * 0.55);
    if (k + 1 === 7 || k + 1 === 14) t += RESPIRO;
  }
  const fim = t;
  // as outras faixas: espalhadas no mesmo tempo (é só para a muralha estar viva)
  for (const faixa of [1, 2]) {
    const m = POR_FAIXA_SOLO[faixa]!;
    for (let k = 0; k < m; k++) {
      const f = k / (m - 1);
      out.push({ t: 1.2 + faixa * 0.6 + (k / m) * (fim - 2) + r() * 0.5, faixa, vel: (15 + f * 9) * (0.92 + r() * 0.16) });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

/** Uma muralha de exemplo (para contar e para os testes). */
export const ENTRADAS: EntradaBoneco[] = gerarEntradas(1);

/** Por que o boneco passou (a tela de quando perde mostra isso). */
export type Motivo = 'tarde' | 'soltou' | 'cansou' | 'vazio' | 'atrasou' | 'enroscou' | 'escuro' | 'ofuscado';

export type Aviso = 'derrubou' | 'passou' | 'errou' | 'clarao' | 'armadilha' | 'escudo' | 'cansou';

export interface Jogo {
  t: number;
  /** os bonecos desta tentativa */
  entradas: EntradaBoneco[];
  /** o capítulo do Cassius (você só tem o escudo) */
  solo: boolean;
  /** segurou no vazio há pouco (para a tela de quando perde) */
  vazioT: number;
  /** desde quando está segurando sem boneco encostado (-1: não está) */
  vazioDesde: number;
  bonecos: Boneco[];
  prox: number;
  muros: number[];
  derrubados: number;
  /** quantos caíram em cada faixa (no capítulo do Cassius o placar conta só a dele) */
  derrubadosFaixa: number[];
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

export function novoJogo(semente: number = Math.floor(Math.random() * 1e9), solo = false): Jogo {
  return {
    t: 0,
    entradas: gerarEntradas(semente, solo),
    solo,
    vazioT: -9,
    vazioDesde: -1,
    bonecos: [],
    prox: 0,
    muros: [MURO, MURO, MURO],
    derrubados: 0,
    derrubadosFaixa: [0, 0, 0],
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
    j.bonecos = [...j.bonecos, { id: j.prox, faixa: e.faixa, x: e.x0 ?? 100, vel: e.vel, contato: 0, empurrao: 0, pesado: !!e.pesado }];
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

  // Cassius: o fôlego do escudo (segurar no vazio gasta muito mais)
  const encostado = j.bonecos.some((b) => b.faixa === 0 && b.x <= ESCUDO + 0.01);
  if (j.cansado) {
    j.folego = Math.min(1, j.folego + FOLEGO_VOLTA_CANSADO * dt);
    if (j.folego >= VOLTA_ESCUDO) j.cansado = false;
  } else if (ent.escudo) {
    if (encostado) j.vazioDesde = -1;
    else if (j.vazioDesde < 0) j.vazioDesde = j.t;
    const vazio = j.vazioDesde >= 0 && j.t - j.vazioDesde > VAZIO_FOLGA;
    if (vazio) j.vazioT = j.t;
    j.folego = Math.max(0, j.folego - (vazio ? FOLEGO_GASTA_VAZIO : FOLEGO_GASTA_EMPURRANDO) * dt);
    if (j.folego <= 0) {
      j.cansado = true;
      avisar('cansou', 0);
    }
  } else j.folego = Math.min(1, j.folego + FOLEGO_VOLTA * dt);
  if (!ent.escudo || j.cansado) j.vazioDesde = -1;
  const escudo = ent.escudo && !j.cansado;

  // a fila da faixa de cima: só o da frente encosta; os outros esperam atrás
  const fila = new Map<number, number>();
  let limite = ESCUDO;
  for (const b of j.bonecos.filter((b) => b.faixa === 0).sort((a, b) => a.x - b.x)) {
    fila.set(b.id, limite);
    limite = Math.max(limite, b.x - b.vel * dt) + FILA;
  }
  j.bonecos = j.bonecos.map((b0) => {
    const b = { ...b0 };
    if (b.faixa === 0) {
      const min = fila.get(b.id) ?? ESCUDO;
      b.x = Math.max(min, b.x - b.vel * dt);
      if (b.x > ESCUDO + 0.01) return b;
      b.x = ESCUDO;
      if (escudo) {
        b.contato += dt;
        b.segurou = true;
        b.empurrao = Math.max(0, b.empurrao - EMPURRA_DESCE * dt);
        if (b.contato >= segurarDe(b)) derrubar.add(b.id);
      } else {
        // soltou: ele se levanta (a barra zera) e empurra
        b.contato = 0;
        b.empurrao += dt;
        if (!b.segurou) b.atraso = (b.atraso ?? 0) + dt;
        if (b.empurrao >= empurraDe(b)) passaram.push(b);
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
        b.faixa === 0 ? (j.cansado || j.avisos.some((a) => a.tipo === 'cansou') ? (j.t - j.vazioT < 4 ? 'vazio' : 'cansou') : !b.segurou || (b.atraso ?? 0) > 0.15 ? 'tarde' : 'soltou') : b.faixa === 1 ? (j.armadilhaPronta - j.t > ARMA_DE_NOVO ? 'enroscou' : 'atrasou') : j.claraoPronto - j.t > CLARAO_RECARGA ? 'ofuscado' : 'escuro',
    };
    j.muros = j.muros.map((m, k) => (k === b.faixa ? m - 1 : m));
    avisar('passou', b.faixa);
  }
  for (const b of j.bonecos) if (derrubar.has(b.id)) avisar('derrubou', b.faixa, b.x);
  const caidos = j.bonecos.filter((b) => derrubar.has(b.id));
  j.derrubados += caidos.length;
  if (caidos.length) j.derrubadosFaixa = j.derrubadosFaixa.map((n, k) => n + caidos.filter((b) => b.faixa === k).length);
  const fora = new Set([...derrubar, ...passaram.map((b) => b.id)]);
  j.bonecos = j.bonecos.filter((b) => !fora.has(b.id));

  if (j.muros.some((m) => m <= 0)) j.fim = 'perdeu';
  else if (j.prox >= j.entradas.length && j.bonecos.length === 0) j.fim = 'ganhou';
  return j;
}
