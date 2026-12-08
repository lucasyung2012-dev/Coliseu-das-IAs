import type { Guardado, ItemGuardado } from './romaNova';

/**
 * O QUE TEM GUARDADO NOS MÓVEIS (08/12/2026, o Lucas: os baús que não abriam). Todo baú, cômoda, despensa,
 * armário e estante das casas abre. Onde a planta não diz o que tem dentro, entra o que se guarda naquele
 * tipo de cômodo (no quarto, roupa e cartas; na cozinha, comida; na oficina, ferramenta...), sorteado sempre
 * igual para o mesmo móvel (a semente é o prédio e o lugar). Os desenhos são os de Icones.tsx.
 * Os nomes e os textos são RASCUNHO para o Lucas reescrever.
 */

type Item = [nome: string, icone: string, texto: string];

const QUARTO: Item[] = [
  ['Túnica dobrada', 'capa', 'Uma túnica limpa, dobrada em quatro. Cheira a sabão de cinza.'],
  ['Cobertor de lã', 'capa', 'Um cobertor grosso para as noites frias. Tem um remendo em forma de estrela.'],
  ['Cartas amarradas', 'pagina', 'Um maço de cartas amarradas com barbante. A de cima diz: VOLTO NO VERÃO.'],
  ['Boneco de pano', 'boneco', 'Um boneco de pano com um olho de botão só. Alguém dorme com ele ainda.'],
  ['Pente de osso', 'mao', 'Um pente de osso com dois dentes quebrados.'],
  ['Fita de cabelo', 'etiqueta', 'Uma fita colorida, bem gasta de tanto usar.'],
  ['Moedas escondidas', 'moeda', 'Três moedas embrulhadas num paninho. Guardadas para um dia especial.'],
  ['Sandálias de festa', 'etiqueta', 'Um par de sandálias quase novas. Só saem daqui em dia de festa.'],
  ['Desenho de criança', 'quadro', 'Um desenho de carvão: uma casa, um sol e um gladiador enorme.'],
  ['Pedrinha lisa', 'pedra', 'Uma pedrinha lisa do rio. Ninguém lembra por que ela é importante, mas ninguém joga fora.'],
  ['Presente embrulhado', 'presente', 'Um presente embrulhado em pano. Tem um bilhete: NÃO ABRIR ANTES DO ANIVERSÁRIO.'],
  ['Capa de chuva', 'capa', 'Uma capa de lã encerada. Para os dias em que o céu de Roma resolve chorar.'],
];
const COZINHA: Item[] = [
  ['Queijo de cabra', 'gota', 'Um queijo embrulhado em folha de figo, guardado longe dos ratos.'],
  ['Pote de mel', 'gota', 'Um pote de mel com uma colher dentro. Alguém anda roubando de colherada.'],
  ['Azeitonas', 'folha', 'Um pote de azeitonas em salmoura. O cheiro sobe quando abre.'],
  ['Tomates', 'tomate', 'Tomates maduros, bem vermelhos. Vieram do mercado hoje cedo.'],
  ['Saco de farinha', 'saco', 'Farinha de trigo para o pão de amanhã. Tem uma marca de mão em cima.'],
  ['Sal grosso', 'saco', 'Um saquinho de sal grosso. Vale quase tanto quanto moeda.'],
  ['Ervas secas', 'folha', 'Um maço de alecrim e louro amarrado com linha.'],
  ['Panos de prato', 'capa', 'Panos de prato lavados, dobrados certinho.'],
  ['Lentilhas', 'saco', 'Um saco de lentilhas. Dá para fazer sopa para a rua inteira.'],
  ['Garrafa de azeite', 'gota', 'Um vidro de azeite verde. O melhor da casa, só para os dias bons.'],
  ['Figos secos', 'folha', 'Figos secos enfiados num barbante. Doces como mel.'],
  ['Colher de pau', 'mao', 'Uma colher de pau com a ponta queimada de tanto mexer panela.'],
];
const OFICINA: Item[] = [
  ['Martelo pequeno', 'mao', 'Um martelo de cabo gasto. O dono segura sempre no mesmo lugar.'],
  ['Pregos', 'saco', 'Um saquinho de pregos de ferro, uns tortos, uns retos.'],
  ['Rolo de corda', 'corda', 'Uma corda forte, enrolada direitinho.'],
  ['Retalhos', 'capa', 'Retalhos de pano e couro. Tudo serve para alguma coisa.'],
  ['Lima de ferro', 'mao', 'Uma lima para alisar o que ficou áspero.'],
  ['Lista de encomendas', 'pagina', 'Uma lista de encomendas. Metade está riscada, metade está atrasada.'],
  ['Moedas do dia', 'moeda', 'O que entrou hoje, ainda sem contar.'],
  ['Chave velha', 'chave', 'Uma chave de ferro grande. Ninguém lembra mais de que porta ela é.'],
  ['Pedra de amolar', 'pedra', 'Uma pedra lisa para afiar ferramenta. Tem um sulco no meio de tanto uso.'],
  ['Lamparina reserva', 'lanterna', 'Uma lamparina para quando a encomenda atrasa e o trabalho vai até a noite.'],
];
const ESTUDO: Item[] = [
  ['Rolo de pergaminho', 'pagina', 'Um rolo cheio de anotações na margem, com letra miúda.'],
  ['Livro grosso', 'livro', 'Um livro pesado de capa de couro. A última página foi arrancada.'],
  ['Tabuinhas de cera', 'quadro', 'Tabuinhas de cera com contas feitas e refeitas.'],
  ['Tinteiro', 'gota', 'Um tinteiro de barro, quase vazio. A tinta preta mancha os dedos.'],
  ['Penas de escrever', 'folha', 'Penas de ganso, umas novas e umas mastigadas na ponta.'],
  ['Selo de cera', 'etiqueta', 'Um selo de bronze com uma coruja. Para fechar as cartas importantes.'],
  ['Mapa dobrado', 'pagina', 'Um mapa de Roma dobrado muitas vezes. Tem um X perto do rio.'],
  ['Ampulheta', 'relogio', 'Uma ampulheta pequena para saber quanto tempo falta para parar de estudar.'],
  ['Livro de histórias', 'livro', 'Um livro de histórias de heróis. A página do gladiador está marcada.'],
  ['Carta lacrada', 'pagina', 'Uma carta ainda lacrada. Ninguém teve coragem de abrir.'],
];
const SALA: Item[] = [
  ['Lamparina boa', 'lanterna', 'A lamparina de bronze, a bonita. Só acende quando tem visita.'],
  ['Jogo de pedras', 'pedra', 'O tabuleiro e as pedrinhas do jogo do moinho. A casa joga depois do jantar.'],
  ['Sininho', 'sino', 'Um sininho para chamar todo mundo para a mesa.'],
  ['Moedas da casa', 'moeda', 'As moedas das contas da semana, separadas em montinhos.'],
  ['Retrato pequeno', 'quadro', 'Um retrato pintado de um avô sério, de nariz comprido.'],
  ['Toalha de festa', 'capa', 'A toalha de mesa bordada. Só sai daqui em dia de festa.'],
  ['Copos de barro', 'gota', 'Copos de barro empilhados, um de cada cor.'],
  ['Presente esquecido', 'presente', 'Um presente embrulhado que alguém trouxe e ninguém abriu.'],
  ['Livro de visitas', 'livro', 'Os nomes de quem passou por aqui. Um deles assinou só com um desenho de leão.'],
  ['Fio de contas', 'estrela', 'Um colar de contas de vidro azul. Brilha na luz da janela.'],
];
const TEMPLO: Item[] = [
  ['Velas novas', 'lanterna', 'Um pacote de velas de cera, ainda sem acender.'],
  ['Incenso', 'folha', 'Grãos de incenso embrulhados num pano. O cheiro passa pelo pano.'],
  ['Oferenda', 'presente', 'Um bolinho de mel deixado para os deuses. Alguém deu uma mordidinha.'],
  ['Amuleto', 'estrela', 'Um amuleto de bronze em forma de estrela, preso numa tira de couro.'],
  ['Pedido escrito', 'pagina', 'Um pedido escrito numa tabuinha: QUE O MEU IRMÃO VOLTE PARA CASA.'],
  ['Moedas de promessa', 'moeda', 'Moedas deixadas em promessa. Ninguém mexe nelas.'],
  ['Sino de bronze', 'sino', 'Um sininho para começar a cerimônia.'],
  ['Coroa de louro', 'coroa', 'Uma coroa de folhas de louro, já secando.'],
];
const BANHO: Item[] = [
  ['Toalha', 'capa', 'Uma toalha de linho grossa, ainda morna do sol.'],
  ['Óleo perfumado', 'gota', 'Um vidrinho de óleo com cheiro de rosa.'],
  ['Raspador', 'mao', 'Um estrígil de bronze, para raspar o óleo e a sujeira da pele.'],
  ['Sandálias de banho', 'etiqueta', 'Sandálias de madeira para não escorregar no chão molhado.'],
  ['Sabão de cinza', 'pedra', 'Um pedaço de sabão de cinza e gordura. Funciona, mas não cheira bem.'],
  ['Esponja do mar', 'gota', 'Uma esponja do mar, macia e cheia de buraquinhos.'],
  ['Pente de marfim', 'mao', 'Um pente de marfim. Alguém esqueceu aqui depois do banho.'],
];
const HOSPEDARIA: Item[] = [
  ['Chave de quarto', 'chave', 'Uma chave de ferro com um número riscado: 7.'],
  ['Caneca', 'gota', 'Uma caneca de barro com a borda lascada.'],
  ['Dados de osso', 'pedra', 'Três dados de osso. Um deles cai sempre no seis, desconfiado.'],
  ['Conta pendurada', 'pagina', 'Uma conta não paga: DOIS JANTARES, UM QUARTO, UMA CADEIRA QUEBRADA.'],
  ['Moedas de viajante', 'moeda', 'Moedas de terras distantes, com caras que ninguém conhece.'],
  ['Capa esquecida', 'capa', 'Uma capa de viagem esquecida por algum hóspede apressado.'],
  ['Mapa de estrada', 'pagina', 'Um mapa da Via Ápia com as pousadas marcadas.'],
  ['Lanterna de viagem', 'lanterna', 'Uma lanterna de latão para andar de noite na estrada.'],
];
const ESTABULO: Item[] = [
  ['Escova de cavalo', 'mao', 'Uma escova de cerdas duras, cheia de pelo marrom.'],
  ['Aveia', 'saco', 'Um saco de aveia. Os bichos sabem quando ele é aberto.'],
  ['Rédea velha', 'corda', 'Uma rédea de couro rachado, esperando conserto.'],
  ['Ferradura', 'chave', 'Uma ferradura velha. Dizem que dá sorte pendurada de ponta para cima.'],
  ['Cenouras', 'tomate', 'Cenouras para os cavalos. Uma já foi mordida.'],
];
const GUARDA: Item[] = [
  ['Escudo velho', 'escudo', 'Um escudo amassado de muitas lutas. Ainda serve.'],
  ['Corda de amarrar', 'corda', 'Uma corda grossa, para amarrar as coisas no lugar.'],
  ['Lista de vigia', 'pagina', 'A lista de quem vigia em cada noite. Um nome aparece em todas.'],
  ['Lanterna da ronda', 'lanterna', 'A lanterna da ronda da noite, com a vela pela metade.'],
  ['Pão duro', 'saco', 'Um pedaço de pão duro para a fome da madrugada.'],
];
const GERAL: Item[] = [
  ['Embrulho de pano', 'saco', 'Um embrulho de pano amarrado. Dentro, mais panos.'],
  ['Corda', 'corda', 'Um rolo de corda. Sempre tem um rolo de corda em algum lugar.'],
  ['Moeda perdida', 'moeda', 'Uma moeda solta no fundo, perdida há muito tempo.'],
  ['Bilhete', 'pagina', 'Um bilhete dobrado: NÃO ESQUECER DE FECHAR A JANELA.'],
  ['Lamparina apagada', 'lanterna', 'Uma lamparina sem óleo, esperando o dia de encher.'],
  ['Pedra bonita', 'pedra', 'Uma pedra de veios coloridos, guardada só porque é bonita.'],
  ['Chave pequena', 'chave', 'Uma chave pequenininha. Talvez abra alguma caixinha por aí.'],
  ['Saquinho de sementes', 'saco', 'Sementes de flor para plantar quando chegar a primavera.'],
];

/** Qual lista combina com o cômodo (pelo nome dele e o do prédio). */
function listaDo(predio: string, comodo: string, movel: string): Item[] {
  const n = `${comodo} ${movel}`.toLowerCase();
  const pr = predio.toLowerCase();
  if (/cozinha|copa|despensa|padaria|forno|refeit|comer|jantar|banquete/.test(n) || movel === 'despensa') return COZINHA;
  if (/quarto|dormit|alcova|cama|sótão|sotao|beliche/.test(n)) return /hospedaria|pousada|estalagem|taverna/.test(pr) ? HOSPEDARIA : QUARTO;
  if (/livr|estudo|arquivo|biblio|escola|escri|copista|registro|tabul|leitura|aula|contas/.test(n)) return ESTUDO;
  if (/templo|altar|santu|capela|oráculo|oraculo|sagrad/.test(n) || /templo/.test(pr)) return TEMPLO;
  if (/banho|terma|vestiá|vestia|sauna|vapor|piscina/.test(n) || /termas/.test(pr)) return BANHO;
  if (/estábulo|estabulo|baia|cavala|celeiro|galinh|pombal/.test(n)) return ESTABULO;
  if (/guarda|quartel|posto|arma|vigia/.test(n)) return GUARDA;
  if (/oficina|forja|serraria|ateli|loja|depósito|deposito|armazém|armazem|trabalho|ferraria|olaria/.test(n)) return OFICINA;
  if (/hospedaria|pousada|taverna|estalagem/.test(pr)) return HOSPEDARIA;
  if (/sala|átrio|atrio|recepç|recepc|entrada|salão|salao|corredor|varanda|terraço|terraco/.test(n)) return SALA;
  return GERAL;
}

/** O nome do móvel (com o artigo). */
function nomeDoMovel(movel: string, tipo: Guardado['tipo']): string {
  if (movel === 'comoda') return 'A cômoda';
  if (movel === 'despensa') return 'A despensa';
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
  const lista = [...listaDo(predio, comodo, movel)];
  // embaralha e vai tirando: nada se repete no mesmo móvel
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(s() * (i + 1));
    [lista[i], lista[j]] = [lista[j]!, lista[i]!];
  }
  const partes = PARTES[tipo].map((nome, i, todas) => {
    // a última parte às vezes fica vazia (nem todo canto tem coisa guardada)
    const n = i === todas.length - 1 && s() < 0.3 ? 0 : 1 + Math.floor(s() * 2);
    const itens: ItemGuardado[] = lista.splice(0, n).map(([nomeItem, icone, texto]) => ({ nome: nomeItem, icone, texto }));
    return { nome, itens };
  });
  const de = /^[^ ]*a( |$)/i.test(comodo) && !/^(sofá|dia|mapa)/i.test(comodo) ? 'da' : 'do';
  return { titulo: `${nomeDoMovel(movel, tipo)} ${de} ${comodo}`, tipo, partes };
}
