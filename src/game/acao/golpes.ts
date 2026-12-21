/**
 * OS GOLPES DE CADA GLADIADOR NA LUTA DE AÇÃO (28/11/2026, combinado com o Lucas; docs/LUTA-ACAO.md).
 * Cada um tem a sequência (GOLPE, GOLPE, GOLPE), o golpe forte (segurar e soltar), o contra-ataque (logo
 * depois de uma boa defesa) e três golpes por COMBINAÇÃO: correndo + GOLPE, no ar + GOLPE e ESQUIVA + GOLPE.
 * A DEFESA, a ESQUIVA e o ESPECIAL são do jeito de cada um.
 */
export type Quem = 'cassius' | 'octavius' | 'helios';
export type Momento = 'seq1' | 'seq2' | 'seq3' | 'forte' | 'devolver' | 'correndo' | 'ar' | 'giro';

export interface DefGolpe {
  nome: string;
  dano: number;
  alcance: number;
  antes: number;
  ativo: number;
  depois: number;
  empurra: number;
  atordoa: number;
  folego: number;
  /** Pega dos dois lados (giro). */
  ambos?: boolean;
  /** Avança durante o golpe (investida). */
  avanco?: number;
  /** Cai com tudo do ar e bate no chão (área em volta, a tela treme). */
  queda?: { vy: number; vx?: number; raio: number };
  /** Atira alguma coisa em vez de bater de perto. */
  tiro?: { tipo: 'arpao' | 'raio'; vel: number; alcance: number };
  /** O inimigo erra os próximos ataques (o lampejo do Helios). */
  cega?: number;
  /** Quebra o escudo de quem apanha (o Golpe Carregado do Cassius com os 3 brilhos). */
  quebraEscudo?: boolean;
}

export interface DefGladiador {
  nome: string;
  velocidade: number;
  pulo: number;
  puloDuplo?: boolean;
  /** Quanto do dano ele leva (o Helios é frágil). */
  fragil: number;
  cor: string;
  golpes: Record<Momento, DefGolpe>;
  defesa: { nome: string; tipo: 'escudo' | 'rede' | 'espelho' };
  esquiva: { nome: string; tipo: 'pulo' | 'rolar' | 'sombra'; vel: number; dura: number };
  especial: { nome: string; tipo: 'muralha' | 'planob' | 'eclipse' };
  /** O JEITO DE LUTAR (20/12/2026): uma frase curta que aparece no topo da aba GOLPES. Rascunho: o Lucas reescreve. */
  jeito: { titulo: string; texto: string };
  /** A janela da defesa perfeita, vezes esta conta (o Cassius pega mais fácil). */
  janelaPerfeita?: number;
  /** Depois de defender, o contra-ataque fica pronto por este tempo (sem isso, 0,6 s). */
  contraDura?: number;
  /** O CONTRA PESADO (Cassius): logo depois da defesa perfeita, o contra-ataque tira esta conta a mais e deixa tonto. */
  contraForte?: number;
  /** O CONTROLE (Octavius): quem está preso na rede leva esta conta a mais de dano. */
  presoBonus?: number;
  /** O COMBO LONGO (Helios): a sequência tem 5 golpes (rápido, rápido, rápido, rápido, o último cega). */
  comboLongo?: boolean;
}

/** A sequência de golpes de cada um (o combo longo do Helios tem 5). */
export function ordemDaSequencia(d: DefGladiador): Momento[] {
  return d.comboLongo ? ['seq1', 'seq2', 'seq1', 'seq2', 'seq3'] : ['seq1', 'seq2', 'seq3'];
}

export const GLADIADORES_ACAO: Record<Quem, DefGladiador> = {
  cassius: {
    nome: 'Cassius',
    velocidade: 3.6,
    pulo: 9,
    fragil: 0.75,
    cor: '#e0782c',
    golpes: {
      seq1: { nome: 'CORTE', dano: 9, alcance: 1.4, antes: 0.09, ativo: 0.1, depois: 0.18, empurra: 1.8, atordoa: 0.3, folego: 8 },
      seq2: { nome: 'CORTE', dano: 9, alcance: 1.4, antes: 0.09, ativo: 0.1, depois: 0.18, empurra: 1.8, atordoa: 0.3, folego: 8 },
      seq3: { nome: 'ESTOCADA', dano: 15, alcance: 1.9, antes: 0.14, ativo: 0.12, depois: 0.3, empurra: 3.5, atordoa: 0.5, folego: 10 },
      // O GOLPE CARREGADO (segurar GOLPE e soltar): o dano e o empurrão saem da carga (motor.ts: golpeCarregado)
      forte: { nome: 'ESMAGADA DE GLÁDIO', dano: 13, alcance: 1.6, antes: 0.16, ativo: 0.12, depois: 0.32, empurra: 8, atordoa: 0.8, folego: 40 },
      devolver: { nome: 'DEVOLVER', dano: 18, alcance: 1.6, antes: 0.04, ativo: 0.12, depois: 0.2, empurra: 4, atordoa: 0.6, folego: 6 },
      correndo: { nome: 'INVESTIDA', dano: 11, alcance: 1.3, antes: 0.08, ativo: 0.24, depois: 0.25, empurra: 5, atordoa: 0.6, folego: 14, avanco: 9 },
      ar: { nome: 'QUEDA DE ESCUDO', dano: 13, alcance: 0, antes: 0.1, ativo: 0.05, depois: 0.3, empurra: 4, atordoa: 0.9, folego: 14, queda: { vy: -18, raio: 2.2 } },
      giro: { nome: 'CORTE GIRATÓRIO', dano: 9, alcance: 1.6, antes: 0.05, ativo: 0.22, depois: 0.2, empurra: 3, atordoa: 0.4, folego: 12, ambos: true },
    },
    defesa: { nome: 'ESCUDO', tipo: 'escudo' },
    esquiva: { nome: 'SALTO DE LADO', tipo: 'pulo', vel: 9, dura: 0.22 },
    especial: { nome: 'MURALHA DE LIVROS', tipo: 'muralha' },
    jeito: { titulo: 'O MURO', texto: 'Lento e forte. Aguenta mais pancada, a defesa perfeita é mais fácil e o contra-ataque depois dela é pesado.' },
    janelaPerfeita: 1.4,
    contraDura: 0.9,
    contraForte: 1.5,
  },
  octavius: {
    nome: 'Octavius',
    velocidade: 4.8,
    pulo: 9.5,
    puloDuplo: true,
    fragil: 1,
    cor: '#2aa08a',
    golpes: {
      seq1: { nome: 'VARREDURA', dano: 6, alcance: 2.1, antes: 0.08, ativo: 0.1, depois: 0.14, empurra: 1.5, atordoa: 0.25, folego: 7 },
      seq2: { nome: 'VARREDURA', dano: 6, alcance: 2.1, antes: 0.08, ativo: 0.1, depois: 0.14, empurra: 1.5, atordoa: 0.25, folego: 7 },
      seq3: { nome: 'ESTOCADA TRIPLA', dano: 11, alcance: 2.5, antes: 0.12, ativo: 0.14, depois: 0.24, empurra: 3, atordoa: 0.4, folego: 10 },
      // O GOLPE CARREGADO: gira o tridente (pega em volta) e a corrente do arpão puxa o inimigo até ele
      forte: { nome: 'GIRO DO TRIDENTE', dano: 6, alcance: 0, antes: 0.14, ativo: 0.06, depois: 0.3, empurra: 0, atordoa: 0.6, folego: 40, tiro: { tipo: 'arpao', vel: 15, alcance: 6 } },
      devolver: { nome: 'CONTRA-ATAQUE', dano: 14, alcance: 1.9, antes: 0.04, ativo: 0.12, depois: 0.2, empurra: 3, atordoa: 0.6, folego: 6 },
      correndo: { nome: 'ESTOCADA CORRIDA', dano: 10, alcance: 2, antes: 0.08, ativo: 0.22, depois: 0.22, empurra: 4, atordoa: 0.5, folego: 12, avanco: 10 },
      ar: { nome: 'MERGULHO DO TRIDENTE', dano: 12, alcance: 0, antes: 0.08, ativo: 0.05, depois: 0.26, empurra: 3, atordoa: 0.7, folego: 12, queda: { vy: -16, vx: 6, raio: 1.6 } },
      giro: { nome: 'RASTEIRA', dano: 8, alcance: 1.8, antes: 0.06, ativo: 0.16, depois: 0.22, empurra: 1, atordoa: 1.1, folego: 10 },
    },
    defesa: { nome: 'REDE', tipo: 'rede' },
    esquiva: { nome: 'ROLAR', tipo: 'rolar', vel: 12, dura: 0.32 },
    especial: { nome: 'PLANO B', tipo: 'planob' },
    jeito: { titulo: 'A REDE', texto: 'Luta de longe e controla. A defesa joga a rede, quem fica preso leva mais dano, e ele tem pulo duplo.' },
    presoBonus: 1.35,
  },
  helios: {
    nome: 'Helios',
    velocidade: 5.2,
    pulo: 10,
    fragil: 1.2,
    cor: '#e8c050',
    golpes: {
      seq1: { nome: 'LANÇA', dano: 5, alcance: 1.7, antes: 0.05, ativo: 0.08, depois: 0.1, empurra: 1, atordoa: 0.25, folego: 5 },
      seq2: { nome: 'LANÇA', dano: 5, alcance: 1.7, antes: 0.05, ativo: 0.08, depois: 0.1, empurra: 1, atordoa: 0.25, folego: 5 },
      seq3: { nome: 'ESTOCADA DE LUZ', dano: 10, alcance: 2.1, antes: 0.1, ativo: 0.12, depois: 0.24, empurra: 3, atordoa: 0.4, folego: 9, cega: 0.8 },
      // O GOLPE CARREGADO: a lança vira um raio de luz (mais carga, mais longe)
      forte: { nome: 'RAIO DE LUZ', dano: 12, alcance: 0, antes: 0.2, ativo: 0.06, depois: 0.25, empurra: 2, atordoa: 0.4, folego: 40, tiro: { tipo: 'raio', vel: 18, alcance: 14 } },
      devolver: { nome: 'LAMPEJO DE VOLTA', dano: 14, alcance: 2.2, antes: 0.04, ativo: 0.12, depois: 0.2, empurra: 3, atordoa: 0.6, folego: 6 },
      correndo: { nome: 'ARREMETIDA DE LUZ', dano: 10, alcance: 2.2, antes: 0.08, ativo: 0.2, depois: 0.22, empurra: 4, atordoa: 0.5, folego: 12, avanco: 11 },
      ar: { nome: 'LANÇA DO CÉU', dano: 15, alcance: 0, antes: 0.12, ativo: 0.05, depois: 0.28, empurra: 3, atordoa: 0.8, folego: 13, queda: { vy: -20, raio: 1.3 } },
      giro: { nome: 'LAMPEJO', dano: 7, alcance: 1.8, antes: 0.05, ativo: 0.16, depois: 0.2, empurra: 2, atordoa: 0.4, folego: 10, ambos: true, cega: 1 },
    },
    defesa: { nome: 'ESPELHO', tipo: 'espelho' },
    esquiva: { nome: 'PASSO DE SOMBRA', tipo: 'sombra', vel: 2.6, dura: 0.15 },
    especial: { nome: 'ECLIPSE', tipo: 'eclipse' },
    jeito: { titulo: 'A LUZ', texto: 'O mais rápido. Combo de 5 golpes, e o último cega. Cego, o inimigo erra os ataques. Mas ele apanha mais.' },
    comboLongo: true,
  },
};

/** Como fazer cada golpe (para a tela de ajuda). */
export const COMO_FAZER: Record<Momento, string> = {
  seq1: 'GOLPE, GOLPE, GOLPE',
  seq2: '',
  seq3: '',
  forte: 'segurar GOLPE e soltar',
  devolver: 'GOLPE logo depois de uma boa defesa',
  correndo: 'correndo + GOLPE',
  ar: 'no ar + GOLPE',
  giro: 'ESQUIVA + GOLPE',
};
