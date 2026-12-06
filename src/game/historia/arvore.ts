import type { Quem } from '../acao/golpes';
import type { SaveHistoria } from './saves';
import { INIMIGOS } from './inimigos';
import { heroiDaCena, parte1 } from './historiaUnica';
import { CHEFES } from './chefoesDefs';

/**
 * A ÁRVORE DE BRONZE NA FORJA DO LUDUS (06/12/2026, plano docs/PLANO-LUDUS-FORJA.md, combinado com o Lucas).
 *
 * - Cada gladiador tem 4 HABILIDADES: 3 habilidades e o GOLPE FINAL.
 * - Cada habilidade tem 3 NÍVEIS. Sem escolha A ou B: cada nível é uma coisa só e MUDA O JEITO DE LUTAR.
 * - O NV do gladiador é quantos níveis ele já tem (0 a 12). Cada nível também dá um pouco de vida e de força.
 * - Paga com ENGRENAGENS (caem dos inimigos) e PEÇAS RARAS (dos chefões).
 * - Libera aos poucos: o nível 1 no Ludus (Ato 3); o golpe final depois do primeiro chefão vencido junto;
 *   o nível 3 depois do meio do Ato 4.
 *
 * Save antigo (a árvore de 29/11, com escolha A/B): os níveis comprados continuam (o "cassius.final" vira o
 * nível 1 do golpe final) e as escolhas são esquecidas. Nada é apagado do save.
 */
export type Nivel = 1 | 2 | 3;
export interface NoArvore {
  /** id completo: "cassius.escudo.1" (o golpe final é "cassius.final.1"). */
  id: string;
  galho: string;
  nivel: Nivel;
  nome: string;
  texto: string;
}
export interface Galho {
  id: string;
  nome: string;
  icone: string;
  cor: string;
}

/** O preço de cada nível: engrenagens e peças raras. */
export const PRECO: Record<Nivel, { pecas: number; raras: number }> = {
  1: { pecas: 15, raras: 0 },
  2: { pecas: 35, raras: 1 },
  3: { pecas: 70, raras: 2 },
};
/** O que cada nível dá sozinho. */
export const VIDA_POR_NIVEL = 6;
export const DANO_POR_NIVEL = 0.04;

const n = (quem: Quem, galho: string, nivel: Nivel, nome: string, texto: string): NoArvore => ({ id: `${quem}.${galho}.${nivel}`, galho, nivel, nome, texto });

export const ARVORES: Record<Quem, { galhos: Galho[]; nos: NoArvore[] }> = {
  cassius: {
    galhos: [
      { id: 'escudo', nome: 'ESCUDO', icone: 'escudo', cor: '#e0782c' },
      { id: 'livros', nome: 'ESTRATÉGIA', icone: 'livro', cor: '#c8962a' },
      { id: 'gladio', nome: 'GLÁDIO', icone: 'gladio', cor: '#d0383c' },
      { id: 'final', nome: 'MURALHA', icone: 'coroa', cor: '#f2c14e' },
    ],
    nos: [
      n('cassius', 'escudo', 1, 'ESCUDO FIRME', 'O tempo certo de defender dura 50% mais, e o escudo pisca laranja na hora certa.'),
      n('cassius', 'escudo', 2, 'ESCUDO QUE DEVOLVE', 'A defesa perfeita devolve pedra, fogo e páginas em quem jogou.'),
      n('cassius', 'escudo', 3, 'CONTRA-GOLPE', 'Logo depois da defesa perfeita, o GOLPE vira uma pancada de escudo que deixa tonto.'),
      n('cassius', 'livros', 1, 'ANOTAR', 'Quando um inimigo aprende um golpe seu, o desenho do golpe aparece riscado em cima dele. E ele esquece mais rápido se você variar.'),
      n('cassius', 'livros', 2, 'PÁGINA VOADORA', 'Com páginas guardadas e o inimigo longe, o GOLPE atira uma página que persegue ele.'),
      n('cassius', 'livros', 3, 'PONTO FRACO', 'O inimigo tonto mostra um ponto brilhando. Acertar ali tira o dobro e solta engrenagem a mais.'),
      n('cassius', 'gladio', 1, 'SEQUÊNCIA COMPLETA', 'A sequência ganha um 4º golpe: um giro que pega dos dois lados.'),
      n('cassius', 'gladio', 2, 'GOLPE CARREGADO', 'Segurar o GOLPE carrega a espada (3 brilhos). Com os 3, quebra qualquer escudo.'),
      n('cassius', 'gladio', 3, 'INVESTIDA', 'Correndo e atacando, o Cassius atravessa quem estiver na frente e derruba.'),
      n('cassius', 'final', 1, 'MURALHA QUE ANDA', 'A muralha anda junto com você (sem isso, ela fica onde nasceu).'),
      n('cassius', 'final', 2, 'MURALHA QUE DESABA', 'No fim, os livros caem para a frente, em cima dos inimigos.'),
      n('cassius', 'final', 3, 'BIBLIOTECA INTEIRA', 'A muralha vira um círculo inteiro, e cada golpe que bate nela devolve Ânimo.'),
    ],
  },
  octavius: {
    galhos: [
      { id: 'rede', nome: 'REDE', icone: 'rede', cor: '#4ad46a' },
      { id: 'planos', nome: 'PLANOS', icone: 'mapa', cor: '#7ad0ff' },
      { id: 'tridente', nome: 'TRIDENTE', icone: 'tridente', cor: '#2aa08a' },
      { id: 'final', nome: 'PLANO B', icone: 'coroa', cor: '#f2c14e' },
    ],
    nos: [
      n('octavius', 'rede', 1, 'REDE DE MIRA', 'A rede vai mais longe e mostra a linha pontilhada de onde vai cair.'),
      n('octavius', 'rede', 2, 'REDE QUE PUXA', 'Com alguém preso, apertar a REDE de novo puxa ele até você (e quem estiver no caminho leva junto).'),
      n('octavius', 'rede', 3, 'REDE DUPLA', 'A rede atravessa o primeiro e prende dois.'),
      n('octavius', 'planos', 1, 'ENGENHEIRO', 'As coisas do cenário voltam duas vezes mais rápido e brilham quando estão prontas.'),
      n('octavius', 'planos', 2, 'ARMADILHA', 'Rolar deixa um laço de corda no chão. Quem pisa fica preso.'),
      n('octavius', 'planos', 3, 'REAÇÃO EM CADEIA', 'A coisa do cenário que acerta um inimigo quica para o próximo.'),
      n('octavius', 'tridente', 1, 'CONTRA-ATAQUE À VISTA', 'Rolar na hora certa solta um brilho verde, e o contra-ataque derruba.'),
      n('octavius', 'tridente', 2, 'ARPÃO DE VOLTA', 'O arpão também puxa o Octavius até um poste ou um inimigo grande (como um gancho).'),
      n('octavius', 'tridente', 3, 'PRESO É ALVO', 'O inimigo preso na rede leva um golpe finalizador do tridente.'),
      n('octavius', 'final', 1, 'PLANO ESCOLHIDO', 'Você mira onde o barril cai.'),
      n('octavius', 'final', 2, 'CHUVA DE BARRIS', 'Caem três barris, um em cada inimigo.'),
      n('octavius', 'final', 3, 'A ÂNCORA DO PORTO', 'Cai a âncora, sobe uma onda que derruba todos e o chão fica molhado (eles escorregam).'),
    ],
  },
  helios: {
    galhos: [
      { id: 'luz', nome: 'LUZ', icone: 'sol', cor: '#f2c14e' },
      { id: 'lanca', nome: 'LANÇA', icone: 'lanca', cor: '#7ad0ff' },
      { id: 'sombra', nome: 'SOMBRA', icone: 'eclipse', cor: '#6a4aa0' },
      { id: 'final', nome: 'ECLIPSE', icone: 'coroa', cor: '#f2c14e' },
    ],
    nos: [
      n('helios', 'luz', 1, 'LAMPEJO', 'A defesa perfeita com o espelho solta um clarão que cega quem está na frente.'),
      n('helios', 'luz', 2, 'FEIXE', 'A luz guardada sai como um raio reto que atravessa todos da fila.'),
      n('helios', 'luz', 3, 'ACENDER', 'Acende tochas e lanternas do cenário de longe. Inimigo perto da luz fica lento.'),
      n('helios', 'lanca', 1, 'ALCANCE', 'A lança alcança mais longe, também no ar.'),
      n('helios', 'lanca', 2, 'LANÇA DO CÉU', 'O golpe no ar para baixo quica no inimigo (dá para ir quicando de um em um).'),
      n('helios', 'lanca', 3, 'PERFURAR', 'A lança passa por escudo e armadura.'),
      n('helios', 'sombra', 1, 'PASSO LEVE', 'A esquiva gasta metade do fôlego e deixa um rastro.'),
      n('helios', 'sombra', 2, 'SOMBRA FALSA', 'A esquiva deixa uma sombra parada, e os inimigos batem nela.'),
      n('helios', 'sombra', 3, 'GOLPE DA SOMBRA', 'Depois da esquiva, o GOLPE aparece atrás do inimigo e bate nas costas.'),
      n('helios', 'final', 1, 'ECLIPSE LONGO', 'Os inimigos ficam cegos por mais tempo.'),
      n('helios', 'final', 2, 'ECLIPSE ESCONDIDO', 'Durante o eclipse, o Helios some, e os golpes dele saem mais fortes.'),
      n('helios', 'final', 3, 'ECLIPSE TOTAL', 'No fim, a luz volta num clarão que derruba todos.'),
    ],
  },
};

/** O TREINO de cada nível (plano, seção 3): o que fazer e onde. Passou: cobra as peças e o nível acende. */
export const TREINO_DO_NIVEL: Record<string, { nome: string; meta: string; onde: string }> = {
  'cassius.escudo.1': { nome: 'Chuva de pedras', meta: 'O Brutus joga pedras do muro: fazer 6 defesas perfeitas.', onde: 'Muro de pedras' },
  'cassius.escudo.2': { nome: 'Arqueiros de palha', meta: 'Devolver 5 tiros nos bonecos arqueiros.', onde: 'Campo de alvos' },
  'cassius.escudo.3': { nome: 'O Brutus ataca', meta: 'Responder 5 ataques dele com contra-golpe.', onde: 'Areia de duelo' },
  'cassius.livros.1': { nome: 'O boneco que aprende', meta: 'Vencer o boneco usando 4 golpes diferentes.', onde: 'Areia de duelo' },
  'cassius.livros.2': { nome: 'Alvos longe', meta: 'Derrubar 4 alvos do outro lado da vala com páginas.', onde: 'Campo de alvos' },
  'cassius.livros.3': { nome: 'O boneco blindado', meta: 'Deixar tonto e acertar o ponto fraco 5 vezes.', onde: 'Areia de duelo' },
  'cassius.gladio.1': { nome: 'Cercado', meta: 'Bonecos dos dois lados: acertar o giro do fim da sequência 4 vezes.', onde: 'Pátio' },
  'cassius.gladio.2': { nome: 'Escudos de madeira', meta: 'Quebrar o escudo de 3 bonecos com o golpe carregado.', onde: 'Muro de pedras' },
  'cassius.gladio.3': { nome: 'A fila', meta: 'Derrubar 5 bonecos numa investida só.', onde: 'Corredor das lâminas' },
  'cassius.final.1': { nome: 'Debaixo da chuva', meta: 'Atravessar o pátio protegido pela muralha que anda.', onde: 'Pátio' },
  'cassius.final.2': { nome: 'O desabamento', meta: 'Derrubar 4 bonecos com os livros caindo.', onde: 'Areia de duelo' },
  'cassius.final.3': { nome: 'A prova do Brutus', meta: 'Luta contra o próprio Brutus.', onde: 'Areia de duelo' },
  'octavius.rede.1': { nome: 'Os ratos fugiram', meta: 'Prender 5 ratos de engrenagem soltos no pátio, de longe.', onde: 'Pátio' },
  'octavius.rede.2': { nome: 'Para dentro do círculo', meta: 'Puxar 4 bonecos para dentro do círculo.', onde: 'Areia de duelo' },
  'octavius.rede.3': { nome: 'Dois de uma vez', meta: 'Prender dois bonecos com uma rede só, 3 vezes.', onde: 'Piscina' },
  'octavius.planos.1': { nome: 'Corrida das alavancas', meta: 'Usar 6 coisas do cenário antes da ampulheta acabar.', onde: 'Muro de pedras' },
  'octavius.planos.2': { nome: 'O laço', meta: 'Pegar 3 bonecos que correm na armadilha.', onde: 'Pátio' },
  'octavius.planos.3': { nome: 'Um barril, quatro bonecos', meta: 'Derrubar 4 com a reação em cadeia.', onde: 'Campo de alvos' },
  'octavius.tridente.1': { nome: 'Por baixo do golpe', meta: 'Rolar por baixo de 5 golpes do Brutus e contra-atacar.', onde: 'Areia de duelo' },
  'octavius.tridente.2': { nome: 'Atravessar a piscina', meta: 'Ir de poste em poste puxado pelo arpão.', onde: 'Piscina' },
  'octavius.tridente.3': { nome: 'Rede e tridente', meta: 'Prender e finalizar 5 vezes.', onde: 'Piscina' },
  'octavius.final.1': { nome: 'No alvo', meta: 'Acertar o barril nos 3 bonecos que andam.', onde: 'Campo de alvos' },
  'octavius.final.2': { nome: 'A chuva', meta: 'Derrubar 6 bonecos espalhados com uma chuva de barris só.', onde: 'Areia de duelo' },
  'octavius.final.3': { nome: 'A prova do Brutus', meta: 'Luta contra o Brutus e dois aprendizes.', onde: 'Areia de duelo' },
  'helios.luz.1': { nome: 'Cegar e passar', meta: 'Cegar 3 guardas de treino e passar por eles.', onde: 'Salão escuro' },
  'helios.luz.2': { nome: 'A fila de bonecos', meta: 'Derrubar 5 bonecos em fila com um feixe só.', onde: 'Campo de alvos' },
  'helios.luz.3': { nome: 'As tochas', meta: 'Acender todas as tochas do salão antes da vela acabar.', onde: 'Salão escuro' },
  'helios.lanca.1': { nome: 'Atrás da corda', meta: 'Acertar os alvos sem pisar na corda.', onde: 'Campo de alvos' },
  'helios.lanca.2': { nome: 'Os espetos', meta: 'Atravessar o chão de espetos quicando nos bonecos.', onde: 'Corredor das lâminas' },
  'helios.lanca.3': { nome: 'Armadura de bronze', meta: 'Vencer os bonecos blindados.', onde: 'Areia de duelo' },
  'helios.sombra.1': { nome: 'O corredor', meta: 'Atravessar os pêndulos desviando, sem cansar.', onde: 'Corredor das lâminas' },
  'helios.sombra.2': { nome: 'Engana o Brutus', meta: 'Fazer o Brutus bater na sua sombra 3 vezes.', onde: 'Areia de duelo' },
  'helios.sombra.3': { nome: 'Pelas costas', meta: 'Esquivar e bater nas costas 5 vezes.', onde: 'Areia de duelo' },
  'helios.final.1': { nome: 'No escuro', meta: 'Vencer 4 guardas enquanto estão cegos.', onde: 'Salão escuro' },
  'helios.final.2': { nome: 'Invisível', meta: 'Atravessar a sala sem ser tocado durante o eclipse.', onde: 'Salão escuro' },
  'helios.final.3': { nome: 'A prova do Brutus', meta: 'Luta contra o Brutus no salão escuro.', onde: 'Salão escuro' },
};

/** Os nós da árvore, por id. */
export const noDe = (id: string): NoArvore | undefined => (Object.values(ARVORES).flatMap((a) => a.nos) as NoArvore[]).find((x) => x.id === id);
const quemDe = (id: string) => id.split('.')[0] as Quem;

export interface ArvoreSave {
  /** Os níveis comprados (ids). */
  nos: string[];
  /** Só nos saves antigos (a árvore com escolha A/B): fica guardado, mas não vale mais. */
  escolhas?: Record<string, 'a' | 'b'>;
}
/** Os níveis comprados, com o id antigo do golpe final ("cassius.final") lido como o nível 1. */
export function nosDo(s: SaveHistoria): string[] {
  const nos = (s.arvore?.nos ?? []).map((id) => (/^[a-z]+\.final$/.test(id) ? `${id}.1` : id)).filter((id) => !!noDe(id));
  return [...new Set(nos)];
}

/** O nível de um gladiador: quantos níveis ele já tem. */
export function nivelDe(s: SaveHistoria, quem: Quem): number {
  return nosDo(s).filter((id) => quemDe(id) === quem).length;
}

/** Peças raras ainda sem usar. */
export function rarasLivres(s: SaveHistoria): number {
  return (s.raras ?? []).length - (s.rarasGastas ?? 0);
}

/** Os chefões de cada gladiador: os que ele enfrentou à frente da história (a peça deles vale para o nível 3 do golpe final). */
let chefoesDe: Record<Quem, string[]> | null = null;
export function chefoesDoGladiador(quem: Quem): string[] {
  if (!chefoesDe) {
    const m: Record<Quem, string[]> = { cassius: [], octavius: [], helios: [] };
    for (const a of parte1())
      for (const c of a.cenas) {
        if (c.tipo !== 'luta' || c.treino || !CHEFES[c.inimigo]) continue;
        const q = heroiDaCena(c) as Quem;
        if (m[q] && !m[q].includes(c.inimigo)) m[q].push(c.inimigo);
      }
    chefoesDe = m;
  }
  return chefoesDe[quem];
}

/**
 * LIBERAR AOS POUCOS: o que já abriu neste ponto da história.
 * - o nível 1 abre no Ludus (Ato 3);
 * - o golpe final abre depois do primeiro chefão vencido junto (do Ato 3 em diante);
 * - o nível 3 abre depois do meio do Ato 4.
 * Save de teste e saves dos caminhos antigos (que não são a história única) têm tudo aberto a partir do capítulo 3.
 */
export function liberado(s: SaveHistoria): { nivel1: boolean; final: boolean; nivel3: boolean } {
  if (s.teste) return { nivel1: true, final: true, nivel3: true };
  const nivel1 = s.capitulo >= 3;
  if (!s.unica) return { nivel1, final: nivel1, nivel3: nivel1 };
  const atos = parte1();
  let final = s.capitulo > 4;
  if (!final && s.capitulo >= 3) {
    for (let a = 3; a <= s.capitulo && !final; a++) {
      const cenas = atos[a - 1]?.cenas ?? [];
      const ate = a < s.capitulo ? cenas.length : s.cena;
      final = cenas.slice(0, ate).some((c) => c.tipo === 'luta' && !c.treino && !!CHEFES[c.inimigo]);
    }
  }
  const metade = Math.floor((atos[3]?.cenas.length ?? 0) / 2);
  const nivel3 = s.capitulo > 4 || (s.capitulo === 4 && s.cena >= metade);
  return { nivel1, final, nivel3 };
}

/** Dá para evoluir este nível agora? Devolve o motivo quando não dá. */
export function podeComprar(s: SaveHistoria, id: string): { pode: boolean; motivo?: string } {
  const no = noDe(id);
  if (!no) return { pode: false, motivo: 'Esse nível não existe.' };
  const nos = nosDo(s);
  if (nos.includes(id)) return { pode: false, motivo: 'Você já tem esse nível.' };
  const quem = quemDe(id);
  const lib = liberado(s);
  if (!lib.nivel1) return { pode: false, motivo: 'A forja abre quando vocês chegarem ao Ludus.' };
  if (no.galho === 'final' && !lib.final) return { pode: false, motivo: 'O golpe final abre depois do primeiro chefão que vocês vencerem juntos.' };
  if (no.nivel === 3 && !lib.nivel3) return { pode: false, motivo: 'O nível 3 abre mais para a frente na história (no meio da Marca do Olho).' };
  if (no.nivel > 1 && !nos.includes(`${quem}.${no.galho}.${no.nivel - 1}`)) return { pode: false, motivo: 'Primeiro o nível de baixo.' };
  const preco = PRECO[no.nivel];
  if ((s.pecas ?? 0) < preco.pecas) return { pode: false, motivo: `Faltam ${preco.pecas - (s.pecas ?? 0)} engrenagens.` };
  if (rarasLivres(s) < preco.raras) return { pode: false, motivo: `Falta${preco.raras - rarasLivres(s) > 1 ? 'm' : ''} ${preco.raras - rarasLivres(s)} peça${preco.raras - rarasLivres(s) > 1 ? 's' : ''} rara${preco.raras - rarasLivres(s) > 1 ? 's' : ''} (vencer chefões).` };
  if (no.galho === 'final' && no.nivel === 3 && !(s.raras ?? []).some((r) => chefoesDoGladiador(quem).includes(r.replace(/\+$/, ''))))
    return { pode: false, motivo: `Uma das peças raras tem de ser de um chefão que o ${quem === 'cassius' ? 'Cassius' : quem === 'octavius' ? 'Octavius' : 'Helios'} enfrentou.` };
  return { pode: true };
}

/** Evolui o nível (gasta as engrenagens e as raras). */
export function comprarNo(s: SaveHistoria, id: string): SaveHistoria {
  if (!podeComprar(s, id).pode) return s;
  const no = noDe(id)!;
  const preco = PRECO[no.nivel];
  return {
    ...s,
    pecas: (s.pecas ?? 0) - preco.pecas,
    rarasGastas: (s.rarasGastas ?? 0) + preco.raras,
    arvore: { ...(s.arvore ?? { nos: [] }), nos: [...nosDo(s), id] },
  };
}

/**
 * Os PODERES de cada gladiador para a luta: os ids dos níveis ("cassius.escudo.2") e os emblemas equipados.
 * O motor da luta pergunta "tem este poder?".
 */
export function poderesDe(s: SaveHistoria): Record<Quem, { nivel: number; poderes: string[] }> {
  const nos = nosDo(s);
  const de = (quem: Quem) => ({
    nivel: nivelDe(s, quem),
    poderes: [
      ...nos.filter((id) => quemDe(id) === quem),
      // os emblemas equipados viram poderes também ("emblema.fornalha")
      ...(s.emblemas?.[quem] ?? []).filter((r) => (s.raras ?? []).includes(r)).map((r) => `emblema.${r}`),
    ],
  });
  return { cassius: de('cassius'), octavius: de('octavius'), helios: de('helios') };
}

/** A peça rara de um chefão: na primeira vitória ("fornalha") e na revanche com nota 5 ou mais ("fornalha+"). */
export function ganharRara(s: SaveHistoria, chefao: string, revanche = false, nota = 0): SaveHistoria {
  const id = revanche ? `${chefao}+` : chefao;
  if (!INIMIGOS[chefao]?.chefao) return s;
  if (revanche && nota < 5) return s;
  if ((s.raras ?? []).includes(id)) return s;
  return { ...s, raras: [...(s.raras ?? []), id] };
}

/**
 * Save que já existia antes da forja nova: cada chefão já vencido vira uma peça rara (as revanches com nota
 * 5 ou mais também). As peças guardadas continuam todas.
 */
export function rarasDoPassado(s: SaveHistoria, vencidos: string[]): SaveHistoria {
  if (s.raras) return s;
  const raras = [...vencidos, ...vencidos.filter((v) => (s.notas?.[v] ?? 0) >= 5).map((v) => `${v}+`)];
  return { ...s, raras };
}

/** O nome da peça rara de cada chefão (aparece na forja e no fim da luta). */
export const NOME_DA_RARA: Record<string, string> = {
  fornalha: 'BRASA DA FORNALHA',
  arquivista: 'PÁGINA DO ARQUIVISTA',
  'pretor-de-aco': 'ESCUDO DO PRETOR',
  'leao-mecanico': 'GARRA DO LEÃO',
  'censor-tita': 'OLHO DO TITÃ',
  'almirante-ferrugem': 'ÂNCORA ENFERRUJADA',
  'feitor-tambor': 'BAQUETA DO FEITOR',
  cobrador: 'MOEDA DE OURO DO COBRADOR',
  'almirante-aco': 'CANHÃO DO ALMIRANTE',
  leviata: 'ESCAMA DO LEVIATÃ',
  'censor-tita-octavius': 'CORRENTE DO TITÃ',
  eclipse: 'CRISTAL DO ECLIPSE',
  'cacador-sombras': 'FACA DO CAÇADOR',
  'guardiao-aqueduto': 'COMPORTA DO GUARDIÃO',
  'sibila-corrompida': 'OLHO DA SIBILA',
  'gigante-sombras': 'SOMBRA DO GIGANTE',
  'censor-tita-helios': 'ESPELHO DO TITÃ',
  nucleo: 'CORAÇÃO DO NÚCLEO',
};
export const nomeDaRara = (id: string) => `${NOME_DA_RARA[id.replace(/\+$/, '')] ?? 'PEÇA RARA'}${id.endsWith('+') ? ' (OVAÇÃO)' : ''}`;

/** VESTIR (29/11/2026): o gladiador veste a peça rara (só enfeite). Tocar de novo tira; se outro vestia, passa para este. */
export function vestir(s: SaveHistoria, quem: Quem, rara: string): SaveHistoria {
  if (!(s.raras ?? []).includes(rara)) return s;
  const v = { ...(s.vestidas ?? {}) };
  if (v[quem] === rara) delete v[quem];
  else {
    for (const q of Object.keys(v) as Quem[]) if (v[q] === rara) delete v[q];
    v[quem] = rara;
  }
  return { ...s, vestidas: v };
}

/**
 * OS EMBLEMAS (29/11/2026, no jeito dos amuletos do Hollow Knight): cada peça rara de chefão também é um
 * EMBLEMA com um poder. Cada gladiador equipa até 2; um emblema só pode estar em um gladiador por vez.
 * (A peça "+" da revanche não é emblema: ela vale para a forja.)
 */
export const MAX_EMBLEMAS = 2;
export const EMBLEMAS: Record<string, string> = {
  fornalha: 'O golpe forte bate 20% mais.',
  arquivista: 'A defesa perfeita dá mais Ânimo.',
  'pretor-de-aco': 'Você recebe 10% menos dano.',
  'leao-mecanico': 'O golpe correndo bate 25% mais.',
  'censor-tita': 'O especial bate 20% mais.',
  'almirante-ferrugem': 'A esquiva gasta menos fôlego.',
  'feitor-tambor': 'O terceiro golpe da sequência bate 20% mais.',
  cobrador: 'As peças vêm de mais longe (ímã maior).',
  'almirante-aco': 'As coisas do cenário machucam 30% mais.',
  leviata: 'Mais vida no começo da luta.',
  'censor-tita-octavius': 'O golpe no ar bate 20% mais.',
  eclipse: 'A defesa perfeita deixa quem atacou cego.',
  'cacador-sombras': 'Golpe pelas costas bate 30% mais.',
  'guardiao-aqueduto': 'O fôlego volta mais rápido.',
  'sibila-corrompida': 'Tiros e o cenário machucam 15% menos.',
  'gigante-sombras': 'Com pouca vida, você bate 20% mais.',
  'censor-tita-helios': 'O contra-ataque (devolver) bate 25% mais.',
  nucleo: 'Todo golpe bate 6% mais.',
};
/** Equipa (ou tira) o emblema no gladiador. Com 2 já equipados, o mais antigo sai. */
export function equiparEmblema(s: SaveHistoria, quem: Quem, rara: string): SaveHistoria {
  if (!EMBLEMAS[rara] || !(s.raras ?? []).includes(rara)) return s;
  const e: Partial<Record<Quem, string[]>> = {};
  for (const q of ['cassius', 'octavius', 'helios'] as Quem[]) e[q] = (s.emblemas?.[q] ?? []).filter((r) => r !== rara || q === quem);
  const meus = e[quem]!;
  if (meus.includes(rara)) e[quem] = meus.filter((r) => r !== rara);
  else e[quem] = [...meus, rara].slice(-MAX_EMBLEMAS);
  return { ...s, emblemas: e };
}
