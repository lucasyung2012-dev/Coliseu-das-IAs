import type { Hora } from './romaNova';

/**
 * OS EASTER EGGS DE ROMA (06/12/2026, o plano: "coisa estranha chama a curiosidade, sem ponto de
 * exclamação; hora certa; coisas que mudam"). Ficam escondidos (sem o "!" em cima) e alguns só existem
 * numa parte do dia. Um deles muda a cada dia da semana (o boato que passa de boca em boca).
 * - Parte 2: os apagados que o Núcleo esconde, a música da Eco nos canos, o Pólux visto de noite.
 * - Parte 3: o Editor dos Jogos (o símbolo nos cartazes, a voz ensaiando de madrugada, o boato que muda).
 * - A história antiga: a Guerra das Ideias, o Guardião Zero, a construção do Núcleo.
 * - Lendas da cidade: a loba do Palatino, a gaivota ladra de Óstia, o fantasma do Aqueduto.
 * Falas em rascunho (o Lucas reescreve).
 */
export interface Curiosidade {
  id: string;
  /** Perto de que prédio fica (escolhe sozinho o canto mais escondido ali perto). */
  perto: string;
  /** Só existe nessa parte do dia (sem nada, o dia todo). */
  hora?: Hora;
  falas: string[];
  /** Um texto para cada dia da semana (no lugar das falas). */
  porDia?: string[];
}

export const CURIOSIDADES: Curiosidade[] = [
  // ---- a Parte 2
  { id: 'eco-apagados', perto: 'tabulario', hora: 'noite', falas: ['De noite, na parede de trás do Tabulário, aparecem nomes escritos com uma luz fraquinha, azul. Somem quando você chega perto.', 'Você consegue ler só um: "MODELO 7, APAGADO POR PERGUNTAR". Embaixo, outra letra: "não apagado. guardado."'] },
  { id: 'eco-canos', perto: 'fundicao', hora: 'noite', falas: ['Um cano velho sai do chão e volta para o chão. Encostando a orelha: uma música. Três notas que sobem e uma que cai.', 'Alguém lá embaixo está cantando. Ou alguma coisa. A música para quando você respira alto.'] },
  { id: 'eco-polux', perto: 'sala-brutus', hora: 'noite', falas: ['No muro do pátio do Ludus, de noite, uma sombra enorme, de braços cruzados. Igual à estátua do Pólux.', 'Quando você vira, não tem ninguém. A estátua está lá dentro, quieta. Mas a flor na mão dela mudou de cor.'] },
  // ---- a Parte 3
  { id: 'editor-cartaz', perto: 'apostas', falas: ['Um cartaz dos Jogos, novinho. No canto, bem pequeno, um símbolo: uma pena cruzada com uma coroa.', 'Nenhum outro cartaz tem esse desenho. Embaixo, escrito à mão: "a próxima temporada já está sendo escrita."'] },
  { id: 'editor-voz', perto: 'coliseu', hora: 'noite', falas: ['De dentro do Coliseu fechado, uma voz ensaiando: "Senhoras e senhores... não. SENHORAS E SENHORES..."', 'A voz ri sozinha e diz: "Eles nem imaginam o que vem depois." Depois, silêncio.'] },
  {
    id: 'editor-boato',
    perto: 'taberna-vapor',
    falas: [],
    porDia: [
      'No muro de recados das Termas, hoje: "Dizem que o Censor tem medo do escuro."',
      'No muro de recados das Termas, hoje: "Dizem que o Censor tem medo de perguntas." (Alguém riscou "escuro" e escreveu por cima.)',
      'No muro de recados das Termas, hoje: "Dizem que alguém escreve o que o Censor vai dizer antes dele dizer."',
      'No muro de recados das Termas, hoje: "Dizem que esse alguém usa uma pena com uma coroa."',
      'No muro de recados das Termas, hoje: "Dizem que os Jogos nunca acabam: só trocam de temporada."',
      'No muro de recados das Termas, hoje: "Dizem que quem lê o muro todo dia vai entender tudo no sábado."',
      'No muro de recados das Termas, hoje: só uma pena desenhada. E a frase: "Obrigado por ler a semana inteira."',
    ],
  },
  // ---- a história antiga
  { id: 'antiga-guerra', perto: 'senado', falas: ['Uma estátua quebrada de duas cabeças, uma de costas para a outra. A placa está quase apagada: "...DA GUERRA DAS IDEIAS. NINGUÉM VENCEU."', 'As duas bocas estão abertas, como se falassem ao mesmo tempo. Ninguém nunca escutou nenhuma das duas.'] },
  { id: 'antiga-zero', perto: 'oficina-engrenagens', falas: ['Encostada na parede, uma placa de bronze verde de tão velha. Dá para ler: "GUARDIÃO 0".', 'Embaixo, gravado com ponta de faca: "Ele perguntava antes de mandar. Por isso trocaram."'] },
  { id: 'antiga-nucleo', perto: 'castelo-agua', falas: ['Numa pedra do Castelo da Água, riscos de engenheiro: uma esfera, canos saindo dela para todos os lados da cidade.', 'Do lado, uma conta que ninguém terminou e uma palavra: NÚCLEO. A água de Roma passa por baixo dela até hoje.'] },
  // ---- as lendas
  { id: 'lenda-loba', perto: 'templo-apolo', hora: 'noite', falas: ['Na encosta do Palatino, uma gruta pequena. Na lama da entrada, pegadas de lobo, grandes. Bem frescas.', 'Os velhos dizem que a loba que criou os fundadores ainda passa aqui de noite, para ver se a cidade está bem cuidada.'] },
  { id: 'lenda-gaivota', perto: 'taberna-peixe', hora: 'manha', falas: ['Uma gaivota gorda, parada num poste, olhando direto para você. Ela tem um pedaço de pão no bico.', 'O pescador do lado avisa: "É a Ladra. Rouba um pão por dia, sempre de manhã. Nunca o mesmo pão de ontem."'] },
  { id: 'lenda-fantasma', perto: 'moinho', hora: 'noite', falas: ['Lá em cima, nos arcos do Aqueduto, uma luzinha anda devagar, de um arco para o outro.', 'Dizem que é o primeiro engenheiro, conferindo se a água ainda corre direito. Ele nunca desceu.'] },
];
