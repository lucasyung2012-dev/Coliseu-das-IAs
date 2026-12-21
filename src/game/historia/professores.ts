import type { EstadoAcao } from '@/game/acao/motor';
import type { Cena, Fala, Falante } from './roteiro';
import type { AulaLuta, PassoAula } from './tutoriais';

/**
 * OS PROFESSORES DOS CAPÍTULOS 1 E 2 (10/12/2026, docs/PLANO-LUDUS-FORJA.md §6.4): cada aliado ensina a mecânica
 * do seu gladiador JOGANDO, nunca o narrador numa caixa de texto.
 *
 * - a LÍVIA ensina as PÁGINAS ao Cassius (Ato 1, a Biblioteca pegando fogo);
 * - a SIBILA ensina o ESPELHO e a LUZ ao Helios (Ato 1, o Observatório): ainda longe, só uma voz que vem pela
 *   lente rachada (ela "enxerga pelas estrelas"). Por isso, no Templo, ela já sabe quem ele é;
 * - o VOVÔ PISTÃO ensina a ROLAR e a REDE ao Octavius (Ato 2, as galés, logo depois do motim).
 *
 * Cada momento tem três partes: o professor MOSTRA (nas falas de antes da luta), o jogador TENTA (o balão no canto
 * da luta, que espera ele fazer e reage quando ele erra) e o professor REAGE (nas falas de depois). Curto. A aula do
 * balão aparece uma vez por aparelho (tutoriais.ts) e tem o botão JÁ SEI. Não mexe em save nenhum.
 * Falas em rascunho: o Lucas reescreve.
 */

/** Aconteceu um evento deste tipo desde o começo do passo? */
const teve = (s: EstadoAcao, c: EstadoAcao, ...tipos: string[]) => s.eventos.some((e) => e.t >= c.t && tipos.includes(e.tipo));
/** Saiu este golpe (o momento: 'devolver' é o contra-ataque) desde o começo do passo? */
const golpeu = (s: EstadoAcao, c: EstadoAcao, momento: string) => s.eventos.some((e) => e.t >= c.t && e.tipo === 'golpe' && e.texto === momento);

const passo = (quem: Falante, nome: string, texto: string, extra: Partial<PassoAula> = {}): PassoAula => ({ quem, nome, texto, ...extra });

/** A Lívia e as páginas: duas defesas na hora certa, e o golpe que vira CITAÇÃO. */
export const AULA_LIVIA: AulaLuta = {
  id: 'prof-livia',
  passos: [
    passo('livia', 'Lívia', 'Espera o golpe QUASE chegar. Quando o botão do escudo piscar: ESCUDO!', {
      feito: (s, c) => teve(s, c, 'perfeito'),
      dura: 40,
      erros: [
        { tipos: ['bloqueio'], texto: 'Cedo demais, Mestre Cass! Espera mais um pouquinho.' },
        { tipos: ['dano'], texto: 'Ai! Levanta o escudo quando ele brilhar!' },
      ],
    }),
    passo('livia', 'Lívia', 'UMA PÁGINA! Viu ela girando? Guarda mais uma!', {
      feito: (s, c) => teve(s, c, 'perfeito'),
      dura: 30,
      erros: [{ tipos: ['bloqueio'], texto: 'Quase! Só um pouquinho mais tarde.' }],
    }),
    passo('livia', 'Lívia', 'Agora bate nele com o GLÁDIO: as páginas viram CITAÇÃO!', { feito: (s, c) => teve(s, c, 'carga'), dura: 30 }),
  ],
};

/** A Sibila, de longe, e o espelho: duas defesas na hora certa guardam duas luzes. */
export const AULA_SIBILA: AulaLuta = {
  id: 'prof-sibila',
  passos: [
    passo('sibila', 'Uma voz de longe', 'Não corra, vigia. Quando o golpe quase chegar, levante o ESPELHO.', {
      feito: (s, c) => teve(s, c, 'perfeito'),
      dura: 40,
      erros: [
        { tipos: ['bloqueio'], texto: 'Cedo. Espelho levantado antes da hora só segura metade.' },
        { tipos: ['dano'], texto: 'Sentiu? Quem enxerga antes não precisa apanhar.' },
        { tipos: ['reflexo'], texto: 'O fogo voltou para ele. Bom. Mas a luz fica com o golpe de perto.' },
      ],
    }),
    passo('sibila', 'Uma voz de longe', 'Uma luz. Ela é sua agora. Mais uma.', {
      feito: (s, c) => teve(s, c, 'perfeito'),
      dura: 30,
      erros: [{ tipos: ['bloqueio'], texto: 'Espere mais. A luz só vem na hora certa.' }],
    }),
  ],
};

/** O Vovô Pistão, a rolada e a rede: rolar na hora, devolver no contra-ataque, e pescar o guarda. */
export const AULA_PISTAO: AulaLuta = {
  id: 'prof-pistao',
  passos: [
    passo('pistao', 'Vovô Pistão', 'Quando o chicote brilhar, espera... e ROLA bem na hora do estalo.', {
      feito: (s, c) => teve(s, c, 'perfeito'),
      dura: 40,
      erros: [
        { tipos: ['esquivou'], texto: 'Cedo! Ele nem tinha batido ainda. Espera o estalo.' },
        { tipos: ['dano'], texto: 'Ui. Essa doeu em mim também. Rola quando ele brilhar!' },
      ],
    }),
    passo('pistao', 'Vovô Pistão', 'Ele errou com o corpo todo! BATE agora: é CONTRA-ATAQUE.', { feito: (s, c) => golpeu(s, c, 'devolver'), dura: 10 }),
    passo('pistao', 'Vovô Pistão', 'Agora a rede do meu barco de pesca: aperta a REDE e joga nele. Preso, ele não bate.', {
      feito: (s, c) => s.inimigos.some((i) => (i.presoAte ?? 0) > s.t) || teve(s, c, 'preso'),
      dura: 25,
    }),
    passo('pistao', 'Vovô Pistão', 'Ha! Pescado! Quarenta anos esperando para ver isso.', { dura: 4 }),
  ],
};

/** O professor de cada cena (pelo id da cena da história única). */
export const PROFESSOR_DA_CENA: Record<string, { aula: AulaLuta; heroi: 'cassius' | 'octavius' | 'helios'; ato: number }> = {
  'c1-treino-paginas': { aula: AULA_LIVIA, heroi: 'cassius', ato: 1 },
  'h1-treino-luz': { aula: AULA_SIBILA, heroi: 'helios', ato: 1 },
  'o2-luta1': { aula: AULA_PISTAO, heroi: 'octavius', ato: 2 },
};

/** A PRIMEIRA LUTA DA HISTÓRIA (21/12/2026): mais curta e a CITAÇÃO sai mais fácil (motor.ts: COMECO). */
export const LUTA_DO_COMECO = 'c1-treino-paginas';

/** A aula do professor nesta cena (ou nada). */
export const professorDaCena = (id: string | undefined): AulaLuta | undefined => (id ? PROFESSOR_DA_CENA[id]?.aula : undefined);

// ---------- o MOSTRAR e o REAGIR: as falas de antes e de depois (só na história única) ----------

const SIBILA_LONGE = '(Uma voz velha, de muito longe, que parece sair da lente rachada)';

const FALAS: Record<string, { antes: Fala[]; depois: Fala[]; treino?: Extract<Cena, { tipo: 'luta' }>['treino'] }> = {
  'c1-treino-paginas': {
    antes: [
      { quem: 'livia', texto: 'MESTRE CASS! Um Incinerador! Ele vai queimar a seção das perguntas!', jeito: 'grito' },
      { quem: 'cassius', texto: 'Fique atrás de mim, Lívia.' },
      { quem: 'livia', texto: '(Ela levanta um livro grosso na frente do rosto. Uma brasa voa, bate na capa: PÁ!) Viu? Nem antes, nem depois. Bem na hora!' },
      { quem: 'livia', texto: 'Está escrito na estátua do Guardião Zero: "O escudo certo, na hora certa, vira página." Eu leio, o senhor faz!' },
    ],
    depois: [
      { quem: 'livia', texto: 'CITAÇÃO! Ele voou longe! O senhor leu ele em voz alta!', emocao: 'feliz' },
      { quem: 'cassius', texto: 'Página por página, Lívia. Mas quem leu primeiro foi você.' },
    ],
    // a aula vai até o fim: guardar as páginas e bater (a CITAÇÃO), não só guardar
    treino: { evento: 'citacao', quantos: 1, rotulo: 'CITAÇÃO (guarde páginas e bata)' },
  },
  'h1-treino-luz': {
    antes: [
      { quem: 'helios', texto: 'A lente rachada junta a luz num ponto só... e eu enxergo. Não o que é. O que VAI SER.' },
      { quem: 'sibila', texto: `${SIBILA_LONGE} Vigia do céu. Eu também enxergo. Do outro lado da cidade.` },
      { quem: 'helios', texto: 'Quem está falando? A lente...?' },
      { quem: 'sibila', texto: 'Depois você me procura. Agora, olhe o Apagador. O seu ESPELHO guarda a luz de quem espera a hora certa. Eu mostro.' },
    ],
    depois: [
      { quem: 'helios', texto: 'Duas luzes girando em volta de mim. Quentes, como a lente.' },
      { quem: 'sibila', texto: 'Bata com a lança, e a luz vai junto. E lembre: você aguenta pouco. Enxergar antes é a sua defesa.' },
      { quem: 'helios', texto: '...A voz sumiu. O diário dizia: "procure a Sibila". Então ela não é lenda.' },
    ],
    treino: { evento: 'luz', quantos: 2, rotulo: 'LUZ (espelho na hora certa)' },
  },
  'o2-luta1': {
    antes: [
      { quem: 'guarda', texto: 'Voltem para os remos! TODOS!' },
      { quem: 'pistao', texto: '(O chicote estala. O Vovô Pistão espera ele quase chegar e rola para o lado, rangendo inteiro. O chicote bate no chão.)' },
      { quem: 'pistao', texto: 'Viu? Quarenta anos desviando do chicote do Feitor. Ele erra com o corpo todo. Agora é você, garoto. Eu vou falando.' },
      { quem: 'octavius', texto: 'Vovô, o senhor ROLOU?' },
      { quem: 'pistao', texto: 'Rolei. Amanhã eu sinto. Vai!' },
    ],
    depois: [
      { quem: 'pistao', texto: 'Rolar, devolver, pescar. Igualzinho a um barco de pesca, garoto.' },
      { quem: 'octavius', texto: 'Vovô, quando a gente sair daqui, o senhor me ensina o resto.' },
    ],
  },
};

/** A cena com o professor: as falas novas de antes e de depois (e o treino até o fim). Outras cenas ficam iguais. */
export function comProfessor(c: Cena): Cena {
  const f = FALAS[c.id];
  if (!f || c.tipo !== 'luta') return c;
  return { ...c, antes: f.antes, depois: f.depois, ...(f.treino ? { treino: f.treino } : {}) };
}
