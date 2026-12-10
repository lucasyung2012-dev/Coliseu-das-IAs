import type { Guardado, ItemGuardado } from './romaNova';

/**
 * OS LIVROS DAS ESTANTES (10/12/2026, o Lucas: "estante tem que ser estante de verdade, cheia de livros, e
 * dá para abrir e ler pelo menos um livro"). Sem cortina: a estante mostra os livros de lombada, cada
 * prateleira com os dela, e tocar num livro abre o livro (duas páginas, virar com as setas).
 *
 * - As estantes que a história escreveu (o cantinho da Lívia na Biblioteca, a biblioteca da Casa do Relojoeiro, a sala das lições...) têm os
 *   livros escritos à mão (livrosDaLivia.ts).
 * - As outras ganham livros sorteados pelo cômodo, sempre os mesmos para a mesma estante (a semente é o prédio
 *   e o lugar), de 4 a 8 por estante.
 * - O que já estava guardado na estante com desenho de livro ou de rolo vira livro também (de uma página só).
 *
 * Os livros lidos ficam marcados (a fitinha na lombada e o sinal na lista) só enquanto o jogo está aberto: o
 * save não muda. Os títulos e os textos são RASCUNHO para o Lucas reescrever.
 */

/** Uma página: o texto e, se tiver, uma anotação à mão na margem. */
export type Pagina = string | { texto: string; nota: string };

export interface Livro {
  /** Para marcar o livro lido (único na casa). */
  id: string;
  titulo: string;
  /** A cor da lombada. */
  cor: string;
  /** Livro de capa, rolo de pergaminho ou tabuinhas de cera. */
  forma?: 'livro' | 'rolo' | 'tabuinha';
  /** De quem é (aparece na capa). */
  autor?: string;
  paginas: Pagina[];
  /** O carimbo na lombada e na capa (o RECOLHIDO da história). */
  carimbo?: string;
}

export const texto = (p: Pagina) => (typeof p === 'string' ? p : p.texto);
export const nota = (p: Pagina) => (typeof p === 'string' ? undefined : p.nota);

// ---------------------------------------------------------------- o leitor (as folhas de duas páginas)
/** Um lado do livro aberto: a capa (título, autor e carimbo) ou uma página de texto. */
export type LadoDoLivro = { tipo: 'capa' } | { tipo: 'pagina'; pagina: Pagina; numero: number } | { tipo: 'fim' };

/** Quantas vezes dá para virar: cada folha aberta mostra dois lados (a capa vem primeiro, à esquerda). */
export function folhasDoLivro(l: Pick<Livro, 'paginas'>): number {
  return Math.max(1, Math.ceil((l.paginas.length + 1) / 2));
}

/** Os dois lados da folha aberta (a esquerda e a direita). A última página sozinha tem o FIM do lado. */
export function ladosDaFolha(l: Pick<Livro, 'paginas'>, folha: number): [LadoDoLivro, LadoDoLivro] {
  const f = Math.max(0, Math.min(folhasDoLivro(l) - 1, folha));
  const lado = (i: number): LadoDoLivro => {
    if (i === 0) return { tipo: 'capa' };
    const p = l.paginas[i - 1];
    return p === undefined ? { tipo: 'fim' } : { tipo: 'pagina', pagina: p, numero: i };
  };
  return [lado(f * 2), lado(f * 2 + 1)];
}

/** Virar a página (para frente ou para trás), sem passar do começo nem do fim. */
export function virar(l: Pick<Livro, 'paginas'>, folha: number, passo: number): number {
  return Math.max(0, Math.min(folhasDoLivro(l) - 1, folha + passo));
}

/** Chegou na última folha: o livro conta como lido. */
export const ehUltimaFolha = (l: Pick<Livro, 'paginas'>, folha: number) => folha >= folhasDoLivro(l) - 1;

// ---------------------------------------------------------------- os lidos (só na memória, o save não muda)
const LIDOS = new Set<string>();
export const marcarLido = (id: string) => void LIDOS.add(id);
export const foiLido = (id: string) => LIDOS.has(id);
/** Para os testes começarem do zero. */
export const esquecerLidos = () => LIDOS.clear();

// ---------------------------------------------------------------- os livros sorteados
type Modelo = [titulo: string, forma: Livro['forma'], paginas: string[]];

const CORES = ['#a83a2a', '#3a6a9a', '#4a7a3a', '#c8962a', '#6a3a7a', '#2a4a6a', '#8a5a2a', '#7a2a3a', '#3a5a4a'];

/** Os livros que toda casa pode ter. */
const GERAIS: Modelo[] = [
  ['Fábulas da raposa', 'livro', ['A raposa viu as uvas lá no alto. Pulou, pulou, e não alcançou.', 'Então disse: "Estão verdes mesmo." E foi embora fingindo que não queria.', 'Quem não consegue, às vezes diz que nem queria.']],
  ['Almanaque do ano', 'livro', ['As festas do ano, as luas cheias e os dias de feira.', 'Lua cheia: bom para plantar. Lua nova: bom para dormir cedo.', 'Dia de feira: leve moeda, leve cesto, leve paciência.']],
  ['A história de Roma', 'livro', ['Dizem que Roma começou com dois irmãos, Rômulo e Remo.', 'Uma loba cuidou deles quando eram bebês, perto do rio.', 'Depois Roma cresceu, morro por morro, até ficar deste tamanho.']],
  ['Os sete morros', 'rolo', ['Roma tem sete morros. Quem mora no alto vê o rio inteiro.', 'Quem mora embaixo vê o morro inteiro. E sobe ele todo dia.']],
  ['Contos de heróis', 'livro', ['Um herói não é quem nunca tem medo.', 'É quem sente medo e vai assim mesmo, devagar, um passo de cada vez.']],
  ['Poemas do rio', 'rolo', ['O rio passa e não volta. Leva folha, leva barco, leva conversa.', 'De noite, o rio fica prateado. É a lua tomando banho.']],
  ['Adivinhas', 'tabuinha', ['O que é, o que é: tem dentes e não come? O pente.', 'O que é, o que é: quanto mais se tira, maior fica? O buraco.']],
  ['Como contar até mil', 'tabuinha', ['I é um. V é cinco. X é dez.', 'L é cinquenta. C é cem. M é mil. Pronto: agora você conta até mil.']],
  ['As plantas que curam', 'livro', ['Hortelã: para a barriga. Alecrim: para a memória.', 'Mel: para a garganta. E para quem rouba de colherada da despensa.']],
  ['Viagem até o mar', 'livro', ['Da cidade até o mar de Óstia é um dia de barco.', 'No porto chegam navios de longe, com coisas que ninguém aqui conhece.']],
  ['Ditados da avó', 'tabuinha', ['Água mole em pedra dura, tanto bate até que fura.', 'Quem tem boca vai a Roma. Mas quem já está em Roma usa a boca para comer.']],
  ['O livro dos bichos', 'livro', ['A coruja dorme de dia e acorda de noite. Ela vê no escuro.', 'O gato também. Mas o gato acorda só para pedir comida.']],
];

/** Os livros que combinam com o cômodo (pelo nome dele). */
const DO_COMODO: [RegExp, Modelo[]][] = [
  [/cozinha|copa|despensa|padaria|forno|comer|jantar|banquete|massa/, [
    ['Receitas da casa', 'livro', ['Bolo de mel: farinha, mel, ovo e forno quente.', 'Não abra o forno antes da hora. O bolo fica triste e murcha.']],
    ['O pão de cada dia', 'tabuinha', ['Farinha, água, sal e fermento. Amassar até cansar o braço.', 'Depois, esperar o pão crescer. Esperar é a parte mais difícil.']],
  ]],
  [/oficina|forja|ferraria|loja|depósito|deposito|ateli|balcão|balcao|olaria|trabalho|máquina|maquina/, [
    ['Livro das encomendas', 'livro', ['Uma roda nova para a carroça do padeiro. PAGO.', 'Um banco de três pernas para a vizinha. ATRASADO. DE NOVO.']],
    ['Como funciona a roldana', 'livro', ['Uma corda, uma roda e um gancho.', 'Com a roldana, uma criança levanta um saco que pesa mais que ela.']],
  ]],
  [/templo|altar|santu|sagrad|oferenda/, [
    ['O calendário das festas', 'tabuinha', ['Em dezembro, a festa de Saturno: todo mundo troca presentes.', 'Até os escravos sentam à mesa. Por um dia, ninguém manda em ninguém.']],
  ]],
  [/música|musica|flauta|tambor|coro|harpa|ensaio|partitura/, [
    ['Canções de Roma', 'rolo', ['A canção do gladiador tem três versões.', 'Na primeira ele ganha. Na segunda ele perde. Na terceira ele vira padeiro.']],
  ]],
  [/quarto|dormit|cama/, [
    ['Histórias para dormir', 'livro', ['Era uma vez uma estrela que tinha medo do escuro.', 'Até que percebeu: sem o escuro, ninguém conseguia ver ela brilhar.']],
  ]],
  [/sala|família|familia|estar/, [
    ['O jogo do moinho', 'tabuinha', ['Cada um tem nove pedrinhas.', 'Quem fizer três em fila tira uma pedrinha do outro.']],
  ]],
  [/lição|licao|lições|licoes|escola|estudo|biblioteca/, [
    ['Primeiras letras', 'tabuinha', ['A de ÁGUA. B de BOLA. C de CASA.', 'R de ROMA. Cuidado: o R não é virado para trás.']],
    ['Contas de cabeça', 'tabuinha', ['Três maçãs mais duas maçãs: cinco maçãs.', 'Cinco maçãs menos uma que o irmão comeu: quatro maçãs e uma briga.']],
  ]],
];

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

/** Os livros que a estante pode ter, pelo cômodo (os do cômodo primeiro). */
export function livrosQueCombinam(comodo: string): Modelo[] {
  const n = comodo.toLowerCase();
  return [...DO_COMODO.filter(([re]) => re.test(n)).flatMap(([, l]) => l), ...GERAIS];
}

/** Os títulos que uma estante sorteada pode ter (para o teste). */
export const TITULOS_SORTEADOS = new Set([...GERAIS, ...DO_COMODO.flatMap(([, l]) => l)].map(([t]) => t));

/**
 * Os livros de uma estante que a planta não escreveu: de 4 a 8, sempre os mesmos para a mesma estante, sem
 * repetir, distribuídos pelas prateleiras (cada prateleira com pelo menos um). `jaTem` é quantos livros a
 * estante já tem (o que estava guardado com desenho de livro).
 */
export function livrosSorteados(comodo: string, chave: string, prateleiras: number, jaTem = 0): Livro[][] {
  const s = semente(`livros|${chave}`);
  const doComodo = livrosQueCombinam(comodo);
  const nDoComodo = doComodo.length - GERAIS.length;
  // os do cômodo ficam na frente (um deles sempre entra); os gerais são embaralhados
  const gerais = doComodo.slice(nDoComodo);
  for (let i = gerais.length - 1; i > 0; i--) {
    const j = Math.floor(s() * (i + 1));
    [gerais[i], gerais[j]] = [gerais[j]!, gerais[i]!];
  }
  const lista = [...doComodo.slice(0, nDoComodo), ...gerais];
  const total = Math.max(prateleiras, Math.min(8, 4 + Math.floor(s() * 5)) - jaTem);
  const escolhidos = lista.slice(0, Math.min(total, lista.length));
  const pr: Livro[][] = Array.from({ length: prateleiras }, () => []);
  escolhidos.forEach(([titulo, forma, paginas], i) => {
    const cor = CORES[Math.floor(s() * CORES.length)]!;
    pr[i % prateleiras]!.push({ id: `${chave}|${titulo}`, titulo, cor, forma, paginas });
  });
  return pr;
}

// ---------------------------------------------------------------- o que estava guardado e vira livro
/** O que estava guardado com desenho de livro (ou de rolo) é um livro de uma página só. */
export const ehLivro = (it: ItemGuardado) => it.icone === 'livro' || it.icone === 'pagina';

export function livroDoItem(it: ItemGuardado, onde: string, k: number): Livro {
  const cor = CORES[(it.nome.length + k) % CORES.length]!;
  const carimbo = /RECOLHIDO/.test(it.texto) ? 'RECOLHIDO' : undefined;
  return { id: `${onde}|${it.nome}`, titulo: it.nome, cor, forma: it.icone === 'pagina' ? 'rolo' : 'livro', paginas: [it.texto], ...(carimbo ? { carimbo } : {}) };
}

/**
 * Os livros de uma prateleira, como a estante mostra: os escritos (ou sorteados) e, depois, o que estava
 * guardado com desenho de livro. O resto (a ampulheta, a tabuinha, o mapa) fica de enfeite do lado.
 */
export function livrosDaPrateleira(g: Pick<Guardado, 'titulo' | 'partes'>, k: number): { livros: Livro[]; coisas: ItemGuardado[] } {
  const pt = g.partes[k];
  if (!pt) return { livros: [], coisas: [] };
  const escritos = pt.livros ?? [];
  const deItens = pt.itens.filter(ehLivro).filter((it) => !escritos.some((l) => l.titulo === it.nome));
  return { livros: [...escritos, ...deItens.map((it, i) => livroDoItem(it, g.titulo, k * 10 + i))], coisas: pt.itens.filter((it) => !ehLivro(it)) };
}

/** Todos os livros da estante, prateleira por prateleira. */
export function livrosDaEstante(g: Pick<Guardado, 'titulo' | 'partes'>): Livro[] {
  return g.partes.flatMap((_, k) => livrosDaPrateleira(g, k).livros);
}
