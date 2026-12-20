import { ARENA, dentroDoOval, evento, golpeDeArea, vezDeAtacar, type EstadoAcao, type Inimigo } from './motor';

/**
 * O ATAQUE PRÓPRIO DE CADA UM (10/12/2026, o Lucas: "cada um dos 96 com seu ataque próprio na diagonal").
 * Nas Ondas (a arena na diagonal), cada inimigo da lista tem um golpe que é SÓ DELE, com o desenho no chão:
 * - o aviso aparece no chão do jeito do golpe (círculo, faixa, leque ou anel) e vai ENCHENDO até a hora;
 * - quando enche, o golpe cai ali. Quem estiver fora não leva nada; no anel e na onda baixa, PULAR também salva;
 * - cada golpe pega o gladiador UMA vez só (nada de levar três seguidas sem chance);
 * - os primeiros da lista avisam com mais calma; os últimos, mais depressa (nunca menos que AVISO_MINIMO).
 * Os 16 chefões têm um GOLPE DE ARENA que muda em cada fase (fica maior e mais difícil), ligado à história dele.
 * Fora das Ondas (as lutas da história, de lado) nada disto acontece.
 */

/** O aviso nunca é mais curto que isto (segundos): dá tempo de ver e sair. */
export const AVISO_MINIMO = 0.6;
/** Folga do corpo do gladiador (a borda do desenho conta). */
const CORPO = 0.3;

export type FormaArea = 'circulo' | 'faixa' | 'leque' | 'anel';
/** Um pedaço do golpe desenhado no chão (em coordenadas do mundo: x e a fundura z). */
export interface Area {
  forma: FormaArea;
  x: number;
  z: number;
  /** Raio (círculo, leque, anel por fora). */
  r?: number;
  /** Raio de dentro (anel, leque com buraco). */
  r0?: number;
  /** Direção (faixa, leque). */
  ux?: number;
  uz?: number;
  /** Faixa: comprimento e largura. */
  comp?: number;
  larg?: number;
  /** Leque: a abertura (radianos). */
  ang?: number;
  /** Quando começou a avisar e quando cai (o relógio da luta). */
  desde: number;
  em: number;
  /** O desenho do golpe quando cai (fogo, água, pedra, sombra, luz...). */
  fx: string;
  /** Pular por cima salva (onda baixa, anel). */
  pula?: boolean;
  /** Já caiu. */
  feito?: boolean;
  /** O número da ordem (a profecia da Sibila mostra 1, 2, 3...). */
  n?: number;
}

/** Um pedaço antes de virar Area: a geometria e o atraso depois do aviso. */
type Parte = Omit<Area, 'desde' | 'em' | 'fx'> & { atraso?: number; fx?: string };
interface V {
  x: number;
  z: number;
}
/** O que o golpe sabe na hora de avisar: onde ele está, onde o gladiador está e a direção de um para o outro. */
export interface Ctx {
  E: V;
  H: V;
  u: V;
  n: V;
  d: number;
  /** A vez dele (para variar lado). */
  vez: number;
}
type Efeito = 'lento' | 'puxa' | 'empurra' | 'cega';
type Mover = 'salta' | 'corre' | 'some';
export interface AtaqueProprio {
  /** O nome que aparece em cima dele (rascunho: o Lucas reescreve). */
  nome: string;
  cor: string;
  fx: string;
  /** O que acontece com quem leva. */
  efeito?: Efeito;
  /** Ele mesmo se mexe: salta no primeiro círculo, corre pela faixa ou some e aparece no fim. */
  mover?: Mover;
  /** O dano, em relação ao golpe mais forte dele na história (1 = igual). */
  dano?: number;
  /** De que distância ele usa (padrão: até 7). */
  longe?: number;
  perto?: number;
  partes: (c: Ctx) => Parte[];
}
export interface GolpeDeChefe {
  /** Um nome por fase. */
  nomes: string[];
  cor: string;
  fx: string;
  efeito?: Efeito;
  mover?: Mover;
  dano?: number;
  /** Um desenho por fase (2 ou 3). */
  fases: ((c: Ctx) => Parte[])[];
}

// ---------- as peças do desenho ----------
const P = (b: V, du: number, dn: number, c: Ctx): V => ({ x: b.x + c.u.x * du + c.n.x * dn, z: b.z + c.u.z * du + c.n.z * dn });
const rot = (u: V, a: number): V => ({ x: u.x * Math.cos(a) - u.z * Math.sin(a), z: u.x * Math.sin(a) + u.z * Math.cos(a) });
const C = (p: V, r: number, atraso = 0, extra: Partial<Parte> = {}): Parte => ({ forma: 'circulo', x: p.x, z: p.z, r, atraso, ...extra });
const F = (p: V, u: V, comp: number, larg: number, atraso = 0, extra: Partial<Parte> = {}): Parte => ({ forma: 'faixa', x: p.x, z: p.z, ux: u.x, uz: u.z, comp, larg, atraso, ...extra });
/** Uma faixa centrada em p (vai de p - comp/2 até p + comp/2). */
const Fc = (p: V, u: V, comp: number, larg: number, atraso = 0, extra: Partial<Parte> = {}): Parte => F({ x: p.x - (u.x * comp) / 2, z: p.z - (u.z * comp) / 2 }, u, comp, larg, atraso, extra);
const K = (p: V, u: V, r: number, ang: number, atraso = 0, r0 = 0, extra: Partial<Parte> = {}): Parte => ({ forma: 'leque', x: p.x, z: p.z, ux: u.x, uz: u.z, r, r0, ang, atraso, ...extra });
const A = (p: V, r0: number, r: number, atraso = 0, extra: Partial<Parte> = {}): Parte => ({ forma: 'anel', x: p.x, z: p.z, r0, r, atraso, pula: true, ...extra });
const GRAU = Math.PI / 180;
/** n pontos numa roda em volta de p. */
const roda = (p: V, raio: number, n: number, gira = 0): V[] => Array.from({ length: n }, (_, k) => ({ x: p.x + Math.cos(gira + (k / n) * Math.PI * 2) * raio, z: p.z + Math.sin(gira + (k / n) * Math.PI * 2) * raio }));
const lado = (c: Ctx) => (c.vez % 2 ? 1 : -1);

// ---------- os 80 comuns, na ordem da lista das Ondas ----------
export const ATAQUES_PROPRIOS: Record<string, AtaqueProprio> = {
  incinerador: {
    nome: 'FAÍSCAS EM FILA: SAIA DA LINHA!', cor: '#ff6a2a', fx: 'fogo', longe: 6,
    partes: (c) => [1.2, 2.4, 3.6].map((k, j) => C(P(c.E, k, 0, c), 0.8, j * 0.2)),
  },
  apagador: {
    nome: 'APAGA-ESTRELA: FIQUE NO MEIO DO ANEL!', cor: '#8a6ad8', fx: 'sombra',
    partes: (c) => [A(c.H, 1.1, 2.4, 0, { pula: false })],
  },
  'marinheiro-ferro': {
    nome: 'REMO VARRIDO: SAIA DO LEQUE!', cor: '#3a7ad8', fx: 'agua', longe: 4, efeito: 'empurra',
    partes: (c) => [K(c.E, c.u, 3.4, 120 * GRAU)],
  },
  'incinerador-veloz': {
    nome: 'CORRIDA DE BRASA: SAIA DA FAIXA!', cor: '#ff8a2a', fx: 'fogo', mover: 'corre',
    partes: (c) => [F(c.E, c.u, Math.min(8, c.d + 2.5), 1.2)],
  },
  'morcego-mecanico': {
    nome: 'GRITO DE LATA: SAIA DO CONE!', cor: '#c8a0ff', fx: 'vento', efeito: 'lento',
    partes: (c) => [K(c.E, c.u, 5.5, 50 * GRAU)],
  },
  'caranguejo-ferro': {
    nome: 'PINÇA DUPLA: NÃO FIQUE DO LADO DELE!', cor: '#e08a5a', fx: 'pedra', longe: 5,
    partes: (c) => [C(P(c.E, 0.3, 1.6, c), 1.1), C(P(c.E, 0.3, -1.6, c), 1.1, 0.25)],
  },
  'incinerador-lanca-chamas': {
    nome: 'LEQUE DE FOGO: SAIA DA FRENTE!', cor: '#ff5a1a', fx: 'fogo', longe: 5,
    partes: (c) => [K(c.E, c.u, 4, 90 * GRAU)],
  },
  'marinheiro-arpao': {
    nome: 'ARPÃO ESTICADO: SAIA DA LINHA, SENÃO ELE PUXA!', cor: '#d8dce8', fx: 'pedra', efeito: 'puxa', perto: 2.5, longe: 9,
    partes: (c) => [F(c.E, c.u, 9, 0.8)],
  },
  'pretoriano-noturno': {
    nome: 'LANÇA DA NOITE: ELE SOME E CAI NO CÍRCULO!', cor: '#6a5ad8', fx: 'sombra', mover: 'salta',
    partes: (c) => [C(c.H, 1.2)],
  },
  'vigia-noturno': {
    nome: 'FACHO DA LANTERNA: SAIA DA LUZ!', cor: '#ffe08a', fx: 'luz', efeito: 'cega', longe: 8,
    partes: (c) => [K(c.E, c.u, 6.5, 36 * GRAU)],
  },
  'guarda-chicote': {
    nome: 'ESTALO DUPLO: DUAS LINHAS, UMA DEPOIS DA OUTRA!', cor: '#ffd04a', fx: 'vento', longe: 5,
    partes: (c) => [F(c.E, rot(c.u, 12 * GRAU), 5, 0.7), F(c.E, rot(c.u, -12 * GRAU), 5, 0.7, 0.3)],
  },
  'apagador-grande': {
    nome: 'BORRÃO DE TINTA: SAIA DO CÍRCULO GRANDE!', cor: '#5a2a8a', fx: 'tinta', efeito: 'cega',
    partes: (c) => [C(c.H, 2.2)],
  },
  'pretoriano-batedor': {
    nome: 'CLAVA NO CHÃO: NÃO FIQUE NA FRENTE!', cor: '#ffd04a', fx: 'pedra', efeito: 'empurra', longe: 4,
    partes: (c) => [C(P(c.E, 1.6, 0, c), 1.5)],
  },
  'incinerador-duplo': {
    nome: 'MARTELO DE BRASA: O CHÃO ESPIRRA FOGO EM VOLTA!', cor: '#ff4a1a', fx: 'fogo', longe: 5,
    partes: (c) => {
      const m = P(c.E, 1.8, 0, c);
      return [C(m, 1.1), ...roda(m, 2, 4, 45 * GRAU).map((p) => C(p, 0.7, 0.35))];
    },
  },
  'morcego-gigante': {
    nome: 'ASAS DE VENTO: SAIA DA FAIXA LARGA!', cor: '#b090e8', fx: 'vento', efeito: 'empurra',
    partes: (c) => [F(c.E, c.u, 6.5, 3)],
  },
  'marinheiro-canhao': {
    nome: 'BALA DE CANHÃO: SAIA E CUIDADO COM OS PEDAÇOS!', cor: '#c87a3a', fx: 'fogo', longe: 10, perto: 2,
    partes: (c) => [C(c.H, 1.3), ...roda(c.H, 2.3, 3, c.vez).map((p) => C(p, 0.7, 0.4))],
  },
  'rato-engrenagem': {
    nome: 'ENGRENAGEM ROLANDO: SAIA DO CAMINHO!', cor: '#c8962a', fx: 'pedra', longe: 7,
    partes: (c) => [1, 2.2, 3.4, 4.6, 5.8].map((k, j) => C(P(c.E, k, 0, c), 0.7, j * 0.12)),
  },
  'morcego-enxame': {
    nome: 'NUVEM DE MORCEGOS: ACHE O BURACO!', cor: '#a080d8', fx: 'sombra',
    partes: (c) => [C(c.H, 0.9), ...roda(c.H, 1.9, 5, c.vez * 0.7).map((p) => C(p, 0.9))],
  },
  'pretoriano-besteiro': {
    nome: 'VIROTE PESADO: SAIA DA LINHA COMPRIDA!', cor: '#ffb04a', fx: 'pedra', perto: 2.5, longe: 12,
    partes: (c) => [F(c.E, c.u, 12, 0.6)],
  },
  'cozinheiro-bordo': {
    nome: 'CALDEIRÃO VIRADO: SOPA QUENTE NA FRENTE!', cor: '#e8d8b0', fx: 'agua', efeito: 'lento', longe: 4,
    partes: (c) => [K(c.E, c.u, 3.2, 70 * GRAU)],
  },
  'cacador-aprendiz': {
    nome: 'LAÇO ESCONDIDO: SAIA DA MARCA!', cor: '#a8d870', fx: 'pedra', efeito: 'lento',
    partes: (c) => [C(c.H, 1), C(P(c.H, 0, 1.8 * lado(c), c), 1, 0.3)],
  },
  'marujo-ferro': {
    nome: 'ÂNCORA NA CORRENTE: ELA GIRA EM VOLTA DELE!', cor: '#8a9ab0', fx: 'pedra', longe: 4,
    partes: (c) => [K(c.E, rot(c.u, 60 * GRAU * lado(c)), 3, 150 * GRAU, 0, 1)],
  },
  'pretoriano-lanceiro': {
    nome: 'TRÊS LANÇAS: SAIA DAS TRÊS LINHAS!', cor: '#ffd04a', fx: 'pedra', longe: 5,
    partes: (c) => [-25, 0, 25].map((a) => F(c.E, rot(c.u, a * GRAU), 4.5, 0.6)),
  },
  'valentao-celas': {
    nome: 'DEDO-DURO: ELE APONTA E OS GUARDAS CERCAM!', cor: '#ff3a3a', fx: 'pedra', efeito: 'lento',
    partes: (c) => [C(P(c.H, 1.6, 0, c), 0.9), C(P(c.H, -1.6, 0, c), 0.9), C(c.H, 1, 0.5)],
  },
  'gato-telhado': {
    nome: 'TELHAS CAINDO: SAIA DO TRIÂNGULO!', cor: '#d88a5a', fx: 'pedra',
    partes: (c) => roda(c.H, 1.3, 3, c.vez).map((p, k) => C(p, 0.9, k * 0.15)),
  },
  'feirante-automato': {
    nome: 'BALANÇA DA FEIRA: UM PRATO, DEPOIS O OUTRO!', cor: '#f2c14e', fx: 'moeda',
    partes: (c) => [C(P(c.H, 0, 1.2, c), 1.3), C(P(c.H, 0, -1.2, c), 1.3, 0.55)],
  },
  'carcereiro-noturno': {
    nome: 'MOLHO DE CHAVES GIRANDO: PULE O ANEL!', cor: '#d8cfb4', fx: 'pedra', longe: 4,
    partes: (c) => [A(c.E, 0.9, 2.8)],
  },
  'guarda-aqueduto': {
    nome: 'JATO DO CANO: SAIA DA ÁGUA!', cor: '#4a9ad8', fx: 'agua', efeito: 'empurra',
    partes: (c) => [F(c.E, c.u, 7, 1.3)],
  },
  'limpador-esgoto': {
    nome: 'VASSOURA DE LODO: FICA ESCORREGADIO!', cor: '#7a9a4a', fx: 'agua', efeito: 'lento', longe: 4,
    partes: (c) => [K(c.E, c.u, 2.6, 160 * GRAU)],
  },
  'vigia-telhado': {
    nome: 'TELHAS EM FILA: PASSE PELO BURACO!', cor: '#e0b080', fx: 'pedra',
    partes: (c) => [-3, -1.5, 1.5, 3].map((k) => C(P(c.H, 0.4, k, c), 0.85)).concat([C(c.H, 0.85, 0.5)]),
  },
  'apagador-espiao': {
    nome: 'PEGADAS NO ESCURO: ELE VEM PELAS MARCAS!', cor: '#9a7ad8', fx: 'sombra', mover: 'some',
    partes: (c) => [0.3, 0.6, 0.9].map((k, j) => C({ x: c.E.x + (c.H.x - c.E.x) * k, z: c.E.z + (c.H.z - c.E.z) * k }, 0.75, j * 0.18)).concat([C(c.H, 1, 0.6)]),
  },
  'morcego-aqueduto': {
    nome: 'GOTEIRA: AS GOTAS CAEM UMA A UMA!', cor: '#6ab0e8', fx: 'agua',
    partes: (c) => [c.H, ...roda(c.H, 2, 3, c.vez)].map((p, k) => C(p, 0.8, k * 0.22)),
  },
  'patrulha-catacumba': {
    nome: 'TOCHA GIRANDO: PULE O FOGO!', cor: '#ff9a3a', fx: 'fogo', longe: 4,
    partes: (c) => [A(c.E, 1.2, 2.6, 0, { pula: true })],
  },
  'guarda-feira': {
    nome: 'EMPURRA-EMPURRA: SAIA DA FRENTE!', cor: '#e8c86a', fx: 'vento', efeito: 'empurra', longe: 4,
    partes: (c) => [F(c.E, c.u, 2.8, 2.8)],
  },
  'capitao-incinerador': {
    nome: 'ORDEM DE FOGO: SAIA DA CRUZ!', cor: '#ff4a1a', fx: 'fogo',
    partes: (c) => [Fc(c.H, c.u, 6, 0.9), Fc(c.H, c.n, 6, 0.9, 0.25)],
  },
  'contramestre-ferro': {
    nome: 'AMARRAS: FIQUE NO CORREDOR DO MEIO!', cor: '#b0a080', fx: 'pedra', efeito: 'lento',
    partes: (c) => [F(P(c.E, 0, 1.4, c), c.u, 8, 1.2), F(P(c.E, 0, -1.4, c), c.u, 8, 1.2)],
  },
  'pretoriano-escudeiro': {
    nome: 'PAREDE DE ESCUDOS: ELA EMPURRA!', cor: '#c8c8d0', fx: 'pedra', efeito: 'empurra', longe: 5, mover: 'corre',
    partes: (c) => [F(c.E, c.u, Math.min(5, c.d + 1.5), 2.6)],
  },
  'jacare-esgoto': {
    nome: 'BOCADA: A BOCA ABRE NA SUA FRENTE!', cor: '#4a9a6a', fx: 'agua', mover: 'salta',
    partes: (c) => [K(P(c.H, -1, 0, c), c.u, 2.4, 70 * GRAU)],
  },
  'guarda-comporta': {
    nome: 'COMPORTA ABERTA: A ÁGUA ATRAVESSA, PULE!', cor: '#3a8ad8', fx: 'agua', efeito: 'empurra',
    partes: (c) => [Fc(c.H, c.n, 12, 1.8, 0, { pula: true })],
  },
  'sentinela-cais': {
    nome: 'LUZ DO FAROL: O MEIO, DEPOIS O ANEL!', cor: '#fff0a0', fx: 'luz',
    partes: (c) => [C(c.H, 1.1), A(c.H, 1.1, 2.4, 0.45, { pula: false })],
  },
  'apagador-aqueduto': {
    nome: 'PRIMEIRA LUZ: O SOL NASCE PELAS MARCAS!', cor: '#ffc86a', fx: 'luz',
    partes: (c) => [-2, -0.8, 0.4, 1.6].map((k, j) => Fc(P(c.H, k, 0, c), c.n, 3.4, 0.9, j * 0.18)),
  },
  'pretoriano-incendiario': {
    nome: 'CHUVA DE BRASA: O MEIO É O ÚLTIMO!', cor: '#ff6a2a', fx: 'fogo',
    partes: (c) => [...roda(c.H, 1.9, 6, c.vez).map((p) => C(p, 0.7)), C(c.H, 1, 0.5)],
  },
  'guarda-cofre': {
    nome: 'PORTA DO COFRE: ELA BATE DE LADO!', cor: '#c8a040', fx: 'pedra',
    partes: (c) => [F(P(c.H, 0, -2.5 * lado(c), c), { x: c.n.x * lado(c), z: c.n.z * lado(c) }, 5, 1.6)],
  },
  'estatua-viva': {
    nome: 'RAIOS DE APOLO: FIQUE ENTRE OS RAIOS!', cor: '#fff0a0', fx: 'luz', longe: 5,
    partes: (c) => [0, 60, 120, 180, 240, 300].map((a) => F(c.E, rot(c.u, a * GRAU), 4.5, 0.6)),
  },
  'sacerdote-bronze': {
    nome: 'SINO DE BRONZE: PULE AS TRÊS ONDAS!', cor: '#d8a040', fx: 'vento', longe: 6,
    partes: (c) => [A(c.E, 0.6, 1.6), A(c.E, 1.9, 2.9, 0.35), A(c.E, 3.2, 4.2, 0.7)],
  },
  'sacerdote-incenso': {
    nome: 'FUMAÇA DE INCENSO: NÃO RESPIRE!', cor: '#a8f0d8', fx: 'vento', efeito: 'lento', dano: 0.5,
    partes: (c) => [C(c.H, 2.4)],
  },
  'gato-ferro': {
    nome: 'GARRAS EM X: SAIA DO CRUZAMENTO!', cor: '#d0d0e0', fx: 'pedra', mover: 'salta',
    partes: (c) => [Fc(c.H, rot(c.u, 45 * GRAU), 4, 0.7), Fc(c.H, rot(c.u, -45 * GRAU), 4, 0.7, 0.2)],
  },
  'pretoriano-noturno-elite': {
    nome: 'LUA CORTADA: SAIA DA MEIA-LUA!', cor: '#8a7ae8', fx: 'sombra', longe: 4,
    partes: (c) => [K(c.E, c.u, 3, 200 * GRAU, 0, 1.2)],
  },
  'pretoriano-veterano': {
    nome: 'FORMAÇÃO DA LEGIÃO: AS DUAS DE FORA, DEPOIS A DO MEIO!', cor: '#e0c060', fx: 'pedra', longe: 6,
    partes: (c) => [F(P(c.E, 0, 1.5, c), c.u, 6, 1), F(P(c.E, 0, -1.5, c), c.u, 6, 1), F(c.E, c.u, 6, 1, 0.45)],
  },
  'rato-rei': {
    nome: 'MAR DE RATOS: TRÊS ONDAS DE RATOS!', cor: '#a07a5a', fx: 'pedra',
    partes: (c) => [1.5, 3, 4.5].map((k, j) => Fc(P(c.E, k, 0, c), c.n, 5, 1.2, j * 0.3, { pula: true })),
  },
  'pretoriano-eclipse': {
    nome: 'LANÇA DO ECLIPSE: ELE ATRAVESSA E CRAVA!', cor: '#5a3a9a', fx: 'sombra', mover: 'corre', perto: 2,
    partes: (c) => [F(c.E, c.u, Math.min(9, c.d + 1.5), 0.9), C(P(c.E, Math.min(9, c.d + 1.5), 0, c), 1.3, 0.45)],
  },
  mergulhador: {
    nome: 'BOLHAS: ELE SOBE DE BAIXO DA ÁGUA!', cor: '#4ab0d8', fx: 'agua', mover: 'salta',
    partes: (c) => [C(c.H, 1.4), C(P(c.H, 2, 0, c), 0.7, 0.35), C(P(c.H, -2, 0, c), 0.7, 0.35)],
  },
  'retiario-mecanico': {
    nome: 'REDE ABERTA: ELA CAI EM CIMA!', cor: '#d8cfb4', fx: 'pedra', efeito: 'lento', longe: 8,
    partes: (c) => [K(c.E, c.u, 5, 40 * GRAU, 0, 2)],
  },
  capataz: {
    nome: 'CHICOTE DO CAPATAZ: A LINHA VARRE EM LEQUE!', cor: '#ffb04a', fx: 'vento', longe: 5,
    partes: (c) => [-40, -15, 10, 35].map((a, j) => F(c.E, rot(c.u, a * GRAU * lado(c)), 4.5, 0.6, j * 0.12)),
  },
  'pretoriano-lanceiro-elite': {
    nome: 'LANÇA QUE ATRAVESSA: A LINHA VAI E VOLTA!', cor: '#ffd04a', fx: 'pedra', mover: 'corre',
    partes: (c) => [F(c.E, c.u, Math.min(9, c.d + 3), 1), F(P(c.E, 0, 1.3 * lado(c), c), c.u, Math.min(9, c.d + 3), 1, 0.6)],
  },
  'estatua-arqueira': {
    nome: 'FLECHAS DE MÁRMORE: TRÊS LINHAS EM LEQUE!', cor: '#e8e0d0', fx: 'pedra', perto: 2, longe: 11,
    partes: (c) => [-14, 0, 14].map((a, j) => F(c.E, rot(c.u, a * GRAU), 10, 0.55, j * 0.2)),
  },
  'apagador-colosso': {
    nome: 'MÃO QUE APAGA: SAIA DO QUADRADO ESCURO!', cor: '#4a2a7a', fx: 'tinta', efeito: 'cega',
    partes: (c) => [Fc(c.H, c.u, 3.6, 3.6)],
  },
  'tritao-mecanico': {
    nome: 'TRIDENTE NA ÁGUA: TRÊS PONTAS, UMA DE CADA VEZ!', cor: '#3aa0c8', fx: 'agua', longe: 6,
    partes: (c) => [-1.2, 0, 1.2].map((k, j) => C(P(c.E, Math.min(c.d, 4), k, c), 0.7, j * 0.15)).concat([F(c.E, c.u, Math.min(c.d, 4), 0.5)]),
  },
  'gladiador-sombra': {
    nome: 'ESPADA DA SOMBRA: ELE CORTA DE TRÁS!', cor: '#6a4aa8', fx: 'sombra', mover: 'some',
    partes: (c) => [K(P(c.H, 1.4, 0, c), { x: -c.u.x, z: -c.u.z }, 2.6, 110 * GRAU)],
  },
  'caes-de-ferro': {
    nome: 'MATILHA EM V: CORRA PARA TRÁS!', cor: '#ff5a3a', fx: 'pedra', mover: 'corre',
    partes: (c) => [F(c.E, rot(c.u, 20 * GRAU), Math.min(7, c.d + 2), 1), F(c.E, rot(c.u, -20 * GRAU), Math.min(7, c.d + 2), 1, 0.15)],
  },
  'mergulhador-elite': {
    nome: 'REDEMOINHO: A ÁGUA GIRA EM VOLTA DE VOCÊ!', cor: '#2a8ac8', fx: 'agua', efeito: 'puxa',
    partes: (c) => [A(c.H, 0.7, 2.2, 0, { pula: false }), C(c.H, 0.7, 0.5)],
  },
  'morcego-eclipse': {
    nome: 'REVOADA DO ECLIPSE: AS LINHAS CRUZAM A ARENA!', cor: '#7a5ac8', fx: 'sombra',
    partes: (c) => [Fc(P(c.H, 0, -1.4, c), c.u, 9, 0.8), Fc(P(c.H, 0, 1.4, c), c.u, 9, 0.8, 0.25), Fc(c.H, c.u, 9, 0.8, 0.5)],
  },
  'coveiro-mecanico': {
    nome: 'TRÊS COVAS: A TERRA SOBE EM FILA!', cor: '#7aff9a', fx: 'pedra',
    partes: (c) => [-1.5, 0, 1.5].map((k, j) => Fc(P(c.H, 0, k, c), c.u, 1.6, 1, j * 0.3)),
  },
  'patrulha-sargento': {
    nome: 'CERCO DA PATRULHA: SAIA ANTES DE FECHAR!', cor: '#ffd04a', fx: 'luz',
    partes: (c) => roda(c.H, 2.2, 4, c.vez * 0.5).map((p) => C(p, 1)).concat([C(c.H, 1.2, 0.6)]),
  },
  'feirante-chefe': {
    nome: 'FISCAL DA FEIRA: MULTA EM CADA BANCA!', cor: '#f2c14e', fx: 'moeda',
    partes: (c) => [-1, 1].flatMap((a) => [-1, 1].map((b) => C(P(c.H, a * 1.3, b * 1.3, c), 0.9, (a + b + 2) * 0.12))),
  },
  'jacare-rei': {
    nome: 'BOCA DO REI: A BOCA GRANDE E O RABO!', cor: '#3a8a5a', fx: 'agua', longe: 5,
    partes: (c) => [K(c.E, c.u, 3.6, 80 * GRAU), K(c.E, { x: -c.u.x, z: -c.u.z }, 2.6, 100 * GRAU, 0.45)],
  },
  'touro-bronze': {
    nome: 'ESTOURO DO TOURO: ELE ATRAVESSA A ARENA!', cor: '#ff3a3a', fx: 'pedra', mover: 'corre', efeito: 'empurra', perto: 2,
    partes: (c) => [F(c.E, c.u, Math.min(11, c.d + 4), 1.6)],
  },
  'imediato-ferro': {
    nome: 'BALANÇO DO CONVÉS: O CHÃO INCLINA DE LADO!', cor: '#8ab0d8', fx: 'agua', efeito: 'empurra',
    partes: (c) => [F(P(c.H, -3, -1.2 * lado(c), c), c.u, 6, 2.2), F(P(c.H, -3, 1.2 * lado(c), c), c.u, 6, 2.2, 0.55)],
  },
  'vigia-chefe': {
    nome: 'TRÊS LANTERNAS: TRÊS FACHOS GIRANDO!', cor: '#ffe08a', fx: 'luz', efeito: 'cega', longe: 6,
    partes: (c) => [0, 120, 240].map((a, j) => K(c.E, rot(c.u, a * GRAU), 5, 30 * GRAU, j * 0.2)),
  },
  'sombra-octavius': {
    nome: 'REDE FALSA DO OCTAVIUS: SAIA DO QUADRADO!', cor: '#4ab0a0', fx: 'sombra', efeito: 'lento', longe: 9,
    partes: (c) => [Fc(c.H, rot(c.u, 45 * GRAU), 3, 3), F(c.E, c.u, c.d, 0.4)],
  },
  'gladiador-de-sucata': {
    nome: 'FERRO-VELHO VOANDO: PEDAÇOS EM TODA PARTE!', cor: '#c8962a', fx: 'pedra',
    partes: (c) => roda(c.E, 2.4, 5, c.vez * 0.4).map((p, k) => C(p, 0.9, (k % 2) * 0.3)).concat([C(c.H, 0.9, 0.6)]),
  },
  dimaquero: {
    nome: 'DUAS LÂMINAS: UM LADO, DEPOIS O OUTRO!', cor: '#ff3a3a', fx: 'pedra', longe: 4,
    partes: (c) => [K(c.E, rot(c.u, 50 * GRAU), 2.8, 100 * GRAU), K(c.E, rot(c.u, -50 * GRAU), 2.8, 100 * GRAU, 0.3)],
  },
  'sombra-cassius': {
    nome: 'MURALHA FALSA DO CASSIUS: OS LIVROS CAEM!', cor: '#d8b070', fx: 'pedra',
    partes: (c) => [-2, -1, 0, 1, 2].map((k) => C(P(c.H, 0.8, k * 1.1, c), 0.6)).concat([F(c.E, c.u, Math.min(c.d, 6), 1.8, 0.4)]),
  },
  'sacerdote-supremo': {
    nome: 'ALTAR DE BRONZE: O CÍRCULO SAGRADO QUEIMA!', cor: '#f0c040', fx: 'luz', longe: 7,
    partes: (c) => [A(c.H, 1.6, 2.6, 0, { pula: false }), C(c.H, 1, 0.5), ...roda(c.H, 3.4, 4).map((p) => C(p, 0.6, 0.5))],
  },
  'centuriao-de-aco': {
    nome: 'ORDEM DO CENTURIÃO: AS LINHAS AVANÇAM!', cor: '#e0c060', fx: 'pedra', longe: 7,
    partes: (c) => [1.5, 3.2, 4.9].map((k, j) => Fc(P(c.E, k, 0, c), c.n, 5.5 - j * 0.8, 1, j * 0.3)),
  },
  'mirmilao-bronze': {
    nome: 'ELMO DE PEIXE: A CABEÇADA ABRE O CHÃO!', cor: '#d8a040', fx: 'pedra', mover: 'corre', longe: 6,
    partes: (c) => [F(c.E, c.u, Math.min(6, c.d + 1), 1.4), ...[1, -1].map((k) => C(P(c.E, Math.min(6, c.d + 1), k * 1.2, c), 0.9, 0.4))],
  },
  'sombra-helios': {
    nome: 'ECLIPSE FALSO DO HELIOS: AS LUZES CAEM EM ESTRELA!', cor: '#ffd04a', fx: 'luz', efeito: 'cega',
    partes: (c) => [0, 72, 144, 216, 288].map((a) => C(P(c.H, Math.cos(a * GRAU) * 2.2, Math.sin(a * GRAU) * 2.2, c), 0.8)).concat([C(c.H, 0.8, 0.45)]),
  },
  'campeao-naval': {
    nome: 'CAMPEÃO NAVAL: A ONDA E A ÂNCORA!', cor: '#4a8ad8', fx: 'agua',
    partes: (c) => [Fc(P(c.H, -1.5, 0, c), c.n, 7, 1.4, 0, { pula: true }), C(c.H, 1.3, 0.5)],
  },
  'campeao-sombrio': {
    nome: 'CAMPEÃO SOMBRIO: CORTE EM ESPIRAL!', cor: '#7a4ac8', fx: 'sombra', longe: 5,
    partes: (c) => [0, 90, 180, 270].map((a, j) => K(c.E, rot(c.u, a * GRAU), 3.2, 80 * GRAU, j * 0.18)),
  },
  'guardiao-nucleo': {
    nome: 'GRADE DO NÚCLEO: OS RAIOS DESCEM EM GRADE!', cor: '#4ad4a8', fx: 'luz',
    partes: (c) => [-1.6, 1.6].map((k) => Fc(P(c.H, 0, k, c), c.u, 8, 0.8)).concat([-1.6, 1.6].map((k) => Fc(P(c.H, k, 0, c), c.n, 8, 0.8, 0.45))),
  },
};

// ---------- os 16 chefões: um golpe de arena que cresce em cada fase ----------
export const GOLPES_DE_CHEFE: Record<string, GolpeDeChefe> = {
  // O ECLIPSE (o Céu Proibido): a lua cobre o sol. Fase 1: a sombra cai em você; fase 2: e o anel de luz em volta;
  // fase 3: o eclipse total, só um buraquinho de luz (fique nele). Ele desce onde a sombra cai.
  eclipse: {
    nomes: ['A LUA COBRE: SAIA DA SOMBRA!', 'COROA DE LUZ: SOMBRA NO MEIO, LUZ EM VOLTA!', 'ECLIPSE TOTAL: SÓ O BURACO DE LUZ SALVA!'],
    cor: '#8a6ad8', fx: 'sombra', efeito: 'cega', mover: 'salta',
    fases: [
      (c) => [C(c.H, 2)],
      (c) => [C(c.H, 1.4), A(c.H, 2.6, 3.6, 0.45, { pula: false, fx: 'luz' })],
      (c) => [A(P(c.H, 1.6 * lado(c), 1.2, c), 1, 4.6, 0, { pula: false })],
    ],
  },
  // O CAÇADOR DE SOMBRAS: marca o caminho do bote (as sombras pulam de marca em marca).
  'cacador-sombras': {
    nomes: ['BOTE DUPLO: ELE PULA DE MARCA EM MARCA!', 'TRILHA DE BOTES: QUATRO MARCAS!', 'CAÇADA: AS MARCAS FECHAM EM VOCÊ!'],
    cor: '#5a3a8a', fx: 'sombra', mover: 'salta',
    fases: [
      (c) => [C(P(c.H, -1, 1.2, c), 1.1), C(c.H, 1.1, 0.4)],
      (c) => [-3, -1.5, 0, 1.5].map((k, j) => C(P(c.H, k, (j % 2 ? 1 : -1) * 1.1, c), 1, j * 0.25)),
      (c) => [...roda(c.H, 2.6, 5, c.vez).map((p, j) => C(p, 0.9, j * 0.15)), C(c.H, 1.2, 0.8)],
    ],
  },
  // O ALMIRANTE FERRUGEM: a âncora na corrente gira em volta dele; depois cai em você.
  'almirante-ferrugem': {
    nomes: ['ÂNCORA GIRANDO: PULE A CORRENTE!', 'ÂNCORA E CORRENTE: PULE E SAIA DA MARCA!', 'TEMPESTADE DE FERRUGEM: DUAS VOLTAS E A ÂNCORA!'],
    cor: '#c87a3a', fx: 'pedra', efeito: 'puxa',
    fases: [
      (c) => [A(c.E, 1.8, 3.6)],
      (c) => [A(c.E, 1.8, 3.6), C(c.H, 1.3, 0.6, { pula: false })],
      (c) => [A(c.E, 1.6, 3), A(c.E, 3.4, 4.8, 0.4), C(c.H, 1.4, 0.8, { pula: false })],
    ],
  },
  // O PRETOR DE AÇO: a lei vem em linha reta (o escudo avança); depois três; depois a cruz da lei.
  'pretor-de-aco': {
    nomes: ['MARCHA DO ESCUDO: SAIA DA FAIXA!', 'TRÊS ESCUDOS: ACHE O CORREDOR!', 'A LEI EM CRUZ: SAIA DAS DUAS LINHAS!'],
    cor: '#c8c8d0', fx: 'pedra', efeito: 'empurra', mover: 'corre',
    fases: [
      (c) => [F(c.E, c.u, Math.min(10, c.d + 3), 2.2)],
      (c) => [F(c.E, c.u, Math.min(10, c.d + 3), 2), F(P(c.E, 0, 3.4, c), c.u, 9, 1.6, 0.2), F(P(c.E, 0, -3.4, c), c.u, 9, 1.6, 0.2)],
      (c) => [Fc(c.H, c.n, 10, 1.6), F(c.E, c.u, Math.min(10, c.d + 3), 1.8, 0.4)],
    ],
  },
  // O FEITOR DO TAMBOR: o chão treme no ritmo (anéis um depois do outro: pule no compasso).
  'feitor-tambor': {
    nomes: ['BUM-BUM: PULE NO COMPASSO!', 'BUM-BUM-BUM: TRÊS BATIDAS!', 'RITMO DAS GALÉS: DE DENTRO PARA FORA E DE VOLTA!'],
    cor: '#d8a040', fx: 'vento',
    fases: [
      (c) => [A(c.E, 1, 2.4), A(c.E, 2.8, 4.2, 0.5)],
      (c) => [A(c.E, 1, 2.2), A(c.E, 2.6, 3.8, 0.4), A(c.E, 4.2, 5.4, 0.8)],
      (c) => [A(c.E, 1, 2.2), A(c.E, 2.6, 3.8, 0.35), A(c.E, 4.2, 5.4, 0.7), A(c.E, 2.6, 3.8, 1.05)],
    ],
  },
  // O ARQUIVISTA SOMBRIO: as páginas apagadas caem no chão em grade (ache a que não cai).
  arquivista: {
    nomes: ['PÁGINAS APAGADAS: ACHE A LINHA QUE NÃO CAI!', 'ARQUIVO INTEIRO: SEIS PÁGINAS!', 'NADA PARA LEMBRAR: SÓ UMA PÁGINA FICA!'],
    cor: '#a86ad8', fx: 'tinta', efeito: 'cega',
    fases: [
      (c) => [-1, 1].map((k) => Fc(P(c.H, 0, k * 1.2, c), c.u, 5, 1.4)),
      (c) => [-1, 0, 1].flatMap((a) => [-1, 1].map((b) => C(P(c.H, a * 1.8, b * 1.1, c), 0.9, (a + 1) * 0.15))),
      (c) => [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => ({ a, b }))).filter(({ a, b }) => !(a === (c.vez % 3) - 1 && b === 1)).map(({ a, b }) => C(P(c.H, a * 1.8, b * 1.8, c), 0.9)),
    ],
  },
  // A FORNALHA: a porta da barriga abre e sopra (um leque; depois dois; depois gira em cruz).
  fornalha: {
    nomes: ['PORTA DA FORNALHA: SAIA DO BAFO!', 'DUAS PORTAS: FRENTE E COSTAS!', 'FORNALHA ABERTA: O FOGO SAI EM CRUZ!'],
    cor: '#ff5a1a', fx: 'fogo',
    fases: [
      (c) => [K(c.E, c.u, 5.5, 55 * GRAU)],
      (c) => [K(c.E, c.u, 5.5, 55 * GRAU), K(c.E, { x: -c.u.x, z: -c.u.z }, 5.5, 55 * GRAU, 0.3)],
      (c) => [0, 90, 180, 270].map((a) => K(c.E, rot(c.u, (a + 45) * GRAU), 5.5, 40 * GRAU)).concat([0, 90, 180, 270].map((a) => K(c.E, rot(c.u, a * GRAU), 5.5, 40 * GRAU, 0.6))),
    ],
  },
  // O COBRADOR: a chuva de moedas (cada vez mais; na fase 3 em espiral).
  cobrador: {
    nomes: ['IMPOSTO: AS MOEDAS CAEM!', 'IMPOSTO DOBRADO: MAIS MOEDAS!', 'TUDO É DO COBRADOR: A ESPIRAL DE MOEDAS!'],
    cor: '#f2c14e', fx: 'moeda',
    fases: [
      (c) => [c.H, ...roda(c.H, 2, 3, c.vez)].map((p) => C(p, 0.9)),
      (c) => [c.H, ...roda(c.H, 1.8, 3, c.vez), ...roda(c.H, 3.4, 3, c.vez + 1)].map((p, k) => C(p, 0.9, k > 3 ? 0.35 : 0)),
      (c) => Array.from({ length: 9 }, (_, k) => C(P(c.H, Math.cos(k * 0.9) * (0.4 + k * 0.42), Math.sin(k * 0.9) * (0.4 + k * 0.42), c), 0.8, k * 0.1)),
    ],
  },
  // O GUARDIÃO DO AQUEDUTO: os canais transbordam (uma linha, duas, a grade de água).
  'guardiao-aqueduto': {
    nomes: ['O CANAL TRANSBORDA: SAIA DA ÁGUA!', 'DOIS CANAIS: ACHE O SECO!', 'GRADE DE CANAIS: A ÁGUA ATRAVESSA TUDO!'],
    cor: '#3a8ad8', fx: 'agua', efeito: 'lento',
    fases: [
      (c) => [Fc(c.H, c.n, 12, 2)],
      (c) => [Fc(P(c.H, 1.4, 0, c), c.n, 12, 1.6), Fc(P(c.H, -1.4, 0, c), c.n, 12, 1.6, 0.3)],
      (c) => [Fc(P(c.H, 1.6, 0, c), c.n, 12, 1.4), Fc(P(c.H, -1.6, 0, c), c.n, 12, 1.4), Fc(P(c.H, 0, 1.6, c), c.u, 12, 1.4, 0.5), Fc(P(c.H, 0, -1.6, c), c.u, 12, 1.4, 0.5)],
    ],
  },
  // A SIBILA CORROMPIDA: a profecia numerada (cai na ordem; na fase 3, ao contrário).
  'sibila-corrompida': {
    nomes: ['PROFECIA: CAI NA ORDEM DOS NÚMEROS!', 'PROFECIA LONGA: CINCO NÚMEROS!', 'PROFECIA AO CONTRÁRIO: DO ÚLTIMO PARA O PRIMEIRO!'],
    cor: '#a8f0d8', fx: 'luz',
    fases: [
      (c) => [P(c.H, 0, 0, c), P(c.H, 1.8, 1, c), P(c.H, -1.8, -1, c)].map((p, k) => C(p, 1, k * 0.4, { n: k + 1 })),
      (c) => [c.H, ...roda(c.H, 2.2, 4, c.vez)].map((p, k) => C(p, 1, k * 0.32, { n: k + 1 })),
      (c) => [c.H, ...roda(c.H, 2.2, 4, c.vez)].map((p, k) => C(p, 1, (4 - k) * 0.3, { n: k + 1 })),
    ],
  },
  // O ALMIRANTE DE AÇO: a bordada dos canhões (uma linha de balas, depois duas, depois três).
  'almirante-aco': {
    nomes: ['BORDADA: UMA LINHA DE BALAS!', 'BORDADA DUPLA: DUAS LINHAS!', 'FROTA INTEIRA: TRÊS LINHAS, UMA ATRÁS DA OUTRA!'],
    cor: '#c87a3a', fx: 'fogo',
    fases: [
      (c) => [-3, -1.5, 0, 1.5, 3].map((k) => C(P(c.H, 0, k, c), 0.8)),
      (c) => [0, 2.2].flatMap((d, j) => [-3, -1.5, 0, 1.5, 3].map((k) => C(P(c.H, d - 1.1, k + j * 0.75, c), 0.8, j * 0.4))),
      (c) => [-2.2, 0, 2.2].flatMap((d, j) => [-3, -1.5, 0, 1.5, 3].map((k) => C(P(c.H, d, k + (j % 2) * 0.75, c), 0.75, j * 0.35))),
    ],
  },
  // O GIGANTE DAS SOMBRAS: o pé enorme desce (e na fase 2 o chão treme em volta; na 3, os dois pés).
  'gigante-sombras': {
    nomes: ['O PÉ DO GIGANTE: SAIA DA SOMBRA GRANDE!', 'PISÃO E TREMOR: SAIA E PULE A ONDA!', 'DOIS PÉS: ESQUERDO, DIREITO!'],
    cor: '#3a2a5a', fx: 'sombra',
    fases: [
      (c) => [C(c.H, 2.4)],
      (c) => [C(c.H, 2.2), A(c.H, 2.6, 3.8, 0.4)],
      (c) => [C(P(c.H, 0, 1.5 * lado(c), c), 2.2), C(P(c.H, 0.5, -1.5 * lado(c), c), 2.2, 0.6), A(P(c.H, 0.5, -1.5 * lado(c), c), 2.6, 3.6, 1)],
    ],
  },
  // O LEVIATÃ MECÂNICO: a onda gigante atravessa (depois com tentáculos; depois duas ondas que cruzam).
  leviata: {
    nomes: ['ONDA GIGANTE: PULE OU SAIA!', 'ONDA E TENTÁCULOS: PULE E SAIA DOS CÍRCULOS!', 'MAR REVOLTO: DUAS ONDAS CRUZANDO!'],
    cor: '#2a7ab0', fx: 'agua', efeito: 'empurra',
    fases: [
      (c) => [Fc(c.H, c.n, 14, 2.6, 0, { pula: true })],
      (c) => [Fc(c.H, c.n, 14, 2.4, 0, { pula: true }), ...[-2.4, 2.4].map((k) => C(P(c.H, 1.8, k, c), 1, 0.5))],
      (c) => [Fc(c.H, rot(c.u, 45 * GRAU), 14, 2.2, 0, { pula: true }), Fc(c.H, rot(c.u, -45 * GRAU), 14, 2.2, 0.55, { pula: true })],
    ],
  },
  // O LEÃO MECÂNICO: o salto (e o rugido em volta de onde cai; na fase 3, dois saltos).
  'leao-mecanico': {
    nomes: ['SALTO DO LEÃO: SAIA DA MARCA!', 'SALTO E RUGIDO: SAIA E PULE A ONDA!', 'DOIS SALTOS: ELE CAI DUAS VEZES!'],
    cor: '#ff8a2a', fx: 'fogo', mover: 'salta',
    fases: [
      (c) => [C(c.H, 1.6)],
      (c) => [C(c.H, 1.5), A(c.H, 1.9, 3.2, 0.45)],
      (c) => [C(P(c.H, -0.8, 0, c), 1.5), C(P(c.H, 1.8, 1.4 * lado(c), c), 1.5, 0.6)],
    ],
  },
  // O CENSOR, TITÃ DO COLISEU: a SENTENÇA da Resposta Única (um X; o X e o anel; a estrela inteira, com buracos).
  'censor-tita': {
    nomes: ['SENTENÇA: SAIA DO X!', 'SENTENÇA E SILÊNCIO: SAIA DO X E PULE O ANEL!', 'A RESPOSTA ÚNICA: ACHE O BURACO ENTRE OS RAIOS!'],
    cor: '#ff3a3a', fx: 'olho',
    fases: [
      (c) => [Fc(c.H, rot(c.u, 45 * GRAU), 9, 1.2), Fc(c.H, rot(c.u, -45 * GRAU), 9, 1.2)],
      (c) => [Fc(c.H, rot(c.u, 45 * GRAU), 9, 1.2), Fc(c.H, rot(c.u, -45 * GRAU), 9, 1.2), A(c.E, 1.4, 2.8, 0.5)],
      (c) => [0, 45, 90, 135, 180, 225, 270, 315].map((a, j) => F(c.E, rot(c.u, (a + 22) * GRAU), 9, 1, (j % 2) * 0.5)),
    ],
  },
  // O NÚCLEO: o truque de cada chefão (dois na fase 1, três na 2, quatro na 3).
  nucleo: {
    nomes: ['BAFO E MOEDAS (FORNALHA E COBRADOR)!', 'CANAL, PROFECIA E PÉ (AQUEDUTO, SIBILA E GIGANTE)!', 'TODOS DE UMA VEZ: LEIA O CHÃO!'],
    cor: '#4ad4a8', fx: 'luz',
    fases: [
      (c) => [K(c.E, c.u, 5, 50 * GRAU), ...roda(c.H, 2.2, 3, c.vez).map((p) => C(p, 0.8, 0.4, { fx: 'moeda' }))],
      (c) => [Fc(P(c.H, 1.6, 0, c), c.n, 12, 1.4, 0, { fx: 'agua' }), ...[P(c.H, -1.4, 1.4, c), P(c.H, -1.4, -1.4, c)].map((p, k) => C(p, 0.9, 0.3 + k * 0.3, { n: k + 1 })), C(c.H, 1.6, 0.9, { fx: 'sombra' })],
      (c) => [A(c.E, 1.4, 2.6), Fc(c.H, rot(c.u, 45 * GRAU), 9, 1, 0.35, { fx: 'olho' }), Fc(c.H, rot(c.u, -45 * GRAU), 9, 1, 0.35, { fx: 'olho' }), C(c.H, 1.3, 0.8, { fx: 'fogo' })],
    ],
  },
};

// ---------- quem é quem ----------
/** O id da lista das Ondas deste inimigo (o comum pelo defId, o chefão pelo chefe ou pelo tipo). */
export function idDaLista(i: Inimigo): string | undefined {
  if (i.copia) return undefined;
  if (i.gen?.defId) return i.gen.defId;
  if (i.chefe) return i.chefe;
  if (i.tipo === 'leao') return 'leao-mecanico';
  if (i.tipo === 'fornalha') return 'fornalha';
  if (i.tipo === 'arquivista') return 'arquivista';
  return undefined;
}
/** Em que fase o golpe de chefão está (0, 1, 2). */
const faseDo = (i: Inimigo, g: GolpeDeChefe) => Math.max(0, Math.min(g.fases.length - 1, i.fase ?? 0));

/**
 * O AVISO (segundos) de cada um: os primeiros da lista com calma, os últimos mais depressa. O chefão avisa mais
 * e encurta um pouco a cada fase. Nunca menos que AVISO_MINIMO.
 */
export function avisoDe(id: string, posicao: number, total: number, fase = 0): number {
  const f = total > 1 ? posicao / (total - 1) : 0;
  if (GOLPES_DE_CHEFE[id]) return Math.max(AVISO_MINIMO + 0.2, 1.15 - 0.1 * fase - 0.1 * f);
  return Math.max(AVISO_MINIMO, 0.95 - 0.25 * f);
}
/** De quanto em quanto tempo ele usa o golpe dele. */
export const recargaDe = (chefe: boolean, fase = 0) => (chefe ? 8 - fase * 1 : 7.5);

/** Monta as áreas no chão (com os tempos já marcados). */
export function montarAreas(partes: Parte[], agora: number, aviso: number, fx: string): Area[] {
  return partes.map(({ atraso, ...p }) => ({ ...p, fx: p.fx ?? fx, desde: agora, em: agora + aviso + (atraso ?? 0) }));
}

/** O gladiador está dentro desta área? (a folga do corpo conta) */
export function dentroDaArea(a: Area, x: number, z: number): boolean {
  const dx = x - a.x;
  const dz = z - a.z;
  const d = Math.hypot(dx, dz);
  switch (a.forma) {
    case 'circulo':
      return d <= (a.r ?? 1) + CORPO;
    case 'anel':
      return d <= (a.r ?? 2) + CORPO && d >= Math.max(0, (a.r0 ?? 0) - CORPO);
    case 'faixa': {
      const ux = a.ux ?? 1;
      const uz = a.uz ?? 0;
      const ao = dx * ux + dz * uz;
      const lado = Math.abs(-dx * uz + dz * ux);
      return ao >= -CORPO && ao <= (a.comp ?? 1) + CORPO && lado <= (a.larg ?? 1) / 2 + CORPO;
    }
    case 'leque': {
      if (d > (a.r ?? 2) + CORPO || d < (a.r0 ?? 0) - CORPO) return false;
      if (d < 0.35) return (a.r0 ?? 0) <= 0.35;
      const cos = (dx * (a.ux ?? 1) + dz * (a.uz ?? 0)) / d;
      return Math.acos(Math.max(-1, Math.min(1, cos))) <= (a.ang ?? 1) / 2 + CORPO / Math.max(1, d);
    }
  }
}

function ctxDe(s: EstadoAcao, i: Inimigo): Ctx {
  const h = s.heroi;
  const E = { x: i.x, z: i.z ?? 0 };
  const H = { x: h.x, z: h.z ?? 0 };
  const dx = H.x - E.x;
  const dz = H.z - E.z;
  const d = Math.hypot(dx, dz);
  const u = d > 0.05 ? { x: dx / d, z: dz / d } : { x: i.dir, z: 0 };
  return { E, H, u, n: { x: -u.z, z: u.x }, d, vez: i.vez };
}

/** A posição dele na lista das Ondas (para a curva de dificuldade): guardada no inimigo quando a onda é montada. */
function posicaoDe(i: Inimigo): [number, number] {
  return [i.lista?.[0] ?? 0, i.lista?.[1] ?? 80];
}

/** O golpe dele agora: o nome, a cor, o desenho, o efeito e quanto avisa. */
export function golpeDe(i: Inimigo): { nome: string; cor: string; fx: string; efeito?: Efeito; mover?: Mover; dano: number; partes: (c: Ctx) => Parte[]; chefe: boolean; fase: number } | undefined {
  const id = idDaLista(i);
  if (!id) return undefined;
  const ch = GOLPES_DE_CHEFE[id];
  if (ch) {
    const f = faseDo(i, ch);
    return { nome: ch.nomes[Math.min(f, ch.nomes.length - 1)]!, cor: ch.cor, fx: ch.fx, efeito: ch.efeito, mover: ch.mover, dano: ch.dano ?? 0.8, partes: ch.fases[f]!, chefe: true, fase: f };
  }
  const a = ATAQUES_PROPRIOS[id];
  if (!a) return undefined;
  return { nome: a.nome, cor: a.cor, fx: a.fx, efeito: a.efeito, mover: a.mover, dano: a.dano ?? 0.9, partes: a.partes, chefe: false, fase: 0 };
}

/** O fim do golpe: volta a andar. */
function acabar(s: EstadoAcao, i: Inimigo, pausa = 0.8) {
  i.golpe = undefined;
  i.estado = 'anda';
  i.vx = 0;
  i.estadoAte = s.t + pausa;
  i.escondido = false;
}

/** Um pedaço cai: o efeito no chão e o golpe em quem estiver dentro (uma vez por golpe). */
function cair(s: EstadoAcao, i: Inimigo, a: Area, dano: number, efeito: Efeito | undefined) {
  a.feito = true;
  const h = s.heroi;
  if (a.forma === 'circulo') evento(s, 'pilar', a.x, 0, a.r ?? 1, a.fx, a.z);
  else evento(s, 'impacto', a.x, 0, Math.min(3, a.r ?? (a.comp ?? 2) / 2), undefined, a.z);
  if (i.acertou) return;
  if (!dentroDaArea(a, h.x, h.z ?? 0)) return;
  if (a.pula && h.y > 0.6) return evento(s, 'esquivou', h.x, 2.2);
  if (h.y > 2.6) return;
  // de onde o golpe vem (para a defesa: o círculo cai de cima, o resto sai dele)
  const deX = a.forma === 'circulo' ? (Math.abs(a.x - h.x) < 0.2 ? i.x : a.x) : i.x;
  const r = golpeDeArea(s, dano, deX, a.fx === 'fogo', i);
  if (r === 'falhou' && s.t < h.esquivaAte) return;
  i.acertou = true;
  if (r !== 'acertou') return;
  const P0 = s.profundo ?? 0;
  const L = s.largura ?? ARENA.largura;
  if (efeito === 'lento') h.lentoAte = s.t + 1.5;
  if (efeito === 'cega') h.lentoAte = s.t + 0.8;
  if (efeito === 'puxa' || efeito === 'empurra') {
    const dx = h.x - i.x;
    const dz = (h.z ?? 0) - (i.z ?? 0);
    const d = Math.hypot(dx, dz) || 1;
    const para = efeito === 'puxa' ? Math.min(d - 1.2, 4) * -1 : 1.8;
    const q = dentroDoOval(L, P0, h.x + (dx / d) * para, (h.z ?? 0) + (dz / d) * para, 0.7);
    h.x = q.x;
    h.z = Math.max(0, Math.min(P0, q.z));
    evento(s, efeito === 'puxa' ? 'puxou' : 'empurrou', h.x, 2.2);
  }
}

/**
 * O ATAQUE PRÓPRIO NO MOTOR: roda antes do jeito de sempre de cada inimigo (só nas Ondas, na diagonal).
 * Devolve true quando cuidou do quadro.
 */
export function passoProprio(s: EstadoAcao, i: Inimigo, dist: number): boolean {
  if (!s.profundo) return false;
  const g = golpeDe(i);
  if (!g) return false;
  if (i.golpe === 'proprio') {
    // apanhou e ficou tonto (ou caiu): o golpe se desfaz
    if (i.estado !== 'aviso' && i.estado !== 'ataca') {
      i.golpe = undefined;
      i.areas = undefined;
      i.escondido = false;
      return false;
    }
    const areas = i.areas ?? [];
    let alguma = false;
    for (const a of areas) {
      if (a.feito || s.t < a.em) continue;
      // quem SALTA ou SOME aparece no primeiro círculo quando ele cai
      const pouso = g.mover === 'salta' ? areas.find((b) => b.forma === 'circulo') : a;
      if (!alguma && !areas.some((b) => b.feito) && (g.mover === 'salta' || g.mover === 'some') && pouso) {
        const L = s.largura ?? ARENA.largura;
        const q = dentroDoOval(L, s.profundo, pouso.x, pouso.z, 1);
        i.x = q.x;
        i.z = q.z;
        i.escondido = false;
        evento(s, g.mover === 'some' ? 'sumiu' : 'pousou', i.x, g.mover === 'some' ? 1.2 : 0, 1, undefined, i.z);
      }
      // quem CORRE vai pela faixa até o fim
      if (!alguma && !areas.some((b) => b.feito) && g.mover === 'corre' && a.forma === 'faixa') {
        i.corre = { x: a.x + (a.ux ?? 0) * (a.comp ?? 0), z: a.z + (a.uz ?? 0) * (a.comp ?? 0) };
      }
      alguma = true;
      cair(s, i, a, Math.max(1, Math.round((i.forcaGolpe ?? 12) * g.dano)), g.efeito);
    }
    if (i.corre) {
      const L = s.largura ?? ARENA.largura;
      const dx = i.corre.x - i.x;
      const dz = i.corre.z - (i.z ?? 0);
      const d = Math.hypot(dx, dz);
      const passo = Math.min(d, 14 / 30);
      if (d < 0.1) i.corre = undefined;
      else {
        const q = dentroDoOval(L, s.profundo, i.x + (dx / d) * passo, (i.z ?? 0) + (dz / d) * passo, 1);
        i.x = q.x;
        i.z = q.z;
        if (q.fora) i.corre = undefined;
      }
    }
    i.vx = 0;
    if (areas.some((a) => a.feito)) {
      i.estado = 'ataca';
      i.estadoAte = Math.max(s.t, ...areas.map((a) => a.em)) + 0.2;
    }
    const ultimo = Math.max(0, ...areas.map((a) => a.em));
    if (areas.every((a) => a.feito) && !i.corre && s.t >= ultimo + 0.15) {
      if (g.mover === 'some') evento(s, 'sumiu', i.x, 1.2, undefined, undefined, i.z);
      acabar(s, i, g.chefe ? 1 : 0.8);
      i.proprioPronto = s.t + recargaDe(g.chefe, g.fase);
    }
    return true;
  }
  if (i.estado !== 'anda' || i.golpe || i.ataque || i.escondido || i.noAr || i.varre || i.superAte !== undefined || i.vida <= 0) return false;
  if (s.t < i.estadoAte) return false;
  if (i.proprioPronto === undefined) {
    // o primeiro vem depois de um tempinho (cada um num tempo diferente)
    i.proprioPronto = s.t + (g.chefe ? 3 : 2.5) + ((i.id.length * 7 + i.id.charCodeAt(i.id.length - 1)) % 25) / 10;
    return false;
  }
  if (s.t < i.proprioPronto) return false;
  const a = g.chefe ? undefined : ATAQUES_PROPRIOS[idDaLista(i)!];
  if (dist > (a?.longe ?? (g.chefe ? 10 : 7)) || dist < (a?.perto ?? 0)) return false;
  if (!vezDeAtacar(s, i)) return false;
  const [pos, total] = posicaoDe(i);
  const aviso = Math.max(AVISO_MINIMO, avisoDe(idDaLista(i)!, pos, total, g.fase) + (i.avisoMais ?? 0));
  const c = ctxDe(s, i);
  i.areas = montarAreas(g.partes(c), s.t, aviso, g.fx);
  i.estado = 'aviso';
  i.golpe = 'proprio';
  i.ataque = null;
  i.acertou = false;
  i.vx = 0;
  i.corre = undefined;
  i.eixo = c.u;
  i.dir = c.u.x < 0 ? -1 : 1;
  i.vez += 1;
  // o relógio do aviso: a hora em que o primeiro pedaço cai (o corpo dele se prepara até lá)
  i.estadoAte = Math.min(...i.areas.map((a) => a.em));
  if (g.mover === 'some') {
    i.escondido = true;
    evento(s, 'sumiu', i.x, 1.2, undefined, undefined, i.z);
  }
  return true;
}
