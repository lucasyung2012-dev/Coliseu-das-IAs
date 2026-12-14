import type { CoisaRoma, Enfeite } from './romaNova';

/**
 * AS BANCAS DA FEIRA (06/12/2026, o Lucas: "eu quero interagir com barraca também"). Cada banca tem quem
 * venda e o que contar. As falas são RASCUNHO: o Lucas reescreve do jeito dele.
 */
const FALAS: Record<string, { quem: 'povo' | 'narrador'; texto: string }[]> = {
  'banca-frutas': [
    { quem: 'povo', texto: 'Figo, uva, maçã do Lácio! Prova uma, gladiador, é de graça só a primeira.' },
    { quem: 'narrador', texto: 'Embaixo da banca, num cesto separado, as frutas machucadas. A vendedora guarda para as crianças da Baixada.' },
  ],
  'banca-peixe': [
    { quem: 'povo', texto: 'Chegou hoje cedo de Óstia, no barco do Glauco! Se não está brilhando, não é meu.' },
    { quem: 'narrador', texto: 'Um gato magro espera do lado da banca, sem pressa nenhuma. Ele sabe que no fim do dia sobra cabeça de peixe.' },
  ],
  'banca-panos': [
    { quem: 'povo', texto: 'Lã de Tarento, linho do Egito, e esse azul aqui ninguém mais tem em Roma. Dizem que a tinta vem de um caramujo.' },
    { quem: 'narrador', texto: 'Entre os panos dobrados, um lenço bordado com três estrelas pequenas. "Esse não está à venda", diz o vendedor, rápido demais.' },
  ],
  'banca-ervas': [
    { quem: 'povo', texto: 'Hortelã para a barriga, alecrim para a memória, arruda para o mau-olhado. E isso aqui é para quem apanha muito na arena.' },
    { quem: 'narrador', texto: 'Um maço de ervas secas pendurado de cabeça para baixo, cheirando a chuva.' },
  ],
  'banca-amuletos': [
    { quem: 'povo', texto: 'Olho de vidro contra inveja, ferradura contra queda, e esse dente de leão-marinho contra tudo. Tudo mesmo.' },
    { quem: 'narrador', texto: 'No canto da banca, uma estrela de bronze furada no meio, igual às que você já viu riscadas pela cidade.' },
  ],
  'banca-velas': [
    { quem: 'povo', texto: 'Vela de sebo é barata, vela de cera é cheirosa. Essa comprida aí dura a noite inteira, para quem lê até tarde.' },
    { quem: 'narrador', texto: 'Uma vela pela metade, apagada, com marcas de dedo na cera. Alguém comprou ontem e devolveu hoje, sem dizer por quê.' },
  ],
  'banca-sucata': [
    { quem: 'povo', texto: 'Prego torto, roda quebrada, fivela sem dono. Tudo serve para alguma coisa, é só achar para quê.' },
    { quem: 'narrador', texto: 'No meio da sucata, uma engrenagem pequena e perfeita, lisinha, que não parece de lugar nenhum de Roma.' },
  ],
  'banca-figurinhas': [
    { quem: 'povo', texto: 'Figurinha de gladiador! Tem o Cassius, tem o Octavius... o Helios está esgotado, todo mundo quer.' },
    { quem: 'narrador', texto: 'As figurinhas são de barro pintado, do tamanho de um dedo. Na do Cassius, o escudo está pintado do lado errado.' },
  ],
  'banca-pao-doce': [
    { quem: 'povo', texto: 'Pão com mel e semente de papoula, quentinho! Para os gladiadores, eu faço com o dobro de mel.' },
    { quem: 'narrador', texto: 'O cheiro chega antes da banca. Uma fila de crianças espera, contando moedinhas na mão.' },
  ],
  'banca-flores-apolo': [
    { quem: 'povo', texto: 'Louro para Apolo, rosa para Vênus, e violeta para quem perdeu alguém. Leva uma para o templo, ele gosta.' },
    { quem: 'narrador', texto: 'Uma coroa de louro pronta, esperando um vencedor que ainda não apareceu para buscar.' },
  ],
  // o Beco das Bancas, do lado leste do Argileto (08/12/2026)
  'recanto-banca-azeitonas': [
    { quem: 'povo', texto: 'Azeitona verde, azeitona preta, azeitona com alho! Prova uma. Se não gostar, a próxima é mais salgada.' },
    { quem: 'narrador', texto: 'Num pote separado, azeitonas enormes. A plaquinha diz: SÓ PARA QUEM GANHOU NA ARENA HOJE.' },
  ],
  'recanto-banca-mel': [
    { quem: 'povo', texto: 'Mel do Monte Híbla, o melhor que existe! As abelhas trabalham o dia inteiro e nunca reclamam. Aprende com elas.' },
    { quem: 'narrador', texto: 'Uma abelha pousa no pote, olha para você e vai embora, como se tivesse visto o que precisava.' },
  ],
  'recanto-banca-cestos': [
    { quem: 'povo', texto: 'Cesto de vime, cesto de junco, cesto com tampa para quem tem segredo. Os grandes servem até de berço.' },
    { quem: 'narrador', texto: 'Dentro de um cesto pequeno, um gato dorme enrolado. O vendedor diz que o gato não está à venda. O gato não diz nada.' },
  ],
  // a Rua do Teatro e a feira dos livros usados (14/12/2026)
  'banca-oferendas-panteao': [
    { quem: 'povo', texto: 'Incenso para Júpiter, mel para Ceres, uma pena de coruja para Minerva! E esse pãozinho redondo é para o deus que você ainda não conhece.' },
    { quem: 'narrador', texto: 'Num cantinho da banca, flores pequenas amarradas com fita azul. "Essas são para o pedestal vazio", diz a vendedora. "Todo dia alguém leva uma."' },
  ],
  'banca-estatuetas-deuses': [
    { quem: 'povo', texto: 'Deus de barro, pintado à mão! Marte com a lança, Vênus com a concha, Mercúrio com as asinhas no pé. Cabe no bolso e protege do mesmo jeito.' },
    { quem: 'narrador', texto: 'Uma fileira de estatuetas iguais, todas com o Censor. Estão cheias de poeira. As de Mercúrio acabaram.' },
  ],
  'banca-livros-poemas': [
    { quem: 'povo', texto: 'Poema de amor, poema de guerra, poema de cozinha! Esse aqui é de um poeta que escrevia sobre o próprio gato. Tem quarenta páginas. O gato era gordo.' },
    { quem: 'narrador', texto: 'Dentro de um livro de poemas, uma flor seca prensada, achatada há muitos anos. O vendedor diz que a flor vai junto, de graça.' },
  ],
  'banca-tabuinhas': [
    { quem: 'povo', texto: 'Tabuinha de cera para a escola! Escreve com o estilete, apaga com o lado chato e escreve de novo. É o caderno que nunca acaba.' },
    { quem: 'narrador', texto: 'Numa tabuinha usada, mal apagada, ainda se lê com letra de criança: "Por que o céu é azul?". Embaixo, com outra letra: "Pergunta pro Helios".' },
  ],
  'banca-livros-mapas': [
    { quem: 'povo', texto: 'Mapa da Gália, mapa do Egito, mapa do caminho para Óstia com a taverna marcada! Quem tem mapa não se perde. Quem tem dois, discute qual está certo.' },
    { quem: 'narrador', texto: 'Um mapa de Roma bem antigo. No lugar do Coliseu, só um lago. No lugar do Tabulário, um campo com a palavra: AQUI SE PERGUNTAVA.' },
  ],
  'banca-livros-fabia': [
    { quem: 'povo', texto: 'Livro chamuscado, livro sem capa, livro com bilhete esquecido dentro. Cada um mais barato que um pão, e alimenta mais.' },
    { quem: 'narrador', texto: 'No fundo da banca, separado, um livro com a capa queimada na ponta e um carimbo redondo: BIBLIOTECA DO CAMPO DE MARTE. A Fábia não põe preço nele.' },
  ],
  'banca-livros-criancas': [
    { quem: 'povo', texto: 'Livro de bicho, livro de figura, livro de adivinha! Para criança é de graça se ela ler a primeira página em voz alta para mim.' },
    { quem: 'narrador', texto: 'Um livro de figuras aberto: um leão, um menino e uma pergunta escrita embaixo de cada desenho. As respostas foram arrancadas.' },
  ],
};

/** As coisas para usar em cada banca (no meio da banca: chega-se pela frente). */
export function coisasDasBancas(enfeites: Enfeite[]): CoisaRoma[] {
  return enfeites
    .filter((e) => e.tipo === 'banca' && FALAS[e.id])
    .map((e) => ({ id: `fala-${e.id}`, andar: 'rua' as const, x: e.x + 1, y: e.y, falas: FALAS[e.id]! }));
}
