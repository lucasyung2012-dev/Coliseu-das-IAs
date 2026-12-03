/**
 * AS PORTAS DA SIBILA (Cap. 5 do Helios, no Templo de Apolo; refeito em 03/12/2026, 2a rodada).
 * Cada porta tem um enigma curto e 6 cartas com desenhos. MAIS DE UMA carta serve:
 * a porta mostra quantos cadeados tem, e cada carta certa abre um. Carta errada derrete meia vela
 * (duas erradas apagam: tocar em tudo não passa). Porta aberta, vela nova.
 * A vela queima sozinha, e cada porta queima mais depressa que a anterior. Se apagar, perdeu
 * (TENTAR DE NOVO volta para a mesma porta, vela nova, cartas embaralhadas de novo).
 * A cada tentativa saem 6 enigmas de um monte maior, com cartas sorteadas e embaralhadas
 * (decorar a posição ou a ordem não serve).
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
interface Enigma {
  enigma: string;
  certas: [string, string][]; // [ícone, nome]
  erradas: [string, string][];
}

/** O monte de enigmas. As erradas são erradas de verdade (nada de "quase serve"). */
export const ENIGMAS: Enigma[] = [
  {
    enigma: 'BRILHO NO ESCURO.',
    certas: [['lua', 'LUA'], ['vela', 'VELA'], ['lanterna', 'LANTERNA'], ['fogo', 'FOGO']],
    erradas: [['pedra', 'PEDRA'], ['saco', 'SACO'], ['ancora', 'ÂNCORA'], ['barril', 'BARRIL'], ['corrente', 'CORRENTE'], ['tomate', 'TOMATE']],
  },
  {
    enigma: 'TENHO DENTES, MAS NÃO MORDO.',
    certas: [['engrenagem', 'RODA'], ['chave', 'CHAVE'], ['tridente', 'TRIDENTE']],
    erradas: [['tomate', 'TOMATE'], ['nuvem', 'NUVEM'], ['moeda', 'MOEDA'], ['vela', 'VELA'], ['gota', 'GOTA'], ['balao', 'BALÃO']],
  },
  {
    enigma: 'VOO SEM ASAS E ACERTO O ALVO.',
    certas: [['flecha', 'FLECHA'], ['lanca', 'LANÇA'], ['funda', 'FUNDA']],
    erradas: [['ancora', 'ÂNCORA'], ['barril', 'BARRIL'], ['livro', 'LIVRO'], ['caixote', 'CAIXOTE'], ['sino', 'SINO'], ['muro', 'MURO']],
  },
  {
    enigma: 'GUARDO COISAS DENTRO DE MIM.',
    certas: [['barril', 'BARRIL'], ['saco', 'SACO'], ['caixote', 'CAIXOTE'], ['presente', 'PRESENTE']],
    erradas: [['espeto', 'ESPETO'], ['raio', 'RAIO'], ['estrela', 'ESTRELA'], ['flecha', 'FLECHA'], ['pedra', 'PEDRA'], ['gota', 'GOTA']],
  },
  {
    enigma: 'MOSTRO O CAMINHO.',
    certas: [['mapa', 'MAPA'], ['estrela', 'ESTRELA'], ['lanterna', 'LANTERNA']],
    erradas: [['cadeado', 'CADEADO'], ['muro', 'MURO'], ['corrente', 'CORRENTE'], ['proibido', 'PROIBIDO'], ['barril', 'BARRIL'], ['teia', 'TEIA']],
  },
  {
    enigma: 'ABRO O QUE ESTAVA FECHADO.',
    certas: [['chave', 'CHAVE'], ['mao', 'MÃO']],
    erradas: [['proibido', 'PROIBIDO'], ['corrente', 'CORRENTE'], ['muro', 'MURO'], ['cadeado', 'CADEADO'], ['pedra', 'PEDRA'], ['teia', 'TEIA']],
  },
  {
    enigma: 'CAIO DO CÉU.',
    certas: [['gota', 'CHUVA'], ['raio', 'RAIO']],
    erradas: [['barril', 'BARRIL'], ['ancora', 'ÂNCORA'], ['caixote', 'CAIXOTE'], ['cavalo', 'CAVALO'], ['elefante', 'ELEFANTE'], ['templo', 'TEMPLO']],
  },
  {
    enigma: 'SEGURO O NAVIO NO LUGAR.',
    certas: [['ancora', 'ÂNCORA'], ['corda', 'CORDA'], ['corrente', 'CORRENTE']],
    erradas: [['tomate', 'TOMATE'], ['nuvem', 'NUVEM'], ['balao', 'BALÃO'], ['folha', 'FOLHA'], ['ave', 'AVE'], ['estrela', 'ESTRELA']],
  },
  {
    enigma: 'FAÇO BARULHO SEM BOCA.',
    certas: [['sino', 'SINO'], ['tambor', 'TAMBOR'], ['explosao', 'EXPLOSÃO']],
    erradas: [['mapa', 'MAPA'], ['quadro', 'QUADRO'], ['etiqueta', 'ETIQUETA'], ['lua', 'LUA'], ['estrela', 'ESTRELA'], ['presente', 'PRESENTE']],
  },
  {
    enigma: 'PROTEJO SEM ATACAR.',
    certas: [['escudo', 'ESCUDO'], ['muro', 'MURO'], ['muralha', 'MURALHA']],
    erradas: [['espeto', 'ESPETO'], ['flecha', 'FLECHA'], ['lanca', 'LANÇA'], ['tridente', 'TRIDENTE'], ['explosao', 'EXPLOSÃO'], ['raio', 'RAIO']],
  },
  {
    enigma: 'MARCO A HORA.',
    certas: [['relogio', 'RELÓGIO'], ['sol', 'SOL'], ['sino', 'SINO']],
    erradas: [['tomate', 'TOMATE'], ['saco', 'SACO'], ['cavalo', 'CAVALO'], ['ancora', 'ÂNCORA'], ['gota', 'GOTA'], ['chave', 'CHAVE']],
  },
];

/** Desenhos que não estão nos ícones comuns (a tela desenha estes). */
export const ICONES_PROPRIOS = ['funda'];

export const NUM_PORTAS = 6;
export const VELA = 100;
/** Quanto a vela queima por segundo na primeira porta; cada porta queima um pouco mais depressa. */
export const QUEIMA = 4;
export const QUEIMA_A_MAIS = 0.45;
export const ERRO = 50; // 2 erradas apagam a vela: tocar em tudo não passa
export const ABRINDO = 1.3; // segundos da porta abrindo

export const queimaDa = (porta: number) => QUEIMA + porta * QUEIMA_A_MAIS;

/** Aleatório com semente (a mesma semente dá as mesmas portas: dá para testar). */
export function sorteio(semente: number) {
  let s = (Math.abs(Math.floor(semente)) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
function embaralhar<T>(xs: T[], rnd: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const k = Math.floor(rnd() * (i + 1));
    [a[i], a[k]] = [a[k]!, a[i]!];
  }
  return a;
}

/** Uma porta do enigma: 2 ou 3 certas (do monte dele) e o resto de erradas, tudo embaralhado. */
export function montarPorta(e: Enigma, rnd: () => number): Porta {
  const n = Math.min(e.certas.length, rnd() < 0.5 ? 2 : 3);
  const certas = embaralhar(e.certas, rnd).slice(0, n).map(([icone, nome]) => ({ icone, nome, certa: true }));
  const erradas = embaralhar(e.erradas, rnd).slice(0, 6 - n).map(([icone, nome]) => ({ icone, nome, certa: false }));
  return { enigma: e.enigma, cartas: embaralhar([...certas, ...erradas], rnd) };
}

export type Aviso = 'certa' | 'errada' | 'abriu' | 'apagou';

export interface Jogo {
  t: number;
  enigmas: number[]; // quais enigmas do monte (na ordem das portas)
  portas: Porta[];
  porta: number;
  vela: number;
  viradas: number[]; // cartas já tocadas nesta porta
  abrindo: number; // >0: a porta está abrindo (segundos restantes)
  avisos: { tipo: Aviso; t: number; carta?: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(semente = Math.random() * 1e9): Jogo {
  const rnd = sorteio(semente);
  const enigmas = embaralhar(
    ENIGMAS.map((_, i) => i),
    rnd,
  ).slice(0, NUM_PORTAS);
  return { t: 0, enigmas, portas: enigmas.map((i) => montarPorta(ENIGMAS[i]!, rnd)), porta: 0, vela: VELA, viradas: [], abrindo: 0, avisos: [], fim: null };
}

export const portaDe = (j: Jogo) => j.portas[j.porta]!;
export const cadeados = (p: Porta) => p.cartas.filter((x) => x.certa).length;
export const abertos = (j: Jogo) => j.viradas.filter((k) => portaDe(j).cartas[k]!.certa).length;

export function tocarCarta(j0: Jogo, k: number): Jogo {
  if (j0.fim || j0.abrindo > 0 || j0.viradas.includes(k)) return j0;
  const p = portaDe(j0);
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

/** Depois de apagar: a mesma porta, trancada de novo, com vela nova e as cartas embaralhadas de novo. */
export function tentarDeNovo(j: Jogo, semente = Math.random() * 1e9): Jogo {
  const rnd = sorteio(semente);
  const portas = j.portas.map((p, i) => (i === j.porta ? montarPorta(ENIGMAS[j.enigmas[i]!]!, rnd) : p));
  return { ...j, t: 0, portas, vela: VELA, viradas: [], abrindo: 0, avisos: [], fim: null };
}

export function passo(j0: Jogo, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  if (j.abrindo > 0) {
    j.abrindo -= dt;
    if (j.abrindo <= 0) {
      j.abrindo = 0;
      if (j.porta + 1 >= j.portas.length) j.fim = 'ganhou';
      else {
        j.porta++;
        j.viradas = [];
      }
    }
    return j;
  }
  j.vela = Math.max(0, j.vela - queimaDa(j.porta) * dt);
  return apagou(j);
}
