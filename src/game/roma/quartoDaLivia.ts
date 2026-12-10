import type { CoisaRoma } from './romaNova';
import type { MovelDaPlanta } from './plantas';
import { ESTANTE_DO_CANTINHO } from './livrosDaLivia';

/**
 * O QUARTO DA LÍVIA NA BIBLIOTECA (10/12/2026). A HISTORIA.md diz que a Lívia é órfã e foi criada DENTRO da Grande
 * Biblioteca (foi lá que o Mestre Cass ensinou ela a ler, com 5 anos). Primeiro ela ganhou um cantinho no salão da
 * Biblioteca desenhada na rua; depois (o Lucas: "a gente tem que fazer a biblioteca também") a Biblioteca virou um
 * prédio de entrar, grande por dentro (plantaBiblioteca.ts), e o cantinho virou um QUARTO de verdade, no fundo,
 * do lado do posto vazio do Mestre Cass.
 *
 * O quarto: a cama encostada na parede, o retrato da Lívia pequena pendurado do lado, o baú dela no pé da cama
 * (com a caixinha trancada), a escrivaninha de copiar, uma estante de verdade com os livros dela e a mesinha
 * onde ela ensina as crianças. No batente da porta, as marcas de altura riscadas a faca, ano depois de ano.
 *
 * Os ids das coisas (estante-livia, bau-da-livia, escrivaninha-da-livia, retrato-livia, marcas-livia e
 * historia-bilhete-quem-vier) NÃO mudaram: o que já está guardado continua valendo. Tudo contado na sala do
 * térreo da Biblioteca. As falas são RASCUNHO para o Lucas reescrever.
 */

/** O prédio onde a Lívia mora (o id em ro.predios) e a sala do térreo dele (a planta: plantaBiblioteca.ts). */
export const PREDIO_DA_LIVIA = 'biblioteca';
export const SALA_DA_LIVIA = `casa-${PREDIO_DA_LIVIA}`;
/** O andar (o térreo da Biblioteca). */
export const ANDAR_DA_LIVIA = `sala:${SALA_DA_LIVIA}` as const;

/** O quarto dela, na sala do térreo da Biblioteca: [x0, y0, x1, y1] (inclusive). */
export const QUARTO_DA_LIVIA: [number, number, number, number] = [1, 1, 9, 7];

/** Os móveis do quarto (na planta: o canto de cima à esquerda de cada um, e a frente quando não é a da parede). */
export const MOVEIS_DO_QUARTO: MovelDaPlanta[] = [
  [1, 1, 'cama'],
  [2, 1, 'retrato-livia'],
  [1, 3, 'bau-livia', 'leste'],
  [7, 1, 'escrivaninha'],
  [9, 1, 'castical'],
  [7, 2, 'cadeira', 'norte'],
  [9, 3, 'estante', 'oeste'],
  // a mesinha de ensinar as crianças, no meio, com o banquinho e o tapete
  [4, 4, 'mesa'],
  [4, 5, 'banco', 'norte'],
  [3, 4, 'tapete'],
];

/** Por onde a Lívia anda no quarto (de manhã e de noite; de tarde ela sai com os cestos de pão). */
export const ROTA_DA_LIVIA: [number, number][] = [
  [2, 6],
  [8, 6],
];

/** As coisas do quarto (para olhar, abrir e os pontos da história). */
export function coisasDoQuarto(): CoisaRoma[] {
  const em = (x: number, y: number) => ({ andar: ANDAR_DA_LIVIA, x, y });
  const narra = (texto: string) => [{ quem: 'narrador' as const, texto }];
  const RECOLHIDO = 'A estante da Lívia: pequena, mas cheia até o alto. Na lombada de um dos livros, um carimbo vermelho: RECOLHIDO.';
  return [
    // a estante de verdade, com o livro do carimbo (a pista do esconderijo da Casa do Relojoeiro)
    {
      id: 'estante-livia', ...em(9, 3), falas: narra(RECOLHIDO),
      guardado: {
        titulo: 'A estante da Lívia', tipo: 'estante', bilhete: RECOLHIDO,
        partes: [
          { nome: 'em cima', livros: ESTANTE_DO_CANTINHO[0], itens: [{ nome: 'Ampulheta', icone: 'relogio', texto: 'Uma ampulheta de areia. A Lívia vira ela quando começa a copiar: uma ampulheta, uma página.' }] },
          { nome: 'no meio', livros: ESTANTE_DO_CANTINHO[1], itens: [{ nome: 'Rolo da história', icone: 'pagina', texto: 'A HISTÓRIA DE ROMA, VOLUME 3. Cheio de anotações na margem: ISSO NÃO FOI BEM ASSIM.' }] },
          { nome: 'embaixo', livros: ESTANTE_DO_CANTINHO[2], itens: [{ nome: 'Caderno de lições', icone: 'quadro', texto: 'As tabuinhas das primeiras aulas que o Mestre Cass deu para ela. Na primeira, numa letra bem torta: EU QUERO SABER TUDO.' }] },
        ],
      },
    },
    // o baú no pé da cama (a caixinha trancada, a Minerva e as cartas que ela não abre)
    {
      id: 'bau-da-livia', ...em(1, 3), falas: narra('O baú da Lívia.'),
      guardado: {
        titulo: 'O baú da Lívia', tipo: 'bau',
        partes: [
          { nome: 'em cima', itens: [{ nome: 'Cobertor', icone: 'capa', texto: 'Um cobertor de lã, dobrado em quatro. A Biblioteca é grande e de noite entra vento pelo buraco da cúpula.' }, { nome: 'Boneca', icone: 'boneco', texto: 'Uma boneca de pano sem um olho. O nome dela está bordado no pé: MINERVA.', objeto: 'minerva' }] },
          {
            nome: 'no fundo',
            itens: [
              { nome: 'Caixinha', icone: 'presente', texto: 'Uma caixinha trancada. A chave não está aqui.', objeto: 'caixinha-trancada' },
              { nome: 'Moeda velha', icone: 'moeda', texto: 'Uma moeda de um imperador que ninguém lembra mais.' },
              { nome: 'Cartas', icone: 'pagina', texto: 'Um maço de cartas amarradas com barbante. Todas do mesmo remetente. Nenhuma foi aberta.', objeto: 'cartas-fechadas' },
            ],
          },
        ],
      },
    },
    // a escrivaninha de copiar (as cópias para a escola do Mestre Lino saem daqui)
    {
      id: 'escrivaninha-da-livia', ...em(8, 1), falas: narra('A escrivaninha da Lívia, cheia de manchas de tinta.'),
      guardado: {
        titulo: 'A escrivaninha da Lívia', tipo: 'gaveteiro',
        partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Fita azul', icone: 'etiqueta', texto: 'Uma fita azul de cabelo, bem gasta. Hoje ela prende o cabelo com o estilete de bronze, mas não joga a fita fora.' }, { nome: 'Pente', icone: 'mao', texto: 'Um pente de osso com um dente quebrado.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Cópias novas', icone: 'livro', texto: 'Cópias do Livro das Mil Perguntas, feitas à mão por ela, com a tinta ainda cheirando. Vão sair escondidas dentro de cestos de pão.', objeto: 'copia-dos-porques' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Tabuinhas', icone: 'quadro', texto: 'Tabuinhas de cera com letras grandes, para ensinar as crianças a ler. Numa delas, uma pergunta só: POR QUÊ?' }] },
        ],
      },
    },
    // o retrato da Lívia pequena (o Mestre Cass desenhou), pendurado do lado da cama
    { id: 'retrato-livia', ...em(2, 1), falas: narra('O retrato da Lívia pequena, pendurado do lado da cama, com um livro maior que ela no colo.'), historia: 'retrato' },
    // as marcas de altura, riscadas no batente da porta do quarto
    { id: 'marcas-livia', ...em(7, 7), falas: narra('No batente da porta do quarto, riscadas a faca, as alturas de uma menina, ano depois de ano. A primeira marca é bem baixinha, com um 5 do lado. As marcas param na altura do seu ombro.') },
    // o bilhete PARA QUEM VIER: em cima da cama, só de tarde (quando a Lívia sai com os cestos de pão)
    { id: 'historia-bilhete-quem-vier', ...em(1, 2), falas: narra('Um bilhete dobrado em cima da cama da Lívia.'), historia: 'bilhete-quem-vier', objetoNoChao: 'bilhete-para-quem-vier', hora: 'tarde' },
  ];
}
