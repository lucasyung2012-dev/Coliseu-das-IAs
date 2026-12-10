import type { CoisaRoma, TipoMovel } from './romaNova';
import { ESTANTE_DO_CANTINHO } from './livrosDaLivia';

/**
 * O CANTINHO DA LÍVIA NA BIBLIOTECA (10/12/2026, a correção aprovada pelo Lucas). A HISTORIA.md diz que a Lívia
 * é órfã e foi criada DENTRO da Grande Biblioteca (foi lá que o Mestre Cass ensinou ela a ler, com 5 anos). Então
 * ela mora lá, num cantinho só dela, e não numa casa grande da Baixada (essa virou a Casa do Relojoeiro, da Dona
 * Calpúrnia e dos netos: plantaCasaRelojoeiro.ts).
 *
 * O cantinho fica no lado direito do salão, entre duas fileiras de estantes e as colunas (o lugar onde antes
 * havia duas mesas de leitura): a cama encostada na parede, o retrato da Lívia pequena pendurado do lado, o baú
 * dela (com a caixinha trancada), a escrivaninha de copiar e uma estante de verdade, com os livros dela. Na
 * coluna da entrada, as marcas de altura riscadas a faca, ano depois de ano.
 *
 * Tudo contado do canto de dentro da Biblioteca (o mesmo jeito do DENTRO_CAMPO). As falas são RASCUNHO para o
 * Lucas reescrever.
 */

/** O prédio onde a Lívia mora (o id em ro.predios). */
export const PREDIO_DA_LIVIA = 'biblioteca';

/** O canto dela, contado do canto de dentro da Biblioteca: [dx0, dy0, dx1, dy1] (inclusive). */
export const CANTO_DA_LIVIA: [number, number, number, number] = [12, 5, 15, 11];

/** Os móveis do cantinho (a parede da direita é a da Biblioteca: o que fica na última coluna encosta nela). */
export const MOVEIS_DO_CANTINHO: [number, number, TipoMovel][] = [
  [13, 5, 'bau-livia'],
  [15, 5, 'cama'],
  [15, 6, 'retrato-livia'],
  [15, 7, 'escrivaninha'],
  [14, 7, 'cadeira'],
  [15, 9, 'estante'],
  [15, 10, 'caixote-livros'],
];

/** As coisas do cantinho (para olhar, abrir e os pontos da história), com (x0, y0) o canto de dentro da Biblioteca. */
export function coisasDoCantinho(x0: number, y0: number): CoisaRoma[] {
  const em = (dx: number, dy: number) => ({ andar: 'rua' as const, x: x0 + dx, y: y0 + dy });
  const narra = (texto: string) => [{ quem: 'narrador' as const, texto }];
  const RECOLHIDO = 'A estante da Lívia: pequena, mas cheia até o alto. Na lombada de um dos livros, um carimbo vermelho: RECOLHIDO.';
  return [
    // a estante de verdade, com o livro do carimbo (a pista do esconderijo da Casa do Relojoeiro)
    {
      id: 'estante-livia', ...em(15, 9), falas: narra(RECOLHIDO),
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
      id: 'bau-da-livia', ...em(13, 5), falas: narra('O baú da Lívia.'),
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
      id: 'escrivaninha-da-livia', ...em(15, 7), falas: narra('A escrivaninha da Lívia, cheia de manchas de tinta.'),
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
    { id: 'retrato-livia', ...em(15, 6), falas: narra('O retrato da Lívia pequena, pendurado do lado da cama, com um livro maior que ela no colo.'), historia: 'retrato' },
    // as marcas de altura, riscadas na coluna da entrada do cantinho
    { id: 'marcas-livia', ...em(12, 7), falas: narra('Na coluna do cantinho, riscadas a faca, as alturas de uma menina, ano depois de ano. A primeira marca é bem baixinha, com um 5 do lado. As marcas param na altura do seu ombro.') },
    // o bilhete PARA QUEM VIER: em cima da cama, só de tarde (quando a Lívia sai com os cestos de pão)
    { id: 'historia-bilhete-quem-vier', ...em(15, 5), falas: narra('Um bilhete dobrado em cima da cama da Lívia.'), historia: 'bilhete-quem-vier', objetoNoChao: 'bilhete-para-quem-vier', hora: 'tarde' },
  ];
}
