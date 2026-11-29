import type { Cena, Fala, Falante } from './roteiro';
import type { SaveHistoria } from './saves';
import { INIMIGOS } from './inimigos';
import { FORAGIDOS } from './ruas';
import { nivelDe } from './arvore';

/**
 * AS FALAS QUE LEMBRAM (29/11/2026, plano "10 vezes melhor": reatividade). Os personagens comentam o que
 * aconteceu com VOCÊ: a luta em que caiu e levantou, a nota da plateia contra um chefão, a ombreira que está
 * vestindo, o foragido que trouxe para o Ludus, a medalha do revezamento, o quanto ficou mais forte.
 * - Só na história única, depois do Encontro (Ato 3 em diante), e só nas CONVERSAS.
 * - No máximo UMA lembrança por conversa, e cada lembrança aparece UMA vez (fica em `save.lembrou`).
 * - Quem fala: o Brutus, se ele está na conversa; senão, um dos três gladiadores que estiver nela.
 * - Entra logo depois da primeira fala (a conversa começa, alguém lembra, e ela continua).
 * Todas as falas são RASCUNHO: o Lucas reescreve do jeito dele.
 */
type Gladiador = 'cassius' | 'octavius' | 'helios';
interface Lembranca {
  id: string;
  brutus: string;
  amigo: string;
}

const nomeDe = (id: string) => INIMIGOS[id.replace(/\+$/, '')]?.nome ?? id;

/** As lembranças que este save já pode ter, da mais forte para a mais fraca. */
export function lembrancasDoSave(s: SaveHistoria, heroi?: Gladiador): Lembranca[] {
  const l: Lembranca[] = [];
  // caiu e levantou (2 quedas ou mais na mesma luta)
  for (const [inimigo, n] of Object.entries(s.quedas ?? {}))
    if (n >= 2)
      l.push({
        id: `queda:${inimigo}`,
        brutus: `Você caiu ${n} vezes contra o ${nomeDe(inimigo)}. E levantou ${n} vezes. É isso que eu ensino aqui.`,
        amigo: `Contra o ${nomeDe(inimigo)} você caiu ${n} vezes. Eu contei. Levantou todas.`,
      });
  // a nota da plateia contra um chefão
  for (const [chefe, nota] of Object.entries(s.notas ?? {})) {
    if (nota >= 6)
      l.push({
        id: `nota-alta:${chefe}`,
        brutus: `A plateia ainda fala da luta contra o ${nomeDe(chefe)}. Nota ${nota}! Eu nunca tirei mais que cinco.`,
        amigo: `Ouvi gente na rua imitando a sua luta contra o ${nomeDe(chefe)}. Imitando mal. Mas imitando.`,
      });
    else if (nota <= 2)
      l.push({
        id: `nota-baixa:${chefe}`,
        brutus: `Contra o ${nomeDe(chefe)}, a plateia ficou em silêncio. Silêncio de arena é pior que vaia. Amanhã a gente treina.`,
        amigo: `A luta contra o ${nomeDe(chefe)}... a gente não precisa falar disso. Ainda.`,
      });
  }
  // a ombreira do chefão que alguém está vestindo (a de quem está na cena primeiro)
  const vestidas = Object.entries(s.vestidas ?? {}) as [Gladiador, string][];
  vestidas.sort(([a], [b]) => (a === heroi ? -1 : b === heroi ? 1 : 0));
  for (const [quem, rara] of vestidas)
    l.push({
      id: `vestida:${quem}:${rara}`,
      brutus: `Essa ombreira é do ${nomeDe(rara)}? Fica bem em você. Fica melhor ainda sabendo que ele não usa mais.`,
      amigo: `Você está andando com a ombreira do ${nomeDe(rara)}. Ela range quando você vira. Acho que ela ainda não gosta de você.`,
    });
  // o foragido de Roma à noite que mora no Ludus
  for (const id of s.roma?.foragidos ?? []) {
    const f = FORAGIDOS.find((x) => x.id === id);
    if (!f) continue;
    l.push({
      id: `foragido:${id}`,
      brutus: `O ${f.nome} dormiu no depósito de novo. Foi você que trouxe? ...Deixa. Todo mundo precisa de um canto.`,
      amigo: `O ${f.nome} me perguntou se a gente vai voltar para Roma à noite. Acho que ele gostou de ser achado.`,
    });
  }
  // a medalha de ouro do revezamento
  if ((s.ludus?.medalha ?? 0) >= 3)
    l.push({ id: 'medalha-ouro', brutus: 'Ouro no revezamento. O Pólux ia gostar de ver isso.', amigo: 'Ouro no revezamento! Eu sabia que a troca ia dar certo. Na terceira tentativa, mas ia.' });
  // ficaram mais fortes na forja
  if ((['cassius', 'octavius', 'helios'] as Gladiador[]).some((q) => nivelDe(s, q) >= 5))
    l.push({ id: 'nivel-5', brutus: 'Vocês estão mais fortes. Dá para ver no jeito que pisam na areia.', amigo: 'Eu sinto a diferença. A forja do Brutus funciona. Não conta para ele que eu disse isso.' });
  return l;
}

/**
 * A conversa com a lembrança dentro (se tiver uma nova para lembrar). Devolve a cena (igual, se não tiver) e o
 * id da lembrança usada, para guardar no save quando a conversa acabar.
 */
export function comLembranca(s: SaveHistoria, cena: Cena, heroi?: Gladiador): { cena: Cena; id?: string } {
  if (!s.unica || s.capitulo < 3 || cena.tipo !== 'conversa' || cena.falas.length < 2) return { cena };
  const presentes = new Set<Falante>(cena.falas.map((f) => f.quem));
  const amigo = (['cassius', 'octavius', 'helios'] as Gladiador[]).find((q) => presentes.has(q) && q !== heroi) ?? (['cassius', 'octavius', 'helios'] as Gladiador[]).find((q) => presentes.has(q));
  const temBrutus = presentes.has('brutus');
  if (!temBrutus && !amigo) return { cena };
  const ja = new Set(s.lembrou ?? []);
  const nova = lembrancasDoSave(s, heroi).find((x) => !ja.has(x.id));
  if (!nova) return { cena };
  const fala: Fala = temBrutus ? { quem: 'brutus', texto: nova.brutus } : { quem: amigo!, texto: nova.amigo };
  return { cena: { ...cena, falas: [cena.falas[0]!, fala, ...cena.falas.slice(1)] }, id: nova.id };
}
