import type { Hora } from './romaNova';
import { CURIOSIDADES_BAIRROS_VIVOS } from './curiosidadesBairrosVivos';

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
  /** Lá no alto: só alcança pulando. */
  alto?: boolean;
}

export const CURIOSIDADES: Curiosidade[] = [
  // ---- a beira do rio e do mar (14/12/2026): o Pesqueiro, a Margem Velha e Óstia
  { id: 'pesqueiro-gaivota', perto: 'pesq-lino', falas: ['No beiral da cabana do Lino, uma gaivota velha, de olho em você. Na pata, um anelzinho de bronze.', 'No anel, gravado bem pequeno: "ÓSTIA". Ela veio do mar até aqui, rio acima. O Lino jura que ela vem toda manhã conferir se ele pescou alguma coisa.'] },
  { id: 'pesqueiro-fumaca', perto: 'pesq-defumadouro', hora: 'noite', falas: ['De noite, a fumaça do defumadouro sai pela fresta do telhado e sobe torta, desenhando no escuro.', 'Por um instante, ela parece um ponto de interrogação. Depois o vento leva. A Cássia diz que a fumaça também tem as perguntas dela.'] },
  { id: 'moinho-meia-noite', perto: 'mv-moinho', hora: 'noite', falas: ['De noite, a roda do moinho range de um jeito diferente. Contando as voltas, uma delas sai mais devagar, como quem pensa.', 'O Ceto diz que é o rio respirando. Num dos raios da roda, alguém entalhou bem fundo: "o rio não para de perguntar".'] },
  { id: 'prisca-batente', perto: 'mv-avo-prisca', falas: ['No batente da porta da Avó Prisca, riscos de altura, um em cima do outro, com nomes. São quatro gerações.', 'O risco mais baixo é tão velho que a madeira cresceu por cima. Do lado, um ano escrito: muito antes da Lei. E um nome: Prisca, três anos.'] },
  { id: 'armazem-caixa', perto: 'ost-armazem', falas: ['Escondido num canto do armazém, atrás de uma pilha de redes velhas: um caixote de madeira sem o selo do porto.', 'Na tampa, no lugar do selo, três estrelas pequenas riscadas com prego. O caixote está vazio. Alguém já levou o que tinha dentro.'] },
  { id: 'mergulhador-pegadas', perto: 'ost-mergulhadores', hora: 'manha', falas: ['De manhã cedo, pegadas molhadas saem da porta dos mergulhadores e vão até a água. Nenhuma volta.', 'Uma hora depois, o Delfo aparece na areia, pingando, com uma moeda grega na mão. Ele voltou nadando pelo outro lado do molhe.'] },
  // ---- a Parte 2
  { id: 'eco-apagados', perto: 'deposito-registros', hora: 'noite', falas: ['De noite, na parede de trás do Tabulário, aparecem nomes escritos com uma luz fraquinha, azul. Somem quando você chega perto.', 'Você consegue ler só um: "MODELO 7, APAGADO POR PERGUNTAR". Embaixo, outra letra: "não apagado. guardado."'] },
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
  // ---- lá no alto (só pulando)
  { id: 'alto-ninho', perto: 'viveiro', alto: true, falas: ['Pulando, dá para ver dentro de um ninho no galho: três ovinhos e uma tampinha de bronze brilhante.', 'Na tampinha, gravado bem pequeno: três estrelas. Até os passarinhos guardam o segredo.'] },
  { id: 'alto-toldo', perto: 'almofadas', alto: true, falas: ['Em cima do toldo, onde ninguém olha: uma moeda velha, de antes da Lei. De um lado, um rosto que ninguém conhece.', 'Do outro lado da moeda, em vez de uma coroa, um ponto de interrogação.'] },
  { id: 'alto-coluna', perto: 'basilica', alto: true, falas: ['Lá no alto da coluna, onde só se vê pulando: uma frase riscada na pedra.', '"QUEM PULA VÊ MAIS LONGE." E embaixo, menor: "quem pergunta também."'] },
  { id: 'alto-pipa', perto: 'taverna', alto: true, falas: ['Presa no varal, lá em cima, uma pipa de papel. Pulando, dá para ler o que está escrito nela.', '"Para quem achar: eu também queria voar. Assinado, uma criança da Baixada."'] },
  // ---- as lendas
  { id: 'lenda-loba', perto: 'templo-apolo', hora: 'noite', falas: ['Na encosta do Palatino, uma gruta pequena. Na lama da entrada, pegadas de lobo, grandes. Bem frescas.', 'Os velhos dizem que a loba que criou os fundadores ainda passa aqui de noite, para ver se a cidade está bem cuidada.'] },
  { id: 'lenda-gaivota', perto: 'taberna-peixe', hora: 'manha', falas: ['Uma gaivota gorda, parada num poste, olhando direto para você. Ela tem um pedaço de pão no bico.', 'O pescador do lado avisa: "É a Ladra. Rouba um pão por dia, sempre de manhã. Nunca o mesmo pão de ontem."'] },
  { id: 'lenda-fantasma', perto: 'moinho', hora: 'noite', falas: ['Lá em cima, nos arcos do Aqueduto, uma luzinha anda devagar, de um arco para o outro.', 'Dizem que é o primeiro engenheiro, conferindo se a água ainda corre direito. Ele nunca desceu.'] },

  // ---- (10/12/2026) mais easter eggs: o pulo, a noite, a manhã, a história antiga e as lendas
  // lá no alto (só pulando)
  { id: 'alto-pombo', perto: 'pombal', alto: true, falas: ['Pulando, dá para ver em cima do pombal: um pombo com um bilhetinho enrolado na pata.', 'No bilhete, uma pena desenhada a carvão e a frase: "A pena voa mais longe que a Lei." O pombo sai voando antes de você ler de novo.'] },
  { id: 'alto-pedestal', perto: 'panteao', alto: true, falas: ['Pulando na frente do Panteão, dá para ver em cima do muro: a marca de dois pezinhos pequenos na poeira.', 'E, do lado, um círculo perfeito, como se alguém tivesse deixado uma bola ali por muito tempo. Do tamanho certo para o pedestal vazio lá de dentro.'] },
  { id: 'alto-mastro', perto: 'estaleiro', alto: true, falas: ['No alto de um mastro do estaleiro, uma bandeirinha velha da frota de Óstia. Pulando, dá para ler o nome bordado nela.', '"ESPERANÇA." Alguém riscou o brasão do Censor por cima, com carvão. A bandeira está virada para o mar.'] },
  { id: 'alto-cabaca', perto: 'oficina-canos', alto: true, falas: ['Pulando, dá para ver uma cabacinha amarrada lá em cima de um cano, pingando devagar.', 'Alguém pega um pouquinho de água do Aqueduto escondido, para quem não pode pagar. Riscado do lado: "água é de todos".'] },
  // de noite
  { id: 'noite-vidente', perto: 'mapas-ceu', hora: 'noite', falas: ['No muro da loja de mapas do céu, alguém desenhou com giz: três estrelas em fila e uma quarta caindo.', 'Embaixo, a letra de criança: "O Vidente viu primeiro." De manhã, a chuva já vai ter apagado.'] },
  { id: 'editor-pena', perto: 'encadernador', hora: 'noite', falas: ['No degrau do encadernador, esquecida: uma pena de escrever dourada, com a ponta ainda molhada de tinta vermelha.', 'Do lado, um papel com uma linha só: "Próximo capítulo: o herói hesita." Alguém está escrevendo isso. Sobre você?'] },
  // de manhã
  { id: 'lenda-sino', perto: 'recanto-oficios-sineiro', hora: 'manha', falas: ['Na porta do sineiro, um sininho sem badalo. Mesmo assim, ele toca uma vez, bem baixinho, quando você chega perto.', 'O sineiro jura que é o vento. Não tem vento nenhum.'] },
  // a história antiga
  { id: 'antiga-lei', perto: 'casa-escrivao', falas: ['Numa pedra do muro, a Lei escrita do jeito antigo: "Para cada pergunta existe uma resposta."', 'Depois da palavra "resposta", alguém raspou o resto. Mas dá para ler o que tinha: "E todas merecem ser ouvidas."'] },
  // as lendas
  // 14/12/2026 (os bairros a 10): o Bairro das Máquinas de noite e o morro do Observatório
  { id: 'maquinas-relogio', perto: 'relojoeiro', hora: 'noite', falas: ['De noite, o relógio de água da rua anda para trás. A boia sobe em vez de descer, risco por risco.', 'Faltam poucos riscos para o fim. No último, alguém gravou uma palavra pequena: AGORA.'] },
  { id: 'maquinas-boneco', perto: 'casa-automatos', hora: 'noite', falas: ['O boneco de corda do quintal mudou de lugar. De dia ele olhava para o rio. Agora olha para o Tabulário.', 'A chave nas costas dele está parada. Ninguém deu corda. As pegadas pequenas na terra vão até a porta do Herão e voltam.'] },
  { id: 'ceu-relogio-sol', perto: 'casa-astronomos', falas: ['No relógio de sol do jardim, a sombra não bate com nenhum risco. Bate num risco novo, raspado à mão, entre duas horas.', 'Embaixo dele, gravado bem fundo: A HORA QUE A LEI NÃO CONTA.'] },
  { id: 'lenda-tartaruga', perto: 'templo-esculapio', falas: ['Uma tartaruga velhíssima, andando devagar na beira do templo. No casco, números gravados: um ano de antes da Lei.', 'Os curandeiros dizem que ela já era velha quando o Censor foi ligado. Ela não tem pressa nenhuma de ver o fim dele.'] },
  // ---- (14/12/2026) as tarefas dos bairros vivos (curiosidadesBairrosVivos.ts)
  ...CURIOSIDADES_BAIRROS_VIVOS,
  // ---- (14/12/2026) a Rua do Teatro e a Rua dos Livros
  { id: 'teatro-palma', perto: 'norte-bastidores', hora: 'manha', falas: ['Na porta dos bastidores, de manhã cedo: uma palma sozinha, batida lá de dentro. Depois outra. Depois silêncio.', 'A Tália explica, sem abrir a porta: "É o Róscio ensaiando o aplauso. Ele diz que o público também precisa saber a parte dele."'] },
  { id: 'feira-dedicatoria', perto: 'livros-sebo', falas: ['Num livro usado da banca da Fábia, uma dedicatória na primeira folha: "Para quem pergunta demais. Continue."', 'Não tem nome de quem deu, nem de quem ganhou. A Fábia diz que é o livro que mais volta para a banca: todo mundo compra, lê e devolve.'] },
  { id: 'obra-tijolo', perto: 'pergaminheiro', falas: ['Numa pilha de tijolos da obra da Biblioteca, um tijolo diferente: tem uma coruja riscada antes de ir ao forno.', 'O Rufo diz que cada pedreiro risca um tijolo com o que quiser. Esse vai ficar bem no meio da parede nova, virado para dentro, onde ninguém vê.'] },
  { id: 'aplauso-noite', perto: 'norte-taberna', hora: 'noite', falas: ['De noite, da janela da Taberna do Aplauso, a trupe canta a música do fim da peça. A última nota nunca sai: eles param sempre antes.', 'O Baco diz que a última nota é para a noite da estreia. Os vizinhos já tentaram cantar ela. Ninguém sabe qual é.'] },
];
