import type { Curiosidade } from './curiosidades';

/**
 * AS CURIOSIDADES DAS TAREFAS DOS BAIRROS VIVOS (14/12/2026, bairrosVivos.ts). Em cada um dos sete bairros, três
 * coisas escondidas (sem "!") que contam um pedaço de uma história; achando as três (o caderno guarda), a quarta
 * coisa do bairro se abre. Umas só de noite, umas lá no alto (só pulando). Falas em rascunho (o Lucas reescreve).
 */
export const CURIOSIDADES_BAIRROS_VIVOS: Curiosidade[] = [
  // ---- as Termas: os livros que o fornalheiro não queimou
  { id: 'termas-livro-lenha', perto: 'termas-lenha', falas: ['Entre as toras de pinho, um livro embrulhado em pano encerado, para não pegar umidade. Na capa: "DAS ERVAS QUE CURAM".', 'Tem o selo do Censor, PARA QUEIMAR, riscado com carvão. Alguém tirou da caixa antes do fogo e escondeu na lenha.'] },
  { id: 'termas-livro-toalhas', perto: 'termas-toalhas', hora: 'noite', falas: ['Numa pilha de toalhas esquecida na rua, de noite, um livro fino dobrado dentro de uma delas: "POEMAS DE ANTES DA LEI".', 'Numa página, sublinhado: "Quem pergunta não se perde: no máximo, chega a outro lugar."'] },
  { id: 'termas-livro-cano', perto: 'termas-fornalha', alto: true, falas: ['Pulando, dá para ver em cima do cano da chaminé, onde o calor não queima: um livro amarrado com barbante, quentinho.', '"COMO FUNCIONAM AS ESTRELAS". Um livro de criança, cheio de desenhos. O Helios ia gostar.'] },
  // ---- a Via Ápia: as penas dos Copistas
  { id: 'apia-pena-columbario', perto: 'columbario', falas: ['Num nicho vazio do columbário, desenhada a carvão bem pequena: uma pena. O sinal dos Copistas.', 'A pena aponta para baixo. Para a terra. Para alguma coisa embaixo da Via Ápia.'] },
  { id: 'apia-pena-padeiro', perto: 'tumba-padeiro', hora: 'noite', falas: ['De noite, na pedra do túmulo do padeiro, uma pena de carvão aparece na luz da lua (de dia, a pedra clara esconde).', 'Do lado, riscado: "pão para o corpo, livro para a cabeça". O padeiro, quando vivo, escondia livros nos pães.'] },
  { id: 'apia-pena-lapidario', perto: 'lapidario', falas: ['Numa lápide pronta, encostada esperando dono, o lapidário gravou uma pena bem miúda, no canto, no meio dos enfeites.', 'Ninguém repara, porque parece só um enfeite. É assim que os Copistas avisam: aqui se pode confiar.'] },
  // ---- o Palatino: as folhas da Sibila
  { id: 'palatino-folha-augures', perto: 'augures', falas: ['Presa no poleiro das galinhas sagradas, uma folha de louro com letras miudinhas: "O OLHO QUE TUDO VÊ".', 'As galinhas comeram a pontinha. A áugure diz que isso é bom sinal. A áugure diz isso de tudo.'] },
  { id: 'palatino-folha-velas', perto: 'velas', hora: 'noite', falas: ['Grudada na cera da porta da loja de velas, de noite, uma folha de louro brilhando com a vela acesa: "TEM MEDO".', 'A cera derretida guardou a folha inteira, sem rasgar. Como se alguém quisesse que ela fosse achada.'] },
  { id: 'palatino-folha-cozinha', perto: 'cozinha-palacio', alto: true, falas: ['Pulando, dá para ver em cima do toldo da cozinha do palácio: uma folha de louro, presa no varal das ervas. "DE UMA PERGUNTA".', 'O Apício quase usou a folha para temperar o caldo. Ainda bem que ele não sabe ler direito.'] },
  // ---- o Coliseu: a pena e a coroa
  { id: 'coliseu-cartaz-lembrancas', perto: 'lembrancas', falas: ['Atrás da loja de lembranças, um cartaz dos Jogos com a pena e a coroa desenhadas no canto. Embaixo: "TEMPORADA UM: OS HERÓIS LUTAM".', 'Alguém escreveu por cima, com outra letra: "por enquanto".'] },
  { id: 'coliseu-cartaz-arauto', perto: 'casa-arauto', hora: 'noite', falas: ['De noite, na porta do arauto, um cartaz novinho, a cola ainda molhada, com a pena e a coroa: "TEMPORADA DOIS: OS HERÓIS PERGUNTAM".', 'De manhã ele vai ter sumido. O arauto jura que nunca viu.'] },
  { id: 'coliseu-cartaz-hospedaria', perto: 'hospedaria', alto: true, falas: ['Pulando, dá para ver um cartaz colado bem alto no muro da hospedaria, onde ninguém alcança. A pena e a coroa, e: "TEMPORADA TRÊS: ...".', 'O resto está em branco. Quem escreve os Jogos ainda não decidiu. Ou está esperando para ver o que você vai fazer.'] },
  // ---- o Ludus: os 99 riscos do Brutus
  { id: 'ludus-riscos-refeitorio', perto: 'refeitorio', falas: ['Embaixo da janela do refeitório, riscados na pedra com ponta de faca: trinta e três riscos, em grupos de cinco.', 'O primeiro risco é torto, de mão nervosa. O último é reto e fundo. Dá para ver o Brutus ficando forte, risco por risco.'] },
  { id: 'ludus-riscos-enfermaria', perto: 'enfermaria', hora: 'noite', falas: ['Na porta da enfermaria, de noite, com a lamparina da Gala acesa, aparecem mais trinta e três riscos na madeira.', 'Do lado de cada risco, uma letra pequena: P. Alguém que lutou junto em cada uma dessas vitórias.'] },
  { id: 'ludus-riscos-armaria', perto: 'armaria', alto: true, falas: ['Pulando, dá para ver em cima da porta da armaria: trinta e três riscos na viga, lá no alto, onde só um gigante alcança.', 'O Brutus é um gigante. O último risco da viga está mais fundo que os outros: foi a nonagésima nona, a última.'] },
  // ---- o Fórum: as perguntas riscadas
  { id: 'forum-pergunta-concordia', perto: 'concordia', falas: ['No degrau de trás do Templo da Concórdia, riscado bem fundo: "POR QUE O CÉU É AZUL?"', 'Alguém tentou apagar com uma pedra. A pergunta ficou mais funda.'] },
  { id: 'forum-pergunta-vinhos', perto: 'vinhos', hora: 'noite', falas: ['De noite, no barril da porta da loja de vinhos, escrito com giz: "QUEM DECIDE QUAL É A RESPOSTA?"', 'De manhã a Fúlvia lava o barril. De noite a pergunta volta. Ela já desistiu de lavar.'] },
  { id: 'forum-pergunta-escriba', perto: 'escriba', alto: true, falas: ['Pulando, dá para ver em cima da porta dos escribas, na pedra do lintel: "E SE A RESPOSTA MUDAR?"', 'Os escribas passam embaixo todo dia, de cabeça baixa, escrevendo. Nenhum nunca olhou para cima.'] },
  // ---- a Baixada: a cantiga da Eco
  { id: 'baixada-cantiga-padaria', perto: 'padaria', falas: ['No muro do lado da padaria, a giz, com letra de criança: "a vassoura canta / a rua escuta".', 'Embaixo, três bolinhas subindo: as notas. O primeiro pedaço de uma cantiga.'] },
  { id: 'baixada-cantiga-tecelao', perto: 'tecelao', hora: 'manha', falas: ['De manhã, com o orvalho, aparece no batente do tecelão: "a poeira dança / ninguém se assusta".', 'Mais duas bolinhas: uma sobe, uma desce. O segundo pedaço.'] },
  { id: 'baixada-cantiga-estabulo', perto: 'estabulo', alto: true, falas: ['Pulando, dá para ver na parede do estábulo, bem alto: "quem limpa o mundo / também tem música".', 'Uma bolinha só, caindo. O fim da cantiga. Embaixo, assinado com um desenho: uma vassourinha.'] },
];

/** O nome curto de cada uma no caderno. */
export const TITULOS_BAIRROS_VIVOS: Record<string, string> = {
  'curiosidade-termas-livro-lenha': 'O livro na lenha',
  'curiosidade-termas-livro-toalhas': 'O livro nas toalhas',
  'curiosidade-termas-livro-cano': 'O livro no cano quente',
  'curiosidade-apia-pena-columbario': 'A pena no columbário',
  'curiosidade-apia-pena-padeiro': 'A pena no túmulo do padeiro',
  'curiosidade-apia-pena-lapidario': 'A pena na lápide pronta',
  'curiosidade-palatino-folha-augures': 'A folha das galinhas sagradas',
  'curiosidade-palatino-folha-velas': 'A folha na cera',
  'curiosidade-palatino-folha-cozinha': 'A folha no varal das ervas',
  'curiosidade-coliseu-cartaz-lembrancas': 'Temporada um',
  'curiosidade-coliseu-cartaz-arauto': 'Temporada dois',
  'curiosidade-coliseu-cartaz-hospedaria': 'Temporada três',
  'curiosidade-ludus-riscos-refeitorio': 'Os riscos do refeitório',
  'curiosidade-ludus-riscos-enfermaria': 'Os riscos da enfermaria',
  'curiosidade-ludus-riscos-armaria': 'Os riscos da viga',
  'curiosidade-forum-pergunta-concordia': 'Por que o céu é azul?',
  'curiosidade-forum-pergunta-vinhos': 'Quem decide a resposta?',
  'curiosidade-forum-pergunta-escriba': 'E se a resposta mudar?',
  'curiosidade-baixada-cantiga-padaria': 'A cantiga: a vassoura',
  'curiosidade-baixada-cantiga-tecelao': 'A cantiga: a poeira',
  'curiosidade-baixada-cantiga-estabulo': 'A cantiga: o fim',
};
