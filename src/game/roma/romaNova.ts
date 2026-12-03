import type { Direcao, EntradaMundo } from '@/game/historia/mundo';
import type { Fala, Falante } from '@/game/historia/roteiro';

/**
 * A ROMA NOVA (03/12/2026, Lote 1: o motor). O mapa aberto de verdade que vai substituir a Roma
 * caminhável: visto de cima e meio de lado, 200 × 140 quadradinhos do tamanho de uma pessoa, com
 * três andares que se trocam por escadas e bueiros (a rua, os telhados e o que fica por baixo) e
 * salas próprias para os prédios grandes.
 *
 * O Lucas pediu (03/12): reaproveitar só quando for preciso; cada prédio, pessoa, sala e fala com a
 * sua personalidade. Por isso cada prédio tem um `jeito` (o que o desenho mostra só nele) e cada
 * pessoa, um nome e um jeito de andar e de falar. Todas as falas são RASCUNHO para o Lucas reescrever.
 *
 * O Lote 1 traz só um bairro de teste (no lugar onde o Fórum vai ficar); o resto de Roma fica na
 * névoa até os próximos lotes. Funções puras, para dar para testar.
 */
export const LARGURA = 200;
export const ALTURA = 140;
/** O mapa é desenhado em pedaços de 16 × 16: só os pedaços perto da tela existem de verdade. */
export const PEDACO = 16;
/** Quantos quadradinhos de largura cabem na tela. */
export const VISIVEL = 16;
export const VELOCIDADE = 3.4;

/** Os andares de Roma. As salas dos prédios grandes têm o próprio mapa. */
export type Andar = 'rua' | 'telhado' | 'baixo' | `sala:${string}`;

/** O chão da rua. */
export const RUA = {
  FORA: 0, // a névoa: o resto de Roma, que ainda não foi feito
  PEDRA: 1, // a rua de pedra
  MARMORE: 2, // a praça
  TERRA: 3, // o beco
  GRAMA: 4,
  PAREDE: 5, // a base de um prédio (o prédio desenha por cima)
  MADEIRA: 6, // o piso de dentro de uma casa
  MOVEL: 7, // mesa, barril, banco (dentro das casas)
  FONTE: 8,
  ARVORE: 9,
  COLUNA: 10,
  MURO: 11,
  BUEIRO: 12,
  ENTULHO: 13,
  PLACA: 14,
  BANCA: 15, // a banca de um vendedor
  DEGRAU: 16, // os degraus que sobem para a praça
  BANCO: 17, // um banco de pedra (dá para sentar e esperar a hora passar)
} as const;
/** Os telhados: onde dá para pisar lá em cima. */
export const CIMA = { VAZIO: 0, TELHA: 1, TABUA: 2 } as const;
/** Por baixo: os túneis e o esgoto. */
export const BAIXO = { ROCHA: 0, TUNEL: 1, CANAL: 2 } as const;
/** As salas próprias. */
export const SALA = { NADA: 0, PISO: 1, PAREDE: 2, MOVEL: 3, SAIDA: 4, TAPETE: 5 } as const;

const SOLIDO: Record<'rua' | 'telhado' | 'baixo' | 'sala', Set<number>> = {
  rua: new Set([RUA.FORA, RUA.PAREDE, RUA.MOVEL, RUA.FONTE, RUA.ARVORE, RUA.COLUNA, RUA.MURO, RUA.ENTULHO, RUA.PLACA, RUA.BANCA, RUA.BANCO]),
  telhado: new Set([CIMA.VAZIO]),
  baixo: new Set([BAIXO.ROCHA, BAIXO.CANAL]),
  sala: new Set([SALA.NADA, SALA.PAREDE, SALA.MOVEL]),
};

/** O jeito de cada prédio: o que o desenho mostra só nele. */
export type JeitoPredio =
  | 'flores' // vasos de flor na janela e uma trepadeira
  | 'sapateiro' // botas penduradas na porta e uma placa de bota
  | 'remendado' // telhado remendado com tábuas, uma janela tapada
  | 'taverna' // a placa do caneco, lanterna e barris na porta
  | 'salao' // colunas de mármore, escadaria e um friso com as três estrelas apagadas
  | 'padeiro' // chaminé com fumaça e pães na janela
  | 'pombal' // um pombal no telhado
  | 'tecelao' // panos coloridos secando na janela
  | 'vazio'; // a casa fechada: tábuas pregadas na porta

export interface Predio {
  id: string;
  nome: string;
  /** A base no chão (sólida). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Quanto o telhado sobe acima da base (quem passa atrás fica escondido). */
  alto: number;
  /** casa: só de fora · pequeno: o telhado some quando você entra · grande: tem sala própria. */
  tipo: 'casa' | 'pequeno' | 'grande';
  jeito: JeitoPredio;
  /** As cores do telhado e da parede (cada prédio com as suas). */
  telhado: string;
  parede: string;
  /** A porta (x na parede de baixo). */
  porta?: number;
  /** Dá para andar no telhado. */
  andavel?: boolean;
  /** A sala própria (prédio grande). */
  sala?: string;
}

/** Linha de baixo do prédio (a frente) e o topo do desenho. */
export const baseDe = (p: Predio) => p.y + p.h;
export const topoDe = (p: Predio) => p.y - p.alto;
/** A fachada ocupa as duas últimas linhas; o telhado, o resto. */
export const FACHADA = 2;

/** As coisas altas que ficam na frente ou atrás de quem passa (árvore, coluna, fonte...). */
export interface Enfeite {
  id: string;
  tipo: 'pinheiro' | 'cipreste' | 'coluna' | 'fonte' | 'placa' | 'entulho' | 'banca' | 'varal' | 'barris' | 'lampiao' | 'banco';
  x: number;
  y: number;
  /** Só o varal: de onde até onde vai (de uma parede a outra). */
  ate?: number;
}

export interface PessoaRoma {
  id: string;
  /** O nome dela (cada pessoa é alguém). */
  nome: string;
  quem: Falante;
  andar: Andar;
  rota: [number, number][];
  /** Quanto para em cada ponto (ms) e a velocidade (cada um anda do seu jeito). */
  pausa: number;
  velocidade: number;
  falas: Fala[];
}

export interface CoisaRoma {
  id: string;
  andar: Andar;
  x: number;
  y: number;
  falas: Fala[];
}

/** Escada, escada de mão ou bueiro: liga dois andares. */
export interface Passagem {
  id: string;
  tipo: 'escada' | 'escadaMao' | 'bueiro';
  a: { andar: Andar; x: number; y: number };
  b: { andar: Andar; x: number; y: number };
}

/** A sala própria de um prédio grande: o mapa dela e por onde se sai. */
export interface SalaRoma {
  id: string;
  nome: string;
  w: number;
  h: number;
  grade: Uint8Array;
  /** Onde você aparece ao entrar (na frente da saída). */
  entrada: [number, number];
  /** O que tem em cada móvel (para o desenho de cada um ser diferente). */
  moveis: { x: number; y: number; tipo: 'mesa-longa' | 'estante' | 'busto' | 'tribuna' | 'bau' }[];
}

export interface Roma {
  grades: { rua: Uint8Array; telhado: Uint8Array; baixo: Uint8Array };
  predios: Predio[];
  enfeites: Enfeite[];
  pessoas: PessoaRoma[];
  coisas: CoisaRoma[];
  passagens: Passagem[];
  salas: Record<string, SalaRoma>;
  /** Os móveis de dentro das casas (cada um desenhado do seu jeito). */
  moveis: { x: number; y: number; tipo: 'barril' | 'mesa' | 'balcao' | 'banco' }[];
  /** Os bancos e a beira da fonte: sentar e esperar. */
  descansos: Descanso[];
  inicio: [number, number];
  /** O bairro pronto (o resto é névoa). */
  pronto: { x0: number; y0: number; x1: number; y1: number };
}

export const ehSala = (a: Andar): a is `sala:${string}` => a.startsWith('sala:');
export const tipoDoAndar = (a: Andar): 'rua' | 'telhado' | 'baixo' | 'sala' => (ehSala(a) ? 'sala' : a);

/** Largura e altura do mapa de um andar. */
export function tamanhoDo(r: Roma, a: Andar): [number, number] {
  if (ehSala(a)) {
    const s = r.salas[a.slice(5)];
    return s ? [s.w, s.h] : [1, 1];
  }
  return [LARGURA, ALTURA];
}

/** O que tem num quadradinho de um andar (fora do mapa conta como sólido). */
export function ladrilho(r: Roma, a: Andar, x: number, y: number): number {
  const [w, h] = tamanhoDo(r, a);
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  if (xi < 0 || yi < 0 || xi >= w || yi >= h) return 0;
  const g = ehSala(a) ? r.salas[a.slice(5)]!.grade : r.grades[a];
  return g[yi * w + xi]!;
}

export function solido(r: Roma, a: Andar, x: number, y: number): boolean {
  return SOLIDO[tipoDoAndar(a)].has(ladrilho(r, a, x, y));
}

export interface EstadoPessoa {
  x: number;
  y: number;
  alvo: number;
  esperaAte: number;
  dir: Direcao;
  andando: boolean;
}

// ---------------------------------------------------------------------------------------------
// O RELÓGIO DE ROMA (03/12/2026, o Lucas: "pode ir passando devagar, bem mais devagar; e você
// escolhe acelerar"). O dia tem manhã, tarde e noite, com 20 minutos de jogo cada. Ele para nas
// conversas. Sentado num banco ou na beira da fonte, dá para esperar a próxima parte do dia.
// ---------------------------------------------------------------------------------------------
export type Hora = 'manha' | 'tarde' | 'noite';
export const PARTE_DO_DIA = 20 * 60 * 1000;
export const DIA = 3 * PARTE_DO_DIA;
export const HORAS: Hora[] = ['manha', 'tarde', 'noite'];
export const NOME_DA_HORA: Record<Hora, string> = { manha: 'MANHÃ', tarde: 'TARDE', noite: 'NOITE' };
/** Que parte do dia é (o relógio vai de 0 até DIA e volta). */
export const horaDe = (relogio: number): Hora => HORAS[Math.floor((((relogio % DIA) + DIA) % DIA) / PARTE_DO_DIA)]!;
/** Quanto do dia já passou (de 0 a 1). */
export const fracaoDoDia = (relogio: number) => (((relogio % DIA) + DIA) % DIA) / DIA;
/** Quando começa a próxima vez que chega essa hora (sempre para a frente). */
export function relogioAte(relogio: number, hora: Hora): number {
  const inicio = HORAS.indexOf(hora) * PARTE_DO_DIA;
  const dia = Math.floor(relogio / DIA) * DIA;
  let alvo = dia + inicio;
  while (alvo <= relogio) alvo += DIA;
  return alvo;
}
/** As horas que dá para esperar a partir de agora, na ordem em que chegam. */
export function proximasHoras(relogio: number): Hora[] {
  const agora = HORAS.indexOf(horaDe(relogio));
  return [1, 2, 3].map((k) => HORAS[(agora + k) % 3]!);
}

/**
 * A luz de cada momento do dia: a cor por cima da cidade, a força do sol (as sombras) e de que lado
 * ele está, e o quanto é noite (as lanternas acendem). A cor muda devagar, sem pulo.
 */
export interface LuzDoDia {
  cor: [number, number, number];
  forca: number;
  /** Para onde a sombra cai (em quadradinhos): de manhã para a esquerda, de tarde para a direita. */
  sombraX: number;
  sombraY: number;
  sol: number;
  noite: number;
}
const QUADROS: [number, [number, number, number, number]][] = [
  [0.0, [255, 170, 120, 0.22]], // o amanhecer
  [0.08, [255, 236, 200, 0.06]],
  [0.33, [255, 250, 240, 0.0]], // meio do dia
  [0.55, [255, 200, 140, 0.1]],
  [0.64, [255, 120, 60, 0.26]], // o pôr do sol
  [0.7, [70, 40, 110, 0.42]],
  [0.78, [10, 16, 50, 0.6]], // noite fechada
  [0.95, [18, 22, 64, 0.56]],
  [1.0, [255, 170, 120, 0.22]],
];
export function luzDoDia(relogio: number): LuzDoDia {
  const f = fracaoDoDia(relogio);
  let k = 0;
  while (k < QUADROS.length - 2 && QUADROS[k + 1]![0] <= f) k++;
  const [fa, a] = QUADROS[k]!;
  const [fb, b] = QUADROS[k + 1]!;
  const t = fb > fa ? (f - fa) / (fb - fa) : 0;
  const mix = (i: number) => a[i]! + (b[i]! - a[i]!) * t;
  // o sol anda de manhã (0) até o fim da tarde (2/3)
  const dia = f < 2 / 3;
  const q = dia ? f / (2 / 3) : 0;
  const sol = dia ? Math.sin(Math.PI * q) : 0;
  const noite = f < 2 / 3 ? 0 : Math.min(1, (f - 2 / 3) / 0.08) * (f > 0.97 ? (1 - f) / 0.03 : 1);
  return {
    cor: [Math.round(mix(0)), Math.round(mix(1)), Math.round(mix(2))],
    forca: mix(3),
    sombraX: dia ? -3 + 6 * q : 0,
    sombraY: dia ? 0.5 + Math.abs(q - 0.5) * 1.4 : 0,
    sol: dia ? Math.min(1, sol * 1.6) : 0,
    noite,
  };
}

export interface EstadoRoma {
  tempo: number;
  /** O relógio de Roma (ms desde o começo do primeiro dia). */
  relogio: number;
  andar: Andar;
  x: number;
  y: number;
  dir: Direcao;
  andando: boolean;
  pessoas: Record<string, EstadoPessoa>;
  vistos: string[];
}

/** Os pés do gladiador: uma caixa de 0,6 × 0,32, como no mapa de hoje. */
export function livreRoma(r: Roma, a: Andar, x: number, y: number, pessoas: EstadoRoma['pessoas'] = {}, quem: PessoaRoma[] = []): boolean {
  for (const [cx, cy] of [
    [x - 0.3, y - 0.32],
    [x + 0.3, y - 0.32],
    [x - 0.3, y - 0.02],
    [x + 0.3, y - 0.02],
  ] as const) {
    if (solido(r, a, cx, cy)) return false;
  }
  for (const p of quem) {
    if (p.andar !== a) continue;
    const at = pessoas[p.id];
    if (at && Math.abs(at.x - x) < 0.55 && Math.abs(at.y - y) < 0.32) return false;
  }
  return true;
}

export function novaRoma(r: Roma): EstadoRoma {
  return {
    tempo: 0,
    relogio: PARTE_DO_DIA * 0.15, // começa no meio da manhã
    andar: 'rua',
    x: r.inicio[0] + 0.5,
    y: r.inicio[1] + 0.8,
    dir: 'cima',
    andando: false,
    pessoas: Object.fromEntries(r.pessoas.map((p) => [p.id, { x: p.rota[0]![0] + 0.5, y: p.rota[0]![1] + 0.8, alvo: 0, esperaAte: 0, dir: 'baixo' as Direcao, andando: false }])),
    vistos: [],
  };
}

/** Um passo de Roma (dt em ms). Durante uma conversa, ninguém anda. */
export function passoRoma(r: Roma, s: EstadoRoma, e: EntradaMundo, dt: number, parado = false): EstadoRoma {
  const seg = dt / 1000;
  const tempo = s.tempo + dt;
  let { x, y, dir } = s;
  let andando = false;
  if (!parado) {
    let dx = (e.dir ? 1 : 0) - (e.esq ? 1 : 0);
    let dy = (e.baixo ? 1 : 0) - (e.cima ? 1 : 0);
    let n = dx && dy ? Math.SQRT1_2 : 1;
    const forca = Math.hypot(e.vx ?? 0, e.vy ?? 0);
    if (forca > 0.05) {
      dx = (e.vx ?? 0) / forca;
      dy = (e.vy ?? 0) / forca;
      n = Math.min(1, 0.45 + forca * 0.7);
    }
    if (dx || dy) {
      andando = true;
      const passo = VELOCIDADE * seg * n;
      if (dx && livreRoma(r, s.andar, x + dx * passo, y, s.pessoas, r.pessoas)) x += dx * passo;
      if (dy && livreRoma(r, s.andar, x, y + dy * passo, s.pessoas, r.pessoas)) y += dy * passo;
      dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'dir' : 'esq') : dy > 0 ? 'baixo' : 'cima';
    }
  }
  const pessoas = { ...s.pessoas };
  if (!parado) {
    for (const p of r.pessoas) {
      const at = pessoas[p.id]!;
      if (p.rota.length < 2 || tempo < at.esperaAte) {
        if (at.andando) pessoas[p.id] = { ...at, andando: false };
        continue;
      }
      // Perto do gladiador (no mesmo andar), a pessoa para e olha para ele.
      if (p.andar === s.andar && Math.hypot(at.x - x, at.y - y) < 1.6) {
        const virar: Direcao = Math.abs(x - at.x) > Math.abs(y - at.y) ? (x > at.x ? 'dir' : 'esq') : y > at.y ? 'baixo' : 'cima';
        pessoas[p.id] = { ...at, dir: virar, andando: false };
        continue;
      }
      const [ax, ay] = p.rota[at.alvo]!;
      const ddx = ax + 0.5 - at.x;
      const ddy = ay + 0.8 - at.y;
      const d = Math.hypot(ddx, ddy);
      if (d < 0.05) {
        pessoas[p.id] = { ...at, alvo: (at.alvo + 1) % p.rota.length, esperaAte: tempo + p.pausa, andando: false };
        continue;
      }
      const passo = Math.min(d, p.velocidade * seg);
      pessoas[p.id] = { ...at, x: at.x + (ddx / d) * passo, y: at.y + (ddy / d) * passo, dir: Math.abs(ddx) > Math.abs(ddy) ? (ddx > 0 ? 'dir' : 'esq') : ddy > 0 ? 'baixo' : 'cima', andando: true };
    }
  }
  return { ...s, tempo, relogio: parado ? s.relogio : s.relogio + dt, x, y, dir, andando, pessoas };
}

/** O prédio pequeno em que o gladiador está dentro (o telhado dele some). */
export function dentroDe(r: Roma, s: EstadoRoma): Predio | null {
  if (s.andar !== 'rua') return null;
  return r.predios.find((p) => p.tipo === 'pequeno' && s.x > p.x && s.x < p.x + p.w && s.y > p.y && s.y <= baseDe(p) + 0.05) ?? null;
}

/** Atrás de um prédio: o desenho dele cobre o gladiador (aparece só o contorno). */
export function atrasDe(r: Roma, s: EstadoRoma): Predio | null {
  if (s.andar !== 'rua') return null;
  const dentro = dentroDe(r, s);
  return r.predios.find((p) => p !== dentro && s.x > p.x - 0.2 && s.x < p.x + p.w + 0.2 && s.y - 1.3 < baseDe(p) - 0.2 && s.y > topoDe(p) && s.y < baseDe(p)) ?? null;
}

/** Atrás de uma coisa alta (árvore, coluna): também só o contorno. */
export function atrasDeEnfeite(r: Roma, s: EstadoRoma): Enfeite | null {
  if (s.andar !== 'rua') return null;
  return r.enfeites.find((e) => (e.tipo === 'pinheiro' || e.tipo === 'cipreste' || e.tipo === 'coluna') && Math.abs(s.x - (e.x + 0.5)) < 1 && s.y < e.y + 0.6 && s.y > e.y - 2.4) ?? null;
}

export type AlvoRoma =
  | { tipo: 'pessoa'; p: PessoaRoma }
  | { tipo: 'coisa'; c: CoisaRoma }
  | { tipo: 'passagem'; g: Passagem; sobe: boolean }
  | { tipo: 'porta'; predio: Predio }
  | { tipo: 'descanso'; d: Descanso };

/** Onde dá para sentar e esperar a hora passar. */
export interface Descanso {
  id: string;
  x: number;
  y: number;
}

const ORDEM: Andar[] = ['baixo', 'rua', 'telhado'];
const altura = (a: Andar) => (ehSala(a) ? 1 : ORDEM.indexOf(a));

/** O que dá para usar agora, na frente do gladiador. */
export function pertoRoma(r: Roma, s: EstadoRoma): AlvoRoma | null {
  const frente = { cima: [0, -0.6], baixo: [0, 0.4], esq: [-0.6, 0], dir: [0.6, 0] }[s.dir];
  const fx = s.x + frente[0]!;
  const fy = s.y - 0.3 + frente[1]!;
  let melhor: { d: number; r: AlvoRoma } | null = null;
  const tenta = (d: number, alvo: AlvoRoma, raio = 1.25) => {
    if (d < raio && (!melhor || d < melhor.d)) melhor = { d, r: alvo };
  };
  for (const p of r.pessoas) {
    if (p.andar !== s.andar) continue;
    const at = s.pessoas[p.id]!;
    tenta(Math.hypot(at.x - fx, at.y - 0.3 - fy), { tipo: 'pessoa', p });
  }
  for (const c of r.coisas) if (c.andar === s.andar) tenta(Math.hypot(c.x + 0.5 - fx, c.y + 0.5 - fy), { tipo: 'coisa', c });
  for (const g of r.passagens) {
    for (const [ponta, outra] of [
      [g.a, g.b],
      [g.b, g.a],
    ] as const) {
      // a passagem se usa em cima dela (pisando no bueiro, no pé da escada)
      if (ponta.andar === s.andar) tenta(Math.hypot(ponta.x + 0.5 - s.x, ponta.y + 0.6 - s.y), { tipo: 'passagem', g, sobe: altura(outra.andar) > altura(ponta.andar) }, 0.9);
    }
  }
  if (s.andar === 'rua') for (const d of r.descansos) tenta(Math.hypot(d.x + 0.5 - fx, d.y + 0.5 - fy), { tipo: 'descanso', d });
  if (s.andar === 'rua')
    for (const p of r.predios) if (p.tipo === 'grande' && p.porta !== undefined) tenta(Math.hypot(p.porta + 0.5 - fx, baseDe(p) - 0.2 - fy), { tipo: 'porta', predio: p });
  return (melhor as { d: number; r: AlvoRoma } | null)?.r ?? null;
}

/** Usar uma passagem: aparece na outra ponta. */
export function atravessar(s: EstadoRoma, g: Passagem): EstadoRoma {
  const destino = g.a.andar === s.andar && Math.hypot(g.a.x + 0.5 - s.x, g.a.y + 0.6 - s.y) < 1.2 ? g.b : g.a;
  return { ...s, andar: destino.andar, x: destino.x + 0.5, y: destino.y + 0.8, andando: false };
}

/** Entrar na sala de um prédio grande e sair dela (de volta na frente da porta). */
export function entrarNaSala(r: Roma, s: EstadoRoma, p: Predio): EstadoRoma {
  const sala = p.sala ? r.salas[p.sala] : undefined;
  if (!sala) return s;
  return { ...s, andar: `sala:${sala.id}`, x: sala.entrada[0] + 0.5, y: sala.entrada[1] + 0.8, dir: 'cima', andando: false };
}
export function sairDaSala(r: Roma, s: EstadoRoma): EstadoRoma {
  if (!ehSala(s.andar)) return s;
  const id = s.andar.slice(5);
  const p = r.predios.find((x) => x.sala === id);
  if (!p || p.porta === undefined) return s;
  return { ...s, andar: 'rua', x: p.porta + 0.5, y: baseDe(p) + 0.85, dir: 'baixo', andando: false };
}
/** Pisou na saída da sala? */
export const naSaida = (r: Roma, s: EstadoRoma) => ehSala(s.andar) && ladrilho(r, s.andar, s.x, s.y - 0.1) === SALA.SAIDA;

export function marcarVistoRoma(s: EstadoRoma, id: string): EstadoRoma {
  return s.vistos.includes(id) ? s : { ...s, vistos: [...s.vistos, id] };
}

/** Os pedaços do mapa que aparecem na tela (com um pouco de folga). */
export function pedacosVisiveis(cx: number, cy: number, largura: number, alturaTela: number, w = LARGURA, h = ALTURA): [number, number][] {
  const r: [number, number][] = [];
  const x0 = Math.max(0, Math.floor((cx - 1) / PEDACO));
  const y0 = Math.max(0, Math.floor((cy - 1) / PEDACO));
  const x1 = Math.min(Math.ceil(w / PEDACO) - 1, Math.floor((cx + largura + 1) / PEDACO));
  const y1 = Math.min(Math.ceil(h / PEDACO) - 1, Math.floor((cy + alturaTela + 1) / PEDACO));
  for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) r.push([px, py]);
  return r;
}

// ---------------------------------------------------------------------------------------------
// O BAIRRO DE TESTE (Lote 1): ruas, uma praça, casas para passar atrás, uma taverna em que o
// telhado some, um salão com sala própria, telhados ligados por uma tábua e um túnel por baixo.
// Fica no lugar do Fórum e vai ser trocado pelo Fórum de verdade no Lote 2.
// ---------------------------------------------------------------------------------------------

function criarGrade(w: number, h: number, v: number): Uint8Array {
  return new Uint8Array(w * h).fill(v);
}
function retangulo(g: Uint8Array, w: number, x0: number, y0: number, x1: number, y1: number, v: number) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y * w + x] = v;
}

const PREDIOS_TESTE: Predio[] = [
  // a fileira de cima (dá para passar atrás delas pelo beco de trás)
  { id: 'casa-flores', nome: 'Casa da Dona Aurélia', x: 73, y: 46, w: 7, h: 5, alto: 3, tipo: 'casa', jeito: 'flores', telhado: '#b4583c', parede: '#e0c49a', andavel: true },
  { id: 'casa-sapateiro', nome: 'Oficina do Sapateiro', x: 82, y: 46, w: 7, h: 5, alto: 3, tipo: 'casa', jeito: 'sapateiro', telhado: '#9a4a34', parede: '#d4b08a', andavel: true },
  { id: 'taverna', nome: 'Taverna do Caneco Torto', x: 90, y: 44, w: 7, h: 7, alto: 3, tipo: 'pequeno', jeito: 'taverna', telhado: '#7a3a2a', parede: '#c89a6a', porta: 93 },
  { id: 'casa-fechada', nome: 'Casa Fechada', x: 98, y: 46, w: 7, h: 5, alto: 3, tipo: 'casa', jeito: 'vazio', telhado: '#8a6a5a', parede: '#b8a48c' },
  { id: 'salao', nome: 'Salão das Vozes', x: 108, y: 44, w: 13, h: 8, alto: 4, tipo: 'grande', jeito: 'salao', telhado: '#6a7a8a', parede: '#e8e0d0', porta: 114, sala: 'salao' },
  { id: 'casa-pombal', nome: 'Casa do Pombal', x: 122, y: 46, w: 6, h: 5, alto: 3, tipo: 'casa', jeito: 'pombal', telhado: '#a8603e', parede: '#dcc8a8' },
  // a fileira de baixo
  { id: 'padaria', nome: 'Padaria da Esquina', x: 72, y: 77, w: 7, h: 5, alto: 3, tipo: 'casa', jeito: 'padeiro', telhado: '#b06a40', parede: '#e8d0a8' },
  { id: 'casa-remendada', nome: 'Casa Remendada', x: 80, y: 77, w: 6, h: 5, alto: 3, tipo: 'casa', jeito: 'remendado', telhado: '#946048', parede: '#c4a888' },
  { id: 'tecelao', nome: 'Casa do Tecelão', x: 112, y: 77, w: 7, h: 5, alto: 3, tipo: 'casa', jeito: 'tecelao', telhado: '#a44a3a', parede: '#e4d4b4' },
];

function salaDoSalao(): SalaRoma {
  // O Salão das Vozes por dentro: um salão comprido de mármore, uma mesa longa, estantes, a tribuna e um baú.
  const w = 17;
  const h = 12;
  const g = criarGrade(w, h, SALA.NADA);
  retangulo(g, w, 0, 0, w - 1, h - 1, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  retangulo(g, w, 6, 3, 10, h - 2, SALA.TAPETE);
  const moveis: SalaRoma['moveis'] = [
    { x: 7, y: 5, tipo: 'mesa-longa' },
    { x: 8, y: 5, tipo: 'mesa-longa' },
    { x: 9, y: 5, tipo: 'mesa-longa' },
    { x: 1, y: 2, tipo: 'estante' },
    { x: 2, y: 2, tipo: 'estante' },
    { x: 14, y: 2, tipo: 'estante' },
    { x: 15, y: 2, tipo: 'estante' },
    { x: 8, y: 2, tipo: 'tribuna' },
    { x: 4, y: 7, tipo: 'busto' },
    { x: 12, y: 7, tipo: 'busto' },
    { x: 15, y: 9, tipo: 'bau' },
  ];
  for (const m of moveis) g[m.y * w + m.x] = SALA.MOVEL;
  g[(h - 1) * w + 8] = SALA.SAIDA;
  return { id: 'salao', nome: 'Salão das Vozes', w, h, grade: g, entrada: [8, h - 2], moveis };
}

/** A Roma do Lote 1 (feita uma vez só). */
export function criarRomaTeste(): Roma {
  const rua = criarGrade(LARGURA, ALTURA, RUA.FORA);
  const telhado = criarGrade(LARGURA, ALTURA, CIMA.VAZIO);
  const baixo = criarGrade(LARGURA, ALTURA, BAIXO.ROCHA);
  const W = LARGURA;
  const pronto = { x0: 70, y0: 40, x1: 129, y1: 85 };
  // o chão de pedra, o muro em volta e a praça de mármore
  retangulo(rua, W, pronto.x0, pronto.y0, pronto.x1, pronto.y1, RUA.MURO);
  retangulo(rua, W, pronto.x0 + 1, pronto.y0 + 1, pronto.x1 - 1, pronto.y1 - 1, RUA.PEDRA);
  retangulo(rua, W, 87, 57, 113, 73, RUA.DEGRAU); // a praça fica um degrau acima da rua
  retangulo(rua, W, 88, 58, 112, 72, RUA.MARMORE);
  retangulo(rua, W, 80, 44, 81, 52, RUA.TERRA); // o beco entre as casas
  retangulo(rua, W, 73, 59, 83, 73, RUA.GRAMA); // o jardim do oeste
  retangulo(rua, W, 117, 59, 127, 73, RUA.GRAMA); // o jardim do leste
  // os prédios: base sólida; o pequeno é oco por dentro, com a porta embaixo
  for (const p of PREDIOS_TESTE) {
    retangulo(rua, W, p.x, p.y, p.x + p.w - 1, p.y + p.h - 1, RUA.PAREDE);
    if (p.tipo === 'pequeno') {
      retangulo(rua, W, p.x + 1, p.y + 1, p.x + p.w - 2, p.y + p.h - 2, RUA.MADEIRA);
      rua[(p.y + p.h - 1) * W + p.porta!] = RUA.MADEIRA;
    }
    if (p.andavel) retangulo(telhado, W, p.x, topoDe(p), p.x + p.w - 1, baseDe(p) - FACHADA - 1, CIMA.TELHA);
  }
  // dentro da taverna: o balcão, as mesas e os barris (cada um no seu canto)
  const moveis: Roma['moveis'] = [
    { x: 91, y: 45, tipo: 'barril' },
    { x: 95, y: 45, tipo: 'balcao' },
    { x: 92, y: 48, tipo: 'mesa' },
    { x: 95, y: 48, tipo: 'banco' },
  ];
  for (const m of moveis) rua[m.y * W + m.x] = RUA.MOVEL;
  // a tábua que liga os dois telhados por cima do beco
  retangulo(telhado, W, 80, 44, 81, 45, CIMA.TABUA);
  // a fonte, as colunas, as árvores, a banca e o entulho que fecha a rua (o resto de Roma está em obras)
  retangulo(rua, W, 99, 64, 100, 65, RUA.FONTE);
  const enfeites: Enfeite[] = [
    { id: 'fonte', tipo: 'fonte', x: 99, y: 64 },
    { id: 'col-1', tipo: 'coluna', x: 90, y: 59 },
    { id: 'col-2', tipo: 'coluna', x: 110, y: 59 },
    { id: 'col-3', tipo: 'coluna', x: 90, y: 71 },
    { id: 'col-4', tipo: 'coluna', x: 110, y: 71 },
    { id: 'pinheiro-1', tipo: 'pinheiro', x: 76, y: 62 },
    { id: 'pinheiro-2', tipo: 'pinheiro', x: 122, y: 70 },
    { id: 'cipreste-1', tipo: 'cipreste', x: 80, y: 70 },
    { id: 'cipreste-2', tipo: 'cipreste', x: 124, y: 62 },
    { id: 'cipreste-3', tipo: 'cipreste', x: 119, y: 66 },
    { id: 'banca', tipo: 'banca', x: 104, y: 56 },
    { id: 'barris', tipo: 'barris', x: 97, y: 52 },
    { id: 'placa', tipo: 'placa', x: 97, y: 83 },
    { id: 'entulho', tipo: 'entulho', x: 99, y: 85 },
    { id: 'varal', tipo: 'varal', x: 80, y: 49, ate: 82 },
    { id: 'lampiao-1', tipo: 'lampiao', x: 87, y: 56 },
    { id: 'lampiao-2', tipo: 'lampiao', x: 113, y: 56 },
    { id: 'banco-oeste', tipo: 'banco', x: 93, y: 69 },
    { id: 'banco-leste', tipo: 'banco', x: 106, y: 69 },
  ];
  for (const e of enfeites) {
    if (e.tipo === 'coluna' || e.tipo === 'pinheiro' || e.tipo === 'cipreste' || e.tipo === 'lampiao') rua[e.y * W + e.x] = e.tipo === 'coluna' ? RUA.COLUNA : RUA.ARVORE;
    if (e.tipo === 'placa') rua[e.y * W + e.x] = RUA.PLACA;
    if (e.tipo === 'banca') retangulo(rua, W, e.x, e.y, e.x + 2, e.y, RUA.BANCA);
    if (e.tipo === 'barris') retangulo(rua, W, e.x, e.y, e.x + 1, e.y, RUA.MOVEL);
    if (e.tipo === 'banco') retangulo(rua, W, e.x, e.y, e.x + 1, e.y, RUA.BANCO);
    if (e.tipo === 'entulho') retangulo(rua, W, e.x - 1, e.y, e.x + 2, e.y, RUA.ENTULHO);
  }
  // os bueiros e o túnel por baixo (um atalho do oeste até o leste)
  rua[68 * W + 85] = RUA.BUEIRO;
  rua[56 * W + 124] = RUA.BUEIRO;
  retangulo(baixo, W, 84, 66, 86, 73, BAIXO.TUNEL);
  retangulo(baixo, W, 84, 71, 125, 73, BAIXO.TUNEL);
  retangulo(baixo, W, 123, 54, 125, 73, BAIXO.TUNEL);
  retangulo(baixo, W, 88, 73, 120, 73, BAIXO.CANAL);
  retangulo(baixo, W, 100, 68, 103, 70, BAIXO.TUNEL); // um nicho no meio do caminho

  const passagens: Passagem[] = [
    { id: 'escada-aurelia', tipo: 'escada', a: { andar: 'rua', x: 79, y: 51 }, b: { andar: 'telhado', x: 78, y: 48 } },
    { id: 'escada-mao-sapateiro', tipo: 'escadaMao', a: { andar: 'rua', x: 88, y: 51 }, b: { andar: 'telhado', x: 87, y: 48 } },
    { id: 'bueiro-oeste', tipo: 'bueiro', a: { andar: 'rua', x: 85, y: 68 }, b: { andar: 'baixo', x: 85, y: 68 } },
    { id: 'bueiro-leste', tipo: 'bueiro', a: { andar: 'rua', x: 124, y: 56 }, b: { andar: 'baixo', x: 124, y: 56 } },
  ];

  const pessoas: PessoaRoma[] = [
    {
      id: 'tibulo', nome: 'Tíbulo, o aguadeiro', quem: 'povo', andar: 'rua', pausa: 2200, velocidade: 0.9,
      rota: [[87, 57], [113, 57], [113, 74], [87, 74]],
      falas: [
        { quem: 'povo', texto: 'Água fresca! Quer dizer... água. Fresca foi ontem.' },
        { quem: 'povo', texto: 'Dou a volta nesta praça cem vezes por dia. Um dia ela acaba.' },
      ],
    },
    {
      id: 'aurelia', nome: 'Dona Aurélia', quem: 'feirante', andar: 'rua', pausa: 4000, velocidade: 0.6,
      rota: [[76, 53], [78, 53]],
      falas: [
        { quem: 'feirante', texto: 'Cuidado com as minhas flores! Cada vaso tem nome.' },
        { quem: 'feirante', texto: 'A escada do lado sobe para o telhado. Lá de cima, Roma parece até calma.' },
      ],
    },
    {
      id: 'marcelo', nome: 'Marcelo, o taverneiro', quem: 'cozinheiro', andar: 'rua', pausa: 3000, velocidade: 0.8,
      rota: [[93, 46], [94, 46], [93, 46], [92, 47]],
      falas: [
        { quem: 'cozinheiro', texto: 'Entrou e o telhado sumiu? Normal. Aqui dentro ninguém repara em nada.' },
        { quem: 'cozinheiro', texto: 'O caneco da placa é torto porque eu caí da escada pendurando. Virou o nome.' },
      ],
    },
    {
      id: 'nico', nome: 'Nico', quem: 'crianca', andar: 'rua', pausa: 600, velocidade: 2.1,
      rota: [[92, 62], [96, 60], [104, 61], [107, 66], [103, 69], [95, 68]],
      falas: [
        { quem: 'crianca', texto: 'Tem um bueiro ali no jardim que ninguém usa. Eu não entrei. Muito.' },
      ],
    },
    {
      id: 'guarda-obras', nome: 'O guarda das obras', quem: 'guarda', andar: 'rua', pausa: 5000, velocidade: 0.7,
      rota: [[101, 83], [102, 83]],
      falas: [
        { quem: 'guarda', texto: 'Daqui não passa. O resto de Roma ainda está sendo construído.' },
        { quem: 'guarda', texto: 'Ordens de cima. Bem de cima. De quem desenha a cidade.' },
      ],
    },
    {
      id: 'pintora', nome: 'A pintora de estrelas', quem: 'pintora', andar: 'telhado', pausa: 3500, velocidade: 0.8,
      rota: [[84, 44], [86, 45], [83, 46]],
      falas: [
        { quem: 'pintora', texto: 'Ninguém olha para cima. Por isso eu pinto aqui.' },
        { quem: 'pintora', texto: 'A tábua aguenta. Quase sempre.' },
      ],
    },
    {
      id: 'copista', nome: 'Sexto, o copista', quem: 'copista', andar: 'sala:salao', pausa: 2600, velocidade: 0.7,
      rota: [[3, 4], [5, 4], [5, 9], [3, 9]],
      falas: [
        { quem: 'copista', texto: 'Aqui era o Salão das Vozes. Cada um falava na sua vez. Agora só ecoa.' },
        { quem: 'copista', texto: 'Esta sala é só deste prédio: entra pela porta, sai pela porta.' },
      ],
    },
  ];

  const coisas: CoisaRoma[] = [
    { id: 'placa-obras', andar: 'rua', x: 97, y: 83, falas: [{ quem: 'narrador', texto: 'EM OBRAS. A Subura, o Coliseu e o Ludus chegam nos próximos lotes.' }] },
    { id: 'nicho-tunel', andar: 'baixo', x: 101, y: 67, falas: [{ quem: 'narrador', texto: 'Alguém riscou na pedra três estrelas pequenas e uma seta para o leste.' }] },
    { id: 'tribuna', andar: 'sala:salao', x: 8, y: 2, falas: [{ quem: 'narrador', texto: 'A tribuna tem marcas de mãos de tanta gente que segurou nela para falar.' }] },
    { id: 'bau', andar: 'sala:salao', x: 15, y: 9, falas: [{ quem: 'narrador', texto: 'Um baú trancado. A fechadura tem a forma de um olho.' }] },
  ];

  return {
    grades: { rua, telhado, baixo },
    predios: PREDIOS_TESTE,
    enfeites,
    pessoas,
    coisas,
    passagens,
    salas: { salao: salaDoSalao() },
    moveis,
    descansos: [
      { id: 'banco-oeste', x: 93, y: 69 },
      { id: 'banco-leste', x: 106, y: 69 },
      { id: 'beira-da-fonte', x: 99, y: 65 },
    ],
    inicio: [100, 77],
    pronto,
  };
}

let romaPronta: Roma | null = null;
/** A Roma de agora (criada uma vez só). */
export function romaNova(): Roma {
  romaPronta ??= criarRomaTeste();
  return romaPronta;
}
