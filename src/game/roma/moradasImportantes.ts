/**
 * ONDE MORA CADA UM (08/12/2026, pedido do Lucas): no mapa grande de Roma aparece só a CABEÇA de
 * cada personagem importante, na porta da casa ou do trabalho dele. Assim dá para achar o cantinho
 * da Lívia na Biblioteca, a barbearia do Cosme, o quarto de cada gladiador...
 *
 * `x` e `y` estão no mapa NOVO (o final): é o quadradinho da rua bem na frente da porta do prédio
 * (`predio` é o id dele em `ro.predios`). O teste confere que o ponto continua na porta.
 */

/** Qual desenho de cabeça usar (o mesmo do retrato da pessoa). */
export type CabecaDe =
  | 'livia'
  | 'povo'
  | 'cobrador'
  | 'fio'
  | 'cozinheiro'
  | 'feirante'
  | 'zelador'
  | 'sibila'
  | 'lumen'
  | 'brutus'
  | 'cassius'
  | 'octavius'
  | 'helios';

export interface Morada {
  /** O nome (para quem não enxerga a tela: aria-label). */
  nome: string;
  quem: CabecaDe;
  /** O prédio onde mora ou trabalha. */
  predio: string;
  x: number;
  y: number;
}

export const MORADAS_IMPORTANTES: Morada[] = [
  // na Baixada (a Casa do Relojoeiro era a "casa da Lívia"; a Lívia mora na Biblioteca, lá embaixo)
  { nome: 'Dona Calpúrnia', quem: 'feirante', predio: 'casa-calpurnia', x: 202, y: 92 },
  { nome: 'Cosme, o barbeiro', quem: 'povo', predio: 'barbeiro', x: 208, y: 92 },
  { nome: 'O Cobrador', quem: 'cobrador', predio: 'cofre', x: 217, y: 92 },
  { nome: 'Fio', quem: 'fio', predio: 'oficina-fio', x: 228, y: 92 },
  { nome: 'Marcelo, o taverneiro', quem: 'cozinheiro', predio: 'taverna', x: 225, y: 80 },
  { nome: 'Dona Rufina, a lavadeira', quem: 'feirante', predio: 'lavanderia', x: 200, y: 80 },
  // no Campo de Marte: a Lívia mora num cantinho dentro da Biblioteca (cantinhoDaLivia.ts)
  { nome: 'Lívia', quem: 'livia', predio: 'biblioteca', x: 90, y: 90 },
  // no Fórum
  { nome: 'Ápio, o zelador da Cúria', quem: 'zelador', predio: 'senado', x: 139, y: 118 },
  // no Palatino
  { nome: 'A Sibila', quem: 'sibila', predio: 'casa-sibila', x: 156, y: 167 },
  // no Observatório
  { nome: 'Lumen', quem: 'lumen', predio: 'casa-lumen', x: 260, y: 18 },
  // no Ludus
  { nome: 'Brutus', quem: 'brutus', predio: 'sala-brutus', x: 291, y: 192 },
  { nome: 'Cassius', quem: 'cassius', predio: 'quarto-cassius', x: 271, y: 148 },
  { nome: 'Octavius', quem: 'octavius', predio: 'quarto-octavius', x: 271, y: 159 },
  { nome: 'Helios', quem: 'helios', predio: 'quarto-helios', x: 271, y: 170 },
];
