import type { Quem } from '../acao/golpes';
import { EMBLEMAS, MAX_EMBLEMAS, equiparEmblema, nomeDaRara, vestir } from '../historia/arvore';
import { INIMIGOS } from '../historia/inimigos';
import type { SaveHistoria } from '../historia/saves';
import { TODAS_AS_MISSOES, idDaMissao } from './missoes';
import { CHEFOES_LUDUS, NOME_DO_HEROI, type Heroi } from './romaNova';
import { PAGINAS, PAO } from './tarefas';
import { falaDoBrutus, historiaDoTrofeu, vitoriasDoSave } from './vitoriasLudus';
import {
  DONOS, ESPACOS_DA_MOCHILA, MARCO_ABRIU_O_BAU, MENSAGEM_MOCHILA_CHEIA, OBJETOS, bolsinhoDe, cabeNaMochila, espacosUsados, jaPegou, noBau, temMarco,
  type EstadoObjetos,
} from './objetosDaHistoria';

/**
 * O BAÚ DE CADA GLADIADOR (16/12/2026, o Lucas decidiu): um baú no quarto do Cassius, um no do Octavius e um no
 * do Helios (no andar de cima da casa de cada um, no Ludus: o "bau-cassius", "bau-octavius" e "bau-helios" de
 * antes). Abrindo o baú, a tela tem três partes:
 *
 * 1. GUARDAR: a mochila tem 12 espaços (ESPACOS_DA_MOCHILA). O que não cabe, ou o que não quer levar, fica no
 *    baú; dá para pegar de volta quando quiser (se couber). O emprestado não se guarda: tem que voltar para o dono.
 * 2. COLEÇÃO: as lembranças do que já acabou (o que foi devolvido, os presentes, os foragidos ajudados, os
 *    troféus dos chefões, o recorde das Ondas, os pedidos do rio). Só para olhar.
 * 3. EQUIPAMENTO: as peças raras dos chefões. Trocar a peça que o gladiador VESTE e os 2 EMBLEMAS dele, com as
 *    mesmas regras da forja (vestir e equiparEmblema, de arvore.ts: nada repetido aqui).
 *
 * Tudo o que é dos objetos fica na mesma chave dos objetos da história (EstadoObjetos.bau, opcional); o
 * equipamento fica no save, como sempre. Os textos (o EXTRA de cada coisa) são RASCUNHO para o Lucas.
 */

// onde fica cada baú: bauDoQuarto.ts (sem nada pesado, para as plantas usarem)
export { BAU_DO_QUARTO, bauDoMovel } from './bauDoQuarto';

// ---------------------------------------------------------------------------------------------- guardar e tirar
export interface Mexida {
  e: EstadoObjetos;
  ok: boolean;
  /** O que aparece embaixo (deu certo ou o porquê de não dar). */
  aviso: string;
}

/** O que está guardado no baú deste gladiador. */
export const doBau = (e: EstadoObjetos, h: Heroi) => Object.entries(e.bau ?? {}).filter(([, d]) => d === h).map(([id]) => id);
/** Quantos espaços o baú de um gladiador usa (os iguais juntos, como na mochila). */
export const espacosDoBau = (e: EstadoObjetos, h: Heroi) => new Set(doBau(e, h).map(bolsinhoDe)).size;

const nomeDe = (id: string) => (OBJETOS[id]?.nome ?? id).toUpperCase();

/** Abriu o baú (o lembrete do Brutus some). */
export function abriuOBau(e: EstadoObjetos): EstadoObjetos {
  return temMarco(e, MARCO_ABRIU_O_BAU) ? e : { ...e, marcos: [...e.marcos, MARCO_ABRIU_O_BAU] };
}

/** GUARDAR NO BAÚ (da mochila para o baú do gladiador). As coisas iguais vão juntas (a pilha inteira). */
export function guardarNoBau(e: EstadoObjetos, ids: readonly string[], h: Heroi): Mexida {
  const lista = ids.filter((id) => e.tem.includes(id));
  if (!lista.length) return { e, ok: false, aviso: 'Isso não está na mochila.' };
  const emprestado = lista.find((id) => e.emprestados.includes(id));
  if (emprestado) {
    const d = OBJETOS[emprestado]?.dono;
    return { e, ok: false, aviso: `${nomeDe(emprestado)} É EMPRESTADO: não se guarda, tem que voltar para ${d ? DONOS[d].nome : 'o dono'}.` };
  }
  const bau = { ...e.bau };
  for (const id of lista) bau[id] = h;
  return { e: { ...e, tem: e.tem.filter((id) => !lista.includes(id)), bau }, ok: true, aviso: `${nomeDe(lista[0]!)} FOI PARA O BAÚ.` };
}

/** TIRAR DO BAÚ (de volta para a mochila), se couber. Só do baú deste gladiador. */
export function tirarDoBau(e: EstadoObjetos, ids: readonly string[], h: Heroi): Mexida {
  const lista = ids.filter((id) => noBau(e, id) === h);
  if (!lista.length) return { e, ok: false, aviso: 'Isso não está neste baú.' };
  if (!cabeNaMochila(e, lista)) return { e, ok: false, aviso: MENSAGEM_MOCHILA_CHEIA.replace('no seu baú no Ludus', 'aqui no baú') };
  const bau = { ...e.bau };
  for (const id of lista) delete bau[id];
  const novo: EstadoObjetos = { ...e, tem: [...e.tem, ...lista.filter((id) => !e.tem.includes(id))] };
  if (Object.keys(bau).length) novo.bau = bau;
  else delete novo.bau;
  return { e: novo, ok: true, aviso: `${nomeDe(lista[0]!)} VOLTOU PARA A MOCHILA.` };
}

/** A mochila: quantos espaços, quantos cabem, e se passou (save antigo com mais de 12). */
export function capacidade(e: EstadoObjetos): { usados: number; total: number; cheia: boolean; passou: boolean } {
  const usados = espacosUsados(e);
  return { usados, total: ESPACOS_DA_MOCHILA, cheia: usados >= ESPACOS_DA_MOCHILA, passou: usados > ESPACOS_DA_MOCHILA };
}

// ---------------------------------------------------------------------------------------------- o EXTRA de cada coisa
/** Uma linha a mais de cada objeto da história: uma curiosidade ou um pedacinho da história (rascunho). */
export const EXTRA_DO_OBJETO: Record<string, string> = {
  'chave-da-caixinha': 'A fitinha azul foi a própria Lívia que amarrou, para achar a chave no escuro. Não adiantou: a noite do incêndio foi escura demais.',
  'bilhete-do-mestre': 'O "C." do fim é do Cassius. Ele escreveu isso quando era pequeno, e nem lembrava mais.',
  'pedrinha-1': 'Pedrinhas do jogo do moinho são feitas de rio: alguém escolhe as mais lisas, uma por uma.',
  'pedrinha-2': 'O Pérsio jura que não perdeu nada. Mas a pedrinha tem a marca dos dentes dele.',
  'pedrinha-3': 'O Marcelo guarda tudo o que acha. Ele diz que um dia alguém volta para buscar. Às vezes volta mesmo.',
  'chave-do-avo': 'O avô Teófilo fazia relógios. A chave tem um dente a mais que não abre nada: ele dizia que era "para dar sorte".',
  'engrenagem-numero-1': 'Dizem que a primeira máquina de Roma começou com uma engrenagem só. Esta pode ser ela.',
  'copia-dos-porques': 'Cada cópia da Lívia leva uma noite inteira. Ela copia com uma vela só, para a Lei não ver a luz.',
  'bilhete-para-quem-vier': 'A Lívia escreve sempre "PARA QUEM VIER". Ela diz que os bilhetes acham o leitor certo sozinhos.',
  'cano-fa': 'FÁ é a quarta nota. Sem ela, a música da irmã do Fio parava sempre no mesmo lugar.',
  'chaves-do-apio': 'O Ápio tem chave de tudo na Cúria, menos da sala do Censor. Ele diz que nunca quis ter.',
  'registro-da-eco': 'A Eco foi apagada. Mas alguém lá dentro riscou NÃO ESQUECIDA. Lembrar também é um jeito de cuidar.',
  'tabuinha-da-agua': 'Os aquários contam a água de Roma todo dia. Água que some não some sozinha.',
  'pagina-do-ceu': 'As três estrelas juntas aparecem pouco. A Urânia diz que a última vez foi antes da Lei.',
  'caderno-da-livia': 'A Lívia lê em voz alta desde pequena. O caderno tem as perguntas que ela quer que o povo faça.',
  'pena-dos-copistas': 'Os Copistas desenham uma pena pequena na porta de quem é amigo dos livros. Bem pequena: só quem procura vê.',
  'fabulas-queimadas': 'O Fedro escreveu fábulas de bicho que falam de gente. Um lobo, um cordeiro e muita injustiça.',
  'fabulas-costuradas': 'O nó do Silvano é o nó de encadernador: quanto mais puxa, mais aperta.',
  'cartao-de-leitor': 'Este é o primeiro cartão de leitor desde o incêndio. A Sulpícia guardou a tinta especial só para ele.',
};

/** Uma linha a mais de cada peça rara (de onde veio, um detalhe da luta). Rascunho. */
export const EXTRA_DA_RARA: Record<string, string> = {
  fornalha: 'Ainda está morna. Na mão do Cassius, ela fica quente do lado que aponta para a forja.',
  arquivista: 'Uma página de um livro que o Arquivista queria apagar. Está em branco, mas quem segura sente que ela lembra.',
  'pretor-de-aco': 'Um pedaço do escudo do Pretor. Amassado no lugar exato onde o Cassius bateu três vezes.',
  'leao-mecanico': 'A garra do Leão Mecânico, vencido nos Grandes Jogos. A plateia gritou até ficar rouca.',
  'censor-tita': 'O olho vermelho apagou. Mas, de noite, às vezes ele pisca uma vez, como quem acorda.',
  'almirante-ferrugem': 'Uma âncora do tamanho de uma mão. Cheira a ferrugem e a mar, mesmo longe do porto.',
  'feitor-tambor': 'A baqueta que marcava o ritmo dos remadores. Agora não manda em ninguém.',
  cobrador: 'Uma moeda de ouro que o Cobrador nunca gastou. Tem uma cara de cada lado: as duas tristes.',
  'almirante-aco': 'Um canhãozinho do navio do Almirante. Não atira mais: o Octavius encheu de areia.',
  leviata: 'Uma escama do Leviatã. Contra a luz, dá para ver o desenho das ondas por dentro.',
  'censor-tita-octavius': 'Um elo da corrente do Titã. Pesa mais do que parece, como toda corrente.',
  eclipse: 'O cristal fica escuro de dia e brilha de noite. O Helios diz que ele está de cabeça para baixo.',
  'cacador-sombras': 'A faca do Caçador, sem ponta. O Brutus tirou a ponta: "lembrança não precisa cortar".',
  'guardiao-aqueduto': 'Um pedaço da comporta do Guardião. Quando chove, ela fica molhada por dentro.',
  'sibila-corrompida': 'O olho da Sibila, verde-claro. Olhando bem fundo, parece que ele também olha de volta. Com calma.',
  'gigante-sombras': 'Um pedaço da sombra do Gigante, preso num vidro. Não faz sombra nenhuma.',
  'censor-tita-helios': 'O espelho do Titã. O Helios se olhou nele e viu o céu atrás, cheio de estrelas, de dia.',
  nucleo: 'O coração do Núcleo, a cópia do Censor que não aprendeu nada. Bate devagar, uma vez por minuto, como um relógio cansado.',
};
export const extraDaRara = (id: string) =>
  `${EXTRA_DA_RARA[id.replace(/\+$/, '')] ?? 'Uma peça de um chefão vencido.'}${id.endsWith('+') ? ' A versão da OVAÇÃO: ganha com a plateia de pé.' : ''}`;

// ---------------------------------------------------------------------------------------------- o equipamento
export interface PecaDoBau {
  id: string;
  nome: string;
  /** O poder (o do emblema), ou o que a peça faz quando não é emblema. */
  poder: string;
  extra: string;
  /** É emblema? (A peça "+" da revanche não é: vale para a forja.) */
  emblema: boolean;
  /** Quem veste esta peça agora (só um por vez). */
  vestidaPor?: Quem;
  /** Quem usa como emblema agora (só um por vez). */
  emblemaDe?: Quem;
}
const TRES: Quem[] = ['cassius', 'octavius', 'helios'];
/** As peças raras guardadas, cada uma com quem veste e quem usa o emblema. */
export function pecasDoBau(save: SaveHistoria | null): PecaDoBau[] {
  if (!save) return [];
  return [...new Set(save.raras ?? [])].map((r) => ({
    id: r,
    nome: nomeDaRara(r),
    poder: EMBLEMAS[r] ?? 'Peça de ovação: não é emblema. Vale para os degraus de cima da forja.',
    extra: extraDaRara(r),
    emblema: !!EMBLEMAS[r],
    vestidaPor: TRES.find((q) => save.vestidas?.[q] === r),
    emblemaDe: TRES.find((q) => save.emblemas?.[q]?.includes(r)),
  }));
}
/** Os emblemas que o gladiador usa (até MAX_EMBLEMAS; só os de peça que ele tem mesmo). */
export const emblemasDe = (save: SaveHistoria | null, q: Quem) => (save?.emblemas?.[q] ?? []).filter((r) => (save?.raras ?? []).includes(r)).slice(0, MAX_EMBLEMAS);

/** VESTIR no baú: a mesma regra da forja (vestir), com o aviso do que mudou. */
export function vestirNoBau(save: SaveHistoria, q: Quem, r: string): { save: SaveHistoria; aviso: string } {
  const antes = save.vestidas?.[q];
  const novo = vestir(save, q, r);
  if (novo === save) return { save, aviso: 'Essa peça não está guardada.' };
  return { save: novo, aviso: antes === r ? `${NOME_DO_HEROI[q].toUpperCase()} TIROU: ${nomeDaRara(r)}.` : `${NOME_DO_HEROI[q].toUpperCase()} VESTIU: ${nomeDaRara(r)}!` };
}
/** EMBLEMA no baú: a mesma regra da forja (equiparEmblema: 2 por gladiador, o mais antigo sai). */
export function emblemaNoBau(save: SaveHistoria, q: Quem, r: string): { save: SaveHistoria; aviso: string } {
  if (!EMBLEMAS[r]) return { save, aviso: 'Peça de ovação não é emblema: ela vale para a forja.' };
  const tinha = emblemasDe(save, q);
  const novo = equiparEmblema(save, q, r);
  if (novo === save) return { save, aviso: 'Essa peça não está guardada.' };
  if (tinha.includes(r)) return { save: novo, aviso: `${NOME_DO_HEROI[q].toUpperCase()} TIROU O EMBLEMA: ${nomeDaRara(r)}.` };
  const saiu = tinha.length >= MAX_EMBLEMAS ? tinha[0] : undefined;
  return { save: novo, aviso: `EMBLEMA NO ${NOME_DO_HEROI[q].toUpperCase()}: ${nomeDaRara(r)}.${saiu ? ` (SAIU: ${nomeDaRara(saiu)})` : ''}` };
}

// ---------------------------------------------------------------------------------------------- a coleção
export type TipoLembranca = 'devolvido' | 'presente' | 'foragido' | 'trofeu' | 'ondas' | 'tarefa' | 'caderno';
export interface Lembranca {
  id: string;
  tipo: TipoLembranca;
  nome: string;
  icone: string;
  /** O texto de cima (o que é). */
  texto: string;
  /** A linha a mais (curiosidade, quem agradeceu, a fala do Brutus). */
  extra: string;
  /** Quantas (as três pedrinhas). */
  conta?: number;
  /** De quem é a cor (o chefão do troféu): o id dele. */
  chefao?: string;
}
export const NOME_DO_TIPO_DE_LEMBRANCA: Record<TipoLembranca, string> = {
  devolvido: 'DEVOLVIDO', presente: 'PRESENTE', foragido: 'FORAGIDO AJUDADO', trofeu: 'TROFÉU', ondas: 'RECORDE', tarefa: 'PEDIDO DO RIO', caderno: 'CADERNO',
};

/** Os presentes que alguém deu (ficam na coleção estando na mochila, no baú ou em qualquer lugar). */
const PRESENTES = ['bilhete-do-mestre', 'pena-dos-copistas', 'cartao-de-leitor'];
/** O foragido de cada missão: o nome, o desenho e uma linha a mais (rascunho). */
const FORAGIDOS: Record<string, { nome: string; o: 'o' | 'a'; icone: string; extra: string }> = {
  'foragido-ferrolho': { nome: 'Ferrolho', o: 'o', icone: 'chave', extra: 'O Ferrolho abre qualquer tranca. Ele diz que a única que nunca abriu foi a do próprio coração. E ri.' },
  'foragido-pavio': { nome: 'Pavio', o: 'o', icone: 'vela', extra: 'O Pavio acende uma luzinha longe e todo guarda corre para ver. Nunca tem ninguém lá.' },
  'foragido-tecla': { nome: 'Tecla', o: 'a', icone: 'som', extra: 'A Tecla lembra de tudo o que ouviu. Até do que ninguém quis dizer em voz alta.' },
  'foragido-garoa': { nome: 'Garoa', o: 'o', icone: 'nuvem', extra: 'O Garoa limpava os navios do porto. Ele conhece cada barco pelo barulho da água no casco.' },
  'foragido-bigorna': { nome: 'Bigorna', o: 'a', icone: 'peca', extra: 'A Bigorna consertava as espadas do Ludus. Ainda guarda a moeda que o Brutus deu a ela.' },
  'foragido-parafusinha': { nome: 'Parafusinha', o: 'a', icone: 'engrenagem', extra: 'A Parafusinha conserta qualquer máquina. Ela conversa com elas antes. Diz que ajuda.' },
};
const TAREFAS: Record<string, { nome: string; icone: string; texto: string; extra: string }> = {
  [PAGINAS]: { nome: 'As páginas do rio', icone: 'pagina', texto: 'As três páginas molhadas que o rio levou: nos juncos, no moinho e no molhe. Voltaram todas.', extra: 'Papel molhado seca. A tinta borra um pouco, mas a história continua lá.' },
  [PAO]: { nome: 'O pão das três estrelas', icone: 'estrela', texto: 'O pão com três estrelas na casca, levado até o faroleiro.', extra: 'O padeiro marca três estrelas no pão de quem ajuda. Ninguém sabe desde quando.' },
};

export interface FontesDaColecao {
  objetos: EstadoObjetos;
  /** As missões dos foragidos já feitas (missoes.ts). */
  missoes?: readonly string[];
  /** Os pedidos do rio já feitos (tarefas.ts). */
  tarefas?: readonly string[];
  /** O caderno (o que já foi anotado). */
  achados?: readonly string[];
  save?: SaveHistoria | null;
}

/** A COLEÇÃO: as lembranças de tudo o que já acabou, cada uma com o texto e o EXTRA. Só para olhar. */
export function colecao(f: FontesDaColecao): Lembranca[] {
  const l: Lembranca[] = [];
  const e = f.objetos;
  // o que foi devolvido ou entregue (as coisas iguais juntas, como na mochila)
  const pilhas = new Map<string, string[]>();
  for (const id of e.foram) if (OBJETOS[id] && !PRESENTES.includes(id)) pilhas.set(bolsinhoDe(id), [...(pilhas.get(bolsinhoDe(id)) ?? []), id]);
  for (const ids of pilhas.values()) {
    const o = OBJETOS[ids[0]!]!;
    const d = o.dono ? DONOS[o.dono] : undefined;
    l.push({
      id: `devolvido-${o.id}`, tipo: 'devolvido', nome: ids.length > 1 ? o.nome.split(' (')[0]! : o.nome, icone: o.icone,
      texto: `${o.texto}${d ? ` Voltou para ${d.nome}.` : ''}`, extra: EXTRA_DO_OBJETO[o.id] ?? '', ...(ids.length > 1 ? { conta: ids.length } : {}),
    });
  }
  // os presentes (onde quer que estejam)
  for (const id of PRESENTES)
    if (jaPegou(e, id)) {
      const o = OBJETOS[id]!;
      l.push({ id: `presente-${id}`, tipo: 'presente', nome: o.nome, icone: o.icone, texto: o.texto, extra: EXTRA_DO_OBJETO[id] ?? '' });
    }
  // os foragidos ajudados (um por foragido, com quantas missões dele já foram feitas)
  const feitas = f.missoes ?? [];
  for (const [fid, fg] of Object.entries(FORAGIDOS)) {
    const dele = TODAS_AS_MISSOES.filter((m) => m.foragido === fid);
    const n = dele.filter((m) => feitas.includes(idDaMissao(m))).length;
    if (!n) continue;
    const ajuda = dele.find((m) => !m.etapa)?.ajuda;
    l.push({ id: `foragido-${fid}`, tipo: 'foragido', nome: `Lembrança d${fg.o} ${fg.nome}`, icone: fg.icone, texto: `Você ajudou ${fg.o} ${fg.nome} ${n} de ${dele.length} ${dele.length > 1 ? 'vezes' : 'vez'}.${ajuda ? ` Desde então: ${ajuda}.` : ''}`, extra: fg.extra, ...(n > 1 ? { conta: n } : {}) });
  }
  // os troféus dos chefões vencidos (os do Salão dos Troféus), com a nota e a fala do Brutus
  if (f.save?.unica) {
    const v = vitoriasDoSave(f.save);
    for (const id of CHEFOES_LUDUS)
      if (v.vencidos.includes(id)) {
        const nota = v.notas[id] ?? 0;
        l.push({ id: `trofeu-${id}`, tipo: 'trofeu', nome: `Troféu: ${INIMIGOS[id]?.nome ?? id}`, icone: 'trofeu', texto: `${historiaDoTrofeu(id)} Nota da plateia: ${nota || '-'} de 7.`, extra: `O Brutus: "${falaDoBrutus(nota)}"`, chefao: id });
      }
  }
  // o recorde das Ondas do Coliseu
  const recorde = f.save?.ondas?.recorde ?? 0;
  if (recorde > 0)
    l.push({ id: 'ondas', tipo: 'ondas', nome: 'O gongo das Ondas', icone: 'gongo', texto: `O seu recorde nas Ondas do Coliseu: ${recorde} ${recorde > 1 ? 'ondas vencidas' : 'onda vencida'}.`, extra: 'Cada vez que alguém bate no gongo, o som vai até o porto. Os pescadores contam as batidas.' });
  // os pedidos do rio
  for (const t of f.tarefas ?? []) {
    const x = TAREFAS[t];
    if (x) l.push({ id: `tarefa-${t}`, tipo: 'tarefa', nome: x.nome, icone: x.icone, texto: x.texto, extra: x.extra });
  }
  // o caderno do explorador
  const n = new Set(f.achados ?? []).size;
  if (n > 0) l.push({ id: 'caderno', tipo: 'caderno', nome: 'O caderno do explorador', icone: 'caderno', texto: `${n} ${n > 1 ? 'coisas anotadas' : 'coisa anotada'}: marcas, pistas, foragidos e curiosidades de Roma.`, extra: 'O caderno nunca acaba: quando falta página, o Cassius cola mais uma.' });
  return l;
}
