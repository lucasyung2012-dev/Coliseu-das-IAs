import type { Guardado, ItemGuardado } from './romaNova';
import { ehLivro, livrosSorteados } from './livrosDaEstante';

/**
 * O QUE TEM GUARDADO NOS MÓVEIS (08/12/2026, o Lucas: os baús que não abriam). Todo baú, cômoda, despensa,
 * armário e estante das casas abre. Onde a planta não diz o que tem dentro, entra o que se guarda naquele
 * tipo de cômodo (no quarto, roupa e cartas; na cozinha, comida; na oficina, ferramenta...), sorteado sempre
 * igual para o mesmo móvel (a semente é o prédio e o lugar). Os desenhos são os de Icones.tsx.
 * Os nomes e os textos são RASCUNHO para o Lucas reescrever.
 */

type Item = [nome: string, icone: string, texto: string];

/**
 * 08/12/2026 (o Lucas: "abri a estante e tinha uma tigela e um sino"): o que tem dentro combina com o MÓVEL,
 * não só com o cômodo. Estante e caixote de livros guardam livro, rolo e tabuinha (e uma coisinha de quem lê);
 * cômoda guarda roupa e coisa pessoal; baú guarda cobertor e lembrança; despensa e armário guardam comida;
 * arquivo e gaveteiro guardam papel; o baú de peças guarda ferramenta; a mala guarda coisa de viagem.
 */

// ---------------------------------------------------------------- a estante e o caixote de livros
const LIVROS: Item[] = [
  ['Rolo de pergaminho', 'pagina', 'Um rolo cheio de anotações na margem, com letra miúda.'],
  ['Livro grosso', 'livro', 'Um livro pesado de capa de couro. A última página foi arrancada.'],
  ['Tabuinhas de cera', 'quadro', 'Tabuinhas de cera presas por um cordão, com contas feitas e refeitas.'],
  ['Livro de histórias', 'livro', 'Um livro de histórias de heróis. A página do gladiador está marcada.'],
  ['Mapa dobrado', 'mapa', 'Um mapa de Roma dobrado muitas vezes. Tem um X perto do rio.'],
  ['Poemas', 'pagina', 'Um rolo de poemas copiados à mão. Um verso está sublinhado duas vezes.'],
  ['Almanaque', 'livro', 'O almanaque do ano: as festas, as luas e os dias de feira.'],
  ['Livro sem capa', 'livro', 'Um livro tão lido que a capa caiu. Alguém costurou as folhas com linha vermelha.'],
  ['Cartas antigas', 'pagina', 'Cartas guardadas dentro de um livro, como marcador. A tinta já ficou marrom.'],
  ['Marcador de fita', 'etiqueta', 'Uma fita comprida para marcar a página. Está no meio de um livro de fábulas.'],
];
/** O livro que combina com o cômodo (entra junto na estante dele). */
const LIVRO_DO_COMODO: [RegExp, Item[]][] = [
  [/cozinha|copa|despensa|padaria|forno|comer|banquete|massa/, [
    ['Livro de receitas', 'livro', 'As receitas da casa, com manchas de molho nas páginas mais usadas.'],
    ['Tabuinha das compras', 'quadro', 'A lista do mercado riscada na cera: OVOS, FIGOS, SAL. E, menorzinho: DOCE?'],
  ]],
  [/oficina|forja|ferraria|loja|depósito|deposito|ateli|balcão|balcao|olaria|trabalho/, [
    ['Livro das encomendas', 'livro', 'Quem pediu, o que pediu, quanto pagou. Metade está riscada, metade está atrasada.'],
    ['Rolo de desenhos', 'pagina', 'Desenhos do que se faz aqui, medidos e remedidos. Um deles tem um bigode desenhado por cima.'],
  ]],
  [/templo|altar|santu|sagrad|oferenda/, [
    ['Rolo das orações', 'pagina', 'As orações de cada festa, com letra caprichada.'],
    ['Calendário das festas', 'quadro', 'Uma tabuinha com os dias de festa marcados com um furinho.'],
  ]],
  [/música|musica|flauta|tambor|coro|harpa|ensaio|partitura/, [
    ['Partituras', 'pagina', 'Partituras de flauta, com as notas difíceis circuladas.'],
    ['Livro de canções', 'livro', 'Canções de Roma. A do gladiador tem três versões diferentes.'],
  ]],
  [/quarto|dormit|cama/, [
    ['Diário', 'livro', 'Um diário com um cordão amarrado. Na capa: NÃO LEIA. Você não lê.'],
    ['Livro de fábulas', 'livro', 'Fábulas de bichos que falam. A da raposa tem a ponta da página dobrada.'],
  ]],
  [/banho|terma|vestiá|vestia|massag|vapor/, [
    ['Regras do banho', 'pagina', 'As regras da casa de banho: NÃO CORRER, NÃO CANTAR, NÃO JOGAR ÓLEO NOS OUTROS.'],
  ]],
  [/estábulo|estabulo|baia|galinh|pombo|aviário|aviario/, [
    ['Livro dos bichos', 'livro', 'Um livro de como cuidar dos bichos, com desenhos de patas e bicos.'],
  ]],
];

// ---------------------------------------------------------------- a cômoda (roupa e coisa pessoal)
const ROUPA: Item[] = [
  ['Túnica dobrada', 'capa', 'Uma túnica limpa, dobrada em quatro. Cheira a sabão de cinza.'],
  ['Meias de lã', 'capa', 'Meias de lã grossa para o inverno. Uma tem um furo no dedão.'],
  ['Cinto de couro', 'corda', 'Um cinto de couro com a fivela de bronze polida.'],
  ['Cartas amarradas', 'pagina', 'Um maço de cartas amarradas com barbante. A de cima diz: VOLTO NO VERÃO.'],
  ['Pente de osso', 'mao', 'Um pente de osso com dois dentes quebrados.'],
  ['Fita de cabelo', 'etiqueta', 'Uma fita colorida, bem gasta de tanto usar.'],
  ['Moedas escondidas', 'moeda', 'Três moedas embrulhadas num paninho, embaixo das roupas. Guardadas para um dia especial.'],
  ['Sandálias de festa', 'etiqueta', 'Um par de sandálias quase novas. Só saem daqui em dia de festa.'],
  ['Capa de chuva', 'capa', 'Uma capa de lã encerada. Para os dias em que o céu de Roma resolve chorar.'],
  ['Lenço bordado', 'capa', 'Um lenço com uma letra bordada no canto. Não é a letra de ninguém da casa.'],
  ['Broche', 'estrela', 'Um broche de bronze para prender a capa no ombro.'],
];

// ---------------------------------------------------------------- o baú (cobertor e lembrança)
const BAU: Item[] = [
  ['Cobertor de lã', 'capa', 'Um cobertor grosso para as noites frias. Tem um remendo em forma de estrela.'],
  ['Boneco de pano', 'boneco', 'Um boneco de pano com um olho de botão só. Alguém dorme com ele ainda.'],
  ['Desenho de criança', 'quadro', 'Um desenho de carvão: uma casa, um sol e um gladiador enorme.'],
  ['Pedrinha lisa', 'pedra', 'Uma pedrinha lisa do rio. Ninguém lembra por que ela é importante, mas ninguém joga fora.'],
  ['Presente embrulhado', 'presente', 'Um presente embrulhado em pano. Tem um bilhete: NÃO ABRIR ANTES DO ANIVERSÁRIO.'],
  ['Túnica de festa', 'capa', 'A túnica boa, dobrada com cuidado entre folhas de louro para não pegar traça.'],
  ['Lençol de linho', 'capa', 'Um lençol de linho branco, guardado para visita.'],
  ['Brinquedo de madeira', 'boneco', 'Um cavalinho de madeira com rodinhas. Uma roda é mais nova que as outras.'],
  ['Cartas amarradas', 'pagina', 'Um maço de cartas antigas, amarradas com fita.'],
  ['Lembrança de viagem', 'estrela', 'Uma conchinha do mar de Óstia. Ainda dá para ouvir o mar dentro dela.'],
];

// ---------------------------------------------------------------- a despensa e o armário (comida)
const COMIDA: Item[] = [
  ['Queijo de cabra', 'gota', 'Um queijo embrulhado em folha de figo, guardado longe dos ratos.'],
  ['Pote de mel', 'gota', 'Um pote de mel com uma colher dentro. Alguém anda roubando de colherada.'],
  ['Azeitonas', 'folha', 'Um pote de azeitonas em salmoura. O cheiro sobe quando abre.'],
  ['Saco de farinha', 'saco', 'Farinha de trigo para o pão de amanhã. Tem uma marca de mão em cima.'],
  ['Sal grosso', 'saco', 'Um saquinho de sal grosso. Vale quase tanto quanto moeda.'],
  ['Ervas secas', 'folha', 'Um maço de alecrim e louro amarrado com linha.'],
  ['Lentilhas', 'saco', 'Um saco de lentilhas. Dá para fazer sopa para a rua inteira.'],
  ['Garrafa de azeite', 'gota', 'Um vidro de azeite verde. O melhor da casa, só para os dias bons.'],
  ['Figos secos', 'folha', 'Figos secos enfiados num barbante. Doces como mel.'],
  ['Pão de ontem', 'saco', 'Um pão de ontem embrulhado num pano. Amanhã vira sopa.'],
  ['Ovos', 'gota', 'Uma tigelinha com ovos. Um deles tem uma pena grudada.'],
  ['Cebolas', 'tomate', 'Uma réstia de cebolas penduradas. Fazem chorar só de olhar.'],
];

// ---------------------------------------------------------------- o arquivo e o gaveteiro (papel)
const PAPEIS: Item[] = [
  ['Contrato', 'pagina', 'Um contrato com duas assinaturas e um borrão onde devia ter uma terceira.'],
  ['Recibos', 'pagina', 'Recibos presos com um prendedor de madeira, do mais velho ao mais novo.'],
  ['Lista de nomes', 'pagina', 'Uma lista de nomes. Alguns têm um risco do lado, outros uma estrelinha.'],
  ['Carta lacrada', 'pagina', 'Uma carta ainda lacrada. Ninguém teve coragem de abrir.'],
  ['Selo de cera', 'etiqueta', 'Um selo de bronze com uma coruja. Para fechar as cartas importantes.'],
  ['Tabuinhas de contas', 'quadro', 'Contas na cera: quanto entrou, quanto saiu. Não fecha por uma moeda.'],
  ['Mapa da rua', 'mapa', 'Um mapa da rua com cada casa e o nome de quem mora.'],
  ['Processo antigo', 'pagina', 'Um processo de muitos anos atrás. A última página diz só: ADIADO.'],
];

// ---------------------------------------------------------------- o baú de peças e o baú da oficina
const FERRAMENTAS: Item[] = [
  ['Martelo pequeno', 'mao', 'Um martelo de cabo gasto. O dono segura sempre no mesmo lugar.'],
  ['Pregos', 'saco', 'Um saquinho de pregos de ferro, uns tortos, uns retos.'],
  ['Rolo de corda', 'corda', 'Uma corda forte, enrolada direitinho.'],
  ['Retalhos', 'capa', 'Retalhos de pano e couro. Tudo serve para alguma coisa.'],
  ['Lima de ferro', 'mao', 'Uma lima para alisar o que ficou áspero.'],
  ['Engrenagem solta', 'engrenagem', 'Uma engrenagem pequena que sobrou de algum conserto.'],
  ['Chave velha', 'chave', 'Uma chave de ferro grande. Ninguém lembra mais de que porta ela é.'],
  ['Pedra de amolar', 'pedra', 'Uma pedra lisa para afiar ferramenta. Tem um sulco no meio de tanto uso.'],
  ['Lamparina reserva', 'lanterna', 'Uma lamparina para quando a encomenda atrasa e o trabalho vai até a noite.'],
];

// ---------------------------------------------------------------- a mala e o baú de viagem
const VIAGEM: Item[] = [
  ['Capa de viagem', 'capa', 'Uma capa de viagem com poeira de estrada na barra.'],
  ['Mapa de estrada', 'mapa', 'Um mapa da Via Ápia com as pousadas marcadas.'],
  ['Lanterna de viagem', 'lanterna', 'Uma lanterna de latão para andar de noite na estrada.'],
  ['Moedas de longe', 'moeda', 'Moedas de terras distantes, com caras que ninguém conhece.'],
  ['Cantil', 'gota', 'Um cantil de couro, ainda com um gole de água dentro.'],
  ['Sandálias gastas', 'etiqueta', 'Sandálias com a sola fina de tanto andar.'],
  ['Carta de casa', 'pagina', 'Uma carta de casa, lida tantas vezes que já rasgou na dobra.'],
];

// ---------------------------------------------------------------- o cofrinho
const COFRE: Item[] = [
  ['Moedas de prata', 'moeda', 'Moedas de prata empilhadas em montinhos de dez.'],
  ['Moeda furada', 'moeda', 'Uma moeda com um furo no meio, para usar de colar.'],
  ['Conta a receber', 'pagina', 'Um bilhete: FULANO DEVE TRÊS. O nome do fulano foi riscado de raiva.'],
  ['Saquinho vazio', 'saco', 'Um saquinho de moedas vazio. Alguém chegou antes.'],
];

// ---------------------------------------------------------------- os cômodos que mudam o baú e a cômoda
const BANHO: Item[] = [
  ['Toalha', 'capa', 'Uma toalha de linho grossa, ainda morna do sol.'],
  ['Óleo perfumado', 'gota', 'Um vidrinho de óleo com cheiro de rosa.'],
  ['Raspador', 'mao', 'Um estrígil de bronze, para raspar o óleo e a sujeira da pele.'],
  ['Sandálias de banho', 'etiqueta', 'Sandálias de madeira para não escorregar no chão molhado.'],
  ['Sabão de cinza', 'pedra', 'Um pedaço de sabão de cinza e gordura. Funciona, mas não cheira bem.'],
  ['Esponja do mar', 'gota', 'Uma esponja do mar, macia e cheia de buraquinhos.'],
];
const HOSPEDE: Item[] = [
  ['Chave de quarto', 'chave', 'Uma chave de ferro com um número riscado: 7.'],
  ['Capa esquecida', 'capa', 'Uma capa de viagem esquecida por algum hóspede apressado.'],
  ['Conta pendurada', 'pagina', 'Uma conta não paga: DOIS JANTARES, UM QUARTO, UMA CADEIRA QUEBRADA.'],
  ['Túnica de reserva', 'capa', 'Uma túnica limpa que a casa empresta para quem chega encharcado.'],
];
const TEMPLO: Item[] = [
  ['Velas novas', 'vela', 'Um pacote de velas de cera, ainda sem acender.'],
  ['Incenso', 'folha', 'Grãos de incenso embrulhados num pano. O cheiro passa pelo pano.'],
  ['Véu branco', 'capa', 'Um véu branco dobrado, para as cerimônias.'],
  ['Amuleto', 'estrela', 'Um amuleto de bronze em forma de estrela, preso numa tira de couro.'],
  ['Coroa de louro', 'coroa', 'Uma coroa de folhas de louro, já secando.'],
];
const ESTABULO: Item[] = [
  ['Escova de cavalo', 'mao', 'Uma escova de cerdas duras, cheia de pelo marrom.'],
  ['Rédea velha', 'corda', 'Uma rédea de couro rachado, esperando conserto.'],
  ['Ferradura', 'chave', 'Uma ferradura velha. Dizem que dá sorte pendurada de ponta para cima.'],
  ['Manta de cavalo', 'capa', 'Uma manta grossa para cobrir os bichos nas noites de inverno.'],
];
const GUARDA: Item[] = [
  ['Escudo velho', 'escudo', 'Um escudo amassado de muitas lutas. Ainda serve.'],
  ['Corda de amarrar', 'corda', 'Uma corda grossa, para amarrar as coisas no lugar.'],
  ['Lanterna da ronda', 'lanterna', 'A lanterna da ronda da noite, com a vela pela metade.'],
  ['Capa da guarda', 'capa', 'A capa vermelha da guarda, com o remendo de uma briga antiga.'],
];

// ---------------------------------------------------------------- 20/12: o barril e o forno
const BARRIL: Item[] = [
  ['Água fresca', 'gota', 'Água de poço, fresquinha. Tem uma concha boiando para quem tiver sede.'],
  ['Azeitonas', 'saco', 'Azeitonas na salmoura, pretas e verdes. Tem uma faltando: alguém já provou.'],
  ['Vinagre', 'gota', 'Vinagre forte. Só de abrir a tampa, o nariz arde.'],
  ['Peixe salgado', 'saco', 'Peixe no sal, em camadas. Dura o inverno inteiro.'],
  ['Trigo', 'saco', 'O barril está cheio de trigo até a boca. Um ratinho fugiu quando a tampa abriu.'],
  ['Mel', 'gota', 'Mel grosso e escuro. Tem uma colher grudada no fundo.'],
  ['Maçãs', 'saco', 'Maçãs guardadas na palha, para não estragar.'],
  ['Vinho tinto', 'gota', 'Vinho escuro até quase a boca. O cheiro é tão forte que dá para ficar tonto só de olhar.'],
  ['Azeite', 'gota', 'Azeite verde-dourado, grosso. Uma gota escorreu pela beirada e virou trilha de formiga.'],
  ['Cevada', 'saco', 'Cevada para o mingau e para os cavalos. Tem uma pá de madeira enterrada no meio.'],
  ['Lentilhas', 'saco', 'Lentilhas até a metade. Embaixo, alguém escondeu um pão inteiro.'],
  ['Água da chuva', 'gota', 'Água da chuva, guardada para lavar o chão. Uma folha boia bem no meio.'],
];
/** O barril que não tem nada: mas sempre diz alguma coisa (o Lucas: "abrir e não ter nada é chato"). */
const BARRIL_VAZIO: Item[] = [
  ['Cheiro de vinho', 'gota', 'Vazio. Só ficou o cheiro de vinho velho, e uma mancha roxa no fundo.'],
  ['Teia de aranha', 'corda', 'Vazio, a não ser por uma aranha que olhou para você muito ofendida.'],
  ['Eco', 'sino', 'Vazio. Você fala OI lá dentro e o barril responde OI, OI, oi.'],
];
/** O barril da oficina, da forja e do depósito (lá dentro não tem comida). */
const BARRIL_OFICINA: Item[] = [
  ['Pregos', 'saco', 'Pregos de ferro de todos os tamanhos, misturados. Achar o certo leva a manhã inteira.'],
  ['Serragem', 'saco', 'Serragem cheirosa até a boca. Boa para forrar o chão quando a cola derrama.'],
  ['Água de esfriar', 'gota', 'Água escura para esfriar o ferro quente. Faz TSSSS quando o ferreiro mergulha.'],
  ['Piche', 'gota', 'Piche preto e grudento, para tapar o casco dos barcos. Não ponha o dedo!'],
  ['Sucata', 'engrenagem', 'Pedaços de ferro velho: dobradiças, argolas, um prego que parece um peixe.'],
  ['Cavacos de madeira', 'folha', 'Lascas e cavacos de madeira. Acendem o fogo num instante.'],
  ['Água fresca', 'gota', 'Água fresquinha para quem trabalha no calor. Tem um caneco pendurado na beirada.'],
];
/** O barril da adega, da taberna e da cozinha grande (vinho, azeite, comida guardada). */
const BARRIL_ADEGA: Item[] = [
  ['Vinho tinto', 'gota', 'Vinho escuro até quase a boca. O cheiro é tão forte que dá para ficar tonto só de olhar.'],
  ['Vinho branco', 'gota', 'Vinho claro e doce, guardado para as festas. O taberneiro marcou o nível com um risco.'],
  ['Azeite', 'gota', 'Azeite verde-dourado, grosso. Uma gota escorreu pela beirada e virou trilha de formiga.'],
  ['Peixe salgado', 'saco', 'Peixe no sal, em camadas. Dura o inverno inteiro.'],
  ['Azeitonas', 'saco', 'Azeitonas na salmoura, pretas e verdes. Tem uma faltando: alguém já provou.'],
  ['Vinagre', 'gota', 'Vinagre forte. Só de abrir a tampa, o nariz arde.'],
];
const FORNO: Item[] = [
  ['Pão redondo', 'saco', 'Um pão redondo, cortado em oito pedaços antes de assar. Ainda quente.'],
  ['Bolo de mel', 'saco', 'Um bolinho de mel e queijo. Cheira tão bem que dá vontade de pegar.'],
  ['Lentilha', 'gota', 'Uma panela de lentilha esquecida no canto. Já está quase grudando.'],
  ['Brasas', 'estrela', 'Só brasas vermelhas e cinza. O forno está esquentando para amanhã.'],
  ['Figos assados', 'saco', 'Figos assados com mel. A casca está queimadinha de propósito.'],
];

/** O tipo de móvel: o que se guarda nele. */
export type JeitoDoGuardado = 'livros' | 'roupa' | 'bau' | 'comida' | 'papeis' | 'ferramentas' | 'viagem' | 'cofre' | 'barril' | 'forno';
export function jeitoDoMovel(movel: string, tipo: Guardado['tipo']): JeitoDoGuardado {
  if (tipo === 'barril') return 'barril';
  if (tipo === 'forno') return 'forno';
  if (tipo === 'despensa') return 'comida';
  if (tipo === 'estante' || movel === 'caixote-livros') return 'livros';
  if (movel === 'arquivo-gaveteiro' || movel === 'arquivo-processos' || movel === 'gaveta-lacrada') return 'papeis';
  if (movel === 'cofrinho') return 'cofre';
  if (movel === 'bau-viajante' || movel === 'malas-viajantes') return 'viagem';
  if (movel === 'bau-pecas') return 'ferramentas';
  if (movel === 'comoda') return 'roupa';
  return 'bau';
}
/** O que pode ter dentro de cada jeito de móvel (para o teste conferir que a estante só tem livro...). */
export const DENTRO_DE: Record<JeitoDoGuardado, Item[]> = {
  livros: [...LIVROS, ...LIVRO_DO_COMODO.flatMap(([, l]) => l)],
  roupa: [...ROUPA, ...BANHO, ...HOSPEDE],
  bau: [...BAU, ...FERRAMENTAS, ...BANHO, ...TEMPLO, ...ESTABULO, ...GUARDA],
  comida: COMIDA,
  papeis: PAPEIS,
  ferramentas: FERRAMENTAS,
  viagem: VIAGEM,
  cofre: COFRE,
  barril: [...BARRIL, ...BARRIL_VAZIO, ...BARRIL_OFICINA, ...BARRIL_ADEGA],
  forno: FORNO,
};

/** Qual lista combina com o móvel e o cômodo (pelo nome dele e o do prédio). */
function listaDo(predio: string, comodo: string, movel: string, tipo: Guardado['tipo']): Item[] {
  const n = comodo.toLowerCase();
  const pr = predio.toLowerCase();
  const jeito = jeitoDoMovel(movel, tipo);
  if (jeito === 'livros') return [...LIVROS, ...(LIVRO_DO_COMODO.find(([re]) => re.test(n))?.[1] ?? [])];
  if (jeito === 'barril') {
    if (/oficina|forja|ferraria|serraria|ateli|depósito|deposito|armazém|armazem|trabalho|olaria|marcen|carpint|encanad|moinho|funil|roda|máquina|maquina/.test(n) || /oficina|forja|ferraria|carpint|olaria|moinho/.test(pr)) return BARRIL_OFICINA;
    if (/adega|taberna|taverna|caneco|cozinha|copa|despensa/.test(n) || /taberna|taverna|hospedaria/.test(pr)) return BARRIL_ADEGA;
    return BARRIL;
  }
  if (jeito !== 'roupa' && jeito !== 'bau') return DENTRO_DE[jeito];
  const banho = /banho|terma|vestiá|vestia|massag|vapor|piscina/.test(n) || /termas/.test(pr);
  if (jeito === 'roupa') {
    if (banho) return [...ROUPA.slice(0, 4), ...BANHO];
    if (/hospedaria|pousada|estalagem|taverna|taberna/.test(pr) && /quarto/.test(n)) return [...ROUPA, ...HOSPEDE];
    return ROUPA;
  }
  if (/oficina|forja|ferraria|serraria|ateli|depósito|deposito|armazém|armazem|trabalho|olaria|loja/.test(n)) return FERRAMENTAS;
  if (banho) return BANHO;
  if (/templo|altar|santu|capela|sagrad/.test(n) || /templo/.test(pr)) return TEMPLO;
  if (/estábulo|estabulo|baia|celeiro|galinh|pombal|arreio|palheiro/.test(n)) return ESTABULO;
  if (/guarda|quartel|posto|arma|vigia|capitão|capitao|dormitório da guarda/.test(n)) return GUARDA;
  return BAU;
}

/** O nome do móvel (com o artigo). */
function nomeDoMovel(movel: string, tipo: Guardado['tipo']): string {
  if (movel === 'comoda') return 'A cômoda';
  if (movel === 'despensa') return 'A despensa';
  if (movel === 'armario-comida') return 'O armário da comida';
  if (tipo === 'barril') return 'O barril';
  if (tipo === 'forno') return 'O forno';
  if (movel.startsWith('armario')) return 'O armário';
  if (movel === 'arquivo-gaveteiro' || movel === 'arquivo-processos') return 'O arquivo';
  if (movel === 'gaveta-lacrada') return 'O gaveteiro lacrado';
  if (movel === 'cofrinho') return 'O cofrinho';
  if (movel === 'caixa-lembrancas') return 'A caixa de lembranças';
  if (movel === 'caixote-livros') return 'O caixote de livros';
  if (movel === 'malas-viajantes') return 'As malas';
  if (tipo === 'estante') return 'A estante';
  return 'O baú';
}

const PARTES: Record<Guardado['tipo'], string[]> = {
  bau: ['em cima', 'no fundo'],
  gaveteiro: ['gaveta de cima', 'gaveta do meio', 'gaveta de baixo'],
  estante: ['em cima', 'no meio', 'embaixo'],
  despensa: ['prateleira de cima', 'prateleira do meio', 'no chão'],
  barril: ['dentro'],
  forno: ['na pedra quente'],
};

/** Um número da sorte que é sempre o mesmo para o mesmo texto. */
function semente(t: string) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/** O que tem dentro de um móvel de guardar que a planta não descreveu. */
export function guardadoDaCasa(predio: string, comodo: string, movel: string, tipo: Guardado['tipo'], chave: string): Guardado {
  const s = semente(chave);
  const lista = [...listaDo(predio, comodo, movel, tipo)];
  // embaralha e vai tirando: nada se repete no mesmo móvel
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(s() * (i + 1));
    [lista[i], lista[j]] = [lista[j]!, lista[i]!];
  }
  // o barril: de vez em quando está vazio, mas diz alguma coisa com graça (nunca abre sem nada)
  const vazio = tipo === 'barril' && s() < 0.2;
  if (vazio) lista.unshift(BARRIL_VAZIO[Math.floor(s() * BARRIL_VAZIO.length)]!);
  const partes = PARTES[tipo].map((nome, i, todas) => {
    // a última parte às vezes fica vazia (nem todo canto tem coisa guardada)
    const n = vazio ? 1 : todas.length > 1 && i === todas.length - 1 && s() < 0.3 ? 0 : 1 + Math.floor(s() * 2);
    const itens: ItemGuardado[] = lista.splice(0, n).map(([nomeItem, icone, texto]) => ({ nome: nomeItem, icone, texto }));
    return { nome, itens };
  });
  const de = /^[^ ]*a( |$)/i.test(comodo) && !/^(sofá|dia|mapa)/i.test(comodo) ? 'da' : 'do';
  // a estante é cheia de livros de verdade (10/12/2026): cada prateleira ganha os dela, para ler
  if (tipo === 'estante') {
    const jaTem = partes.flatMap((pt) => pt.itens).filter(ehLivro).length;
    const livros = livrosSorteados(comodo, chave, partes.length, jaTem);
    return { titulo: `${nomeDoMovel(movel, tipo)} ${de} ${comodo}`, tipo, partes: partes.map((pt, i) => ({ ...pt, livros: livros[i] ?? [] })) };
  }
  return { titulo: `${nomeDoMovel(movel, tipo)} ${de} ${comodo}`, tipo, partes };
}

/**
 * A cor do que enche o barril (o fundo que se vê por baixo das coisas): vinho roxo, azeite dourado, água
 * azul, grão palha... Pelo nome da primeira coisa de dentro; sem nada que combine, fica a madeira escura.
 */
export function corDoRecheio(itens: Pick<ItemGuardado, 'nome'>[]): string | null {
  const n = (itens.find((i) => i.nome !== 'De perto')?.nome ?? '').toLowerCase();
  if (/vinho|uva/.test(n)) return '#5a1e3a';
  if (/azeite|óleo|oleo|mel/.test(n)) return '#b8902a';
  if (/água|agua|chuva/.test(n)) return '#3a6a8a';
  if (/vinagre|salmoura|azeitona/.test(n)) return '#6a6a3a';
  if (/trigo|grão|grao|cevada|farinha|lentilha|feijão|feijao/.test(n)) return '#c8a860';
  if (/peixe|sal\b|garum/.test(n)) return '#c8c0b0';
  if (/maçã|maca|palha/.test(n)) return '#c8a050';
  if (/prego|ferro|sucata/.test(n)) return '#5a5650';
  if (/serragem|lasca|cavaco/.test(n)) return '#d8b070';
  if (/piche|breu/.test(n)) return '#1e1a18';
  return null;
}
