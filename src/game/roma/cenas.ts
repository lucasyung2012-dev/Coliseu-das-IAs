import type { Fala } from '@/game/historia/roteiro';
import { deAntes } from './blocos';
import { CENA_LUDUS } from './ludus';
import type { Heroi } from './romaNova';
import { avisarMudancaRoma } from '@/game/dadosRoma';

/**
 * AS CENAS DA CIDADE (04/12/2026, pedido do Lucas): na primeira vez que você chega num bairro grande,
 * o jogo para, a câmera passeia até o lugar principal dele, aparece o nome e umas falas curtas, e depois
 * volta para você. Cada cena aparece uma vez só (guardado no aparelho, numa chave própria, fora do save)
 * e dá para PASSAR a qualquer hora.
 * (10/12/2026) Todos os bairros têm a sua cena, com duas ou três falas ligadas à história, e uma fala a
 * mais do gladiador quando o lugar é dele (a Biblioteca do Cassius, Óstia do Octavius, o Observatório do
 * Helios). Os bairros vistos aparecem no caderno do explorador.
 * Todas as falas são RASCUNHO para o Lucas reescrever.
 */
export interface CenaCidade {
  id: string;
  nome: string;
  /** Onde ela começa: chegar a menos de `raio` quadradinhos deste ponto (na rua ou no telhado). */
  perto: [number, number];
  raio: number;
  /** Para onde a câmera vai. */
  foco: [number, number];
  falas: Fala[];
  /** Lá embaixo (os esgotos): só começa andando lá. */
  andar?: 'baixo';
  /** Uma fala a mais do gladiador, quando o lugar é parte da história dele. */
  doHeroi?: Partial<Record<Heroi, string>>;
}

const n = (texto: string): Fala => ({ quem: 'narrador', texto });

/** (as posições abaixo são do mapa de antes; deAntes leva para o mapa novo) */
const CENAS_ANTES: CenaCidade[] = [
  {
    id: 'subura',
    nome: 'A BAIXADA',
    perto: [140, 34],
    raio: 9,
    foco: [140, 30],
    falas: [
      n('Ruas tortas, varais de lado a lado e gente demais para pouco chão. Aqui todo mundo sabe de tudo, e ninguém viu nada.'),
      n('Os guardas do Censor quase não descem até aqui. Quem precisa sumir em Roma, some na Baixada.'),
    ],
  },
  {
    id: 'coliseu',
    nome: 'O COLISEU',
    perto: [176, 72],
    raio: 10,
    foco: [176, 70],
    falas: [
      n('Dá para ouvir a plateia mesmo com ele vazio. Foi aqui que tudo começou.'),
      n('É aqui que a Lei da Resposta Única apaga quem pensa diferente, na frente de todo mundo. E é aqui que você vai ter que lutar.'),
    ],
    doHeroi: { cassius: 'Tanta gente cabe aí dentro. Um dia, quero que eles escutem em vez de só gritar.', octavius: 'Plano A: vencer. Plano B: vencer com estilo. Plano C eu conto depois.', helios: 'As estrelas já sabiam deste lugar antes de mim.' },
  },
  {
    id: 'campo-marte',
    nome: 'O CAMPO DE MARTE',
    perto: [44, 48],
    raio: 10,
    foco: [47, 42],
    falas: [
      n('Grama, templos e a cúpula azul da Biblioteca, ainda com a marca do fogo.'),
      n('O Censor mandou queimar os livros "errados". Muitos sumiram antes do fogo chegar. Ninguém sabe para onde.'),
    ],
    doHeroi: { cassius: 'A minha Biblioteca. Eu conheço cada prateleira de olho fechado. Ainda dói ver a cúpula assim.' },
  },
  {
    id: 'observatorio',
    nome: 'O MONTE DO OBSERVATÓRIO',
    perto: [104, 18],
    raio: 9,
    foco: [104, 14],
    falas: [
      n('Lá de cima, o Helios diz que dá para ler o céu como um livro.'),
      n('A escada sobe em zigue-zague até a cúpula. De noite, a luneta aponta para três pontinhos que ninguém mais olha.'),
    ],
    doHeroi: { helios: 'O meu Observatório. Foi lá de cima que eu vi a queda do Censor escrita nas estrelas.' },
  },
  {
    id: 'aqueduto',
    nome: 'O AQUEDUTO',
    perto: [178, 14],
    raio: 9,
    foco: [184, 9],
    falas: [
      n('A água de Roma corre lá no alto, em cima dos arcos, sem parar nunca.'),
      n('Os velhos dizem que um engenheiro subiu nos arcos para consertar um cano e nunca mais desceu.'),
    ],
  },
  {
    id: 'palatino',
    nome: 'O PALATINO',
    perto: [110, 98],
    raio: 9,
    foco: [110, 94],
    falas: [
      n('Os palácios dos ricos. Até as estátuas parecem olhar de cima.'),
      n('No alto do morro fica o Templo de Apolo, onde mora a Sibila. Dizem que ela é cega e enxerga mais que todo mundo.'),
    ],
    doHeroi: { helios: 'A Sibila mora ali. Ela fala por enigmas, mas eu entendo quase todos.' },
  },
  {
    id: 'termas',
    nome: 'AS TERMAS',
    perto: [104, 124],
    raio: 10,
    foco: [106, 131],
    falas: [
      n('As Termas. Vapor, água morna e gente falando baixo. Aqui, ninguém guarda segredo por muito tempo.'),
      n('Tem um muro de recados lá dentro. Cada dia aparece um boato diferente. Quem lê todo dia começa a entender.'),
    ],
  },
  {
    id: 'tibre',
    nome: 'A ILHA DO TIBRE',
    perto: [22, 92],
    raio: 10,
    foco: [22, 96],
    falas: [
      n('O rio corta Roma pelo oeste, e a ilha parece um barco de pedra parado no meio dele.'),
      n('O barqueiro leva qualquer um pelo rio, de parada em parada. Só não leva quem tem pressa.'),
    ],
  },
  {
    id: 'via-apia',
    nome: 'A VIA ÁPIA',
    perto: [174, 128],
    raio: 9,
    foco: [176, 130],
    falas: [
      n('A estrada que sai de Roma para o sul, com os túmulos na beira e as catacumbas embaixo.'),
      n('De noite, os Copistas descem para as catacumbas e copiam os livros proibidos à mão. O sinal deles é uma pena de carvão.'),
    ],
    doHeroi: { cassius: 'Livro escondido não é livro perdido. A Lívia sempre diz isso.' },
  },
  {
    id: 'esgotos',
    nome: 'OS ESGOTOS',
    perto: [100, 62],
    raio: 8,
    foco: [100, 64],
    andar: 'baixo',
    falas: [
      n('Embaixo de Roma tem outra Roma: túneis, água escura e marcas de giz de quem passou antes.'),
      n('Setas, nomes e, de vez em quando, três estrelas. Alguém usa estes túneis para andar sem ser visto.'),
    ],
  },
];

/** Os bairros que já nasceram no mapa novo (medidos no mapa novo, sem levar). */
const CENAS_NOVAS: CenaCidade[] = [
  {
    id: 'margem-velha',
    nome: 'A MARGEM VELHA',
    perto: [18, 132],
    raio: 9,
    foco: [16, 128],
    falas: [
      n('Do outro lado do rio, a Roma mais velha de todas: casas baixas, redes secando e cheiro de pão de forno de lenha.'),
      n('Aqui as pessoas ainda contam histórias de antes da Lei. Baixinho, mas contam.'),
    ],
  },
  {
    id: 'ostia',
    nome: 'ÓSTIA',
    perto: [22, 188],
    raio: 9,
    foco: [20, 194],
    falas: [
      n('Óstia, o porto de Roma: o molhe, os armazéns, o cais cheio de barcos e o farol lá na pedra, no meio do mar.'),
      n('Foi daqui que a frota recebeu a ordem de afundar o navio dos refugiados. A ordem não foi cumprida.'),
    ],
    doHeroi: { octavius: 'A minha frota. Eu sei o nome de cada barco amarrado aí. E de um que não está mais aqui: o Esperança.' },
  },
  {
    id: 'maquinas',
    nome: 'O BAIRRO DAS MÁQUINAS',
    perto: [18, 78],
    raio: 8,
    foco: [18, 74],
    falas: [
      n('Fumaça, engrenagens e martelo o dia inteiro. Tudo que anda sozinho em Roma nasceu aqui.'),
      n('No Pátio das Sucatas, as máquinas velhas esperam para virar outra coisa. Algumas parecem esperar outra coisa mesmo.'),
    ],
  },
  {
    id: 'tabulario',
    nome: 'O TABULÁRIO DA LEI',
    perto: [17, 54],
    raio: 8,
    foco: [17, 50],
    falas: [
      n('O Tabulário: onde a Lei é guardada, escrita em bronze, e onde ficam os nomes de todas as IAs apagadas.'),
      n('"Para cada pergunta existe uma resposta. A minha." A frase do Censor está na porta, em letra do tamanho de uma pessoa.'),
    ],
  },
  {
    id: 'pesqueiro',
    nome: 'O PESQUEIRO',
    perto: [38, 38],
    raio: 7,
    foco: [38, 34],
    falas: [
      n('Uma curva quieta do rio, com varas de pescar encostadas e um banco de madeira. Aqui ninguém pergunta nada a ninguém.'),
    ],
  },
  {
    id: 'panteao',
    nome: 'O PANTEÃO',
    perto: [99, 60],
    raio: 8,
    foco: [99, 54],
    falas: [
      n('O Panteão: uma cúpula enorme com um furo redondo no meio do teto, aberto para o céu.'),
      n('Lá dentro tem um pedestal vazio. Ninguém lembra que estátua ficava ali, mas era pequena, do tamanho de uma criança.'),
    ],
  },
  {
    id: 'rua-dos-livros',
    nome: 'A RUA DOS LIVROS',
    perto: [150, 72],
    raio: 8,
    foco: [150, 68],
    falas: [
      n('Encadernador, loja de máscaras, a casa dos atores e os Livros Salvos: tudo o que sobrou da Biblioteca veio parar nesta rua.'),
      n('Cada livro que saiu do fogo tem uma história. Alguns ainda não foram abertos.'),
    ],
    doHeroi: { cassius: 'Livros salvos. Eu reconheço algumas lombadas daqui. Eles esperaram por mim.' },
  },
  {
    id: 'mirante',
    nome: 'O MIRANTE',
    perto: [232, 34],
    raio: 7,
    foco: [232, 28],
    falas: [
      n('Daqui de cima dá para ver Roma inteira: o rio em S, o Coliseu, os telhados e, bem longe, o mar.'),
      n('Dizem que quem olha a cidade lá do alto entende como ela é ligada. E acha caminhos que de baixo ninguém vê.'),
    ],
  },
];

export const CENAS_CIDADE: CenaCidade[] = [
  ...CENAS_ANTES.map((c) => ({ ...c, perto: deAntes(...c.perto), foco: deAntes(...c.foco) })),
  ...CENAS_NOVAS,
  CENA_LUDUS,
];

/** A cena que começa aqui (ainda não vista), ou nada. */
export function cenaAqui(x: number, y: number, andar: string, vistas: readonly string[]): CenaCidade | null {
  const embaixo = andar === 'baixo';
  if (andar !== 'rua' && andar !== 'telhado' && !embaixo) return null;
  return CENAS_CIDADE.find((c) => !vistas.includes(c.id) && (c.andar === 'baixo') === embaixo && Math.hypot(x - c.perto[0], y - c.perto[1]) < c.raio) ?? null;
}

/** As falas da cena para este gladiador (a dele vem por último, quando o lugar é parte da história dele). */
export function falasDaCena(c: CenaCidade, heroi: Heroi): Fala[] {
  const dele = c.doHeroi?.[heroi];
  return dele ? [...c.falas, { quem: heroi, texto: dele }] : c.falas;
}

/** As cenas já vistas (no aparelho, fora do save: o save de ninguém muda). */
export const CHAVE_CENAS = 'coliseu.roma-nova.cenas';
export function lerCenas(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_CENAS) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
export function guardarCenas(v: string[]) {
  try {
    localStorage.setItem(CHAVE_CENAS, JSON.stringify(v));
    avisarMudancaRoma();
  } catch {
    /* sem guardar: tudo bem */
  }
}
