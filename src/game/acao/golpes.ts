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
}

export const GLADIADORES_ACAO: Record<Quem, DefGladiador> = {
  cassius: {
    nome: 'Cassius',
    velocidade: 3.9,
    pulo: 9,
    fragil: 0.9,
    cor: '#e0782c',
    golpes: {
      seq1: { nome: 'CORTE', dano: 7, alcance: 1.4, antes: 0.07, ativo: 0.1, depois: 0.15, empurra: 1.5, atordoa: 0.25, folego: 8 },
      seq2: { nome: 'CORTE', dano: 7, alcance: 1.4, antes: 0.07, ativo: 0.1, depois: 0.15, empurra: 1.5, atordoa: 0.25, folego: 8 },
      seq3: { nome: 'ESTOCADA', dano: 12, alcance: 1.9, antes: 0.12, ativo: 0.12, depois: 0.26, empurra: 3, atordoa: 0.4, folego: 10 },
      forte: { nome: 'PANCADA DE ESCUDO', dano: 10, alcance: 1.3, antes: 0.18, ativo: 0.12, depois: 0.3, empurra: 6, atordoa: 0.8, folego: 15 },
      devolver: { nome: 'DEVOLVER', dano: 16, alcance: 1.6, antes: 0.04, ativo: 0.12, depois: 0.2, empurra: 4, atordoa: 0.6, folego: 6 },
      correndo: { nome: 'INVESTIDA', dano: 11, alcance: 1.3, antes: 0.08, ativo: 0.24, depois: 0.25, empurra: 5, atordoa: 0.6, folego: 14, avanco: 9 },
      ar: { nome: 'QUEDA DE ESCUDO', dano: 13, alcance: 0, antes: 0.1, ativo: 0.05, depois: 0.3, empurra: 4, atordoa: 0.9, folego: 14, queda: { vy: -18, raio: 2.2 } },
      giro: { nome: 'CORTE GIRATÓRIO', dano: 9, alcance: 1.6, antes: 0.05, ativo: 0.22, depois: 0.2, empurra: 3, atordoa: 0.4, folego: 12, ambos: true },
    },
    defesa: { nome: 'ESCUDO', tipo: 'escudo' },
    esquiva: { nome: 'SALTO DE LADO', tipo: 'pulo', vel: 9, dura: 0.22 },
    especial: { nome: 'MURALHA DE LIVROS', tipo: 'muralha' },
  },
  octavius: {
    nome: 'Octavius',
    velocidade: 4.8,
    pulo: 9.5,
    puloDuplo: true,
    fragil: 1,
    cor: '#2aa08a',
    golpes: {
      seq1: { nome: 'VARREDURA', dano: 6, alcance: 1.8, antes: 0.08, ativo: 0.1, depois: 0.14, empurra: 1.5, atordoa: 0.25, folego: 7 },
      seq2: { nome: 'VARREDURA', dano: 6, alcance: 1.8, antes: 0.08, ativo: 0.1, depois: 0.14, empurra: 1.5, atordoa: 0.25, folego: 7 },
      seq3: { nome: 'ESTOCADA TRIPLA', dano: 11, alcance: 2.1, antes: 0.12, ativo: 0.14, depois: 0.24, empurra: 3, atordoa: 0.4, folego: 10 },
      forte: { nome: 'ARPÃO', dano: 6, alcance: 0, antes: 0.14, ativo: 0.06, depois: 0.25, empurra: 0, atordoa: 0.6, folego: 14, tiro: { tipo: 'arpao', vel: 15, alcance: 6 } },
      devolver: { nome: 'CONTRA-ATAQUE', dano: 14, alcance: 1.9, antes: 0.04, ativo: 0.12, depois: 0.2, empurra: 3, atordoa: 0.6, folego: 6 },
      correndo: { nome: 'ESTOCADA CORRIDA', dano: 10, alcance: 2, antes: 0.08, ativo: 0.22, depois: 0.22, empurra: 4, atordoa: 0.5, folego: 12, avanco: 10 },
      ar: { nome: 'MERGULHO DO TRIDENTE', dano: 12, alcance: 0, antes: 0.08, ativo: 0.05, depois: 0.26, empurra: 3, atordoa: 0.7, folego: 12, queda: { vy: -16, vx: 6, raio: 1.6 } },
      giro: { nome: 'RASTEIRA', dano: 8, alcance: 1.8, antes: 0.06, ativo: 0.16, depois: 0.22, empurra: 1, atordoa: 1.1, folego: 10 },
    },
    defesa: { nome: 'REDE', tipo: 'rede' },
    esquiva: { nome: 'ROLAR', tipo: 'rolar', vel: 12, dura: 0.32 },
    especial: { nome: 'PLANO B', tipo: 'planob' },
  },
  helios: {
    nome: 'Helios',
    velocidade: 4.4,
    pulo: 10,
    fragil: 1.2,
    cor: '#e8c050',
    golpes: {
      seq1: { nome: 'LANÇA', dano: 6, alcance: 2, antes: 0.08, ativo: 0.1, depois: 0.15, empurra: 1.5, atordoa: 0.25, folego: 7 },
      seq2: { nome: 'LANÇA', dano: 6, alcance: 2, antes: 0.08, ativo: 0.1, depois: 0.15, empurra: 1.5, atordoa: 0.25, folego: 7 },
      seq3: { nome: 'ESTOCADA LONGA', dano: 11, alcance: 2.6, antes: 0.13, ativo: 0.12, depois: 0.26, empurra: 3, atordoa: 0.4, folego: 10 },
      forte: { nome: 'RAIO DE LUZ', dano: 12, alcance: 0, antes: 0.2, ativo: 0.06, depois: 0.25, empurra: 2, atordoa: 0.4, folego: 15, tiro: { tipo: 'raio', vel: 18, alcance: 14 } },
      devolver: { nome: 'LAMPEJO DE VOLTA', dano: 14, alcance: 2.2, antes: 0.04, ativo: 0.12, depois: 0.2, empurra: 3, atordoa: 0.6, folego: 6 },
      correndo: { nome: 'ARREMETIDA DE LUZ', dano: 10, alcance: 2.2, antes: 0.08, ativo: 0.2, depois: 0.22, empurra: 4, atordoa: 0.5, folego: 12, avanco: 11 },
      ar: { nome: 'LANÇA DO CÉU', dano: 15, alcance: 0, antes: 0.12, ativo: 0.05, depois: 0.28, empurra: 3, atordoa: 0.8, folego: 13, queda: { vy: -20, raio: 1.3 } },
      giro: { nome: 'LAMPEJO', dano: 7, alcance: 1.8, antes: 0.05, ativo: 0.16, depois: 0.2, empurra: 2, atordoa: 0.4, folego: 10, ambos: true, cega: 1 },
    },
    defesa: { nome: 'ESPELHO', tipo: 'espelho' },
    esquiva: { nome: 'PASSO DE SOMBRA', tipo: 'sombra', vel: 2.6, dura: 0.15 },
    especial: { nome: 'ECLIPSE', tipo: 'eclipse' },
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
