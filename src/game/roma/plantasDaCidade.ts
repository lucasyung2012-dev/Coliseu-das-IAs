import type { Planta } from './plantas';

/**
 * AS PLANTAS DE CADA PRÉDIO (o teste, 07/12/2026): primeiro duas, para o Lucas ver o jeito antes de fazer
 * todas. Uma casa (a da Lívia) e um prédio de andares com recepção (a Hospedaria dos Lutadores).
 * As falas são RASCUNHO para o Lucas reescrever.
 */

const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#8a6440', cor2: '#5e4226' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#e0c8a0' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };

export const PLANTAS: Record<string, Planta> = {
  // A CASA DA LÍVIA: a sala da família (onde se entra), a cozinha, o quarto dela e o cantinho de estudar
  'casa-livia': {
    porta: 4,
    andares: [
      {
        nome: 'casa',
        w: 14,
        h: 11,
        comodos: [
          {
            nome: 'sala',
            r: [1, 6, 8, 9],
            piso: MOSAICO,
            moveis: [[2, 7, 'mesa-familia'], [1, 9, 'cesto-brinquedos'], [8, 9, 'vaso-grande'], [7, 8, 'banco']],
          },
          {
            nome: 'cozinha',
            r: [10, 6, 12, 9],
            piso: LADRILHO,
            moveis: [[12, 6, 'fogao'], [10, 6, 'panelas-penduradas'], [12, 8, 'tanque-agua'], [12, 9, 'cesto-legumes'], [10, 9, 'mesa']],
          },
          {
            nome: 'quarto da Lívia',
            r: [1, 2, 5, 4],
            piso: TABUA,
            moveis: [[1, 2, 'cama'], [3, 2, 'retrato-livia'], [1, 4, 'bau-livia'], [5, 2, 'estante']],
          },
          {
            nome: 'cantinho de estudar',
            r: [7, 2, 12, 4],
            piso: TABUA_ESCURA,
            moveis: [[9, 2, 'escrivaninha'], [12, 2, 'estante'], [12, 4, 'pilha-rolos'], [10, 2, 'lamparina-pendurada']],
          },
        ],
      },
    ],
    camas: [{ andar: 0, x: 1, y: 2 }],
    sentar: [{ andar: 0, x: 7, y: 8 }],
    olhar: [
      { andar: 0, x: 3, y: 8, texto: 'A mesa da família, com quatro pratos. Só três estão usados. O quarto prato fica sempre limpo, esperando alguém.' },
      { andar: 0, x: 11, y: 7, texto: 'Uma panela de lentilhas no fogo, ainda morna. Do lado, um bilhete: COMA ANTES DE ESFRIAR. E LEIA O CAPÍTULO DOIS.' },
      { andar: 0, x: 3, y: 3, texto: 'O retrato da Lívia pequena, com um livro maior que ela no colo. Alguém escreveu embaixo: A PROFESSORA.' },
      { andar: 0, x: 9, y: 3, texto: 'A escrivaninha cheia de tabuinhas de cera: lições para crianças, com letras grandes. Numa delas, uma pergunta só: POR QUÊ?' },
      { andar: 0, x: 2, y: 4, texto: 'Embaixo da cama, encostada na parede, uma tabuinha escondida com três estrelas riscadas e um nome apagado.', escondida: true },
    ],
  },

  // A HOSPEDARIA DOS LUTADORES: embaixo a recepção, o salão de comer e a cozinha; a escada sobe para os
  // quartos (cada hóspede deixou o seu jeito no quarto) e, lá em cima, o terraço das roupas
  hospedaria: {
    porta: 8,
    escadas: [{ x: 8, y: 2, de: 0, ate: 1 }, { x: 10, y: 2, de: 1, ate: 2 }],
    andares: [
      {
        nome: 'térreo',
        w: 16,
        h: 12,
        comodos: [
          {
            nome: 'recepção',
            r: [6, 7, 10, 10],
            piso: MOSAICO,
            moveis: [[6, 7, 'balcao'], [7, 7, 'livro-hospedes'], [10, 7, 'chaves-quartos'], [10, 10, 'malas-viajantes']],
          },
          {
            nome: 'salão de comer',
            r: [1, 2, 4, 10],
            piso: TABUA_ESCURA,
            moveis: [[1, 3, 'mesa-comprida'], [1, 4, 'banco-comprido'], [1, 7, 'mesa-comprida'], [1, 8, 'banco-comprido'], [4, 2, 'lareira-taverna'], [4, 10, 'barris-taverna']],
          },
          {
            nome: 'cozinha',
            r: [12, 2, 14, 10],
            piso: LADRILHO,
            moveis: [[14, 2, 'caldeirao'], [12, 2, 'fogao'], [14, 5, 'pilha-lenha'], [14, 8, 'anforas-vinho'], [12, 10, 'sacos-farinha']],
          },
          {
            nome: 'pé da escada',
            r: [6, 2, 10, 5],
            piso: PEDRA,
            moveis: [[6, 2, 'vaso-grande'], [10, 5, 'bau-viajante']],
          },
        ],
      },
      {
        nome: 'os quartos',
        w: 16,
        h: 12,
        comodos: [
          { nome: 'corredor', r: [6, 2, 10, 10], piso: TABUA, moveis: [[6, 10, 'vaso-grande']] },
          { nome: 'quarto do gaulês', r: [1, 2, 4, 5], piso: TABUA_ESCURA, moveis: [[1, 2, 'cama-hospedaria'], [4, 2, 'escudos-parede'], [1, 5, 'bau-viajante']] },
          { nome: 'quarto da trácia', r: [1, 7, 4, 10], piso: TERRA, moveis: [[1, 7, 'cama-hospedaria'], [4, 7, 'suporte-lancas'], [1, 10, 'bacia-barbeiro']] },
          { nome: 'quarto do velho', r: [12, 2, 14, 5], piso: TABUA, moveis: [[14, 2, 'cama-hospedaria'], [12, 2, 'estante'], [14, 5, 'pilha-rolos']] },
          { nome: 'quarto vazio', r: [12, 7, 14, 10], piso: PEDRA, moveis: [[14, 7, 'cama-hospedaria'], [14, 10, 'bau-remendado']] },
        ],
        semPorta: [[1, 2], [3, 4]],
      },
      {
        nome: 'o terraço',
        w: 16,
        h: 12,
        comodos: [
          { nome: 'terraço', r: [3, 2, 12, 10], piso: PEDRA, moveis: [[3, 4, 'varal-dentro'], [12, 4, 'varal-dentro'], [3, 9, 'vasos-mudas'], [12, 9, 'pilha-toalhas']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 14, y: 7 }],
    sentar: [{ andar: 0, x: 1, y: 4 }],
    olhar: [
      { andar: 0, x: 7, y: 8, texto: 'O livro dos hóspedes. Lutadores de tudo quanto é canto. Uma página tem só uma marca de mão, grande.' },
      { andar: 0, x: 2, y: 5, texto: 'O salão de comer. Na mesa comprida, cada lugar tem um nome riscado na madeira. Alguns foram riscados por cima, de novo, com uma cruz.' },
      { andar: 0, x: 13, y: 3, texto: 'O caldeirão da sopa da hospedaria: tem de tudo e ninguém pergunta o quê. Lutador come duas vezes.' },
      { andar: 1, x: 2, y: 3, texto: 'O quarto do gaulês. Os escudos na parede têm marcas de muitas lutas. Num deles, pintado por dentro, o desenho de uma casa com chaminé.' },
      { andar: 1, x: 2, y: 8, texto: 'O quarto da trácia. As lanças estão em ordem, da menor para a maior. Debaixo do travesseiro, uma carta que ela nunca mandou.' },
      { andar: 1, x: 13, y: 3, texto: 'O quarto do velho lutador, cheio de rolos. Ele escreve o nome de cada um que conheceu na arena, para ninguém ser esquecido.' },
      { andar: 1, x: 13, y: 8, texto: 'O quarto vazio. A cama está feita há muito tempo. O dono da hospedaria diz que é de alguém que vai voltar. Dá para deitar e descansar.' },
      { andar: 2, x: 7, y: 6, texto: 'Do terraço da hospedaria se vê o Coliseu inteiro, pertinho. De noite, dizem, dá para ouvir a areia da arena chiando no vento.' },
      { andar: 2, x: 11, y: 9, texto: 'Atrás das toalhas, alguém riscou na parede uma contagem: dias, muitos dias. A última marca é uma estrela.', escondida: true },
    ],
  },
};
