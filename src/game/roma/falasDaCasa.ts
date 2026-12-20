/**
 * O QUE O DONO DIZ QUANDO VOCÊ PEGA CADA COISA (10/12/2026, o Lucas: "A avó tá falando pra todos os objetos que
 * a gente pega. Pelo menos fala diferente."). Antes, a Dona Calpúrnia dizia a mesma frase para tudo. Agora cada
 * coisa de cada móvel tem a sua fala, e pegando de novo ela fala outra (duas falas por coisa, uma depois da outra).
 *
 * - As coisas escritas à mão na planta (a fita da Clélia, as pedras do Pérsio, o anel...) têm as falas delas.
 * - As coisas sorteadas dos móveis (os livros, as cartas antigas, as tabuinhas...) juntam a fala da coisa com a do
 *   móvel onde ela está: "Cartas antigas são de quem escreveu." + "Essa estante alta ninguém arruma desde o
 *   Teófilo." Assim nenhuma fala se repete, nem quando a mesma coisa está em dois móveis.
 * - O bilhete e o desenho dobrado do sótão: ela não explica (o mistério do sótão fica para o Lucas). Só pede, com
 *   jeito, para deixar no lugar.
 *
 * Tudo RASCUNHO: o Lucas reescreve do jeito dele. Sem emoji e sem o nome antigo do bairro.
 */

/** [primeira vez, de novo] */
type Par = [string, string];

/** As coisas escritas à mão: o título do móvel e o nome da coisa. */
const DA_CALPURNIA: Record<string, Record<string, Par>> = {
  'A estante dos netos': {
    Ampulheta: ['Essa ampulheta o Teófilo fez para a Clélia. Ela conta o tempo de tudo com ela.', 'A ampulheta de novo? A Clélia vai achar que foi o Pérsio. Deixa no lugar.'],
    'Livro grosso': ['O livro das estrelas da Clélia. Ela marcou a página das três estrelas com uma pena.', 'Esse livro a Clélia lê toda noite. Fica aí, senão ela não dorme.'],
  },
  'A cômoda dos netos': {
    'Fita vermelha': ['A fita da Clélia! Com aquele nó que nem eu consigo desfazer.', 'Pode tentar desfazer o nó. Mas a fita fica aqui.'],
    Pente: ['O pente das crianças. Quebrou um dente no cabelo do Pérsio, que nunca vê pente.', 'Esse pente ainda tem esperança. O cabelo do Pérsio, não.'],
    Túnica: ['As túnicas dos dois, que eu dobrei hoje cedo. Desdobrar, não!', 'De novo na túnica? Eu dobro tudo outra vez, viu.'],
    'Pedras de rio': ['A coleção de pedras do Pérsio. Cada uma tem nome. Aquela ali é o Senador.', 'Se faltar uma pedra, o Pérsio sabe. Ele conta todas antes de dormir.'],
  },
  'O baú dos netos': {
    Cobertor: ['O cobertor dos dois. Eles brigam por ele todo inverno.', 'Deixa o cobertor. Hoje à noite vai fazer frio.'],
    'Moeda velha': ['O tesouro do Pérsio. Ele jura que vale uma casa. Não vale um pão.', 'Se o tesouro sumir, eu vou ouvir choro a noite inteira. Fica aí.'],
  },
  'A estante da sala': {
    'Livro de receitas': ['O meu livro de receitas! A página do bolo de mel é segredo da família.', 'Pode ler a receita. Mas o livro não sai da sala.'],
    Fábulas: ['As fábulas de depois do jantar. O Pérsio sempre torce pela lebre.', 'A gente ainda não terminou a da tartaruga. Deixa o rolo aí.'],
    'Histórias de família': ['Nesse livro cada um da casa escreve uma coisa por ano. Esse não sai daqui.', 'Esse livro é da família. Quem sabe um dia você escreve uma linha nele.'],
    Tabuinhas: ['As primeiras letras dos meus netos. O R ao contrário é do Pérsio. Até hoje.', 'Essas eu guardo para mostrar quando eles crescerem. Fica, tá?'],
  },
  'A cômoda da sala de jantar': {
    Lamparina: ['A lamparina boa é só para visita. Você é visita, mas é de dia.', 'Quando você vier jantar, eu acendo ela para você.'],
    'Jogo de pedras': ['Essas são as pedras de jogar depois do jantar. Estão todas aqui. As que sumiram são as pretas do tabuleiro da sala.', 'Esse jogo é o de todo dia. O tabuleiro da sala é outra história.'],
    Sino: ['O sininho do jantar. Se tocar, os meus netos aparecem correndo de qualquer canto da casa.', 'Não toca agora, senão eles largam a lição!'],
    'Toalha de festa': ['A toalha bordada só sai em dia de festa. Hoje não é.', 'Quando a Lei acabar, essa toalha vai para a mesa. Até lá, fica.'],
  },
  'A cômoda da avó': {
    Anel: ['O meu anel de casamento. O Teófilo fez com as próprias mãos. Esse fica comigo.', 'Esse não, querido. Esse eu não empresto nunca.'],
    Contas: ['As contas da casa. Tinta e pergaminho para a Lívia custam caro. Vale cada moeda.', 'Conta não é coisa de gladiador. Nem minha, que eu odeio fazer.'],
    Desenho: ['Um desenho dos meus netos. Eu guardo na gaveta, pertinho de mim.', 'Esse desenho fica. Eu olho para ele toda noite.'],
  },
  'A despensa': {
    Queijo: ['O queijo de cabra fica no alto por causa dos ratos. E do Pérsio.', 'Se estiver com fome, eu corto um pedaço. O queijo inteiro, não!'],
    Mel: ['Ah, então era você que roubava o mel de colherada? Brincadeira. É o Pérsio.', 'Uma colherada só. Uma! E põe o pote no lugar.'],
    Azeitonas: ['As azeitonas são do jantar. Pode pegar uma. Uma.', 'Já pegou uma? Então chega, senão falta no jantar.'],
    Tomates: ['Os tomates do Bairro das Máquinas. Eu não confio, mas são os mais vermelhos de Roma.', 'Deixa os tomates. Amanhã eles viram molho.'],
    'Pote fresco': ['O leite fica no balde de água fria para não estragar. Tira de lá e ele azeda.', 'O pote fica no balde. Foi o Teófilo que ensinou esse truque.'],
  },
  // 20/12/2026: o forno e os barris agora abrem (rascunho)
  'O forno da cozinha': {
    Brasas: ['Cuidado, que a brasa morde! Amanhã cedo esse forno assa o pão da semana.', 'Tira a mão daí, querido. Brasa não se leva no bolso.'],
  },
  'O barril da despensa': {
    'Peixe salgado': ['O peixe salgado é para o inverno. O Pérsio diz que tem cheiro de porto.', 'Fecha a tampa, senão a casa inteira fica com cheiro de peixe.'],
  },
  'O barril da adega': {
    Azeitonas: ['As azeitonas da adega são as do ano que vem. Ainda estão aprendendo a ser azeitona.', 'Essas ainda não estão boas. Deixa elas descansarem.'],
    'Peixe salgado': ['Mais peixe salgado? Esse barril o Teófilo encheu antes do último inverno dele.', 'Esse peixe fica. É lembrança e é jantar.'],
  },
  'A estante escondida': {
    'Livro cortado': ['Esse livro a Lei cortou. Os Copistas escreveram do lado o que estava escrito antes.', 'Os livros daqui de baixo não são meus: são de todo mundo. Deixa para o próximo leitor.'],
    'Poemas proibidos': ['Poemas de gente livre. Eu leio um quando estou triste. Fica aqui, escondido.', 'Esse rolo já foi lido por meio bairro. Ele mora aqui.'],
    'Mapa do céu': ['O mapa do céu dos Copistas. Lá em cima, no sótão, a luneta do Teófilo mostra o resto. De noite.', 'O mapa fica aqui. A luneta lá em cima mostra melhor que ele.'],
    'Lista de leitores': ['A lista dos leitores! Nome de criança não pode sair daqui. Nunca.', 'Essa lista não sai do esconderijo. Se a Lei achar, as crianças pagam.'],
    'Cópias velhas': ['As cópias que já rodaram o bairro. Voltam para cá, esperando o próximo leitor.', 'Quer ler? Lê aqui embaixo. Lá fora tem olho de ferro em toda esquina.'],
  },
  'O baú dos brinquedos': {
    Pião: ['Esse pião é o velho, do tempo em que o Teófilo ainda fazia brinquedo. Gira torto até hoje.', 'Deixa o pião. Os brinquedos do sótão ficam no sótão.'],
    'Bonequinho de barro': ['Um bonequinho de barro, igual aos do altar lá de baixo. Esse fica aqui em cima.', 'Esse bonequinho fica onde está, tá bom?'],
    'Espadinha de pau': ['A espadinha de pau! O Pérsio quer ser gladiador. Por favor, não dá ideia para ele.', 'Se o Pérsio te vir com a espadinha, vai querer lutar com você. Põe de volta.'],
    'Desenho dobrado': ['Esse desenho deixa dobrado, por favor.', 'Fica dobrado. Do jeito que está.'],
  },
  'A caixa de lembranças da janela': {
    'Desenhos do céu': ['Os desenhos do céu. Faz muito tempo que estão nessa caixa.', 'Esses desenhos ficam juntos. Não separa, tá?'],
    'Vela pela metade': ['Vela de ler escondido depois da hora. Toda criança desta casa já fez isso.', 'Pode deixar a vela. Eu sei quem acende ela.'],
    Bilhete: ['Esse bilhete, não. Por favor. Põe de volta do jeito que estava.', 'Esse fica aí. Não me pergunta dele, tá?'],
  },
};

/** As coisas sorteadas dos móveis (guardadosDaCasa.ts), pelo nome: o que ela diz da coisa. */
const DA_COISA: Record<string, Par> = {
  'Rolo de pergaminho': ['Esse rolo tem as anotações do Teófilo na margem.', 'O rolo volta para o lugar, tá?'],
  'Livro grosso': ['Livro grosso assim é para ler sentado, não para carregar.', 'Esse pesa mais que o Pérsio. Deixa aí.'],
  'Tabuinhas de cera': ['As tabuinhas são das lições: amanhã cedo eu preciso delas.', 'Tabuinha que some é criança sem lição. Fica.'],
  'Livro de histórias': ['Esse livro de heróis os meus netos leem escondido.', 'Põe o livro de histórias de volta, que eles vão procurar.'],
  'Mapa dobrado': ['Um mapa velho de Roma. Metade das ruas nem existe mais.', 'Dobra do jeito que estava. Mapa mal dobrado não fecha nunca mais.'],
  Poemas: ['Poema eu empresto de boca: senta aí que eu leio um.', 'Os poemas ficam. Mas eu leio um quando você quiser.'],
  Almanaque: ['O almanaque diz quando é dia de feira. Sem ele eu me perco na semana.', 'Deixa o almanaque, senão eu vou ao mercado no dia errado.'],
  'Livro sem capa': ['Esse foi tão lido que a capa caiu. Livro assim tem que ficar perto de quem lê.', 'Cuidado que as folhas soltam. Põe de volta devagar.'],
  'Cartas antigas': ['Cartas antigas são de quem escreveu. Ficam onde estão.', 'Essas cartas não são para ler, querido. Guarda.'],
  'Marcador de fita': ['O marcador fica no livro, senão alguém perde a página.', 'Tira o marcador e eu perco onde parei. Deixa.'],
  Diário: ['Diário é do dono. Nem eu leio.', 'NÃO LEIA, está escrito. Eu obedeço também.'],
  'Livro de fábulas': ['Fábula de bicho que fala: a dos meus netos é a da raposa.', 'Deixa a raposa dormir no livro.'],
  'Sandálias gastas': ['As sandálias velhas do Teófilo. Eu não tive coragem de dar para ninguém.', 'Ficam. Ainda têm o formato do pé dele.'],
  'Carta de casa': ['Uma carta antiga. Coisa minha. Fica no baú.', 'Deixa a carta, querido.'],
  Cantil: ['O cantil de viagem. Nesta casa ninguém viaja faz tempo.', 'O cantil fica guardado. Quem sabe um dia.'],
  'Mapa de estrada': ['Um mapa das estradas para fora de Roma. Guardado, só por garantia.', 'Esse mapa fica no baú. Por garantia.'],
  'Capa de viagem': ['Uma capa de viagem. Faz tempo que ninguém usa.', 'Deixa a capa nas malas.'],
  'Lanterna de viagem': ['A lanterna de viagem do Teófilo. Ele ia ao mercado de noite com ela.', 'A lanterna fica nas malas.'],
  'Fita de cabelo': ['Uma fita minha, feita com sobra de pano.', 'Fita eu faço outra. Mas essa é a minha.'],
  'Meias de lã': ['Meias de lã para o inverno. Estou fazendo um par para cada neto.', 'Se sumir uma meia, alguém fica com o pé frio.'],
  'Lenço bordado': ['Um lenço que eu bordei. Ainda não terminei.', 'O lenço fica na cômoda até eu terminar.'],
  'Pente de osso': ['O meu pente de osso. Sem ele o meu coque desmonta.', 'Deixa o pente, senão amanhã eu dou aula descabelada.'],
  'Moedas escondidas': ['Achou o meu esconderijo de moedas? São para a festa dos meus netos.', 'Você não viu essas moedas. Combinado?'],
  'Lamparina reserva': ['A lamparina reserva, para quando falta óleo na boa.', 'Fica aí, para a noite em que precisar.'],
  'Lima de ferro': ['A lima do Teófilo. Ele acertava os dentes das engrenagens com ela.', 'As ferramentas dele ficam juntas. Eu não mexo.'],
  Retalhos: ['Retalhos de pano. Daqui sai coberta, boneca e bandeira.', 'Retalho parece lixo, mas não é. Deixa.'],
  'Engrenagem solta': ['Uma engrenagem de um relógio velho do Teófilo. Ele tinha caixas disso.', 'Ele dizia que toda engrenagem tem um lugar. Essa ainda espera o dela.'],
};

/** O móvel onde a coisa sorteada está: o que ela diz do móvel (junta com a fala da coisa). */
const DO_MOVEL: Record<string, string> = {
  'O forno da cozinha': 'O forno é meu e do pão da semana.',
  'O barril da despensa': 'O barril da despensa eu encho no começo de cada mês.',
  'O barril da adega': 'A adega é fria de propósito: o barril dura mais.',
  'O baú do quarto da avó': 'Esse baú é meu: são as coisas de antes.',
  'A estante do quarto da avó': 'Na minha estante só tem o que eu leio antes de dormir.',
  'A estante do quarto dos netos': 'E a estante dos netos já está bagunçada o bastante.',
  'O caixote de livros do quarto dos netos': 'Do caixote dos netos não some nada sem eles saberem.',
  'A estante da sala da família': 'A estante da sala é da família inteira.',
  'A estante das lições': 'Na estante das lições, tudo tem lugar marcado.',
  'O caixote de livros da sala das lições': 'O caixote das lições é das crianças do bairro.',
  'A estante da biblioteca': 'A biblioteca era o canto do Teófilo.',
  'A estante alta do avô': 'Essa estante alta ninguém arruma desde o Teófilo.',
  'A estante das estrelas': 'A estante das estrelas é praticamente da Clélia.',
  'A cômoda da sala de costura': 'A cômoda da costura é só minha.',
  'A estante da sala de brinquedos': 'Até na sala de brinquedos tem livro: ideia minha.',
  'O caixote de livros da sala de brinquedos': 'O caixote dos brinquedos é do Pérsio, e ele conta tudo.',
  'O baú do depósito das coisas velhas': 'O que está no depósito é do tempo do Teófilo.',
  'A caixa de lembranças do depósito das coisas velhas': 'Essa caixa de lembranças eu não abro faz tempo.',
  'A estante dos livros salvos': 'Os livros salvos são dos Copistas, não meus.',
  'O caixote de livros do esconderijo dos livros': 'O que está no esconderijo é para o próximo leitor.',
  'As malas do sótão dos baús': 'As malas do sótão ficam fechadas.',
  'O caixote de livros do canto da janela': 'O caixote da janela é dos meus netos e das estrelas deles.',
};

/** O quarto da Lívia na Biblioteca (quartoDaLivia.ts): as coisas dela, cada uma com a sua fala. */
const DA_LIVIA: Record<string, Record<string, Par>> = {
  'A estante da Lívia': {
    Ampulheta: ['A minha ampulheta! Uma ampulheta, uma página. Sem ela eu copio a noite inteira.', 'Deixa a ampulheta de pé, senão a areia acaba e eu nem vi.'],
    'Rolo da história': ['Esse rolo está cheio das minhas brigas com quem escreveu. ISSO NÃO FOI BEM ASSIM.', 'Pode ler as minhas anotações. Mas o rolo fica.'],
    'Caderno de lições': ['As minhas primeiras lições. EU QUERO SABER TUDO. Eu ainda quero.', 'Essas tabuinhas são a coisa mais velha que eu tenho. Fica, tá?'],
  },
  'O baú da Lívia': {
    Cobertor: ['De noite entra vento pelo buraco da cúpula. Esse cobertor é o meu telhado.', 'O cobertor fica. Você não quer que eu congele, quer?'],
    'Moeda velha': ['Uma moeda de um imperador que ninguém lembra. Eu guardo para lembrar por ele.', 'Ela não compra nada. Por isso eu guardo.'],
  },
  'A escrivaninha da Lívia': {
    'Fita azul': ['A minha fita azul. Hoje eu prendo o cabelo com o estilete, mas a fita eu não jogo fora.', 'Essa fita já foi comigo para todo canto. Fica na gaveta.'],
    Pente: ['O meu pente de osso. Faltou um dente, mas ele ainda luta.', 'Deixa o pente. Com esse cabelo, eu preciso dele.'],
    Tabuinhas: ['As tabuinhas de ensinar a ler. POR QUÊ? é a primeira palavra que eu ensino.', 'Essas vão para as crianças. Não para a mochila de um gladiador.'],
  },
};

/**
 * O QUE O DONO DIZ desta coisa deste móvel (`vez`: quantas vezes você já tentou pegar ela). Sem fala própria: null
 * (aí vale a fala geral do dono, que também muda a cada vez).
 */
export function falaDaCoisa(dono: string, movel: string | undefined, nome: string, vez: number): string | null {
  const par = (p: Par | undefined) => (p ? p[vez % 2]! : null);
  if (dono === 'livia') return par(DA_LIVIA[movel ?? '']?.[nome]);
  if (dono !== 'calpurnia') return null;
  const propria = DA_CALPURNIA[movel ?? '']?.[nome];
  if (propria) return par(propria);
  const doMovel = movel ? DO_MOVEL[movel] : undefined;
  // uma coisa nova que ninguém escreveu ainda: o nome dela entra na fala (assim também não repete)
  const coisa = DA_COISA[nome] ?? (doMovel ? ([`${nome}? Isso é da casa, fica aqui.`, `${nome} de novo? Deixa no lugar, tá?`] as Par) : undefined);
  if (!coisa) return null;
  return doMovel ? `${coisa[vez % 2]} ${doMovel}` : coisa[vez % 2]!;
}
