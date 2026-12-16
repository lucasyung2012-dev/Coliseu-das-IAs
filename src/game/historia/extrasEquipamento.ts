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
  fornalha: 'Ainda está morna. Foi a primeira brasa que o Cassius apagou na Biblioteca.',
  arquivista: 'Uma página que o Arquivista não conseguiu apagar. Ainda tem as letras de verdade.',
  'pretor-de-aco': 'Um pedaço do escudo gigante do Pretor. Tem a marca da última investida dele.',
  'leao-mecanico': 'A garra do Leão Mecânico, vencido nos Grandes Jogos. A plateia gritou até ficar rouca.',
  'censor-tita': 'O olho vermelho do Titã do Censor. Apagado, ele não vigia mais ninguém.',
  'almirante-ferrugem': 'A âncora do Almirante Ferrugem, lá do porto de Óstia. Pesa, mas dá sorte.',
  'feitor-tambor': 'A baqueta do Feitor das galés. Agora quem escolhe o ritmo é você.',
  cobrador: 'A moeda que o Cobrador nunca devolveu. Brilha como se ainda quisesse cobrar imposto.',
  'almirante-aco': 'Um pedaço do canhão do Almirante de Aço. Ainda cheira a pólvora.',
  leviata: 'Uma escama do Leviatã Mecânico, da arena cheia de água. Nunca seca de vez.',
  'censor-tita-octavius': 'Um elo da corrente do Titã. O Octavius quebrou todo o resto.',
  eclipse: 'Um cristal do Eclipse, lá do Observatório. No escuro, ele guarda um pouco de luz.',
  'cacador-sombras': 'A faca do Caçador dos telhados. Ele nunca mais pega ninguém pelas costas.',
  'guardiao-aqueduto': 'A comporta do Guardião do Aqueduto. Por ela a água voltou para a cidade.',
  'sibila-corrompida': 'O olho que a máquina usou para enganar o Helios. Agora ele só mostra a verdade.',
  'gigante-sombras': 'Um pedaço da sombra do Gigante, preso num vidro. Mexe quando ninguém está olhando.',
  'censor-tita-helios': 'O espelho do Titã. O Helios usou a luz dele para virar a luta.',
  nucleo: 'O coração do Núcleo, a cópia do Censor que não aprendeu nada. Ainda bate, bem devagar.',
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
