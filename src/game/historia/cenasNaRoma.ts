import type { Andar } from '../roma/romaNova';
import type { VersoesRoma } from '../roma/versoes';
import type { Visual } from '@/ui/pixel/gente';

/**
 * AS CENAS DA HISTÓRIA DENTRO DA ROMA 3D (23/12/2026, o Lucas: "Eu quero pegar o que a gente fez na história e botar
 * na Roma 3D"). Um mundo só: a cena de explorar (as mesmas coisas, as mesmas pessoas, as mesmas falas e os mesmos
 * pontos obrigatórios do mapa 2D, mundos.ts) acontece no lugar de verdade da cidade.
 *
 * Esta tabela diz, para cada cena (pelo id dela no roteiro), onde ela acontece na Roma 3D: a sala, de que versão o
 * prédio está (versoes.ts), onde o herói começa, onde fica cada coisa e cada pessoa (pelo id do ponto) e qual é a
 * saída. Cena que não está aqui continua no mapa 2D de sempre (MundoAberto). Cena nova é só mais uma linha.
 *
 * Os ids das cenas e a ordem delas não mudam (o save guarda a posição da cena na lista): só a tela troca.
 * Arquivo leve de propósito (a tela da História usa sem baixar a cidade).
 */
export interface LugarDaCena {
  /** As salas por onde dá para andar nesta cena (a primeira é onde ela começa). Fora delas, não vai. */
  salas: Andar[];
  /**
   * (23/12/2026) Cena na rua ou no túnel de baixo (o Fórum): os retângulos [x0, y0, x1, y1] (com as pontas) por onde dá
   * para andar. Fora deles, não vai (o porquê é o `porque.rua`).
   */
  limites?: [number, number, number, number][];
  /** Onde o herói começa (quadradinho da sala) e para onde ele olha. */
  inicio: [number, number];
  olhando?: 'cima' | 'baixo' | 'esq' | 'dir';
  /** As versões dos prédios nesta cena (a Biblioteca antes do fogo, reaberta...). */
  versoes?: VersoesRoma;
  /** Onde fica cada ponto da cena (o id do ponto no mapa 2D) e, se é gente, por onde anda. */
  pontos: Record<string, [number, number]>;
  rotas?: Record<string, [number, number][]>;
  /** A gente da cena que não tem retrato próprio desenhado em pé: o desenho do povo. */
  visuais?: Record<string, Visual>;
  /** Uma coisa da cena (do mapa 2D) que na 3D é uma pessoa em pé (com o retrato de quem fala). */
  emPe?: Record<string, { quem: string; nome: string; visual?: Visual }>;
  /** A saída que se usa andando (a escada das catacumbas): a passagem da cidade. Sem isso, é o botão de seguir. */
  saida?: { passagem: string };
  /** FORAGIDO (Atos 1 e 2): sozinho, preso no prédio, sem a cidade, sem mapa e sem a mochila. */
  foragido?: boolean;
  /** Sempre de noite (o relógio fica parado). Sem isso, de dia (o relógio também fica parado). */
  noite?: boolean;
  /** Os porquês de não sair (aparecem como fala do narrador). RASCUNHO. */
  porque: { rua: string; outras: string };
}

export const CENAS_NA_ROMA: Record<string, LugarDaCena> = {
  // ATO 1, a primeira cena do jogo: a Biblioteca à noite, antes do fogo. O Cassius procura a Lívia e desce pela
  // escada do porão (a das catacumbas). Mapa 2D: MUNDOS['biblioteca-noite'].
  'c1-estantes': {
    salas: ['sala:casa-biblioteca'],
    inicio: [6, 30],
    olhando: 'cima',
    versoes: { biblioteca: 'antes' },
    pontos: { estante: [14, 25], mesa: [28, 24], janela: [23, 13], livia: [31, 29] },
    rotas: {
      livia: [
        [31, 29],
        [18, 29],
        [18, 26],
        [31, 26],
      ],
    },
    saida: { passagem: 'escada-biblioteca-0-2' },
    foragido: true,
    noite: true,
    porque: {
      // RASCUNHO
      rua: 'Lá fora, a Lei procura você. Sair pela porta da frente agora é entregar a Biblioteca.',
      // RASCUNHO
      outras: 'Lá em cima está escuro e vazio. A Lívia está aqui embaixo, em algum lugar.',
    },
  },
  // O FIM: a Biblioteca reaberta, de dia, com todo mundo. Sai pelo botão FECHAR O LIVRO.
  // Mapa 2D: MAPAS['biblioteca-reaberta'] (os pontos da cena f-biblioteca).
  'f-biblioteca': {
    salas: ['sala:casa-biblioteca'],
    inicio: [24, 33],
    olhando: 'cima',
    versoes: { biblioteca: 'reaberta' },
    pontos: { brutus: [17, 22], fio: [31, 22], censor: [30, 20], livia: [19, 29], 'chave-cassius': [47, 30] },
    rotas: {
      livia: [
        [19, 29],
        [30, 29],
        [30, 30],
        [19, 30],
      ],
      brutus: [
        [17, 22],
        [17, 25],
      ],
    },
    // no mapa 2D o velho de olho azul é um ponto da mesa; aqui ele fica em pé, colando as páginas
    emPe: { censor: { quem: 'censor', nome: 'O velho de olho azul' } },
    porque: {
      // RASCUNHO
      rua: 'Ainda não. Tem gente esperando você aqui dentro.',
      // RASCUNHO
      outras: 'Hoje a festa é aqui embaixo, no salão.',
    },
  },
  // ---------------------------------------------------------------- AS CENAS DO CASSIUS (23/12/2026)
  // ATO 4, as Catacumbas: os túneis dos Copistas (a sala das catacumbas, debaixo da Via Ápia). Mapa 2D:
  // MAPAS['catacumbas-tuneis']. A ronda é o rato de engrenagem (RONDAS em mundos.ts). A saída (TÚNEL DOS SINAIS) é a
  // descida do canto de baixo, para o Ossário.
  'c4-tuneis': {
    salas: ['sala:catacumbas'],
    inicio: [12, 9],
    olhando: 'cima',
    pontos: { parede: [15, 3], ossos: [2, 7], copista: [4, 10], 'olho-pintado': [9, 3], 'ronda-rato': [7, 7] },
    rotas: {
      'ronda-rato': [
        [7, 7],
        [15, 7],
      ],
    },
    saida: { passagem: 'descida-ossario' },
    noite: true,
    porque: {
      // RASCUNHO
      rua: 'Voltar agora? Não. A Lívia está em algum lugar destes túneis.',
      // RASCUNHO
      outras: 'Por aí, não. A Lívia foi para o fundo dos túneis. Siga os sinais dos Copistas.',
    },
  },
  // O Ossário (sala nova, catacumbasFundas.ts), seguindo os rastros da Lívia. Mapa 2D: MAPAS['catacumbas-ossario'].
  // A saída (NINHO DOS RATOS) é o túnel do canto, para a câmara do Rato-Rei (a luta continua na tela do chefão).
  'c4-ossario': {
    salas: ['sala:catacumbas-ossario'],
    inicio: [3, 10],
    olhando: 'cima',
    pontos: { pegadas: [7, 5], bilhete: [10, 9], ninho: [18, 8], 'pista-c4-ossario': [6, 3], 'ronda-rato': [3, 6] },
    rotas: {
      'ronda-rato': [
        [3, 6],
        [15, 6],
      ],
    },
    saida: { passagem: 'tunel-ninho' },
    noite: true,
    porque: {
      // RASCUNHO
      rua: 'Voltar agora? Não. As pegadas da Lívia vão para o fundo.',
      // RASCUNHO
      outras: 'Voltar agora? Não. As pegadas da Lívia vão para o fundo.',
    },
  },
  // O Arquivo Proibido: o fundo da sala das catacumbas (os gaveteiros e a máquina violeta, igual à cena dos atos).
  // Mapa 2D: MAPAS['catacumbas-arquivo']. Duas rondas: a patrulha e o coveiro mecânico. Sai pelo botão.
  'c4-gavetas': {
    salas: ['sala:catacumbas'],
    inicio: [20, 11],
    olhando: 'cima',
    pontos: { 'gaveta-eco': [19, 3], 'gaveta-polux': [22, 9], maquina: [21, 3], 'ronda-patrulha': [18, 8], 'ronda-coveiro': [22, 5] },
    rotas: {
      'ronda-patrulha': [
        [18, 8],
        [22, 8],
      ],
      'ronda-coveiro': [
        [22, 5],
        [18, 5],
      ],
    },
    noite: true,
    porque: {
      // RASCUNHO
      rua: 'Agora não. A Lívia quer mostrar o Arquivo.',
      // RASCUNHO
      outras: 'Agora não. A Lívia quer mostrar o Arquivo.',
    },
  },
  // O Fórum, ao meio-dia, antes da leitura (na rua: só a praça do Fórum). Mapa 2D: MAPAS['forum']. Sai pelo botão.
  'c5-povo': {
    salas: ['rua'],
    limites: [[119, 118, 170, 138]],
    inicio: [122, 128],
    olhando: 'dir',
    pontos: { vendedora: [140, 133], 'guarda-cansado': [150, 124], estatua: [145, 128], 'pista-c5-povo': [133, 127] },
    rotas: {
      'guarda-cansado': [
        [150, 124],
        [150, 130],
        [155, 127],
      ],
    },
    // no mapa 2D a vendedora é um ponto da barraca; aqui ela fica em pé, do lado das frutas
    emPe: { vendedora: { quem: 'feirante', nome: 'Uma vendedora' } },
    porque: {
      // RASCUNHO
      rua: 'Agora não. A leitura é aqui no Fórum, ao meio-dia. O povo está chegando.',
      // RASCUNHO
      outras: 'Agora não. A leitura é aqui no Fórum, ao meio-dia. O povo está chegando.',
    },
  },
  // ATO 5, a primeira noite dos Grandes Jogos: o túnel dos gladiadores (sala nova, catacumbasFundas.ts), entre o túnel
  // que vem do Ludus e a arena. Mapa 2D: MAPAS['coliseu-tunel']. A saída (PORTÃO DA ARENA) é a grade do fim.
  'c6-nomes': {
    salas: ['sala:tunel-gladiadores'],
    inicio: [2, 4],
    olhando: 'dir',
    pontos: { parede: [4, 3], armadura: [12, 3], portao: [19, 3] },
    saida: { passagem: 'tunel-arena' },
    noite: true,
    porque: {
      // RASCUNHO
      rua: 'Para trás, não. A arena espera do outro lado do portão.',
      // RASCUNHO
      outras: 'Para trás, não. A arena espera do outro lado do portão.',
    },
  },
};

/** O lugar da cena na Roma 3D (ou nada: a cena continua no mapa 2D). */
export const lugarNaRoma = (cenaId: string | undefined): LugarDaCena | undefined => (cenaId ? CENAS_NA_ROMA[cenaId] : undefined);

/**
 * ANDAR POR ROMA (21/12/2026, o Lucas: "eu sou foragido" e "tá de noite na biblioteca"): só depois do Encontro no
 * Ludus (`juntos`), e nunca no meio de uma cena que já acontece dentro da Roma 3D (o herói já está lá; e a do
 * foragido é presa no prédio, de noite).
 */
export const podeAndarPorRoma = (juntos: boolean, cenaId: string | undefined): boolean => juntos && !lugarNaRoma(cenaId);
