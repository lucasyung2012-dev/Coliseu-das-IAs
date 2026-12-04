/**
 * AS PORTAS DA SIBILA (Cap. 5 do Helios, no Templo de Apolo; refeito em 03/12/2026, rodada 4).
 * Cada porta tem um enigma curto e cartas com desenhos. MAIS DE UMA carta serve:
 * a porta mostra quantos cadeados tem, e cada carta certa abre um. A primeira errada derrete um
 * bom pedaço da vela; a segunda errada na mesma porta apaga (tocar em tudo não passa). Porta aberta, vela nova.
 * Fica mais difícil a cada par de portas:
 *  - portas 1-2: enigma direto, 2 cadeados, 6 cartas, erradas bem erradas;
 *  - portas 3-4: 3 cadeados, 6 cartas, e uma errada que QUASE serve (a AVE voa, mas com asas);
 *  - portas 5-6: enigma "de lado", até 4 cadeados, 8 cartas e várias que quase servem.
 * A vela queima sozinha, e cada porta queima bem mais depressa que a anterior. Se apagar, perdeu
 * (TENTAR DE NOVO volta para a mesma porta, vela nova, cartas embaralhadas de novo).
 * A cada tentativa saem outros enigmas de cada nível, com cartas sorteadas e embaralhadas.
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
  /** 0: direto; 1: com uma que quase serve; 2: de lado, com várias que quase servem */
  nivel: 0 | 1 | 2;
  certas: [string, string][]; // [ícone, nome]
  /** as que QUASE servem (entram sempre primeiro, nos níveis 1 e 2) */
  quase?: [string, string][];
  erradas: [string, string][];
}

/** O monte de enigmas. */
export const ENIGMAS: Enigma[] = [
  // nível 0: direto
  {
    nivel: 0,
    enigma: 'BRILHO NO ESCURO.',
    certas: [
      ['lua', 'LUA'],
      ['vela', 'VELA'],
      ['lanterna', 'LANTERNA'],
      ['estrela', 'ESTRELA'],
    ],
    // nada que dê para achar que brilha (o saco e o barril pareciam lampião; a corrente, metal que reluz)
    erradas: [
      ['pedra', 'PEDRA'],
      ['ancora', 'ÂNCORA'],
      ['tomate', 'TOMATE'],
      ['cavalo', 'CAVALO'],
      ['folha', 'FOLHA'],
      ['tambor', 'TAMBOR'],
    ],
  },
  {
    nivel: 0,
    enigma: 'GUARDO COISAS DENTRO DE MIM.',
    certas: [
      ['barril', 'BARRIL'],
      ['saco', 'SACO'],
      ['caixote', 'CAIXOTE'],
      ['presente', 'PRESENTE'],
    ],
    erradas: [
      ['raio', 'RAIO'],
      ['estrela', 'ESTRELA'],
      ['flecha', 'FLECHA'],
      ['pedra', 'PEDRA'],
      ['gota', 'GOTA'],
      ['folha', 'FOLHA'],
    ],
  },
  {
    nivel: 0,
    enigma: 'SEGURO O NAVIO NO LUGAR.',
    certas: [
      ['ancora', 'ÂNCORA'],
      ['corda', 'CORDA'],
      ['corrente', 'CORRENTE'],
    ],
    erradas: [
      ['tomate', 'TOMATE'],
      ['nuvem', 'NUVEM'],
      ['folha', 'FOLHA'],
      ['ave', 'AVE'],
      ['estrela', 'ESTRELA'],
      ['sol', 'SOL'],
    ],
  },
  {
    nivel: 0,
    enigma: 'CAIO DO CÉU.',
    certas: [
      ['gota', 'CHUVA'],
      ['raio', 'RAIO'],
    ],
    erradas: [
      ['barril', 'BARRIL'],
      ['ancora', 'ÂNCORA'],
      ['caixote', 'CAIXOTE'],
      ['cavalo', 'CAVALO'],
      ['elefante', 'ELEFANTE'],
      ['templo', 'TEMPLO'],
    ],
  },
  // nível 1: uma que quase serve
  {
    nivel: 1,
    enigma: 'VOO SEM ASAS.',
    certas: [
      ['flecha', 'FLECHA'],
      ['lanca', 'LANÇA'],
      ['nuvem', 'NUVEM'],
      ['folha', 'FOLHA'],
    ],
    quase: [['ave', 'AVE']],
    erradas: [
      ['cavalo', 'CAVALO'],
      ['ancora', 'ÂNCORA'],
      ['barril', 'BARRIL'],
      ['templo', 'TEMPLO'],
      ['torre', 'TORRE'],
    ],
  },
  {
    nivel: 1,
    enigma: 'PROTEJO SEM ATACAR.',
    certas: [
      ['escudo', 'ESCUDO'],
      ['muro', 'MURO'],
      ['toldo', 'TOLDO'],
    ],
    quase: [['gladio', 'GLÁDIO']],
    erradas: [
      ['flecha', 'FLECHA'],
      ['lanca', 'LANÇA'],
      ['tridente', 'TRIDENTE'],
      ['explosao', 'EXPLOSÃO'],
      ['raio', 'RAIO'],
    ],
  },
  {
    nivel: 1,
    enigma: 'MOSTRO O CAMINHO.',
    certas: [
      ['mapa', 'MAPA'],
      ['estrela', 'ESTRELA'],
      ['lanterna', 'LANTERNA'],
    ],
    // a carroça ANDA no caminho, mas não mostra para onde (a placa e o olho davam para defender: saíram)
    quase: [['carroca', 'CARROÇA']],
    erradas: [
      ['muro', 'MURO'],
      ['corrente', 'CORRENTE'],
      ['barril', 'BARRIL'],
      ['tomate', 'TOMATE'],
      ['moeda', 'MOEDA'],
      ['saco', 'SACO'],
    ],
  },
  {
    nivel: 1,
    enigma: 'MARCO A HORA.',
    certas: [
      ['relogio', 'RELÓGIO'],
      ['sol', 'SOL'],
      ['sino', 'SINO'],
    ],
    quase: [['balanca', 'BALANÇA']],
    erradas: [
      ['tomate', 'TOMATE'],
      ['saco', 'SACO'],
      ['cavalo', 'CAVALO'],
      ['ancora', 'ÂNCORA'],
      ['chave', 'CHAVE'],
    ],
  },
  {
    nivel: 1,
    enigma: 'FAÇO BARULHO SEM BOCA.',
    certas: [
      ['sino', 'SINO'],
      ['tambor', 'TAMBOR'],
      ['explosao', 'EXPLOSÃO'],
      ['raio', 'TROVÃO'],
    ],
    // a ave canta COM o bico (o cavalo saiu: o casco faz barulho sem boca; a folha farfalha)
    quase: [['ave', 'AVE']],
    erradas: [
      ['mapa', 'MAPA'],
      ['quadro', 'QUADRO'],
      ['lua', 'LUA'],
      ['estrela', 'ESTRELA'],
    ],
  },
  // nível 2: de lado, com várias que quase servem
  {
    nivel: 2,
    enigma: 'ANDO SEM TER PERNAS.',
    certas: [
      ['navio', 'NAVIO'],
      ['nuvem', 'NUVEM'],
      ['relogio', 'RELÓGIO'],
      ['carroca', 'CARROÇA'],
    ],
    quase: [
      ['cavalo', 'CAVALO'],
      ['elefante', 'ELEFANTE'],
      ['pessoas', 'GENTE'],
    ],
    // a pedra saiu: pedra rola ladeira abaixo
    erradas: [
      ['quadro', 'QUADRO'],
      ['muro', 'MURO'],
      ['templo', 'TEMPLO'],
      ['torre', 'TORRE'],
    ],
  },
  {
    nivel: 2,
    enigma: 'COMO SEM BOCA. A ÁGUA ME MATA.',
    certas: [
      ['fogo', 'FOGO'],
      ['brasa', 'BRASA'],
      ['vela', 'VELA'],
      ['lanterna', 'LANTERNA'],
    ],
    quase: [
      ['sol', 'SOL'],
      ['cavalo', 'CAVALO'],
      ['raio', 'RAIO'],
    ],
    erradas: [
      ['gota', 'GOTA'],
      ['folha', 'FOLHA'],
      ['ancora', 'ÂNCORA'],
      ['pedra', 'PEDRA'],
    ],
  },
  {
    nivel: 2,
    enigma: 'TENHO DENTES, MAS NÃO MORDO.',
    certas: [
      ['engrenagem', 'RODA'],
      ['chave', 'CHAVE'],
      ['tridente', 'TRIDENTE'],
    ],
    // o cavalo tem dentes e morde (o elefante saiu: ele não morde, dava para defender)
    quase: [['cavalo', 'CAVALO']],
    erradas: [
      ['moeda', 'MOEDA'],
      ['nuvem', 'NUVEM'],
      ['gota', 'GOTA'],
      ['sino', 'SINO'],
      ['vela', 'VELA'],
    ],
  },
];

/** Desenhos que não estão nos ícones comuns (a tela desenha estes). */
export const ICONES_PROPRIOS = ['funda', 'saco', 'barril', 'fogo', 'brasa', 'lanca', 'gladio', 'flecha', 'ave'];
/** Desenhos que podem ser lidos como outra coisa: só estes levam o nome escrito na carta. */
export const COM_NOME = new Set(['olho', 'engrenagem', 'gota', 'brasa', 'fogo', 'lanterna', 'toldo', 'corda', 'nuvem', 'funda', 'carroca', 'explosao', 'pessoas', 'gladio', 'balanca', 'raio', 'saco', 'barril', 'lanca', 'flecha', 'ave', 'mapa', 'caixote', 'elefante']);

export const NUM_PORTAS = 6;
export const VELA = 100;
/** Quanto a vela queima por segundo na primeira porta; cada porta queima bem mais depressa. */
export const QUEIMA = 3.5;
export const QUEIMA_A_MAIS = 0.5;
/**
 * O que a primeira errada derrete. A segunda errada na mesma porta apaga a vela de vez (tocar em tudo
 * não passa); assim até nas portas 5-6 uma errada só ainda deixa vela para terminar, se não demorar.
 */
export const ERRO = 20;
/** Erradas que apagam a vela numa porta. */
export const ERRADAS_APAGAM = 2;
export const ABRINDO = 1.3; // segundos da porta abrindo

export const queimaDa = (porta: number) => QUEIMA + porta * QUEIMA_A_MAIS;
/** O nível de cada porta: 1-2 diretas, 3-4 com uma quase, 5-6 de lado. */
export const nivelDa = (porta: number): 0 | 1 | 2 => (porta < 2 ? 0 : porta < 4 ? 1 : 2);
/** Cadeados e cartas de cada nível. */
export const FORMA: Record<0 | 1 | 2, { cadeados: number; cartas: number }> = {
  0: { cadeados: 2, cartas: 6 },
  1: { cadeados: 3, cartas: 6 },
  2: { cadeados: 4, cartas: 8 },
};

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

/** Uma porta do enigma: os cadeados do nível (do monte de certas), as que quase servem e o resto de erradas, tudo embaralhado. */
export function montarPorta(e: Enigma, rnd: () => number): Porta {
  const forma = FORMA[e.nivel];
  const n = Math.min(e.certas.length, forma.cadeados);
  const certas = embaralhar(e.certas, rnd)
    .slice(0, n)
    .map(([icone, nome]) => ({ icone, nome, certa: true }));
  const quase = (e.quase ?? []).slice(0, forma.cartas - n);
  const erradas = [...quase, ...embaralhar(e.erradas, rnd)].slice(0, forma.cartas - n).map(([icone, nome]) => ({ icone, nome, certa: false }));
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
  /** cartas erradas nesta porta */
  erros: number;
  fim: 'ganhou' | 'perdeu' | null;
  /**
   * por que apagou: 'duas' (duas erradas), 'misto' (uma errada derreteu o que a vela ainda tinha)
   * ou 'vela' (queimou até o fim sem errar)
   */
  causa: 'duas' | 'misto' | 'vela' | null;
}

export function novoJogo(semente = Math.random() * 1e9): Jogo {
  const rnd = sorteio(semente);
  // duas portas de cada nível, sorteadas do monte daquele nível
  const enigmas = ([0, 1, 2] as const).flatMap((nv) =>
    embaralhar(
      ENIGMAS.map((e, i) => (e.nivel === nv ? i : -1)).filter((i) => i >= 0),
      rnd,
    ).slice(0, 2),
  );
  return {
    t: 0,
    enigmas,
    portas: enigmas.map((i) => montarPorta(ENIGMAS[i]!, rnd)),
    porta: 0,
    vela: VELA,
    viradas: [],
    abrindo: 0,
    avisos: [],
    erros: 0,
    fim: null,
    causa: null,
  };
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
    j.erros = j0.erros + 1;
    j.vela = j.erros >= ERRADAS_APAGAM ? 0 : Math.max(0, j.vela - ERRO);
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
  return {
    ...j,
    fim: 'perdeu',
    causa: j.erros >= 2 ? 'duas' : j.erros === 1 ? 'misto' : 'vela',
    avisos: [...j.avisos, { tipo: 'apagou', t: j.t }],
  };
}

/** Depois de apagar: a mesma porta, trancada de novo, com vela nova e as cartas embaralhadas de novo. */
export function tentarDeNovo(j: Jogo, semente = Math.random() * 1e9): Jogo {
  const rnd = sorteio(semente);
  const portas = j.portas.map((p, i) => (i === j.porta ? montarPorta(ENIGMAS[j.enigmas[i]!]!, rnd) : p));
  return {
    ...j,
    t: 0,
    portas,
    vela: VELA,
    viradas: [],
    abrindo: 0,
    avisos: [],
    erros: 0,
    fim: null,
    causa: null,
  };
}

export function passo(j0: Jogo, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = {
    ...j0,
    t: j0.t + dt,
    avisos: j0.avisos.filter((a) => j0.t - a.t < 2),
  };
  if (j.abrindo > 0) {
    j.abrindo -= dt;
    if (j.abrindo <= 0) {
      j.abrindo = 0;
      if (j.porta + 1 >= j.portas.length) j.fim = 'ganhou';
      else {
        j.porta++;
        j.viradas = [];
        j.erros = 0;
      }
    }
    return j;
  }
  j.vela = Math.max(0, j.vela - queimaDa(j.porta) * dt);
  return apagou(j);
}
