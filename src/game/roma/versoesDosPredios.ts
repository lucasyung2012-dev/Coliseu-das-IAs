import { BIBLIOTECA } from './plantaBiblioteca';
import { comPlantas, type Comodo, type MovelDaPlanta, type Planta } from './plantas';
import type { Roma } from './romaNova';
import type { VersaoBiblioteca, VersoesRoma } from './versoes';

/**
 * AS VERSÕES DOS PRÉDIOS (23/12/2026; os nomes e qual vale agora: versoes.ts). Cada versão é a mesma planta com o que
 * muda trocado, e entra na cidade com os MESMOS ids de sala: a porta da rua, as escadas, o minimapa e o caderno
 * continuam iguais. A "obra" é a Biblioteca de sempre (plantaBiblioteca.ts, sem mexer em nada).
 */

const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5e4a38', cor2: '#3a2c20' };
const TABUA_NOVA = { tipo: 'tabuas' as const, cor: '#d4b488', cor2: '#b08a5c' };

/** Uma fileira de móveis iguais, de `x0` a `x1`, de 2 em 2. */
const fileira = (x0: number, x1: number, y: number, tipo: MovelDaPlanta[2]): MovelDaPlanta[] => {
  const l: MovelDaPlanta[] = [];
  for (let x = x0; x <= x1; x += 2) l.push([x, y, tipo, 'sul']);
  return l;
};

/**
 * A ALA LESTE no lugar da ala queimada (o mesmo retângulo): antes do fogo, as estantes cheias até o teto; depois da
 * reforma, as estantes novas do Aulo. As portas (em cima, embaixo e a do salão, do lado esquerdo) ficam livres.
 */
function alaLeste(nome: string, estante: MovelDaPlanta[2], piso: Comodo['piso'], parede: Pick<Comodo, 'parede' | 'paredeEstilo'>): Comodo {
  const alvo = BIBLIOTECA.andares[0]!.comodos[3]!;
  return {
    nome,
    r: alvo.r,
    piso,
    moveis: [
      [37, 13, 'castical'], [48, 13, 'castical'],
      ...fileira(39, 47, 16, estante),
      ...fileira(39, 47, 19, estante),
      [44, 22, 'mesa-leitura'], [45, 21, 'cadeira', 'sul'], [44, 23, 'cadeira', 'norte'], [48, 22, 'escada-biblioteca'],
      ...fileira(39, 47, 24, estante),
      ...fileira(39, 47, 28, estante),
      [37, 31, 'vaso-papiro'], [48, 31, 'castical'],
    ],
    ...parede,
  };
}

/** Os textos de olhar da Biblioteca de sempre que só valem na obra (o fogo, o Aulo, o guardião que foi embora). */
const SO_NA_OBRA = new Set([3, 4, 5, 8, 9, 10, 12]);
/** E os que ainda não existiam antes do fogo (a lista dos livros perdidos no incêndio). */
const SO_DEPOIS_DO_FOGO = new Set([...SO_NA_OBRA, 6]);

/** O térreo da Biblioteca com a ala leste e o depósito trocados (os outros andares ficam como estão). */
function terreoCom(ala: Comodo, deposito: string, janelas: MovelDaPlanta[]): Planta['andares'] {
  const t = BIBLIOTECA.andares[0]!;
  return [
    {
      ...t,
      comodos: t.comodos.map((c, i) => (i === 3 ? ala : i === 10 ? { ...c, nome: deposito } : i === 1 ? { ...c, moveis: [...(c.moveis ?? []), ...janelas] } : c)),
    },
    ...BIBLIOTECA.andares.slice(1),
  ];
}

/** A Biblioteca na noite do Ato 1, antes do fogo: a ala leste cheia e as janelas do salão abertas para a noite. */
export const BIBLIOTECA_ANTES: Planta = {
  ...BIBLIOTECA,
  andares: terreoCom(alaLeste('ala leste', 'estante-alta', TABUA_ESCURA, { parede: '#d8ccb4', paredeEstilo: 'reboco' }), 'depósito', [[23, 13, 'janela-arco']]),
  estantes: (BIBLIOTECA.estantes ?? []).filter((e) => !(e.andar === 0 && e.x === 43 && e.y === 24)),
  olhar: [
    ...(BIBLIOTECA.olhar ?? []),
    // RASCUNHO (o Lucas reescreve): a ala leste antes do fogo
    { andar: 0, x: 44, y: 22, texto: 'A ala leste, cheia até o teto. Em cada estante, uma plaquinha com o nome de quem doou os livros. Algumas plaquinhas são só um desenho: quem doou ainda não sabia escrever.' },
  ],
};

/** A Biblioteca do fim: consertada, a ala nova no lugar da queimada, janelas abertas e muita luz. */
export const BIBLIOTECA_REABERTA: Planta = {
  ...BIBLIOTECA,
  andares: terreoCom(alaLeste('ala nova', 'estante-nova', TABUA_NOVA, { parede: '#ece4d0', paredeEstilo: 'marmore' }), 'depósito', [[23, 13, 'janela-arco'], [26, 13, 'janela-arco']]),
  olhar: [
    ...(BIBLIOTECA.olhar ?? []),
    // RASCUNHO (o Lucas reescreve): a ala nova, depois da reforma
    { andar: 0, x: 44, y: 22, texto: 'A ala nova, no lugar da ala queimada. As estantes ainda cheiram a madeira cortada. Numa delas, uma plaquinha: FEITA PELO AULO, COM A AJUDA DE TODO MUNDO.' },
  ],
};

const PLANTA_DA_VERSAO: Record<VersaoBiblioteca, Planta> = { antes: BIBLIOTECA_ANTES, obra: BIBLIOTECA, reaberta: BIBLIOTECA_REABERTA };

/** A fala da cúpula, de fora, na Biblioteca pronta (a de sempre fala da faixa REABRE EM BREVE). RASCUNHO. */
const CUPULA_REABERTA = 'A Biblioteca, com a cúpula azul que se vê de longe. A faixa REABRE EM BREVE sumiu: agora a porta fica aberta o dia inteiro.';

const ehDaBiblioteca = (andar: string) => andar === 'sala:casa-biblioteca' || andar.startsWith('sala:casa-biblioteca-');
/** As coisas que a planta monta sozinha (o que olhar, os móveis de abrir, o tabuleiro) e as escadas dela. */
const daPlanta = (id: string) => id.startsWith('planta-biblioteca-') || id.startsWith('guardado-biblioteca-') || id.startsWith('jogo-biblioteca-');

/** A Biblioteca na versão pedida (a mesma cidade, só a Biblioteca trocada). */
export function comBiblioteca(ro: Roma, versao: VersaoBiblioteca): Roma {
  if (versao === 'obra') return ro;
  const pl = PLANTA_DA_VERSAO[versao];
  const base: Roma = {
    ...ro,
    coisas: ro.coisas.filter((c) => !(ehDaBiblioteca(c.andar) && daPlanta(c.id))),
    passagens: ro.passagens.filter((g) => !g.id.startsWith('escada-biblioteca-')),
    descansos: ro.descansos.filter((d) => !(d.id.startsWith('sentar-biblioteca-') || d.id.startsWith('cama-biblioteca-'))),
  };
  const novo = comPlantas(base, { biblioteca: pl });
  // os textos que não valem nesta versão saem (os ids dos outros não mudam: o caderno continua certo)
  const tirar = versao === 'antes' ? SO_DEPOIS_DO_FOGO : SO_NA_OBRA;
  const coisas = novo.coisas
    .filter((c) => !tirar.has(Number(c.id.startsWith('planta-biblioteca-') ? c.id.slice('planta-biblioteca-'.length) : NaN)))
    .map((c) => (versao === 'reaberta' && c.id === 'cupula-biblioteca' ? { ...c, falas: [{ quem: 'narrador' as const, texto: CUPULA_REABERTA }] } : c));
  return {
    ...novo,
    coisas,
    // por fora: sem as marcas do fogo, a faixa e o andaime (torres3d.ts e desenhoRoma.ts)
    predios: versao === 'reaberta' ? novo.predios.map((p) => (p.id === 'biblioteca' ? { ...p, reaberta: true } : p)) : novo.predios,
  };
}

/** A cidade com cada prédio na versão pedida (sem nada pedido, a de sempre). */
export function comVersoes(ro: Roma, v: VersoesRoma | undefined): Roma {
  return v?.biblioteca ? comBiblioteca(ro, v.biblioteca) : ro;
}
