import type { EstadoAcao } from '@/game/acao/motor';
import type { Cena, Fala, Falante } from './roteiro';
import type { AulaLuta, PassoAula } from './tutoriais';

/**
 * OS PROFESSORES DOS CAPÍTULOS 1 E 2 (10/12/2026, docs/PLANO-LUDUS-FORJA.md §6.4): cada aliado ensina a mecânica
 * do seu gladiador JOGANDO, nunca o narrador numa caixa de texto.
 *
 * - a LÍVIA ensina o GOLPE CARREGADO ao Cassius (Ato 1, a Biblioteca pegando fogo);
 * - a SIBILA ensina o GOLPE CARREGADO ao Helios (Ato 1, o Observatório): ainda longe, só uma voz que vem pela
 *   lente rachada (ela "enxerga pelas estrelas"). Por isso, no Templo, ela já sabe quem ele é;
 * - o VOVÔ PISTÃO ensina a ROLAR, a REDE e o GOLPE CARREGADO ao Octavius (Ato 2, as galés, logo depois do motim).
 * (21/12/2026: as PÁGINAS e a LUZ saíram; no lugar delas, o golpe carregado, igual para os três.)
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

/** Está segurando o GOLPE carregado há pelo menos este tempo (desde o começo do passo)? */
const carregou = (s: EstadoAcao, segundos: number) => {
  const h = s.heroi;
  return h.carregandoDesde !== null && h.carregandoDesde !== undefined && s.t - h.carregandoDesde >= segundos;
};

/**
 * O GOLPE CARREGADO NA AULA (21/12/2026, o Lucas: "tem que explicar, pra cada herói também"): dois passos curtos,
 * com o desenho do botão sendo segurado. 1) SEGURE (ele brilha, a barrinha enche); 2) SOLTE perto do inimigo.
 * (No lugar das páginas e da luz, que o Lucas não entendia.)
 */
const SEGURAR = { feito: (s: EstadoAcao) => carregou(s, 0.35), dura: 45, desenho: 'segurar' as const };
const SOLTAR = { feito: (s: EstadoAcao, c: EstadoAcao) => teve(s, c, 'carregou'), dura: 40, desenho: 'soltar' as const };

/** A Lívia e o GOLPE CARREGADO do Cassius (a primeira luta da História). RASCUNHO: as falas. */
export const AULA_LIVIA: AulaLuta = {
  id: 'prof-livia-carregado',
  passos: [
    // RASCUNHO
    passo('livia', 'Lívia', 'Mestre Cass, SEGURE o botão do GOLPE! Viu? O senhor brilha e a barrinha enche.', {
      ...SEGURAR,
      erros: [{ tipos: ['descarregou'], texto: 'Ai! Ele bateu enquanto o senhor segurava. Segure mais longe dele!' }],
    }),
    // RASCUNHO
    passo('livia', 'Lívia', 'Agora chegue perto e SOLTE! Barra cheia, golpe forte!', {
      ...SOLTAR,
      erros: [
        { tipos: ['descarregou'], texto: 'Perdeu a carga! Quem apanha segurando, perde. Tente de novo.' },
        { tipos: ['semfolego'], texto: 'Sem fôlego! Pare um pouquinho para respirar.' },
      ],
    }),
  ],
};

/** A Sibila, de longe, e o GOLPE CARREGADO do Helios: a lança que vira luz. RASCUNHO: as falas. */
export const AULA_SIBILA: AulaLuta = {
  id: 'prof-sibila-carregado',
  passos: [
    // RASCUNHO
    passo('sibila', 'Uma voz de longe', 'Segure o GOLPE, vigia. A luz junta na ponta da lança.', {
      ...SEGURAR,
      erros: [{ tipos: ['descarregou'], texto: 'Ele bateu e a luz fugiu. Segure de longe.' }],
    }),
    // RASCUNHO
    passo('sibila', 'Uma voz de longe', 'Agora solte. A luz vai longe, até nele.', {
      ...SOLTAR,
      erros: [{ tipos: ['descarregou'], texto: 'Quem apanha segurando, perde a luz. De novo.' }],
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
    // O GOLPE CARREGADO do Octavius (21/12/2026). RASCUNHO
    passo('pistao', 'Vovô Pistão', 'Agora SEGURA o GOLPE, garoto. Segura firme, igual linha de pesca.', {
      ...SEGURAR,
      erros: [{ tipos: ['descarregou'], texto: 'Apanhou segurando, perdeu tudo! Segura longe dele.' }],
    }),
    // RASCUNHO
    passo('pistao', 'Vovô Pistão', 'SOLTA! O tridente gira e a corrente puxa ele!', {
      ...SOLTAR,
      erros: [{ tipos: ['semfolego'], texto: 'Sem fôlego! Respira um pouco, garoto.' }],
    }),
  ],
};

/** O professor de cada cena (pelo id da cena da história única). */
export const PROFESSOR_DA_CENA: Record<string, { aula: AulaLuta; heroi: 'cassius' | 'octavius' | 'helios'; ato: number }> = {
  'c1-treino-paginas': { aula: AULA_LIVIA, heroi: 'cassius', ato: 1 },
  'h1-treino-luz': { aula: AULA_SIBILA, heroi: 'helios', ato: 1 },
  'o2-luta1': { aula: AULA_PISTAO, heroi: 'octavius', ato: 2 },
};

/** A PRIMEIRA LUTA DA HISTÓRIA (21/12/2026): mais curta e mais calma (motor.ts: COMECO). O id fica (os saves). */
export const LUTA_DO_COMECO = 'c1-treino-paginas';

/** A aula do professor nesta cena (ou nada). */
export const professorDaCena = (id: string | undefined): AulaLuta | undefined => (id ? PROFESSOR_DA_CENA[id]?.aula : undefined);

// ---------- o MOSTRAR e o REAGIR: as falas de antes e de depois (só na história única) ----------

const SIBILA_LONGE = '(Uma voz velha, de muito longe, que parece sair da lente rachada)';

const FALAS: Record<string, { antes: Fala[]; depois: Fala[]; treino?: Extract<Cena, { tipo: 'luta' }>['treino'] }> = {
  // RASCUNHO: as falas do golpe carregado (o Lucas reescreve)
  'c1-treino-paginas': {
    antes: [
      { quem: 'livia', texto: 'MESTRE CASS! Um Incinerador! Ele vai queimar a seção das perguntas!', jeito: 'grito' },
      { quem: 'cassius', texto: 'Fique atrás de mim, Lívia.' },
      { quem: 'livia', texto: 'Está escrito na estátua do Guardião Zero: "Quem segura a força, bate com a força." Eu leio, o senhor faz!' },
      { quem: 'livia', texto: 'Segure o GOLPE e solte perto dele. Eu vou falando!' },
    ],
    depois: [
      { quem: 'livia', texto: 'GOLPE CARREGADO! Ele voou longe!', emocao: 'feliz' },
      { quem: 'cassius', texto: 'Segurar, esperar, soltar. Mas cuidado: quem apanha segurando, perde a força.' },
    ],
    // a aula vai até o fim: dois golpes carregados
    treino: { evento: 'quebra', quantos: 2, rotulo: 'GOLPE CARREGADO (segure o GOLPE e solte)' },
  },
  'h1-treino-luz': {
    antes: [
      { quem: 'helios', texto: 'A lente rachada junta a luz num ponto só... e eu enxergo. Não o que é. O que VAI SER.' },
      { quem: 'sibila', texto: `${SIBILA_LONGE} Vigia do céu. Eu também enxergo. Do outro lado da cidade.` },
      { quem: 'helios', texto: 'Quem está falando? A lente...?' },
      { quem: 'sibila', texto: 'Depois você me procura. Agora, olhe o Apagador. A sua lança junta luz, se você esperar. Eu mostro.' },
    ],
    depois: [
      { quem: 'helios', texto: 'A luz saiu da lança e foi longe. Quente, como a lente.' },
      { quem: 'sibila', texto: 'Segurar deixa você parado. E você aguenta pouco. Segure só quando ele estiver longe.' },
      { quem: 'helios', texto: '...A voz sumiu. O diário dizia: "procure a Sibila". Então ela não é lenda.' },
    ],
    treino: { evento: 'quebra', quantos: 2, rotulo: 'GOLPE CARREGADO (segure o GOLPE e solte)' },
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
