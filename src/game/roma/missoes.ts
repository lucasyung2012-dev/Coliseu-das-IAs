import type { Fala } from '../historia/roteiro';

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
  /** O que ele pede (vai no fim da conversa com ele). */
  pedido: string;
  /** Onde fica a coisa (perto disso; no mapa de antes, menos quando novo = true). */
  perto: [number, number];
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
    pedido: 'Perdi a minha chave-mestra num beco da Subura, perto de um bueiro. Acha para mim? Eu te devo um portão.',
    perto: [146, 36],
    antes: 'Uma chave de ferro enorme, cheia de dentes, caída perto do bueiro. Grande demais para qualquer porta daqui.',
    feito: ['A chave-mestra do Ferrolho! Ela é tão pesada que puxa a mão para baixo.', 'De noite, alguém pega a chave do seu cinto sem você ver. De manhã, o portão de tranca do Ludus está aberto, e um bilhete preso nele: "Te devia um portão. F."'],
    abre: 'portao-ludus',
  },
  {
    foragido: 'foragido-pavio',
    pedido: 'Me arruma um pavio novo? As Lamparinas do Fórum jogam fora os bons. Com um pavio eu distraio qualquer ronda.',
    perto: [98, 70],
    antes: 'Um rolinho de pavio de lamparina, quase novo, jogado num canto. Ainda cheira a óleo.',
    feito: ['O pavio para o Pavio. Ele vai gostar.', 'Daqui em diante, de noite, de vez em quando uma luzinha acende longe e os guardas correm para ver. Quando voltam, já não tem ninguém. É o Pavio ajudando.'],
  },
  {
    foragido: 'foragido-tecla',
    pedido: 'A página que o Censor mandou apagar... eu escrevi uma cópia e perdi perto da Biblioteca. Se achar, lê. Mas lê baixinho.',
    perto: [44, 48],
    antes: 'Uma folha dobrada em quatro, presa embaixo de uma pedra. Está escrito "NÃO LEIA" do lado de fora.',
    feito: ['A página da Tecla. Dentro, com letra caprichada: "Antes da Lei, havia uma Guerra das Ideias. Ninguém ganhou. Por isso inventaram que só uma resposta podia existir."', 'Embaixo, menor: "O primeiro guardião não foi o Censor. Procurem o Guardião Zero."'],
  },
  {
    foragido: 'foragido-garoa',
    pedido: 'O mapa dos caixotes caiu do meu bolso no cais. Sem ele os livros vão parar no barco errado.',
    perto: [56, 106],
    antes: 'Um pedaço de couro com riscos de giz: caixotes, setas e um olho desenhado em alguns deles.',
    feito: ['O mapa dos caixotes da Garoa.', 'Agora dá para saber: os caixotes com o olho de barco pintado levam livros para Óstia. Os com três estrelas voltam vazios, para buscar mais.'],
  },
  {
    foragido: 'foragido-bigorna',
    pedido: 'Tem um recado meu para o Brutus embaixo de uma pedra no pátio do Ludus. Eu não posso entrar. Lê para ele?',
    perto: [281, 177],
    novo: true,
    antes: 'Uma tabuinha de cera escondida embaixo de uma pedra solta. Fechada com um nó de corda de forja.',
    feito: ['O recado da Bigorna para o Brutus: "Ainda bato o ferro do jeito que você ensinou. Não me esqueça. B."', 'Quando você conta, o Brutus fica quieto um tempão. Depois diz só: "Ela batia torto. Mas batia com vontade." E sorri, pela primeira vez em muito tempo.'],
  },
  {
    foragido: 'foragido-parafusinha',
    pedido: 'Preciso de uma mola de bronze. Tem uma solta no Bairro das Máquinas. Com ela eu faço a chave de dentro da máquina.',
    perto: [16, 96],
    novo: true,
    antes: 'Uma mola de bronze, brilhante, pulando sozinha de vez em quando. Parece viva.',
    feito: ['A mola da Parafusinha.', 'Dias depois, aparece no seu bolso uma chavinha de bronze com um bilhete: "Abre a máquina por dentro. Guarda para quando precisar. P." (A chave vai servir lá na frente.)'],
  },
];

export const missaoDe = (foragido: string) => MISSOES.find((m) => m.foragido === foragido);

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
  } catch {
    // sem lugar para guardar
  }
  return novas;
}

/** O que a coisa da missão fala (antes do pedido, já feita ou fechando agora). */
export function falasDaMissao(m: Missao, conheceu: boolean, feita: boolean): Fala[] {
  if (!conheceu) return [{ quem: 'narrador', texto: m.antes }];
  if (feita) return [{ quem: 'narrador', texto: 'Aqui era onde estava a coisa que o foragido pediu. Já foi entregue.' }];
  return m.feito.map((texto) => ({ quem: 'narrador' as const, texto }));
}
