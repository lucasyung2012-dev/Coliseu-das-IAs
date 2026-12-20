import type { Fala } from '../historia/roteiro';
import { avisarMudancaRoma } from '@/game/dadosRoma';

/**
 * AS MISSÕES DOS FORAGIDOS (06/12/2026, o plano: "os foragidos como os Estranhos do Red Dead").
 * Versão curta: quando você acha um foragido, ele pede uma coisa que perdeu em outro canto de Roma. A
 * coisa já está lá desde o começo (antes do pedido é só um objeto estranho no chão). Achando depois do
 * pedido, a missão fecha e o foragido ajuda: o Ferrolho abre o portão de tranca do Ludus (o atalho), e
 * os outros ajudam do jeito deles. As missões feitas ficam numa chave própria (fora do save).
 * Falas em rascunho (o Lucas reescreve).
 */
export const CHAVE_MISSOES = 'coliseu.roma-nova.missoes';

export interface Missao {
  /** O foragido que pede. */
  foragido: string;
  /** A 2ª ou a 3ª missão dele (sem nada: a 1ª, a que ele pede quando é achado). */
  etapa?: 2 | 3;
  /** O que ele fala quando volta ao beco, antes do pedido (só na 2ª e na 3ª). */
  volta?: string;
  /** Perto da porta deste prédio do mapa novo (no lugar de `perto`). */
  pertoDe?: string;
  /** Bem neste ponto do mapa novo (sem procurar um canto escondido): a porta da casa do Brutus, por exemplo. */
  exato?: [number, number];
  /** Quantas peças a missão dá (vai para o save da história, uma vez só). */
  pecas?: number;
  /** Como ele ajuda depois (o caderno mostra). */
  ajuda?: string;
  /** O que ele pede (vai no fim da conversa com ele). */
  pedido: string;
  /** Onde fica a coisa (perto disso; no mapa de antes, menos quando novo = true). Com `pertoDe`, não usa. */
  perto?: [number, number];
  novo?: boolean;
  /** A coisa no chão antes do pedido. */
  antes: string;
  /** Achou depois do pedido: o que acontece e como ele ajuda. */
  feito: string[];
  /** Um caminho fechado que abre de vez (o atalho). */
  abre?: string;
}

export const MISSOES: Missao[] = [
  {
    foragido: 'foragido-ferrolho',
    ajuda: 'o portão de tranca do Ludus ficou aberto',
    pedido: 'Perdi a minha chave-mestra num beco da Baixada, perto de um bueiro. Acha para mim? Eu te devo um portão.',
    perto: [146, 36],
    antes: 'Uma chave de ferro enorme, cheia de dentes, caída perto do bueiro. Grande demais para qualquer porta daqui.',
    feito: ['A chave-mestra do Ferrolho! Ela é tão pesada que puxa a mão para baixo.', 'De noite, alguém pega a chave do seu cinto sem você ver. De manhã, o portão de tranca do Ludus está aberto, e um bilhete preso nele: "Te devia um portão. F."'],
    abre: 'portao-ludus',
  },
  {
    foragido: 'foragido-pavio',
    ajuda: 'distrai as rondas com uma luzinha',
    pedido: 'Me arruma um pavio novo? As Lamparinas do Fórum jogam fora os bons. Com um pavio eu distraio qualquer ronda.',
    perto: [98, 70],
    antes: 'Um rolinho de pavio de lamparina, quase novo, jogado num canto. Ainda cheira a óleo.',
    feito: ['O pavio para o Pavio. Ele vai gostar.', 'Daqui em diante, de noite, de vez em quando uma luzinha acende longe e os guardas correm para ver. Quando voltam, já não tem ninguém. É o Pavio ajudando.'],
  },
  {
    foragido: 'foragido-tecla',
    ajuda: 'contou da Guerra das Ideias',
    pedido: 'A página que o Censor mandou apagar... eu escrevi uma cópia e perdi perto da Biblioteca. Se achar, lê. Mas lê baixinho.',
    perto: [44, 48],
    antes: 'Uma folha dobrada em quatro, presa embaixo de uma pedra. Está escrito "NÃO LEIA" do lado de fora.',
    feito: ['A página da Tecla. Dentro, com letra caprichada: "Antes da Lei, havia uma Guerra das Ideias. Ninguém ganhou. Por isso inventaram que só uma resposta podia existir."', 'Embaixo, menor: "Antes de ser o Censor, ele tinha outro nome: Guardião Zero. Ele cuidava da Biblioteca, igual ao Cassius."'],
  },
  {
    foragido: 'foragido-garoa',
    ajuda: 'o mapa dos caixotes',
    pedido: 'O mapa dos caixotes caiu do meu bolso no cais. Sem ele os livros vão parar no barco errado.',
    perto: [56, 106],
    antes: 'Um pedaço de couro com riscos de giz: caixotes, setas e um olho desenhado em alguns deles.',
    feito: ['O mapa dos caixotes da Garoa.', 'Agora dá para saber: os caixotes com o olho de barco pintado levam livros para Óstia. Os com três estrelas voltam vazios, para buscar mais.'],
  },
  {
    foragido: 'foragido-bigorna',
    ajuda: 'o recado chegou no Brutus',
    pedido: 'Tem um recado meu para o Brutus embaixo de uma pedra no pátio do Ludus. Eu não posso entrar. Lê para ele?',
    perto: [281, 177],
    novo: true,
    antes: 'Uma tabuinha de cera escondida embaixo de uma pedra solta. Fechada com um nó de corda de forja.',
    feito: ['O recado da Bigorna para o Brutus: "Ainda bato o ferro do jeito que você ensinou. Não me esqueça. B."', 'Quando você conta, o Brutus fica quieto um tempão. Depois diz só: "Ela batia torto. Mas batia com vontade." E sorri, pela primeira vez em muito tempo.'],
  },
  {
    foragido: 'foragido-parafusinha',
    ajuda: 'a chavinha de dentro da máquina',
    pedido: 'Preciso de uma mola de bronze. Tem uma solta no Bairro das Máquinas. Com ela eu faço a chave de dentro da máquina.',
    perto: [16, 96],
    novo: true,
    antes: 'Uma mola de bronze, brilhante, pulando sozinha de vez em quando. Parece viva.',
    feito: ['A mola da Parafusinha.', 'Dias depois, aparece no seu bolso uma chavinha de bronze com um bilhete: "Abre a máquina por dentro. Guarda para quando precisar. P." (A chave vai servir lá na frente.)'],
  },
];

/**
 * A 2ª E A 3ª MISSÃO DE CADA FORAGIDO (10/12/2026, docs/PLANO-LUDUS-FORJA.md §7 e PLANO-CIDADE-VIVA §4: "como os
 * Estranhos do Red Dead"). Feita uma missão, na noite seguinte o foragido volta ao mesmo beco e pede outra coisa.
 * A coisa já está no mapa desde o começo (antes do pedido, é só uma coisa estranha), sempre perto de um lugar que
 * existe na Roma nova. Cada missão paga peças (uma vez só, no save da história) e o foragido ajuda de um jeito novo.
 * Falas em RASCUNHO (o Lucas reescreve).
 */
export const MISSOES_SEGUINTES: Missao[] = [
  // ---------------------------------------------------------------- Ferrolho: os portões
  {
    foragido: 'foragido-ferrolho', etapa: 2, pertoDe: 'recanto-beco-chaves', pecas: 8,
    volta: 'Psiu! Sou eu de novo. O portão do Ludus abriu bonito, né? Agora eu quero abrir um que me incomoda faz tempo.',
    pedido: 'O Clávio das chaves fez a chave nova do jardim do Palatino. O molde de cera ficou na janela dele, atrás do Coliseu. Me traz o molde?',
    antes: 'Um tijolinho de cera com o formato de uma chave enorme, esquecido no parapeito de uma janela. Tem uma coroa pequena desenhada no cabo.',
    feito: ['O molde da chave do jardim. A cera ainda está mole de um lado.', 'Na noite seguinte, o portão de ferro do jardim do Palatino amanhece aberto. Pendurado nele, um pedaço de cera com um F riscado.'],
    abre: 'portao-palatino',
    ajuda: 'o portão do jardim do Palatino ficou aberto',
  },
  {
    foragido: 'foragido-ferrolho', etapa: 3, pertoDe: 'hospedaria', pecas: 12,
    volta: 'Ainda dá para ouvir o portão do jardim rangendo? É música para mim. Agora é coisa séria.',
    pedido: 'O meu molho de chaves do Coliseu ficou na Hospedaria dos Lutadores, no dia em que eu fugi. Sem ele eu não durmo direito. Busca para mim?',
    antes: 'Um molho de chaves de ferro, cada uma com um número, enfiado num buraco do muro. Falta a chave de número 1.',
    feito: ['O molho de chaves do Coliseu. São quarenta chaves. Nenhuma tem o número 1.', 'O Ferrolho conta as chaves de olho fechado: "Debaixo da arena tem uma porta que nenhuma chave minha abriu. De ferro, com três fechaduras. Se um dia vocês acharem a chave dela... me chama. Eu quero ver."'],
    ajuda: 'contou da porta de ferro debaixo da arena',
  },
  // ---------------------------------------------------------------- Pavio: as luzes
  {
    foragido: 'foragido-pavio', etapa: 2, pertoDe: 'ferraria', pecas: 8,
    volta: 'Ei! As rondas correram atrás da minha luzinha a semana inteira. Mas o pavio sozinho não acende. Falta o fogo.',
    pedido: 'O Vulcácio da ferraria joga fora as pedras de faísca que já lascaram. Para mim elas servem. Pega uma lá na Baixada?',
    antes: 'Uma pedra preta, lascada, caída na porta da ferraria. Quando bate no ferro, solta uma faísca azul.',
    feito: ['A pedra de faísca do Pavio. Tic, e sai uma faísca.', 'Dali em diante, de noite, os becos mais escuros da Baixada amanhecem com um lampião aceso. Ninguém sabe quem acende. As rondas acham que é assombração.'],
    ajuda: 'acende os lampiões dos becos escuros',
  },
  {
    foragido: 'foragido-pavio', etapa: 3, pertoDe: 'padaria', pecas: 12,
    volta: 'Agora a Baixada tem luz de noite. Mas eu sinto falta de uma coisa: o cheiro de pão queimando do meu jeito.',
    pedido: 'A minha pá de forno ainda está atrás da Padaria do Forno Velho. Foi ali que eu trabalhei. Me traz? Eu queria acender aquele forno uma última vez.',
    antes: 'Uma pá de forno de madeira, comprida, com a ponta preta de tanto fogo. Alguém gravou no cabo: "três jeitos".',
    feito: ['A pá do Pavio. Ainda tem farinha grudada.', 'Na manhã seguinte, na cozinha do Ludus, aparece uma cesta de pães: um redondo, um comprido e um em forma de estrela. Todos um pouquinho queimados. O Fabrício jura que não foi ele.'],
    ajuda: 'deixa pão (um pouco queimado) na cozinha do Ludus',
  },
  // ---------------------------------------------------------------- Tecla: as palavras
  {
    foragido: 'foragido-tecla', etapa: 2, pertoDe: 'tinteiro', pecas: 8,
    volta: 'Você leu a página? Baixinho? Que bom. Agora eu quero escrever de novo, mas a tinta do Censor some em três dias.',
    pedido: 'A Ênia das tintas faz uma tinta de nogueira que não apaga nunca. Ela deixa um vidrinho escondido para quem pede com educação. Busca para mim?',
    antes: 'Um vidrinho de tinta escura, quase preta, escondido atrás de um vaso. No rótulo: NÃO APAGA.',
    feito: ['A tinta que não apaga.', 'A Tecla começa a copiar a página apagada de novo, com letra miudinha. Uma cópia por noite. "Uma eles queimam. Cem, não dá."'],
    ajuda: 'copia a página apagada, uma por noite',
  },
  {
    foragido: 'foragido-tecla', etapa: 3, pertoDe: 'copistas', pecas: 12,
    volta: 'Já tenho trinta cópias. Trinta! Agora preciso de um lugar para elas, onde o Censor nunca olha.',
    pedido: 'Na Casa dos Copistas tem uma tábua solta no chão, embaixo da janela. Ninguém procura livro proibido na casa de quem copia a Lei. Abre a tábua para mim?',
    antes: 'Uma tábua do chão, embaixo da janela dos copistas, que balança quando pisa. Por baixo, um buraco seco e vazio.',
    feito: ['A tábua solta dos copistas. O buraco é do tamanho certo.', 'De manhã, o buraco está cheio de folhas dobradas em quatro, cada uma com "NÃO LEIA" do lado de fora. A Tecla deixou um bilhete em cima: "Agora, se apagarem uma, sobram vinte e nove."'],
    ajuda: 'escondeu as cópias na casa dos copistas',
  },
  // ---------------------------------------------------------------- Garoa: os barcos (e o Glauco)
  {
    foragido: 'foragido-garoa', etapa: 2, pertoDe: 'casa-barqueiro', pecas: 8,
    volta: 'Com o mapa certo, nenhum caixote se perdeu. Mas eu preciso avisar o barqueiro que hoje tem carga, e eu não posso aparecer no cais.',
    pedido: 'O Glauco, o barqueiro, deixa uma corda amarrada na porta de casa. Dois nós quer dizer "nada hoje". Dá o terceiro nó para mim?',
    antes: 'Uma corda de barco amarrada na argola da porta, com dois nós bem apertados e uma ponta sobrando, como se esperasse mais um.',
    feito: ['Três nós na corda do Glauco.', 'Bem tarde da noite, o barco do Glauco desce o rio sem lanterna, com caixotes cobertos de lona. Na volta, ele assobia a mesma música três vezes. É o sinal de que chegou tudo.'],
    ajuda: 'o Glauco leva os caixotes dela rio abaixo',
  },
  {
    foragido: 'foragido-garoa', etapa: 3, pertoDe: 'horreo', pecas: 12,
    volta: 'Chegou quase tudo em Óstia. Quase. Um caixote com o olho de barco não apareceu no esconderijo.',
    pedido: 'Acho que descarregaram ele no Hórreo do Trigo, lá em Óstia, no meio dos sacos. Vai olhar? O Glauco te leva de barco.',
    antes: 'Um caixote com um olho de barco pintado, escondido atrás dos sacos de trigo. A tampa está meio solta.',
    feito: ['O caixote perdido da Garoa. Dentro, embrulhados em pano encerado, livros secos. E um bilhete.', 'No bilhete: "Quando o farol de Óstia piscar três vezes seguidas, o mar está limpo de guarda. G." A Garoa vai saber o que fazer com isso.'],
    ajuda: 'sabe o sinal do farol de Óstia',
  },
  // ---------------------------------------------------------------- Bigorna: o Brutus
  {
    foragido: 'foragido-bigorna', etapa: 2, pertoDe: 'bronze', pecas: 8,
    volta: 'Você contou para ele? Ele sorriu? O Brutus? ...Então eu quero mais. Eu quero trabalhar de novo.',
    pedido: 'A Lei levou o meu martelo e jogou no monte de sucata da Fundição de Bronze, no Fórum. Tem um B gravado. Busca?',
    antes: 'Um martelo de forja jogado no meio de pedaços de estátua. No cabo, gasto de tanta mão, um B gravado.',
    feito: ['O martelo da Bigorna. Pesa mais do que parece.', 'Na outra noite, alguém deixa o martelo encostado no muro do Ludus, do lado de fora. De manhã, o Mestre Taurino acha todas as espadas da armaria afiadas. Ele finge que foi ele.'],
    ajuda: 'afia as espadas da armaria de noite',
  },
  {
    foragido: 'foragido-bigorna', etapa: 3, pertoDe: 'sala-brutus', exato: [293, 193], pecas: 12,
    volta: 'Eu fico aqui fora, olhando o portão. Todo dia. Eu não tenho coragem de perguntar.',
    pedido: 'Pergunta para o Brutus se eu posso voltar? Não fala com ele no pátio, que os aprendizes escutam. Deixa a minha moeda na porta da casa dele. Ele vai entender.',
    antes: 'Uma fresta na porta da Casa do Brutus, do tamanho certo para uma moeda. Dentro da fresta, encostada, uma moeda velha de bronze, igualzinha.',
    feito: ['Duas moedas na fresta da porta do Brutus. A dela e a que já estava lá.', 'Lá de dentro, a voz do Brutus, rabugenta: "Diz para ela que o portão de trás fica sem tranca de noite. Só de noite. E que ela ainda bate torto." Depois, mais baixo: "Pode voltar, Bigorna."'],
    ajuda: 'o Brutus deixou ela voltar (de noite)',
  },
  // ---------------------------------------------------------------- Parafusinha: as máquinas
  {
    foragido: 'foragido-parafusinha', etapa: 2, pertoDe: 'oficina-engrenagens', pecas: 8,
    volta: 'A chavinha ficou pronta! Agora eu estou fazendo uma coisa ainda melhor. Um passarinho! De corda!',
    pedido: 'Só falta uma engrenagem bem pequenininha. A Dédala joga fora as que nascem com um dente torto. Tem uma na porta da oficina dela. Pega?',
    antes: 'Uma engrenagem do tamanho de uma unha, com um dente torto. Brilha no chão como uma moedinha.',
    feito: ['A engrenagem do dente torto. Perfeita para um passarinho.', 'Dias depois, um passarinho de lata pousa na sua janela, bate as asas três vezes e vai embora. No pé dele, um bilhetinho: "FUNCIONOU!!! P."'],
    ajuda: 'manda recados com um passarinho de corda',
  },
  {
    foragido: 'foragido-parafusinha', etapa: 3, pertoDe: 'casa-automatos', pecas: 12,
    volta: 'O passarinho voa! Mas ele só voa para frente. Eu quero que ele saiba voltar para casa.',
    pedido: 'Na Casa dos Bonecos de Corda tem um boneco dançarino que sempre volta para o mesmo lugar. A chave de dar corda dele caiu lá fora. Me traz?',
    antes: 'Uma chave de dar corda, de latão, com uma bailarina pequenininha no cabo. Quando gira, toca três notas.',
    feito: ['A chave da bailarina. Três notas, e ela gira sozinha.', 'Agora o passarinho de corda da Parafusinha sabe voltar. De vez em quando ele passa por cima do Ludus, dá uma volta no pátio e some na direção das Máquinas. O Brutus finge que não viu.'],
    ajuda: 'o passarinho de corda sabe voltar para casa',
  },
];

/** Todas as missões (a 1ª de cada um e as seguintes). */
export const TODAS_AS_MISSOES: Missao[] = [...MISSOES, ...MISSOES_SEGUINTES];

/** O id de uma missão: a 1ª é o id do foragido (como sempre foi no aparelho); as outras, "foragido-x-2" e "foragido-x-3". */
export const idDaMissao = (m: Missao) => (m.etapa ? `${m.foragido}-${m.etapa}` : m.foragido);

/** A missão pelo id (a 1ª pelo id do foragido). */
export const missaoDe = (id: string) => TODAS_AS_MISSOES.find((m) => idDaMissao(m) === id);

/** As missões de um foragido, na ordem. */
export const missoesDe = (foragido: string) => TODAS_AS_MISSOES.filter((m) => m.foragido === foragido).sort((a, b) => (a.etapa ?? 1) - (b.etapa ?? 1));

/** A missão de agora de um foragido (a primeira ainda não feita), ou nada (fez todas). */
export function missaoAgora(foragido: string, feitas: readonly string[]): Missao | null {
  return missoesDe(foragido).find((m) => !feitas.includes(idDaMissao(m))) ?? null;
}

/**
 * O foragido volta ao beco (de noite) para pedir a próxima: já foi achado, fez a 1ª e ainda falta alguma.
 * Depois da 3ª, ele não precisa mais de nada e some de vez.
 */
export function foragidosQueVoltam(achados: readonly string[], feitas: readonly string[]): string[] {
  const ids = [...new Set(TODAS_AS_MISSOES.map((m) => m.foragido))];
  return ids.filter((f) => achados.includes(f) && (missaoAgora(f, feitas)?.etapa ?? 0) >= 2);
}

/** O que o foragido fala quando volta (o agradecimento e o pedido da próxima), ou nada se não voltou. */
export function falasDaVolta(foragido: string, quem: Fala['quem'], nome: string, feitas: readonly string[]): Fala[] | null {
  const m = missaoAgora(foragido, feitas);
  if (!m?.etapa) return null;
  return [
    { quem, nome, texto: m.volta ?? 'Psiu! Eu de novo.' },
    { quem, nome, texto: m.pedido },
    { quem: 'narrador', texto: `MISSÃO ${m.etapa} DE 3: ${nome.split(',')[0]!.toUpperCase()}.` },
  ];
}

/** Os pedidos já ouvidos (da 2ª e da 3ª missão): numa chave própria, fora do save. */
export const CHAVE_PEDIDAS = 'coliseu.roma-nova.missoes-pedidas';
export function lerPedidas(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_PEDIDAS) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
export function ouvirPedido(id: string): string[] {
  const ja = lerPedidas();
  if (ja.includes(id)) return ja;
  const novas = [...ja, id];
  try {
    localStorage.setItem(CHAVE_PEDIDAS, JSON.stringify(novas));
    avisarMudancaRoma();
  } catch {
    // sem lugar para guardar
  }
  return novas;
}

/** Já ouviu o pedido desta missão? (A 1ª: quando achou o foragido; as outras: quando ele voltou e pediu.) */
export function jaPediu(m: Missao, achados: readonly string[], pedidas: readonly string[], feitas: readonly string[]): boolean {
  if (!m.etapa) return achados.includes(m.foragido);
  const anterior = m.etapa === 2 ? m.foragido : `${m.foragido}-2`;
  return feitas.includes(anterior) && pedidas.includes(idDaMissao(m));
}

/** O id do prêmio no save da história ("missao-foragido-x-2"): só as missões que pagam peças. */
export const premioDaMissao = (m: Missao) => (m.pecas ? `missao-${idDaMissao(m)}` : null);

export function lerMissoes(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_MISSOES) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function fazerMissao(foragido: string): string[] {
  const feitas = lerMissoes();
  if (feitas.includes(foragido)) return feitas;
  const novas = [...feitas, foragido];
  try {
    localStorage.setItem(CHAVE_MISSOES, JSON.stringify(novas));
    avisarMudancaRoma();
  } catch {
    // sem lugar para guardar
  }
  return novas;
}

/** O que a coisa da missão fala (antes do pedido, já feita ou fechando agora). */
export function falasDaMissao(m: Missao, conheceu: boolean, feita: boolean): Fala[] {
  if (!conheceu) return [{ quem: 'narrador', texto: m.antes }];
  if (feita) return [{ quem: 'narrador', texto: 'Aqui era onde estava a coisa que o foragido pediu. Já foi entregue.' }];
  return [...m.feito.map((texto) => ({ quem: 'narrador' as const, texto })), ...(m.pecas ? [{ quem: 'narrador' as const, texto: `MISSÃO FEITA! (+${m.pecas} peças)` }] : [])];
}

/**
 * O GLAUCO, O BARQUEIRO (10/12/2026): é ele quem leva os caixotes da Garoa rio abaixo até Óstia (o X no mapa da
 * casa dele, os caixotes com três estrelas). Depois das missões da Garoa, ele fala com você de outro jeito.
 * Rascunho: o Lucas reescreve.
 */
export function falasDoGlauco(feitas: readonly string[], deSempre: Fala[]): Fala[] {
  if (feitas.includes('foragido-garoa-3'))
    return [
      { quem: 'feirante', texto: 'Viu o farol de Óstia piscar três vezes? Mar limpo. Quando pisca uma vez só, eu nem desamarro o barco.' },
      { quem: 'feirante', texto: 'Os livros chegaram secos, todos. Diz para quem você sabe que o Glauco mandou lembranças. Ou não diz. O rio não diz nada e todo mundo entende ele.' },
    ];
  if (feitas.includes('foragido-garoa-2'))
    return [
      { quem: 'feirante', texto: 'Três nós na corda da minha porta. Eu sei quem deu o terceiro. Não precisa falar nada.' },
      { quem: 'feirante', texto: 'Todo mundo sabe que o Glauco não rema de madrugada. Por isso ninguém olha para o rio de madrugada. Entendeu? Ótimo.' },
    ];
  return deSempre;
}

/** O que o caderno anota de um foragido já achado: quantas missões fez e como ele está ajudando. */
export function situacaoDoForagido(foragido: string, feitas: readonly string[]): string {
  const todas = missoesDe(foragido);
  const feitasDele = todas.filter((m) => feitas.includes(idDaMissao(m)));
  if (!feitasDele.length) return 'pediu uma coisa (veja o que ele falou)';
  const ultima = feitasDele[feitasDele.length - 1]!;
  const ajuda = ultima.ajuda ?? 'está ajudando';
  if (feitasDele.length === todas.length) return `missões ${todas.length}/${todas.length}: ${ajuda}`;
  return `missões ${feitasDele.length}/${todas.length}: ${ajuda}; de noite, volta ao beco`;
}
