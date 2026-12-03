/**
 * AS PORTAS DA SIBILA (Cap. 5 do Helios, no Templo de Apolo; refeito em 03/12/2026).
 * Antes era um quiz de texto com UMA resposta certa (justo o que o Censor quer).
 * Agora cada porta tem um enigma curto e 6 cartas com desenhos. MAIS DE UMA carta serve:
 * a porta mostra quantos cadeados tem, e cada carta certa abre um. Carta errada derrete meia vela
 * (duas erradas apagam: tocar em tudo não passa). Porta aberta, vela nova.
 * A vela também queima sozinha. Se apagar, perdeu (TENTAR DE NOVO volta para a mesma porta, vela nova).
 */

export interface Carta {
  icone: string;
  nome: string;
  certa: boolean;
}
export interface Porta {
  enigma: string;
  cartas: Carta[];
}

const c = (icone: string, nome: string, certa = false): Carta => ({ icone, nome, certa });

// (04/12/2026) As erradas agora são erradas de verdade (nada de "quase serve"), e cada porta tem pelo
// menos 3: tocar em tudo derrete a vela inteira.
export const PORTAS: Porta[] = [
  {
    enigma: 'Brilho no escuro.',
    cartas: [c('lua', 'LUA', true), c('pedra', 'PEDRA'), c('vela', 'VELA', true), c('saco', 'SACO'), c('lanterna', 'LANTERNA', true), c('ancora', 'ÂNCORA')],
  },
  {
    enigma: 'Tenho dentes, mas não mordo.',
    cartas: [c('tomate', 'TOMATE'), c('engrenagem', 'RODA DENTADA', true), c('nuvem', 'NUVEM'), c('chave', 'CHAVE', true), c('moeda', 'MOEDA'), c('vela', 'VELA')],
  },
  {
    enigma: 'Voo sem asas e acerto o alvo.',
    cartas: [c('ancora', 'ÂNCORA'), c('flecha', 'FLECHA', true), c('barril', 'BARRIL'), c('lanca', 'LANÇA', true), c('livro', 'LIVRO'), c('pedra', 'PEDRA DA FUNDA', true)],
  },
  {
    enigma: 'Guardo coisas dentro de mim.',
    cartas: [c('barril', 'BARRIL', true), c('espeto', 'ESPETO'), c('raio', 'RAIO'), c('saco', 'SACO', true), c('estrela', 'ESTRELA'), c('caixote', 'CAIXOTE', true)],
  },
  {
    enigma: 'Mostro o caminho.',
    cartas: [c('cadeado', 'CADEADO'), c('mapa', 'MAPA', true), c('muro', 'MURO'), c('estrela', 'ESTRELA', true), c('corrente', 'CORRENTE'), c('lanterna', 'LANTERNA', true)],
  },
  {
    enigma: 'Abro o que estava fechado.',
    cartas: [c('proibido', 'PROIBIDO'), c('chave', 'CHAVE', true), c('corrente', 'CORRENTE'), c('muro', 'MURO'), c('cadeado', 'CADEADO'), c('mao', 'MÃO', true)],
  },
];

export const VELA = 100;
export const QUEIMA = 2.2; // por segundo
export const ERRO = 50; // 2 erradas apagam a vela: tocar em tudo não passa
export const ABRINDO = 1.3; // segundos da porta abrindo

export type Aviso = 'certa' | 'errada' | 'abriu' | 'apagou';

export interface Jogo {
  t: number;
  porta: number;
  vela: number;
  viradas: number[]; // cartas já tocadas nesta porta
  abrindo: number; // >0: a porta está abrindo (segundos restantes)
  avisos: { tipo: Aviso; t: number; carta?: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(): Jogo {
  return { t: 0, porta: 0, vela: VELA, viradas: [], abrindo: 0, avisos: [], fim: null };
}

export const cadeados = (p: Porta) => p.cartas.filter((x) => x.certa).length;
export const abertos = (j: Jogo) => j.viradas.filter((k) => PORTAS[j.porta]!.cartas[k]!.certa).length;

export function tocarCarta(j0: Jogo, k: number): Jogo {
  if (j0.fim || j0.abrindo > 0 || j0.viradas.includes(k)) return j0;
  const p = PORTAS[j0.porta]!;
  const carta = p.cartas[k];
  if (!carta) return j0;
  const j: Jogo = { ...j0, viradas: [...j0.viradas, k] };
  if (!carta.certa) {
    j.vela = Math.max(0, j.vela - ERRO);
    j.avisos = [...j.avisos, { tipo: 'errada', t: j.t, carta: k }];
    return apagou(j);
  }
  j.avisos = [...j.avisos, { tipo: 'certa', t: j.t, carta: k }];
  if (abertos(j) === cadeados(p)) {
    j.abrindo = ABRINDO;
    j.vela = VELA; // porta nova, vela nova
    j.avisos = [...j.avisos, { tipo: 'abriu', t: j.t }];
  }
  return j;
}

function apagou(j: Jogo): Jogo {
  if (j.vela > 0) return j;
  return { ...j, fim: 'perdeu', avisos: [...j.avisos, { tipo: 'apagou', t: j.t }] };
}

/** Depois de apagar: a mesma porta, trancada de novo, com vela nova. */
export function tentarDeNovo(j: Jogo): Jogo {
  return { ...novoJogo(), porta: j.porta };
}

export function passo(j0: Jogo, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  if (j.abrindo > 0) {
    j.abrindo -= dt;
    if (j.abrindo <= 0) {
      j.abrindo = 0;
      if (j.porta + 1 >= PORTAS.length) j.fim = 'ganhou';
      else {
        j.porta++;
        j.viradas = [];
      }
    }
    return j;
  }
  j.vela = Math.max(0, j.vela - QUEIMA * dt);
  return apagou(j);
}
