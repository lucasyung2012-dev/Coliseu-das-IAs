import type { Quem } from '../acao/golpes';
import type { SaveHistoria } from './saves';
import { INIMIGOS } from './inimigos';

/**
 * A ÁRVORE DE CADA GLADIADOR, NA FORJA DO LUDUS (29/11/2026, combinado com o Lucas; pesquisa: o ferro do Hollow
 * Knight com poucas melhorias grandes, as escolhas do Espelho do Hades, as peças de monstro do Monster Hunter).
 *
 * - Cada gladiador tem TRÊS GALHOS com a cara dele, cada galho com 3 degraus, e um GOLPE FINAL em cima.
 * - Cada degrau dá uma coisa que dá para ver e usar na luta (nunca só "+1%").
 * - No 2º degrau de cada galho você ESCOLHE um entre dois (e pode trocar depois na forja, de graça).
 * - O NÍVEL (NV) é quantos degraus você já tem (0 a 10). Cada nível também dá um pouco de vida e de força sozinho.
 * - Paga com PEÇAS (caem dos inimigos) e PEÇAS RARAS (cada chefão dá uma na primeira vitória, e mais uma na
 *   revanche do Ludus com nota OVAÇÃO ou melhor).
 */
export interface Opcao {
  id: 'a' | 'b';
  nome: string;
  texto: string;
}
export interface NoArvore {
  /** id completo: "cassius.escudo.1" (o final é "cassius.final"). */
  id: string;
  galho: string;
  degrau: 1 | 2 | 3 | 4;
  nome: string;
  texto: string;
  /** No 2º degrau: as duas escolhas. */
  opcoes?: [Opcao, Opcao];
}
export interface Galho {
  id: string;
  nome: string;
  icone: string;
  cor: string;
}

/** O preço de cada degrau: peças e peças raras. */
export const PRECO: Record<1 | 2 | 3 | 4, { pecas: number; raras: number }> = {
  1: { pecas: 15, raras: 0 },
  2: { pecas: 35, raras: 1 },
  3: { pecas: 70, raras: 1 },
  4: { pecas: 120, raras: 2 },
};
/** O golpe final abre com 6 degraus comprados. */
export const PARA_O_FINAL = 6;
/** O que cada nível dá sozinho. */
export const VIDA_POR_NIVEL = 6;
export const DANO_POR_NIVEL = 0.04;

const n = (quem: Quem, galho: string, degrau: 1 | 2 | 3, nome: string, texto: string, opcoes?: [Opcao, Opcao]): NoArvore => ({ id: `${quem}.${galho}.${degrau}`, galho, degrau, nome, texto, opcoes });

export const ARVORES: Record<Quem, { galhos: Galho[]; nos: NoArvore[] }> = {
  cassius: {
    galhos: [
      { id: 'escudo', nome: 'ESCUDO', icone: 'escudo', cor: '#e0782c' },
      { id: 'livros', nome: 'ESTRATÉGIA', icone: 'livro', cor: '#c8962a' },
      { id: 'gladio', nome: 'GLÁDIO', icone: 'gladio', cor: '#d0383c' },
    ],
    nos: [
      n('cassius', 'escudo', 1, 'ESCUDO FIRME', 'A defesa perfeita fica mais fácil de acertar (a janela fica 50% maior).'),
      n('cassius', 'escudo', 2, 'ESCUDO VIVO', 'Escolha o jeito do escudo:', [
        { id: 'a', nome: 'MURALHA VIVA', texto: 'Quem bate no escudo é empurrado e fica tonto.' },
        { id: 'b', nome: 'BRONZE POLIDO', texto: 'O escudo segura todo o fogo e devolve os tiros de fogo.' },
      ]),
      n('cassius', 'escudo', 3, 'EMPURRÃO', 'A pancada de escudo empurra o dobro e deixa tonto por mais tempo.'),
      n('cassius', 'livros', 1, 'CITAÇÃO DUPLA', 'Guarda até 4 citações (em vez de 3), e a defesa perfeita enche mais o Ânimo.'),
      n('cassius', 'livros', 2, 'A CITAÇÃO CERTA', 'Escolha o que a citação faz:', [
        { id: 'a', nome: 'CITAÇÃO CERTEIRA', texto: 'Cada citação bate mais forte.' },
        { id: 'b', nome: 'CITAÇÃO QUE CURA', texto: 'Cada citação usada cura um pouco o gladiador.' },
      ]),
      n('cassius', 'livros', 3, 'OLHO DE ESTRATEGISTA', 'Bater em inimigo tonto ou cansado tira 30% a mais.'),
      n('cassius', 'gladio', 1, 'CORTE FINAL', 'O terceiro golpe da sequência bate 50% mais e empurra mais.'),
      n('cassius', 'gladio', 2, 'GOLPE FORTE', 'Escolha o golpe forte:', [
        { id: 'a', nome: 'RÁPIDO', texto: 'Precisa segurar menos tempo para sair o golpe forte.' },
        { id: 'b', nome: 'PESADO', texto: 'O golpe forte bate 40% mais.' },
      ]),
      n('cassius', 'gladio', 3, 'INVESTIDA QUE DERRUBA', 'O golpe correndo passa pela guarda e deixa o inimigo tonto.'),
      { id: 'cassius.final', galho: 'final', degrau: 4, nome: 'MURALHA DE LIVROS II', texto: 'O especial dura mais e a muralha bate muito mais forte.' },
    ],
  },
  octavius: {
    galhos: [
      { id: 'rede', nome: 'REDE', icone: 'rede', cor: '#4ad46a' },
      { id: 'planos', nome: 'PLANOS', icone: 'mapa', cor: '#7ad0ff' },
      { id: 'tridente', nome: 'TRIDENTE', icone: 'tridente', cor: '#2aa08a' },
    ],
    nos: [
      n('octavius', 'rede', 1, 'REDE LONGA', 'A rede vai mais longe e volta mais rápido.'),
      n('octavius', 'rede', 2, 'A REDE', 'Escolha a rede:', [
        { id: 'a', nome: 'REDE DUPLA', texto: 'A rede atravessa o primeiro e prende até dois inimigos.' },
        { id: 'b', nome: 'REDE DE CHUMBO', texto: 'Quem fica preso fica bem mais tempo.' },
      ]),
      n('octavius', 'rede', 3, 'REDE QUE PUXA', 'A rede pega as coisas do cenário (barril, gancho, estante) e leva até o inimigo mais perto.'),
      n('octavius', 'planos', 1, 'ENGENHEIRO', 'As coisas do cenário voltam a ficar prontas duas vezes mais rápido.'),
      n('octavius', 'planos', 2, 'O PLANO', 'Escolha o plano:', [
        { id: 'a', nome: 'PLANO GUIADO', texto: 'Quando você usa uma coisa do cenário, ela explode (ou cai) em cima do inimigo mais perto.' },
        { id: 'b', nome: 'PLANO SEGURO', texto: 'As explosões e quedas do cenário não machucam você.' },
      ]),
      n('octavius', 'planos', 3, 'MESTRE DOS PLANOS', 'As coisas do cenário tiram o dobro.'),
      n('octavius', 'tridente', 1, 'TRIDENTE LONGO', 'Os golpes da sequência alcançam mais longe.'),
      n('octavius', 'tridente', 2, 'O ARPÃO', 'Escolha o arpão:', [
        { id: 'a', nome: 'TRÊS PONTAS', texto: 'O golpe correndo pega dos dois lados.' },
        { id: 'b', nome: 'ARPÃO FISGADO', texto: 'Quem o arpão puxa fica tonto mais tempo.' },
      ]),
      n('octavius', 'tridente', 3, 'PRESO É ALVO', 'Inimigo preso na rede leva 50% a mais.'),
      { id: 'octavius.final', galho: 'final', degrau: 4, nome: 'PLANO B GIGANTE', texto: 'O especial derruba três barris, um em cada inimigo (ou todos no mesmo).' },
    ],
  },
  helios: {
    galhos: [
      { id: 'luz', nome: 'LUZ', icone: 'sol', cor: '#f2c14e' },
      { id: 'lanca', nome: 'LANÇA', icone: 'lanca', cor: '#7ad0ff' },
      { id: 'sombra', nome: 'SOMBRA', icone: 'eclipse', cor: '#6a4aa0' },
    ],
    nos: [
      n('helios', 'luz', 1, 'BRILHO', 'Refletir um golpe com o espelho enche mais o Ânimo.'),
      n('helios', 'luz', 2, 'O ESPELHO', 'Escolha o espelho:', [
        { id: 'a', nome: 'LAMPEJO', texto: 'A defesa perfeita deixa o atacante cego (ele erra o próximo ataque).' },
        { id: 'b', nome: 'ESPELHO LARGO', texto: 'O espelho segura mais do soco (passa só um quarto).' },
      ]),
      n('helios', 'luz', 3, 'ACENDER', 'As coisas de luz do cenário (tocha, lanterna, espelho) voltam mais rápido e o clarão pega mais longe.'),
      n('helios', 'lanca', 1, 'LANÇA LONGA', 'Os golpes da sequência alcançam mais longe.'),
      n('helios', 'lanca', 2, 'A LANÇA', 'Escolha a lança:', [
        { id: 'a', nome: 'LANÇA DO CÉU', texto: 'O golpe no ar bate 60% mais.' },
        { id: 'b', nome: 'RAIO FORTE', texto: 'O raio de luz (golpe forte) bate 50% mais.' },
      ]),
      n('helios', 'lanca', 3, 'PERFURAR', 'Os golpes da lança passam por qualquer escudo e armadura.'),
      n('helios', 'sombra', 1, 'PASSO LEVE', 'A esquiva gasta metade do fôlego.'),
      n('helios', 'sombra', 2, 'A SOMBRA', 'Escolha a sombra:', [
        { id: 'a', nome: 'SOMBRA FALSA', texto: 'Depois da esquiva, quem está perto ataca a sombra e erra.' },
        { id: 'b', nome: 'SOMBRA LONGA', texto: 'A esquiva vai 50% mais longe.' },
      ]),
      n('helios', 'sombra', 3, 'GOLPE DA SOMBRA', 'O golpe logo depois da esquiva tira o dobro.'),
      { id: 'helios.final', galho: 'final', degrau: 4, nome: 'ECLIPSE TOTAL', texto: 'O especial cega os inimigos por mais ataques e bate mais forte.' },
    ],
  },
};

/** Os nós da árvore de um gladiador, por id. */
export const noDe = (id: string): NoArvore | undefined => (Object.values(ARVORES).flatMap((a) => a.nos) as NoArvore[]).find((x) => x.id === id);
const quemDe = (id: string) => id.split('.')[0] as Quem;

export interface ArvoreSave {
  /** Os degraus comprados (ids). */
  nos: string[];
  /** A escolha de cada 2º degrau. */
  escolhas: Record<string, 'a' | 'b'>;
}
const arvoreDo = (s: SaveHistoria): ArvoreSave => s.arvore ?? { nos: [], escolhas: {} };

/** O nível de um gladiador: quantos degraus ele já tem. */
export function nivelDe(s: SaveHistoria, quem: Quem): number {
  return arvoreDo(s).nos.filter((id) => quemDe(id) === quem).length;
}

/** Peças raras ainda sem usar. */
export function rarasLivres(s: SaveHistoria): number {
  return (s.raras ?? []).length - (s.rarasGastas ?? 0);
}

/** Dá para comprar este degrau agora? Devolve o motivo quando não dá. */
export function podeComprar(s: SaveHistoria, id: string): { pode: boolean; motivo?: string } {
  const no = noDe(id);
  if (!no) return { pode: false, motivo: 'Esse degrau não existe.' };
  const a = arvoreDo(s);
  if (a.nos.includes(id)) return { pode: false, motivo: 'Você já tem esse degrau.' };
  const quem = quemDe(id);
  if (no.degrau === 4) {
    if (nivelDe(s, quem) < PARA_O_FINAL) return { pode: false, motivo: `O golpe final abre com ${PARA_O_FINAL} degraus.` };
  } else if (no.degrau > 1 && !a.nos.includes(`${quem}.${no.galho}.${no.degrau - 1}`)) return { pode: false, motivo: 'Primeiro o degrau de baixo.' };
  const preco = PRECO[no.degrau];
  if ((s.pecas ?? 0) < preco.pecas) return { pode: false, motivo: `Faltam ${preco.pecas - (s.pecas ?? 0)} peças.` };
  if (rarasLivres(s) < preco.raras) return { pode: false, motivo: `Falta ${preco.raras - rarasLivres(s)} peça rara (vencer chefões).` };
  return { pode: true };
}

/** Compra o degrau (no 2º degrau, com a escolha). */
export function comprarNo(s: SaveHistoria, id: string, escolha?: 'a' | 'b'): SaveHistoria {
  if (!podeComprar(s, id).pode) return s;
  const no = noDe(id)!;
  const preco = PRECO[no.degrau];
  const a = arvoreDo(s);
  return {
    ...s,
    pecas: (s.pecas ?? 0) - preco.pecas,
    rarasGastas: (s.rarasGastas ?? 0) + preco.raras,
    arvore: { nos: [...a.nos, id], escolhas: no.opcoes ? { ...a.escolhas, [id]: escolha ?? 'a' } : a.escolhas },
  };
}

/** Troca a escolha de um 2º degrau já comprado (de graça). */
export function trocarEscolha(s: SaveHistoria, id: string, escolha: 'a' | 'b'): SaveHistoria {
  const a = arvoreDo(s);
  if (!a.nos.includes(id) || !noDe(id)?.opcoes) return s;
  return { ...s, arvore: { ...a, escolhas: { ...a.escolhas, [id]: escolha } } };
}

/**
 * Os PODERES de cada gladiador para a luta: os ids dos degraus, e no 2º degrau o id com a escolha
 * ("cassius.escudo.2a"). O motor da luta pergunta "tem este poder?".
 */
export function poderesDe(s: SaveHistoria): Record<Quem, { nivel: number; poderes: string[] }> {
  const a = arvoreDo(s);
  const de = (quem: Quem) => ({
    nivel: nivelDe(s, quem),
    poderes: [
      ...a.nos.filter((id) => quemDe(id) === quem).map((id) => (noDe(id)?.opcoes ? `${id}${a.escolhas[id] ?? 'a'}` : id)),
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
