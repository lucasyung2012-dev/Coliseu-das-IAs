import { presente, type EstadoRoma, type PessoaRoma, type Roma } from './romaNova';
import { TERMAS } from './termas';
import { PAPOS_PROPRIOS } from './bairrosD';
import { ehBicho } from '@/ui/pixel/bichos';

/**
 * AS PESSOAS CONVERSANDO ENTRE SI (06/12/2026, o Lucas: "pessoas conversando entre si, com balões").
 * Duas pessoas paradas perto uma da outra, perto do gladiador, trocam duas falas curtas num balão em cima
 * da cabeça (uma fala cada, uma depois da outra). A cada pouco é outra dupla. Nas TERMAS o assunto é
 * BOATO: o que se diz na cidade (o Censor, o Colosso, os foragidos, as estrelas...).
 * Falas em rascunho (o Lucas reescreve).
 */
export const PAPO: [string, string][] = [
  ['Viu o preço do pão hoje?', 'Vi. Vou virar padeiro.'],
  ['Choveu ontem?', 'Só na minha casa. O telhado tem um buraco.'],
  ['Seu filho já fala?', 'Fala. Agora quero que ele pare.'],
  ['Vai ter luta amanhã?', 'Sempre tem luta amanhã.'],
  ['Achei uma moeda na rua!', 'Era minha. Brincadeira. Ou não.'],
  ['Esse sol vai derreter a gente.', 'De tarde melhora. Diz minha avó.'],
  ['Você sabe ler?', 'Um pouco. As placas, sim. Os poemas, não.'],
  ['Minha vizinha canta de madrugada.', 'Canta bem, pelo menos?'],
  ['O peixe de Óstia chegou fresco.', 'Fresco ontem. Hoje, só cheiroso.'],
  ['Eu vi o Brutus comendo três tigelas.', 'Três? Achei que eram quatro.'],
  ['A fonte da praça está gelada.', 'Por isso as crianças vivem lá.'],
  ['Vamos na taverna mais tarde?', 'Só se você pagar dessa vez.'],
];

export const BOATOS: [string, string][] = [
  ['Dizem que o Censor nunca dorme.', 'Dizem que ele nem pisca.'],
  ['O Colosso ainda não tem corpo, só a cabeça.', 'Então é uma cabeça muito cara.'],
  ['Ouvi que tem gente morando no esgoto.', 'Fala baixo. Eles ouvem pelo ralo.'],
  ['Três estrelas apareceram juntas de novo.', 'Minha mãe diz que é sinal. Só não diz de quê.'],
  ['O farol de Óstia acendeu sozinho essa semana.', 'Sozinho nada. Alguém subiu lá.'],
  ['A livraria do Hermes fechou porque ele perguntou demais.', 'Perguntar demais fecha mais porta que ladrão.'],
  ['Os foragidos só saem de noite.', 'E de noite eu só saio para dentro de casa.'],
  ['Dizem que um gladiador desmaiou dormindo na ponte.', 'E o Brutus carregou nas costas. Eu vi!'],
  ['Tem uma escada no Aqueduto que ninguém sabe onde dá.', 'Dá no céu, diz o meu primo.'],
  ['A Sibila errou uma profecia ontem.', 'Errou ou a gente que entendeu errado?'],
];

/** Quanto dura cada conversa (as duas falas) e quantas falas tem. */
export const DURA = 7000;
const PERTO_UM_DO_OUTRO = 2.4;
const PERTO_DO_HEROI = 9;

export interface PapoNaRua {
  a: PessoaRoma;
  b: PessoaRoma;
  /** Quem está falando agora e o que fala. */
  fala: PessoaRoma;
  texto: string;
  boato: boolean;
}

let caixaTermas: [number, number, number, number] | null = null;
/** A área das Termas (onde os boatos correm), pelos prédios de lá. */
export function nasTermas(r: Pick<Roma, 'predios'>, x: number, y: number): boolean {
  if (!caixaTermas) {
    const ids = new Set(TERMAS.map((p) => p.id));
    const ps = r.predios.filter((p) => ids.has(p.id));
    if (!ps.length) return false;
    caixaTermas = [Math.min(...ps.map((p) => p.x)) - 3, Math.min(...ps.map((p) => p.y)) - 3, Math.max(...ps.map((p) => p.x + p.w)) + 3, Math.max(...ps.map((p) => p.y + p.h)) + 14];
  }
  const [x0, y0, x1, y1] = caixaTermas;
  return x >= x0 && x <= x1 && y >= y0 && y <= y1;
}

const sorteio = (n: number) => {
  let h = (n * 2654435761) >>> 0;
  h ^= h >>> 13;
  return h >>> 0;
};

/** A conversa de agora perto do gladiador (ou nenhuma). Muda a cada DURA de tempo. */
export function papoAgora(r: Roma, s: EstadoRoma): PapoNaRua | null {
  const vez = Math.floor(s.tempo / DURA);
  const dentro = s.tempo - vez * DURA;
  // um respiro entre uma conversa e outra
  if (dentro > DURA * 0.86) return null;
  const perto = r.pessoas.filter((p) => {
    if (p.andar !== s.andar || !presente(p, s) || p.quem === 'brutus' || (p.visual && ehBicho(p.visual.corpo))) return false;
    const at = s.pessoas[p.id];
    return !!at && Math.hypot(at.x - s.x, at.y - s.y) < PERTO_DO_HEROI;
  });
  const pares: [PessoaRoma, PessoaRoma][] = [];
  for (let i = 0; i < perto.length; i++)
    for (let j = i + 1; j < perto.length; j++) {
      const a = s.pessoas[perto[i]!.id]!;
      const b = s.pessoas[perto[j]!.id]!;
      // nas Termas, todo mundo conversa com todo mundo (de uma banheira para a outra)
      const raio = nasTermas(r, a.x, a.y) ? PERTO_UM_DO_OUTRO * 2.2 : PERTO_UM_DO_OUTRO;
      if (Math.hypot(a.x - b.x, a.y - b.y) < raio) pares.push([perto[i]!, perto[j]!]);
    }
  if (!pares.length) return null;
  pares.sort((p, q) => (p[0].id + p[1].id < q[0].id + q[1].id ? -1 : 1));
  const h = sorteio(vez);
  const [a, b] = pares[h % pares.length]!;
  const at = s.pessoas[a.id]!;
  const boato = nasTermas(r, at.x, at.y);
  // (14/12/2026) quem tem o seu assunto (o cordoeiro com o tanoeiro, as vendedoras do beco...) fala dele
  const lista = boato ? BOATOS : PAPOS_PROPRIOS[a.id] ?? PAPOS_PROPRIOS[b.id] ?? PAPO;
  const [fa, fb] = lista[(h >>> 4) % lista.length]!;
  const primeira = dentro < DURA * 0.43;
  return { a, b, fala: primeira ? a : b, texto: primeira ? fa : fb, boato };
}
