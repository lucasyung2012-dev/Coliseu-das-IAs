/**
 * OS EXTRAS DO EQUIPAMENTO (16/12/2026, o Lucas: "faz tudo bem mais visual e bonito, com texto de 'extra'").
 *
 * Cada peça rara de chefão tem uma frase de EXTRA (uma lembrança de onde ela veio) e uma RARIDADE (a cor da
 * moldura e do brilho). Arquivo só de dados, sem import: a forja, o baú, a mochila e a luta podem ler daqui.
 * As frases são rascunho: o Lucas reescreve do jeito dele.
 *
 * A raridade vem de quando o chefão aparece na história: Atos 1 e 2 = RARA, Ato 4 = ÉPICA, Atos 5 e 6 = LENDÁRIA.
 * A peça da revanche ("fornalha+", a OVAÇÃO) sobe um degrau.
 */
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

/** A frase a mais da peça da revanche (a OVAÇÃO). */
export const EXTRA_DA_OVACAO = 'Ganha na revanche, com a plateia inteira de pé.';

export type Raridade = 'rara' | 'epica' | 'lendaria';
const DEGRAU: Raridade[] = ['rara', 'epica', 'lendaria'];

/** A raridade de cada chefão (pelo ato em que ele aparece). */
export const RARIDADE_DO_CHEFAO: Record<string, Raridade> = {
  fornalha: 'rara',
  'almirante-ferrugem': 'rara',
  eclipse: 'rara',
  'cacador-sombras': 'rara',
  'feitor-tambor': 'rara',
  arquivista: 'epica',
  cobrador: 'epica',
  'guardiao-aqueduto': 'epica',
  'sibila-corrompida': 'epica',
  'almirante-aco': 'epica',
  'pretor-de-aco': 'epica',
  'leao-mecanico': 'lendaria',
  leviata: 'lendaria',
  'gigante-sombras': 'lendaria',
  'censor-tita': 'lendaria',
  'censor-tita-octavius': 'lendaria',
  'censor-tita-helios': 'lendaria',
  nucleo: 'lendaria',
};

export const NOME_DA_RARIDADE: Record<Raridade, string> = { rara: 'RARA', epica: 'ÉPICA', lendaria: 'LENDÁRIA' };
/** A cor da moldura e do brilho de cada raridade. */
export const COR_DA_RARIDADE: Record<Raridade, string> = { rara: '#5ab8ff', epica: '#c46aff', lendaria: '#f2c14e' };

const base = (id: string) => id.replace(/\+$/, '');

/** A raridade da peça ("fornalha+" sobe um degrau). */
export function raridadeDaRara(id: string): Raridade {
  const r = RARIDADE_DO_CHEFAO[base(id)] ?? 'rara';
  return id.endsWith('+') ? DEGRAU[Math.min(DEGRAU.length - 1, DEGRAU.indexOf(r) + 1)]! : r;
}

/** O texto de EXTRA da peça (com a frase da ovação, se for da revanche). */
export function extraDaRara(id: string): string {
  const t = EXTRA_DA_RARA[base(id)] ?? 'Uma peça rara de um chefão vencido.';
  return id.endsWith('+') ? `${t} ${EXTRA_DA_OVACAO}` : t;
}
